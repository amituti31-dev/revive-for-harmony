"""חלון משלה לתוכנה (pywebview) במקום לשונית בדפדפן. הממשק הוא אותו ממשק (ui/), מהשרת המקומי, בתוך רכיב הדפדפן
של המערכת: WebKitGTK בלינוקס, WebView2 ב-Windows, WKWebView ב-macOS. כשאין רכיב כזה — load() מחזיר את הסיבה
והתוכנה נפתחת בדפדפן כמו קודם.

לינוקס: PyGObject (gi) נבנה עבור ה-Python של התוכנה ונארז כ-data ב-gi_pkg/ (build-linux.sh) — לא דרך הניתוח של
PyInstaller, כדי שלא ייארזו GTK/GLib של מחשב הבנייה: gi טוען את GTK ו-WebKitGTK של המערכת. מאותה סיבה
LD_LIBRARY_PATH חוזר לערך המקורי (PyInstaller שם בו את _MEIPASS), כי WebKit מריץ תהליכי עזר של המערכת.
"""
import os
import sys
import threading

from i18n import tr
from paths import BUNDLE, DATA, FROZEN

TITLE = "Revive for Harmony"
_CLOSE = {"now": None}  # בזמן שהחלון פתוח: פונקציה שסוגרת אותו בלי לשאול (/api/quit)


def _prepare_linux():
    if FROZEN:
        gi_dir = BUNDLE / "gi_pkg"
        if gi_dir.is_dir() and str(gi_dir) not in sys.path:
            import gzip
            for packed in (gi_dir / "gi").glob("*.so.gz"):  # (build-linux.sh: so PyInstaller does not pack GLib)
                packed.with_suffix("").write_bytes(gzip.decompress(packed.read_bytes()))
            sys.path.insert(0, str(gi_dir))
        orig = os.environ.get("LD_LIBRARY_PATH_ORIG")
        if orig is None:
            os.environ.pop("LD_LIBRARY_PATH", None)
        else:
            os.environ["LD_LIBRARY_PATH"] = orig
    if not os.environ.get("DISPLAY") and not os.environ.get("WAYLAND_DISPLAY"):
        raise RuntimeError("no display")
    import gi
    gi.require_version("Gtk", "3.0")
    gi.require_version("Gdk", "3.0")
    from gi.repository import GLib, Gio, Gdk, Gtk  # noqa: F401 — טוען גם את ה-overrides של gi (בדיקה מלאה יותר)
    try:
        gi.require_version("WebKit2", "4.1")
    except ValueError:
        gi.require_version("WebKit2", "4.0")
    from gi.repository import WebKit2  # noqa: F401 — רק בדיקה שהוא קיים במערכת


def load():
    """(מודול webview, None) כשאפשר לפתוח חלון, אחרת (None, הסיבה)."""
    try:
        if sys.platform.startswith("linux"):
            _prepare_linux()
        import webview
        return webview, None
    except Exception as e:  # noqa: BLE001 — כל כשל כאן = אין חלון, פותחים בדפדפן
        return None, f"{type(e).__name__}: {e}"


def run(webview, url, blocker):
    """פותח את החלון וחוזר כשהוא נסגר. blocker() → None (אפשר לסגור), "busy" (התוכנה כותבת לשלט — לא לסגור)
    או "changes" (יש שינויים שלא נשמרו — לשאול). השאלה מוצגת בממשק עצמו (closeAsked ב-app.js), בשפה שלו;
    "סגור בכל זאת" שם קורא ל-/api/quit, שמפעיל את force_close."""
    state = {"force": False}
    window = webview.create_window(TITLE, url, width=1280, height=880, min_size=(760, 560), text_select=True)

    def closing():
        if state["force"]:
            return True
        reason = blocker()
        if reason is None:
            return True
        # evaluate_js מחכה לתשובה מהלולאה הראשית, שעסוקה עכשיו באירוע הזה — לכן מחוץ לה
        threading.Thread(target=lambda: window.evaluate_js(f"closeAsked('{reason}')"), daemon=True).start()
        return False

    def force_close():
        state["force"] = True
        window.destroy()

    _CLOSE["now"] = force_close
    window.events.closing += closing
    storage = DATA / "window"
    storage.mkdir(parents=True, exist_ok=True)
    webview.start(gui="gtk" if sys.platform.startswith("linux") else None,
                  private_mode=False, storage_path=str(storage))
    _CLOSE["now"] = None


def close_now():
    """"סגור בכל זאת" מהממשק. False כשאין חלון (התוכנה בדפדפן)."""
    if not _CLOSE["now"]:
        return False
    threading.Thread(target=_CLOSE["now"], daemon=True).start()
    return True


def explain_fallback(reason):
    print(tr(f"אין רכיב להצגת חלון ({reason}) — התוכנה נפתחת בדפדפן.",
             f"No component to show a window ({reason}) — the program opens in the browser."))
