#!/usr/bin/env python3
"""Sound for "IShowSpeed Takes The Fastest Kid" (race mystery), built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/race_sound.py  ->  public/race/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/race/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a:
        i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = T["duration"]
n = int(dur * SR)
out = np.zeros(n)
rng = np.random.default_rng(5)
_cache = {}
def load(name, rate=1.0):
    key = (name, rate)
    if key in _cache: return _cache[key]
    p = SRC / f"{name}.mp3" if (SRC / f"{name}.mp3").exists() else KEN / f"{name}.wav"
    sr_in = int(SR / rate)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(sr_in), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    x = x / max(1e-6, np.sqrt(np.mean(x ** 2)) * 8)
    _cache[key] = x
    return x
def db(v): return 10 ** (v / 20)
def put(t0, name, vol=-12.0, start=0.0, length=None, fade=0.05, rate=1.0, echo=0):
    x = load(name, rate)
    s0 = int(start * SR)
    seg = (x[s0:] if length is None else x[s0:s0 + int(length * SR)]).copy()
    f = min(len(seg) // 2, int(fade * SR))
    if f > 0:
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    if echo:  # a stone-well echo: delayed, darker copies
        y = np.concatenate([seg, np.zeros(int(1.6 * SR))])
        for k, (dly, g) in enumerate([(0.11, 0.6), (0.23, 0.42), (0.37, 0.3), (0.52, 0.2), (0.7, 0.12)]):
            d = int(dly * SR); z = np.zeros_like(y); z[d:] = y[:len(y) - d]
            z = np.convolve(z, np.ones(6 + 4 * k) / (6 + 4 * k), mode="same")
            y = y + z * g * echo
        seg = y
    i = int(t0 * SR)
    m = min(len(seg), n - i)
    if m > 0: out[i:i + m] += seg[:m] * db(vol)
def bed(t0, t1, name, vol, start=0.0, fade=0.4):
    x = load(name)
    length = t1 - t0
    if length <= 0: return
    need = int(length * SR); s0 = int(start * SR) % len(x)
    seg = np.concatenate([x[s0:], x] * (need // len(x) + 2))[:need].copy()
    f = min(need // 2, int(fade * SR))
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); m = min(need, n - i)
    out[i:i + m] += seg[:m] * db(vol)
def steps(t0, t1, kind, vol=-20, every=0.36):
    t = t0; k = 0
    while t < t1:
        put(t, f"step_{kind}_{k % 5}", vol + rng.uniform(-2, 1)); t += every * rng.uniform(0.92, 1.08); k += 1
def dog(t0, vol, k=0):
    put(t0, "2954", vol, start=2 + (k % 3) * 0.7, length=0.9, fade=0.04)


def w(id, word, frm=0):
    ws = L[id]["words"]
    for i in range(frm, len(ws)):
        if ws[i]["text"].lower().strip(",.!?").startswith(word): return ws[i]["start"]
    raise KeyError(word)
# ---------------------------------------------------------------- places (times = shots in src/episodes/race/Race.tsx)
dur = T["duration"]
def crowd(t0, vol=-22, length=1.8): put(t0, "1318", vol, start=4, length=length, fade=0.2)
def whistle(t0, vol=-16, length=0.8): put(t0, "1017", vol, start=0.4, length=length)
def boom(t0, vol=-12, length=1.6): put(t0, "0218", vol, length=length)
# ambience beds per place
bed(0, 1.68, "0904", -34, start=5)                       # wind in the sky
bed(1.68, 3.41, "amb_school_hall", -30); bed(1.68, 3.41, "1660", -36)
bed(3.41, 5.0, "amb_park", -32)
bed(5.0, 6.53, "0904", -30, start=20)
bed(6.53, 8.39, "amb_night", -30); bed(6.53, 8.39, "0904", -36, start=40)
bed(8.39, 12.89, "amb_house", -34); bed(8.39, 12.89, "0904", -40, start=60)
bed(12.89, 16.23, "amb_school_hall", -32)
bed(16.23, 17.52, "amb_school_hall", -30); bed(16.23, 17.52, "1660", -34)
bed(17.52, 30.15, "amb_park", -30)
bed(30.15, 33.49, "amb_house", -36); bed(30.15, 33.49, "0007", -38)
bed(33.49, 34.67, "0904", -28, start=80)
bed(34.67, 35.84, "amb_school_hall", -32)
bed(35.84, 40.2, "amb_suburb", -30)
bed(40.2, 51.72, "amb_house", -34)
bed(51.72, 69.74, "amb_school_hall", -33)
bed(63.94, 67.24, "amb_park", -34)
bed(69.74, 77.69, "0904", -28, start=100); bed(69.74, 77.69, "amb_night", -34)
bed(77.69, 97.6, "0904", -32, start=130); bed(77.69, 97.6, "amb_night", -36)
bed(97.6, 98.31, "amb_night", -30)
bed(98.31, 100.25, "amb_house", -36); bed(98.31, 100.25, "0007", -36)
bed(100.25, 125.64, "0904", -34, start=150); bed(101.6, 125.64, "0007", -40)
bed(125.64, 130.27, "0904", -26, start=170)
bed(130.27, 134.2, "amb_suburb", -30); bed(130.27, 132.14, "bird_0", -36)
bed(134.2, dur, "amb_park", -30)
# ---------------------------------------------------------------- events
put(0.1, "whoosh_2", -26, rate=0.6)                        # dive from the sky
put(1.6, "whoosh_1", -24)                                  # in through the window
put(2.0, "1660", -26, length=1.4, fade=0.2)                # the class cheers
crowd(3.45, -20, 1.5); steps(3.4, 4.2, "concrete", -26, every=0.22)
put(5.0, "0904", -24, start=200, length=1.5)               # the open window, wind
put(5.1, "cloth_2", -28, rate=0.7)
steps(6.6, 8.3, "grass", -30, every=0.5)
put(8.45, "cloth_3", -30, rate=0.7); boom(10.45, -18, 1.0); boom(12.0, -16, 1.2)
steps(13.0, 15.8, "tile", -36, every=0.5)
put(16.3, "1660", -24, length=1.3, fade=0.2)               # Leo laughs with his friends
steps(17.5, 19.2, "grass", -28, every=0.2)
crowd(19.35, -26, 1.8)
whistle(21.09, -14)
crowd(21.2, -20, 2.4)
steps(21.3, 23.6, "grass", -24, every=0.14)
put(22.8, "bodyfall_1", -22); put(23.1, "bodyfall_3", -22); put(23.4, "bodyfall_0", -24)   # racers fall on the ice
put(23.75, "2371", -22, length=2.6, fade=0.3)              # the long slide on the ice
put(26.2, "1556", -22)
# "nobody cheered": silence, one cough of wind
put(28.8, "cloth_1", -28); put(28.9, "metal_0", -34)
steps(30.2, 31.4, "wood", -30, every=0.4); put(31.6, "cloth_4", -26, rate=1.3)
boom(33.5, -10, 2.0)
put(35.9, "door_close_1", -26)
steps(37.3, 40.1, "concrete", -30, every=0.33)
put(40.25, "door_open_1", -28)
put(47.4, "cloth_0", -30); boom(48.6, -16, 1.2)
steps(51.8, 53.4, "tile", -30, every=0.33)
put(57.85, "ui_scratch_0", -30); put(58.4, "ui_scratch_1", -30)
boom(61.95, -10, 2.0)
put(63.9, "ui_pop_1", -32)
crowd(64.9, -24, 1.6)
put(67.3, "0218", -16, length=1.2)
put(70.6, "0904", -26, start=210, length=2.0)
put(72.3, "0218", -14, length=1.2)
steps(73.5, 77.5, "grass", -26, every=0.24)
put(77.72, "metal_heavy_2", -22, echo=0.5)                 # the floodlights come on
for i in range(10): put(78.5 + i * 0.85, "cloth_5", -36, rate=1.6, length=0.3)  # skates
boom(83.5, -10, 2.5)
put(87.9, "0218", -14, length=1.2); boom(89.3, -12, 1.6)
put(90.7, "metal_1", -30)                                  # stopwatch click
put(92.0, "metal_heavy_3", -22, echo=0.8)
for i in range(6): put(93.3 + i * 0.75, "cloth_5", -36, rate=1.5, length=0.3)
steps(97.6, 98.3, "grass", -24, every=0.2)
for i in range(4): put(98.35 + i * 0.22, "cloth_2", -32, rate=1.4, length=0.2)   # brush strokes
put(101.1, "0007", -26, length=1.2)                       # midnight tick
put(102.35, "door_open_0", -22, rate=0.6)                  # the window creaks open
put(102.5, "0904", -22, start=240, length=2.4)
put(103.4, "bodyfall_2", -16, rate=0.5, length=0.7); put(104.2, "bodyfall_4", -16, rate=0.5, length=0.7)
boom(104.7, -12, 2.0)
put(110.7, "cloth_1", -28); put(112.4, "wood_knock_1", -26); put(112.8, "cloth_3", -28)
boom(115.8, -18, 1.4)
put(122.0, "ui_maximize_0", -30)
put(122.79, "metal_heavy_1", -22, echo=0.6)
put(125.7, "whoosh_2", -20)
for i in range(18): put(126.0 + i * 0.22, f"step_wood_{i % 5}", -22, rate=0.7)  # big feet on the roofs
for zc in (17, 0, -17, -34):
    tc = 125.69 + (23 - zc) / 14.5
    if tc < 130: put(tc, "whoosh_1", -22, rate=0.8)
steps(130.3, 132.1, "grass", -30, every=0.4)
put(132.3, "1660", -22, length=1.6, fade=0.3)
crowd(134.3, -28, 2.0)
steps(134.3, 138.8, "grass", -32, every=0.3)
for i in range(10): put(137.3 + i * 0.16, f"step_concrete_{i % 5}", -22, rate=0.7)
crowd(139.1, -14, 2.8)
put(139.8, "1660", -24, length=2.0, fade=0.3)
# ---------------------------------------------------------------- music: the creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 3)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.15)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(19.0, 19.3, 0.15, 0.06); ramp(26.9, 27.1, 0.06, 0.0); g[int(27.1 * SR):int(30.1 * SR)] = 0.0; ramp(30.1, 30.6, 0.0, 0.16)
ramp(91.8, 92.0, 0.18, 0.0); g[int(92.0 * SR):int(93.2 * SR)] = 0.0; ramp(93.2, 93.6, 0.0, 0.16)
ramp(122.5, 122.77, 0.16, 0.0); g[int(122.77 * SR):int(125.6 * SR)] = 0.0; ramp(125.6, 126.2, 0.0, 0.2)
ramp(134.0, 134.4, 0.2, 0.12)
music *= g
# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/race/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/race/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/race/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/race/mix.wav")], check=True)
print("ok", round(dur, 1))
