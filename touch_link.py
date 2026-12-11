"""חיבור ל-Touch: זיהוי מצב (רגיל/תכנות), מעבר בין המצבים, קריאה וכתיבה של קבצי ההגדרות.

מצב רגיל = HID (046D:C12B). מצב תכנות = USB Ethernet + SSH ב-192.168.2.1 (ראו setup_progmode.py).
"""
import hashlib
import re
import socket
import subprocess
import sys

import hid

from backup_full import SSH_OPTS, TARGET
from paths import APPIMAGE, SSH
from i18n import tr
from vendor.harmony_hid import ELITE_PID, HarmonyHid

RESOURCES = "/data/resources"
FILES = ["ActivityList.json", "DeviceList.json", "MapList.json", "ProtocolList.json",
         "Settings.json", "index.json", "Context.json", "ContentUser.json", "OrderedDeviceList.json"]
# סדר המכשירים במסך "Devices" נשמר בנפרד, אצל ה-UI (luadraws)
REMOTE_PATH = {"OrderedDeviceList.json": "/data/luadraws/OrderedDeviceList.json"}


def remote_path(name):
    return REMOTE_PATH.get(name, f"{RESOURCES}/{name}")


def ssh(cmd, data=None, check=True):
    r = subprocess.run([SSH, *SSH_OPTS, TARGET, cmd], input=data, capture_output=True)
    if check and r.returncode:
        raise IOError(tr("SSH נכשל", "SSH failed") + f" ({r.returncode}): {r.stderr.decode(errors='replace').strip()}")
    return r.stdout


def ssh_reachable(timeout=1.0):
    try:
        with socket.create_connection(("192.168.2.1", 22), timeout=timeout):
            return True
    except OSError:
        return False


def status():
    if ssh_reachable():
        m = re.search(rb"\d{14}-\d{6}", ssh("cat /dev/mtd9", check=False))
        return {"mode": "program", "serial": m.group().decode() if m else None}
    if hid.enumerate(0x046D, ELITE_PID):
        h = HarmonyHid(ELITE_PID)
        serial, skin = None, None
        if h.open():
            try:
                info = h.get_sysinfo()
                serial, skin = info.get("serial_number"), info.get("skin")
            finally:
                h.close()
        from touch_prepare import model_of
        model, supported = model_of(skin)
        if skin and not supported:  # Elite/Ultimate וכו' על אותו מזהה USB — לא נתמכים
            return {"mode": "unsupported", "serial": serial, "model": model}
        # ב-macOS אין דרייבר ל-RNDIS (חיבור הרשת של מצב תכנות), אז אי אפשר לתכנת Touch משם
        return {"mode": "normal", "serial": serial, **({"touchUnsupported": True} if sys.platform == "darwin" else {})}
    if any(d["product_id"] != ELITE_PID for d in hid.enumerate(0x046D) if 0xC110 <= d["product_id"] <= 0xC14F):
        # 650/700 וכו' — פורמט בינארי (ראו backup_classic.py); עריכה עוד לא נתמכת
        return {"mode": "classic", "serial": None}
    if stuck_on_windows():
        return {"mode": "stuck", "serial": None}
    if rndis_without_address():
        return {"mode": "noip", "serial": None}
    return {"mode": "none", "serial": None}


def rndis_without_address():
    """ה-Touch במצב תכנות (כרטיס רשת 0525:a4a2) אבל בלי 192.168.2.2 — בלי זה אין SSH.
    ב-Windows: כל שקע USB מקבל מופע כרטיס חדש ("#2") בלי הכתובת."""
    if sys.platform == "win32":
        r = subprocess.run(["powershell", "-NoProfile", "-Command",
                            "Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -like 'USB\\VID_0525&PID_A4A2*' "
                            "-and $_.Status -eq 'OK' } | Measure-Object | ForEach-Object Count"],
                           capture_output=True, text=True, creationflags=subprocess.CREATE_NO_WINDOW)
        return r.stdout.strip() not in ("", "0")
    if not sys.platform.startswith("linux"):
        return False
    import glob
    import os
    for dev in glob.glob("/sys/class/net/*/device"):
        try:
            usb = os.path.realpath(os.path.join(dev, ".."))
            if open(os.path.join(usb, "idVendor")).read().strip() == "0525":
                return True  # הכרטיס קיים; ssh_reachable כבר נכשל, כלומר אין לו את הכתובת
        except OSError:
            continue
    return False


def stuck_on_windows():
    """שלט Harmony שמחובר אבל Windows לא הצליח להפעיל (קוד 10) — קורה ל-650 אחרי הוצאת סוללות."""
    if sys.platform != "win32":
        return False
    r = subprocess.run(["powershell", "-NoProfile", "-Command",
                        "Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -like 'USB\\VID_046D&PID_C1*' "
                        "-and $_.Status -eq 'Error' } | Measure-Object | ForEach-Object Count"],
                       capture_output=True, text=True, creationflags=subprocess.CREATE_NO_WINDOW)
    return r.stdout.strip() not in ("", "0")


def enter_program_mode():
    h = HarmonyHid(ELITE_PID)
    if not h.open():
        if sys.platform.startswith("linux") and hid.enumerate(0x046D, ELITE_PID):
            if APPIMAGE:
                raise IOError(tr("השלט מחובר אבל אין הרשאה לשלוח לו פקודות. סגור את התוכנה, הרץ בטרמינל "
                                 f"\"{APPIMAGE}\" --install, נתק את השלט וחבר שוב.",
                                 "The remote is connected but there is no permission to send it commands. Close the program, "
                                 f"run \"{APPIMAGE}\" --install in a terminal, then unplug the remote and plug it in again."))
            raise IOError(tr("השלט מחובר אבל אין הרשאה לשלוח לו פקודות. הרץ בתיקיית התוכנה ./install.sh, נתק את השלט וחבר שוב.",
                             "The remote is connected but there is no permission to send it commands. Run ./install.sh in the "
                             "program's folder, then unplug the remote and plug it in again."))
        raise IOError(tr("השלט לא נמצא במצב רגיל ב-USB", "The remote was not found in normal mode on USB"))
    try:
        if not h.set_tde_enable(True):
            raise IOError(tr("השלט לא אישר מעבר למצב תכנות", "The remote did not accept the switch to programming mode"))
        h.reboot()
    finally:
        h.close()


