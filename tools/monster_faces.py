"""Monster faces for the 'Don't Say His Name After Midnight' Short (Dec 2026):
big round bloodshot eyes with red irises + a wide toothy grin (our own drawing, inspired by the creepy Roblox story look).
Also a 'siuuu' (open shouting mouth) and 'bark' (open barking mouth with small eyes) face, and a dog face.
Output: 512x512 transparent PNGs in public/rb/faces4/ (eyes ~y200, mouth ~y330 like the face pack)."""
from PIL import Image, ImageDraw
import math, os, random

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'rb', 'faces4')
SS = 4
K = (14, 10, 10, 255)


def canvas():
	im = Image.new('RGBA', (512 * SS, 512 * SS), (0, 0, 0, 0))
	return im, ImageDraw.Draw(im)


def P(x, y):
	return (x * SS, y * SS)


def ell(d, cx, cy, rx, ry, fill, outline=None, w=0):
	d.ellipse([P(cx - rx, cy - ry), P(cx + rx, cy + ry)], fill=fill, outline=outline, width=int(w * SS))


def bloodshot_eye(d, cx, cy, r=46, look=(0, 0), rnd=None, iris=(200, 20, 20, 255), pupil_r=9):
	rnd = rnd or random.Random(1)
	# dark socket ring, white ball
	ell(d, cx, cy, r + 9, r + 9, (40, 18, 14, 255))
	ell(d, cx, cy, r, r, (250, 244, 236, 255))
	# red veins from the rim toward the centre
	for i in range(14):
		a = 2 * math.pi * i / 14 + rnd.uniform(-0.15, 0.15)
		x, y = cx + r * 0.97 * math.cos(a), cy + r * 0.97 * math.sin(a)
		pts = [(x, y)]
		for s in range(4):
			a2 = a + math.pi + rnd.uniform(-0.6, 0.6)
			L = r * rnd.uniform(0.1, 0.18)
			x, y = x + L * math.cos(a2), y + L * math.sin(a2)
			pts.append((x, y))
		d.line([P(*p) for p in pts], fill=(215, 40, 40, 255), width=int(2.6 * SS), joint='curve')
	ix, iy = cx + look[0], cy + look[1]
	ell(d, ix, iy, r * 0.42, r * 0.42, iris)
	ell(d, ix, iy, r * 0.42, r * 0.42, None, (90, 0, 0, 255), 3)
	ell(d, ix, iy, pupil_r, pupil_r, K)
	ell(d, ix - r * 0.13, iy - r * 0.15, 5, 5, (255, 255, 255, 230))


def grin(d, cx=256, cy=330, w=230, h=70, open_=1.0):
	"""wide grin: dark mouth with a row of white teeth top and bottom."""
	top = []
	bot = []
	for i in range(41):
		u = -1 + 2 * i / 40
		top.append((cx + u * w / 2, cy - 10 + 18 * u * u))
		bot.append((cx + u * w / 2, cy - 10 + 18 * u * u + h * open_ * (1 - u ** 4) * 0.9 + 4))
	poly = top + bot[::-1]
	d.polygon([P(*p) for p in poly], fill=K)
	# teeth: tall white rectangles inside (upper row hanging, lower row standing)
	n = 11
	for i in range(n):
		u0 = -0.9 + 1.8 * i / n
		u1 = -0.9 + 1.8 * (i + 1) / n
		xa, xb = cx + u0 * w / 2 + 2, cx + u1 * w / 2 - 2
		um = (u0 + u1) / 2
		ytop = cy - 10 + 18 * um * um + 3
		ybot = cy - 10 + 18 * um * um + h * open_ * (1 - um ** 4) * 0.9 + 1
		hgt = (ybot - ytop) * 0.46
		d.rounded_rectangle([P(xa, ytop), P(xb, ytop + hgt)], radius=3 * SS, fill=(250, 248, 238, 255))
		d.rounded_rectangle([P(xa, ybot - hgt), P(xb, ybot)], radius=3 * SS, fill=(250, 248, 238, 255))


