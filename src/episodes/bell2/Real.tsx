/**
 * Real downloaded 3D models for "The Midnight Bell" v2 (all CC0 / public domain):
 *  - city blocks: Poly Haven "modular_urban_apartments_facade" kit (real photo-scanned brick walls, windows, doors, cornices),
 *    assembled here into 4-6 storey apartment blocks, one merged mesh per material (fast);
 *  - the bell tower: OpenGameArt "Medieval Church" (CC0), textures relinked in Blender (tools/bl/church_tex.py);
 *  - the bell: OpenGameArt "High poly church bell" (CC0);
 *  - the Bell Keeper: OpenGameArt "3D Horror Game Monster" by HorrorGameMaker.com (CC0), with its real walk/run/idle clips.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

type V3 = [number, number, number];
const PI = Math.PI;
const URLS = {
	kit: staticFile('bell/ph/modular_urban_apartments_facade/modular_urban_apartments_facade.gltf'),
	church: staticFile('bell2/m/church.glb'),
	bell: staticFile('bell2/m/bell.glb'),
	walk: staticFile('bell2/m/monster_walk.glb'),
	idle: staticFile('bell2/m/monster_idle.glb'),
	run: staticFile('bell2/m/monster_run.glb'),
};
const G: Partial<Record<keyof typeof URLS, GLTF>> = {};
let loading: Promise<void> | null = null;
const loadAll = () => {
	if (!loading) {
		const ld = new GLTFLoader();
		loading = Promise.all(
			(Object.keys(URLS) as (keyof typeof URLS)[]).map(
				(k) => new Promise<void>((res, rej) => ld.load(URLS[k], (g) => ((G[k] = g), res()), undefined, rej)),
			),
		).then(() => undefined);
	}
	return loading;
};
export const RealLoader: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = useState(() => delayRender('real models', {timeoutInMilliseconds: 240000}));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		loadAll().then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};

// ================================================================ facade kit -> apartment blocks
type Piece = {geo: THREE.BufferGeometry; mat: THREE.Material; min: THREE.Vector3; max: THREE.Vector3}[];
let KIT: Map<string, Piece> | null = null;
const kit = () => {
	if (KIT) return KIT;
	KIT = new Map();
	const g = G.kit!;
	g.scene.updateMatrixWorld(true);
	for (const node of g.scene.children) {
		const parts: Piece = [];
		node.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh) return;
			const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
			geo.computeBoundingBox();
			parts.push({geo, mat: m.material as THREE.Material, min: geo.boundingBox!.min.clone(), max: geo.boundingBox!.max.clone()});
		});
		if (!parts.length) continue;
		KIT.set(node.name, parts);
	}
	return KIT;
};
const boxOf = (p: Piece) => {
	const mn = new THREE.Vector3(Infinity, Infinity, Infinity);
	const mx = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
	p.forEach((q) => (mn.min(q.min), mx.max(q.max)));
	return {mn, mx};
};
/** the wall slot of a piece = its wall's min corner (window/door pieces sit at their wall's slot) */
const WALL_OF: Record<string, string> = {};
const pick = (rnd: () => number, a: string[]) => a[Math.floor(rnd() * a.length) % a.length];
const GROUND = [
	['wall_door_centered_small_01', 'door_centered_small_01'],
	['wall_door_centered_large_01', 'door_centered_large_01'],
	['wall_window_centered_large_01', 'window_centered_large_01'],
	['wall_window_centered_double_01', 'window_centered_double_01'],
	['wall_door_centered_small_02', 'door_centered_small_02'],
];
const UPPER = [
	['wall_window_centered_large_01', 'window_centered_large_01'],
	['wall_window_centered_large_02', 'window_centered_large_02'],
	['wall_window_centered_double_01', 'window_centered_double_01'],
	['wall_window_centered_double_02', 'window_centered_double_02'],
	['wall_window_centered_small_01', 'window_centered_small_01'],
	['wall_window_centered_small_02', 'window_centered_small_02'],
];
const TOPF = [
	['wall_window_centered_large_03', 'window_centered_large_03'],
	['wall_window_centered_double_03', 'window_centered_double_03'],
	['wall_window_centered_small_03', 'window_centered_small_03'],
];
void WALL_OF;
const BLOCKS = new Map<string, {group: THREE.Group; lights: {x: number; y: number}[]}>();
const mulberry = (a: number) => () => {
	a |= 0;
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/**
 * a block: `bays` x 3 m wide, `floors` x 3 m tall, front face on z = 0 facing +z, x from 0 to bays*3, depth `depth` behind.
 * Returned group is shared (clone it per placement).
 */
const block = (bays: number, floors: number, seed: number, depth = 10) => {
	const key = `${bays}|${floors}|${seed}|${depth}`;
	const got = BLOCKS.get(key);
	if (got) return got;
	const K = kit();
	const rnd = mulberry(seed * 7919 + 13);
	const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const add = (name: string, slot: THREE.Vector3, ox: number, oy: number, oz = 0, rotY = 0) => {
		const p = K.get(name);
		if (!p) return;
		const m = new THREE.Matrix4().makeTranslation(-slot.x, -slot.y, -slot.z);
		const r = new THREE.Matrix4().makeRotationY(rotY);
		const t = new THREE.Matrix4().makeTranslation(ox, oy, oz);
		const M = t.multiply(r).multiply(m);
		p.forEach((q) => {
			const gg = q.geo.clone().applyMatrix4(M);
			for (const a of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(a)) gg.deleteAttribute(a);
			if (!gg.attributes.uv) return;
			const list = byMat.get(q.mat) ?? [];
			list.push(gg);
			byMat.set(q.mat, list);
		});
	};
	const lights: {x: number; y: number}[] = [];
	const slotOf = (wall: string) => boxOf(K.get(wall)!).mn;
	// front: wall pieces lie along +x, their face at z ~ 0 in the kit
	const pair = (w: string, win: string, x: number, y: number) => {
		const s = slotOf(w);
		add(w, s, x, y);
		add(win, s, x, y);
	};
	const groundRow = Array.from({length: bays}, () => pick(rnd, GROUND.map((_, i) => String(i))));
	for (let b = 0; b < bays; b++) {
		const g = GROUND[+groundRow[b]];
		pair(g[0], g[1], b * 3, 0);
		for (let f = 1; f < floors; f++) {
			const u = f === floors - 1 ? pick(rnd, TOPF.map((_, i) => String(i))) : pick(rnd, UPPER.map((_, i) => String(i)));
			const pr = f === floors - 1 ? TOPF[+u] : UPPER[+u];
			pair(pr[0], pr[1], b * 3, f * 3);
			if (rnd() < 0.42) lights.push({x: b * 3 + 1.5, y: f * 3 + 1.4});
		}
		add('cornice_standard_standard_01', slotOf('cornice_standard_standard_01'), b * 3, floors * 3 - 0.05);
		add('crown_standard_standard_01', slotOf('cornice_standard_standard_01'), b * 3, floors * 3 - 0.05);
		add('base_standard_01', slotOf('base_standard_01'), b * 3, -0.55);
	}
	// sides: plain walls turned to run backwards (visible at street corners)
	for (let f = 0; f < floors; f++) {
		for (let s = 0; s < Math.ceil(depth / 3); s++) {
			add('wall_standard_standard_01', slotOf('wall_standard_standard_01'), 0, f * 3, -s * 3 - 3, -PI / 2);
			add('wall_standard_standard_01', slotOf('wall_standard_standard_01'), bays * 3, f * 3, -s * 3, PI / 2);
		}
	}
	const group = new THREE.Group();
	byMat.forEach((list, mat) => {
		const merged = mergeGeometries(list, false);
		if (!merged) return;
		const mesh = new THREE.Mesh(merged, mat);
		mesh.castShadow = false;
		mesh.receiveShadow = true;
		group.add(mesh);
	});
	// the dark inside of the block (so window holes never show sky) + flat roof
	const inner = new THREE.Mesh(new THREE.BoxGeometry(bays * 3 - 0.3, floors * 3, depth - 0.3), new THREE.MeshStandardMaterial({color: '#191512', roughness: 1}));
	inner.position.set((bays * 3) / 2, (floors * 3) / 2, -depth / 2 - 0.35);
	group.add(inner);
	const roof = new THREE.Mesh(new THREE.BoxGeometry(bays * 3 + 0.2, 0.3, depth + 0.2), new THREE.MeshStandardMaterial({color: '#3a3836', roughness: 0.95}));
	roof.position.set((bays * 3) / 2, floors * 3 + 0.1, -depth / 2);
	group.add(roof);
	const res = {group, lights};
	BLOCKS.set(key, res);
	return res;
};
const LIT = new THREE.MeshBasicMaterial({color: new THREE.Color(1.35, 0.95, 0.55), toneMapped: false});
/** an apartment block placed in the world: p = front-left-bottom corner at street side; yaw turns the front (0 = faces +z) */
export const Block: React.FC<{p: V3; yaw: number; bays: number; floors: number; seed: number; night?: number; depth?: number}> = ({p, yaw, bays, floors, seed, night = 0, depth = 10}) => {
	const b = block(bays, floors, seed, depth);
	const obj = useMemo(() => b.group.clone(), [b]);
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<primitive object={obj} />
			{night > 0.5 &&
				b.lights.map((l, i) => (
					<mesh key={i} position={[l.x, l.y, 0.04]} material={LIT}>
						<planeGeometry args={[1.0, 1.4]} />
					</mesh>
				))}
		</group>
	);
};

