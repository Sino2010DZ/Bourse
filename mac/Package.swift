// swift-tools-version:5.9
// Application Mac « Tradevantage » : le site affiché par-dessus le vrai verre de macOS.
import PackageDescription

let package = Package(
    name: "Tradevantage",
    platforms: [.macOS(.v13)],
    targets: [
        .executableTarget(name: "Tradevantage", path: "Sources/Tradevantage"),
    ]
)
