import SwiftUI
import UIKit

struct AIDiseaseDetectionView: View {
    var showBackButton: Bool = false
    @EnvironmentObject var userSession: UserSession
    @Environment(\.dismiss) private var dismiss

    @State private var showImagePicker = false
    @State private var selectedImage: UIImage? = nil
    @State private var navigateToAnalyzing = false

    enum Tab { case home, detect, record, tips, profile }

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                VStack(spacing: 14) {
                    LiquidGlassSectionHeader(
                        title: "AI Skin Scanner",
                        subtitle: "Upload a photo for instant AI analysis",
                        showBack: showBackButton,
                        onBack: { dismiss() }
                    )
                    .padding(.horizontal, 18)
                    .padding(.top, 14)

                    ScrollView(showsIndicators: false) {
                        VStack(spacing: 18) {
                            VStack(spacing: 18) {
                                ZStack {
                                    RoundedRectangle(cornerRadius: 24, style: .continuous)
                                        .fill(
                                            LinearGradient(
                                                colors: [
                                                    LiquidTheme.accentPurple.opacity(0.14),
                                                    LiquidTheme.accentCyan.opacity(0.10)
                                                ],
                                                startPoint: .topLeading,
                                                endPoint: .bottomTrailing
                                            )
                                        )
                                        .frame(width: 112, height: 112)
                                        .overlay(
                                            RoundedRectangle(cornerRadius: 24, style: .continuous)
                                                .strokeBorder(
                                                    LinearGradient(
                                                        colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                                                        startPoint: .topLeading,
                                                        endPoint: .bottomTrailing
                                                    ),
                                                    lineWidth: 1.5
                                                )
                                        )

                                    if let image = selectedImage {
                                        Image(uiImage: image)
                                            .resizable()
                                            .scaledToFill()
                                            .frame(width: 112, height: 112)
                                            .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
                                    } else {
                                        Image(systemName: "camera.viewfinder")
                                            .font(.system(size: 42, weight: .semibold))
                                            .foregroundColor(LiquidTheme.accentPurple)
                                    }
                                }

                                VStack(spacing: 6) {
                                    Text("Select a Skin Photo")
                                        .font(.system(size: 19, weight: .bold, design: .rounded))
                                        .foregroundColor(.primary)
                                    Text("Upload a clear close-up photo of the affected area")
                                        .font(.system(size: 13))
                                        .foregroundColor(.secondary)
                                        .multilineTextAlignment(.center)
                                }

                                LiquidGlassPrimaryButton(
                                    title: "Choose Photo",
                                    icon: "photo.on.rectangle.angled",
                                    tint: LiquidTheme.obsidian
                                ) {
                                    showImagePicker = true
                                }
                            }
                            .padding(24)
                            .frame(maxWidth: .infinity)
                            .liquidGlassCard(cornerRadius: 28, tint: .white, tintOpacity: 0.18)
                            .padding(.horizontal, 18)
                            .padding(.top, 6)

                            VStack(alignment: .leading, spacing: 12) {
                                HStack(spacing: 8) {
                                    Image(systemName: "sparkles")
                                        .foregroundColor(LiquidTheme.accentPurple)
                                    Text("For Best Results")
                                        .font(.system(size: 16, weight: .bold, design: .rounded))
                                        .foregroundColor(.primary)
                                }

                                LazyVGrid(
                                    columns: [
                                        GridItem(.flexible(), spacing: 10),
                                        GridItem(.flexible(), spacing: 10)
                                    ],
                                    spacing: 10
                                ) {
                                    TipTile(icon: "sun.max.fill", text: "Bright natural light")
                                    TipTile(icon: "viewfinder", text: "Sharp & focused")
                                    TipTile(icon: "magnifyingglass", text: "Close-up shot")
                                    TipTile(icon: "hand.raised.fill", text: "Part the fur")
                                }
                            }
                            .padding(18)
                            .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.16)
                            .padding(.horizontal, 18)

                            Text("Disclaimer: This tool is for informational purposes only and is not a substitute for professional veterinary advice.")
                                .font(.system(size: 12))
                                .foregroundColor(.secondary)
                                .multilineTextAlignment(.center)
                                .padding(.horizontal, 24)
                                .padding(.bottom, 92)
                        }
                    }
                }
            }
            .preferredColorScheme(.light)
            .sheet(isPresented: $showImagePicker) {
                ImagePicker { image in
                    self.selectedImage = image
                    self.navigateToAnalyzing = true
                }
            }
            .navigationDestination(isPresented: $navigateToAnalyzing) {
                AnalyzingView(image: selectedImage)
                    .navigationBarBackButtonHidden(true)
            }
        }
    }

    fileprivate struct TipTile: View {
        let icon: String
        let text: String
        var body: some View {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundColor(LiquidTheme.accentPurple)
                Text(text)
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(.primary.opacity(0.85))
                    .lineLimit(2)
                Spacer(minLength: 0)
            }
            .padding(12)
            .frame(maxWidth: .infinity, minHeight: 50, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .fill(Color.white.opacity(0.65))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .strokeBorder(Color.white.opacity(0.95), lineWidth: 1)
            )
        }
    }
}

#Preview {
    AIDiseaseDetectionView()
        .environmentObject(UserSession())
}
