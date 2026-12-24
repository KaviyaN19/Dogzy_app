import Foundation
import Combine
import UIKit

@MainActor
class ProfileViewModel: ObservableObject {

    // MARK: - USER
    @Published var fullName = ""
    @Published var email = ""
    @Published var mobile = ""

    // MARK: - PET
    @Published var petName = ""
    @Published var petAge = ""          // UI uses String
    @Published var petWeight = ""
    @Published var petBreed = ""

    // MARK: - IMAGE
    @Published var profileImageURL: String?

    // MARK: - UI
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var successMessage: String?

    private var cancellables = Set<AnyCancellable>()

    // MARK: - FETCH PROFILE
    func fetchProfile(
        sessionEmail: String,
        userSession: UserSession
    ) {

        guard !sessionEmail.isEmpty else {
            errorMessage = "Session expired. Please login again."
            return
        }

        isLoading = true
        errorMessage = nil

        APIClient.shared
            .postFormData(
                urlString: ServiceApi.Profile,
                parameters: ["email": sessionEmail]
            )
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { [weak self] completion in
                    self?.isLoading = false
                    if case let .failure(error) = completion {
                        self?.errorMessage = error.localizedDescription
                    }
                },
                receiveValue: { [weak self] (response: ProfileResponse) in
                    guard let self = self,
                          response.status,
                          let data = response.data else {
                        self?.errorMessage = "Failed to load profile"
                        return
                    }

                    // --------------------
                    // UPDATE VIEW MODEL
                    // --------------------
                    self.fullName = data.full_name
                    self.email = data.email
                    self.mobile = data.mobile

                    self.petName = data.pet_name
                    self.petAge = String(data.pet_age)
                    self.petWeight = data.pet_weight
                    self.petBreed = data.pet_breed

                    self.profileImageURL = data.profile_image

                    // --------------------
                    // UPDATE USER SESSION (🔥 IMPORTANT)
                    // --------------------
                    userSession.fullName = data.full_name
                    userSession.email = data.email

                    userSession.petName = data.pet_name
                    userSession.petAge = String(data.pet_age)
                    userSession.petBreed = data.pet_breed
                    userSession.petImageURL = data.profile_image ?? ""

                    print("✅ USER SESSION UPDATED FROM PROFILE")
                }
            )
            .store(in: &cancellables)
    }

    // MARK: - UPDATE PROFILE (WITH IMAGE)
    func updateProfile(
        sessionEmail: String,
        profileImage: UIImage?
    ) {

        guard !sessionEmail.isEmpty else {
            errorMessage = "Session expired"
            return
        }

        isLoading = true
        errorMessage = nil
        successMessage = nil

        let params: [String: String] = [
            "email": sessionEmail,
            "full_name": fullName,
            "mobile": mobile,
            "pet_name": petName,
            "pet_age": petAge,
            "pet_weight": petWeight,
            "pet_breed": petBreed
        ]

        APIClient.shared
            .uploadProfile(
                urlString: ServiceApi.update_profile,
                parameters: params,
                image: profileImage
            )
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { [weak self] completion in
                    self?.isLoading = false
                    if case let .failure(error) = completion {
                        self?.errorMessage = error.localizedDescription
                    }
                },
                receiveValue: { [weak self] response in
                    if response.status {
                        self?.successMessage = response.message
                    } else {
                        self?.errorMessage = response.message
                    }
                }
            )
            .store(in: &cancellables)
    }
    
    // MARK: - DELETE ACCOUNT
    func deleteAccount(
        sessionEmail: String,
        userSession: UserSession
    ) {

        guard !sessionEmail.isEmpty else {
            errorMessage = "Session expired"
            return
        }

        isLoading = true
        errorMessage = nil
        successMessage = nil

        APIClient.shared
            .postFormData(
                urlString: ServiceApi.delete_account,
                parameters: ["email": sessionEmail]
            )
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { [weak self] completion in
                    self?.isLoading = false
                    if case let .failure(error) = completion {
                        self?.errorMessage = error.localizedDescription
                    }
                },
                receiveValue: { [weak self] (response: DeleteAccountResponse) in
                    guard let self = self else { return }

                    if response.status {
                        self.successMessage = response.message

                        // ✅ CLEAR SESSION + VM
                        userSession.clear()
                        self.reset()
                    } else {
                        self.errorMessage = response.message
                    }
                }
            )
            .store(in: &cancellables)
    }

    
    // MARK: - RESET
    func reset() {
        fullName = ""
        email = ""
        mobile = ""
        petName = ""
        petAge = ""
        petWeight = ""
        petBreed = ""
        profileImageURL = nil
        errorMessage = nil
        successMessage = nil
    }
}

// MARK: - API MODELS

struct ProfileResponse: Decodable {
    let status: Bool
    let data: ProfileData?
}

struct ProfileData: Decodable {
    let full_name: String
    let email: String
    let mobile: String
    let pet_name: String
    let pet_age: Int
    let pet_weight: String
    let pet_breed: String
    let profile_image: String?
}

struct UpdateProfileResponse: Decodable {
    let status: Bool
    let message: String
}
struct DeleteAccountResponse: Decodable {
    let status: Bool
    let message: String
}
