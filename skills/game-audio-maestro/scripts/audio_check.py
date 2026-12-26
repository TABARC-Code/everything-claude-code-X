#!/usr/bin/env python3
"""Measure audio files. Needs ffmpeg and ffprobe on PATH. Changes nothing."""
import array, json, pathlib, re, shutil, signal, subprocess, sys

EXT = {".wav", ".ogg", ".mp3", ".flac", ".opus", ".m4a", ".aif", ".aiff"}

def run(args):
    return subprocess.run(args, capture_output=True, text=True, errors="replace")

def edges(path):
    """Return (leading silence in seconds, jump between last and first sample)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-map", "0:a:0", "-ac", "1",
                          "-ar", "44100", "-f", "f32le", "-"], capture_output=True).stdout
    a = array.array("f", raw[: len(raw) // 4 * 4])
    if sys.byteorder == "big":
        a.byteswap()
    if not a:
        return 0.0, 0.0
    first = next((i for i, s in enumerate(a) if abs(s) > 0.003), len(a))
    return first / 44100, abs(a[-1] - a[0])

def measure(path):
    probe = run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                 "stream=sample_rate,channels:format=duration", "-of", "json", str(path)])
    data = json.loads(probe.stdout or "{}")
    if not data.get("streams"):
        return None
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-map", "0:a:0",
               "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    summary = out.rpartition("Summary:")[2]
    lufs = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
    peak = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary)
    secs = float(data["format"].get("duration", 0))
    loud = float(lufs.group(1)) if lufs else None
    # Integrated loudness is meaningless under about 0.4 s.
    if secs < 0.4 or (loud is not None and loud <= -69.9):
        loud = None
    return secs, data["streams"][0], loud, float(peak.group(1)) if peak else None

def main(root):
    if hasattr(signal, "SIGPIPE"):
        signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        sys.exit("ffmpeg and ffprobe are required")
    root = pathlib.Path(root)
    files = [root] if root.is_file() else sorted(p for p in root.rglob("*") if p.suffix.lower() in EXT)
    if not files:
        sys.exit("no audio files found")
    rates = set()
    print("file\tseconds\thz\tch\tLUFS\ttrue_peak\tflag")
    for f in files:
        m = measure(f)
        if m is None:
            print(f"{f}\t\t\t\t\t\tUNREADABLE")
            continue
        secs, s, loud, peak = m
        rates.add(s["sample_rate"])
        lead, jump = edges(f)
        flags = []
        if peak is not None and peak > -1:
            flags.append("PEAK above -1")
        if "loop" in f.stem.lower():
            if jump > 0.05:
                flags.append("LOOP may click")
        elif lead > 0.02:
            flags.append(f"LATE start {lead * 1000:.0f} ms")
        flag = "; ".join(flags)
        print(f"{f}\t{secs:.2f}\t{s['sample_rate']}\t{s['channels']}\t"
              f"{'n/a' if loud is None else loud}\t{'n/a' if peak is None else peak}\t{flag}")
    if len(rates) > 1:
        print("note: mixed sample rates: " + ", ".join(sorted(rates)))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
