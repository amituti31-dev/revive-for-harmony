"""טבלת ה-glyphs של ה-650, נקראה ויזואלית מה-render של section 7 (fonts650.py)."""
GLYPHS = dict(enumerate(
    "Hy/( 0sec).12345"        # 01-10
    "6789aUthrmonupfw"        # 11-20
    "dAivbExSBCLIlgRT"        # 21-30   2C=I 2D=l (לפי מילים מפוענחות)
    "GWzkDPFMq" + chr(92) + "NOV?Y,"  # 31-40 (chr(92) = backslash)
    "קלדהבכתפשםוגראצZ"        # 41-50
    "-ןזמיסK+!חט°j#*X"        # 51-60
    "'QJ", start=1))          # 61-63
HEBREW = set("קלדהבכתפשםוגראצןזמיסחט")


def decode(bs):
    s = "".join(GLYPHS.get(b, "·") for b in bs)
    # עברית שמורה בסדר ויזואלי (כמו ב-section 0) — הופכים רצפים של אותיות עבריות
    out, run = [], []
    for ch in s:
        if ch in HEBREW or (run and ch == " "):
            run.append(ch)
        else:
            if run: out.append("".join(reversed(run)))
            run = []; out.append(ch)
    if run: out.append("".join(reversed(run)))
    return "".join(out)
