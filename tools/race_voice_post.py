"""Post-process the Santa Short voice (from days7_voice_post.py) (run after voice_a_lines.py): monster echo on Speed's lines, a long echoing Siuuu,
2.4 s silent gaps before each 'Day N.' card (+ intro title card), mouth.json recomputed."""
import json, subprocess
import numpy as np, soundfile as sf
P = 'public/race'
v, sr = sf.read(f'{P}/voice_lines.wav')  # copy of voice_a_lines.py output: re-runnable
if v.ndim > 1: v = v.mean(1)
T = json.load(open(f'{P}/timings_lines.json'))
S = json.load(open('src/episodes/race/script.json'))
spk = {l['id']: l['speaker'] for l in S['lines']}
def ff(seg, af):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', af, '-f', 'f32le', '-'],
                         input=seg.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
# pieces: list of (audio, shift-map)
GAP_BEFORE = {'n05': 0.3, 'c01': 0.15, 'n15': 0.35, 'n17': 0.4, 'n20': 0.5, 'n22': 0.3, 'n24': 0.45}
out = []; t_new = 0.0; prev = 0.0
for i, L in enumerate(T['lines']):
    s0 = prev; s1 = T['lines'][i + 1]['start'] if i + 1 < len(T['lines']) else T['duration']
    seg = v[int(s0 * sr):int(s1 * sr)]
    gap = GAP_BEFORE.get(L['id'], 0.0)
    if L['id'] == 'n009b': pass
    if gap:
        out.append(np.zeros(int(gap * sr))); t_new += gap
    head = L['start'] - s0  # pause before the line inside this piece
    if spk[L['id']] == 'S' and L['id'] != 's03':
        n = len(seg); seg = ff(np.concatenate([seg, np.zeros(int(0.5 * sr))]), 'aecho=0.8:0.6:90|180:0.35|0.2,volume=1.25')[:n + int(0.35 * sr)]
    if L['id'] == 's03':
        w = [None] + L['words']  # Siuuu! (single word)
        a0, a1 = int((w[1]['start'] - s0) * sr), int((w[1]['end'] - s0) * sr)
        siu = ff(seg[a0:a1 + int(0.08 * sr)], 'atempo=0.55,atempo=0.62,volume=1.4')
        seg = np.concatenate([seg[:a0], siu, seg[a1 + int(0.08 * sr):]])
        seg = ff(np.concatenate([seg, np.zeros(int(0.9 * sr))]), 'aecho=0.8:0.7:120|260:0.4|0.25')
        k_siu = len(siu) / sr
        L['words'][0]['end'] = L['words'][0]['start'] + k_siu
        L['end'] = L['words'][0]['end']
    shift = t_new - s0
    for w in L['words']:
        w['start'] = round(w['start'] + shift, 3); w['end'] = round(w['end'] + shift, 3)
    L['start'] = round(L['start'] + shift, 3); L['end'] = round(L['end'] + shift, 3)
    out.append(seg); t_new += len(seg) / sr; prev = s1
full = np.concatenate(out + [np.zeros(int(2.5 * sr))])
sf.write(f'{P}/voice.wav', full, sr)
T['duration'] = round(len(full) / sr, 3)
json.dump(T, open(f'{P}/timings.json', 'w'), indent=1)
hop = sr // 30
r = np.array([np.sqrt(np.mean(full[i:i + hop] ** 2)) for i in range(0, len(full), hop)])
r = np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in r], open(f'{P}/mouth.json', 'w'))
print('duration', T['duration'])
for L in T['lines']:
    if L['id'][1:] in ('101', '201', '301', '401', '501', '601', '701') or L['id'] in ('s704', 'n807'): print(L['id'], L['start'], L['end'])
