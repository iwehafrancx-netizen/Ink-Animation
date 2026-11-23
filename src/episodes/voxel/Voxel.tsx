/**
 * "Tiny Valley" - an ORIGINAL blocky voxel short (own hero "Pip", own creature "Mossy", own palette & sounds).
 * Sunrise -> walk -> chop a tree -> build a hut -> sunset -> night with fireflies and a friend.
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {hash} from '../../engine/draw/util';
import {Glow, Label, LowLights, V3} from '../../engine/low/Kit';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline} from '../../engine/timeline';
import {tex} from '../../engine/real/tex';

export const VOXEL_SECONDS = 36;
export const VOXEL_FRAMES = VOXEL_SECONDS * 30;
const tl = makeTimeline({duration: VOXEL_SECONDS, lines: []}, 30);

// ---------------- shared timing (the sound file uses the same numbers) ----------------
export const T = {
	walk0: 5.0,
	walk1: 8.8,
	chops: [10.0, 10.8, 11.6, 12.4],
	brk: 12.6,
	catch: 13.3,
	build0: 16.0,
	buildDt: 0.34,
	lantern: 24.4,
	mossy0: 26.0,
	mossy1: 29.0,
};
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** 0 = day, 1 = full night */
const nightK = (t: number) => ease(k01(t, 17, 25));

// ---------------- terrain ----------------
const N = 40;
const vnoise = (x: number, z: number, s: number, seed: number) => {
	const xi = Math.floor(x / s);
	const zi = Math.floor(z / s);
	const fx = ease(x / s - xi);
	const fz = ease(z / s - zi);
	const h = (a: number, b: number) => hash(a * 127.1 + b * 311.7 + seed);
	return lerp(lerp(h(xi, zi), h(xi + 1, zi), fx), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), fx), fz);
};
const HUT = {x0: 3, x1: 7, z0: -3, z1: 1};
const POND = {x: -5, z: 3, r: 3.2};
export const H = (x: number, z: number) => {
	const ix = Math.round(x);
	const iz = Math.round(z);
	if (ix >= HUT.x0 - 1 && ix <= HUT.x1 + 1 && iz >= HUT.z0 - 1 && iz <= HUT.z1 + 1) return 3;
	const d = Math.hypot(ix - POND.x, iz - POND.z);
	if (d < POND.r) return 1;
	const base = 3 + Math.round((vnoise(ix + 50, iz + 50, 7, 1) - 0.5) * 3 + (vnoise(ix, iz, 3, 2) - 0.5) * 1.2);
	const far = Math.max(0, Math.hypot(ix, iz) - 11) * 0.45;
	return Math.max(2, base + Math.round(far * vnoise(ix, iz, 5, 3) * 2));
};
const WATER_Y = 2;

/** One instanced mesh of cubes with per-instance colours. sway: per-instance wind amplitude (0 = rigid). */
const Cubes: React.FC<{items: {p: V3; c: string; s?: number}[]; sway?: (i: number) => number; f: number; rough?: number; opacity?: number; emissive?: number; shadow?: boolean}> = ({items, sway, f, rough = 0.85, opacity, emissive = 0, shadow = true}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const colors = useMemo(() => {
		const a = new Float32Array(items.length * 3);
		items.forEach((it, i) => {
			const c = new THREE.Color(it.c);
			a.set([c.r, c.g, c.b], i * 3);
		});
		return a;
	}, [items]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		items.forEach((it, i) => {
			const w = sway ? sway(i) : 0;
			const gust = w ? Math.sin(f * 0.05 + it.p[0] * 0.4 + it.p[2] * 0.3) * 0.6 + Math.sin(f * 0.13 + i) * 0.4 : 0;
			d.position.set(it.p[0] + gust * w, it.p[1], it.p[2] + gust * w * 0.4);
			d.rotation.set(0, 0, -gust * w * 0.5);
			d.scale.setScalar(it.s ?? 1);
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
	});
	return (
		<instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, items.length)]} castShadow={shadow} receiveShadow>
			<boxGeometry args={[1, 1, 1]} />
			<instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
			<meshStandardMaterial roughness={rough} transparent={opacity !== undefined} opacity={opacity ?? 1} emissive="#ffffff" emissiveIntensity={emissive} />
		</instancedMesh>
	);
};

