#!/usr/bin/env python3
"""Snap caption word times in public/<ep>/timings.json to the real spoken words (faster-whisper word timestamps).
usage: python3 tools/align_words.py <ep>"""
import json, re, sys, difflib, subprocess
import numpy as np
from faster_whisper import WhisperModel
ep = sys.argv[1]; P = f'public/{ep}'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P}/voice.wav', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
segs, _ = WhisperModel('base.en', device='cpu', compute_type='int8').transcribe(x, beam_size=3, word_timestamps=True)
H = [w for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
T = json.load(open(f'{P}/timings.json'))
W = [w for L in T['lines'] for w in L['words']]
sm = difflib.SequenceMatcher(None, [norm(w['text']) for w in W], [norm(h.word) for h in H], autojunk=False)
hit = 0
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        w, h = W[a + k], H[b + k]
        w['start'], w['end'] = round(h.start, 3), round(h.end, 3); hit += 1
for L in T['lines']:  # keep words in order and inside their line
    ws = L['words']
    for i, w in enumerate(ws):
        if i and w['start'] < ws[i - 1]['end']: w['start'] = ws[i - 1]['end']
        w['end'] = max(w['end'], w['start'] + 0.05)
    L['start'] = min(L['start'], ws[0]['start']); L['end'] = max(L['end'], ws[-1]['end'])
json.dump(T, open(f'{P}/timings.json', 'w'), indent=1)
print('aligned', hit, 'of', len(W))
