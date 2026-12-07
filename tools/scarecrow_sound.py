#!/usr/bin/env python3
"""Sound for "The Scarecrow on Grandad's Farm" (15-min long-form), built only from real recordings + our own music box.
Sources: public/sfx_src (BigSoundBank.com, royalty-free) and the Town Story Engine sfx folder (Kenney CC0 + BigSoundBank).
usage: python3 tools/scarecrow_sound.py  ->  public/scarecrow/mix.wav (loudnorm -14 LUFS)"""
import json, re, subprocess
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/sfx_src"
KEN = Path("/home/user/kietsmall161203-arch/town-story-engine/assets/sfx")
SR = 48000
T = json.loads((ROOT / "public/scarecrow/timings.json").read_text())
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


def crows(t0, vol=-26, k=0): put(t0, ["3462", "0956", "3461"][k % 3], vol, length=[2.1, 4.3, 0.65][k % 3])
def flock(t0, vol=-20, length=5.0): put(t0, "0754", vol, start=3, length=length, fade=0.4); put(t0, "cloth_5", vol - 4, length=1.5, rate=0.7)
def farm(t0, t1, vol=-32):
    wind(t0, t1, vol - 2, start=20)
    t = t0 + 1.5; k = 0
    while t < t1 - 1:
        put(t, f"bird_{k % 4}", vol - 2 + rng.uniform(-3, 1)); t += rng.uniform(3.5, 7); k += 1
        if k % 3 == 0 and t < t1 - 2: crows(t, vol + 2, k); t += 2
def tractor(t0, t1, vol=-26, start=8): bed(t0, t1, "0132", vol, start=start, fade=0.6)
def rustle(t0, length=1.4, vol=-26): put(t0, "cloth_5", vol, length=length, fade=0.2)
def ring(t0, t1, vol=-30):
    t = t0
    while t < t1 - 0.5: put(t, "0375", vol, length=min(3.4, t1 - t), fade=0.05); t += 3.6
def drone(t0, t1, vol=-24): bed(t0, t1, "3545", vol, start=2, fade=0.8)
def hands(t0, t1, vol=-22, every=0.16):
    t = t0; k = 0
    while t < t1:
        put(t, f"hit_soft_light_{k % 5}", vol + rng.uniform(-2, 1), length=0.2, fade=0.01); t += every * rng.uniform(0.85, 1.15); k += 1
def sniff(t0, vol=-22): put(t0, "cloth_2", vol, rate=0.6, length=0.9, fade=0.1)

# ================================================================ P1 the rule (0 - 46)
farm(0, LS("n003"), -32)
crows(LS("n002") + 4.0, -24, 0)
put(W("n003", "sun"), "0218", -18, length=1.6)
wind(LS("n003"), LS("n007"), -30)
put(W("n003", "head"), "cloth_1", -24, rate=0.8)
put(W("n003", "drops"), "bodyfall_1", -18)
heart(LS("n004"), -14, 2.4)
put(W("n004", "eyes"), "whoosh_2", -28, rate=0.7)
barks(W("n005", "barking"), LS("n006"), -22, every=0.75)
rustle(W("n006", "corn"), 1.4, -18); put(W("n006", "splits") + 0.2, "0218", -12, length=1.6)
crows(W("n006", "morning") + 0.4, -26, 1)

# ================================================================ P2 arrival (46 - 148)
put(LS("n007") - 0.05, "whoosh_0", -24)
car(LS("n007"), LS("n010"), -32)
put(LS("m001") + 0.1, "plate_0", -40)
street(LS("n010"), LS("n010") + 2.0, -34)
tractor(W("n010", "tractor"), LS("n015") + 2.5, -27)
put(W("n011", "toilet") + 0.2, "door_close_0", -30)
put(W("n011", "toilet") + 0.9, "1660", -36, length=1.0)
farm(LS("n012"), LS("n021"), -34)
put(W("n013", "mower"), "0499", -32, start=4, length=3.0, fade=0.4)
put(LS("n014") - 0.2, "0505", -30, start=10, length=4.0, fade=1.0, rate=0.6)  # the plane's far rumble
crows(W("n016", "crow"), -24, 0)
crows(W("n016", "pecking") + 0.5, -28, 2)
put(W("n017", "pointed"), "cloth_3", -32)
wind(LS("n018"), LS("n020"), -30, start=60)
ring(W("n019", "ringing") - 0.2, LS("g004") + 2.6, -30)
tractor(LS("n020"), LS("n021"), -29, start=30)

