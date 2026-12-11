"""Harmony Touch — תוכנת תכנות למחשב. שרת מקומי (127.0.0.1) + ממשק דפדפן בעברית (usb/ui/).

שימוש:  .venv\\Scripts\\python app.py
"""
import copy
import datetime
import http.server
import json
import os
import pathlib
import re
import subprocess
import sys
import threading
import time
import traceback
import urllib.request
import webbrowser

sys.stdout.reconfigure(encoding="utf-8")

from i18n import set_lang, tr
from version import VERSION
import touch_learn
import ir_match

def pause(message):
    """עוצר עד Enter כדי שחלון הטרמינל לא ייסגר — ושקט כשאין מקלדת (stdin סגור)."""
    try:
        input(message)
    except EOFError:
        pass

try:
    import appwindow
    import h650
    import library
    import touch_catalogue
    import touch_prepare
    import touch_link
    from paths import APPIMAGE, BUNDLE, DATA as HERE, SSH
    from touch_config import TouchConfig
except Exception:
    # ספרייה חסרה במערכת (למשל בלינוקס) — להשאיר את החלון פתוח עם השגיאה
    traceback.print_exc()
    pause(tr("\nהתוכנה לא הצליחה לעלות. העתק את מה שכתוב למעלה, ולחץ Enter לסגירה.",
             "\nThe program could not start. Copy what is written above, and press Enter to close."))
    sys.exit(1)
UI = BUNDLE / "ui"
PORT = int(os.environ.get("HARMONY_PORT", 8765))
STATE = {"config": None, "serial": None}
LOCK = threading.Lock()


def backup_before_write(serial, cfg):
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = HERE / "backups" / f"Harmony_Touch_{serial}_before-write_{stamp}" / "resources"
    out.mkdir(parents=True)
    for name, data in cfg.raw.items():
        (out / name).write_bytes(data)
    return out.parent


# מצב ה-650 בשרת:
#   classic_config — מה שבשלט (נקרא ב-load), הבסיס שכל שמירה נבדקת מולו
#   classic_work   — ההגדרות שעובדים עליהן: classic_config + מכשירים שנוספו (הוספה משנה אורך וכתובות)
#   classic_edits  — שינויי כפתורים מעל classic_work, {(list, entry): (group, code, target list)}
#   classic        — פלט הגשר של classic_work


def classic_reset(config):
    undo_clear("classic")
    STATE.update(classic=h650.decode(config), classic_config=config, classic_work=config,
                 classic_edits={}, classic_added=[])


def classic_final():
    """classic_work עם שינויי הכפתורים — מה שייכתב לשלט."""
    edits = STATE["classic_edits"]
    work = STATE["classic_work"]
    return h650.edit(work, [{"list": l, "entry": e, "target": t[2]} for (l, e), t in edits.items()]) if edits else work


def classic_uses():
    """באילו מכשירים כל פעילות משתמשת, לפי classic_work (נשמר עד שהוא משתנה)."""
    work = STATE["classic_work"]
    if STATE.get("classic_uses_of") is not work:
        STATE.update(classic_uses=h650.uses(work), classic_uses_of=work)
    return STATE["classic_uses"]


def classic_view():
    edits = STATE["classic_edits"]
    view = h650.model(STATE["classic"], {k: v[:2] for k, v in edits.items()}, classic_uses())
    view["changes"] = len(edits) + len(STATE["classic_added"])
    view["undo"] = undo_count("classic")
    names = {d["name"] for d in view["devices"]}
    view["identifiedPending"] = [{"name": d["name"], "catalogue": d["catalogue"]} for d in learned_devices()
                                 if d.get("catalogue") and d["name"] not in names]
    view["added"] = STATE["classic_added"]
    return view


def classic_add_device(body):
    label = body["label"].strip()
    if not label or not label.isascii():
        raise ValueError(tr("שם המכשיר צריך להיות באותיות אנגליות (בשלט אין גופן עברי למכשירים חדשים)",
                             "The device name must be in English letters (the remote has no Hebrew font for new devices)"))
    work = classic_final()  # שינויי כפתורים נאפים לפני ההוספה, כי היא מזיזה כתובות
    baked = len(STATE["classic_edits"])
    try:
        new, summary = h650.compose(work, body["slug"], body["file"], label, beyond=bool(body.get("beyond")))
    except h650.DeviceLimit:
        # ה-UI שואל אם לנסות בכל זאת (ניסיוני) ושולח שוב עם beyond
        return {"ok": False, "limit": True}
    except ValueError as e:
        if "pixels wide" in str(e):
            raise ValueError(tr(f'השם "{label}" ארוך מדי למסך של השלט — נסה שם קצר יותר',
                                f'"{label}" is too long for the remote\'s screen — try a shorter name')) from None
        if "holds" in str(e) and "devices" in str(e):
            raise ValueError(tr("בשלט כבר יש את מספר המכשירים המרבי (8)", "The remote already has the most devices it takes (8)")) from None
        raise
    STATE.update(classic=h650.decode(new), classic_work=new, classic_edits={})
    if baked:
        STATE["classic_added"].append(tr(f"שינויים ב-{baked} כפתורים", f"changes to {baked} buttons"))
    extra = tr(" — מכשיר מעבר ל-8 (ניסיוני)", " — past 8 devices (experimental)") if body.get("beyond") else ""
    STATE["classic_added"].append(tr(f'נוסף מכשיר: {label} ({summary["catalogueCommands"]} פקודות){extra}',
                                     f'device added: {label} ({summary["catalogueCommands"]} commands){extra}'))
    return {"ok": True, "summary": summary}


# --- הכנה חד-פעמית של Touch (touch_prepare): העלאה ב-HID, אתחול, ואז בדיקה + גיבוי מלא + חזרה למצב רגיל ---
PREP = {"stage": "idle"}  # idle | uploading | rebooting | finishing | done | error

# פעולות שכותבות לשלט או מעבירות אותו בין מצבים: בזמן שהן רצות, סגירת חלון התוכנה נחסמת (appwindow)
WRITING_PATHS = {"/api/classic/save", "/api/classic/restore", "/api/classic/load", "/api/save", "/api/restore",
                 "/api/touch-blank", "/api/load", "/api/program-mode", "/api/normal-mode"}
BUSY = {"count": 0}
BUSY_LOCK = threading.Lock()


def close_blocker():
    """למה לא לסגור עכשיו את חלון התוכנה: "busy" (כותבת לשלט / מכינה Touch), "changes" (שינויים שלא נשמרו), או None."""
    if BUSY["count"] or PREP.get("stage") in ("uploading", "finishing"):
        return "busy"
    cfg = STATE.get("config")
    if (cfg and cfg.changes()) or (STATE.get("classic") and (STATE.get("classic_edits") or STATE.get("classic_added"))):
        return "changes"
    return None


def _prep_thread(serial):
    def progress(sent, total):
        PREP.update(sent=sent, total=total)
    try:
        PREP.update(stage="uploading", serial=serial, sent=0, total=0, error=None)
        touch_prepare.prepare(serial, progress)
        PREP.update(stage="rebooting")
    except Exception as e:  # noqa: BLE001 — מוצג למשתמש כמו שהוא
        PREP.update(stage="error", error=str(e))


def _finish_thread(serial):
    import backup_full
    try:
        PREP.update(stage="finishing", step="verify")
        ok, details = touch_prepare.verify(touch_link.ssh)
        if not ok:
            raise IOError(tr("ההכנה לא נקלטה בשלט: ", "The preparation did not take on the remote: ") + details)
        touch_prepare.mark_prepared(serial, "prepared")
        PREP.update(step="backup")
        where = backup_full.backup(lambda text: PREP.update(detail=text))
        PREP.update(step="normal", backup=str(where))
        STATE["restarting_until"] = time.time() + 45
        touch_link.leave_program_mode()
        PREP.update(stage="done")
    except Exception as e:  # noqa: BLE001
        PREP.update(stage="error", error=str(e))


