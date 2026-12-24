import SwiftUI
import UIKit

struct BreedInfo {
    let name: String
    let imageName: String
    let origin: String
    let lifespan: String
    let size: String
    let temperament: String
    let vaccination: String
    let diet: String
    let grooming: String
}

let allBreeds: [String: BreedInfo] = [

    "Golden Retriever": BreedInfo(
        name: "Golden Retriever",
        imageName: "Golden Retriever.jpeg",
        origin: "Scotland",
        lifespan: "10–12 years",
        size: "Large",
        temperament: "Friendly, intelligent, devoted, gentle, and confident.",
        vaccination: "Core vaccines include Distemper, Parvovirus, and Rabies. Puppies should begin vaccination at 6–8 weeks with boosters every 3–4 weeks.",
        diet: "High-quality protein-rich food. Adult dogs require 2–2.5 cups per day divided into two meals. Omega-3 supports coat health.",
        grooming: "Thick double coat. Brush 2–3 times per week. Bathe once every 4–6 weeks."
    ),

    "Labrador Retriever": BreedInfo(
        name: "Labrador Retriever",
        imageName: "Labrador retriever.jpeg",
        origin: "Canada",
        lifespan: "10–14 years",
        size: "Large",
        temperament: "Outgoing, friendly, intelligent, and energetic.",
        vaccination: "Distemper, Parvovirus, Hepatitis, and Rabies vaccines are essential.",
        diet: "Portion-controlled meals to avoid obesity. 2.5–3 cups daily split into two meals.",
        grooming: "Short coat; brush weekly. Clean ears regularly."
    ),

    "German Shepherd": BreedInfo(
        name: "German Shepherd",
        imageName: "German shepherd.jpeg",
        origin: "Germany",
        lifespan: "9–13 years",
        size: "Large",
        temperament: "Confident, courageous, loyal, and highly intelligent.",
        vaccination: "Core vaccines plus optional vaccines based on lifestyle.",
        diet: "High-protein diet supporting joints. 3–4 cups per day.",
        grooming: "Heavy shedder; brush 2–3 times per week."
    ),

    "Bulldog": BreedInfo(
        name: "Bulldog",
        imageName: "Bulldog.jpeg",
        origin: "England",
        lifespan: "8–10 years",
        size: "Medium",
        temperament: "Calm, courageous, affectionate, and loyal.",
        vaccination: "Vaccination is critical due to health sensitivity.",
        diet: "Low-fat diet. 2–3 cups per day.",
        grooming: "Clean wrinkles daily. Brush weekly."
    ),

    "Poodle": BreedInfo(
        name: "Poodle",
        imageName: "Poodle.jpeg",
        origin: "Germany/France",
        lifespan: "12–15 years",
        size: "Medium",
        temperament: "Highly intelligent, alert, and active.",
        vaccination: "Standard vaccination schedule.",
        diet: "Balanced diet. Portion depends on size category.",
        grooming: "Professional grooming every 4–6 weeks."
    ),

    "Beagle": BreedInfo(
        name: "Beagle",
        imageName: "Beagle.jpeg",
        origin: "England",
        lifespan: "12–15 years",
        size: "Medium",
        temperament: "Curious, friendly, energetic, and food-loving.",
        vaccination: "Standard core vaccines plus outdoor protection.",
        diet: "Strict portion control. 2–3 cups per day.",
        grooming: "Short coat; brush weekly."
    ),

    "Rottweiler": BreedInfo(
        name: "Rottweiler",
        imageName: "Rottweiler.jpeg",
        origin: "Germany",
        lifespan: "8–10 years",
        size: "Large",
        temperament: "Confident, protective, calm, and loyal.",
        vaccination: "Strict puppy vaccination schedule required.",
        diet: "High-protein diet. 4–5 cups per day.",
        grooming: "Low maintenance; brush weekly."
    ),

    "Doberman Pinscher": BreedInfo(
        name: "Doberman Pinscher",
        imageName: "Doberman Pinscher.jpeg",
        origin: "Germany",
        lifespan: "10–13 years",
        size: "Large",
        temperament: "Alert, fearless, energetic, and loyal.",
        vaccination: "Core vaccines with heart health monitoring.",
        diet: "Lean protein-rich food. 3–4 cups daily.",
        grooming: "Short coat; minimal grooming."
    ),

    "Siberian Husky": BreedInfo(
        name: "Siberian Husky",
        imageName: "Siberian Husky.jpeg",
        origin: "Siberia",
        lifespan: "12–14 years",
        size: "Medium–Large",
        temperament: "Energetic, friendly, alert, and mischievous.",
        vaccination: "Core vaccines with outdoor exposure protection.",
        diet: "High-protein, energy-dense food. Smaller portions.",
        grooming: "Heavy seasonal shedding. Brush frequently."
    ),

    "Pug": BreedInfo(
        name: "Pug",
        imageName: "Pug.jpeg",
        origin: "China",
        lifespan: "12–15 years",
        size: "Small",
        temperament: "Playful, loving, charming, and affectionate.",
        vaccination: "Routine vaccines essential due to breathing issues.",
        diet: "Low-calorie meals. 1.5–2 cups per day.",
        grooming: "Clean facial folds daily. Brush weekly."
    ),

    "Chihuahua": BreedInfo(
        name: "Chihuahua",
        imageName: "Chihuahua.jpeg",
        origin: "Mexico",
        lifespan: "14–16 years",
        size: "Small",
        temperament: "Alert, lively, confident, and loyal.",
        vaccination: "Strict vaccination schedule required.",
        diet: "Small frequent meals. 1–1.5 cups daily.",
        grooming: "Minimal grooming. Brush weekly."
    ),

    "Boxer": BreedInfo(
        name: "Boxer",
        imageName: "Boxer.jpeg",
        origin: "Germany",
        lifespan: "10–12 years",
        size: "Large",
        temperament: "Playful, energetic, affectionate, and loyal.",
        vaccination: "Standard vaccines with heart monitoring.",
        diet: "High-protein meals. 3–4 cups daily.",
        grooming: "Short coat; brush weekly."
    )
]

