#!/bin/sh
# One-time setup on Linux: lets the app open Harmony remotes without root (udev rule), gives a Harmony
# Touch in programming mode its network address, and adds "Harmony" to the applications menu.
# Run from this folder: ./install.sh
set -e
cd "$(dirname "$0")"
HERE=$(pwd)
chmod +x HarmonyTouch runtime/node touch-network.sh 2>/dev/null || true

echo "Installing the USB permission rule (asks for your password)..."
sudo cp 99-harmony.rules /etc/udev/rules.d/99-harmony.rules

# The Touch's programming-mode network adapter needs 192.168.2.2/24. NetworkManager would otherwise try
# DHCP on it, fail after ~45 s, drop the link ("connection lost") and remove any address set by hand, so
# where it runs, it gets a profile of its own for harmony0 (the name 99-harmony.rules gives that one
# adapter); elsewhere a udev rule.
if command -v nmcli >/dev/null 2>&1 && nmcli -t -f RUNNING general 2>/dev/null | grep -q running; then
    sudo rm -f /etc/udev/rules.d/99-harmony-net.rules
    sudo nmcli connection delete "Harmony Touch" >/dev/null 2>&1 || true
    sudo nmcli connection add type ethernet con-name "Harmony Touch" ifname harmony0 \
        ipv4.method manual ipv4.addresses 192.168.2.2/24 ipv4.never-default yes \
        ipv6.method disabled connection.autoconnect yes connection.autoconnect-priority 100 >/dev/null
    echo "NetworkManager profile \"Harmony Touch\" created (192.168.2.2 for the Touch's USB network)."
else
    sudo cp 99-harmony-net.rules /etc/udev/rules.d/99-harmony-net.rules
fi
sudo udevadm control --reload-rules
sudo udevadm trigger

mkdir -p "$HOME/.local/share/applications"
cat > "$HOME/.local/share/applications/harmony-touch.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Harmony
Name[he]=תכנות שלט Harmony
Comment=Program Logitech Harmony remotes over USB
Exec="$HERE/HarmonyTouch"
Path=$HERE
Terminal=true
Categories=Utility;
EOF
echo "Done. Unplug the remote and plug it in again, then open \"Harmony\" from the applications menu"
echo "(or run ./HarmonyTouch here)."
