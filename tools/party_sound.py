#!/usr/bin/env python3
"""Sound for the Party Short (IShowSpeed Crashes Your Birthday Party), built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/party_sound.py  ->  public/party/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/party/timings.json").read_text())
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
DARK = w("n07", "out") + 0.05
EVERY = w("n15", "and")
N16 = at("n16")
# ---------------------------------------------------------------- places
bed(0, DARK, "amb_house", -32, fade=0.2)
bed(0, DARK, "1660", -38, fade=0.6)                 # kids chatting/laughing quietly at the party
bed(DARK, EVERY, "0904", -34, start=40, fade=0.4)   # dark: only a cold wind
bed(EVERY, N16, "amb_house", -32, fade=0.2)
bed(N16, dur, "0904", -33, start=70, fade=0.3)
# ---------------------------------------------------------------- events
put(w("n02", "ishowspeed") - 0.05, "0218", -12, length=1.8)               # heartbeat on the name (flash-forward)
put(w("n02", "and", 10), "0218", -16, length=1.2)
put(at("n03") + 0.05, "2363", -22, length=1.8, fade=0.3)                    # everyone cheers
put(at("n03") + 0.1, "1405", -26, start=0.1, length=1.4, fade=0.2)
put(w("n04", "deep"), "cloth_1", -30)
put(w("n04", "blew") - 0.02, "whoosh_0", -22, rate=0.7)                     # blowing out nine
put(w("n04", "blew") + 0.6, "1405", -26, start=0.1, length=1.2, fade=0.2)   # clapping
put(w("j01", "ten") - 0.1, "1660", -28, length=1.0, fade=0.2)
steps(w("j01", "watch") + 0.1, at("n06"), "wood", -28, every=0.3)
put(w("n06", "blew") - 0.02, "whoosh_1", -20, rate=0.7)                     # the tenth
put(DARK - 0.08, "metal_0", -26); put(DARK, "metal_1", -30)                 # lights click off
put(DARK + 0.1, "0218", -14, length=2.0)
for i in range(3):                                                         # three knocks
    put(w("n07", "knocked") + 0.05 + i * 0.36, f"wood_knock_{i}", -10)
put(w("n08", "opened") - 0.3, "door_open_1", -16, rate=0.55, fade=0.1)       # slow creak
def stomps(t0, t1, vol, every=0.5):
    t = t0; k = 0
    while t < t1:
        put(t, f"bodyfall_{k % 5}", vol + rng.uniform(-1.5, 1), rate=0.62, length=0.5, fade=0.03); t += every; k += 1
stomps(w("n08", "there") - 0.5, at("n09") + 1.6, -24, 0.42)                 # heavy crawling hands
put(at("n09") + 0.1, "1660", -20, rate=0.6, length=1.6, fade=0.2)          # something laughs (slowed down)
put(w("n09", "twice"), "cloth_5", -20)
put(w("n09", "eyes"), "0218", -12, length=2.0)
put(at("s01") - 0.05, "metal_heavy_1", -24)
put(at("j02") - 0.05, "cloth_2", -24)
stomps(w("n11", "crawled") - 0.5, w("n11", "leo's") + 0.2, -22, 0.4)
put(w("n11", "leo's"), "0218", -12, length=1.6, rate=1.3)
put(w("n11", "idea"), "ui_pop_1", -30)
put(w("n12", "lit") - 0.15, "ui_scratch_1", -26); put(w("n12", "lit") + 0.1, "cloth_0", -32)  # the match
put(w("n12", "held"), "plate_1", -30)
put(w("n13", "blew") - 0.02, "whoosh_2", -18, rate=0.6)                     # the monster blows his candle
put(at("s02") - 0.05, "metal_heavy_3", -22, echo=0.8)
put(at("s02") + 0.05, "bodyfall_3", -16, rate=0.7)
put(w("n14", "turned"), "cloth_3", -22)
stomps(w("n14", "because") + 0.3, w("n14", "whoever") + 0.3, -24, 0.4)
put(w("n14", "present") - 0.1, "cloth_2", -14); put(w("n14", "present") - 0.05, "punch_light_1", -20)
stomps(w("n14", "present") + 0.5, at("n15") + 1.2, -22, 0.3)
put(at("n15") + 0.9, "door_close_2", -18)
steps(EVERY + 0.1, EVERY + 1.4, "wood", -26, every=0.32)
put(EVERY + 1.6, "plate_0", -26)
put(N16 + 0.1, "door_open_1", -18, rate=0.5, fade=0.1)
put(N16 + 0.5, "0218", -10, length=2.4)
put(dur - 2.2, "1660", -22, rate=0.6, length=1.6, fade=0.3)
# ---------------------------------------------------------------- music: the creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.2)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(DARK - 0.05, DARK + 0.02, 0.2, 0.0); g[int((DARK + 0.02) * SR):int(at("n09") * SR)] = 0.0
ramp(at("n09"), at("n09") + 0.6, 0.0, 0.24)
ramp(at("l01") - 0.1, at("l01"), 0.24, 0.1); ramp(at("n13"), at("n13") + 0.5, 0.1, 0.22)
ramp(N16 - 0.06, N16, 0.22, 0.0); g[int(N16 * SR):] = 0.0
music *= g

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/party/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/party/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/party/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/party/mix.wav")], check=True)
print("ok", round(dur, 1))
