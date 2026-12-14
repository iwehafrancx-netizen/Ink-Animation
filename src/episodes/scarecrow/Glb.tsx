/**
 * Real downloaded 3D models for the scarecrow farm (Quaternius CC0, Poly Haven CC0, Sketchfab CC-BY via Objaverse: see
 * public/scarecrow/models/CREDITS.json). Every model is loaded once before the first frame, measured and NORMALISED:
 * footprint centre at the origin, lowest point on y = 0, scaled to a real size in metres (SPEC), turned so its front faces +z.
 * <G id p yaw /> places one; cornField() builds instanced corn with distance LOD around the shot camera.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

type V3 = [number, number, number];
const PI = Math.PI;
/** size in metres: h = height, l = longest horizontal side; rot = turn fix (rad) so the front faces +z; tint multiplies colours */
interface Spec {
	h?: number;
	l?: number;
	rot?: V3;
	url?: string;
	rough?: number;
	noShadow?: boolean;
}
const M = (id: string) => staticFile(`scarecrow/models/${id}.glb`);
const P = (id: string) => staticFile(`scarecrow/ph/${id}/${id}.gltf`);
const Q = (id: string) => staticFile(`bell/ph/${id}/${id}.gltf`);
const MM = (id: string) => staticFile(`mirror/m/${id}.glb`);
export const SPEC: Record<string, Spec> = {
	// farm buildings (Quaternius)
	fb_Barn: {l: 12},
	fb_BigBarn: {l: 13},
	fb_OpenBarn: {l: 8},
	fb_SmallBarn: {l: 8},
	fb_Silo: {h: 12},
	fb_Silo_House: {h: 12},
	fb_ChickenCoop: {l: 2.6},
	fb_Windmill: {h: 11},
	fb_TowerWindmill: {h: 11},
	fb_WaterTower: {h: 10},
	fb_Well: {h: 2.2},
	fb_Fence: {l: 3.0},
	fb_Fence2: {l: 3.0},
	// crops
	Corn_4: {h: 2.35, noShadow: true},
	Corn_3: {h: 1.5},
	Corn_Harvested: {h: 2.2},
	Pumpkin_4: {l: 0.9},
	Pumpkin_Crop: {l: 0.5},
	Wheat_4: {h: 1.0},
	Grass_2: {h: 0.45, noShadow: true},
	Grass_3: {h: 0.6, noShadow: true},
	Flower_3: {h: 0.5},
	Flower_4: {h: 0.7},
	Tomato_4: {h: 1.4},
	Lettuce_4: {l: 0.5},
	Carrot_4: {h: 0.5},
	corn_oga: {h: 0.3},
	// vehicles + animals
	car_NormalCar1: {l: 4.3},
	car_NormalCar2: {l: 3.6},
	car_SUV: {l: 4.5},
	car_Taxi: {l: 4.3},
	pt_Bicycle: {l: 1.7},
	pt_TrafficSign1: {h: 2.4},
	an_Cow: {l: 2.3},
	an_Horse: {l: 2.3},
	an_Pig: {l: 1.4},
	an_Sheep: {l: 1.3},
	an_Pug: {l: 0.55},
	tractor: {l: 3.7, rot: [0, -PI / 2, 0]},
	tractor2: {l: 4.5},
	pickup: {l: 5.0},
	plane: {l: 38},
	drone: {l: 0.55},
	drone2: {l: 0.55},
	crow: {l: 0.45},
	crow_fly: {l: 0.6},
	// home (Quaternius)
	hi_Bed_Single: {l: 2.0},
	hi_Window_Round1: {h: 0.9},
	hi_Window_Small1: {h: 1.2},
	hi_Window_Large1: {h: 1.4},
	hi_Kitchen_Fridge: {h: 1.85},
	hi_Kitchen_Oven: {h: 0.95},
	hi_Kitchen_Sink: {h: 1.1},
	hi_Kitchen_Cabinet1: {h: 0.92},
	hi_Kitchen_2Drawers: {h: 0.92},
	hi_Table_RoundLarge: {h: 0.76},
	hi_Chair_1: {h: 0.95},
	hi_Couch_Medium1: {l: 2.2},
	hi_Couch_Small1: {l: 1.5},
	hi_Carpet_1: {l: 2.6},
	hi_Carpet_Round: {l: 2.2},
	hi_Bookshelf: {h: 2.0},
	hi_Light_Ceiling1: {h: 0.5},
	hi_Light_Floor1: {h: 1.6},
	hi_Fireplace: {h: 1.4},
	hi_Door_1: {h: 2.1},
	hi_Drawer_1: {h: 0.8},
	hi_Houseplant_1: {h: 0.6},
	hi_NightStand_1: {h: 0.6},
	hi_Curtains_Single: {h: 2.2},
	hi_Plate_1: {l: 0.26},
	hi_Shelf_1: {h: 1.8},
	// Sketchfab props
	scarecrow_deco: {h: 2.2},
	tv: {h: 0.45},
	wallphone: {h: 0.32},
	cowboyhat: {l: 0.44},
	strawhat: {l: 0.5},
	strawhat2: {l: 0.5},
	rockingchair: {h: 1.1},
	// Poly Haven props (CC0)
	Barrel_01: {h: 0.9, url: P('Barrel_01')},
	wooden_bucket_01: {h: 0.32, url: P('wooden_bucket_01')},
	wicker_basket_01: {h: 0.3, url: P('wicker_basket_01')},
	wooden_crate_01: {h: 0.5, url: P('wooden_crate_01')},
	Lantern_01: {h: 0.36, url: P('Lantern_01')},
	wooden_ladder: {h: 3.2, url: P('wooden_ladder')},
	Rockingchair_01: {h: 1.05, url: P('Rockingchair_01')},
	Television_01: {h: 0.42, url: P('Television_01')},
	tree_stump_01: {h: 0.5, url: P('tree_stump_01')},
	dead_tree_trunk: {h: 2.2, url: P('dead_tree_trunk')},
	shrub_02: {h: 1.0, url: P('shrub_02')},
	wooden_picnic_table: {l: 1.9, url: P('wooden_picnic_table')},
	painted_wooden_bench: {l: 1.5, url: P('painted_wooden_bench')},
	cardboard_box_01: {h: 0.32, url: P('cardboard_box_01')},
	hanging_picture_frame_01: {h: 0.45, url: P('hanging_picture_frame_01'), rot: [0, PI, 0]},
	hanging_picture_frame_02: {h: 0.5, url: P('hanging_picture_frame_02')},
	standing_picture_frame_01: {h: 0.25, url: P('standing_picture_frame_01')},
	old_bed_frame: {l: 2.0, url: P('old_bed_frame')},
	steel_frame_shelves_01: {h: 1.9, url: P('steel_frame_shelves_01')},
	street_lamp_01: {h: 4.2, url: P('street_lamp_01')},
	dining_table: {h: 0.76, url: P('dining_table')},
	dining_chair_02: {h: 0.95, url: P('dining_chair_02')},
	WoodenTable_01: {h: 0.78, url: P('WoodenTable_01')},
	vintage_oil_lamp: {h: 0.32, url: P('vintage_oil_lamp')},
	wooden_barrels_01: {h: 1.0, url: P('wooden_barrels_01')},
	CashRegister_01: {h: 0.35, url: P('CashRegister_01')},
	// ---- The Midnight Bell (public/bell/ph, Poly Haven CC0)
	street_lamp_02: {h: 4.6, url: Q('street_lamp_02')},
	bl_lamp: {h: 4.4, url: Q('street_lamp_01')},
	fire_hydrant: {h: 0.75, url: Q('fire_hydrant')},
	metal_trash_can: {h: 0.9, url: Q('metal_trash_can')},
	modular_street_seating: {l: 2.0, url: Q('modular_street_seating')},
	utility_box_01: {h: 1.3, url: Q('utility_box_01')},
	water_manhole_cover: {l: 0.8, url: Q('water_manhole_cover')},
	covered_car: {l: 4.4, url: Q('covered_car')},
	concrete_road_barrier: {l: 2.0, url: Q('concrete_road_barrier')},
	shrub_01: {h: 1.1, url: Q('shrub_01')},
	bl_shrub: {h: 0.9, url: Q('shrub_02')},
	plastic_monobloc_chair_01: {h: 0.82, url: Q('plastic_monobloc_chair_01')},
	Megaphone_01: {l: 0.4, url: Q('Megaphone_01')},
	painted_wooden_table: {h: 0.78, url: Q('painted_wooden_table')},
	vintage_grandfather_clock_01: {h: 2.1, url: Q('vintage_grandfather_clock_01')},
	mantel_clock_01: {h: 0.3, url: Q('mantel_clock_01')},
	wall_clock: {h: 0.4, url: Q('wall_clock')},
	vintage_telephone_wall_clock: {h: 0.7, url: Q('vintage_telephone_wall_clock')},
	alarm_clock_01: {h: 0.16, url: Q('alarm_clock_01')},
	pocket_watch: {l: 0.07, url: Q('pocket_watch')},
	wooden_bookshelf_worn: {h: 2.0, url: Q('wooden_bookshelf_worn')},
	book_encyclopedia_set_01: {l: 0.5, url: Q('book_encyclopedia_set_01')},
	wooden_display_shelves_01: {h: 1.9, url: Q('wooden_display_shelves_01')},
	bl_register: {h: 0.35, url: Q('CashRegister_01')},
	magnifying_glass_01: {l: 0.22, url: Q('magnifying_glass_01')},
	desk_lamp_arm_01: {h: 0.5, url: Q('desk_lamp_arm_01')},
	bl_oil_lamp: {h: 0.32, url: Q('vintage_oil_lamp')},
	ArmChair_01: {h: 0.95, url: Q('ArmChair_01')},
	bl_photo: {h: 0.26, url: Q('standing_picture_frame_01')},
	vintage_cabinet_01: {h: 1.6, url: Q('vintage_cabinet_01')},
	WoodenTable_02: {h: 0.8, url: Q('WoodenTable_02')},
	SchoolDesk_01: {h: 0.75, url: Q('SchoolDesk_01')},
	SchoolChair_01: {h: 0.8, url: Q('SchoolChair_01')},
	// ---- Say Cheese remake (Poly Haven CC0)
	Camera_01: {h: 1.55, url: Q('Camera_01')},
	security_camera_01: {l: 0.22, url: Q('security_camera_01')},
	security_camera_02: {l: 0.22, url: Q('security_camera_02')},
	classic_laptop: {l: 0.34, url: Q('classic_laptop')},
	carved_wooden_plate: {l: 0.26, url: Q('carved_wooden_plate')},
	wooden_spoon: {l: 0.2, url: Q('wooden_spoon')},
	wooden_bowl_01: {l: 0.18, url: Q('wooden_bowl_01')},
	GothicBed_01: {l: 2.1, url: Q('GothicBed_01')},
	throw_pillows_01: {l: 0.9, url: Q('throw_pillows_01')},
	electric_stove: {h: 0.92, url: Q('electric_stove')},
	vintage_microwave: {l: 0.5, url: Q('vintage_microwave')},
	vintage_electric_kettle: {h: 0.25, url: Q('vintage_electric_kettle')},
	jug_01: {h: 0.25, url: Q('jug_01')},
	food_apple_01: {l: 0.08, url: Q('food_apple_01')},
	croissant: {l: 0.14, url: Q('croissant')},
	projector_screen: {l: 3.0, url: Q('projector_screen')},
	sofa_02: {l: 2.1, url: Q('sofa_02')},
	metal_office_desk: {l: 1.93, url: Q('metal_office_desk')},
	painted_wooden_shelves: {h: 1.8, url: Q('painted_wooden_shelves')},
	potted_plant_01: {h: 0.9, url: Q('potted_plant_01')},
	potted_plant_02: {h: 0.7, url: Q('potted_plant_02')},
	ClassicNightstand_01: {h: 0.6, url: Q('ClassicNightstand_01')},
	drawer_cabinet: {h: 1.0, url: Q('drawer_cabinet')},
	modern_wooden_cabinet: {h: 0.9, url: Q('modern_wooden_cabinet')},
	Sofa_01: {l: 2.1, url: Q('Sofa_01')},
	coffee_table_round_01: {h: 0.45, url: Q('coffee_table_round_01')},
	television_02: {l: 0.9, url: Q('television_02')},
	binder_notebook: {l: 0.3, url: Q('binder_notebook')},
	stationery_supplies: {l: 0.3, url: Q('stationery_supplies')},
	office_notepads: {l: 0.25, url: Q('office_notepads')},
	standing_chalkboard_01: {h: 1.8, url: Q('standing_chalkboard_01')},
	fire_alarm: {h: 0.2, url: Q('fire_alarm')},
	mounted_fluorescent_lights: {l: 1.2, url: Q('mounted_fluorescent_lights')},
	korean_fire_extinguisher_01: {h: 0.55, url: Q('korean_fire_extinguisher_01')},
	WetFloorSign_01: {h: 0.62, url: Q('WetFloorSign_01')},
	bl_ladder: {h: 3.2, url: Q('wooden_ladder')},
	wooden_ladder_02: {h: 3.0, url: Q('wooden_ladder_02')},
	lantern_chandelier_01: {h: 1.0, url: Q('lantern_chandelier_01')},
	caged_hanging_light: {h: 0.5, url: Q('caged_hanging_light')},
	bl_crate: {h: 0.6, url: Q('wooden_crate_01')},
	wooden_crate_02: {h: 0.5, url: Q('wooden_crate_02')},
	worn_metal_rack: {h: 1.8, url: Q('worn_metal_rack')},
	large_castle_door: {h: 3.6, url: Q('large_castle_door')},
	bl_barrels: {h: 1.0, url: Q('wooden_barrels_01')},
	vintage_flashlight: {l: 0.22, url: Q('vintage_flashlight')},
	Chandelier_01: {h: 1.0, url: Q('Chandelier_01')},
	bl_bench: {l: 1.6, url: Q('painted_wooden_bench')},
	bl_trunk: {h: 3.0, url: Q('dead_tree_trunk')},
	bl_facade: {h: 12, url: Q('modular_urban_apartments_facade')},
	// ---- The Covered Mirror (CC0: Drummyfish family houses, rgsdev low poly vehicles)
	mh_house1: {h: 5.98, url: MM('house1')},
	mh_house2: {h: 6.81, url: MM('house2')},
	mh_house3: {h: 5.5, url: MM('house3')},
	mh_house4: {h: 5.71, url: MM('house4')},
	mh_house5: {h: 5.36, url: MM('house5')},
	mh_house6: {h: 5.06, url: MM('house6')},
	mh_ambulance: {l: 6.0, url: MM('ambulance')},
	mh_sedan: {l: 4.5, url: MM('sedan')},
	mh_hatchback: {l: 4.1, url: MM('hatchback')},
	mh_van: {l: 5.2, url: MM('van')},
	mh_frame: {h: 2.2, url: MM('mirror_frame')},
	cross_pein_hammer: {h: 0.3, url: Q('cross_pein_hammer')},
	fancy_picture_frame_01: {l: 0.6, url: Q('fancy_picture_frame_01')},
	standing_picture_frame_02: {h: 0.27, url: Q('standing_picture_frame_02')},
	GothicCabinet_01: {h: 2.0, url: Q('GothicCabinet_01')},
	painted_wooden_cabinet: {h: 1.0, url: Q('painted_wooden_cabinet')},
	modern_ceiling_lamp_01: {h: 0.5, url: Q('modern_ceiling_lamp_01')},
	side_table_01: {h: 0.6, url: Q('side_table_01')},
	WoodenChair_01: {h: 1.05, url: Q('WoodenChair_01')},
	hanging_picture_frame_03: {h: 0.5, url: Q('hanging_picture_frame_03')},
	// a real 3D T-shirt (Sketchfab CC-BY 'Shirt' by storyboardwithlee): Grandad's Ronaldo 7 shirt, washing
	shirt: {h: 1},
};

