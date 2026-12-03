#!/usr/bin/env python3
"""Voice A finishing for an episode (after tools/make_voice.py <ep>):
public/<ep>/voice.wav (normal Kokoro) -> voice_normal.wav; word times aligned (pocketsphinx) inside each line's window;
pitch x1.4 + total speed x1.3 (the tiny fast narrator) -> voice.wav; timings scaled by 1/1.3; mouth.json (per-frame loudness)."""
import json, shutil, subprocess, sys
import numpy as np, soundfile as sf
ep = sys.argv[1]
P = f'public/{ep}'
shutil.copy(f'{P}/voice.wav', f'{P}/voice_normal.wav')
shutil.copy(f'{P}/timings.json', f'{P}/timings_normal.json')
subprocess.run(['python3', 'tools/align_script.py', f'{P}/voice_normal.wav', f'src/episodes/{ep}/script.txt', '/tmp/va_al.json'], check=True)
al = json.load(open('/tmp/va_al.json'))
T = json.load(open(f'{P}/timings_normal.json'))
for L, A in zip(T['lines'], al['lines']):
    prev = L['start']
    if len(A['words']) != len(L['words']):
        print('word count differs', L['id'], len(A['words']), len(L['words']))
        continue
    for w, a in zip(L['words'], A['words']):
        s = min(max(a['start'], prev), L['end'] - 0.05)
        e = min(max(a['end'], s + 0.05), L['end'])
        w['start'], w['end'] = round(s, 3), round(e, 3)
        prev = s + 0.02
SP = 1.3
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/voice_normal.wav', '-af',
                f'asetrate=24000*1.4,aresample=24000,atempo={SP/1.4:.5f},acompressor=threshold=-20dB:ratio=4:attack=5:release=60', f'{P}/voice.wav'], check=True)
def sc(x): return round(x / SP, 3)
T['duration'] = sc(T['duration'])
for L in T['lines']:
    L['start'], L['end'] = sc(L['start']), sc(L['end'])
    for w in L['words']:
        w['start'], w['end'] = sc(w['start']), sc(w['end'])
json.dump(T, open(f'{P}/timings.json', 'w'), indent=1)
a, sr = sf.read(f'{P}/voice.wav')
if a.ndim > 1: a = a.mean(1)
hop = sr // 30
r = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a), hop)])
r = np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in r], open(f'{P}/mouth.json', 'w'))
print('duration', T['duration'])
