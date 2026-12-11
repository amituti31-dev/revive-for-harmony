#!/bin/sh
# Builds the macOS download on a Mac (Apple silicon or Intel builds for its own architecture), from this usb/ folder:
#   sh build-macos.sh
# Needs uv (https://docs.astral.sh/uv/) on PATH. Makes dist/HarmonyTouch, then package.py puts it, the official
# Node.js for this architecture (checked against nodejs.org's SHASUMS256.txt), the readmes and the licences into
# release/RevivForHarmony-macos-<arch>.tar.gz. keys/, library/ and backups/ never go in.
#
# node-hid's macOS prebuilds come from npm's own package of the same version as h650/bin/node_modules/node-hid,
# checked against the registry's sha512, into a staged copy of h650/bin (the Windows prebuild there stays).
# The Touch cannot be programmed from macOS (no RNDIS driver), so this build is for the Harmony 650.
set -e
cd "$(dirname "$0")"
HERE=$(pwd)
STAGE="$HERE/work/macos-stage"

uv python install 3.12
uv venv --python 3.12 .venv-build
uv pip install --python .venv-build/bin/python pyinstaller hidapi certifi
# ה-Python של uv ב-macOS לא מוצא את תעודות ה-HTTPS של המערכת (CERTIFICATE_VERIFY_FAILED בהורדות של node-hid ו-Node.js)
SSL_CERT_FILE=$(.venv-build/bin/python -c "import certifi;print(certifi.where())")
export SSL_CERT_FILE

rm -rf "$STAGE" && mkdir -p "$STAGE"
cp -R h650/bin "$STAGE/bin"
VERSION=$(.venv-build/bin/python -c "import json;print(json.load(open('h650/bin/node_modules/node-hid/package.json'))['version'])")
.venv-build/bin/python - "$STAGE" "$VERSION" <<'EOF'
import base64, hashlib, io, json, sys, tarfile, urllib.request
stage, version = sys.argv[1], sys.argv[2]
meta = json.load(urllib.request.urlopen(f"https://registry.npmjs.org/node-hid/{version}", timeout=60))
data = urllib.request.urlopen(meta["dist"]["tarball"], timeout=300).read()
algo, want = meta["dist"]["integrity"].split("-", 1)
if base64.b64encode(hashlib.new(algo, data).digest()).decode() != want:
    sys.exit("node-hid tarball does not match the registry's integrity")
with tarfile.open(fileobj=io.BytesIO(data)) as t:
    for m in t.getmembers():
        if m.isfile() and m.name.startswith("package/prebuilds/HID-darwin-"):
            m.name = m.name[len("package/"):]
            t.extract(m, f"{stage}/bin/node_modules/node-hid", filter="data")
print("node-hid", version, "darwin prebuilds staged")
EOF

.venv-build/bin/python -m PyInstaller --noconfirm --onefile --console --name HarmonyTouch \
  --add-data "$HERE/ui:ui" --add-data "$STAGE/bin:h650/bin" --add-data "$HERE/h650/fonts:h650/fonts" \
  --add-data "$HERE/h650/archive:h650/archive" --add-data "$HERE/h650/irindex.bin:h650" --add-data "$HERE/h650/ircodesets.json.gz:h650" --add-data "$HERE/touch_functions.json:." --add-data "$HERE/touch_device_template.json:." \
  --add-data "$HERE/licenses:licenses" --add-data "$HERE/vendor/dropbearmulti_musl:vendor" \
  --hidden-import hid --distpath dist --workpath build --specpath build app.py

.venv-build/bin/python package.py macos