const GRASS = ['#6fbf4a', '#79c852', '#68b545', '#82cf5a'];
const DIRT = ['#8a5a35', '#7f5230', '#946339'];
const STONE = ['#8d9196', '#7f8388', '#999da2'];
const TREES: V3[] = [[-1, 0, -6], [13, 0, 6], [-9, 0, -3], [11, 0, -6], [-12, 0, 7], [-5, 0, 13], [-3, 0, -12], [13, 0, 10], [-14, 0, -9], [6, 0, -11]];
export const CHOP_TREE = 0;
const leafPts = (tx: number, tz: number, top: number): V3[] => {
	const out: V3[] = [];
	for (let x = -2; x <= 2; x++)
		for (let z = -2; z <= 2; z++)
			for (let y = 0; y < 3; y++) {
				if (Math.abs(x) + Math.abs(z) + y > 4) continue;
				if (Math.abs(x) === 2 && Math.abs(z) === 2) continue;
				if (hash(x * 13 + z * 7 + y * 3 + tx) > 0.92) continue;
				out.push([tx + x, top + y, tz + z]);
			}
	return out;
};

const World: React.FC<{f: number; t: number; chopped: boolean; children?: React.ReactNode}> = ({f, t, chopped, children}) => {
	const ground = useMemo(() => {
		const out: {p: V3; c: string}[] = [];
		for (let x = -N / 2; x < N / 2; x++)
			for (let z = -N / 2; z < N / 2; z++) {
				const h = H(x, z);
				for (let y = Math.max(0, h - 3); y < h; y++) {
					const top = y === h - 1;
					const col = top ? (h <= WATER_Y ? '#d9c98e' : GRASS[Math.floor(hash(x * 3 + z * 5) * 4)]) : y < h - 2 ? STONE[Math.floor(hash(x + z * 9 + y) * 3)] : DIRT[Math.floor(hash(x * 7 + z + y) * 3)];
					out.push({p: [x, y + 0.5, z], c: col});
				}
			}
		return out;
	}, []);
	const water = useMemo(() => {
		const out: {p: V3; c: string}[] = [];
		for (let x = -N / 2; x < N / 2; x++)
			for (let z = -N / 2; z < N / 2; z++) if (H(x, z) < WATER_Y) out.push({p: [x, WATER_Y - 0.55, z], c: '#3f8fd0'});
		return out;
	}, []);
	const tufts = useMemo(() => {
		const out: {p: V3; c: string; s: number}[] = [];
		for (let i = 0; i < 520; i++) {
			const x = Math.round((hash(i * 1.3) - 0.5) * N * 0.95);
			const z = Math.round((hash(i * 2.7) - 0.5) * N * 0.95);
			const h = H(x, z);
			if (h <= WATER_Y) continue;
			if (x >= HUT.x0 - 1 && x <= HUT.x1 + 1 && z >= HUT.z0 - 1 && z <= HUT.z1 + 1) continue;
			const flower = hash(i * 9.1) > 0.86;
			out.push({p: [x + (hash(i * 4.4) - 0.5) * 0.6, h + 0.12, z + (hash(i * 5.5) - 0.5) * 0.6], c: flower ? ['#ff6fa8', '#ffd23f', '#9f7bff', '#ffffff'][Math.floor(hash(i) * 4)] : GRASS[i % 4], s: flower ? 0.16 : 0.22});
		}
		return out;
	}, []);
	const trees = useMemo(() => {
		const trunks: {p: V3; c: string}[] = [];
		const leaves: {p: V3; c: string}[] = [];
		TREES.forEach(([tx, , tz], ti) => {
			if (ti === CHOP_TREE && chopped) return;
			const g = H(tx, tz);
			const hgt = 4 + (ti % 3);
			for (let y = 0; y < hgt; y++) trunks.push({p: [tx, g + y + 0.5, tz], c: ['#6b4a2a', '#734f2d'][y % 2]});
			leafPts(tx, tz, g + hgt - 1).forEach((p, i) => leaves.push({p: [p[0], p[1] + 0.5, p[2]], c: ['#3f9a3a', '#48a540', '#358a33', '#52b04a'][Math.floor(hash(i + ti * 31) * 4)]}));
		});
		return {trunks, leaves};
	}, [chopped]);
	const clouds = useMemo(() => {
		const out: {p: V3; c: string}[] = [];
		for (let c = 0; c < 6; c++) {
			const cx = (hash(c * 3.1) - 0.5) * 60;
			const cz = -18 + (hash(c * 7.7) - 0.5) * 30;
			for (let i = 0; i < 14; i++) out.push({p: [cx + (i % 5) * 1.6 - 3, 16 + (hash(c + i) > 0.7 ? 1 : 0), cz + Math.floor(i / 5) * 1.6], c: '#ffffff'});
		}
		return out;
	}, []);
	const nk = nightK(t);
	const drift = f * 0.03;
	return (
		<group>
			<LowLights
				bg={mixC(mixC('#9fd4ff', '#ffb27a', ease(k01(t, 14, 20))), '#0b1030', nk)}
				sky={mixC('#e8f4ff', '#3a4a8a', nk)}
				ground={mixC('#6a8a4a', '#1a1a2a', nk)}
				sun={mixC(mixC('#fff2d6', '#ffb070', ease(k01(t, 14, 20))), '#8fa0ff', nk)}
				sunI={lerp(2.6, 0.5, nk)}
				sunDir={[lerp(-0.8, 0.9, k01(t, 0, 24)), lerp(0.55, 0.35, Math.abs(k01(t, 0, 24) - 0.5) * 2) + 0.15, 0.5]}
				focus={[2, 0, 0]}
				area={22}
				hemiI={lerp(1.3, 0.35, nk)}
				fog={[mixC(mixC('#cfe6ff', '#ffc9a0', ease(k01(t, 14, 20))), '#0b1030', nk), 22, 60]}
			/>
			<SkyDome t={t} />
			<Cubes items={ground} f={f} />
			<Cubes items={water} f={f} rough={0.1} opacity={0.75} shadow={false} />
			<Cubes items={trees.trunks} f={f} />
			<Cubes items={trees.leaves} f={f} sway={() => 0.06} />
			<Cubes items={tufts} f={f} sway={() => 0.12} shadow={false} />
			<group position={[drift - 20, 0, 0]}>
				<Cubes items={clouds} f={f} emissive={0.25 * (1 - nk)} shadow={false} rough={1} />
			</group>
			{/* sun + moon blocks */}
			<mesh position={[lerp(-40, 40, k01(t, 0, 24)), 22 + Math.sin(k01(t, 0, 24) * Math.PI) * 10 - 14 * nk, -45]}>
				<boxGeometry args={[4, 4, 4]} />
				<meshBasicMaterial color="#fff0b0" toneMapped={false} />
			</mesh>
			{nk > 0.3 && (
				<mesh position={[-25, 24, -45]}>
					<boxGeometry args={[3, 3, 3]} />
					<meshBasicMaterial color="#e8ecff" toneMapped={false} transparent opacity={nk} />
				</mesh>
			)}
			{nk > 0.2 && <Stars o={nk} f={f} />}
			{children}
		</group>
	);
};
const SkyDome: React.FC<{t: number}> = ({t}) => {
	const tq = Math.round(t * 4) / 4;
	const nk = nightK(tq);
	const sk = ease(k01(tq, 14, 20));
	const top = mixC(mixC('#4fa3ff', '#5a6ad0', sk), '#05081a', nk);
	const hor = mixC(mixC('#cfeaff', '#ffb27a', sk), '#1a2050', nk);
	const map = tex(`vx-sky-${top}-${hor}`, 4, 256, (c, w, h) => {
		const g = c.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, top);
		g.addColorStop(0.45, hor);
		g.addColorStop(0.55, hor);
		g.addColorStop(1, '#3a4a3a');
		c.fillStyle = g;
		c.fillRect(0, 0, w, h);
	});
	return (
		<mesh>
			<sphereGeometry args={[150, 32, 16]} />
			<meshBasicMaterial map={map} side={THREE.BackSide} fog={false} toneMapped={false} />
		</mesh>
	);
};
const Stars: React.FC<{o: number; f: number}> = ({o, f}) => (
	<group>
		{Array.from({length: 120}, (_, i) => {
			const a = hash(i) * Math.PI * 2;
			const e = 0.25 + hash(i * 3) * 1.1;
			return (
				<mesh key={i} position={[Math.cos(a) * 60 * Math.cos(e), 60 * Math.sin(e), Math.sin(a) * 60 * Math.cos(e) - 10]}>
					<boxGeometry args={[0.3, 0.3, 0.3]} />
					<meshBasicMaterial color="#ffffff" transparent opacity={o * (0.5 + 0.5 * Math.sin(f * 0.1 + i))} toneMapped={false} />
				</mesh>
			);
		})}
	</group>
);

