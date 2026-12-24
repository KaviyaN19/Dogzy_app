import Foundation
import Combine

class SignUpViewModel: ObservableObject {

    // MARK: - Form Inputs
    @Published var fullName: String = ""
    @Published var email: String = ""
    @Published var password: String = ""
    @Published var mobile: String = ""

    @Published var petName: String = ""
    @Published var petAge: String = ""
    @Published var petBreed: String = ""
    @Published var petWeight: String = ""

    // MARK: - UI State
    @Published var showRules: Bool = false
    @Published var isLoading: Bool = false
    @Published var errorMessage: String?
    @Published var isRegistered: Bool = false

    private var cancellables = Set<AnyCancellable>()

    // MARK: - REGISTER API CALL
    func register() {

        showRules = true
        errorMessage = nil

        // 🔍 VALIDATION
        guard isValidEmail(email) else {
            errorMessage = "Email must end with @gmail.com"
            return
        }

        guard isValidPassword(password) else {
            errorMessage = "Password does not meet requirements"
            return
        }

        guard !petBreed.isEmpty else {
            errorMessage = "Please select pet breed"
            return
        }

        isLoading = true

        // 🌐 REAL API CALL
        APIClient.shared.postFormData(
            urlString: ServiceApi.Signup,
            parameters: [
                "full_name": fullName,
                "email": email,
                "password": password,
                "mobile": mobile,
                "pet_name": petName,
                "pet_age": petAge,
                "pet_breed": petBreed,
                "pet_weight": petWeight
            ]
        )
        .receive(on: DispatchQueue.main)
        .sink { completion in
            self.isLoading = false

            if case let .failure(error) = completion {
                self.errorMessage = error.localizedDescription
            }
        } receiveValue: { (response: SignUpResponse) in
            if response.status {
                self.isRegistered = true
            } else {
                self.errorMessage = response.message
            }
        }
        .store(in: &cancellables)
    }

    // MARK: - VALIDATION HELPERS
    func isValidEmail(_ email: String) -> Bool {
        email.lowercased().hasSuffix("@gmail.com")
    }

    func isValidPassword(_ password: String) -> Bool {
        password.count >= 8 &&
        hasUppercase(password) &&
        hasNumberOrSymbol(password)
    }

    private func hasUppercase(_ text: String) -> Bool {
        text.range(of: "[A-Z]", options: .regularExpression) != nil
    }

    private func hasNumberOrSymbol(_ text: String) -> Bool {
        text.range(of: "[0-9!@#$%^&*()_+=-]", options: .regularExpression) != nil
    }
}

// MARK: - API RESPONSE MODEL
struct SignUpResponse: Decodable {
    let status: Bool
    let message: String
}
