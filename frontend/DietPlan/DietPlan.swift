import SwiftUI

struct DietPlanView: View {
    @EnvironmentObject var userSession: UserSession
    @StateObject private var viewModel = DietPlanViewModel()
    @Environment(\.dismiss) private var dismiss

    @State private var selectedBreed: String = ""

    var body: some View {
        ZStack {
            LiquidGlassBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 18) {
                    LiquidGlassSectionHeader(
                        title: "Diet Plan",
                        subtitle: "Personalized nutrition for your pet",
                        showBack: true,
                        onBack: { dismiss() }
                    )
                    .padding(.top, 10)

                    HStack(spacing: 10) {
                        Image(systemName: "pawprint.fill")
                            .foregroundColor(LiquidTheme.accentPurple)
                        Text(selectedBreed.isEmpty ? "Loading..." : selectedBreed)
                            .font(.system(size: 15, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)
                    }
                    .padding(.horizontal, 18)
                    .padding(.vertical, 10)
                    .liquidGlassCapsule(tint: .white, tintOpacity: 0.55, interactive: false)

                    if viewModel.isLoading {
                        VStack(spacing: 12) {
                            ProgressView()
                                .tint(LiquidTheme.accentPurple)
                            Text("Loading diet plan...")
                                .font(.system(size: 13, weight: .medium))
                                .foregroundColor(.secondary)
                        }
                        .padding(24)
                        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.48)
                        .padding(.top, 20)
                    }

                    if let error = viewModel.errorMessage {
                        Text(error)
                            .font(.system(size: 14, weight: .medium))
                            .foregroundColor(LiquidTheme.accentPink)
                            .padding(16)
                            .liquidGlassCard(cornerRadius: 20, tint: LiquidTheme.accentPink, tintOpacity: 0.12)
                    }

                    if let plan = viewModel.dietPlan {
                        VStack(spacing: 16) {
                            InfoCard(title: "Daily Portion Guide", icon: "fork.knife", accent: LiquidTheme.accentPurple) {
                                Text(plan.portion_guide)
                                    .font(.system(size: 14))
                                    .foregroundColor(.primary.opacity(0.88))

                                Divider().padding(.vertical, 4)

                                ForEach(plan.portion_details, id: \.self) { detail in
                                    BulletRow(text: detail, color: LiquidTheme.accentPurple)
                                }
                            }

                            InfoCard(title: "Recommended Foods", icon: "leaf.fill", accent: LiquidTheme.accentTeal) {
                                ForEach(plan.recommended_foods, id: \.self) { food in
                                    BulletRow(text: food, color: LiquidTheme.accentTeal)
                                }
                            }

                            InfoCard(title: "Foods to Avoid", icon: "exclamationmark.octagon.fill", accent: LiquidTheme.accentPink) {
                                ForEach(plan.foods_to_avoid, id: \.self) { avoid in
                                    BulletRow(text: avoid, color: LiquidTheme.accentPink)
                                }
                            }
                        }
                    }

                    Text("Always consult your veterinarian before changing your dog’s diet.")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 24)
                        .padding(.bottom, 36)
                }
                .padding(.horizontal, 18)
            }
        }
        .preferredColorScheme(.light)
        .navigationBarBackButtonHidden(true)
        .onAppear {
            selectedBreed = userSession.petBreed.isEmpty
                ? "Labrador Retriever"
                : userSession.petBreed

            viewModel.fetchDietPlan(for: selectedBreed)
        }
    }
}

fileprivate struct InfoCard<Content: View>: View {
    let title: String
    let icon: String
    let accent: Color
    let content: Content

    init(title: String, icon: String, accent: Color, @ViewBuilder content: () -> Content) {
        self.title = title
        self.icon = icon
        self.accent = accent
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(accent)
                Text(title)
                    .font(.system(size: 17, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
            }
            content
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.48)
    }
}

fileprivate struct BulletRow: View {
    let text: String
    var color: Color = LiquidTheme.accentTeal

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Circle()
                .fill(color)
                .frame(width: 6, height: 6)
                .padding(.top, 6)

            Text(text)
                .font(.system(size: 14))
                .foregroundColor(.primary.opacity(0.85))

            Spacer()
        }
    }
}

#Preview {
    DietPlanView()
        .environmentObject(UserSession())
}
