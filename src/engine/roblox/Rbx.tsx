/**
 * Real Roblox R6 avatars (parts + accessories exported as JSON: verts/normals/uvs/faces in studs, Roblox space:
 * x right, y up, -z forward) drawn in three.js, posed with the measured "bounce" style:
 * every channel chases its key target through a damped spring (snap in 1.5-3 frames, overshoot 10-20 %, settle),
 * face first, then body, head last; walk cycles with lean and bob. 1 stud = 0.3 m. The avatar faces +z in our world.
 */
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';

export type V3 = [number, number, number];
export const STUD = 0.3;

// ---------------------------------------------------------------- loading
export interface Geo {
	verts: number[][];
	normals: number[][];
	uvs: number[][];
	faces: number[][];
}
export interface Part extends Geo {
	center: number[];
	pivot: number[];
	parent: string | null;
	texture: string;
	color?: number[];
}
interface Acc extends Geo {
	id: number;
	name: string;
	part: string;
	texture: string | null;
	tint: number[];
}
export interface AvatarData {
	name: string;
	height: number;
	parts: Record<string, Part>;
	accessories: Acc[];
}
export interface Built {
	data: AvatarData;
	geos: Record<string, THREE.BufferGeometry>;
	accGeos: THREE.BufferGeometry[];
	bodyMat: THREE.Material;
	skin: THREE.Color;
	defaultFace: THREE.Texture | null;
	accMats: THREE.Material[];
}
export const AVATARS = new Map<string, Built>();
export const FACES = new Map<string, THREE.Texture>();
const makeGeo = (g: Geo) => {
	const geo = new THREE.BufferGeometry();
	const n = g.verts.length;
	const pos = new Float32Array(n * 3);
	const nor = new Float32Array(n * 3);
	const uv = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) {
		pos.set(g.verts[i], i * 3);
		if (g.normals[i]) nor.set(g.normals[i], i * 3);
		uv[i * 2] = g.uvs[i]?.[0] ?? 0;
		uv[i * 2 + 1] = 1 - (g.uvs[i]?.[1] ?? 0);
	}
	geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
	geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	geo.setIndex(g.faces.flat());
	if (g.normals.length !== n) geo.computeVertexNormals();
	return geo;
};
export const loadTex = (url: string) =>
	new Promise<THREE.Texture | null>((res) => {
		new THREE.TextureLoader().load(
			url,
			(t) => {
				t.colorSpace = THREE.SRGBColorSpace;
				t.anisotropy = 8;
				res(t);
			},
			undefined,
			() => res(null),
		);
	});
const loadAvatar = async (name: string, dir: string) => {
	if (AVATARS.has(name)) return;
	const data = (await (await fetch(staticFile(`${dir}/${name}/avatar.json`))).json()) as AvatarData;
	const body = await loadTex(staticFile(`${dir}/${name}/body.png`));
	const face = await loadTex(staticFile(`${dir}/${name}/face.png`));
	const geos: Record<string, THREE.BufferGeometry> = {};
	for (const [k, p] of Object.entries(data.parts)) geos[k] = makeGeo(p);
	const accGeos = data.accessories.map((a) => makeGeo(a));
	const accMats: THREE.Material[] = [];
	for (const a of data.accessories) {
		const t = a.texture ? await loadTex(staticFile(`${dir}/${name}/${a.texture}`)) : null;
		accMats.push(new THREE.MeshStandardMaterial({map: t, color: new THREE.Color(a.tint[0], a.tint[1], a.tint[2]), roughness: 0.62, side: THREE.DoubleSide, alphaTest: 0.3, transparent: false}));
	}
	const hc = data.parts.Head?.color ?? [0.96, 0.8, 0.69];
	AVATARS.set(name, {data, geos, accGeos, bodyMat: new THREE.MeshStandardMaterial({map: body, roughness: 0.55}), skin: new THREE.Color(hc[0], hc[1], hc[2]), defaultFace: face, accMats});
};
/** Preloads avatars + face pictures before anything renders. */
export const RbxLoader: React.FC<{avatars: string[]; dir: string; faces: Record<string, string>; faceDir: string; children: React.ReactNode}> = ({avatars, dir, faces, faceDir, children}) => {
	const [handle] = useState(() => delayRender('Loading avatars', {timeoutInMilliseconds: 180000}));
	const [ready, setReady] = useState(false);
	useEffect(() => {
		(async () => {
			for (const a of avatars) await loadAvatar(a, dir);
			await Promise.all(
				Object.entries(faces).map(async ([n, slug]) => {
					if (FACES.has(n)) return;
					const t = await loadTex(staticFile(`${faceDir}/${slug}.png`));
					if (t) FACES.set(n, t);
				}),
			);
			setReady(true);
			continueRender(handle);
		})();
	}, [handle]);
	return ready ? <>{children}</> : null;
};

