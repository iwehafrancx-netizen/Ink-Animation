#!/usr/bin/env python3
"""Sound for the Santa Short (IShowSpeed Is Your Secret Santa) (IShowSpeed Crashes Your Birthday Party), built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/santa_sound.py  ->  public/santa/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/santa/timings.json").read_text())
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
# ---------------------------------------------------------------- places (times = shot places in Santa.tsx)
ISP = 7.15; GIVE = 8.08; IF = 10.43; N03 = at("n03"); N04 = at("n04"); T01 = at("t01")
OLI = 33.73; N09 = at("n09"); N11 = at("n11"); N12 = at("n12"); N13 = at("n13"); N15 = at("n15"); N16 = at("n16")
N23 = at("n23"); N24 = at("n24"); ISP3 = 113.34
bed(0, 3.2, "amb_suburb", -30, fade=0.2); bed(0, 3.2, "0904", -38, start=10)
bed(3.2, ISP, "amb_school_hall", -32, fade=0.15); bed(3.2, ISP, "1660", -40, fade=0.3)
bed(ISP, GIVE, "0904", -30, start=30); bed(GIVE, IF, "amb_house", -36); bed(IF, N03, "0904", -30, start=50)
bed(N03, N04, "amb_school_hall", -32); bed(N03, N04, "1660", -36)
bed(N04, T01, "amb_suburb", -30); bed(N04, T01, "0904", -38, start=20)
bed(T01, OLI, "amb_school_hall", -32); bed(T01, at("n06") + 4.0, "1660", -40)
bed(OLI, N09, "0904", -30, start=90)
bed(N09, N11, "amb_school_hall", -34)
bed(N11, N12, "amb_street", -36); bed(N12, N13, "amb_house", -32); bed(N13, N15, "amb_house", -34)
bed(N15, N16, "0904", -28, start=120)
bed(N16, N23, "0904", -38, start=140); bed(N16, N23, "0007", -36)       # wind outside + the clock ticking
bed(N23, N24, "amb_house", -32); bed(N23, N24, "bird_0", -40)
bed(N24, ISP3, "amb_school_hall", -32); bed(N24, ISP3 - 1.8, "1660", -40)
bed(ISP3, dur, "0904", -28, start=160)
# ---------------------------------------------------------------- events
steps(0.2, 3.0, "concrete", -30, every=0.4)
put(ISP - 0.05, "0218", -12, length=1.8)                    # heartbeat on the name
put(at("n02") + 11.21 - at("n02") - 0.1, "whoosh_2", -22, rate=0.7)
put(11.21, "0218", -14, length=1.2)
put(N03 + 0.3, "1660", -26, length=1.6, fade=0.3)           # kids laugh it off
put(N04 - 0.3, "door_open_1", -24); put(N04 + 0.6, "door_close_1", -28)
steps(N04 + 0.2, T01 - 0.1, "concrete", -30, every=0.38)
put(T01 - 0.1, "1405", -30, start=0.2, length=0.8, fade=0.1)
for tt in (20.3, 21.1, 21.9): put(tt, "cloth_1", -28)       # hands in the hat
put(22.92, "cloth_4", -24, rate=1.3)                         # unfold the paper
put(26.81, "0218", -10, length=2.0)                          # IShowSpeed (red)
put(27.93, "metal_0", -40)
put(OLI + 0.2, "cloth_0", -26)
steps(OLI, 35.4, "grass", -24, every=0.55)                   # heavy steps in the snow
put(37.71, "metal_heavy_2", -24, echo=0.6); put(37.8, "0218", -12, length=1.6)
put(N09 + 0.1, "0007", -26, length=1.6)                      # the empty desk: a clock ticks
put(N11, "door_open_0", -26); put(N11 + 0.1, "plate_0", -34)  # shop bell-ish
steps(N11 + 0.2, 44.4, "wood", -30, every=0.33)
put(44.69, "hit_soft_light_0", -26); put(45.38, "metal_1", -30); put(46.17, "ui_glitch_0", -26)
put(N12 + 0.1, "door_open_1", -28); steps(N12 + 0.3, N12 + 1.3, "wood", -30, every=0.35)
put(50.6, "cloth_2", -32)                                    # wrapping paper
steps(56.1, 56.9, "carpet", -28, every=0.35)
put(57.95, "ui_pop_1", -30)                                  # the idea
put(58.8, "cloth_3", -26); put(59.2, "cloth_5", -28)        # wrapping
steps(60.1, 61.3, "wood", -28, every=0.3)
put(61.31, "0218", -16, length=1.0)
put(62.04, "bodyfall_2", -10, rate=0.55, length=0.9, fade=0.02)   # landed (heavy)
put(62.06, "metal_heavy_0", -26, rate=0.7)
put(64.86, "bodyfall_0", -12, rate=0.5, length=0.8, fade=0.02)    # one big foot
put(65.5, "bodyfall_4", -11, rate=0.48, length=0.8, fade=0.02)    # another
steps(66.4, 67.4, "carpet", -34, every=0.42)                      # Leo creeps
put(68.4, "cloth_5", -22, rate=0.6); put(69.0, "wood_knock_1", -30, rate=0.6); put(69.5, "cloth_1", -24, rate=0.6)
put(70.1, "bodyfall_1", -18, rate=0.6, length=0.6)
for i, tt in enumerate((70.5, 70.9, 71.3, 71.7)): put(tt, f"cloth_{i}", -24, rate=0.55)   # unfolding
put(72.1, "0218", -10, length=3.0); put(79.07, "0218", -12, length=2.0)
put(81.48, "metal_heavy_3", -26, echo=0.7)
put(82.7, "step_wood_0", -22, rate=0.6); put(83.3, "step_wood_2", -22, rate=0.6)
put(84.45, "cloth_2", -30, rate=1.4)                         # sniff
for i in range(6): put(85.2 + i * 0.11, "hit_soft_light_1", -30, rate=1.2)   # shaking the box
for i in range(5): put(87.5 + i * 0.22, f"cloth_{i}", -20, rate=1.45, length=0.3)  # ripping paper
put(89.29, "ui_maximize_0", -32)
put(93.44, "0218", -16, length=1.0)
put(at("s02") - 0.05, "metal_heavy_1", -22, echo=0.8); put(at("s02") + 0.05, "bodyfall_3", -16, rate=0.7)
put(97.1, "1660", -30, rate=0.7, length=1.2)
steps(97.9, 98.8, "wood", -22, every=0.45)
put(99.2, "cloth_4", -22, rate=0.6); put(99.7, "wood_knock_2", -28, rate=0.6); put(100.2, "bodyfall_2", -26, rate=0.5)
put(N23 + 0.3, "bird_1", -32)
put(103.4, "cloth_3", -24, rate=1.3); put(104.3, "2363", -30, length=1.2, fade=0.3)
put(N24 + 0.1, "1405", -30, start=0.1, length=1.0, fade=0.2)
put(110.0, "cloth_1", -28); put(112.07, "0218", -10, length=2.0)
put(ISP3, "metal_heavy_0", -28, echo=0.7); put(dur - 2.6, "1660", -24, rate=0.6, length=1.8, fade=0.3)
# ---------------------------------------------------------------- music: the creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 2)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.16)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(N15 - 0.1, N15, 0.16, 0.0); g[int(N15 * SR):int(72.0 * SR)] = 0.0
ramp(72.0, 73.0, 0.0, 0.22); ramp(at("s02") - 0.1, at("s02"), 0.22, 0.0); g[int(at("s02") * SR):int(N23 * SR)] = 0.0
ramp(N23, N23 + 0.5, 0.0, 0.16); ramp(ISP3 - 0.2, ISP3, 0.16, 0.24)
music *= g
# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/santa/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/santa/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/santa/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/santa/mix.wav")], check=True)
print("ok", round(dur, 1))