interface Built {
	root: THREE.Group;
	size: V3;
}
const BUILT = new Map<string, Built>();
const normalise = (id: string, scene: THREE.Object3D): Built => {
	const s = SPEC[id] ?? {};
	const holder = new THREE.Group();
	const inner = new THREE.Group();
	if (s.rot) inner.rotation.set(...s.rot);
	inner.add(scene);
	holder.add(inner);
	holder.updateMatrixWorld(true);
	const box = new THREE.Box3().setFromObject(holder, true);
	const sz = box.getSize(new THREE.Vector3());
	const k = s.h ? s.h / sz.y : s.l ? s.l / Math.max(sz.x, sz.z) : 1;
	inner.scale.setScalar(k);
	holder.updateMatrixWorld(true);
	const b2 = new THREE.Box3().setFromObject(holder, true);
	const c = b2.getCenter(new THREE.Vector3());
	inner.position.set(-c.x, -b2.min.y, -c.z);
	holder.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		m.castShadow = !s.noShadow;
		m.receiveShadow = true;
		const mats = Array.isArray(m.material) ? m.material : [m.material];
		for (const mt of mats as THREE.MeshStandardMaterial[]) {
			if (mt.map) mt.map.anisotropy = 4;
			if (s.rough !== undefined) mt.roughness = s.rough;
			// Quaternius colours are flat: a touch of roughness keeps them from looking plastic
			if (!mt.map && mt.roughness < 0.5) mt.roughness = 0.6;
			mt.metalness = Math.min(mt.metalness ?? 0, 0.3);
		}
	});
	const b3 = new THREE.Box3().setFromObject(holder, true).getSize(new THREE.Vector3());
	return {root: holder, size: [b3.x, b3.y, b3.z]};
};
/** photo textures (Poly Haven CC0) */
export const TEXS: Record<string, string> = {
	grass: 'leafy_grass_diff.jpg', mud: 'brown_mud_02_diff.jpg', ground: 'forrest_ground_01_diff.jpg', planks: 'weathered_planks_diff.jpg',
	greyPlanks: 'wood_planks_grey_diff.jpg', roof: 'roof_tiles_14_diff.jpg', floor: 'plank_flooring_04_diff.jpg', wall: 'wood_plank_wall_diff.jpg',
	skyDay: 'sky_day.jpg', skySunset: 'sky_sunset.jpg',
	church: 'bell/tex/castle_wall_slates_diff.jpg', cobble: 'bell/tex/cobblestone_floor_08_diff.jpg', asphalt: 'bell/tex/asphalt_02_diff.jpg',
	brick: 'bell/tex/red_brick_03_diff.jpg', oldFloor: 'bell/tex/old_wood_floor_diff.jpg', plaster: 'bell/tex/plastered_wall_02_diff.jpg',
	tiles: 'bell/tex/floor_tiles_06_diff.jpg', slate: 'bell/tex/grey_roof_tiles_diff.jpg', mwood: 'bell/tex/medieval_wood_diff.jpg', paint: 'bell/tex/painted_plaster_wall_diff.jpg',
};
const TEXB = new Map<string, THREE.Texture>();
const TEXC = new Map<string, THREE.Texture>();
/** a loaded photo texture repeated rx x ry times (cached per repeat) */
export const tex = (name: string, rx = 1, ry = 1) => {
	const key = `${name}|${rx}|${ry}`;
	let t = TEXC.get(key);
	if (!t) {
		const b = TEXB.get(name)!;
		t = b.clone();
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.repeat.set(rx, ry);
		t.anisotropy = 8;
		t.needsUpdate = true;
		TEXC.set(key, t);
	}
	return t;
};
export const loadGlbs = async (ids: string[]) => {
	const ld = new GLTFLoader();
	const tl = new THREE.TextureLoader();
	await Promise.all(
		Object.entries(TEXS)
			.filter(([k]) => !TEXB.has(k))
			.map(async ([k, f]) => {
				const t = await tl.loadAsync(staticFile(f.includes('/') ? f : `scarecrow/tex/${f}`));
				t.colorSpace = THREE.SRGBColorSpace;
				TEXB.set(k, t);
			}),
	);
	await Promise.all(
		ids
			.filter((id) => !BUILT.has(id))
			.map(async (id) => {
				const g = await ld.loadAsync(SPEC[id]?.url ?? M(id));
				BUILT.set(id, normalise(id, g.scene));
			}),
	);
};
export const glbSize = (id: string): V3 => BUILT.get(id)?.size ?? [0, 0, 0];
export const GlbLoader: React.FC<{ids: string[]; children: React.ReactNode}> = ({ids, children}) => {
	const [h] = useState(() => delayRender('glb', {timeoutInMilliseconds: 240000}));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		loadGlbs(ids).then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
/** a placed model. s = extra scale; tilt = [x, z] lean */
const TINTED = new Map<string, THREE.Object3D>();
export const G: React.FC<{id: string; p?: V3; yaw?: number; s?: number; tilt?: [number, number]; tint?: string; children?: React.ReactNode}> = ({id, p = [0, 0, 0], yaw = 0, s = 1, tilt, tint, children}) => {
	const b = BUILT.get(id);
	const obj = useMemo(() => {
		if (!b) return undefined;
		if (!tint) return b.root.clone(true);
		const key = `${id}|${tint}`;
		let src = TINTED.get(key);
		if (!src) {
			src = b.root.clone(true);
			src.traverse((o) => {
				const m = o as THREE.Mesh;
				if (!m.isMesh) return;
				const mt = (m.material as THREE.MeshStandardMaterial).clone();
				mt.color = new THREE.Color(tint);
				m.material = mt;
			});
			TINTED.set(key, src);
		}
		return src.clone(true);
	}, [b, tint, id]);
	if (!obj) return null;
	return (
		<group position={p} rotation={[tilt?.[0] ?? 0, yaw, tilt?.[1] ?? 0]} scale={s}>
			<primitive object={obj} />
			{children}
		</group>
	);
};

// ---------------------------------------------------------------- instancing (corn)
/** the meshes of a model with their transforms baked in (normalised space), for InstancedMesh */
const BAKED = new Map<string, {geo: THREE.BufferGeometry; mat: THREE.Material}[]>();
export const baked = (id: string) => {
	let r = BAKED.get(id);
	if (r) return r;
	const b = BUILT.get(id);
	if (!b) return [];
	b.root.updateMatrixWorld(true);
	r = [];
	b.root.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
		r!.push({geo: g, mat: m.material as THREE.Material});
	});
	BAKED.set(id, r);
	return r;
};
/** the shot camera position for the frame being drawn (set by core S() before the scene renders) */
export const CAM = {pos: [0, 10, 0] as V3, t: 0};
export interface Plant {
	x: number;
	z: number;
	s: number;
	r: number;
	/** lean (rad) */
	lean: number;
}
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
/** a cheap far-away corn plant: a thin stalk, five leaf blades arching out (dark at the base, light at the tips) and a straw
 * tassel on top, with vertex colours, so a field seen from far away or from above still reads as rows of real plants */
