#!/usr/bin/env python3
"""Sound for "Kai Cenat Is In Your Christmas Present", built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/cenat_sound.py  ->  public/cenat/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/cenat/timings.json").read_text())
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
S = lambda i: L[i]["start"]
dur = T["duration"]
def crowd(t0, vol=-22, length=1.8): put(t0, "1318", vol, start=4, length=length, fade=0.2)
def boom(t0, vol=-12, length=1.6): put(t0, "0218", vol, length=length)
# ---------------------------------------------------------------- ambience per place (shots in src/episodes/cenat/Cenat.tsx)
morning = w("n01", "and"); n02 = S("n02"); paper = w("n02", "purple")
bed(0, 1.6, "0904", -34, start=5)
bed(1.6, morning, "amb_house", -34); bed(1.6, morning, "0007", -40)
bed(morning, n02, "amb_suburb", -32); bed(morning, n02, "bird_0", -38)
bed(n02, paper, "amb_night", -30); bed(n02, paper, "0904", -36, start=40)
bed(paper, S("n03"), "amb_house", -36)
bed(S("n03"), S("n04"), "amb_school_hall", -32)
bed(S("n04"), w("n04", "his"), "amb_school_hall", -30); bed(S("n04"), w("n04", "his"), "1660", -36)
bed(w("n04", "his"), S("n06"), "amb_house", -34)
bed(S("n06"), w("n06", "and"), "amb_suburb", -30)
bed(w("n06", "and"), S("m01"), "amb_house", -34)
bed(S("m01"), S("n07"), "amb_night", -30)
bed(S("n07"), w("n08", "he") + 0.6, "amb_house", -34); bed(S("n07"), w("n08", "he"), "0007", -40)
bed(w("n08", "he") + 0.6, w("n09", "maya", 5), "amb_suburb", -30)
bed(w("n09", "maya", 5), S("n11"), "amb_house", -34)
bed(S("n11"), S("n12"), "amb_school_hall", -36); bed(S("n13"), S("n14"), "amb_school_hall", -36)
bed(S("n12"), S("n13"), "amb_night", -34); bed(S("n12"), S("n13"), "0007", -36)
bed(S("n14"), S("n15"), "amb_park", -30); bed(w("n14", "every"), w("n14", "leo", 3), "1318", -30, start=10)
bed(S("n15"), dur, "amb_night", -38)
bed(w("n17", "he", 5), S("l03"), "1318", -26, start=20); bed(w("n18", "hearts"), w("n18", "for"), "1318", -24, start=30)
bed(S("n20"), S("n21"), "1318", -26, start=40)
bed(S("n21"), dur, "amb_suburb", -34); bed(w("n21", "and"), dur, "bird_0", -38)
# ---------------------------------------------------------------- events
put(0.1, "whoosh_2", -26, rate=0.6); put(1.5, "whoosh_1", -24)
steps(1.7, 3.3, "wood", -30, every=0.38)
put(w("n01", "under") + 0.4, "cloth_2", -28)
put(morning + 0.1, "0904", -24, start=200, length=1.4); put(morning + 0.2, "cloth_3", -28, rate=0.7)
boom(w("n01", "gone"), -16, 1.2)
steps(n02 + 0.1, paper, "concrete", -30, every=0.45)
put(paper + 0.1, "cloth_4", -28, rate=0.8); put(w("n02", "purple", 10), "cloth_2", -28, rate=0.8)
boom(w("n02", "open"), -14, 1.4)
steps(S("n03"), S("n04") - 0.2, "tile", -36, every=0.5)
put(S("n04") + 0.3, "1660", -24, length=1.3, fade=0.2)
put(w("n04", "his") + 0.4, "door_close_1", -26)
put(w("n05", "until"), "0218", -14, length=1.4)
steps(S("n06"), w("n06", "and"), "concrete", -28, every=0.36)
put(w("n06", "and") - 0.1, "door_open_1", -26); steps(w("n06", "and"), w("n06", "and") + 1.1, "wood", -30, every=0.33)
boom(w("n06", "present"), -16, 1.2)
put(S("l01") - 0.2, "cloth_1", -30)
put(S("n07"), "cloth_3", -28, rate=1.3)
boom(w("n07", "midnight"), -10, 2.0)
steps(w("n08", "he"), w("n08", "he") + 2.4, "wood", -30, every=0.33); put(w("n08", "he") + 0.6, "door_close_1", -26)
put(S("n09") + 0.9, "wood_knock_1", -22); put(S("n09") + 1.2, "wood_knock_1", -24)
put(w("n09", "maya", 5) - 0.05, "0218", -20, length=1.0)
put(w("n10", "wire"), "metal_1", -30); boom(w("n10", "camera"), -14, 1.4)
put(w("n10", "light"), "ui_pop_1", -34)
steps(S("n11"), S("n11") + 1.2, "wood", -32, every=0.4); put(w("n11", "in") + 0.2, "cloth_0", -28, rate=1.3)
boom(w("n11", "kai"), -8, 2.2)
for i in range(10): put(S("n12") + 0.1 + i * 0.2, "metal_0", -38, rate=1.8, length=0.1)   # typing
boom(w("n12", "if"), -14, 1.6); put(w("n12", "the", 15), "0904", -24, start=220, length=1.6)
put(w("n13", "forever"), "0218", -14, length=1.4)
steps(S("n14"), S("n14") + 1.1, "concrete", -30, every=0.36)
put(S("n15") + 0.2, "0007", -26, length=1.2)
put(w("n15", "purple"), "metal_heavy_2", -24, echo=0.4)
put(w("n15", "the"), "cloth_5", -22, rate=0.6); put(w("n15", "the") + 0.1, "door_open_0", -24, rate=0.7)
boom(w("n15", "and"), -8, 2.4)
put(w("n15", "and") + 0.3, "bodyfall_2", -18, rate=0.5, length=0.7); put(w("n15", "and") + 0.9, "bodyfall_4", -18, rate=0.5, length=0.7)
boom(w("n16", "a", 14), -14, 1.4); boom(w("n16", "and", 16), -12, 1.6)
put(w("n16", "behind"), "whoosh_1", -26)
put(S("k01"), "metal_heavy_3", -22, echo=0.8)
put(w("n17", "he") + 0.15, "cloth_1", -28)
put(w("n17", "he", 5), "whoosh_2", -24); crowd(w("n17", "and"), -18, 2.4)
crowd(w("n18", "hearts"), -16, 1.6); put(w("n18", "people"), "1660", -24, length=1.4)
put(w("n19", "white"), "ui_maximize_0", -28)
for i in range(6): put(w("n19", "he") + 0.45 + i * 0.3, "whoosh_1", -30, rate=1.3)
for i in range(6): put(w("n19", "he") + 0.6 + i * 0.3, f"bodyfall_{i % 5}", -28)
steps(w("n19", "and"), w("n19", "and") + 2.0, "grass", -24, every=0.18)
put(w("n19", "and") + 1.3, "1660", -22, length=1.4)
crowd(S("n20"), -16, 2.4)
put(w("n21", "and"), "0007", -28, length=1.0)
boom(w("n21", "purple"), -10, 2.4)
# ---------------------------------------------------------------- music: the creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 3)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.15)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
k1 = S("k01"); ramp(k1 - 0.3, k1, 0.15, 0.0); g[int(k1 * SR):int((k1 + 1.6) * SR)] = 0.0; ramp(k1 + 1.6, k1 + 2.2, 0.0, 0.15)
k2 = S("k02"); ramp(k2 - 0.3, k2, 0.15, 0.0); g[int(k2 * SR):int((k2 + 1.2) * SR)] = 0.0; ramp(k2 + 1.2, k2 + 1.8, 0.0, 0.18)
music *= g
# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/cenat/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/cenat/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/cenat/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/cenat/mix.wav")], check=True)
print("ok", round(dur, 1))
