#!/bin/sh
# One time, with sudo: lets the app talk to Harmony remotes without root.
set -e
cd "$(dirname "$0")"
sudo cp 99-harmony.rules /etc/udev/rules.d/99-harmony.rules
sudo udevadm control --reload-rules
sudo udevadm trigger
echo "Done. Unplug the remote and plug it in again."
