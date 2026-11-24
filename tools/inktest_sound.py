#!/usr/bin/env python3
"""Synthesized sound for the ink style test (drips, fill, whoosh, tubs, wrench, light music)."""
import wave
import numpy as np

SR = 48000
DUR = 15.0
n = int(SR * DUR)
rng = np.random.default_rng(3)
L = np.zeros(n)
R = np.zeros(n)
t_all = np.arange(n) / SR


def add(sig, t0, g=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n:
        return
    s = sig[: n - i0] * g
    L[i0:i0 + len(s)] += s * (1 - max(0, pan))
    R[i0:i0 + len(s)] += s * (1 + min(0, pan))


def tt(d):
    return np.arange(int(d * SR)) / SR


def plink(t0, g=0.5):
    x = tt(0.35)
    f = 900 + 1400 * np.exp(-x / 0.03)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.07), t0, g)


# drips land ~0.33 s after they leave the tap
for d in [0.7, 1.7, 2.7, 3.7, 12.15, 13.15]:
    plink(d + 0.33)
# time-lapse fill: fast little plinks + water noise
for i in range(40):
    plink(4.4 + i * 0.09 + rng.random() * 0.03, 0.18)
w = rng.standard_normal(int(3.6 * SR))
w = np.convolve(w, np.ones(30) / 30, mode="same") * np.sin(np.linspace(0, np.pi, len(w))) * 0.25
add(w, 4.4)
# whoosh into the bathtub field
x = tt(0.7)
wh = rng.standard_normal(len(x))
for a in (60, 20, 8):
    wh = np.convolve(wh, np.ones(a) / a, mode="same")
add(wh / np.max(np.abs(wh)) * np.sin(np.pi * x / 0.7) ** 2 * 0.6, 7.9)
add(wh / np.max(np.abs(wh)) * np.sin(np.pi * x / 0.7) ** 2 * 0.5, 11.7)
# tubs filling: pouring rumble
x = tt(2.6)
p = rng.standard_normal(len(x))
p = np.convolve(p, np.ones(12) / 12, mode="same") * np.minimum(1, x / 0.4) * np.minimum(1, (2.6 - x) / 0.6) * 0.3
add(p, 8.4)
# wrench ratchet clicks
for i in range(9):
    x = tt(0.04)
    add(rng.standard_normal(len(x)) * np.exp(-x / 0.006) * 0.35, 12.45 + i * 0.13)
# light original music: plucked pattern + soft bass
notes = [523.3, 659.3, 784.0, 659.3, 587.3, 698.5, 880.0, 698.5]
for i in range(int(DUR / 0.25) - 2):
    x = tt(0.5)
    f = notes[i % 8] * (0.5 if (i // 16) % 2 else 1)
    add((np.sin(2 * np.pi * f * x) + 0.25 * np.sin(4 * np.pi * f * x)) * np.exp(-x / 0.12) * 0.05, 0.2 + i * 0.25, pan=0.3 if i % 2 else -0.3)
for i in range(int(DUR / 1.0)):
    x = tt(1.0)
    add(np.sin(2 * np.pi * [130.8, 110.0, 146.8, 98.0][i % 4] * x) * np.exp(-x / 0.4) * 0.12, i * 1.0)
fade = np.minimum(1, t_all / 0.3) * np.minimum(1, (DUR - t_all) / 0.8)
L *= fade
R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
out = (np.stack([L, R], 1) / pk * 0.89 * 32767).astype(np.int16)
with wave.open("public/inktest/sound.wav", "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(out.tobytes())
print("ok")
