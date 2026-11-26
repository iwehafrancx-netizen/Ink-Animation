#!/usr/bin/env python3
"""SFX + music for the phone camera build, mixed under the user's voice -> public/phonecam/mix.wav"""
import json, subprocess, wave
import numpy as np
SR = 48000
tj = json.load(open('public/phonecam/timings.json'))
DUR = tj['duration'] + 1.0
n = int(SR * DUR); L = np.zeros(n); R = np.zeros(n); rng = np.random.default_rng(31)
lines = {l['id']: l for l in tj['lines']}
def st(i, w=None):
    l = lines[i]
    return l['start'] if w is None else l['words'][min(w, len(l['words']) - 1)]['start']
def tt(d): return np.arange(int(max(0.005, d) * SR)) / SR
def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0: return
    s = sig[: n - i0] * g
    L[i0:i0+len(s)] += s * (1 - max(0, pan)); R[i0:i0+len(s)] += s * (1 + min(0, pan))
def sm(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def env(d, a, r):
    x = tt(d); return np.minimum(1, x / a) * np.minimum(1, np.maximum(0, d - x) / r)
def click(t0, g=0.35):
    x = tt(0.04); add((rng.standard_normal(len(x)) * 0.5 + np.sin(2*np.pi*2200*x)) * np.exp(-x/0.006) * g, t0)
def clunk(t0, g=0.45):
    x = tt(0.25); add((np.sin(2*np.pi*160*x) + 0.5*np.sin(2*np.pi*340*x)) * np.exp(-x/0.05) * g, t0)
def snap_(t0, g=0.4): clunk(t0, g); x = tt(0.2); add(np.sin(2*np.pi*1760*x) * np.exp(-x/0.05) * g * 0.35, t0 + 0.03)
def whoosh(t0, d=0.5, g=0.3):
    x = tt(d); w = rng.standard_normal(len(x))
    for k in (40, 14, 5): w = sm(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / d) ** 2 * g, t0 - d / 2)
def shimmer(t0, d=1.0, g=0.12):
    for i in range(6):
        x = tt(0.6); f = 1200 + i * 260
        add(np.sin(2*np.pi*f*x) * np.exp(-x/0.25) * g, t0 + i * d / 6, pan=0.3 if i % 2 else -0.3)
def buzz(t0, d, g=0.04):
    x = tt(d); add((np.sin(2*np.pi*100*x) + 0.4*np.sin(2*np.pi*200*x)) * env(d, 0.1, 0.2) * g, t0)
def shutter(t0, g=0.5):
    click(t0, g); x = tt(0.08); add(sm(rng.standard_normal(len(x)), 4) * np.exp(-x/0.02) * g * 0.8, t0 + 0.05)
