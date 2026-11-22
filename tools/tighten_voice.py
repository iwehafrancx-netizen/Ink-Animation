#!/usr/bin/env python3
"""Tighten a voiceover: shorten every pause, speed it up a little, make it loud (YouTube -14 LUFS).
usage: python3 tools/tighten_voice.py <in audio> <out.wav> [keep_pause=0.18] [speed=1.12]
"""
import re, subprocess, sys
src, out = sys.argv[1], sys.argv[2]
keep = float(sys.argv[3]) if len(sys.argv) > 3 else 0.18
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.12
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]))
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", "silencedetect=noise=-38dB:d=0.22", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
# keep speech + a short natural pause in place of each long gap
segs, t = [], 0.0
for s, e in zip(starts, ends):
    if s <= 0.05:  # leading silence: drop
        t = e
        continue
    half = keep / 2
    segs.append((t, s + half))
    t = e - half
segs.append((t, dur))
segs = [(a, b) for a, b in segs if b - a > 0.02]
f = "".join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}];" for i, (a, b) in enumerate(segs))
f += "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[c];"
f += f"[c]atempo={speed},loudnorm=I=-14:TP=-1.5:LRA=9[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", f, "-map", "[o]", "-ar", "44100", "-ac", "1", out], check=True)
nd = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
print(f"{dur:.1f}s -> {nd:.1f}s  ({len(starts)} pauses shortened to {keep}s, speed x{speed}, -14 LUFS)")