const FAR_GEO = (() => {
	const pos: number[] = [];
	const col: number[] = [];
	const C = (h: string) => new THREE.Color(h);
	const tri = (a: number[], b: number[], c: number[], ca: THREE.Color, cb: THREE.Color, cc: THREE.Color) => {
		pos.push(...a, ...b, ...c);
		col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
	};
	const base = C('#34521d'), mid = C('#4f7428'), tip = C('#86a242'), straw = C('#c9b46c');
	// stalk: 3-sided prism
	for (let i = 0; i < 3; i++) {
		const a0 = (i / 3) * PI * 2, a1 = ((i + 1) / 3) * PI * 2, r = 0.035;
		const p0 = [Math.cos(a0) * r, 0, Math.sin(a0) * r], p1 = [Math.cos(a1) * r, 0, Math.sin(a1) * r];
		const q0 = [p0[0] * 0.5, 2.2, p0[2] * 0.5], q1 = [p1[0] * 0.5, 2.2, p1[2] * 0.5];
		tri(p0, p1, q1, base, base, mid);
		tri(p0, q1, q0, base, mid, mid);
	}
	// leaf blades: from the stalk up and out, drooping at the tip (two quads each)
	for (let i = 0; i < 5; i++) {
		const a = i * 2.4 + 0.3, y = 0.45 + i * 0.32, L = 0.95 - i * 0.08, w = 0.09;
		const dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w;
		const r0 = [0, y, 0], r1 = [dx * L * 0.55, y + 0.38, dz * L * 0.55], r2 = [dx * L, y + 0.12, dz * L];
		tri([r0[0] + px, r0[1], r0[2] + pz], [r0[0] - px, r0[1], r0[2] - pz], [r1[0] - px, r1[1], r1[2] - pz], mid, mid, tip);
		tri([r0[0] + px, r0[1], r0[2] + pz], [r1[0] - px, r1[1], r1[2] - pz], [r1[0] + px, r1[1], r1[2] + pz], mid, tip, tip);
		tri([r1[0] + px, r1[1], r1[2] + pz], [r1[0] - px, r1[1], r1[2] - pz], r2, tip, tip, tip);
	}
	// tassel
	tri([-0.12, 2.15, 0], [0.12, 2.15, 0], [0, 2.55, 0.02], straw, straw, straw);
	tri([0, 2.15, -0.12], [0, 2.15, 0.12], [0.02, 2.55, 0], straw, straw, straw);
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	g.computeVertexNormals();
	return g;
})();
const FAR_MAT = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: THREE.DoubleSide});
const NEAR_R = 16;
const MID_R = 42;
/**
 * instanced corn: plants near the camera use the full Corn_4 model, a middle ring uses Corn_3 stretched,
 * the rest the cheap clump. sway = wind (rad), the whole field breathes; rustle = extra shake around a point
 */
