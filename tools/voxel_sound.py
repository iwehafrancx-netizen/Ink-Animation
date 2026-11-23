#!/usr/bin/env python3
"""Synthesize the whole soundtrack for 'Tiny Valley' (original sounds + original music, no samples).
Event times match src/episodes/voxel/Voxel.tsx (T)."""
import math
import wave
import numpy as np

SR = 48000
DUR = 36.0
n = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(n)
R = np.zeros(n)
t_all = np.arange(n) / SR


def add(sig, t0, pan=0.0, gain=1.0):
    i0 = int(t0 * SR)
    if i0 >= n:
        return
    s = sig[: n - i0] * gain
    L[i0 : i0 + len(s)] += s * (1 - max(0, pan))
    R[i0 : i0 + len(s)] += s * (1 + min(0, pan))


def lowpass(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def env(length, attack, decay):
    t = np.arange(int(length * SR)) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def night(t):
    return np.clip((t - 17) / 8, 0, 1)


# ---- wind: brown-ish noise, slow gusts (block-wise filter for speed) ----
white = rng.standard_normal(n)
brown = np.cumsum(white)
brown -= np.convolve(brown, np.ones(4801) / 4801, mode="same")
brown /= np.max(np.abs(brown)) + 1e-9
gust = 0.55 + 0.45 * np.sin(t_all * 0.35) * np.sin(t_all * 0.13 + 1) + 0.2 * np.sin(t_all * 0.9)
wind = brown * gust * 0.22 * (1 - 0.4 * night(t_all))
L += wind
R += np.roll(wind, 900)
# leaves rustle: high noise shaped by gusts
hp = white - np.convolve(white, np.ones(6) / 6, mode="same")
rustle = hp * np.clip(gust - 0.6, 0, 1) ** 2 * 0.09
L += rustle
R += np.roll(rustle, 400)

# ---- birds (day) ----
for k in range(26):
    t0 = 0.5 + rng.random() * 17
    for c in range(rng.integers(2, 5)):
        d = 0.07 + rng.random() * 0.05
        tt = np.arange(int(d * SR)) / SR
        f0 = 2800 + rng.random() * 1600
        sweep = f0 + (1200 if rng.random() > 0.5 else -900) * tt / d
        ph = 2 * np.pi * np.cumsum(sweep) / SR
        s = np.sin(ph) * np.sin(np.pi * tt / d) * 0.06
        add(s, t0 + c * (d + 0.03), pan=rng.uniform(-0.7, 0.7))

# ---- footsteps on grass (crunchy filtered noise) ----
def step(t0, g=1.0):
    s = rng.standard_normal(int(0.09 * SR))
    s = lowpass(s, 0.25) * env(0.09, 0.003, 0.025) * 0.35 * g
    add(s, t0, pan=rng.uniform(-0.2, 0.2))


for a, b in [(5.0, 8.8), (14.2, 15.8)]:
    t = a + math.pi / 10
    while t < b:
        step(t)
        t += math.pi / 10

# ---- axe chops: woody thunk + click ----
def thunk(t0):
    tt = np.arange(int(0.35 * SR)) / SR
    body = np.sin(2 * np.pi * (140 * tt + 60 * tt * (1 - tt))) * np.exp(-tt / 0.08)
    click = rng.standard_normal(len(tt)) * np.exp(-tt / 0.006)
    add((body * 0.55 + click * 0.25), t0)


for c in [10.0, 10.8, 11.6, 12.4]:
    thunk(c)
# tree breaks into blocks: crumble + little pops
crumble = rng.standard_normal(int(0.9 * SR))
crumble = lowpass(crumble, 0.35) * env(0.9, 0.005, 0.25) * 0.4
add(crumble, 12.6)
for i in range(12):
    tt = np.arange(int(0.05 * SR)) / SR
    add(np.sin(2 * np.pi * (500 + rng.random() * 600) * tt) * np.exp(-tt / 0.012) * 0.12, 12.65 + rng.random() * 0.7, pan=rng.uniform(-0.6, 0.6))
# log lands in his hands: soft rising pop
tt = np.arange(int(0.18 * SR)) / SR
add(np.sin(2 * np.pi * (380 + 900 * tt) * tt) * np.exp(-tt / 0.05) * 0.35, 13.3)

# ---- building: wooden clicks for every placed block ----
walls = 0
for y in range(3):
    for x in range(3, 8):
        for z in range(-3, 2):
            edge = x in (3, 7) or z in (-3, 1)
            if not edge:
                continue
            if (z == 1 and x == 5 and y < 2) or (x in (3, 7) and z == -1 and y == 1):
                continue
            walls += 1
blocks = walls + 7 * 7 + 3 * 3
span = min((blocks - 1) * 0.34, 7.4)
for i in range(blocks):
    t0 = 16.0 + i / (blocks - 1) * span
    tt = np.arange(int(0.08 * SR)) / SR
    f1 = 900 + (i % 5) * 70
    s = (np.sin(2 * np.pi * f1 * tt) + 0.5 * np.sin(2 * np.pi * f1 * 2.7 * tt)) * np.exp(-tt / 0.018)
    add(s * 0.16, t0, pan=math.sin(i) * 0.4)

# ---- lantern lights: soft whoosh + warm hum ----
w = rng.standard_normal(int(0.6 * SR))
add(lowpass(w, 0.08) * env(0.6, 0.15, 0.2) * 0.8, 24.25)
tt = np.arange(int(11.6 * SR)) / SR
add(np.sin(2 * np.pi * 110 * tt) * 0.012 * np.minimum(1, tt), 24.4)

# ---- Mossy hops: tiny boings ----
for i in range(7):
    t0 = 26.0 + i * 0.5
    tt = np.arange(int(0.22 * SR)) / SR
    f = 260 + 380 * np.exp(-tt / 0.04)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.08) * 0.22, t0, pan=-0.3)

