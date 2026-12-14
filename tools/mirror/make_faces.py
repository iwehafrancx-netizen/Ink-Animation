"""The Covered Mirror: the reflection's smile, from a normal face to very, very scary (ref_s0..ref_s8)."""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, 'tools/cheese')
F = 'public/rb/faces4'; S = 512
def grin(d, w, op, n_teeth=None):
    cx, cy = 256, 335
    half = 60 + w * 215
    lift = w * 70  # the corners pull UP the more it smiles
    top = []; bot = []
    for i in range(61):
        u = (i / 60 - 0.5) * 2
        x = cx + half * u
        yt = cy - lift * u * u
        top.append((x, yt)); bot.append((x, yt + (18 + 150 * op) * (1 - u * u) + 6))
    if op < 0.04:
        d.line([(x, y + 20 * (1 - ((x - cx) / half) ** 2)) for x, y in top], fill=(15, 8, 8), width=int(9 + w * 6), joint='curve'); return
    d.polygon(top + bot[::-1], fill=(35, 0, 0))
    n = n_teeth or int(10 + w * 18)
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n
        a, b = top[int(u0 * 60)], top[min(60, int(u1 * 60))]
        c, e = bot[int(u0 * 60)], bot[min(60, int(u1 * 60))]
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); mb = ((c[0] + e[0]) / 2, (c[1] + e[1]) / 2)
        g = mb[1] - m[1]
        d.polygon([a, b, (m[0], m[1] + g * 0.6)], fill=(246, 240, 222))
        d.polygon([c, e, (mb[0], mb[1] - g * 0.55)], fill=(232, 224, 204))
    d.line(top + bot[::-1] + [top[0]], fill=(10, 0, 0), width=7, joint='curve')
def eyes(d, k, hollow=0.0, stare=False):
    rnd = random.Random(5)
    for sx in (-1, 1):
        cx, cy = 256 + sx * 88, 200
        r = 40 + k * 22
        if hollow > 0.5:
            d.ellipse([cx - r, cy - r * 0.85, cx + r, cy + r * 0.85], fill=(5, 0, 0))
            pr = 7
            d.ellipse([cx - pr, cy - pr, cx + pr, cy + pr], fill=(255, 250, 240))
            for j in range(3):  # blood tears
                x = cx + rnd.uniform(-r * 0.6, r * 0.6); y = cy + r * 0.6; pts = [(x, y)]
                for _ in range(6): x += rnd.uniform(-4, 4); y += rnd.uniform(12, 26); pts.append((x, y))
                d.line(pts, fill=(150, 0, 0), width=6)
        else:
            d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=(250, 250, 244), outline=(10, 0, 0), width=7)
            for _ in range(int(k * 14)):
                a = rnd.uniform(0, 6.28); x, y = cx + math.cos(a) * r * 0.95, cy + math.sin(a) * r * 0.75; pts = [(x, y)]
                for j in range(4): x += (cx - x) * 0.22 + rnd.uniform(-6, 6); y += (cy - y) * 0.22 + rnd.uniform(-6, 6); pts.append((x, y))
                d.line(pts, fill=(205, 10, 10), width=3)
            pr = 16 if not stare else max(4, 14 - k * 10)
            d.ellipse([cx - pr, cy - pr, cx + pr, cy + pr], fill=(0, 0, 0))
        if k > 0.15:  # brows slant down = evil
            d.line([(cx - sx * 60, cy - r - 25), (cx + sx * 30, cy - r * 0.55)], fill=(10, 0, 0), width=int(10 + k * 6))
def veins(d, k):
    rnd = random.Random(11)
    for _ in range(int(16 * k)):
        x = rnd.choice([rnd.uniform(20, 120), rnd.uniform(392, 492)]); y = rnd.uniform(40, 470); pts = [(x, y)]
        for j in range(7): x += rnd.uniform(-22, 22); y += rnd.uniform(-20, 28); pts.append((x, y))
        d.line(pts, fill=(140, 0, 0, 235), width=rnd.randint(3, 7))
STAGES = [  # (smile width, open, eye k, hollow, veins)
    (0.00, 0.00, 0.0, 0, 0), (0.15, 0.00, 0.0, 0, 0), (0.32, 0.00, 0.1, 0, 0), (0.45, 0.10, 0.25, 0, 0),
    (0.60, 0.25, 0.45, 0, 0.2), (0.75, 0.40, 0.65, 0, 0.5), (0.90, 0.55, 0.85, 0, 0.8), (1.00, 0.70, 1.0, 1, 1.0), (1.15, 0.85, 1.0, 1, 1.3)]
for i, (w, op, k, h, v) in enumerate(STAGES):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    veins(d, v); eyes(d, k, h, stare=True); grin(d, w, op)
    im.save(f'{F}/ref_s{i}.png')
print('faces ok')
