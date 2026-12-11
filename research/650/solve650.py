"""Crossword solver for the 650's per-blob glyph table (monoalphabetic, 0x00-terminated strings)."""
import collections, glob, json, os, sys
sys.stdout.reconfigure(encoding="utf-8")
blob = open(sys.argv[1], "rb").read()

# 1. candidate strings: runs of bytes 0x01..0x4F ending in 0x00
strs = []
i = 0
while i < len(blob):
    j = i
    while j < len(blob) and 1 <= blob[j] <= 0x4F:
        j += 1
    if j < len(blob) and blob[j] == 0 and j - i >= 3:
        strs.append(blob[i:j])
    i = max(j, i + 1)
strs = list(dict.fromkeys(strs))

# 2. vocabulary: every name in the Touch configs + common Harmony UI words
vocab = set()
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "backups", "Harmony_Touch_*_full_*", "files", "data", "resources", "*.json")):
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("Name", "CommandTypeId", "Manufacturer", "ParentDeviceModel", "Model", "DeviceTypeDisplayName",
                         "TextOnRemote", "ButtonKey", "InputName", "StateValue", "Label") and isinstance(v, str):
                    vocab.add(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(json.load(open(f, encoding="utf-8")))
vocab |= set("""Battery low|Activities|Devices|Current|Activity|Watch TV|Listen to Music|Watch a Movie|Help|Options|
Settings|Power Off|PowerOff|PowerOn|PowerToggle|Mute|Volume|Channel|Menu|Guide|Info|Exit|Select|Back|Next|Previous|Cancel|
Yes|No|OK|Done|More|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Is everything working|Television|Remote""".replace("\n","").split("|"))
words = collections.defaultdict(set)
for v in vocab:
    for w in {v, *v.split()}:
        if len(w) >= 3:
            words[len(w)].add(w)

# 3. iterate: a string with exactly one consistent candidate teaches its letters
m, rev = {}, {}
def ok(s, w):
    tmp = {}
    for b, ch in zip(s, w):
        if m.get(b, ch) != ch or rev.get(ch, b) != b or tmp.get(b, ch) != ch:
            return False
        tmp[b] = ch
    return len(set(tmp.values())) == len(tmp)
changed = True
while changed:
    changed = False
    for s in strs:
        if all(b in m for b in s):
            continue
        cands = [w for w in words[len(s)] if ok(s, w)]
        if len(cands) == 1 and len(s) >= 5:
            for b, ch in zip(s, cands[0]):
                if b not in m and ch not in rev:
                    m[b] = ch; rev[ch] = b; changed = True
print(len(m), "glyphs learned")
print("".join(m.get(b, "·") for b in range(1, 0x50)))
json.dump({hex(k): v for k, v in sorted(m.items())}, open("table650.json", "w"), indent=0)
dec = lambda s: "".join(m.get(b, "·") for b in s)
good = [dec(s) for s in strs if sum(b in m for b in s) == len(s)]
print(len(good), "fully decoded strings, e.g.:")
print(" | ".join(good[:200]))
