#!/usr/bin/env python3
"""Our own creepy music-box tune (Dec 2026, made to match the feel of the viral Roblox horror-story Shorts the user sent:
quiet, slow ~84 bpm, high music-box notes with half-step clashes C#-D / F-F#, a soft low bell on each bar).
Built ONLY from real music-box recordings (BigSoundBank 1867=C5, 1869=D#5, 1870=F5, 1871=G5), re-pitched by resampling.
Writes public/music/creepy_box.wav (about 72 s; loop it for longer videos). Used under every story video from now on."""
import numpy as np, soundfile as sf, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SR = 48000
SAMPLES = {72: '1867', 75: '1869', 77: '1870', 79: '1871'}  # midi: file
_c = {}
def raw(name):
    if name not in _c:
        a = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ROOT / f'public/sfx_src/{name}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        _c[name] = np.frombuffer(a, dtype=np.float32).copy()
    return _c[name]
def note(midi, length=2.4):
    base = min(SAMPLES, key=lambda m: abs(m - midi))
    a = raw(SAMPLES[base])
    rate = 2 ** ((midi - base) / 12)
    n = int(length * SR)
    idx = np.arange(n) * rate
    idx = idx[idx < len(a) - 1]
    out = np.interp(idx, np.arange(len(a)), a)
    fade = np.ones(len(out)); k = int(0.15 * SR); fade[-k:] = np.linspace(1, 0, k)
    return out * fade
N = {'G#4': 68, 'A4': 69, 'A#4': 70, 'C5': 72, 'C#5': 73, 'D5': 74, 'F5': 77, 'F#5': 78, 'A5': 81, 'D4': 62, 'A#3': 58, 'A3': 57}
E8 = 60 / 84 / 2
A_ = ['D5', '-', 'C#5', '-', 'D5', '-', 'A4', '-', 'F5', '-', 'F#5', '-', 'F5', '-', 'D5', '-', 'A#4', '-', 'A4', '-', 'A#4', '-', 'D5', '-', 'C#5', '-', '-', '-', 'A4', '-', '-', '-']
B_ = ['F5', '-', 'F#5', '-', 'F5', '-', 'C#5', '-', 'D5', '-', '-', '-', 'A4', '-', '-', '-', 'A#4', '-', 'A4', '-', 'G#4', '-', 'A4', '-', 'D5', '-', '-', '-', '-', '-', '-', '-']
C_ = ['A5', '-', 'F#5', '-', 'F5', '-', 'D5', '-', 'C#5', '-', 'D5', '-', 'A4', '-', '-', '-', 'A#4', '-', 'C#5', '-', 'D5', '-', 'F5', '-', 'F#5', '-', '-', '-', 'D5', '-', '-', '-']
SONG = A_ + B_ + A_ + C_
BASS = ['D4', 'A#3', 'D4', 'A3']
dur = 72.0
out = np.zeros(int((dur + 3) * SR))
def put(t, x, g):
    i = int(t * SR); j = min(len(out), i + len(x)); out[i:j] += x[:j - i] * g
t = 0.0; k = 0; bar = 0
rng = np.random.default_rng(5)
while t < dur:
    nm = SONG[k % len(SONG)]
    if k % 8 == 0:
        put(t, note(N[BASS[bar % 4]], 3.5), 0.45); bar += 1
    if nm != '-':
        put(t + rng.uniform(-0.006, 0.006), note(N[nm]), 0.8 if k % 8 == 0 else 0.62)
    t += E8; k += 1
out = out[: int(dur * SR)]
# a touch of room: short echo
d = int(0.23 * SR); out[d:] += out[:-d] * 0.22
out /= np.abs(out).max() / 0.8
k = int(2.0 * SR); out[-k:] *= np.linspace(1, 0, k)
sf.write(ROOT / 'public/music/creepy_box.wav', out.astype(np.float32), SR)
print('ok', dur)
