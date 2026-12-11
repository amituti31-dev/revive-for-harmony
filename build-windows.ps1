# Builds the Windows download on a Windows 10/11 x64 machine, from this usb/ folder:
#   powershell -ExecutionPolicy Bypass -File build-windows.ps1
# Needs uv (https://docs.astral.sh/uv/) on PATH. Makes dist\HarmonyTouch.exe, then package.py puts it, the official
# Node.js (checked against nodejs.org's SHASUMS256.txt), the drivers, the helpers in Hebrew and English, the readmes
# and the licences into release\RevivForHarmony-windows.zip. keys\, library\ and backups\ never go in.
# h650\bin\node_modules carries node-hid's win32-x64 prebuild, which is what write650.mjs needs here.
# Not 'Stop': in Windows PowerShell 5.1, with the output redirected (Tee-Object in "Build for Windows.cmd"), every
# stderr line from uv/PyInstaller (progress, INFO) becomes an ErrorRecord and 'Stop' would end the build on it.
# Each native command's exit code is checked instead. (English only: PS 5.1 reads a BOM-less script as ANSI.)
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
function Check($what) { if ($LASTEXITCODE) { Write-Host "*** FAILED: $what (exit $LASTEXITCODE)"; exit 1 } }

uv python install 3.12; Check 'uv python install'
uv venv --allow-existing --python 3.12 .venv-build; Check 'uv venv'
uv pip install --python .venv-build\Scripts\python.exe pyinstaller hidapi; Check 'uv pip install'

$here = $PSScriptRoot
.venv-build\Scripts\python.exe -m PyInstaller --noconfirm --onefile --console --name HarmonyTouch `
  --add-data "$here\ui;ui" --add-data "$here\h650\bin;h650\bin" --add-data "$here\h650\fonts;h650\fonts" `
  --add-data "$here\h650\archive;h650\archive" --add-data "$here\h650\irindex.bin;h650" --add-data "$here\h650\ircodesets.json.gz;h650" --add-data "$here\touch_functions.json;." --add-data "$here\touch_device_template.json;." `
  --add-data "$here\licenses;licenses" --add-data "$here\vendor\dropbearmulti_musl;vendor" `
  --hidden-import hid --distpath dist --workpath build --specpath build app.py
Check 'PyInstaller'

.venv-build\Scripts\python.exe package.py windows
Check 'package.py'
