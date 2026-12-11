"""Harmony 650 בתוכנה — קריאה בלבד: קורא את ההגדרות מהשלט ב-USB ומפענח אותן.

הפענוח עצמו הוא של harmony-explorations (MIT, h650/LICENSE.harmony-explorations): הקורא שלהם
ארוז ב-h650/bridge650.mjs (esbuild של h650/bridge650.ts + packages/codec), עם תיקון קטן אחד
(h650/text.ts.patch) שמקבל את טבלת האותיות העבריות שנקראה ויזואלית מה-650 של המשתמש
(classic_config.GLYPHS). דורש Node.js 22+ מותקן.
"""
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile

import hid

from backup_classic import ARCH, Remote
from classic_config import GLYPHS, _utf16_mixed
from i18n import tr
from paths import BUNDLE, DATA, EXE_DIR

BRIDGE = BUNDLE / "h650" / "bin" / "bridge650.mjs"  # טוען ../fonts/Oxanium יחסית לעצמו
CONFIG_BASE = 0x030000

# scan code -> שם הכפתור הפיזי. מ-harmony-explorations reference/remotes/harmony-650/keys.md
# (נמדד על Harmony 600 עם אותו פנל; ב-650 עצמו לא נמדד שם).
KEYS = {
    3: ("Help", "Help"), 10: ("Menu", "Menu"), 12: ("Exit", "Exit"), 13: ("אדום", "Red"), 14: ("ווליום +", "Volume +"),
    15: ("ווליום −", "Volume −"), 16: ("השתקה", "Mute"), 17: ("4", "4"), 18: ("7", "7"), 19: ("Clear", "Clear"),
    20: ("0", "0"), 21: ("Replay", "Replay"), 22: ("הרצה אחורה", "Rewind"), 23: ("הקלטה", "Record"), 24: ("1", "1"),
    26: ("למעלה (Page)", "Page up"), 27: ("למטה (Page)", "Page down"), 28: ("צהוב", "Yellow"), 29: ("כחול", "Blue"),
    30: ("הרצה קדימה", "Fast forward"), 31: ("ערוץ +", "Channel +"), 32: ("ערוץ −", "Channel −"), 33: ("Guide", "Guide"),
    36: ("Info", "Info"), 37: ("6", "6"), 38: ("Skip", "Skip"), 39: ("3", "3"), 40: ("Stop", "Stop"),
    41: ("חץ ימינה", "Right"), 42: ("חץ למטה", "Down"), 43: ("ערוץ קודם", "Previous channel"), 44: ("Play", "Play"),
    45: ("9", "9"), 46: ("Pause", "Pause"), 47: ("2", "2"), 48: ("5", "5"), 49: ("ירוק", "Green"),
    50: ("חץ למעלה", "Up"), 51: ("OK", "OK"), 52: ("חץ שמאלה", "Left"), 53: ("8", "8"),
}
# הסדר שבו הכפתורים מוצגים: לפי האזורים בשלט (תפריטים, חצים, ווליום וערוצים, ניגון, צבעים, ספרות), לא לפי scan code
KEY_ORDER = [10, 12, 33, 36, 50, 52, 51, 41, 42, 14, 15, 16, 31, 32, 43, 26, 27, 44, 46, 40, 22, 30, 23, 21, 38,
             13, 49, 28, 29, 24, 47, 39, 17, 48, 37, 18, 53, 45, 19, 20, 3]


def key_name(scan):
    return tr(*KEYS[scan]) if scan in KEYS else tr(f"כפתור {scan}", f"Button {scan}")


def node():
    """Node.js שמגיע עם התוכנה (runtime/ ליד ה-EXE או בתיקיית usb/), ואם אין — מה-PATH."""
    for bundled in (d / "runtime" / n for d in dict.fromkeys((DATA, EXE_DIR)) for n in ("node.exe", "node")):
        if bundled.is_file():
            return str(bundled)
    exe = shutil.which("node")
    if not exe:
        raise IOError(tr("לא נמצא Node.js: חסרה תיקיית runtime ליד התוכנה", "Node.js not found: the runtime folder next to the program is missing"))
    return exe


