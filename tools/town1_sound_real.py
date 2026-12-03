#!/usr/bin/env python3
"""Natural sound for town1, built only from real recordings (no synthesized tones):
ambience per place (suburb + birds, house, school hall, night crickets + owl), real event sounds, a real heartbeat,
a real clock, and a tune played on real music-box notes. Sources: public/sfx_src (BigSoundBank.com, royalty-free, free for
commercial use) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/town1_sound_real.py  ->  public/town1/mix.wav"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/town1/timings.json").read_text())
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
day_street = [(0, at("n07")), (at("n09"), at("n10")), (at("n11@4"), at("n12"))]
for a, b in day_street:
    bed(a, b, "amb_suburb", -30); bed(a, b, "0904", -34, start=20)
put(1.2, "bird_0", -28); put(at("n04"), "bird_2", -30); put(at("n09@3"), "bird_1", -30); put(at("n11@6"), "bird_3", -30)
bed(at("n07"), at("n07@4"), "amb_house", -32)
bed(at("n07@4"), at("n08"), "amb_school_hall", -27)
bed(at("n08"), at("n08@12"), "amb_house", -32)
bed(at("n08@12"), at("n09"), "amb_house", -36)
bed(at("n10"), at("n11@4"), "amb_house", -32)
# "the whole street went quiet": everything drops away, only a thin wind remains
bed(at("n12"), at("n14@9"), "0904", -38, start=60, fade=1.2)
bed(at("n13@8"), at("n14@9"), "amb_suburb", -36, fade=1.5)
# evening -> night
bed(at("n14@9"), at("n14@13") + 1, "amb_suburb", -33, fade=1.2)
bed(at("n14@13"), at("n21") - 0.2, "1880", -29, start=30, fade=1.5)
put(at("n14@17"), "1763", -30, length=3)
put(at("n17@3"), "2954", -36, start=2, length=2.5)
# morning
bed(at("n21") - 0.2, dur, "amb_suburb", -30, fade=0.8); bed(at("n21") - 0.2, dur, "0904", -36)
put(at("n21") + 0.4, "bird_0", -26); put(at("n21@12"), "bird_2", -28)

# ---------------------------------------------------------------- events
# school: kids laughing at Leo
put(at("n07@6"), "1660", -20)
put(at("k01@3"), "1660", -18, start=1.0)
# party every day: party horn + little cheer
put(at("n08@5"), "1556", -16); put(at("n08@5") + 0.3, "2363", -26, length=2.2, fade=0.4)
# birthday: cake set down, Leo blows (a real breath out), family claps
put(at("n10@9"), "0627", -22, length=0.8)
put(at("n11@1") - 0.05, "1405", -12, start=0.1, length=1.4, fade=0.1)
put(at("n11@3"), "2363", -20, length=2.6, fade=0.5)
put(at("n11@4"), "1556", -18, rate=0.95)
# outside: door, steps on grass
put(at("n11@4") - 0.15, "door_open_0", -18)
steps(at("n11@4"), at("n11@7"), "grass", -22)
# ZERO: a real heartbeat, loud and close, then fading under the scene
put(at("n11@10") - 0.05, "0218", -10, length=4.0, fade=0.05)
# car brakes hard
put(at("n12@7") - 1.15, "2371", -15, start=0.0, length=2.6, fade=0.1)
# neighbours come out: doors + a murmur
for k, dt in enumerate([0.0, 0.25, 0.6, 0.9]):
    put(at("n12@14") + dt, f"door_open_{k % 2}", -24)
put(at("n12@15"), "3515", -31, start=10, length=4.0, fade=0.8)
# mom: door + steps + the mug smashing on the ground
put(at("n12@14") - 0.1, "door_open_1", -18)
steps(at("m01"), at("m01@4"), "grass", -21)
put(at("n13@1") + 0.33, "plate_2", -12)
put(at("n13@1") + 0.36, "plate_4", -16)
put(at("n13@4"), "cloth_1", -20); put(at("n13@4") + 0.2, "cloth_3", -22)
put(at("n14"), "wood_knock_0", -26)  # sitting down on the wooden step
put(at("n14") + 0.15, "cloth_2", -24)
# the clock in the hallway before midnight, then the heartbeat as the number moves
put(at("n15") - 2.0, "0007", -20, length=3.2, fade=0.3)
put(at("n15@9") - 0.05, "0218", -9, length=3.5)
put(at("n16@5"), "0218", -10, length=2.6, rate=1.35)  # faster heartbeat as it counts faster
# mom runs out
put(at("m02") - 0.25, "door_open_0", -16)
steps(at("m02"), at("m02@2"), "wood", -20, every=0.22)
# Leo runs across the street (real fast footsteps on concrete)
put(at("n18@1"), "1318", -14, start=4.0, length=at("n18@11") - at("n18@1") + 0.2, fade=0.15)
put(at("n18@11"), "cloth_4", -18)
# Hale: he settles back and falls asleep (a soft sigh), Leo kneels
put(at("h04@3"), "cloth_0", -20)
put(at("n19@6"), "1405", -20, start=0.1, length=1.6, fade=0.2)
# family runs over
steps(at("n20@4"), at("n20@10"), "concrete", -22, every=0.22)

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
tune(at("n08"), at("n08@12"), -28, 0.42)
tune(at("n10"), at("n11@4"), -27, 0.42)
tune(at("n19@6"), at("n21"), -24, 0.62)
tune(at("n21"), dur - 0.8, -23, 0.5)

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/town1/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/town1/mix.wav", mix.astype(np.float32), SR)
print("ok", round(dur, 1))
