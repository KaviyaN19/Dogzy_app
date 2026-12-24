import Foundation
import Combine

// MARK: - API Response Model
struct DietPlanResponse: Decodable {
    let status: Bool
    let breed: String
    let portion_guide: String
    let portion_details: [String]
    let recommended_foods: [String]
    let foods_to_avoid: [String]
}

// MARK: - ViewModel
@MainActor
class DietPlanViewModel: ObservableObject {

    @Published var dietPlan: DietPlanResponse?
    @Published var isLoading: Bool = false
    @Published var errorMessage: String?

    func fetchDietPlan(for breed: String) {

        guard let encodedBreed = breed.addingPercentEncoding(
            withAllowedCharacters: .urlQueryAllowed
        ) else {
            errorMessage = "Invalid breed"
            return
        }

        let urlString =
        "http://localhost/dogzy_api/get_diet_plan.php?breed=\(encodedBreed)"

        guard let url = URL(string: urlString) else {
            errorMessage = "Invalid URL"
            return
        }

        isLoading = true
        errorMessage = nil

        URLSession.shared.dataTask(with: url) { data, _, error in

            DispatchQueue.main.async {
                self.isLoading = false
            }

            if let error = error {
                DispatchQueue.main.async {
                    self.errorMessage = error.localizedDescription
                }
                return
            }

            guard let data = data else {
                DispatchQueue.main.async {
                    self.errorMessage = "No data received"
                }
                return
            }

            do {
                let decoded = try JSONDecoder().decode(
                    DietPlanResponse.self,
                    from: data
                )

                DispatchQueue.main.async {
                    self.dietPlan = decoded
                }

            } catch {
                DispatchQueue.main.async {
                    self.errorMessage = "Failed to decode diet plan"
                }
            }

        }.resume()
    }
}
