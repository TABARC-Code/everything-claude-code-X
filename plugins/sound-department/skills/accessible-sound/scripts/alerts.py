#!/usr/bin/env python3
"""Write a family of alert sounds, vibration patterns and a cue sheet. Usage: alerts.py OUTDIR [--profile standard|gentle|low] [--force]"""
import argparse, csv, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "composer" / "scripts"))
from compose import compose  # noqa: E402

# Told apart by rhythm (note count and length) as well as contour, so pitch is not needed.
ALERTS = {
    "info": ([("G", 1.0)], 4, "Something new"),
    "reminder": ([("C", 0.5), ("R", 0.5), ("E", 0.5)], 3, "Reminder"),
    "urgent": ([("G", 0.25), ("R", 0.25), ("G", 0.25), ("R", 0.25), ("G", 0.25)], 2, "Needs you now"),
    "danger": ([("C", 1.0), ("G", 1.0), ("C", 1.0), ("G", 1.0)], 1, "Warning"),
}
PROFILES = {
    "standard": {"voice": "sine", "octave": 5, "attack": 0.01, "release": 0.05, "peak": -6.0},
    "gentle": {"voice": "sine", "octave": 4, "attack": 0.12, "release": 0.2, "peak": -12.0},
    "low": {"voice": "square", "octave": 5, "attack": 0.02, "release": 0.05, "peak": -3.0},
}
TEMPO = 120
FIELDS = "id,state,trigger,type,description,length_s,loop,variations,priority,format,file,source,licence,status,caption".split(",")

def vibration(rhythm):
    """Android-style milliseconds: wait, buzz, wait, buzz..."""
    out = [0]
    for name, beats in rhythm:
        ms = int(beats * 60000 / TEMPO)
        buzzing = len(out) % 2 == 0
        if (name != "R") == buzzing:
            out[-1] += ms
        else:
            out.append(ms)
        if name != "R":
            out[-1] -= 60
            out.append(60)
    return out

def make(outdir, profile, force=False):
    p, outdir = PROFILES[profile], pathlib.Path(outdir)
    sheet, patterns = outdir / f"cues_{profile}.csv", outdir / f"vibration_{profile}.json"
    if not force and (sheet.exists() or patterns.exists()):
        raise ValueError("output exists; use --force to replace it")
    outdir.mkdir(parents=True, exist_ok=True)
    rows, buzz = [], {}
    for name, (rhythm, priority, caption) in ALERTS.items():
        notes = []
        for note, beats in rhythm:
            if note != "R":
                # 'low' stays on C5 (523 Hz), so only rhythm separates the alerts
                note = f"{'C' if profile == 'low' else note}{p['octave']}"
            notes.append(f"{note}:{beats}")
        score = {"tempo": TEMPO, "tail": p["release"], "tracks": [{"name": "alert", "voice": p["voice"], "volume": 0.6,
                 "attack": p["attack"], "release": p["release"], "notes": " ".join(notes)}]}
        files, secs, _ = compose(score, outdir / f"{profile}_{name}", peak=p["peak"], force=force)
        files[1].unlink()  # no one needs MIDI for a beep
        buzz[name] = vibration(rhythm)
        rows.append(dict(zip(FIELDS, [name, "any", name, "ui", f"{profile} {name}", f"{secs:.2f}", "no", 1, priority,
                                      "wav", files[0].name, "alerts.py", "own work", "draft", caption])))
    with open(sheet, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        w.writeheader(); w.writerows(rows)
    patterns.write_text(json.dumps(buzz, indent=2) + "\n", encoding="utf-8")
    return rows

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("outdir"); ap.add_argument("--profile", choices=PROFILES, default="standard")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    try:
        rows = make(a.outdir, a.profile, a.force)
    except (OSError, ValueError) as err:
        sys.exit(f"cannot write alerts: {err}")
    print(f"made {len(rows)} alerts, vibration_{a.profile}.json and cues_{a.profile}.csv in {a.outdir}. Test them with the person.")

if __name__ == "__main__":
    main()