// ---------------- Pip, our original blocky hero ----------------
const pipFace = () =>
	tex('pip-face', 128, 128, (c, w, h) => {
		c.fillStyle = '#f1c9a0';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#ffffff';
		c.fillRect(26, 46, 26, 30);
		c.fillRect(76, 46, 26, 30);
		c.fillStyle = '#1d2a44';
		c.fillRect(34, 54, 14, 18);
		c.fillRect(84, 54, 14, 18);
		c.fillStyle = '#ffffff';
		c.fillRect(38, 56, 5, 5);
		c.fillRect(88, 56, 5, 5);
		c.fillStyle = '#e88a7a';
		c.fillRect(18, 82, 14, 8);
		c.fillRect(96, 82, 14, 8);
		c.fillStyle = '#7a3a2a';
		c.fillRect(54, 92, 20, 6);
	});
const Box: React.FC<{p: V3; s: V3; c: string; map?: THREE.Texture; e?: number}> = ({p, s, c, map, e = 0}) => (
	<mesh position={p} castShadow receiveShadow>
		<boxGeometry args={s} />
		<meshStandardMaterial color={c} map={map ?? null} roughness={0.8} emissive={c} emissiveIntensity={e} />
	</mesh>
);
/** Pip: big head, teal hood, orange scarf that flutters in the wind. walk = phase; arm = right-arm swing angle (chop/place). */
const Pip: React.FC<{p: V3; yaw: number; f: number; walk?: number; arm?: number; axe?: boolean; holding?: boolean; blink?: boolean; happy?: number}> = ({p, yaw, f, walk, arm, axe, holding, blink, happy = 0}) => {
	const sw = walk !== undefined ? Math.sin(walk) * 0.6 : 0;
	const bob = walk !== undefined ? Math.abs(Math.sin(walk)) * 0.05 : Math.sin(f * 0.08) * 0.01;
	const ra = arm ?? -sw;
	return (
		<group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, 0]}>
			{/* legs */}
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.13, 0.5, 0]} rotation={[sd * sw, 0, 0]}>
					<Box p={[0, -0.25, 0]} s={[0.22, 0.5, 0.24]} c="#3a4a6a" />
					<Box p={[0, -0.47, 0.03]} s={[0.24, 0.08, 0.3]} c="#5a3a22" />
				</group>
			))}
			{/* body (teal jacket with belt) */}
			<Box p={[0, 0.82, 0]} s={[0.5, 0.62, 0.32]} c="#2fa39a" />
			<Box p={[0, 0.58, 0]} s={[0.52, 0.07, 0.34]} c="#6a4426" />
			<Box p={[0, 0.58, 0.175]} s={[0.1, 0.07, 0.02]} c="#e6c25a" />
			{/* arms */}
			<group position={[-0.33, 1.08, 0]} rotation={[sw, 0, 0]}>
				<Box p={[0, -0.25, 0]} s={[0.16, 0.5, 0.18]} c="#2fa39a" />
				<Box p={[0, -0.52, 0]} s={[0.14, 0.12, 0.16]} c="#f1c9a0" />
			</group>
			<group position={[0.33, 1.08, 0]} rotation={[ra, 0, 0]}>
				<Box p={[0, -0.25, 0]} s={[0.16, 0.5, 0.18]} c="#2fa39a" />
				<Box p={[0, -0.52, 0]} s={[0.14, 0.12, 0.16]} c="#f1c9a0" />
				{axe && (
					<group position={[0, -0.56, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
						<Box p={[0, 0.25, 0]} s={[0.07, 0.7, 0.07]} c="#8a5a2e" />
						<Box p={[0, 0.52, 0.12]} s={[0.05, 0.22, 0.26]} c="#b9c2cc" />
					</group>
				)}
			</group>
			{holding && <Box p={[0, 1.0, 0.42]} s={[0.4, 0.4, 0.4]} c="#7a5230" />}
			{/* head with hood */}
			<group position={[0, 1.45, 0]} rotation={[Math.sin(f * 0.05) * 0.04, Math.sin(f * 0.03) * 0.15, 0]}>
				<Box p={[0, 0, -0.02]} s={[0.62, 0.62, 0.6]} c="#2a8a82" />
				<mesh position={[0, -0.02, 0.29]}>
					<planeGeometry args={[0.5, blink ? 0.08 : 0.5]} />
					<meshStandardMaterial map={pipFace()} roughness={0.8} />
				</mesh>
				{happy > 0 && <Box p={[0, -0.14, 0.3]} s={[0.2, 0.05 * happy, 0.01]} c="#7a3a2a" />}
				<Box p={[0, 0.34, 0]} s={[0.12, 0.12, 0.12]} c="#e6c25a" />
			</group>
			{/* scarf: a chain of little blocks fluttering in the breeze */}
			<Box p={[0, 1.14, 0.02]} s={[0.56, 0.1, 0.38]} c="#ff7a2a" />
			{Array.from({length: 5}, (_, i) => {
				const wv = Math.sin(f * 0.25 - i * 0.8) * 0.05 * (i + 1);
				return <Box key={i} p={[0.18 + wv * 0.5, 1.1 - i * 0.04, -0.22 - i * 0.12]} s={[0.12, 0.08, 0.13]} c={i % 2 ? '#ff7a2a' : '#ff8f45'} />;
			})}
		</group>
	);
};
/** Mossy: an original round little creature made of moss blocks with a sprout on its head. */
const Mossy: React.FC<{p: V3; yaw: number; f: number; hop: number}> = ({p, yaw, f, hop}) => (
	<group position={[p[0], p[1] + hop, p[2]]} rotation={[0, yaw, 0]} scale={[1 + (hop > 0 ? -0.06 : 0.08), 1 - (hop > 0 ? -0.08 : 0.1), 1]}>
		<Box p={[0, 0.3, 0]} s={[0.6, 0.55, 0.6]} c="#5aa84a" />
		<Box p={[0, 0.3, 0]} s={[0.66, 0.4, 0.5]} c="#66b856" />
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<Box p={[sd * 0.14, 0.38, 0.31]} s={[0.12, 0.14, 0.02]} c="#ffffff" />
				<Box p={[sd * 0.14, 0.36, 0.325]} s={[0.07, 0.09, 0.02]} c="#1a2a1a" />
				<Box p={[sd * 0.2, 0.02, 0.1]} s={[0.12, 0.06, 0.16]} c="#3f7a33" />
			</group>
		))}
		<Box p={[0, 0.22, 0.31]} s={[0.12, 0.04, 0.02]} c="#2a4a22" />
		<group position={[0, 0.62, 0]} rotation={[0, 0, Math.sin(f * 0.2) * 0.25]}>
			<Box p={[0, 0.08, 0]} s={[0.04, 0.16, 0.04]} c="#3f7a33" />
			<Box p={[0.08, 0.17, 0]} s={[0.14, 0.04, 0.1]} c="#8fd66a" />
			<Box p={[-0.07, 0.13, 0]} s={[0.12, 0.04, 0.08]} c="#8fd66a" />
		</group>
	</group>
);

