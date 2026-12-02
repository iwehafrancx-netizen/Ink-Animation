#!/usr/bin/env python3
"""Make picture faces for the Roblox-look episodes: copy chosen pack faces, and draw TALKING variants
(keep the eyes of a face, replace its mouth with our own mouth shapes: 1 = half open, 2 = wide open, 3 = 'O').
usage: python3 -I tools/rb_faces.py <face pack folder> <faces.json> <out folder>"""
import json, os, re, sys
from PIL import Image, ImageDraw

src, spec, dst = sys.argv[1:4]
F = json.load(open(spec))
slug = lambda n: re.sub(r'[^a-z0-9]+', '_', n.lower()).strip('_') or 'x'
os.makedirs(dst, exist_ok=True)
files = {}

def load(n):
    im = Image.open(os.path.join(src, n + '.png')).convert('RGBA')
    if im.width != im.height:  # pad to square
        s = max(im.size); c = Image.new('RGBA', (s, s)); c.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); im = c
    return im.resize((512, 512), Image.LANCZOS)

def split_row(im):
    """first empty row band between eyes and mouth (searching 42%..70% of height)"""
    a = im.getchannel('A'); W, H = im.size
    rows = [sum(1 for x in range(0, W, 4) if a.getpixel((x, y)) > 40) for y in range(H)]
    best = None
    for y in range(int(H * 0.42), int(H * 0.7)):
        if rows[y] == 0:
            best = y; break
    return best or int(H * 0.56)

def mouth(draw, kind, cx, cy, w):
    ink = (20, 20, 20, 255)
    if kind == 1:   # half open: black D with pink tongue
        draw.chord([cx - w * 0.5, cy - w * 0.32, cx + w * 0.5, cy + w * 0.32], 0, 180, fill=ink)
        draw.chord([cx - w * 0.22, cy + w * 0.08, cx + w * 0.22, cy + w * 0.3], 0, 180, fill=(232, 110, 120, 255))
    if kind == 2:   # wide open
        draw.chord([cx - w * 0.56, cy - w * 0.5, cx + w * 0.56, cy + w * 0.5], 0, 180, fill=ink)
        draw.rectangle([cx - w * 0.42, cy, cx + w * 0.42, cy + w * 0.08], fill=(250, 250, 250, 255))
        draw.chord([cx - w * 0.26, cy + w * 0.18, cx + w * 0.26, cy + w * 0.46], 0, 180, fill=(232, 110, 120, 255))
    if kind == 3:   # O
        draw.ellipse([cx - w * 0.18, cy - w * 0.05, cx + w * 0.18, cy + w * 0.32], fill=ink)

for set_name, faces in F.items():
    for key, n in faces.items():
        if n.startswith('@talk:'):
            continue
        s = slug(n)
        if n not in files:
            load(n).save(os.path.join(dst, s + '.png')); files[n] = s
    # talking variants of this set's talk face
    base = faces.get('talk')
    if base:
        im = load(base); y = split_row(im)
        eyes = im.copy(); ImageDraw.Draw(eyes).rectangle([0, y, 512, 512], fill=(0, 0, 0, 0))
        for k in (1, 2, 3):
            t = eyes.copy(); d = ImageDraw.Draw(t)
            mouth(d, k, 256, max(y + 40, 340), 150)
            name = f'{base} talk{k}'; t.save(os.path.join(dst, slug(name) + '.png')); files[name] = slug(name)
json.dump(files, open(os.path.join(os.path.dirname(spec), 'facefiles.json'), 'w'), indent=1)
print(len(files), 'faces')