# ================================================================ P3 night one (148 - 239)
house(LS("n021"), LS("n025"), -34)
steps(LS("n021") + 0.4, LS("n021") + 2.2, "wood", -28, every=0.45)
put(W("n021", "creaky"), "3440", -32, start=1, length=1.4)
put(W("n022", "turned"), "cloth_4", -30)
put(LS("n023"), "plate_1", -34); put(LS("n023") + 3.0, "plate_3", -36); put(W("n023", "doug"), "plate_2", -34)
put(LS("d001") + 2.0, "1660", -38, length=1.0)
put(W("n024", "hat"), "wood_knock_1", -30)
night(LS("n025"), W("n026", "stopped"), -27)
wind(LS("n025"), LS("n031"), -34, start=10)
for i in range(4): sniff(W("n027", "sniffing") + i * 1.1, -24 + i)
for i in range(4): sniff(W("n028", "window") + i * 0.9, -18)
heart(W("n029", "lights"), -12, 2.6)
put(W("n030", "empty"), "0218", -22, length=1.2)
farm(LS("n031"), LS("n034"), -36)
put(W("n031", "floor"), "0218", -18, length=1.4)
house(LS("l003"), LS("n034"), -34); put(LS("g007") + 1.0, "plate_0", -34)

# ================================================================ P4 Doug (239 - 350)
put(LS("n034"), "0904", -20, start=30, length=LS("n035") - LS("n034") + 4, fade=0.8)
put(W("n034", "washing"), "cloth_0", -24); put(W("n034", "chickens"), "cloth_1", -26)
put(W("n034", "hat") + 0.2, "whoosh_1", -24)
put(W("n035", "roll"), "cloth_5", -28, length=1.5)
farm(LS("n035"), LS("n038"), -34)
for i in range(6): put(LS("n036") + 0.4 + i * 0.4, f"step_grass_{i % 5}", -26 - i)
put(W("n036", "whistling"), "1017", -34, start=0.3, length=1.4, fade=0.2)
put(W("n037", "watch"), "0007", -32, length=2.0, fade=0.3)
wind(LS("n038"), LS("n043"), -32, start=90)
put(W("n038", "blue"), "0218", -20, length=1.4)
heart(W("n039", "empty"), -12, 2.4)
barks(W("n040", "barking"), LS("n041"), -20, every=0.5)
rustle(W("n040", "moving"), 2.0, -20)
put(W("n041", "scream") - 0.1, "1148", -16, length=1.6) if (SRC / "1148.mp3").exists() else None
dog(W("n042", "happier") + 0.5, -18, 1)
night(LS("n043"), LS("n044"), -30)
farm(LS("n044"), LS("n053"), -33)
crows(W("n047", "crow"), -22, 0); put(W("n047", "landed"), "cloth_2", -30)
put(W("n046", "blinked"), "cloth_4", -38)
put(W("n050", "feet"), "0218", -20, length=1.4)
crows(LS("n051") + 2.0, -28, 2)

# ================================================================ P5 clues (350 - 480)
farm(LS("n053"), LS("n059"), -32)
put(W("n053", "washing"), "cloth_0", -28); put(W("n053", "underpants"), "cloth_3", -28)
put(LS("n054"), "0904", -28, start=50, length=LS("n058") - LS("n054"), fade=0.6)
for i in range(4): put(W("n055", "left") + i * 0.9, "cloth_1", -30, rate=0.9, length=0.5)
put(W("n056", "daytime"), "0218", -22, length=1.4)
put(W("n057", "took"), "cloth_3", -26); put(W("n057", "hung"), "cloth_4", -26)
house(LS("n059"), LS("n064"), -34)
night(LS("n059"), LS("n064"), -40)
steps(LS("n059") + 2.5, LS("n059") + 4.5, "wood", -30, every=0.5)
put(W("n059", "torch"), "ui_toggle_1", -32)
put(W("n060", "box"), "wood_knock_3", -30); put(W("n060", "photos"), "cloth_2", -34)
put(W("n062", "seven"), "0218", -24, length=1.2)
put(W("n063", "pocket"), "cloth_4", -32)
farm(LS("n064"), LS("n071"), -32)
put(W("n064", "marker"), "ui_scratch_2", -34)
crows(W("n065", "crow"), -24, 1)
put(W("n066", "ronaldo"), "ui_scratch_3", -34)
put(W("n069", "chicken"), "0283", -32, length=2.3)
put(W("g014", "eggs"), "plate_4", -36)
house(LS("n071"), LS("n074"), -34)
put(LS("n071") + 1.6, "0253" if (SRC / "0253.mp3").exists() else "0375", -26, length=2.6)
put(W("n072", "course"), "0218", -26, length=1.0)

