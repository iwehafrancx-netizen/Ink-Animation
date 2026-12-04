"""Draw hard/angry classic-Roblox faces (small black eyes, heavy slanted brows) for the card-table episode.
Output: 512x512 transparent PNGs in public/rb/faces4/ (same layout as the face pack: eyes ~y200, mouth ~y330)."""
from PIL import Image, ImageDraw
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'rb', 'faces4')
SS = 4  # supersample
K = (12, 12, 12, 255)


def canvas():
	im = Image.new('RGBA', (512 * SS, 512 * SS), (0, 0, 0, 0))
	return im, ImageDraw.Draw(im)


def P(x, y):
	return (x * SS, y * SS)


def poly(d, pts, fill=K):
	d.polygon([P(*p) for p in pts], fill=fill)


def thick(d, a, b, w, fill=K):
	"""Thick line with round caps."""
	d.line([P(*a), P(*b)], fill=fill, width=int(w * SS))
	for p in (a, b):
		r = w / 2
		d.ellipse([P(p[0] - r, p[1] - r), P(p[0] + r, p[1] + r)], fill=fill)


def eye(d, cx, cy, rx=17, ry=24, cut=0.0, side=1, squint=0.0):
	"""Black oval eye; `cut` slices the top off along a slope (angry lid), `squint` flattens it."""
	ry2 = ry * (1 - squint)
	pts = []
	for i in range(60):
		a = 2 * math.pi * i / 60
		pts.append((cx + rx * math.cos(a), cy + ry2 * math.sin(a)))
	if cut:
		# lid line: higher at the outer side, lower toward the nose
		def lid(x):
			return cy - ry2 + cut * ry2 * 2 * (0.35 + 0.65 * (0.5 + side * (x - cx) / (2 * rx)))
		pts = [(x, max(y, lid(x))) for x, y in pts]
	poly(d, pts)


def brow(d, inner, outer, w=16):
	thick(d, inner, outer, w)


def mouth_frown(d, cx=256, cy=335, w=70, h=14, t=11):
	pts = []
	for i in range(21):
		u = -1 + 2 * i / 20
		pts.append((cx + u * w / 2, cy + h * (u * u)))  # down at corners
	d.line([P(*p) for p in pts], fill=K, width=t * SS, joint='curve')
	for p in (pts[0], pts[-1]):
		d.ellipse([P(p[0] - t / 2, p[1] - t / 2), P(p[0] + t / 2, p[1] + t / 2)], fill=K)


def mouth_flat(d, cx=256, cy=332, w=62, t=11, tilt=0):
	thick(d, (cx - w / 2, cy + tilt), (cx + w / 2, cy - tilt), t)


def mouth_smirk(d, cx=256, cy=330, w=70, t=11):
	pts = []
	for i in range(21):
		u = i / 20
		pts.append((cx - w / 2 + u * w, cy + 4 - 22 * max(0, u - 0.55) ** 1.6 * 2.2))
	d.line([P(*p) for p in pts], fill=K, width=t * SS, joint='curve')
	for p in (pts[0], pts[-1]):
		d.ellipse([P(p[0] - t / 2, p[1] - t / 2), P(p[0] + t / 2, p[1] + t / 2)], fill=K)


def mouth_teeth(d, cx=256, cy=332, w=84, h=30):
	x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
	d.rounded_rectangle([P(x0, y0), P(x1, y1)], radius=8 * SS, fill=K)
	d.rounded_rectangle([P(x0 + 6, y0 + 6), P(x1 - 6, y1 - 6)], radius=4 * SS, fill=(245, 245, 240, 255))
	d.line([P(x0 + 6, cy), P(x1 - 6, cy)], fill=K, width=4 * SS)
	for i in range(1, 5):
		x = x0 + 6 + i * (w - 12) / 5
		d.line([P(x, y0 + 6), P(x, y1 - 6)], fill=K, width=3 * SS)


def mouth_open(d, cx=256, cy=338, rx=20, ry=24):
	d.ellipse([P(cx - rx, cy - ry), P(cx + rx, cy + ry)], fill=K)


def sweat(d, x, y, s=1.0):
	c = (110, 185, 255, 255)
	r = 11 * s
	poly(d, [(x, y - 30 * s), (x - r * 0.95, y - 2 * s), (x + r * 0.95, y - 2 * s)], fill=c)
	d.ellipse([P(x - r, y - r), P(x + r, y + r)], fill=c)


def save(im, name):
	im = im.resize((512, 512), Image.LANCZOS)
	z = 1.22  # match the face pack's feature size: enlarge around the face centre
	big = im.resize((round(512 * z), round(512 * z)), Image.LANCZOS)
	ox, oy = round(256 * z - 256), round(262 * z - 262)
	im = big.crop((ox, oy, ox + 512, oy + 512))
	im.save(os.path.join(OUT, name + '.png'))


L, R = 206, 306  # eye centres x
EY = 205


def face(name, brows=(1, 1), cut=0.55, squint=0.0, mouth='frown', sweat_drop=False, eye_r=(17, 24), brow_y=0, brow_w=16, mouth_args=None):
	im, d = canvas()
	rx, ry = eye_r
	eye(d, L, EY, rx, ry, cut=cut, side=-1, squint=squint)
	eye(d, R, EY, rx, ry, cut=cut, side=1, squint=squint)
	bi, bo = brows  # inner drop, outer lift (angry = inner low)
	by = EY - ry - 16 + brow_y
	brow(d, (L + 20, by + 14 * bi), (L - 32, by - 12 * bo), brow_w)
	brow(d, (R - 20, by + 14 * bi), (R + 32, by - 12 * bo), brow_w)
	m = mouth_args or {}
	{'frown': mouth_frown, 'flat': mouth_flat, 'smirk': mouth_smirk, 'teeth': mouth_teeth, 'open': mouth_open}[mouth](d, **m)
	if sweat_drop:
		sweat(d, R + 62, EY - 30, 1.1)
	save(im, name)


if __name__ == '__main__':
	face('mad_glare', brows=(1, 1), cut=0.55, mouth='frown')
	face('mad_cold', brows=(0.55, 0.3), cut=0.42, squint=0.25, mouth='flat')
	face('mad_snarl', brows=(1.25, 1.1), cut=0.6, mouth='teeth')
	face('mad_smirk', brows=(1, 0.9), cut=0.5, mouth='smirk')
	face('mad_sweat', brows=(0.8, 0.6), cut=0.45, mouth='flat', sweat_drop=True, mouth_args={'tilt': 4})
	face('mad_shock', brows=(0.9, 1.0), cut=0.25, mouth='open', eye_r=(15, 22))
	face('mad_rage', brows=(1.4, 1.2), cut=0.62, mouth='teeth', mouth_args={'w': 96, 'h': 36})
	face('mad_side', brows=(1, 0.8), cut=0.55, squint=0.35, mouth='frown', mouth_args={'w': 58, 'h': 10})
	face('mad_grin', brows=(0.9, 0.7), cut=0.45, mouth='teeth', mouth_args={'w': 110, 'h': 34})
	print('ok')
