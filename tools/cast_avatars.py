"""Our own cast (Dec 19 2026, user order). New outfits painted from scratch over a body shape (no one else's clothes):
xavi  (narrator): black + green striped long sleeve, dark green trousers, black shoes
remy  (best friend): orange hoodie with a white chest band and drawstrings, grey cargo trousers
nia   (the girl Xavi likes): lavender long sleeve with a white collar and a small yellow star, light blue jeans
duke  (the bully): black jacket with red sleeves and a white D on the back, dark navy jeans
bell  (Mrs. Bell, old woman): plum cardigan with gold buttons over a cream blouse, long brown skirt, grey hair
Outputs public/rb/avatars/c_<name>."""
import json, shutil, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, 'tools')
A = 'public/rb/avatars'
H, W = 1024, 2048
yy, xx = np.mgrid[0:H, 0:W]
SHIRT = (xx < 1190) & (yy < 640) | ((yy >= 640) & (yy < 940) & (xx < 680)) | ((yy >= 640) & (yy < 800) & (xx > 1790) & (xx < 1960))
PANTS = (xx >= 1190) & (xx < 1990) & (yy < 640) | ((yy >= 640) & (yy < 800) & (xx >= 940) & (xx < 1520))
FEET = (xx >= 1190) & (xx < 1990) & (yy >= 560) & (yy < 640)
def load(n): return np.asarray(Image.open(f'{A}/{n}/body.png').convert('RGBA')).astype(float)
def copy(src, dst):
    if os.path.exists(f'{A}/{dst}'): shutil.rmtree(f'{A}/{dst}')
    shutil.copytree(f'{A}/{src}', f'{A}/{dst}')
    j = json.load(open(f'{A}/{dst}/avatar.json')); j['name'] = dst; json.dump(j, open(f'{A}/{dst}/avatar.json', 'w'))
def flat(c): return np.zeros((H, W, 3)) + c
def paint(arr, mask, pat, shade=0.07):
    lum = arr[..., :3].mean(-1); m = lum[mask].mean() if mask.any() else 128
    sh = np.clip((lum / (m + 1e-6)) * shade + (1 - shade), 0.75, 1.2)
    out = arr.copy(); out[..., :3][mask] = np.clip(pat[mask] * sh[mask][:, None], 0, 255); out[..., 3][mask] = 255
    return out
def save(arr, n): Image.fromarray(arr.astype(np.uint8), 'RGBA').save(f'{A}/{n}/body.png')
def draw(arr, fn):
    im = Image.fromarray(arr.astype(np.uint8), 'RGBA'); fn(ImageDraw.Draw(im)); return np.asarray(im).astype(float)
def acc_tint(n, rgb):
    j = json.load(open(f'{A}/{n}/avatar.json'))
    for a in j['accessories']:
        p = f"{A}/{n}/{a.get('tex') or a.get('texture')}"
        im = np.asarray(Image.open(p).convert('RGBA')).astype(float)
        l = im[..., :3].mean(-1, keepdims=True) / 255
        im[..., :3] = np.clip(np.array(rgb) * (0.35 + 0.9 * l), 0, 255)
        Image.fromarray(im.astype(np.uint8), 'RGBA').save(p)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
# ---- Xavi
b = load('kai')
st = flat((22, 22, 24)); st[(xx // 46) % 2 == 0] = (40, 150, 70)
b = paint(b, SHIRT, st); b = paint(b, PANTS, flat((22, 70, 40))); b = paint(b, FEET, flat((20, 20, 22)), 0.1)
copy('kai', 'c_xavi'); save(b, 'c_xavi'); acc_tint('c_xavi', (60, 45, 35))
# ---- Remy
b = load('theo')
hd = flat((235, 120, 30)); hd[(yy > 230) & (yy < 290) & (xx < 1190)] = (245, 245, 240)
b = paint(b, SHIRT, hd); b = paint(b, PANTS, flat((105, 108, 112))); b = paint(b, FEET, flat((240, 240, 236)), 0.1)
b = draw(b, lambda d: [d.line([(x, 290), (x, 420)], fill=(245, 245, 240, 255), width=10) for x in (290, 360)])
copy('theo', 'c_remy'); save(b, 'c_remy'); acc_tint('c_remy', (170, 110, 60))
# ---- Nia
b = load('mia')
tp = flat((185, 150, 230)); tp[(yy < 95) & (xx < 1190)] = (250, 250, 248)
b = paint(b, SHIRT, tp); b = paint(b, PANTS, flat((130, 175, 225))); b = paint(b, FEET, flat((250, 250, 250)), 0.1)
def star(d):
    import math
    cx, cy, r = 400, 260, 44
    pts = [(cx + (r if k % 2 == 0 else r * 0.45) * math.sin(k * math.pi / 5), cy - (r if k % 2 == 0 else r * 0.45) * math.cos(k * math.pi / 5)) for k in range(10)]
    d.polygon(pts, fill=(250, 210, 60, 255))
b = draw(b, star)
copy('mia', 'c_nia'); save(b, 'c_nia'); acc_tint('c_nia', (40, 28, 25))
# ---- Duke
b = load('red')
jk = flat((24, 24, 28)); jk[(yy >= 640) | ((xx > 700) & (xx < 1190) & (yy > 100))] = (200, 35, 40)
jk[SHIRT & (xx < 680) & (yy < 640)] = (24, 24, 28)
b = paint(b, SHIRT, jk); b = paint(b, PANTS, flat((30, 38, 70))); b = paint(b, FEET, flat((235, 235, 232)), 0.1)
copy('red', 'c_duke'); save(b, 'c_duke'); acc_tint('c_duke', (25, 25, 28))
# ---- Mrs. Bell
b = load('grandma')
cg = flat((110, 40, 85)); cg[(xx > 300) & (xx < 360) & (yy < 640)] = (240, 230, 205)
b = paint(b, SHIRT, cg); b = paint(b, PANTS, flat((105, 72, 48)))
b = draw(b, lambda d: [d.ellipse([388 - 14, y - 14, 388 + 14, y + 14], fill=(225, 180, 60, 255)) for y in (170, 290, 410, 530)])
copy('grandma', 'c_bell'); save(b, 'c_bell'); acc_tint('c_bell', (200, 200, 205))
print('ok')
