#!/usr/bin/env python3
"""Sound for "The Midnight Bell", built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/cenat_sound.py  ->  public/bell/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/bell/timings.json").read_text())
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
S = lambda i: L[i]["start"]
def strike(t0, vol=-12): put(t0, "3446", vol, length=3.2, fade=0.3)
def strikes(t0, t1, vol=-14, every=1.6):
    t = t0
    while t < t1: strike(t, vol); t += every
def crowd(t0, vol=-24, length=2.0): put(t0, "1318", vol, start=4, length=length, fade=0.3)
# ---------------------------------------------------------------- ambience per place
bed(0, S("n10"), "amb_night", -30)
bed(S("n10"), S("n11"), "amb_house", -34); bed(S("k01"), S("n11"), "0007", -32)   # clock shop ticking
bed(S("n11"), S("n12"), "amb_school_hall", -32)
bed(S("n12"), S("n27"), "amb_night", -34); bed(S("n13"), S("n27"), "0904", -36, start=40)
bed(S("n27"), S("n30"), "amb_night", -32)
bed(S("n30"), dur, "amb_street", -32); bed(S("n30"), dur, "bird_1", -38)
# ---------------------------------------------------------------- events
put(0.1, "whoosh_2", -26, rate=0.6)
strike(w("n01", "midnight"), -16)
crowd(S("n02") + 0.3, -32, 2.2)
steps(S("n03"), w("n03", "then"), "concrete", -28, 0.4)
strikes(w("n03", "bell"), S("n09") + 0.2, -15)
steps(w("n05", "footsteps"), S("n06") + 0.6, "concrete", -20, 0.75)
put(w("n07", "turned"), "cloth_5", -26, rate=0.6)
put(w("n08", "phone") - 0.2, "3301", -18, start=0.3, length=2.0, fade=0.1)
put(S("n09") + 0.3, "whoosh_1", -22, rate=0.7)
put(S("n10") + 0.1, "door_open_0", -26)
for i, wd in enumerate(["thirteen", "twelve"]): put(w("k01", wd), "3446", -28, length=2.0, fade=0.3)
put(w("k03", "samuel"), "cloth_1", -32)
steps(S("n11"), S("n11") + 1.6, "concrete", -30, 0.4)
steps(S("n12"), S("n13"), "concrete", -30, 0.5); put(S("n12") + 1.0, "door_open_1", -24, rate=0.7)
put(w("n13", "dozens"), "0218", -18, length=1.4)
put(S("z02"), "punch_light_1", -30)
put(S("n14"), "0606", -24, start=2, length=2.6)
put(w("n14", "huge"), "0218", -18, length=1.4)
put(w("n15", "footsteps") - 0.3, "0606", -20, start=6, length=3.0)
put(w("n16", "keeper"), "0218", -14, length=1.6)
put(w("n18", "threw"), "1776", -18, length=1.6)
for i in range(4): put(w("n18", "down") + 0.2 + i * 0.28, f"hit_soft_light_{i}", -26)
put(w("n18", "song") - 0.2, "1162", -30, start=3, length=S("n20") - w("n18", "song") + 0.2, fade=0.3)
steps(S("n19"), S("n19") + 2.0, "concrete", -22, 0.35)
put(w("n20", "grabbed"), "metal_heavy_1", -24)
strike(S("n21") + 0.1, -10)
for i in range(3): put(w("n21", "swing") + i * 1.3, "metal_heavy_2", -30, rate=0.7)
put(w("n23", "pulled"), "1771", -18, length=1.6)
put(w("n24", "no") + 0.2, "whoosh_2", -28, rate=0.5)
for i, k in enumerate([2205, 2206, 2207]): put(w("n25", "crack") + i * 0.45, str(k), -14)
put(w("n26", "darkness"), "bodyfall_2", -22, rate=0.8)
crowd(S("n27") + 0.3, -26)
steps(w("n28", "came") - 0.3, w("n28", "came") + 1.6, "concrete", -22, 0.3)
put(w("n28", "knees"), "bodyfall_0", -24)
crowd(S("m01") + 1.0, -20, 2.4)
# ---------------------------------------------------------------- music box quietly under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 4)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0) * 0.13
v, vsr = sf.read(ROOT / "public/bell/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/bell/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/bell/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/bell/mix.wav")], check=True)
print("ok", round(dur, 1))
