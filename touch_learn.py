"""לימוד קודי IR ב-Harmony Touch, דרך ה-"קובץ" /ir/ir_cap שהשלט חושף ב-HID (במצב רגיל).

איך זה עובד (נמדד על Harmony Touch, 2026-11-23, מול שלט של LG): פותחים את /ir/ir_cap לקריאה ומבקשים ממנו קריאות
(פקודה 0x04). כל בקשה מחזירה דיווחי לימוד: הבית הראשון 0x90, השני שני מונים (רצף בניבל העליון, אבודים בתחתון),
אחריהם מילים של 16 ביט (big endian), ובבית האחרון — כמה בתים בדיווח (harmony-explorations,
reference/usb-protocol/commands.md, "Learning infrared"). דיווח עם רצף 0 פותח קליטה: שלוש מילים של כיול — זמן ההדלקה
האחרון, אורך ההבהוב הראשון במיקרו-שניות, ומספר מחזורי הנשא בו (מכאן התדר). אחריו באות מילים בזוגות: משך הבהוב
(envelope), ואז הזמן מתחילת ההבהוב ועד ההבהוב הבא (gap) — ההפסקה היא gap פחות ה-envelope. המילה הראשונה אחרי הכיול
היא ה-gap של ההבהוב הראשון. gap של 0x8000 הוא "עוד 32768 מיקרו-שניות" (ואחריו envelope של 0), כך שהפסקה ארוכה
נכתבת בכמה מילים. מילה בודדת בסוף = ההפסקה האחרונה.

התוצאה נשמרת כקוד Raw של ה-Touch: F<תדר בהקס> ואז P<הבהוב> / S<הפסקה> במיקרו-שניות בהקס — הצורה שהמנוע של ה-Touch
קורא ושולח כמו שהיא (harmony-explorations, families/harmony-touch/learned.ts, rawOfLearned). פקודה כזו נכתבת עם
KeyCode ו-ProtocolId ריקים ו-IsLearned: true.
"""
import time

from i18n import tr

PATH = "/ir/ir_cap"
OVERFLOW = 0x8000
FRAME_GAP = 20000  # הפסקה ארוכה מזה = סוף מסגרת (בין שליחה לחזרה שלה)


