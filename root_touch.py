"""שלב 1 של harmony-ng על Touch יחיד: מעלה Dropbear ל-/sys/dropbear, מדליק /tde/enable ומאתחל.

זו *כתיבה* לשלט. רץ רק על המספר הסידורי שהועבר ב---serial, ואחרי זה הגיבוי נעשה ב-SSH
(backup_ssh.py). לא מתקין את elite_ui ולא נוגע בקושחה. חזרה למצב מקורי: factory reset
של harmony-ng (מוחק /etc/init.d/rcS.local, /data/dropbear* וכו').

שימוש:  .venv\\Scripts\\python root_touch.py --hng <נתיב לשכפול harmony-ng> --serial <serial>
"""
import argparse
import pathlib
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
KEY = pathlib.Path(__file__).parent / "keys" / "harmony_owner"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--hng", required=True, type=pathlib.Path)
    ap.add_argument("--serial", required=True)
    args = ap.parse_args()

    sys.path.insert(0, str(args.hng))
    sys.path.insert(0, str(args.hng / "elite"))
    from tools.harmony_hid import HarmonyHid, ELITE_PID
    import setup_remote

    if not KEY.exists():
        KEY.parent.mkdir(exist_ok=True)
        subprocess.run(["ssh-keygen", "-t", "ed25519", "-f", str(KEY), "-N", "", "-C", "harmony-owner"],
                       check=True, stdout=subprocess.DEVNULL)
    pub = KEY.with_suffix(".pub").read_text().strip()

    hid = HarmonyHid(ELITE_PID)
    if not hid.open():
        print("לא נמצא Touch ב-USB.")
        return 1
    try:
        info = hid.get_sysinfo()
        print("זיהוי:", {k: info.get(k) for k in ("serial_number", "skin", "fw_ver", "arch")})
        if info.get("serial_number") != args.serial:
            print(f"המספר הסידורי הוא {info.get('serial_number')}, לא {args.serial} — עוצר בלי לכתוב.")
            return 1
        payload = setup_remote.build_payload(pub)
        print(f"מעלה Dropbear ({len(payload):,} בתים) ל-/sys/dropbear...")
        hid.write_full_file("/sys/dropbear", payload, packets_per_chunk=5,
                            progress_callback=lambda s, t: print(f"\r  {s:,}/{t:,}", end="", flush=True))
        print()
        print("/tde/enable:", "הצליח" if hid.set_tde_enable(True) else "לא אושר")
        hid.reboot()
        print("השלט מאתחל.")
    finally:
        hid.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