// ---------------------------------------------------------------- poses + springs
/** joint rotations in Roblox space (radians). Arms/legs: x>0 swings forward/up, z: left arm out <0, right arm out >0.
 * torso x<0 leans forward; head x<0 looks down. root: y offset in studs. */
export interface Pose {
	torso: V3;
	head: V3;
	la: V3;
	ra: V3;
	ll: V3;
	rl: V3;
	rootY: number;
	/** bending rig extras (degrees in radians): elbows, knees, waist, wrists */
	le?: V3;
	re?: V3;
	lk?: V3;
	rk?: V3;
	waist?: V3;
	/** hand targets (studs, torso space, Roblox axes: x right, y up, -z front) + weights [left, right, 0] */
	lh?: V3;
	rh?: V3;
	hw?: V3;
}
const Z: V3 = [0, 0, 0];
export const REST: Pose = {torso: Z, head: Z, la: [0, 0, 0], ra: [0, 0, 0], ll: Z, rl: Z, rootY: 0, le: Z, re: Z, lk: Z, rk: Z, waist: Z, lh: [-1.5, -0.86, 0], rh: [1.5, -0.86, 0], hw: Z};
const d = (deg: number) => (deg * Math.PI) / 180;
export const POSES: Record<string, Partial<Pose>> = {
	idle: {},
	lookUp: {head: [d(28), 0, 0], torso: [d(4), 0, 0]},
	sad: {head: [d(-22), 0, 0], torso: [d(-8), 0, 0], waist: [d(-10), 0, 0], la: [d(-4), 0, d(3)], ra: [d(-4), 0, d(-3)]},
	point: {ra: [d(100), 0, d(-6)], torso: [d(-4), d(-8), 0], head: [d(8), 0, 0]},
	pointUp: {ra: [d(160), 0, d(-10)], head: [d(18), 0, 0], torso: [d(4), 0, 0]},
	wave: {ra: [d(150), 0, d(-20)], re: [d(25), 0, 0], head: [0, 0, d(-6)]},
	wave2: {ra: [d(150), 0, d(-40)], re: [d(10), 0, 0], head: [0, 0, d(-8)]},
	talkL: {la: [d(30), 0, d(-14)], le: [d(55), 0, 0], torso: [d(-3), d(6), 0], waist: [0, d(6), 0]},
	talkR: {ra: [d(30), 0, d(14)], re: [d(55), 0, 0], torso: [d(-3), d(-6), 0], waist: [0, d(-6), 0]},
	thinkIK: {rh: [0.35, 0.85, -0.75], hw: [0, 1, 0], la: [d(20), 0, d(-6)], head: [d(8), 0, d(8)]},
	handsOnHead: {lh: [-0.75, 2.0, -0.2], rh: [0.75, 2.0, -0.2], hw: [1, 1, 0], head: [d(-6), 0, 0], rootY: -0.06},
	cheeks: {lh: [-0.75, 1.3, -0.75], rh: [0.75, 1.3, -0.75], hw: [1, 1, 0], head: [d(6), 0, 0], rootY: -0.1},
	mouthCover: {rh: [0.05, 1.25, -0.8], lh: [-0.2, 1.1, -0.85], hw: [1, 1, 0], head: [d(-4), 0, 0], torso: [d(-4), 0, 0]},
	hipsIK: {lh: [-1.15, -0.75, -0.15], rh: [1.15, -0.75, -0.15], hw: [1, 1, 0], torso: [0, 0, d(4)], head: [0, 0, d(6)]},
	holdFront: {lh: [-0.55, -0.15, -1.25], rh: [0.55, -0.15, -1.25], hw: [1, 1, 0]},
	chinScratch: {rh: [0.25, 0.75, -0.85], hw: [0, 1, 0], head: [d(10), d(-8), d(6)], la: [d(25), 0, d(-6)], le: [d(80), 0, 0]},
	facepalmIK: {rh: [0.2, 1.45, -0.85], hw: [0, 1, 0], head: [d(-18), 0, 0], waist: [d(-8), 0, 0]},
	think: {ra: [d(35), 0, d(8)], re: [d(125), d(-10), 0], la: [d(20), 0, d(-6)], le: [d(70), 0, 0], head: [d(8), 0, d(8)], waist: [0, 0, d(-3)]},
	explain: {la: [d(25), 0, d(-18)], le: [d(65), 0, 0], ra: [d(25), 0, d(18)], re: [d(65), 0, 0], waist: [d(-4), 0, 0]},
	facepalm: {ra: [d(60), d(-30), d(20)], re: [d(120), 0, 0], head: [d(-20), 0, 0], waist: [d(-10), 0, 0]},
	handsHead: {la: [d(150), 0, d(-35)], le: [d(95), 0, 0], ra: [d(150), 0, d(35)], re: [d(95), 0, 0], rootY: -0.06},
	shrug: {la: [d(20), 0, d(-40)], ra: [d(20), 0, d(40)], head: [0, 0, d(8)], rootY: 0.04},
	shock: {la: [d(150), 0, d(-30)], le: [d(95), 0, 0], ra: [d(150), 0, d(30)], re: [d(95), 0, 0], torso: [d(6), 0, 0], head: [d(10), 0, 0], rootY: -0.12},
	handsOut: {la: [d(30), 0, d(-60)], ra: [d(30), 0, d(60)], torso: [d(8), 0, 0], rootY: -0.08},
	reach: {la: [d(80), 0, d(-8)], ra: [d(80), 0, d(8)], torso: [d(-12), 0, 0]},
	hips: {la: [d(-10), 0, d(-38)], ra: [d(-10), 0, d(38)]},
	cross: {la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]},
	scared: {la: [d(45), 0, d(-10)], le: [d(70), 0, 0], ra: [d(45), 0, d(10)], re: [d(70), 0, 0], torso: [d(-10), 0, 0], head: [d(-6), 0, 0], lk: [d(-20), 0, 0], rk: [d(-20), 0, 0], ll: [d(14), 0, 0], rl: [d(14), 0, 0], rootY: -0.15},
	cheer: {la: [d(165), 0, d(-25)], ra: [d(165), 0, d(25)], head: [d(12), 0, 0], rootY: 0.1},
	// sitting: legs forward, hips drop to the seat (actor y = seat top + 0.15 m)
	sit: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)]},
	sitSad: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(40), 0, d(10)], ra: [d(40), 0, d(-10)], torso: [d(-12), 0, 0], head: [d(-18), 0, 0]},
	sitTalk: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(60), 0, d(18)], head: [d(6), 0, 0]},
	sitWave: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(165), 0, d(-30)]},
	sitAsleep: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2.05, la: [d(10), 0, d(2)], ra: [d(10), 0, d(-2)], torso: [d(8), 0, 0], head: [d(-30), 0, d(10)]},
	sitHand: {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(70), d(-20), d(-10)], head: [d(4), d(-15), 0]},
	hug: {la: [d(95), 0, d(30)], ra: [d(95), 0, d(-30)], torso: [d(-8), 0, 0], head: [d(-10), 0, 0]},
	hold: {la: [d(45), 0, d(10)], le: [d(45), 0, 0], ra: [d(45), 0, d(-10)], re: [d(45), 0, 0]},
	holdOne: {ra: [d(30), 0, d(-4)], re: [d(60), 0, 0]},
	blow: {torso: [d(-14), 0, 0], head: [d(-10), 0, 0], la: [d(10), 0, d(-8)], ra: [d(10), 0, d(8)]},
	kneel: {ll: [d(-70), 0, 0], rl: [d(80), 0, 0], rootY: -1.1, torso: [d(-6), 0, 0]},
	laugh: {torso: [d(10), 0, 0], head: [d(18), 0, 0], la: [d(20), 0, d(-20)], ra: [d(60), 0, d(30)]},
	pointLaugh: {ra: [d(95), 0, d(-6)], torso: [d(6), d(-10), 0], head: [d(14), 0, 0], la: [d(30), 0, d(20)]},
};
export interface PoseKey {
	t: number;
	pose: string | Partial<Pose>;
	/** spring class */
	cls?: 'std' | 'pop' | 'light' | 'heavy';
}
interface Spring {
	w: number;
	z: number;
}
const CLS: Record<string, Spring> = {
	std: {w: 2 * Math.PI * 6, z: 0.45},
	light: {w: 2 * Math.PI * 6.5, z: 0.7},
	pop: {w: 2 * Math.PI * 3.2, z: 0.55},
	heavy: {w: 2 * Math.PI * 2.2, z: 1.28},
};
const CHANNELS = ['torso', 'head', 'la', 'ra', 'll', 'rl', 'le', 're', 'lk', 'rk', 'waist', 'lh', 'rh', 'hw'] as const;
// per-group damping (STYLE.md): head looser (overshoots most), legs stiffer; lags in seconds
const GROUP: Record<string, {z: number; lag: number}> = {torso: {z: 0.5, lag: 0}, head: {z: 0.4, lag: 1 / 30}, la: {z: 0.45, lag: 1 / 30}, ra: {z: 0.45, lag: 1.6 / 30}, ll: {z: 0.55, lag: 0}, rl: {z: 0.55, lag: 0}, le: {z: 0.42, lag: 2 / 30}, re: {z: 0.42, lag: 2.6 / 30}, lk: {z: 0.55, lag: 0}, rk: {z: 0.55, lag: 0}, waist: {z: 0.5, lag: 0.5 / 30}, lh: {z: 0.5, lag: 1 / 30}, rh: {z: 0.5, lag: 1.6 / 30}, hw: {z: 0.7, lag: 1 / 30}};
const resolve = (p: string | Partial<Pose>): Pose => ({...REST, ...(typeof p === 'string' ? POSES[p] ?? {} : p)});

