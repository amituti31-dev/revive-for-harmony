"""מכשיר חדש ל-Touch מקטלוג Logitech (אותו ארכיון שה-650 משתמש בו, h650._fetch).

הקטלוג הוא תמצית של מה שהענן של Logitech היה שולח לשלט, ולכן רוב הדברים עוברים אחד-לאחד:
- codeset.commands[] = Commands (Name, KeyCode, הסדר) — זהה בייט-לבייט ל-LG OLED65C14LB שבשלט.
- protocols/<name>.json .definition = רשומת ProtocolList (logitechProtocolId = "Id-") — זהה.
- power / inputs / states / channelTuning / timing = DeviceFeatures ושדות ה-Device.

מה שהקטלוג לא שומר ומשוחזר כאן:
- FunctionId-/FunctionGroupId/CommandTypeId לכל פקודה: לפי שם, מ-touch_functions.json (נאסף מהגיבויים).
  שם לא מוכר → FunctionId null / 0 / "Unknown", כמו ש-Logitech עצמם כותבים לפקודות לא סטנדרטיות.
  מנוע השלט (userconfigreader.lua) לא קורא אותם — רק Name/KeyCode/ProtocolId/TransportType/Raw.
- מפת הכפתורים (DeviceButtonMap): כפתורים פיזיים לפי שם הפקודה, ומסך — Home, 123, Power*, ואז השאר.
  זה קירוב ל-default של Logitech, ואפשר לשנות אחר כך בתוכנה.
- GlobalDeviceVersionId- / DeviceProfileUri: אין בקטלוג. משמשים רק מול הענן (מועדפים) — לא אומת שערך
  מומצא לא מפריע. **לא נבדק מול שלט אמיתי.**

`compare.py`-style בדיקה: `python touch_catalogue.py --check` בונה כל מכשיר מהגיבויים שנמצא בקטלוג
ומשווה למה ש-Logitech כתבו לשלט.
"""
import copy
import json
import re
import time

from paths import BUNDLE
from i18n import tr

# טבלת סוגי המכשירים מתוך userconfigreader.lua (האינדקס = DeviceType), ועוד סוגים שנראו בגיבויים.
DEVICE_TYPES = ("Unknown Television VCR CDPlayer DVD StereoReceiver TapeDeck Projector Computer GameConsole "
                "Laptop CDJukebox DigitalSetTopBox Monitor CableBox TVVCR Satellite Default PVR Amplifier DAT "
                "MiniSystemCDRadioCassette MiniSystemDvdCDRadio GameConsoleWithDvd LightController DVDVCR "
                "LaserdiscPlayer MinidiscPlayer AudioVideoSwitch MiniSystemDvdVcrRadio DigitalMusicServer "
                "DVDRecorder MediaCenterPC RadioTuner TVDVD TVDVDVCR HomeAppliance ClimateControl ZWave DVDRVCR "
                "TVHDD TVCamera").split()
EXTRA_TYPES = {51: "AppleTV", 52: "Roku", 63: "MediaPlayer"}
ICONS = {63: 64}  # בשאר הגיבויים Icon == DeviceType
# שם ברירת מחדל כמו ש-Logitech נותנים ("LG TV", "Sony Game Console")
TYPE_LABEL = {1: "TV", 4: "DVD", 5: "Receiver", 14: "Cable Box", 16: "Satellite", 18: "DVR", 19: "Amp",
              7: "Projector", 9: "Game Console", 23: "Game Console", 63: "Media Player"}

