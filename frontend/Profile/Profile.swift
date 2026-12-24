import SwiftUI
import PhotosUI

struct ProfileView: View {

    @EnvironmentObject var userSession: UserSession
    @StateObject private var vm = ProfileViewModel()

    @State private var pickedImage: UIImage?
    @State private var selectedPhoto: PhotosPickerItem?

    @State private var isEditing = false
    @State private var showLogoutAlert = false
    @State private var navigateToLogin = false
    @State private var showDeleteAlert = false

    @State private var showAlert = false
    @State private var alertMessage = ""

    var body: some View {
        NavigationStack {
            ZStack {
                LiquidGlassBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 20) {
                        headerView
                        profileImageSection

                        profileCard(title: "Personal Information", icon: "person.fill") {
                            profileRow("Name", $vm.fullName, editable: isEditing)
                            Divider()
                            profileRow("Mobile", $vm.mobile, editable: isEditing)
                        }

                        profileCard(title: "Pet Information", icon: "pawprint.fill") {
                            profileRow("Pet Name", $vm.petName, editable: isEditing)
                            Divider()
                            profileRow("Age", $vm.petAge, editable: isEditing)
                            Divider()
                            profileRow("Weight", $vm.petWeight, editable: isEditing)
                            Divider()
                            profileRow("Breed", $vm.petBreed, editable: false)
                        }

                        actionButtons
                        Spacer().frame(height: 92)
                    }
                    .padding(.horizontal, 18)
                }

                if showLogoutAlert {
                    logoutPopup
                }

                if showDeleteAlert {
                    deleteAccountPopup
                }
            }
            .preferredColorScheme(.light)
            .navigationDestination(isPresented: $navigateToLogin) {
                WelcomeScreen().navigationBarBackButtonHidden(true)
            }
        }
        .navigationBarHidden(true)
        .onAppear {
            vm.fetchProfile(
                sessionEmail: userSession.email,
                userSession: userSession
            )
        }
        .onChange(of: selectedPhoto) { newValue in
            Task {
                guard
                    let data = try? await newValue?.loadTransferable(type: Data.self),
                    let image = UIImage(data: data)
                else { return }
                pickedImage = image
            }
        }
        .onChange(of: vm.errorMessage) { msg in
            if let msg {
                alertMessage = msg
                showAlert = true
            }
        }
        .onChange(of: vm.successMessage) { msg in
            if let msg {
                alertMessage = msg
                showAlert = true

                if msg.contains("deleted") {
                    navigateToLogin = true
                }
            }
        }
        .alert("Dogzy", isPresented: $showAlert) {
            Button("OK") {
                vm.errorMessage = nil
                vm.successMessage = nil
            }
        } message: {
            Text(alertMessage)
        }
    }

    private var headerView: some View {
        HStack {
            Text("Profile")
                .font(.system(size: 28, weight: .bold, design: .rounded))
                .foregroundColor(.primary)

            Spacer()

            Button {
                if isEditing {
                    vm.updateProfile(
                        sessionEmail: userSession.email,
                        profileImage: pickedImage
                    )

                    userSession.petName = vm.petName
                    userSession.petBreed = vm.petBreed
                    userSession.petAge = vm.petAge
                    userSession.petImage = pickedImage
                    userSession.petImageURL = vm.profileImageURL ?? ""

                    isEditing = false
                } else {
                    isEditing = true
                }
            } label: {
                Text(isEditing ? "Save" : "Edit")
                    .font(.system(size: 14, weight: .semibold, design: .rounded))
                    .foregroundColor(isEditing ? .white : LiquidTheme.accentPurple)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .background(
                        Group {
                            if isEditing {
                                Capsule().fill(LiquidTheme.accentPurple)
                            }
                        }
                    )
                    .liquidGlassCapsule(
                        tint: isEditing ? LiquidTheme.accentPurple : .white,
                        tintOpacity: isEditing ? 0.35 : 0.55,
                        interactive: true
                    )
            }
            .buttonStyle(.plain)
            .disabled(vm.isLoading)
        }
        .padding(.top, 16)
    }

    private var profileImageSection: some View {
        VStack(spacing: 10) {
            PhotosPicker(selection: $selectedPhoto, matching: .images) {
                ZStack(alignment: .bottomTrailing) {
                    profileImageView

                    if isEditing {
                        Image(systemName: "camera.fill")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundColor(.white)
                            .padding(8)
                            .background(Circle().fill(LiquidTheme.accentPurple))
                            .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                    }
                }
            }
            .disabled(!isEditing)

            Text(vm.fullName.isEmpty ? "Dogzy Member" : vm.fullName)
                .font(.system(size: 20, weight: .bold, design: .rounded))
                .foregroundColor(.primary)

            Text(vm.email)
                .font(.system(size: 13))
                .foregroundColor(.secondary)
        }
        .padding(.vertical, 6)
    }

    private var profileImageView: some View {
        ZStack {
            Circle()
                .strokeBorder(
                    LinearGradient(
                        colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ),
                    lineWidth: 2.5
                )
                .frame(width: 112, height: 112)

            if let pickedImage {
                Image(uiImage: pickedImage)
                    .resizable()
                    .scaledToFill()
                    .frame(width: 104, height: 104)
                    .clipShape(Circle())
            } else if let urlStr = vm.profileImageURL,
                      let url = URL(string: urlStr) {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .success(let image):
                        image.resizable().scaledToFill()
                    default:
                        Image(systemName: "person.fill")
                            .font(.system(size: 40))
                            .foregroundColor(.secondary)
                    }
                }
                .frame(width: 104, height: 104)
                .clipShape(Circle())
            } else {
                Image(systemName: "person.fill")
                    .font(.system(size: 40))
                    .foregroundColor(.secondary)
            }
        }
    }

    private var actionButtons: some View {
        VStack(spacing: 12) {
            Button {
                showLogoutAlert = true
            } label: {
                Text("Log out")
                    .font(.system(size: 16, weight: .semibold, design: .rounded))
                    .foregroundColor(LiquidTheme.accentAmber)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 15)
                    .liquidGlassCard(cornerRadius: 18, tint: .white, tintOpacity: 0.22, interactive: true)
            }
            .buttonStyle(.plain)

            Button {
                showDeleteAlert = true
            } label: {
                Text("Delete Account")
                    .font(.system(size: 16, weight: .semibold, design: .rounded))
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 15)
                    .background(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .fill(Color.red.opacity(0.88))
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .strokeBorder(Color.white.opacity(0.45), lineWidth: 1)
                    )
            }
            .buttonStyle(.plain)
        }
    }

    private var logoutPopup: some View {
        let session = userSession

        return confirmationPopup(
            title: "Log out?",
            message: "You will be logged out from your account.",
            confirmText: "Log out",
            confirmColor: LiquidTheme.accentAmber
        ) {
            session.clear()
            vm.reset()
            navigateToLogin = true
            showLogoutAlert = false
        } cancelAction: {
            showLogoutAlert = false
        }
    }

    private var deleteAccountPopup: some View {
        let session = userSession

        return confirmationPopup(
            title: "Delete Account?",
            message: "This action is permanent. All your data will be deleted.",
            confirmText: "Delete",
            confirmColor: .red
        ) {
            vm.deleteAccount(
                sessionEmail: session.email,
                userSession: session
            )
            showDeleteAlert = false
        } cancelAction: {
            showDeleteAlert = false
        }
    }

    private func profileCard<Content: View>(
        title: String,
        icon: String,
        @ViewBuilder content: () -> Content
    ) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .foregroundColor(LiquidTheme.accentPurple)
                Text(title)
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
            }
            content()
        }
        .padding(18)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.18)
    }

    private func profileRow(
        _ label: String,
        _ text: Binding<String>,
        editable: Bool
    ) -> some View {
        HStack {
            Text(label)
                .foregroundColor(.secondary)
                .font(.system(size: 14, weight: .medium))

            Spacer()

            if editable {
                TextField("", text: text)
                    .multilineTextAlignment(.trailing)
                    .foregroundColor(.primary)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .fill(Color.white.opacity(0.75))
                    )
                    .frame(width: 160)
            } else {
                Text(text.wrappedValue)
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(.primary)
                    .multilineTextAlignment(.trailing)
                    .lineLimit(1)
            }
        }
    }

    private func confirmationPopup(
        title: String,
        message: String,
        confirmText: String,
        confirmColor: Color,
        confirmAction: @escaping () -> Void,
        cancelAction: @escaping () -> Void
    ) -> some View {
        ZStack {
            Color.black.opacity(0.32)
                .ignoresSafeArea()

            VStack(spacing: 16) {
                Text(title)
                    .font(.title3)
                    .fontWeight(.bold)
                    .foregroundColor(.primary)

                Text(message)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                    .multilineTextAlignment(.center)

                HStack(spacing: 12) {
                    Button("Cancel", action: cancelAction)
                        .popupButton(bg: Color.white.opacity(0.75), text: .primary)

                    Button(confirmText, action: confirmAction)
                        .popupButton(bg: confirmColor, text: .white)
                }
            }
            .padding(24)
            .liquidGlassCard(cornerRadius: 28, tint: .white, tintOpacity: 0.65)
            .padding(.horizontal, 36)
        }
    }
}

fileprivate extension View {
    func popupButton(bg: Color, text: Color = .primary) -> some View {
        self
            .font(.system(size: 15, weight: .semibold, design: .rounded))
            .frame(maxWidth: .infinity)
            .padding(.vertical, 13)
            .background(bg)
            .foregroundColor(text)
            .cornerRadius(14)
    }
}

#Preview {
    ProfileView()
        .environmentObject(UserSession())
}
