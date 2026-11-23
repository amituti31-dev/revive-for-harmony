"""שפת ההודעות של השרת: tr("עברית", "English").

בתשובה לדפדפן — השפה שהוא ביקש בכותרת X-Lang (Handler קורא set_lang לכל בקשה, ב-thread שלה).
בחלון הטרמינל — לפי שפת המערכת (LANG / LC_ALL, ובחלונות — שפת הממשק של Windows).
"""
import locale
import os
import sys
import threading

_local = threading.local()


def _system_lang():
    for var in ("LC_ALL", "LC_MESSAGES", "LANG", "LANGUAGE"):
        value = os.environ.get(var, "")
        if value:
            return "he" if value.lower().startswith(("he", "iw")) else "en"
    if sys.platform == "win32":
        try:
            import ctypes
            # LANGID של שפת הממשק; 0x0D = עברית
            return "he" if ctypes.windll.kernel32.GetUserDefaultUILanguage() & 0x3FF == 0x0D else "en"
        except (AttributeError, OSError):
            pass
    try:
        code = locale.getlocale()[0] or ""
    except ValueError:
        code = ""
    return "he" if code.lower().startswith(("he", "iw", "hebrew")) else "en"


DEFAULT = _system_lang()


def set_lang(lang):
    _local.lang = "en" if lang == "en" else "he" if lang == "he" else None


def lang():
    return getattr(_local, "lang", None) or DEFAULT


def tr(he, en):
    return en if lang() == "en" else he
