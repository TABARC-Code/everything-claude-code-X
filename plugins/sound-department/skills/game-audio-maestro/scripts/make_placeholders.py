#!/usr/bin/env python3
"""Synthesise placeholder sounds (16-bit mono WAV). Standard library only.
Usage: make_placeholders.py OUTDIR [--variations N] [--seed N]
Existing files are never overwritten."""
import argparse, array, math, pathlib, random, sys, wave

RATE = 44100

def tone(freq, secs, rng, shape="sine", end=None, noise=0.0, decay=4.0):
    n = int(RATE * secs)
    out, phase = [], 0.0
    for i in range(n):
        t = i / n
        f = freq + ((end or freq) - freq) * t
        phase += f / RATE
        s = math.sin(2 * math.pi * phase)
        if shape == "square":
            s = 0.6 if s >= 0 else -0.6
        s = s * (1 - noise) + rng.uniform(-1, 1) * noise
        env = min(1.0, i / (RATE * 0.004)) * math.exp(-decay * t) * min(1.0, (n - i) / (RATE * 0.005))
        out.append(s * env)
    return out

def build(name, rng):
    k = rng.uniform(0.94, 1.06)
    def t(f, s, **kw):
        if kw.get("end"):
            kw["end"] *= k
        return tone(f * k, s, rng, **kw)
    return {
        "coin": lambda: t(988, .07, shape="square", decay=1) + t(1319, .25, shape="square"),
        "ui_confirm": lambda: t(660, .06) + t(880, .10),
        "ui_refuse": lambda: t(440, .08, shape="square") + t(294, .14, shape="square"),
        "jump": lambda: t(220, .18, shape="square", end=660, decay=2),
        "hit": lambda: t(160, .16, end=60, noise=.55, decay=6),
        "footstep": lambda: t(90, .08, noise=.85, decay=8),
        "hurt": lambda: t(400, .22, shape="square", end=150, noise=.15),
        "explosion": lambda: t(70, .9, end=30, noise=.8, decay=5),
        "stinger_win": lambda: t(523, .12) + t(659, .12) + t(784, .12) + t(1047, .5),
        "stinger_loss": lambda: t(392, .2) + t(311, .2) + t(262, .6),
    }[name]()

NAMES = ["coin", "ui_confirm", "ui_refuse", "jump", "hit", "footstep", "hurt",
         "explosion", "stinger_win", "stinger_loss"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("outdir", type=pathlib.Path)
    ap.add_argument("--variations", type=int, default=3)
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    if a.variations < 1:
        sys.exit("--variations must be 1 or more")
    a.outdir.mkdir(parents=True, exist_ok=True)
    made = skipped = 0
    for name in NAMES:
        for v in range(1, a.variations + 1):
            path = a.outdir / f"ph_{name}_{v:02d}.wav"
            if path.exists():
                skipped += 1
                continue
            samples = build(name, random.Random(f"{a.seed}-{name}-{v}"))
            data = array.array("h", (int(max(-1, min(1, s)) * 0.65 * 32767) for s in samples))
            if sys.byteorder == "big":
                data.byteswap()
            with wave.open(str(path), "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
                w.writeframes(data.tobytes())
            made += 1
    print(f"made {made}, skipped {skipped} existing, in {a.outdir}")

if __name__ == "__main__":
    main()
