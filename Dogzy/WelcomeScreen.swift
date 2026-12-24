import SwiftUI

struct WelcomeScreen: View {
    @State private var navigateToLogin = false
    @State private var cardVisible = false
    @State private var dogPeeked = false
    @State private var dogBreathing = false
    @State private var sparkleFloat = false

    private var reduceMotion: Bool {
        UIAccessibility.isReduceMotionEnabled
    }

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                // Subtle floating paw & sparkle accents in the upper sky
                ZStack {
                    Image(systemName: "sparkles")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(LiquidTheme.accentCyan.opacity(0.65))
                        .offset(x: -115, y: sparkleFloat ? -195 : -175)

                    Image(systemName: "pawprint.fill")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(LiquidTheme.accentPurple.opacity(0.35))
                        .rotationEffect(.degrees(-18))
                        .offset(x: 112, y: sparkleFloat ? -210 : -188)

                    Image(systemName: "heart.fill")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundColor(LiquidTheme.accentPink.opacity(0.45))
                        .offset(x: 94, y: sparkleFloat ? -120 : -102)
                }
                .opacity(dogPeeked ? 1 : 0)
                .animation(.easeOut(duration: 0.6).delay(0.45), value: dogPeeked)

                // Full-screen dog photo rising up from behind the bottom glass card
                GeometryReader { geo in
                    Image("Background")
                        .resizable()
                        .scaledToFill()
                        .frame(width: geo.size.width, height: geo.size.height)
                        .clipped()
                        .offset(y: dogPeeked ? (dogBreathing ? -6 : 0) : 260)
                        .scaleEffect(dogBreathing ? 1.015 : 1.0, anchor: .bottom)
                        .opacity(dogPeeked ? 1 : 0)
                }
                .ignoresSafeArea()
                .overlay(
                    LinearGradient(
                        colors: [
                            LiquidTheme.bgTop.opacity(0.25),
                            Color.clear,
                            LiquidTheme.bgBottom.opacity(0.45)
                        ],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                    .ignoresSafeArea()
                )

                VStack(spacing: 16) {
                    HStack(spacing: 8) {
                        Image(systemName: "pawprint.fill")
                            .font(.system(size: 14, weight: .bold))
                            .foregroundColor(LiquidTheme.accentPurple)
                        Text("DOGZY")
                            .font(.system(size: 13, weight: .bold, design: .rounded))
                            .tracking(2.0)
                            .foregroundColor(.primary)
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .liquidGlassCapsule(tint: .white, tintOpacity: 0.30, interactive: false)
                    .padding(.top, 18)
                    .opacity(cardVisible ? 1 : 0)
                    .offset(y: cardVisible ? 0 : -12)

                    Spacer()

                    // Clean Translucent Liquid Glass Overlay at Bottom
                    VStack(spacing: 16) {
                        VStack(spacing: 6) {
                            Text("Care that feels\nlike home")
                                .font(.system(size: 30, weight: .bold, design: .rounded))
                                .multilineTextAlignment(.center)
                                .foregroundColor(.primary)

                            Text("AI skin diagnostics, tailored nutrition, and health tracking in one cozy space.")
                                .font(.system(size: 13.5, weight: .medium))
                                .multilineTextAlignment(.center)
                                .foregroundColor(.secondary)
                                .padding(.horizontal, 6)
                        }

                        HStack(spacing: 8) {
                            featurePill(icon: "sparkles", text: "AI Scan", color: LiquidTheme.accentCyan)
                            featurePill(icon: "fork.knife", text: "Smart Diet", color: LiquidTheme.accentPurple)
                            featurePill(icon: "heart.text.square.fill", text: "Records", color: LiquidTheme.accentPink)
                        }

                        LiquidGlassPrimaryButton(
                            title: "Get Started",
                            icon: "arrow.right",
                            tint: LiquidTheme.obsidian
                        ) {
                            navigateToLogin = true
                        }
                        .padding(.top, 2)
                    }
                    .padding(22)
                    .liquidGlassCard(cornerRadius: 30, tint: .white, tintOpacity: 0.22)
                    .padding(.horizontal, 18)
                    .padding(.bottom, 14)
                    .offset(y: cardVisible ? 0 : 60)
                    .opacity(cardVisible ? 1 : 0)
                }
            }
            .preferredColorScheme(.light)
            .onAppear {
                if reduceMotion {
                    cardVisible = true
                    dogPeeked = true
                } else {
                    withAnimation(.spring(response: 0.65, dampingFraction: 0.82)) {
                        cardVisible = true
                    }
                    withAnimation(.spring(response: 0.90, dampingFraction: 0.70).delay(0.22)) {
                        dogPeeked = true
                    }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 1.1) {
                        withAnimation(.easeInOut(duration: 2.4).repeatForever(autoreverses: true)) {
                            dogBreathing = true
                            sparkleFloat = true
                        }
                    }
                }
            }
            .navigationDestination(isPresented: $navigateToLogin) {
                LoginScreen().navigationBarBackButtonHidden(false)
            }
            .navigationBarHidden(true)
        }
    }

    private func featurePill(icon: String, text: String, color: Color) -> some View {
        HStack(spacing: 5) {
            Image(systemName: icon)
                .font(.system(size: 11, weight: .semibold))
                .foregroundColor(color)
            Text(text)
                .font(.system(size: 11, weight: .semibold, design: .rounded))
                .foregroundColor(.primary)
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 7)
        .liquidGlassCapsule(tint: .white, tintOpacity: 0.25, interactive: false)
    }
}

#Preview {
    WelcomeScreen()
}
