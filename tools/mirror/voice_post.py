"""The Covered Mirror: add pauses at scene changes and before scary beats (run after voice_a_lines.py).
Reads voice_lines.wav + timings_lines.json (re-runnable), writes voice.wav, timings.json, mouth.json."""
import json
import numpy as np, soundfile as sf
P = 'public/mirror'
v, sr = sf.read(f'{P}/voice_lines.wav')
if v.ndim > 1: v = v.mean(1)
T = json.load(open(f'{P}/timings_lines.json'))
GAP = {'n01': 2.5, 'n02': 3.0, 'n03': 0.7, 'n04': 0.7, 'n07': 0.6, 'n08': 0.7, 'n10': 0.9, 'n12': 0.7, 'b01': 0.3,
       'n15': 0.7, 'n16': 0.5, 'n17': 0.7, 'z02': 0.4, 'n19': 0.7, 'n20': 0.3, 'n21': 0.9, 'n23': 0.5, 'n24': 0.6, 'n25': 0.5,
       'n27': 1.0, 'n28': 0.9, 'n29': 1.4, 'n30': 0.7, 'n31': 1.2, 'n32': 1.2, 'n35': 0.9, 'm03': 0.6, 'm04': 0.5,
       'm05': 0.7, 'n38': 0.7, 'l03': 0.6, 'n39': 1.6, 'n40': 0.5, 'n41': 0.4, 'n42': 0.5, 'n43': 0.7, 'n44': 1.2,
       'n45': 0.7, 'n46': 0.7, 'n47': 1.6, 'n48': 0.9, 'n49': 0.9}
out = []; t_new = 0.0; prev = 0.0
for i, L in enumerate(T['lines']):
    s0 = prev; s1 = T['lines'][i + 1]['start'] if i + 1 < len(T['lines']) else T['duration']
    seg = v[int(s0 * sr):int(s1 * sr)]
    g = GAP.get(L['id'], 0.0)
    if g: out.append(np.zeros(int(g * sr))); t_new += g
    sh = t_new - s0
    for w in L['words']: w['start'] = round(w['start'] + sh, 3); w['end'] = round(w['end'] + sh, 3)
    L['start'] = round(L['start'] + sh, 3); L['end'] = round(L['end'] + sh, 3)
    out.append(seg); t_new += len(seg) / sr; prev = s1
full = np.concatenate(out + [np.zeros(int(3.0 * sr))])
sf.write(f'{P}/voice.wav', full, sr)
T['duration'] = round(len(full) / sr, 3)
json.dump(T, open(f'{P}/timings.json', 'w'), indent=1)
hop = sr // 30
r = np.array([np.sqrt(np.mean(full[i:i + hop] ** 2)) for i in range(0, len(full), hop)])
r = np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in r], open(f'{P}/mouth.json', 'w'))
print('duration', T['duration'])
