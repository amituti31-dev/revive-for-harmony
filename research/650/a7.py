import struct, sys, json
sys.stdout.reconfigure(encoding="utf-8")
blob = open(sys.argv[1], "rb").read()
start, size = 0x07abf4, 2647
sec = blob[start:start + size]
print(sec[:64].hex(" "))
recs = []
o = 0
while o < len(sec) - 6:
    if sec[o] == 0xA7:
        ln, typ, rid = struct.unpack_from("<HHH", sec, o + 1)
        name = sec[o + 7:o + 7 + ln - 4]
        if 0 < ln < 200:
            recs.append((o, typ, rid, name))
            o += 7 + ln - 4
            continue
    o += 1
print(len(recs), "A7 records")
for o, t, r, n in recs[:60]:
    print(hex(o), t, r, n.hex(" "))