// ---------------- the hut (placed block by block) ----------------
const HUT_BLOCKS: {p: V3; c: string}[] = (() => {
	const out: {p: V3; c: string}[] = [];
	const y0 = 3;
	for (let y = 0; y < 3; y++)
		for (let x = HUT.x0; x <= HUT.x1; x++)
			for (let z = HUT.z0; z <= HUT.z1; z++) {
				const edge = x === HUT.x0 || x === HUT.x1 || z === HUT.z0 || z === HUT.z1;
				if (!edge) continue;
				const door = z === HUT.z1 && x === 5 && y < 2;
				const win = (x === HUT.x0 || x === HUT.x1) && z === -1 && y === 1;
				if (door || win) continue;
				const corner = (x === HUT.x0 || x === HUT.x1) && (z === HUT.z0 || z === HUT.z1);
				out.push({p: [x, y0 + y + 0.5, z], c: corner ? '#6b4a2a' : ['#c9945a', '#be8a52'][(x + y + z) % 2]});
			}
	for (let x = HUT.x0 - 1; x <= HUT.x1 + 1; x++) for (let z = HUT.z0 - 1; z <= HUT.z1 + 1; z++) out.push({p: [x, y0 + 3.5, z], c: ['#b3402a', '#a3382a'][(x + z) % 2]});
	for (let x = HUT.x0; x <= HUT.x1; x++) for (let z = HUT.z0; z <= HUT.z1; z++) if (x > HUT.x0 && x < HUT.x1 && z > HUT.z0 && z < HUT.z1) out.push({p: [x, y0 + 4.5, z], c: '#b3402a'});
	return out;
})();
const Hut: React.FC<{t: number; f: number}> = ({t, f}) => {
	const per = (HUT_BLOCKS.length - 1) * T.buildDt;
	const items = HUT_BLOCKS.map((b, i) => {
		const tp = T.build0 + (i / (HUT_BLOCKS.length - 1)) * Math.min(per, 7.4);
		const k = k01(t, tp, tp + 0.18);
		const s = k <= 0 ? 0.001 : k < 1 ? 0.6 + Math.sin(k * Math.PI) * 0.45 + k * 0.4 : 1;
		return {...b, s};
	});
	return <Cubes items={items} f={f} />;
};
/** when block i lands (seconds) */
export const buildTimes = () => HUT_BLOCKS.map((_, i) => T.build0 + (i / (HUT_BLOCKS.length - 1)) * Math.min((HUT_BLOCKS.length - 1) * T.buildDt, 7.4));

