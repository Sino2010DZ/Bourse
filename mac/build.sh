#!/bin/bash
# Construit Tradevantage.app (application Mac native) dans le dossier mac/build/.
# À lancer sur un Mac avec les outils de développement d'Apple :
#   xcode-select --install     (une seule fois)
#   bash mac/build.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "→ Compilation (Swift)…"
swift build -c release

APP="build/Tradevantage.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$(swift build -c release --show-bin-path)/Tradevantage" "$APP/Contents/MacOS/Tradevantage"

echo "→ Icône…"
ICONSET="build/AppIcon.iconset"
rm -rf "$ICONSET" && mkdir -p "$ICONSET"
SRC="../public/icons/icon-512.png"
for size in 16 32 64 128 256 512; do
  sips -z $size $size "$SRC" --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  if [ $double -le 512 ]; then sips -z $double $double "$SRC" --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null; fi
done
cp "$SRC" "$ICONSET/icon_512x512@2x.png"
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Tradevantage</string>
  <key>CFBundleDisplayName</key><string>Tradevantage</string>
  <key>CFBundleIdentifier</key><string>com.tradevantage.mac</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleExecutable</key><string>Tradevantage</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PLIST

# Signature locale (sans compte développeur) pour que macOS accepte de l'ouvrir.
codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true

echo "✓ Prêt : mac/$APP"
echo "  Glissez-la dans le dossier Applications, puis ouvrez-la."
