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
$UV pip install --python .venv/bin/python pyinstaller hidapi pywebview==6.2.1 >/dev/null
# The program's own window (appwindow.py) uses the system's GTK + WebKitGTK through PyGObject. PyGObject has no
# wheels, so it is built here for this Python — without pycairo (pywebview does not need it), and against GLib
# APIs no newer than 2.80 (Ubuntu 24.04 / Mint 22). It ships as plain data (gi_pkg/), never through PyInstaller's
# analysis, which would pack this machine's GLib/GTK beside it. Needs a C compiler and the GObject-Introspection
# headers (Debian/Ubuntu: build-essential libgirepository1.0-dev libffi-dev); without them the program is built
# without a window and opens in the browser, as before.
GI_ARGS=""
if pkg-config --exists gobject-introspection-1.0 2>/dev/null && command -v cc >/dev/null; then
    $UV pip install --python .venv/bin/python meson-python meson ninja >/dev/null
    PYGO=pygobject-3.50.0
    curl -fsSL -o $PYGO.tar.gz https://files.pythonhosted.org/packages/2b/58/d34e67a79631177e3c08e7d02b5165147f590171f2cae6769502af5f7f7e/$PYGO.tar.gz
    echo "4500ad3dbf331773d8dedf7212544c999a76fc96b63a91b3dcac1e5925a1d103  $PYGO.tar.gz" | sha256sum -c --quiet
    tar xzf $PYGO.tar.gz && sed -i 's/, "pycairo>=1.16"//' $PYGO/pyproject.toml
    PATH=$WORK/.venv/bin:$PATH CFLAGS="-DGLIB_VERSION_MIN_REQUIRED=GLIB_VERSION_2_64 -DGLIB_VERSION_MAX_ALLOWED=GLIB_VERSION_2_80" \
        $UV pip install --python .venv/bin/python --no-deps --no-build-isolation ./$PYGO -C setup-args=-Dpycairo=disabled >/dev/null
    mkdir -p gi_pkg && cp -r .venv/lib/python3.12/site-packages/gi gi_pkg/ && find gi_pkg -name __pycache__ -prune -exec rm -rf {} +
    # PyInstaller follows the libraries of any ELF file it is given, even as data under another name, and would pack
    # this machine's GLib, GObject and libffi: compressed it is not ELF. appwindow.py unpacks it at run time.
    gzip -9n gi_pkg/gi/_gi.cpython-312-x86_64-linux-gnu.so
    # and gi out of the build environment altogether: PyInstaller's own gi hooks otherwise still pack GLib
    $UV pip uninstall --python .venv/bin/python pygobject >/dev/null
    # gi is kept out of PyInstaller's analysis, so the standard-library modules it imports (optparse, asyncio, ...)
    # must be named, or they are missing at run time
    GI_HIDDEN=$(.venv/bin/python - <<'PY'
import ast, pathlib, sys
found = set()
for f in pathlib.Path("gi_pkg/gi").rglob("*.py"):
    for n in ast.walk(ast.parse(f.read_text())):
        names = [a.name for a in n.names] if isinstance(n, ast.Import) else \
                [n.module] if isinstance(n, ast.ImportFrom) and n.level == 0 and n.module else []
        found.update(m for m in names if m.split(".")[0] in sys.stdlib_module_names and m != "winreg")
print(" ".join(f"--hidden-import {m}" for m in sorted(found)))
PY
)
    GI_ARGS="--add-data gi_pkg:gi_pkg $GI_HIDDEN"
else
    echo "warning: no GObject-Introspection headers: building without the program's own window (it opens in the browser)"
fi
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
  $GI_ARGS --exclude-module gi --hidden-import hid app.py >/dev/null 2>build.log || { tail -20 build.log; exit 1; }
ls -la dist/HarmonyTouch
echo "glibc needed: $(objdump -T dist/HarmonyTouch 2>/dev/null | grep -o 'GLIBC_[0-9.]*' | sort -Vu | tail -1)"
cp dist/HarmonyTouch "$PKG"/HarmonyTouch   # then: python package-linux.py
