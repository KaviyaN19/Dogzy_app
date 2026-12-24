import SwiftUI

struct GroomingTip: Identifiable {
    let id = UUID()
    let title: String
    let short: String
    let icon: String
    let detail: String
    let steps: [String]
    let recommended: [String]
}

struct GroomingTipsListView: View {

    var showBackButton: Bool = false
    @Environment(\.dismiss) private var dismiss

    private let tips: [GroomingTip] = [
        GroomingTip(
            title: "Coat Care",
            short: "Brushing, bathing, and de-shedding.",
            icon: "tshirt.fill",
            detail: "Proper coat care helps maintain healthy skin and reduces shedding. Grooming frequency and tools may vary based on coat type and individual needs.",
            steps: [
                "Choose a brush suitable for your dog’s coat.",
                "Brush gently in the direction of hair growth.",
                "Remove loose hair and mats carefully.",
                "Bathe only when necessary using dog-safe shampoo."
            ],
            recommended: ["Slicker brush", "Undercoat rake", "Dog-friendly shampoo"]
        ),
        GroomingTip(
            title: "Nail Trimming",
            short: "Keeping your dog's nails healthy.",
            icon: "scissors",
            detail: "Regular nail trimming prevents overgrowth that can cause discomfort or walking issues.",
            steps: [
                "Use a proper dog nail trimmer or grinder.",
                "Trim small amounts at a time.",
                "Apply styptic powder if bleeding occurs."
            ],
            recommended: ["Guillotine trimmer", "Nail grinder", "Styptic powder"]
        ),
        GroomingTip(
            title: "Ear Cleaning",
            short: "Preventing infections and buildup.",
            icon: "ear",
            detail: "Routine ear checks help detect wax buildup, odor, or irritation early.",
            steps: [
                "Inspect ears weekly for redness or odor.",
                "Use a vet-approved ear cleaner with cotton pads.",
                "Consult a veterinarian if signs of infection appear."
            ],
            recommended: ["Vet ear cleaner", "Cotton pads"]
        ),
        GroomingTip(
            title: "Dental Hygiene",
            short: "Tips for healthy teeth and gums.",
            icon: "mouth",
            detail: "Dental care helps reduce plaque, tartar, and bad breath.",
            steps: [
                "Introduce dog toothbrush and toothpaste gradually.",
                "Brush teeth at least 2–3 times per week.",
                "Provide dental chews and regular vet checkups."
            ],
            recommended: ["Dog toothbrush", "Dog toothpaste", "Dental chews"]
        ),
        GroomingTip(
            title: "Paw Care",
            short: "Protecting and moisturizing paw pads.",
            icon: "pawprint.fill",
            detail: "Paw care helps prevent cracks, irritation, and injuries from rough surfaces.",
            steps: [
                "Inspect paws after outdoor walks.",
                "Remove debris and trim hair between pads.",
                "Apply pet-safe paw balm if pads are dry."
            ],
            recommended: ["Paw balm", "Small grooming scissors"]
        )
    ]

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                VStack(spacing: 14) {
                    LiquidGlassSectionHeader(
                        title: "Grooming & Care",
                        subtitle: "General grooming care for all dogs",
                        showBack: showBackButton,
                        onBack: { dismiss() }
                    )
                    .padding(.horizontal, 18)
                    .padding(.top, 12)

                    Text("These grooming tips are provided for general care awareness only. Grooming needs may vary based on coat type, lifestyle, and individual health.")
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                        .padding(.horizontal, 18)

                    ScrollView(showsIndicators: false) {
                        VStack(spacing: 12) {
                            ForEach(tips) { tip in
                                NavigationLink(destination: GroomingDetailView(tip: tip)) {
                                    GroomingRow(tip: tip)
                                        .padding(.horizontal, 18)
                                }
                                .buttonStyle(.plain)
                            }
                            Spacer(minLength: 92)
                        }
                        .padding(.vertical, 6)
                    }
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
        }
    }
}

private struct GroomingRow: View {
    let tip: GroomingTip