# ================================================================ P6 town + tractor dies (480 - 558)
tractor(LS("n074"), LS("n075"), -27, start=40)
street(LS("n075"), LS("n076"), -36)
put(LS("n075") + 0.2, "door_open_0", -30)
put(W("w003", "shin"), "0218", -22, length=1.2)
tractor(LS("n076"), W("n077", "nothing"), -26, start=50)
for i, w in enumerate(["cough", "bigger"]): put(W("n077", w), "1044", -22 + i * 2, length=0.5, fade=0.02, rate=0.6)
put(W("n078", "click"), "ui_toggle_0", -24); put(W("n078", "click", 2) + 0.55, "ui_toggle_2", -24)
wind(LS("n079"), LS("n083"), -32, start=120)
rustle(W("n080", "rustle"), 3.5, -20)
dog(W("n081", "bark"), -16, 0)
steps(LS("n082"), LS("n083"), "grass", -24, every=0.4)
barks(LS("n082") + 1.5, LS("n083"), -20, every=0.6)
rustle(W("n082", "shaking"), 2.0, -16)
tractor(W("n083", "clutch"), LS("n085"), -22, start=10)
put(W("n083", "jumped"), "bodyfall_3", -22)
put(W("n084", "standing"), "0218", -16, length=2.0)
house(LS("n085"), LS("n087"), -34)
for i in range(4): put(W("n085", "locks") + i * 0.5, "door_close_3", -30 - i, length=0.4)

# ================================================================ P7 training + drone (558 - 656)
farm(LS("n087"), LS("n089"), -33)
put(LS("n087") + 0.3, "1318", -24, start=4, length=LS("n088") - LS("n087") - 0.5, fade=0.3)
put(W("n087", "chickens"), "0283", -34, length=2.3)
night(LS("n089"), LS("n093"), -30)
put(W("n090", "midnight"), "0218", -20, length=1.6)
rustle(W("n091", "pushed"), 1.6, -24)
farm(LS("n093"), LS("n101"), -33)
put(W("n094", "newspaper"), "cloth_2", -32)
put(W("n094", "hours") + 0.3, "wood_knock_0", -40); put(W("n094", "hours") + 1.4, "wood_knock_0", -40)
drone(W("n095", "buzzing"), W("n098", "away") + 2.5, -26)
put(W("n098", "dropped"), "bodyfall_4", -24)
put(W("n099", "sun"), "0218", -18, length=1.6)
steps(W("n100", "ran"), LS("g018"), "grass", -22, every=0.22)
put(W("n100", "washing"), "cloth_3", -24)

