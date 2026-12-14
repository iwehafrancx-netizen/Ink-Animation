"""Export our Roblox avatars (public/rb/avatars/<id>/avatar.json) to .glb files with textures.
Each body part sits under a joint node at its pivot (shoulder, hip, neck) so it can be posed in Blender."""
import json, struct, io, sys, os
from PIL import Image
ROOT = 'public/rb/avatars'
SCALE = 0.3  # studs -> metres

def png(path, color=None, tint=None):
    im = Image.open(path).convert('RGBA')
    if color:
        bg = Image.new('RGBA', im.size, tuple(int(c * 255) for c in color) + (255,))
        bg.alpha_composite(im); im = bg
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()

def export(av, name, out):
    a = json.load(open(f'{ROOT}/{av}/avatar.json'))
    bin_ = bytearray(); views = []; accs = []; meshes = []; mats = []; imgs = []; texs = []; nodes = []
    def add_view(data, target=None):
        while len(bin_) % 4: bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(data), **({'target': target} if target else {})})
        bin_.extend(data); return len(views) - 1
    def add_acc(arr, typ, comp, n, minmax=False):
        fmt = {'f': 'f', 'I': 'I'}[comp]
        flat = [x for v in arr for x in (v if isinstance(v, (list, tuple)) else [v])]
        v = add_view(struct.pack(f'<{len(flat)}{fmt}', *flat), 34963 if comp == 'I' else 34962)
        acc = {'bufferView': v, 'componentType': 5125 if comp == 'I' else 5126, 'count': len(arr), 'type': typ}
        if minmax: acc['min'] = [min(p[i] for p in arr) for i in range(3)]; acc['max'] = [max(p[i] for p in arr) for i in range(3)]
        accs.append(acc); return len(accs) - 1
    texcache = {}
    def material(tex, color=None, tint=None):
        key = (tex, tuple(color or []), tuple(tint or []))
        if key not in texcache:
            v = add_view(png(f'{ROOT}/{av}/{tex}', color))
            imgs.append({'bufferView': v, 'mimeType': 'image/png'}); texs.append({'source': len(imgs) - 1, 'sampler': 0})
            m = {'name': tex, 'pbrMetallicRoughness': {'baseColorTexture': {'index': len(texs) - 1}, 'metallicFactor': 0, 'roughnessFactor': 0.8}, 'alphaMode': 'MASK', 'alphaCutoff': 0.3, 'doubleSided': True}
            if tint: m['pbrMetallicRoughness']['baseColorFactor'] = list(tint) + [1]
            mats.append(m); texcache[key] = len(mats) - 1
        return texcache[key]
    def mesh(nm, p, mat):
        pos = add_acc(p['verts'], 'VEC3', 'f', 3, True); nor = add_acc(p['normals'], 'VEC3', 'f', 3)
        uv = add_acc([[u[0], 1 - u[1]] if False else u for u in p['uvs']], 'VEC2', 'f', 2)
        idx = add_acc([i for f in p['faces'] for i in f], 'SCALAR', 'I', 1)
        meshes.append({'name': nm, 'primitives': [{'attributes': {'POSITION': pos, 'NORMAL': nor, 'TEXCOORD_0': uv}, 'indices': idx, 'material': mat}]})
        return len(meshes) - 1
    parts = a['parts']; joint = {}
    nodes.append({'name': name, 'scale': [SCALE] * 3, 'rotation': [0, 1, 0, 0], 'children': []})
    for pn, p in parts.items():
        piv = p['pivot']; c = p['center']
        par = p['parent']; ppiv = parts[par]['pivot'] if par else [0, 0, 0]
        j = len(nodes); nodes.append({'name': f'{pn} joint', 'translation': [piv[i] - ppiv[i] for i in range(3)], 'children': []})
        m = len(nodes); nodes.append({'name': pn, 'translation': [c[i] - piv[i] for i in range(3)], 'mesh': mesh(pn, p, material(p['texture'], p.get('color')))})
        nodes[j]['children'].append(m); joint[pn] = (j, m)
    for pn, p in parts.items():
        (nodes[joint[p['parent']][0]]['children'] if p['parent'] else nodes[0]['children']).append(joint[pn][0])
    for k, x in enumerate(a.get('accessories', [])):
        n = len(nodes); nodes.append({'name': x['name'] if x['name'] != 'Accessory (MeshPartAccessory)' else f'Accessory {k+1}', 'mesh': mesh(x['name'], x, material(x['texture'], None, x.get('tint')))})
        nodes[joint[x.get('part', 'Head')][1]].setdefault('children', []).append(n)
    while len(bin_) % 4: bin_.append(0)
    g = {'asset': {'version': '2.0', 'generator': 'Ink Animation avatar export'}, 'scene': 0, 'scenes': [{'name': name, 'nodes': [0]}],
         'nodes': nodes, 'meshes': meshes, 'materials': mats, 'images': imgs, 'textures': texs,
         'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
    js = json.dumps(g, separators=(',', ':')).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    data = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_)
    open(out, 'wb').write(data); print(out, len(data) // 1024, 'KB')

if __name__ == '__main__':
    for av, name in [a.split('=') for a in sys.argv[2:]]:
        export(av, name, os.path.join(sys.argv[1], name.replace(' ', '_') + '.glb'))
