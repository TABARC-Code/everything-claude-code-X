#!/usr/bin/env python3
"""Render a text score to WAV and MIDI. Usage: compose.py SCORE.json OUTBASE [--stems] [--peak -3] [--force]"""
import argparse, array, json, math, pathlib, random, struct, sys, wave

RATE = 44100
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
MODES = {"major": (0, 2, 4, 5, 7, 9, 11), "lydian": (0, 2, 4, 6, 7, 9, 11), "mixolydian": (0, 2, 4, 5, 7, 9, 10),
         "dorian": (0, 2, 3, 5, 7, 9, 10), "minor": (0, 2, 3, 5, 7, 8, 10), "phrygian": (0, 1, 3, 5, 7, 8, 10),
         "harmonic": (0, 2, 3, 5, 7, 8, 11), "pentatonic": (0, 2, 4, 7, 9)}
DRUMS = {"kick": 36, "snare": 38, "hat": 42}
PROGRAMS = {"sine": 79, "triangle": 73, "square": 80, "saw": 81}

def pitch(name):
    """'C#4' to MIDI number 61."""
    try:
        note, rest = STEPS[name[0].upper()], name[1:]
        while rest[:1] in ("#", "b"):
            note += 1 if rest[0] == "#" else -1
            rest = rest[1:]
        number = 12 * (int(rest) + 1) + note
    except (KeyError, IndexError, ValueError):
        raise ValueError(f"bad note '{name}'") from None
    if not 0 <= number <= 127:
        raise ValueError(f"note out of range '{name}'")
    return number

def parse(track):
    """Return [(start_beat, beats, [midi numbers])] and the track length in beats."""
    events, at = [], 0.0
    for token in track["notes"].split():
        name, _, length = token.partition(":")
        beats = float(length or 1)
        if not 0 < beats <= 64:
            raise ValueError(f"bad length in '{token}'")
        if name.upper() != "R":
            if track["voice"] == "drum":
                if name not in DRUMS:
                    raise ValueError(f"unknown drum '{name}'")
                events.append((at, beats, [DRUMS[name]]))
            else:
                events.append((at, beats, [pitch(n) for n in name.split("+")]))
        at += beats
    return events, at

def out_of_key(key, events):
    root, _, mode = key.partition(" ")
    if mode not in MODES:
        raise ValueError(f"unknown key '{key}'")
    tonic = pitch(root + "4") % 12
    scale = {(tonic + s) % 12 for s in MODES[mode]}
    return sorted({n for _, _, notes in events for n in notes if n % 12 not in scale})

def wavefn(voice, phase):
    x = phase % 1.0
    if voice == "square":
        return 0.6 if x < 0.5 else -0.6
    if voice == "saw":
        return 0.7 * (2 * x - 1)
    if voice == "triangle":
        return 4 * abs(x - 0.5) - 1
    return math.sin(2 * math.pi * x)

def drum(number, rng):
    secs = {36: 0.18, 38: 0.14, 42: 0.05}[number]
    n = int(RATE * secs)
    for i in range(n):
        env = math.exp(-5 * i / n) * min(1.0, i / 44, (n - i) / 220)
        if number == 36:
            yield env * math.sin(2 * math.pi * (110 - 35 * i / n) * i / RATE)
        else:
            yield env * rng.uniform(-1, 1) * (0.7 if number == 38 else 0.35)

def render(track, events, total, spb, loop):
    buf = array.array("d", bytes(8 * total))
    voice, vol = track["voice"], float(track.get("volume", 0.5))
    attack = max(0.003, float(track.get("attack", 0.008)))
    release = max(0.005, float(track.get("release", 0.04)))
    rng = random.Random(track.get("name", "drum"))
    def put(i, value):
        if loop:
            buf[i % total] += value  # release tails wrap round, so the loop joins
        elif i < total:
            buf[i] += value
    for start, beats, notes in events:
        first = int(start * spb * RATE)
        for number in notes:
            if voice == "drum":
                for i, s in enumerate(drum(number, rng)):
                    put(first + i, s * vol)
                continue
            freq = 440.0 * 2 ** ((number - 69) / 12)
            hold, tail = int(beats * spb * RATE), int(release * RATE)
            for i in range(hold + tail):
                env = min(1.0, i / (attack * RATE))
                if i > hold:
                    env *= 1 - (i - hold) / tail
                put(first + i, wavefn(voice, freq * i / RATE) * env * vol / len(notes) ** 0.5)
    return buf

