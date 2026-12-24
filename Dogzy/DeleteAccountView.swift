import SwiftUI

struct DeleteAccountView: View {

    @Environment(\.dismiss) private var dismiss
    @State private var navigateToLogin = false
    @State private var showDeletePrompt = false

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                VStack(spacing: 24) {
                    HStack {
                        LiquidGlassBackButton { dismiss() }
                        Spacer()
                    }
                    .padding(.horizontal, 18)
                    .padding(.top, 12)

                    Spacer()

                    ZStack {
                        Circle()
                            .fill(Color.red.opacity(0.14))
                            .frame(width: 96, height: 96)
                            .liquidGlassCapsule(tint: .red, tintOpacity: 0.14, interactive: false)

                        Image(systemName: "exclamationmark.triangle.fill")
                            .font(.system(size: 44))
                            .foregroundColor(.red)
                    }

                    Text("Delete Account")
                        .font(.system(size: 28, weight: .bold, design: .rounded))
                        .foregroundColor(.primary)

                    VStack(spacing: 12) {
                        Text("This action cannot be undone.")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)

                        Text("""
Deleting your account will permanently remove:
• Your profile details
• Pet information
• Health records
• Saved reports

You will not be able to recover this data.
""")
                        .font(.system(size: 14))
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                        .lineSpacing(3)
                    }
                    .padding(22)
                    .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.18)
                    .padding(.horizontal, 18)

                    Spacer()

                    VStack(spacing: 12) {
                        LiquidGlassPrimaryButton(
                            title: "Delete My Account",
                            tint: .red
                        ) {
                            showDeletePrompt = true
                        }

                        Button {
                            dismiss()
                        } label: {
                            Text("Cancel")
                                .font(.system(size: 16, weight: .semibold, design: .rounded))
                                .foregroundColor(.primary)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 15)
                                .liquidGlassCapsule(tint: .white, tintOpacity: 0.22, interactive: true)
                        }
                        .buttonStyle(.plain)
                    }
                    .padding(.horizontal, 18)
                    .padding(.bottom, 28)
                }

                if showDeletePrompt {
                    Color.black.opacity(0.32)
                        .ignoresSafeArea()

                    VStack(spacing: 16) {
                        Image(systemName: "exclamationmark.triangle.fill")
                            .font(.system(size: 42))
                            .foregroundColor(.red)

                        Text("Are you sure?")
                            .font(.title3)
                            .fontWeight(.bold)
                            .foregroundColor(.primary)

                        Text("Your account and all data will be permanently deleted.")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                            .multilineTextAlignment(.center)

                        HStack(spacing: 12) {
                            Button("Cancel") {
                                showDeletePrompt = false
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 13)
                            .background(Color.white.opacity(0.75))
                            .foregroundColor(.primary)
                            .cornerRadius(14)

                            Button("Delete") {
                                showDeletePrompt = false
                                navigateToLogin = true
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 13)
                            .background(Color.red)
                            .foregroundColor(.white)
                            .cornerRadius(14)
                        }
                    }
                    .padding(24)
                    .liquidGlassCard(cornerRadius: 28, tint: .white, tintOpacity: 0.65)
                    .padding(.horizontal, 36)
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .navigationDestination(isPresented: $navigateToLogin) {
                WelcomeScreen().navigationBarBackButtonHidden(true)
            }
        }
    }
}

#Preview {
    DeleteAccountView()
}
