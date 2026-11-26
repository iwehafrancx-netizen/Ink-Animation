/**
 * "Block Duel" - ORIGINAL blocky fight animation (own characters, own block designs) drawn in the ink style.
 * Fight-animation language: low hero angles, orbits on clashes, chase cams, hit-stop, flashes, camera shake,
 * slow-mo, square particles, smoke, block debris, weapon trails, shockwaves, speed lines.
 * Everything is a function of time t (seconds), so every frame renders deterministically.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {InkLights, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow} from '../../engine/low/Kit';
import {tex} from '../../engine/real/tex';
import {Shot, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline} from '../../engine/timeline';
import EV from './events.json';

export const DUEL_FRAMES = 90 * 30;
const tl = makeTimeline({duration: 90, lines: []} as never, 30);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const INK = '#2a2622';
type Ev = {t: number; k: string; p: number[]};
const EVENTS = (EV as {events: Ev[]}).events.map((e) => ({...e, p: e.p as V3}));
const evs = (k: string) => EVENTS.filter((e) => e.k === k);

// ---------------- ink materials for blocks (instancing friendly) ----------------
const hullMats = new Map<number, THREE.MeshBasicMaterial>();
const hull = (thick: number) => {
	if (!hullMats.has(thick)) {
		const m = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
		m.onBeforeCompile = (sh) => {
			sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `transformed += normalize(objectNormal) * ${thick.toFixed(4)};\n#include <project_vertex>`);
		};
		m.customProgramCacheKey = () => `blockhull${thick}`;
		hullMats.set(thick, m);
	}
	return hullMats.get(thick)!;
};
/** hand-drawn block face: flat colour, a few darker pixels, light streaks, a pen border */
const face = (key: string, base: string, dots: string[], border = INK, grassTop?: string) =>
	tex(`duel-${key}`, 64, 64, (c, W, H) => {
		c.fillStyle = base;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 46; i++) {
			c.fillStyle = dots[i % dots.length];
			const s = 4 + Math.floor(hash(i * 3.1 + key.length) * 3) * 2;
			c.fillRect(Math.floor(hash(i * 1.7 + key.length) * 15) * 4, Math.floor(hash(i * 5.3 + key.length) * 15) * 4, s, 4);
		}
		if (grassTop) {
			c.fillStyle = grassTop;
			c.fillRect(0, 0, W, 14);
			for (let x = 0; x < W; x += 8) c.fillRect(x, 14, 4, 4 + Math.floor(hash(x) * 3) * 4);
		}
		c.strokeStyle = border;
		c.lineWidth = 3;
		c.strokeRect(1.5, 1.5, W - 3, H - 3);
	});
const blockMats = () => {
	const L = (m: THREE.Texture) => {
		m.magFilter = THREE.NearestFilter;
		return new THREE.MeshLambertMaterial({map: m});
	};
	const grassTop = L(face('grassTop', '#7cc25a', ['#6aae4a', '#8fd06a', '#5f9e44']));
	const grassSide = L(face('grassSide', '#9a6a44', ['#86593a', '#ad7a52'], INK, '#7cc25a'));
	const dirt = L(face('dirt', '#9a6a44', ['#86593a', '#ad7a52', '#7a4f32']));
	const stone = L(face('stone', '#9aa0a8', ['#868c94', '#b0b6bd', '#7b8189']));
	const crystal = L(face('crystal', '#5fd6e8', ['#9ff0fa', '#3ab4c8', '#ffffff']));
	const wood = L(face('wood', '#8a5a34', ['#6e4628', '#a06a40']));
	const blossom = L(face('blossom', '#f6a8c8', ['#ffd0e2', '#e88ab0', '#ffffff']));
	const cloud = new THREE.MeshLambertMaterial({color: '#ffffff'});
	return {grass: [grassSide, grassSide, grassTop, dirt, grassSide, grassSide], dirt, stone, crystal, wood, blossom, cloud};
};

// ---------------- the floating island (blocks) ----------------
type Cell = {x: number; y: number; z: number; m: 'grass' | 'dirt' | 'stone' | 'crystal' | 'wood' | 'blossom'};
const SMASH1: V3 = [0, 0, 1.0];
const EDGE_HOLE = (x: number, z: number) => x === 10 && (z === -1 || z === -2);
const ISLAND: Cell[] = (() => {
	const out: Cell[] = [];
	for (let x = -12; x <= 12; x++)
		for (let z = -12; z <= 12; z++) {
			const a = Math.atan2(z, x);
			const R = 10.6 + Math.sin(a * 3) * 0.9 + Math.sin(a * 7 + 1) * 0.5;
			const r = Math.hypot(x, z);
			if (r > R && !(x === 10 && z >= -3 && z <= 0)) continue;
			const depth = 2 + Math.floor(Math.pow(Math.max(0, 1 - r / (R + 1)), 0.8) * 10 + hash(x * 7 + z) * 2);
			for (let d = 0; d < depth; d++) {
				const y = -d;
				const m: Cell['m'] = d === 0 ? 'grass' : d < 3 ? 'dirt' : hash(x * 13 + z * 7 + d) > 0.93 ? 'crystal' : 'stone';
				out.push({x, y, z, m});
			}
		}
	// blossom trees + a small hill + broken pillar (all original)
	const tree = (tx: number, tz: number, h: number) => {
		for (let i = 1; i <= h; i++) out.push({x: tx, y: i, z: tz, m: 'wood'});
		for (let dx = -2; dx <= 2; dx++)
			for (let dz = -2; dz <= 2; dz++)
				for (let dy = 0; dy <= 2; dy++) {
					if (Math.abs(dx) + Math.abs(dz) + dy > 4 || (dx === 0 && dz === 0 && dy < 2)) continue;
					if (hash(tx * 3 + dx * 7 + dz * 11 + dy) > 0.85) continue;
					out.push({x: tx + dx, y: h + dy, z: tz + dz, m: 'blossom'});
				}
	};
	tree(-7, -6, 4);
	tree(6, 6, 5);
	tree(-6, 7, 4);
	for (const [x, z] of [[-8, 2], [-8, 3], [-9, 2], [-7, 3]] as [number, number][]) out.push({x, y: 1, z, m: 'grass'});
	for (let i = 1; i <= 4; i++) out.push({x: 4, y: i, z: -7, m: 'stone'});
	for (let i = 1; i <= 2; i++) out.push({x: 6, y: i, z: -7, m: 'stone'});
	return out;
})();
const isCrater = (c: Cell) => (c.y === 0 && Math.hypot(c.x - SMASH1[0], c.z - SMASH1[2]) < 1.7) || (c.y >= -1 && c.y <= 0 && EDGE_HOLE(c.x, c.z));
const Island: React.FC<{t: number}> = ({t}) => {
	const mats = useMemo(blockMats, []);
	const groups = useMemo(() => {
		const geo = new THREE.BoxGeometry(1, 1, 1);
		const mk = (cells: Cell[], mat: THREE.Material | THREE.Material[]) => {
			const im = new THREE.InstancedMesh(geo, mat, Math.max(1, cells.length));
			const h = new THREE.InstancedMesh(geo, hull(0.035), Math.max(1, cells.length));
			const M = new THREE.Matrix4();
			cells.forEach((c, i) => {
				M.makeTranslation(c.x, c.y - 0.5, c.z);
				im.setMatrixAt(i, M);
				h.setMatrixAt(i, M);
			});
			im.count = h.count = cells.length;
			im.castShadow = true;
			im.receiveShadow = true;
			im.frustumCulled = h.frustumCulled = false;
			return [im, h];
		};
		const by = (m: Cell['m'], crater: boolean) => ISLAND.filter((c) => c.m === m && isCrater(c) === crater);
		const keys: Cell['m'][] = ['grass', 'dirt', 'stone', 'crystal', 'wood', 'blossom'];
		const solid = new THREE.Group();
		const crater1 = new THREE.Group();
		const crater2 = new THREE.Group();
		for (const k of keys) {
			const mat = (mats as unknown as Record<string, THREE.Material | THREE.Material[]>)[k];
			mk(by(k, false), mat).forEach((o) => solid.add(o));
			const c1 = ISLAND.filter((c) => c.m === k && isCrater(c) && !EDGE_HOLE(c.x, c.z));
			const c2 = ISLAND.filter((c) => c.m === k && isCrater(c) && EDGE_HOLE(c.x, c.z));
			if (c1.length) mk(c1, mat).forEach((o) => crater1.add(o));
			if (c2.length) mk(c2, mat).forEach((o) => crater2.add(o));
		}
		return {solid, crater1, crater2};
	}, [mats]);
	return (
		<group>
			<primitive object={groups.solid} />
			{t < evs('smash')[0].t && <primitive object={groups.crater1} />}
			{t < evs('smash')[1].t && <primitive object={groups.crater2} />}
		</group>
	);
};
/** small ink box (single) */
const geoCache = new Map<string, THREE.BoxGeometry>();
const boxGeo = (s: V3) => {
	const k = s.join(',');
	if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(...s));
	return geoCache.get(k)!;
};
const B: React.FC<{p?: V3; s: V3; c: string; r?: V3; e?: string; ei?: number; o?: number; ol?: number}> = ({p, s, c, r, e, ei = 0, o, ol = 0.02}) => (
	<group position={p} rotation={r}>
		<mesh geometry={boxGeo(s)} castShadow={o === undefined}>
			<meshLambertMaterial color={c} emissive={e ?? '#000000'} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} depthWrite={o === undefined} />
		</mesh>
		{o === undefined && ol > 0 && <mesh geometry={boxGeo(s)} material={hull(ol)} />}
	</group>
);

