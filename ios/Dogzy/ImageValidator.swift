
import UIKit
import CoreML




struct ImageValidator {

    struct ValidationResult {
        let isValid: Bool
        let reason: String
    }

    // ❌ Scene / nature labels (ONLY used after skin check)
    private static let blockedKeywords = [
        "flower", "plant", "waterfall", "mountain",
        "forest", "river", "lake", "beach", "nature",
        "valley", "seashore", "cliff", "meadow", "park",
        "field", "farm", "crop"
    ]

    // ✅ Dog-related labels
    private static let dogKeywords = [
        "dog", "puppy", "canine"
    ]

    // MARK: - MAIN ENTRY
    static func validateForDogSkin(
        image: UIImage,
        completion: @escaping (ValidationResult) -> Void
    ) {

        // 1️⃣ Basic sanity check
        guard let cgImage = image.cgImage,
              cgImage.width >= 224,
              cgImage.height >= 224 else {
            completion(.init(isValid: false, reason: "Image is too small"))
            return
        }

        // 🔥 2️⃣ DOG SKIN CLOSE-UP ALWAYS WINS (CRITICAL)
        if looksLikeDogSkin(image: image) {
            completion(.init(isValid: true, reason: "Dog skin detected"))
            return
        }

        // 3️⃣ CoreML classification (for full dog images)
        DispatchQueue.global(qos: .userInitiated).async {

            guard let resized = image.resize(to: CGSize(width: 224, height: 224)),
                  let buffer = resized.toCVPixelBuffer(),
                  let model = try? MobileNetV2(configuration: MLModelConfiguration())
            else {
                DispatchQueue.main.async {
                    completion(.init(isValid: false, reason: "Model error"))
                }
                return
            }

            do {
                let prediction = try model.prediction(image: buffer)
                let label = prediction.classLabel.lowercased()

                // ✅ Dog image → allow immediately
                if dogKeywords.contains(where: { label.contains($0) }) {
                    DispatchQueue.main.async {
                        completion(.init(isValid: true, reason: "Dog detected"))
                    }
                    return
                }

                // ❌ Nature / scene rejection ONLY now
                if blockedKeywords.contains(where: { label.contains($0) }) ||
                    isGreenDominant(image: image) ||
                    isBlueDominant(image: image) ||
                    isYellowDominant(image: image) ||
                    isLowTextureEarth(image: image) {

                    DispatchQueue.main.async {
                        completion(.init(
                            isValid: false,
                            reason: "Please upload a clear image of your dog or dog’s skin."
                        ))
                    }
                    return
                }

                // ✅ Unknown close-ups allowed
                DispatchQueue.main.async {
                    completion(.init(isValid: true, reason: "Valid image"))
                }

            } catch {
                DispatchQueue.main.async {
                    completion(.init(isValid: false, reason: "Prediction failed"))
                }
            }
        }
    }

    // MARK: - DOG SKIN CLOSE-UP DETECTOR (MOST IMPORTANT)
    private static func looksLikeDogSkin(image: UIImage) -> Bool {

        guard let cg = image.cgImage else { return false }

        let w = cg.width
        let h = cg.height
        var data = [UInt8](repeating: 0, count: w * h * 4)

        guard let ctx = CGContext(
            data: &data,
            width: w,
            height: h,
            bitsPerComponent: 8,
            bytesPerRow: w * 4,
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else { return false }

        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))

        let samples = min(1500, w * h)
        var texture = 0
        var colorVar = 0

        for _ in 0..<samples {
            let x = Int.random(in: 1..<(w - 1))
            let y = Int.random(in: 1..<(h - 1))
            let i = (y * w + x) * 4

            let r = Int(data[i])
            let g = Int(data[i + 1])
            let b = Int(data[i + 2])

            let diff =
                abs(r - Int(data[i + 4])) +
                abs(r - Int(data[i + w * 4]))

            if diff > 22 { texture += 1 }
            if abs(r - g) > 12 || abs(r - b) > 12 { colorVar += 1 }
        }

