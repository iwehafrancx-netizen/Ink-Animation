#!/usr/bin/env python3
"""SFX + music bed for the light bulb video, mixed under the narration -> public/bulb/mix.wav"""
import json, subprocess, wave
import numpy as np

SR = 48000
tj = json.load(open('public/bulb/timings.json'))
DUR = tj['duration'] + 0.9
n = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(n); R = np.zeros(n)
T = np.arange(n) / SR
lines = {l['id']: l for l in tj['lines']}
def st(i, w=None):
    l = lines[i]
    return l['start'] if w is None else l['words'][w]['start']
def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0: return
    s = sig[: n - i0] * g
    L[i0:i0+len(s)] += s * (1 - max(0, pan)); R[i0:i0+len(s)] += s * (1 + min(0, pan))
def tt(d): return np.arange(int(d * SR)) / SR
def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
# switch click
x = tt(0.06); add((rng.standard_normal(len(x)) * 0.6 + np.sin(2*np.pi*1800*x)) * np.exp(-x/0.008) * 0.6, st('b1', 1))
# filament hum/buzz while the bulb is on screen and lit
for a, b in [(st('b1', 1) + 0.1, st('b2')), (st('b6'), st('b11'))]:
    x = tt(b - a)
    hum = np.sin(2*np.pi*120*x) * 0.5 + np.sin(2*np.pi*240*x) * 0.2 + smooth(rng.standard_normal(len(x)), 30) * 0.3
    add(hum * np.minimum(1, x / 0.3) * np.minimum(1, (b - a - x) / 0.3) * 0.05, a)
# sizzle as the wire heats (b4) and butter melts (b10)
for a, b, g in [(st('b4'), st('b5'), 0.12), (st('b10', 8), st('b11'), 0.18)]:
    x = tt(b - a)
    s = rng.standard_normal(len(x)) * (rng.random(len(x)) > 0.9)
    add(smooth(s, 2) * np.minimum(1, x / (b - a)) * g, a)
# whooshes on cuts
for cut in ['b2', 'b3', 'b6', 'b7', 'b9', 'b11', 'b12', 'b13', 'b14']:
    x = tt(0.6); w = rng.standard_normal(len(x))
    for k in (50, 18, 6): w = smooth(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / 0.6) ** 2 * 0.3, st(cut) - 0.3)
# pops for each energy block + the yellow "light" one
for i in range(20):
    x = tt(0.08); f = 900 + 400 * np.exp(-x / 0.02)
    add(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x/0.03) * 0.12, st('b9', 4) + i * (st('b10', 4) - st('b9', 4)) / 20)
# sparkle on the LED
x = tt(1.2); add((np.sin(2*np.pi*1760*x) + np.sin(2*np.pi*2637*x)) * np.exp(-x/0.3) * 0.15, st('b11'))
# gentle music bed (original)
notes = [440.0, 554.4, 659.3, 554.4, 493.9, 587.3, 659.3, 587.3]
for i in range(int(DUR / 0.5)):
    x = tt(0.8); f = notes[i % 8]
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.18) * 0.045, i * 0.5, pan=0.3 if i % 2 else -0.3)
for i in range(int(DUR / 2)):
    x = tt(2.0)
    add(np.sin(2*np.pi*[110.0, 92.5, 123.5, 82.4][i % 4]*x) * np.exp(-x/0.9) * 0.07, i * 2.0)
fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 0.8)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/bulb/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/bulb/voice.wav', '-i', 'public/bulb/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.28[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/bulb/mix.wav'], check=True)
print('mix ok', DUR)
