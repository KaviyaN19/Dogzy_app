import SwiftUI

@main
struct DogzyApp: App {
    @StateObject private var userSession = UserSession()
    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(userSession)
        }
    }
}