def touch_prep_api(method, path, body):
    if path == "/api/touch/info":
        return touch_prepare.info()
    if path == "/api/touch/prepare-status":
        return PREP
    if method != "POST":
        raise KeyError(path)
    if path == "/api/touch/already-prepared":
        touch_prepare.mark_prepared(body["serial"], "user")
        return {"ok": True}
    if path == "/api/touch/prepare":
        if PREP["stage"] in ("uploading", "finishing"):
            raise ValueError(tr("ההכנה כבר רצה", "The preparation is already running"))
        threading.Thread(target=_prep_thread, args=(body["serial"],), daemon=True).start()
        return {"ok": True}
    if path == "/api/touch/prepare-finish":
        # גם אחרי שגיאה בשלב הסיום: ההכנה כבר על השלט, ומספיק לנסות שוב את הבדיקה והגיבוי
        if PREP.get("stage") not in ("rebooting", "error") or not PREP.get("serial"):
            raise ValueError(tr("אין הכנה שמחכה לסיום", "No preparation is waiting to finish"))
        threading.Thread(target=_finish_thread, args=(PREP["serial"],), daemon=True).start()
        return {"ok": True}
    raise KeyError(path)


def _remote_id(raw):
    """ה-RemoteId שהמפות של השלט כבר נושאות (מ-Logitech), אחרת 1 — לקובץ הרישום של שלט שאופס."""
    try:
        maps = json.loads(raw["MapList.json"]).get("ButtonMaps") or []
        return next((m["RemoteId-"] for m in maps if isinstance(m.get("RemoteId-"), int)), 1)
    except (KeyError, ValueError):
        return 1


def restore_candidates(serial):
    """גיבויים של ה-Touch הזה שיש בהם הגדרות: גיבוי מלא (files/data/...) או גיבוי לפני כתיבה (resources/)."""
    out = []
    for d in sorted((HERE / "backups").glob(f"Harmony_Touch_{serial}_*"), reverse=True):
        res = d / "files" / "data" / "resources" if (d / "files").is_dir() else d / "resources"
        if not all((res / n).is_file() for n in touch_link.FILES if n != "OrderedDeviceList.json"):
            continue
        try:
            devices = json.loads((res / "DeviceList.json").read_bytes())["DevicesWithFeatures"]
            acts = json.loads((res / "ActivityList.json").read_bytes())["Activities"]
        except (OSError, ValueError, KeyError):
            continue
        stamp = re.search(r"(\d{8})-(\d{6})$", d.name)
        out.append({"id": d.name, "kind": "full" if (d / "files").is_dir() else "before-write",
                    "when": f"{stamp.group(1)[6:8]}.{stamp.group(1)[4:6]}.{stamp.group(1)[:4]} "
                            f"{stamp.group(2)[:2]}:{stamp.group(2)[2:4]}" if stamp else d.name,
                    "devices": [v["Device"].get("Name") or v["Device"].get("Model") for v in devices],
                    "activities": [a["Name"] for a in acts]})
    return out


def restore_touch(backup_id):
    """מעלה ל-Touch (במצב תכנות) את ההגדרות מגיבוי שלו — למשל אחרי איפוס יצרן — ואז קורא אותן כרגיל."""
    st = touch_link.status()
    if st["mode"] != "program":
        raise ValueError(tr("השלט לא במצב תכנות", "The remote is not in programming mode"))
    if backup_id not in {c["id"] for c in restore_candidates(st["serial"])}:
        raise KeyError(tr("הגיבוי לא נמצא", "Backup not found"))
    d = HERE / "backups" / backup_id
    res = d / "files" / "data" / "resources" if (d / "files").is_dir() else d / "resources"
    files = {n: (res / n).read_bytes() for n in touch_link.FILES if n != "OrderedDeviceList.json"}
    ordered = next((p for p in (d / "files" / "data" / "luadraws" / "OrderedDeviceList.json", res / "OrderedDeviceList.json")
                    if p.is_file()), None)
    files["OrderedDeviceList.json"] = ordered.read_bytes() if ordered else json.dumps(
        [v["Device"]["Id-"] for v in json.loads(files["DeviceList.json"])["DevicesWithFeatures"]], separators=(",", ":")).encode()
    # מה שיש בשלט עכשיו נשמר קודם (גיבוי "לפני כתיבה"), כך שגם שחזור אפשר לבטל; שלט שאופס — אין מה לשמור
    try:
        backup_before_write(st["serial"], TouchConfig(touch_link.fetch()))
    except touch_link.EmptyRemote:
        pass
    touch_link.push(files)
    raw = touch_link.fetch()
    touch_link.ensure_provisioned(_remote_id(raw))
    STATE["config"] = TouchConfig(raw)
    undo_clear("touch")
    STATE["serial"] = st["serial"]
    library.snapshot(st["serial"], raw)
    return {"ok": True}


def blank_touch():
    """Touch שאופס ואין לו גיבוי: מעלים הגדרות ריקות (touch_blank) וקוראים אותן — ומשם מוסיפים מכשירים ופעילויות."""
    import touch_blank
    st = touch_link.status()
    if st["mode"] != "program":
        raise ValueError(tr("השלט לא במצב תכנות", "The remote is not in programming mode"))
    try:
        touch_link.fetch()
        raise ValueError(tr("יש בשלט הגדרות — לא מוחקים אותן", "The remote holds settings — they are not erased"))
    except touch_link.EmptyRemote:
        pass
    touch_link.push(touch_blank.blank_files())
    raw = touch_link.fetch()
    touch_link.ensure_provisioned(_remote_id(raw))
    STATE["config"] = TouchConfig(raw)
    undo_clear("touch")
    STATE["serial"] = st["serial"]
    return {"ok": True}


def classic_activity_info():
    """לחלון "פעילות חדשה": המכשירים עם מספר הכניסות, ולאיזו כניסה כל פעילות קיימת מעבירה כל מכשיר."""
    info = h650.activity_info(STATE["classic_work"])
    view = h650.model(STATE["classic"])
    names = {d["group"]: d["name"] for d in view["devices"] if d["group"] is not None}
    acts = {a["index"]: a["name"] for a in view["activities"]}
    devices = [{"group": d["group"], "name": names[d["group"]], "inputs": d["inputs"]}
               for d in info["devices"] if d["power"] and d["group"] in names]
    return {"devices": devices, "letters": info.get("letters", ""),
            "activities": [{"name": acts.get(a["activity"], tr(f'פעילות {a["activity"] + 1}', f'Activity {a["activity"] + 1}')),
                            "inputs": {int(g): v for g, v in a["inputs"].items()}} for a in info["activities"]]}