// ---------------- particles ----------------
const Crumbs: React.FC<{c: V3; t: number; t0: number; col: string; n?: number}> = ({c, t, t0, col, n = 14}) => {
	if (t < t0 || t > t0 + 1.4) return null;
	const dt = t - t0;
	return (
		<group>
			{Array.from({length: n}, (_, i) => {
				const vx = (hash(i * 3) - 0.5) * 3;
				const vz = (hash(i * 7) - 0.5) * 3;
				const vy = 2 + hash(i * 5) * 2.5;
				const y = Math.max(c[1] - 0.45, c[1] + vy * dt - 4.9 * dt * dt);
				return <Box key={i} p={[c[0] + vx * dt, y, c[2] + vz * dt]} s={[0.12, 0.12, 0.12]} c={i % 3 ? col : '#5a3a20'} />;
			})}
		</group>
	);
};
const Fireflies: React.FC<{f: number; o: number}> = ({f, o}) => (
	<group>
		{Array.from({length: 26}, (_, i) => {
			const p: V3 = [-2 + Math.sin(f * 0.02 + i * 2.1) * 6 + (hash(i) - 0.5) * 6, 3.6 + Math.sin(f * 0.05 + i) * 0.8 + hash(i * 3) * 1.5, 2 + Math.cos(f * 0.017 + i) * 5];
			const b = 0.5 + 0.5 * Math.sin(f * 0.25 + i * 1.7);
			return (
				<group key={i}>
					<mesh position={p}>
						<boxGeometry args={[0.07, 0.07, 0.07]} />
						<meshBasicMaterial color="#eaff7a" toneMapped={false} transparent opacity={o * b} />
					</mesh>
					<Glow p={p} s={0.5} c="#d8ff6a" o={0.5 * o * b} />
				</group>
			);
		})}
	</group>
);

