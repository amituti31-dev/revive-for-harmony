#!/bin/sh
# Manual fallback: gives a Harmony Touch in programming mode (a USB network adapter, Linux g_ether
# 0525:a4a2) the address 192.168.2.2/24; the remote is 192.168.2.1. After install.sh this happens by
# itself, so this is only for when it did not. Run with sudo.
set -e
IFACE=$(for d in /sys/class/net/*; do
    if [ "$(cat "$d/device/../idVendor" 2>/dev/null)" = "0525" ] && [ "$(cat "$d/device/../idProduct" 2>/dev/null)" = "a4a2" ]; then
        basename "$d"
    fi
done | head -n 1)
if [ -z "$IFACE" ]; then
    echo "No Harmony Touch network adapter found. Is the remote in programming mode?"
    exit 1
fi
if command -v nmcli >/dev/null 2>&1 && nmcli connection show "Harmony Touch" >/dev/null 2>&1; then
    # With NetworkManager, an address set by hand is undone by its DHCP attempt: use the profile.
    nmcli connection up "Harmony Touch" ifname "$IFACE"
else
    ip addr flush dev "$IFACE"
    ip addr add 192.168.2.2/24 dev "$IFACE"
    ip link set "$IFACE" up
fi
echo "$IFACE = 192.168.2.2"