def classic_add_activity(body):
    label = (body.get("label") or "").strip()
    groups = [int(g) for g in body.get("devices") or []]
    display, main, volume = body.get("display"), body.get("main"), body.get("volume")
    inputs = {int(g): v for g, v in (body.get("inputs") or {}).items() if v is not None and v != ""}
    if not label:
        raise ValueError(tr("צריך שם לפעילות", "The activity needs a name"))
    if not groups:
        raise ValueError(tr("צריך לבחור לפחות מכשיר אחד", "Choose at least one device"))
    if main is None:
        raise ValueError(tr("צריך לבחור מכשיר ראשי", "Choose a main device"))
    for g in (display, main, volume):
        if g is not None and g not in groups:
            raise ValueError(tr("המסך, המכשיר הראשי ומכשיר הווליום חייבים להיות מהמכשירים שבפעילות",
                                 "The screen, main and volume devices must be among the activity's devices"))
    devices = []
    for g in groups:
        roles = (["Display"] if g == display else []) + (["ChannelChanging"] if g == main else []) \
            + (["Volume"] if g == volume else [])
        devices.append({"group": g, "roles": roles, "input": inputs.get(g)})
    work = classic_final()  # שינויי כפתורים נאפים לפני ההוספה, כי היא מזיזה כתובות
    baked = len(STATE["classic_edits"])
    try:
        new, summary = h650.add_activity(work, label, devices)
    except ValueError as e:
        msg = str(e)
        glyph = re.search(r"has no glyph for '(.)'", msg)
        if glyph:
            raise ValueError(tr(f'האות "{glyph.group(1)}" לא קיימת בגופנים של ה-650 (הוא מכיל רק את האותיות '
                                f'ש-Logitech השתמשו בהן). נסה שם בלי האות הזו.',
                                f'The 650\'s fonts have no "{glyph.group(1)}" (it holds only the letters Logitech used). '
                                f'Try a name without it.')) from None
        if "does not fit" in msg or "pixels" in msg:
            raise ValueError(tr(f'השם "{label}" ארוך מדי למסך של השלט — נסה שם קצר יותר',
                                f'"{label}" is too long for the remote\'s screen — try a shorter name')) from None
        if "printable ASCII" in msg:
            raise ValueError(tr("השם יכול להכיל רק אותיות אנגליות או עבריות, ספרות וסימנים רגילים (עד 20 תווים)",
                                "The name may hold only English or Hebrew letters, digits and ordinary signs (up to 20)")) from None
        raise ValueError(h650.explain("הוספת הפעילות", "Adding the activity", msg)) from None
    STATE.update(classic=h650.decode(new), classic_work=new, classic_edits={})
    if baked:
        STATE["classic_added"].append(tr(f"שינויים ב-{baked} כפתורים", f"changes to {baked} buttons"))
    STATE["classic_added"].append(tr(f"נוספה פעילות: {label}", f"activity added: {label}"))
    return {"ok": True, "summary": summary}


def classic_remove(body):
    """הסרת מכשיר או פעילות מה-650. שינויי כפתורים נאפים קודם (ההסרה מזיזה כתובות)."""
    view = h650.model(STATE["classic"], uses=classic_uses())
    if body.get("kind") == "activity":
        a = next((x for x in view["activities"] if x["index"] == body.get("activity")), None)
        if a is None:
            raise KeyError(tr("הפעילות לא נמצאה", "The activity was not found"))
        request, what = {"activity": a["index"]}, tr(f"הוסרה פעילות: {a['name']}", f"activity removed: {a['name']}")
    else:
        d = next((x for x in view["devices"] if (x["group"], x["mode"]) == (body.get("group"), body.get("mode"))), None)
        if d is None:
            raise KeyError(tr("המכשיר לא נמצא", "The device was not found"))
        if d["usedBy"]:
            raise ValueError(tr(f'"{d["name"]}" נמצא בפעילויות: {", ".join(d["usedBy"])}. קודם צריך להסיר אותן — '
                                f'גם Logitech מוחקים פעילות שמשתמשת במכשיר שנמחק.',
                                f'"{d["name"]}" is in these activities: {", ".join(d["usedBy"])}. Remove them first — '
                                f'Logitech too deletes an activity that uses a deleted device.'))
        request = {k: v for k, v in (("device", d["group"]), ("mode", d["mode"])) if v is not None}
        what = tr(f"הוסר מכשיר: {d['name']}", f"device removed: {d['name']}")
    work = classic_final()
    baked = len(STATE["classic_edits"])
    try:
        new, summary = h650.remove(work, request, donor=STATE["classic_config"])
    except h650.InUse:
        raise ValueError(tr("המכשיר נמצא בשימוש בפעילות — קודם צריך להסיר אותה",
                            "An activity uses this device — remove it first")) from None
    except ValueError as e:
        if str(e).startswith("the last activity stays"):
            raise ValueError(tr("חייבת להישאר לפחות פעילות אחת (פעילות חדשה לוקחת ממנה את הגופן של מסך הפתיחה). "
                                "הוסף פעילות אחרת ואז הסר את זו.",
                                "At least one activity has to stay (a new activity takes its start screen's font from it). "
                                "Add another activity, then remove this one.")) from None
        raise ValueError(h650.explain("ההסרה", "The removal", str(e))) from None
    STATE.update(classic=h650.decode(new), classic_work=new, classic_edits={})
    if baked:
        STATE["classic_added"].append(tr(f"שינויים ב-{baked} כפתורים", f"changes to {baked} buttons"))
    STATE["classic_added"].append(what)
    return {"ok": True, "summary": summary}


def classic_remove_many(body):
    """כמה הסרות ב-650 ברצף: פעילויות קודם (כך מכשיר שרק הן השתמשו בו מתפנה), ואז מכשירים. מכשיר מזוהה מחדש אחרי
    כל הסרה (מספרי המסכים זזים): לפי group, ומכשיר בלי קודים לפי שמו. נעצר בשגיאה הראשונה; מה שכבר הוסר נשאר."""
    items = body.get("items") or []
    acts = [i for i in items if i.get("kind") == "activity"]
    devs = [i for i in items if i.get("kind") == "device"]
    done = []
    for item in acts + devs:
        if item["kind"] == "device":
            view = h650.model(STATE["classic"], uses=classic_uses())
            d = next((x for x in view["devices"] if (item.get("group") is not None and x["group"] == item["group"])
                      or (item.get("group") is None and x["group"] is None and x["name"] == item.get("name"))), None)
            if d is None:
                return {"ok": False, "removed": done, "error": tr(f'המכשיר "{item.get("name")}" לא נמצא', f'The device "{item.get("name")}" was not found')}
            item = {"kind": "device", "group": d["group"], "mode": d["mode"]}
            name = d["name"]
        else:
            name = next((x["name"] for x in h650.model(STATE["classic"])["activities"] if x["index"] == item.get("activity")), "?")
        try:
            classic_remove(item)
        except (ValueError, KeyError) as e:
            return {"ok": False, "removed": done, "error": f"{name}: {e.args[0] if e.args else e}"}
        done.append(name)
    return {"ok": True, "removed": done}


def classic_backups():
    """גיבויי ה-650 שבמחשב, החדש קודם: כל קריאה מהשלט (config.bin) וכל כתיבה (before.bin = מה שהיה לפניה)."""
    out = []
    for d in (HERE / "backups").glob("Harmony_650_*"):
        m = re.match(r"Harmony_650_(config|write)_(\d{8}-\d{6})$", d.name)
        f = d / ("config.bin" if m and m.group(1) == "config" else "before.bin")
        if not m or not f.is_file():
            continue
        out.append({"id": d.name, "kind": "read" if m.group(1) == "config" else "before-write", "time": m.group(2),
                    "size": f.stat().st_size})
    return sorted(out, key=lambda b: b["time"], reverse=True)[:40]


def classic_restore(body):
    """גיבוי → ה-650, כמו שהוא. לפני הכתיבה נשמר מה שיש עכשיו בשלט, כך שגם שחזור אפשר לבטל."""
    b = next((x for x in classic_backups() if x["id"] == body.get("id")), None)
    if b is None:
        raise KeyError(tr("הגיבוי לא נמצא", "The backup was not found"))
    if touch_link.status().get("mode") != "classic":
        raise ValueError(tr("ה-650 לא מחובר. חבר אותו בכבל ונסה שוב.", "The 650 is not connected. Connect it by cable and try again."))
    d = HERE / "backups" / b["id"]
    config = (d / ("config.bin" if b["kind"] == "read" else "before.bin")).read_bytes()
    unit = h650.identify()["identity"]
    base = h650.read_base(len(config))
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = HERE / "backups" / f"Harmony_650_write_{stamp}"
    out.mkdir(parents=True)
    (out / "before.bin").write_bytes(base)
    (out / "after.bin").write_bytes(config)
    (out / "restored-from.txt").write_text(b["id"])
    with open(out / "write.log", "w", encoding="utf-8") as log:
        result = h650.write(config, base, unit, commit=True, as_is=True, log=lambda s: log.write(s + "\n"))
    STATE.update(classic=None, classic_config=None, classic_work=None, classic_edits={}, classic_added=[])
    undo_clear("classic")
    return {"ok": True, "result": result, "backup": str(out)}


