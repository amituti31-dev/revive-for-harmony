"""section [5] של ה-650: <u8 n><n x ptr24 -> sub>; sub = <00><u16 count><count x ptr24 -> record+11>.
record (25B, לפי RE-HARMONY commands.py): xx 01 00 00 00 00 <u24 period ns> <u24 half> 01 <ptr24 self> 01 <ptr24 wave> ..."""
import struct, sys
sys.stdout.reconfigure(encoding="utf-8")
BASE = 0x030000
b = open(sys.argv[1], "rb").read()
u16 = lambda o: b[o] | b[o + 1] << 8
u24 = lambda o: b[o] | b[o + 1] << 8 | b[o + 2] << 16
s5 = struct.unpack_from("<I", b, 0x0C + 4 * 5)[0] - BASE
print("section5 @", hex(s5), b[s5:s5 + 22].hex(" "))
for k in range(b[s5]):
    sub = u24(s5 + 1 + 3 * k) - BASE
    n = u16(sub + 1)
    regs = [u24(sub + 3 + 3 * j) - BASE - 11 for j in range(n)]
    carriers = {}
    for r in regs:
        period = u24(r + 5)  # ב-650 ה-record מתחיל בית אחד אחרי מה ש-RE-HARMONY מתאר
        carriers[period] = carriers.get(period, 0) + 1
    khz = {round(1e6 / p, 1) if p else 0: c for p, c in carriers.items()}
    print(f"device {k}: {n} commands, carrier kHz {khz}, first record {b[regs[0]:regs[0]+25].hex(' ') if regs else '-'}")
