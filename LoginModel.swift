import Foundation
import Combine

@MainActor
class LoginViewModel: ObservableObject {

    // MARK: - Inputs
    @Published var email: String = "kaviya@gmail.com"
    @Published var password: String = "12345678"

    // MARK: - UI State
    @Published var showRules: Bool = false
    @Published var isLoading: Bool = false
    @Published var errorMessage: String?
    @Published var isLoggedIn: Bool = false

    private var cancellables = Set<AnyCancellable>()

    // MARK: - LOGIN API
    func login() {

        // show validation rules
        showRules = true
        errorMessage = nil

        // ✅ VALIDATION
        guard isValidEmail(email) else {
            errorMessage = "Email must end with @gmail.com"
            return
        }

        guard password.count >= 8 else {
            errorMessage = "Password must be at least 8 characters"
            return
        }

        isLoading = true

        APIClient.shared.postFormData(
            urlString: ServiceApi.Login,
            parameters: [
                "email": email.trimmingCharacters(in: .whitespaces),
                "password": password
            ]
        )
        .receive(on: DispatchQueue.main)
        .sink { [weak self] completion in
            guard let self else { return }

            self.isLoading = false

            if case let .failure(error) = completion {
                self.errorMessage = error.localizedDescription
            }
        } receiveValue: { [weak self] (response: LoginResponse) in
            guard let self else { return }

            if response.status {
                self.isLoggedIn = true
            } else {
                self.errorMessage = response.message
            }
        }
        .store(in: &cancellables)
    }

    // MARK: - HELPERS
    private func isValidEmail(_ email: String) -> Bool {
        email.lowercased().hasSuffix("@gmail.com")
    }

    // MARK: - RESET (use on logout)
    func reset() {
        email = ""
        password = ""
        showRules = false
        isLoading = false
        errorMessage = nil
        isLoggedIn = false
    }
}

// MARK: - API RESPONSE MODEL
struct LoginResponse: Decodable {
    let status: Bool
    let message: String
}