def shout(d, cx=256, cy=340, rx=62, ry=72):
	ell(d, cx, cy, rx, ry, K)
	ell(d, cx, cy + ry * 0.45, rx * 0.6, ry * 0.35, (170, 40, 50, 255))
	d.rectangle([P(cx - rx * 0.7, cy - ry * 0.92), P(cx + rx * 0.7, cy - ry * 0.7)], fill=(250, 248, 238, 255))


def save(im, name):
	im = im.resize((512, 512), Image.LANCZOS)
	im.save(os.path.join(OUT, name + '.png'))
	print('wrote', name)


def demon_eye(d, cx, cy, side, look=(0, 0), glow=False):
	"""angry slanted almond eye: black socket, glowing red iris, thin vertical slit pupil."""
	pts = []
	for i in range(41):
		u = -1 + 2 * i / 40
		pts.append((cx + u * 62, cy - side * u * 16 - 30 * (1 - u * u) ** 0.8))
	for i in range(41):
		u = 1 - 2 * i / 40
		pts.append((cx + u * 62, cy - side * u * 16 + 22 * (1 - u * u) ** 0.8))
	d.polygon([P(*p) for p in pts], fill=(8, 0, 0, 255))
	ix, iy = cx + look[0], cy + look[1] - 2
	r = 24 if glow else 21
	ell(d, ix, iy, r + 6, r + 6, (120, 0, 0, 255))
	ell(d, ix, iy, r, r, (255, 50, 20, 255) if glow else (230, 25, 15, 255))
	ell(d, ix, iy, r * 0.55, r * 0.55, (255, 190, 80, 255) if glow else (255, 120, 50, 255))
	d.ellipse([P(ix - 4, iy - r + 2), P(ix + 4, iy + r - 2)], fill=K)
	d.line([P(cx - side * 70, cy - 52), P(cx + side * 66, cy - 30)], fill=K, width=18 * SS)


def ear_grin(d, open_=1.0, cy=330):
	"""mouth torn from ear to ear: corners curl up toward the ears, sharp triangle teeth."""
	w = 500
	N = 61
	top, bot = [], []
	for i in range(N):
		u = -1 + 2 * i / (N - 1)
		x = 256 + u * w / 2
		curl = 95 * abs(u) ** 3.2
		yt = cy - 6 - curl + 6 * (1 - u * u)
		h = (62 * open_) * (1 - abs(u) ** 2.4) + 8
		top.append((x, yt))
		bot.append((x, yt + h))
	d.polygon([P(*p) for p in top + bot[::-1]], fill=(20, 0, 2, 255))
	inner = [(x, y + 6) for x, y in top[6:-6]] + [(x, y - 6) for x, y in bot[6:-6]][::-1]
	d.polygon([P(*p) for p in inner], fill=(90, 4, 8, 255))
	def teeth(row, down, n):
		for j in range(n):
			u0 = -0.94 + 1.88 * j / n
			u1 = -0.94 + 1.88 * (j + 1) / n
			i0 = int((u0 + 1) / 2 * (N - 1)); i1 = int((u1 + 1) / 2 * (N - 1))
			im = (i0 + i1) // 2
			(xa, ya), (xb, yb) = row[i0], row[i1]
			gap = bot[im][1] - top[im][1]
			L = gap * (0.62 if abs(u0) < 0.7 else 0.5)
			tip = (row[im][0], row[im][1] + (L if down else -L))
			d.polygon([P(xa, ya), P(xb, yb), P(*tip)], fill=(245, 240, 222, 255), outline=(150, 140, 120, 255))
	teeth(top, True, 11)
	teeth(bot, False, 10)
	d.line([P(*p) for p in top], fill=K, width=6 * SS, joint='curve')
	d.line([P(*p) for p in bot], fill=K, width=6 * SS, joint='curve')


def monster(name, look=(0, 0), open_=1.0, glow=False):
	im, d = canvas()
	for side, cx in ((-1, 166), (1, 346)):
		demon_eye(d, cx, 196, side, look, glow)
	ear_grin(d, open_=open_)
	save(im, name)


