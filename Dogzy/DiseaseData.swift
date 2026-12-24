struct DiseaseDetails {
    let symptoms: [String]
    let precautions: [String]
}

let diseaseInfo: [String: DiseaseDetails] = [

    "bacterial dermatosis": DiseaseDetails(
        symptoms: [
            "Red inflamed skin",
            "Pus-filled lesions",
            "Bad skin odor",
            "Hair loss"
        ],
        precautions: [
            "Keep affected area clean",
            "Avoid scratching",
            "Consult a veterinarian",
            "Follow prescribed antibiotics"
        ]
    ),

    "fungal infection": DiseaseDetails(
        symptoms: [
            "Circular patches",
            "Hair loss",
            "Scaly skin",
            "Itching"
        ],
        precautions: [
            "Keep skin dry",
            "Use antifungal shampoo",
            "Clean bedding regularly"
        ]
    ),

    "healthy": DiseaseDetails(
        symptoms: [
            "Clear skin",
            "No redness",
            "Normal coat"
        ],
        precautions: [
            "Maintain regular grooming",
            "Balanced diet",
            "Routine vet checkups"
        ]
    ),

    "hypersensitivity dermatitis": DiseaseDetails(
        symptoms: [
            "Severe itching",
            "Redness",
            "Skin swelling",
            "Excessive licking"
        ],
        precautions: [
            "Avoid known allergens",
            "Use vet-recommended medication",
            "Keep environment clean"
        ]
    )
]
