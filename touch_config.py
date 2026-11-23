"""מודל עריכה מעל קבצי ההגדרות של ה-Touch (/data/resources/*.json).

מבנה (נבדק מול fw 4.15.330):
- DeviceList.DevicesWithFeatures[].Device / .Commands[] (Name, FunctionId-, KeyCode "G:<protocol>:(0x..)...").
- ActivityList.Activities[] (Name, Id-, Roles[] — אילו מכשירים בפעילות).
- MapList.ButtonMaps[]: DeviceButtonMap (DeviceId-) או ActivityButtonMap (ActivityId-), עם Buttons[]:
  HardRemoteButton (ButtonKey), SoftRemoteButton (TextOnRemote, MenuItem), GestureRemoteButton (ButtonKey).
  ButtonAction / ButtonLongPressAction = ButtonCommandAction {DeviceId-, FunctionId-, CommandName, EventType 1/2}.

שדות מזהה מספריים מופיעים עם "-" בסוף ("FunctionId-": 195), וכשהם ריקים — בלי ("FunctionId": null).

dump() משחזר את הפורמט של השלט בייט-לבייט (JSON דחוס, ASCII, "/" מוסלש) — נבדק על כל הקבצים.
"""
import copy
import json

import touch_activity
from i18n import tr

ACTION_FIELDS = {"press": ("ButtonAction", 1), "long": ("ButtonLongPressAction", 2)}


def check_name(name):
    """הגופנים של ה-Touch (Helvetica Neue / Museo Sans ב-/opt/luadraws/fonts) הם לטינית + קירילית בלבד —
    אין בהם עברית, ושם בעברית יוצג בשלט כריבועים."""
    name = (name or "").strip()
    if not name:
        raise ValueError(tr("שם ריק", "The name is empty"))
    if any(0x590 <= ord(ch) <= 0x5FF for ch in name):
        raise ValueError(tr("ה-Touch לא יודע להציג עברית (אין אותיות עבריות בגופנים שלו). כתוב את השם באנגלית.",
                            "The Touch cannot show Hebrew (its fonts have no Hebrew letters). Write the name in English."))
    if any(ord(ch) > 0x24F and not 0x400 <= ord(ch) <= 0x4FF for ch in name):
        raise ValueError(tr("יש בשם תו שה-Touch לא יודע להציג. השתמש באותיות אנגליות, ספרות וסימנים רגילים.",
                            "The name has a character the Touch cannot show. Use English letters, digits and ordinary signs."))
    return name


def _map_key(m):
    """זהות של מפת כפתורים — מי שהיא שלו, לא המקום שלה ברשימה (הסרה מזיזה מקומות)."""
    return (m["__type"], m.get("DeviceId-") or m.get("ActivityId-"))


def _reindex_soft(m):
    """אחרי שכפתור מסך נמחק: IndexInMenu רציף מחדש בכל תפריט/קבוצה, באותו סדר."""
    nxt = {}
    for b in m["Buttons"]:
        item = b.get("MenuItem")
        if b["__type"] == "SoftRemoteButton" and item:
            key = (item.get("MenuName"), b.get("FunctionGroupType"))
            if b.get("FunctionGroupType") == 2:  # numpad: המקום קבוע לפי הספרה
                continue
            item["IndexInMenu"] = nxt.get(key, 0)
            nxt[key] = item["IndexInMenu"] + 1


def load(raw):
    return json.loads(raw)


def dump(obj):
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=True).replace("/", "\\/").encode()


