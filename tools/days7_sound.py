#!/usr/bin/env python3
"""Sound for "IShowSpeed Gives You 7 Days" (15-min long-form), built only from real recordings + our own music box.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/days7_sound.py  ->  public/days7/mix.wav (loudnorm -14 LUFS)"""
import json, re, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/days7/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
dur = T["duration"] + 0.6
n = int(dur * SR)
out = np.zeros(n)
rng = np.random.default_rng(7)

def LS(i): return L[i]["start"]
def W(i, word, k=0):
    """start of the first word in line i (from word index k) that starts with `word`"""
    ws = L[i]["words"]
    for j in range(k, len(ws)):
        if re.sub(r"[^a-z0-9]", "", ws[j]["text"].lower()).startswith(word): return ws[j]["start"]
    for j in range(len(ws)):
        if re.sub(r"[^a-z0-9]", "", ws[j]["text"].lower()).startswith(word): return ws[j]["start"]
    print("MISS", i, word); return L[i]["start"]
def LE(i): return L[i]["words"][-1]["end"]

_cache = {}
def load(name, rate=1.0):
    key = (name, rate)
    if key in _cache: return _cache[key]
    p = SRC / f"{name}.mp3" if (SRC / f"{name}.mp3").exists() else KEN / f"{name}.wav"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(int(SR / rate)), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    x = x / max(1e-6, np.sqrt(np.mean(x ** 2)) * 8)
    _cache[key] = x
    return x
def db(v): return 10 ** (v / 20)
def put(t0, name, vol=-12.0, start=0.0, length=None, fade=0.05, rate=1.0):
    x = load(name, rate)
    s0 = int(start * SR)
    seg = (x[s0:] if length is None else x[s0:s0 + int(length * SR)]).copy()
    f = min(len(seg) // 2, int(fade * SR))
    if f > 0:
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); m = min(len(seg), n - i)
    if m > 0: out[i:i + m] += seg[:m] * db(vol)
