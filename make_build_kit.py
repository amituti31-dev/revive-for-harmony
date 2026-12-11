"""Makes release/RevivForHarmony-build-kit.zip: the sources (the files git tracks, as they are now in the working tree)
plus a double-click launcher for each system, to build the Windows and macOS downloads on those machines
(PyInstaller does not cross-compile):
    Windows: extract, double-click "Build for Windows.cmd"  -> release\\RevivForHarmony-windows.zip
    macOS:   extract, double-click "Build for Mac.command"   -> release/RevivForHarmony-macos-<arch>.tar.gz
Each launcher installs uv (https://docs.astral.sh/uv/) for the current user when it is missing, then runs
build-windows.ps1 / build-macos.sh. Private folders (keys/, library/, backups/, ...) are refused, as in package.py.
"""
import pathlib
import subprocess
import sys
import time
import zipfile

HERE = pathlib.Path(__file__).parent
NEVER = {"keys", "library", "backups", "catalogue", "prepared", "learned", "work"}

# no ( ) inside the if-block's echo lines: cmd reads ")" as the end of the block and quits the script
WINDOWS = (
    "@echo off\r\n"
    "rem Builds Revive for Harmony for Windows (needs the internet the first time: Python, PyInstaller, Node.js).\r\n"
    "cd /d \"%~dp0\"\r\n"
    "set \"PATH=%USERPROFILE%\\.local\\bin;%PATH%\"\r\n"
    "where uv >nul 2>nul || powershell -NoProfile -ExecutionPolicy Bypass -Command \"irm https://astral.sh/uv/install.ps1 | iex\"\r\n"
    "set \"PATH=%USERPROFILE%\\.local\\bin;%PATH%\"\r\n"
    "powershell -NoProfile -ExecutionPolicy Bypass -Command \"& '%~dp0build-windows.ps1' *>&1 | Tee-Object -FilePath '%~dp0build-log.txt'\"\r\n"
    "if not exist \"%~dp0release\\RevivForHarmony-windows.zip\" (\r\n"
    "  echo.\r\n  echo *** BUILD FAILED - send a photo of this window, or the file build-log.txt ***\r\n  pause\r\n  exit /b 1\r\n)\r\n"
    "echo.\r\necho *** DONE: release\\RevivForHarmony-windows.zip ***\r\n"
    "explorer \"%~dp0release\"\r\npause\r\n"
)

MAC = """#!/bin/sh
# Builds Revive for Harmony for macOS (needs the internet the first time: Python, PyInstaller, Node.js).
# בונים בדיסק של ה-Mac, לא בדיסק-און-קי: ב-FAT/exFAT אין symlinks, וסביבת ה-Python של macOS צריכה אותם
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/RevivForHarmony-build"
if [ "$SRC" != "$DEST" ]; then
  echo "Copying to $DEST ..."
  rm -rf "$DEST" && mkdir -p "$DEST" && cp -R "$SRC/." "$DEST/" || { echo "copy failed"; read x; exit 1; }
  find "$DEST" -name '._*' -delete 2>/dev/null
fi
cd "$DEST" || exit 1
export PATH="$HOME/.local/bin:$PATH"
command -v uv >/dev/null 2>&1 || curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
mkdir -p release
rm -f release/RevivForHarmony-macos-*.tar.gz
sh build-macos.sh 2>&1 | tee release/build-log.txt
if ls release/RevivForHarmony-macos-*.tar.gz >/dev/null 2>&1; then
  cp release/RevivForHarmony-macos-*.tar.gz "$SRC/" 2>/dev/null
  echo; echo "*** DONE: $(ls "$DEST"/release/RevivForHarmony-macos-*.tar.gz) ***"; open release
else
  cp release/build-log.txt "$SRC/build-log.txt" 2>/dev/null
  echo; echo "*** BUILD FAILED - send a photo of this window (or the file build-log.txt) ***"
  open release
fi
printf "Press Enter to close "; read x
"""


def main():
    tracked = subprocess.run(["git", "ls-files", "-z"], cwd=HERE, capture_output=True, check=True).stdout
    names = [n for n in tracked.decode().split("\0") if n]
    out = HERE / "release" / "RevivForHarmony-build-kit.zip"
    top = "RevivForHarmony-build"
    count = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for n in names:
            p = HERE / n
            parts = pathlib.PurePosixPath(n).parts
            if NEVER & set(parts):
                sys.exit(f"refused, a private folder: {n}")
            if p.is_symlink() or not p.is_file() or "/.bin/" in n:
                continue
            info = zipfile.ZipInfo(f"{top}/{n}", time.localtime()[:6])
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o755 if p.stat().st_mode & 0o111 else 0o644) << 16
            z.writestr(info, p.read_bytes())
            count += 1
        for name, text, mode in (("Build for Windows.cmd", WINDOWS, 0o644), ("Build for Mac.command", MAC, 0o755)):
            info = zipfile.ZipInfo(f"{top}/{name}", time.localtime()[:6])
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = mode << 16
            z.writestr(info, text.encode())
            count += 1
    print(f"{out}: {count} files, {out.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
