"""Monster Kai Cenat for 'Kai Cenat Is In Your Christmas Present': remy's body, dark skin, black hoodie with purple trim,
short buzz-cut hair (cd_guard). Headphones + purple glow are 3D props in the episode."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from cards_cast import acc, build, lum, sat
SKIN = [0.36, 0.23, 0.16]
def hoodie(im):
	im = im.copy(); s = sat(im); l = lum(im)
	r, g, b = im[..., 0], im[..., 1], im[..., 2]
	shirt = (s > 0.68) & (r > g) & (g > b) & (im[..., 3] > 0)
	im[shirt, 0] = 14 + l[shirt] * 0.16
	im[shirt, 1] = 12 + l[shirt] * 0.12
	im[shirt, 2] = 20 + l[shirt] * 0.22
	skin = (s > 0.4) & (s <= 0.68) & (r > 150) & (np.abs(r - 205) < 40) & (im[..., 3] > 0)
	f = np.array(SKIN) * 255 / np.array([205, 138, 96])
	for c in range(3): im[skin, c] = im[skin, c] * f[c]
	box = (150, 150, 380, 380)
	reg = im[box[1]:box[3], box[0]:box[2]]
	white = (lum(reg) > 170) & (sat(reg) < 0.3)
	reg[white] = [20, 16, 28, 255]
	pil = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
	font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 70)
	d.text((265, 270), 'KAI', font=font, fill=(170, 80, 255, 255), anchor='mm')
	return np.asarray(pil).astype(float)
if __name__ == '__main__':
	build('kai_mon', 'remy', [acc('cd_guard', 'BuzzCut')], hoodie, height=2.3, skin=SKIN)
