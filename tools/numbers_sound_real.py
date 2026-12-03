#!/usr/bin/env python3
"""Natural WINTER sound for numbers (Everyone Has a Number), built only from real recordings (no synthesized tones):
ambience per place (suburb + birds, house, school hall, night crickets + owl), real event sounds, a real heartbeat,
a real clock, and a tune played on real music-box notes. Sources: public/sfx_src (BigSoundBank.com, royalty-free, free for
commercial use) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/numbers_sound_real.py  ->  public/numbers/mix.wav"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/numbers/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a:
        i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = T["duration"] + 1.5
n = int(dur * SR)
out = np.zeros(n)
rng = np.random.default_rng(3)
_cache = {}
def load(name, rate=1.0):
    key = (name, rate)
    if key in _cache: return _cache[key]
    p = SRC / f"{name}.mp3" if (SRC / f"{name}.mp3").exists() else KEN / f"{name}.wav"
    sr_in = int(SR / rate)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(sr_in), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    x = x / max(1e-6, np.sqrt(np.mean(x ** 2)) * 8)  # normalise to a common loudness (rms = 1/8)
    _cache[key] = x
    return x
def db(v): return 10 ** (v / 20)
def put(t0, name, vol=-12.0, start=0.0, length=None, fade=0.05, rate=1.0):
    x = load(name, rate)
    s0 = int(start * SR)
    seg = x[s0:] if length is None else x[s0:s0 + int(length * SR)]
    seg = seg.copy()
    f = min(len(seg) // 2, int(fade * SR))
    if f > 0:
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR)
    m = min(len(seg), n - i)
    if m > 0: out[i:i + m] += seg[:m] * db(vol)
def bed(t0, t1, name, vol, start=0.0, fade=0.6):
    """looping ambience between t0 and t1 with soft fades"""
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

# ---------------------------------------------------------------- places (winter ambience: wind, no summer birds)
def snow(t0, t1, vol=-23, every=0.38):  # footsteps in snow = grass steps slowed a little (softer crunch)
    t = t0; k = 0
    while t < t1:
        put(t, f"step_grass_{k % 5}", vol + rng.uniform(-2, 1), rate=0.85); t += every * rng.uniform(0.92, 1.08); k += 1
day = [(0, at("n07")), (at("n09"), at("n10")), (at("n11@4"), at("n12"))]
for a, b in day:
    bed(a, b, "0904", -30, start=20); bed(a, b, "amb_street", -40)
put(at("n04"), "bird_1", -38); put(at("n09@3"), "bird_3", -38)
snow(0.6, at("n02@12"), -30); snow(0.3, at("n06"), -32, 0.42)   # the walkers on the pavement
put(at("n09@16"), "wood_knock_1", -34); put(at("n09@16") + 1.3, "wood_knock_3", -36)  # rocking chair on the porch boards
bed(at("n07"), at("n07@4"), "amb_house", -32)
bed(at("n07@4"), at("n08"), "amb_school_hall", -27)
bed(at("n08"), at("n09"), "amb_house", -32)
bed(at("n10"), at("n11@4"), "amb_house", -32)
# "the whole street went quiet": only a thin wind
bed(at("n12"), at("n14@9"), "0904", -37, start=60, fade=1.2)
# afternoon -> night: colder wind, the hallway clock, a far dog
bed(at("n14@9"), at("n18"), "0904", -33, start=90, fade=1.5)
bed(at("n14@13"), at("n18"), "amb_night", -40, fade=1.5)
put(at("n17@3"), "2954", -38, start=2, length=2.5)
bed(at("n18"), at("n21") - 0.2, "0904", -31, start=40)
# morning
bed(at("n21") - 0.2, dur, "0904", -31, start=10, fade=0.8); bed(at("n21") - 0.2, dur, "amb_street", -40)
put(at("n21") + 0.6, "bird_0", -32)
snow(at("n21"), at("n21@12"), -24, 0.4)

# ---------------------------------------------------------------- events
put(at("n07@6"), "1660", -20)
put(at("k01@3"), "1660", -18, start=1.0)
put(at("n08@5"), "1556", -16); put(at("n08@5") + 0.3, "2363", -26, length=2.2, fade=0.4)
put(at("n10@9"), "0627", -22, length=0.8)
put(at("n11@1") - 0.05, "1405", -12, start=0.1, length=1.4, fade=0.1)
put(at("n11@3"), "2363", -20, length=2.6, fade=0.5)
put(at("n11@4"), "1556", -18, rate=0.95)
put(at("n11@4") - 0.15, "door_open_0", -18)
snow(at("n11@4"), at("n11@8"), -22)
put(at("n11@10") - 0.05, "0218", -10, length=4.0, fade=0.05)
put(at("n12@8") - 1.5, "2371", -19, length=2.0, fade=0.15)   # tyres sliding to a stop on the icy road
for k, dt in enumerate([0.0, 0.25, 0.6, 0.9]):
    put(at("n12@14") + dt, f"door_open_{k % 2}", -24)
put(at("n12@15"), "3515", -31, start=10, length=4.0, fade=0.8)
put(at("m01") - 0.3, "door_open_1", -18)
snow(at("m01"), at("m01@4"), -21, 0.26)
put(at("n13@1") + 0.33, "hit_soft_2", -16)          # the mug lands in the snow (soft thud, no smash)
put(at("n13@4"), "cloth_1", -20); put(at("n13@4") + 0.2, "cloth_3", -22)
snow(at("n14"), at("n14@2"), -24)
put(at("n14@4"), "wood_knock_0", -26); put(at("n14@4") + 0.15, "cloth_2", -24)
put(at("n15") - 2.0, "0007", -20, length=3.2, fade=0.3)
put(at("n15@9") - 0.05, "0218", -9, length=3.5)
put(at("n16@5"), "0218", -10, length=2.6, rate=1.35)
put(at("m02") - 0.4, "door_open_0", -16)
put(at("n18@1"), "1318", -16, start=4.0, length=at("n18@13") - at("n18@1") + 0.2, fade=0.15, rate=0.92)
put(at("n18@13"), "cloth_4", -18)
put(at("h04@3"), "cloth_0", -20)
put(at("n19@6"), "1405", -20, start=0.1, length=1.6, fade=0.2)

# ---------------------------------------------------------------- music: a tune on real music-box notes
NOTES = {"C": "1867", "D#": "1869", "F": "1870", "G": "1871"}
SEMI = {"C": 0, "D#": 3, "F": 5, "G": 7}
def note(t0, nm, octave=0, vol=-24):
    # pitch by resampling the real note (one octave up = rate 2)
    put(t0, NOTES[nm], vol, length=2.2, fade=0.02, rate=2 ** octave)
TUNE = [("G", 0), ("D#", 0), ("F", 0), ("C", 0), ("D#", 0), ("G", 0), ("F", 0), ("D#", 0)]
def tune(t0, t1, vol=-24, step=0.5):
    t = t0; k = 0
    while t < t1 - 0.4:
        nm, o = TUNE[k % len(TUNE)]; note(t, nm, o, vol + (2 if k % 4 == 0 else 0)); t += step; k += 1
tune(0.4, at("n05"), -27)
tune(at("n08"), at("n09"), -28, 0.42)
tune(at("n10"), at("n11@4"), -27, 0.42)
tune(at("n19@6"), at("n21"), -24, 0.62)
tune(at("n21"), dur - 0.8, -23, 0.5)

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/numbers/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/numbers/mix.wav", mix.astype(np.float32), SR)
print("ok", round(dur, 1))
