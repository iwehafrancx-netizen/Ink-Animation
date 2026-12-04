"""Make biker characters for "Grandma's cool friends" from existing avatars (no Roblox key needed):
shirt/arms -> black leather (folds kept), legs -> dark denim, hair/beard -> grey, chosen accessories dropped.
Usage: python3 tools/gcf_avatars.py   -> public/rb/avatars/bk1..bk5"""
import json, os, shutil
import numpy as np
from PIL import Image, ImageDraw

SRC = 'public/rb/avatars'
SPECS = {
    # name: (base avatar, grey hair?, drop accessories containing, leather?, denim?)
    'bk1': ('gary', True, [], True, True),
    'bk2': ('pizza_guy', True, [], True, True),
    'bk3': ('principal', False, [], False, False),
    'bk4': ('fogg', True, ['Bag'], True, True),
    'bk5': ('rosa', True, [], True, True),
}


def mask_for(av, parts, size):
    m = Image.new('L', size, 0)
    d = ImageDraw.Draw(m)
    W, H = size
    for p in parts:
        P = av['parts'][p]
        uv = P['uvs']
        for f in P['faces']:
            pts = [(uv[i][0] * W, uv[i][1] * H) for i in f]
            d.polygon(pts, fill=255)
    return np.array(m) > 0


def main():
    for name, (base, grey, drop, leather, denim) in SPECS.items():
        src, dst = f'{SRC}/{base}', f'{SRC}/{name}'
        shutil.rmtree(dst, ignore_errors=True)
        shutil.copytree(src, dst)
        av = json.load(open(f'{dst}/avatar.json'))
        av['name'] = name
        im = np.array(Image.open(f'{dst}/body.png').convert('RGBA')).astype(np.float32) / 255
        H, W = im.shape[:2]
        hc = np.array(av['parts']['Head'].get('color', [0.95, 0.78, 0.66]))
        skin = np.linalg.norm(im[..., :3] - hc, axis=-1) < 0.12
        # uv v may be top-down already: test which gives a sensible coverage
        def cov(parts):
            m = mask_for(av, parts, (W, H))
            return m
        top = cov(['Torso', 'Left Arm', 'Right Arm'])
        legs = cov(['Left Leg', 'Right Leg']) & ~top
        g = im[..., :3].mean(-1, keepdims=True)
        if leather:
            sel = top & ~skin
            shade = 0.06 + 0.32 * g  # keep folds
            im[sel, :3] = (shade * np.array([1.0, 0.92, 0.86]))[sel]
        if denim:
            sel = legs & ~skin
            im[sel, :3] = ((0.10 + 0.35 * g) * np.array([0.55, 0.62, 0.78]))[sel]
        Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(f'{dst}/body.png')
        accs = []
        for a in av['accessories']:
            if any(x.lower() in a['name'].lower() for x in drop):
                continue
            if grey and ('hair' in a['name'].lower() or 'beard' in a['name'].lower() or 'stache' in a['name'].lower() or 'mustache' in a['name'].lower()):
                p = f"{dst}/{a['texture']}"
                t = np.array(Image.open(p).convert('RGBA')).astype(np.float32) / 255
                l = t[..., :3].mean(-1, keepdims=True)
                t[..., :3] = 0.55 + 0.4 * (l / max(1e-3, l.max()))
                Image.fromarray((t * 255).astype(np.uint8)).save(p)
                a['tint'] = [0.92, 0.92, 0.94]
            accs.append(a)
        av['accessories'] = accs
        json.dump(av, open(f'{dst}/avatar.json', 'w'))
        print(name, 'from', base, [a['name'] for a in accs], 'top px', int(top.sum()), 'legs px', int(legs.sum()))


main()
