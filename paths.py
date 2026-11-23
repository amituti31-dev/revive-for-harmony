"""נתיבים שעובדים גם מקוד המקור וגם מתוך HarmonyTouch.exe (PyInstaller onefile).

DATA   — keys/ ו-backups/: ליד ה-exe, או תיקיית usb/ בהרצה מהמקור.
BUNDLE — קבצים שנארזו בתוך ה-exe (ui/): sys._MEIPASS, או usb/.
SSH    — ה-ssh המובנה של Windows כשקיים (לא תלוי ב-PATH / Git).
"""
import os
import pathlib
import sys

FROZEN = getattr(sys, "frozen", False)
DATA = pathlib.Path(sys.executable).parent if FROZEN else pathlib.Path(__file__).parent
BUNDLE = pathlib.Path(getattr(sys, "_MEIPASS", DATA))
_WIN_SSH = pathlib.Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32" / "OpenSSH" / "ssh.exe"
SSH = str(_WIN_SSH) if _WIN_SSH.exists() else "ssh"
