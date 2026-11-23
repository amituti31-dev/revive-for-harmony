import sys
sys.stdout.reconfigure(encoding="utf-8")
from glyphs650 import GLYPHS, decode
blob = open(sys.argv[1], "rb").read()
found, i = [], 0
while i < len(blob):
    j = i
    while j < len(blob) and blob[j] in GLYPHS:
        j += 1
    if j < len(blob) and blob[j] == 0 and j - i >= 2:
        found.append((i, decode(blob[i:j])))
    i = max(j, i + 1)
print(len(found), "strings")
for o, s in found:
    print(hex(o + 0x30000), s)
