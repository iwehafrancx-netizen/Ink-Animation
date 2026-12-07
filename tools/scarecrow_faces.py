"""Scarecrow faces (512x512, transparent where the skin shows) into public/rb/faces4:
crow_* = IShowSpeed the scarecrow (stitched ear-to-ear mouth, straw between the stitches, eyes that glow like headlights at night)
sack_* = a person turned into a scarecrow (burlap patch over the face, stitched mouth, their own eyes still alive)."""
import math, random
from PIL import Image, ImageDraw, ImageFilter
O = 'public/rb/faces4'
S = 4  # supersample
def new(): return Image.new('RGBA', (512 * S, 512 * S), (0, 0, 0, 0))
def P(x, y): return (x * S, y * S)
def fin(im, name):
    im.resize((512, 512), Image.LANCZOS).save(f'{O}/{name}.png'); print(name)
def mouth_curve(n=40, w=230, y0=300, sag=70):
    return [(256 + (i / n * 2 - 1) * w, y0 + sag * (1 - (i / n * 2 - 1) ** 2) - 30 * abs(i / n * 2 - 1) ** 3) for i in range(n + 1)]
def stitched(d, pts, col=(30, 18, 12, 255), w=9, cross=True):
    d.line([P(*p) for p in pts], fill=col, width=w * S, joint='curve')
    if cross:
        for i in range(2, len(pts) - 2, 3):
            x, y = pts[i]; x2, y2 = pts[i + 1]; a = math.atan2(y2 - y, x2 - x) + math.pi / 2
            dx, dy = math.cos(a) * 20, math.sin(a) * 20
            d.line([P(x - dx, y - dy), P(x + dx, y + dy)], fill=col, width=7 * S)
def straw(d, x, y, ang, n=5, L=55, seed=1):
    r = random.Random(seed)
    for k in range(n):
        a = ang + r.uniform(-0.5, 0.5); l = L * r.uniform(0.6, 1.2)
        d.line([P(x, y), P(x + math.cos(a) * l, y + math.sin(a) * l)], fill=(226, 190, 90, 255), width=6 * S)
        d.line([P(x, y), P(x + math.cos(a) * l * 0.8, y + math.sin(a) * l * 0.8)], fill=(250, 220, 120, 255), width=2 * S)
def glow_eyes(im, size=58, look=0.0, col=(255, 236, 140), squint=0.0):
    g = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    for cx in (165, 347):
        d.ellipse([P(cx - size * 1.6, 175 - size * 1.6), P(cx + size * 1.6, 175 + size * 1.6)], fill=(255, 200, 60, 110))
    g = g.filter(ImageFilter.GaussianBlur(26 * S)); im.alpha_composite(g); d = ImageDraw.Draw(im)
    for cx in (165, 347):
        h = size * (1 - squint)
        d.ellipse([P(cx - size - 8, 175 - h - 8), P(cx + size + 8, 175 + h + 8)], fill=(20, 10, 5, 255))
        d.ellipse([P(cx - size, 175 - h), P(cx + size, 175 + h)], fill=col + (255,))
        d.ellipse([P(cx - size * 0.55 + look * 20, 175 - h * 0.55), P(cx + size * 0.55 + look * 20, 175 + h * 0.55)], fill=(255, 255, 240, 255))
        if squint > 0:
            d.polygon([P(cx - size - 12, 175 - h - 10), P(cx + size + 12, 175 - h - 10), P(cx + size + 12, 175 - h + 14 + squint * 30), P(cx - size - 12, 175 - h + 4)], fill=(60, 36, 22, 255))
def button_eyes(d, look=0.0):
    for cx in (165, 347):
        x = cx + look * 16
        d.ellipse([P(x - 40, 135), P(x + 40, 215)], fill=(18, 14, 12, 255))
        d.ellipse([P(x - 28, 147), P(x + 28, 203)], fill=(40, 34, 30, 255))
        for hx, hy in ((-10, -10), (10, -10), (-10, 10), (10, 10)):
            d.ellipse([P(x + hx - 5, 175 + hy - 5), P(x + hx + 5, 175 + hy + 5)], fill=(10, 8, 6, 255))
        d.line([P(x - 26, 175 - 26), P(x + 26, 175 + 26)], fill=(180, 150, 110, 255), width=3 * S)
        d.line([P(x + 26, 175 - 26), P(x - 26, 175 + 26)], fill=(180, 150, 110, 255), width=3 * S)
def teeth_grin(d, open_=1.0):
    top = mouth_curve(40, 240, 280, 40)
    bot = [(x, y + (70 + 40 * (1 - ((x - 256) / 240) ** 2)) * open_) for x, y in top]
    d.polygon([P(*p) for p in top + bot[::-1]], fill=(40, 6, 6, 255))
    n = 13
    for i in range(n):
        x0 = 256 - 215 + i * (430 / n); x1 = x0 + 430 / n
        ty = 280 + 40 * (1 - ((x0 + x1) / 2 - 256) ** 2 / 240 ** 2) - 3
        d.polygon([P(x0, ty), P(x1, ty), P((x0 + x1) / 2, ty + 42 * open_)], fill=(240, 228, 196, 255))
        by = ty + (70 + 40 * (1 - ((x0 + x1) / 2 - 256) ** 2 / 240 ** 2)) * open_
        d.polygon([P(x0, by), P(x1, by), P((x0 + x1) / 2, by - 36 * open_)], fill=(232, 220, 186, 255))
    stitched(d, top, w=8, cross=False); stitched(d, bot, w=8, cross=False)
    for i, (x, y) in enumerate(top[4:-4:6]):
        straw(d, x, y + 30, math.pi / 2 + (x - 256) / 400, 2, 40, i)
