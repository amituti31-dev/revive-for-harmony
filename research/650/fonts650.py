"""מצייר את כל ה-glyphs של ה-650 (section 7 = טבלת פונטים) לתמונה, כדי לזהות את טבלת האותיות.

פורמט (לפי התיעוד של RE-HARMONY ל-Harmony One, אותה משפחה):
  [7]    <u16 n><n x ptr24>                    פונט לכל attribute
  font   <u8 height><u8 first=1><u8 count><count x ptr24>  (ב-650; ב-One זה <u16 count>)
  glyph  <u8 width><RLE: 0x80 סוף שורה, 0x00 סוף, bit7=skip n, אחרת n פיקסלים RGB565 BE>
"""
import struct, sys
from PIL import Image, ImageDraw

BASE = 0x030000
blob = open(sys.argv[1], "rb").read()
u16 = lambda o: blob[o] | blob[o + 1] << 8
u24 = lambda o: blob[o] | blob[o + 1] << 8 | blob[o + 2] << 16
sec7 = struct.unpack_from("<I", blob, 0x0C + 4 * 7)[0] - BASE


def rle(at):
    o, rows, row, x, w = at, [], [], 0, None
    while o < len(blob):
        c = blob[o]; o += 1
        if c == 0:
            if row: rows.append(row)
            return (w, rows) if w and rows else None
        if c == 0x80:
            w = x if w is None else w
            rows.append(row); row, x = [], 0
            continue
        n = c & 0x7F
        if c & 0x80:
            row += [None] * n
        else:
            row += [(blob[o + 2 * k] << 8) | blob[o + 2 * k + 1] for k in range(n)]; o += 2 * n
        x += n
    return None


fonts = []
for j in range(u16(sec7)):
    f = u24(sec7 + 2 + 3 * j) - BASE
    fonts.append((blob[f], [u24(f + 3 + 3 * k) for k in range(blob[f + 2])]))
print("fonts:", [(h, len(p), sum(1 for x in p if x)) for h, p in fonts])

# לכל קוד — ה-glyph מהפונט הגבוה ביותר שיש לו אותו
ncodes = max(len(p) for _, p in fonts)
S = 4
img = Image.new("RGB", (16 * 40 * S // 2, ((ncodes + 15) // 16) * 34 * S // 2), "white")
d = ImageDraw.Draw(img)
for code in range(1, ncodes + 1):
    best = None
    for h, ptrs in sorted(fonts, key=lambda f: -f[0]):
        if code - 1 < len(ptrs) and ptrs[code - 1]:
            g = rle(ptrs[code - 1] - BASE + 1)
            if g: best = g; break
    cx, cy = ((code - 1) % 16) * 40 * S // 2, ((code - 1) // 16) * 34 * S // 2
    d.text((cx + 2, cy + 2), f"{code:02X}", fill=(200, 0, 0))
    if best:
        w, rows = best
        for y, row in enumerate(rows):
            for x, px in enumerate(row):
                if px is not None:
                    r, g_, b = (px >> 11) * 8, ((px >> 5) & 63) * 4, (px & 31) * 8
                    lum = 255 - (r + g_ + b) // 3
                    d.rectangle([cx + 20 + x * S // 2 * 1, cy + 14 + y * S // 2 * 1,
                                 cx + 20 + x * S // 2 + 1, cy + 14 + y * S // 2 + 1], fill=(lum, lum, lum))
img.save(sys.argv[2])
print("saved", sys.argv[2], ncodes, "codes")
