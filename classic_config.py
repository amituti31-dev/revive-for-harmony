"""קורא (קריאה בלבד) לקובץ ההגדרות של Harmony 650 (arch 14, "GSPM", מתחיל ב-flash 0x030000).

הפורמט זהה כמעט לגמרי ל-Harmony One (arch 12). מקורות:
- Afterglow, docs/harmony_one/gspm.md — מבנה ה-sections, האובייקטים, המסכים וה-key registers.
- RE-HARMONY, config_work/add_device.py:disassemble — אורכי ה-opcodes של תוכניות הציור.
- נבדק מול ה-650 של המשתמש: section 7 = 19 פונטים עם כותרת <height><first><u8 count> (ב-One: u16),
  וטבלת האותיות (99 קודים כולל עברית) נקראה ויזואלית — research/650/glyphs650.py.

השמות בעברית שמורים בסדר ויזואלי (כמו שמוצגים במסך) והופכים אותם חזרה לסדר לוגי.
"""
import struct

BASE = 0x030000

# 650: glyph code -> תו. 0x05 הוא רווח. נקרא מה-render של section 7.
GLYPHS = dict(enumerate(
    "Hy/( 0sec).12345" "6789aUthrmonupfw" "dAivbExSBCLIlgRT" "GWzkDPFMq" + chr(92) + "NOV?Y,"
    "קלדהבכתפשםוגראצZ" "-ןזמיסK+!חט°j#*X" "'QJ", start=1))
HEBREW = set("קלדהבכתפשםוגראצןזמיסחט")


def logical(s):
    """ב-650 כל מילה עברית שמורה עם האותיות בסדר הפוך, אבל המילים עצמן בסדר הנכון
    ("בחר מקור" שמור כ-"רחב רוקמ"). לכן הופכים כל מילה עברית בנפרד."""
    out, run = [], []
    for ch in s + "\0":
        if ch in HEBREW:
            run.append(ch)
            continue
        if run:
            out.append("".join(reversed(run)))
            run = []
        if ch != "\0":
            out.append(ch)
    return "".join(out)


