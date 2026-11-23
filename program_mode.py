"""מעבר של Touch שכבר עבר root_touch.py ל"מצב תכנות" (USB Ethernet + SSH ב-192.168.2.1).

/tde/enable הוא חד-פעמי: השלט נכנס למצב multi-user באתחול הבא בלבד, ואחרי `reboot`
מתוך SSH חוזר למצב רגיל (HID, ממשק השלט הרגיל). לכן כל סבב תכנות הוא:
program_mode.py → עריכה ב-SSH → reboot.

כותב לשלט רק את הדגל /tde/enable ואת /sys/reboot — לא מעלה קבצים.
שימוש:  .venv\\Scripts\\python program_mode.py
"""
import sys

from vendor.harmony_hid import ELITE_PID, HarmonyHid

sys.stdout.reconfigure(encoding="utf-8")


def main():
    hid = HarmonyHid(ELITE_PID)
    if not hid.open():
        print("לא נמצא Touch במצב רגיל ב-USB (אולי הוא כבר במצב תכנות?).")
        return 1
    try:
        info = hid.get_sysinfo()
        print("שלט:", info.get("serial_number"))
        if not hid.set_tde_enable(True):
            print("השלט לא אישר את /tde/enable — עוצר בלי לאתחל.")
            return 1
        hid.reboot()
        print("השלט מאתחל למצב תכנות.")
    finally:
        hid.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
