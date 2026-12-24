import SwiftUI

struct RootView: View {
    @AppStorage("hasSeenOnboarding") private var hasSeenOnboarding: Bool = false
    @AppStorage("hasSeenWelcome") private var hasSeenWelcome: Bool = false
    @AppStorage("isLoggedIn") private var isLoggedIn: Bool = false

    var body: some View {
        Group {
            if !hasSeenOnboarding {
                OnboardingScreen()
            } else if !hasSeenWelcome {
                WelcomeScreen()
            } else if !isLoggedIn {
                LoginScreen()
            } else {
                MainTabView()
            }
        }
        .preferredColorScheme(.light)
        .animation(.easeInOut, value: hasSeenOnboarding)
        .animation(.easeInOut, value: hasSeenWelcome)
        .animation(.easeInOut, value: isLoggedIn)
    }
}

#Preview {
    RootView()
        .environmentObject(UserSession())
}
