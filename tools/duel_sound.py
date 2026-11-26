#!/usr/bin/env python3
"""Original action score + SFX for Block Duel -> public/duel/mix.wav (events from src/episodes/duel/events.json)."""
import json, wave
import numpy as np
SR = 48000; D = 90.0; n = int(SR * D)
L = np.zeros(n); R = np.zeros(n); rng = np.random.default_rng(7)
EV = json.load(open('src/episodes/duel/events.json'))['events']
def tt(d): return np.arange(int(max(0.005, d) * SR)) / SR
def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0: return
    s = sig[: n - i0] * g
    L[i0:i0+len(s)] += s * (1 - max(0, pan)); R[i0:i0+len(s)] += s * (1 + min(0, pan))
def sm(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def env(d, a, r):
    x = tt(d); return np.minimum(1, x / a) * np.minimum(1, np.maximum(0, d - x) / r)
def noise(d, k=1): return sm(rng.standard_normal(len(tt(d))), k)
def sec(a, b, t): return a <= t < b
# ---------------- SFX ----------------
def kick(t0, g=1.0):
    x = tt(0.35); f = 45 + 110 * np.exp(-x / 0.04); add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.18) * g, t0)
def snare(t0, g=0.5):
    x = tt(0.22); add((noise(0.22, 2) * 0.8 + np.sin(2 * np.pi * 190 * x) * 0.5) * np.exp(-x / 0.07) * g, t0)
def hat(t0, g=0.12):
    x = tt(0.05); w = rng.standard_normal(len(x)); w = w - sm(w, 3); add(w * np.exp(-x / 0.015) * g, t0, pan=0.3)
def tom(t0, f=90, g=0.6):
    x = tt(0.5); ff = f + 40 * np.exp(-x / 0.05); add(np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-x / 0.25) * g, t0)
def ring(t0, g=0.6, base=880, d=1.4):
    x = tt(d); s = sum(np.sin(2 * np.pi * base * m * x + m) * np.exp(-x / (d * 0.25 / m ** 0.3)) / (k + 1) for k, m in enumerate([1, 2.76, 5.4, 8.93]))
    add((s + noise(d, 1) * np.exp(-x / 0.02) * 1.5) * g, t0, pan=0.1)
def whoosh(t0, d=0.45, g=0.5):
    x = tt(d); w = noise(d, 1)
    for k in (40, 14, 5): w = sm(w, k)
    add(w / (np.abs(w).max() + 1e-9) * np.sin(np.pi * x / d) ** 2 * g, t0 - d / 2)
def boom(t0, g=1.0, d=2.5):
    x = tt(d); s = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-x / 0.15)) / SR) * np.exp(-x / 0.7)
    s += sm(rng.standard_normal(len(x)), 60) * 8 * np.exp(-x / 0.5)
    add(s / np.abs(s).max() * g, t0)
def rubble(t0, d=1.6, g=0.35):
    for k in range(int(d * 22)):
        x = tt(0.06); f = 200 + rng.random() * 500
        add((rng.standard_normal(len(x)) * 0.5 + np.sin(2 * np.pi * f * x)) * np.exp(-x / 0.015) * g * (1 - k / (d * 22)), t0 + rng.random() * d)
def thump(t0, g=0.7):
    x = tt(0.3); add((np.sin(2 * np.pi * 70 * x) + noise(0.3, 30) * 2) * np.exp(-x / 0.08) * g, t0)
def zap(t0, g=0.4, up=True):
    x = tt(0.7); f = (300 + 1500 * x) if up else (1800 - 1500 * x)
    add((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.3) * env(0.7, 0.05, 0.4) * g, t0)
for e in EV:
    t, k = e['t'], e['k']
    if k == 'clash': ring(t, 0.7, 760); boom(t, 0.5, 1.2); whoosh(t, 0.3, 0.4)
    elif k == 'block': ring(t, 0.45, 980, 0.9); thump(t, 0.4)
    elif k == 'whoosh': whoosh(t, 0.6, 0.6)
    elif k == 'land': thump(t, 0.8); rubble(t, 0.4, 0.15)
    elif k == 'step': thump(t, 0.45)
    elif k == 'jump': whoosh(t + 0.2, 0.5, 0.45)
    elif k == 'smash': boom(t, 1.0, 3.0); rubble(t + 0.05, 2.2, 0.45); ring(t, 0.25, 220, 1.5)
    elif k == 'dash': whoosh(t + 0.2, 0.6, 0.8); zap(t, 0.25, False)
    elif k == 'shove': thump(t, 0.9); whoosh(t + 0.3, 0.6, 0.5)
    elif k == 'grab': rubble(t, 0.5, 0.25); thump(t, 0.5)
    elif k == 'kick': thump(t, 1.0); whoosh(t, 0.3, 0.4)
    elif k == 'final': boom(t, 1.3, 4.0); ring(t, 0.8, 520, 3.0); ring(t + 0.02, 0.5, 1240, 2.0)
    elif k == 'ignite': zap(t, 0.5, True)
    elif k == 'crumble': rubble(t, 1.0, 0.4)
    elif k == 'fall': thump(t, 1.0); ring(t + 0.05, 0.3, 300, 0.8)
    elif k == 'sheath': zap(t, 0.35, False); ring(t + 0.3, 0.3, 1600, 0.5)
    elif k == 'flag':
        x = tt(0.3); add(np.sin(2 * np.pi * 880 * x) * np.exp(-x / 0.08) * 0.4, t); add(np.sin(2 * np.pi * 1320 * x) * np.exp(-x / 0.08) * 0.3, t + 0.12)
