import SwiftUI

struct LoginScreen: View {
    @EnvironmentObject var userSession: UserSession
    @StateObject private var vm = LoginViewModel()

    @State private var showPassword = false
    @State private var navigateToSignUp = false
    @State private var navigateToForgot = false

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 24) {
                        Spacer().frame(height: 28)

                        VStack(spacing: 12) {
                            ZStack {
                                Circle()
                                    .fill(LiquidTheme.accentPurple.opacity(0.14))
                                    .frame(width: 76, height: 76)
                                    .liquidGlassCapsule(tint: .white, tintOpacity: 0.55, interactive: false)

                                Image(systemName: "pawprint.fill")
                                    .font(.system(size: 32, weight: .semibold))
                                    .foregroundStyle(
                                        LinearGradient(
                                            colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                                            startPoint: .topLeading,
                                            endPoint: .bottomTrailing
                                        )
                                    )
                            }

                            Text("Welcome Back")
                                .font(.system(size: 32, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)

                            Text("Sign in to continue caring for your dog")
                                .font(.system(size: 14, weight: .medium))
                                .foregroundColor(.secondary)
                        }

                        VStack(alignment: .leading, spacing: 14) {
                            Text("Email")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(.secondary)

                            LiquidGlassFieldContainer(icon: "envelope.fill") {
                                TextField("Enter your mail address", text: $vm.email)
                                    .autocapitalization(.none)
                                    .disableAutocorrection(true)
                                    .keyboardType(.emailAddress)
                            }

                            if vm.showRules && !vm.email.lowercased().hasSuffix("@gmail.com") {
                                Text("Email must end with @gmail.com")
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundColor(LiquidTheme.accentPink)
                            }

                            Text("Password")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(.secondary)
                                .padding(.top, 4)

                            LiquidGlassFieldContainer(icon: "lock.fill") {
                                Group {
                                    if showPassword {
                                        TextField("Enter your password", text: $vm.password)
                                    } else {
                                        SecureField("Enter your password", text: $vm.password)
                                    }
                                }
                                .autocapitalization(.none)
                                .disableAutocorrection(true)

                                Button {
                                    showPassword.toggle()
                                } label: {
                                    Image(systemName: showPassword ? "eye.slash.fill" : "eye.fill")
                                        .foregroundColor(.secondary)
                                }
                            }

                            if vm.showRules && vm.password.count < 8 {
                                Text("Password must be at least 8 characters")
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundColor(LiquidTheme.accentPink)
                            }

                            HStack {
                                Spacer()
                                Button {
                                    navigateToForgot = true
                                } label: {
                                    Text("Forgot Password?")
                                        .font(.system(size: 13, weight: .semibold))
                                        .foregroundColor(LiquidTheme.accentPurple)
                                }
                            }
                            .padding(.top, 2)
                        }
                        .padding(22)
                        .liquidGlassCard(cornerRadius: 28, tint: .white, tintOpacity: 0.18)
                        .padding(.horizontal, 18)

                        LiquidGlassPrimaryButton(
                            title: vm.isLoading ? "Logging in..." : "Login",
                            icon: vm.isLoading ? nil : "arrow.right",
                            tint: LiquidTheme.obsidian,
                            isLoading: vm.isLoading
                        ) {
                            vm.showRules = true
                            vm.login()
                        }
                        .disabled(vm.isLoading)
                        .padding(.horizontal, 18)

                        HStack(spacing: 6) {
                            Text("Don’t have an account?")
                                .font(.system(size: 14))
                                .foregroundColor(.secondary)
                            Button {
                                navigateToSignUp = true
                            } label: {
                                Text("Sign Up")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundColor(LiquidTheme.accentPurple)
                            }
                        }
                        .padding(.vertical, 10)
                        .padding(.horizontal, 20)
                        .liquidGlassCapsule(tint: .white, tintOpacity: 0.20, interactive: false)

                        Spacer().frame(height: 24)
                    }
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .navigationDestination(isPresented: $vm.isLoggedIn) {
                MainTabView().navigationBarBackButtonHidden(true)
            }
            .navigationDestination(isPresented: $navigateToSignUp) {
                SignUpView()
            }
            .navigationDestination(isPresented: $navigateToForgot) {
                ForgotPasswordView()
            }
            .onChange(of: vm.isLoggedIn) { success in
                if success {
                    userSession.startSession(email: vm.email)
                }
            }
            .alert("Dogzy", isPresented: .constant(vm.errorMessage != nil)) {
                Button("OK") { vm.errorMessage = nil }
            } message: {
                Text(vm.errorMessage ?? "")
            }
        }
    }
}

#Preview {
    LoginScreen()
        .environmentObject(UserSession())
}
