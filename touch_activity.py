"""פעילות חדשה ב-Touch: רשומה ב-ActivityList ו-ActivityButtonMap ב-MapList.

מבנה (נבדק מול הגיבויים, fw 4.15.330):
- Activity.Roles[]: תפקיד לכל מכשיר, עם PowerOnOrder/PowerOffOrder ו-SelectedInput {Name, Id-, ChannelNumber}.
  כמו אצל Logitech, מכשיר שעושה כמה דברים מופיע בכמה תפקידים (Display + ChannelChanging על אותה טלוויזיה).
  המנוע (userconfigreader.lua) קורא מהתפקיד רק DeviceId-/PowerOnOrder/PowerOffOrder/SelectedInput/ChannelNumber/
  NextDevicePowerOnDelay; את __type הוא בודק רק ל-SmartTVActivityRole.
- הכפתורים: ווליום (פיזי + החלקה למעלה/למטה + Mute) ← מכשיר הווליום; כל השאר ← המכשיר הראשי, ואם אין לו
  פקודה מתאימה — המסך. במסך הפעילות: Home ואז שאר הפקודות של המכשיר הראשי; ספרות בקבוצה 2 (numpad).
**לא נבדק מול שלט אמיתי.**
"""
import time

from touch_catalogue import HARD, LONG_SAME, NO_CHANNELS, NUMPAD, _action, _ids
from i18n import tr

VOLUME = {"VolumeUp": "VolumeUp", "VolumeDown": "VolumeDown", "VolumeMute": "Mute"}
GESTURES = [("SwipeUp", "volume", "VolumeUp"), ("SwipeDown", "volume", "VolumeDown"),
            ("SwipeLeft", "main", "Rewind"), ("SwipeRight", "main", "FastForward"), ("Tap", "main", "Play")]


def _inputs(dev):
    f = next((x for x in dev["DeviceFeatures"] if x["__type"] == "InputFeature"), None)
    return [i["InputName"] for i in sorted((f or {}).get("Inputs") or [], key=lambda i: i["InputOrder"])]


def build(data, name, device_ids, display_id, main_id, volume_id, inputs):
    """מחזיר (activity, button_map). inputs = {device_id: שם כניסה}."""
    name = (name or "").strip()
    if not name:
        raise ValueError(tr("צריך שם לפעילות", "The activity needs a name"))
    activities = data["ActivityList.json"]["Activities"]
    if any(a["Name"] == name for a in activities):
        raise ValueError(tr(f'כבר יש פעילות בשם "{name}"', f'There is already an activity called "{name}"'))
    devs = {d["Device"]["Id-"]: d for d in data["DeviceList.json"]["DevicesWithFeatures"]}
    device_ids = list(dict.fromkeys(device_ids))
    if not device_ids:
        raise ValueError(tr("צריך לבחור לפחות מכשיר אחד", "Choose at least one device"))
    for i in device_ids:
        if i not in devs:
            raise KeyError(tr(f"מכשיר {i} לא בשלט", f"Device {i} is not on the remote"))
    for what, i in ((tr("המסך", "The screen"), display_id), (tr("המכשיר הראשי", "The main device"), main_id),
                    (tr("מכשיר הווליום", "The volume device"), volume_id)):
        if i is not None and i not in device_ids:
            raise ValueError(tr(f"{what} חייב להיות אחד מהמכשירים שבפעילות", f"{what} must be one of the activity's devices"))
    if main_id is None:
        raise ValueError(tr("צריך לבחור מכשיר ראשי", "Choose a main device"))
    for i, inp in (inputs or {}).items():
        if inp and inp not in _inputs(devs[i]):
            raise ValueError(tr(f'לא קיימת כניסה "{inp}" ב-{devs[i]["Device"]["Name"]}', f'{devs[i]["Device"]["Name"]} has no input "{inp}"'))

    taken = _ids(data)
    start = max(taken | {80000000}) + 1  # בשלט ריק (touch_blank) עדיין אין מזהים
    next_id = iter(range(start, start + 1000))
    act_id = next(next_id)
    order = {i: n for n, i in enumerate(device_ids, 1)}

    def role(kind, dev_id):
        inp = (inputs or {}).get(dev_id)
        return {"DeviceId-": dev_id, "__type": kind, "Id-": next(next_id),
                "SelectedInput": {"ChannelNumber": None, "Id-": next(next_id), "Name": inp} if inp else None,
                "PowerOnOrder": order[dev_id], "NextDevicePowerOnDelay": None, "PowerOffOrder": order[dev_id]}

    roles = []
    if display_id is not None:
        roles.append(role("DisplayActivityRole", display_id))
    main_cmds = {c["Name"] for c in devs[main_id]["Commands"]}
    roles.append(role("ChannelChangingActivityRole" if "ChannelUp" in main_cmds else "PassThroughActivityRole", main_id))
    if volume_id is not None:
        roles.append(role("VolumeActivityRole", volume_id))
    for i in device_ids:
        if i not in (display_id, main_id, volume_id):
            roles.append(role("PassThroughActivityRole", i))

    ref = activities[0] if activities else {}
    activity = {"DefaultStationName": None, "IsTuningDefault": False, "AccountId-": ref.get("AccountId-", (data.get("Context.json") or {}).get("AccountId-")),
                "Alternatives": None, "Zones": None, "EnterActions": [], "IsDefault": False, "Type": 5,
                "BaseImageUri": ref.get("BaseImageUri"), "SuggestedDisplay": "Custom", "ActivityGroup": 0,
                "IsMultiZone": False, "DefaultStation": None, "Name": name,
                "DateCreated": f"/Date({int(time.time() * 1000)}+0000)/", "ActivityDisplayName": None,
                "StartScreen": "Commands", "ImageKey": None, "State": 0, "LeaveActions": [],
                "ActivityOrder": max([a.get("ActivityOrder", 0) for a in activities] or [-1]) + 1,
                "DefaultChannel": None, "Roles": roles, "DateModified": None, "Id-": act_id, "Icon": None}
    return activity, _button_map(act_id, next(next_id), devs, main_id, display_id, volume_id)


