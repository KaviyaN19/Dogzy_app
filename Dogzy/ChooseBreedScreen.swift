import SwiftUI

struct ChooseBreedView: View {
    @EnvironmentObject var userSession: UserSession
    @Environment(\.dismiss) private var dismiss

    struct Breed: Identifiable {
        let id = UUID()
        let name: String
        let imageName: String?
    }

    private let breeds: [Breed] = [
        Breed(name: "Labrador Retriever", imageName: "Labrador retriever.jpeg"),
        Breed(name: "German Shepherd", imageName: "German shepherd.jpeg"),
        Breed(name: "Golden Retriever", imageName: "Golden Retriever.jpeg"),
        Breed(name: "Bulldog", imageName: "Bulldog.jpeg"),
        Breed(name: "Poodle", imageName: "Poodle.jpeg"),
        Breed(name: "Beagle", imageName: "Beagle.jpeg"),
        Breed(name: "Rottweiler", imageName: "Rottweiler.jpeg"),
        Breed(name: "Doberman Pinscher", imageName: "Doberman Pinscher.jpeg"),
        Breed(name: "Siberian Husky", imageName: "Siberian Husky.jpeg"),
        Breed(name: "Pug", imageName: "Pug.jpeg"),
        Breed(name: "Chihuahua", imageName: "Chihuahua.jpeg"),
        Breed(name: "Boxer", imageName: "Boxer.jpeg")
    ]

    @State private var selectedBreedID: UUID? = nil
    @State private var searchText: String = ""

    private var filteredBreeds: [Breed] {
        if searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return breeds
        }
        return breeds.filter { $0.name.localizedCaseInsensitiveContains(searchText) }
    }

    private let columns = [
        GridItem(.flexible(), spacing: 14),
        GridItem(.flexible(), spacing: 14)
    ]

    var body: some View {
        ZStack {
            LiquidGlassBackground()

                VStack(spacing: 14) {
                    LiquidGlassSectionHeader(
                        title: "Dog Breeds",
                        subtitle: "Tap any breed to explore its care guide",
                        showBack: true,
                        onBack: { dismiss() }
                    )
                    .padding(.horizontal, 18)
                    .padding(.top, 12)

                    LiquidGlassFieldContainer(icon: "magnifyingglass") {
                        TextField("Search breeds...", text: $searchText)
                            .font(.system(size: 14))
                            .autocapitalization(.none)
                        if !searchText.isEmpty {
                            Button {
                                searchText = ""
                            } label: {
                                Image(systemName: "xmark.circle.fill")
                                    .foregroundColor(.secondary)
                            }
                        }
                    }
                    .padding(.horizontal, 18)

                    ScrollView(showsIndicators: false) {
                        LazyVGrid(columns: columns, spacing: 14) {
                            ForEach(filteredBreeds) { breed in
                                NavigationLink(
                                    destination: BreedDetailView(breedName: breed.name)
                                ) {
                                    BreedCard(
                                        breed: breed,
                                        isSelected: selectedBreedID == breed.id
                                    )
                                }
                                .buttonStyle(.plain)
                                .simultaneousGesture(
                                    TapGesture().onEnded {
                                        withAnimation(.easeInOut) {
                                            selectedBreedID = breed.id
                                        }
                                    }
                                )
                            }
                        }
                        .padding(.horizontal, 18)
                        .padding(.top, 4)

                        Text("More breeds coming soon")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundColor(.secondary)
                            .padding(.top, 16)
                            .padding(.bottom, 36)
                    }
                }
            }
            .preferredColorScheme(.light)
            .navigationBarHidden(true)
    }
}

fileprivate struct BreedCard: View {
    let breed: ChooseBreedView.Breed
    let isSelected: Bool

    var body: some View {
        ZStack(alignment: .bottom) {
            Color.clear
                .frame(height: 152)
                .overlay(
                    Group {
                        if let imageName = breed.imageName, UIImage(named: imageName) != nil {
                            Image(imageName)
                                .resizable()
                                .scaledToFill()
                        } else {
                            Rectangle()
                                .fill(Color.white.opacity(0.6))
                                .overlay(
                                    Image(systemName: "photo")
                                        .font(.system(size: 28, weight: .semibold))
                                        .foregroundColor(.secondary)
                                )
                        }
                    }
                )
                .clipped()

            LinearGradient(
                colors: [Color.clear, Color.black.opacity(0.62)],
                startPoint: .center,
                endPoint: .bottom
            )

            HStack(spacing: 6) {
                Text(breed.name)
                    .font(.system(size: 13, weight: .bold, design: .rounded))
                    .foregroundColor(.white)
                    .lineLimit(1)
                Spacer()
                Image(systemName: "chevron.right")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundColor(.white.opacity(0.85))
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 10)
            .background(.ultraThinMaterial)
        }
        .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .strokeBorder(
                    isSelected ? LiquidTheme.accentPurple : Color.white.opacity(0.85),
                    lineWidth: isSelected ? 2.0 : 1.1
                )
        )
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 6)
    }
}

#Preview {
    ChooseBreedView()
        .environmentObject(UserSession())
}
