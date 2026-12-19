"""Our own cast (v2: boys look like boys, realistic fabric, hands showing) (Dec 19 2026, user order). New outfits painted from scratch over a body shape (no one else's clothes):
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
rng = np.random.default_rng(3)
NOISE = rng.normal(0, 1, (H, W))
from scipy.ndimage import gaussian_filter
NOISE = gaussian_filter(NOISE, 1.2) * 0.9 + gaussian_filter(rng.normal(0, 1, (H, W)), 6) * 2.5
HANDS = (((xx >= 392) & (xx < 545)) | ((xx >= 792) & (xx < 945))) & (yy < 640) | ((xx >= 1520) & (xx < 1790) & (yy >= 640) & (yy < 800))
def fabric(c, k=0.05, weave=0):
    a = flat(c) * (1 + k * NOISE)[..., None]
    if weave: a *= (1 + weave * (((xx + yy) % 6 < 3) * 2 - 1))[..., None]
    return a
def seams(a, mask, col_mul=0.7, every=None):
    """dark stitch lines at the edges of each painted panel"""
    from scipy.ndimage import binary_erosion
    edge = mask & ~binary_erosion(mask, iterations=5)
    a = a.copy(); a[edge] *= col_mul
    return a
def skin(n):
    c = json.load(open(f'{A}/{n}/avatar.json'))['parts'].get('Head', {}).get('color', [0.9, 0.75, 0.6])
    return tuple(int(255 * (v ** (1 / 2.2))) for v in c[:3])  # head colour is linear, the texture is sRGB
def dress(base, name, shirt, pants, shoes, hair):
    b = load(base)
    b = paint(b, SHIRT, seams(shirt, SHIRT)); b = paint(b, PANTS, seams(pants, PANTS)); b = paint(b, FEET, shoes, 0.1)
    b = paint(b, HANDS, flat(skin(base)), 0.05)
    copy(base, name); save(b, name); acc_tint(name, hair)
    return b
# ---- Xavi: black/green stripes (thin, many), dark green trousers, black shoes, GREEN hair like the shirt
st = fabric((20, 20, 22), 0.04); st[(xx // 22) % 2 == 0] = fabric((40, 150, 70), 0.04)[(xx // 22) % 2 == 0]
dress('kai', 'c_xavi', st, fabric((22, 70, 40), 0.06, 0.03), flat((18, 18, 20)), (40, 150, 70))
# ---- Remy (boy): navy hoodie, white drawstrings, kangaroo pocket; beige chinos; white trainers; sandy hair
hd = fabric((32, 48, 92), 0.06, 0.02)
hd[(xx > 545) & (xx < 590) & (yy < 640)] *= 0.75; hd[(xx > 945) & (xx < 990) & (yy < 640)] *= 0.75   # ribbed cuffs
hd[(xx > 300) & (xx < 380) & (yy > 140) & (yy < 520)] *= 0.82                                    # front pocket
hd[(xx > 40) & (xx < 120) & (yy > 230) & (yy < 250)] = (235, 235, 230); hd[(xx > 40) & (xx < 120) & (yy > 390) & (yy < 410)] = (235, 235, 230)
dress('jax', 'c_remy', hd, fabric((196, 170, 128), 0.05, 0.03), flat((242, 242, 238)), (150, 105, 60))
# ---- Nia: rose pink blouse with small white dots and a white collar; light denim jeans; white shoes; long chestnut hair
bl = fabric((236, 140, 170), 0.04)
dots = ((xx % 40 - 20) ** 2 + (yy % 40 - 20) ** 2) < 16; bl[dots] = (250, 245, 245)
bl[(xx < 60) & (yy < 640) & (xx < 380)] = (252, 250, 248)
jn = fabric((120, 160, 210), 0.08, 0.06)
dress('lily', 'c_nia', bl, jn, flat((250, 250, 250)), (120, 60, 35))
# ---- Duke (boy, bully): black leather jacket (shiny noise, silver zip), grey tee in the middle; dark ripped jeans; red trainers; black hair
jk = fabric((26, 26, 30), 0.12)
jk[(xx > 120) & (xx < 260) & (yy > 140) & (yy < 520)] = fabric((120, 120, 125), 0.05)[(xx > 120) & (xx < 260) & (yy > 140) & (yy < 520)]
jk[(yy > 186) & (yy < 194) & (xx < 380)] = (190, 190, 195)
dj = fabric((34, 40, 58), 0.09, 0.06)
for x0, y0 in [(1300, 300), (1700, 380)]:
    dj[(xx > x0) & (xx < x0 + 60) & (yy > y0) & (yy < y0 + 22)] = (200, 200, 205)
dress('milo', 'c_duke', jk, dj, flat((200, 30, 35)), (22, 20, 20))
# ---- Mrs. Bell (old woman): cable-knit plum cardigan with gold buttons over a cream blouse; long tweed brown skirt; brown shoes; white-grey hair
cg = fabric((112, 42, 86), 0.05); cg *= (1 + 0.08 * np.sin(xx / 6.0) * (np.sin(yy / 30.0) > 0))[..., None]
cg[(xx > 300) & (xx < 360) & (yy < 640)] = (240, 230, 205)
tw = fabric((110, 78, 52), 0.1, 0.08)
tw[((xx // 40) % 4 == 0) | ((yy // 40) % 4 == 0)] *= 0.85
b = dress('grandma', 'c_bell', cg, tw, flat((90, 60, 40)), (225, 225, 228))
b = draw(b, lambda d: [d.ellipse([388 - 14, y - 14, 388 + 14, y + 14], fill=(225, 180, 60, 255)) for y in (170, 290, 410, 530)])
save(b, 'c_bell')
print('ok')
