# Builds the Windows download on a Windows 10/11 x64 machine, from this usb/ folder:
#   powershell -ExecutionPolicy Bypass -File build-windows.ps1
# Needs uv (https://docs.astral.sh/uv/) on PATH. Makes dist\HarmonyTouch.exe, then package.py puts it, the official
# Node.js (checked against nodejs.org's SHASUMS256.txt), the drivers, the helpers in Hebrew and English, the readmes
# and the licences into release\RevivForHarmony-windows.zip. keys\, library\ and backups\ never go in.
# h650\bin\node_modules carries node-hid's win32-x64 prebuild, which is what write650.mjs needs here.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

uv python install 3.12
uv venv --python 3.12 .venv-build
uv pip install --python .venv-build\Scripts\python.exe pyinstaller hidapi

$here = $PSScriptRoot
.venv-build\Scripts\python.exe -m PyInstaller --noconfirm --onefile --console --name HarmonyTouch `
  --add-data "$here\ui;ui" --add-data "$here\h650\bin;h650\bin" --add-data "$here\h650\fonts;h650\fonts" `
  --add-data "$here\h650\archive;h650\archive" --add-data "$here\h650\irindex.bin;h650" --add-data "$here\h650\ircodesets.json.gz;h650" --add-data "$here\touch_functions.json;." --add-data "$here\touch_device_template.json;." `
  --add-data "$here\licenses;licenses" --add-data "$here\vendor\dropbearmulti_musl;vendor" `
  --hidden-import hid --distpath dist --workpath build --specpath build app.py

.venv-build\Scripts\python.exe package.py windows