    var body: some View {
        HStack(spacing: 14) {
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(
                        LinearGradient(
                            colors: [LiquidTheme.accentPink.opacity(0.16), LiquidTheme.accentPurple.opacity(0.12)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: 52, height: 52)
                    .overlay(
                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                            .strokeBorder(Color.white.opacity(0.85), lineWidth: 1)
                    )

                Image(systemName: tip.icon)
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundColor(LiquidTheme.accentPurple)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(tip.title)
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
                Text(tip.short)
                    .font(.system(size: 13))
                    .foregroundColor(.secondary)
                    .lineLimit(2)
            }

            Spacer()

            Image(systemName: "chevron.right")
                .font(.system(size: 13, weight: .semibold))
                .foregroundColor(.secondary)
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 22, tint: .white, tintOpacity: 0.48, interactive: true)
    }
}

struct GroomingDetailView: View {
    let tip: GroomingTip
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack {
            LiquidGlassBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 18) {
                    HStack {
                        LiquidGlassBackButton { dismiss() }
                        Spacer()
                    }
                    .padding(.horizontal, 18)
                    .padding(.top, 10)

                    HStack(spacing: 14) {
                        ZStack {
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .fill(LiquidTheme.accentPurple.opacity(0.14))
                                .frame(width: 62, height: 62)
                                .overlay(
                                    RoundedRectangle(cornerRadius: 18, style: .continuous)
                                        .strokeBorder(Color.white.opacity(0.85), lineWidth: 1)
                                )

                            Image(systemName: tip.icon)
                                .font(.system(size: 25, weight: .semibold))
                                .foregroundColor(LiquidTheme.accentPurple)
                        }

                        VStack(alignment: .leading, spacing: 4) {
                            Text(tip.title)
                                .font(.system(size: 22, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)
                            Text(tip.short)
                                .font(.system(size: 13, weight: .medium))
                                .foregroundColor(LiquidTheme.accentPurple)
                        }
                        Spacer()
                    }
                    .padding(16)
                    .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.50)
                    .padding(.horizontal, 18)

                    VStack(alignment: .leading, spacing: 14) {
                        Text("Overview")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)
                        Text(tip.detail)
                            .font(.system(size: 14))
                            .foregroundColor(.primary.opacity(0.85))
                            .lineSpacing(3)

                        Divider()

                        Text("Steps")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)
                        ForEach(Array(tip.steps.enumerated()), id: \.offset) { index, step in
                            HStack(alignment: .top, spacing: 10) {
                                Text("\(index + 1)")
                                    .font(.system(size: 12, weight: .bold, design: .rounded))
                                    .foregroundColor(.white)
                                    .frame(width: 22, height: 22)
                                    .background(Circle().fill(LiquidTheme.accentPurple))
                                Text(step)
                                    .font(.system(size: 14))
                                    .foregroundColor(.primary.opacity(0.85))
                            }
                        }

                        if !tip.recommended.isEmpty {
                            Divider()
                            Text("Recommended Tools")
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    ForEach(tip.recommended, id: \.self) { item in
                                        Text(item)
                                            .font(.system(size: 12, weight: .semibold, design: .rounded))
                                            .foregroundColor(LiquidTheme.accentPurple)
                                            .padding(.horizontal, 12)
                                            .padding(.vertical, 7)
                                            .liquidGlassCapsule(tint: LiquidTheme.accentPurple, tintOpacity: 0.14, interactive: false)
                                    }
                                }
                            }
                        }

                        Divider()

                        Text("Quick Tips")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)
                        Text("• Keep sessions short and positive.\n• Use treats and praise.\n• Consult a professional if unsure.")
                            .font(.system(size: 14))
                            .foregroundColor(.primary.opacity(0.85))
                            .lineSpacing(4)
                    }
                    .padding(18)
                    .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.48)
                    .padding(.horizontal, 18)

                    Spacer(minLength: 40)
                }
            }
        }
        .preferredColorScheme(.light)
        .navigationBarHidden(true)
    }
}

#Preview {
    GroomingTipsListView()
}
