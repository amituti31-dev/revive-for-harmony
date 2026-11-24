"""בונה את אינדקס הזיהוי האוטומטי (ir_match) מעותק מלא של הארכיון של Logitech:
    git clone --depth 1 https://github.com/pickysysadmin/logitech-harmony-ir-archive.git work/irarchive
    python build_ir_index.py work/irarchive
פלט: h650/irindex.bin (חתימה, codeset, כפתור — ממוין) ו-h650/ircodesets.json.gz (לכל codeset: מותגים, דגם לדוגמה,
נתיב המכשיר לדוגמה ומספר הדגמים). הארכיון הוא CC0; הקבצים האלה נגזרים ממנו.
"""
import collections
import gzip
import json
import pathlib
import sys

import ir_match as im


def main(root):
    root = pathlib.Path(root)
    # 1. כל המכשירים: לאיזה codeset כל אחד שייך
    users = collections.defaultdict(list)  # codeset path -> [(manufacturer, model, slug/file, deviceType)]
    for brand in sorted((root / "devices").iterdir()):
        if not brand.is_dir():
            continue
        for f in brand.glob("*.json"):
            if f.name == "index.json":
                continue
            try:
                d = json.loads(f.read_bytes())
            except ValueError:
                continue
            if d.get("codeset"):
                users[d["codeset"]].append((d.get("manufacturer", "").strip(), d.get("model", "").strip(),
                                            f"{brand.name}/{f.stem}", d.get("deviceType", 0)))
    print(len(users), "codesets in use", file=sys.stderr)
    # 2. חתימות של הכפתורים המזהים בכל codeset
    wanted = {n: i for i, n in enumerate(im.NAMES)}
    records, metas = [], []
    for path in sorted(users):
        f = root / path
        try:
            cs = json.loads(f.read_bytes())
        except (OSError, ValueError):
            continue
        sigs = []
        for c in cs.get("commands", []):
            i = wanted.get(c.get("name"))
            if i is None or not c.get("pronto"):
                continue
            d = im.pronto_durations(c["pronto"])
            s = im.signature(d) if d else None
            if s is not None:
                sigs.append((s, i))
        if not sigs:
            continue
        idx = len(metas)
        for s, i in set(sigs):
            records.append((s, idx, i))
        devs = users[path]
        brands = collections.Counter(m for m, _, _, _ in devs)
        top = brands.most_common(1)[0][0]
        example = next(x for x in devs if x[0] == top)
        metas.append({"b": [b for b, _ in brands.most_common(3)], "e": example[1], "d": example[2], "t": example[3],
                      "n": len(devs)})
        if len(metas) % 5000 == 0:
            print(len(metas), "...", file=sys.stderr)
    records.sort()
    out = pathlib.Path(__file__).parent / "h650"
    (out / "irindex.bin").write_bytes(b"".join(im.RECORD.pack(*r) for r in records))
    with gzip.open(out / "ircodesets.json.gz", "wt", encoding="utf-8") as g:
        json.dump(metas, g, separators=(",", ":"), ensure_ascii=False)
    print(f"{len(metas)} codesets, {len(records)} signatures", file=sys.stderr)


if __name__ == "__main__":
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    main(sys.argv[1])
