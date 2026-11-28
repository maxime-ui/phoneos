#!/bin/sh
# Ouvre Astéria dans le navigateur par défaut (aucune installation requise).
# macOS : double-clic possible via « clic droit > Ouvrir » ; Linux/macOS : ./jouer.sh
dir="$(cd "$(dirname "$0")" && pwd)"
if command -v open >/dev/null 2>&1; then open "$dir/index.html"
elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$dir/index.html"
else echo "Ouvrez simplement le fichier $dir/index.html dans votre navigateur."; fi