def leave_program_mode():
    # reboot של busybox עושה sync לפני האתחול; /etc/tdeenable כבר נמחק ע"י progmode.sh
    ssh("reboot", check=False)


# שלושת קבצי ה"רישום" שהסנכרון הראשון של Logitech כותב, ושבלעדיהם ממשק השלט נשאר במסך "myharmony.com" גם כשיש
# הגדרות (נקרא בקוד של /opt/luadraws): appscommon/harmony.lua — isProvisioned() הוא "Context נטען", ו-loadRemoteContext
# טוען אותו רק כש-preferencemanager.getRemoteId() מחזיר remoteId מ-/data/luadraws/preferences.json;
# juniper/init.lua — כש-provision.json לא אומר mode 0 (עצמאי) מוצג מסך "סנכרון ראשון"; statedigest.json —
# isSetupComplete. בלי פרטי החשבון של Logitech (אימייל, authToken): רק מה שהממשק בודק. נכתבים רק אם חסרים.
def _provision_files(remote_id, language):
    return {
        # של הממשק (appscommon/preferencemanager.lua: DATA_FOLDER .. "/luadraws", "preferences.json") — ממנו getRemoteId
        "/data/luadraws/preferences.json": {"email": "", "remoteId": remote_id},
        # של המנוע (luaworks)
        "/data/luaworks/provision/preferences": {"remoteId": remote_id, "mode": 0, "language": language,
                                                  "accountId": "1", "configStale": False, "email": ""},
        "/data/luadraws/provision.json": {"mode": 0, "accountId": "1", "language": language,
                                          "activeRemoteId": "", "name": "", "username": ""},
        "/data/luadraws/statedigest.json": {"syncStatus": 0, "configVersion": 0, "activitySetupState": False,
                                            "isSetupComplete": True, "tzOffset": 0, "tz": "EST5EDT,M3.2.0,M11.1.0",
                                            "deviceSetupState": [], "stateVersion": 0, "sleepTimerId": -1,
                                            "activityStatus": 0, "activityId": "-1", "contentVersion": 0},
    }


def ensure_provisioned(remote_id=1, language="en-US"):
    """Touch שאופס: כותב את קבצי הרישום שחסרים. מחזיר אילו נכתבו (ריק בשלט שכבר רשום)."""
    import json
    files = _provision_files(remote_id, language)
    have = ssh("ls " + " ".join(files) + " 2>/dev/null; true", check=False).decode(errors="replace")
    written = []
    for path, doc in files.items():
        if path in have:
            continue
        folder = path.rsplit("/", 1)[0]
        ssh(f"mkdir -p {folder} && cat > {path}", data=json.dumps(doc, separators=(",", ":")).encode())
        written.append(path)
    return written


class EmptyRemote(IOError):
    """אין בשלט הגדרות (/data/resources) — אחרי איפוס יצרן, עד סנכרון או שחזור."""


def fetch():
    if b"yes" not in ssh(f"test -f {RESOURCES}/DeviceList.json && echo yes", check=False):
        raise EmptyRemote(tr("בשלט אין הגדרות (כנראה הוא אופס)", "The remote holds no settings (it was probably reset)"))
    return {name: ssh(f"cat {remote_path(name)}") for name in FILES}


class PushInterrupted(IOError):
    """הכתיבה נעצרה לפני ההחלפה: השלט נשאר בדיוק עם ההגדרות הקודמות."""


def push(files):
    """שני שלבים, כדי שכבל שהתנתק באמצע לא ישאיר בשלט חצי הגדרות חדשות וחצי ישנות:
    1. כל הקבצים נכתבים ל-<שם>.new ונבדקים (md5) — עד כאן השלט לא השתנה.
    2. רק אם כולם הגיעו שלמים: החלפה של כולם בפקודה אחת (mv), ואימות של הקבצים הסופיים."""
    try:
        ssh(f"mkdir -p {RESOURCES} /data/luadraws")  # בשלט שאופס התיקיות לא קיימות
        for name, data in files.items():
            ssh(f"cat > {remote_path(name)}.new", data=data)
        sums = ssh("md5sum " + " ".join(remote_path(n) + ".new" for n in files)).decode()
    except Exception as e:
        raise PushInterrupted(str(e)) from None
    got = {path.rsplit("/", 1)[1][:-4]: digest for digest, path in (line.split() for line in sums.splitlines())}
    bad = [n for n, d in files.items() if got.get(n) != hashlib.md5(d).hexdigest()]
    if bad:
        raise PushInterrupted(tr("קבצים שלא הגיעו שלמים: ", "Files that did not arrive whole: ") + ", ".join(bad))
    ssh(" && ".join(f"mv -f {remote_path(n)}.new {remote_path(n)}" for n in files))
    sums = ssh("md5sum " + " ".join(remote_path(n) for n in files)).decode()
    got = {path.rsplit("/", 1)[1]: digest for digest, path in (line.split() for line in sums.splitlines())}
    bad = [n for n, d in files.items() if got.get(n) != hashlib.md5(d).hexdigest()]
    if bad:
        raise IOError(tr("אימות נכשל אחרי כתיבה: ", "Verification failed after writing: ") + ", ".join(bad))
