#!/usr/bin/env python3
"""SFX + music bed for the microwave video, then mixed under the narration -> public/microwave/mix.wav"""
import json, subprocess, wave
import numpy as np

SR = 48000
tj = json.load(open('public/microwave/timings.json'))
DUR = tj['duration'] + 0.9
n = int(SR * DUR)
rng = np.random.default_rng(5)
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
def smooth(x, k):
    return np.convolve(x, np.ones(k) / k, mode='same')
# microwave hum + fan during the oven shots
hum_spans = [(st('m1'), st('m4')), (st('m8'), st('m11')), (st('m13'), st('m14') + 1.6)]
for a, b in hum_spans:
    x = tt(b - a)
    hum = (np.sin(2*np.pi*60*x) * 0.5 + np.sin(2*np.pi*120*x) * 0.35 + smooth(rng.standard_normal(len(x)), 40) * 0.6)
    env = np.minimum(1, x / 0.3) * np.minimum(1, (b - a - x) / 0.3)
    add(hum * env * 0.07, a)
# start beeps
for i in range(3):
    x = tt(0.09); add(np.sin(2*np.pi*2000*x) * np.exp(-x/0.05) * 0.25, 0.05 + i * 0.14)
# whooshes on zoom/whip cuts
for cut in ['m2', 'm4', 'm6', 'm8', 'm11', 'm13']:
    x = tt(0.6)
    w = rng.standard_normal(len(x))
    for k in (50, 18, 6): w = smooth(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / 0.6) ** 2 * 0.35, st(cut) - 0.3)
# flip flip flip: soft pops
for i in range(3):
    x = tt(0.12); f = 600 + 500 * np.exp(-x / 0.02)
    add(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x/0.05) * 0.25, st('m6', i * 1 if i < 3 else 0))
# sparks crackle
a = st('m13', 6); x = tt(st('m14') - a)
cr = rng.standard_normal(len(x)) * (rng.random(len(x)) > 0.985) * 0.8
add(smooth(cr, 3) * 0.6, a)
# ding at the end
x = tt(1.6)
add((np.sin(2*np.pi*1318*x) + 0.4*np.sin(2*np.pi*2637*x)) * np.exp(-x/0.5) * 0.3, st('m14') + 1.6)
# light music bed (original)
notes = [392.0, 523.3, 587.3, 659.3, 587.3, 523.3, 440.0, 523.3]
for i in range(int(DUR / 0.5)):
    x = tt(0.8); f = notes[i % 8]
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.18) * 0.045, i * 0.5, pan=0.3 if i % 2 else -0.3)
for i in range(int(DUR / 2)):
    x = tt(2.0)
    add(np.sin(2*np.pi*[98.0, 110.0, 87.3, 130.8][i % 4]*x) * np.exp(-x/0.9) * 0.07, i * 2.0)
fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 0.8)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/microwave/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/microwave/voice.wav', '-i', 'public/microwave/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.28[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/microwave/mix.wav'], check=True)
print('mix ok', DUR)
