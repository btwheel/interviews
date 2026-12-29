"""Checks app/src/content/grammar/g_*.json against research/GRAMMAR_SPEC.md counts and the topic lists in scripts/tr/g_*.txt."""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
bad = 0
for f in sorted((root / "app/src/content/grammar").glob("g_*.json")):
    try:
        topics = json.loads(f.read_text())
    except json.JSONDecodeError as e:
        print(f.name, "invalid JSON", e)
        bad += 1
        continue
    want = [l.split("\t")[0] for l in (root / "scripts/tr" / f.name.replace(".json", ".txt")).read_text().splitlines() if l.strip()]
    got = [t.get("id") for t in topics]
    if got != want:
        print(f.name, "ids", got, "!=", want)
        bad += 1
    for t in topics:
        p = []
        if not t.get("summary") or not t.get("tr"):
            p.append("summary/tr")
        if not t.get("form"):
            p.append("form")
        if not 5 <= len(t.get("rules", [])) <= 7:
            p.append(f"rules {len(t.get('rules', []))}")
        if len(t.get("examples", [])) < 6:
            p.append(f"examples {len(t.get('examples', []))}")
        if not 4 <= len(t.get("mistakes", [])) <= 6:
            p.append(f"mistakes {len(t.get('mistakes', []))}")
        ex = t.get("exercises", [])
        if len(ex) < 8:
            p.append(f"exercises {len(ex)}")
        for e in ex:
            if "___" not in e.get("q", "") or not e.get("a"):
                p.append(f"exercise {e.get('q', '')[:30]!r}")
        qz = t.get("quiz", [])
        if len(qz) < 4:
            p.append(f"quiz {len(qz)}")
        for q in qz:
            if not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(q.get("options", [])):
                p.append(f"quiz answer {q.get('q', '')[:30]!r}")
        if p:
            print(f.name, t.get("id"), "; ".join(p))
            bad += 1
print("problems:", bad)
sys.exit(1 if bad else 0)
