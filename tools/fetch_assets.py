#!/usr/bin/env python3
"""Download the free (CC0) Poly Haven assets the 3D sets use.

Usage:  python3 tools/fetch_assets.py
Saves to public/assets/ph/<asset id>/ (git-ignored: run this once on any new machine).
All Poly Haven assets are CC0: free for any use, including monetised YouTube videos.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "ph"
API = "https://api.polyhaven.com/files/"

MODELS = [
    # trees + plants
    "island_tree_01", "island_tree_02", "searsia_burchellii", "dead_tree_trunk_02",
    "shrub_02", "shrub_04", "wild_rooibos_bush", "grass_medium_01", "grass_medium_02",
    # rocks
    "namaqualand_boulder_02", "namaqualand_boulder_05", "namaqualand_stones_01",
    # props
    "ratchet_wrench", "metal_toolbox",
    "old_military_crate", "ammo_box", "Lantern_01", "WoodenTable_01",
    "metal_jerrycan_green", "Barrel_01", "binoculars", "WoodenChair_01",
    # tech / office / diner (Nvidia episode)
    "Television_01", "circuit_board", "metal_office_desk", "classic_laptop", "desk_lamp_arm_01",
    "office_notepads", "stationery_supplies", "wooden_bookshelf_worn", "potted_plant_02",
    "cardboard_box_01", "pot_enamel_01", "electric_stove", "gaming_console", "modern_arm_chair_01",
    # 1960s school kitchen + physics lab (Mpemba episode)
    "SchoolDesk_01", "SchoolChair_01", "standing_chalkboard_01", "painted_wooden_cabinet", "painted_wooden_shelves",
    "painted_wooden_table", "painted_wooden_stool", "brass_pot_01", "brass_pan_01", "jug_01", "metal_jug", "ceramic_pot",
    "carved_wooden_plate", "vintage_electric_kettle", "ceiling_fan", "vintage_telephone_wall_clock", "lemon",
    "food_apple_01", "bananas", "chemistry_set", "bunsen_burner", "vintage_microscope", "clipboard", "round_spectacles",
    "magnifying_glass_01", "alarm_clock_01", "book_encyclopedia_set_01", "vintage_oil_lamp", "steel_frame_shelves_01",
    "metal_stool_01", "hanging_picture_frame_01", "mounted_fluorescent_lights", "plastic_crate_01", "metal_trash_can",
    # ancient Gordium (Gordian knot episode)
    "horse_statue_01", "marble_bust_01", "antique_ceramic_vase_01", "ceramic_vase_02", "ceramic_vase_03", "brass_goblets",
    "bull_head", "brass_diya_lantern", "folding_wooden_stool", "round_wooden_table_01", "brass_pot_02", "lion_head",
    # Han China (Cao Chong weighs the elephant)
    "chinese_screen_panels", "chinese_armchair", "chinese_cabinet", "chinese_console_table", "chinese_tea_table",
    "chinese_stool", "chinese_chandelier", "chinese_commode", "carved_wooden_elephant", "ceramic_vase_01",
    # light bulb explainer
    "lightbulb_01", "lightbulb_led", "pull_chain_light_socket", "hanging_industrial_lamp", "modern_ceiling_lamp_01",
    # card room (Never bet against the quiet guy)
    "dining_chair_02", "gallinera_chair", "bar_chair_round_01", "wine_bottles_01", "brass_goblets", "cigarette_pack",
    "cigarette_case", "vintage_grandfather_clock_01", "sofa_03", "potted_plant_01", "potted_plant_04", "fancy_picture_frame_01",
    "hanging_picture_frame_02", "side_table_01", "chess_set", "wine_barrel_01", "CashRegister_01", "dartboard",
    "industrial_wall_lamp", "wooden_display_shelves_01", "Ottoman_01", "ArmChair_01", "brass_candleholders",
]
HDRIS = {
    # id: (lighting .hdr resolution, also download tonemapped JPG background)
    "kloofendal_48d_partly_cloudy_puresky": "2k",
    "qwantani_late_afternoon_puresky": "2k",
    "belfast_sunset_puresky": "2k",
}
TEXTURES = {
    "brown_mud_dry": ["Diffuse", "nor_gl", "Rough"],
    "dirt_aerial_03": ["Diffuse", "nor_gl", "Rough"],
    "bark_bluegum": ["Diffuse", "nor_gl", "Rough"],
    "brown_planks_09": ["Diffuse", "nor_gl", "Rough"],
    "concrete_floor_02": ["Diffuse", "nor_gl", "Rough"],
    "box_profile_metal_sheet": ["Diffuse", "nor_gl", "Rough"],
    "aerial_grass_rock": ["Diffuse", "nor_gl", "Rough"],
    "clean_asphalt": ["Diffuse", "nor_gl", "Rough"],
    "brushed_concrete": ["Diffuse", "nor_gl", "Rough"],
    "long_white_tiles": ["Diffuse", "nor_gl", "Rough"],
    "floor_tiles_02": ["Diffuse", "nor_gl", "Rough"],
    "laminate_floor_02": ["Diffuse", "nor_gl", "Rough"],
    "dirty_carpet": ["Diffuse", "nor_gl", "Rough"],
    "blue_plaster_weathered": ["Diffuse", "nor_gl", "Rough"],
    "painted_plaster_wall": ["Diffuse", "nor_gl", "Rough"],
    "concrete_floor_painted": ["Diffuse", "nor_gl", "Rough"],
    "kitchen_wood": ["Diffuse", "nor_gl", "Rough"],
    "old_wooden_floor_02": ["Diffuse", "nor_gl", "Rough"],
    "beige_wall_001": ["Diffuse", "nor_gl", "Rough"],
    "clay_roof_tiles": ["Diffuse", "nor_gl", "Rough"],
    "cobblestone_floor_04": ["Diffuse", "nor_gl", "Rough"],
    "medieval_wall_01": ["Diffuse", "nor_gl", "Rough"],
    "clay_plaster": ["Diffuse", "nor_gl", "Rough"],
    "old_planks_02": ["Diffuse", "nor_gl", "Rough"],
    "granite_tile": ["Diffuse", "nor_gl", "Rough"],
    "dark_wooden_planks": ["Diffuse", "nor_gl", "Rough"],
}
# Earth images that ship with the open-source three.js examples (NASA Blue Marble based)
THREE_EARTH = ["earth_atmos_2048.jpg", "earth_normal_2048.jpg", "earth_lights_2048.png", "earth_clouds_1024.png", "earth_specular_2048.jpg"]


def get(url: str, dest: Path):
    if dest.exists() and dest.stat().st_size > 0:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    for attempt in range(4):
        r = subprocess.run(["curl", "-sSL", "--fail", "-m", "600", "-o", str(tmp), url])
        if r.returncode == 0:
            tmp.rename(dest)
            return
    sys.exit(f"download failed: {url}")


def files(asset: str) -> dict:
    out = subprocess.run(["curl", "-sSL", "--fail", "-m", "60", API + asset], capture_output=True, check=True)
    return json.loads(out.stdout)


def main():
    for m in MODELS:
        g = files(m)["gltf"]["1k"]["gltf"]
        d = OUT / m
        get(g["url"], d / f"{m}.gltf")
        for rel, info in g.get("include", {}).items():
            get(info["url"], d / rel)
        print("model", m)
    for h, res in HDRIS.items():
        f = files(h)
        get(f["hdri"][res]["hdr"]["url"], OUT / h / f"{h}_{res}.hdr")
        get(f["tonemapped"]["url"], OUT / h / f"{h}.jpg")
        small = OUT / h / f"{h}_6k.jpg"  # 6K copy keeps memory low while rendering
        if not small.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / h / f"{h}.jpg"), "-vf", "scale=6144:3072", "-q:v", "3", str(small)], check=True)
        print("hdri", h)
    for t, maps in TEXTURES.items():
        f = files(t)
        for mp in maps:
            get(f[mp]["1k"]["jpg"]["url"], OUT / t / f"{t}_{mp}_1k.jpg")
        print("texture", t)
    for f in THREE_EARTH:
        get(f"https://raw.githubusercontent.com/mrdoob/three.js/r178/examples/textures/planets/{f}", OUT / "earth" / f)
    print("earth textures")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"done: {total / 1e6:.0f} MB in {OUT}")


if __name__ == "__main__":
    main()