// ================================================================ church = the bell tower
/** normalised church: footprint centred on the origin, ground y = 0, front (door) facing +z. scale s. */
let CHURCH: {obj: THREE.Object3D; h: number; size: THREE.Vector3; center: THREE.Vector3} | null = null;
export const churchInfo = () => {
	if (CHURCH) return CHURCH;
	const root = G.church!.scene.clone(true);
	['Bell', 'Clapper', 'ClockHolder'].forEach((n) => {
		const o = root.getObjectByName(n);
		if (o) o.visible = false;
	});
	root.traverse((o) => {
		const m = o as THREE.Mesh;
		if (m.isMesh) {
			m.receiveShadow = true;
			m.castShadow = true;
		}
	});
	const bb = new THREE.Box3().setFromObject(root);
	const size = bb.getSize(new THREE.Vector3());
	const center = bb.getCenter(new THREE.Vector3());
	CHURCH = {obj: root, h: size.y, size, center};
	return CHURCH;
};
export const Church: React.FC<{p: V3; yaw?: number; s?: number; children?: React.ReactNode}> = ({p, yaw = 0, s = 1, children}) => {
	const c = churchInfo();
	const obj = useMemo(() => c.obj.clone(true), [c]);
	return (
		<group position={p} rotation={[0, yaw, 0]} scale={s}>
			<group position={[-c.center.x, -(c.center.y - c.size.y / 2), -c.center.z]}>
				<primitive object={obj} />
			</group>
			{children}
		</group>
	);
};

