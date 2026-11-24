# Revive for Harmony

Free software for programming Logitech Harmony remotes over USB, with no Logitech account and no Logitech
service. It reads the remote, lets you change it, and writes it back. Everything stays on your computer.

[עברית למטה](#עברית)

## What it does

| | Harmony 650 | Harmony Touch |
|---|---|---|
| Read and back up the remote | yes | yes |
| Change what a button sends | physical buttons | every button and gesture |
| Add a device from Logitech's device catalogue | yes, also past Logitech's limit of 8 | yes |
| Identify a device from one press on its own remote, then add it with all its buttons | yes (the Touch listens) | yes |
| Learn buttons from a device's own remote | no | yes |
| Add an activity | yes (names in the letters the remote's fonts hold) | yes |
| Remove devices and activities, several at once | yes | yes |
| Start from an empty remote after a factory reset | no | yes |

The interface is in English and Hebrew. Before every save, a copy of what the remote held goes into the
`backups` folder next to the program.

## Before you start

- **The Harmony Touch needs a one-time preparation**, which the program walks you through (about 3 minutes). It
  installs a small SSH server so the program can reach the remote's settings. That changes the remote, and is
  undone by a factory reset (Menu + Off for about 20 seconds), which also erases its settings.
- **The Harmony 650 loads new settings only after its batteries come out and go back in.** On Windows, after
  that, the 650 sometimes shows up as an unknown USB device: the `Fix 650 connection.cmd` helper fixes that.
- **macOS:** the Harmony 650 works; the Harmony Touch cannot be programmed, because macOS has no driver for the
  network connection the Touch uses in programming mode.
- An activity removed from a 650 keeps a few unused bytes in the remote, and one activity always stays: a new
  activity takes its start screen's font from the existing ones.

## Running it

Download the package for your system, extract it, and run `HarmonyTouch` (on Windows `HarmonyTouch.exe`). A
terminal window opens — keep it open — and the browser opens `http://127.0.0.1:8765`. The package's own
readme has the details for each system. When something does not work, `HarmonyTouch --diagnose` prints what the
computer sees of the remote without changing anything; `HarmonyTouch --version` prints the version.

**From a phone or another computer at home:** start it with `HarmonyTouch --lan`. The window then shows the
program's address on the home network and a 6-digit access code; a phone that opens the address is asked for the
code once. The remote still has to be connected to this computer by its USB cable.

## Building from source

Python 3.12 with [uv](https://docs.astral.sh/uv/), on the system you build for (PyInstaller does not
cross-compile):

- Linux: `sh build-linux.sh`, then `python package-linux.py`
- Windows: `powershell -ExecutionPolicy Bypass -File build-windows.ps1`
- macOS: `sh build-macos.sh`

Running from source: `python app.py` (needs `hidapi`, and Node.js on the PATH for the Harmony 650).

The Harmony 650's configuration format is read and written by
[harmony-explorations](https://github.com/dannybloe/harmony-explorations) (MIT). The bundles in `h650/bin`
are built from it with the patches in `h650/` (`activity.patch`, `text.ts.patch`, `transport.ts.patch`) and the
entry points `h650/*.ts`, at the revisions in `h650/*.REVISION`.

## Licence

MIT, see `LICENSE`. Third-party components and their licences are in `licenses/` and in the program's About
window. Harmony and Logitech are trademarks of Logitech. This program is not made, endorsed or supported by
Logitech.

---

<div dir="rtl">

## עברית

תוכנה חופשית לתכנות שלטי Logitech Harmony דרך USB, בלי חשבון ובלי השירות של Logitech. היא קוראת את השלט, מאפשרת
לשנות אותו וכותבת אותו בחזרה. הכול נשאר במחשב שלך.

### מה היא עושה

| | Harmony 650 | Harmony Touch |
|---|---|---|
| קריאה וגיבוי של השלט | כן | כן |
| שינוי מה שכפתור שולח | כפתורים פיזיים | כל הכפתורים והמחוות |
| הוספת מכשיר מהקטלוג של Logitech | כן, גם מעבר למגבלת 8 המכשירים של Logitech | כן |
| זיהוי מכשיר מלחיצה אחת על השלט שלו, והוספה עם כל הכפתורים | כן (ה-Touch מקשיב) | כן |
| לימוד כפתורים מהשלט המקורי של מכשיר | לא | כן |
| הוספת פעילות | כן (בשם רק אותיות שיש בגופנים של השלט) | כן |
| הסרת מכשירים ופעילויות, גם כמה ביחד | כן | כן |
| התחלה משלט ריק אחרי איפוס יצרן | לא | כן |

הממשק בעברית ובאנגלית. לפני כל שמירה נשמר עותק של מה שהיה בשלט בתיקייה `backups` שליד התוכנה.

### לפני שמתחילים

- **ה-Harmony Touch צריך הכנה חד-פעמית**, והתוכנה מלווה אותך בה (כ-3 דקות). היא מתקינה בשלט שרת SSH קטן כדי
  שהתוכנה תגיע להגדרות. זה משנה את השלט, ומתבטל באיפוס יצרן (Menu + Off כ-20 שניות), שמוחק גם את ההגדרות.
- **ה-Harmony 650 טוען הגדרות חדשות רק אחרי הוצאה והחזרה של הסוללות.** ב-Windows, אחרי זה, ה-650 מופיע לפעמים
  כהתקן USB לא מזוהה: `תיקון חיבור 650.cmd` מתקן את זה.
- **macOS:** ה-650 עובד; את ה-Touch אי אפשר לתכנת, כי ל-macOS אין דרייבר לחיבור הרשת שה-Touch משתמש בו במצב תכנות.
- פעילות שהוסרה מ-650 משאירה בשלט כמה בייטים שאף אחד לא משתמש בהם, ופעילות אחת תמיד נשארת: פעילות חדשה לוקחת
  את הגופן של מסך הפתיחה מהקיימות.

### הפעלה

מורידים את החבילה למערכת שלך, מחלצים, ומריצים את `HarmonyTouch` (ב-Windows `HarmonyTouch.exe`). נפתח חלון טרמינל —
להשאיר אותו פתוח — והדפדפן נפתח על `http://127.0.0.1:8765`. בקובץ ההסבר שבחבילה יש את הפרטים לכל מערכת. כשמשהו לא
עובד, `HarmonyTouch --diagnose` מדפיס מה המחשב רואה מהשלט בלי לשנות בו כלום; `HarmonyTouch --version` מדפיס את הגרסה.

**מהטלפון או ממחשב אחר בבית:** מפעילים עם `HarmonyTouch --lan`. בחלון מופיעים הכתובת של התוכנה ברשת הביתית וקוד
גישה של 6 ספרות; טלפון שפותח את הכתובת מתבקש להקליד את הקוד פעם אחת. השלט עדיין צריך להיות מחובר בכבל למחשב הזה.

### רישיון

MIT, ראו `LICENSE`. רכיבים של אחרים והרישיונות שלהם: בתיקייה `licenses/` ובחלון "אודות" בתוכנה. Harmony ו-Logitech
הם סימנים מסחריים של Logitech. התוכנה לא נוצרה, לא אושרה ולא נתמכת על ידי Logitech.

</div>
