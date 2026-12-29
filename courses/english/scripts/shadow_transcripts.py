"""Downloads English captions for the shadowing videos and writes timed lines to cache/transcripts/<id>.json.
The captions belong to the makers of the videos, so the folder stays out of git and off the public site.

Needs yt-dlp on PATH. Run: python3 shadow_transcripts.py
Video ids are read from app/src/content/shadowing.ts so the list lives in one place.
The server calls it as: python3 shadow_transcripts.py <video id> <output dir>, for any video opened in the app.
"""
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

root = Path(__file__).resolve().parent.parent
if len(sys.argv) == 3 and re.fullmatch(r"[\w-]{11}", sys.argv[1]):
    ids, out = [sys.argv[1]], Path(sys.argv[2])
else:
    out = root / "cache" / "transcripts"
    ids = re.findall(r"yt: '([\w-]{11})'", (root / "app/src/content/shadowing.ts").read_text())
out.mkdir(parents=True, exist_ok=True)


def words_from(events):
    words = []
    for ev in events:
        start = ev.get("tStartMs", 0)
        for seg in ev.get("segs") or []:
            text = seg.get("utf8", "")
            if not text.strip():
                continue
            t = start + seg.get("tOffsetMs", 0)
            for i, w in enumerate(text.split()):
                words.append((t + i, w))
    return words


def lines_from(events, auto):
    if not auto:
        lines = []
        for ev in events:
            text = " ".join("".join(s.get("utf8", "") for s in ev.get("segs") or []).split())
            if text:
                lines.append([ev["tStartMs"] / 1000, (ev["tStartMs"] + ev.get("dDurationMs", 0)) / 1000, text])
        return merge(lines)
    words = words_from(events)
    lines, cur, begin = [], [], None
    for i, (t, w) in enumerate(words):
        if begin is None:
            begin = t
        cur.append(w)
        nxt = words[i + 1][0] if i + 1 < len(words) else t + 1500
        if re.search(r"[.?!]$", w) or nxt - t > 700 or len(cur) >= 14:
            lines.append([begin / 1000, nxt / 1000 if nxt - t < 1500 else (t + 600) / 1000, " ".join(cur)])
            cur, begin = [], None
    return lines


def merge(lines):
    # Manual captions often split one sentence across cues; join cues until a sentence ends.
    merged = []
    for s, e, t in lines:
        if merged and not re.search(r"[.?!\"”)]$", merged[-1][2]) and len(merged[-1][2].split()) < 18:
            merged[-1][1] = e
            merged[-1][2] += " " + t
        else:
            merged.append([s, e, t])
    return merged


for vid in ids:
    target = out / f"{vid}.json"
    if target.exists():
        continue
    with tempfile.TemporaryDirectory() as tmp:
        for auto in (False, True):
            flag = "--write-auto-subs" if auto else "--write-subs"
            subprocess.run(["yt-dlp", "--skip-download", flag, "--sub-langs", "en.*,en", "--sub-format", "json3", "-o", f"{tmp}/%(id)s.%(ext)s", f"https://www.youtube.com/watch?v={vid}"], capture_output=True)
            files = sorted(Path(tmp).glob(f"{vid}*.json3"))
            if files:
                events = json.loads(files[0].read_text()).get("events", [])
                lines = [[round(s, 2), round(e, 2), t.replace("\n", " ")] for s, e, t in lines_from(events, auto) if t.strip() and not t.startswith("[")]
                target.write_text(json.dumps({"auto": auto, "lines": lines}, ensure_ascii=False))
                print(vid, "auto" if auto else "manual", len(lines))
                break
        else:
            print(vid, "no captions", file=sys.stderr)
    if len(ids) > 1:
        time.sleep(2)