// ================================================================ the bell (real model): pivot at the crown, swings + shakes
let BELL: {obj: THREE.Object3D; h: number; r: number} | null = null;
const bellInfo = () => {
	if (BELL) return BELL;
	const root = G.bell!.scene.clone(true);
	const bb = new THREE.Box3().setFromObject(root);
	const size = bb.getSize(new THREE.Vector3());
	const c = bb.getCenter(new THREE.Vector3());
	const holder = new THREE.Group();
	root.position.set(-c.x, -bb.max.y, -c.z); // crown top at the pivot
	root.traverse((o) => {
		const m = o as THREE.Mesh;
		if (m.isMesh) {
			m.material = new THREE.MeshStandardMaterial({color: '#8a6a3a', metalness: 0.85, roughness: 0.32});
			m.castShadow = true;
		}
	});
	holder.add(root);
	BELL = {obj: holder, h: size.y, r: Math.max(size.x, size.z) / 2};
	return BELL;
};
/** just the real bell body, crown at the origin, h metres tall (used inside the old frame) */
export const BellBody: React.FC<{h: number}> = ({h}) => {
	const b = bellInfo();
	const obj = useMemo(() => b.obj.clone(true), [b]);
	return (
		<group scale={h / b.h}>
			<primitive object={obj} />
		</group>
	);
};
/** height in metres = h; swing (rad) rocks it round its yoke; shake adds a hard tremble (when it strikes) */
export const RealBell: React.FC<{p: V3; h: number; swing: number; shake?: number; t: number; clapper?: boolean; yaw?: number}> = ({p, h, swing, shake = 0, t, clapper = true, yaw = 0}) => {
	const b = bellInfo();
	const obj = useMemo(() => b.obj.clone(true), [b]);
	const s = h / b.h;
	const tr = shake * 0.035;
	const sx = Math.sin(t * 61) * tr;
	const sz = Math.cos(t * 53) * tr;
	return (
		<group position={[p[0] + sx * h, p[1], p[2] + sz * h]} rotation={[0, yaw, 0]}>
			{/* the yoke beam it hangs from */}
			<mesh position={[0, 0.12 * h, 0]} material={new THREE.MeshStandardMaterial({color: '#3a2a1a', roughness: 0.9})}>
				<boxGeometry args={[h * 1.6, 0.16 * h, 0.2 * h]} />
			</mesh>
			<group rotation={[swing + Math.sin(t * 47) * tr, 0, Math.cos(t * 41) * tr]}>
				<group scale={s}>
					<primitive object={obj} />
				</group>
				{clapper && (
					<group rotation={[-swing * 0.6, 0, 0]} position={[0, -0.25 * h, 0]}>
						<mesh position={[0, -0.33 * h, 0]} material={new THREE.MeshStandardMaterial({color: '#2a2a2a', metalness: 0.8, roughness: 0.4})}>
							<cylinderGeometry args={[0.025 * h, 0.025 * h, 0.66 * h, 8]} />
						</mesh>
						<mesh position={[0, -0.7 * h, 0]} material={new THREE.MeshStandardMaterial({color: '#2a2a2a', metalness: 0.8, roughness: 0.4})}>
							<sphereGeometry args={[0.08 * h, 14, 10]} />
						</mesh>
					</group>
				)}
			</group>
		</group>
	);
};

