import sys
sys.stdout.reconfigure(encoding="utf-8")
T = r"HySunMoTeWdhFriat12:34567890/ blvsw!OKUBCcpfgL.mGIzkREDPAq\Nx?YV_,'-j' + chr(34) + 'J"
B = {i + 1: ch for i, ch in enumerate(T)}
blob = open(sys.argv[1], "rb").read()
base = int(sys.argv[2], 16)
out = []
i = 0
while i < len(blob):
    j = i
    while j < len(blob) and blob[j] in B:
        j += 1
    if j < len(blob) and blob[j] == 0 and j - i >= int(sys.argv[3] if len(sys.argv) > 3 else 4):
        s = "".join(B[c] for c in blob[i:j])
        if sum(ch.isalpha() for ch in s) >= 3:
            out.append((i, s))
    i = j + 1 if j > i else i + 1
print(len(out), "strings")
for o, s in out:
    print(hex(o + base), s)
