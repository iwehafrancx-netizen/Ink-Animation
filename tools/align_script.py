#!/usr/bin/env python3
"""Line up a known script with a voiceover (offline, PocketSphinx) -> timings.json for captions/shots.
usage: python3 tools/align_script.py <voice.wav> <script.txt> <timings.json>
Each script line becomes one timeline line (ids l1, l2, ...). Word times come from speech
recognition; words it misheard are placed by interpolation between their neighbours."""
import difflib, json, re, subprocess, sys
from pocketsphinx import Decoder

wav, script, out = sys.argv[1:4]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
dur = len(raw) / 2 / 16000
d = Decoder(samprate=16000)
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
rec = [(s.word.lower().split("(")[0], s.start_frame / 100, s.end_frame / 100) for s in d.seg() if not s.word.startswith(("<", "[")) and s.word not in ("<sil>",)]
rec = [r for r in rec if re.match(r"[a-z']", r[0])]

NUM = {"2026": ["twenty", "twenty", "six"], "1990s": ["nineteen", "nineties"], "1993": ["nineteen", "ninety", "three"], "1996": ["nineteen", "ninety", "six"],
       "1999": ["nineteen", "ninety", "nine"], "2006": ["two", "thousand", "six"], "2012": ["two", "thousand", "twelve"], "128": ["one", "twenty", "eight"], "413": ["four", "hundred", "thirteen"], "1963": ["nineteen", "sixty", "three"], "1969": ["nineteen", "sixty", "nine"], "333": ["three", "thirty", "three"], "cao": ["cow"], "cao's": ["cows"], "bc": ["b", "c"], "mrbeast": ["mr", "beast"], "mrbeast's": ["mr", "beast"]}
lines = [l.strip() for l in open(script) if l.strip()]
toks = []  # (line index, display word, [spoken forms])
for li, l in enumerate(lines):
    for w in l.split():
        key = re.sub(r"[^a-z0-9']", "", w.lower())
        toks.append((li, w, NUM.get(key, [key])))
flat = [(ti, f) for ti, t in enumerate(toks) for f in t[2]]
sm = difflib.SequenceMatcher(a=[f for _, f in flat], b=[r[0] for r in rec], autojunk=False)
t_start = [None] * len(toks)
t_end = [None] * len(toks)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        ti = flat[a + k][0]
        s, e = rec[b + k][1], rec[b + k][2]
        t_start[ti] = s if t_start[ti] is None else min(t_start[ti], s)
        t_end[ti] = e if t_end[ti] is None else max(t_end[ti], e)
# interpolate unmatched words
known = [i for i in range(len(toks)) if t_start[i] is not None]
print(f"matched {len(known)}/{len(toks)} words")
for i in range(len(toks)):
    if t_start[i] is not None:
        continue
    prev = max([k for k in known if k < i], default=None)
    nxt = min([k for k in known if k > i], default=None)
    a = t_end[prev] if prev is not None else 0.05
    b = t_start[nxt] if nxt is not None else dur - 0.1
    lo = prev if prev is not None else -1
    hi = nxt if nxt is not None else len(toks)
    gap = hi - lo
    t_start[i] = a + (b - a) * (i - lo - 1) / max(1, gap - 1)
    t_end[i] = a + (b - a) * (i - lo) / max(1, gap - 1)
res = {"duration": round(dur, 3), "lines": []}
for li, l in enumerate(lines):
    idx = [i for i, t in enumerate(toks) if t[0] == li]
    words = [{"text": toks[i][1], "start": round(t_start[i], 3), "end": round(max(t_end[i], t_start[i] + 0.05), 3)} for i in idx]
    res["lines"].append({"id": f"l{li + 1}", "text": l, "start": words[0]["start"], "end": words[-1]["end"], "words": words})
json.dump(res, open(out, "w"), indent=1)
for L in res["lines"]:
    print(f"{L['id']:>4} {L['start']:6.2f}-{L['end']:6.2f}  {L['text'][:70]}")

# --- snap sentence starts to the real pauses in the audio (more exact than recognition) ---
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=noise=-36dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
gaps = list(zip([float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)], [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]))
moved = 0
for li in range(1, len(res["lines"])):
    L, P = res["lines"][li], res["lines"][li - 1]
    near = [g for g in gaps if abs(g[1] - L["start"]) < 0.9]
    if not near:
        continue
    g = min(near, key=lambda g: abs(g[1] - L["start"]))
    new_s, new_e = g[1], g[0]
    if new_e <= P["words"][0]["start"] + 0.2:
        continue
    for line, a0, a1, b0, b1 in ((P, P["start"], P["end"], P["start"], new_e), (L, L["start"], L["end"], new_s, L["end"])):
        span = max(1e-3, a1 - a0)
        for w in line["words"]:
            w["start"] = round(b0 + (w["start"] - a0) / span * (b1 - b0), 3)
            w["end"] = round(b0 + (w["end"] - a0) / span * (b1 - b0), 3)
        line["start"], line["end"] = round(b0, 3), round(b1, 3)
    moved += 1
json.dump(res, open(out, "w"), indent=1)
print(f"snapped {moved} sentence boundaries to real pauses")