// ---------------- character path ----------------
const PIP_START: V3 = [1.0, 0, 7.5];
const TREE = TREES[CHOP_TREE];
const CHOP_SPOT: V3 = [TREE[0], 0, TREE[2] + 1.3];
const BUILD_SPOT: V3 = [5, 0, 3.2];
const pipAt = (t: number): {p: V3; yaw: number; walk?: number} => {
	const ground = (x: number, z: number) => H(x, z);
	const path = (a: V3, b: V3, t0: number, t1: number) => {
		const k = k01(t, t0, t1);
		const x = lerp(a[0], b[0], k);
		const z = lerp(a[2], b[2], k);
		return {p: [x, ground(x, z), z] as V3, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), walk: k > 0 && k < 1 ? (t - t0) * 10 : undefined};
	};
	if (t < T.walk0) return {p: [PIP_START[0], ground(PIP_START[0], PIP_START[2]), PIP_START[2]], yaw: 0.6};
	if (t < T.walk1) return path(PIP_START, CHOP_SPOT, T.walk0, T.walk1);
	if (t < 14.2) return {p: [CHOP_SPOT[0], ground(CHOP_SPOT[0], CHOP_SPOT[2]), CHOP_SPOT[2]], yaw: Math.PI};
	if (t < 15.8) return path(CHOP_SPOT, BUILD_SPOT, 14.2, 15.8);
	return {p: [BUILD_SPOT[0], ground(BUILD_SPOT[0], BUILD_SPOT[2]), BUILD_SPOT[2]], yaw: t < 24 ? Math.PI : t < 30 ? -2.2 : 0.3};
};

