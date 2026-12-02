#!/usr/bin/env python3
"""Ink story Part 1: synthesized sound under the voice.
Drone (darker at night), whooshes on fast cuts, booms on 'die' and 'ZERO', tyre screech, mug smash,
clock ticks, count-up ticks, a final sting.  usage: python3 tools/inkstory_sound.py -> public/numbers/mix.wav"""
import json, re
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
T = json.loads((ROOT / "public/numbers/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a:
        i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = T["duration"] + 1.6
n = int(dur * SR); t = np.arange(n) / SR
rng = np.random.default_rng(3)
out = np.zeros(n)
def put(t0, sig):
    i0 = int(t0 * SR)
    if i0 >= n: return
    m = min(len(sig), n - i0); out[i0:i0 + m] += sig[:m]
def lowpass(x, a):
    y = np.zeros_like(x); p = 0.0
    for j in range(len(x)):
        p += (a[j] if hasattr(a, '__len__') else a) * (x[j] - p); y[j] = p
    return y
# music bed: soft minor pad (A minor -> F), darker + lower after 'ZERO', creepier at night
night = at("b25"); zero = at("b17@4")
def pad(freqs, t0, t1, amp):
    m = (t >= t0) & (t < t1)
    tt = t[m]; s = sum(np.sin(2*np.pi*f*tt + np.sin(tt*0.3+f)*0.3) for f in freqs)
    env = np.clip((tt-t0)/0.8, 0, 1) * np.clip((t1-tt)/0.8, 0, 1)
    out[m] += amp * s * env / len(freqs)
pad([110, 130.8, 164.8], 0, zero, 0.07)
pad([87.3, 110, 130.8], zero, night, 0.08)
pad([55, 58.3, 82.4], night, dur, 0.11)
# rising tone during the count-up
u = at("b26@2"); k = np.clip((t-u)/(at("b32@7")-u), 0, 1)
out += 0.05 * np.sin(2*np.pi*np.cumsum(300 + 700*k)/SR) * (t > u) * (t < at("b32@7") + 0.1)
def whoosh(t0, length=0.28, amp=0.3):
    m = int(length*SR); x = np.arange(m)/m
    y = lowpass(rng.standard_normal(m), 0.05 + 0.6*x)
    put(t0, amp * y * np.sin(np.pi*x)**2)
src = (ROOT / "src/episodes/numbers/Numbers.tsx").read_text()
for a, tr in re.findall(r"\{at: '([a-z0-9@]+)'[^\n]*?trans: '(whip|zoom|flash)'", src):
    whoosh(at(a) - 0.13, amp=0.3 if tr != 'flash' else 0.2)
def boom(t0, amp=0.7):
    m = int(1.4*SR); x = np.arange(m)/SR
    put(t0, amp*np.sin(2*np.pi*(45 + 55*np.exp(-x*16))*x)*np.exp(-x*3) + 0.2*amp*rng.standard_normal(m)*np.exp(-x*28))
boom(at("b3@4")); boom(zero - 0.02, 0.85); boom(at("b31@7"), 0.8); boom(at("b26@2"), 0.5); boom(at("b32@7"), 0.7)
# tyre screech while the car brakes
ts = at("b19@2"); m = int(0.9*SR); x = np.arange(m)/SR
put(ts - 0.85, 0.12*np.sin(2*np.pi*(2400 + 300*np.sin(x*40))*x) * np.sin(np.pi*x/0.9) + 0.05*rng.standard_normal(m)*np.sin(np.pi*x/0.9))
# mug smash
td = at("b20@2") + 0.38; m = int(0.5*SR); x = np.arange(m)/SR
put(td, 0.45*rng.standard_normal(m)*np.exp(-x*14) + 0.2*np.sin(2*np.pi*3100*x)*np.exp(-x*20))
def tick(t0, f=1800, amp=0.16):
    mm = int(0.03*SR); xx = np.arange(mm)/SR; put(t0, amp*np.sin(2*np.pi*f*xx)*np.exp(-xx*150))
# clock ticking while dad checks it
tt0 = at("b23@8")
for j in range(5): tick(tt0 + j*0.5, 1200, 0.2)
# count-up ticks: on One/Two/Three, then faster and faster
for w in range(3): tick(at(f"b27@{w}"), 2000, 0.25)
tt = at("b27@3"); step = 0.18
while tt < at("b32@7") - 0.05:
    tick(tt, 2000, 0.13); step = max(0.04, step*0.93); tt += step
# party horn on 'party'
m = int(0.5*SR); x = np.arange(m)/SR
put(at("b11@5"), 0.12*np.sign(np.sin(2*np.pi*(440 + 40*x)*x))*np.exp(-x*3))
v, vsr = sf.read(ROOT / "public/numbers/voice.wav")
voice = np.interp(np.arange(n)*vsr/SR, np.arange(len(v)), v, right=0)
mix = voice + out
mix /= np.abs(mix).max() / 0.9
sf.write(ROOT / "public/numbers/mix.wav", mix.astype(np.float32), SR)
print("ok", round(dur, 2))

# extra cues for the 2-minute version: scream, candle blow, crowd murmur, midnight clock chime
mix0, _ = sf.read(ROOT / "public/numbers/mix.wav")
extra = np.zeros(len(mix0))
def put2(t0, sig):
    i0 = int(t0 * SR); m = min(len(sig), len(extra) - i0)
    if m > 0: extra[i0:i0 + m] += sig[:m]
m = int(1.0*SR); x = np.arange(m)/SR
put2(at("b30@4"), 0.18*np.sin(2*np.pi*(700 + 200*np.sin(x*9))*x)*np.exp(-x*2.2))
m = int(0.6*SR); x = np.arange(m)/SR
put2(at("b16@3") - 0.15, 0.25*lowpass(rng.standard_normal(m), 0.08)*np.sin(np.pi*x/0.6))
m = int(2.5*SR); x = np.arange(m)/SR
put2(at("b19@9"), 0.06*lowpass(rng.standard_normal(m), 0.03)*np.clip(x/0.5, 0, 1)*np.clip((2.5-x)/0.5, 0, 1))
for j in range(3):
    mm = int(1.5*SR); xx = np.arange(mm)/SR
    put2(at("b25@3") + j*0.55, 0.12*(np.sin(2*np.pi*880*xx) + 0.5*np.sin(2*np.pi*1320*xx))*np.exp(-xx*3))
out2 = mix0 + extra
out2 /= np.abs(out2).max() / 0.9
sf.write(ROOT / "public/numbers/mix.wav", out2.astype(np.float32), SR)
print("extras ok")
