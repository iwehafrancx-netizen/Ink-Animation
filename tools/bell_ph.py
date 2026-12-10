#!/usr/bin/env python3
"""Poly Haven (CC0) models for the scarecrow farm -> public/scarecrow/ph/<id>/<id>.gltf (1k textures)."""
import json, subprocess, sys
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'public' / 'bell' / 'ph'
IDS = sys.argv[1:]
def get(url, dest):
    if dest.exists() and dest.stat().st_size: return
    dest.parent.mkdir(parents=True, exist_ok=True)
    for _ in range(4):
        if subprocess.run(['curl', '-sSL', '--fail', '-m', '600', '-o', str(dest), url]).returncode == 0: return
    sys.exit('failed ' + url)
for m in IDS:
    f = json.loads(subprocess.run(['curl', '-sSL', '--fail', 'https://api.polyhaven.com/files/' + m], capture_output=True, check=True).stdout)
    if 'gltf' not in f: print('skip', m); continue
    g = f['gltf']['1k']['gltf']
    get(g['url'], OUT / m / f'{m}.gltf')
    for rel, info in g.get('include', {}).items(): get(info['url'], OUT / m / rel)
    print('ok', m, flush=True)
