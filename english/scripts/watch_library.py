"""Builds the in-app Watching library: the most viewed videos of each channel, checked for embedding.

Needs yt-dlp on PATH. Run: python3 watch_library.py [@handle ...]
Writes app/src/content/watch.json. Channels that fail to resolve are reported and skipped.
"""
import json
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
target = root / "app" / "src" / "content" / "watch.json"

# handle, name, levels, kind, accent, why, min seconds, max seconds, how many
CHANNELS = [
    ("@PocoyoEnglish", "Pocoyo", ["A1"], "cartoon", "UK", "Very short sentences, slow narrator, everything is shown on screen.", 120, 1500, 10),
    ("@PeppaPigOfficial", "Peppa Pig", ["A1", "A2"], "cartoon", "UK", "Family life in short, clear British English. Ideal first cartoon.", 120, 3600, 12),
    ("@BlueyOfficialChannel", "Bluey", ["A2", "B1"], "cartoon", "AU", "Natural family conversation and humour, a step up from Peppa.", 120, 1800, 12),
    ("@EnglishwithEleanor", "English with Eleanor", ["A1", "A2"], "learner video", "UK", "Slow daily-life English made for beginners.", 120, 2400, 10),
    ("@easyenglishvideos", "Easy English", ["A2", "B1"], "learner video", "UK", "Street interviews with real people in Britain, subtitled in English.", 120, 2400, 12),
    ("@bbclearningenglish", "BBC Learning English", ["A2", "B1", "B2"], "learner video", "UK", "6 Minute English, English at Work, pronunciation and news review.", 120, 1800, 14),
    ("@LearnEnglishWithTVSeries", "Learn English with TV Series", ["B1", "B2"], "learner video", "US", "Scenes from popular shows explained line by line.", 120, 2700, 12),
    ("@SpeakEnglishWithVanessa", "Speak English With Vanessa", ["A2", "B1", "B2"], "learner video", "US", "Everyday American conversation, phrasal verbs and fluency tips.", 120, 2700, 12),
    ("@EnglishwithLucy", "English with Lucy", ["B1", "B2"], "learner video", "UK", "British pronunciation, vocabulary and common mistakes.", 120, 2400, 12),
    ("@RachelsEnglish", "Rachel's English", ["B1", "B2", "C1"], "learner video", "US", "American pronunciation in detail: linking, reductions, stress.", 60, 2400, 12),
    ("@mmmEnglish_Emma", "mmmEnglish", ["A2", "B1", "B2"], "learner video", "AU", "Clear explanations of grammar, speaking and pronunciation.", 120, 2400, 10),
    ("@LetThemTalkTV", "Let Them Talk TV", ["B1", "B2"], "learner video", "UK", "Real British speech, slang and accents explained.", 120, 2400, 10),
    ("@TEDEd", "TED-Ed", ["B1", "B2"], "youtube", "mixed", "Five-minute animated lessons: clear narration, wide vocabulary.", 120, 900, 14),
    ("@TED", "TED", ["B2", "C1"], "youtube", "mixed", "Well-prepared talks with accurate English transcripts.", 300, 1500, 14),
    ("@kurzgesagt", "Kurzgesagt", ["B2", "C1"], "youtube", "mixed", "Science explained with dense, precise vocabulary.", 240, 1500, 12),
    ("@Vox", "Vox", ["B2", "C1"], "youtube", "US", "Explainers on news, design and culture, fast but clear.", 240, 1500, 12),
    ("@veritasium", "Veritasium", ["C1"], "youtube", "mixed", "Long science stories, natural explanation style.", 300, 2700, 10),
    ("@Wendoverproductions", "Wendover Productions", ["C1"], "youtube", "US", "Logistics and economics explained at native speed.", 300, 2700, 10),
    ("@Fireship", "Fireship", ["C1"], "youtube", "US", "Fast tech English: the words you use at work every day.", 60, 1200, 12),
    ("@ycombinator", "Y Combinator", ["C1"], "youtube", "US", "Startup and product talks: meeting-room English for engineers.", 300, 3600, 10),
]


def run(args):
    return subprocess.run(args, capture_output=True, text=True, timeout=600)


def embeddable(vid):
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(f"https://www.youtube.com/watch?v={vid}")
    try:
        with urllib.request.urlopen(url, timeout=15) as r:
            return r.status == 200
    except Exception:
        return False


# With handles as arguments, only those channels are fetched again and the rest are kept.
only = set(sys.argv[1:])
old = {c["handle"]: c for c in json.loads(target.read_text())} if only and target.exists() else {}
library = []
for handle, name, levels, kind, accent, why, lo, hi, n in CHANNELS:
    if only and handle not in only:
        if handle in old:
            library.append(old[handle])
        continue
    res = run(["yt-dlp", "--flat-playlist", "--playlist-end", "400", "--print", "%(id)s\t%(view_count)s\t%(duration)s\t%(title)s", f"https://www.youtube.com/{handle}/videos"])
    rows = []
    for line in res.stdout.splitlines():
        parts = line.split("\t", 3)
        if len(parts) != 4:
            continue
        vid, views, dur, title = parts
        try:
            views, dur = int(views), int(float(dur))
        except ValueError:
            continue
        if lo <= dur <= hi and "#shorts" not in title.lower():
            rows.append({"id": vid, "views": views, "duration": dur, "title": title.strip()})
    rows.sort(key=lambda r: -r["views"])
    picked = []
    for r in rows:
        if len(picked) >= n:
            break
        if embeddable(r["id"]):
            picked.append(r)
        time.sleep(0.3)
    if not picked:
        print(handle, "no videos", res.stderr.strip().splitlines()[-1:] if res.stderr else "", file=sys.stderr)
        continue
    print(handle, len(rows), "candidates,", len(picked), "picked")
    library.append({"handle": handle, "name": name, "levels": levels, "kind": kind, "accent": accent, "why": why, "videos": picked})
    time.sleep(2)

target.write_text(json.dumps(library, ensure_ascii=False, indent=1))
print(target, sum(len(c["videos"]) for c in library), "videos")
