"""Make a YouTube-ready .srt subtitle file from an episode's word timings.

Usage: python3 tools/make_srt.py public/<ep>/timings.json out/<name>.srt [offset_seconds]
Lines are short (max ~5 words / 32 chars) and break at punctuation, so they read well on a phone.
"""
import json
import sys


def ts(t: float) -> str:
	t = max(0.0, t)
	ms = int(round(t * 1000))
	h, ms = divmod(ms, 3600000)
	m, ms = divmod(ms, 60000)
	s, ms = divmod(ms, 1000)
	return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
	src, dst = sys.argv[1], sys.argv[2]
	off = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
	data = json.load(open(src))
	cues = []
	for line in data['lines']:
		cur = []
		for w in line['words']:
			cur.append(w)
			text = ' '.join(x['text'] for x in cur)
			if w['text'][-1:] in '.,?!;:' or len(cur) >= 5 or len(text) >= 32:
				cues.append(cur)
				cur = []
		if cur:
			cues.append(cur)
	out = []
	for i, c in enumerate(cues):
		start = c[0]['start'] + off
		end = c[-1]['end'] + off
		if i + 1 < len(cues):
			end = min(max(end + 0.25, start + 0.6), cues[i + 1][0]['start'] + off - 0.02)
		else:
			end += 0.6
		out.append(f"{i + 1}\n{ts(start)} --> {ts(end)}\n{' '.join(x['text'] for x in c)}\n")
	open(dst, 'w', encoding='utf-8').write('\n'.join(out))
	print(dst, len(cues), 'cues')


main()
