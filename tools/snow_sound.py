#!/usr/bin/env python3
"""Sound for "The Snowman Moves Closer To Your Door", built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/cenat_sound.py  ->  public/snow/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/snow/timings.json").read_text())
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
# ---------------------------------------------------------------- ambience per place (shots in src/episodes/snow/Snow.tsx)
def crunch(t0, t1, vol=-24, every=0.42): steps(t0, t1, "grass", vol, every)
N = S
bed(0, S("n05"), "amb_night", -30); bed(0, S("n05"), "0904", -34, start=40)
bed(w("n01", "one"), S("n02"), "bird_0", -38)
bed(S("n04"), S("n05"), "amb_park", -34)
bed(S("n05"), S("n06") + 1.4, "amb_suburb", -30); bed(S("n05"), S("n06"), "1660", -36)
bed(w("n06", "but"), w("n06", "and"), "amb_house", -34)
bed(w("n06", "and"), S("l01"), "amb_suburb", -32); bed(w("n06", "and"), S("l01"), "bird_1", -38)
bed(S("l01"), S("n07"), "amb_house", -34)
bed(S("n07"), w("n08", "first"), "amb_suburb", -30); bed(S("n07"), w("n08", "first"), "bird_2", -38)
bed(w("n08", "first"), S("n11"), "amb_park", -30)
bed(S("n11"), S("n14"), "amb_house", -32)
bed(S("n14"), dur, "amb_night", -32); bed(S("n14"), S("n22"), "0904", -34, start=80)
bed(S("n22"), S("n23"), "amb_park", -30); bed(S("n22"), S("n23"), "1660", -36)
bed(S("n23"), dur, "amb_house", -36); bed(S("n23"), dur, "bird_3", -38)
# ---------------------------------------------------------------- events
put(0.1, "whoosh_2", -26, rate=0.6); put(1.0, "whoosh_1", -24)
put(w("n01", "build"), "cloth_2", -28)
boom(w("n01", "morning"), -18, 1.2)
crunch(w("n02", "and"), w("n02", "knocks") - 0.3, -28, 0.7)
for i, dt in enumerate([0.0, 0.42, 0.84]): put(w("n02", "knocks") + dt, f"wood_knock_{i}", -16)
for i, dt in enumerate([0.0, 0.35, 0.7]): put(w("n02", "three") + dt + 0.2, f"wood_knock_{i + 1}", -18)
put(w("n03", "opens") - 0.1, "door_open_1", -22)
boom(w("n03", "never"), -12, 1.6); put(w("n03", "never"), "0904", -24, start=220, length=1.6)
put(w("n04", "seven"), "0218", -16, length=1.2)
put(S("n06") + 0.2, "1660", -26, length=1.4)
steps(w("n06", "but"), w("n06", "looked"), "carpet", -30, every=0.34)
put(w("n06", "and") + 0.1, "0218", -14, length=1.4)
put(w("n06", "coal"), "ui_pop_0", -34); put(w("n06", "long"), "ui_pop_1", -34); put(w("n06", "red"), "cloth_1", -30)
put(S("m01") + 0.2, "plate_1", -34)
boom(w("n07", "one"), -18, 1.0); boom(w("n07", "two"), -16, 1.0); boom(w("n07", "ten"), -14, 1.4)
crunch(S("n08"), w("n08", "first") + 2.4, -26, 0.4)
for word in ["bobble", "pair", "football"]: put(w("n09", word) - 0.1, "ui_pop_2", -34)
boom(w("n09", "missing"), -14, 1.4)
boom(w("n10", "towards"), -12, 1.6)
put(S("n11") + 0.1, "door_open_0", -26); put(S("n11") + 0.15, "ui_confirm_0", -34)
steps(S("n11"), S("n11") + 1.4, "tile", -30, every=0.38)
put(w("n12", "a") - 0.1, "0218", -18, length=1.0)
boom(w("n12", "tommy"), -10, 2.0)
put(w("n13", "door") - 0.6, "whoosh_1", -26); boom(w("n13", "door"), -14, 1.4)
boom(w("n14", "one"), -16, 1.2)
for i in range(4): put(w("n14", "took") + i * 0.35, f"metal_{i}", -30)
put(w("n14", "hinges"), "door_close_2", -22)
crunch(S("n15"), w("n15", "and"), -24, 0.36)
put(w("n15", "stood"), "wood_knock_2", -26); put(w("n15", "ovens"), "0904", -30, start=10, length=1.2)
put(S("n16"), "0007", -24, length=1.6)
for t in [x["start"] for x in L["n16"]["words"] if x["text"].lower().startswith("step")]:
    put(t, "bodyfall_1", -18, rate=0.6, length=0.6); put(t, "step_grass_2", -16, rate=0.7)
crunch(w("n16", "down"), w("n16", "and"), -24, 0.55)
put(w("n16", "and") + 0.2, "door_open_1", -20, rate=0.8)
boom(w("n17", "thin"), -12, 1.4); boom(w("n17", "grin"), -10, 1.8)
put(w("n18", "raised"), "cloth_5", -26, rate=0.6)
put(w("n18", "once"), "wood_knock_3", -10); put(w("n18", "twice"), "wood_knock_4", -10)
for i in range(10): put(w("n19", "melt") + i * 0.32, f"hit_soft_light_{i % 5}", -34, rate=1.4)
put(w("n20", "head") + 0.4, "bodyfall_3", -18); put(w("n20", "arms") + 0.3, "bodyfall_0", -22)
put(w("n20", "and"), "0218", -14, length=1.4)
put(S("b03") - 0.1, "cloth_3", -28)
for i in range(7): put(w("n21", "fell") + i * 0.12, f"bodyfall_{i % 5}", -24)
crunch(w("n21", "and"), w("n21", "and") + 2.2, -22, 0.2)
crowd(w("n21", "and") + 1.2, -20, 2.0)
crowd(S("n22") + 0.4, -22, 2.6)
boom(w("n23", "and"), -14, 1.4); boom(w("n23", "hat"), -8, 2.4)
# ---------------------------------------------------------------- music: the creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 3)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.15)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(S("n16") - 0.5, S("n16"), 0.15, 0.22); ramp(S("n19"), S("n19") + 0.5, 0.22, 0.15)
music *= g
# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/snow/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/snow/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/snow/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/snow/mix.wav")], check=True)
print("ok", round(dur, 1))