monster('speed_grin')
monster('speed_grin_l', look=(-16, 2))
monster('speed_grin_r', look=(16, 2))
monster('speed_glow', glow=True)
monster('speed_grin_wide', open_=1.55)

# siuuu: eyes squeezed shut + huge round shouting mouth full of sharp teeth
im, d = canvas()
for side in (-1, 1):
	cx = 256 + side * 86
	d.line([P(cx - 50, 210), P(cx, 182), P(cx + 50, 210)], fill=K, width=16 * SS, joint='curve')
	d.line([P(cx - side * 60, 150), P(cx + side * 56, 168)], fill=K, width=16 * SS)
cx, cy, rx, ry = 256, 345, 120, 92
ell(d, cx, cy, rx, ry, (20, 0, 2, 255))
ell(d, cx, cy + 20, rx * 0.75, ry * 0.6, (110, 6, 12, 255))
for j in range(14):
	a0 = math.pi + math.pi * j / 14; a1 = math.pi + math.pi * (j + 1) / 14; am = (a0 + a1) / 2
	d.polygon([P(cx + rx * math.cos(a0), cy + ry * math.sin(a0)), P(cx + rx * math.cos(a1), cy + ry * math.sin(a1)), P(cx + rx * 0.55 * math.cos(am), cy + ry * 0.55 * math.sin(am))], fill=(245, 240, 222, 255))
for j in range(12):
	a0 = math.pi * 0.08 + math.pi * 0.84 * j / 12; a1 = math.pi * 0.08 + math.pi * 0.84 * (j + 1) / 12; am = (a0 + a1) / 2
	d.polygon([P(cx + rx * math.cos(a0), cy + ry * math.sin(a0)), P(cx + rx * math.cos(a1), cy + ry * math.sin(a1)), P(cx + rx * 0.62 * math.cos(am), cy + ry * 0.62 * math.sin(am))], fill=(245, 240, 222, 255))
save(im, 'speed_siuuu')

# barking person: small worried eyes, open square barking mouth
im, d = canvas()
for side in (-1, 1):
	cx = 256 + side * 72
	ell(d, cx, 205, 15, 22, K)
	d.line([P(cx - side * 34, 160), P(cx + side * 20, 172)], fill=K, width=11 * SS)
d.rounded_rectangle([P(206, 300), P(306, 372)], radius=18 * SS, fill=K)
d.rectangle([P(214, 302), P(298, 318)], fill=(250, 248, 238, 255))
ell(d, 256, 360, 30, 12, (190, 60, 70, 255))
save(im, 'bark_open')
im, d = canvas()
for side in (-1, 1):
	cx = 256 + side * 72
	ell(d, cx, 205, 15, 22, K)
	d.line([P(cx - side * 34, 160), P(cx + side * 20, 172)], fill=K, width=11 * SS)
d.line([P(214, 335), P(298, 335)], fill=K, width=12 * SS)
save(im, 'bark_shut')

# dog face (for a boxy Roblox dog head): two round eyes, black nose, little mouth; and its creepy version
for name, red in (('dog_face', False), ('dog_creepy', True)):
	im, d = canvas()
	for cx in (186, 326):
		if red:
			ell(d, cx, 210, 34, 34, (250, 244, 236, 255))
			ell(d, cx, 210, 16, 16, (230, 20, 20, 255))
			ell(d, cx, 210, 6, 6, K)
		else:
			ell(d, cx, 210, 22, 26, K)
			ell(d, cx - 7, 200, 7, 7, (255, 255, 255, 255))
	ell(d, 256, 300, 34, 24, K)
	d.line([P(256, 322), P(256, 350)], fill=K, width=8 * SS)
	d.arc([P(206, 320), P(256, 372)], 20, 160, fill=K, width=8 * SS)
	d.arc([P(256, 320), P(306, 372)], 20, 160, fill=K, width=8 * SS)
	save(im, name)