/** Simulates all channels from 0..T at 30 fps (120 Hz substeps). Returns one Pose per frame. */
export const simulate = (keys: PoseKey[], T: number): Pose[] => {
	const ks = [...keys].sort((a, b) => a.t - b.t);
	const fps = 30;
	const sub = 4;
	const dt = 1 / (fps * sub);
	const flat = (p: Pose) => [...p.torso, ...p.head, ...p.la, ...p.ra, ...p.ll, ...p.rl, ...(p.le ?? Z), ...(p.re ?? Z), ...(p.lk ?? Z), ...(p.rk ?? Z), ...(p.waist ?? Z), ...(p.lh ?? REST.lh!), ...(p.rh ?? REST.rh!), ...(p.hw ?? Z), p.rootY];
	const n = 43;
	const x = flat(REST);
	const v = new Array(n).fill(0);
	const out: Pose[] = [];
	const targetAt = (t: number) => {
		let k: PoseKey | undefined;
		for (const kk of ks) if (kk.t <= t) k = kk;
		return k;
	};
	const fc = new Map<PoseKey | undefined, number[]>();
	const flatOf = (k?: PoseKey) => fc.get(k) ?? fc.set(k, flat(resolve(k?.pose ?? 'idle'))).get(k)!;
	const frames = Math.ceil(T * fps) + 1;
	for (let f = 0; f < frames; f++) {
		for (let s = 0; s < sub; s++) {
			const t = (f * sub + s) * dt;
			for (let c = 0; c < n; c++) {
				const ch = c < 42 ? CHANNELS[Math.floor(c / 3)] : 'torso';
				const g = GROUP[ch];
				const k = targetAt(t - g.lag);
				const tgt = flatOf(k)[c];
				const sp = CLS[k?.cls ?? 'std'];
				const z = k?.cls && k.cls !== 'std' ? sp.z : g.z;
				const a = sp.w * sp.w * (tgt - x[c]) - 2 * z * sp.w * v[c];
				v[c] += a * dt;
				x[c] += v[c] * dt;
			}
		}
		out.push({torso: [x[0], x[1], x[2]], head: [x[3], x[4], x[5]], la: [x[6], x[7], x[8]], ra: [x[9], x[10], x[11]], ll: [x[12], x[13], x[14]], rl: [x[15], x[16], x[17]], le: [x[18], x[19], x[20]], re: [x[21], x[22], x[23]], lk: [x[24], x[25], x[26]], rk: [x[27], x[28], x[29]], waist: [x[30], x[31], x[32]], lh: [x[33], x[34], x[35]], rh: [x[36], x[37], x[38]], hw: [x[39], x[40], x[41]], rootY: x[42]});
	}
	return out;
};