for t in [28.1, 28.8, 29.5, 31.7, 58.05, 44.0, 26.0]: whoosh(t, 0.35, 0.45)
# fall from the sky + head lift whistle
x = tt(1.6); add(np.sin(2 * np.pi * np.cumsum(1400 - 800 * x / 1.6) / SR) * env(1.6, 0.3, 0.1) * 0.12, 11.0)
# riser into the final clash
x = tt(4.0); w = noise(4.0, 1)
for k in (6, 3): w = sm(w, k)
add(w * (x / 4.0) ** 2 * 0.5, 63.2)
# wind bed
wind = sm(rng.standard_normal(n), 120); wind /= np.abs(wind).max()
add(wind * 0.18 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * np.arange(n) / SR)), 0)
# ---------------- original score (120 BPM, minor key) ----------------
BPM = 120; beat = 60 / BPM
A = 110.0
def note(semi): return A * 2 ** (semi / 12)
chords = [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]]  # Am F G E-ish
def pad(t0, d, ch, g=0.06):
    x = tt(d); s = sum(np.sin(2 * np.pi * note(c) * 2 * x) + 0.4 * np.sin(2 * np.pi * note(c) * 4.01 * x) for c in ch)
    add(s * env(d, 0.6, 0.8) * g, t0, pan=0.0)
def bass(t0, semi, d=beat * 0.9, g=0.22):
    x = tt(d); f = note(semi) / 2
    s = 2 * (x * f - np.floor(0.5 + x * f)); s = sm(s, 8)
    add(s * env(d, 0.01, 0.08) * g, t0)
def stab(t0, ch, g=0.08):
    x = tt(0.25); s = sum(np.sign(np.sin(2 * np.pi * note(c) * 2 * x)) for c in ch); s = sm(s, 6)
    add(s * np.exp(-x / 0.09) * g, t0, pan=-0.2)
def lead(t0, semi, d, g=0.07):
    x = tt(d); f = note(semi) * 4; s = np.sin(2 * np.pi * f * x + 0.4 * np.sin(2 * np.pi * 5 * x)) + 0.3 * np.sin(4 * np.pi * f * x)
    add(s * env(d, 0.02, d * 0.5) * g, t0, pan=0.25)
nbeats = int(D / beat)
melody = [0, 3, 7, 5, 3, 2, 0, -2, 0, 3, 7, 10, 8, 7, 5, 3]
for b in range(nbeats):
    t = b * beat; bar = b // 4; ch = chords[bar % 4]; root = ch[0]
    if b % 8 == 0 and (t < 22 or 36 <= t < 42 or 67.6 <= t): pad(t, beat * 8, ch, 0.05 if t < 67.6 else 0.06)
    intense = sec(22, 36, t) or sec(42, 49.5, t) or sec(58, 67.2, t)
    tense = sec(12.6, 22, t) or sec(49.5, 58, t)
    if intense:
        if b % 4 in (0, 2): kick(t, 0.9)
        if b % 4 in (1, 3): snare(t, 0.45)
        hat(t); hat(t + beat / 2)
        bass(t, root); bass(t + beat / 2, root + (7 if b % 2 else 0), beat * 0.4)
        if b % 2 == 0: stab(t, ch)
        if sec(58, 67.2, t) or sec(22, 30, t): lead(t, melody[b % 16], beat * 0.95)
    elif tense:
        if b % 2 == 0: tom(t, 80, 0.45)
        if b % 4 == 3: tom(t + beat / 2, 120, 0.3)
        bass(t, root, beat * 0.95, 0.15)
        x = tt(beat); trem = np.sin(2 * np.pi * note(ch[1]) * 2 * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 12 * x)))
        add(trem * 0.03, t)
    elif sec(36, 42, t):
        if b % 2 == 0: kick(t, 0.5)  # heartbeat in the smoke
    elif t >= 77.5:
        if b % 4 == 0: lead(t, [7, 5, 3, 0, 3, 5, 7, 12][(b // 4) % 8], beat * 3.5, 0.06)
fade = np.minimum(1, np.arange(n) / SR / 0.5) * np.minimum(1, (D - np.arange(n) / SR) / 1.2)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.85 * 32767).astype(np.int16)
with wave.open('public/duel/raw.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(out.tobytes())
import subprocess
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/duel/raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', 'public/duel/mix.wav'], check=True)
print('ok')
