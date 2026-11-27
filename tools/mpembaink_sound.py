#!/usr/bin/env python3
"""SFX + music for the Mpemba ink remake, mixed under the original voice -> public/mpembaink/mix.wav"""
import json, subprocess, wave
import numpy as np
SR = 48000
tj = json.load(open('public/ep7/timings.json'))
DUR = tj['duration'] + 1.2
n = int(SR * DUR); L = np.zeros(n); R = np.zeros(n); rng = np.random.default_rng(63)
lines = {l['id']: l for l in tj['lines']}
def st(i, w=None):
    l = lines[i]
    if w == '$': return l['end']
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
def whoosh(t0, d=0.5, g=0.3):
    x = tt(d); w = rng.standard_normal(len(x))
    for k in (40, 14, 5): w = sm(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / d) ** 2 * g, t0 - d / 2)
def clunk(t0, g=0.5):
    x = tt(0.3); add((np.sin(2*np.pi*110*x) + 0.5*np.sin(2*np.pi*240*x) + rng.standard_normal(len(x))*0.3*np.exp(-x/0.01)) * np.exp(-x/0.07) * g, t0)
def click(t0, g=0.3):
    x = tt(0.04); add((rng.standard_normal(len(x)) * 0.5 + np.sin(2*np.pi*2000*x)) * np.exp(-x/0.006) * g, t0)
def steps(a, b, g=0.25, rate=0.38):
    t = a
    while t < b:
        x = tt(0.07); add(sm(rng.standard_normal(len(x)), 12) * np.exp(-x/0.02) * g, t); t += rate
def chalk(a, b, g=0.12):
    x = tt(b - a); s = rng.standard_normal(len(x)) * (0.5 + 0.5 * (np.sin(2*np.pi*7*x) > 0)); add(s - sm(s, 4), a, g)
def giggle(t0, g=0.25, pitch=1.0):
    for k in range(7):
        x = tt(0.12); f = (420 + 60*np.sin(k)) * pitch
        add(np.sin(2*np.pi*f*x*(1 - x*0.8)) * np.sin(np.pi * x / 0.12) * g, t0 + k * 0.16 + rng.random()*0.03)
def sparkle(t0, g=0.12):
    for i in range(5):
        x = tt(0.5); f = 1500 + i * 300
        add(np.sin(2*np.pi*f*x) * np.exp(-x/0.18) * g, t0 + i * 0.08, pan=0.3 if i % 2 else -0.3)
def hum(a, b, g=0.03):
    x = tt(b - a); add((np.sin(2*np.pi*55*x) + 0.4*np.sin(2*np.pi*110*x) + sm(rng.standard_normal(len(x)), 50)*0.6) * env(b - a, 0.3, 0.3) * g, a)
def tick(a, b, rate):
    t = a
    while t < b: click(t, 0.18); t += rate
# classroom ambience
hum(st('l1', 8), st('l11'), 0.02)
# stirring spoons
for k in range(20): click(st('l1', 8) + k * 0.33 + rng.random()*0.05, 0.06)
clunk(st('l3', 1) + 0.1, 0.4)
steps(st('l3', 5) - 1.2, st('l3', 10), 0.2, 0.3)
steps(st('l4', 2), st('l4', 8) + 0.2, 0.15, 0.32)
# sneaky
for i, f in enumerate([392, 466, 523]):
    x = tt(0.25); add(np.sin(2*np.pi*f*x) * np.exp(-x/0.1) * 0.12, st('l4') + i * 0.35)
steps(st('l4', 8) - 0.9, st('l4', 8) + 0.1, 0.22, 0.28)
whoosh(st('l4', 11), 0.4, 0.25); click(st('l4', 11) + 0.6, 0.35)
clunk(st('l5'), 0.7)
tick(st('l5') + 0.4, st('l6'), 0.12)
x = tt(2.0); add(np.sin(2*np.pi*np.cumsum(220 + 60*np.sin(2*np.pi*0.7*x))/SR) * env(2.0, 0.3, 0.5) * 0.06, st('l5', 1))
clunk(st('l6', 1), 0.5); sparkle(st('l6', 3), 0.18)
steps(st('l7') - 0.3, st('l7', 3) + 0.2, 0.2, 0.3)
chalk(st('l8', 9), st('l8', 12) + 0.3)
giggle(st('l9'), 0.3, 1.0); giggle(st('l9') + 0.1, 0.25, 1.3); giggle(st('l9') + 0.25, 0.2, 0.85)
# years later
whoosh(st('l11'), 0.8, 0.3)
steps(st('l11', 3), st('l11', 9), 0.2, 0.42)
whoosh(st('l14'), 0.5, 0.3); clunk(st('l14', 4), 0.4)
tick(st('l15'), st('l15', 8), 0.15); sparkle(st('l15', 8), 0.18)
x = tt(0.3); add(sm(rng.standard_normal(len(x)), 3) * np.exp(-x/0.08) * 0.25, st('l16', 6))
sparkle(st('l16', 12), 0.15)
for cut in ['l17', 'l18', 'l20', 'l21', 'l22', 'l23']: whoosh(st(cut), 0.4, 0.2)
for k in range(10):
    x = tt(0.06); add(np.sin(2*np.pi*(600 + k*40)*x) * np.exp(-x/0.02) * 0.08, st('l20') + k * 0.25)
tick(st('l21', 4), st('l21', 9), 0.1)
x = tt(0.6); add(np.sin(2*np.pi*np.cumsum(500 + 500*x)/SR) * env(0.6, 0.02, 0.2) * 0.2, st('l23', 6))
# gentle original music (pentatonic, warm)
notes = [440.0, 523.3, 587.3, 659.3, 784.0, 659.3, 587.3, 523.3]
beat = 0.45
for i in range(int(DUR / beat)):
    tb = i * beat
    x = tt(0.7); f = notes[i % 8] * (0.5 if (i // 16) % 2 else 1.0)
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.14) * 0.035, tb, pan=0.3 if i % 2 else -0.3)
    if i % 2 == 0:
        x = tt(0.25); add(np.sin(2*np.pi*np.cumsum(60 + 70*np.exp(-x/0.03))/SR) * np.exp(-x/0.12) * 0.08, tb)
for i in range(int(DUR / 1.8)):
    x = tt(1.8); add(np.sin(2*np.pi*[110.0, 87.3, 98.0, 130.8][i % 4]*x) * np.exp(-x/0.9) * 0.05, i * 1.8)
T = np.arange(n) / SR; fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 1.0); L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/mpembaink/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/ep7/voice.wav', '-i', 'public/mpembaink/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.3[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/mpembaink/mix.wav'], check=True)
print('mix ok', DUR)
