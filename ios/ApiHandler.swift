import Foundation
import Combine
import UIKit

final class APIClient {

    static let shared = APIClient()
    private init() {}

    // MARK: - POST FORM DATA (FETCH / SIMPLE POST)
    func postFormData<T: Decodable>(
        urlString: String,
        parameters: [String: String]
    ) -> AnyPublisher<T, Error> {

        guard let url = URL(string: urlString) else {
            return Fail(error: URLError(.badURL))
                .eraseToAnyPublisher()
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue(
            "application/x-www-form-urlencoded",
            forHTTPHeaderField: "Content-Type"
        )

        let bodyString = parameters
            .map { "\($0.key)=\($0.value)" }
            .joined(separator: "&")

        request.httpBody = bodyString.data(using: .utf8)

        return URLSession.shared.dataTaskPublisher(for: request)
            .tryMap { output -> Data in
                guard let http = output.response as? HTTPURLResponse,
                      http.statusCode == 200 else {
                    throw URLError(.badServerResponse)
                }
                return output.data
            }
            .decode(type: T.self, decoder: JSONDecoder())
            .eraseToAnyPublisher()
    }

    // MARK: - UPLOAD PROFILE (IMAGE + DATA)
    func uploadProfile(
        urlString: String,
        parameters: [String: String],
        image: UIImage?
    ) -> AnyPublisher<UpdateProfileResponse, Error> {

        guard let url = URL(string: urlString) else {
            return Fail(error: URLError(.badURL))
                .eraseToAnyPublisher()
        }

        let boundary = UUID().uuidString
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue(
            "multipart/form-data; boundary=\(boundary)",
            forHTTPHeaderField: "Content-Type"
        )

        request.httpBody = createMultipartBody(
            parameters: parameters,
            image: image,
            boundary: boundary
        )

        return URLSession.shared.dataTaskPublisher(for: request)
            .tryMap { output -> Data in
                guard let http = output.response as? HTTPURLResponse,
                      http.statusCode == 200 else {
                    throw URLError(.badServerResponse)
                }
                return output.data
            }
            .decode(type: UpdateProfileResponse.self, decoder: JSONDecoder())
            .eraseToAnyPublisher()
    }

    // MARK: - MULTIPART BODY
    private func createMultipartBody(
        parameters: [String: String],
        image: UIImage?,
        boundary: String
    ) -> Data {

        var body = Data()

        for (key, value) in parameters {
            body.append("--\(boundary)\r\n")
            body.append("Content-Disposition: form-data; name=\"\(key)\"\r\n\r\n")
            body.append("\(value)\r\n")
        }

        if let image,
           let imageData = image.jpegData(compressionQuality: 0.85) {

            body.append("--\(boundary)\r\n")
            body.append("Content-Disposition: form-data; name=\"profile_image\"; filename=\"profile.jpg\"\r\n")
            body.append("Content-Type: image/jpeg\r\n\r\n")
            body.append(imageData)
            body.append("\r\n")
        }

        body.append("--\(boundary)--\r\n")
        return body
    }
}

// MARK: - DATA EXTENSION
private extension Data {
    mutating func append(_ string: String) {
        if let data = string.data(using: .utf8) {
            append(data)
        }
    }
}
