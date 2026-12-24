import SwiftUI

// MARK: - Light Liquid Glass Palette
enum LiquidTheme {
    static let accentPurple = Color(red: 0.42, green: 0.26, blue: 0.92)   // Iris
    static let accentCyan = Color(red: 0.08, green: 0.72, blue: 0.90)     // Aqua Cyan
    static let accentPink = Color(red: 0.92, green: 0.32, blue: 0.58)     // Coral Rose
    static let accentTeal = Color(red: 0.08, green: 0.72, blue: 0.60)     // Mint Teal
    static let accentAmber = Color(red: 0.94, green: 0.56, blue: 0.14)    // Warm Amber
    static let obsidian = Color(red: 0.10, green: 0.11, blue: 0.18)       // Deep Obsidian Ink

    static let bgTop = Color(red: 0.84, green: 0.95, blue: 1.00)          // Luminous Sky
    static let bgMid = Color(red: 0.88, green: 0.91, blue: 0.99)          // Soft Periwinkle
    static let bgBottom = Color(red: 0.92, green: 0.86, blue: 0.99)       // Soft Lavender
}

// MARK: - Ambient Light Liquid Glass Background
struct LiquidGlassBackground: View {
    var body: some View {
        GeometryReader { geo in
            ZStack {
                LinearGradient(
                    colors: [LiquidTheme.bgTop, LiquidTheme.bgMid, LiquidTheme.bgBottom],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )

                // Vivid soft-focus cyan orb for visible glass refraction
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [LiquidTheme.accentCyan.opacity(0.45), Color.clear],
                            center: .center,
                            startRadius: 10,
                            endRadius: 240
                        )
                    )
                    .frame(width: 430, height: 430)
                    .offset(x: -130, y: -260)
                    .blur(radius: 26)

                // Vivid soft-focus iris orb behind cards
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [LiquidTheme.accentPurple.opacity(0.32), Color.clear],
                            center: .center,
                            startRadius: 10,
                            endRadius: 250
                        )
                    )
                    .frame(width: 450, height: 450)
                    .offset(x: 140, y: -10)
                    .blur(radius: 30)

                // Soft rose-peach warmth orb at bottom
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [LiquidTheme.accentPink.opacity(0.24), Color.clear],
                            center: .center,
                            startRadius: 10,
                            endRadius: 210
                        )
                    )
                    .frame(width: 380, height: 380)
                    .offset(x: -90, y: 290)
                    .blur(radius: 28)
            }
            .frame(width: geo.size.width, height: geo.size.height)
            .clipped()
        }
        .ignoresSafeArea()
    }
}

// MARK: - Core Liquid Glass View Modifiers
struct LiquidGlassSurfaceModifier: ViewModifier {
    var cornerRadius: CGFloat = 24
    var tint: Color = .white
    var tintOpacity: Double = 0.16
    var interactive: Bool = false

    func body(content: Content) -> some View {
        #if compiler(>=6.2)
        if #available(iOS 26.0, *) {
            content
                .glassEffect(
                    interactive
                        ? .regular.tint(tint.opacity(tintOpacity)).interactive()
                        : .regular.tint(tint.opacity(tintOpacity)),
                    in: .rect(cornerRadius: cornerRadius)
                )
        } else {
            fallbackGlass(content)
        }
        #else
        fallbackGlass(content)
        #endif
    }

    private func fallbackGlass(_ content: Content) -> some View {
        content
            .background(
                ZStack {
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(.ultraThinMaterial)

                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(
                            LinearGradient(
                                colors: [
                                    tint.opacity(min(0.42, tintOpacity + 0.18)),
                                    tint.opacity(tintOpacity * 0.35)
                                ],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                }
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0.95),
                                Color.white.opacity(0.32),
                                Color.white.opacity(0.75)
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1.2
                    )
            )
            .shadow(color: Color.black.opacity(0.06), radius: 16, x: 0, y: 8)
    }
}

struct LiquidGlassCapsuleModifier: ViewModifier {
    var tint: Color = .white
    var tintOpacity: Double = 0.18
    var interactive: Bool = true