// ---------------------------------------------------------------- movement (walks) + turning
export interface Move {
	t0: number;
	t1: number;
	to: V3;
	run?: boolean;
}
/** an actor = avatar + where it is + how it moves + its keys and faces over the whole video */
export interface Actor {
	avatar: string;
	start: V3;
	yaw0: number;
	moves?: Move[];
	/** yaw targets (radians, our world: 0 = facing +z) */
	turns?: {t: number; yaw: number}[];
	keys?: PoseKey[];
	/** face set id + face keys */
	fs?: string;
	faces?: {t: number; face: string}[];
	/** spoken line ids (mouth moves on these) */
	lines?: string[];
	size?: number;
	/** visible only in these time windows (default: always) */
	vis?: [number, number][];
}
export const actorState = (a: Actor, t: number) => {
	let pos: V3 = a.start;
	let walking = false;
	let walkT = 0;
	let dir = 0;
	let run = false;
	for (const m of a.moves ?? []) {
		if (t >= m.t1) {
			pos = m.to;
			continue;
		}
		if (t > m.t0) {
			const k = (t - m.t0) / (m.t1 - m.t0);
			const from = pos;
			pos = [from[0] + (m.to[0] - from[0]) * k, from[1] + (m.to[1] - from[1]) * k, from[2] + (m.to[2] - from[2]) * k];
			walking = true;
			run = !!m.run;
			walkT = t - m.t0;
			dir = Math.atan2(m.to[0] - from[0], m.to[2] - from[2]);
		}
		break;
	}
	// yaw: last turn key (or walk direction), reached with a fast spring (turn 180 deg in ~3 frames + overshoot)
	let target = a.yaw0;
	let tKey = 0;
	for (const k of a.turns ?? []) if (k.t <= t) {
		target = k.yaw;
		tKey = k.t;
	}
	if (walking) target = dir;
	const age = walking ? 1 : t - tKey;
	const w = 2 * Math.PI * 5.5;
	const ov = Math.exp(-0.5 * w * age) * Math.cos(w * Math.sqrt(1 - 0.25) * age);
	let prev = a.yaw0;
	for (const k of a.turns ?? []) if (k.t < tKey) prev = k.yaw;
	let dy = target - prev;
	while (dy > Math.PI) dy -= 2 * Math.PI;
	while (dy < -Math.PI) dy += 2 * Math.PI;
	const yaw = walking ? target : target - dy * Math.max(0, ov);
	let face = 'neutral';
	for (const k of a.faces ?? []) if (k.t <= t) face = k.face;
	const visible = !a.vis || a.vis.some(([v0, v1]) => t >= v0 && t < v1);
	return {pos, yaw, walking, walkT, face, run, visible};
};