export const Corn: React.FC<{plants: Plant[]; t: number; sway?: number; rustle?: {x: number; z: number; r: number; a: number}; tint?: string}> = ({plants, t, sway = 0.03, rustle}) => {
	const near = baked('Corn_4');
	const mid = baked('Corn_3');
	const meshes = useMemo(() => {
		const mk = (parts: {geo: THREE.BufferGeometry; mat: THREE.Material}[], n: number, shadow: boolean) =>
			parts.map((p) => {
				const im = new THREE.InstancedMesh(p.geo, p.mat, n);
				im.castShadow = shadow;
				im.receiveShadow = true;
				im.frustumCulled = false;
				return im;
			});
		return {near: mk(near, plants.length, true), mid: mk(mid, plants.length, false), far: mk([{geo: FAR_GEO, mat: FAR_MAT}], plants.length, false)};
	}, [plants, near, mid]);
	const cx = CAM.pos[0];
	const cz = CAM.pos[2];
	let nN = 0;
	let nM = 0;
	let nF = 0;
	for (const pl of plants) {
		const dd = Math.hypot(pl.x - cx, pl.z - cz);
		let w = Math.sin(t * 1.3 + pl.x * 0.31 + pl.z * 0.17) * sway + pl.lean;
		let w2 = Math.cos(t * 1.1 + pl.x * 0.23) * sway * 0.6;
		if (rustle && rustle.a > 0) {
			const rd = Math.hypot(pl.x - rustle.x, pl.z - rustle.z);
			if (rd < rustle.r) {
				const k = (1 - rd / rustle.r) * rustle.a;
				w += Math.sin(t * 17 + pl.x * 3) * 0.16 * k;
				w2 += Math.cos(t * 15 + pl.z * 3) * 0.16 * k;
			}
		}
		_e.set(w, pl.r, w2);
		_q.setFromEuler(_e);
		_v.set(pl.x, 0, pl.z);
		if (dd < NEAR_R) {
			_s.setScalar(pl.s);
			_m.compose(_v, _q, _s);
			for (const im of meshes.near) im.setMatrixAt(nN, _m);
			nN++;
		} else if (dd < MID_R) {
			_s.set(pl.s * 1.1, pl.s * 1.55, pl.s * 1.1);
			_m.compose(_v, _q, _s);
			for (const im of meshes.mid) im.setMatrixAt(nM, _m);
			nM++;
		} else {
			_s.setScalar(pl.s);
			_m.compose(_v, _q, _s);
			meshes.far[0].setMatrixAt(nF, _m);
			const k = 0.78 + hash(pl.x * 13.1 + pl.z * 7.7) * 0.4;
			_c.setRGB(k, k * (0.96 + hash(pl.z * 3.3) * 0.08), k * 0.9);
			meshes.far[0].setColorAt(nF, _c);
			nF++;
		}
	}
	for (const im of meshes.near) {
		im.count = nN;
		im.instanceMatrix.needsUpdate = true;
	}
	for (const im of meshes.mid) {
		im.count = nM;
		im.instanceMatrix.needsUpdate = true;
	}
	meshes.far[0].count = nF;
	meshes.far[0].instanceMatrix.needsUpdate = true;
	if (meshes.far[0].instanceColor) meshes.far[0].instanceColor.needsUpdate = true;
	return (
		<>
			{[...meshes.near, ...meshes.mid, ...meshes.far].map((m, i) => (
				<primitive key={i} object={m} />
			))}
		</>
	);
};
/** deterministic hash 0..1 */
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** plants on a grid (spacing sp) inside [x0,x1]x[z0,z1] where keep(x,z) is true */
export const plantGrid = (x0: number, x1: number, z0: number, z1: number, sp: number, keep: (x: number, z: number) => boolean, seed = 1): Plant[] => {
	const out: Plant[] = [];
	let i = 0;
	for (let z = z0; z <= z1; z += sp)
		for (let x = x0; x <= x1; x += sp) {
			i++;
			const jx = x + (hash(i * 1.3 + seed) - 0.5) * sp * 0.6;
			const jz = z + (hash(i * 2.7 + seed) - 0.5) * sp * 0.6;
			if (!keep(jx, jz)) continue;
			out.push({x: jx, z: jz, s: 0.85 + hash(i * 3.1 + seed) * 0.3, r: hash(i * 5.3 + seed) * PI * 2, lean: (hash(i * 7.7 + seed) - 0.5) * 0.12});
		}
	return out;
};

