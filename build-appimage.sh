#!/bin/sh
# Builds release/RevivForHarmony-x86_64.AppImage: one file to download, double-click and run on Linux.
#   sh build-linux.sh && sh build-appimage.sh
# Inside: the HarmonyTouch that build-linux.sh made (release/HarmonyTouch-linux/HarmonyTouch), the official
# Node.js (checked against nodejs.org's SHASUMS256.txt) beside it in usr/bin/runtime, the udev rules, the
# licences and readmes, and appimage/AppRun, which opens a terminal when double-clicked and offers the
# one-time root setup (udev, network, menu entry). The program's data goes to ~/.local/share/RevivForHarmony
# (paths.py). Never keys/, library/ or backups/.
# The tools are pinned by version and sha256 (GitHub publishes no checksums for them; these are the hashes of
# what was downloaded on 2026-12-11). appimagetool is itself an AppImage: it runs extracted, so no FUSE is
# needed to build. WORK must be on a filesystem that allows running programs.
set -e
SRC=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$SRC/work/appimage}
NODE_VERSION=24.13.1
TOOL_URL=https://github.com/AppImage/appimagetool/releases/download/1.9.1/appimagetool-x86_64.AppImage
TOOL_SHA=ed4ce84f0d9caff66f50bcca6ff6f35aae54ce8135408b3fa33abfc3cb384eb0
RUNTIME_URL=https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-x86_64
RUNTIME_SHA=2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d
OUT=${OUT:-$SRC/release/RevivForHarmony-x86_64.AppImage}
EXE=$SRC/release/HarmonyTouch-linux/HarmonyTouch

[ -f "$EXE" ] || { echo "$EXE is missing: run build-linux.sh first"; exit 1; }
mkdir -p "$WORK/tools"
fetch() {  # fetch <url> <file> <sha256>
    [ -f "$2" ] || curl -fsSLo "$2.part" "$1" && { [ -f "$2" ] || mv "$2.part" "$2"; }
    echo "$3  $2" | sha256sum -c --quiet || { rm -f "$2"; echo "checksum mismatch: $2"; exit 1; }
}
fetch "$TOOL_URL" "$WORK/tools/appimagetool-1.9.1-x86_64.AppImage" "$TOOL_SHA"
fetch "$RUNTIME_URL" "$WORK/tools/runtime-20251108-x86_64" "$RUNTIME_SHA"
if [ ! -x "$WORK/tools/squashfs-root/AppRun" ]; then
    (cd "$WORK/tools" && chmod +x appimagetool-1.9.1-x86_64.AppImage && ./appimagetool-1.9.1-x86_64.AppImage --appimage-extract >/dev/null)
fi

NODE_TAR=node-v$NODE_VERSION-linux-x64.tar.xz
NODE_DIR=$WORK/node
mkdir -p "$NODE_DIR"
[ -f "$NODE_DIR/SHASUMS256-$NODE_VERSION.txt" ] || curl -fsSLo "$NODE_DIR/SHASUMS256-$NODE_VERSION.txt" "https://nodejs.org/dist/v$NODE_VERSION/SHASUMS256.txt"
fetch "https://nodejs.org/dist/v$NODE_VERSION/$NODE_TAR" "$NODE_DIR/$NODE_TAR" \
    "$(grep " $NODE_TAR\$" "$NODE_DIR/SHASUMS256-$NODE_VERSION.txt" | cut -d' ' -f1)"

APPDIR=$WORK/AppDir
rm -rf "$APPDIR"
mkdir -p "$APPDIR/usr/bin/runtime" "$APPDIR/usr/share/revive-for-harmony" "$APPDIR/usr/share/doc/revive-for-harmony"
cp "$EXE" "$APPDIR/usr/bin/HarmonyTouch"
tar -xJf "$NODE_DIR/$NODE_TAR" -C "$WORK" "node-v$NODE_VERSION-linux-x64/bin/node" "node-v$NODE_VERSION-linux-x64/LICENSE"
mv "$WORK/node-v$NODE_VERSION-linux-x64/bin/node" "$APPDIR/usr/bin/runtime/node"
mv "$WORK/node-v$NODE_VERSION-linux-x64/LICENSE" "$APPDIR/usr/bin/runtime/LICENSE.nodejs"
rm -rf "$WORK/node-v$NODE_VERSION-linux-x64"
cp "$SRC/release/HarmonyTouch-linux/99-harmony.rules" "$SRC/release/HarmonyTouch-linux/99-harmony-net.rules" \
    "$APPDIR/usr/share/revive-for-harmony/"
cp -r "$SRC/licenses" "$SRC/LICENSE" "$APPDIR/usr/share/doc/revive-for-harmony/"
cp "$SRC/release/readme/appimage.he.txt" "$APPDIR/usr/share/doc/revive-for-harmony/קרא אותי.txt"
cp "$SRC/release/readme/appimage.en.txt" "$APPDIR/usr/share/doc/revive-for-harmony/README.txt"
cp "$SRC/appimage/AppRun" "$SRC/appimage/revive-for-harmony.desktop" "$SRC/appimage/revive-for-harmony.svg" "$APPDIR/"
ln -s revive-for-harmony.svg "$APPDIR/.DirIcon"
chmod 755 "$APPDIR/AppRun" "$APPDIR/usr/bin/HarmonyTouch" "$APPDIR/usr/bin/runtime/node"

for d in keys library backups catalogue learned prepared; do
    if find "$APPDIR" -name "$d" -type d | grep -q .; then echo "refused, a private folder in the AppImage: $d"; exit 1; fi
done

rm -f "$OUT"
ARCH=x86_64 "$WORK/tools/squashfs-root/AppRun" --no-appstream --runtime-file "$WORK/tools/runtime-20251108-x86_64" \
    "$APPDIR" "$OUT" >"$WORK/appimagetool.log" 2>&1 || { tail -20 "$WORK/appimagetool.log"; exit 1; }
ls -la "$OUT"
