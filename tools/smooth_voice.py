#!/usr/bin/env python3
"""Smooth voice-over (user, Dec 15 2026: "the voice over stops and hooks wrongly").
Builds public/<ep>/voice.wav + timings.json + mouth.json in ONE pass, made to flow:
  * Kokoro speaks ONE SENTENCE at a time (long lines made it stumble), never a whole paragraph;
  * gentle trim (quiet word endings are kept) + 15 ms fades on every piece, so nothing clicks or chops;
  * sentences inside a line are joined with a natural breath pause; commas keep Kokoro's own pause;
  * the voice character (pitch, speed) is applied with rubberband on a padded piece, so word edges are never eaten;
  * scene pauses come from an optional GAP table (pauses BEFORE a line) in tools/<ep>/gaps.json.
usage: python3 tools/smooth_voice.py <ep>
Per-speaker sound: script.json "speaker" -> (pitch, tempo) in SPK below (narrator = approved voice A 1.4 / 1.3)."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_voice import word_times, SR  # same caption-word spreading as before

ROOT = Path(__file__).resolve().parent.parent
ep = sys.argv[1]
S = json.loads((ROOT / 'src/episodes' / ep / 'script.json').read_text())
gp = ROOT / 'tools' / ep / 'gaps.json'
GAP = json.loads(gp.read_text()) if gp.exists() else {}
SPK = {'N': (1.4, 1.3), 'L': (1.4, 1.3), 'M': (1.0, 1.0), 'T': (1.25, 1.12), 'Z': (1.25, 1.12), 'B': (1.15, 1.05)}
SENT = re.compile(r'(?<=[.?!])\s+(?=[A-Z0-9"\'])')
KO = Kokoro(str(ROOT / 'tools/voices/kokoro-v1.0.onnx'), str(ROOT / 'tools/voices/voices-v1.0.bin'))
FADE = int(0.015 * SR)


def trim(a, th=0.004):
    i = np.where(np.abs(a) > th)[0]
    if len(i) == 0: return a
    return a[max(0, i[0] - int(0.04 * SR)):min(len(a), i[-1] + int(0.12 * SR))]


def fade(a):
    a = a.copy(); n = min(FADE, len(a) // 4)
    if n: a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return a


def character(a, pitch, tempo):
    if pitch == 1 and tempo == 1: return a
    pad = np.zeros(int(0.25 * SR), np.float32)
    x = np.concatenate([pad, a.astype(np.float32), pad])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af',
                          f'rubberband=pitch={pitch}:tempo={tempo}:pitchq=quality:transients=smooth:detector=soft:window=standard',
                          '-f', 'f32le', '-'], input=x.tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(raw, np.float32)
    return fade(trim(y))


def voice(line):
    v = line.get('voice', S['voice'])
    if '+' in v:
        a, b = v.split('+'); v = KO.get_voice_style(a) * 0.5 + KO.get_voice_style(b) * 0.5
    return v


chunks = [np.zeros(int(0.3 * SR), np.float32)]; t = 0.3; lines = []
for L in S['lines']:
    pitch, tempo = SPK.get(L.get('speaker', 'N'), SPK['N'])
    g = float(GAP.get(L['id'], 0))
    if g: chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    sents = [s for s in SENT.split(L['text'].strip()) if s]
    says = [s for s in SENT.split(L.get('say', L['text']).strip()) if s]
    if len(says) != len(sents): says = sents
    words = []; start = t
    for k, (txt, say) in enumerate(zip(sents, says)):
        a, sr = KO.create(say, voice=voice(L), speed=L.get('speed', S.get('speed', 1.0)), lang='en-us')
        a = character(fade(trim(a.astype(np.float32))), pitch, tempo)
        words += word_times(txt, a, t)
        chunks.append(a); t += len(a) / SR
        if k < len(sents) - 1:
            br = 0.32 if txt.endswith(('.', '!')) else 0.26
            chunks.append(np.zeros(int(br * SR), np.float32)); t += br
    lines.append({'id': L['id'], 'text': L['text'], 'start': round(start, 3), 'end': round(t, 3), 'words': words})
    p = float(L.get('pause', 0.35))
    chunks.append(np.zeros(int(p * SR), np.float32)); t += p
    print(f"{L['id']:>5} {start:7.2f}  {L['text'][:60]}")
chunks.append(np.zeros(int(3.0 * SR), np.float32))
full = np.concatenate(chunks)
full = full / max(1e-6, np.abs(full).max()) * 0.89
out = ROOT / 'public' / ep
sf.write(out / 'voice_raw_smooth.wav', full, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'voice_raw_smooth.wav'), '-af',
                'acompressor=threshold=-22dB:ratio=3:attack=8:release=120', str(out / 'voice.wav')], check=True)
(out / 'voice_raw_smooth.wav').unlink()
dur = round(len(full) / SR, 3)
(out / 'timings.json').write_text(json.dumps({'duration': dur, 'lines': lines}, indent=1))
v, _ = sf.read(out / 'voice.wav')
hop = SR // 30
r = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, len(v), hop)])
r = np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1)
(out / 'mouth.json').write_text(json.dumps([round(float(x), 3) for x in r]))
print('duration', dur)
