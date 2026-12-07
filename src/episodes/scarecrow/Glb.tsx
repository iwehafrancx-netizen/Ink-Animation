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
				const t = await tl.loadAsync(staticFile(`scarecrow/tex/${f}`));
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
/** a cheap far-away corn plant: a tapered 5-sided stalk clump (green to straw) */
const FAR_GEO = (() => {
	const g = new THREE.CylinderGeometry(0.12, 0.36, 2.3, 5, 1, true);
	g.translate(0, 1.15, 0);
	return g;
})();
const FAR_MAT = new THREE.MeshStandardMaterial({color: '#7f8f3a', roughness: 0.95, side: THREE.DoubleSide});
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