const Scene: React.FC<{c: ShotCtx; t0: number}> = ({c, t0}) => {
	const t = t0 + c.f / 30;
	const f = t * 30;
	const chopped = t >= T.brk;
	const pip = pipAt(t);
	// right arm: chop swings, then place swings while building
	let arm: number | undefined;
	const lastChop = [...T.chops].reverse().find((x) => t >= x - 0.35 && t < x + 0.25);
	if (lastChop !== undefined) arm = t < lastChop ? lerp(0.2, -2.6, k01(t, lastChop - 0.35, lastChop - 0.05)) : lerp(-2.6, 0.6, k01(t, lastChop - 0.05, lastChop + 0.08));
	const bt = buildTimes();
	if (t >= T.build0 - 0.3 && t < bt[bt.length - 1] + 0.3) {
		const near = bt.find((x) => Math.abs(t - x) < T.buildDt * 0.6) ?? 0;
		arm = -1.2 - Math.cos(((t - near) / T.buildDt) * Math.PI) * 0.4;
	}
	const logK = k01(t, T.brk, T.catch);
	const treeTop = H(TREE[0], TREE[2]);
	const logP: V3 = t < T.catch ? [TREE[0], treeTop + 0.6 + Math.sin(logK * Math.PI) * 0.8 + Math.sin(f * 0.2) * 0.05, TREE[2] + logK * 0.6] : [0, 0, 0];
	const nk = nightK(t);
	const mossyK = k01(t, T.mossy0, T.mossy1);
	const mStart: V3 = [-2, 0, 6];
	const mEnd: V3 = [BUILD_SPOT[0] - 1.1, 0, BUILD_SPOT[2] + 0.6];
	const mx = lerp(mStart[0], mEnd[0], mossyK);
	const mz = lerp(mStart[2], mEnd[2], mossyK);
	const hop = mossyK > 0 && mossyK < 1 ? Math.abs(Math.sin((t - T.mossy0) * Math.PI * 2)) * 0.45 : Math.abs(Math.sin(f * 0.08)) * 0.05;
	const lanternOn = t >= T.lantern;
	return (
		<World f={f} t={t} chopped={chopped}>
			<Hut t={t} f={f} />
			<Pip p={pip.p} yaw={pip.yaw} f={f} walk={pip.walk} arm={arm} axe={t >= 8.8 && t < 14.2} holding={t >= T.catch && t < 16} blink={Math.floor(f) % 110 < 4} happy={t > 30 ? 1 : 0} />
			{t >= T.brk && t < T.catch && <Box p={logP} s={[0.5, 0.5, 0.5]} c="#7a5230" />}
			<Crumbs c={[TREE[0], treeTop + 0.6, TREE[2]]} t={t} t0={T.brk} col="#6b4a2a" n={18} />
			<Crumbs c={[TREE[0], treeTop + 5, TREE[2]]} t={t} t0={T.brk + 0.05} col="#48a540" n={22} />
			{T.chops.map((x, i) => t >= x && t < x + 0.25 && <Glow key={i} p={[TREE[0], treeTop + 0.8, TREE[2] + 0.55]} s={0.6} c="#fff6c0" o={1 - (t - x) * 4} />)}
			{/* lantern by the door */}
			<group position={[5.9, 3.0, 1.8]}>
				<Box p={[0, 0.45, 0]} s={[0.06, 0.9, 0.06]} c="#3a2a1a" />
				<Box p={[0, 1.0, 0]} s={[0.26, 0.3, 0.26]} c={lanternOn ? '#ffd27a' : '#6a5a4a'} e={lanternOn ? 1.4 : 0} />
				{lanternOn && <pointLight position={[0, 1.0, 0.2]} intensity={6 + Math.sin(f * 0.6) * 0.8} distance={9} color="#ffb85a" />}
				{lanternOn && <Glow p={[0, 1.0, 0]} s={1.6} c="#ffb85a" o={0.7} />}
			</group>
			{t >= T.mossy0 - 0.5 && <Mossy p={[mx, H(mx, mz), mz]} yaw={Math.atan2(mEnd[0] - mStart[0], mEnd[2] - mStart[2]) * (mossyK < 1 ? 1 : 0) + (mossyK >= 1 ? 2.6 : 0)} f={f} hop={hop} />}
			{nk > 0.4 && <Fireflies f={f} o={(nk - 0.4) / 0.6} />}
			{t > 31.5 && <Label id="vx-title" text="TINY VALLEY" p={[2, 11, -2]} w={8} h={1.6} bg="transparent" fg="#fff4c8" size={0.85} glow />}
		</World>
	);
};

