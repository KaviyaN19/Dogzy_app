import SwiftUI
import UIKit

struct DiseaseReportView: View {

    @EnvironmentObject var userSession: UserSession
    @StateObject private var vm: DiseaseReportViewModel
    @Environment(\.dismiss) private var dismiss

    init(disease: String, confidence: Float, image: UIImage?, email: String) {
        _vm = StateObject(
            wrappedValue: DiseaseReportViewModel(
                disease: disease,
                confidence: confidence,
                image: image,
                email: email
            )
        )
    }

    var body: some View {
        ZStack {
            LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 18) {
                        LiquidGlassSectionHeader(
                            title: "Health Report",
                            subtitle: "AI skin analysis summary",
                            showBack: true,
                            onBack: { dismiss() }
                        )
                        .padding(.top, 8)

                        VStack(spacing: 16) {
                            if let image = vm.image {
                                Color.clear
                                    .frame(height: 190)
                                    .overlay(
                                        Image(uiImage: image)
                                            .resizable()
                                            .scaledToFill()
                                    )
                                    .clipped()
                                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                                            .strokeBorder(Color.white.opacity(0.9), lineWidth: 1)
                                    )
                            }

                            HStack(spacing: 16) {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("DETECTED CONDITION")
                                        .font(.system(size: 10, weight: .bold, design: .rounded))
                                        .tracking(1.2)
                                        .foregroundColor(LiquidTheme.accentPurple)

                                    Text(vm.disease.capitalized)
                                        .font(.system(size: 22, weight: .bold, design: .rounded))
                                        .foregroundColor(.primary)

                                    Text("AI-generated result. Please consult a veterinarian.")
                                        .font(.system(size: 12))
                                        .foregroundColor(.secondary)
                                }

                                Spacer()

                                CircularPercentView(
                                    percent: vm.likelihoodPercent,
                                    thickness: 10,
                                    gradient: Gradient(colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan]),
                                    backgroundColor: LiquidTheme.accentPurple.opacity(0.14)
                                )
                                .frame(width: 92, height: 92)
                            }
                        }
                        .frame(maxWidth: .infinity)
                        .padding(18)
                        .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.18)

                        infoCard(title: "Symptoms", icon: "waveform.path.ecg", items: vm.symptoms)
                        infoCard(title: "Precautions", icon: "shield.checkered", items: vm.precautions)

                        if let error = vm.errorMessage {
                            Text(error)
                                .font(.system(size: 13, weight: .medium))
                                .foregroundColor(LiquidTheme.accentPink)
                                .multilineTextAlignment(.center)
                        }

                        LiquidGlassPrimaryButton(
                            title: vm.isSaving ? "Saving..." : "Save to Health Records",
                            icon: vm.isSaving ? nil : "tray.and.arrow.down.fill",
                            tint: LiquidTheme.obsidian,
                            isLoading: vm.isSaving
                        ) {
                            Task { await vm.saveHealthRecord() }
                        }
                        .disabled(vm.isSaving)
                        .padding(.top, 4)
                    }
                    .padding(.horizontal, 18)
                    .padding(.bottom, 34)
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .navigationDestination(isPresented: $vm.saveSuccess) {
                HomeDashboardView()
                    .environmentObject(userSession)
            }
    }

    private func infoCard(title: String, icon: String, items: [String]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .foregroundColor(LiquidTheme.accentPurple)
                Text(title)
                    .font(.system(size: 17, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
            }

            ForEach(items, id: \.self) { item in
                HStack(alignment: .top, spacing: 8) {
                    Circle()
                        .fill(LiquidTheme.accentPurple)
                        .frame(width: 6, height: 6)
                        .padding(.top, 6)
                    Text(item)
                        .font(.system(size: 14))
                        .foregroundColor(.primary.opacity(0.85))
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(18)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.18)
    }
}

fileprivate struct CircularPercentView: View {
    let percent: Int
    let thickness: CGFloat
    let gradient: Gradient
    let backgroundColor: Color

    var body: some View {
        ZStack {
            Circle()
                .stroke(lineWidth: thickness)
                .foregroundColor(backgroundColor)

            Circle()
                .trim(from: 0, to: CGFloat(percent) / 100)
                .rotation(Angle(degrees: -90))
                .stroke(
                    AngularGradient(gradient: gradient, center: .center),
                    style: StrokeStyle(lineWidth: thickness, lineCap: .round)
                )
                .shadow(color: LiquidTheme.accentPurple.opacity(0.22), radius: 5, x: 0, y: 2)
                .animation(.easeOut(duration: 0.6), value: percent)

            VStack(spacing: 1) {
                Text("\(percent)%")
                    .font(.system(size: 20, weight: .bold, design: .rounded))
                    .foregroundColor(LiquidTheme.accentPurple)
                Text("Match")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(.secondary)
            }
        }
    }
}
