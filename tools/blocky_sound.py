#!/usr/bin/env python3
"""Blocky test clip: synthesized drone + whooshes on whip/zoom cuts + hit on ZERO, mixed under the voice.
usage: python3 tools/blocky_sound.py  ->  public/blocky/mix.wav"""
import json
import numpy as np
import soundfile as sf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
T = json.loads((ROOT / "public/blocky/timings.json").read_text())
L = {l["id"]: l for l in T["lines"]}
def at(a):
    if "@" in a:
        i, w = a.split("@"); return L[i]["words"][int(w)]["start"]
    return L[a]["start"]
dur = T["duration"] + 0.5
n = int(dur * SR); t = np.arange(n) / SR
rng = np.random.default_rng(7)
out = np.zeros(n)
# creepy drone: two detuned low tones + slow swell, darker after ZERO
z = at("b3@3")
drone = (np.sin(2*np.pi*55*t) + 0.7*np.sin(2*np.pi*55.6*t) + 0.35*np.sin(2*np.pi*82.4*t + np.sin(t*0.7)))
env = np.clip(t/1.0, 0, 1) * (0.5 + 0.5*np.clip((t - z)/0.4, 0, 1))
out += 0.06 * drone * env
# high eerie tone rising at the end ("going UP")
u = at("b6@6")
k = np.clip((t-u)/(dur-u), 0, 1)
out += 0.05 * np.sin(2*np.pi*np.cumsum(440 + 500*k)/SR) * k * (t > u)
def whoosh(t0, length=0.28, amp=0.35):
    i0 = int(t0*SR); m = int(length*SR); m = min(m, n-i0)
    w = rng.standard_normal(m); x = np.arange(m)/m
    # sweep a simple one-pole low-pass from dark to bright
    a = 0.05 + 0.6*x; y = np.zeros(m); prev = 0
    for j in range(m): prev += a[j]*(w[j]-prev); y[j] = prev
    out[i0:i0+m] += amp * y * np.sin(np.pi*x)**2
for a in ["b1@3", "b2", "b3", "b5", "b6@5"]:
    whoosh(at(a) - 0.12)
# hit on ZERO: sub boom + noise crack
i0 = int((z - 0.02)*SR); m = int(1.2*SR); x = np.arange(m)/SR
boom = np.sin(2*np.pi*(48 + 60*np.exp(-x*18))*x) * np.exp(-x*3.2)
crack = rng.standard_normal(m) * np.exp(-x*30)
out[i0:i0+m] += 0.7*boom + 0.25*crack
# tiny tick for each count-up number
step = 0.16; tt = u
while tt < dur - 0.05:
    j = int(tt*SR); mm = int(0.03*SR)
    out[j:j+mm] += 0.18*np.sin(2*np.pi*1800*np.arange(mm)/SR)*np.exp(-np.arange(mm)/SR*150)
    tt += step
v, vsr = sf.read(ROOT / "public/blocky/voice.wav")
idx = np.arange(n) * vsr / SR
voice = np.interp(idx, np.arange(len(v)), v, right=0)
mix = voice + out
mix /= np.abs(mix).max() / 0.9
sf.write(ROOT / "public/blocky/mix.wav", mix.astype(np.float32), SR)
print("ok", dur)