# ================================================================ P8 the maze (656 - 813)
rustle(LS("n101"), 3.0, -26)
steps(LS("n101"), LS("n103") + 1.5, "grass", -24, every=0.24)
put(LS("n102"), "0904", -30, start=150, length=LS("n103") - LS("n102") + 1, fade=0.6)
rustle(W("n102", "whispered"), 2.0, -22)
put(W("n103", "stopped"), "0218", -16, length=1.6)
ring(LS("n104"), LS("n106") + 3, -28)
put(W("n106", "squeezed"), "cloth_3", -24)
put(W("n106", "watch"), "0218", -22, length=1.2)
put(W("n107", "box"), "cloth_4", -30)
put(W("n108", "picked"), "cloth_2", -26)
heart(W("n108", "down") + 0.2, -14, 2.0)
# silence after sundown
put(W("n110", "empty"), "0218", -12, length=2.4)
dog(W("n111", "bark"), -12, 0); dog(W("n111", "everywhere"), -16, 1); dog(W("n111", "everywhere") + 0.5, -20, 2)
flock(W("n112", "crows") - 0.3, -16, 4.0)
rustle(W("n112", "shook"), 1.5, -16)
steps(W("n112", "ran"), LS("n114"), "grass", -20, every=0.2)
barks(W("n113", "left"), W("n113", "hands"), -20, every=0.55)
hands(W("n113", "hands"), LS("n114"), -20)
put(W("n114", "dived"), "bodyfall_2", -18); put(W("n114", "dived") + 0.1, "cloth_5", -18, length=1.2)
hands(W("n114", "legs"), W("n114", "legs") + 2.0, -22, every=0.32)
put(W("n114", "fingers"), "cloth_1", -24, rate=0.6, length=1.4)
heart(W("n114", "fingers"), -14, 3.0)
put(W("n115", "turned"), "0218", -14, length=1.4)
put(W("n116", "crawled"), "cloth_5", -22, length=1.3)
steps(W("n116", "running"), LS("n117") + 1.4, "grass", -20, every=0.2)
put(W("n117", "dead"), "0218", -16, length=1.4)
put(W("n118", "another"), "0218", -14, length=1.4)
put(W("n118", "moved"), "cloth_5", -24, length=1.5)
rustle(W("n119", "split"), 1.6, -12); heart(W("n119", "split") + 0.3, -10, 3.0)
for i in range(5): put(W("n120", "crawled") + i * 0.35, f"hit_soft_{i % 5}", -24, length=0.3)
put(W("n120", "eyes"), "whoosh_2", -26, rate=0.6)
put(W("n121", "stood"), "cloth_2", -22, rate=0.5, length=2.0)
for i in range(3): sniff(W("n122", "sniffed") + i * 1.0, -16)
put(W("n123", "stopped"), "0218", -16, length=1.4)
put(W("n125", "ronaldo"), "cloth_4", -30)
put(W("n127", "took"), "cloth_3", -22, length=1.2)
for i in range(16): put(W("n128", "followed") + i * 0.42, f"step_grass_{i % 5}", -28)
put(W("n128", "gary") + 0.4, "0375", -34, length=2.0)
wind(LS("n129"), LS("n132"), -36, start=200)
for i in range(5): put(W("n130", "turned") + i * 0.3, "cloth_1", -30 - i, length=0.5)
steps(LS("n131"), LS("n132"), "grass", -26, every=0.42)
night(LS("n131"), LS("n137"), -30)
put(W("n132", "shaking"), "metal_1", -34, length=0.4); put(W("n132", "shaking") + 0.3, "metal_2", -36, length=0.4)

