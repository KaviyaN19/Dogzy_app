import SwiftUI

struct HomeDashboardView: View {

    @EnvironmentObject var userSession: UserSession
    @StateObject private var profileVM = ProfileViewModel()

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        header
                            .padding(.top, 10)

                        petPassportCard

                        NavigationLink(destination: AIDiseaseDetectionView(showBackButton: true)) {
                            aiHeroBanner
                        }
                        .buttonStyle(.plain)

                        HStack(spacing: 14) {
                            NavigationLink(destination: DietPlanView()) {
                                BentoTile(
                                    icon: "fork.knife",
                                    title: "Diet Plan",
                                    subtitle: "Tailored meals",
                                    accent: LiquidTheme.accentPurple
                                )
                            }
                            .buttonStyle(.plain)

                            NavigationLink(
                                destination: BreedVaccinationTipsView(
                                    selectedBreed: userSession.petBreed.isEmpty
                                        ? "Labrador Retriever"
                                        : userSession.petBreed
                                )
                            ) {
                                BentoTile(
                                    icon: "bandage.fill",
                                    title: "Vaccines",
                                    subtitle: "Shot tracker",
                                    accent: LiquidTheme.accentCyan
                                )
                            }
                            .buttonStyle(.plain)
                        }

                        HStack(spacing: 14) {
                            NavigationLink(destination: GroomingTipsListView(showBackButton: true)) {
                                BentoTile(
                                    icon: "scissors",
                                    title: "Grooming",
                                    subtitle: "Coat & paws",
                                    accent: LiquidTheme.accentPink
                                )
                            }
                            .buttonStyle(.plain)

                            NavigationLink(destination: HealthRecordsView(showBackButton: true)) {
                                BentoTile(
                                    icon: "folder.fill",
                                    title: "Records",
                                    subtitle: "Saved reports",
                                    accent: LiquidTheme.accentTeal
                                )
                            }
                            .buttonStyle(.plain)
                        }

                        NavigationLink(destination: ChooseBreedView()) {
                            wideBreedBanner
                        }
                        .buttonStyle(.plain)

