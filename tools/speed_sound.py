#!/usr/bin/env python3
"""Sound for "Don't Say His Name After Midnight" (speed Short), built only from real recordings + our own music box:
voice A + public/music/creepy_box.wav (our tune on real music-box notes, quiet under the voice) + night crickets, wind,
real dog barks, door knocks, running feet, the kick, the net, the fall into the well (with a real echo), cheering.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/speed_sound.py  ->  public/speed/mix.wav (loudnorm -14 LUFS afterwards)"""
import json, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/speed/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a:
        i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = 76.6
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

OUT = at("n09@5")
# ---------------------------------------------------------------- places
night = [(0, at("n05")), (at("n06"), at("n06@8")), (at("n09"), OUT + 0.1)]
for a, b in night:
    bed(a, b, "1880", -31, fade=0.3); bed(a, b, "0904", -36, start=60, fade=0.3)
put(1.4, "1763", -32, length=2.5)
# after the lights go out: only a cold wind (the crickets stop)
bed(OUT + 0.1, at("n11"), "0904", -32, start=90, fade=0.5)
bed(at("n12"), at("n13"), "0904", -32, start=30, fade=0.3)
bed(at("n14"), at("n17"), "0904", -33, start=50, fade=0.3)
day = [(at("n05"), at("n06")), (at("n13"), at("n14")), (at("n17"), at("n17@7"))]
for a, b in day:
    bed(a, b, "amb_suburb", -30, fade=0.2); bed(a, b, "amb_park", -34, fade=0.2)
put(at("n05") + 0.3, "bird_0", -27); put(at("n13"), "bird_2", -29); put(at("n17") + 0.2, "bird_1", -27)
house = [(at("n06@8"), at("n07")), (at("n07"), at("n09")), (at("n11"), at("n12")), (at("n17@7"), at("n19")), (at("n19"), dur)]
for a, b in house:
    bed(a, b, "amb_house", -34, fade=0.2)
bed(at("n19"), dur, "1880", -36, start=20)

# ---------------------------------------------------------------- events
# "IShowSpeed comes for you": a heartbeat
put(at("n01@9") - 0.05, "0218", -14, length=1.6)
# he runs faster than a car: the car passing, fast feet
put(at("n02@19") - 0.1, "bus_pass", -22, length=1.6, fade=0.2)
put(at("n02@19"), "1318", -20, start=4.0, length=1.4, fade=0.1, rate=1.5)
# caught: a grab, then he barks (real dog bark under the man's bark pose)
put(at("n03@2"), "cloth_2", -16); put(at("n03@2") + 0.05, "punch_light_1", -24)
dog(at("n03@10") - 0.05, -21, 0); dog(at("n03@10") + 0.35, -23, 1)
# the mum calls her girl in, a door shuts
steps(at("n04"), at("n04@8"), "concrete", -26, every=0.22)
put(at("n04@7"), "door_close_1", -24)
put(at("n04@9") + 0.2, "cloth_1", -24)
# day: kids laughing at the phone
put(at("n05@7") - 0.2, "1660", -20)
put(at("n05@12"), "1660", -24, start=1.0, length=1.2, fade=0.2)
steps(at("n05"), at("n05@7"), "concrete", -27)
# last summer: Speed catches Max, Max barks
steps(at("n06"), at("n06@3"), "concrete", -26, every=0.4)
put(at("n06@3"), "cloth_3", -16); dog(at("n06@7") - 0.1, -22, 2)
# dinner: plates, a fork, Max barking (the voice line + real barks under it)
put(at("n06@8") + 0.1, "plate_0", -28); put(at("n06@16"), "plate_2", -26)
dog(at("n06@9") + 0.1, -26, 0)
dog(at("m01") - 0.02, -24, 1); dog(at("m01@1") - 0.02, -24, 2)
# the sleepover: giggles, then the clock ticks, a heartbeat on "Ronaldo"
put(at("n07"), "1660", -30, length=1.6, fade=0.3)
put(at("n08") - 0.1, "0007", -22, length=2.0, fade=0.2)
put(at("z01") - 0.05, "0218", -12, length=2.0)
# the lights go out (the crickets stop dead), the corn rustles, something laughs (a laugh slowed right down)
put(OUT - 0.5, "metal_0", -32); put(OUT - 0.2, "metal_1", -34)
bed(at("n10"), at("n10@8"), "cloth_5", -34, fade=0.3)
put(at("n10@7") - 0.05, "1660", -18, rate=0.62, length=1.5, fade=0.2)
# barking getting closer
for i, dt in enumerate([0.0, 0.32, 0.7, 0.95, 1.3, 1.55, 1.85]):
    dog(at("n10@10") + dt, -34 + i * 2.2, i)
# the giant's heavy footsteps: out of the corn, alone down the empty street
def stomps(t0, t1, vol, every=0.55):
    t = t0; k = 0
    while t < t1:
        put(t, f"bodyfall_{k % 5}", vol + rng.uniform(-1.5, 1), rate=0.62, length=0.5, fade=0.03); t += every; k += 1
