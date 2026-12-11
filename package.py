"""Builds the Windows or macOS download from an explicit list of files (Linux: package-linux.py).

Run on the system it is for, after build-windows.ps1 / build-macos.sh has made the executable:
    python package.py windows      -> release/RevivForHarmony-windows.zip
    python package.py macos        -> release/RevivForHarmony-macos-<arm64|x64>.tar.gz

Only what is listed goes in: never keys/ (each install makes its own SSH key on first run), never library/ or
backups/ (the developer's own remotes). Node.js comes from nodejs.org at NODE_VERSION, checked against the
release's SHASUMS256.txt, and is cached in work/node-dist.
"""
import hashlib
import io
import pathlib
import platform
import sys
import tarfile
import time
import urllib.request
import zipfile

HERE = pathlib.Path(__file__).parent
NODE_VERSION = "24.13.1"
# macOS: Node 24 needs macOS 13.5+; Node 22 runs on macOS 11+ (Big Sur, Monterey — e.g. a 2011 Mac on OpenCore Legacy
# Patcher). Checked 2026-11-26: every 650 bundle gives the same bytes under 22.23.5 and 24.13.1 (time stamp aside).
NODE_VERSION_MAC = "22.23.5"
CACHE = HERE / "work" / "node-dist"
NEVER = {"keys", "library", "backups", "catalogue"}


def node_archive(name, version=NODE_VERSION):
    CACHE.mkdir(parents=True, exist_ok=True)
    base = f"https://nodejs.org/dist/v{version}/"
    sums = CACHE / f"SHASUMS256-{version}.txt"
    if not sums.exists():
        sums.write_bytes(urllib.request.urlopen(base + "SHASUMS256.txt", timeout=60).read())
    want = next(line.split()[0] for line in sums.read_text().splitlines() if line.endswith(" " + name))
    path = CACHE / name
    if not path.exists():
        path.write_bytes(urllib.request.urlopen(base + name, timeout=300).read())
    if hashlib.sha256(path.read_bytes()).hexdigest() != want:
        path.unlink()
        sys.exit(f"{name}: checksum does not match nodejs.org's SHASUMS256.txt")
    return path


def node_files(target):
    """(binary bytes, LICENSE bytes) of the official Node.js build."""
    if target == "windows":
        z = zipfile.ZipFile(node_archive(f"node-v{NODE_VERSION}-win-x64.zip"))
        top = f"node-v{NODE_VERSION}-win-x64/"
        return z.read(top + "node.exe"), z.read(top + "LICENSE")
    arch = "arm64" if platform.machine() in ("arm64", "aarch64") else "x64"
    t = tarfile.open(node_archive(f"node-v{NODE_VERSION_MAC}-darwin-{arch}.tar.gz", NODE_VERSION_MAC))
    top = f"node-v{NODE_VERSION_MAC}-darwin-{arch}/"
    return t.extractfile(top + "bin/node").read(), t.extractfile(top + "LICENSE").read()