struct BreedDetailView: View {
    @Environment(\.dismiss) private var dismiss
    let breedName: String

    enum DetailSection: String, CaseIterable {
        case overview = "Overview"
        case vaccines = "Vaccines"
        case diet = "Diet"
        case grooming = "Grooming"
    }

    @State private var selectedSection: DetailSection = .overview

    private var breed: BreedInfo {
        allBreeds[breedName] ?? allBreeds["Golden Retriever"]!
    }

    var body: some View {
        ZStack {
            LiquidGlassBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 18) {
                    ZStack(alignment: .topLeading) {
                        Color.clear
                            .frame(height: 270)
                            .overlay(
                                Image(breed.imageName)
                                    .resizable()
                                    .scaledToFill()
                            )
                            .clipped()
                            .overlay(
                                LinearGradient(
                                    colors: [Color.black.opacity(0.20), Color.clear, Color.black.opacity(0.76)],
                                    startPoint: .top,
                                    endPoint: .bottom
                                )
                            )
                            .overlay(alignment: .bottomLeading) {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("BREED GUIDE")
                                        .font(.system(size: 10, weight: .bold, design: .rounded))
                                        .tracking(1.4)
                                        .foregroundColor(Color.white.opacity(0.85))
                                    Text(breed.name)
                                        .font(.system(size: 28, weight: .bold, design: .rounded))
                                        .foregroundColor(.white)
                                }
                                .padding(18)
                            }
                            .clipShape(RoundedRectangle(cornerRadius: 28, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 28, style: .continuous)
                                    .strokeBorder(Color.white.opacity(0.85), lineWidth: 1.2)
                            )
                            .shadow(color: .black.opacity(0.10), radius: 14, y: 6)

                        LiquidGlassBackButton { dismiss() }
                            .padding(14)
                    }

                    HStack(spacing: 10) {
                        StatPill(icon: "globe", label: "Origin", value: breed.origin)
                        StatPill(icon: "heart.fill", label: "Lifespan", value: breed.lifespan)
                        StatPill(icon: "scalemass.fill", label: "Size", value: breed.size)
                    }

                    HStack(spacing: 6) {
                        ForEach(DetailSection.allCases, id: \.self) { section in
                            let active = selectedSection == section
                            Button {
                                withAnimation(.spring(response: 0.3, dampingFraction: 0.8)) {
                                    selectedSection = section
                                }
                            } label: {
                                Text(section.rawValue)
                                    .font(.system(size: 12, weight: .bold, design: .rounded))
                                    .foregroundColor(active ? .white : .primary.opacity(0.70))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 10)
                                    .background(
                                        Group {
                                            if active {
                                                Capsule()
                                                    .fill(
                                                        LinearGradient(
                                                            colors: [LiquidTheme.accentPurple, LiquidTheme.accentCyan],
                                                            startPoint: .leading,
                                                            endPoint: .trailing
                                                        )
                                                    )
                                            }
                                        }
                                    )
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(5)
                    .liquidGlassCapsule(tint: .white, tintOpacity: 0.55, interactive: true)

                    Group {
                        switch selectedSection {
                        case .overview:
                            SectionCard(title: "Temperament", icon: "sparkles") {
                                Text(breed.temperament)
                                    .sectionText()
                            }
                        case .vaccines:
                            SectionCard(title: "Vaccination Schedule", icon: "bandage.fill") {
                                Text(breed.vaccination)
                                    .sectionText()
                            }
                        case .diet:
                            SectionCard(title: "Diet Plan", icon: "fork.knife") {
                                Text(breed.diet)
                                    .sectionText()
                            }
                        case .grooming:
                            SectionCard(title: "Grooming Tips", icon: "scissors") {
                                Text(breed.grooming)
                                    .sectionText()
                            }
                        }
                    }

                    Spacer(minLength: 30)
                }
                .padding(.horizontal, 18)
                .padding(.top, 10)
                .padding(.bottom, 30)
            }
        }
        .preferredColorScheme(.light)
        .navigationBarBackButtonHidden(true)
    }
}