def _button_map(act_id, map_id, devs, main_id, display_id, volume_id):
    cmds = {i: {c["Name"]: c for c in d["Commands"]} for i, d in devs.items()}
    main, display = cmds[main_id], cmds.get(display_id, {})

    def pick(names, *sources):
        for dev_id, table in sources:
            for n in names:
                if n in table:
                    return dev_id, table[n]
        return None

    def btn(kind, key, hit, long=None, double=None):
        return {"ButtonKey": key, "__type": kind,
                "ButtonLongPressAction": long and _action(long[0], long[1], 2),
                "ButtonState": 0, "FunctionGroupType": 0,
                "ButtonDoublePressAction": double and _action(double[0], double[1], 3),
                "ButtonAction": _action(hit[0], hit[1], 1), "ButtonId": 0}

    buttons, used = [], set()
    vol = cmds.get(volume_id, {})
    for key, names in HARD:
        if key in VOLUME:
            hit = pick([VOLUME[key]], (volume_id, vol))
        else:
            if "ChannelUp" not in main:
                names = names + NO_CHANNELS.get(key, [])
            hit = pick(names, (main_id, main), (display_id, display))
        if not hit:
            continue
        if hit[0] == main_id:
            used.add(hit[1]["Name"])
        buttons.append(btn("HardRemoteButton", key, hit, long=hit if key in LONG_SAME else None))
    for key, who, name in GESTURES:
        hit = pick([name], (volume_id, vol)) if who == "volume" else pick([name], (main_id, main))
        if not hit:
            continue
        if key == "Tap":
            mute = pick(["Mute"], (volume_id, vol))
            pause = pick(["Pause"], (main_id, main))
            buttons.append(btn("GestureRemoteButton", key, hit, long=mute, double=pause))
        else:
            buttons.append(btn("GestureRemoteButton", key, hit))

    menu = f"Activity.{act_id}"

    def soft(text, cmd, group, index):
        return {"FunctionGroupType": group, "ButtonImageKey": None, "ImageId": None,
                "MenuItem": {"IndexInMenu": index, "MenuName": menu}, "TextOnRemote": text, "ButtonState": 0,
                "ButtonLongPressAction": None, "ButtonDoublePressAction": None, "__type": "SoftRemoteButton",
                "ButtonImagePath": None, "ButtonAction": _action(main_id, cmd, 1), "ButtonId": 0}
    screen = [main["Home"]] if "Home" in main else []
    skip = {"Home", "PowerToggle", "PowerOn", "PowerOff"} | set(NUMPAD) | used
    screen += [c for c in devs[main_id]["Commands"] if c["Name"] not in skip]
    soft_buttons = [soft(c["Name"], c, 0, i) for i, c in enumerate(screen)]
    soft_buttons += [soft("NumberPlus" if d == "." else d, main[d], 2, NUMPAD.index(d)) for d in NUMPAD if d in main]
    return {"ButtonMapId-": map_id, "ActivityId-": act_id, "ButtonMapSurfaceId-": None, "__type": "ActivityButtonMap",
            "RemoteId-": None, "ButtonMapIdentifier": f"16417Activity{act_id}", "DateModified": None,
            "Sequences": [], "SurfaceId-": None, "Buttons": soft_buttons + buttons}