def read_config_from_remote():
    """קורא מה-650 רק את אזור ההגדרות (עד סמן הסוף), בפקודות קריאה בלבד."""
    devs = [d for d in hid.enumerate(0x046D) if 0xC110 <= d["product_id"] <= 0xC14F and d["product_id"] != 0xC12B]
    if not devs:
        raise IOError(tr("לא נמצא Harmony 650 מחובר", "No Harmony 650 is connected"))
    dev = hid.device()
    dev.open_path(devs[0]["path"])
    try:
        r = Remote(dev)
        ident = r.identity()
        if ident["arch"] not in ARCH:
            name = {12: "Harmony One", 9: "Harmony 525/515", 8: "Harmony 880/885/785", 10: "Harmony 890/895",
                    16: "Harmony 300/350"}.get(ident["arch"], f"Harmony (arch {ident['arch']})")
            raise IOError(tr(f"השלט המחובר הוא {name}, והתוכנה עוד לא תומכת בו. היא עובדת עם Harmony 650 (וכנראה גם 600/700) ועם Harmony Touch. לא נקרא ולא נכתב כלום.",
                             f"The connected remote is a {name}, which the program does not support yet. It works with the Harmony 650 (likely the 600/700 too) and the Harmony Touch. Nothing was read or written."))
        head = r.read_flash(CONFIG_BASE, 16)
        if head[:4] != b"GSPM":
            raise IOError(tr("אין בשלט הגדרות תקינות", "The remote holds no valid settings"))
        end = int.from_bytes(head[4:8], "little")  # כתובת סמן PTYY
        return r.read_flash(CONFIG_BASE, end + 4 - CONFIG_BASE)
    finally:
        dev.close()


WRITER = BUNDLE / "h650" / "bin" / "write650.mjs"  # node-hid לצידו, ב-h650/bin/node_modules
BLOCK = 0x10000


def node_env():
    """בלינוקס node-hid עובד דרך libusb (הקרנל מתעלם משלטי Harmony ב-hidraw) וצריך libusb-1.0.so.0.
    אותו libusb שמגיע עם hidapi של Python (manylinux) נארז ב-h650/lib (build-linux.sh)."""
    env = dict(os.environ)
    lib = BUNDLE / "h650" / "lib"
    if sys.platform.startswith("linux") and lib.is_dir():
        env["LD_LIBRARY_PATH"] = os.pathsep.join(filter(None, [str(lib), env.get("LD_LIBRARY_PATH")]))
    return env


def identify():
    """גרסת קושחה וזהות היחידה (בלוק הזהות של 64 בתים) — קריאה בלבד."""
    r = subprocess.run([node(), str(WRITER), "identify"], capture_output=True, text=True, encoding="utf-8",
                       env=node_env())
    if r.returncode:
        raise IOError(explain("הפנייה ל-650", "Reaching the 650", (r.stderr.strip().splitlines() or [""])[-1]))
    return json.loads(r.stdout.strip().splitlines()[-1])


