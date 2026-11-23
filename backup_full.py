"""גיבוי מלא של Touch אחרי root_touch.py: dump גולמי של כל מחיצות ה-flash + העתקת קבצים, דרך SSH.

קריאה בלבד מול השלט (cat /dev/mtdN, scp מהשלט). השלט ב-192.168.2.1, המפתח ב-keys/harmony_owner.
mtd7/mtd8 (data/cache) חוזרים ריקים כשהם mounted — התוכן שלהם נמצא ב-mtd3 (ubi גולמי)
וב-files/.

שימוש:  .venv\\Scripts\\python backup_full.py
"""
import datetime
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

from paths import DATA as HERE, SSH

sys.stdout.reconfigure(encoding="utf-8")
# כל השלטים יושבים על 192.168.2.1 עם host keys שונים — לא שומרים known_hosts
SSH_OPTS = ["-q", "-i", str(HERE / "keys" / "harmony_owner"),
            "-o", f"UserKnownHostsFile={os.devnull}",
            "-o", "StrictHostKeyChecking=no", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10"]
TARGET = "root@192.168.2.1"
# scp ליד ה-ssh שבשימוש (ב-Windows: OpenSSH של המערכת, גם כשהוא לא ב-PATH)
SCP = str(pathlib.Path(SSH).with_name("scp.exe")) if SSH.endswith(".exe") else "scp"
DIRS = ["/data", "/etc", "/opt", "/home", "/root", "/cache"]


def ssh(cmd, check=True):
    return subprocess.run([SSH, *SSH_OPTS, TARGET, cmd], capture_output=True, check=check).stdout


def backup(log=print):
    """גיבוי מלא; מחזיר את התיקייה. log(text) לכל שלב."""
    mtd = ssh("cat /proc/mtd").decode()
    parts = re.findall(r"^(mtd\d+): ([0-9a-f]+) [0-9a-f]+ \"([^\"]+)\"", mtd, re.M)
    # המספר הסידורי (כמו ב-/sys/sysinfo של ה-HID) כתוב כטקסט במחיצת "mfg"
    mfg = next((dev for dev, _, name in parts if name == "mfg"), None)
    serial = re.search(rb"\d{14}-\d{6}", ssh(f"cat /dev/{mfg}")) if mfg else None
    serial = serial.group().decode() if serial else "unknown"

    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = HERE / "backups" / f"Harmony_Touch_{serial}_full_{stamp}"
    (out / "mtd").mkdir(parents=True)
    (out / "proc_mtd.txt").write_text(mtd)

    manifest = {"serial": serial, "mtd": {}}
    for dev, size, name in parts:
        log(f"{dev} ({name}, {int(size, 16):,} bytes)")
        data = ssh(f"cat /dev/{dev}", check=False)  # mounted ubi volumes (data/cache) נכשלים
        (out / "mtd" / f"{dev}_{name.replace(' ', '_')}.bin").write_bytes(data)
        manifest["mtd"][dev] = {"name": name, "expected": int(size, 16), "got": len(data),
                                "sha256": hashlib.sha256(data).hexdigest()}

    (out / "files").mkdir()
    for d in DIRS:
        log(d)
        subprocess.run([SCP, "-O", "-r", *SSH_OPTS, f"{TARGET}:{d}", str(out / "files")], check=False)

    (out / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    return out


def main():
    out = backup(lambda text: print(f"  {text}...", flush=True))
    print(f"\nהגיבוי נשמר ב: {out}")
    res = out / "files" / "data" / "resources"
    for f in ("DeviceList.json", "ActivityList.json"):
        print(f"  {f}: {'יש' if (res / f).exists() else 'חסר!'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