class ClassicConfig:
    def __init__(self, blob):
        self.b = blob
        if blob[:4] != b"GSPM":
            raise ValueError("זה לא קובץ הגדרות של Harmony 650 (חסר GSPM)")

    # --- primitives ---
    def u16(self, o):
        return self.b[o] | self.b[o + 1] << 8

    def u24(self, o):
        return self.b[o] | self.b[o + 1] << 8 | self.b[o + 2] << 16

    def ptr(self, o):
        """u24 מוחלט -> offset בתוך הקובץ."""
        return self.u24(o) - BASE

    def section(self, i):
        return struct.unpack_from("<I", self.b, 0x0C + 4 * i)[0] - BASE

    def text(self, o):
        e = self.b.index(0, o)
        return logical("".join(GLYPHS.get(c, "·") for c in self.b[o:e]))

    # --- section 0: שמות משתני מצב ---
    def state_names(self):
        s, out = self.section(0), {}
        o, end = s + 5, s + 2 + self.u24(s + 2)
        while o < end and self.b[o] == 0xA7:
            ln, typ, rid = struct.unpack_from("<HHH", self.b, o + 1)
            raw = self.b[o + 7:o + 3 + ln]
            out[rid] = _utf16_mixed(raw)
            o += 3 + ln
        return out

    # --- section 5: מכשירים ופקודות ---
    def devices(self):
        s5 = self.section(5)
        out = []
        for k in range(self.b[s5]):
            sub = self.ptr(s5 + 1 + 3 * k)
            out.append({"index": k, "commands": self.u16(sub + 1)})
        return out

    # --- section 11: אובייקטים ---
    def objects(self):
        s11 = self.section(11)
        return [self.ptr(s11 + 2 + 3 * i) for i in range(self.u16(s11))]

    def atoms(self, obj_index):
        o = self.objects()[obj_index]
        return [(self.u16(o + 1 + 3 * i), self.b[o + 3 + 3 * i]) for i in range(self.b[o])]

    def resolve_command(self, obj_index, depth=0):
        """אובייקט -> (device ordinal, command ordinal) דרך {cmd,7d}{dev,7c} או קפיצת 7f אחת."""
        try:
            at = self.atoms(obj_index)
        except IndexError:
            return None
        cmd = next((v for v, op in at if op == 0x7D), None)
        if cmd is not None:
            return cmd >> 8, cmd & 0xFF
        jump = next((v for v, op in at if op == 0x7F), None)
        if jump is not None and depth == 0:
            return self.resolve_command(jump, 1)
        return None

    # --- section 6: מסכים ---
    def screens(self):
        s6 = self.section(6)
        out = []
        for i in range(self.u16(s6)):
            t = self.ptr(s6 + 3 + 3 * i)
            if not 0 <= t < len(self.b):
                continue  # המסכים הראשונים שייכים לקושחה (כתובות מחוץ לקובץ ההגדרות)
            slots = []
            for j in range(self.u16(t + 4)):
                sl = self.ptr(t + 6 + 3 * j)
                if not 0 <= sl < len(self.b):
                    continue
                slot = {"template": self.b[sl], "keys": self.ptr(sl + 1), "prog": self.ptr(sl + 4)}
                if 0 <= slot["keys"] < len(self.b) and 0 <= slot["prog"] < len(self.b):
                    slots.append(slot)
            out.append({"ordinal": i, "flag": self.b[t], "header": self.ptr(t + 1), "slots": slots})
        return out

    def key_register(self, o):
        b = self.b
        if b[o]:
            return [(b[o + 1 + 4 * i], self.u16(o + 2 + 4 * i), b[o + 4 + 4 * i]) for i in range(b[o])]
        n = b[o + 1]
        return [(b[o + 3 + 5 * i], self.u16(o + 4 + 5 * i), b[o + 6 + 5 * i]) for i in range(n)]

    def disassemble(self, o, limit=600, follow_calls=True, _seen=None):
        """תוכנית ציור -> רשימת (op, args). עוקב אחרי CALL (ה-prologue מצייר את הכותרת)."""
        _seen = _seen if _seen is not None else set()
        out, b = [], self.b
        for _ in range(limit):
            op = b[o]
            if op in (0x00, 0x17):
                break
            if op == 0x16:
                target = self.ptr(o + 1)
                if follow_calls and target not in _seen:
                    _seen.add(target)
                    out += self.disassemble(target, limit, True, _seen)
                o += 4
            elif op == 0x14:
                target = self.ptr(o + 1)
                if target not in _seen:
                    _seen.add(target)
                    out += self.disassemble(target, limit, follow_calls, _seen)
                break
            elif op == 0x10:
                out.append(("attr", b[o + 1])); o += 2
            elif op == 0x02:
                out.append(("bmp", b[o + 1], b[o + 2], self.ptr(o + 3))); o += 6
            elif op == 0x04:
                out.append(("text", b[o + 1], b[o + 2], self.text(self.ptr(o + 3)))); o += 6
            elif op == 0x05:
                e = b.index(0, o + 3)
                out.append(("text", b[o + 1], b[o + 2], self.text(o + 3))); o = e + 1
            elif op == 0x11:
                out.append(("atom", self.u16(o + 1), b[o + 3])); o += 4
            elif op == 0x01:
                o += 7
            elif op == 0x12:
                nc = b[o + 2]
                q = o + 3 + 4 * nc
                o = q + 1 + 5 * b[q]
            else:
                out.append(("unknown", op))
                break
        return out


def _utf16_mixed(raw):
    """שמות ב-section 0: ASCII, ועברית כ-UTF-16LE (05xx) בסדר ויזואלי."""
    chars, i = [], 0
    while i < len(raw):
        if i + 1 < len(raw) and raw[i + 1] == 0x05:
            chars.append(chr(0x0500 | raw[i])); i += 2
        else:
            chars.append(chr(raw[i])); i += 1
    return logical("".join(chars))