class TouchConfig:
    def __init__(self, raw_files):
        self.raw = dict(raw_files)
        self.orig = {n: load(b) for n, b in raw_files.items()}
        self.data = copy.deepcopy(self.orig)

    # --- קריאה ---
    def _devices(self):
        return self.data["DeviceList.json"]["DevicesWithFeatures"]

    def _activities(self):
        return self.data["ActivityList.json"]["Activities"]

    def _maps(self):
        return self.data["MapList.json"]["ButtonMaps"] or []

    def device_name(self, dev_id):
        for d in self._devices():
            v = d["Device"]
            if v["Id-"] == dev_id:
                # מה שהשלט עצמו מציג: userconfigreader.lua קורא את Name כתווית של המכשיר
                return v.get("Name") or v.get("FriendlyName") or f'{v["Manufacturer"]} {v["ParentDeviceModel"]}'
        return tr(f"מכשיר {dev_id}", f"Device {dev_id}")

    def model(self):
        devices = [{
            "id": d["Device"]["Id-"],
            "name": self.device_name(d["Device"]["Id-"]),
            "type": d["Device"].get("DeviceTypeDisplayName"),
            "model": f'{d["Device"].get("Manufacturer", "")} {d["Device"].get("Model", "")}'.strip(),
            "commands": [{"name": c["Name"], "learned": bool(c.get("IsLearned"))} for c in d["Commands"]],
            "inputs": touch_activity._inputs(d),
        } for d in self._devices()]
        activities = [{"id": a["Id-"], "name": a["Name"],
                       "devices": sorted({r["DeviceId-"] for r in a.get("Roles") or []})}
                      for a in self._activities()]
        maps = []
        orig_maps = {_map_key(m): m for m in self.orig["MapList.json"]["ButtonMaps"] or []}
        for i, bm in enumerate(self._maps()):
            orig = orig_maps.get(_map_key(bm))
            if bm["__type"] == "ActivityButtonMap":
                owner = ("activity", bm["ActivityId-"],
                         next((a["Name"] for a in self._activities() if a["Id-"] == bm["ActivityId-"]), "?"))
            else:
                owner = ("device", bm["DeviceId-"], self.device_name(bm["DeviceId-"]))
            buttons = [{**self._button(b),
                        "changed": orig is None or j >= len(orig["Buttons"]) or b != orig["Buttons"][j]}
                       for j, b in enumerate(bm["Buttons"])]
            maps.append({"index": i, "kind": owner[0], "ownerId": owner[1], "ownerName": owner[2],
                         "buttons": buttons})
        return {"devices": devices, "activities": activities, "maps": maps}

    def _button(self, b):
        kind = {"HardRemoteButton": "hard", "SoftRemoteButton": "soft",
                "GestureRemoteButton": "gesture"}.get(b["__type"], b["__type"])
        label = b.get("ButtonKey") or b.get("TextOnRemote") or "?"
        out = {"kind": kind, "label": label}
        for which, (field, _) in ACTION_FIELDS.items():
            a = b.get(field)
            if a and a.get("__type") == "ButtonCommandAction":
                out[which] = {"deviceId": a["DeviceId-"], "command": a["CommandName"]}
            elif a:
                out[which] = {"other": a.get("__type")}
            else:
                out[which] = None
        return out

    # --- עריכה ---
    def rename_activity(self, activity_id, name):
        name = check_name(name)
        for a in self._activities():
            if a["Id-"] == activity_id:
                a["Name"] = name
                return
        raise KeyError(tr("פעילות לא נמצאה", "Activity not found"))

    def set_button(self, map_index, button_index, which, device_id=None, command=None):
        field, event_type = ACTION_FIELDS[which]
        button = self._maps()[map_index]["Buttons"][button_index]
        if device_id is None:
            if which == "press":
                raise ValueError(tr("ללחיצה רגילה חייבת להיות פקודה", "A press must have a command"))
            button[field] = None
            return
        cmd = next((c for d in self._devices() if d["Device"]["Id-"] == device_id
                    for c in d["Commands"] if c["Name"] == command), None)
        if not cmd:
            raise KeyError(tr("הפקודה לא קיימת במכשיר", "The device has no such command"))
        old = button.get(field) or {}
        fid = ("FunctionId-", cmd["FunctionId-"]) if "FunctionId-" in cmd else ("FunctionId", None)
        # שומר את סדר השדות כמו בקבצים של Logitech
        button[field] = {"DeviceId-": device_id, "__type": "ButtonCommandAction",
                         fid[0]: fid[1], "Order": old.get("Order", 0),
                         "CommandName": cmd["Name"], "EventType": event_type, "Id": old.get("Id", 0)}

    def add_device(self, entry):
        """מעתיק מכשיר מהספרייה (library.devices()) — המכשיר, הפרוטוקולים שחסרים, מפת הכפתורים
        שלו (עם מזהי השלט הזה) והמקום שלו ברשימת המכשירים במסך."""
        dev = copy.deepcopy(entry["device"])
        dev_id = dev["Device"]["Id-"]
        if not dev["Commands"]:
            raise ValueError(tr("למכשיר הזה אין קודי IR (הוא נשלט דרך ה-Hub), אז השלט לא יוכל לשלוט בו",
                                 "This device has no IR codes (it is controlled through the Hub), so the remote cannot control it"))
        if any(d["Device"]["Id-"] == dev_id for d in self._devices()):
            raise ValueError(tr("המכשיר הזה כבר נמצא בשלט", "This device is already on the remote"))
        self._devices().append(dev)
        protocols = self.data["ProtocolList.json"]["Protocols"]
        have = {p["Id-"] for p in protocols}
        protocols.extend(copy.deepcopy(p) for p in entry["protocols"] if p["Id-"] not in have)
        if entry["map"]:
            m = copy.deepcopy(entry["map"])
            ref = next(iter(self._maps()), {})
            for k in ("RemoteId-", "SurfaceId-", "ButtonMapSurfaceId-"):
                if k in ref:
                    m[k] = ref[k]
            if self.data["MapList.json"]["ButtonMaps"] is None:
                self.data["MapList.json"]["ButtonMaps"] = []
            self.data["MapList.json"]["ButtonMaps"].append(m)
        self.data["OrderedDeviceList.json"].append(dev_id)
        return dev_id

    def add_activity(self, name, device_ids, display_id, main_id, volume_id, inputs):
        """פעילות חדשה (touch_activity) — רשומה ב-ActivityList ומפת כפתורים עם מזהי השלט הזה."""
        activity, m = touch_activity.build(self.data, check_name(name), device_ids, display_id, main_id, volume_id, inputs)
        ref = next(iter(self._maps()), {})
        for k in ("RemoteId-", "SurfaceId-", "ButtonMapSurfaceId-"):
            if k in ref:
                m[k] = ref[k]
        self._activities().append(activity)
        if self.data["MapList.json"]["ButtonMaps"] is None:
            self.data["MapList.json"]["ButtonMaps"] = []
        self.data["MapList.json"]["ButtonMaps"].append(m)
        return activity["Id-"]

    def remove_device(self, dev_id):
        """מסיר מכשיר: מהרשימה, ממסך Devices, את מפת הכפתורים שלו, ומכל פעילות — כפתור שהפעיל אותו נשאר
        בלי פעולה (נמחק מהמפה), ופעילות שנשארת בלי אף מכשיר נמחקת. פרוטוקולים שאף מכשיר לא צריך — נמחקים.
        מחזיר את שמות הפעילויות שנמחקו."""
        devices = self._devices()
        if not any(d["Device"]["Id-"] == dev_id for d in devices):
            raise KeyError(tr("מכשיר לא נמצא", "Device not found"))
        gone = next(d for d in devices if d["Device"]["Id-"] == dev_id)
        devices[:] = [d for d in devices if d["Device"]["Id-"] != dev_id]
        self.data["OrderedDeviceList.json"][:] = [i for i in self.data["OrderedDeviceList.json"] if i != dev_id]
        uses = lambda a: isinstance(a, dict) and a.get("DeviceId-") == dev_id
        removed = []
        for a in list(self._activities()):
            a["Roles"] = [r for r in a.get("Roles") or [] if r.get("DeviceId-") != dev_id]
            for k in ("EnterActions", "LeaveActions"):
                if a.get(k):
                    a[k] = [x for x in a[k] if not uses(x)]
            if not a["Roles"]:
                removed.append(a["Name"])
                self.remove_activity(a["Id-"])
        maps = self.data["MapList.json"]["ButtonMaps"] or []
        maps[:] = [m for m in maps if not (m["__type"] == "DeviceButtonMap" and m.get("DeviceId-") == dev_id)]
        for m in maps:
            for seq in m.get("Sequences") or []:
                if seq.get("Actions"):
                    seq["Actions"] = [x for x in seq["Actions"] if not uses(x)]
            kept = []
            for b in m["Buttons"]:
                if uses(b.get("ButtonAction")):
                    continue
                for k in ("ButtonLongPressAction", "ButtonDoublePressAction"):
                    if uses(b.get(k)):
                        b[k] = None
                kept.append(b)
            if len(kept) != len(m["Buttons"]):
                m["Buttons"] = kept
                _reindex_soft(m)
        # רק פרוטוקולים של המכשיר שהוסר, ורק אם אף מכשיר אחר לא מפנה אליהם — לא במספר ולא בשם שב-KeyCode
        # (פרוטוקול כמו "FireTV BT 16 Bit" לא מוזכר ב-ProtocolId של אף פקודה, ואסור לגעת בו)
        ids_of = lambda devs: {c.get("ProtocolId") for d in devs for c in d["Commands"]}
        names_of = lambda devs: {c["KeyCode"].split(":")[1] for d in devs for c in d["Commands"]
                                 if isinstance(c.get("KeyCode"), str) and c["KeyCode"].count(":") >= 2}
        still_ids, still_names = ids_of(self._devices()), names_of(self._devices())
        mine_ids, mine_names = ids_of([gone]), names_of([gone])
        protocols = self.data["ProtocolList.json"]["Protocols"]
        protocols[:] = [p for p in protocols
                        if not ((p["Id-"] in mine_ids or p["Name"] in mine_names)
                                and p["Id-"] not in still_ids and p["Name"] not in still_names)]
        return removed

    def remove_activity(self, activity_id):
        acts = self._activities()
        if not any(a["Id-"] == activity_id for a in acts):
            raise KeyError(tr("פעילות לא נמצאה", "Activity not found"))
        acts[:] = [a for a in acts if a["Id-"] != activity_id]
        maps = self.data["MapList.json"]["ButtonMaps"] or []
        maps[:] = [m for m in maps if not (m["__type"] == "ActivityButtonMap" and m.get("ActivityId-") == activity_id)]
        for m in maps:  # כפתור שמפעיל את הפעילות (ButtonActivityAction) מכל מפה אחרת
            m["Buttons"] = [b for b in m["Buttons"] if (b.get("ButtonAction") or {}).get("ActivityId-") != activity_id]

    # --- שמירה ---
    def changed_files(self):
        return {n: dump(self.data[n]) for n in self.data if self.data[n] != self.orig[n]}

    def changes(self):
        """רשימת שינויים קריאה לבני אדם, מול מה שנקרא מהשלט."""
        out = []
        old_devs = {d["Device"]["Id-"] for d in self.orig["DeviceList.json"]["DevicesWithFeatures"]}
        for d in self._devices():
            if d["Device"]["Id-"] not in old_devs:
                out.append(tr(f'נוסף מכשיר: {self.device_name(d["Device"]["Id-"])}', f'device added: {self.device_name(d["Device"]["Id-"])}'))
        now_devs = {d["Device"]["Id-"] for d in self._devices()}
        for d in self.orig["DeviceList.json"]["DevicesWithFeatures"]:
            if d["Device"]["Id-"] not in now_devs:
                v = d["Device"]
                name = v.get("FriendlyName") or v.get("Name") or v["Model"]
                out.append(tr(f'הוסר מכשיר: {name}', f'device removed: {name}'))
        old_acts = {a["Id-"]: a for a in self.orig["ActivityList.json"]["Activities"]}
        now_acts = {a["Id-"] for a in self._activities()}
        for a in self.orig["ActivityList.json"]["Activities"]:
            if a["Id-"] not in now_acts:
                out.append(tr(f'הוסרה פעילות: {a["Name"]}', f'activity removed: {a["Name"]}'))
        for a in self._activities():
            if a["Id-"] not in old_acts:
                out.append(tr(f'נוספה פעילות: {a["Name"]}', f'activity added: {a["Name"]}'))
            elif old_acts[a["Id-"]]["Name"] != a["Name"]:
                out.append(tr(f'שם פעילות: "{old_acts[a["Id-"]]["Name"]}" ← "{a["Name"]}"', f'activity renamed: "{old_acts[a["Id-"]]["Name"]}" → "{a["Name"]}"'))
        old_maps = {_map_key(m): m for m in self.orig["MapList.json"]["ButtonMaps"] or []}
        new_model = self.model()["maps"]
        for i, nm in enumerate(self._maps()):
            om = old_maps.get(_map_key(nm))
            if om is None:
                continue
            if len(om["Buttons"]) != len(nm["Buttons"]):
                gone = len(om["Buttons"]) - len(nm["Buttons"])
                out.append(tr(f'{new_model[i]["ownerName"]}: {gone} כפתורים נשארו בלי פעולה', f'{new_model[i]["ownerName"]}: {gone} buttons left with no action'))
                continue
            for j, (ob, nb) in enumerate(zip(om["Buttons"], nm["Buttons"])):
                for which, (field, _) in ACTION_FIELDS.items():
                    if ob.get(field) != nb.get(field):
                        m = new_model[i]
                        b = m["buttons"][j]
                        new = nb.get(field)
                        desc = f'{self.device_name(new["DeviceId-"])} / {new["CommandName"]}' if new else tr("ללא", "none")
                        kind = tr("לחיצה ארוכה", "long press") if which == "long" else tr("לחיצה", "press")
                        out.append(tr(f'{m["ownerName"]}: כפתור {b["label"]} ({kind}) ← {desc}', f'{m["ownerName"]}: button {b["label"]} ({kind}) → {desc}'))
        return out

    def commit(self):
        """אחרי כתיבה מוצלחת לשלט — מה שנכתב הופך לבסיס החדש."""
        for n, b in self.changed_files().items():
            self.raw[n] = b
        self.orig = copy.deepcopy(self.data)