def sessions(reports):
    """דיווחי 0x90 (bytes) → רשימת קליטות: {"cal": [3 מילים], "words": [...]}."""
    out, cur = [], None
    for r in reports:
        if len(r) < 3 or r[0] != 0x90:
            continue
        n = r[-1]
        if n < 2 or n > len(r):
            continue
        words = [int.from_bytes(bytes(r[2 + 2 * i:4 + 2 * i]), "big") for i in range((n - 2) // 2)]
        if r[1] >> 4 == 0:
            cur = {"cal": words, "words": [], "dropped": r[1] & 0x0F}
            out.append(cur)
        elif cur is not None:
            cur["words"] += words
            cur["dropped"] += r[1] & 0x0F
    return [s for s in out if s["words"]]


def train_of(session):
    """קליטה → (תדר בהרץ, [(הבהוב?, מיקרו-שניות), ...]) או None אם היא לא נראית כמו קוד שלם ונקי."""
    cal, words = session["cal"], session["words"]
    if len(cal) < 3 or session["dropped"]:
        return None
    first, cycles = cal[1], cal[2]
    if cycles < 3 or first < 100:
        return None
    period = (first - cal[0]) / (cycles - 1)
    if not 8 <= period <= 40:  # נשא של 25 עד 125 קילוהרץ
        return None
    train = []
    env, acc, i = first, 0, 0
    pending_gap = True  # המילה הראשונה היא ה-gap של ההבהוב הראשון
    while i < len(words):
        w = words[i]
        if pending_gap:
            if w == OVERFLOW:
                acc += OVERFLOW
                # אחרי גלישה בא envelope של 0 ואז המשך ה-gap
                if i + 1 < len(words) and words[i + 1] == 0:
                    i += 2
                    continue
                i += 1
                continue
            total = acc + w
            train += [(True, env), (False, max(total - env, 1))]
            acc, pending_gap = 0, False
            i += 1
        else:
            env = w
            pending_gap = True
            i += 1
    if pending_gap and env and (not train or train[-1][1] != env):
        train.append((True, env))
    marks = sum(1 for m, _ in train if m)
    if marks < 8:  # פחות מזה זה רעש או חלק של לחיצה, לא קוד
        return None
    if any(us < 100 for _, us in train):  # הבהוב/הפסקה קצרים מ-100µs הם רעש (נמדד אצל המשתמש: "חץ למעלה" עם זבל בהתחלה)
        return None
    if headless_nec(first_frame(train)):
        return None
    return 1e6 / period, train


def headless_nec(frame):
    """גוף של קוד NEC בלי הפתיח של 9ms (הקליטה התחילה באמצע הלחיצה; נמדד אצל המשתמש ב"השתקה" וב-"3"). קוד כזה נראה תקין
    אבל המכשיר לא יגיב לו. רק בצורה המדויקת של NEC (הבהוב ~560, הפסקה ~560 או ~1690), כדי לא לפסול פרוטוקולים בלי פתיח."""
    body = frame[:-1] if frame and not frame[-1][0] else frame
    if len(body) < 15 or not body[0][0]:
        return False
    return all((450 < us < 700) if m else (450 < us < 700 or 1500 < us < 1900) for m, us in body)


def first_frame(train):
    """המסגרת הראשונה: עד ההפסקה הארוכה הראשונה (כולל אותה, כדי ששליחה חוזרת תהיה במרווח הנכון)."""
    out = []
    for mark, us in train:
        if not mark and us > FRAME_GAP:
            out.append((False, min(us, 100000)))
            return out
        out.append((mark, us))
    if out and out[-1][0]:
        out.append((False, 40000))
    return out


def raw_of(carrier_hz, train):
    """הצורה של ה-Touch: F<תדר> ואז P/S במיקרו-שניות, הכול בהקס באותיות גדולות."""
    return f"F{round(carrier_hz):X}" + "".join(f"{'P' if m else 'S'}{max(int(round(us)), 1):X}" for m, us in train)


def nec_of(train):
    """אם זה קוד NEC (9ms + 4.5ms ואז 32 ביט): {"address", "command"}; אחרת None. רק כדי להראות למשתמש מה נקלט."""
    if len(train) < 66 or not (8000 < train[0][1] < 10000 and 3500 < train[1][1] < 5000):
        return None
    bits = []
    for k in range(32):
        mark, space = train[2 + 2 * k][1], train[3 + 2 * k][1]
        if not 350 < mark < 800:
            return None
        bits.append(1 if space > 1100 else 0)
    b = [sum(bits[8 * k + j] << j for j in range(8)) for k in range(4)]
    if b[2] ^ b[3] != 0xFF:
        return None
    address = b[0] if b[0] ^ b[1] == 0xFF else b[0] | b[1] << 8
    return {"address": address, "command": b[2]}


def decode(reports):
    """הקליטות הנקיות שבדיווחים → {"raw", "carrier", "count", "nec", "agree"} או None. כשיש כמה, נבחרת זו שחוזרת הכי
    הרבה פעמים (לפי מספר ההבהובים ו-NEC), ו-agree אומר כמה קליטות הסכימו איתה."""
    found = []
    for s in sessions(reports):
        got = train_of(s)
        if not got:
            continue
        carrier, train = got
        frame = first_frame(train)
        found.append({"raw": raw_of(carrier, frame), "carrier": round(carrier), "count": sum(1 for m, _ in frame if m),
                      "nec": nec_of(frame)})
    if not found:
        return None
    key = lambda f: (f["count"], f["nec"]["address"] if f["nec"] else None, f["nec"]["command"] if f["nec"] else None)
    groups = {}
    for f in found:
        groups.setdefault(key(f), []).append(f)
    best = max(groups.values(), key=lambda g: (len(g), g[0]["count"]))
    import ir_match
    sig = ir_match.signature(durations_of_raw(best[0]["raw"]))
    return dict(best[0], agree=len(best), seen=len(found), sig=f"{sig:016x}" if sig is not None else None)


def capture(timeout=15.0, open_device=None, cancel=None):
    """מקשיב עד שנקלט קוד שלם (או עד timeout, או עד ש-cancel — threading.Event — נדלק). ה-Touch חייב להיות במצב רגיל.
    מחזיר decode(), None כשלא נקלט כלום, או {"cancelled": True}."""
    from vendor.harmony_hid import ELITE_PID, HarmonyHid, build_primary_frames, encode_param_byte
    h = open_device() if open_device else HarmonyHid(ELITE_PID)
    if not open_device and not h.open():
        raise IOError(tr("ה-Touch לא מחובר במצב רגיל. אם הוא במצב תכנות — החזר אותו למצב רגיל.",
                         "The Touch is not connected in normal mode. If it is in programming mode, put it back to normal."))
    reports, handle = [], None
    try:
        handle, _ = h.open_file_read(PATH)
        end = time.time() + timeout
        heard_at = None
        while time.time() < end:
            if cancel is not None and cancel.is_set():
                return {"cancelled": True}
            frame = build_primary_frames(0x04, h._next_seq(), [encode_param_byte(handle), encode_param_byte(16)])[0]
            if not h.dev.write_report(frame):
                break
            stop = time.time() + 1.0
            while time.time() < stop and not (cancel is not None and cancel.is_set()):
                rep = h.dev.read_report(200)
                if not rep:
                    continue
                if rep[0] == 0x90:
                    reports.append(bytes(rep))
                    if rep[1] >> 4 and rep[-1] > 2:
                        heard_at = heard_at or time.time()
                if rep[0] == 0xFE:
                    break
            # קליטה נגמרת כשאחרי מילים מגיע שוב דיווח פתיחה; מחכים עוד רגע כדי שהחזרות יגיעו
            if heard_at and time.time() - heard_at > 1.2:
                got = decode(reports)
                if got:
                    return got
                heard_at = None
        return decode(reports)
    finally:
        if handle is not None:
            try:
                h.close_file(handle)
            except Exception:
                pass
        h.close()


def durations_of_raw(raw):
    """הצורה של ה-Touch (F<תדר>P..S..) → משכים במיקרו-שניות, מתחיל בהבהוב (ל-ir_match)."""
    import re
    return [int(v, 16) for v in re.findall(r"[PS]([0-9A-F]+)", raw)]


def suspect_raw(raw):
    """קוד שנשמר בגרסה קודמת ולא היה עובר את הבדיקות של היום (רעש, NEC בלי פתיח) — כדי להציע ללמוד אותו שוב."""
    d = durations_of_raw(raw)
    train = [(i % 2 == 0, us) for i, us in enumerate(d)]
    return any(us < 100 for us in d) or headless_nec(first_frame(train))
