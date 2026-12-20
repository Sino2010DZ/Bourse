#!/bin/bash
# Met Tradevantage à jour avec la dernière version, puis l'ouvre.
# Double-cliquez sur ce fichier (la première fois : clic droit → Ouvrir).
# Vos données (watchlist, portefeuille, notes…) sont conservées : elles sont
# enregistrées dans votre navigateur, pas dans ce dossier.
set -euo pipefail

TARGET="$HOME/Desktop/Bourse-main"
ZIP_URL="https://github.com/Sino2010DZ/Bourse/archive/refs/heads/main.zip"

echo ""
echo " === Tradevantage : mise à jour ==="
echo ""
if ! command -v node >/dev/null 2>&1; then
  echo " Node.js n'est pas installé : installez la version LTS depuis https://nodejs.org"
  open https://nodejs.org 2>/dev/null || true
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
echo " → Téléchargement de la dernière version…"
curl -fsSL -o "$TMP/bourse.zip" "$ZIP_URL"
unzip -q "$TMP/bourse.zip" -d "$TMP"

echo " → Installation dans $TARGET"
mkdir -p "$TARGET"
rsync -a --delete --exclude node_modules --exclude mac/.build --exclude mac/build "$TMP/Bourse-main/" "$TARGET/"
cd "$TARGET"
chmod +x ./*.command mac/build.sh 2>/dev/null || true

echo " → Mise à jour des composants (1 à 2 minutes)…"
npm install --no-audit --no-fund --loglevel=error

# Arrête une ancienne version encore ouverte sur le même port.
OLD="$(lsof -ti tcp:5173 2>/dev/null || true)"
if [ -n "$OLD" ]; then kill $OLD 2>/dev/null || true; sleep 1; fi

echo ""
echo " ✓ À jour ! Le site s'ouvre sur http://localhost:5173"
echo "   Gardez cette fenêtre ouverte. Pour arrêter : fermez-la (ou Ctrl + C)."
echo ""
npm run dev -- --host --open --port 5173 --strictPort