def classic_save():
    """עריכות ה-650 -> השלט: זהות, בסיס טרי (חייב להתאים למה שנטען), כתיבה ואימות."""
    config = STATE["classic_config"]
    new = classic_final()
    if new == config:
        STATE.update(classic_work=config, classic_edits={}, classic_added=[])
        return {"ok": True, "result": tr("אין שינוי בפועל — לא נכתב דבר", "Nothing actually changed — nothing was written")}
    if touch_link.status().get("mode") != "classic":
        raise ValueError(tr("ה-650 לא מחובר. חבר אותו בכבל ונסה שוב — השינויים נשמרים בתוכנה בינתיים.",
                            "The 650 is not connected. Connect it by cable and try again — the changes are kept in the program meanwhile."))
    unit = h650.identify()["identity"]
    base = h650.read_base(max(len(config), len(new)))  # מכשיר שנוסף מאריך את ההגדרות
    if base[:len(config)] != config:
        raise ValueError(tr("ההגדרות בשלט השתנו מאז שנקראו. קרא אותן שוב לפני השמירה.",
                            "The remote's settings changed since they were read. Read them again before saving."))
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = HERE / "backups" / f"Harmony_650_write_{stamp}"
    out.mkdir(parents=True)
    (out / "before.bin").write_bytes(config)
    (out / "after.bin").write_bytes(new)
    with open(out / "write.log", "w", encoding="utf-8") as log:
        result = h650.write(new, base, unit, commit=True, log=lambda s: log.write(s + "\n"))
    STATE.update(classic=None, classic_config=None, classic_work=None, classic_edits={}, classic_added=[])  # השלט צריך אתחול; קוראים מחדש אחריו
    undo_clear("classic")
    return {"ok": True, "result": result, "backup": str(out)}



# --- מכשירים שנלמדו (touch_learn): נשמרים במחשב, ומתווספים לשלט מחלון "הוסף מכשיר" ---
def learned_dir():
    d = HERE / "learned"
    d.mkdir(exist_ok=True)
    return d


def learned_file(name):
    safe = re.sub(r"[^A-Za-z0-9 _.-]", "", name).strip() or "device"
    return learned_dir() / f"{safe}.json"


def learned_devices():
    out = []
    for f in sorted(learned_dir().glob("*.json")):
        try:
            out.append(json.loads(f.read_text(encoding="utf-8")))
        except (OSError, ValueError):
            continue
    return out


IR_INDEX = None  # ir_match.Index, נטען בפעם הראשונה
LEARN_CANCEL = threading.Event()  # "דלג"/"סיום" בלימוד ברצף: עוצר האזנה שכבר רצה (מחוץ ל-LOCK)


def learn_api(method, path, body):
    if path == "/api/learn/list":
        return [{"name": d["name"], "deviceType": d.get("deviceType", 0), "catalogue": d.get("catalogue"),
                 "commands": [{"name": c["name"], "nec": c.get("nec")} for c in d.get("commands", [])]}
                for d in learned_devices()]
    if path == "/api/learn/capture" and method == "POST":
        if touch_link.status().get("mode") != "normal":
            raise ValueError(tr("כדי ללמד, ה-Touch צריך להיות מחובר במצב רגיל (לא במצב תכנות).",
                                "To learn, the Touch has to be connected in normal mode (not programming mode)."))
        LEARN_CANCEL.clear()
        code = touch_learn.capture(timeout=float(body.get("timeout") or 15), cancel=LEARN_CANCEL)
        if code and code.get("cancelled"):
            return {"ok": False, "cancelled": True}
        if not code:
            # "לא נקלט" הוא לא תקלה: הלימוד ברצף מדלג, והלימוד הבודד מסביר (תקלה אמיתית — Touch מנותק — נזרקת כשגיאה)
            return {"ok": False, "nothing": True,
                    "error": tr("לא נקלט קוד. כוון את השלט המקורי אל קצה ה-Touch (2-5 ס\"מ) ולחץ פעם אחת.",
                                "No code was picked up. Aim the original remote at the end of the Touch (2-5 cm) and press once.")}
        return {"ok": True, "code": code}
    if path == "/api/learn/identify" and method == "POST":
        # זיהוי אוטומטי: לחיצה אחת (או כמה) על השלט המקורי → מותג וסוג מתוך הקטלוג (ir_match)
        sigs = [int(x, 16) for x in body.get("sigs") or []]
        if body.get("capture"):
            if touch_link.status().get("mode") != "normal":
                raise ValueError(tr("כדי לזהות, ה-Touch צריך להיות מחובר במצב רגיל (לא במצב תכנות).",
                                    "To identify, the Touch has to be connected in normal mode (not programming mode)."))
            LEARN_CANCEL.clear()
            code = touch_learn.capture(timeout=float(body.get("timeout") or 15), cancel=LEARN_CANCEL)
            if code and code.get("cancelled"):
                return {"ok": False, "cancelled": True}
            if not code:
                return {"ok": False, "nothing": True,
                        "error": tr("לא נקלט קוד. כוון את השלט המקורי אל קצה ה-Touch (2-5 ס\"מ) ולחץ פעם אחת.",
                                    "No code was picked up. Aim the original remote at the end of the Touch (2-5 cm) and press once.")}
            sig = ir_match.signature(touch_learn.durations_of_raw(code["raw"]))
            if sig is None:
                return {"ok": False, "nothing": True,
                        "error": tr("הקוד שנקלט קצר מדי לזיהוי. נסה כפתור אחר (למשל הדלקה או ווליום).",
                                    "The code picked up is too short to identify. Try another button (for example power or volume).")}
            sigs.append(sig)
        global IR_INDEX
        if IR_INDEX is None:
            IR_INDEX = ir_match.Index.load()
        groups, total = IR_INDEX.groups(sigs)
        return {"ok": True, "sigs": [f"{x:016x}" for x in sigs], "groups": groups, "total": total}
    if path == "/api/learn/save" and method == "POST":
        from touch_config import check_name
        name = check_name((body.get("name") or "").strip())
        commands = [{"name": c["name"], "raw": c["raw"], **({"nec": c["nec"]} if c.get("nec") else {})}
                    for c in body.get("commands") or [] if c.get("name") and c.get("raw")]
        catalogue = body.get("catalogue")
        if catalogue:
            if not re.fullmatch(r"[^/]+/[^/]+", catalogue):
                raise ValueError(tr("מכשיר לא תקין", "Not a valid device"))
            f = learned_file(name)
            if f.is_file() and not body.get("overwrite"):
                return {"ok": False, "exists": True}
            f.write_text(json.dumps({"name": name, "deviceType": int(body.get("deviceType") or 0), "catalogue": catalogue,
                                     "brand": body.get("brand"), "learnedAt": datetime.datetime.now().isoformat(timespec="seconds")},
                                    ensure_ascii=False, indent=1), encoding="utf-8")
            return {"ok": True, "file": f.name}
        if not commands:
            raise ValueError(tr("לא נלמד אף כפתור", "No button was learned"))
        if len({c["name"] for c in commands}) != len(commands):
            raise ValueError(tr("אותו כפתור נלמד פעמיים", "The same button was learned twice"))
        f = learned_file(name)
        if f.is_file() and not body.get("overwrite"):
            return {"ok": False, "exists": True}
        f.write_text(json.dumps({"name": name, "deviceType": int(body.get("deviceType") or 0), "commands": commands,
                                 "learnedAt": datetime.datetime.now().isoformat(timespec="seconds")},
                                ensure_ascii=False, indent=1), encoding="utf-8")
        return {"ok": True, "file": f.name}
    if path == "/api/learn/get" and method == "POST":
        d = next((d for d in learned_devices() if d["name"] == body.get("name")), None)
        if d is None:
            raise KeyError(tr("המכשיר שנלמד לא נמצא", "The learned device was not found"))
        for c in d.get("commands", []):
            sig = ir_match.signature(touch_learn.durations_of_raw(c.get("raw") or ""))
            c["sig"] = f"{sig:016x}" if sig is not None else None
            c["bad"] = touch_learn.suspect_raw(c.get("raw") or "")
        return d
    if path == "/api/learn/delete" and method == "POST":
        f = learned_file(body.get("name") or "")
        if f.is_file():
            f.unlink()
        return {"ok": True}
    raise KeyError(path)


