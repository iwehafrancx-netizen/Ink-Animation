"""Build the cast for 'Don't Say His Name After Midnight': monster Speed = remy's body + twists, darker skin,
red #7 jersey (the orange shirt recoloured, the chest logo replaced by a white 7)."""
import json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from cards_cast import A, acc, build, lum, sat

SKIN = [0.42, 0.27, 0.18]


def jersey(im):
	im = im.copy()
	s = sat(im)
	l = lum(im)
	r, g, b = im[..., 0], im[..., 1], im[..., 2]
	shirt = (s > 0.68) & (r > g) & (g > b) & (im[..., 3] > 0)
	im[shirt, 0] = 40 + l[shirt] * 1.35
	im[shirt, 1] = 8 + l[shirt] * 0.12
	im[shirt, 2] = 14 + l[shirt] * 0.16
	# skin in the texture (flat tan) -> darker skin
	skin = (s > 0.4) & (s <= 0.68) & (r > 150) & (np.abs(r - 205) < 40) & (im[..., 3] > 0)
	f = np.array(SKIN) * 255 / np.array([205, 138, 96])
	for c in range(3):
		im[skin, c] = im[skin, c] * f[c]
	# chest logo -> red, then a white 7
	box = (150, 150, 380, 380)
	reg = im[box[1]:box[3], box[0]:box[2]]
	white = (lum(reg) > 170) & (sat(reg) < 0.3)
	reg[white] = [150, 16, 24, 255]
	pil = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))
	d = ImageDraw.Draw(pil)
	font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 230)
	d.text((265, 300), '7', font=font, fill=(250, 250, 250, 255), anchor='mm')
	return np.asarray(pil).astype(float)


if __name__ == '__main__':
	build('speed_mon', 'remy', [acc('remy', '(a)')], jersey, height=1.2, skin=SKIN)
	b = Image.open(os.path.join(A, 'speed_mon', 'body.png')).convert('RGB')
	b.resize((1024, 512)).save('/tmp/claude-0/-home-user-Ink-Animation/c1cdc4db-73b9-5e2c-b520-14685caf17dd/scratchpad/speed_body.png')