# כפתור פיזי ← פקודות מועמדות לפי סדר עדיפות (נלמד ממפות הכפתורים בגיבויים)
HARD = [
    ("Menu", ["Home", "Menu", "Options"]), ("Exit", ["Exit", "Back", "Home"]), ("Info", ["Info"]),
    ("PrevChannel", ["ChannelPrev", "PrevChannel", "Back", "Return"]), ("Guide", ["Guide", "OneGuide"]),
    ("Red", ["Red"]), ("Green", ["Green"]), ("Yellow", ["Yellow"]), ("Blue", ["Blue"]),
    ("VolumeUp", ["VolumeUp"]), ("VolumeDown", ["VolumeDown"]), ("VolumeMute", ["Mute"]),
    ("DirectionUp", ["DirectionUp"]), ("DirectionDown", ["DirectionDown"]),
    ("DirectionLeft", ["DirectionLeft"]), ("DirectionRight", ["DirectionRight"]),
    ("Select", ["OK", "Select", "Enter"]), ("ChannelUp", ["ChannelUp"]), ("ChannelDown", ["ChannelDown"]),
    ("DVR", ["DVR", "RecordList"]), ("Rewind", ["Rewind"]), ("Record", ["Record"]),
    ("Play", ["Play", "Play/Pause"]), ("Pause", ["Pause", "Play/Pause"]),
    ("FastForward", ["FastForward"]), ("Stop", ["Stop"]),
]
# מכשיר בלי ערוצים (Roku, Apple TV, מגבר): אצל Logitech הכפתורים האלה מנווטים
NO_CHANNELS = {"Guide": ["OK", "Select"], "ChannelUp": ["DirectionUp"], "ChannelDown": ["DirectionDown"]}
LONG_SAME = {"Menu", "PrevChannel"}  # אצל Logitech לחיצה ארוכה = אותה פקודה
NUMPAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0"]  # IndexInMenu 0..10 בקבוצה 2


def _functions():
    return json.loads((BUNDLE / "touch_functions.json").read_text(encoding="utf-8"))