                        Spacer().frame(height: 92)
                    }
                    .padding(.horizontal, 18)
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
        }
        .onAppear {
            if userSession.petName.isEmpty {
                profileVM.fetchProfile(
                    sessionEmail: userSession.email,
                    userSession: userSession
                )
            }
        }
    }

    private var header: some View {
        HStack {
            HStack(spacing: 10) {
                ZStack {
                    Circle()
                        .fill(LiquidTheme.accentPurple.opacity(0.14))
                        .frame(width: 40, height: 40)
                        .liquidGlassCapsule(tint: .white, tintOpacity: 0.55, interactive: false)

                    Image(systemName: "pawprint.fill")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundColor(LiquidTheme.accentPurple)
                }

                VStack(alignment: .leading, spacing: 1) {
                    Text("Dogzy")
                        .font(.system(size: 22, weight: .heavy, design: .rounded))
                        .foregroundColor(.primary)
                    Text("Smart Pet Companion")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundColor(.secondary)
                }
            }

            Spacer()

            HStack(spacing: 6) {
                Circle()
                    .fill(LiquidTheme.accentTeal)
                    .frame(width: 7, height: 7)
                Text("Healthy")
                    .font(.system(size: 11, weight: .semibold, design: .rounded))
                    .foregroundColor(.primary)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .liquidGlassCapsule(tint: LiquidTheme.accentTeal, tintOpacity: 0.14, interactive: false)
        }
    }

    private var petPassportCard: some View {
        HStack(spacing: 14) {
            petImageView
                .frame(width: 60, height: 60)
                .clipShape(Circle())
                .overlay(
                    Circle()
                        .strokeBorder(
                            LinearGradient(
                                colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ),
                            lineWidth: 2
                        )
                )

            VStack(alignment: .leading, spacing: 4) {
                Text(userSession.petName.isEmpty ? "Your Pet" : userSession.petName)
                    .font(.system(size: 19, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
                    .lineLimit(1)

                HStack(spacing: 6) {
                    Text(userSession.petBreed.isEmpty ? "Breed" : userSession.petBreed)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundColor(.secondary)
                        .lineLimit(1)
                    Text("•")
                        .foregroundColor(.secondary.opacity(0.6))
                    Text("\(userSession.petAge.isEmpty ? "-" : userSession.petAge) yrs")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundColor(LiquidTheme.accentPurple)
                        .lineLimit(1)
                }
            }

            Spacer()

            Image(systemName: "heart.fill")
                .font(.system(size: 16))
                .foregroundColor(LiquidTheme.accentPink)
                .padding(10)
                .liquidGlassCapsule(tint: LiquidTheme.accentPink, tintOpacity: 0.14, interactive: false)
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.18)
    }

    private var aiHeroBanner: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 6) {
                    Image(systemName: "sparkles")
                        .font(.system(size: 11, weight: .bold))
                    Text("AI DIAGNOSTICS")
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .tracking(1.2)
                }
                .foregroundColor(LiquidTheme.accentPurple)

                Text("Skin Disease\nScanner")
                    .font(.system(size: 22, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)

                Text("Snap or upload a photo for instant AI insights")
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)
                    .lineLimit(2)

                HStack(spacing: 6) {
                    Text("Start Scan")
                        .font(.system(size: 12, weight: .bold, design: .rounded))
                    Image(systemName: "arrow.right")
                        .font(.system(size: 11, weight: .bold))
                }
                .foregroundColor(.white)
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background(
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                )
                .shadow(color: LiquidTheme.accentPurple.opacity(0.25), radius: 8, y: 4)
                .padding(.top, 2)
            }

            Spacer()

            ZStack {
                Circle()
                    .fill(LiquidTheme.accentPurple.opacity(0.12))
                    .frame(width: 82, height: 82)
                Circle()
                    .strokeBorder(LiquidTheme.accentPurple.opacity(0.35), lineWidth: 1.2)
                    .frame(width: 82, height: 82)
                Image(systemName: "camera.viewfinder")
                    .font(.system(size: 34, weight: .semibold))
                    .foregroundColor(LiquidTheme.accentPurple)
            }
        }
        .padding(18)
        .liquidGlassCard(cornerRadius: 28, tint: LiquidTheme.accentPurple, tintOpacity: 0.14, interactive: true)
    }

    private var wideBreedBanner: some View {
        HStack(spacing: 14) {
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(LiquidTheme.accentAmber.opacity(0.15))
                    .frame(width: 52, height: 52)
                Image(systemName: "dog.fill")
                    .font(.system(size: 24, weight: .semibold))
                    .foregroundColor(LiquidTheme.accentAmber)
            }

            VStack(alignment: .leading, spacing: 3) {
                Text("Explore Dog Breeds")
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
                Text("Origins, temperament, diet & care guides")
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)
            }

            Spacer()

            Image(systemName: "chevron.right")
                .font(.system(size: 13, weight: .bold))
                .foregroundColor(.secondary)
        }
        .padding(16)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.18, interactive: true)
    }

    private var petImageView: some View {
        Group {
            if let localImage = userSession.petImage {
                Image(uiImage: localImage)
                    .resizable()
                    .scaledToFill()
            } else if !userSession.petImageURL.isEmpty,
                      let url = URL(string: userSession.petImageURL) {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .success(let image):
                        image.resizable().scaledToFill()
                    case .failure:
                        placeholderPetImage
                    default:
                        ProgressView().tint(LiquidTheme.accentPurple)
                    }
                }
            } else {
                placeholderPetImage
            }
        }
    }

    private var placeholderPetImage: some View {
        Image(systemName: "pawprint.fill")
            .resizable()
            .scaledToFit()
            .padding(15)
            .foregroundColor(LiquidTheme.accentPurple)
            .background(Color.white.opacity(0.75))
    }
}

fileprivate struct BentoTile: View {
    let icon: String
    let title: String
    let subtitle: String
    let accent: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                ZStack {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(accent.opacity(0.14))
                        .frame(width: 46, height: 46)
                        .overlay(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .strokeBorder(accent.opacity(0.32), lineWidth: 1)
                        )

                    Image(systemName: icon)
                        .font(.system(size: 20, weight: .semibold))
                        .foregroundColor(accent)
                }

                Spacer()

                Image(systemName: "arrow.up.right")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(.secondary)
            }

            VStack(alignment: .leading, spacing: 3) {
                Text(title)
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
                    .lineLimit(1)
                Text(subtitle)
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)
                    .lineLimit(1)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, minHeight: 118, alignment: .leading)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.18, interactive: true)
    }
}

#Preview {
    HomeDashboardView()
        .environmentObject(UserSession())
}
