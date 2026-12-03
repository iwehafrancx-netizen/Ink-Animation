"""Convert Town Story Engine real Roblox models (model.npz: solid/glass/neon groups, per-face colours, Blender axes in studs)
into compact binaries for the web: public/rb/models/<id>.bin + public/rb/models/index.json.
Binary per group: float32 positions (Roblox axes: x right, y up, z = -blender y), uint8 rgb per vertex. Non-indexed, flat shaded."""
import json, os, sys
import numpy as np
SRC = '/home/user/kietsmall161203-arch/town-story-engine/assets/models'
OUT = 'public/rb/models'
index = {}
for mid in sorted(os.listdir(SRC)):
    z = np.load(f'{SRC}/{mid}/model.npz')
    meta = json.load(open(f'{SRC}/{mid}/model.json'))
    groups = []
    blobs = []
    off = 0
    lo = np.array([1e9] * 3); hi = -lo
    for g in ['solid', 'glass', 'neon']:
        if f'{g}_v' not in z.files:
            continue
        v = z[f'{g}_v'].astype(np.float32); f = z[f'{g}_f'].astype(np.int64); c = z[f'{g}_c']
        r = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)  # blender -> roblox
        tri = r[f].reshape(-1, 3)
        col = np.repeat(np.clip(c * (255 if c.max() <= 1.001 else 1), 0, 255).astype(np.uint8), 3, axis=0)
        lo = np.minimum(lo, tri.min(0)); hi = np.maximum(hi, tri.max(0))
        pb = tri.astype(np.float32).tobytes(); cb = col.tobytes()
        pad = (-len(cb)) % 4
        groups.append({'kind': g, 'count': len(tri), 'pos': off, 'col': off + len(pb)})
        blobs += [pb, cb, b'\0' * pad]
        off += len(pb) + len(cb) + pad
    if not groups:
        continue
    open(f'{OUT}/{mid}.bin', 'wb').write(b''.join(blobs))
    index[mid] = {'name': meta.get('name'), 'groups': groups, 'min': lo.round(3).tolist(), 'max': hi.round(3).tolist(), 'tris': int(sum(g['count'] for g in groups) / 3)}
    print(mid, meta.get('name'), index[mid]['tris'], (hi - lo).round(1))
json.dump(index, open(f'{OUT}/index.json', 'w'), indent=1)
