#!/usr/bin/env python3
"""Check a cue sheet CSV. Usage: cue_check.py SHEET.csv [AUDIO_DIR]. Exit 1 on problems."""
import csv, pathlib, sys

NEEDED = "id,state,trigger,type,priority,source,licence".split(",")
TYPES = {"sfx", "foley", "ui", "ambience", "music", "stinger", "voice"}

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    with open(sys.argv[1], newline="", encoding="utf-8-sig") as fh:
        reader = csv.DictReader(fh)
        missing = [c for c in NEEDED + ["caption", "file"] if c not in (reader.fieldnames or [])]
        if missing:
            sys.exit("missing columns: " + ", ".join(missing))
        rows = list(reader)
    root = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
    problems, seen = [], set()
    for n, r in enumerate(rows, 2):
        r = {k: (v or "").strip() for k, v in r.items() if k}
        def bad(msg):
            problems.append(f"line {n} {r['id'] or '?'}: {msg}")
        for c in NEEDED:
            if not r[c]:
                bad(f"no {c}")
        if r["id"] and r["id"] in seen:
            bad("duplicate id")
        seen.add(r["id"])
        if r["type"] and r["type"] not in TYPES:
            bad(f"unknown type {r['type']}")
        if r["priority"] and r["priority"] not in {"1", "2", "3", "4", "5"}:
            bad("priority must be 1 to 5")
        if (r["type"] == "voice" or r["priority"] in {"1", "2"}) and not r["caption"]:
            bad("needs a caption")
        if root and r["file"] and not (root / r["file"]).is_file():
            bad(f"file not found: {r['file']}")
    if not rows:
        problems.append("sheet has no cues")
    print("\n".join(problems) or f"{len(rows)} cues, no problems")
    sys.exit(1 if problems else 0)

if __name__ == "__main__":
    main()
