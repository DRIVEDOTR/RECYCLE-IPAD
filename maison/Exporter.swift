import Foundation
import AppKit
import Photos
import EventKit
import CryptoKit
import ImageIO
import UniformTypeIdentifiers

// The parent invokes this local helper only after the owner has selected two sources.
struct ExportError: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}
struct Picture: Codable {
    let hash: String
    let bytes: Int
}
struct Appointment: Codable, Hashable {
    let start: String
    let end: String
    let title: String
}
struct Snapshot: Codable {
    let photos: [Picture]
    let events: [Appointment]
}
func digest(_ data: Data) -> String {
    SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
}

func albumPictures(_ name: String, _ directory: URL) async throws -> [Picture] {
    guard await PHPhotoLibrary.requestAuthorization(for: .readWrite) == .authorized else {
        throw ExportError("Accès à Photos refusé ou restreint.")
    }
    let options = PHFetchOptions()
    options.predicate = NSPredicate(format: "localizedTitle == %@", name)
    let albums = PHAssetCollection.fetchAssetCollections(with: .album, subtype: .any, options: options)
    guard albums.count == 1, let album = albums.firstObject else {
        throw ExportError("Choisis un album Photos dont le nom est unique.")
    }
    let images = PHFetchOptions()
    images.predicate = NSPredicate(format: "mediaType == %d", PHAssetMediaType.image.rawValue)
    let assets = PHAsset.fetchAssets(in: album, options: images)
    guard assets.count <= 1000 else { throw ExportError("Cet album dépasse 1 000 photos.") }
    let manager = PHImageManager.default()
    let request = PHImageRequestOptions()
    request.isNetworkAccessAllowed = true
    request.isSynchronous = true
    request.deliveryMode = .highQualityFormat
    request.resizeMode = .exact
    let index = directory.appendingPathComponent("index.json")
    let prior = (try? JSONDecoder().decode([String: Picture].self, from: Data(contentsOf: index))) ?? [:]
    var next = [String: Picture]()
    var photos = [Picture]()
    for i in 0..<assets.count {
        let asset = assets.object(at: i)
        let key = asset.localIdentifier + ":" + String(asset.modificationDate?.timeIntervalSince1970 ?? 0)
        let picture: Picture = try autoreleasepool {
            if let cached = prior[key], FileManager.default.fileExists(atPath: directory.appendingPathComponent(cached.hash).path) { return cached }
            var image: NSImage?
            manager.requestImage(for: asset, targetSize: NSSize(width: 1024, height: 1024), contentMode: .aspectFit, options: request) { value, info in
                if info?[PHImageErrorKey] == nil { image = value }
            }
            guard let cg = image?.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
                throw ExportError("Photo indisponible sur le Mac. La copie précédente est conservée.")
            }
            let bytes = NSMutableData()
            guard let writer = CGImageDestinationCreateWithData(bytes, UTType.jpeg.identifier as CFString, 1, nil) else { throw ExportError("JPEG indisponible.") }
            CGImageDestinationAddImage(writer, cg, [kCGImageDestinationLossyCompressionQuality: 0.62, kCGImageDestinationImageMaxPixelSize: 1024] as CFDictionary)
            guard CGImageDestinationFinalize(writer) else { throw ExportError("Image illisible.") }
            let data = bytes as Data
            let hash = digest(data)
            try data.write(to: directory.appendingPathComponent(hash), options: .atomic)
            return Picture(hash: hash, bytes: data.count)
        }
        next[key] = picture
        photos.append(picture)
    }
    try JSONEncoder().encode(next).write(to: index, options: .atomic)
    return photos
}

func appointments(_ name: String) async throws -> [Appointment] {
    let store = EKEventStore()
    guard try await store.requestFullAccessToEvents() else { throw ExportError("Accès à Calendrier refusé.") }
    let calendars = store.calendars(for: .event).filter { $0.title == name }
    guard calendars.count == 1 else { throw ExportError("Choisis un calendrier dont le nom est unique.") }
    let cal = Calendar.current
    let today = cal.startOfDay(for: Date())
    let from = cal.date(byAdding: .day, value: -30, to: today)!
    let through = cal.date(byAdding: .day, value: 366, to: today)!
    let query = store.predicateForEvents(withStart: from, end: through, calendars: calendars)
    let format = DateFormatter()
    format.locale = Locale(identifier: "en_US_POSIX")
    format.timeZone = .current
    return store.events(matching: query).filter { $0.status != .canceled }.map { event in
        format.dateFormat = event.isAllDay ? "yyyyMMdd" : "yyyyMMdd'T'HHmmss"
        return Appointment(start: format.string(from: event.startDate), end: format.string(from: event.endDate), title: event.title ?? "Rendez-vous")
    }.sorted { ($0.start, $0.end, $0.title) < ($1.start, $1.end, $1.title) }
}

do {
    let args = CommandLine.arguments
    guard args.count == 4 else { throw ExportError("Album, calendrier et dossier privé requis.") }
    let directory = URL(fileURLWithPath: args[3], isDirectory: true)
    let events = try await appointments(args[2])
    let photos = try await albumPictures(args[1], directory)
    let encoder = JSONEncoder()
    encoder.outputFormatting = .sortedKeys
    try FileHandle.standardOutput.write(contentsOf: encoder.encode(Snapshot(photos: photos, events: events)))
} catch {
    FileHandle.standardError.write(Data((error.localizedDescription + "\n").utf8))
    exit(1)
}
