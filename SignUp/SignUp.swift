import SwiftUI

struct SignUpView: View {
    @EnvironmentObject var userSession: UserSession
    @StateObject private var vm = SignUpViewModel()
    @Environment(\.dismiss) private var dismiss

    @State private var showPassword = false
    @State private var navigateToLogin = false

    private let dogBreeds = [
        "Labrador Retriever", "German Shepherd", "Golden Retriever", "Bulldog",
        "Poodle", "Beagle", "Rottweiler", "Doberman Pinscher",
        "Siberian Husky", "Pug", "Chihuahua", "Boxer"
    ]

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 18) {
                        LiquidGlassSectionHeader(
                            title: "Create Account",
                            subtitle: "Set up your profile and your dog's details",
                            showBack: true,
                            onBack: { dismiss() }
                        )
                        .padding(.horizontal, 18)
                        .padding(.top, 12)

                        VStack(alignment: .leading, spacing: 12) {
                            Text("Account Details")
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)

                            LabelText("Full Name")
                            RoundedInputTextField(text: $vm.fullName, placeholder: "Enter your name", icon: "person.fill")

                            LabelText("Email")
                            RoundedInputTextField(
                                text: $vm.email,
                                placeholder: "Enter your email address",
                                icon: "envelope.fill",
                                keyboard: .emailAddress
                            )

                            if vm.showRules {
                                Text("Email must end with @gmail.com")
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundColor(vm.isValidEmail(vm.email) ? LiquidTheme.accentTeal : LiquidTheme.accentPink)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }

                            LabelText("Password")
                            PasswordField(
                                password: $vm.password,
                                show: $showPassword,
                                placeholder: "Create a Password"
                            )

                            if vm.showRules {
                                VStack(alignment: .leading, spacing: 4) {
                                    PasswordRule(text: "At least 8 characters", isValid: vm.password.count >= 8)
                                    PasswordRule(text: "One uppercase letter (A–Z)", isValid: vm.password.range(of: "[A-Z]", options: .regularExpression) != nil)
                                    PasswordRule(text: "One number or symbol", isValid: vm.password.range(of: "[0-9!@#$%^&*()_+=-]", options: .regularExpression) != nil)
                                }
                                .padding(.top, 2)
                            }

                            LabelText("Mobile Number")
                            RoundedInputTextField(
                                text: $vm.mobile,
                                placeholder: "Enter your Mobile No",
                                icon: "phone.fill",
                                keyboard: .phonePad
                            )
                        }
                        .padding(18)
                        .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.18)
                        .padding(.horizontal, 18)

                        VStack(alignment: .leading, spacing: 12) {
                            Text("Pet Profile")
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)

                            LabelText("Pet Name")
                            RoundedInputTextField(text: $vm.petName, placeholder: "e.g., Buddy", icon: "pawprint.fill")

                            HStack(spacing: 12) {
                                VStack(alignment: .leading, spacing: 6) {
                                    LabelText("Pet Age (years)")
                                    RoundedInputTextField(text: $vm.petAge, placeholder: "e.g., 2", keyboard: .numberPad)
                                }

                                VStack(alignment: .leading, spacing: 6) {
                                    LabelText("Pet Weight")
                                    RoundedInputTextField(text: $vm.petWeight, placeholder: "e.g., 15 kg", keyboard: .decimalPad)
                                }
                            }

                            LabelText("Pet Breed")
                            Menu {
                                ForEach(dogBreeds, id: \.self) { breed in
                                    Button { vm.petBreed = breed } label: {
                                        Text(breed)
                                    }
                                }
                            } label: {
                                LiquidGlassFieldContainer(icon: "dog.fill") {
                                    Text(vm.petBreed.isEmpty ? "Select your pet breed" : vm.petBreed)
                                        .foregroundColor(vm.petBreed.isEmpty ? .secondary : .primary)
                                        .font(.system(size: 14))
                                    Spacer()
                                    Image(systemName: "chevron.down")
                                        .font(.system(size: 12, weight: .semibold))
                                        .foregroundColor(.secondary)
                                }
                            }
                        }
                        .padding(18)
                        .liquidGlassCard(cornerRadius: 26, tint: .white, tintOpacity: 0.18)
                        .padding(.horizontal, 18)

                        LiquidGlassPrimaryButton(
                            title: "Register",
                            icon: "checkmark.circle.fill",
                            tint: LiquidTheme.obsidian
                        ) {
                            vm.register()
                        }
                        .padding(.horizontal, 18)

                        HStack(spacing: 6) {
                            Text("Already have an account?")
                                .font(.system(size: 13))
                                .foregroundColor(.secondary)
                            Button("Log In") {
                                navigateToLogin = true
                            }
                            .font(.system(size: 13, weight: .bold))
                            .foregroundColor(LiquidTheme.accentPurple)
                        }
                        .padding(.vertical, 10)
                        .padding(.horizontal, 20)
                        .liquidGlassCapsule(tint: .white, tintOpacity: 0.20, interactive: false)

                        Spacer().frame(height: 30)
                    }
                    .frame(maxWidth: 440)
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
            .navigationDestination(isPresented: $vm.isRegistered) {
                MainTabView().navigationBarBackButtonHidden(true)
            }
            .onChange(of: vm.isRegistered) { registered in
                if registered {
                    userSession.startSession(
                        email: vm.email,
                        fullName: vm.fullName,
                        petName: vm.petName,
                        petBreed: vm.petBreed,
                        petAge: vm.petAge
                    )
                }
            }
            .navigationDestination(isPresented: $navigateToLogin) {
                LoginScreen()
            }
            .alert("Dogzy", isPresented: .constant(vm.errorMessage != nil)) {
                Button("OK") {
                    vm.errorMessage = nil
                }
            } message: {
                Text(vm.errorMessage ?? "")
            }
        }
    }
}

fileprivate struct LabelText: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text)
            .font(.system(size: 12, weight: .semibold))
            .foregroundColor(.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

fileprivate struct RoundedInputTextField: View {
    @Binding var text: String
    var placeholder: String
    var icon: String? = nil
    var keyboard: UIKeyboardType = .default

    var body: some View {
        LiquidGlassFieldContainer(icon: icon) {
            TextField(placeholder, text: $text)
                .keyboardType(keyboard)
                .autocapitalization(.none)
                .disableAutocorrection(true)
                .font(.system(size: 14))
        }
    }
}

fileprivate struct PasswordField: View {
    @Binding var password: String
    @Binding var show: Bool
    var placeholder: String

    var body: some View {
        LiquidGlassFieldContainer(icon: "lock.fill") {
            Group {
                if show {
                    TextField(placeholder, text: $password)
                } else {
                    SecureField(placeholder, text: $password)
                }
            }
            .font(.system(size: 14))
            .autocapitalization(.none)
            .disableAutocorrection(true)

            Button {
                show.toggle()
            } label: {
                Image(systemName: show ? "eye.slash.fill" : "eye.fill")
                    .foregroundColor(.secondary)
            }
        }
    }
}

fileprivate struct PasswordRule: View {
    let text: String
    let isValid: Bool

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: isValid ? "checkmark.circle.fill" : "xmark.circle.fill")
                .font(.system(size: 12))
                .foregroundColor(isValid ? LiquidTheme.accentTeal : LiquidTheme.accentPink)

            Text(text)
                .font(.system(size: 11, weight: .medium))
                .foregroundColor(isValid ? LiquidTheme.accentTeal : LiquidTheme.accentPink)
        }
    }
}

#Preview {
    SignUpView()
        .environmentObject(UserSession())
}
