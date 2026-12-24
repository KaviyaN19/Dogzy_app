import UIKit

extension UIImage {

    func resized(to size: CGSize) -> UIImage? {
        UIGraphicsBeginImageContextWithOptions(size, true, 1.0)
        self.draw(in: CGRect(origin: .zero, size: size))
        let resizedImage = UIGraphicsGetImageFromCurrentImageContext()
        UIGraphicsEndImageContext()
        return resizedImage
    }

    func toRGBFloat32Data() -> Data? {
        guard let cgImage = self.cgImage else { return nil }

        let width = cgImage.width
        let height = cgImage.height
        let bytesPerPixel = 4
        let bytesPerRow = bytesPerPixel * width
        let bitsPerComponent = 8

        var rawData = [UInt8](repeating: 0, count: width * height * bytesPerPixel)

        guard let context = CGContext(
            data: &rawData,
            width: width,
            height: height,
            bitsPerComponent: bitsPerComponent,
            bytesPerRow: bytesPerRow,
            space: CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else {
            return nil
        }

        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))

        var floatData = [Float32]()
        floatData.reserveCapacity(width * height * 3)

        for i in stride(from: 0, to: rawData.count, by: 4) {
            let r = Float32(rawData[i]) / 255.0
            let g = Float32(rawData[i + 1]) / 255.0
            let b = Float32(rawData[i + 2]) / 255.0
            floatData.append(r)
            floatData.append(g)
            floatData.append(b)
        }

        return Data(buffer: UnsafeBufferPointer(start: floatData, count: floatData.count))
    }
}
