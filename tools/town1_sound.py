#!/usr/bin/env python3
"""Sound for town1: soft music bed (mood follows the story), booms, car brake, mug smash, cake blow, count-up ticks."""
import json, numpy as np, soundfile as sf
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SR = 48000
T = json.loads((ROOT / "public/town1/timings.json").read_text()); L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a: i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = T["duration"] + 1.5; n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n); rng = np.random.default_rng(5)
def put(t0, s):
    i = int(t0 * SR); m = min(len(s), n - i)
    if m > 0: out[i:i + m] += s[:m]
def pad(fr, t0, t1, amp):
    m = (t >= t0) & (t < t1); tt = t[m]
    s = sum(np.sin(2 * np.pi * f * tt + 0.3 * np.sin(tt * 0.4 + f)) for f in fr) / len(fr)
    out[m] += amp * s * np.clip((tt - t0) / 1.2, 0, 1) * np.clip((t1 - tt) / 1.2, 0, 1)
# soft plucked music box melody over the warm parts
def pluck(t0, f, a=0.07):
    m = int(1.2 * SR); x = np.arange(m) / SR
    put(t0, a * (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 4))
mel = [523, 659, 784, 659, 587, 523, 587, 659]
def melody(t0, t1, a=0.05):
    k = 0; tt = t0
    while tt < t1: pluck(tt, mel[k % 8], a); tt += 0.45; k += 1
pad([130.8, 164.8, 196], 0, at("n11@10"), 0.05); melody(0.3, at("n06"), 0.035); melody(at("n08"), at("n09"), 0.03); melody(at("n10"), at("n11@4"), 0.04)
pad([110, 130.8, 164.8], at("n11@10"), at("n15@9"), 0.06)
pad([55, 82.4, 110], at("n15@9"), at("n19@6"), 0.08)
pad([130.8, 164.8, 196, 246.9], at("n19@6"), dur, 0.06); melody(at("n21"), dur - 0.5, 0.04)
def boom(t0, a=0.7):
    m = int(1.4 * SR); x = np.arange(m) / SR
    put(t0, a * np.sin(2 * np.pi * (45 + 55 * np.exp(-x * 16)) * x) * np.exp(-x * 3) + 0.15 * a * rng.standard_normal(m) * np.exp(-x * 28))
boom(at("n02@11"), 0.5); boom(at("n11@10"), 0.85); boom(at("n15@9"), 0.6); boom(at("n19@3"), 0.6)
def lp(x, a):
    y = np.zeros_like(x); p = 0.0
    for j in range(len(x)): p += a * (x[j] - p); y[j] = p
    return y
m = int(0.9 * SR); x = np.arange(m) / SR
put(at("n12@7") - 0.85, 0.1 * np.sin(2 * np.pi * (2400 + 300 * np.sin(x * 40)) * x) * np.sin(np.pi * x / 0.9))
m = int(0.5 * SR); x = np.arange(m) / SR
put(at("n13@1") + 0.35, 0.4 * rng.standard_normal(m) * np.exp(-x * 14) + 0.15 * np.sin(2 * np.pi * 3100 * x) * np.exp(-x * 20))
m = int(0.6 * SR); x = np.arange(m) / SR
put(at("n11@1"), 0.2 * lp(rng.standard_normal(m), 0.08) * np.sin(np.pi * x / 0.6))
def tick(t0, f=2000, a=0.14):
    mm = int(0.03 * SR); xx = np.arange(mm) / SR; put(t0, a * np.sin(2 * np.pi * f * xx) * np.exp(-xx * 150))
for i in range(4): tick(at(f"n16@{i}"), 2000, 0.22)
tt = at("n16@5"); st = 0.2
while tt < at("n20@1"): tick(tt, 2000, 0.09); st = max(0.05, st * 0.95); tt += st
tt = at("n17@6")
while tt < at("n19@3"): tick(tt, 900, 0.1); tt += 0.5
v, vsr = sf.read(ROOT / "public/town1/voice.wav")
voice = np.interp(np.arange(n) * vsr / SR, np.arange(len(v)), v, right=0)
mix = voice + out; mix /= np.abs(mix).max() / 0.9
sf.write(ROOT / "public/town1/mix.wav", mix.astype(np.float32), SR); print("ok", round(dur, 1))
