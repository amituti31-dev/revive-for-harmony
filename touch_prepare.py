"""הכנה חד-פעמית של Harmony Touch (מה שקראנו לו root): מאז התוכנה יכולה להכניס אותו למצב תכנות ולהוציא ממנו.

המצב הסופי זהה למה שעבד על שלושת ה-Touch של המשתמש (root_touch.py + setup_progmode.py, נבדק על fw 4.15.330):
- /data/dropbearmulti — אותו בינארי (vendor/dropbearmulti_musl, sha256 d8b1ce9a…, זהה לשלושה), ו-authorized_keys
  עם המפתח הציבורי של ההתקנה הזו (keys/harmony_owner.pub).
- /data/progmode.sh, ו-/usr/sbin/dropbear כ-symlink אליו: באתחול שבו /etc/tdeenable קיים, rcS מריץ אותו — הוא מוחק את
  /etc/tdeenable (מצב תכנות לאתחול אחד), מדליק USB Ethernet ומריץ dropbear. ממשק השלט של Logitech לא נוגעים בו.
- /etc/nowatchdog — כמו בשלושה (ה-bootstrap של harmony-ng יצר אותו).

איך זה מגיע לשלט (המנגנון של harmony-ng, MIT): הקובץ נכתב ב-HID ל-/sys/dropbear, שהקושחה כותבת ל-
/usr/sbin/dropbearmulti; /tde/enable יוצר את /etc/tdeenable, ובאתחול rcS מריץ את /usr/sbin/dropbear (symlink ל-
dropbearmulti) — כלומר את הסקריפט שלנו, שמחלץ את dropbear מהמשך הקובץ עצמו. **לא** ה-bootstrap הנוכחי של harmony-ng:
הוא מתקין את הממשק שלהם במקום של Logitech (killall luaworks, chmod -x usbhid, rcS.local קבוע).

עובד רק על שלט "נקי": על שלט שכבר הוכן, /usr/sbin/dropbear כבר מצביע ל-progmode.sh ואף אחד לא יריץ את הקובץ החדש.
חזרה למצב המקורי: איפוס יצרן (Menu+Off כ-20 שניות) מוחק את /data.
"""
import json
import time

from i18n import tr
from paths import BUNDLE, DATA
from vendor.harmony_hid import ELITE_PID, HarmonyHid

DROPBEAR = BUNDLE / "vendor" / "dropbearmulti_musl"
KEY_PUB = DATA / "keys" / "harmony_owner.pub"
PREPARED = DATA / "prepared"
TESTED_FIRMWARE = "4.15.330"
# הדגם לפי /sys/sysinfo (skin). 0x63 = Harmony Touch — שלושת השלטים של המשתמש. השאר מטבלת MODEL_NAME שבקושחה
# (/opt/luadraws/appscommon/harmony.lua): דגמים אחרים על אותו מזהה USB (0xc12b), שההכנה לא נבנתה ולא נבדקה עבורם.
TOUCH_SKINS = {"0x63"}
MODEL_NAMES = {"0x63": "Harmony Touch", "0x64": "Harmony Ultimate", "0x66": "Harmony Ultimate One", "0x69": "Harmony Ultimate Home",
               "0x6c": "Harmony Ultimate Home", "0x6f": "Harmony Elite", "0x70": "Harmony 950"}


def model_of(skin):
    skin = (skin or "").lower()
    return MODEL_NAMES.get(skin, f"Harmony (skin {skin or '?'})"), skin in TOUCH_SKINS

BOOTSTRAP = b"""#!/bin/sh
# Revive for Harmony: one-time preparation of a Harmony Touch. Logitech's firmware and screens stay as they are.
# Run once by rcS as /usr/sbin/dropbear, because /etc/tdeenable is there (set over USB HID before the reboot).
case "$(uname -m 2>/dev/null)" in mips*) exit 0 ;; esac

mkdir -p /etc/dropbear /root/.ssh /home/root/.ssh
cat <<'KEY' > /etc/dropbear/authorized_keys
%PUBKEY%
KEY
cp /etc/dropbear/authorized_keys /root/.ssh/authorized_keys
cp /etc/dropbear/authorized_keys /home/root/.ssh/authorized_keys
chmod 700 /root /root/.ssh /home/root /home/root/.ssh
chmod 600 /etc/dropbear/authorized_keys /root/.ssh/authorized_keys /home/root/.ssh/authorized_keys
touch /etc/nowatchdog

/usr/bin/lua -e 'local f=io.open("/usr/sbin/dropbear","rb") or io.open("/usr/sbin/dropbearmulti","rb") f:seek("set",%OFFSET%) local g=io.open("/data/dropbearmulti","wb") while true do local b=f:read(65536) if not b then break end g:write(b) end f:close() g:close()'
chmod 755 /data/dropbearmulti
# scp (the program's full backup copies folders with it), dropbearkey and dbclient: as harmony-ng's earlier bootstrap
ln -sf /data/dropbearmulti /usr/sbin/scp
ln -sf /data/dropbearmulti /usr/sbin/dropbearkey
ln -sf /data/dropbearmulti /usr/sbin/dbclient
[ -r /etc/dropbear/dropbear_rsa_host_key ] || /data/dropbearmulti dropbearkey -t rsa -f /etc/dropbear/dropbear_rsa_host_key

cat > /data/progmode.sh <<'PROG'
#!/bin/sh
# Revive for Harmony programming mode: one boot only (the program writes /etc/tdeenable over USB HID)
rm -f /etc/tdeenable
/usr/bin/usbeth start 2>/dev/null
exec /data/dropbearmulti dropbear -R -p 0.0.0.0:22
PROG
chmod 755 /data/progmode.sh
ln -sf /data/progmode.sh /usr/sbin/dropbear

# This boot is the first programming mode, so the program can check the result over SSH
exec /data/progmode.sh
"""