# ---- crickets at night ----
cr = np.sin(2 * np.pi * 4600 * t_all) * (np.sin(2 * np.pi * 28 * t_all) > 0.3) * (np.sin(2 * np.pi * 0.9 * t_all) > -0.2)
cr2 = np.sin(2 * np.pi * 5200 * t_all) * (np.sin(2 * np.pi * 31 * t_all + 1) > 0.4) * (np.sin(2 * np.pi * 0.7 * t_all + 2) > 0)
L += cr * 0.018 * night(t_all)
R += cr2 * 0.018 * night(t_all)

# ---- original music: gentle music-box melody over a soft pad (C major pentatonic) ----
notes = {"C4": 261.6, "D4": 293.7, "E4": 329.6, "G4": 392.0, "A4": 440.0, "C5": 523.3, "D5": 587.3, "E5": 659.3, "G5": 784.0}
melody = ["E4", "G4", "A4", "G4", "E4", "D4", "C4", "D4", "E4", "G4", "C5", "A4", "G4", "E4", "G4", "A4", "C5", "D5", "E5", "D5", "C5", "A4", "G4", "E4"]
beat = 0.75
for i in range(int(DUR / beat) - 1):
    t0 = 0.6 + i * beat
    if t0 > DUR - 1.5:
        break
    fq = notes[melody[i % len(melody)]] * (0.5 if 24 < t0 < 31 and i % 2 else 1)
    tt = np.arange(int(1.4 * SR)) / SR
    s = (np.sin(2 * np.pi * fq * tt) + 0.3 * np.sin(2 * np.pi * fq * 2 * tt) + 0.1 * np.sin(2 * np.pi * fq * 3 * tt)) * np.exp(-tt / 0.45)
    add(s * 0.055, t0, pan=0.25 if i % 2 else -0.25)
pad_chords = [("C4", "E4", "G4"), ("A4", "C5", "E5"), ("G4", "C5", "D5"), ("C4", "G4", "E5")]
for i in range(int(DUR / 6)):
    t0 = i * 6.0
    tt = np.arange(int(6.2 * SR)) / SR
    e = np.minimum(1, tt / 1.5) * np.minimum(1, (6.2 - tt) / 1.5)
    s = sum(np.sin(2 * np.pi * notes[nn] * 0.5 * tt + k) for k, nn in enumerate(pad_chords[i % 4]))
    add(s * e * 0.022, t0)

# ---- master: fades + normalise, write 16-bit stereo ----
fade = np.minimum(1, t_all / 1.2) * np.minimum(1, (DUR - t_all) / 2.0)
L *= fade
R *= fade
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
L = L / peak * 0.89
R = R / peak * 0.89
out = (np.stack([L, R], axis=1) * 32767).astype(np.int16)
with wave.open("public/voxel/sound.wav", "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(out.tobytes())
print("blocks", blocks, "-> public/voxel/sound.wav")