def readmes(target):
    he = (HERE / "release" / "readme" / f"{target}.he.txt").read_bytes()
    en = (HERE / "release" / "readme" / f"{target}.en.txt").read_bytes()
    return {"קרא אותי.txt": he, "README.txt": en}


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else ""
    if target not in ("windows", "macos"):
        sys.exit("usage: python package.py windows|macos")
    exe = HERE / "dist" / ("HarmonyTouch.exe" if target == "windows" else "HarmonyTouch")
    if not exe.is_file():
        sys.exit(f"{exe} is missing: run build-{target}.{'ps1' if target == 'windows' else 'sh'} first")
    node, node_license = node_files(target)

    files = {}  # name in the archive -> (bytes, mode)
    files[exe.name] = (exe.read_bytes(), 0o755)
    files["runtime/" + ("node.exe" if target == "windows" else "node")] = (node, 0o755)
    files["runtime/LICENSE.nodejs"] = (node_license, 0o644)
    for name, data in readmes(target).items():
        files[name] = (data, 0o644)
    files["LICENSE"] = ((HERE / "LICENSE").read_bytes(), 0o644)
    for p in sorted((HERE / "licenses").rglob("*")):
        if p.is_file():
            files[str(p.relative_to(HERE).as_posix())] = (p.read_bytes(), 0o644)
    if target == "windows":
        for p in sorted((HERE / "drivers").glob("*")):
            if p.suffix in (".ps1", ".inf", ".cat", ".cer"):
                files[f"drivers/{p.name}"] = (p.read_bytes(), 0o644)
        # כל קובץ עזר בשני שמות, עברית ואנגלית — ממשק התוכנה מפנה לשם בשפה שלו
        helpers = {"fix-650-usb.ps1": ("תיקון חיבור 650.cmd", "Fix 650 connection.cmd"),
                   "set-touch-ip.ps1": ("תיקון רשת Touch.cmd", "Fix Touch network.cmd"),
                   "install-driver.ps1": ("התקנת דרייבר Touch.cmd", "Install Touch driver.cmd")}
        for script, names in helpers.items():
            cmd = ("@echo off\r\nrem Runs drivers\\" + script + " as Administrator (Windows will ask for permission).\r\n"
                   "powershell -NoProfile -Command \"Start-Process powershell -Verb RunAs -ArgumentList "
                   f"'-NoProfile','-ExecutionPolicy','Bypass','-File','%~dp0drivers\\{script}'\"\r\n").encode()
            for n in names:
                files[n] = (cmd, 0o644)
        # גישה מהטלפון: התוכנה עם --lan (הכתובת וקוד הגישה מופיעים בחלון שלה)
        lan = b'@echo off\r\nrem Opens the program to the home network: a phone opens the address shown and types the code.\r\n"%~dp0HarmonyTouch.exe" --lan\r\n'
        for n in ("פתיחה לטלפון.cmd", "Open for phone.cmd"):
            files[n] = (lan, 0o644)

    if target == "macos":
        # לחיצה כפולה במקום פקודות: נכנס לתיקייה, מסיר את סימון ההורדה (quarantine) מכל מה שבה — אחרת macOS חוסם את
        # HarmonyTouch ואת runtime/node — ומפעיל. חלון הטרמינל שנפתח הוא התוכנה; סגירתו עוצרת אותה. את הקובץ עצמו
        # macOS חוסם בפעם הראשונה (לא חתום): לחיצה ימנית ← Open ← Open, ומאז לחיצה כפולה.
        def launcher(args=""):
            return ("#!/bin/sh\n"
                    "cd \"$(dirname \"$0\")\" || exit 1\n"
                    "xattr -dr com.apple.quarantine . 2>/dev/null\n"
                    f"exec ./HarmonyTouch{args}\n").encode()
        files["Revive for Harmony.command"] = (launcher(), 0o755)
        for n in ("פתיחה לטלפון.command", "Open for phone.command"):
            files[n] = (launcher(" --lan"), 0o755)

    for name in files:
        if NEVER & set(pathlib.PurePosixPath(name).parts):
            sys.exit(f"refused, a private folder in the archive: {name}")
    top = "RevivForHarmony"
    now = time.time()
    if target == "windows":
        out = HERE / "release" / "RevivForHarmony-windows.zip"
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            for name, (data, _) in files.items():
                z.writestr(f"{top}/{name}", data)
    else:
        arch = "arm64" if platform.machine() in ("arm64", "aarch64") else "x64"
        out = HERE / "release" / f"RevivForHarmony-macos-{arch}.tar.gz"
        with tarfile.open(out, "w:gz") as t:
            for name, (data, mode) in files.items():
                info = tarfile.TarInfo(f"{top}/{name}")
                info.size, info.mode, info.mtime = len(data), mode, now
                t.addfile(info, io.BytesIO(data))
    print(f"{out}: {len(files)} files, {out.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