const GC = H(-1, -5);
const GS = H(1, 8);
const K = (pos: V3, look: V3, fov = 50, at?: number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const S = (at: number, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={at} />});
const SHOTS: Shot[] = [
	// sunrise: crane down over the valley
	S(0, [K([12, 18, 26], [0, 3, 0], 55), K([-2, 7, 16], [-4, 3.6, 4], 52)]),
	// Pip wakes by the pond, breeze in the grass and his scarf
	S(3.2, [K([2.9, GS + 1.9, 11.2], [1.0, GS + 1.0, 7.5], 46), K([1.9, GS + 1.6, 10.4], [1.0, GS + 1.1, 7.5], 42)], 'dissolve'),
	// walk to the tree: tracking alongside
	S(5.0, Array.from({length: 10}, (_, i) => {
		const tt = 5.0 + i * 0.48;
		const pp = pipAt(tt).p;
		return K([pp[0] + 2.2, Math.max(pp[1] + 2.6, H(pp[0] + 2.2, pp[2] - 3.4) + 2.0), pp[2] - 3.4], [pp[0], pp[1] + 1.0, pp[2]], 50, tt);
	}), 'dissolve'),
	// chop chop: close, low
	S(9.3, [K([2.6, GC + 1.7, -3.9], [-1, GC + 1.3, -5.3], 50), K([2.0, GC + 1.55, -4.3], [-1, GC + 1.3, -5.3], 46)], 'whip'),
	// the tree breaks into blocks, the log pops into his hands
	S(12.4, [K([3.2, GC + 3.0, -3.2], [-1, GC + 2.2, -5.6], 54), K([2.3, GC + 1.7, -3.7], [-1, GC + 1.3, -5.0], 48)], 'dissolve'),
	// he walks to the flat spot; building time-lapse, sun goes down
	S(14.2, [K([12, 9, 10], [5, 4, -1], 50), K([-1, 8, 11], [5, 4.6, -1], 52)], 'dissolve'),
	// sunset close on the finished hut
	S(22.0, [K([9.5, 7.0, 9.5], [5, 5.0, 0], 50), K([7.4, 6.2, 8.2], [5, 5.0, 0], 48)], 'dissolve'),
	// night: lantern on, fireflies, Mossy hops in
	S(24.2, [K([1.4, 6.4, 11], [3.6, 4.2, 3], 52), K([2.8, 5.4, 8.2], [4.2, 4.0, 3.4], 48)], 'dissolve'),
	// friends by the hut, then crane up to the stars + title
	S(29.6, [K([5.2, 4.9, 7.2], [4.4, 4.1, 3.4], 48), K([3, 14, 19], [2, 9, -2], 56)], 'dissolve'),
];
void lerp3;

export const TinyValley: React.FC = () => {
	const frame = useCurrentFrame();
	void frame;
	return (
		<EpisodeFrame>
			<ShotStack shots={SHOTS} tl={tl} real />
			<Audio src={staticFile('voxel/sound.wav')} />
		</EpisodeFrame>
	);
};