// ---------------------------------------------------------------- the avatar
const faceGeoCache = new Map<string, THREE.Material>();
const skinCache = new Map<string, THREE.Material>();
export const RbxAvatar: React.FC<{name: string; pos: V3; yaw: number; pose: Pose; face?: string; walkT?: number; walking?: boolean; run?: boolean; size?: number; tilt?: V3; label?: React.ReactNode; children?: React.ReactNode}> = ({name, pos, yaw, pose, face, walkT = 0, walking, run, size = 1, tilt, label, children}) => {
	const B = AVATARS.get(name);
	if (!B) return null;
	const D = B.data;
	const h = (D.height ?? 1) * size;
	// walk cycle: 10 frames per stride, legs +-30 deg, lean 7 deg, bob 0.08 stud lowest just after contact
	const ph = (walkT * 30 * 2 * Math.PI) / (run ? 7 : 10);
	const wl = walking ? Math.sin(ph) * d(run ? 50 : 32) : 0;
	const bob = walking ? Math.abs(Math.cos(ph)) * (run ? 0.16 : 0.09) - 0.05 : 0;
	const lean = walking ? d(run ? -16 : -7) : 0;
	const P = pose;
	const rot = (name: string): V3 => {
		switch (name) {
			case 'Head':
				return P.head;
			case 'Left Arm':
				return [P.la[0] - wl * 0.8, P.la[1], P.la[2]];
			case 'Right Arm':
				return [P.ra[0] + wl * 0.8, P.ra[1], P.ra[2]];
			case 'Left Leg':
				return [P.ll[0] + wl, P.ll[1], P.ll[2]];
			case 'Right Leg':
				return [P.rl[0] - wl, P.rl[1], P.rl[2]];
		}
		return Z;
	};
	const tor = D.parts.Torso;
	const faceTex = (face && FACES.get(face)) || B.defaultFace;
	let faceMat = faceGeoCache.get(face ?? `__${name}`);
	if (!faceMat || (faceMat as THREE.MeshStandardMaterial).map !== faceTex) {
		faceMat = new THREE.MeshStandardMaterial({map: faceTex, transparent: true, alphaTest: 0.04, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false});
		faceGeoCache.set(face ?? `__${name}`, faceMat);
	}
	const skinMat = skinCache.get(name) ?? skinCache.set(name, new THREE.MeshStandardMaterial({color: B.skin, roughness: 0.55})).get(name)!;
	const children_of = (parent: string): React.ReactNode =>
		Object.entries(D.parts)
			.filter(([, p]) => p.parent === parent)
			.map(([k, p]) => {
				const tp = parent === 'Torso' ? tor : D.parts[parent];
				void tp;
				return (
					<group key={k} position={p.pivot as V3} rotation={rot(k)}>
						<group position={[p.center[0] - p.pivot[0], p.center[1] - p.pivot[1], p.center[2] - p.pivot[2]]}>
							<PartMesh B={B} k={k} skinMat={skinMat} faceMat={faceMat!} />
							{B.data.accessories.map((a, i) => (a.part === k ? <mesh key={i} geometry={B.accGeos[i]} material={B.accMats[i]} castShadow receiveShadow /> : null))}
						</group>
					</group>
				);
			});
	return (
		<group position={pos} rotation={[0, yaw, 0]}>
			{/* Roblox space faces -z: turn it to face +z, studs -> metres */}
			<group rotation={tilt ?? [0, 0, 0]}>
			<group rotation={[0, Math.PI, 0]} scale={STUD * h}>
				<group position={[0, 3 + P.rootY + bob, 0]} rotation={[P.torso[0] + lean, P.torso[1], P.torso[2]]}>
					<PartMesh B={B} k="Torso" skinMat={skinMat} faceMat={faceMat} />
					{B.data.accessories.map((a, i) => (a.part === 'Torso' ? <mesh key={i} geometry={B.accGeos[i]} material={B.accMats[i]} castShadow receiveShadow /> : null))}
					{children_of('Torso')}
				</group>
			</group>
			</group>
			{label && <group position={[0, STUD * h * (5.0 + P.rootY) + 0.32, 0]}>{label}</group>}
			{children}
		</group>
	);
};
const PartMesh: React.FC<{B: Built; k: string; skinMat: THREE.Material; faceMat: THREE.Material}> = ({B, k, skinMat, faceMat}) => {
	const p = B.data.parts[k];
	if (p.texture === 'body.png' || p.texture.startsWith('limb_')) return <mesh geometry={B.geos[k]} material={B.bodyMat} castShadow receiveShadow />;
	return (
		<>
			<mesh geometry={B.geos[k]} material={skinMat} castShadow receiveShadow />
			<mesh geometry={B.geos[k]} material={faceMat} />
		</>
	);
};
