#!/usr/bin/env python3
"""SFX + music for the wind turbine build video, mixed under the user's voiceover -> public/turbine/mix.wav"""
import json, subprocess, wave
import numpy as np

SR = 48000
tj = json.load(open('public/turbine/timings.json'))
DUR = tj['duration'] + 1.2
n = int(SR * DUR)
rng = np.random.default_rng(21)
L = np.zeros(n); R = np.zeros(n)
T = np.arange(n) / SR
lines = {l['id']: l for l in tj['lines']}
def st(i, w=None):
    l = lines[i]
    if w == '$': return l['end']
    return l['start'] if w is None else l['words'][min(w, len(l['words']) - 1)]['start']
def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0: return
    s = sig[: n - i0] * g
    L[i0:i0+len(s)] += s * (1 - max(0, pan)); R[i0:i0+len(s)] += s * (1 + min(0, pan))
def tt(d): return np.arange(int(max(0.01, d) * SR)) / SR
def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def env(d, a=0.1, r=0.3):
    x = tt(d); return np.minimum(1, x / a) * np.minimum(1, np.maximum(0, d - x) / r)
def click(t0, g=0.4):
    x = tt(0.05); add((rng.standard_normal(len(x)) * 0.5 + np.sin(2*np.pi*1500*x)) * np.exp(-x/0.008) * g, t0)
def clunk(t0, g=0.5):
    x = tt(0.3); add((np.sin(2*np.pi*120*x) + 0.5*np.sin(2*np.pi*260*x) + 0.3*rng.standard_normal(len(x))*np.exp(-x/0.01)) * np.exp(-x/0.06) * g, t0)
def build(t0, g=0.45):   # a part snaps into place: clunk + bright tick
    clunk(t0, g); x = tt(0.25); add(np.sin(2*np.pi*1760*x) * np.exp(-x/0.06) * g * 0.35, t0 + 0.04)
# ---- wind bed: filtered noise, level follows the story ----
w = rng.standard_normal(n)
for k in (60, 30): w = smooth(w, k)
w /= np.abs(w).max()
lvl = np.full(n, 0.25)
def seg(a, b, v):
    i0, i1 = int(a * SR), int(b * SR); lvl[i0:i1] = v
seg(st('l10'), st('l11'), 0.15)
seg(st('l11'), st('l13'), 0.35)
seg(st('l13'), st('l17'), 0.9)
seg(st('l19'), DUR, 0.3)
lvl = smooth(lvl, SR // 2)
gust = 0.75 + 0.25 * np.sin(2*np.pi*0.13*T) * np.sin(2*np.pi*0.07*T + 1)
add(w * lvl * gust * 0.35, 0)
# ---- blade whoosh: pulses at blade-pass rate ----
def bladepass(a, b, rate, g):
    x = tt(b - a); ph = (x * rate) % 1
    pulse = np.exp(-((ph - 0.5) ** 2) / 0.02)
    nz = smooth(rng.standard_normal(len(x)), 12)
    add(nz * pulse * env(b - a, 0.5, 0.5) * g, a, pan=0.2)
bladepass(st('l1', 10), st('l4'), 4 * 0.5, 0.18)
bladepass(st('l7', 6), st('l10'), 3 * 0.36, 0.15)
bladepass(st('l11', 6), st('l13'), 3 * 0.34, 0.15)
bladepass(st('l13', 2), st('l14', 12), 3 * 1.1, 0.3)
bladepass(st('l19', 2), DUR, 3 * 0.17, 0.25)
# wooden creaks while it is a wooden fan
for i in range(14):
    t0 = st('l1', 10) + i * 2.1 + rng.random() * 0.6
    if t0 > st('l7'): break
    x = tt(0.35); f = 180 + rng.random() * 120
    add(np.sin(2*np.pi*f*x + 3*np.sin(2*np.pi*23*x)) * env(0.35, 0.05, 0.2) * 0.07, t0)
# generator/gear whir (rises when the gearbox goes in)
x = tt(st('l10') - st('l3', 18)); f = np.where(x < st('l5', 15) - st('l3', 18), 90, 90 + np.minimum(1, (x - (st('l5', 15) - st('l3', 18))) / 1.0) * 220)
add(np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(x)/SR, 0.5, 0.8) * 0.05, st('l3', 18))
# parts snapping in
for at in [st('l3', 3), st('l5', 3) + 0.8, st('l7', 5), st('l8', 20), st('l9', 3), st('l9', 11), st('l9', 18), st('l11', 5), st('l12', 9), st('l14', 2), st('l14', 22), st('l16', 3), st('l18', 3)]:
    build(at)
