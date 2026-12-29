"""Builds app/public/data/words.json from open word lists.

Sources (download into a folder and pass it as the first argument):
  NGSLwithSFI-31K.xlsx, NGSL_12_with_English_definitions.xlsx, NAWL_12_with_en_definitions.csv,
  BSL_120_stats.csv, TSL_12_stats.csv  from https://www.newgeneralservicelist.com (CC BY-SA 4.0)
  eng-tur/eng-tur.tei from https://download.freedict.org/dictionaries/eng-tur/0.3/ (GPL-2.0+)
Curated Turkish meanings and examples in scripts/tr/out_*.txt (word<TAB>tr<TAB>example) override FreeDict.

Needs openpyxl. Run: python3 build_words.py <download dir>
"""
import csv
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import openpyxl

src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "app" / "public" / "data" / "words.json"
WORD = re.compile(r"[a-z][a-z'-]*")


def rows(xlsx):
    return list(openpyxl.load_workbook(src / xlsx, read_only=True).worksheets[0].iter_rows(values_only=True))[1:]


def csv_rows(name):
    raw = (src / name).read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    return [r for r in csv.reader(text.splitlines()) if r and not r[0].startswith("#")][1:]


sfi = [r for r in rows("NGSLwithSFI-31K.xlsx") if r[0] and r[3] is not None and WORD.fullmatch(str(r[0]))]
sfi.sort(key=lambda r: -r[3])
rank = {}
for r in sfi:
    rank.setdefault(str(r[0]), len(rank) + 1)
lists = {str(r[0]): r[1] for r in sfi if r[1]}

defs = {str(r[0]).lower(): str(r[1]).strip() for r in rows("NGSL_12_with_English_definitions.xlsx") if r[0] and r[1]}
for r in csv_rows("NAWL_12_with_en_definitions.csv"):
    defs.setdefault(r[0].strip().lower(), r[1].strip())

bsl = {r[0].strip().lower(): int(r[1]) for r in csv_rows("BSL_120_stats.csv") if r[1].isdigit()}
tsl = {r[0].strip().lower(): int(r[1]) for r in csv_rows("TSL_12_stats.csv") if r[1].isdigit()}

T = "{http://www.tei-c.org/ns/1.0}"
tr = {}
for e in ET.parse(src / "eng-tur" / "eng-tur.tei").getroot().iter(T + "entry"):
    orth = e.find(f".//{T}orth")
    if orth is None or not orth.text:
        continue
    picks = []
    for sense in e.findall(f"{T}sense"):
        for q in sense.findall(f".//{T}quote"):
            t = (q.text or "").strip()
            # FreeDict merges idioms and inflections into some quotes; keep only short clean senses.
            if t and len(t) <= 28 and "." not in t and not t.startswith("(") and t not in picks:
                picks.append(t)
                break
        if len(picks) == 4:
            break
    if picks:
        tr.setdefault(orth.text.strip().lower(), picks)

words = set(w for w, n in rank.items() if n <= 10000) | set(lists) | set(bsl) | set(tsl)
curated = {}
for f in sorted((Path(__file__).resolve().parent / "tr").glob("out_*.txt")):
    for line in f.read_text().splitlines():
        parts = line.split("\t")
        if len(parts) == 3 and parts[1].strip():
            curated[parts[0].strip().lower()] = (parts[1].strip(), parts[2].strip())
top = max(rank.get(w, 0) for w in words)
entries = []
for n, w in enumerate(sorted(words, key=lambda w: rank.get(w, 99999))):
    tags = ""
    lst = lists.get(w, "") or ""
    if "NGSL" in lst:
        tags += "n"
    if "NAWL" in lst:
        tags += "a"
    if w in bsl:
        tags += "b"
    if w in tsl:
        tags += "t"
    meaning, example = curated.get(w, ("; ".join(tr.get(w, [])), ""))
    # Words only in BSL/TSL/NAWL have no SFI rank; they go after the ranked ones in list order.
    entries.append([w, rank.get(w) or top + n + 1, tags, meaning, defs.get(w, ""), example])

out.write_text(json.dumps(entries, ensure_ascii=False, separators=(",", ":")))
print(out, len(entries), sum(1 for e in entries if e[3]), "with Turkish", sum(1 for e in entries if e[5]), "curated")
