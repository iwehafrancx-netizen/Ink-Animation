"""Leo's transformation: faces (smile wider and wider, scary eyes) + a grey, blood-veined body texture."""
import json, math, random, shutil, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
F = 'public/rb/faces4'
S = 512
def grin(d, w, open_, teeth=True, col=(15, 10, 10)):
    # smile arc that gets wider: w in 0..1 (0 = normal small smile, 1 = ear to ear)
    cx, cy = 256, 330
    half = 60 + w * 200
    depth = 25 + w * 120 * (0.4 + open_)
    top = [(cx + half * (i / 40 - 0.5) * 2, cy - (w * 60) * (1 - ((i / 40 - 0.5) * 2) ** 2) * 0 - (w * 50) * (((i / 40 - 0.5) * 2) ** 2)) for i in range(41)]
    bot = [(x, y + depth * (1 - ((x - cx) / half) ** 2) * (0.25 + open_)) for x, y in top]
    if open_ < 0.05:
        d.line([(x, y + 22 * (1 - ((x - cx) / half) ** 2)) for x, y in top], fill=col, width=int(9 + w * 6), joint='curve')
        return
    poly = top + bot[::-1]
    d.polygon(poly, fill=(40, 0, 0))
    if teeth:
        n = int(8 + w * 14)
        for i in range(n):
            u0, u1 = i / n, (i + 1) / n
            x0, x1 = cx - half + 2 * half * u0, cx - half + 2 * half * u1
            ytop = lambda x: [p for p in top if p[0] >= x][0][1] if x <= top[-1][0] else top[-1][1]
            ybot = lambda x: [p for p in bot if p[0] >= x][0][1] if x <= bot[-1][0] else bot[-1][1]
            xm = (x0 + x1) / 2
            g = (ybot(xm) - ytop(xm))
            d.polygon([(x0, ytop(x0)), (x1, ytop(x1)), (xm, ytop(xm) + g * 0.55)], fill=(245, 240, 225))
            d.polygon([(x0, ybot(x0)), (x1, ybot(x1)), (xm, ybot(xm) - g * 0.5)], fill=(235, 228, 210))
    d.line(poly + [poly[0]], fill=col, width=7, joint='curve')
def eyes(d, mode, k=0.0):
    for sx in (-1, 1):
        cx = 256 + sx * 85; cy = 205
        if mode == 'shut':
            d.arc([cx - 45, cy - 20, cx + 45, cy + 25], 20, 160, fill=(15, 10, 10), width=9)
        elif mode == 'scary':
            r = 46 + k * 14
            d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=(250, 250, 245), outline=(15, 0, 0), width=7)
            rnd = random.Random(sx)
            for _ in range(int(6 + k * 10)):
                a = rnd.uniform(0, 6.28); x, y = cx + math.cos(a) * r * 0.95, cy + math.sin(a) * r * 0.75
                pts = [(x, y)]
                for j in range(4):
                    x += (cx - x) * 0.2 + rnd.uniform(-6, 6); y += (cy - y) * 0.2 + rnd.uniform(-6, 6); pts.append((x, y))
                d.line(pts, fill=(200, 10, 10), width=3)
            pr = max(3, 9 - k * 6)
            d.ellipse([cx - pr, cy - pr, cx + pr, cy + pr], fill=(0, 0, 0))
            d.line([(cx - sx * 10 - 55, cy - r * 0.8 - 30 + 0), (cx + sx * 0 + 40 * 1, cy - r * 0.8 + 5)] if sx < 0 else [(cx - 40, cy - r * 0.8 + 5), (cx + 55, cy - r * 0.8 - 30)], fill=(15, 0, 0), width=14)
        else:
            d.ellipse([cx - 40, cy - 34, cx + 40, cy + 34], outline=(15, 10, 10), width=9)
            d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=(15, 10, 10))
def face(name, em, w, open_, k=0.0, blood=False):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if blood:
        rnd = random.Random(7)
        for _ in range(int(10 * k)):
            x = rnd.uniform(60, 450); y = rnd.uniform(60, 460); pts = [(x, y)]
            for j in range(6): x += rnd.uniform(-25, 25); y += rnd.uniform(5, 30); pts.append((x, y))
            d.line(pts, fill=(150, 0, 0, 220), width=rnd.randint(3, 6))
    eyes(d, em, k); grin(d, w, open_)
    im.save(f'{F}/{name}.png')
FACES = {}
for i, w in enumerate([0.0, 0.2, 0.4, 0.6, 0.8, 1.0]):
    face(f'leo_sg{i}', 'shut', w, 0.0 if i < 2 else (i - 1) * 0.12)
for i, (w, k) in enumerate([(0.3, 0.0), (0.55, 0.4), (0.8, 0.7), (1.0, 1.0)]):
    face(f'leo_mg{i}', 'scary', w, 0.25 + i * 0.15, k, blood=i > 0)
face('leo_beast', 'scary', 1.0, 0.85, 1.0, True)
face('leo_curl', 'open', 0.08, 0.0)
# grey veined body for the beast
src = 'public/rb/avatars/kai'; dst = 'public/rb/avatars/leo_beast'
shutil.copytree(src, dst, dirs_exist_ok=True)
a = np.array(Image.open(f'{src}/body.png').convert('RGBA')).astype(float)
skin = (abs(a[..., 0] - 139) < 25) & (abs(a[..., 1] - 90) < 25) & (abs(a[..., 2] - 60) < 25)
a[skin, :3] = [120, 122, 128]
a[~skin, :3] *= 0.45
im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); rnd = random.Random(3)
for _ in range(260):
    x = rnd.uniform(0, 2048); y = rnd.uniform(0, 1024); pts = [(x, y)]
    for j in range(8): x += rnd.uniform(-30, 30); y += rnd.uniform(-30, 30); pts.append((x, y))
    d.line(pts, fill=(140 + rnd.randint(0, 60), 0, 0, 255), width=rnd.randint(3, 9))
im.save(f'{dst}/body.png')
j = json.load(open(f'{dst}/avatar.json')); j['name'] = 'leo_beast'; json.dump(j, open(f'{dst}/avatar.json', 'w'))
# skin of the head
fa = np.array(Image.open(f'{src}/face.png').convert('RGBA')).astype(float) if os.path.exists(f'{src}/face.png') else None
print('ok')