// ================================================================ the Bell Keeper = the real horror monster
const MON = new Map<string, {clip: THREE.AnimationClip; height: number}>();
const monInfo = (k: 'walk' | 'idle' | 'run') => {
	let m = MON.get(k);
	if (m) return m;
	const g = G[k]!;
	const bb = new THREE.Box3().setFromObject(g.scene);
	const best = [...g.animations].sort((a, b) => b.tracks.length - a.tracks.length)[0];
	m = {clip: best, height: bb.max.y - bb.min.y};
	MON.set(k, m);
	return m;
};
export interface MonsterPose {
	/** which real clip: walk / run / idle */
	clip?: 'walk' | 'idle' | 'run';
	/** clip time (s) */
	ct?: number;
	/** 0..1 stone cracks glowing; fall 0..1 = crumbles away */
	crack?: number;
	fall?: number;
	/** extra lean forward (rad) */
	lean?: number;
	/** head turn (rad, + = left) */
	hy?: number;
}
const CRACK_MATS = new Map<string, THREE.MeshStandardMaterial>();
/** h = height in metres (the script: "something tall") */
export const Monster: React.FC<{p: V3; yaw: number; h?: number; pose: MonsterPose; t: number}> = ({p, yaw, h = 3.3, pose, t}) => {
	const clip = pose.clip ?? 'idle';
	const g = G[clip]!;
	const info = monInfo(clip);
	const {obj, mixer, head} = useMemo(() => {
		const o = SkeletonUtils.clone(g.scene);
		const mx = new THREE.AnimationMixer(o);
		mx.clipAction(info.clip).play();
		let hd: THREE.Object3D | null = null;
		o.traverse((x) => {
			const m = x as THREE.Mesh;
			if (m.isMesh) {
				m.castShadow = true;
				m.frustumCulled = false;
			}
			if (!hd && /head/i.test(x.name) && (x as THREE.Bone).isBone) hd = x;
		});
		return {obj: o, mixer: mx, head: hd as THREE.Object3D | null};
	}, [g, info]);
	mixer.setTime((pose.ct ?? t) % info.clip.duration);
	if (head && pose.hy) head.rotation.y += pose.hy;
	const crack = pose.crack ?? 0;
	const fall = pose.fall ?? 0;
	// cracking: the skin turns grey stone with glowing seams
	const key = `${Math.round(crack * 5)}|${Math.round(fall * 5)}`;
	obj.traverse((x) => {
		const m = x as THREE.Mesh;
		if (!m.isMesh) return;
		const base = (m.userData.base ??= m.material) as THREE.MeshStandardMaterial;
		if (crack < 0.05 && fall < 0.05) {
			m.material = base;
			return;
		}
		let cm = CRACK_MATS.get(key);
		if (!cm) {
			cm = base.clone();
			cm.color = new THREE.Color().lerpColors(new THREE.Color('#ffffff'), new THREE.Color('#77706a'), Math.min(1, crack * 1.3));
			cm.emissive = new THREE.Color('#ff7a28');
			cm.emissiveIntensity = crack * 0.9 * (1 - fall);
			cm.emissiveMap = base.map;
			cm.transparent = fall > 0;
			cm.opacity = 1 - fall;
			CRACK_MATS.set(key, cm);
		}
		m.material = cm;
	});
	const s = h / info.height;
	return (
		<group position={[p[0], p[1] - fall * 0.6, p[2]]} rotation={[pose.lean ?? 0, yaw, 0]}>
			<group scale={s * (1 - fall * 0.15)}>
				<primitive object={obj} />
			</group>
			{/* faint cold rim light so it reads in the dark */}
			<pointLight position={[0, h * 0.95, -0.9]} color="#8fb0ff" intensity={5} distance={4.5} decay={1.5} />
			{crack > 0.05 && <pointLight position={[0, h * 0.6, 0.6]} color="#ff9a40" intensity={crack * 6 * (1 - fall)} distance={6} />}
		</group>
	);
};
