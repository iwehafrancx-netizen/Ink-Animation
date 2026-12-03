#!/usr/bin/env python3
"""Generate the voiceover + word timings for an episode.

Usage:
    python3 tools/make_voice.py emu-war

Reads   src/episodes/<episode>/script.json
Writes  public/<episode>/voice.wav       (the narration)
        public/<episode>/timings.json    (when every line and caption word starts/ends)

Voice engine: Kokoro (free, runs offline). Model files go in tools/voices/
(see README for the two download links).

The animation only needs voice.wav + timings.json, so the voice engine can be
swapped later (e.g. your own recorded voice) without touching the animation.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from num2words import num2words

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
PUNCT_SPLIT = re.compile(r"(?<=[,.?!…:;])\s+|(?<=\.\.\.)\s*")


def syllables(word: str) -> int:
    """Rough syllable count, used to share a phrase's time between its words."""
    w = word.lower()
    digits = re.sub(r"[^0-9]", "", w)
    if digits:
        n = int(digits)
        spoken = num2words(n, to="year") if 1100 <= n <= 2099 and "," not in w else num2words(n)
        return max(1, sum(syllables(p) for p in re.split(r"[\s-]+", spoken) if p))
    w = re.sub(r"[^a-z]", "", w)
    if not w:
        return 0
    groups = re.findall(r"[aeiouy]+", w)
    count = len(groups)
    if w.endswith("e") and count > 1 and not w.endswith("le"):
        count -= 1
    return max(1, count)


def split_segments(text: str):
    parts = [p.strip() for p in PUNCT_SPLIT.split(text) if p and p.strip()]
    return parts


def trim(audio: np.ndarray, thresh=0.01):
    idx = np.where(np.abs(audio) > thresh)[0]
    if len(idx) == 0:
        return audio
    start = max(0, idx[0] - int(0.02 * SR))
    end = min(len(audio), idx[-1] + int(0.06 * SR))
    return audio[start:end]


def find_gaps(audio: np.ndarray, min_gap=0.07):
    """Return (start, end) seconds of silent gaps inside the audio, longest first."""
    win = int(0.01 * SR)
    frames = len(audio) // win
    if frames == 0:
        return []
    rms = np.sqrt(np.mean(audio[: frames * win].reshape(frames, win) ** 2, axis=1))
    silent = rms < max(0.006, rms.max() * 0.04)
    gaps, start = [], None
    for i, s in enumerate(silent):
        if s and start is None:
            start = i
        elif not s and start is not None:
            if (i - start) * 0.01 >= min_gap and start > 0:
                gaps.append((start * 0.01, i * 0.01))
            start = None
    gaps.sort(key=lambda g: g[1] - g[0], reverse=True)
    return gaps


def word_times(text: str, audio: np.ndarray, offset: float):
    """Spread the caption words of one line over its audio."""
    dur = len(audio) / SR
    segs = split_segments(text)
    bounds = [0.0]
    if len(segs) > 1:
        # expected boundary times from syllable counts, then snap each to the nearest real pause
        total = sum(syllables(w) for s in segs for w in s.split())
        gaps = [g for g in find_gaps(audio) if g[1] < dur - 0.12]
        acc = 0
        for s in segs[:-1]:
            acc += sum(syllables(w) for w in s.split())
            guess = max(dur * acc / total, bounds[-1] + 0.05)  # never before the previous boundary
            near = [g for g in gaps if abs((g[0] + g[1]) / 2 - guess) < dur * 0.3 and g[0] > bounds[-1]]
            if near:
                g = min(near, key=lambda g: abs((g[0] + g[1]) / 2 - guess))
                bounds += [g[0], g[1]]
            else:
                bounds += [guess, guess]
    bounds.append(dur)

    words = []
    for i, seg in enumerate(segs):
        s0, s1 = bounds[2 * i], bounds[2 * i + 1]
        toks = seg.split()
        weights = [syllables(t) + 0.6 for t in toks]
        total = sum(weights)
        t = s0
        for tok, wgt in zip(toks, weights):
            d = (s1 - s0) * wgt / total
            words.append({"text": tok, "start": round(offset + t, 3), "end": round(offset + t + d, 3)})
            t += d
    return words


def main():
    episode = sys.argv[1] if len(sys.argv) > 1 else "emu-war"
    script = json.loads((ROOT / "src" / "episodes" / episode / "script.json").read_text())
    voices = ROOT / "tools" / "voices"
    kokoro = Kokoro(str(voices / "kokoro-v1.0.onnx"), str(voices / "voices-v1.0.bin"))

    lead_in = 0.25
    chunks = [np.zeros(int(lead_in * SR), dtype=np.float32)]
    t = lead_in
    lines = []
    for line in script["lines"]:
        spoken = line.get("say", line["text"])
        vname = line.get("voice", script["voice"])
        if "+" in vname:  # blend of two voices, e.g. "am_adam+am_puck"
            va, vb = vname.split("+")
            vname = kokoro.get_voice_style(va) * 0.5 + kokoro.get_voice_style(vb) * 0.5
        samples, sr = kokoro.create(spoken, voice=vname,
                                    speed=line.get("speed", script.get("speed", 1.0)), lang="en-us")
        assert sr == SR
        audio = trim(samples.astype(np.float32))
        dur = len(audio) / SR
        words = word_times(line["text"], audio, t)
        lines.append({"id": line["id"], "text": line["text"], "start": round(t, 3),
                      "end": round(t + dur, 3), "words": words})
        print(f"{line['id']:>8}  {t:6.2f}s  +{dur:4.2f}s  {line['text']}")
        chunks.append(audio)
        pause = float(line.get("pause", 0.3))
        chunks.append(np.zeros(int(pause * SR), dtype=np.float32))
        t += dur + pause

    out = ROOT / "public" / episode
    out.mkdir(parents=True, exist_ok=True)
    full = np.concatenate(chunks)
    full = full / max(1e-6, np.abs(full).max()) * 0.89  # normalise loudness peak
    sf.write(out / "voice.wav", full, SR)
    (out / "timings.json").write_text(json.dumps({"duration": round(len(full) / SR, 3), "lines": lines}, indent=1))
    print(f"\nTotal: {len(full) / SR:.1f}s -> {out}/voice.wav + timings.json")


if __name__ == "__main__":
    main()