def api(method, path, body):
    cfg = STATE["config"]
    if path == "/api/about":
        f = BUNDLE / "licenses" / "THIRD-PARTY.md"
        return {"version": VERSION, "thirdParty": f.read_text(encoding="utf-8") if f.is_file() else ""}
    if path.startswith("/api/touch/"):
        return touch_prep_api(method, path, body)
    if path == "/api/undo" and method == "POST":
        undo_last(body.get("kind") or "touch")
        return {"ok": True}
    if path.startswith("/api/learn/"):
        return learn_api(method, path, body)
    if path == "/api/status":
        st = touch_link.status()
        # רגע אחרי "חזרה למצב רגיל" כרטיס הרשת של השלט עוד קיים בלי SSH — זה אתחול, לא "חסרה כתובת"
        if st.get("mode") == "noip" and time.time() < STATE.get("restarting_until", 0):
            st["mode"] = "restarting"
        if st.get("mode") == "normal":
            st["prepared"] = touch_prepare.is_prepared(st.get("serial"))
        st["platform"] = sys.platform
        st["appimage"] = APPIMAGE
        return st
    if path == "/api/program-mode" and method == "POST":
        st = touch_link.status()
        if st.get("mode") == "normal" and not touch_prepare.is_prepared(st.get("serial")):
            # Touch שלא הוכן היה עולה עם ה-dropbear של Logitech בלי רשת — ונשאר כך בכל אתחול
            raise ValueError(tr("צריך קודם להכין את השלט (פעם אחת)", "The remote needs its one-time preparation first"))
        touch_link.enter_program_mode()
        return {"ok": True}
    if path == "/api/quit" and method == "POST":
        if close_blocker() == "busy":
            raise ValueError(tr("התוכנה כותבת עכשיו לשלט — חכה שהפעולה תסתיים", "The program is writing to the remote — wait for it to finish"))
        return {"ok": appwindow.close_now()}
    if path == "/api/normal-mode" and method == "POST":
        STATE["restarting_until"] = time.time() + 45
        if cfg and cfg.changed_files():
            raise ValueError(tr("יש שינויים שלא נשמרו לשלט", "There are changes not yet saved to the remote"))
        touch_link.leave_program_mode()
        STATE["config"] = None
        undo_clear("touch")
        return {"ok": True}
    if path == "/api/classic/load" and method == "POST":
        config = h650.read_config_from_remote()
        where = h650.snapshot(config)
        classic_reset(config)
        return {"ok": True, "backup": str(where)}
    if path == "/api/catalogue/manufacturers":
        return h650.manufacturers()
    if path == "/api/catalogue/models" and method == "POST":
        return h650.models(body["slug"])
    if path == "/api/classic/backups":
        return classic_backups()
    if path == "/api/classic/restore" and method == "POST":
        return classic_restore(body)
    if path.startswith("/api/classic/") and not STATE.get("classic"):
        raise ValueError(tr("עוד לא נקראו הגדרות מה-650", "The 650's settings have not been read yet"))
    if path == "/api/classic/model":
        return classic_view()
    if path == "/api/classic/edit" and method == "POST":
        if body.get("discard"):
            classic_reset(STATE["classic_config"])  # גם מכשירים שנוספו נמחקים
            undo_clear("classic")
        else:
            key = (body["list"], body["entry"])
            target = next((c for c in STATE["classic"]["commands"]
                           if c["group"] == body["group"] and c["code"] == body["code"]), None)
            if target is None:
                raise KeyError(tr("אין פקודה כזו", "No such command"))
            # בחירה חזרה בפקודה המקורית מבטלת את העריכה, לא נרשמת כשינוי
            original = next((k["codes"] for k in h650.all_bindings(STATE["classic"])
                             if (k["list"], k["entry"]) == key), None)
            if original == [{"group": target["group"], "code": target["code"]}]:
                STATE["classic_edits"].pop(key, None)
            else:
                STATE["classic_edits"][key] = (target["group"], target["code"], target["list"])
        return {"ok": True}
    if path == "/api/classic/add-device" and method == "POST":
        return classic_add_device(body)
    if path == "/api/classic/activity-info":
        return classic_activity_info()
    if path == "/api/classic/add-activity" and method == "POST":
        return classic_add_activity(body)
    if path == "/api/classic/remove" and method == "POST":
        return classic_remove(body)
    if path == "/api/classic/remove-many" and method == "POST":
        return classic_remove_many(body)
    if path == "/api/classic/save" and method == "POST":
        return classic_save()
    if path == "/api/restore-list":
        st = touch_link.status()
        if st["mode"] != "program":
            raise ValueError(tr("ה-Touch לא במצב תכנות", "The Touch is not in programming mode"))
        return {"backups": restore_candidates(st["serial"])}
    if path == "/api/restore" and method == "POST":
        return restore_touch(body["id"])
    if path == "/api/touch-blank" and method == "POST":
        return blank_touch()
    if path == "/api/load" and method == "POST":
        st = touch_link.status()
        if st["mode"] != "program":
            raise ValueError(tr("השלט לא במצב תכנות", "The remote is not in programming mode"))
        try:
            raw = touch_link.fetch()
        except touch_link.EmptyRemote:
            return {"ok": False, "empty": True, "backups": restore_candidates(st["serial"])}
        touch_link.ensure_provisioned(_remote_id(raw))  # שלט שאופס: קבצי הרישום
        STATE["config"] = TouchConfig(raw)
        undo_clear("touch")
        STATE["serial"] = st["serial"]
        library.snapshot(st["serial"], raw)
        return {"ok": True}
    if cfg is None:
        raise ValueError(tr("עוד לא נקראו הגדרות מהשלט", "The remote's settings have not been read yet"))
    if path == "/api/model":
        m = cfg.model()
        names = {d["name"] for d in m["devices"]}
        # מכשירים שנלמדו ועוד לא נוספו לשלט הזה — הממשק מציע להוסיף אותם (שמירה בחלון הלימוד היא רק למחשב)
        pending = [d["name"] for d in learned_devices() if d["name"] not in names]
        return {**m, "changes": cfg.changes(), "serial": STATE["serial"], "undo": undo_count("touch"), "learnedPending": pending}
    if path == "/api/library":
        present = {d["id"] for d in cfg.model()["devices"]}
        names = {d["name"] for d in cfg.model()["devices"]}
        learned = [{"key": f"learned:{d['name']}", "serial": "learned", "id": None, "name": d["name"], "type": None,
                    "commandCount": len(d.get("commands", [])) or None, "present": d["name"] in names, "learned": True}
                   for d in learned_devices()]
        return learned + [{k: e[k] for k in ("key", "serial", "id", "name", "type", "commandCount")} | {"present": e["id"] in present}
                          for e in library.devices(exclude_serial=STATE["serial"])]
    if path == "/api/edit" and method == "POST":
        op = body["op"]
        if op == "rename_activity":
            cfg.rename_activity(body["id"], body["name"])
        elif op == "set_button":
            cfg.set_button(body["map"], body["button"], body["which"], body.get("deviceId"), body.get("command"))
        elif op == "add_device" and str(body.get("key", "")).startswith("learned:"):
            learned = next((d for d in learned_devices() if d["name"] == body["key"][len("learned:"):]), None)
            if not learned:
                raise KeyError(tr("המכשיר שנלמד לא נמצא", "The learned device was not found"))
            if learned.get("catalogue"):  # זוהה אוטומטית: המכשיר המלא מהקטלוג
                slug, file = learned["catalogue"].split("/", 1)
                return {"ok": True, "id": cfg.add_device(touch_catalogue.entry(cfg.data, slug, file, learned["name"]))}
            return {"ok": True, "id": cfg.add_device(touch_catalogue.entry_learned(cfg.data, learned))}
        elif op == "add_device":
            entry = next((e for e in library.devices(exclude_serial=STATE["serial"]) if e["key"] == body["key"]), None)
            if not entry:
                raise KeyError(tr("המכשיר לא נמצא בספרייה", "The device is not in the library"))
            return {"ok": True, "id": cfg.add_device(entry)}
        elif op == "add_catalogue":
            # מכשיר חדש מקטלוג Logitech — touch_catalogue בונה את המכשיר, הפרוטוקולים ומפת הכפתורים
            entry = touch_catalogue.entry(cfg.data, body["slug"], body["file"], body.get("label"))
            return {"ok": True, "id": cfg.add_device(entry), "commands": len(entry["device"]["Commands"])}
        elif op == "remove_device":
            return {"ok": True, "removedActivities": cfg.remove_device(body["id"])}
        elif op == "remove_activity":
            cfg.remove_activity(body["id"])
        elif op == "add_activity":
            inputs = {int(k): v for k, v in (body.get("inputs") or {}).items() if v}
            return {"ok": True, "id": cfg.add_activity(body.get("name"), body.get("devices") or [], body.get("display"),
                                                       body.get("main"), body.get("volume"), inputs)}
        elif op == "discard":
            STATE["config"] = TouchConfig(cfg.raw)
            undo_clear("touch")
        else:
            raise ValueError(tr(f"פעולה לא מוכרת: {op}", f"Unknown operation: {op}"))
        return {"ok": True}
    if path == "/api/save" and method == "POST":
        files = cfg.changed_files()
        if not files:
            return {"ok": True, "written": []}
        st = touch_link.status()
        if st["mode"] != "program":
            raise ValueError(tr("ה-Touch לא במצב תכנות (אולי הוא התנתק או אותחל). לחץ \"כניסה למצב תכנות\" ונסה שוב — "
                                "השינויים נשמרים בתוכנה בינתיים.",
                                "The Touch is not in programming mode (it may have been unplugged or restarted). Click \"Enter "
                                "programming mode\" and try again — the changes are kept in the program meanwhile."))
        if st["serial"] != STATE["serial"]:
            raise ValueError(tr("השלט שמחובר עכשיו הוא לא השלט שממנו נקראו ההגדרות",
                                "The remote connected now is not the one the settings were read from"))
        where = backup_before_write(STATE["serial"], cfg)
        try:
            touch_link.push(files)
        except touch_link.PushInterrupted as e:
            raise ValueError(tr("השמירה ל-Touch נקטעה (אולי הכבל התנתק). השלט נשאר בדיוק עם ההגדרות הקודמות, והשינויים שלך עדיין "
                                "בתוכנה: חבר אותו, \"כניסה למצב תכנות\", ואז \"שמור לשלט\" שוב. ",
                                "Saving to the Touch was cut off (the cable may have come out). The remote kept exactly its previous "
                                "settings, and your changes are still in the program: connect it, \"Enter programming mode\", then "
                                "\"Save to the remote\" again. ") + tr(f"(פרטים טכניים: {e})", f"(Technical details: {e})")) from None
        cfg.commit()
        undo_clear("touch")  # מה שנשמר בשלט הוא הבסיס החדש
        return {"ok": True, "written": sorted(files), "backup": str(where)}
    raise KeyError(path)


