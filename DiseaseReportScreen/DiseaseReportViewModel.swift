import Foundation
import UIKit

@MainActor
final class DiseaseReportViewModel: ObservableObject {

    // INPUT (IMMUTABLE)
    let disease: String
    let confidence: Float
    let image: UIImage?
    let email: String

    // UI STATE
    @Published var isSaving = false
    @Published var errorMessage: String?
    @Published var saveSuccess = false

    init(
        disease: String,
        confidence: Float,
        image: UIImage?,
        email: String
    ) {
        self.disease = disease
        self.confidence = confidence
        self.image = image
        self.email = email
    }

    var likelihoodPercent: Int {
        Int(confidence.rounded())
    }

    var symptoms: [String] {
        diseaseInfo[disease]?.symptoms ?? []
    }

    var precautions: [String] {
        diseaseInfo[disease]?.precautions ?? []
    }

    func saveHealthRecord() async {

        guard !email.isEmpty else {
            errorMessage = "Session expired. Please login again."
            return
        }

        isSaving = true
        errorMessage = nil

        let url = URL(string: ServiceApi.save_health)!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"

        let params: [String: String] = [
            "email": email,
            "disease_name": disease.capitalized,
            "likelihood": String(confidence),
            "symptoms": jsonString(symptoms),
            "precautions": jsonString(precautions)
        ]

        request.httpBody = params
            .map { "\($0.key)=\($0.value)" }
            .joined(separator: "&")
            .data(using: .utf8)

        request.setValue(
            "application/x-www-form-urlencoded",
            forHTTPHeaderField: "Content-Type"
        )

        do {
            let (data, _) = try await URLSession.shared.data(for: request)
            let response = try JSONDecoder().decode(SaveResponse.self, from: data)

            response.status
                ? (saveSuccess = true)
                : (errorMessage = response.message)

        } catch {
            errorMessage = "Server error. Try again."
        }

        isSaving = false
    }

    private func jsonString(_ array: [String]) -> String {
        let data = try? JSONSerialization.data(withJSONObject: array)
        return String(data: data ?? Data(), encoding: .utf8) ?? "[]"
    }
}

struct SaveResponse: Decodable {
    let status: Bool
    let message: String
}
