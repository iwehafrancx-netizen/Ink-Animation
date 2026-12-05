#!/usr/bin/env python3
"""Voice A with per-line treatment (user, Dec 3: Mom's lines were far too fast).
Rebuilds public/<ep>/voice.wav from voice_normal.wav line by line: the narrator (and every line not listed) gets voice A
(pitch x1.4, speed x1.3); listed lines get their own gentle (pitch, speed), e.g. mom = natural speed.
Uses the aligned word times already in timings.json (scaled back by 1.3), so run it AFTER tools/voice_a.py, any number of times.
usage: python3 tools/voice_a_lines.py <ep> m01=1.05,1.0 m02=1.05,1.0"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
ep = sys.argv[1]
P = f'public/{ep}'
SP, PI = 1.3, 1.4
OWN = {a.split('=')[0]: tuple(map(float, a.split('=')[1].split(','))) for a in sys.argv[2:]}
a, sr = sf.read(f'{P}/voice_normal.wav')
if a.ndim > 1: a = a.mean(1)
# aligned word times on the normal timeline (timings_aligned_normal.json is written the first time)
try:
    N = json.load(open(f'{P}/timings_aligned_normal.json'))
except FileNotFoundError:
    T = json.load(open(f'{P}/timings.json'))
    def un(x): return round(x * SP, 3)
    T['duration'] = un(T['duration'])
    for L in T['lines']:
        L['start'], L['end'] = un(L['start']), un(L['end'])
        for w in L['words']: w['start'], w['end'] = un(w['start']), un(w['end'])
    N = T
    json.dump(N, open(f'{P}/timings_aligned_normal.json', 'w'), indent=1)
def proc(seg, pitch, speed):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af',
                          f'asetrate={sr}*{pitch},aresample={sr},atempo={speed / pitch:.5f}', '-f', 'f32le', '-'],
                         input=seg.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
out = []
t_new = 0.0
lines = N['lines']
O = json.loads(json.dumps(N))
cut0 = 0.0
for i, L in enumerate(lines):
    s0 = 0.0 if i == 0 else L['start']
    s1 = lines[i + 1]['start'] if i + 1 < len(lines) else N['duration']
    pitch, speed = OWN.get(L['id'], (PI, float(os.environ.get('VA_DEFAULT_SPEED', SP))))  # long-form: slower narrator
    seg = proc(a[int(s0 * sr):int(s1 * sr)], pitch, speed)
    k = (len(seg) / sr) / max(1e-6, s1 - s0)  # real time factor of this piece
    def m(x): return round(t_new + (x - s0) * k, 3)
    OL = O['lines'][i]
    OL['start'], OL['end'] = m(L['start']), m(L['end'])
    for w, ow in zip(L['words'], OL['words']): ow['start'], ow['end'] = m(w['start']), m(w['end'])
    out.append(seg)
    t_new += len(seg) / sr
full = np.concatenate(out)
sf.write(f'{P}/voice_pre.wav', full, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/voice_pre.wav', '-af', 'acompressor=threshold=-20dB:ratio=4:attack=5:release=60', f'{P}/voice.wav'], check=True)
O['duration'] = round(t_new, 3)
json.dump(O, open(f'{P}/timings.json', 'w'), indent=1)
v, sr2 = sf.read(f'{P}/voice.wav')
if v.ndim > 1: v = v.mean(1)
hop = sr2 // 30
r = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, len(v), hop)])
r = np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in r], open(f'{P}/mouth.json', 'w'))
print('duration', O['duration'])