def _ids(data):
    """כל ערך של שדה שמסתיים ב-Id- בכל הקבצים — כדי שמזהה חדש לא יתנגש."""
    out = set()

    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k.endswith("Id-") and isinstance(v, int):
                    out.add(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(data)
    return out


# --- פעולות ---
def _press(name, order):
    return {"__type": "IRPressAction", "IRCommandName": name, "Order": order, "Duration": None, "ActionId": 0}


def _actions(commands):
    """רשימת פקודות מהקטלוג ("Name" / {"delayMs"} / {"set","to"}) → פעולות של DeviceFeatures."""
    out = []
    for i, c in enumerate(commands or []):
        if isinstance(c, str):
            out.append(_press(c, i))
        elif "delayMs" in c:
            out.append({"Order": i, "__type": "IRDelayAction", "ActionId": 3, "Delay": c["delayMs"]})
        elif "set" in c:
            out.append({"DevActionType": 2, "StateValue": c["to"], "Order": i, "StateName": c["set"],
                        "ActionId": 1, "__type": "IRDevAction"})
        else:
            raise ValueError(tr(f"פעולה לא מוכרת בקטלוג: {c}", f"Unknown action in the catalogue: {c}"))
    return out


# --- DeviceFeatures ---
def _input_feature(dev_id, ver, cat):
    inputs = cat.get("inputs")
    base = {"DeviceId-": dev_id, "InputType": 0, "CanSkipInputs": 0, "InputDelay": 0, "FinishActions": None,
            "Inputs": None, "Id": 0, "StartActions": None, "State": 1, "HasAdditionalActions": False,
            "__type": "InputFeature", "DefaultInputDelay": 0, "GlobalDeviceVersionId-": ver,
            "NextActions": None, "DateModified": None, "IsActiveInput": None, "PreviousActions": None}
    if not inputs:
        return base
    delay = cat.get("timing", {}).get("inputDelay", 0) or 0
    has_actions = any(i.get("commands") for i in inputs["list"]) or inputs.get("next")
    lst = []
    for n, inp in enumerate(inputs["list"], 1):
        acts = _actions(inp.get("commands"))
        lst.append({"ActionName": None, "StateValue": None, "StateName": None,
                    "ActionSetTypeId": 1 if acts else 0, "Attributes": None, "Actions": acts or None,
                    "IsOnline": False, "Id": 0, "ActionId": 0, "HasAdditionalActions": len(acts) > 1,
                    "DevActionType": 0, "IsActiveInput": True, "InputName": inp["name"], "IsAutoSwitch": None,
                    "PressDuration": 0, "InputOrder": n,
                    "PortTypes": [{"Attributes": [1], "Name": x} for x in inp.get("ports") or []]})
    empty = [] if has_actions else None
    base.update(InputType=inputs.get("type", 0), Inputs=lst, InputDelay=delay, DefaultInputDelay=delay,
                StartActions=empty, FinishActions=empty, PreviousActions=empty,
                NextActions=_actions(inputs["next"]) if inputs.get("next") else empty)
    return base


def _power_feature(dev_id, ver, cat):
    p = cat.get("power") or {}
    t = cat.get("timing", {})
    kind = p.get("type")
    type_id = {"discrete": 1, "toggle": 2}.get(kind, 3)
    delay = t.get("powerOnDelay", 0) or 0
    toggle = _actions(p.get("toggle"))
    return {"PowerOnResetActions": [], "ConnectedAppPowerOnDelay": t.get("connectedAppPowerOnDelay", 0) or 0,
            "PowerOnActionId": 0, "DeviceId-": dev_id, "PowerTypeId": type_id, "PowerToggleActions": toggle,
            "PowerToggleActionId": 0, "PowerOnSetType": 0, "PowerOffActionId": 0,
            "IsPoweredOnBetweenActivities": False, "PowerOffActions": _actions(p.get("off")), "Id": 0,
            "PowerOnResetInputName": None, "PowerOnDelay": delay if kind else None, "HasAdditionalActions": False,
            "State": 1, "__type": "PowerFeature", "GlobalDeviceVersionId-": ver, "DefaultPowerOnDelay": delay,
            "IsPowerAlwaysOn": False, "DateModified": None, "PowerOffSetType": 0,
            "PowerOnActions": _actions(p.get("on"))}


def _channel_feature(dev_id, ver, cat):
    ct = cat.get("channelTuning")
    out = {"GlobalDeviceVersionId-": ver, "GreaterTenActions": None, "GreaterHundredActions": None, "State": 1,
           "__type": "ChannelTuningFeature", "DeviceId-": dev_id, "StartActions": None, "DateModified": None,
           "FixedDigits": None, "FinishActions": None}
    if ct:
        out.update(GreaterTenActions=_actions(ct.get("greaterTen")), GreaterHundredActions=_actions(ct.get("greaterHundred")),
                   StartActions=_actions(ct.get("start")), FinishActions=_actions(ct.get("finish")),
                   FixedDigits=ct.get("fixedDigits"))
    return out


def _state_features(dev_id, ver, cat):
    out = []
    for name, st in (cat.get("states") or {}).items():
        values = []
        for v in st.get("values", []):
            sel = v.get("select") or []
            for s in sel:
                values.append({"StateValueName": v["name"], "Order": 0, "ActionSetType": s.get("setType", 0),
                               "Actions": _actions(s.get("commands")), "IsAutoSwitch": None})
            if not any(s.get("setType", 0) == 0 for s in sel):
                values.append({"StateValueName": v["name"], "Order": 0, "ActionSetType": 0, "Actions": [],
                               "IsAutoSwitch": None})
        out.append({"GlobalDeviceVersionId-": ver, "StateValues": values, "StateName": name, "ValueDelay": None,
                    "PreviousActions": _actions(st.get("previous")), "State": 0, "__type": "InternalStateFeature",
                    "DeviceId-": dev_id, "ResetActions": _actions(st.get("reset")),
                    "StartActions": _actions(st.get("start")), "DateModified": None,
                    "NextActions": _actions(st.get("next")), "FinishActions": _actions(st.get("finish"))})
    return out


# --- המכשיר ---
def build_device(cat, codeset, protocol_ids, dev_id, first_cmd_id, label, template, ver=0):
    """DevicesWithFeatures[] אחד. template = Device קיים בשלט היעד (לשדות שזהים בכל המכשירים)."""
    if not codeset or not codeset.get("commands"):
        raise ValueError(tr("למכשיר הזה אין קודי IR בקטלוג", "This device has no IR codes in the catalogue"))
    t = cat.get("timing", {})
    dtype = cat.get("deviceType", 0)
    type_name = EXTRA_TYPES.get(dtype) or (DEVICE_TYPES[dtype] if dtype < len(DEVICE_TYPES) else "Default")
    v = copy.deepcopy(template)
    manufacturer, model = cat["manufacturer"].strip(), cat["model"].strip()  # בקטלוג יש רווחים בקצוות
    v.update({
        "Id-": dev_id, "ContentProfileKey": dev_id, "Name": label, "FriendlyName": label,
        "DeviceProfileUri": f"svcs.myharmony.com/res/device/{dev_id}-local",
        "DeviceType": dtype, "DeviceTypeDisplayName": type_name, "Icon": ICONS.get(dtype, dtype),
        "Manufacturer": manufacturer, "ParentDeviceManufacturer": manufacturer,
        "Model": model, "ParentDeviceModel": model, "ParentDevice-": cat.get("globalDeviceId"),
        "GlobalDeviceVersionId-": ver, "GlobalLanguageVersionId-": 0,
        "DeviceAddedDate": f"/Date({int(time.time() * 1000)}+0000)/",
        "InterDeviceDelay": t.get("interDeviceDelay", 500), "DefaultInterDeviceDelay": t.get("interDeviceDelay", 500),
        "InterKeyDelay": t.get("interKeyDelay", 100), "DefaultInterKeyDelay": t.get("interKeyDelay", 100),
        "PressMinRepeats": t.get("pressMinRepeats", 1), "DefaultPressMinRepeats": t.get("pressMinRepeats", 1),
        "HoldInterDeviceDelay": t.get("holdInterDeviceDelay", 0),
        "IsInterKeyDelayOptimized": bool(t.get("isInterKeyDelayOptimized")),
        "RegisterSection": None, "RenewSection": None, "Tokens": None, "CopiedDeviceSource": -1,
        "DeviceSearchType": 1, "Transport": 1, "BTAddress": None, "AutoDetectedDevice": None,
        # IR בלבד: אף יכולת IP/Bluetooth (ControlsRoku וכו')
        "DeviceCapabilitiesWithPriority": [dict(c, HasCapability=False, Capability=None)
                                           for c in template.get("DeviceCapabilitiesWithPriority") or []],
    })
    funcs = _functions()
    commands = []
    for i, c in enumerate(codeset["commands"]):
        learned = c.get("raw") is not None  # קוד שנלמד מהשלט המקורי (touch_learn): Raw, בלי KeyCode ובלי פרוטוקול
        if not learned and c["protocol"] not in protocol_ids:
            raise ValueError(tr(f'הפרוטוקול "{c["protocol"]}" חסר בקטלוג', f'The catalogue lacks the protocol "{c["protocol"]}"'))
        fid, group, ctype = funcs.get(c["name"], (None, 0, "Unknown"))
        cmd = {"Raw": c["raw"] if learned else None}
        cmd.update({"FunctionId-": fid} if fid is not None else {"FunctionId": None})
        cmd.update({"KeyCode": None if learned else c["keycode"],
                    "DateTaught": f"/Date({int(time.time() * 1000)}+0000)/" if learned else None,
                    "Parameters": None, "TransportType": 1,
                    "Name": c["name"], "FunctionGroupId": group, "ProtocolId": None if learned else protocol_ids[c["protocol"]],
                    "CommandTypeId": ctype, "IsLearned": learned, "Id-": first_cmd_id + i})
        commands.append(cmd)
    features = [_input_feature(dev_id, ver, cat), _power_feature(dev_id, ver, cat), _channel_feature(dev_id, ver, cat)]
    features += _state_features(dev_id, ver, cat)
    return {"Device": v, "Commands": commands, "DeviceFeatures": features}


def _action(dev_id, cmd, event_type):
    fid = ("FunctionId-", cmd["FunctionId-"]) if "FunctionId-" in cmd else ("FunctionId", None)
    return {"DeviceId-": dev_id, "__type": "ButtonCommandAction", fid[0]: fid[1], "Order": 0,
            "CommandName": cmd["Name"], "EventType": event_type, "Id": 0}


def build_map(dev):
    """DeviceButtonMap ברירת מחדל. RemoteId-/SurfaceId- מוחלפים ב-TouchConfig.add_device."""
    dev_id = dev["Device"]["Id-"]
    cmds = {c["Name"]: c for c in dev["Commands"]}
    buttons, used = [], set()
    channels = "ChannelUp" in cmds
    for key, names in HARD:
        if not channels:
            names = names + NO_CHANNELS.get(key, [])
        name = next((n for n in names if n in cmds), None)
        if not name:
            continue
        used.add(name)
        buttons.append({"ButtonKey": key, "__type": "HardRemoteButton",
                        "ButtonLongPressAction": _action(dev_id, cmds[name], 2) if key in LONG_SAME else None,
                        "ButtonState": 0, "FunctionGroupType": 0, "ButtonDoublePressAction": None,
                        "ButtonAction": _action(dev_id, cmds[name], 1), "ButtonId": 0})
    menu = f"Device.{dev_id}"

    def soft(text, action, group, index):
        return {"FunctionGroupType": group, "ButtonImageKey": None, "ImageId": None,
                "MenuItem": {"IndexInMenu": index, "MenuName": menu}, "TextOnRemote": text, "ButtonState": 0,
                "ButtonLongPressAction": None, "ButtonDoublePressAction": None, "__type": "SoftRemoteButton",
                "ButtonImagePath": None, "ButtonAction": action, "ButtonId": 0}
    screen = []
    if "Home" in cmds:
        screen.append(("Home", _action(dev_id, cmds["Home"], 1)))
    digits = [d for d in NUMPAD if d in cmds]
    if digits:
        screen.append(("123", {"__type": "ButtonClientAction", "Order": 0, "ActionName": "Numpad",
                               "EventType": 1, "Id": 0}))
    for p in ("PowerToggle", "PowerOn", "PowerOff"):
        if p in cmds:
            screen.append((p, _action(dev_id, cmds[p], 1)))
    taken = {"Home", "PowerToggle", "PowerOn", "PowerOff"} | set(digits)
    for c in dev["Commands"]:
        if c["Name"] not in taken and c["Name"] not in used:
            screen.append((c["Name"], _action(dev_id, c, 1)))
    buttons += [soft(text, a, 36 if text == "123" else 0, i) for i, (text, a) in enumerate(screen)]
    buttons += [soft("NumberPlus" if d == "." else d, _action(dev_id, cmds[d], 1), 2, NUMPAD.index(d))
                for d in digits]
    return {"ButtonMapId": None, "Buttons": buttons, "ButtonMapSurfaceId-": None, "DeviceId-": dev_id,
            "__type": "DeviceButtonMap", "RemoteId-": None, "ButtonMapIdentifier": f"16417Device{dev_id}",
            "DateModified": None, "Sequences": None, "SurfaceId-": None}


def default_label(cat):
    t = TYPE_LABEL.get(cat.get("deviceType"))
    return f'{cat["manufacturer"].strip()} {t or cat["model"].strip()}'


def entry(data, slug, file, label=None):
    """רשומה בפורמט של library.devices() — מוכנה ל-TouchConfig.add_device.
    data = TouchConfig.data (כדי לבחור מזהים פנויים ולקחת תבנית Device)."""
    import h650
    cat = h650._fetch(f"devices/{slug}/{file}.json")
    if not cat.get("codeset"):
        raise ValueError(tr("למכשיר הזה אין קודי IR בקטלוג (אולי הוא נשלט רק דרך Hub/רשת)",
                            "This device has no IR codes in the catalogue (it may be controlled only through a Hub or the network)"))
    codeset = h650._fetch(cat["codeset"])
    index = {p["n"]: p["f"] for p in h650._fetch("protocols/index.json")}
    protocols = []
    for name in dict.fromkeys(c["protocol"] for c in codeset["commands"]):
        if name not in index:
            raise ValueError(tr(f'הפרוטוקול "{name}" חסר בקטלוג', f'The catalogue lacks the protocol "{name}"'))
        protocols.append(h650._fetch(f"protocols/{index[name]}")["definition"])
    devices = data["DeviceList.json"]["DevicesWithFeatures"]
    # בשלט ריק (אחרי איפוס, touch_blank) אין מכשיר להעתיק ממנו את השדות הקבועים — תבנית ניטרלית מאותם שדות
    template = devices[0]["Device"] if devices else json.loads((BUNDLE / "touch_device_template.json").read_text())
    for d in devices:
        if d["Device"].get("ParentDevice-") == cat.get("globalDeviceId") and cat.get("globalDeviceId"):
            raise ValueError(tr(f'הדגם הזה כבר נמצא בשלט ("{d["Device"]["Name"]}")', f'This model is already on the remote ("{d["Device"]["Name"]}")'))
    taken = _ids(data)
    dev_id = max(taken | {80000000}) + 1  # בשלט ריק אין מזהים; מספר בטווח של Logitech
    first_cmd = dev_id + 1
    from touch_config import check_name
    label = check_name((label or "").strip() or default_label(cat))
    if any(d["Device"]["Name"] == label for d in devices):
        raise ValueError(tr(f'כבר יש בשלט מכשיר בשם "{label}" — בחר שם אחר', f'The remote already has a device called "{label}" — choose another name'))
    dev = build_device(cat, codeset, {p["Name"]: p["Id-"] for p in protocols}, dev_id, first_cmd, label, template)
    return {"device": dev, "map": build_map(dev), "protocols": protocols}


# --- בדיקה מול הגיבויים ---
def entry_learned(data, learned, label=None):
    """מכשיר שנלמד (DATA/learned/*.json: name, deviceType, commands [{name, raw}]) → רשומה ל-TouchConfig.add_device.
    הפקודות בשמות של Logitech (PowerToggle, VolumeUp...) כדי שמפת הכפתורים, ההדלקה והפעילויות יעבדו כמו במכשיר מהקטלוג."""
    commands = [c for c in learned.get("commands") or [] if c.get("raw")]
    if not commands:
        raise ValueError(tr("לא נלמד אף כפתור במכשיר הזה", "No button was learned for this device"))
    names = {c["name"] for c in commands}
    # שלט עם כפתור הדלקה אחד (LG, רוב הטלוויזיות): המשתמש לומד את אותו קוד גם ל"הדלקה" וגם ל"כיבוי". אם ההפעלה הייתה
    # "הדלקה = PowerOn, כיבוי = PowerOff", כל מעבר פעילות היה מכבה מכשיר דלוק ומדליק מכשיר כבוי — לכן קוד זהה = toggle.
    import ir_match
    from touch_learn import durations_of_raw
    sig = {c["name"]: ir_match.signature(durations_of_raw(c["raw"])) or c["raw"] for c in commands}
    if {"PowerOn", "PowerOff"} <= names and sig["PowerOn"] != sig["PowerOff"]:
        power = {"type": "discrete", "on": ["PowerOn"], "off": ["PowerOff"]}
    elif "PowerToggle" in names:
        power = {"type": "toggle", "toggle": ["PowerToggle"]}
    elif "PowerOn" in names and sig.get("PowerOn") == sig.get("PowerOff"):
        power = {"type": "toggle", "toggle": ["PowerOn"]}
    else:
        power = {}
    cat = {"manufacturer": "Learned", "model": learned["name"], "deviceType": learned.get("deviceType", 0),
           "power": power, "timing": {"interKeyDelay": 100, "interDeviceDelay": 500, "pressMinRepeats": 1}}
    codeset = {"commands": [{"name": c["name"], "raw": c["raw"]} for c in commands]}
    devices = data["DeviceList.json"]["DevicesWithFeatures"]
    template = devices[0]["Device"] if devices else json.loads((BUNDLE / "touch_device_template.json").read_text())
    dev_id = max(_ids(data) | {80000000}) + 1
    from touch_config import check_name
    label = check_name((label or "").strip() or learned["name"])
    if any(d["Device"]["Name"] == label for d in devices):
        raise ValueError(tr(f'כבר יש בשלט מכשיר בשם "{label}" — בחר שם אחר', f'The remote already has a device called "{label}" — choose another name'))
    dev = build_device(cat, codeset, {}, dev_id, dev_id + 1, label, template)
    return {"device": dev, "map": build_map(dev), "protocols": []}


def _check():
    """בונה מחדש כל מכשיר מהגיבויים שנמצא בקטלוג ומשווה."""
    import glob
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    import h650
    from paths import DATA
    index = {p["n"]: p["f"] for p in h650._fetch("protocols/index.json")}
    mans = {m["n"].lower(): m["s"] for m in h650._fetch("index.json")}

    def norm(o):  # null ו-[] שקולים למנוע (שניהם "אין פעולות")
        if isinstance(o, dict):
            return {k: norm(v) for k, v in o.items() if k not in ("DateModified",)}
        if isinstance(o, list):
            return [norm(v) for v in o]
        return o

    def feature_diffs(mine, theirs):
        out = []
        by_type = lambda fs: {(f["__type"], f.get("StateName")): f for f in fs if f["__type"] != "OutputFeature"}
        a, b = by_type(mine), by_type(theirs)
        for k in sorted(set(a) | set(b), key=str):
            if k not in a or k not in b:
                out.append(f"{k}: {'חסר אצלי' if k not in a else 'מיותר אצלי'}")
                continue
            for f in sorted(set(a[k]) | set(b[k])):
                x, y = norm(a[k].get(f)), norm(b[k].get(f))
                if f == "Inputs" and x and y:
                    x = sorted([{**i, "InputOrder": 0, "IsOnline": False} for i in x], key=lambda i: i["InputName"])
                    y = sorted([{**i, "InputOrder": 0, "IsOnline": False} for i in y], key=lambda i: i["InputName"])
                    for i in x + y:
                        i["Actions"] = sorted(i["Actions"] or [], key=lambda q: q["Order"]) or None
                if x != y and not ({x if not isinstance(x, list) else "L", y if not isinstance(y, list) else "L"} <= {None, "L"} and not x and not y):
                    out.append(f"{k[0]}.{f}: שלי={json.dumps(x, ensure_ascii=False)[:120]} שלהם={json.dumps(y, ensure_ascii=False)[:120]}")
        return out

    seen = set()
    for f in sorted(glob.glob(str(DATA / "backups/Harmony_Touch_*_full_*/files/data/resources/DeviceList.json"))):
        maps = json.load(open(f.replace("DeviceList", "MapList")))["ButtonMaps"]
        for real in json.load(open(f))["DevicesWithFeatures"]:
            v = real["Device"]
            if v["ParentDevice-"] in seen:
                continue
            seen.add(v["ParentDevice-"])
            slug = mans.get(v["Manufacturer"].lower())
            hit = slug and next((m for m in h650._fetch(f"devices/{slug}/index.json") if m["id"] == v["ParentDevice-"]), None)
            if not hit:
                print(f'-- {v["Name"]}: לא בקטלוג'); continue
            cat = h650._fetch(f'devices/{slug}/{hit["f"]}')
            if not cat.get("codeset"):
                print(f'-- {v["Name"]}: בקטלוג בלי קודים'); continue
            cs = h650._fetch(cat["codeset"])
            protos = {n: h650._fetch(f"protocols/{index[n]}")["definition"] for n in {c["protocol"] for c in cs["commands"]}}
            mine = build_device(cat, cs, {n: p["Id-"] for n, p in protos.items()}, v["Id-"], 1, v["Name"], v,
                                v["GlobalDeviceVersionId-"])
            problems = []
            for k in sorted(set(mine["Device"]) | set(v)):
                if k in ("DeviceAddedDate", "DeviceProfileUri", "GlobalLanguageVersionId-", "FriendlyName"):
                    continue
                if mine["Device"].get(k) != v.get(k):
                    problems.append(f"Device.{k}: שלי={str(mine['Device'].get(k))[:60]} שלהם={str(v.get(k))[:60]}")
            strip = lambda c: {k: x for k, x in c.items() if k != "Id-"}
            rc = [strip(c) for c in real["Commands"] if not c.get("IsLearned")]
            mc = [strip(c) for c in mine["Commands"]]
            if rc != mc:
                rn, mn = {c["Name"]: c for c in rc}, {c["Name"]: c for c in mc}
                problems.append(f"Commands: רק בשלט={sorted(set(rn) - set(mn))[:8]} רק בקטלוג={sorted(set(mn) - set(rn))[:8]} "
                                f"שונות={[n for n in rn if n in mn and rn[n] != mn[n]][:8]}")
            pl = json.load(open(f.replace("DeviceList", "ProtocolList")))["Protocols"]
            for p in protos.values():
                have = next((q for q in pl if q["Id-"] == p["Id-"]), None)
                if have != p:
                    problems.append(f'Protocol {p["Name"]}: {"לא בשלט" if not have else "שונה"}')
            problems += feature_diffs(mine["DeviceFeatures"], real["DeviceFeatures"])
            real_map = next((m for m in maps if m.get("DeviceId-") == v["Id-"] and m["__type"] == "DeviceButtonMap"), None)
            if real_map:
                gen = build_map(mine)
                hard = lambda m: {b["ButtonKey"]: b["ButtonAction"] and b["ButtonAction"].get("CommandName")
                                  for b in m["Buttons"] if b["__type"] == "HardRemoteButton"}
                hm, hr = hard(gen), hard(real_map)
                same = sum(hm.get(k) == x for k, x in hr.items())
                problems.append(f"מפה: {same}/{len(hr)} כפתורים פיזיים זהים; שונים: "
                                f"{ {k: (hm.get(k), x) for k, x in hr.items() if hm.get(k) != x} }")
            print(f'== {v["Name"]} ({cat["model"]}): {len(problems)} הערות')
            for p in problems:
                print("   ", p)


if __name__ == "__main__":
    import sys
    if "--check" in sys.argv:
        _check()