    func body(content: Content) -> some View {
        #if compiler(>=6.2)
        if #available(iOS 26.0, *) {
            content
                .glassEffect(
                    interactive
                        ? .regular.tint(tint.opacity(tintOpacity)).interactive()
                        : .regular.tint(tint.opacity(tintOpacity)),
                    in: .capsule
                )
        } else {
            fallbackCapsule(content)
        }
        #else
        fallbackCapsule(content)
        #endif
    }

    private func fallbackCapsule(_ content: Content) -> some View {
        content
            .background(
                ZStack {
                    Capsule()
                        .fill(.ultraThinMaterial)
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: [
                                    tint.opacity(min(0.45, tintOpacity + 0.18)),
                                    tint.opacity(tintOpacity * 0.35)
                                ],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                }
            )
            .overlay(
                Capsule()
                    .strokeBorder(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0.95),
                                Color.white.opacity(0.35)
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1.15
                    )
            )
            .shadow(color: Color.black.opacity(0.05), radius: 10, x: 0, y: 5)
    }
}

extension View {
    func liquidGlassCard(
        cornerRadius: CGFloat = 24,
        tint: Color = .white,
        tintOpacity: Double = 0.16,
        interactive: Bool = false
    ) -> some View {
        modifier(
            LiquidGlassSurfaceModifier(
                cornerRadius: cornerRadius,
                tint: tint,
                tintOpacity: tintOpacity,
                interactive: interactive
            )
        )
    }

    func liquidGlassCapsule(
        tint: Color = .white,
        tintOpacity: Double = 0.18,
        interactive: Bool = true
    ) -> some View {
        modifier(
            LiquidGlassCapsuleModifier(
                tint: tint,
                tintOpacity: tintOpacity,
                interactive: interactive
            )
        )
    }
}

// MARK: - Reusable Liquid Glass Components

struct LiquidGlassBackButton: View {
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: "chevron.left")
                .font(.system(size: 15, weight: .semibold))
                .foregroundColor(.primary)
                .frame(width: 40, height: 40)
                .liquidGlassCapsule(tint: .white, tintOpacity: 0.25, interactive: true)
        }
        .buttonStyle(.plain)
    }
}

struct LiquidGlassPrimaryButton: View {
    let title: String
    var icon: String? = nil
    var tint: Color = LiquidTheme.obsidian
    var isLoading: Bool = false
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                if isLoading {
                    ProgressView()
                        .tint(.white)
                } else if let icon {
                    Image(systemName: icon)
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundColor(.white)
                }
                Text(title)
                    .font(.system(size: 16, weight: .semibold, design: .rounded))
                    .foregroundColor(.white)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(
                Capsule()
                    .fill(
                        LinearGradient(
                            colors: [tint, tint.opacity(0.86)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
            )
            .overlay(
                Capsule()
                    .strokeBorder(
                        LinearGradient(
                            colors: [Color.white.opacity(0.42), Color.white.opacity(0.08)],
                            startPoint: .top,
                            endPoint: .bottom
                        ),
                        lineWidth: 1.0
                    )
            )
            .shadow(color: tint.opacity(0.24), radius: 14, x: 0, y: 7)
        }
        .buttonStyle(.plain)
    }
}

struct LiquidGlassFieldContainer<Content: View>: View {
    let icon: String?
    let content: Content

    init(icon: String? = nil, @ViewBuilder content: () -> Content) {
        self.icon = icon
        self.content = content()
    }

    var body: some View {
        HStack(spacing: 10) {
            if let icon {
                Image(systemName: icon)
                    .font(.system(size: 15, weight: .medium))
                    .foregroundColor(LiquidTheme.accentPurple)
                    .frame(width: 20)
            }
            content
                .foregroundColor(.primary)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 13)
        .background(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Color.white.opacity(0.55))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.white.opacity(0.92), lineWidth: 1)
        )
    }
}

struct LiquidGlassSectionHeader: View {
    let title: String
    var subtitle: String? = nil
    var showBack: Bool = false
    var onBack: (() -> Void)? = nil

    var body: some View {
        HStack(spacing: 12) {
            if showBack, let onBack {
                LiquidGlassBackButton(action: onBack)
            }

            VStack(alignment: .leading, spacing: 3) {
                Text(title)
                    .font(.system(size: 24, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)

                if let subtitle {
                    Text(subtitle)
                        .font(.system(size: 13, weight: .medium))
                        .foregroundColor(.secondary)
                }
            }

            Spacer()
        }
    }
}