// ---------------- the fighters (original designs) ----------------
interface Pose {
	p: V3;
	yaw: number;
	flip: number;
	roll: number;
	crouch: number;
	lean: number;
	twist: number;
	hy: number; // head yaw
	hp: number; // head pitch
	aLp: number;
	aLr: number;
	aRp: number;
	aRr: number;
	lL: number;
	lR: number;
	wL: number;
	wR: number;
	run: number;
	glow: number;
	kneel: number;
}
const DEF: Pose = {p: [0, 0, 0], yaw: 0, flip: 0, roll: 0, crouch: 0, lean: 0, twist: 0, hy: 0, hp: 0, aLp: 0, aLr: 0.08, aRp: 0, aRr: -0.08, lL: 0, lR: 0, wL: -1.2, wR: -1.2, run: 0, glow: 0, kneel: 0};
type Key = [number, Partial<Pose>, ('io' | 'o' | 'l' | 'h')?];
const track = (keys: Key[]) => {
	const full: [number, Pose, string][] = [];
	let cur = {...DEF};
	for (const [t, p, e] of keys) {
		cur = {...cur, ...p};
		full.push([t, {...cur}, e ?? 'io']);
	}
	return (t: number): Pose => {
		if (t <= full[0][0]) return full[0][1];
		for (let i = 1; i < full.length; i++) {
			if (t < full[i][0]) {
				const [t0, a] = full[i - 1];
				const [t1, b, e] = full[i];
				let x = (t - t0) / (t1 - t0);
				x = e === 'o' ? 1 - Math.pow(1 - x, 3) : e === 'l' ? x : e === 'h' ? 0 : ease(x);
				const out = {} as Pose;
				for (const k of Object.keys(a) as (keyof Pose)[]) {
					const va = a[k];
					const vb = b[k];
					(out as unknown as Record<string, unknown>)[k] = Array.isArray(va) ? (va as number[]).map((v, j) => lerp(v, (vb as number[])[j], x)) : lerp(va as number, vb as number, x);
				}
				return out;
			}
		}
		return full[full.length - 1][1];
	};
};
const PI = Math.PI;
// ---- the knight ----
const KN = track([
	[0, {p: [0, 0, -5], yaw: 0, aRp: -2.6, aRr: -0.3, wR: 0.4, aLp: -0.3}],
	[8.4, {}],
	[8.8, {aRp: -0.6, aRr: -0.2, wR: -1.6, crouch: 0.05}],
	[9.0, {aRp: -0.4, wR: -1.75, crouch: 0.12, lean: 0.15}, 'o'],
	[10.0, {crouch: 0, lean: 0, aLp: -0.4}],
	[16.0, {hp: -0.08}],
	[22.4, {aRp: -0.5, wR: -2.4, aLp: -0.9, aLr: 0.1}],
	[22.6, {run: 1, lean: 0.25}],
	[25.6, {p: [0, 0, -0.75], run: 1}, 'l'],
	[25.9, {run: 0, lean: 0.1, aRp: -1.3, aRr: -0.45, wR: -0.2, aLp: -1.3, aLr: 0.45, crouch: 0.15}],
	[26.0, {p: [0, 0, -0.65]}],
	[27.8, {}],
	[28.25, {p: [0, 0, -0.75], aRp: -1.7, wR: 0.0}, 'o'],
	[28.95, {p: [0, 0, -0.85], aRp: -0.9, wR: -0.5}, 'o'],
	[29.65, {p: [0, 0, -1.0], aRp: -1.4, wR: -0.1, twist: 0.3}, 'o'],
	[31.0, {aRp: -1.6, aRr: -1.3, wR: -1.5, twist: 1.1, aLp: -0.6, crouch: 0.1}],
	[31.6, {}],
	[32.0, {aRp: -1.5, aRr: -1.0, twist: -1.2, wR: -1.5}, 'o'],
	[32.6, {twist: -1.0}],
	[33.0, {twist: 0, aRp: -0.6, aRr: -0.2, wR: -1.4}],
	[34.2, {aRp: -3.0, aRr: 0, wR: 0.2, aLp: -3.0, aLr: 0, crouch: 0.15, glow: 1}],
	[34.6, {crouch: 0.25}],
	[35.2, {p: [0, 2.6, 0.0], crouch: 0, lean: -0.2}, 'o'],
	[35.75, {p: [0, 0.4, 0.4], aRp: -1.2, aLp: -1.2, wR: -1.9, lean: 0.4}],
	[36.0, {p: [0, 0, 0.5], aRp: -0.9, aLp: -0.9, wR: -2.1, lean: 0.55, crouch: 0.3, glow: 0}, 'o'],
	[37.2, {lean: 0.2, crouch: 0.1}],
	[38.0, {lean: 0, crouch: 0, aRp: -0.7, wR: -1.5, aLp: -0.3}],
	[39.0, {hy: 0.6}],
	[40.4, {hy: -0.6}],
	[41.8, {hy: 0.2}],
	[43.55, {hy: 0, yaw: 0}],
	[44.0, {yaw: PI, aRp: -1.4, aRr: -0.45, wR: -0.3, aLp: -1.4, aLr: 0.45, crouch: 0.12}, 'o'],
	[45.6, {p: [0, 0, 0.6], lean: 0.1}],
	[46.0, {p: [-0.3, 0, 0.3]}],
	[48.6, {p: [-0.7, 0, -1.2], yaw: PI / 2}],
	[49.3, {lean: -0.1}],
	[49.5, {lean: 0.35, aRp: -1.7, aLp: -1.7}, 'o'],
	[50.4, {lean: 0, aRp: -0.6, wR: -1.5, aLp: -0.3, crouch: 0}],
	[52.5, {}],
	[56.0, {p: [8.8, 0, -1.2], run: 0.45}, 'l'],
	[56.3, {run: 0}],
	[57.6, {aRp: -3.0, aRr: 0, wR: 0.3, aLp: -3.0, aLr: 0, lean: -0.2, glow: 0.6}],
	[58.0, {}],
	[58.3, {aRp: -1.0, aLp: -1.0, wR: -2.0, lean: 0.5, crouch: 0.2, glow: 0}, 'o'],
	[60.2, {}],
	[60.5, {p: [9.7, 0, -1.2], lean: 0.6, aRp: -2.6, aRr: -1.2, aLp: -2.6, aLr: 1.2}, 'o'],
	[60.9, {aRr: -0.6, aLr: 0.6, aRp: -3.2, aLp: -0.4}],
	[61.3, {aRr: -1.3, aLr: 1.3, aRp: -0.4, aLp: -3.2}],
	[61.7, {lean: 0, aRp: -0.6, aRr: -0.1, aLp: -0.3, aLr: 0.1, wR: -1.5}],
	[62.4, {yaw: -PI / 2}],
	[64.0, {p: [7.0, 0, -1.2], run: 0.4}],
	[64.2, {run: 0, aRp: -2.4, aRr: -0.2, wR: 0.5, aLp: -1.2, crouch: 0.15, glow: 1}],
	[66.0, {crouch: 0.28}],
	[66.6, {p: [5.9, 2.6, -1.2], crouch: 0, lean: 0.2, aRp: -3.0, wR: 0.4}, 'o'],
	[67.2, {p: [5.2, 3.2, -1.2], aRp: -1.4, wR: -1.5, lean: 0.4}],
	[68.5, {p: [5.15, 3.25, -1.2]}],
	[69.6, {p: [7.6, 0, -1.2], yaw: PI / 2, kneel: 1, lean: 0.25, aRp: -0.4, wR: -1.9, aLp: -0.2, glow: 0}, 'o'],
	[72.4, {hp: 0}],
	[73.6, {hp: 0.5, aRp: -1.3, wR: -1.6}],
	[74.4, {}],
	[75.0, {flip: PI / 2, p: [7.6, 0.25, -1.2], kneel: 0, lean: 0, aRp: -2.9, aLp: -2.9}, 'o'],
	[84.6, {}],
	[85.0, {aRp: -1.6, aRr: -0.1}, 'o'],
	[90, {}],
]);
// ---- the ninja ----
const NJ = track([
	[0, {p: [0, 30, 5], yaw: PI, flip: 0}],
	[11.2, {p: [0, 22, 5], flip: -0.4, aLp: -2.8, aRp: -2.8, lL: -0.3, lR: 0.4}],
	[12.55, {p: [0, 0.3, 5], flip: 0, aLp: -0.6, aRp: -0.6}, 'l'],
	[12.6, {p: [0, 0, 5], crouch: 0.55, kneel: 1, lean: 0.45, aRp: 0.6, aRr: -0.25, aLp: -1.2, aLr: 0.5}, 'o'],
	[13.4, {}],
	[14.2, {crouch: 0, kneel: 0, lean: 0.05, aRp: -0.3, aLp: -0.3, aRr: -0.35, aLr: 0.35}],
	[14.5, {glow: 1, wL: -1.9, wR: -1.9}, 'o'],
	[22.4, {aRp: 0.6, aLp: 0.6, wL: -2.6, wR: -2.6, lean: 0.3}],
	[22.6, {run: 1, lean: 0.55}],
	[25.6, {p: [0, 0, 1.0], run: 1}, 'l'],
	[25.9, {run: 0, aRp: -1.4, aRr: 0.35, wR: -0.6, aLp: -1.4, aLr: -0.35, wL: -0.6, lean: 0.2, crouch: 0.12}],
	[26.0, {p: [0, 0, 0.7]}],
	[27.8, {}],
	[28.0, {aRp: -2.8, wR: -0.8}],
	[28.25, {aRp: -1.0, wR: -1.6, p: [0, 0, 0.6], twist: -0.4}, 'o'],
	[28.7, {aLp: 0.2, wL: -2.0}],
	[28.95, {aLp: -1.4, wL: -0.9, twist: 0.4}, 'o'],
	[29.3, {twist: 1.5, aRr: 1.1}],
	[29.65, {twist: -0.3, aRp: -1.5, aRr: 0.2, wR: -1.5}, 'o'],
	[31.4, {crouch: 0.2}],
	[31.6, {}],
	[32.0, {p: [0, 2.3, 1.9], crouch: 0, flip: -PI * 0.9, aLp: -2.2, aRp: -2.2, lL: -1.2, lR: -1.2}, 'l'],
	[32.4, {p: [0, 1.4, 2.9], flip: -PI * 1.8}, 'l'],
	[32.7, {p: [0, 0, 3.4], flip: -PI * 2, crouch: 0.35, lL: 0, lR: 0, aLp: -0.8, aRp: -0.8}, 'o'],
	[33.4, {crouch: 0.1, flip: -PI * 2}],
	[35.6, {hp: -0.3}],
	[36.0, {}],
	[36.15, {p: [0, 0.4, 4.4], lean: -0.6, crouch: 0}, 'o'],
	[37.2, {p: [0, 0, 6.0], lean: 0.1, crouch: 0.35, kneel: 1, hp: 0}, 'o'],
	[38.5, {}],
	[41.8, {kneel: 0, crouch: 0.2, lean: 0.4, aRp: 0.7, aLp: 0.7, wL: -2.5, wR: -2.5}],
	[42.4, {}],
	[42.6, {p: [2.2, 0, 2.5], yaw: PI + 0.6, run: 0}, 'l'],
	[42.8, {p: [1.6, 0, -1.5], yaw: PI / 2 + 0.3}, 'l'],
	[43.0, {p: [0, 0, -2.4], yaw: 0, crouch: 0.3}, 'o'],
	[43.6, {aRp: -2.7, wR: -0.7, aLp: -2.7, wL: -0.7}],
	[44.0, {p: [0, 0, -0.95], aRp: -1.5, aRr: 0.3, wR: -0.5, aLp: -1.5, aLr: -0.3, wL: -0.5, lean: 0.3, crouch: 0.1}, 'o'],
	[45.6, {p: [0, 0, -1.0]}],
	[46.0, {p: [0.3, 0, -1.1]}],
	[48.6, {p: [0.1, 0, -1.2], yaw: -PI / 2}],
	[49.5, {}],
	[49.7, {p: [1.4, 0.8, -1.2], roll: 0, flip: 0.6, lean: -0.4}, 'o'],
	[50.6, {p: [5.5, 1.2, -1.2], flip: PI * 1.5}, 'l'],
	[51.2, {p: [8.0, 0.0, -1.2], flip: PI * 2, crouch: 0.2, lean: -0.3}, 'l'],
	[51.85, {p: [10.4, 0, -1.2], flip: PI * 2, crouch: 0, aRp: -3.0, aLp: -2.8}, 'o'],
	[52.3, {p: [10.8, -2.0, -1.2], yaw: -PI / 2, aRp: -3.1, aRr: 0, aLp: -2.6, aLr: 0.2, lean: 0, lL: 0.2, lR: -0.2}, 'o'],
	[58.0, {}],
	[58.25, {p: [10.9, -1.6, -1.2], lL: -1.2, lR: -1.2, crouch: 0.2}],
	[58.6, {p: [10.0, 2.4, -1.2], flip: -PI * 0.8, lL: 0, lR: 0, crouch: 0, aRp: -2.5, aLp: -2.5}, 'o'],
	[59.2, {p: [7.6, 2.6, -1.2], flip: -PI * 1.6}, 'l'],
	[59.6, {p: [6.4, 0, -1.2], flip: -PI * 2, crouch: 0.3, aRp: -0.8, aLp: -0.8, wL: -1.9, wR: -1.9}, 'o'],
	[60.0, {crouch: 0, yaw: PI / 2}],
	[60.2, {p: [7.0, 0, -1.2], lR: -1.6, lean: -0.3}, 'o'],
	[60.6, {lR: 0, lean: 0}],
	[62.4, {}],
	[63.8, {p: [2.5, 0, -1.2], yaw: PI / 2, run: 0.5}],
	[64.0, {run: 0, aRp: -1.2, aRr: 0.4, wR: -0.4, aLp: 0.5, wL: -2.6, crouch: 0.2, glow: 1.6}],
	[66.0, {crouch: 0.35}],
	[66.6, {p: [3.6, 2.7, -1.2], crouch: 0, lean: 0.3, aRp: -2.6, aLp: -2.6, wL: -0.5, wR: -0.5}, 'o'],
	[67.2, {p: [4.3, 3.2, -1.2], aRp: -1.5, aLp: -1.5, wL: -1.4, wR: -1.4, lean: 0.5}],
	[68.5, {p: [4.35, 3.25, -1.2]}],
	[69.6, {p: [1.2, 0, -1.2], yaw: -PI / 2, kneel: 1, crouch: 0.4, lean: 0.35, aRp: 0.5, aLp: 0.5, wL: -2.6, wR: -2.6, glow: 1}, 'o'],
	[76.5, {}],
	[77.4, {kneel: 0, crouch: 0, lean: 0, aRp: -0.2, aLp: -0.2}],
	[78.0, {aRp: -2.0, aRr: -0.6, aLp: -2.0, aLr: 0.6, wL: 0.6, wR: 0.6, glow: 0}, 'o'],
	[78.6, {aRp: 0, aLp: 0, aRr: -0.1, aLr: 0.1, wL: 1.6, wR: 1.6}],
	[79.5, {yaw: -PI / 2 + 0.9, hy: 0.3}],
	[90, {}],
]);
/** rig matrices (feet at p). Shared by drawing and by the weapon trails. */
const rig = (q: Pose, t: number) => {
	const M = new THREE.Matrix4;
	const tmp = new THREE.Matrix4();
	const T = (x: number, y: number, z: number) => tmp.clone().makeTranslation(x, y, z);
	const RX = (a: number) => tmp.clone().makeRotationX(a);
	const RY = (a: number) => tmp.clone().makeRotationY(a);
	const RZ = (a: number) => tmp.clone().makeRotationZ(a);
	const bob = q.run * Math.abs(Math.sin(t * 2 * PI * 2.6)) * 0.06 + Math.sin(t * 2.2) * 0.008;
	const sw = q.run * Math.sin(t * 2 * PI * 2.6);
	const kneel = q.kneel;
	const root = M.clone().multiply(T(q.p[0], q.p[1] + bob, q.p[2])).multiply(RY(q.yaw)).multiply(T(0, 1.0, 0)).multiply(RX(q.flip)).multiply(RZ(q.roll)).multiply(T(0, -1.0, 0));
	const hip = root.clone().multiply(T(0, 0.75 - q.crouch - kneel * 0.3, 0));
	const legL = hip.clone().multiply(T(0.13, 0, 0)).multiply(RX(q.lL - sw * 0.9 - kneel * 1.4 - q.crouch * 0.9));
	const legR = hip.clone().multiply(T(-0.13, 0, 0)).multiply(RX(q.lR + sw * 0.9 + kneel * 0.1 + q.crouch * 0.6));
	const chest = hip.clone().multiply(RY(q.twist)).multiply(RX(q.lean + q.run * 0.0));
	const head = chest.clone().multiply(T(0, 0.75, 0)).multiply(RY(q.hy)).multiply(RX(q.hp));
	const armL = chest.clone().multiply(T(0.37, 0.69, 0)).multiply(RX(q.aLp + sw * 0.8)).multiply(RZ(q.aLr));
	const armR = chest.clone().multiply(T(-0.37, 0.69, 0)).multiply(RX(q.aRp - sw * 0.8)).multiply(RZ(q.aRr));
	const handL = armL.clone().multiply(T(0, -0.64, 0));
	const handR = armR.clone().multiply(T(0, -0.64, 0));
	const wpL = handL.clone().multiply(RX(q.wL + PI / 2));
	const wpR = handR.clone().multiply(RX(q.wR + PI / 2));
	return {root, hip, legL, legR, chest, head, armL, armR, wpL, wpR};
};
const At: React.FC<{m: THREE.Matrix4; children: React.ReactNode}> = ({m, children}) => {
	const g = useMemo(() => {
		const o = new THREE.Group();
		o.matrixAutoUpdate = false;
		return o;
	}, []);
	g.matrix.copy(m);
	g.matrixWorldNeedsUpdate = true;
	return <primitive object={g}>{children}</primitive>;
};
const Knight: React.FC<{t: number; q: Pose}> = ({t, q}) => {
	const r = rig(q, t);
	const glow = q.glow;
	const crumble = k01(t, evs('crumble')[0].t, evs('crumble')[0].t + 0.6);
	const cape = Math.sin(t * 3.1) * 0.08 + q.run * 0.5 + 0.1;
	return (
		<group>
			{/* legs + boots */}
			{[r.legL, r.legR].map((m, i) => (
				<At key={i} m={m}>
					<B p={[0, -0.33, 0]} s={[0.25, 0.6, 0.25]} c="#7d858f" />
					<B p={[0, -0.68, 0.02]} s={[0.27, 0.15, 0.3]} c="#4a4f57" />
				</At>
			))}
			<At m={r.chest}>
				<B p={[0, 0.375, 0]} s={[0.5, 0.75, 0.28]} c="#c9ced6" />
				<B p={[0, 0.12, 0]} s={[0.52, 0.09, 0.3]} c="#6b4423" />
				<B p={[0, 0.45, 0.145]} s={[0.16, 0.16, 0.02]} c="#e0762a" />
				{/* cape */}
				<group position={[0, 0.72, -0.15]} rotation={[cape, 0, 0]}>
					<B p={[0, -0.42, -0.02]} s={[0.5, 0.84, 0.04]} c="#b8322a" />
				</group>
			</At>
			<At m={r.head}>
				<B p={[0, 0.24, 0]} s={[0.48, 0.48, 0.48]} c="#d2d7de" />
				<B p={[0, 0.26, 0.241]} s={[0.36, 0.06, 0.01]} c="#141414" />
				<B p={[0.08, 0.26, 0.247]} s={[0.05, 0.03, 0.01]} c="#ffb43a" e="#ffb43a" ei={1} ol={0} />
				<B p={[-0.08, 0.26, 0.247]} s={[0.05, 0.03, 0.01]} c="#ffb43a" e="#ffb43a" ei={1} ol={0} />
				{/* plume */}
				{[0, 1, 2, 3].map((i) => (
					<B key={i} p={[0, 0.52 + Math.sin(i * 0.9) * 0.08, 0.1 - i * 0.12 - Math.sin(t * 4 + i) * 0.015]} s={[0.08, 0.12, 0.12]} c="#d8382a" />
				))}
			</At>
			{[r.armL, r.armR].map((m, i) => (
				<At key={i} m={m}>
					<B p={[0, -0.24, 0]} s={[0.22, 0.48, 0.22]} c="#bfc5cd" />
					<B p={[0, -0.56, 0]} s={[0.24, 0.18, 0.24]} c="#5d646c" />
				</At>
			))}
			{/* the hammer */}
			<At m={r.wpR}>
				<B p={[0, -0.45, 0]} s={[0.07, 1.25, 0.07]} c="#7a4f2e" />
				<B p={[0, -0.05, 0]} s={[0.09, 0.06, 0.09]} c="#5d646c" />
				{crumble < 1 ? (
					<group position={[0, -1.12, 0]}>
						<B s={[0.32, 0.3, 0.55]} c={glow > 0 ? mixC('#8f959c', '#ff8a2a', glow * 0.7) : '#8f959c'} e={glow > 0 ? '#ff6a1a' : undefined} ei={glow * 0.6} />
						<B p={[0, 0, 0.29]} s={[0.26, 0.24, 0.04]} c="#6c737a" />
						<B p={[0, 0, -0.29]} s={[0.26, 0.24, 0.04]} c="#6c737a" />
						{glow > 0.2 && <Glow p={[0, 0, 0]} s={1.4 * glow} c="#ff8a3a" o={0.6 * glow} />}
						{crumble > 0 && [-0.1, 0.06, 0.15].map((z, i) => <B key={i} p={[0.165, 0.02 * i, z]} s={[0.005, 0.22, 0.02]} r={[0.6 * (i - 1), 0, 0]} c={INK} ol={0} />)}
					</group>
				) : null}
			</At>
			{/* white flag at the very end */}
			{t > evs('flag')[0].t - 0.1 && (
				<At m={r.wpL}>
					<B p={[0, -0.35, 0]} s={[0.03, 0.7, 0.03]} c="#8a5a34" />
					<B p={[0, -0.6, 0.14]} s={[0.01, 0.2, 0.26]} c="#ffffff" r={[Math.sin(t * 6) * 0.15, 0, 0]} />
				</At>
			)}
		</group>
	);
};
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const BLADE = 0.8;
const Ninja: React.FC<{t: number; q: Pose; ghost?: number}> = ({t, q, ghost}) => {
	const r = rig(q, t);
	const o = ghost;
	const tailA = Math.sin(t * 7) * 0.2 - 0.6 - q.run * 0.5;
	const bladeC = mixC('#bfeef6', '#5ff0ff', q.glow);
	return (
		<group>
			{[r.legL, r.legR].map((m, i) => (
				<At key={i} m={m}>
					<B p={[0, -0.33, 0]} s={[0.24, 0.6, 0.24]} c={o ? '#5ff0ff' : '#2c3a5a'} o={o} />
					<B p={[0, -0.68, 0.02]} s={[0.25, 0.14, 0.28]} c={o ? '#5ff0ff' : '#141820'} o={o} />
				</At>
			))}
			<At m={r.chest}>
				<B p={[0, 0.375, 0]} s={[0.48, 0.75, 0.26]} c={o ? '#5ff0ff' : '#26324e'} o={o} />
				<B p={[0, 0.14, 0]} s={[0.5, 0.07, 0.28]} c={o ? '#5ff0ff' : '#141820'} o={o} />
				{!o && <B p={[0, 0.6, 0.0]} s={[0.52, 0.12, 0.3]} c="#d8382a" />}
				{/* scarf tail */}
				{!o && (
					<group position={[0.12, 0.6, -0.15]} rotation={[tailA, 0.2, 0]}>
						<B p={[0, 0.0, -0.32]} s={[0.12, 0.04, 0.62]} c="#d8382a" />
					</group>
				)}
			</At>
			<At m={r.head}>
				<B p={[0, 0.24, 0]} s={[0.46, 0.46, 0.46]} c={o ? '#5ff0ff' : '#26324e'} o={o} />
				{!o && <B p={[0, 0.26, 0.231]} s={[0.4, 0.12, 0.01]} c="#e8b48a" />}
				{!o && <B p={[0.09, 0.26, 0.237]} s={[0.07, 0.05, 0.01]} c="#141414" ol={0} />}
				{!o && <B p={[-0.09, 0.26, 0.237]} s={[0.07, 0.05, 0.01]} c="#141414" ol={0} />}
				{!o && <B p={[0, 0.4, 0]} s={[0.48, 0.07, 0.48]} c="#d8382a" />}
				{!o && (
					<group position={[0, 0.4, -0.24]} rotation={[tailA * 0.8, 0, 0]}>
						<B p={[0.06, 0, -0.18]} s={[0.05, 0.04, 0.36]} c="#d8382a" />
						<B p={[-0.06, -0.03, -0.16]} s={[0.05, 0.04, 0.32]} c="#d8382a" />
					</group>
				)}
			</At>
			{[r.armL, r.armR].map((m, i) => (
				<At key={i} m={m}>
					<B p={[0, -0.27, 0]} s={[0.2, 0.54, 0.2]} c={o ? '#5ff0ff' : '#2c3a5a'} o={o} />
					<B p={[0, -0.58, 0]} s={[0.21, 0.12, 0.21]} c={o ? '#5ff0ff' : '#141820'} o={o} />
				</At>
			))}
			{!o &&
				[r.wpL, r.wpR].map((m, i) => (
					<At key={i} m={m}>
						<B p={[0, 0.06, 0]} s={[0.05, 0.16, 0.05]} c="#141820" />
						<B p={[0, -0.03, 0]} s={[0.16, 0.03, 0.06]} c="#c9a24a" />
						{q.glow > 0.05 && <B p={[0, -0.05 - (BLADE / 2) * Math.min(1, q.glow), 0]} s={[0.05, BLADE * Math.min(1, q.glow), 0.02]} c={bladeC} e="#5ff0ff" ei={0.4 + q.glow * 0.4} ol={0.015} />}
						{q.glow > 0.3 && <Glow p={[0, -0.45, 0]} s={0.9 * Math.min(1.6, q.glow)} c="#5ff0ff" o={0.35 * Math.min(1, q.glow)} />}
					</At>
				))}
		</group>
	);
};
/** glowing trail behind a blade tip (sampled from the rig over the last moments) */
const Trail: React.FC<{t: number; trackF: (t: number) => Pose; side: 'L' | 'R'; color: string; len?: number; base?: number; tip?: number}> = ({t, trackF, side, color, len = 0.16, base = 0.2, tip = BLADE}) => {
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const N = 12;
	const pos = new Float32Array(N * 2 * 3);
	let speed = 0;
	let prev: THREE.Vector3 | null = null;
	for (let i = 0; i < N; i++) {
		const tt = t - (i / (N - 1)) * len;
		const r = rig(trackF(tt), tt);
		const w = side === 'L' ? r.wpL : r.wpR;
		const a = new THREE.Vector3(0, -tip, 0).applyMatrix4(w);
		const b = new THREE.Vector3(0, -base, 0).applyMatrix4(w);
		pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
		if (prev) speed += a.distanceTo(prev);
		prev = a;
	}
	geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	const idx: number[] = [];
	for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
	geo.setIndex(idx);
	const op = Math.min(0.75, Math.max(0, (speed - 0.35) * 0.6));
	if (op <= 0.02) return null;
	return (
		<mesh geometry={geo}>
			<meshBasicMaterial color={color} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
		</mesh>
	);
};