def bed(t0, t1, name, vol, start=0.0, fade=0.4):
    x = load(name)
    need = int((t1 - t0) * SR)
    if need <= 0: return
    s0 = int(start * SR) % len(x)
    seg = np.concatenate([x[s0:], x] * (need // len(x) + 2))[:need].copy()
    f = min(need // 2, int(fade * SR))
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); m = min(need, n - i)
    out[i:i + m] += seg[:m] * db(vol)
def steps(t0, t1, kind, vol=-22, every=0.36):
    t = t0; k = 0
    while t < t1:
        put(t, f"step_{kind}_{k % 5}", vol + rng.uniform(-2, 1)); t += every * rng.uniform(0.92, 1.08); k += 1
def snowsteps(t0, t1, vol=-22): put(t0, "3363", vol, start=2.0, length=t1 - t0, fade=0.15)
def dog(t0, vol=-24, k=0): put(t0, "2954", vol, start=2 + (k % 3) * 0.7, length=0.9, fade=0.04)
def barks(t0, t1, vol=-26, every=0.9):
    t = t0; k = 0
    while t < t1:
        dog(t + rng.uniform(-0.1, 0.1), vol + rng.uniform(-3, 1), k); t += every * rng.uniform(0.7, 1.3); k += 1
def stomps(t0, t1, vol, every=0.42):
    t = t0; k = 0
    while t < t1:
        put(t, f"bodyfall_{k % 5}", vol + rng.uniform(-1.5, 1), rate=0.7, length=0.45, fade=0.03); t += every; k += 1
def heart(t0, vol=-14, length=2.0): put(t0, "0218", vol, length=length)
def cheer(t0, vol=-20, length=3.0): put(t0, "2363", vol, length=length, fade=0.4); put(t0 + 0.2, "1405", vol - 3, start=0.1, length=length, fade=0.3)
def car(t0, t1, vol=-28): bed(t0, t1, "0505", vol, start=5, fade=0.5)
def waves(t0, t1, vol=-27, start=0): bed(t0, t1, "1447", vol, start=start, fade=0.5)
def night(t0, t1, vol=-32): bed(t0, t1, "1880", vol, fade=0.4)
def house(t0, t1, vol=-34): bed(t0, t1, "amb_house", vol, fade=0.3)
def street(t0, t1, vol=-31): bed(t0, t1, "amb_suburb", vol, fade=0.3); bed(t0, t1, "amb_park", vol - 4, fade=0.3)
def wind(t0, t1, vol=-31, start=40): bed(t0, t1, "0904", vol, start=start, fade=0.5)
def fire(t0, t1, vol=-29): bed(t0, t1, "0030", vol, start=4, fade=0.3)
def kick(t0, vol=-14): put(t0, "1044", vol, start=0.0, length=0.6, fade=0.01)

# ================================================================ INTRO (0 - 99): bedroom, breakfast, the well
# new opening (Dec 6): "In this town..." rule over an empty night street, Speed under a lamp, a barking neighbour
night(0, LS("n001"), -30)
wind(0, LS("n001"), -34)
heart(W("n000", "ishowspeed") - 0.05, -12, 2.4)
stomps(W("n000", "ishowspeed") + 0.3, LS("n000b") + 2.4, -25, every=0.62)
put(W("n000b", "nails") + 0.1, "0218", -18, length=1.6)
barks(W("n000c", "bark") - 0.6, LS("n001") - 0.15, -24, every=0.7)
house(LS("n001"), LS("n007"))
night(LS("n002"), LS("n003"), -36)
heart(W("n001", "ronaldo") if False else LS("d001") - 0.05, -10, 2.2)
put(LS("d001") + 0.1, "cloth_1", -24)
put(W("n003", "red"), "0218", -16, length=1.4)
put(LS("n004") - 0.1, "whoosh_1", -26)
barks(W("n006", "max"), W("n006", "max") + 1.6, -26)
put(LS("n006b") + 0.2, "plate_0", -28); put(LS("n006b") + 3.5, "plate_2", -28); put(W("n006b", "bowl") , "plate_1", -26)
street(LS("n007"), LS("n101"), -33)
put(W("n007", "well") + 0.2, "wood_knock_2", -32)
put(W("n008", "angry"), "0218", -18, length=1.6)
put(LS("n009b") + 0.5, "0007", -26, length=3.0, fade=0.3)

# ================================================================ DAY 1: school (74.8 - 184)
bed(LS("n101"), LS("n111"), "amb_school_hall", -31)
put(LS("n101") - 0.05, "whoosh_0", -22)
put(W("n102", "dropped"), "bodyfall_2", -24)
put(W("n102", "lockers") , "metal_0", -32)
put(W("n102b", "phone"), "0307", -26)
put(W("n103", "medal") , "metal_1", -34)
# gym: running + the class cheering
steps(LS("n103b"), LS("n103b") + 4.0, "tile", -22, every=0.2)
put(LS("n103b") + 0.5, "1660", -30, length=2.5, fade=0.3)
# math: chalk-ish taps, then the vent rattles (light metal taps getting busier)
for i in range(6): put(LS("n104") + 0.6 + i * 0.5, "wood_knock_0", -40)
for i in range(10): put(W("n104", "rattle") + i * 0.32, f"metal_{i % 3}", -36 + i * 0.4, length=0.25)
for i in range(6): put(LS("n105") + 0.6 + i * 0.55, "metal_0", -38, length=0.2)
for i in range(8): put(LS("n106") + 0.4 + i * 0.4, f"metal_{i % 3}", -33, length=0.25)
# silence, then the clang
put(W("n108", "clang") - 0.05, "1776", -12)
heart(W("n108", "red"), -12, 2.6)
put(LS("s101") - 0.1, "whoosh_2", -26, rate=0.8)
# Jay runs, Speed slides out of the vent
steps(W("n109", "jay", 4), W("n109", "jay", 4) + 1.4, "tile", -18, every=0.17)
put(W("n110", "door"), "door_open_1", -20)
put(W("n110", "vent"), "metal_heavy_1", -24)
put(W("n110", "water"), "whoosh_1", -18)
put(W("n110", "landed"), "bodyfall_1", -16)
stomps(W("n110", "landed") + 0.4, LS("n111"), -26, every=0.25)
# the field outside: running feet, the grab
bed(LS("n111"), LS("n112"), "amb_park", -30)
put(LS("n111"), "1318", -20, start=4, length=LE("n111") - LS("n111"), fade=0.2)
put(W("n111", "grabbed"), "cloth_3", -14); put(W("n111", "grabbed") + 0.05, "punch_light_1", -22)
bed(LS("n112"), LS("n201"), "amb_school_hall", -32)
put(W("n112", "bell"), "fire_alarm", -30, length=1.2, fade=0.2)
put(LS("n112b") + 0.5, "plate_1", -32); put(W("n112b", "phone") if False else W("n112b", "called"), "0007", -40, length=0.5)
dog(LS("x101") - 0.02, -16, 0)
put(W("n115", "notebook") , "cloth_4", -28)

# ================================================================ DAY 2: the lake (184 - 288)
put(LS("n201") - 0.05, "whoosh_0", -22)
car(LS("n202"), LS("n203"))
barks(W("n202", "max"), W("n202", "max") + 2.4, -27)
put(LS("n202b") + 4.0, "0904", -34, start=10, length=3.0, fade=0.5)  # wind at the window
barks(W("n202b", "tongue") - 0.6, W("n202b", "tongue") + 1.4, -30)
waves(LS("n203"), LS("n211"))
bed(LS("n203"), LS("n206"), "1072", -36, fade=0.6)  # kids playing on the beach
put(LS("n204") + 1.0, "1017", -26, start=0.4, length=0.5)
put(LS("t201") + 0.2, "cloth_2", -30)
put(W("n205", "dark"), "0218", -18, length=2.2)
put(W("n205", "trees"), "cloth_5", -32, length=1.5, fade=0.3)
stomps(LS("n206"), LS("n206") + 2.2, -28, every=0.3)
put(W("n206", "screamed") - 0.3, "1148", -22) if (SRC / "1148.mp3").exists() else put(W("n206", "screamed") - 0.3, "1660", -20, rate=1.2, length=2.0)
put(W("n207", "whistle"), "1017", -14, start=0.4, length=1.2)
put(W("n207", "water"), "1529", -22); put(W("n207", "water") + 0.6, "1529", -26, start=0.5)
for i in range(4): put(W("n208", "paced") + i * 0.75, f"step_grass_{i % 5}", -26)
put(LS("s201") - 0.1, "0218", -18, length=1.4)
put(W("n209", "laughed"), "1660", -30, length=1.0, rate=0.85)
put(W("n210", "whistle"), "hit_soft_light_0", -26)
put(W("n210", "step"), "1531", -22)
put(W("n210", "step") + 0.4, "cloth_3", -14); put(W("n210", "step") + 0.45, "punch_light_2", -22)
# night: crickets, waves, Tony barking at them
night(LS("n211"), LS("n212b")); waves(LS("n211"), LS("n212b"), -30, start=30)
barks(W("n211", "barking") - 0.2, W("n211", "barking") + 2.4, -24, every=0.7)
put(W("n212", "water"), "1530", -28)
car(LS("n212b"), LS("n301"), -30)

# ================================================================ DAY 3: the ice cream truck (288 - 385)
put(LS("n301") - 0.05, "whoosh_1", -22)
street(LS("n301"), LS("n312b"))
put(LS("n302") + 0.3, "bird_0", -28); put(LS("n303") + 0.5, "bird_2", -30)
bed(LS("n302"), LS("n306"), "1072", -38, start=20)
put(LS("n303") + 2.0, "cloth_1", -30)
put(W("n303b", "laughing"), "1660", -24, length=2.5, fade=0.3)
put(W("n304", "filming"), "0307", -28)
put(LS("a301") + 0.1, "cloth_2", -32)
heart(W("n306", "speed"), -14, 2.2)
put(W("n306", "roof") , "metal_heavy_0", -28)
# everyone runs
put(LS("n307"), "1318", -20, start=4, length=2.4, fade=0.2); put(LS("n307") + 0.1, "1660", -24, rate=1.3, length=1.4)
put(W("n307", "locked"), "door_close_1", -18)
put(W("n308", "froze"), "0307", -22)
put(LS("s301") - 0.1, "whoosh_0", -28)
put(W("n310", "dance"), "cloth_4", -30); put(W("n310", "heart"), "1660", -36, length=0.6)
steps(W("n311", "ran"), W("n311", "ran") + 1.6, "concrete", -22, every=0.2)
put(W("n311", "jumped"), "whoosh_2", -16)
put(W("n312", "window"), "metal_heavy_2", -20); put(W("n312", "window") + 0.15, "cloth_0", -18)
barks(W("n312b", "barking"), LS("n313") - 0.3, -24, every=0.8)
street(LS("n312b"), LS("n313"), -34)
house(LS("n313"), LS("n401")); put(W("n313", "camera"), "0307", -26)

# ================================================================ DAY 4: night drive, snow, Grandma (385 - 502)
put(LS("n401") - 0.05, "whoosh_0", -22)
night(LS("n401"), LS("n402"))
barks(W("n401", "barking"), W("n401", "barking") + 3.5, -26, every=0.5)
put(W("n402", "packed"), "door_close_0", -28)
car(LS("n402") + 1.0, LS("n403"))
night(LS("n402") + 1.0, LS("n403"), -40)
barks(W("n402b", "barking"), W("n402b", "barking") + 2.2, -28, every=0.6)
put(W("n402b", "truck"), "bus_pass", -30, length=2.0, fade=0.3)
wind(LS("n403"), LS("n404b"))
snowsteps(LS("n403") + 1.0, LS("n403") + 4.0)
put(LS("g401") - 0.2, "0218", -22, length=1.4)
house(LS("n404b"), LS("n501")); fire(LS("n404b"), W("n408", "fire"))
wind(LS("n404b"), LS("n501"), -40, start=10)
put(LS("g402") + 0.3, "plate_0", -36)
# footsteps on the roof
for i in range(7): put(W("n406", "footsteps") + 0.2 + i * 0.5, f"wood_knock_{i % 5}", -26 + i * 0.6)
put(W("n406", "footsteps"), "0218", -18, length=3.0)
put(W("n407", "poker"), "metal_1", -24)
steps(W("n407", "hide"), W("n407", "hide") + 1.2, "wood", -24, every=0.2)
# down the chimney: soot, the fire goes out
put(W("n408", "chimney") - 0.4, "metal_heavy_3", -24)
put(W("n408", "dust"), "whoosh_2", -16, rate=0.8)
put(W("n408", "dust") + 0.2, "bodyfall_3", -16)
put(W("n408", "fire") + 0.3, "1161", -24, length=2.5, fade=0.4) if (SRC / "1161.mp3").exists() else None
put(W("n409", "swung"), "whoosh_1", -16); put(W("n409", "missed"), "metal_heavy_1", -24)
put(W("n409", "grabbed"), "cloth_3", -16)
put(W("n410", "tea"), "plate_2", -30)
heart(LS("g403") - 0.05, -14, 1.6)
put(W("n411", "spun"), "whoosh_0", -20)
for i in range(5): put(LS("n412") + 1.5 + i * 1.1, f"wood_knock_{i % 5}", -34)  # stomping while arguing
steps(W("n413", "ran"), W("n413", "ran") + 1.5, "wood", -20, every=0.18)
put(W("n413", "stairs"), "3440", -28, length=2.0)
barks(W("n414", "barking"), W("n414", "barking") + 2.2, -26, every=0.7)
wind(LS("n415b"), LS("n501"), -38, start=70); put(LS("n415b") + 1.0, "0007", -32, length=6.0, fade=0.5)

# ================================================================ DAY 5: pancakes, the snowman (502 - 600)
put(LS("n501") - 0.05, "whoosh_1", -22)
house(LS("n501"), LS("n503")); fire(LS("n501"), LS("n503"), -34)
put(LS("n502") + 0.5, "plate_0", -28); put(LS("n502") + 1.8, "plate_1", -30)
barks(W("n502", "barked"), W("n502", "barked") + 1.2, -26, every=0.5)
barks(W("n502", "max"), W("n502", "max") + 1.8, -26, every=0.5)
wind(LS("n503"), LS("n601"), -33, start=80)
snowsteps(LS("n503") + 2.0, LS("n503") + 6.0, -26)
put(LS("n503b"), "1660", -26, length=3.0, fade=0.4)
barks(W("n505", "barking"), LE("n505"), -24, every=0.4)
barks(W("n507", "barking"), W("n507", "barking") + 1.8, -24, every=0.5)
put(W("n507", "grabbed"), "cloth_0", -18)
heart(W("n508", "red"), -12, 2.4)
put(W("n508", "cracked"), "0208", -16, start=3.0, length=1.0); put(W("n508", "fell"), "bodyfall_2", -24)
put(W("n508", "speed"), "whoosh_2", -20, rate=0.7)
put(W("n510", "head"), "cloth_5", -24, length=1.2, rate=0.7)
snowsteps(LS("n511"), LS("n512"), -16)
stomps(W("n511", "came"), LS("n512"), -26, every=0.24)
put(LS("n511") + 1.0, "0218", -18, length=4.0)
put(W("n513", "caught"), "cloth_3", -14); put(W("n513", "lifted"), "whoosh_0", -24)
put(W("n514", "dropped"), "bodyfall_0", -20)
snowsteps(W("n514", "got"), W("n514", "got") + 2.0, -20)
barks(W("n514", "barking"), W("n514", "barking") + 2.0, -32, every=0.8)

# ================================================================ DAY 6: the plan (600 - 686)
put(LS("n601") - 0.05, "whoosh_0", -22)
wind(LS("n601"), LS("n604"), -36, start=120)
put(W("n601", "chocolate") , "plate_2", -30); put(W("n601", "notebook"), "cloth_4", -30)
put(W("n602", "bottom"), "cloth_2", -34)
car(LS("n604"), LS("n605"))
for i, w in enumerate(["barked", "turn"]):
    try: barks(W("n604", w), W("n604", w) + 1.5, -24, every=0.35)
    except KeyError: pass
night(LS("n605"), LS("n606c"))
for i in range(5): put(LS("n605") + 0.6 + i * 0.9, f"wood_knock_{i % 5}", -30)  # door knocks
barks(LS("n605") + 2.5, LS("n606"), -30, every=1.0)
put(W("n606b", "cookies"), "plate_1", -30); put(W("n606b", "whistle"), "1017", -28, start=0.4, length=0.5)
waves(LS("n606c"), LS("n701"), -29, start=10)
steps(LS("n606c") + 1.0, LS("n606c") + 5.0, "grass", -26, every=0.25)
put(W("n607", "football"), "1045", -28, length=1.0); put(W("n607", "phone"), "0307", -32)
put(W("n607", "whistle"), "1017", -26, start=0.4, length=0.6)
bed(LS("n608"), LS("n610b"), "1072", -38, start=30)
for i in range(8): kick(LS("n610b") + 0.6 + i * 1.5, -22 + (i % 2)); put(LS("n610b") + 1.0 + i * 1.5, "cloth_4", -30)

# ================================================================ DAY 7: midnight at the lake (686 - 851)
put(LS("n701") - 0.05, "whoosh_1", -20)
waves(LS("n701"), LS("n730"), -29, start=40); night(LS("n701"), LS("n727"), -34)
heart(LS("n701") + 0.3, -16, 1.4)
for i in range(6): put(W("n703", "out") + i * 0.42, "metal_0", -30 + i * 0.5, length=0.25)  # lamps clicking off
put(W("n704", "woods"), "cloth_5", -30, length=2.0, fade=0.3)
stomps(W("n704", "slowly"), LS("s701"), -28, every=0.7)
heart(W("n705", "shaking"), -16, 2.6)
dog(W("n705b", "bark"), -32, 1)
put(LS("l701") + 0.1, "0218", -20, length=1.2)
put(W("n707", "screamed") - 0.1, "whoosh_2", -18, rate=0.8)
put(W("n707", "ran", 3), "1318", -18, start=4, length=LS("n709") - W("n707", "ran", 3), fade=0.2)
for i in range(10): put(LS("n708") + 0.6 + i * 0.35, "step_grass_%d" % (i % 5), -22, rate=0.8)
put(W("n709", "jumped"), "cloth_0", -22)
for i in range(6): put(W("n709", "fifty") + i * 0.12, "0307", -24 - i)
put(W("n710", "brakes"), "cloth_5", -14, length=0.6)
put(LS("s702") + 1.0, "1660", -36, length=1.5)
put(W("n711", "danced"), "cloth_4", -28)
stomps(LS("n712") + 1.0, LS("n713"), -24, every=0.3)
heart(LS("g701") + 0.5, -18, 1.6)
put(W("n715", "ran"), "1318", -22, start=4, length=3.0, fade=0.2)
steps(W("n715", "pier"), LS("n717"), "wood", -20, every=0.22)
put(W("n716", "creaked"), "3440", -24, length=3.0); put(W("n716", "creaked") + 0.4, "0518", -24, length=3.5)
heart(LS("n718"), -12, 4.5)
dog(W("n719", "barked"), -18, 0); dog(W("n719", "barked") + 0.4, -18, 1)
put(W("n719", "whistle"), "1017", -12, start=0.4, length=1.4)
put(W("n720", "second"), "0218", -14, length=1.2)
kick(W("n721", "kicked"), -10); put(W("n721", "goal") + 0.3, "cloth_4", -14); put(W("n721", "goal") + 0.35, "metal_2", -30)
put(LS("n722") + 0.5, "cloth_5", -24, length=2.0)
steps(W("n723", "ran"), W("n723", "jumped"), "wood", -18, every=0.17)
put(W("n723", "jumped"), "whoosh_0", -14)
for i in range(3): put(W("n723", "spun") + i * 0.2, f"whoosh_{(i + 1) % 3}", -18)
put(LS("s704") + 2.6, "whoosh_2", -16, rate=0.8)
put(W("n724", "deepest"), "1519", -6); put(W("n724", "deepest") + 0.3, "1521", -12)
# the lake hisses and bubbles
put(LS("n726") + 0.3, "0149", -22, length=6.0, fade=1.0) if (SRC / "0149.mp3").exists() else bed(LS("n726"), LS("n727"), "1530", -30)
put(LS("n726") + 0.5, "0491", -26, length=6.0, fade=1.0) if (SRC / "0491.mp3").exists() else None
# the town cheers
cheer(LS("z701") - 0.2, -22, 2.0)
put(LS("n728"), "1660", -24, length=3.0, fade=0.3)
cheer(LS("n729"), -20, 6.0)
bed(LS("n729"), LS("n730"), "0236", -26, fade=0.5)
put(W("n729b", "shoulders"), "cloth_1", -26); put(W("n729b", "filming"), "0307", -30)
cheer(W("n729b", "million"), -22, 3.0)

# ================================================================ ENDING (847.9 - end)
house(LS("n730"), LS("n807")); night(LS("n730"), LS("n801"), -38)
put(LS("n801") + 0.2, "bird_1", -30); put(LS("n802") + 1.0, "bird_3", -32)
put(W("n803", "licked"), "cloth_2", -30)
steps(LS("n805") + 0.5, LS("n805") + 2.0, "carpet", -26, every=0.4)
put(W("n806", "bed"), "cloth_3", -28)
heart(LS("z801") - 0.03, -9, 2.4)
waves(LS("n807"), dur, -30, start=70); put(LS("n807") + 1.2, "0149", -28, length=6.0, fade=1.0) if (SRC / "0149.mp3").exists() else None

# ================================================================ music: our creepy music box, looped, quiet under the voice
m, msr = sf.read(ROOT / "public/music/creepy_box.wav")
if m.ndim > 1: m = m.mean(1)
m = np.interp(np.arange(int(len(m) * SR / msr)) * msr / SR, np.arange(len(m)), m)
xf = int(1.5 * SR)
music = np.zeros(n + len(m)); i = 0
while i < n:
    seg = m.copy(); seg[:xf] *= np.linspace(0, 1, xf); seg[-xf:] *= np.linspace(1, 0, xf)
    music[i:i + len(seg)] += seg; i += len(seg) - xf
music = music[:n]
g = np.full(n, 0.18)
def setg(t0, t1, v, ramp=0.4):
    i0, i1 = int(t0 * SR), int(t1 * SR); r = int(ramp * SR)
    a = g[i0 - 1] if i0 > 0 else v
    g[i0:i1] = v
    g[i0:min(i1, i0 + r)] = np.linspace(a, v, min(i1, i0 + r) - i0)
# happy bits softer, scary drops to silence before the stings
setg(LS("n303"), LS("n305"), 0.1)                 # ice cream in the sun
setg(W("n108", "clang") - 0.05, LS("n109"), 0.0, 0.05)  # vent clang
setg(LS("n109"), LS("n112"), 0.22)
setg(W("n306", "speed") - 0.05, LS("n307"), 0.0, 0.05)
setg(LS("n307"), LS("n401"), 0.2)
setg(W("n408", "chimney") - 0.1, LS("n409"), 0.0, 0.05)
setg(LS("n409"), LS("n501"), 0.2)
setg(LS("n503"), LS("n504"), 0.1)                 # snowman fun
setg(W("n508", "red") - 0.05, LS("n509"), 0.0, 0.05)
setg(LS("n509"), LS("n601"), 0.22)
setg(W("n703", "midnight") - 0.05, LS("n704"), 0.0, 0.05)  # lights go out
setg(LS("n704"), LS("n721"), 0.22)
setg(W("n721", "kicked"), LS("n727"), 0.0, 0.1)    # the kick: let the splash and the bubbling speak
setg(LS("n727"), LS("n730"), 0.1)
setg(LS("n730"), LS("z801"), 0.14)
setg(LS("z801") - 0.06, LS("n807"), 0.0, 0.05)
setg(LS("n807"), dur, 0.22)
music *= g

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/days7/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/days7/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/days7/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-ar", "48000", str(ROOT / "public/days7/mix.wav")], check=True)
print("ok", round(dur, 1))
