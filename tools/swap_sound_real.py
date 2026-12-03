#!/usr/bin/env python3
"""Natural sound for town1, built only from real recordings (no synthesized tones):
ambience per place (suburb + birds, house, school hall, night crickets + owl), real event sounds, a real heartbeat,
a real clock, and a tune played on real music-box notes. Sources: public/sfx_src (BigSoundBank.com, royalty-free, free for
commercial use) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/town1_sound_real.py  ->  public/town2/mix_lake.wav"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/town2/timings.json").read_text())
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

# ---------------------------------------------------------------- places (ambience)
day = [(0, at("n02@11")), (at("n02@17"), at("n05")), (at("n06"), at("n07")), (at("n10"), at("n12")), (at("n18"), at("n19")), (at("n22"), at("n23")), (at("n24"), dur)]
for a, b in day:  # summer lake town: park ambience, birds, a soft breeze off the water
    bed(a, b, "amb_park", -31, fade=0.3); bed(a, b, "amb_suburb", -36, fade=0.3); bed(a, b, "0904", -38, start=20, fade=0.3)
put(0.8, "bird_0", -27); put(at("n03"), "bird_2", -30); put(at("n10@3"), "bird_1", -29); put(at("n24") + 0.3, "bird_3", -28)
bed(at("n02@11"), at("n02@17"), "1880", -30, start=10, fade=0.3)
bed(at("n05"), at("n06"), "amb_house", -32); bed(at("n19"), at("n21"), "amb_house", -32); bed(at("n23"), at("n24"), "amb_house", -32)
bed(at("n07"), at("n08"), "amb_house", -34); bed(at("n09"), at("n09@4"), "amb_house", -34)
bed(at("n08"), at("n09"), "1880", -34, start=40); bed(at("n12"), at("n12@9"), "1880", -34, start=50); bed(at("n17@7"), at("n18"), "1880", -34, start=60)
bed(at("n09@4"), at("n10"), "amb_school_hall", -27)
bed(at("n12@9"), at("n18"), "amb_house", -36); bed(at("n21@5"), at("n22"), "amb_house", -38)
bed(at("n21"), at("n21@5"), "1880", -30, start=20)
# ---------------------------------------------------------------- events
steps(0.0, at("n01@8"), "concrete", -26)
put(at("n03@11") - 0.1, "cloth_1", -20); put(at("n03@11"), "2363", -27, length=1.6, fade=0.3)
steps(at("n02@17"), at("n04@4"), "concrete", -27)
put(at("n04@12"), "metal_0", -20)
put(at("n04@9") - 0.1, "door_open_0", -22)
put(at("n05@10"), "plate_0", -26); put(at("l01@3"), "1660", -24, length=1.5)
put(at("n06@7"), "1660", -22); put(at("n06@9"), "1660", -24)
put(at("n07@13"), "1405", -18, start=0.1, length=1.2)
put(at("n08@3"), "1405", -26, start=0.1, length=1.0); put(at("n08@5"), "bodyfall_0", -22); put(at("n08@8"), "3312", -24, length=2.0) if (SRC / "3312.mp3").exists() else None
put(at("n09@6"), "1660", -20); put(at("b01@3"), "1660", -18, start=1.0)
put(at("p01"), "2363", -28, length=1.5, fade=0.3)
put(at("n12") - 0.25, "door_close_0", -22)
put(at("n12@6"), "1405", -22, start=0.1, length=1.4)
put(at("n13"), "cloth_2", -18); put(at("n13@8"), "wood_knock_1", -26)
put(at("s01@1"), "cloth_4", -18); steps(at("s01"), at("s01@4"), "wood", -22, every=0.2)
put(at("n14@5"), "0007", -18, length=2.8)
put(at("n14@6"), "0007", -22, start=1.0, length=2.4, rate=1.1)
steps(at("n14"), at("n14@5"), "wood", -22); steps(at("n14@8"), at("n14@11"), "wood", -21, every=0.2); steps(at("n14@13"), at("n14@16"), "wood", -22)
put(at("n15@7"), "0218", -14, length=2.5)
put(at("n16@10"), "0007", -18, length=3.0)
put(at("n17@7"), "1405", -24, start=0.1, length=1.4)
put(at("n18") - 0.2, "door_open_1", -16); put(at("n18@1"), "1318", -15, start=4.0, length=at("n18@12") - at("n18@1"), fade=0.1)
steps(at("n18@12"), at("n18@20"), "concrete", -21, every=0.3); put(at("n18@16"), "3515", -32, start=8, length=3.0, fade=0.6)
put(at("n18@24"), "1318", -15, start=8.0, length=at("n19") - at("n18@24"), fade=0.1)
put(at("n19") - 0.15, "door_open_0", -18)
put(at("n19@11"), "plate_1", -30)
put(at("n20@7"), "plate_3", -24); put(at("n20@15"), "3312", -18, length=2.0) if (SRC / "3312.mp3").exists() else None
put(at("n21"), "0007", -22, length=2.0)
put(at("n22@17"), "1405", -14, start=0.0, length=0.9)
put(at("n23"), "1660", -26)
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
TUNE = [("G", 0), ("D#", 0), ("F", 0), ("C", 0), ("D#", 0), ("G", 0), ("F", 0), ("D#", 0)]
def tune(t0, t1, vol=-24, step=0.5):
    t = t0; k = 0
    while t < t1 - 0.4:
        nm, o = TUNE[k % len(TUNE)]; note(t, nm, o, vol + (2 if k % 4 == 0 else 0)); t += step; k += 1
tune(0.4, at("n06"), -28, 0.42)
tune(at("n19"), at("n19@4"), -28, 0.5)
tune(at("m02@4"), at("n21"), -24, 0.6)
tune(at("n22"), dur - 0.8, -24, 0.45)
# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/town2/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/town2/mix_lake.wav", mix.astype(np.float32), SR)
print("ok", round(dur, 1))
