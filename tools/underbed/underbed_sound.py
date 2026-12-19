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
import sys
MUSIC = sys.argv[1]
T = json.loads((ROOT / "public/underbed/timings.json").read_text())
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

def w(i, word, k=0):
    ws = L[i]["words"]; c = 0
    for x in ws:
        if x["text"].lower().strip(".,!?\"'").startswith(word):
            if c == k: return x["start"]
            c += 1
    raise SystemExit(f"{word} not in {i}")
S = lambda i: L[i]["start"]
WH = ["whoosh_0", "whoosh_1", "whoosh_2"]
put(0.0, "whoosh_1", -14)
put(w("n01", "monster"), "0218", -20, rate=0.5, length=2.0, fade=0.2)
put(w("n02", "growls"), "0218", -16, rate=0.45, length=1.4)
for k in range(3): put(w("n02", "pulls") + 0.1 + k * 0.35, f"cloth_{k}", -18)
put(w("n03", "never"), "0218", -18, length=1.2)
put(S("n04") - 0.05, "whoosh_2", -20)
put(w("n05", "gone"), "0218", -22, length=1.4)
put(S("n10") - 0.05, "whoosh_0", -20)
put(w("n08", "but") - 0.3, "door_open_0", -14)
put(w("n09", "something"), "0218", -18, length=1.8, fade=0.3)
put(S("n12") - 0.05, "whoosh_2", -20)
put(w("n13", "brick") + 0.25, "metal_heavy_2", -12); put(w("n13", "i") - 0.1, "bodyfall_1", -14)
put(w("n14", "he") if False else S("n15") - 0.1, "0218", -16, length=1.6)
put(S("n16") - 0.05, "whoosh_1", -18)
for k in range(5): put(w("n16", "growling") + k * 0.5, "0218", -16, rate=0.4 + 0.05 * k, length=0.6, fade=0.05)
for k in range(4): put(w("n16", "scratching") + k * 0.3, "ui_scratch_" + str(k % 4), -18)
put(w("n16", "something") + 0.1, "0387", -12)
put(w("n18", "looked"), "cloth_3", -18); put(w("n18", "looked") + 0.3, "0218", -12, length=2.0)
put(S("n23") - 0.05, "whoosh_0", -18, rate=0.6)
put(S("n24") - 0.05, "whoosh_2", -18)
for k in range(4): put(S("n24") + 2.3 + k * 0.5, "0387", -14); put(S("n24") + 2.4 + k * 0.5, "0218", -18, rate=0.45, length=0.5)
for k in range(6): put(S("n26") + k * 0.6, ["0387", "punch_1", "punch_3"][k % 3], -12); put(S("n26") + 0.3 + k * 0.6, "0218", -16, rate=0.4, length=0.6)
put(S("n28") - 0.05, "whoosh_1", -22)
put(w("n28", "ring") if any(x["text"].lower().startswith("ring") for x in L["n28"]["words"]) else S("n28") + 0.8, "ui_drop_0", -16)
put(S("n31"), "0218", -24, length=2.5, fade=0.5)
sfx = out.copy()
# music: the user's track, looped under the whole video, ducked while the voice talks
raw = subprocess.run(["ffmpeg", "-v", "error", "-stream_loop", "-1", "-i", MUSIC, "-t", str(dur), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
m = np.frombuffer(raw, np.float32).astype(np.float64)[:n]
m = np.pad(m, (0, n - len(m)))
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "public/underbed/voice.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64)  # resampled to the mix rate (v1/v2 bug: 24 kHz voice played at double speed)
v = np.pad(v, (0, max(0, n - len(v))))[:n]
env = np.sqrt(np.convolve(v ** 2, np.ones(SR // 10) / (SR // 10), mode="same"))
duck = np.where(env > 0.01, db(-9), db(-5))
duck = np.convolve(duck, np.ones(SR // 5) / (SR // 5), mode="same")
fo = np.ones(n); fl = int(1.5 * SR); fo[-fl:] = np.linspace(1, 0, fl)
mix = v * 1.0 + m * duck * fo * 0.9 + sfx
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/underbed/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/underbed/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/underbed/mix.wav")], check=True)
print("ok", dur)