# poke the hole
x = tt(0.3); add(sm(rng.standard_normal(len(x)), 3) * np.exp(-x/0.05) * 0.4, st('l1', 5) + 0.1); click(st('l1', 5) + 0.25, 0.5)
shimmer(st('l2'), 1.2); shimmer(st('l2', 8), 0.8, 0.08)
x = tt(0.4); add(sm(rng.standard_normal(len(x)), 3) * np.exp(-x/0.06) * 0.35, st('l4', 2))
whoosh(st('l5', 1) + 0.3, 0.5, 0.35); snap_(st('l5', 3) + 0.35); shimmer(st('l5', 19), 0.8)
for k in range(6): click(st('l6', 3) + k * 0.18, 0.12)
snap_(st('l7', 1) - 0.1, 0.3)
whoosh(st('l8', 1) + 0.25, 0.6, 0.35); snap_(st('l8', 4) + 0.35, 0.5)
for k in range(4): click(st('l8', 4) + 0.55 + k * 0.05, 0.3)
shimmer(st('l8', 13), 1.0, 0.1); buzz(st('l9', 13), 1.6)
snap_(st('l10', 2) + 0.3, 0.35); click(st('l10', 2) + 0.4, 0.3)
for k in range(27): click(st('l11', 4) + k * 0.06, 0.12)
shimmer(st('l12', 4), 1.4, 0.1)
x = tt(1.1)
for k in range(30): click(st('l14', 1) + k * 0.035, 0.08)  # winding the coil
snap_(st('l14', 11) - 0.1, 0.4); buzz(st('l14', 15), 3.0, 0.05)
x = tt(1.2); add(np.sin(2*np.pi*np.cumsum(400 + 200*np.sin(2*np.pi*3*x))/SR) * env(1.2, 0.1, 0.3) * 0.05, st('l14', 23))
for k in range(8): x = tt(0.05); add(rng.standard_normal(len(x)) * np.exp(-x/0.01) * 0.12, st('l15', 2) + k * 0.12)
snap_(st('l15', 7) + 0.1, 0.4); x = tt(4.0); add(np.sin(2*np.pi*np.cumsum(300 + 400*np.minimum(1, x))/SR) * env(4.0, 0.3, 0.5) * 0.04, st('l15', 7) + 0.2)
snap_(st('l15', 13), 0.4); snap_(st('l15', 13) + 0.12, 0.3)
buzz(st('l16', 4), 2.0, 0.03); whoosh(st('l16', 14), 0.4, 0.3); snap_(st('l16', 14) + 0.3, 0.35)
for k in range(6): snap_(st('l17', 7) + k * 0.38 + 0.3, 0.3)
shutter(st('l18', 4))
for k in range(4): shutter(st('l18', 9) + k * 0.18, 0.3)
shimmer(st('l18', 17), 0.6, 0.12)
x = tt(1.2); add(np.sin(2*np.pi*np.cumsum(900 - 700*x/1.2)/SR) * env(1.2, 0.05, 0.3) * 0.15, st('l19', 1))
whoosh(st('l19', 1) + 0.6, 1.0, 0.4)
whoosh(st('l21'), 0.5, 0.3); click(st('l21', 10) + 0.2, 0.5); clunk(st('l21', 13) + 0.65, 0.4)
for i, f0 in enumerate([523.3, 659.3, 784.0, 1046.5]):
    x = tt(1.4); add((np.sin(2*np.pi*f0*x) + 0.3*np.sin(4*np.pi*f0*x)) * np.exp(-x/0.4) * 0.15, st('l22') + i * 0.12)
shutter(st('l22', 4), 0.4)
# whooshes on cuts
for cut in ['l3', 'l6', 'l7', 'l10', 'l12', 'l15', 'l18', 'l20@9']:
    i, w = (cut.split('@') + [None])[:2]
    whoosh(st(i, int(w)) if w else st(i), 0.5, 0.22)
# upbeat original music bed
notes = [523.3, 659.3, 784.0, 659.3, 587.3, 698.5, 880.0, 698.5]
beat = 0.4
for i in range(int(DUR / beat)):
    x = tt(0.6); f = notes[i % 8] * (0.5 if (i // 16) % 2 else 1.0)
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.12) * 0.035, i * beat, pan=0.3 if i % 2 else -0.3)
    if i % 2 == 0:
        x = tt(0.25); kk = np.sin(2*np.pi*np.cumsum(50 + 80*np.exp(-x/0.03))/SR) * np.exp(-x/0.12); add(kk * 0.12, i * beat)
    x = tt(0.04); h = rng.standard_normal(len(x)); h = h - sm(h, 3); add(h * np.exp(-x/0.01) * 0.03, i * beat + beat / 2)
for i in range(int(DUR / 1.6)):
    x = tt(1.6); add(np.sin(2*np.pi*[130.8, 174.6, 196.0, 164.8][i % 4]*x) * np.exp(-x/0.8) * 0.06, i * 1.6)
T = np.arange(n) / SR; fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 0.8); L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/phonecam/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/phonecam/voice.wav', '-i', 'public/phonecam/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.3[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/phonecam/mix.wav'], check=True)
print('mix ok', DUR)