        return Double(texture) / Double(samples) > 0.28 &&
               Double(colorVar) / Double(samples) > 0.32
    }

    // MARK: - COLOR DOMINANCE CHECKS
    private static func isGreenDominant(image: UIImage) -> Bool {
        dominantColor(image) { r, g, b in g > r + 30 && g > b + 30 } > 0.60
    }

    private static func isBlueDominant(image: UIImage) -> Bool {
        dominantColor(image) { r, g, b in b > r + 30 && b > g + 30 } > 0.60
    }

    private static func isYellowDominant(image: UIImage) -> Bool {
        dominantColor(image) { r, g, b in r > 150 && g > 150 && b < 90 } > 0.55
    }

    // MARK: - LOW TEXTURE (FIELDS / SKY)
    private static func isLowTextureEarth(image: UIImage) -> Bool {

        guard let cg = image.cgImage else { return false }

        let w = cg.width
        let h = cg.height
        var data = [UInt8](repeating: 0, count: w * h * 4)

        guard let ctx = CGContext(
            data: &data,
            width: w,
            height: h,
            bitsPerComponent: 8,
            bytesPerRow: w * 4,
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else { return false }

        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))

        let samples = min(1200, w * h)
        var flat = 0

        for _ in 0..<samples {
            let x = Int.random(in: 1..<(w - 1))
            let y = Int.random(in: 1..<(h - 1))
            let i = (y * w + x) * 4

            let diff =
                abs(Int(data[i]) - Int(data[i + 4])) +
                abs(Int(data[i]) - Int(data[i + w * 4]))

            if diff < 10 { flat += 1 }
        }

        return Double(flat) / Double(samples) > 0.70
    }

    // MARK: - Shared color sampler
    private static func dominantColor(
        _ image: UIImage,
        rule: (Int, Int, Int) -> Bool
    ) -> Double {

        guard let cg = image.cgImage else { return 0 }

        let w = cg.width
        let h = cg.height
        var data = [UInt8](repeating: 0, count: w * h * 4)

        guard let ctx = CGContext(
            data: &data,
            width: w,
            height: h,
            bitsPerComponent: 8,
            bytesPerRow: w * 4,
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else { return 0 }

        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))

        let samples = min(1200, w * h)
        var count = 0

        for _ in 0..<samples {
            let i = Int.random(in: 0..<w * h) * 4
            let r = Int(data[i])
            let g = Int(data[i + 1])
            let b = Int(data[i + 2])
            if rule(r, g, b) { count += 1 }
        }

        return Double(count) / Double(samples)
    }
}

import UIKit
import CoreVideo

extension UIImage {

    func resizes(to size: CGSize) -> UIImage? {
        UIGraphicsBeginImageContextWithOptions(size, true, 1.0)
        draw(in: CGRect(origin: .zero, size: size))
        let img = UIGraphicsGetImageFromCurrentImageContext()
        UIGraphicsEndImageContext()
        return img
    }

    func toCVPixelBuffer() -> CVPixelBuffer? {

        guard let cgImage = self.cgImage else { return nil }

        let attrs = [
            kCVPixelBufferCGImageCompatibilityKey: true,
            kCVPixelBufferCGBitmapContextCompatibilityKey: true
        ] as CFDictionary

        var buffer: CVPixelBuffer?
        CVPixelBufferCreate(
            kCFAllocatorDefault,
            cgImage.width,
            cgImage.height,
            kCVPixelFormatType_32ARGB,
            attrs,
            &buffer
        )

        guard let pixelBuffer = buffer else { return nil }

        CVPixelBufferLockBaseAddress(pixelBuffer, [])
        let ctx = CGContext(
            data: CVPixelBufferGetBaseAddress(pixelBuffer),
            width: cgImage.width,
            height: cgImage.height,
            bitsPerComponent: 8,
            bytesPerRow: CVPixelBufferGetBytesPerRow(pixelBuffer),
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
        )

        ctx?.draw(cgImage, in: CGRect(x: 0, y: 0,
                                      width: cgImage.width,
                                      height: cgImage.height))
        CVPixelBufferUnlockBaseAddress(pixelBuffer, [])
        return pixelBuffer
    }
}
