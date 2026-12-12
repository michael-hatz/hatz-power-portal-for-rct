#!/usr/bin/env bash
# Erzeugt die Screenshots in docs/images aus tools/demo/index.html (erfundene Daten).
# Benötigt Chromium/Chrome und Internetzugang (Icons über api.iconify.design).
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-$(command -v chromium || command -v chromium-browser || command -v google-chrome)}"
URL="file://$PWD/tools/demo/index.html"
shot() { # name view breite höhe
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --virtual-time-budget=8000 --window-size="$3,$4" --screenshot="$PWD/docs/images/$1.png" "$URL?view=$2" 2>/dev/null
}
shot dashboard dashboard 1600 1090
shot energiefluss flow 592 616
shot jahresvergleich year 1100 600