def write_wav(path, buf, gain):
    data = array.array("h", (int(max(-1.0, min(1.0, s * gain)) * 32767) for s in buf))
    if sys.byteorder == "big":
        data.byteswap()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(data.tobytes())

def varlen(n):
    out = [n & 0x7F]
    while n > 0x7F:
        n >>= 7
        out.append((n & 0x7F) | 0x80)
    return bytes(reversed(out))

def chunk(messages):
    body, last = b"", 0
    for tick, msg in sorted(messages, key=lambda m: (m[0], m[1][0] & 0xF0 != 0x80)):
        body += varlen(tick - last) + msg
        last = tick
    body += b"\x00\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(body)) + body

def write_midi(path, tempo, parts):
    chunks = [chunk([(0, b"\xff\x51\x03" + round(60_000_000 / tempo).to_bytes(3, "big"))])]
    channel = 0
    for track, events in parts:
        if track["voice"] == "drum":
            ch, messages = 9, []
        else:
            ch, channel = channel, channel + (2 if channel == 8 else 1)
            messages = [(0, bytes([0xC0 | ch, PROGRAMS[track["voice"]]]))]
        for start, beats, notes in events:
            for n in notes:
                messages.append((round(start * 480), bytes([0x90 | ch, n, 90])))
                messages.append((round((start + beats) * 480), bytes([0x80 | ch, n, 0])))
        chunks.append(chunk(messages))
    pathlib.Path(path).write_bytes(b"MThd" + struct.pack(">IHHH", 6, 1, len(chunks), 480) + b"".join(chunks))

def compose(score, outbase, stems=False, peak=-3.0, force=False):
    tempo = float(score.get("tempo", 120))
    if not 20 <= tempo <= 300:
        raise ValueError("tempo must be 20 to 300")
    tracks = score.get("tracks") or []
    if not 1 <= len(tracks) <= 15:
        raise ValueError("need 1 to 15 tracks")
    names = [t.get("name", "") for t in tracks]
    if len(set(names)) != len(names) or not all(n.replace("-", "").replace("_", "").isalnum() for n in names):
        raise ValueError("each track needs its own name: letters, digits, - and _")
    parts, beats, warnings = [], 0.0, []
    for t in tracks:
        if t.get("voice") not in (*PROGRAMS, "drum"):
            raise ValueError(f"unknown voice in track {t['name']}")
        events, length = parse(t)
        parts.append((t, events)); beats = max(beats, length)
        if score.get("key") and t["voice"] != "drum":
            warnings += [f"{t['name']}: note {n} is outside {score['key']}" for n in out_of_key(score["key"], events)]
    spb, loop = 60.0 / tempo, bool(score.get("loop"))
    if not 0 < beats * spb <= 600:
        raise ValueError("length must be above 0 and at most 10 minutes")
    tail = max(0.0, min(float(score.get("tail", 1.0)), 5.0))  # ring-out after a one-shot
    total = int((beats * spb + (0 if loop else tail)) * RATE)
    outbase = pathlib.Path(outbase)
    targets = [outbase.with_suffix(".wav"), outbase.with_suffix(".mid")]
    if stems:
        targets += [outbase.parent / f"{outbase.name}_{n}.wav" for n in names]
    if not force and any(p.exists() for p in targets):
        raise ValueError("output exists; use --force to replace it")
    outbase.parent.mkdir(parents=True, exist_ok=True)
    buffers = [render(t, e, total, spb, loop) for t, e in parts]
    mix = array.array("d", (sum(s) for s in zip(*buffers)))
    loudest = max((abs(s) for s in mix), default=0.0)
    gain = 10 ** (peak / 20) / loudest if loudest else 1.0
    write_wav(targets[0], mix, gain)
    write_midi(targets[1], tempo, parts)
    if stems:  # same gain as the mix, so stems stack back to it
        for path, buf in zip(targets[2:], buffers):
            write_wav(path, buf, gain)
    return targets, total / RATE, warnings

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("score"); ap.add_argument("outbase")
    ap.add_argument("--stems", action="store_true"); ap.add_argument("--force", action="store_true")
    ap.add_argument("--peak", type=float, default=-3.0)
    a = ap.parse_args()
    try:
        score = json.loads(pathlib.Path(a.score).read_text(encoding="utf-8"))
        targets, secs, warnings = compose(score, a.outbase, a.stems, min(a.peak, -1.0), a.force)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as err:
        sys.exit(f"cannot render: {err}")
    for w in warnings:
        print("warning:", w)
    print(f"{secs:.2f} s: " + ", ".join(str(t) for t in targets))

if __name__ == "__main__":
    main()
