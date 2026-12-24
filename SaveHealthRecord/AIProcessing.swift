import SwiftUI
import UIKit

struct AnalyzingView: View {
    @EnvironmentObject var userSession: UserSession
    let image: UIImage?

    @Environment(\.dismiss) private var dismiss

    @State private var progress: CGFloat = 0.0
    @State private var navigateToReport = false

    @State private var disease: String = ""
    @State private var confidence: Float = 0.0

    @State private var alertMessage: String = ""
    @State private var showAlert: Bool = false
    @State private var navigateBack: Bool = false

    private var reduceMotion: Bool {
        UIAccessibility.isReduceMotionEnabled
    }

    var body: some View {
        ZStack {
            LiquidGlassBackground()

                VStack {
                    VStack(spacing: 6) {
                        Text("AI Skin Scanner")
                            .font(.system(size: 22, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)

                        Text("Analyzing your dog's skin…")
                            .font(.system(size: 14, weight: .medium))
                            .foregroundColor(.secondary)
                    }
                    .padding(.top, 64)

                    Spacer()

                    VStack(spacing: 22) {
                        ZStack {
                            Circle()
                                .stroke(LiquidTheme.accentPurple.opacity(0.14), lineWidth: 14)
                                .frame(width: 140, height: 140)

                            Circle()
                                .trim(from: 0, to: progress)
                                .stroke(
                                    AngularGradient(
                                        gradient: Gradient(colors: [
                                            LiquidTheme.accentPurple,
                                            LiquidTheme.accentCyan,
                                            LiquidTheme.accentPurple
                                        ]),
                                        center: .center
                                    ),
                                    style: StrokeStyle(lineWidth: 14, lineCap: .round)
                                )
                                .rotationEffect(.degrees(-90))
                                .frame(width: 140, height: 140)
                                .shadow(color: LiquidTheme.accentPurple.opacity(0.25), radius: 8)

                            ZStack {
                                Circle()
                                    .fill(Color.white.opacity(0.65))
                                    .frame(width: 82, height: 82)
                                    .liquidGlassCapsule(tint: .white, tintOpacity: 0.60, interactive: false)

                                Image(systemName: "pawprint.fill")
                                    .font(.system(size: 32, weight: .semibold))
                                    .foregroundColor(LiquidTheme.accentPurple)
                            }
                        }

                        VStack(spacing: 4) {
                            Text("Processing image…")
                                .font(.system(size: 17, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)
                            Text("Running on-device skin classifier")
                                .font(.system(size: 12))
                                .foregroundColor(.secondary)
                        }
                    }
                    .padding(32)
                    .frame(maxWidth: 320)
                    .liquidGlassCard(cornerRadius: 30, tint: .white, tintOpacity: 0.52)

                    Spacer()
                }
                .padding(.horizontal)

                VStack {
                    HStack {
                        LiquidGlassBackButton { dismiss() }
                        Spacer()
                    }
                    Spacer()
                }
                .padding(.leading, 20)
                .padding(.top, 16)
            }
            .preferredColorScheme(.light)
            .navigationDestination(isPresented: $navigateToReport) {
                DiseaseReportView(
                    disease: disease,
                    confidence: confidence,
                    image: image,
                    email: userSession.email
                )
                .navigationBarBackButtonHidden(true)
            }
            .alert("Analysis Failed", isPresented: $showAlert) {
                Button("OK") {
                    if navigateBack {
                        dismiss()
                    }
                }
            } message: {
                Text(alertMessage)
            }
            .onAppear {
                startProgress()
                runPrediction()
            }
            .navigationBarHidden(true)
    }

    private func startProgress() {
        if reduceMotion {
            progress = 0.85
        } else {
            withAnimation(.easeOut(duration: 1.2)) {
                progress = 0.85
            }
        }
    }

    private func runPrediction() {
        guard let image else {
            DispatchQueue.main.async {
                self.alertMessage = "No image received. Please upload a clear dog skin image."
                self.showAlert = true
                self.navigateBack = true
            }
            return
        }

        guard let classifier = DogSkinClassifier() else {
            DispatchQueue.main.async {
                self.alertMessage = "AI model failed to load. Please try again later."
                self.showAlert = true
                self.navigateBack = true
            }
            return
        }

        DispatchQueue.global(qos: .userInitiated).async {
            guard let result = classifier.predict(image: image) else {
                DispatchQueue.main.async {
                    self.alertMessage = "Image not recognized. Please upload a clear dog skin image."
                    self.showAlert = true
                    self.navigateBack = true
                }
                return
            }

            DispatchQueue.main.async {
                self.disease = result.label.lowercased()
                self.confidence = result.confidence

                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                    self.navigateToReport = true
                }
            }
        }
    }
}

#Preview {
    AnalyzingView(image: nil)
        .environmentObject(UserSession())
}