# גישה מהרשת הביתית (--lan): קוד גישה שמוצג בחלון של התוכנה, ועוגייה למי שהקליד אותו. בלי --lan השרת מקשיב רק ל-127.0.0.1.
LAN = {"on": False, "pin": None, "tokens": set(), "fails": 0, "locked_until": 0.0, "hosts": set()}
PIN_PAGE = """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revive for Harmony</title><style>body{font:16px/1.5 system-ui,sans-serif;background:#0f1218;color:#e8eaf0;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
form{box-sizing:border-box;background:#181c24;border:1px solid #2a3040;border-radius:14px;padding:24px;max-width:360px;width:100%}h1{font-size:20px;margin:0 0 8px}
p{color:#9aa3b5;margin:0 0 16px;font-size:14px}input{font:inherit;font-size:28px;letter-spacing:.3em;text-align:center;width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #2a3040;background:#0f1218;color:inherit}
button{margin-top:14px;width:100%;font:inherit;font-weight:700;padding:12px;border:0;border-radius:10px;background:#3b6fe0;color:#fff}#err{color:#ff7b72;min-height:1.5em;margin-top:10px;font-size:14px}</style></head>
<body><form id="f"><h1>Revive for Harmony</h1><p>הקלד את קוד הגישה שמופיע בחלון של התוכנה במחשב.<br>Type the access code shown in the program's window on the computer.</p>
<input id="pin" inputmode="numeric" autocomplete="one-time-code" maxlength="6" autofocus><button>כניסה · Enter</button><div id="err"></div></form>
<script>document.getElementById('f').addEventListener('submit',async(e)=>{e.preventDefault();
const r=await fetch('/api/pin',{method:'POST',headers:{'X-Lang':'he','Content-Type':'application/json'},body:JSON.stringify({pin:document.getElementById('pin').value})});
const d=await r.json();if(r.ok)location.reload();else document.getElementById('err').textContent=d.error;});</script></body></html>"""


# --- ביטול פעולה אחרונה ---
# לפני כל פעולה שמשנה את ההגדרות נשמר עותק של המצב; "↶ בטל" מחזיר אותו. קריאה מהשלט, שמירה ו"בטל שינויים" מנקים.
UNDO = []
UNDO_LIMIT = 30
CLASSIC_KEYS = ("classic", "classic_work", "classic_edits", "classic_added")


def _classic_state():
    return {k: (dict(STATE[k]) if k == "classic_edits" else list(STATE[k]) if k == "classic_added" else STATE[k])
            for k in CLASSIC_KEYS}


def undo_snapshot(method, path, body):
    """העותק שצריך לשמור לפני הבקשה, או None אם היא לא משנה את ההגדרות."""
    if method != "POST":
        return None
    if path == "/api/edit" and body.get("op") != "discard" and STATE.get("config"):
        return ("touch", copy.deepcopy(STATE["config"].data))
    if path in ("/api/classic/add-device", "/api/classic/add-activity", "/api/classic/remove", "/api/classic/remove-many") \
            or (path == "/api/classic/edit" and not body.get("discard")):
        if STATE.get("classic"):
            return ("classic", _classic_state())
    return None


def undo_changed(snap):
    kind, before = snap
    if kind == "touch":
        return STATE.get("config") is not None and STATE["config"].data != before
    return any(STATE[k] != before[k] for k in CLASSIC_KEYS)


def undo_count(kind):
    return sum(1 for k, _ in UNDO if k == kind)


def undo_last(kind):
    for i in range(len(UNDO) - 1, -1, -1):
        if UNDO[i][0] == kind:
            _, before = UNDO.pop(i)
            if kind == "touch":
                STATE["config"].data = before
            else:
                STATE.update(before)
            return True
    raise ValueError(tr("אין פעולה לבטל", "There is nothing to undo"))


def undo_clear(kind=None):
    UNDO[:] = [u for u in UNDO if kind is not None and u[0] != kind]


LAST_SEEN = {"t": time.time()}  # הבקשה האחרונה מהדף (הממשק שואל על מצב השלט כל 3 שניות)
IDLE_EXIT = 300


def exit_when_page_closed(srv):
    """בדפדפן, כשאין טרמינל (נפתחה בלחיצה כפולה, החלון לא עלה): אין דרך לראות את התוכנה או לסגור אותה, ולכן היא
    נסגרת לבד כמה דקות אחרי שהדף נסגר. 5 דקות: דפדפנים מאטים טיימרים של לשונית ברקע עד פעם בדקה."""
    while True:
        time.sleep(30)
        if time.time() - LAST_SEEN["t"] > IDLE_EXIT and close_blocker() != "busy":
            srv.shutdown()
            return