def read_base(config_length):
    """בסיס ההשוואה לכתיבה: בלוקים שלמים של 64KB מ-0x030000, מכסים את כל ההגדרות."""
    blocks = -(-config_length // BLOCK)
    devs = [d for d in hid.enumerate(0x046D) if 0xC110 <= d["product_id"] <= 0xC14F and d["product_id"] != 0xC12B]
    if not devs:
        raise IOError(tr("לא נמצא Harmony 650 מחובר", "No Harmony 650 is connected"))
    dev = hid.device()
    dev.open_path(devs[0]["path"])
    try:
        r = Remote(dev)
        r.identity()
        return r.read_flash(CONFIG_BASE, blocks * BLOCK)
    finally:
        dev.close()


def write(config, base, unit, commit=False, as_is=False, log=print):
    """כותב הגדרות ל-650 דרך write650.mjs (נתיב הכתיבה של harmony-explorations).
    בלי commit — הרצת ניסיון בלבד. מחזיר את שורת ה-RESULT."""
    with tempfile.TemporaryDirectory() as tmp:
        cfg, bas = f"{tmp}/config.bin", f"{tmp}/base.bin"
        open(cfg, "wb").write(config)
        open(bas, "wb").write(base)
        cmd = [node(), str(WRITER), "write", "--config", cfg, "--base", bas, "--unit", unit]
        env = node_env()
        if as_is:
            cmd.append("--as-is")
        if commit:
            cmd.append("--commit")
            env.update(HARMONY_ENABLE_WRITES="1", HARMONY_FIRST_WRITE="1")
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", env=env)
        result = None
        for line in p.stdout:
            line = line.rstrip()
            log(line)
            if line.startswith("RESULT "):
                result = line[7:]
        err = p.stderr.read().strip()
        if p.wait():
            raise IOError(tr("הכתיבה ל-650 נעצרה באמצע. מה שהיה בשלט לפני הכתיבה שמור במחשב: חבר את ה-650 ולחץ \"שחזור גיבוי…\" כדי להחזיר אותו. ",
                              "Writing to the 650 stopped midway. What the remote held before is kept on this computer: connect the 650 and click \"Restore a backup…\" to put it back. ")
                          + tr(f"(פרטים טכניים: {(err.splitlines() or [''])[-1]})", f"(Technical details: {(err.splitlines() or [''])[-1]})"))
        return result


COMPOSER = BUNDLE / "h650" / "bin" / "compose650.mjs"
# קטלוג המכשירים של Logitech, כפי שאורכב ב-github.com/pickysysadmin/logitech-harmony-ir-archive (CC0).
# manifest.json ו-protocols/ (684 קבצים קטנים) מגיעים עם התוכנה; רשימות היצרנים/הדגמים והמכשיר עצמו
# (devices/<slug>/<file>.json + ה-codeset שלו) יורדים כשבוחרים, ונשמרים ב-DATA/catalogue.
ARCHIVE_URL = "https://raw.githubusercontent.com/pickysysadmin/logitech-harmony-ir-archive/main/"


def catalogue_root():
    root = DATA / "catalogue"
    if not (root / "protocols").is_dir():
        shutil.copytree(BUNDLE / "h650" / "archive", root, dirs_exist_ok=True)
    return root


def _fetch(rel):
    """קובץ מהארכיון, מהמטמון המקומי או מהאינטרנט."""
    import urllib.parse
    import urllib.request
    path = catalogue_root() / rel
    if not path.is_file():
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            data = urllib.request.urlopen(ARCHIVE_URL + urllib.parse.quote(rel), timeout=60).read()
        except OSError as e:
            raise IOError(tr(f"אין חיבור לקטלוג המכשירים ({e}). צריך אינטרנט כדי לבחור מכשיר חדש.",
                              f"Cannot reach the device catalogue ({e}). Choosing a new device needs the internet."))
        path.write_bytes(data)
    return json.loads(path.read_bytes())


def manufacturers():
    return [{"name": m["n"], "slug": m["s"], "count": m["c"]} for m in _fetch("index.json")]


def models(slug):
    return [{"model": (m["m"] or m["f"][:-5]).strip(), "file": m["f"][:-5]}
            for m in _fetch(f"devices/{slug}/index.json")]


def explain(action_he, action_en, detail, changed=False):
    """הודעה טכנית מהכלים (באנגלית) → הסבר פשוט, עם הפרטים בסוגריים בסוף. changed=False: מוסיף ששום דבר לא השתנה."""
    import re as _re
    d = (detail or "").strip()
    low = d.lower()
    glyph = _re.search(r"has no glyph for '(.)'", d)
    if glyph:
        why = tr(f'השלט לא יודע לצייר את האות "{glyph.group(1)}" (יש בו רק אותיות ש-Logitech השתמשו בהן). נסה שם בלי האות הזו.',
                 f'The remote cannot draw the letter "{glyph.group(1)}" (it holds only the letters Logitech used). Try a name without it.')
    elif "pixels" in low or "does not fit" in low or "too wide" in low or "too long" in low:
        why = tr("השם ארוך מדי למסך של השלט. נסה שם קצר יותר.", "The name is too long for the remote's screen. Try a shorter one.")
    elif "no harmony" in low or "not connected" in low or "could not open" in low or "cannot open" in low or "no device" in low:
        why = tr("ה-650 לא מחובר. חבר אותו בכבל ונסה שוב.", "The 650 is not connected. Connect it by cable and try again.")
    elif "timeout" in low or "timed out" in low or "did not answer" in low:
        why = tr("ה-650 לא ענה. נתק וחבר את הכבל (ואם זה לא עוזר — הוצא והחזר סוללות) ונסה שוב.",
                 "The 650 did not answer. Unplug and replug the cable (if that does not help, take the batteries out and back) and try again.")
    elif "not in this configuration" in low or "not found" in low:
        why = tr("זה כבר לא נמצא בהגדרות. קרא את ההגדרות מה-650 מחדש.", "That is no longer in the settings. Read the 650's settings again.")
    else:
        why = tr("משהו בהגדרות של ה-650 לא אפשר את זה.", "Something in the 650's settings did not allow this.")
    tail = "" if changed else tr(" שום דבר לא השתנה.", " Nothing was changed.")
    tech = tr(f" (פרטים טכניים: {d})", f" (Technical details: {d})") if d else ""
    return tr(f"{action_he} לא הצליחה. ", f"{action_en} did not work. ") + why + tail + tech


class DeviceLimit(ValueError):
    """בשלט כבר יש 8 מכשירים — המספר של השירות של Logitech (MaxDevicesPerAccount), לא מגבלה ידועה של השלט."""


def compose(config, slug, file, label, inputs=True, beyond=False):
    """מוסיף מכשיר מהקטלוג (composeCatalogueDevices של harmony-explorations, עם כל הבדיקות שלו).
    beyond=True: מעבר ל-8 מכשירים (ניסיוני, עד 15). מחזיר (הגדרות חדשות, סיכום).
    compose650.mjs נבנה מאותה גרסה כמו activity650.mjs (harmony-explorations-activity.REVISION)."""
    device = _fetch(f"devices/{slug}/{file}.json")
    if not device.get("codeset"):
        raise ValueError(tr("למכשיר הזה אין קודי IR בקטלוג", "This device has no IR codes in the catalogue"))
    _fetch(device["codeset"])
    with tempfile.TemporaryDirectory() as tmp:
        src, req, out, glyphs = f"{tmp}/in.bin", f"{tmp}/request.json", f"{tmp}/out.bin", f"{tmp}/glyphs.json"
        open(src, "wb").write(config)
        json.dump({"manufacturer": slug, "model": file, "label": label, "inputs": inputs,
                   **({"maxDevices": 15} if beyond else {})}, open(req, "w"))
        json.dump({str(k): v for k, v in GLYPHS.items()}, open(glyphs, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([node(), str(COMPOSER), src, req, str(catalogue_root()), out, glyphs],
                           capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            last = (r.stderr.strip().splitlines() or ["?"])[-1]
            if "this model holds" in last:
                raise DeviceLimit(last)
            raise ValueError(explain("הוספת המכשיר", "Adding the device", last))
        return open(out, "rb").read(), json.loads(r.stdout.strip().splitlines()[-1])


# פעילות חדשה: activity650.mjs = esbuild של h650/activity650.ts מעל packages/config של harmony-explorations בגרסה
# חדשה יותר (h650/harmony-explorations-activity.REVISION, עם text-activity.ts.patch), לפי bin/compose-activity.ts שלהם:
# composeActivityScreen + composeActivity + composeActivityMenuRow + composeActivityDeviceList, וכל הבדיקות שלו.
ACTIVITY = BUNDLE / "h650" / "bin" / "activity650.mjs"


def activity_info(config):
    """לכל מכשיר: יש הדלקה? כמה ערכים לכניסה; לכל פעילות קיימת — לאיזו כניסה היא מעבירה כל מכשיר;
    ו-letters: האותיות שקיימות בכל הגופנים ששם של פעילות מצויר בהם (ה-650 מכיל רק אותיות ש-Logitech השתמשו בהן)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, glyphs = f"{tmp}/in.bin", f"{tmp}/glyphs.json"
        open(src, "wb").write(config)
        json.dump({str(k): v for k, v in GLYPHS.items()}, open(glyphs, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([node(), str(ACTIVITY), src, "--info", glyphs], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise ValueError(explain("קריאת המכשירים", "Reading the devices", (r.stderr.strip().splitlines() or [""])[-1]))
        return json.loads(r.stdout.strip().splitlines()[-1])


def add_activity(config, label, devices):
    """devices: [{"group", "roles": [...], "input": ערך או None}]. מחזיר (הגדרות חדשות, סיכום)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, req, out, glyphs = f"{tmp}/in.bin", f"{tmp}/request.json", f"{tmp}/out.bin", f"{tmp}/glyphs.json"
        open(src, "wb").write(config)
        json.dump({"label": label, "devices": [{k: v for k, v in d.items() if v is not None} for d in devices]},
                  open(req, "w"))
        json.dump({str(k): v for k, v in GLYPHS.items()}, open(glyphs, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([node(), str(ACTIVITY), src, req, out, glyphs], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise ValueError((r.stderr.strip().splitlines() or ["?"])[-1])
        return open(out, "rb").read(), json.loads(r.stdout.strip().splitlines()[-1])


# הסרה: remove650.mjs = esbuild של h650/remove650.ts מעל אותה גרסה של harmony-explorations כמו activity650 (עם
# activity.patch). פעילות: הכפתורים שמפעילים אותה חוזרים ל"הוסף פעילות" והשורה יוצאת מהתפריט. מכשיר (שאף פעילות לא
# משתמשת בו): כל מה שנכנס למסך שלו מופנה, המסך ורשימות המכשירים של הפעילויות נמחקים ונבנים מחדש, השורה יוצאת מהרשימה.
# הקודים שלו נשארים בקובץ, אבל לא נספרים במגבלת 8 המכשירים. כל הבדיקות של הספרייה רצות על התוצאה.
REMOVER = BUNDLE / "h650" / "bin" / "remove650.mjs"


def uses(config):
    """{activity: [groups]} — באילו מכשירים כל פעילות משתמשת (אותה בדיקה שההסרה עושה)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, req = f"{tmp}/in.bin", f"{tmp}/request.json"
        open(src, "wb").write(config)
        json.dump({"uses": True}, open(req, "w"))
        r = subprocess.run([node(), str(REMOVER), src, req, f"{tmp}/out.bin"], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            return None
        return json.loads(r.stdout.strip().splitlines()[-1])["uses"]


class InUse(ValueError):
    pass


def remove(config, request, donor=None):
    """request: {"device": group} / {"mode": mode} (מכשיר בלי קודים) / {"activity": value}.
    donor: הגדרות קודמות של אותו שלט, אם חסרה תמונה של עמוד עם פריט אחד. מחזיר (הגדרות חדשות, סיכום)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, req, out, glyphs, don = f"{tmp}/in.bin", f"{tmp}/request.json", f"{tmp}/out.bin", f"{tmp}/glyphs.json", f"{tmp}/donor.bin"
        open(src, "wb").write(config)
        if donor:
            open(don, "wb").write(donor)
        json.dump({**request, **({"donor": don} if donor else {})}, open(req, "w"))
        json.dump({str(k): v for k, v in GLYPHS.items()}, open(glyphs, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([node(), str(REMOVER), src, req, out, glyphs], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            last = (r.stderr.strip().splitlines() or ["?"])[-1]
            if last.startswith("activities use this device"):
                raise InUse(last)
            raise ValueError(last)
        return open(out, "rb").read(), json.loads(r.stdout.strip().splitlines()[-1])


EDITOR = BUNDLE / "h650" / "bin" / "edit650.mjs"


def edit(config, edits):
    """עריכות באותו אורך (applyEdits של harmony-explorations — בודק שכל שינוי בתוך מבנה מוכר
    ומחשב checksum מחדש). edits: [{"list", "entry", "target"}] — מפנה כפתור לרשימת פעולה אחרת."""
    with tempfile.TemporaryDirectory() as tmp:
        src, eds, out = f"{tmp}/in.bin", f"{tmp}/edits.json", f"{tmp}/out.bin"
        open(src, "wb").write(config)
        json.dump(edits, open(eds, "w"))
        r = subprocess.run([node(), str(EDITOR), src, eds, out], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise ValueError(explain("שינוי הכפתור", "Changing the button", (r.stderr.strip().splitlines() or [""])[-1]))
        return open(out, "rb").read()


def snapshot(config):
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = DATA / "backups" / f"Harmony_650_config_{stamp}"
    out.mkdir(parents=True)
    (out / "config.bin").write_bytes(config)
    return out


def decode(config):
    """מריץ את הגשר על ההגדרות ומחזיר מודל לתצוגה."""
    with tempfile.TemporaryDirectory() as tmp:
        cfg, out, glyphs = (f"{tmp}/config.bin", f"{tmp}/bridge.json", f"{tmp}/glyphs.json")
        open(cfg, "wb").write(config)
        json.dump({str(k): v for k, v in GLYPHS.items()}, open(glyphs, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([node(), str(BRIDGE), cfg, out, glyphs], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise IOError(tr("קריאת ההגדרות של ה-650 לא הצליחה — ייתכן שהן פגומות (למשל אחרי כתיבה שנקטעה). אפשר להחזיר גיבוי ב\"שחזור גיבוי…\". ",
                          "Reading the 650's settings did not work — they may be damaged (for example after a write that was cut off). You can put a backup back with \"Restore a backup…\". ")
                          + tr(f"(פרטים טכניים: {(r.stderr.strip().splitlines() or [''])[-1]})", f"(Technical details: {(r.stderr.strip().splitlines() or [''])[-1]})"))
        return json.load(open(out, encoding="utf-8"))  # פלט הגשר הגולמי; model() בונה ממנו תצוגה


def _name(raw):
    if not raw:
        return None
    if "\x05" in raw:  # שמות מ-section 0: UTF-16 של עברית שנקרא כ-latin-1
        raw = _utf16_mixed(raw.encode("latin-1"))
    return raw.replace("_", " ")


def all_bindings(b):
    """כל הכפתורים הפיזיים שאפשר לערוך: של מצבי המכשירים ושל הפעילויות."""
    return [k for m in b["deviceMaps"] for k in m["keypad"]] + [k for a in b["activities"] for k in a.get("keypad", [])]


def model(b, pending=None, uses=None):
    """b = פלט הגשר. pending = {(list, entry): (group, code)} — עריכות שעוד לא נכתבו לשלט;
    מוצגות כאילו כבר בוצעו, ומסומנות changed."""
    pending = pending or {}
    devices = []
    for d in b["devices"]:
        if d.get("group") is None and not d.get("name"):
            continue
        devices.append({"group": d.get("group"), "name": _name(d.get("name")) or tr(f"מכשיר {d.get('group')}", f"Device {d.get('group')}"),
                        "codes": d["codes"], "mode": d.get("mode")})
    # מכשיר שהוסר (remove650) משאיר את קודי ה-IR שלו בקובץ, בלי מסך מכשיר ובלי שורה ברשימה — השלט לא מציע אותו בשום מקום
    removed = {d["group"] for d in devices if d["group"] is not None and d["codes"] and d["mode"] is None}
    devices = [d for d in devices if d["group"] not in removed]
    by_group = {d["group"]: d for d in devices if d["group"] is not None}
    devices = [d for d in devices if d["codes"] or d["group"] is None]  # קבוצה ריקה בלי שם — לא מכשיר

    # שם לפקודה = התווית שהמסך מצייר על הכפתור ששולח אותה; אחרת — שם המקש הפיזי ששולח אותה
    # (harmony-explorations, "Command names are the buttons' labels")
    names, key_names = {}, {}
    for m in b["deviceMaps"]:
        for k in m["screen"]:
            if k.get("label") and len(k["codes"]) == 1:
                c = k["codes"][0]
                names.setdefault((c["group"], c["code"]), k["label"])
        for k in m["keypad"]:
            if len(k["codes"]) == 1 and k["scan"] in KEYS:
                c = k["codes"][0]
                key_names.setdefault((c["group"], c["code"]), key_name(k["scan"]))

    def name_of(g, c, own=None):
        return names.get((g, c)) or own or key_names.get((g, c)) or tr(f"פקודה {c + 1}", f"Command {c + 1}")

    def keypad_rows(bindings):
        rows = []
        for k in bindings:
            codes = k["codes"]
            change = pending.get((k["list"], k["entry"]))
            if change:
                codes = [{"group": change[0], "code": change[1]}]
            own = key_name(k["scan"]) if k["scan"] in KEYS and len(codes) == 1 and not change else None
            rows.append({
                "key": key_name(k["scan"]), "scan": k["scan"],
                "list": k["list"], "entry": k["entry"], "changed": bool(change),
                "command": " + ".join(
                    f'{name_of(c["group"], c["code"], own)} · {by_group[c["group"]]["name"] if c["group"] in by_group else "?"}'
                    for c in codes),
                "sel": f"{codes[0]['group']}:{codes[0]['code']}" if len(codes) == 1 else None,
            })
        order = {scan: i for i, scan in enumerate(KEY_ORDER)}
        return sorted(rows, key=lambda x: (order.get(x["scan"], len(order)), x["scan"]))

    for m in b["deviceMaps"]:
        dev = by_group.get(m["group"])
        if not dev:
            continue
        dev["keypad"] = keypad_rows(m["keypad"])
        dev["screen"] = [{"page": k["page"], "label": k.get("label"),
                          "command": " + ".join(name_of(c["group"], c["code"]) for c in k["codes"])}
                         for k in m["screen"]]
        dev["pages"] = m["pages"]

    # טקסט מהגשר כבר בסדר קריאה (התיקון ב-decode של text.ts הופך כל מחרוזת מצוירת)
    # המכשירים של פעילות: מ-uses (remove650 --uses: מה שההפעלה שלה מדליקה או בוחרת לו כניסה, ומה שהכפתורים שלה שולחים).
    # ה-inventory של הספרייה סופר גם entry שאינו קריאה לרשימה כאילו היה מספר רשימה, ומוסיף מכשירים שהפעילות לא משתמשת
    # בהם (Microsoft Media Player ב"DVD מוסיקה"); בלי uses — לפי מה שהכפתורים שולחים.
    for a in b["activities"]:
        if uses is not None and str(a["activity"]) in uses:
            a["devices"] = uses[str(a["activity"])]
        else:
            sent = {c["group"] for k in a.get("keypad", []) for c in k["codes"]}
            a["devices"] = [g for g in a.get("devices", []) if g in sent] or sorted(sent)
    activities = [{"index": a["activity"], "name": a.get("name") or tr(f"פעילות {a['activity'] + 1}", f"Activity {a['activity'] + 1}"),
                   "devices": [by_group[g]["name"] for g in a.get("devices", []) if g in by_group],
                   "keypad": keypad_rows(a.get("keypad", []))}
                  for a in b["activities"]]
    commands = [{"group": c["group"], "code": c["code"], "list": c["list"],
                 "device": by_group[c["group"]]["name"] if c["group"] in by_group else tr(f"מכשיר {c['group']}", f"Device {c['group']}"),
                 "name": name_of(c["group"], c["code"])}
                for c in b.get("commands", []) if c["group"] not in removed]
    for d in devices:
        d["usedBy"] = [a["name"] for a, src in zip(activities, b["activities"]) if d["group"] is not None and d["group"] in src.get("devices", [])]
    return {"builtAt": b.get("builtAt"), "devices": devices, "activities": activities, "commands": commands}
