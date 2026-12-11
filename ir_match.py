"""זיהוי אוטומטי של מכשיר מלחיצה על השלט המקורי שלו ("Smart Learning").

כל קוד IR הוא רצף של הבהובים והפסקות. כדי להשוות קוד שנקלט (ב-Touch, עם סטיות מדידה של כמה אחוזים) לקוד מהקטלוג
של Logitech (Pronto מדויק), כל קוד הופך ל"חתימה": המסגרת הראשונה (עד הפסקה ארוכה מ-20ms), וכל משך בה מוחלף במספר
הקבוצה שלו — המשכים ממוינים ומחולקים לקבוצות במקום שבו משך גדול מקודמו ביותר מפי 1.35 (קצר / ארוך / פתיח...).
שני קודים זהים נותנים אותה חתימה גם כשהזמנים זזים בכמה אחוזים, וקודים שונים (ביט אחד שונה) נותנים חתימות שונות.

האינדקס (`h650/irindex.bin` + `h650/ircodesets.json.gz`, נבנה ב-`build_ir_index.py` מהארכיון
github.com/pickysysadmin/logitech-harmony-ir-archive, CC0) ממפה חתימה של כמה כפתורים מזהים בכל codeset (הדלקה, ווליום,
ערוצים, חצים, OK...) ל-codeset ולשם הכפתור. כמה לחיצות מצמצמות: נשארים ה-codesets שכל הלחיצות נמצאו בהם.
"""
import gzip
import hashlib
import json
import struct

from paths import BUNDLE

FRAME_GAP = 20000
STEP = 1.35
PRONTO_CLOCK = 0.241246
# הכפתורים שנכנסים לאינדקס (מספרם בקובץ = המקום ברשימה)
NAMES = ["PowerToggle", "PowerOn", "PowerOff", "VolumeUp", "VolumeDown", "Mute", "ChannelUp", "ChannelDown",
         "DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "Select", "OK", "Menu", "Home", "Play", "Pause"]
RECORD = struct.Struct("<QIB")  # חתימה (8 בתים), מספר codeset, מספר שם


def pronto_durations(pronto):
    """Pronto (פורמט 0000) → משכים במיקרו-שניות, מתחיל בהבהוב: המסגרת שנשלחת פעם אחת, ואם אין — זו שחוזרת."""
    words = [int(w, 16) for w in pronto.split()]
    if len(words) < 4 or words[0] != 0 or not words[1]:
        return None
    unit = words[1] * PRONTO_CLOCK
    once, rep = words[2] * 2, words[3] * 2
    body = words[4:4 + once] if once else words[4 + once:4 + once + rep]
    return [round(w * unit) for w in body]


def frame_of(durations):
    """עד ההפסקה הארוכה הראשונה (בלעדיה)."""
    out = []
    for i, d in enumerate(durations):
        if i % 2 == 1 and d > FRAME_GAP:
            break
        out.append(d)
    return out


def signature(durations):
    """חתימה של 8 בתים, או None לקוד קצר מדי לזיהוי."""
    f = frame_of(durations)
    if len(f) < 8:
        return None
    values = sorted(set(f))
    group, groups, prev = 0, {}, None
    for v in values:
        if prev is not None and v > prev * STEP:
            group += 1
        groups[v] = group
        prev = v
    text = f"{group + 1}:" + ",".join(str(groups[d]) for d in f)
    return int.from_bytes(hashlib.blake2b(text.encode(), digest_size=8).digest(), "little")


def train_durations(train):
    """רצף של (הבהוב?, מיקרו-שניות) מ-touch_learn → משכים, מתחיל בהבהוב."""
    out = []
    for mark, us in train:
        if not out and not mark:
            continue
        out.append(us)
    return out


class Index:
    def __init__(self, records, codesets):
        self.records = records  # bytes ממוינים לפי חתימה
        self.codesets = codesets
        self.n = len(records) // RECORD.size

    @classmethod
    def load(cls):
        records = (BUNDLE / "h650" / "irindex.bin").read_bytes()
        with gzip.open(BUNDLE / "h650" / "ircodesets.json.gz", "rt", encoding="utf-8") as f:
            codesets = json.load(f)
        return cls(records, codesets)

    def lookup(self, sig):
        """[(codeset, שם הכפתור)] לחתימה."""
        lo, hi = 0, self.n
        while lo < hi:
            mid = (lo + hi) // 2
            if RECORD.unpack_from(self.records, mid * RECORD.size)[0] < sig:
                lo = mid + 1
            else:
                hi = mid
        out = []
        while lo < self.n:
            s, cs, name = RECORD.unpack_from(self.records, lo * RECORD.size)
            if s != sig:
                break
            out.append((cs, NAMES[name]))
            lo += 1
        return out

    def match(self, sigs):
        """כמה חתימות (כל לחיצה אחת) → המועמדים: codesets שכל הלחיצות נמצאו בהם, עם שמות הכפתורים שזוהו."""
        found = None
        names = {}
        # לחיצה שלא נמצאה באף codeset (נקלטה חלקית, או כפתור שלא באינדקס) לא מוחקת את כל המועמדים — מדלגים עליה
        looked = [(sig, self.lookup(sig)) for sig in sigs]
        for sig, got in looked:
            if not got:
                continue
            hits = {}
            for cs, name in got:
                hits.setdefault(cs, set()).add(name)
            if found is None:
                found = set(hits)
            else:
                found &= set(hits)
            for cs, ns in hits.items():
                names.setdefault(cs, []).append(sorted(ns))
        out = []
        for cs in found or ():
            meta = self.codesets[cs]
            out.append({"codeset": cs, "brands": meta["b"], "example": meta["e"], "device": meta["d"], "models": meta["n"],
                        "buttons": [n[0] if len(n) == 1 else "/".join(n) for n in names.get(cs, [])]})
        out.sort(key=lambda c: -c["models"])
        return out

    def groups(self, sigs, limit=6):
        """המועמדים לפי מותג וסוג מכשיר, החזק קודם: לכל קבוצה ה-codeset הנפוץ ביותר (הכי הרבה דגמים) שמתאים לכל הלחיצות.
        כמה codesets של אותו מותג נבדלים בדרך כלל בכפתורים נדירים, ולא בהדלקה/ווליום — ולכן נבחר הנפוץ."""
        best = {}
        for c in self.match(sigs):
            meta = self.codesets[c["codeset"]]
            key = (c["brands"][0], meta.get("t", 0))
            g = best.setdefault(key, {"brand": key[0], "deviceType": key[1], "codesets": 0, "models": 0, "best": None})
            g["codesets"] += 1
            g["models"] += c["models"]
            if g["best"] is None or c["models"] > g["best"]["models"]:
                g["best"] = c
        out = sorted(best.values(), key=lambda g: (-g["codesets"], -g["models"]))
        return [{"brand": g["brand"], "deviceType": g["deviceType"], "codesets": g["codesets"], "models": g["models"],
                 "device": g["best"]["device"], "example": g["best"]["example"], "buttons": g["best"]["buttons"]}
                for g in out[:limit]], len(out)
