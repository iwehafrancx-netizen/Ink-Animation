#!/usr/bin/env python3
"""Sound for "Say Cheese", built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/cenat_sound.py  ->  public/bell/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/cheese/timings.json").read_text())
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
S = lambda i: L[i]["start"]
E = lambda i: L[i]["end"]
def click(t0, vol=-14): put(t0, "ui_toggle_0", vol); put(t0 + 0.02, "ui_pop_0", vol - 6)
# ---------------------------------------------------------------- ambience per place (cut = new bed)
bed(0, S("n02"), "amb_school_hall", -32)
bed(S("n02"), w("n02", "the", 6), "amb_night", -32)
bed(w("n02", "the", 6), S("n04"), "amb_school_hall", -32)
bed(S("n04"), S("n06"), "amb_house", -32)
bed(S("n06"), S("n10"), "amb_school_hall", -32); bed(S("n08"), S("n09"), "1660", -36, fade=0.5)
bed(S("n10"), S("n11"), "amb_house", -34)
bed(S("n11"), S("b01"), "amb_night", -38)
bed(S("b01"), S("n15"), "amb_school_hall", -32)
bed(S("n15"), S("n22"), "amb_house", -36)
bed(S("n22"), E("n25") + 0.5, "amb_night", -30)
bed(E("n25") + 2.5, S("n29"), "amb_house", -36)
bed(S("n29"), dur, "amb_school_hall", -36)
# ---------------------------------------------------------------- events
put(0.1, "whoosh_2", -28, rate=0.6)
click(w("n02", "photo")); put(w("n02", "photo") + 0.3, "0218", -22, length=1.2)
put(w("n03", "smiles"), "0218", -22, length=1.2)
for i in range(3): put(S("m01") + 0.3 + i * 0.5, "plate_%d" % i, -30)
click(w("n06", "cheese"), -18); put(w("n06", "cheese") + 0.1, "1660", -30, length=1.0, fade=0.2)
steps(S("n07"), S("n07") + 1.4, "tile", -28, 0.4)
steps(S("n09"), S("n09") + 3.3, "tile", -30, 0.4)
put(S("n11") + 0.2, "1660", -34, length=2.0, fade=0.4)
put(w("n12", "popcorn"), "plate_3", -30)
put(S("b01") - 0.1, "door_close_0", -26)
steps(S("n13"), S("n14"), "tile", -32, 0.55)
put(S("n14") + 0.3, "0218", -24, length=1.2)
put(w("n16", "asleep"), "cloth_2", -30)
put(S("n18"), "0218", -18, length=1.6)
put(w("n18", "torn"), "cloth_5", -24, rate=0.7)
put(w("n20", "camera"), "0218", -20, length=1.2)
put(S("n21"), "ui_confirm_0", -26)
put(S("n22") - 0.1, "ui_glitch_0", -22)
steps(w("n22", "then"), w("n22", "then") + 1.0, "carpet", -30, 0.4)
steps(S("n23"), S("n23") + 1.6, "carpet", -28, 0.45)
put(S("t03"), "0218", -24, length=2.6)
click(E("t04") + 0.25, -14); put(E("t04") + 0.3, "whoosh_1", -24)
put(S("n24") + 0.5, "0218", -18, length=1.8, rate=0.8); put(S("n24") + 2.2, "0218", -14, length=1.6, rate=1.2)
put(S("n25") - 0.2, "ui_glitch_1", -18); put(S("n25"), "whoosh_2", -16, rate=0.5)
put(E("n25") + 0.2, "1148", -10, length=1.6)          # the scream; then black
put(E("n25") + 0.4, "ui_glitch_2", -16)
put(w("n26", "ten"), "0218", -26, length=1.0)
put(S("n28") + 0.3, "ui_error_0", -24)
steps(S("n29"), S("n29") + 1.8, "tile", -30, 0.45)
steps(S("n30"), S("n30") + 1.6, "tile", -30, 0.45)
put(S("n31") + 0.3, "cloth_1", -30)
put(S("n32") + 0.4, "0218", -16, length=1.6)
click(E("n32") + 0.45, -8)                            # black screen: the camera click
# ---------------------------------------------------------------- music box quietly under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 4)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0) * 0.13
v, vsr = sf.read(ROOT / "public/cheese/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/cheese/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/cheese/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/cheese/mix.wav")], check=True)
print("ok", round(dur, 1))