// ---------------- effects ----------------
/** cartoon smoke puffs: round ink-outlined balls that grow, drift up, then shrink away */
const sphereGeo = new THREE.SphereGeometry(1, 16, 12);
const Puff: React.FC<{p: V3; r: number; c?: string}> = ({p, r, c = '#e9e4dc'}) =>
	r <= 0.01 ? null : (
		<group position={p} scale={r}>
			<mesh geometry={sphereGeo}>
				<meshLambertMaterial color={c} />
			</mesh>
			<mesh geometry={sphereGeo} material={hull(0.035)} />
		</group>
	);
const Burst: React.FC<{t: number; t0: number; p: V3; n: number; size: number; spread: number; rise?: number; life?: number; c?: string; seed?: number}> = ({t, t0, p, n, size, spread, rise = 0.6, life = 1.6, c, seed = 0}) => {
	const x = (t - t0) / life;
	if (x < 0 || x > 1) return null;
	return (
		<group>
			{Array.from({length: n}, (_, i) => {
				const a = hash(i * 3.3 + seed) * PI * 2;
				const out = (1 - Math.pow(1 - x, 2.4)) * spread * (0.5 + hash(i * 7.7 + seed) * 0.6);
				const s = size * (0.6 + hash(i * 1.9 + seed) * 0.6) * Math.sin(Math.min(1, x * 1.6) * PI * 0.5) * (1 - Math.pow(x, 3));
				return <Puff key={i} p={[p[0] + Math.cos(a) * out, p[1] + 0.15 + x * rise * (0.6 + hash(i) * 0.8), p[2] + Math.sin(a) * out]} r={s} c={c} />;
			})}
		</group>
	);
};
/** square sparks: little glowing cubes flung out with gravity */
const Sparks: React.FC<{t: number; t0: number; p: V3; n: number; c?: string; speed?: number; life?: number; seed?: number}> = ({t, t0, p, n, c = '#ffe27a', speed = 4.5, life = 0.7, seed = 0}) => {
	const x = t - t0;
	if (x < 0 || x > life) return null;
	const k = 1 - x / life;
	return (
		<group>
			{Array.from({length: n}, (_, i) => {
				const a = hash(i * 2.1 + seed) * PI * 2;
				const el = (hash(i * 5.7 + seed) - 0.3) * 1.6;
				const v = speed * (0.4 + hash(i * 9.1 + seed) * 0.8);
				const dx = Math.cos(a) * Math.cos(el) * v * x;
				const dz = Math.sin(a) * Math.cos(el) * v * x;
				const dy = Math.sin(el) * v * x - 4.9 * x * x;
				const s = 0.07 * k * (0.6 + hash(i) * 0.8);
				return <B key={i} p={[p[0] + dx, p[1] + dy, p[2] + dz]} s={[s, s, s]} c={c} e={c} ei={1} ol={0} r={[x * 9 + i, x * 7, 0]} />;
			})}
		</group>
	);
};
/** block debris thrown up by a smash */
const Debris: React.FC<{t: number; t0: number; p: V3; n: number; seed?: number}> = ({t, t0, p, n, seed = 0}) => {
	const x = t - t0;
	if (x < 0 || x > 4) return null;
	const cols = ['#7cc25a', '#9a6a44', '#9aa0a8', '#86593a'];
	return (
		<group>
			{Array.from({length: n}, (_, i) => {
				const a = hash(i * 2.9 + seed) * PI * 2;
				const v = 2 + hash(i * 4.1 + seed) * 4;
				const vy = 5 + hash(i * 6.3 + seed) * 5;
				const s = 0.18 + hash(i * 8.1 + seed) * 0.3;
				return <B key={i} p={[p[0] + Math.cos(a) * v * x, p[1] + vy * x - 4.9 * x * x, p[2] + Math.sin(a) * v * x]} s={[s, s, s]} c={cols[i % 4]} r={[x * (2 + i % 3), x * 3, x]} />;
			})}
		</group>
	);
};
const ringGeo = new THREE.RingGeometry(0.85, 1, 64);
const Shock: React.FC<{t: number; t0: number; p: V3; R: number; c?: string; life?: number; tilt?: V3}> = ({t, t0, p, R, c = '#ffffff', life = 0.7, tilt}) => {
	const x = (t - t0) / life;
	if (x < 0 || x > 1) return null;
	const r = 0.2 + (1 - Math.pow(1 - x, 3)) * R;
	return (
		<mesh geometry={ringGeo} position={p} rotation={tilt ?? [-PI / 2, 0, 0]} scale={r}>
			<meshBasicMaterial color={c} transparent opacity={(1 - x) * 0.85} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
		</mesh>
	);
};
/** the big smoke cloud from the smash; the ninja's dash parts it */
const SMOKE = Array.from({length: 46}, (_, i) => {
	const a = hash(i * 3.7) * PI * 2;
	const d = 0.4 + Math.sqrt(hash(i * 1.3)) * 3.6;
	return {x: SMASH1[0] + Math.cos(a) * d, z: SMASH1[2] + Math.sin(a) * d, y: 0.4 + hash(i * 5.1) * 1.8, r: 0.5 + hash(i * 2.2) * 0.6, d: hash(i * 9.9)};
});
const DASH_PATH: V3[] = [[0, 1, 6], [2.2, 1, 2.5], [1.6, 1, -1.5], [0, 1, -2.4]];
const BigSmoke: React.FC<{t: number}> = ({t}) => {
	const t0 = evs('smash')[0].t;
	if (t < t0 || t > 47) return null;
	const grow = ease(k01(t, t0, t0 + 1.2));
	const fade = 1 - ease(k01(t, 43.3, 44.5));
	const dashT = evs('dash')[0].t;
	return (
		<group>
			{SMOKE.map((s, i) => {
				let x = s.x + Math.sin(t * 0.3 + i) * 0.2;
				let z = s.z + Math.cos(t * 0.27 + i) * 0.2;
				// pushed aside by the dash
				if (t > dashT + 0.05) {
					let best = 99;
					let push: V3 = [0, 0, 0];
					for (let k = 0; k < DASH_PATH.length - 1; k++) {
						const A = DASH_PATH[k];
						const Bp = DASH_PATH[k + 1];
						const ux = Bp[0] - A[0];
						const uz = Bp[2] - A[2];
						const L = Math.hypot(ux, uz);
						const u = Math.max(0, Math.min(1, ((x - A[0]) * ux + (z - A[2]) * uz) / (L * L)));
						const px = A[0] + ux * u;
						const pz = A[2] + uz * u;
						const dd = Math.hypot(x - px, z - pz);
						if (dd < best) {
							best = dd;
							push = [(x - px) / (dd + 1e-4), 0, (z - pz) / (dd + 1e-4)];
						}
					}
					const k = ease(k01(t, dashT, dashT + 0.6)) * Math.max(0, 1.6 - best) * 0.9;
					x += push[0] * k;
					z += push[2] * k;
				}
				return <Puff key={i} p={[x, s.y + (t - t0) * 0.06, z]} r={s.r * grow * fade * (0.9 + 0.1 * Math.sin(t + i))} c={mixC('#ece6dc', '#c9c1b4', s.d)} />;
			})}
		</group>
	);
};
const Petals: React.FC<{t: number}> = ({t}) => (
	<group>
		{Array.from({length: 40}, (_, i) => {
			const u = ((t * 0.08 + hash(i * 3.3)) % 1 + 1) % 1;
			const x = -14 + u * 28;
			const y = 0.5 + hash(i * 1.7) * 5 + Math.sin(t * 1.3 + i) * 0.3;
			const z = -10 + hash(i * 5.9) * 20;
			return <B key={i} p={[x, y, z]} s={[0.07, 0.07, 0.02]} r={[t * 2 + i, t * 1.5 + i, 0]} c="#f6a8c8" ol={0} />;
		})}
	</group>
);
const Embers: React.FC<{t: number; p: V3; on: number; c: string; seed?: number}> = ({t, p, on, c, seed = 0}) =>
	on <= 0.02 ? null : (
		<group>
			{Array.from({length: 14}, (_, i) => {
				const u = ((t * 0.7 + hash(i * 2.7 + seed)) % 1 + 1) % 1;
				const a = hash(i * 7.3 + seed) * PI * 2 + t * 1.5;
				const r = 0.5 + hash(i * 4.4 + seed) * 0.5;
				return <B key={i} p={[p[0] + Math.cos(a) * r * (1 - u * 0.5), p[1] + u * 2.2, p[2] + Math.sin(a) * r * (1 - u * 0.5)]} s={[0.06 * on, 0.06 * on, 0.06 * on]} c={c} e={c} ei={1} ol={0} />;
			})}
		</group>
	);
