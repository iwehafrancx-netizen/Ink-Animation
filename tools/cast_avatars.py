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

# ---- our own faces (drawn here): Nia (eyes lower so her fringe never hides them), Mrs. Bell (old: wrinkles, grey brows)
def face(name, fn):
    S = 4; im = Image.new('RGBA', (512 * S, 512 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fn(d, S); im.resize((512, 512), Image.LANCZOS).save(f'public/rb/faces4/{name}.png')
def nia_face(d, S):
    k = lambda *v: [x * S for x in v]
    for cx in (190, 322):
        d.ellipse(k(cx - 34, 215, cx + 34, 300), fill=(35, 22, 20, 255))                  # big eyes
        d.ellipse(k(cx - 22, 228, cx + 22, 285), fill=(95, 55, 35, 255))                  # brown iris
        d.ellipse(k(cx - 12, 232, cx + 2, 248), fill=(255, 255, 255, 255))               # shine
        d.ellipse(k(cx + 6, 262, cx + 14, 270), fill=(255, 255, 255, 230))
        sgn = -1 if cx < 256 else 1
        for j in range(3):                                                                 # lashes
            x0 = cx + sgn * (18 + j * 9); d.line(k(x0, 222 - j * 2, x0 + sgn * 16, 205 - j * 4), fill=(25, 15, 15, 255), width=5 * S)
        d.arc(k(cx - 34, 210, cx + 34, 300), 200, 340, fill=(25, 15, 15, 255), width=6 * S)
        d.arc(k(cx - 30, 175, cx + 30, 205), 200, 340, fill=(80, 45, 30, 255), width=6 * S)   # brows
    for cx in (160, 352): d.ellipse(k(cx - 32, 318, cx + 32, 350), fill=(245, 120, 140, 120))  # blush
    d.chord(k(222, 318, 290, 368), 0, 180, fill=(200, 70, 90, 255))                           # smile
    d.chord(k(232, 320, 280, 340), 0, 180, fill=(255, 255, 255, 255))
def bell_face(d, S):
    k = lambda *v: [x * S for x in v]
    ln = (95, 70, 60, 255)
    for cx in (195, 317):
        d.ellipse(k(cx - 15, 240, cx + 15, 272), fill=(30, 25, 25, 255))                  # small kind eyes
        d.ellipse(k(cx - 6, 245, cx + 1, 252), fill=(255, 255, 255, 255))
        d.arc(k(cx - 26, 228, cx + 26, 262), 200, 340, fill=ln, width=4 * S)               # heavy lids
        d.arc(k(cx - 28, 262, cx + 28, 292), 20, 160, fill=ln, width=3 * S)                # bags under eyes
        sgn = -1 if cx < 256 else 1
        for j in range(3):                                                                  # crow's feet
            d.line(k(cx + sgn * 32, 250 + (j - 1) * 4, cx + sgn * 52, 240 + (j - 1) * 14), fill=ln, width=3 * S)
        d.line(k(cx - 30, 212 + (6 if sgn < 0 else 0), cx + 30, 212 + (0 if sgn < 0 else 6)), fill=(210, 210, 214, 255), width=9 * S)  # grey brows
    for y in (160, 178, 196): d.arc(k(190, y - 10, 322, y + 14), 200, 340, fill=ln, width=3 * S)  # forehead lines
    d.arc(k(150, 280, 230, 380), 100, 200, fill=ln, width=4 * S); d.arc(k(282, 280, 362, 380), 340, 80, fill=ln, width=4 * S)  # smile lines
    d.arc(k(225, 330, 287, 372), 20, 160, fill=(120, 60, 60, 255), width=6 * S)           # thin gentle smile
    d.line(k(236, 392, 276, 392), fill=ln, width=3 * S)                                    # chin line
face('c_nia_face', nia_face); face('c_bell_face', bell_face)
j = json.load(open(f'{A}/c_bell/avatar.json')); j['height'] = 0.95; json.dump(j, open(f'{A}/c_bell/avatar.json', 'w'))
ff = 'src/episodes/underbed/facefiles.json'; m = json.load(open(ff)); m['c_nia_face'] = 'c_nia_face'; m['c_bell_face'] = 'c_bell_face'; json.dump(m, open(ff, 'w'), indent=1)
print('faces ok')

# ---- Mrs. Bell's own hair: neat grey hair combed back (no fringe, face fully showing) with a round bun at the back
def sphere(c, r, sc=(1, 1, 1), keep=lambda p: True, nu=48, nv=32):
    V, N, U, Fc, idx = [], [], [], [], {}
    for i in range(nv + 1):
        th = np.pi * i / nv
        for k in range(nu + 1):
            ph = 2 * np.pi * k / nu
            n = np.array([np.sin(th) * np.sin(ph), np.cos(th), np.sin(th) * np.cos(ph)])
            idx[(i, k)] = len(V); V.append(list(np.array(c) + r * n * sc)); N.append(list(n)); U.append([k / nu * 4 % 1, i / nv])
    for i in range(nv):
        for k in range(nu):
            a, b, c2, d2 = idx[(i, k)], idx[(i + 1, k)], idx[(i + 1, k + 1)], idx[(i, k + 1)]
            if all(keep(np.array(V[q])) for q in (a, b, c2, d2)): Fc += [[a, b, c2], [a, c2, d2]]
    return V, N, U, Fc
def hair_keep(p):  # cap: whole top and back, stops at a hairline above the eyes at the front, at the ears on the sides
    return p[1] > 0.12 or (p[2] > 0.05 and p[1] > -0.45) or (abs(p[0]) > 0.45 and p[1] > -0.05 and p[2] > -0.25)
V1, N1, U1, F1 = sphere((0, 0.06, 0.02), 0.8, (1.03, 0.98, 1.03), hair_keep)
V2, N2, U2, F2 = sphere((0, 0.55, 0.62), 0.28, (1, 1, 1))
o = len(V1); hair = {'id': 1, 'name': 'Old lady bun (our own)', 'part': 'Head', 'texture': 'acc_bellhair.png', 'tint': [1.0, 1.0, 1.0],
       'verts': [[round(x, 5) for x in v] for v in V1 + V2], 'normals': [[round(x, 4) for x in n] for n in N1 + N2], 'uvs': U1 + U2,
       'faces': F1 + [[a + o, b + o, c + o] for a, b, c in F2]}
t = np.zeros((128, 128, 4), np.uint8); t[..., 3] = 255
base = 160 + 12 * np.sin(np.arange(128) / 1.7)[None, :] - 25 * (np.arange(128)[:, None] < 14) + rng.normal(0, 8, (128, 128))
t[..., 0] = np.clip(base, 0, 255); t[..., 1] = np.clip(base, 0, 255); t[..., 2] = np.clip(base + 6, 0, 255)
Image.fromarray(t, 'RGBA').save(f'{A}/c_bell/acc_bellhair.png')
j = json.load(open(f'{A}/c_bell/avatar.json'))
j['accessories'] = [a for a in j['accessories'] if 'buns' not in a['name']] + [hair]
json.dump(j, open(f'{A}/c_bell/avatar.json', 'w'))
print('hair ok')

# ---- EXTRAS (Dec 20 2026): random people for scenes. Own outfits, painted from scratch like the main cast.
def solid(c, k=0.05, w=0): return fabric(c, k, w)
def stripe_h(c1, c2, p=30):
    a = fabric(c1, 0.04); m = (xx // p) % 2 == 0; a[m] = fabric(c2, 0.04)[m]; return a
def plaid(c1, c2):
    a = fabric(c1, 0.05); m = ((xx // 36) % 3 == 0) | ((yy // 36) % 3 == 0); a[m] = (np.array(c2) * (1 + 0.04 * NOISE[m][:, None])); return a
EXTRAS = [  # name, base, shirt, pants, shoes, hair
    ('e_maya', 'nora', stripe_h((250, 250, 245), (230, 70, 70), 26), solid((40, 50, 90), 0.08, 0.05), flat((240, 240, 240)), (25, 18, 15)),
    ('e_leo', 'ben', solid((240, 190, 40), 0.05), solid((60, 75, 110), 0.08, 0.05), flat((230, 230, 230)), (70, 45, 25)),
    ('e_kofi', 'remy', plaid((40, 110, 170), (230, 230, 235)), solid((30, 30, 34), 0.06), flat((200, 40, 40)), (20, 18, 18)),
    ('e_zara', 'zoe', solid((120, 200, 190), 0.05), solid((240, 238, 230), 0.05), flat((250, 250, 250)), (60, 30, 20)),
    ('e_sam', 'theo', solid((150, 40, 40), 0.06, 0.03), solid((90, 110, 70), 0.07, 0.04), flat((70, 50, 35)), (30, 25, 20)),
    ('e_ivy', 'tess', plaid((240, 200, 210), (190, 90, 120)), solid((50, 50, 58), 0.06), flat((30, 30, 30)), (230, 200, 120)),
    ('e_omar', 'gary', solid((70, 80, 90), 0.05, 0.03), solid((45, 45, 50), 0.06, 0.04), flat((20, 20, 20)), (25, 22, 20)),
    ('e_lucy', 'skye', solid((250, 160, 60), 0.05), solid((100, 140, 200), 0.08, 0.06), flat((250, 250, 250)), (180, 90, 40)),
    ('e_mr_park', 'dad', plaid((235, 235, 240), (120, 150, 200)), solid((110, 95, 75), 0.06, 0.04), flat((60, 40, 30)), (40, 40, 45)),
    ('e_mrs_ade', 'rosa', solid((40, 140, 90), 0.05), solid((40, 140, 90), 0.05), flat((180, 140, 60)), (20, 15, 15)),
    ('e_coach', 'doug', solid((200, 30, 40), 0.05, 0.03), solid((30, 30, 80), 0.05), flat((245, 245, 245)), (60, 50, 40)),
    ('e_nurse', 'mia', solid((120, 190, 230), 0.04), solid((120, 190, 230), 0.04), flat((250, 250, 250)), (90, 55, 30)),
]
def dress0(base, name, shirt, pants, shoes, hair):  # extras: no shading kept at all, so nothing of the old clothes shows
    b = load(base)
    b = paint(b, SHIRT, seams(shirt, SHIRT), 0.0); b = paint(b, PANTS, seams(pants, PANTS), 0.0); b = paint(b, FEET, shoes, 0.0)
    b = paint(b, HANDS, flat(skin(base)), 0.0)
    copy(base, name); save(b, name); acc_tint(name, hair)
for n, base, sh, pa, shoes, hair in EXTRAS: dress0(base, n, sh, pa, shoes, hair)
print('extras ok')
