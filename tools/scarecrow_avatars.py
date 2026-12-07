"""Scarecrow episode avatars: copies of existing avatars with recoloured clothes (shading kept).
grandad (dad + blue check shirt + grey hair + fogg's moustache), doug (pizza_guy + green check), speed_crow (speed_mon +
red/black lumberjack check), speed_shirt (white Ronaldo 7), speed_messi (blue/white stripes 10), leo_shirt (kai in the 7 shirt),
postman (fogg, blue), bride (lily in white), footy (dex in a red kit)."""
import json, shutil, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
A = 'public/rb/avatars'
def load(n): return np.asarray(Image.open(f'{A}/{n}/body.png').convert('RGBA')).astype(float)
def copy(src, dst):
    if os.path.exists(f'{A}/{dst}'): shutil.rmtree(f'{A}/{dst}')
    shutil.copytree(f'{A}/{src}', f'{A}/{dst}')
    j = json.load(open(f'{A}/{dst}/avatar.json')); j['name'] = dst; json.dump(j, open(f'{A}/{dst}/avatar.json', 'w'))
def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    return mx, (mx - mn) / (mx + 1e-6)
H, W = 1024, 2048
yy, xx = np.mgrid[0:H, 0:W]
SHIRT = (xx < 1190) & (yy < 640) | ((yy >= 640) & (yy < 940) & (xx < 680)) | ((yy >= 640) & (yy < 800) & (xx > 1790) & (xx < 1960))
PANTS = (xx >= 1190) & (xx < 1990) & (yy < 640) | ((yy >= 640) & (yy < 800) & (xx >= 940) & (xx < 1520))
def check(c1, c2, c3, p=56, w=18):
    """flannel check: base c1, bands c2 both ways (crossing darker), thin c3 lines"""
    a = np.zeros((H, W, 3)) + c1
    bx = (xx % p) < w; by = (yy % p) < w
    a[bx | by] = c2
    a[bx & by] = np.array(c2) * 0.55
    thin = ((xx + p // 2) % p < 3) | ((yy + p // 2) % p < 3)
    a[thin] = c3
    return a
def stripes(c1, c2, p=80):
    a = np.zeros((H, W, 3)) + c1
    a[(xx % p) < p // 2] = c2
    return a
def paint(arr, mask, pat, keep_shade=0.85):
    lum = arr[..., :3].mean(-1)
    m = lum[mask].mean() if mask.any() else 128
    sh = np.clip((lum / (m + 1e-6)) * keep_shade + (1 - keep_shade), 0.55, 1.35)
    out = arr.copy()
    out[..., :3][mask] = np.clip(pat[mask] * sh[mask][:, None], 0, 255)
    return out
def save(arr, n): Image.fromarray(arr.astype(np.uint8), 'RGBA').save(f'{A}/{n}/body.png')
def number(arr, txt, col, box):
    im = Image.fromarray(arr.astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(im)
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', box[3] - box[1])
    except Exception: f = ImageFont.load_default()
    d.text(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), txt, fill=col, font=f, anchor='mm')
    return np.asarray(im).astype(float)
def acc_tint(n, rgb, idx=None):
    j = json.load(open(f'{A}/{n}/avatar.json'))
    for i, a in enumerate(j['accessories']):
        if idx is not None and i not in idx: continue
        p = f"{A}/{n}/{a.get('tex') or a.get('texture')}"
        im = np.asarray(Image.open(p).convert('RGBA')).astype(float)
        l = im[..., :3].mean(-1, keepdims=True) / 255
        im[..., :3] = np.clip(l * 1.5 * np.array(rgb), 0, 255)
        Image.fromarray(im.astype(np.uint8), 'RGBA').save(p)

# ---- speed_crow: red/black lumberjack check (the 7 painted over too)
b = load('speed_mon'); v, s = hsv(b[..., :3])
red = SHIRT & (((b[..., 0] > 90) & (b[..., 0] > b[..., 1] * 1.6)) | ((v > 200) & (s < 0.15)))
copy('speed_mon', 'speed_crow'); save(paint(b, red, check((178, 34, 30), (40, 22, 22), (230, 190, 90), 64, 22)), 'speed_crow')
# ---- speed_shirt: white Real Madrid style shirt, black 7 ; speed_messi: blue/white stripes, black 10
white = paint(b, red, np.zeros((H, W, 3)) + (245, 245, 242), 0.5)
copy('speed_mon', 'speed_shirt'); save(number(white, '7', (25, 25, 30, 255), (150, 160, 400, 440)), 'speed_shirt')
messi = paint(b, red, stripes((120, 190, 235), (248, 248, 248), 90), 0.5)
copy('speed_mon', 'speed_messi'); save(number(messi, '10', (25, 25, 30, 255), (120, 160, 420, 440)), 'speed_messi')
# ---- grandad: dad + blue check shirt, brown work trousers, grey hair, fogg's moustache (grey)
b = load('dad'); v, s = hsv(b[..., :3])
shirt = SHIRT & (s < 0.12) & (v > 120)
pants = PANTS & (s < 0.35) & (v < 140) & (b[..., 2] >= b[..., 0])
b2 = paint(b, shirt, check((70, 105, 160), (225, 228, 235), (30, 40, 70), 50, 16))
b2 = paint(b2, pants, np.zeros((H, W, 3)) + (112, 86, 58), 0.9)
copy('dad', 'grandad'); save(b2, 'grandad')
j = json.load(open(f'{A}/grandad/avatar.json')); jf = json.load(open(f'{A}/fogg/avatar.json'))
must = [a for a in jf['accessories'] if 'mustache' in a.get('name', '')]
for a in must: shutil.copy(f"{A}/fogg/{a.get('tex') or a.get('texture')}", f'{A}/grandad/')
j['accessories'] += must; j['height'] = 1.2; json.dump(j, open(f'{A}/grandad/avatar.json', 'w'))
acc_tint('grandad', (205, 205, 210))
# ---- doug: pizza_guy + green check shirt, blue jeans
b = load('pizza_guy'); v, s = hsv(b[..., :3])
shirt = SHIRT & (b[..., 0] > 120) & (b[..., 0] > b[..., 1] * 1.8)
pants = PANTS & (v < 60)
b2 = paint(b, shirt, check((50, 120, 55), (225, 222, 200), (20, 50, 25), 56, 18))
b2 = paint(b2, pants, np.zeros((H, W, 3)) + (52, 72, 110), 0.6)
copy('pizza_guy', 'doug'); save(b2, 'doug')
jd = json.load(open(f'{A}/doug/avatar.json')); jd['accessories'] = [x for x in jd['accessories'] if 'Cap' not in x.get('name', '')]; json.dump(jd, open(f'{A}/doug/avatar.json', 'w'))  # bald under the cowboy hat
# ---- leo_shirt: Leo (kai) in Grandad's white 7 shirt
b = load('kai'); v, s = hsv(b[..., :3])
yel = SHIRT & (b[..., 0] > 150) & (b[..., 1] > 110) & (b[..., 2] < 90)
copy('kai', 'leo_shirt'); save(number(paint(b, yel, np.zeros((H, W, 3)) + (246, 246, 243), 0.5), '7', (25, 25, 30, 255), (150, 160, 400, 440)), 'leo_shirt')
print('ok')

def skin_of(b):
    strip = b[820:980, 600:2000, :3].reshape(-1, 3)
    vals, counts = np.unique((strip // 8).astype(int), axis=0, return_counts=True)
    return vals[counts.argmax()] * 8 + 4
def not_skin(b, tol=40):
    sk = skin_of(b)
    return np.abs(b[..., :3] - sk).sum(-1) > tol
# ---- bride: mia all in white ; footy: dex in a red kit with white shorts
b = load('mia'); ns = not_skin(b)
b2 = paint(b, SHIRT & ns, np.zeros((H, W, 3)) + (248, 246, 242), 0.4); b2 = paint(b2, PANTS & ns, np.zeros((H, W, 3)) + (246, 244, 240), 0.4)
copy('mia', 'bride'); save(b2, 'bride')
b = load('dex'); ns = not_skin(b)
b2 = paint(b, SHIRT & ns, np.zeros((H, W, 3)) + (200, 30, 40), 0.6); b2 = paint(b2, PANTS & ns, np.zeros((H, W, 3)) + (245, 245, 245), 0.5)
b2[(PANTS) & (yy > 420) & (yy < 600) & ns] = (230, 200, 60, 255)  # shin pads
copy('dex', 'footy'); save(number(b2, '9', (250, 250, 250, 255), (150, 160, 400, 440)), 'footy')
# ---- IShowSpeed scarecrow wearing Leo's white trainers (bottom of each leg)
b = load('speed_crow')
feet = (xx >= 1190) & (xx < 1990) & (yy >= 545) & (yy < 640)
tr = np.zeros((H, W, 3)) + (240, 240, 236); tr[(yy % 24 < 5) & feet] = (200, 40, 40)
sole = (yy >= 800) & (yy < 820) & (xx >= 940) & (xx < 1520)
b2 = paint(b, feet, tr, 0.3); b2[sole] = (180, 180, 176, 255)
copy('speed_crow', 'speed_crow_tr'); save(b2, 'speed_crow_tr')
print('ok2')

for n in ['speed_crow', 'speed_crow_tr', 'speed_shirt', 'speed_messi']:
    p = f'{A}/{n}/avatar.json'; j = json.load(open(p)); j['accessories'] = []; json.dump(j, open(p, 'w'))  # straw hair under the hat instead
