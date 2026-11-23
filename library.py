"""ספריית מכשירים: כל מכשיר שקיים באחד השלטים (מגיבויים מלאים ומכל קריאה של שלט) ואפשר להעתיק לשלט אחר.

מקורות, לפי עדיפות (החדש גובר לכל serial):
- DATA/library/<serial>/      — נשמר בכל "קרא הגדרות מהשלט".
- DATA/backups/Harmony_Touch_<serial>_full_*/files/data/resources/  — גיבויים מלאים.
"""
import json
import re

from paths import DATA

LIB = DATA / "library"
SNAPSHOT_FILES = ["DeviceList.json", "MapList.json", "ProtocolList.json"]


def snapshot(serial, raw_files):
    d = LIB / serial
    d.mkdir(parents=True, exist_ok=True)
    for name in SNAPSHOT_FILES:
        (d / name).write_bytes(raw_files[name])


def _sources():
    found = {}
    for d in sorted((DATA / "backups").glob("Harmony_Touch_*_full_*/files/data/resources")):
        m = re.match(r"Harmony_Touch_(.+?)_full_", d.parents[2].name)
        if m:
            found[m.group(1)] = d  # sorted → האחרון (החדש) גובר
    if LIB.is_dir():
        for d in LIB.iterdir():
            if (d / "DeviceList.json").exists():
                found[d.name] = d
    return found


def _protocols_for(device, protocols):
    ids = {c.get("ProtocolId") for c in device["Commands"]}
    names = {c["KeyCode"].split(":")[1] for c in device["Commands"]
             if isinstance(c.get("KeyCode"), str) and c["KeyCode"].count(":") >= 2}
    return [p for p in protocols if p["Id-"] in ids or p["Name"] in names]


def devices(exclude_serial=None):
    out = []
    for serial, d in sorted(_sources().items()):
        if serial == exclude_serial:
            continue
        load = lambda n: json.loads((d / n).read_bytes())
        dl = load("DeviceList.json")["DevicesWithFeatures"]
        maps = load("MapList.json")["ButtonMaps"] or []
        protocols = load("ProtocolList.json")["Protocols"] or []
        for dev in dl:
            v = dev["Device"]
            out.append({
                "key": f'{serial}:{v["Id-"]}',
                "serial": serial,
                "id": v["Id-"],
                "name": v.get("FriendlyName") or f'{v["Manufacturer"]} {v["ParentDeviceModel"]}',
                "type": v.get("DeviceTypeDisplayName"),
                "commandCount": len(dev["Commands"]),
                "device": dev,
                "map": next((m for m in maps if m.get("DeviceId-") == v["Id-"]
                             and m["__type"] == "DeviceButtonMap"), None),
                "protocols": _protocols_for(dev, protocols),
            })
    return out
