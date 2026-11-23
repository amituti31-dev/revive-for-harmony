"""גיבוי לקריאה בלבד של שלט Harmony מסוג MyHarmony (Touch / Ultimate / 200 / 300) דרך USB.

הפרוטוקול מועתק מ-remote_mh.cpp של libconcord (Concordance, GPLv3) — רק נתיב הקריאה.
הסקריפט שולח אך ורק את סוגי ההודעות שמופיעים ב-READ_ONLY_OPS; כל ניסיון לשלוח
משהו אחר (למשל פתיחת קובץ לכתיבה 'W') נחסם לפני שהוא יוצא לשלט.

שימוש:  .venv\\Scripts\\python backup.py
"""
import datetime
import hashlib
import json
import pathlib
import sys

import hid

sys.stdout.reconfigure(encoding="utf-8")

VID = 0x046D
MH_PIDS = {0xC124: "Harmony 300", 0xC125: "Harmony 200", 0xC12B: "Harmony Touch/Ultimate"}
PKT = 64
DATA = 62
TIMEOUT_MS = 5000

# byte[1] של כל הודעה יוצאת שמותרת: handshake, פתיחת קובץ לקריאה, ack, איפוס sequence.
READ_ONLY_OPS = {0x00, 0xFF, 0x01, 0x04, 0x07}

# /sys/sysinfo ו-/cfg/properties מאומתים ב-libconcord; /cfg/usercfg קיים רק בחלק מה-archs
# (libconcord מדלג עליו ב-arch 17). השאר ניחושים — השלט פשוט מסרב לקובץ שלא קיים.
CANDIDATE_FILES = [
    "/sys/sysinfo",
    "/cfg/usercfg",
    "/cfg/properties",
    "/sys/time",
    "/sys/wifi/networks",
    "/cfg/config",
    "/cfg/system",
    "/cfg/sysdata",
    "/cfg/favorites",
    "/cfg/images",
]


class Refused(Exception):
    pass


class Remote:
    def __init__(self, dev):
        self.dev = dev

    def write(self, msg):
        if msg[1] not in READ_ONLY_OPS or (msg[1] == 0x01 and b"\x80W\x00" in bytes(msg)):
            raise RuntimeError(f"נחסמה הודעה שאינה קריאה: {bytes(msg[:8]).hex()}")
        buf = bytes(msg) + bytes(PKT - len(msg))
        if self.dev.write(b"\x00" + buf) < 0:
            raise IOError("כתיבה ל-USB נכשלה")

    def read(self, timeout=TIMEOUT_MS):
        r = self.dev.read(PKT, timeout)
        if not r:
            raise TimeoutError("השלט לא ענה בזמן")
        return r

    def handshake(self):
        for _ in range(5):
            self.write([0xFF, 0x00, 0x00, 0x01, 0x01])
        self.write([0xFF, 0xFF, 0x01, 0x01, 0x01, 0x66])
        self.read()
        self.write([0xFF, 0x00, 0x02])
        self.read()

    def read_file(self, name, start_seq):
        seq = [start_seq]

        def next_seq():
            s = seq[0]
            seq[0] = 0 if s >= 0x3F else s + 1
            return s

        self.write([0xFF, 0x01, next_seq(), 0x02, 0x80, *name.encode(), 0x00, 0x80, ord("R"), 0x00])
        rsp = self.read()
        if rsp[3] < 2:
            raise Refused(f"0x{rsp[5]:02x}")
        param = rsp[5]
        data_len = (rsp[7] << 24) | (rsp[8] << 16) | (rsp[9] << 8) | rsp[10]
        pkts = -(-data_len // DATA) + 1  # "always one more than the actual count"
        ack = [0xFF, 0x04, next_seq(), 0x02, 0x01, param, 0x01, min(pkts, 0x33)]
        self.write(ack)
        exp = self.read()[2] & 0x3F
        out = bytearray()
        count = 0
        while pkts > 1:
            p = self.read()
            exp = 0 if exp >= 0x3F else exp + 1
            if p[0] & 0x3F != exp:
                raise IOError(f"חבילה אבדה ב-{name} (ציפיתי {exp}, קיבלתי {p[0] & 0x3F})")
            n = p[1] & 0x3F
            out += bytes(p[2:2 + n])
            count += 1
            pkts -= 1
            if pkts > 1 and count == 50:
                ack[2] = next_seq()
                ack[7] = min(pkts, 0x33)
                self.write(ack)
                exp = self.read()[2] & 0x3F
                count = 0
            print(f"\r  {name}: {len(out):,}/{data_len:,} בתים", end="", flush=True)
        print()
        self.write([0xFF, 0x07, next_seq(), 0x01, 0x01, param])
        self.read()
        if len(out) != data_len:
            raise IOError(f"{name}: התקבלו {len(out)} בתים במקום {data_len}")
        return bytes(out)


def parse_sysinfo(text):
    info = {}
    for line in text.splitlines():
        if " " in line:
            k, v = line.split(" ", 1)
            info[k.strip()] = v.strip()
    return info


def main():
    devs = [d for d in hid.enumerate(VID) if d["product_id"] in MH_PIDS]
    if not devs:
        print("לא נמצא שלט Harmony מחובר ב-USB (מסוג Touch/Ultimate/200/300).")
        return 1
    d = devs[0]
    print(f"נמצא: {MH_PIDS[d['product_id']]} (PID 0x{d['product_id']:04X})")

    dev = hid.device()
    dev.open_path(d["path"])
    r = Remote(dev)
    try:
        r.handshake()
        files = {}
        sysinfo = r.read_file("/sys/sysinfo", 0x03)
        files["/sys/sysinfo"] = sysinfo
        info = parse_sysinfo(sysinfo.split(b"\x00")[0].decode("latin-1"))
        print("זיהוי:", ", ".join(f"{k}={info[k]}" for k in ("arch", "skin", "fw_ver", "hw_ver") if k in info))

        refused = {}
        for name in CANDIDATE_FILES[1:]:
            try:
                files[name] = r.read_file(name, 0x00)
            except Refused as e:
                refused[name] = str(e)
                print(f"  {name}: לא קיים / השלט סירב ({e})")
    finally:
        dev.close()

    serial = info.get("serial_number", "unknown").replace("/", "_")
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out_dir = pathlib.Path(__file__).parent / "backups" / f"{MH_PIDS[d['product_id']].split('/')[0].replace(' ', '_')}_{serial}_{stamp}"
    out_dir.mkdir(parents=True)
    manifest = {"pid": f"0x{d['product_id']:04X}", "sysinfo": info, "refused": refused, "files": {}}
    for name, data in files.items():
        p = out_dir / (name.strip("/").replace("/", "__") + ".bin")
        p.write_bytes(data)
        manifest["files"][name] = {"file": p.name, "size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nהגיבוי נשמר ב: {out_dir}")
    for name, m in manifest["files"].items():
        print(f"  {name}: {m['size']:,} בתים")
    return 0


if __name__ == "__main__":
    sys.exit(main())
