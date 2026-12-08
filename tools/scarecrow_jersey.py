"""Paint a real-looking football shirt (Grandad's white Real Madrid 2009 style shirt) onto an R6 avatar's body texture.
Every pixel of each body part is mapped back to its 3D spot on the part (UV -> triangle -> position + normal), so the
print lands exactly on the right face: back = RONALDO + big 7, front = small crest, short sleeves (bare forearms).
usage: python3 tools/scarecrow_jersey.py <base avatar> <new avatar> [skin r,g,b]   (run from the repo root)"""
import json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

A = 'public/rb/avatars'
base, dst = sys.argv[1], sys.argv[2]
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
NAVY = (28, 30, 62)
GOLD = (196, 160, 70)
WHITE = np.array((246, 246, 243), float)

if os.path.exists(f'{A}/{dst}'):
    shutil.rmtree(f'{A}/{dst}')
shutil.copytree(f'{A}/{base}', f'{A}/{dst}')
j = json.load(open(f'{A}/{dst}/avatar.json'))
j['name'] = dst
body = np.asarray(Image.open(f'{A}/{dst}/body.png').convert('RGBA')).astype(float)
H, W = body.shape[:2]


def skin_of(b):
    strip = b[820:980, 600:2000, :3].reshape(-1, 3)
    vals, counts = np.unique((strip // 8).astype(int), axis=0, return_counts=True)
    return vals[counts.argmax()] * 8 + 4


SKIN = np.array([float(x) for x in sys.argv[3].split(',')]) if len(sys.argv) > 3 else skin_of(body)

# per-pixel: which part, local position, face normal
part_of = np.full((H, W), '', object)
pos = np.zeros((H, W, 3))
nor = np.zeros((H, W, 3))
for pn, p in j['parts'].items():
    if pn == 'Head':
        continue
    V = np.array(p['verts'], float)
    N = np.array(p['normals'], float)
    U = np.array(p['uvs'], float)
    for f in p['faces']:
        a, b, c = f[:3]
        P = np.array([[U[i][0] * W, U[i][1] * H] for i in (a, b, c)])
        x0, y0 = np.floor(P.min(0)).astype(int)
        x1, y1 = np.ceil(P.max(0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0)
        x1, y1 = min(x1, W - 1), min(y1, H - 1)
        if x1 < x0 or y1 < y0:
            continue
        ys, xs = np.mgrid[y0:y1 + 1, x0:x1 + 1]
        px, py = xs + 0.5, ys + 0.5
        d = (P[1, 1] - P[2, 1]) * (P[0, 0] - P[2, 0]) + (P[2, 0] - P[1, 0]) * (P[0, 1] - P[2, 1])
        if abs(d) < 1e-9:
            continue
        l0 = ((P[1, 1] - P[2, 1]) * (px - P[2, 0]) + (P[2, 0] - P[1, 0]) * (py - P[2, 1])) / d
        l1 = ((P[2, 1] - P[0, 1]) * (px - P[2, 0]) + (P[0, 0] - P[2, 0]) * (py - P[2, 1])) / d
        l2 = 1 - l0 - l1
        m = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02)
        if not m.any():
            continue
        L = np.stack([l0, l1, l2], -1)[m]
        pos[ys[m], xs[m]] = L @ V[[a, b, c]]
        nor[ys[m], xs[m]] = N[[a, b, c]].mean(0)
        part_of[ys[m], xs[m]] = pn

torso = part_of == 'Torso'
arms = (part_of == 'Left Arm') | (part_of == 'Right Arm')
lum = body[..., :3].mean(-1)
noise = np.asarray(Image.effect_noise((W, H), 9).filter(ImageFilter.GaussianBlur(1.2))).astype(float) - 128
fabric = WHITE[None, None, :] + noise[..., None] * 0.08
out = body.copy()
# the shirt: whole torso + sleeves (upper 45% of each arm, measured from the shoulder) in clean white fabric
sleeve = arms & (pos[..., 1] > 0.1)
shirt = torso | sleeve
out[..., :3][shirt] = fabric[shirt]
out[..., 3][shirt] = 255
# a little cloth shading: slightly darker towards the sides and the hem
side = shirt & (np.abs(nor[..., 0]) > 0.5)
out[..., :3][side] *= 0.94
hem = torso & (pos[..., 1] < -0.82)
out[..., :3][hem] *= 0.9
cuff = sleeve & (pos[..., 1] < 0.22)
out[..., :3][cuff] = (NAVY[0], NAVY[1], NAVY[2])
# bare forearms + hands in the avatar's skin colour
fore = arms & ~sleeve
out[..., :3][fore] = SKIN * (0.9 + 0.1 * (lum[fore] / max(lum[fore].mean(), 1)))[:, None] if fore.any() else 0
out[..., 3][fore] = 255
# collar: a navy band round the top edge of the torso (top face ring + top rim of front/back)
top = torso & (nor[..., 1] > 0.5) & (np.abs(pos[..., 0]) < 0.55) & (np.abs(pos[..., 2]) < 0.42)
out[..., :3][top] = (60, 58, 70)
collar = torso & (np.abs(nor[..., 2]) > 0.5) & (pos[..., 1] > 0.8) & (np.abs(pos[..., 0]) < 0.45)
out[..., :3][collar] = NAVY

img = Image.fromarray(out.astype(np.uint8), 'RGBA')


def print_on(face_normal_z, draw_fn):
    """draw on a 512x512 canvas in face space (x = part x from -1..1 seen from outside, y = part y 1..-1), then map onto the texture"""
    c = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(c))
    ca = np.asarray(c).astype(float)
    m = torso & (nor[..., 2] * face_normal_z > 0.5)
    ys, xs = np.nonzero(m)
    fx = pos[ys, xs, 0] * (1 if face_normal_z > 0 else -1)  # seen from outside
    u = np.clip(((fx + 1) / 2 * 511).round().astype(int), 0, 511)
    v = np.clip(((1 - pos[ys, xs, 1]) / 2 * 511).round().astype(int), 0, 511)
    px = ca[v, u]
    al = px[:, 3:4] / 255
    arr = np.asarray(img).astype(float)
    arr[ys, xs, :3] = arr[ys, xs, :3] * (1 - al) + px[:, :3] * al
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def back(d):
    f1 = ImageFont.truetype(FONT, 62)
    f2 = ImageFont.truetype(FONT, 300)
    d.text((256, 118), 'RONALDO', fill=NAVY + (255,), font=f1, anchor='mm', stroke_width=2, stroke_fill=GOLD + (255,))
    d.text((256, 318), '7', fill=NAVY + (255,), font=f2, anchor='mm', stroke_width=5, stroke_fill=GOLD + (255,))


def front(d):
    # a small round club-style crest on the left chest (generic, no real logo) and a thin sponsor-free chest
    cx, cy, r = 352, 150, 40
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD + (255,))
    d.ellipse([cx - r + 7, cy - r + 7, cx + r - 7, cy + r - 7], fill=(250, 250, 248, 255))
    d.line([cx - 20, cy, cx + 20, cy], fill=NAVY + (255,), width=8)
    d.line([cx, cy - 22, cx, cy + 22], fill=NAVY + (255,), width=8)
    d.text((256, 300), '7', fill=NAVY + (255,), font=ImageFont.truetype(FONT, 90), anchor='mm')


img = print_on(1, back)
img = print_on(-1, front)
img.save(f'{A}/{dst}/body.png')
j['accessories'] = [a for a in j.get('accessories', []) if 'hood' not in a.get('name', '').lower()]
json.dump(j, open(f'{A}/{dst}/avatar.json', 'w'))
print('ok', dst, 'skin', SKIN.round())