def crow(name, eyes='button', look=0.0, mouth='stitch', squint=0.0, col=(255, 236, 140)):
    im = new(); d = ImageDraw.Draw(im)
    if eyes == 'glow': glow_eyes(im, look=look, squint=squint, col=col); d = ImageDraw.Draw(im)
    elif eyes == 'happy':
        glow_eyes(im, size=72, col=(255, 246, 200)); d = ImageDraw.Draw(im)
        for cx in (165, 347):
            d.ellipse([P(cx - 28, 140), P(cx + 4, 172)], fill=(255, 255, 255, 255)); d.ellipse([P(cx + 14, 182), P(cx + 30, 198)], fill=(255, 255, 255, 255))
    elif eyes == 'closed':
        for cx in (165, 347): d.arc([P(cx - 50, 150), P(cx + 50, 220)], 200, 340, fill=(20, 12, 8, 255), width=12 * S)
    else: button_eyes(d, look)
    if mouth == 'stitch':
        pts = mouth_curve(); stitched(d, pts)
        straw(d, pts[0][0] + 6, pts[0][1], math.pi * 1.05, 5, 60, 3); straw(d, pts[-1][0] - 6, pts[-1][1], -0.05, 5, 60, 4)
        for i, (x, y) in enumerate(pts[6:-6:7]): straw(d, x, y + 4, math.pi / 2, 2, 30, 10 + i)
    elif mouth == 'grin': teeth_grin(d, 1.0)
    elif mouth == 'smile':
        pts = mouth_curve(30, 120, 300, 40); stitched(d, pts)
    elif mouth == 'o':
        d.ellipse([P(176, 250), P(336, 430)], fill=(40, 6, 6, 255)); d.ellipse([P(176, 250), P(336, 430)], outline=(30, 18, 12, 255), width=10 * S)
        for i in range(10):
            a = i / 10 * 2 * math.pi; straw(d, 256 + math.cos(a) * 80, 340 + math.sin(a) * 90, a, 1, 26, i)
    elif mouth == 'sniff':
        pts = mouth_curve(40, 210, 300, 30); stitched(d, pts)
        d.ellipse([P(232, 236), P(248, 252)], fill=(20, 10, 6, 255)); d.ellipse([P(264, 236), P(280, 252)], fill=(20, 10, 6, 255))
    fin(im, name)
def burlap(im):
    """a burlap face patch with a weave"""
    pat = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(pat)
    d.rounded_rectangle([P(40, 60), P(472, 470)], 70 * S, fill=(176, 142, 92, 255))
    for i in range(0, 512, 9):
        d.line([P(i, 60), P(i, 470)], fill=(150, 118, 74, 120), width=2 * S); d.line([P(40, i), P(472, i)], fill=(196, 164, 112, 90), width=2 * S)
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).rounded_rectangle([P(40, 60), P(472, 470)], 70 * S, fill=255)
    im.paste(pat, (0, 0), mask)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([P(40, 60), P(472, 470)], 70 * S, outline=(110, 80, 46, 255), width=5 * S)
    for x in range(52, 470, 22): d.line([P(x, 54), P(x + 8, 66)], fill=(90, 60, 36, 255), width=4 * S)
def sack(name, look=0.0, blink=False, fear=False, happy=False):
    im = new(); burlap(im); d = ImageDraw.Draw(im)
    for cx in (165, 347):
        if blink:
            d.line([P(cx - 42, 182), P(cx + 42, 182)], fill=(30, 20, 12, 255), width=10 * S)
        else:
            d.ellipse([P(cx - 44, 140), P(cx + 44, 222)], fill=(250, 248, 240, 255), outline=(30, 20, 12, 255), width=5 * S)
            x = cx + look * 22; r = 18 if fear else 24
            d.ellipse([P(x - r, 181 - r), P(x + r, 181 + r)], fill=(70, 46, 24, 255)); d.ellipse([P(x - r * 0.5, 181 - r * 0.5), P(x + r * 0.5, 181 + r * 0.5)], fill=(10, 8, 6, 255))
            d.ellipse([P(x - 12, 168), P(x - 3, 177)], fill=(255, 255, 255, 255))
    pts = mouth_curve(30, 150 if not happy else 130, 320, 26 if not happy else 46)
    stitched(d, pts)
    straw(d, pts[0][0], pts[0][1], math.pi, 3, 40, 7); straw(d, pts[-1][0], pts[-1][1], 0, 3, 40, 8)
    fin(im, name)
crow('crow_day'); crow('crow_day_l', look=-1); crow('crow_day_r', look=1)
crow('crow_glow', eyes='glow', mouth='grin'); crow('crow_glow_l', eyes='glow', look=-1, mouth='grin'); crow('crow_glow_r', eyes='glow', look=1, mouth='grin')
crow('crow_sniff', eyes='glow', squint=0.45, mouth='sniff'); crow('crow_shut', eyes='glow', mouth='stitch')
crow('crow_happy', eyes='happy', mouth='smile'); crow('crow_siuuu', eyes='closed', mouth='o'); crow('crow_puppy', eyes='happy', mouth='o')
crow('crow_cry', eyes='happy', mouth='smile')
sack('sack'); sack('sack_l', look=-1); sack('sack_r', look=1); sack('sack_blink', blink=True); sack('sack_fear', fear=True); sack('sack_happy', happy=True)
