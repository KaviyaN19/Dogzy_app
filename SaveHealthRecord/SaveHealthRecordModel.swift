import Foundation

@MainActor
final class HealthRecordsViewModel: ObservableObject {

    @Published var records: [HealthRecord] = []
    @Published var isLoading = false
    @Published var errorMessage: String?

    func fetchRecords(email: String) async {

        guard !email.isEmpty else {
            errorMessage = "Session expired. Please login again."
            return
        }

        isLoading = true
        errorMessage = nil

        let urlString =
        "http://localhost/dogzy_api/get_health_records.php?email=\(email)"

        guard let url = URL(string: urlString) else {
            errorMessage = "Invalid URL"
            isLoading = false
            return
        }

        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            let response = try JSONDecoder().decode(
                HealthRecordsResponse.self,
                from: data
            )

            if response.status {
                records = response.data.map { $0.toHealthRecord() }
            } else {
                errorMessage = "Failed to load health records"
            }

        } catch {
            errorMessage = "Server error. Try again."
        }

        isLoading = false
    }
}

// MARK: - API RESPONSE MODELS
struct HealthRecordsResponse: Decodable {
    let status: Bool
    let data: [HealthRecordDTO]
}

struct HealthRecordDTO: Decodable {
    let disease_name: String
    let likelihood: Double
    let symptoms: [String]
    let precautions: [String]
    let created_at: String

    func toHealthRecord() -> HealthRecord {
        HealthRecord(
            diseaseName: disease_name,
            likelihood: likelihood,
            date: parsedDate,
            symptoms: symptoms,
            precautions: precautions
        )
    }

    private var parsedDate: Date {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd HH:mm:ss"
        return f.date(from: created_at) ?? Date()
    }
}


