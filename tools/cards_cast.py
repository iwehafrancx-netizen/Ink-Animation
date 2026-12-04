"""Build the card-table cast as new avatar folders (men with aura: black suits, army, navy suit).
Each is a real avatar's body/accessories recombined + clothes recoloured in the texture."""
import json, os, shutil
import numpy as np
from PIL import Image

A = os.path.join(os.path.dirname(__file__), '..', 'public', 'rb', 'avatars')


def load(n):
	return json.load(open(os.path.join(A, n, 'avatar.json')))


def acc(src, label):
	for a in load(src)['accessories']:
		if label in a['name']:
			return src, a
	raise KeyError(label)


def build(name, body_from, accs, recolor=None, height=None, skin=None):
	d = os.path.join(A, name)
	os.makedirs(d, exist_ok=True)
	base = load(body_from)
	shutil.copy(os.path.join(A, body_from, 'face.png'), os.path.join(d, 'face.png'))
	im = np.asarray(Image.open(os.path.join(A, body_from, 'body.png')).convert('RGBA')).astype(float)
	if recolor:
		im = recolor(im)
	Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(os.path.join(d, 'body.png'))
	out = dict(base)
	out['name'] = name
	if height:
		out['height'] = height
	out['accessories'] = []
	for src, a in accs:
		shutil.copy(os.path.join(A, src, a['texture']), os.path.join(d, a['texture']))
		out['accessories'].append(a)
	if skin:
		out['parts'] = {k: dict(v) for k, v in base['parts'].items()}
		out['parts']['Head']['color'] = skin
	json.dump(out, open(os.path.join(d, 'avatar.json'), 'w'))
	print('built', name, [a['name'] for _, a in accs])


def lum(im):
	return 0.3 * im[..., 0] + 0.59 * im[..., 1] + 0.11 * im[..., 2]


def sat(im):
	mx = im[..., :3].max(-1)
	mn = im[..., :3].min(-1)
	return (mx - mn) / np.maximum(mx, 1)


def all_black(im):
	"""White shirt/collar -> black shirt (all-black suit)."""
	im = im.copy()
	m = (lum(im) > 120) & (sat(im) < 0.16)
	l = lum(im)[m]
	im[m, 0] = 14 + l * 0.06
	im[m, 1] = 14 + l * 0.06
	im[m, 2] = 16 + l * 0.07
	return im


def navy_suit(im):
	"""Black suit -> deep navy suit with the same cloth texture; shirt stays white."""
	im = im.copy()
	l = lum(im)
	m = (l < 70) & (sat(im) < 0.35) & (im[..., 3] > 0)
	im[m, 0] = 12 + l[m] * 0.55
	im[m, 1] = 20 + l[m] * 0.65
	im[m, 2] = 48 + l[m] * 1.05
	return im


def army(im):
	"""Blue jeans -> olive army trousers; camo top stays."""
	im = im.copy()
	r, g, b = im[..., 0], im[..., 1], im[..., 2]
	m = (b > r + 18) & (b >= g)
	l = lum(im)[m]
	im[m, 0] = 34 + l * 0.75
	im[m, 1] = 40 + l * 0.85
	im[m, 2] = 18 + l * 0.38
	return im


if __name__ == '__main__':
	# hero: all-black suit, black hair (no glasses)
	build('cd_hero', 'principal', [acc('theo', 'blach hair')], all_black, height=1.18)
	# boss: black suit + white shirt, buzz cut, grey moustache (the real principal look)
	build('cd_boss', 'principal', [acc('principal', 'BuzzCut'), acc('principal', 'Stache')], None, height=1.25)
	# army man: camo top, olive trousers, buzz cut + beard
	build('cd_army', 'tess', [acc('principal', 'BuzzCut'), acc('pizza_guy', 'Beard')], army, height=1.22, skin=[0.62, 0.43, 0.3])
	# sharp man: navy suit, slick hair (sweats)
	build('cd_navy', 'principal', [acc('dad', 'Pal Hair')], navy_suit, height=1.16)
	# guards: all-black, buzz cut (shades face)
	build('cd_guard', 'principal', [acc('principal', 'BuzzCut')], all_black, height=1.26)