// ---------------------------------------------------------------- the real 3D shirt (Grandad's Ronaldo 7)
type ShirtKind = 'ronaldo' | 'messi' | 'shirt';
const SHIRT_GEO: {geo?: THREE.BufferGeometry} = {};
/** the shirt mesh as one geometry, 1 m tall, top at y = 0, BACK facing +z, planar UVs; group 0 = back panel, 1 = front panel */
const shirtGeo = () => {
	if (SHIRT_GEO.geo) return SHIRT_GEO.geo;
	const b = BUILT.get('shirt');
	if (!b) return undefined;
	b.root.updateMatrixWorld(true);
	const parts: THREE.BufferGeometry[] = [];
	b.root.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone());
		for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
		g.applyMatrix4(m.matrixWorld);
		parts.push(g);
	});
	// merge + turn round (the model's front faces +z; we want the printed back towards +z like the old cloth sheet)
	const pos: number[] = [];
	for (const g of parts) pos.push(...Array.from(g.attributes.position.array as ArrayLike<number>));
	const P = new Float32Array(pos);
	for (let i = 0; i < P.length; i += 3) {
		P[i] = -P[i];
		P[i + 2] = -P[i + 2];
	}
	let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
	for (let i = 0; i < P.length; i += 3) {
		x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]);
		y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]);
		z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]);
	}
	const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = y1 - y0;
	// sort triangles into back (+z normal) and front (-z normal) panels
	const tri = P.length / 9;
	const back: number[] = [], front: number[] = [];
	const a = new THREE.Vector3(), bb = new THREE.Vector3(), c = new THREE.Vector3();
	for (let t = 0; t < tri; t++) {
		const o = t * 9;
		a.set(P[o], P[o + 1], P[o + 2]); bb.set(P[o + 3], P[o + 4], P[o + 5]); c.set(P[o + 6], P[o + 7], P[o + 8]);
		const n = bb.clone().sub(a).cross(c.clone().sub(a));
		const mid = (a.z + bb.z + c.z) / 3;
		// the tube's outer side: decide by which half of the shirt the triangle sits in (works for inner faces too)
		(mid > cz ? back : front).push(t);
		void n;
	}
	const order = [...back, ...front];
	const out = new Float32Array(P.length);
	const uv = new Float32Array((P.length / 3) * 2);
	order.forEach((t, i) => {
		for (let v = 0; v < 3; v++) {
			const src = t * 9 + v * 3, dst = i * 9 + v * 3;
			const x = (P[src] - cx) / H, y = (P[src + 1] - y1) / H, z = (P[src + 2] - cz) / H;
			out[dst] = x; out[dst + 1] = y; out[dst + 2] = z;
			const vi = (i * 3 + v) * 2;
			uv[vi] = (P[src] - x0) / (x1 - x0);
			uv[vi + 1] = (P[src + 1] - y0) / H;
		}
	});
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.BufferAttribute(out, 3));
	geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	geo.addGroup(0, back.length * 3, 0);
	geo.addGroup(back.length * 3, front.length * 3, 1);
	geo.computeVertexNormals();
	SHIRT_GEO.geo = geo;
	return geo;
};
const SHIRT_MATS = new Map<string, THREE.Material[]>();
const shirtMats = (kind: ShirtKind) => {
	let r = SHIRT_MATS.get(kind);
	if (r) return r;
	const make = (side: 'back' | 'front') => {
		const c = document.createElement('canvas');
		c.width = c.height = 512;
		const g = c.getContext('2d')!;
		const base = kind === 'shirt' ? '#4a6fa8' : '#f7f7f3';
		g.fillStyle = base;
		g.fillRect(0, 0, 512, 512);
		// woven fabric noise
		for (let i = 0; i < 2600; i++) {
			g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,255,255'},0.035)`;
			g.fillRect((i * 97) % 512, (i * 211) % 512, 3, 1);
		}
		if (kind === 'shirt') {
			g.fillStyle = 'rgba(230,232,240,0.45)';
			for (let i = 0; i < 512; i += 46) {
				g.fillRect(i, 0, 16, 512);
				g.fillRect(0, i, 512, 16);
			}
		}
		if (kind === 'messi') {
			g.fillStyle = '#7cc0ea';
			for (let x = 150; x < 380; x += 56) g.fillRect(x, 0, 28, 512);
		}
		const ink = kind === 'shirt' ? '#1d2c4a' : '#1c1e3e';
		const gold = '#c4a046';
		// sleeve cuffs + hem line + collar
		g.fillStyle = ink;
		g.fillRect(0, 0, 14, 512);
		g.fillRect(498, 0, 14, 512);
		g.fillRect(0, 498, 512, 14);
		g.beginPath();
		g.ellipse(256, 0, 78, side === 'front' ? 58 : 26, 0, 0, PI);
		g.lineWidth = 12;
		g.strokeStyle = ink;
		g.stroke();
		// canvas top = top of the shirt (CanvasTexture flipY)
		g.save();
		if (kind !== 'shirt') {
			const name = kind === 'messi' ? 'MESSI' : 'RONALDO';
			const num = kind === 'messi' ? '10' : '7';
			g.textAlign = 'center';
			g.textBaseline = 'middle';
			g.lineJoin = 'round';
			if (side === 'back') {
				g.font = 'bold 50px "DejaVu Sans", Arial, sans-serif';
				g.lineWidth = 5;
				g.strokeStyle = gold;
				g.strokeText(name, 256, 122);
				g.fillStyle = ink;
				g.fillText(name, 256, 122);
				g.font = 'bold 230px "DejaVu Sans", Arial, sans-serif';
				g.lineWidth = 9;
				g.strokeText(num, 256, 285);
				g.fillText(num, 256, 285);
			} else {
				// seen from the front the canvas is mirrored (planar UVs): mirror the drawing back
				g.translate(512, 0);
				g.scale(-1, 1);
				const cx = 322, cy = 128, r = 26;
				g.fillStyle = gold;
				g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill();
				g.fillStyle = '#fafaf8';
				g.beginPath(); g.arc(cx, cy, r - 6, 0, PI * 2); g.fill();
				g.fillStyle = ink;
				g.fillRect(cx - 12, cy - 3, 24, 6);
				g.fillRect(cx - 3, cy - 14, 6, 28);
				g.font = 'bold 64px "DejaVu Sans", Arial, sans-serif';
				g.fillText(num, 190, 140);
			}
		}
		g.restore();
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return new THREE.MeshStandardMaterial({map: t, side: THREE.DoubleSide, roughness: 0.92});
	};
	r = [make('back'), make('front')];
	SHIRT_MATS.set(kind, r);
	return r;
};
/** the real 3D shirt, s metres tall, hanging down from y = 0, its printed BACK facing +z */
export const RealShirt: React.FC<{kind?: ShirtKind; s?: number}> = ({kind = 'ronaldo', s = 0.8}) => {
	const geo = shirtGeo();
	if (!geo) return null;
	return <mesh geometry={geo} material={shirtMats(kind)} scale={s} castShadow receiveShadow />;
};
