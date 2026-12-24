import SwiftUI

struct ForgotPasswordView: View {
    @EnvironmentObject var userSession: UserSession
    @Environment(\.dismiss) private var dismiss
    @State private var userName: String = ""
    @State private var email: String = ""
    @State private var newPassword: String = ""
    @State private var confirmPassword: String = ""

    @State private var navigateToLogin = false

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 22) {
                        LiquidGlassSectionHeader(
                            title: "Reset Password",
                            subtitle: "Verify your account and choose a new password",
                            showBack: true,
                            onBack: { dismiss() }
                        )
                        .padding(.horizontal, 18)
                        .padding(.top, 16)

                        VStack(spacing: 14) {
                            LabeledField(title: "Full Name", icon: "person.fill") {
                                TextField("Enter your name", text: $userName)
                                    .autocapitalization(.none)
                                    .disableAutocorrection(true)
                            }

                            LabeledField(title: "Email ID", icon: "envelope.fill") {
                                TextField("example@mail.com", text: $email)
                                    .keyboardType(.emailAddress)
                                    .autocapitalization(.none)
                                    .disableAutocorrection(true)
                            }

                            LabeledField(title: "New Password", icon: "lock.fill") {
                                PasswordField(
                                    placeholder: "Enter new password",
                                    text: $newPassword
                                )
                            }

                            LabeledField(title: "Confirm New Password", icon: "checkmark.shield.fill") {
                                PasswordField(
                                    placeholder: "Confirm password",
                                    text: $confirmPassword
                                )
                            }

                            if !newPassword.isEmpty {
                                VStack(alignment: .leading, spacing: 4) {
                                    ruleRow("At least 8 characters", met: newPassword.count >= 8)
                                    ruleRow("One uppercase letter (A–Z)", met: newPassword.range(of: "[A-Z]", options: .regularExpression) != nil)
                                    ruleRow("Passwords match", met: !confirmPassword.isEmpty && newPassword == confirmPassword)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(.top, 4)
                            }
                        }
                        .padding(20)
                        .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.18)
                        .padding(.horizontal, 18)

                        LiquidGlassPrimaryButton(
                            title: "Validate & Update",
                            icon: "checkmark.shield.fill",
                            tint: LiquidTheme.obsidian
                        ) {
                            if isValidPassword(newPassword),
                               newPassword == confirmPassword {
                                navigateToLogin = true
                            }
                        }
                        .padding(.horizontal, 18)
                    }
                    .padding(.bottom, 30)
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .navigationDestination(isPresented: $navigateToLogin) {
                LoginScreen().navigationBarBackButtonHidden(true)
            }
        }
    }

    private func ruleRow(_ text: String, met: Bool) -> some View {
        HStack(spacing: 6) {
            Image(systemName: met ? "checkmark.circle.fill" : "circle")
                .font(.system(size: 12))
                .foregroundColor(met ? LiquidTheme.accentTeal : .secondary)
            Text(text)
                .font(.system(size: 11, weight: .medium))
                .foregroundColor(met ? LiquidTheme.accentTeal : .secondary)
        }
    }

    private func isValidPassword(_ password: String) -> Bool {
        guard password.count >= 8 else { return false }
        let hasUppercase =
            password.range(of: "[A-Z]", options: .regularExpression) != nil
        return hasUppercase
    }
}

fileprivate struct PasswordField: View {
    let placeholder: String
    @Binding var text: String
    @State private var isSecure: Bool = true

    var body: some View {
        HStack(spacing: 8) {
            Group {
                if isSecure {
                    SecureField(placeholder, text: $text)
                } else {
                    TextField(placeholder, text: $text)
                }
            }
            .autocapitalization(.none)
            .disableAutocorrection(true)

            Button(action: { isSecure.toggle() }) {
                Image(systemName: isSecure ? "eye.slash.fill" : "eye.fill")
                    .foregroundColor(.secondary)
            }
            .buttonStyle(.plain)
        }
    }
}

fileprivate struct LabeledField<Content: View>: View {
    let title: String
    let icon: String
    let content: Content

    init(title: String, icon: String, @ViewBuilder content: () -> Content) {
        self.title = title
        self.icon = icon
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.system(size: 12, weight: .semibold))
                .foregroundColor(.secondary)

            LiquidGlassFieldContainer(icon: icon) {
                content
            }
        }
    }
}

#Preview {
    ForgotPasswordView()
}