const skyTex = () =>
	tex('duel-sky', 512, 512, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#3b2f6e');
		g.addColorStop(0.32, '#8a4f8e');
		g.addColorStop(0.46, '#f08a5a');
		g.addColorStop(0.52, '#ffd08a');
		g.addColorStop(0.6, '#f2a07a');
		g.addColorStop(1, '#6a4a7e');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 120; i++) {
			c.fillStyle = `rgba(255,255,255,${0.3 + hash(i) * 0.6})`;
			c.fillRect(hash(i * 3.1) * W, hash(i * 7.7) * H * 0.3, 2, 2);
		}
	});
const Sky: React.FC<{t: number; dark: number}> = ({t, dark}) => (
	<group>
		<mesh>
			<sphereGeometry args={[900, 32, 16]} />
			<meshBasicMaterial map={skyTex()} side={THREE.BackSide} toneMapped={false} fog={false} color={mixC('#ffffff', '#887799', dark)} />
		</mesh>
		{/* low sun */}
		<mesh position={[-120, 26, -400]}>
			<circleGeometry args={[46, 48]} />
			<meshBasicMaterial color="#fff0b8" toneMapped={false} fog={false} />
		</mesh>
		<Glow p={[-120, 26, -398]} s={260} c="#ffb070" o={0.55} />
		{/* block clouds around and below the island */}
		{Array.from({length: 22}, (_, i) => {
			const a = hash(i * 2.3) * PI * 2;
			const d = 26 + hash(i * 4.7) * 70;
			const y = -14 + hash(i * 6.1) * 22;
			const drift = ((t * 0.6 + hash(i) * 100) % 200) - 100;
			return (
				<group key={i} position={[Math.cos(a) * d + drift * 0.05, y, Math.sin(a) * d]}>
					{Array.from({length: 4}, (_, k) => (
						<B key={k} p={[k * 2.2 - 3, (hash(i + k) - 0.5) * 0.6, (hash(i * k + 1) - 0.5) * 2]} s={[3 + hash(i + k * 3) * 2, 1.2, 2.6]} c="#fff4ea" ol={0.05} />
					))}
				</group>
			);
		})}
		{/* distant small islands */}
		{[[-60, 6, -90], [70, -4, -110], [-90, -10, 40]].map((p, i) => (
			<group key={i} position={p as V3} scale={2.5 + i}>
				<B s={[4, 1, 4]} c="#7cc25a" />
				<B p={[0, -1.2, 0]} s={[3, 1.4, 3]} c="#9a6a44" />
				<B p={[0, -2.5, 0]} s={[1.8, 1.4, 1.8]} c="#9aa0a8" />
			</group>
		))}
	</group>
);
const shakeAt = (t: number) => {
	let s = 0;
	for (const e of EVENTS) {
		const pow = e.k === 'smash' ? 0.25 : e.k === 'final' ? 0.3 : e.k === 'clash' ? 0.12 : e.k === 'land' ? 0.07 : e.k === 'fall' ? 0.08 : e.k === 'block' || e.k === 'kick' ? 0.05 : 0;
		const x = t - e.t;
		if (pow && x >= 0 && x < 0.7) s += pow * (1 - x / 0.7);
	}
	return s;
};

