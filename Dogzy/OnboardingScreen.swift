import SwiftUI

struct OnboardingScreen: View {
    @State private var animate = false
    @State private var loadProgress: CGFloat = 0.0
    @State private var showWelcome = false

    private let loadDuration: Double = 2.2

    var body: some View {
        ZStack {
            if showWelcome {
                WelcomeScreen()
                    .transition(.opacity)
            } else {
                splashContent
                    .transition(.opacity)
            }
        }
        .preferredColorScheme(.light)
        .animation(.easeInOut(duration: 0.45), value: showWelcome)
    }

    private var splashContent: some View {
        ZStack {
            LiquidGlassBackground()

            VStack(spacing: 28) {
                ZStack {
                    Circle()
                        .stroke(
                            LinearGradient(
                                colors: [LiquidTheme.accentCyan.opacity(0.65), LiquidTheme.accentPurple.opacity(0.30)],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ),
                            lineWidth: 2
                        )
                        .frame(width: 262, height: 262)
                        .scaleEffect(animate ? 1.0 : 0.72)
                        .opacity(animate ? 1.0 : 0.0)

                    Circle()
                        .fill(Color.white.opacity(0.22))
                        .frame(width: 222, height: 222)
                        .liquidGlassCapsule(tint: .white, tintOpacity: 0.20, interactive: false)
                        .scaleEffect(animate ? 1.0 : 0.76)
                        .opacity(animate ? 1.0 : 0.0)

                    Image("Logo")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 180)
                        .scaleEffect(animate ? 1.0 : 0.45)
                        .opacity(animate ? 1.0 : 0.0)
                }
                .animation(.spring(response: 0.65, dampingFraction: 0.74).delay(0.1), value: animate)

                VStack(spacing: 8) {
                    Text("Dogzy")
                        .font(.system(size: 38, weight: .bold, design: .rounded))
                        .foregroundColor(.primary)

                    Text("AI-Powered Pet Health & Care")
                        .font(.system(size: 14, weight: .semibold, design: .rounded))
                        .foregroundColor(LiquidTheme.accentPurple)
                }
                .opacity(animate ? 1.0 : 0.0)
                .animation(.easeOut(duration: 0.45).delay(0.25), value: animate)

                // Smooth Liquid Glass Loading Bar
                VStack(spacing: 8) {
                    ZStack(alignment: .leading) {
                        Capsule()
                            .fill(Color.white.opacity(0.45))
                            .frame(width: 170, height: 6)

                        Capsule()
                            .fill(
                                LinearGradient(
                                    colors: [LiquidTheme.accentCyan, LiquidTheme.accentPurple],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                            )
                            .frame(width: 170 * loadProgress, height: 6)
                    }
                    .overlay(
                        Capsule()
                            .strokeBorder(Color.white.opacity(0.85), lineWidth: 0.8)
                    )

                    Text("Loading...")
                        .font(.system(size: 11, weight: .medium, design: .rounded))
                        .foregroundColor(.secondary)
                }
                .opacity(animate ? 1.0 : 0.0)
                .animation(.easeOut(duration: 0.4).delay(0.35), value: animate)
            }
        }
        .onAppear {
            animate = true
            withAnimation(.easeInOut(duration: loadDuration)) {
                loadProgress = 1.0
            }
            Task {
                try? await Task.sleep(nanoseconds: UInt64(loadDuration * 1_000_000_000))
                if !Task.isCancelled {
                    await MainActor.run {
                        transitionToWelcome()
                    }
                }
            }
        }
        .navigationBarHidden(true)
    }

    private func transitionToWelcome() {
        guard !showWelcome else { return }
        withAnimation(.easeInOut(duration: 0.45)) {
            showWelcome = true
        }
    }
}

#Preview {
    OnboardingScreen()
}