stomps(at("n10@8"), at("n11") - 0.2, -24)
# the front door shakes: hard knocks
for i, dt in enumerate([-0.3, -0.12, 0.05, 0.22, 0.38, 0.55, 0.7]):
    put(at("n11@3") + dt, f"wood_knock_{i % 5}", -11 + rng.uniform(-2, 1))
put(at("n11@3") + 0.02, "metal_heavy_1", -26)
# grab the hand, run out the back
put(at("n11@5"), "cloth_0", -18)
steps(at("n11@10"), at("n12") - 0.1, "wood", -20, every=0.18)
put(at("n11@10") + 0.2, "door_open_1", -18)
# the chase: two kids running + the monster's heavy feet + heartbeat
put(at("n12"), "1318", -16, start=4.0, length=at("n13") - at("n12"), fade=0.1)
stomps(at("n12"), at("n13") - 0.1, -26, every=0.42)
put(at("n12@5"), "0218", -15, length=3.0)
put(at("n12c@6"), "0218", -14, length=3.0)
# flashback: kick, net, the crowd cheers, Siuuu landing
put(at("n13@2") - 0.02, "punch_light_2", -16)
put(at("n13@4") + 0.05, "cloth_4", -20)
put(at("n13@4"), "2363", -22, length=2.0, fade=0.3)
put(at("n13@4") + 0.3, "1405", -24, start=0.1, length=1.2, fade=0.2)
put(at("n13@6"), "whoosh_1", -22)
put(at("n13@10") - 0.05, "bodyfall_1", -24)
# park, night: running on grass, the ball put down, the kick, the net
steps(at("n14"), at("n14@6"), "grass", -20, every=0.2)
put(at("n14@6") + 0.4, "hit_soft_light_0", -26)
steps(at("n14@16") - 0.42, at("n14@16") - 0.05, "grass", -20, every=0.17)
put(at("n14@16") + 0.02, "punch_2", -12)
put(at("n14@16") + 0.47, "cloth_4", -14); put(at("n14@16") + 0.5, "metal_2", -30)
put(at("n14@16") + 0.2, "1318", -22, start=2.0, length=1.5, fade=0.1, rate=0.8)
# Speed stops (a skid on grass), jumps, spins, Siuuu, falls into the well
put(at("n15") - 0.05, "cloth_5", -16, length=0.5)
put(at("n15@3"), "whoosh_0", -16)
for i in range(3):
    put(at("n15@5") + i * 0.18, f"whoosh_{(i + 1) % 3}", -19)
put(at("n16") + 0.25, "whoosh_2", -18, rate=0.8)
put(at("n16") + 0.5, "bodyfall_3", -10, echo=1.0)
put(at("n16") + 0.75, "metal_heavy_3", -24, echo=1.0)
put(at("n16@7"), "bodyfall_4", -22, echo=1.2)
# morning: the barking stops, then cheering
dog(at("n17") - 0.05, -26, 0); dog(at("n17") + 0.3, -27, 1)
put(at("n17@6") - 0.1, "2363", -20, length=1.6, fade=0.3)
# dinner table: "Leo?" -> family cheers
put(at("n18"), "1405", -20, start=0.1, length=1.5, fade=0.2)
put(at("n18") + 0.05, "2363", -26, length=1.4, fade=0.3)
# bedroom: the dog's tail thumps the floor... then "Ronaldo." with a heartbeat
for i in range(4):
    put(at("n19@4") + i * 0.32, "hit_soft_light_1", -30)
put(at("d01") - 0.03, "0218", -9, length=2.4)
put(at("d01") + 1.3, "cloth_1", -18)

# ---------------------------------------------------------------- music: our creepy music box, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
music = np.interp(np.arange(n) * msr / SR, np.arange(len(m)), m, right=0)
g = np.full(n, 0.2)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    g[i0:i1] = np.linspace(a, b, i1 - i0)
# the lights go out: the music stops dead for a breath, comes back lower and darker
ramp(OUT - 0.05, OUT + 0.02, 0.2, 0.0); g[int((OUT + 0.02) * SR):int((at("n10@6")) * SR)] = 0.0
ramp(at("n10@6"), at("n10@6") + 0.6, 0.0, 0.22)
# the flashback is a happy memory: softer
ramp(at("n13") - 0.05, at("n13"), 0.22, 0.12); ramp(at("n14") - 0.05, at("n14"), 0.12, 0.22)
# "We were free": softer; then it stops on "Ronaldo." for the sting
ramp(at("n18"), at("n18") + 0.3, 0.22, 0.14); ramp(at("n19"), at("n19") + 0.3, 0.14, 0.24)
ramp(at("d01") - 0.06, at("d01"), 0.24, 0.0); g[int(at("d01") * SR):] = 0.0
music *= g

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/speed/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/speed/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/speed/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", str(ROOT / "public/speed/mix.wav")], check=True)
print("ok", round(dur, 1))