class Handler(http.server.BaseHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass  # הדפדפן סגר את הבקשה באמצע (רענון, סגירת לשונית) — אין למי לענות, וזו לא שגיאה

    def log_message(self, *a):
        pass

    def _send(self, code, data, ctype="application/json; charset=utf-8"):
        body = data if isinstance(data, bytes) else json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _local(self):
        return self.client_address[0] in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    def _cookie_token(self):
        for part in (self.headers.get("Cookie") or "").split(";"):
            name, _, value = part.strip().partition("=")
            if name == "rfh":
                return value
        return None

    def _handle(self, method):
        LAST_SEEN["t"] = time.time()
        set_lang(self.headers.get("X-Lang"))
        path = self.path.split("?")[0]
        # שם המארח: רק הכתובות של התוכנה עצמה — מונע מאתר זר להתחפש לכתובת מקומית (DNS rebinding)
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0].strip("[]").lower()
        if host not in {"127.0.0.1", "localhost", "::1"} | LAN["hosts"]:
            return self._send(403, {"error": tr("כתובת לא מוכרת", "Unknown address")})
        # בקשות API רק מהדף של התוכנה: הכותרת X-Lang, שאתר זר לא יכול להוסיף בלי אישור (CORS) שהשרת לא נותן
        if path.startswith("/api/") and self.headers.get("X-Lang") is None:
            return self._send(403, {"error": tr("בקשה שלא מהתוכנה", "A request not from the program")})
        if LAN["on"] and not self._local() and self._cookie_token() not in LAN["tokens"]:
            if path == "/api/pin" and method == "POST":
                return self._pin()
            if path.startswith("/api/"):
                return self._send(401, {"error": tr("צריך קוד גישה", "An access code is needed")})
            return self._send(200, PIN_PAGE.encode(), "text/html; charset=utf-8")
        if not path.startswith("/api/"):
            f = (UI / ("index.html" if path == "/" else path.lstrip("/"))).resolve()
            if UI.resolve() not in f.parents or not f.is_file():
                return self._send(404, {"error": tr("לא נמצא", "Not found")})
            ctype = {".html": "text/html", ".js": "text/javascript", ".css": "text/css"}.get(f.suffix, "application/octet-stream")
            return self._send(200, f.read_bytes(), ctype + "; charset=utf-8")
        length = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(length) or b"{}")
        if path == "/api/learn/cancel" and method == "POST":
            LEARN_CANCEL.set()  # בלי LOCK: ההאזנה שצריך לעצור מחזיקה אותו
            return self._send(200, {"ok": True})
        writing = method == "POST" and path in WRITING_PATHS
        if writing:
            with BUSY_LOCK:
                BUSY["count"] += 1
        try:
            with LOCK:
                snap = undo_snapshot(method, path, body)
                result = api(method, path, body)
                if snap is not None and undo_changed(snap):
                    UNDO.append(snap)
                    del UNDO[:-UNDO_LIMIT]
                return self._send(200, result)
        except (ValueError, KeyError, IOError) as e:
            return self._send(400, {"error": str(e)})
        except Exception as e:
            traceback.print_exc()
            return self._send(500, {"error": tr(f"שגיאה פנימית: {e}", f"Internal error: {e}")})
        finally:
            if writing:
                with BUSY_LOCK:
                    BUSY["count"] -= 1

    def _pin(self):
        now = time.time()
        if now < LAN["locked_until"]:
            return self._send(429, {"error": tr("יותר מדי ניסיונות. נסה שוב בעוד דקה.", "Too many tries. Try again in a minute.")})
        length = int(self.headers.get("Content-Length") or 0)
        given = str(json.loads(self.rfile.read(length) or b"{}").get("pin", "")).strip()
        import hmac
        if not hmac.compare_digest(given, LAN["pin"]):
            LAN["fails"] += 1
            if LAN["fails"] >= 5:
                LAN.update(fails=0, locked_until=now + 60)
            return self._send(403, {"error": tr("קוד שגוי", "Wrong code")})
        import secrets
        token = secrets.token_urlsafe(24)
        LAN["tokens"].add(token)
        LAN["fails"] = 0
        body = json.dumps({"ok": True}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Set-Cookie", f"rfh={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._handle("GET")

    def do_POST(self):
        self._handle("POST")


def protect_key(key):
    """ssh של Windows דוחה מפתח פרטי שגם BUILTIN\\Users יכולים לקרוא — מה שקורה אחרי העתקה
    לתיקייה חדשה (הרשאות יורשות). משאירים הרשאה רק למשתמש הנוכחי."""
    if sys.platform == "win32":
        subprocess.run(["icacls", str(key), "/inheritance:r", "/grant:r", f"{os.environ['USERNAME']}:F"],
                       capture_output=True)
    else:
        try:
            os.chmod(key, 0o600)  # ssh בלינוקס דוחה מפתח שאחרים יכולים לקרוא
        except OSError as e:  # למשל דיסק און קי ב-FAT, שאין בו הרשאות
            print(tr(f"אזהרה: אי אפשר לשנות הרשאות למפתח ({e}). שלטי Touch לא יעבדו מכאן — העתק את התיקייה לתיקיית הבית.",
                     f"Warning: cannot change the key's permissions ({e}). Touch remotes will not work from here — "
                     "copy the folder into your home folder."))


def adopt_older_data():
    """AppImage, הפעלה ראשונה: מעתיק (לא מעביר) את הנתונים של התקנה קודמת — המפתח שהשלטים סומכים עליו, הגיבויים,
    הספרייה, מה שנלמד וסימוני ההכנה — ל-DATA, לפני ש-ensure_key יוצר מפתח חדש."""
    import shutil
    from paths import older_data
    src = older_data()
    if not src:
        return
    for name in ("keys", "backups", "library", "learned", "prepared", "catalogue"):
        if (src / name).is_dir():
            shutil.copytree(src / name, HERE / name, dirs_exist_ok=True)
    print(tr(f"נמצאה התקנה קודמת ב-{src}: המפתח, הגיבויים והמכשירים שלה הועתקו ל-{HERE}",
             f"Found an earlier install at {src}: its key, backups and devices were copied to {HERE}"))


def ensure_key(key):
    """מפתח SSH אישי לכל התקנה: נוצר בהפעלה הראשונה, ולא מגיע עם התוכנה. מפתח משותף בחבילה שמתפרסמת היה
    פותח כל Touch שעבר root עם התוכנה לכל מי שהוריד אותה. root_touch מתקין על השלט את החצי הציבורי של המפתח הזה."""
    if key.exists():
        return True
    keygen = pathlib.Path(SSH).with_name("ssh-keygen.exe") if SSH.endswith(".exe") else "ssh-keygen"
    key.parent.mkdir(parents=True, exist_ok=True)
    try:
        subprocess.run([str(keygen), "-t", "ed25519", "-f", str(key), "-N", "", "-C", "harmony-usb"],
                       check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError) as e:
        print(tr(f"אזהרה: לא הצלחתי ליצור מפתח SSH ({e}). שלטי Touch לא יעבדו עד שיהיה מפתח ב-{key}.",
                 f"Warning: could not create an SSH key ({e}). Touch remotes will not work until there is a key at {key}."))
        return False
    print(tr(f"נוצר מפתח SSH אישי לשלטי Touch: {key}", f"Created a personal SSH key for Touch remotes: {key}"))
    return True


def diagnose():
    """./HarmonyTouch --diagnose: מה המחשב רואה מהשלט ומה מותר לתוכנה — בלי לשנות כלום בשלט."""
    import glob
    import hid
    from vendor.harmony_hid import ELITE_PID, HarmonyHid
    print(tr("מערכת:", "System:"), sys.platform, tr("משתמש:", "user:"), os.environ.get('USER') or os.environ.get('USERNAME'))
    found = [d for d in hid.enumerate(0x046D) if 0xC110 <= d["product_id"] <= 0xC14F]
    print(tr("שלטי Harmony ב-USB:", "Harmony remotes on USB:"), [f"{d['product_id']:04x}" for d in found] or tr("אין", "none"))
    if sys.platform.startswith("linux"):
        print(tr("כלל udev מותקן:", "udev rule installed:"), os.path.exists("/etc/udev/rules.d/99-harmony.rules"))
        for node in sorted(glob.glob("/sys/class/hidraw/hidraw*")):
            try:
                uevent = open(os.path.join(node, "device", "uevent")).read()
            except OSError:
                continue
            if "046D" not in uevent.upper():
                continue
            dev = "/dev/" + os.path.basename(node)  # (בקרנל רגיל אין hidraw לשלטי Harmony — ראו harmony_hid)
            st = os.stat(dev)
            print(f"{dev}:", tr("הרשאות", "mode"), oct(st.st_mode & 0o777), tr("קריאה+כתיבה למשתמש:", "user can read+write:"),
                  os.access(dev, os.R_OK | os.W_OK),
                  [l for l in uevent.splitlines() if l.startswith("HID_ID=")])
        for usb in sorted(glob.glob("/sys/bus/usb/devices/*")):
            try:
                vid = open(os.path.join(usb, "idVendor")).read().strip()
                pid = open(os.path.join(usb, "idProduct")).read().strip()
                power = open(os.path.join(usb, "power", "control")).read().strip()
            except OSError:
                continue
            if (vid, pid[:2]) in (("046d", "c1"), ("0525", "a4")):
                print(f"USB {vid}:{pid} —", tr("הרדמה אוטומטית:", "autosuspend:"),
                      tr("כבויה", "off") if power == "on" else tr(f"פעילה ({power})", f"on ({power})"))
        for net in sorted(glob.glob("/sys/class/net/*")):
            try:
                vendor = open(os.path.join(net, "device", "..", "idVendor")).read().strip()
            except OSError:
                continue
            if vendor == "0525":
                addrs = subprocess.run(["ip", "-4", "-o", "addr", "show", os.path.basename(net)],
                                       capture_output=True, text=True).stdout.strip()
                print(tr("כרטיס רשת של Touch:", "Touch network adapter:"), os.path.basename(net), "—", addrs or tr("בלי כתובת", "no address"))
    h = HarmonyHid(ELITE_PID)
    if not h.open():
        print(tr("פתיחת ה-Touch לתקשורת: נכשלה", "Opening the Touch: failed"))
        return
    try:
        info = h.get_sysinfo()
        print(tr("פתיחת ה-Touch לתקשורת: הצליחה. מספר סידורי:", "Opening the Touch: succeeded. Serial number:"),
              info.get("serial_number"), tr("קושחה:", "firmware:"), info.get("fw_ver"))
    finally:
        h.close()
    print(tr("Touch במצב תכנות (SSH ב-192.168.2.1):", "Touch in programming mode (SSH at 192.168.2.1):"), touch_link.ssh_reachable())


def lan_addresses():
    """הכתובות של המחשב ברשת המקומית (IPv4, בלי 127.x ובלי 192.168.2.2 — הכתובת של המחשב ברשת של ה-Touch)."""
    import socket
    found = set()
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            found.add(info[4][0])
    except OSError:
        pass
    try:  # הכתובת שהמחשב היה יוצא ממנה; connect ב-UDP לא שולח כלום
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("192.0.2.1", 9))
            found.add(sock.getsockname()[0])
    except OSError:
        pass
    return sorted(ip for ip in found if not ip.startswith("127.") and ip != "192.168.2.2")


def running_version(url):
    """הגרסה של התוכנה שכבר פתוחה על הפורט, או None (גרסה בלי מספר, או משהו אחר על הפורט)."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url + "api/about", headers={"X-Lang": "en"}), timeout=3) as r:
            return json.loads(r.read().decode("utf-8")).get("version")
    except Exception:
        return None


def main():
    if "--version" in sys.argv:
        print(f"Revive for Harmony {VERSION}")
        return
    if "--check-window" in sys.argv:  # אפשר לפתוח את התוכנה בחלון משלה? (appwindow), בלי לפתוח כלום
        webview, why = appwindow.load()
        print("window: ok" if webview else f"window: no ({why})")
        sys.exit(0 if webview else 1)
    if "--diagnose" in sys.argv:
        diagnose()
        pause(tr("\nסוף הבדיקה. העתק את מה שכתוב למעלה, ולחץ Enter.", "\nEnd of the check. Copy what is written above, and press Enter."))
        return
    adopt_older_data()
    key = HERE / "keys" / "harmony_owner"
    if ensure_key(key):
        protect_key(key)
    url = f"http://127.0.0.1:{PORT}/"
    lan = "--lan" in sys.argv
    try:
        srv = http.server.ThreadingHTTPServer(("0.0.0.0" if lan else "127.0.0.1", PORT), Handler)
    except OSError:
        other = running_version(url)
        if other != VERSION:
            # גרסה אחרת כבר רצה: אם נפתח את הדפדפן עליה, המשתמש יעבוד בלי לדעת בגרסה הישנה
            print(tr(f"גרסה אחרת של התוכנה כבר פתוחה ({other or 'ישנה'}; זו {VERSION}). סגור אותה (את החלון שלה, או "
                     f"pkill -f HarmonyTouch) ופתח שוב.",
                     f"Another version of the program is already open ({other or 'an older one'}; this is {VERSION}). "
                     f"Close it (its window, or pkill -f HarmonyTouch) and open this one again."))
            pause(tr("לחץ Enter לסגירה.", "Press Enter to close."))
            return
        webview, _ = appwindow.load() if "--browser" not in sys.argv else (None, None)
        if webview:  # עוד חלון לאותה תוכנה שכבר רצה (בלי שרת משלו)
            appwindow.run(webview, url, lambda: None)
            return
        print(tr(f"התוכנה כבר פתוחה. פותח אותה בדפדפן: {url}", f"The program is already open. Opening it in the browser: {url}"))
        webbrowser.open(url)
        return
    print(tr(f"Revive for Harmony {VERSION} פועלת: {url}  (Ctrl+C לסגירה)", f"Revive for Harmony {VERSION} is running: {url}  (Ctrl+C to close)"))
    if lan:
        import secrets
        ips = lan_addresses()
        import socket
        name = socket.gethostname().lower()
        LAN.update(on=True, pin=f"{secrets.randbelow(10**6):06d}", hosts=set(ips) | {name, f"{name}.local"})
        print(tr("גישה מהרשת הביתית פתוחה. מהטלפון או ממחשב אחר באותה רשת:",
                 "Access from the home network is open. From a phone or another computer on the same network:"))
        for ip in ips:
            print(f"    http://{ip}:{PORT}/")
        print(tr(f"    קוד גישה: {LAN['pin']}", f"    Access code: {LAN['pin']}"))
    # חלון משלה (appwindow) — חוץ מ---lan (הכתובת וקוד הגישה מוצגים בטרמינל), --no-browser ו---browser
    if not lan and "--no-browser" not in sys.argv and "--browser" not in sys.argv:
        webview, why = appwindow.load()
        if webview:
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            appwindow.run(webview, url, close_blocker)
            srv.shutdown()
            return
        appwindow.explain_fallback(why)
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
        if not lan and not (sys.stdin and sys.stdin.isatty()):
            threading.Thread(target=exit_when_page_closed, args=(srv,), daemon=True).start()
    srv.serve_forever()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except Exception:
        # בלי זה חלון הטרמינל (מקיצור הדרך או מלחיצה כפולה) נסגר לפני שאפשר לקרוא את השגיאה
        traceback.print_exc()
        pause(tr("\nהתוכנה נעצרה בגלל שגיאה. העתק את מה שכתוב למעלה, ולחץ Enter לסגירה.",
                 "\nThe program stopped because of an error. Copy what is written above, and press Enter to close."))