// ---------------- the scene ----------------
const World: React.FC<{t: number}> = ({t}) => {
	const kq = KN(t);
	const nq = NJ(t);
	const sh = shakeAt(t);
	const dark = Math.max(ease(k01(t, 62.5, 65)) * (1 - ease(k01(t, 68.5, 71))) * 0.45, 0);
	const ghosts = t > evs('dash')[0].t - 0.1 && t < 43.3;
	return (
		<group>
			<InkLights focus={[3, 1, 0]} area={14} sun={[-10, 14, -18]} bg="#f2a07a" sunI={1.25} />
			<pointLight position={[8, 6, 10]} intensity={0.6} distance={60} color="#ffc9a0" />
			<Sky t={t} dark={dark} />
			<group position={[Math.sin(t * 71) * sh, Math.cos(t * 83) * sh * 0.7, Math.sin(t * 57) * sh * 0.5]}>
				<Island t={t} />
				{/* grass tufts + little flowers */}
				{Array.from({length: 60}, (_, i) => {
					const x = Math.round((hash(i * 3.1) - 0.5) * 18);
					const z = Math.round((hash(i * 7.3) - 0.5) * 18);
					if (Math.hypot(x, z) > 9.5 || Math.hypot(x - SMASH1[0], z - SMASH1[2]) < 2 || (Math.abs(z + 1.2) < 1.2 && x > 0)) return null;
					return i % 3 ? <B key={i} p={[x + 0.2, 0.12, z - 0.1]} s={[0.06, 0.24, 0.06]} c="#5f9e44" ol={0} /> : <group key={i}><B p={[x, 0.1, z]} s={[0.03, 0.2, 0.03]} c="#5f9e44" ol={0} /><B p={[x, 0.24, z]} s={[0.1, 0.08, 0.1]} c={i % 2 ? '#ffd23f' : '#f05a6a'} ol={0.01} /></group>;
				})}
				<Knight t={t} q={kq} />
				<Ninja t={t} q={nq} />
				{ghosts && [0.06, 0.12, 0.18].map((d, i) => <Ninja key={i} t={t - d} q={NJ(t - d)} ghost={0.35 - i * 0.1} />)}
				{nq.glow > 0.3 && (
					<>
						<Trail t={t} trackF={NJ} side="L" color="#7ff4ff" />
						<Trail t={t} trackF={NJ} side="R" color="#7ff4ff" />
					</>
				)}
				<Trail t={t} trackF={KN} side="R" color="#ffb070" base={0.95} tip={1.3} len={0.2} />
				<Embers t={t} p={kq.p} on={kq.glow} c="#ffa040" seed={1} />
				<Embers t={t} p={nq.p} on={t > 62.5 && t < 67.2 ? Math.min(1, nq.glow * 0.7) : 0} c="#7ff4ff" seed={2} />
				<Petals t={t} />
				<BigSmoke t={t} />
				{/* per-event effects */}
				{EVENTS.map((e, i) => {
					const p = e.p;
					switch (e.k) {
						case 'thud':
							return <group key={i}><Burst t={t} t0={e.t} p={p} n={10} size={0.35} spread={1.4} rise={0.3} life={1.4} seed={i} /><Shock t={t} t0={e.t} p={[p[0], 0.05, p[2]]} R={2.2} /></group>;
						case 'land':
							return <group key={i}><Burst t={t} t0={e.t} p={p} n={12} size={0.4} spread={1.6} rise={0.4} life={1.5} seed={i} /><Shock t={t} t0={e.t} p={[p[0], 0.05, p[2]]} R={2.6} /></group>;
						case 'step':
							return <Burst key={i} t={t} t0={e.t} p={p} n={5} size={0.2} spread={0.6} rise={0.2} life={0.9} seed={i} />;
						case 'clash':
						case 'block':
						case 'kick':
							return <group key={i}><Sparks t={t} t0={e.t} p={p} n={e.k === 'clash' ? 34 : 18} seed={i} /><Shock t={t} t0={e.t} p={p} R={e.k === 'clash' ? 2.4 : 1.2} tilt={[0, PI / 2, 0]} life={0.45} /><Burst t={t} t0={e.t} p={p} n={6} size={0.22} spread={0.8} rise={0.4} life={0.8} seed={i} /></group>;
						case 'smash':
							return <group key={i}><Debris t={t} t0={e.t} p={p} n={22} seed={i} /><Shock t={t} t0={e.t} p={[p[0], 0.08, p[2]]} R={9} c="#fff4d0" life={1.0} /><Sparks t={t} t0={e.t} p={[p[0], 0.4, p[2]]} n={30} c="#ffb070" speed={6} seed={i} /><Burst t={t} t0={e.t} p={p} n={16} size={0.6} spread={3.2} rise={0.8} life={2.4} seed={i} /></group>;
						case 'final':
							return <group key={i}><Sparks t={t} t0={e.t} p={p} n={60} c="#ffffff" speed={9} life={1.2} seed={i} /><Shock t={t} t0={e.t} p={p} R={40} life={1.6} tilt={[0, PI / 2, 0]} /><Shock t={t} t0={e.t + 0.1} p={p} R={28} c="#7ff4ff" life={1.5} /><Burst t={t} t0={e.t} p={p} n={14} size={0.7} spread={3} rise={0.5} life={2.2} seed={i} /></group>;
						case 'crumble':
							return <Debris key={i} t={t} t0={e.t} p={[p[0] + 0.6, 1.0, p[2] + 0.9]} n={8} seed={i} />;
						case 'fall':
							return <Burst key={i} t={t} t0={e.t} p={[p[0] + 1, 0, p[2]]} n={14} size={0.45} spread={1.8} rise={0.4} life={1.8} seed={i} />;
						case 'grab':
							return <Debris key={i} t={t} t0={e.t} p={p} n={5} seed={i} />;
						case 'ignite':
							return <Sparks key={i} t={t} t0={e.t} p={p} n={20} c="#7ff4ff" speed={2.5} seed={i} />;
						case 'sheath':
							return <Sparks key={i} t={t} t0={e.t} p={p} n={10} c="#7ff4ff" speed={1.6} seed={i} />;
						default:
							return null;
					}
				})}
			</group>
		</group>
	);
};
const C = (pos: V3, look: V3, fov = 42, at?: number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const S = (t0: number, cam: CamKey[], trans?: Shot['trans'], fade = 4): Shot => ({at: t0, cam, trans, fade, scene: (c) => <World t={t0 + c.f / 30} />});
const SHOTS: Shot[] = [
	S(0, [C([34, 16, 52], [0, 1, -2], 44), C([7, 3.6, 10], [0, 1.6, -3.5], 42)], undefined, 0),
	S(5.5, [C([1.7, 0.45, -2.3], [0, 1.7, -5], 46), C([1.1, 0.55, -2.7], [0, 1.7, -5], 46)], 'whip'),
	S(8.4, [C([2.6, 1.3, -1.6], [0, 0.8, -4.6], 42), C([2.3, 1.2, -1.9], [0, 0.8, -4.6], 42)], 'zoom'),
	S(11.0, [C([1.8, 0.5, 9.0], [0, 7, 5], 48), C([2.4, 0.9, 9.6], [0, 1.2, 5], 46, 12.7), C([3.4, 1.4, 9.8], [0, 0.9, 5], 44)], 'whip'),
	S(14.1, [C([0.9, 1.3, 7.1], [0, 1.0, 5], 40), C([0.7, 1.25, 6.8], [0, 1.0, 5], 40)], 'zoom'),
	S(16.0, [C([0.3, 1.74, -3.8], [0, 1.72, -5], 36), C([0.2, 1.74, -3.95], [0, 1.72, -5], 36)], 'zoom'),
	S(18.0, [C([-0.3, 1.74, 3.8], [0, 1.72, 5], 36), C([-0.2, 1.74, 3.95], [0, 1.72, 5], 36)], 'whip'),
	S(20.0, [C([8, 1.6, 0.4], [0, 1.2, 0], 44), C([6.6, 1.4, 0.2], [0, 1.2, 0], 44)], 'dissolve'),
	S(22.4, [C([1.0, 1.5, 7.6], [0, 1.1, 2], 46), C([0.9, 1.45, 3.4], [0, 1.1, -2], 46)], 'whip'),
	S(24.4, [C([-1.4, 0.6, 1.8], [0, 1.2, -3], 46), C([-1.2, 0.6, 0.9], [0, 1.2, -1.5], 46)], 'whip'),
	S(26.0, orbitKeys([0, 1.3, 0], 3.2, 1.6, 1.2, 2.6, 26.0, 28.0, 4, 44, 1.3), 'flash'),
	S(28.0, [C([3.4, 1.5, 0.8], [0, 1.2, -0.3], 42), C([3.0, 1.4, 0.4], [0, 1.2, -0.4], 42)], 'whip'),
	S(31.0, [C([5.6, 1.7, 2.2], [0, 2.4, 1.6], 52), C([5.2, 1.4, 3.0], [0, 1.6, 2.6], 52)], 'zoom'),
	S(33.0, [C([1.2, 0.7, 1.8], [0, 2.0, -1.0], 46), C([1.0, 0.6, 1.5], [0, 2.2, -1.0], 46)], 'whip'),
	S(34.6, [C([6.5, 3.0, 6.5], [0, 2, 0.5], 46), C([6.0, 2.4, 6.0], [0, 1.4, 0.8], 46)], 'dissolve'),
	S(36.0, [C([9, 5.0, -5.5], [0, 0.5, 1], 48), C([10.5, 6.0, -6.5], [0, 0.5, 1.5], 48)], 'flash'),
	S(38.0, [C([7.6, 1.2, 1.4], [0, 1.2, 0.8], 44), C([6.8, 1.1, 1.0], [0, 1.2, 0.8], 44)], 'dissolve'),
	S(42.2, [C([8.5, 5.0, 4.5], [1.2, 0.8, 2.5], 46), C([7.5, 4.5, -2.5], [0.4, 0.9, -1.6], 46)], 'whip'),
	S(43.6, orbitKeys([0, 1.4, -0.4], 3.0, 1.6, 1.4, 0.3, 43.6, 46.0, 4, 42, 1.4), 'zoom'),
	S(46.0, orbitKeys([-0.3, 1.4, -0.7], 3.0, 1.7, 0.3, -1.1, 46.0, 49.4, 4, 42, 1.4), 'dissolve'),
	S(49.4, [C([3.5, 2.0, 6.2], [4.5, 0.8, -1.2], 46), C([7.5, 1.6, 4.8], [9.5, 0.2, -1.2], 46)], 'whip'),
	S(52.6, [C([14.4, -1.1, 1.8], [9.6, 0.5, -1.2], 50), C([14.0, -0.9, 1.4], [9.4, 0.7, -1.2], 50)], 'zoom'),
	S(56.0, [C([10.9, 0.35, 0.6], [8.8, 2.4, -1.2], 50), C([10.7, 0.3, 0.4], [8.8, 2.6, -1.2], 50)], 'whip'),
	S(58.0, orbitKeys([8.6, 1.6, -1.2], 4.2, 2.2, 1.3, 3.5, 58.0, 60.0, 5, 46, 1.4), 'flash'),
	S(60.0, [C([8.5, 1.6, 4.6], [9.0, 1.0, -1.2], 44), C([8.8, 1.4, 4.0], [9.3, 1.0, -1.2], 44)], 'whip'),
	S(62.4, [C([4.75, 1.9, 7.0], [4.75, 1.0, -1.2], 44), C([4.75, 1.7, 6.2], [4.75, 1.0, -1.2], 44)], 'dissolve'),
	S(63.9, [C([4.0, 1.5, 0.3], [2.5, 1.25, -1.2], 40), C([3.8, 1.4, 0.1], [2.5, 1.25, -1.2], 40)], 'zoom'),
	S(65.0, [C([5.4, 1.6, 0.4], [7.0, 1.7, -1.2], 40), C([5.6, 1.5, 0.2], [7.0, 1.8, -1.2], 40)], 'whip'),
	S(66.0, [C([4.75, 2.3, 9.5], [4.75, 2.0, -1.2], 48), C([4.75, 2.8, 8.0], [4.75, 2.8, -1.2], 48)], 'zoom'),
	S(67.2, orbitKeys([4.75, 3.2, -1.2], 3.6, 3.4, 0, 1.6, 67.2, 68.6, 4, 46, 3.2), 'flash'),
	S(68.6, [C([1.0, 7.5, 11], [4.4, 0.6, -1.2], 48), C([1.4, 6.8, 10], [4.4, 0.6, -1.2], 48)], 'dissolve'),
	S(71.0, [C([9.4, 1.3, 0.4], [7.6, 0.95, -1.2], 42), C([9.6, 1.6, 1.0], [8.2, 0.5, -1.2], 44)], 'dissolve'),
	S(75.6, [C([-0.6, 1.3, 0.7], [1.2, 1.1, -1.2], 42), C([-0.4, 1.4, 0.5], [1.2, 1.2, -1.2], 42)], 'whip'),
	S(78.6, orbitKeys([1.2, 1.2, -1.2], 3.0, 1.5, -0.1, -1.4, 78.6, 84.0, 5, 42, 1.2), 'dissolve'),
	S(84.0, [C([9.0, 0.9, 1.6], [8.7, 0.45, -1.2], 44), C([8.8, 0.8, 1.3], [8.7, 0.45, -1.2], 44)], 'dissolve'),
	S(87.4, [C([9, 2.0, 5], [5, 0.8, -1.2], 46), C([14, 7, 13], [4, 0.8, -1.2], 48)], 'dissolve'),
];
const CAPS: Cap[] = [
	{t0: 1.6, t1: 5.2, text: 'block duel', big: true},
	{t0: 86.2, t1: 89.6, text: 'part 2?', big: true, color: 'red'},
];
/** 2D overlays: white flash frames + speed lines */
const Overlay: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	let flash = 0;
	for (const e of EVENTS) {
		const pow = e.k === 'final' ? 1 : e.k === 'clash' || e.k === 'smash' ? 0.75 : e.k === 'block' || e.k === 'kick' ? 0.25 : 0;
		const x = t - e.t;
		if (pow && x >= 0 && x < (e.k === 'final' ? 0.6 : 0.15)) flash = Math.max(flash, pow * (1 - x / (e.k === 'final' ? 0.6 : 0.15)));
	}
	const speed = Math.max(
		k01(t, 22.6, 23.2) * (1 - k01(t, 25.6, 26.0)),
		k01(t, 42.3, 42.4) * (1 - k01(t, 43.0, 43.2)),
		k01(t, 66.0, 66.2) * (1 - k01(t, 67.0, 67.2)),
	);
	const fadeOut = k01(t, 89.2, 90);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{speed > 0 && (
				<svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
					{Array.from({length: 34}, (_, i) => {
						const a = hash(i * 3.3) * PI * 2;
						const r0 = 380 + hash(i * 5.1 + Math.floor(f / 2)) * 260;
						const r1 = r0 + 300 + hash(i * 7.9) * 400;
						return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0 * 1.6} x2={540 + Math.cos(a) * r1} y2={960 + Math.sin(a) * r1 * 1.6} stroke="#ffffff" strokeWidth={4 + hash(i) * 6} opacity={0.55 * speed} strokeLinecap="round" />;
					})}
				</svg>
			)}
			{flash > 0 && <AbsoluteFill style={{background: '#ffffff', opacity: flash}} />}
			{fadeOut > 0 && <AbsoluteFill style={{background: '#000000', opacity: fadeOut}} />}
		</AbsoluteFill>
	);
};
export const BlockDuel: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<Overlay />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('duel/mix.wav')} />
	</InkFrame>
);
