"""נתיבים שעובדים גם מקוד המקור וגם מתוך HarmonyTouch.exe (PyInstaller onefile).

DATA   — keys/ ו-backups/: ליד ה-exe, או תיקיית usb/ בהרצה מהמקור. ב-AppImage (לקריאה בלבד; ה-runtime שלו מגדיר
         APPIMAGE) — ~/.local/share/RevivForHarmony.
EXE_DIR — התיקייה של קובץ ההפעלה עצמו (runtime/node לצידו, גם בתוך ה-AppImage).
BUNDLE — קבצים שנארזו בתוך ה-exe (ui/): sys._MEIPASS, או usb/.
OLDER_DATA — התקנה קודמת (tar.gz) שהנתונים שלה עדיין לא הועתקו ל-DATA של ה-AppImage (app.adopt_older_data).
SSH    — ה-ssh המובנה של Windows כשקיים (לא תלוי ב-PATH / Git).
"""
import os
import pathlib
import sys

FROZEN = getattr(sys, "frozen", False)
EXE_DIR = pathlib.Path(sys.executable).parent if FROZEN else pathlib.Path(__file__).parent
APPIMAGE = os.environ.get("APPIMAGE") if FROZEN and sys.platform.startswith("linux") else None
if APPIMAGE:
    DATA = pathlib.Path(os.environ.get("XDG_DATA_HOME") or pathlib.Path.home() / ".local" / "share") / "RevivForHarmony"
    DATA.mkdir(parents=True, exist_ok=True)
else:
    DATA = EXE_DIR


def older_data():
    """ב-AppImage בלי מפתח עדיין: תיקייה של התקנה קודמת שיש בה keys/harmony_owner — ליד קובץ ה-AppImage, או
    ~/HarmonyTouch-linux (שם install.sh של ה-tar.gz מציע לפתוח). בלעדיה ה-AppImage היה יוצר מפתח חדש, ושלטי
    Touch שכבר הוכנו (סומכים על המפתח הישן) היו נראים כלא מוכנים — ונדחים ב-SSH (קרה 2026-12-11)."""
    if not APPIMAGE or (DATA / "keys" / "harmony_owner").exists():
        return None
    for d in (pathlib.Path(APPIMAGE).parent, pathlib.Path.home() / "HarmonyTouch-linux"):
        if (d / "keys" / "harmony_owner").is_file() and d.resolve() != DATA.resolve():
            return d
    return None
BUNDLE = pathlib.Path(getattr(sys, "_MEIPASS", DATA))
_WIN_SSH = pathlib.Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32" / "OpenSSH" / "ssh.exe"
SSH = str(_WIN_SSH) if _WIN_SSH.exists() else "ssh"
