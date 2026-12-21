#!/bin/bash
# FlexoKart – Einrichtung IN der VM 108 (Debian 13), als root ausführen:
#   tar xzf flexokart.tgz && sudo bash flexokart/deploy/setup-vm.sh
# Installiert: nodejs, cage (Wayland-Kiosk), chromium. Richtet zwei Dienste ein:
#   flexokart.service  – Spielserver auf Port 8080 (nur im Heimnetz)
#   flexokart-kiosk    – Chromium im Vollbild auf dem HDMI-Ausgang
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
APP=/opt/flexokart

echo "== Pakete =="
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
  nodejs openssl cage chromium fonts-noto-color-emoji fonts-dejavu-core \
  mesa-vulkan-drivers libgl1-mesa-dri intel-media-va-driver qemu-guest-agent sudo

echo "== Benutzer =="
id flexokart >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin flexokart
id kiosk >/dev/null 2>&1 || useradd --create-home --shell /bin/bash kiosk
usermod -aG video,render,input kiosk

echo "== Programm nach $APP =="
mkdir -p "$APP"
cp -a "$SRC/server.js" "$SRC/licht.js" "$SRC/package.json" "$SRC/public" "$SRC/node_modules" "$APP/"
# Selbst signiertes Zertifikat für HTTPS im Heimnetz (Neigungssensor am Handy)
if [ ! -f "$APP/cert/cert.pem" ]; then
  IP=$(hostname -I | awk '{print $1}')
  mkdir -p "$APP/cert"
  openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=flexo-arcade" \
    -addext "subjectAltName=IP:$IP" -keyout "$APP/cert/key.pem" -out "$APP/cert/cert.pem" 2>/dev/null
fi
chown -R flexokart:flexokart "$APP"

# Der Spielserver darf die VM im Leerlauf ausschalten – und sonst nichts.
cat > /etc/sudoers.d/flexokart <<'S'
flexokart ALL=(root) NOPASSWD: /usr/bin/systemctl poweroff
S
chmod 440 /etc/sudoers.d/flexokart

cat > /etc/systemd/system/flexokart.service <<'U'
[Unit]
Description=FlexoKart Spielserver
After=network-online.target
Wants=network-online.target

[Service]
User=flexokart
WorkingDirectory=/opt/flexokart
Environment=PORT=8080
Environment=HTTPS_PORT=8443
# Nach so vielen Minuten ohne Rennen und ohne Handy schaltet sich die VM aus
Environment=IDLE_MINUTES=20
Environment="IDLE_CMD=sudo /usr/bin/systemctl poweroff"
ExecStart=/usr/bin/node server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
U

# Kiosk: cage startet Chromium im Vollbild auf tty1 (HDMI)
cat > /etc/systemd/system/flexokart-kiosk.service <<'U'
[Unit]
Description=FlexoKart Kiosk (cage + Chromium)
After=flexokart.service systemd-user-sessions.service
Wants=flexokart.service
Conflicts=getty@tty1.service

[Service]
User=kiosk
PAMName=login
TTYPath=/dev/tty1
StandardInput=tty
StandardOutput=journal
StandardError=journal
UtmpIdentifier=tty1
UtmpMode=user
Environment=XDG_SESSION_TYPE=wayland
ExecStartPre=/bin/sh -c 'for i in $(seq 1 30); do /usr/bin/node -e "require(\"http\").get(\"http://localhost:8080/info\",r=>process.exit(0)).on(\"error\",()=>process.exit(1))" && exit 0; sleep 1; done; exit 0'
ExecStart=/usr/bin/cage -s -- /usr/bin/chromium --kiosk --lang=de --accept-lang=de-DE,de --ozone-platform=wayland \
  --noerrdialogs --disable-infobars --no-first-run --disable-translate \
  --disable-features=Translate,MediaRouter --autoplay-policy=no-user-gesture-required \
  --disable-session-crashed-bubble --password-store=basic \
  --app=http://localhost:8080/
Restart=always
RestartSec=3

[Install]
WantedBy=graphical.target
U

# Chromium-Richtlinien: keine Übersetzungs-Leiste u.ä. im Kiosk
mkdir -p /etc/chromium/policies/managed
printf '{\n  "TranslateEnabled": false,\n  "DefaultBrowserSettingEnabled": false,\n  "PromotionsEnabled": false\n}\n' > /etc/chromium/policies/managed/flexo-kiosk.json

systemctl daemon-reload
systemctl enable --now qemu-guest-agent || true
systemctl enable --now flexokart.service
systemctl enable flexokart-kiosk.service
systemctl set-default graphical.target

echo
echo "Fertig. Spielserver: http://$(hostname -I | awk '{print $1}'):8080"
echo "Der Kiosk startet beim nächsten Boot (mit durchgereichter iGPU) automatisch."
echo "Jetzt testen ohne Neustart: systemctl start flexokart-kiosk"
