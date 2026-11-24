#!/bin/sh
# Builds the Linux release as one executable, run inside WSL Ubuntu (or any x86_64 Linux):
#   wsl -d Ubuntu -- sh /mnt/c/Code/Harmony/usb/build-linux.sh   (or: sh usb/build-linux.sh on Linux)
# Python comes from uv's standalone builds (python-build-standalone, built against an old glibc), and
# PyInstaller's bootloader and the hidapi wheel are manylinux, so the binary runs on older distros
# than the one it was built on — the host here is Ubuntu 26.04.
set -e
SRC=$(cd "$(dirname "$0")" && pwd)   # the usb/ folder this script lives in
PKG=$SRC/release/HarmonyTouch-linux       # where the built HarmonyTouch goes, beside the Linux install scripts
WORK=${WORK:-$HOME/hbuild}
UV=${UV:-$(command -v uv || echo /opt/uvenv/bin/uv)}

rm -rf "$WORK" && mkdir -p "$WORK"
# The sources straight from usb/: h650/bin carries node-hid's linux-x64 prebuilds beside the win32 one.
cp -r "$SRC"/*.py "$SRC"/touch_functions.json "$SRC"/touch_device_template.json "$SRC"/ui "$SRC"/h650 "$SRC"/vendor "$WORK"/
rm -rf "$WORK"/vendor/__pycache__ "$WORK"/__pycache__
cp -r "$SRC"/licenses "$WORK"/   # third-party licences, shown in the app's About dialog
cd "$WORK"
$UV python install 3.12 >/dev/null
$UV venv --python 3.12 .venv >/dev/null
$UV pip install --python .venv/bin/python pyinstaller hidapi >/dev/null
# node-hid's libusb driver needs libusb-1.0.so.0, which not every distro has (WSL Ubuntu does not).
# The hidapi wheel vendors a manylinux libusb and the libudev it links to: ship those, with the
# libusb also under its plain soname, and h650.node_env() puts the folder on LD_LIBRARY_PATH.
mkdir -p h650/lib
cp .venv/lib/python3.12/site-packages/hidapi.libs/* h650/lib/
cp h650/lib/libusb-1-*.so.* h650/lib/libusb-1.0.so.0
.venv/bin/python -m PyInstaller --noconfirm --onefile --console --name HarmonyTouch \
  --add-data "ui:ui" --add-data "h650/bin:h650/bin" --add-data "h650/fonts:h650/fonts" --add-data "h650/archive:h650/archive" --add-data "h650/irindex.bin:h650" --add-data "h650/ircodesets.json.gz:h650" \
  --add-data "h650/lib:h650/lib" --add-data "touch_functions.json:." --add-data "touch_device_template.json:." --add-data "licenses:licenses" \
  --add-data "vendor/dropbearmulti_musl:vendor" \
  --hidden-import hid app.py >/dev/null 2>build.log || { tail -20 build.log; exit 1; }
ls -la dist/HarmonyTouch
echo "glibc needed: $(objdump -T dist/HarmonyTouch 2>/dev/null | grep -o 'GLIBC_[0-9.]*' | sort -Vu | tail -1)"
cp dist/HarmonyTouch "$PKG"/HarmonyTouch   # then: python package-linux.py
