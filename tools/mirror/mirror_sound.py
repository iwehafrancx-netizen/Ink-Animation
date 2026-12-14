#!/usr/bin/env python3
"""Sound for "The Covered Mirror" (was: The Midnight Bell), built only from real recordings + our own music box:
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
T = json.loads((ROOT / "public/mirror/timings.json").read_text())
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



def w(id, word, k=0):
    ws = L[id]["words"]; c = 0
    for x in ws:
        if "".join(ch for ch in x["text"].lower() if ch.isalnum() or ch == "'").startswith(word):
            if c == k: return x["start"]
            c += 1
    raise KeyError(id + " " + word)
def S(id): return L[id]["start"]
def E(id): return L[id]["end"]
def knock(t0, vol=-16, k=0): put(t0, ["0319", "0320"][k % 2], vol, length=0.45, fade=0.02)
# ---------------------------------------------------------------- 1. the hallway mirror: a low hum, the light buzzing + flickering, the smile
bed(0, S("n03") - 0.2, "2046", -30, fade=1.0)
bed(2.6, E("n02") + 0.1, "0593", -26, fade=0.3)
for i, t in enumerate([3.6, 4.3, 4.9, 5.4, 6.2, 7.0, 7.7, 8.4, 9.0]): put(t, "ui_glitch_" + str(i % 4), -30)
put(4.4, "0218", -16, length=4.6, fade=0.3)
put(w("n02", "moves") + 0.8, "0319", -18, length=0.5)
put(E("n02") + 0.08, "door_close_1", -22)
# ---------------------------------------------------------------- 2. night town; Mom covers the mirror
bed(S("n03"), w("n03", "my"), "1880", -30)
put(w("n03", "my") + 0.3, "cloth_2", -20); put(w("n03", "my") + 0.9, "cloth_4", -22)
bed(w("n03", "my"), S("n04") - 0.1, "amb_house", -34)
# ---------------------------------------------------------------- 3. class
bed(S("n04"), S("n07") - 0.1, "amb_school_hall", -32)
# ---------------------------------------------------------------- 4. a reflection climbs out
bed(S("n07"), S("t01") - 0.1, "3545", -24, start=2, fade=0.5)
put(w("n07", "climbed") - 0.2, "1529", -20); put(w("n07", "climbed") + 1.2, "1531", -22)
for i in range(8): knock(w("n07", "real") - 0.6 + i * 0.2, -18, i)
bed(S("t01"), S("n08") - 0.1, "amb_school_hall", -30)
# ---------------------------------------------------------------- 5. kitchen
bed(S("n08"), S("n10") - 0.1, "amb_house", -32)
put(w("n09", "she", 1), "0218", -24, length=2.0)
# ---------------------------------------------------------------- 6. soft knocks
bed(S("n10"), S("n12") - 0.1, "amb_night", -32)
for i, x in enumerate([w("n10", "knocking"), w("n10", "knocking") + 0.35, w("n10", "soft"), w("n10", "knuckles"), w("n10", "glass")]): knock(x, -26, i)
# ---------------------------------------------------------------- 7-10. Brick
bed(S("n12"), S("n15") - 0.1, "amb_school_hall", -30)
put(w("n12", "pushed") + 0.05, "metal_heavy_2", -14)
steps(w("t02", "brick") - 0.2, w("t02", "brick") + 1.6, "tile", -26)
steps(w("b01", "leave") + 0.2, S("n14") + 0.9, "tile", -24, 0.32)
# ---------------------------------------------------------------- 11. the Mayor smashing mirrors
bed(S("n15"), S("n17") - 0.1, "amb_house", -32)
for i in range(3): put(w("n15", "smashing") + i * 0.75, "0387", -10); put(w("n15", "smashing") + i * 0.75 + 0.1, "0771", -18, length=1.2)
# ---------------------------------------------------------------- 12. class again; laugh
bed(S("n17"), S("n19") - 0.1, "amb_school_hall", -32)
put(w("n18", "laughed"), "1660", -28, length=1.2, fade=0.2)
# ---------------------------------------------------------------- 14. walking home: the ambulance
bed(S("n19"), S("n21") - 0.1, "amb_suburb", -28)
steps(S("n19"), w("n19", "walking") + 3.0, "concrete", -26, 0.34)
put(w("n19", "walking") + 0.2, "2030", -14, start=3.0, length=4.5, fade=0.6)
# ---------------------------------------------------------------- 15-17. photos
bed(S("n21"), S("n27") - 0.1, "amb_house", -34)
for x in [w("n23", "watch"), w("n24", "right")]: put(x, "0218", -18, length=1.4)
for i in range(3): put(w("n26", "flipped") + 0.2 + i * 0.3, "cloth_" + str(i), -26)
put(w("n26", "summer") + 1.8, "2046", -24, length=3.0, fade=0.6)
# ---------------------------------------------------------------- 18-24. the knocking, the cover, the crying reflection, GIVE IT BACK
bed(S("n27"), S("n35") - 0.2, "3545", -26, start=4, fade=0.8)
for i, wd in enumerate(["knocking", "came", "again", "louder", "ever", "someone", "begging"]): knock(w("n27", wd), -10, i)
put(w("n28", "pulled"), "cloth_5", -14)
put(w("n29", "crying") - 0.3, "1662", -34, length=2.5, fade=0.4)
put(w("n30", "breathed"), "whoosh_1", -28, rate=0.6)
put(w("n30", "wrote"), "ui_scratch_1", -30); put(w("n30", "wrote") + 0.8, "ui_scratch_3", -30)
put(S("n31") - 0.05, "0218", -12, length=2.0)
for x in [w("n32", "left"), w("n32", "watch"), w("n32", "ambulance"), w("n32", "summer"), E("n32")]: put(x - 0.05, "whoosh_2", -22)
for i in range(6): knock(w("n34", "knocking") - 0.3 + i * 0.22, -16, i)
# ---------------------------------------------------------------- 25-28. Mom
put(w("n35", "door") - 0.3, "3205", -16)
bed(S("n35"), S("n39") - 0.1, "amb_night", -32)
put(w("n38", "picked"), "cloth_1", -18); put(w("n38", "covered"), "cloth_3", -16)
put(S("l03") - 0.1, "0218", -20, length=1.4)
# ---------------------------------------------------------------- 29-36. 3 a.m.
bed(S("n39"), S("n47") - 0.3, "3545", -22, start=8, fade=0.8)
put(w("n40", "pushed") + 0.3, "1529", -18); put(w("n40", "moved"), "1531", -20); put(w("n40", "pulled"), "1530", -18)
bed(w("n40", "moved"), w("n43", "fell") + 0.8, "1521", -32, fade=0.6)
put(w("n41", "jumped"), "bodyfall_1", -24)
put(w("n42", "pulled"), "1519", -12); put(w("n42", "hard"), "whoosh_0", -16, rate=0.6)
put(w("n43", "fell"), "1520", -10); put(w("n43", "fell") + 0.2, "1663", -28, length=1.2)
put(w("n43", "fell") + 0.3, "bodyfall_3", -22)
for x in [w("n45", "pressed")]: put(x, "0319", -24, length=0.5)
put(w("n46", "fade"), "2046", -26, length=4.0, fade=1.0)
# ---------------------------------------------------------------- 37. the quiet house
bed(S("n47"), dur - 1, "amb_house", -36)
put(w("n49", "not"), "0218", -18, length=1.6)
# ---------------------------------------------------------------- our music box, very low, only in the sad / scary stretches
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.tile(m, 8)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0) * 0.10
gate = np.zeros(n)
for a, b in [(S("n21"), S("n27")), (S("n44"), dur)]:
    i0, i1 = int(a * SR), min(n, int(b * SR)); gate[i0:i1] = 1
gate = np.convolve(gate, np.ones(SR) / SR, mode="same")
music *= gate
v, vsr = sf.read(ROOT / "public/mirror/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/mirror/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/mirror/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/mirror/mix.wav")], check=True)
print("ok", round(dur, 1))
