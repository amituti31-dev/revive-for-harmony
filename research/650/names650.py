import struct, sys, re
sys.stdout.reconfigure(encoding="utf-8")
blob = open(sys.argv[1], "rb").read()
sec = blob[0x07abf4:0x07abf4 + 2647]
def text(b):
    # ASCII רגיל, ועברית כ-UTF-16LE (05xx) — שמורה בסדר ויזואלי, הופכים חזרה
    out, i, heb = [], 0, []
    while i < len(b):
        if i + 1 < len(b) and b[i + 1] == 0x05:
            heb.append(chr(0x0500 | b[i])); i += 2
        else:
            if heb: out.append("".join(reversed(heb))); heb = []
            out.append(chr(b[i])); i += 1
    if heb: out.append("".join(reversed(heb)))
    return "".join(out)
names = []
o = 0
while o < len(sec) - 6:
    if sec[o] == 0xA7:
        ln, typ, rid = struct.unpack_from("<HHH", sec, o + 1)
        if 0 < ln < 200:
            names.append(text(sec[o + 7:o + 3 + ln])); o += 3 + ln; continue
    o += 1
devs = {}
for n in names:
    m = re.match(r"(.+)_(Power|Input)_(\d+)$", n)
    if m:
        devs.setdefault(m.group(1), set()).add(m.group(2))
ids = sorted({m for n in names for m in re.findall(r"_(\d{8})_", n)})
print("devices (by state variables):")
for d, k in devs.items():
    print("  ", d.replace("_", " "), sorted(k))
print("device ids:", ids)
print("other:", [n for n in names if not re.search(r"Delay|_Power_|_Input_", n)])
