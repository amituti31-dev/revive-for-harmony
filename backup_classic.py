"""גיבוי מלא, קריאה בלבד, של שלט Harmony "קלאסי" (650/700 וכו', arch 14) דרך USB HID.

הפרוטוקול מועתק מ-remote.cpp/remote_info.h של libconcord (Concordance, GPLv3): GET_VERSION
(0x10) ו-READ_FLASH (0x55) בלבד — כל פקודה אחרת נחסמת לפני שהיא יוצאת לשלט.
קורא את כל ה-flash (לפי גודל ה-flash שהשלט מדווח), את אזור ה-serial, ושומר בנפרד את
ההגדרות (מ-config_base ועד end_vector).

שימוש:  .venv\\Scripts\\python backup_classic.py
"""
import datetime
import hashlib
import json
import pathlib
import sys

import hid

sys.stdout.reconfigure(encoding="utf-8")

VID = 0x046D
ALLOWED = {0x10, 0x55}
# libconcord remote_info.h — רק מה שאומת מול השלט הזה
ARCH = {14: dict(name="700/650", serial_address=0xFFF400, flash_base=0x000000,
                 config_base=0x030000, cookie=0x4D505347, cookie_size=4, end_vector=4)}
# libconcord רושם 4096 ל-EON F16, אבל השבב 16Mbit והשלט לא עונה מעל 0x200000 (נבדק על 650)
FLASH = {(0x15, 0x1C): (2048, "EON F16-100HIP")}
SERIAL_SIZE = 48
CHUNK = 1022
DLX = [0, 0, 1, 2, 3, 4, 5, 6, 14, 30, 62, 0, 0, 0, 0, 0]  # אורך מטען לפי ה-nibble התחתון


class Remote:
    def __init__(self, dev):
        self.dev = dev

    def write(self, msg):
        if msg[0] not in ALLOWED:
            raise RuntimeError(f"נחסמה פקודה שאינה קריאה: 0x{msg[0]:02x}")
        if self.dev.write(b"\x00" + bytes(msg) + bytes(64 - len(msg))) < 0:
            raise IOError("כתיבה ל-USB נכשלה")

    def read(self, timeout=5000):
        r = self.dev.read(68, timeout)
        if not r:
            raise TimeoutError("השלט לא ענה בזמן")
        return r

    def identity(self):
        for _ in range(3):  # הבקשה הראשונה אחרי פתיחה לפעמים לא נענית
            self.write([0x10])
            try:
                r = self.read(2000)
                break
            except TimeoutError:
                continue
        else:
            raise TimeoutError("השלט לא ענה ל-GET_VERSION")
        n = r[0] & 0x0F
        if r[0] & 0xF0 != 0x20 or n not in (5, 7, 8):
            raise IOError(f"תשובת זיהוי לא צפויה: {bytes(r[:8]).hex()}")
        arch = 2 if n < 6 else r[5] >> 4
        return dict(fw=f"{r[1] >> 4}.{r[1] & 15}", hw=f"{r[2] >> 4}.{r[2] & 15}",
                    flash_id=r[3], flash_mfg=r[4], arch=arch,
                    fw_type=0 if n < 6 else r[5] & 15, skin=2 if n < 6 else r[6],
                    protocol=0 if n < 7 else (r[7] if n < 8 else arch))

    def read_flash(self, addr, length, progress=None):
        out = bytearray()
        end = addr + length
        while addr < end:
            chunk = min(CHUNK, end - addr)
            self.write([0x55, addr >> 16 & 0xFF, addr >> 8 & 0xFF, addr & 0xFF, chunk >> 8, chunk & 0xFF])
            seq = 1
            while True:
                r = self.read()
                kind = r[0] & 0xF0
                if kind == 0xF0:
                    break
                if kind != 0x60:
                    raise IOError(f"תשובה לא צפויה 0x{r[0]:02x} בכתובת 0x{addr:06x}")
                if r[1] != seq:
                    raise IOError(f"sequence שגוי בכתובת 0x{addr:06x}")
                seq = (seq + 0x11) & 0xFF
                n = DLX[r[0] & 0x0F]
                out += bytes(r[2:2 + n])
                addr += n
            if progress:
                progress(len(out), length)
        return bytes(out[:length])


def main():
    devs = [d for d in hid.enumerate(VID) if 0xC110 <= d["product_id"] <= 0xC14F and d["product_id"] != 0xC12B]
    if not devs:
        print("לא נמצא שלט Harmony קלאסי מחובר ב-USB.")
        return 1
    d = devs[0]
    dev = hid.device()
    dev.open_path(d["path"])
    r = Remote(dev)
    try:
        ident = r.identity()
        ident["pid"] = f"0x{d['product_id']:04X}"
        print("זיהוי:", ident)
        arch = ARCH.get(ident["arch"])
        flash = FLASH.get((ident["flash_mfg"], ident["flash_id"]))
        if not arch or not flash:
            print("arch/flash לא מוכרים — עוצר (הכלי אומת רק מול arch 14 עם EON F16-100HIP).")
            return 1
        size = flash[0] * 1024
        serial = r.read_flash(arch["serial_address"], SERIAL_SIZE)
        print(f"קורא את כל ה-flash ({size:,} בתים)...")
        image = r.read_flash(arch["flash_base"], size,
                             lambda got, tot: print(f"\r  {got:,}/{tot:,}", end="", flush=True))
        print()
    finally:
        dev.close()

    cfg = image[arch["config_base"] - arch["flash_base"]:]
    cookie = int.from_bytes(cfg[:arch["cookie_size"]], "little")
    valid = cookie == arch["cookie"]
    used = None
    if valid:
        ev = arch["end_vector"]
        end = cfg[ev] | cfg[ev + 1] << 8 | cfg[ev + 2] << 16
        used = end - (arch["config_base"] - arch["flash_base"]) + 4

    serial_hex = serial[:16].hex()
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = pathlib.Path(__file__).parent / "backups" / f"Harmony_650_{serial_hex}_full_{stamp}"
    out.mkdir(parents=True)
    (out / "flash.bin").write_bytes(image)
    (out / "serial.bin").write_bytes(serial)
    if used:
        (out / "config.bin").write_bytes(cfg[:used])
    manifest = dict(identity=ident, flash_chip=flash[1], flash_size=size,
                    flash_sha256=hashlib.sha256(image).hexdigest(),
                    config_valid=valid, config_bytes_used=used)
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nהגיבוי נשמר ב: {out}")
    print(f"  הגדרות תקינות: {'כן' if valid else 'לא'}" + (f", {used:,} בתים" if used else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