# ================================================================ P9 the end (813 - 928)
for i in range(5): put(W("n133", "climbed") + i * 0.4, "wood_knock_2", -30, length=0.3)
put(W("n133", "hung"), "cloth_3", -26)
for i in range(6): put(W("n133", "spider") - 1.5 + i * 0.3, "wood_knock_4", -30, length=0.25)
put(W("n134", "pulled"), "cloth_2", -24)
put(W("n134", "screamed") + 0.3, "0218", -24, length=1.0)
flock(W("n135", "crow"), -14, 4.5)
for i in range(6): crows(W("n135", "landed") + 0.6 + i * 0.5, -24 - i, i)
farm(LS("n137"), LS("n143"), -30)
put(LS("n137") + 0.1, "0283", -24, length=2.3)
steps(W("n137", "ran"), LS("n138"), "wood", -26, every=0.25)
put(W("n138", "shaking"), "cloth_5", -26, length=1.5)
steps(W("n138", "walking"), LS("n139"), "grass", -28, every=0.3)
put(W("n139", "letters"), "cloth_4", -26)
ring(LS("n140") - 1.2, W("n140", "answered") + 0.1, -26); put(W("n140", "answered") + 0.1, "ui_toggle_3", -30)
put(W("n141", "straw"), "cloth_1", -30)
put(W("n142", "hat"), "whoosh_0", -30)
crows(LS("d004") + 0.3, -26, 0); crows(LS("d004") + 1.8, -28, 1)
farm(LS("n143"), LS("n145"), -36)
put(W("n143", "photo"), "cloth_2", -32)
put(W("g021", "drawer"), "wood_knock_1", -38)
farm(LS("n145"), LS("n147"), -34)
put(W("n145", "married") + 0.5, "1405", -24, start=0.3, length=4.0, fade=0.6)
put(W("n145", "married") + 0.8, "2363", -30, length=3.5, fade=0.6)
put(W("n146", "cried"), "cloth_5", -34, length=1.0)
house(LS("n147"), LS("n148"), -36)
put(W("n147", "tractor"), "0499", -36, start=2, length=2.5, fade=0.5)
put(LS("n147") + 2.0, "1660", -38, length=1.2)
night(LS("n148"), dur, -30)
for i, w in enumerate(["ronaldo", "ronaldo", "ronaldo"]): put(W("n148", "ronaldo", i * 2) if i == 0 else W("n148", "ronaldo") + i * 0.9, "cloth_3", -28)
put(W("n150", "only"), "cloth_4", -30)
car(LS("n151"), W("n152", "car") + 1.5, -26)
put(W("n151", "messi") + 0.1, "0218", -10, length=2.4)
dog(LS("n152") - 0.1, -18, 0)
dog(W("n152", "car") + 0.6, -10, 2)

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

g = np.full(n, 0.17)
def setg(t0, t1, v, ramp=0.4):
    i0, i1 = int(t0 * SR), int(t1 * SR); r = int(ramp * SR)
    a = g[i0 - 1] if i0 > 0 else v
    g[i0:i1] = v
    g[i0:min(i1, i0 + r)] = np.linspace(a, v, min(i1, i0 + r) - i0)
setg(LS("n007"), LS("n015"), 0.08)                 # Mum, the tractor ride: light
setg(LS("n015"), LS("n021"), 0.17)
setg(LS("n021"), LS("n026"), 0.12)
setg(W("n026", "stopped") - 0.05, LS("n027"), 0.0, 0.05)
setg(LS("n027"), LS("n034"), 0.2)
setg(LS("n034"), LS("n038"), 0.1)
setg(W("n039", "empty") - 0.05, LS("n040"), 0.0, 0.05)
setg(LS("n040"), LS("n044"), 0.2)
setg(LS("n044"), LS("n054"), 0.12)
setg(LS("n054"), LS("n074"), 0.16)
setg(LS("n074"), LS("n076"), 0.08)                 # town shop
setg(LS("n076"), LS("n085"), 0.2)
setg(LS("n085"), LS("n093"), 0.17)
setg(LS("n093"), LS("n099"), 0.1)                  # porch + drone fun
setg(LS("n099"), LS("n109"), 0.2)
setg(LS("n109"), LS("n111"), 0.0, 0.3)             # everything goes quiet
setg(LS("n111"), LS("n119"), 0.22)
setg(W("n119", "split") - 0.05, LS("n120"), 0.0, 0.05)
setg(LS("n120"), LS("n126"), 0.2)
setg(LS("n126"), LS("n133"), 0.12)
setg(LS("n133"), LS("i001"), 0.16)
setg(LS("i001") - 0.05, LS("n136"), 0.0, 0.05)
setg(LS("n136"), LS("n137"), 0.14)
setg(LS("n137"), LS("n148"), 0.08)                 # happy morning, wedding, GTA weekend
setg(LS("n148"), LS("n151"), 0.15)
setg(W("n151", "messi") - 0.05, dur, 0.0, 0.05)
music *= g

# ---------------------------------------------------------------- mix with the voice
v, vsr = sf.read(ROOT / "public/scarecrow/voice.wav")
if v.ndim > 1: v = v.mean(1)
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
voice = voice / max(1e-6, np.abs(voice).max()) * 0.8
mix = voice + out + music
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(ROOT / "public/scarecrow/mix_raw.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "public/scarecrow/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-ar", "48000", str(ROOT / "public/scarecrow/mix.wav")], check=True)
print("ok", round(dur, 1))
