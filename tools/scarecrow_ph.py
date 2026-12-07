#!/usr/bin/env python3
"""Poly Haven (CC0) models for the scarecrow farm -> public/scarecrow/ph/<id>/<id>.gltf (1k textures)."""
import json, subprocess, sys
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'public' / 'scarecrow' / 'ph'
IDS = ['Barrel_01', 'wooden_bucket_01', 'wicker_basket_01', 'wooden_crate_01', 'Lantern_01', 'wooden_ladder', 'Rockingchair_01',
       'Television_01', 'shrub_02', 'tree_stump_01', 'dead_tree_trunk',
       'wooden_picnic_table', 'painted_wooden_bench', 'cardboard_box_01', 'hanging_picture_frame_01',
       'hanging_picture_frame_02', 'standing_picture_frame_01', 'old_bed_frame', 'steel_frame_shelves_01', 'street_lamp_01',
       'dining_table', 'dining_chair_02', 'WoodenTable_01', 'vintage_oil_lamp', 'wooden_barrels_01', 'CashRegister_01']
def get(url, dest):
    if dest.exists() and dest.stat().st_size: return
    dest.parent.mkdir(parents=True, exist_ok=True)
    for _ in range(4):
        if subprocess.run(['curl', '-sSL', '--fail', '-m', '600', '-o', str(dest), url]).returncode == 0: return
    sys.exit('failed ' + url)
for m in IDS:
    f = json.loads(subprocess.run(['curl', '-sSL', '--fail', 'https://api.polyhaven.com/files/' + m], capture_output=True, check=True).stdout)
    g = f['gltf']['1k']['gltf']
    get(g['url'], OUT / m / f'{m}.gltf')
    for rel, info in g.get('include', {}).items(): get(info['url'], OUT / m / rel)
    print('ok', m, flush=True)
