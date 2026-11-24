#!/usr/bin/env python3
"""SFX + music bed for the toilet video, mixed under the narration -> public/toilet/mix.wav"""
import json, subprocess, wave
import numpy as np

SR = 48000
tj = json.load(open('public/toilet/timings.json'))
DUR = tj['duration'] + 1.0
n = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(n); R = np.zeros(n)
T = np.arange(n) / SR
lines = {l['id']: l for l in tj['lines']}
def st(i, w=None):
    l = lines[i]
    if w == '$': return l['end']
    return l['start'] if w is None else l['words'][w]['start']
def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0: return
    s = sig[: n - i0] * g
    L[i0:i0+len(s)] += s * (1 - max(0, pan)); R[i0:i0+len(s)] += s * (1 + min(0, pan))
def tt(d): return np.arange(int(max(0.01, d) * SR)) / SR
def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def noise(d, k=8):
    x = rng.standard_normal(len(tt(d)))
    return smooth(x, k)
def env(d, a=0.1, r=0.3):
    x = tt(d); return np.minimum(1, x / a) * np.minimum(1, (d - x) / r)
def rush(t0, d, g, k=6):   # rushing water
    x = tt(d); w = noise(d, k) * (0.7 + 0.3 * np.sin(2*np.pi*3*x)); add(w * env(d, 0.15, 0.6) * g, t0)
def gurgle(t0, d=1.4, g=0.5):
    for i in range(int(d * 9)):
        x = tt(0.09); f = 160 + rng.random() * 220
        add(np.sin(2*np.pi*f*x*(1+x*6)) * np.exp(-x/0.03) * g * (0.5 + rng.random()*0.5), t0 + i / 9 + rng.random() * 0.05)
def click(t0, g=0.5):
    x = tt(0.05); add((rng.standard_normal(len(x)) * 0.5 + np.sin(2*np.pi*1500*x)) * np.exp(-x/0.008) * g, t0)
def clunk(t0, g=0.6):
    x = tt(0.25); add((np.sin(2*np.pi*140*x) + 0.5*np.sin(2*np.pi*310*x)) * np.exp(-x/0.05) * g, t0)
def bubble_pour(t0, d, g):
    x = tt(d); w = noise(d, 14) * 0.6
    for i in range(int(d * 14)):
        y = tt(0.05); f = 500 + rng.random() * 600
        add(np.sin(2*np.pi*f*y) * np.exp(-y/0.015) * g * 0.4, t0 + rng.random() * d)
    add(w * env(d, 0.1, 0.3) * g, t0)
# hook flush
T1 = st('t1', 1)
click(T1 - 0.05); rush(T1 + 0.15, 2.8, 0.9); gurgle(T1 + 2.6, 1.2, 0.45); rush(T1 + 3.0, st('t3') - T1 - 3.3, 0.12, 30)
# lid off and set down
clunk(st('t3', 1), 0.4); clunk(st('t3', 1) + 1.3, 0.6)
# handle + flapper + six litres
click(st('t5', 1) - 0.1); rush(st('t6', 5), 2.8, 0.8)
rush(st('t7'), st('t9') - st('t7'), 0.15, 10)
# cup + buckets
bubble_pour(st('t11', 1) + 0.4, st('t11', 8) - st('t11', 1) - 0.4, 0.35)
bubble_pour(st('t13', 2) + 0.4, st('t13', 6) - st('t13', 2), 0.7)
rush(st('t14', 4), st('t15', '$') - st('t14', 4), 0.55)
gurgle(st('t17', 2) - 0.1, 1.6, 0.55)
bubble_pour(st('t18', 4) + 0.4, st('t18', 11) - st('t18', 4), 0.7)
rush(st('t18', 11), 2.5, 0.6); gurgle(st('t18', 11) + 2.2, 1.3, 0.45)
# fish tank hose trickle
bubble_pour(st('t16', 2), st('t17') - st('t16', 2), 0.2)
# flapper seals, refill hiss
clunk(st('t19', 5), 0.35)
rush(st('t21', 6), st('t25', 13) - st('t21', 6), 0.12, 3)
click(st('t25', 13), 0.25)
rush(st('t26', 11), st('t27') - st('t26', 11), 0.2, 4)
# dual flush buttons
click(st('t28', 6), 0.4); rush(st('t28', 6) + 0.1, 1.2, 0.3); click(st('t28', 10), 0.4); rush(st('t28', 10) + 0.1, 1.8, 0.45)
# whooshes on cuts
for cut in ['t2', 't5', 't7', 't9', 't16', 't17', 't19', 't24', 't26', 't27', 't29']:
    x = tt(0.6); w = rng.standard_normal(len(x))
    for k in (50, 18, 6): w = smooth(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / 0.6) ** 2 * 0.3, st(cut) - 0.3)
# soft chime when the S-bend flashes
for at in [st('t2', 11), st('t9', 9), st('t14', 8)]:
    x = tt(0.8); add((np.sin(2*np.pi*1046*x) + 0.5*np.sin(2*np.pi*1568*x)) * np.exp(-x/0.25) * 0.18, at)
# light music bed (original): plucky pentatonic loop + bass
notes = [523.3, 587.3, 659.3, 784.0, 659.3, 587.3, 523.3, 440.0]
for i in range(int(DUR / 0.5)):
    x = tt(0.8); f = notes[i % 8] * (0.5 if (i // 16) % 2 else 1.0)
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.16) * 0.04, i * 0.5, pan=0.3 if i % 2 else -0.3)
for i in range(int(DUR / 2)):
    x = tt(2.0)
    add(np.sin(2*np.pi*[130.8, 110.0, 98.0, 87.3][i % 4]*x) * np.exp(-x/0.9) * 0.07, i * 2.0)
fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 0.8)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/toilet/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/toilet/voice.wav', '-i', 'public/toilet/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.3[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/toilet/mix.wav'], check=True)
print('mix ok', DUR)
