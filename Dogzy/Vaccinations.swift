import SwiftUI

struct BreedVaccinationTip: Identifiable {
    let id = UUID()
    let breed: String
    let tips: [String]
}

struct BreedVaccinationTipsView: View {
    @Environment(\.dismiss) private var dismiss
    let selectedBreed: String

    private let breedTips: [BreedVaccinationTip] = [
        BreedVaccinationTip(
            breed: "Labrador Retriever",
            tips: [
                "Core vaccines like Rabies and DHPP are commonly recommended for overall protection.",
                "An active outdoor lifestyle may increase exposure to Leptospirosis in some regions.",
                "Frequent social interaction may require discussion about Bordetella vaccination."
            ]
        ),
        BreedVaccinationTip(
            breed: "German Shepherd",
            tips: [
                "Core vaccinations form the foundation of disease prevention.",
                "Some dogs may be more sensitive to infections, making timely boosters important.",
                "Additional vaccination needs depend on lifestyle and veterinary guidance."
            ]
        ),
        BreedVaccinationTip(
            breed: "Golden Retriever",
            tips: [
                "Core vaccines are part of standard preventive care.",
                "Social and outdoor activity may increase kennel cough exposure risk.",
                "Tick exposure in some regions may require discussion about Lyme disease prevention."
            ]
        ),
        BreedVaccinationTip(
            breed: "Bulldog",
            tips: [
                "Core vaccinations are commonly recommended for general health.",
                "Individual health conditions should be considered before vaccinations.",
                "Vaccination plans should always be guided by a licensed veterinarian."
            ]
        ),
        BreedVaccinationTip(
            breed: "Poodle",
            tips: [
                "Core vaccines provide essential protection against serious diseases.",
                "Boarding and grooming activities may increase exposure to Bordetella.",
                "Regional disease risks may influence additional vaccination considerations."
            ]
        ),
        BreedVaccinationTip(
            breed: "Beagle",
            tips: [
                "Outdoor and scent-driven behavior may increase exposure to environmental risks.",
                "Core vaccines play a key role in disease prevention.",
                "Discuss Leptospirosis risk with a veterinarian in high-risk areas."
            ]
        ),
        BreedVaccinationTip(
            breed: "Rottweiler",
            tips: [
                "Core vaccinations support strong immune protection.",
                "Active dogs may have increased exposure to environmental pathogens.",
                "Vaccination schedules should be individualized by a veterinarian."
            ]
        ),
        BreedVaccinationTip(
            breed: "Doberman Pinscher",
            tips: [
                "Core vaccinations are essential for disease prevention.",
                "Some individuals may require closer monitoring post-vaccination.",
                "Consult a veterinarian for personalized vaccination timing."
            ]
        ),
        BreedVaccinationTip(
            breed: "Siberian Husky",
            tips: [
                "Outdoor activity may increase exposure to wildlife and ticks.",
                "Core vaccines are important for overall health protection.",
                "Lyme or Leptospirosis risk depends on region and environment."
            ]
        ),
        BreedVaccinationTip(
            breed: "Pug",
            tips: [
                "Core vaccines are important despite small size.",
                "Short-nosed breeds may require individualized health assessment.",
                "Vaccination decisions should always involve veterinary guidance."
            ]
        ),
        BreedVaccinationTip(
            breed: "Chihuahua",
            tips: [
                "Core vaccinations are commonly recommended for small breeds.",
                "Lifestyle and exposure determine additional vaccination needs.",
                "Consult a veterinarian for appropriate vaccination timing."
            ]
        ),
        BreedVaccinationTip(
            breed: "Boxer",
            tips: [
                "Core vaccines provide essential disease protection.",
                "Active nature may increase social exposure risks.",
                "Regional disease prevalence may influence vaccination decisions."
            ]
        )
    ]

    private var currentTips: [String] {
        breedTips.first(where: { $0.breed == selectedBreed })?.tips ?? []
    }

    var body: some View {
        ZStack {
            LiquidGlassBackground()

            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 18) {
                    LiquidGlassSectionHeader(
                        title: "Vaccination Tips",
                        subtitle: "Breed-based vaccination awareness",
                        showBack: true,
                        onBack: { dismiss() }
                    )

                    HStack(spacing: 12) {
                        ZStack {
                            Circle()
                                .fill(LiquidTheme.accentPurple.opacity(0.14))
                                .frame(width: 42, height: 42)
                            Image(systemName: "pawprint.fill")
                                .foregroundColor(LiquidTheme.accentPurple)
                        }

                        VStack(alignment: .leading, spacing: 2) {
                            Text("Selected Breed")
                                .font(.system(size: 11, weight: .medium))
                                .foregroundColor(.secondary)
                            Text(selectedBreed)
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundColor(.primary)
                        }
                        Spacer()
                    }
                    .padding(14)
                    .liquidGlassCard(cornerRadius: 22, tint: .white, tintOpacity: 0.48)

                    VStack(alignment: .leading, spacing: 14) {
                        Text("Key Considerations")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundColor(.primary)

                        ForEach(currentTips, id: \.self) { tip in
                            HStack(alignment: .top, spacing: 10) {
                                Image(systemName: "checkmark.seal.fill")
                                    .font(.system(size: 15))
                                    .foregroundColor(LiquidTheme.accentPurple)
                                    .padding(.top, 1)
                                Text(tip)
                                    .font(.system(size: 14))
                                    .foregroundColor(.primary.opacity(0.85))
                                    .lineSpacing(3)
                            }
                        }
                    }
                    .padding(18)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .liquidGlassCard(cornerRadius: 24, tint: .white, tintOpacity: 0.48)

                    HStack(alignment: .top, spacing: 10) {
                        Image(systemName: "info.circle.fill")
                            .foregroundColor(.secondary)
                            .font(.system(size: 14))
                            .padding(.top, 1)
                        Text(
                            "The following information is provided for general educational awareness only. It does not replace professional veterinary advice. Always consult a licensed veterinarian before making medical decisions."
                        )
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                        .lineSpacing(2)
                    }
                    .padding(14)
                    .liquidGlassCard(cornerRadius: 18, tint: .white, tintOpacity: 0.35)

                    Spacer(minLength: 30)
                }
                .padding(.horizontal, 18)
                .padding(.top, 14)
            }
        }
        .preferredColorScheme(.light)
        .navigationBarBackButtonHidden(true)
    }
}

#Preview {
    BreedVaccinationTipsView(selectedBreed: "Labrador Retriever")
}
