import UIKit
import TensorFlowLite

class DogSkinClassifier {

    private var interpreter: Interpreter
    private let inputSize = 224

    // 🔒 Confidence threshold
    private let confidenceThreshold: Float = 60.0

    // Model labels (ORDER MUST MATCH TRAINING)
    private let labels = [
        "Bacterial Dermatosis",
        "Fungal Infection",
        "Healthy",
        "Hypersensitivity Dermatitis"
    ]

    init?() {
        guard let modelPath = Bundle.main.path(
            forResource: "dog_skin_model",
            ofType: "tflite"
        ) else {
            print("❌ Model not found")
            return nil
        }

        do {
            interpreter = try Interpreter(modelPath: modelPath)
            try interpreter.allocateTensors()
        } catch {
            print("❌ Interpreter error:", error)
            return nil
        }
    }

    /// Returns:
    /// - nil → image NOT recognized by model
    /// - (label, confidence) → valid prediction
    func predict(image: UIImage) -> (label: String, confidence: Float)? {

        guard
            let resizedImage = image.resized(to: CGSize(width: inputSize, height: inputSize)),
            let inputData = resizedImage.toRGBFloat32Data()
        else {
            print("❌ Image preprocessing failed")
            return nil
        }

        do {
            try interpreter.copy(inputData, toInputAt: 0)
            try interpreter.invoke()

            let outputTensor = try interpreter.output(at: 0)
            let scores = outputTensor.data.toArray(type: Float32.self)

            guard scores.count == labels.count else {
                print("❌ Output size mismatch")
                return nil
            }

            // Find highest confidence
            guard let maxIndex = scores.indices.max(by: {
                scores[$0] < scores[$1]
            }) else {
                return nil
            }

            let confidence = scores[maxIndex] * 100
            let label = labels[maxIndex]

            // ❌ REJECT UNKNOWN IMAGES
            if confidence < confidenceThreshold {
                print("❌ Image not recognized by model (confidence \(confidence))")
                return nil
            }

            // ✅ Valid prediction
            return (label, confidence)

        } catch {
            print("❌ Prediction failed:", error)
            return nil
        }
    }
}