# gate creak + bang
x = tt(0.8); add(np.sin(2*np.pi*(300 + 200*x)*x + 4*np.sin(2*np.pi*17*x)) * env(0.8, 0.05, 0.3) * 0.12, st('l6', 15) - 0.6); clunk(st('l6', 15) + 0.2, 0.5)
# airplane fly-by
x = tt(4.0); pl = smooth(rng.standard_normal(len(x)), 8) * np.sin(np.pi * x / 4.0) ** 2
add(pl * 0.25, st('l7', 3) - 0.5, pan=-0.4)
# electricity buzz when the lamp lights / grid
for a, b in [(st('l3', 18), st('l4')), (st('l5', 15), st('l6')), (st('l18', 3), st('l19'))]:
    x = tt(b - a); add((np.sin(2*np.pi*100*x) + 0.4*np.sin(2*np.pi*200*x)) * env(b - a, 0.2, 0.3) * 0.03, a)
# storm: rain + thunder
x = tt(st('l17') - st('l13')); rain = smooth(rng.standard_normal(len(x)), 2) * env(len(x)/SR, 1.0, 1.5)
add(rain * 0.12, st('l13'))
for at in [st('l15', 13), st('l16', 14)]:
    x = tt(3.0); th = smooth(rng.standard_normal(len(x)), 40) * (np.exp(-x/0.9) + 2.5*np.exp(-x/0.05))
    add(th / np.abs(th).max() * 0.9, at)
# brake squeal
x = tt(1.2); add(np.sin(2*np.pi*(2400 - 600*x)*x) * env(1.2, 0.05, 0.5) * 0.06, st('l14', 22))
# congratulations sparkle
for i, f0 in enumerate([523.3, 659.3, 784.0, 1046.5]):
    x = tt(1.4); add((np.sin(2*np.pi*f0*x) + 0.3*np.sin(4*np.pi*f0*x)) * np.exp(-x/0.4) * 0.16, st('l21') + i * 0.12)
# light music bed (original)
notes = [392.0, 440.0, 523.3, 587.3, 523.3, 440.0, 392.0, 329.6]
for i in range(int(DUR / 0.5)):
    x = tt(0.8); f = notes[i % 8] * (0.5 if (i // 16) % 2 else 1.0)
    add((np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.exp(-x/0.16) * 0.035, i * 0.5, pan=0.3 if i % 2 else -0.3)
for i in range(int(DUR / 2)):
    x = tt(2.0)
    add(np.sin(2*np.pi*[98.0, 110.0, 87.3, 130.8][i % 4]*x) * np.exp(-x/0.9) * 0.06, i * 2.0)
fade = np.minimum(1, T / 0.3) * np.minimum(1, (DUR - T) / 1.0)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.8 * 32767).astype(np.int16)
with wave.open('public/turbine/sfx.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/turbine/voice.wav', '-i', 'public/turbine/sfx.wav', '-filter_complex',
                '[0:a]aresample=48000,loudnorm=I=-16:TP=-2,apad[v];[1:a]volume=0.3[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[o]',
                '-map', '[o]', '-ar', '48000', '-t', str(DUR), 'public/turbine/mix.wav'], check=True)
print('mix ok', DUR)