def build_payload(pubkey):
    """הסקריפט + dropbear אחריו; %OFFSET% = אורך הסקריפט, שממנו ה-Lua מחלץ את הבינארי."""
    binary = DROPBEAR.read_bytes()
    script = BOOTSTRAP.replace(b"%PUBKEY%", pubkey.strip().encode("ascii"))
    length = len(script.replace(b"%OFFSET%", b"00000000"))
    script = script.replace(b"%OFFSET%", f"{length:08d}".encode("ascii"))
    assert len(script) == length
    return script + binary


def is_prepared(serial):
    """ידוע שהוכן: סומן אחרי הכנה מוצלחת, או שכבר נקראו ממנו הגדרות במצב תכנות (library / גיבוי)."""
    if not serial:
        return False
    return ((PREPARED / f"{serial}.json").exists() or (DATA / "library" / serial).is_dir()
            or any((DATA / "backups").glob(f"Harmony_Touch_{serial}_*")))


def mark_prepared(serial, how):
    PREPARED.mkdir(parents=True, exist_ok=True)
    (PREPARED / f"{serial}.json").write_text(json.dumps({"serial": serial, "how": how, "at": time.strftime("%Y-%m-%d %H:%M:%S")}))


def info():
    """זהות ה-Touch שמחובר במצב רגיל — בלי לכתוב כלום."""
    h = HarmonyHid(ELITE_PID)
    if not h.open():
        raise IOError(tr("לא נמצא Harmony Touch במצב רגיל ב-USB", "No Harmony Touch found in normal mode on USB"))
    try:
        sysinfo = h.get_sysinfo()
    finally:
        h.close()
    serial = sysinfo.get("serial_number")
    firmware = sysinfo.get("fw_ver")
    model, supported = model_of(sysinfo.get("skin"))
    return {"serial": serial, "firmware": firmware, "skin": sysinfo.get("skin"), "arch": sysinfo.get("arch"),
            "model": model, "supported": supported,
            "testedFirmware": firmware == TESTED_FIRMWARE, "prepared": is_prepared(serial)}


def prepare(serial, progress):
    """כותב את הקובץ ל-/sys/dropbear, מדליק /tde/enable ומאתחל. progress(sent, total)."""
    if not KEY_PUB.exists():
        raise IOError(tr("חסר מפתח SSH — הפעל את התוכנה מחדש כדי שתיצור אחד", "No SSH key — restart the program so it makes one"))
    payload = build_payload(KEY_PUB.read_text())
    h = HarmonyHid(ELITE_PID)
    if not h.open():
        raise IOError(tr("לא נמצא Harmony Touch במצב רגיל ב-USB", "No Harmony Touch found in normal mode on USB"))
    try:
        info_now = h.get_sysinfo()
        found = info_now.get("serial_number")
        model, supported = model_of(info_now.get("skin"))
        if not supported:
            raise IOError(tr(f"השלט המחובר הוא {model} — ההכנה נבנתה ונבדקה רק על Harmony Touch. לא נכתב כלום.",
                             f"The connected remote is a {model} — the preparation was built and tested on the Harmony Touch only. Nothing was written."))
        if found != serial:
            raise IOError(tr(f"השלט המחובר ({found}) הוא לא השלט שנבחר ({serial}) — לא נכתב כלום",
                             f"The connected remote ({found}) is not the one chosen ({serial}) — nothing was written"))
        if not h.write_full_file("/sys/dropbear", payload, packets_per_chunk=5, progress_callback=progress):
            raise IOError(tr("ההעלאה לשלט לא הושלמה. לא הופעל דבר; נתק, חבר שוב ונסה שוב.",
                             "The upload to the remote did not complete. Nothing was switched on; unplug, plug in again and retry."))
        if not h.set_tde_enable(True):
            raise IOError(tr("השלט לא אישר את ההפעלה. נתק, חבר שוב ונסה שוב.", "The remote did not confirm. Unplug, plug in again and retry."))
        time.sleep(3)  # שהקבצים ייכתבו ל-flash לפני האתחול
        try:
            h.reboot()
        except OSError:
            pass  # השלט מתנתק באמצע — צפוי
    finally:
        h.close()
    return len(payload)


def verify(ssh):
    """אחרי האתחול: ההכנה הצליחה אם /usr/sbin/dropbear מצביע ל-progmode.sh ו-/etc/tdeenable כבר נמחק."""
    # ב-busybox של השלט אין readlink (וגם לא head/find/tar) — ls -l מראה את יעד ה-symlink
    out = ssh("ls -l /usr/sbin/dropbear; test -x /data/progmode.sh && echo progmode-ok; "
              "test -e /etc/tdeenable && echo tde-still-there; true").decode(errors="replace")
    return "-> /data/progmode.sh" in out and "progmode-ok" in out and "tde-still-there" not in out, out.strip()
