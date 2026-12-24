import Foundation

extension Data {

    /// Converts Data to an array of the given type
    func toArray<T>(type: T.Type) -> [T] {
        let count = self.count / MemoryLayout<T>.stride
        return self.withUnsafeBytes {
            Array(UnsafeBufferPointer<T>(
                start: $0.bindMemory(to: T.self).baseAddress!,
                count: count
            ))
        }
    }
}
