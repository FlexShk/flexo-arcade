#!/bin/bash
# FlexoKart / Flexo Arcade – neue Version IN der VM 108 einspielen (als root):
#   tar xzf flexokart.tgz && bash flexokart/deploy/update.sh
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
APP=/opt/flexokart

# Aus einem Git-Checkout: Abhängigkeiten installieren (node_modules liegt nicht im Repo)
if [ ! -d "$SRC/node_modules" ]; then
  command -v npm >/dev/null || apt-get install -y --no-install-recommends npm
  (cd "$SRC" && npm ci --omit=dev --no-audit --no-fund)
fi

cp -a "$SRC/server.js" "$SRC/licht.js" "$SRC/package.json" "$APP/"
rm -rf "$APP/public" && cp -a "$SRC/public" "$APP/"
rm -rf "$APP/node_modules" && cp -a "$SRC/node_modules" "$APP/"

# Selbst signiertes Zertifikat für HTTPS im Heimnetz (Neigungssensor am Handy)
if [ ! -f "$APP/cert/cert.pem" ]; then
  IP=$(hostname -I | awk '{print $1}')
  mkdir -p "$APP/cert"
  openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=flexo-arcade" \
    -addext "subjectAltName=IP:$IP" -keyout "$APP/cert/key.pem" -out "$APP/cert/cert.pem" 2>/dev/null
  echo "Zertifikat für $IP erstellt."
fi
chown -R flexokart:flexokart "$APP"

UNIT=/etc/systemd/system/flexokart.service
grep -q 'HTTPS_PORT' "$UNIT" || sed -i 's/^Environment=PORT=8080$/Environment=PORT=8080\nEnvironment=HTTPS_PORT=8443/' "$UNIT"

systemctl daemon-reload
systemctl restart flexokart
sleep 2
systemctl restart flexokart-kiosk
echo "Aktualisiert. Handys: https://$(hostname -I | awk '{print $1}'):8443/play"
