import Foundation
import SwiftUI
import UIKit

@MainActor
class UserSession: ObservableObject {

    private enum Keys {
        static let isLoggedIn = "isLoggedIn"
        static let hasSeenOnboarding = "hasSeenOnboarding"
        static let hasSeenWelcome = "hasSeenWelcome"
        static let email = "session_email"
        static let fullName = "session_fullName"
        static let petName = "session_petName"
        static let petBreed = "session_petBreed"
        static let petAge = "session_petAge"
        static let petImageURL = "session_petImageURL"
    }

    // MARK: - USER INFO
    @Published var fullName: String {
        didSet { UserDefaults.standard.set(fullName, forKey: Keys.fullName) }
    }
    @Published var email: String {
        didSet { UserDefaults.standard.set(email, forKey: Keys.email) }
    }

    // MARK: - PET INFO (USED BY HOME)
    @Published var petName: String {
        didSet { UserDefaults.standard.set(petName, forKey: Keys.petName) }
    }
    @Published var petBreed: String {
        didSet { UserDefaults.standard.set(petBreed, forKey: Keys.petBreed) }
    }
    @Published var petAge: String {
        didSet { UserDefaults.standard.set(petAge, forKey: Keys.petAge) }
    }
    @Published var petImageURL: String {
        didSet { UserDefaults.standard.set(petImageURL, forKey: Keys.petImageURL) }
    }
    @Published var petImage: UIImage? = nil

    // MARK: - SESSION STATE
    @Published var isLoggedIn: Bool {
        didSet { UserDefaults.standard.set(isLoggedIn, forKey: Keys.isLoggedIn) }
    }

    init() {
        let defaults = UserDefaults.standard
        self.fullName = defaults.string(forKey: Keys.fullName) ?? ""
        self.email = defaults.string(forKey: Keys.email) ?? ""
        self.petName = defaults.string(forKey: Keys.petName) ?? ""
        self.petBreed = defaults.string(forKey: Keys.petBreed) ?? ""
        self.petAge = defaults.string(forKey: Keys.petAge) ?? ""
        self.petImageURL = defaults.string(forKey: Keys.petImageURL) ?? ""
        self.isLoggedIn = defaults.bool(forKey: Keys.isLoggedIn)
    }

    func startSession(
        email: String,
        fullName: String = "",
        petName: String = "",
        petBreed: String = "",
        petAge: String = ""
    ) {
        self.email = email
        if !fullName.isEmpty { self.fullName = fullName }
        if !petName.isEmpty { self.petName = petName }
        if !petBreed.isEmpty { self.petBreed = petBreed }
        if !petAge.isEmpty { self.petAge = petAge }

        let defaults = UserDefaults.standard
        defaults.set(true, forKey: Keys.hasSeenOnboarding)
        defaults.set(true, forKey: Keys.hasSeenWelcome)
        self.isLoggedIn = true
    }

    // MARK: - CLEAR SESSION
    func clear() {
        fullName = ""
        email = ""
        petName = ""
        petBreed = ""
        petAge = ""
        petImageURL = ""
        petImage = nil
        UserDefaults.standard.set(false, forKey: Keys.hasSeenWelcome)
        isLoggedIn = false
    }
}