fileprivate struct StatPill: View {
    let icon: String
    let label: String
    let value: String

    var body: some View {
        VStack(spacing: 4) {
            Image(systemName: icon)
                .font(.system(size: 13, weight: .semibold))
                .foregroundColor(LiquidTheme.accentPurple)
            Text(label)
                .font(.system(size: 10, weight: .medium))
                .foregroundColor(.secondary)
            Text(value)
                .font(.system(size: 12, weight: .bold, design: .rounded))
                .foregroundColor(.primary)
                .multilineTextAlignment(.center)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, minHeight: 74)
        .padding(.vertical, 10)
        .padding(.horizontal, 6)
        .liquidGlassCard(cornerRadius: 18, tint: .white, tintOpacity: 0.48)
    }
}

struct SectionCard<Content: View>: View {
    let title: String
    var icon: String = "info.circle.fill"
    let content: Content

    init(title: String, icon: String = "info.circle.fill", @ViewBuilder content: () -> Content) {
        self.title = title
        self.icon = icon
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(LiquidTheme.accentPurple)
                Text(title)
                    .font(.system(size: 17, weight: .bold, design: .rounded))
                    .foregroundColor(.primary)
            }

            VStack(alignment: .leading, spacing: 10) {
                content
            }
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.48)
    }
}

extension View {
    func sectionText() -> some View {
        self
            .font(.system(size: 14))
            .foregroundColor(.primary.opacity(0.85))
            .lineSpacing(4)
    }
}

#Preview {
    BreedDetailView(breedName: "Golden Retriever")
}
