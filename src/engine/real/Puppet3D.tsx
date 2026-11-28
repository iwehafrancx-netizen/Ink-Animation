/**
 * 3D STICKMAN PUPPET
 *   - HEAD: real 3D white sphere (lit + shadowed); the face is painted onto its front.
 *   - BODY: real 3D bean (lathe) wearing a clothing texture (pockets, buttons, belt, patterns).
 *   - HAIR / HATS / PROPS: real 3D objects with realistic materials.
 *   - ARMS + LEGS: the only "stick" parts: thin black 3D tubes that bend smoothly (rubber-hose),
 *     black ball hands, black shoes.
 * Units are metres. The character faces +z in its own space, feet at y = 0.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash, noise1} from '../draw/util';
import {SLook, SPose, SPoseName, SState, drawFace, drawOutfit} from '../draw/stickman';
import {useCam} from '../three/Camera';
import {planks, softDisc, tex} from './tex';

type V3 = [number, number, number];
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- proportions ----------------
const HIP_Y = 0.8;
const THIGH = 0.43;
const SHIN = 0.43;
const BODY_BOT = 0.68;
const BODY_H = 0.62;
const BODY_R = 0.2;
const HEAD_R = 0.25;
const HEAD_Y = BODY_BOT + BODY_H + 0.16;
const SH_Y = 1.15;
const SH_X = 0.165;
const UPPER = 0.29;
const FORE = 0.29;
const LIMB = 0.03;
const LEG = 0.032;
const INK = '#111111';

const POSES: Record<SPoseName, {l: V3; r: V3}> = {
	cup: {l: [-0.09, 1.02, 0.36], r: [0.09, 1.02, 0.36]},
	giveR: {l: [0.12, 1.04, 0.34], r: [0.3, 1.04, 0.3]},
	takeL: {l: [-0.3, 1.04, 0.3], r: [-0.12, 1.04, 0.34]},
	mic: {l: [-0.25, 0.8, 0.04], r: [0.07, 1.22, 0.26]},
	up: {l: [-0.25, 0.8, 0.04], r: [0.3, 1.78, 0.14]},
	reach: {l: [-0.14, 0.9, 0.5], r: [0.12, 1.0, 0.55]},
	offer: {l: [-0.25, 0.8, 0.04], r: [0.16, 1.05, 0.5]},
	cheer: {l: [-0.4, 1.72, 0.12], r: [0.4, 1.72, 0.12]},
	ask: {l: [-0.36, 1.12, 0.3], r: [0.36, 1.12, 0.3]},
	type: {l: [-0.16, 0.98, 0.46], r: [0.16, 0.98, 0.46]},
	drive: {l: [-0.14, 1.02, 0.42], r: [0.14, 1.02, 0.42]},
	pockets: {l: [-0.17, 0.86, 0.12], r: [0.17, 0.86, 0.12]},
	down: {l: [-0.25, 0.8, 0.04], r: [0.25, 0.8, 0.04]},
	hips: {l: [-0.2, 0.87, 0.07], r: [0.2, 0.87, 0.07]},
	salute: {l: [-0.25, 0.8, 0.04], r: [0.14, 1.58, 0.21]},
	wave: {l: [-0.25, 0.8, 0.04], r: [0.48, 1.62, 0.08]},
	point: {l: [-0.25, 0.8, 0.04], r: [0.58, 1.22, 0.34]},
	head: {l: [-0.27, 1.6, 0.05], r: [0.27, 1.6, 0.05]},
	hold: {l: [-0.03, 0.97, 0.4], r: [0.12, 0.9, 0.17]},
	think: {l: [-0.1, 0.98, 0.25], r: [0.05, 1.31, 0.27]},
	shrug: {l: [-0.45, 1.15, 0.14], r: [0.45, 1.15, 0.14]},
	fist: {l: [-0.25, 0.8, 0.04], r: [0.34, 1.58, 0.18]},
	present: {l: [-0.44, 1.04, 0.28], r: [0.44, 1.04, 0.28]},
	write: {l: [-0.14, 0.9, 0.34], r: [0.07, 0.89, 0.38]},
};
const ACTS: Record<NonNullable<SState['act']>, SPoseName[]> = {
	explain: ['present', 'point', 'ask', 'hips', 'present', 'down'],
	excited: ['fist', 'wave', 'present', 'fist', 'ask'],
	worried: ['head', 'think', 'shrug', 'head', 'ask'],
	think: ['think', 'hips', 'think', 'point'],
	ask: ['ask', 'shrug', 'present', 'ask', 'point'],
	proud: ['hips', 'fist', 'present', 'hips', 'wave'],
	laugh: ['hips', 'point', 'hips'],
	stir: ['type', 'type'],
	write: ['write', 'write'],
	clap: ['cup', 'present', 'cup'],
};
const resolve = (p?: SPose): {l: V3; r: V3} => {
	if (p === undefined) return POSES.down;
	if (typeof p === 'string') return POSES[p];
	if ('l3' in p) return {l: p.l3, r: p.r3};
	// 2D canvas targets (old API) -> rough 3D mapping
	const m = (q: [number, number]): V3 => [(q[0] - 384) / 768, 1.75 - (q[1] / 1536) * 1.75, 0.15];
	return {l: m(p.l), r: m(p.r)};
};
const easeIO = (t: number) => {
	// ease-out with a small overshoot: poses snap in and settle, like hand-made animation
	const c1 = 1.9;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** 3D two-bone IK with a pole direction (where the elbow/knee should point). */
const ik3 = (s: THREE.Vector3, target: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) => {
	const d0 = target.clone().sub(s);
	let d = d0.length();
	const max = a + b - 0.002;
	const dir = d0.clone().normalize();
	if (d > max) d = max;
	const end = s.clone().add(dir.clone().multiplyScalar(d));
	const along = (a * a - b * b + d * d) / (2 * d);
	const h = Math.sqrt(Math.max(0, a * a - along * along));
	const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
	const joint = s.clone().add(dir.multiplyScalar(along)).add(p.multiplyScalar(h));
	return {joint, end};
};

/** Smooth rubber-hose limb through the joint. */
const Limb: React.FC<{a: THREE.Vector3; j: THREE.Vector3; b: THREE.Vector3; r?: number}> = ({a, j, b, r = LIMB}) => {
	const ctrl = j.clone().multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(0.5));
	const curve = new THREE.QuadraticBezierCurve3(a, ctrl, b);
	return (
		<mesh castShadow>
			<tubeGeometry args={[curve, 18, r, 7, false]} />
			<meshStandardMaterial color={INK} roughness={0.45} metalness={0.05} />
		</mesh>
	);
};

const Ball: React.FC<{p: THREE.Vector3 | V3; r: number; color?: string; rough?: number; metal?: number; scale?: V3}> = ({p, r, color = INK, rough = 0.45, metal = 0.05, scale}) => (
	<mesh position={p instanceof THREE.Vector3 ? p : new THREE.Vector3(...p)} scale={scale} castShadow receiveShadow>
		<sphereGeometry args={[r, 20, 14]} />
		<meshStandardMaterial color={color} roughness={rough} metalness={metal} />
	</mesh>
);

// ---------------- body ----------------
const bodyGeo = (() => {
	let g: THREE.LatheGeometry | null = null;
	return () => {
		if (g) return g;
		const pts: THREE.Vector2[] = [];
		const N = 28;
		for (let i = 0; i <= N; i++) {
			const t = i / N;
			let r = BODY_R + 0.012 * Math.sin(Math.PI * t);
			if (t < 0.16) r *= Math.sqrt(Math.max(0, 1 - ((0.16 - t) / 0.16) ** 2));
			if (t > 0.76) r *= Math.sqrt(Math.max(0, 1 - ((t - 0.76) / 0.25) ** 2));
			pts.push(new THREE.Vector2(Math.max(0.0005, r), t * BODY_H));
		}
		g = new THREE.LatheGeometry(pts, 48, Math.PI, Math.PI * 2);
		return g;
	};
})();

const outfitTex = (look: SLook) =>
	tex(`outfit-${JSON.stringify(look)}`, 1160, 470, (c, w, h) => {
		c.save();
		c.translate(w / 2 - 384 * 1.3, 0);
		c.scale(1.3, 1);
		const rect = new Path2D();
		rect.rect(-2000, -50, 6000, 600);
		drawOutfit(c, look, rect, 0, h, true);
		c.restore();
		// subtle cloth weave
		for (let i = 0; i < 2500; i++) {
			c.fillStyle = `rgba(0,0,0,${hash(i) * 0.06})`;
			c.fillRect(hash(i * 3) * w, hash(i * 7) * h, 2, 2);
		}
	});

const hairTex = (color: string) =>
	tex(`hair3d-${color}`, 256, 256, (c, w, h) => {
		c.fillStyle = color;
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 500; i++) {
			const x = hash(i) * w;
			c.strokeStyle = `rgba(0,0,0,${0.1 + hash(i * 2) * 0.2})`;
			c.lineWidth = 1.5;
			c.beginPath();
			c.moveTo(x, 0);
			c.quadraticCurveTo(x + (hash(i * 3) - 0.5) * 30, h / 2, x + (hash(i * 5) - 0.5) * 20, h);
			c.stroke();
		}
	});

const feltTex = (color: string, key: string) =>
	tex(`felt-${key}-${color}`, 256, 256, (c, w, h) => {
		c.fillStyle = color;
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 3000; i++) {
			c.fillStyle = `rgba(${hash(i) > 0.5 ? '255,255,255' : '0,0,0'},${hash(i * 3) * 0.07})`;
			c.fillRect(hash(i * 5) * w, hash(i * 7) * h, 2, 2);
		}
		if (key === 'straw') {
			c.strokeStyle = 'rgba(120,90,20,0.35)';
			for (let y = 0; y < h; y += 6) {
				c.beginPath();
				c.moveTo(0, y);
				c.lineTo(w, y + 3);
				c.stroke();
			}
		}
	});

// ---------------- head pieces ----------------
const FACE_W = 2.2;
const faceShellGeo = (() => {
	let g: THREE.SphereGeometry | null = null;
	return () => (g ??= new THREE.SphereGeometry(HEAD_R * 1.004, 48, 36, Math.PI / 2 - FACE_W / 2, FACE_W, Math.PI / 2 - FACE_W / 2, FACE_W));
})();

const drawFaceCanvas = (ctx: CanvasRenderingContext2D, look: SLook, s: SState, frame: number, seed: number) => {
	const W = ctx.canvas.width;
	ctx.clearRect(0, 0, W, W);
	ctx.save();
	ctx.translate(W / 2, W / 2);
	ctx.translate(0, 18);
	ctx.scale(1.65, 1.65);
	drawFace(ctx, look, {...s, face: 0, look: s.look ?? (s.face ?? 0) * 0.6}, 0, 0, frame, seed);
	ctx.restore();
	// sweat drop on the side of the face
	const sw = s.sweat ?? 0;
	if (sw > 0) {
		const slide = ((frame * 0.9) % 40) / 40;
		const x = W / 2 + 250;
		const y = W / 2 - 150 + slide * 70;
		const r = 26 * sw;
		ctx.beginPath();
		ctx.moveTo(x, y - r * 1.9);
		ctx.quadraticCurveTo(x + r * 1.1, y, x, y + r);
		ctx.quadraticCurveTo(x - r * 1.1, y, x, y - r * 1.9);
		ctx.fillStyle = '#8fd3ff';
		ctx.fill();
		ctx.strokeStyle = INK;
		ctx.lineWidth = 7;
		ctx.stroke();
	}
	const st = s.stress ?? 0;
	if (st > 0) {
		ctx.strokeStyle = INK;
		ctx.lineWidth = 12;
		ctx.lineCap = 'round';
		for (let i = 0; i < 3; i++) {
			const jit = Math.sin(frame * 1.3 + i) * 5;
			const x = W / 2 - 290 + i * 26 + jit;
			const y = W / 2 - 230 + i * 30;
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x - 50 * st, y - 34 * st);
			ctx.stroke();
		}
	}
};

const Hair: React.FC<{look: SLook}> = ({look}) => {
	const R = HEAD_R;
	if (look.hair === 'bald') return null;
	const map = hairTex(look.hairColor);
	if (look.hair === 'curly') {
		return (
			<group>
				{Array.from({length: 16}, (_, i) => {
					const a = (i / 16) * Math.PI * 2;
					const el = 0.55 + (i % 3) * 0.18;
					return <Ball key={i} p={[Math.sin(a) * R * Math.cos(el) * 0.98, R * Math.sin(el), Math.cos(a) * R * Math.cos(el) * 0.98 - 0.03]} r={0.07} color={look.hairColor} rough={0.8} />;
				})}
			</group>
		);
	}
	const theta = look.hair === 'short' ? 1.0 : look.hair === 'bun' ? 1.05 : 1.22;
	return (
		<group rotation={[-0.45, 0, 0]}>
			<mesh castShadow>
				<sphereGeometry args={[R * 1.035, 40, 20, 0, Math.PI * 2, 0, theta]} />
				<meshStandardMaterial map={map} roughness={0.75} side={THREE.DoubleSide} />
			</mesh>
			{look.hair === 'bun' && <Ball p={[0, R * 1.05, -0.06]} r={0.08} color={look.hairColor} rough={0.75} />}
		</group>
	);
};

const Hat: React.FC<{look: SLook}> = ({look}) => {
	const R = HEAD_R;
	if (look.hat === 'none') return null;
	if (look.hat === 'peaked') {
		const wool = feltTex('#6f6340', 'peaked');
		return (
			<group position={[0, R * 0.55, 0]} rotation={[-0.08, 0, 0]}>
				<mesh position={[0, 0.115, 0]} castShadow>
					<cylinderGeometry args={[R * 1.12, R * 0.99, 0.13, 32]} />
					<meshStandardMaterial map={wool} roughness={0.85} />
				</mesh>
				<mesh position={[0, 0.03, 0]} castShadow>
					<cylinderGeometry args={[R * 1.0, R * 1.0, 0.06, 32]} />
					<meshStandardMaterial color="#2e2216" roughness={0.6} />
				</mesh>
				<mesh position={[0, 0.03, 0]}>
					<cylinderGeometry args={[R * 1.005, R * 1.005, 0.018, 32]} />
					<meshStandardMaterial color="#9c1f1a" roughness={0.6} />
				</mesh>
				<mesh position={[0, 0.0, R * 0.55]} rotation={[0.28, 0, 0]} castShadow>
					<cylinderGeometry args={[R * 0.82, R * 0.82, 0.012, 24, 1, false, -Math.PI / 2, Math.PI]} />
					<meshStandardMaterial color="#141210" roughness={0.25} metalness={0.2} />
				</mesh>
				<Ball p={[0, 0.11, R * 1.04]} r={0.028} color="#d4af37" rough={0.25} metal={0.9} scale={[1, 1.1, 0.5]} />
			</group>
		);
	}
	if (look.hat === 'slouch' || look.hat === 'straw') {
		const straw = look.hat === 'straw';
		const m = straw ? feltTex('#d9bb6a', 'straw') : feltTex('#8f7a52', 'slouch');
		return (
			<group position={[0, R * 0.52, 0]}>
				<mesh castShadow receiveShadow>
					<cylinderGeometry args={[R * (straw ? 1.85 : 1.7), R * (straw ? 1.85 : 1.7), 0.014, 40]} />
					<meshStandardMaterial map={m} roughness={0.9} side={THREE.DoubleSide} />
				</mesh>
				<mesh position={[0, 0.11, 0]} castShadow>
					<cylinderGeometry args={[R * 0.78, R * 1.0, 0.21, 32]} />
					<meshStandardMaterial map={m} roughness={0.9} />
				</mesh>
				<mesh position={[0, 0.215, 0]} scale={[1, 0.3, 1]} castShadow>
					<sphereGeometry args={[R * 0.78, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
					<meshStandardMaterial map={m} roughness={0.9} />
				</mesh>
				<mesh position={[0, 0.04, 0]}>
					<cylinderGeometry args={[R * 0.985, R * 1.0, 0.05, 32]} />
					<meshStandardMaterial color={straw ? '#a23a28' : '#3a2c1a'} roughness={0.7} />
				</mesh>
				{!straw && <Ball p={[-R * 0.72, 0.06, R * 0.7]} r={0.032} color="#c9a227" rough={0.3} metal={0.85} scale={[1, 1, 0.45]} />}
			</group>
		);
	}
	if (look.hat === 'guan') {
		// Han official's black cap: low crown + tall slanted back plate + hairpin
		return (
			<group position={[0, R * 0.55, -R * 0.1]}>
				<mesh castShadow>
					<cylinderGeometry args={[R * 0.55, R * 0.62, R * 0.45, 20]} />
					<meshStandardMaterial color="#141414" roughness={0.5} />
				</mesh>
				<mesh position={[0, R * 0.45, -R * 0.15]} rotation={[-0.35, 0, 0]} castShadow>
					<boxGeometry args={[R * 0.9, R * 0.7, R * 0.08]} />
					<meshStandardMaterial color="#1a1a1a" roughness={0.5} />
				</mesh>
				<mesh position={[0, R * 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[R * 0.03, R * 0.03, R * 1.5, 8]} />
					<meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} />
				</mesh>
			</group>
		);
	}
	if (look.hat === 'topknot') {
		// a child's hair bun on top, tied with a red ribbon
		return (
			<group position={[0, R * 0.92, -R * 0.05]}>
				<mesh castShadow>
					<sphereGeometry args={[R * 0.32, 16, 12]} />
					<meshStandardMaterial color={look.hairColor} roughness={0.8} />
				</mesh>
				<mesh position={[0, -R * 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
					<torusGeometry args={[R * 0.25, R * 0.06, 8, 20]} />
					<meshStandardMaterial color="#c0141a" roughness={0.6} />
				</mesh>
			</group>
		);
	}
	if (look.hat === 'greek') {
		// bronze Greek helmet with cheek guards and a red horse-hair crest
		return (
			<group position={[0, R * 0.12, 0]}>
				<mesh castShadow>
					<sphereGeometry args={[R * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
					<meshStandardMaterial color="#b0843a" roughness={0.35} metalness={0.85} />
				</mesh>
				{[-1, 1].map((sd) => (
					<mesh key={sd} position={[sd * R * 0.78, -R * 0.35, R * 0.45]} rotation={[0.1, sd * 0.5, 0]} castShadow>
						<boxGeometry args={[R * 0.12, R * 0.55, R * 0.45]} />
						<meshStandardMaterial color="#a67a32" roughness={0.35} metalness={0.85} />
					</mesh>
				))}
				<mesh position={[0, R * 1.18, -R * 0.05]} castShadow>
					<boxGeometry args={[R * 0.16, R * 0.45, R * 1.7]} />
					<meshStandardMaterial color="#b3201a" roughness={0.9} />
				</mesh>
				<mesh position={[0, R * 0.95, 0]}>
					<boxGeometry args={[R * 0.1, R * 0.2, R * 0.9]} />
					<meshStandardMaterial color="#8a6a2a" roughness={0.4} metalness={0.8} />
				</mesh>
			</group>
		);
	}
	// helmet
	return (
		<group position={[0, R * 0.25, 0]}>
			<mesh castShadow>
				<sphereGeometry args={[R * 1.12, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
				<meshStandardMaterial color="#6b7563" roughness={0.6} metalness={0.4} />
			</mesh>
			<mesh castShadow>
				<cylinderGeometry args={[R * 1.45, R * 1.45, 0.012, 32]} />
				<meshStandardMaterial color="#5f6858" roughness={0.6} metalness={0.4} />
			</mesh>
		</group>
	);
};

// ---------------- props ----------------
const grooveTex = () =>
	tex('lewis-shroud', 256, 64, (c, w, h) => {
		for (let x = 0; x < w; x++) {
			const k = 0.7 + 0.3 * Math.sin((x / w) * Math.PI * 28);
			c.fillStyle = `rgb(${46 * k},${50 * k},${54 * k})`;
			c.fillRect(x, 0, 1, h);
		}
	});

/** Lewis gun: fat finned cooling shroud, pan magazine, wooden stock. Points along +z. */
export const LewisGun: React.FC<{flash?: number; smoke?: number; frame?: number}> = ({flash = 0, smoke = 0, frame = 0}) => {
	const metal = {color: '#34383d', roughness: 0.35, metalness: 0.85};
	return (
		<group>
			{/* stock */}
			<mesh position={[0, -0.03, -0.27]} rotation={[0.12, 0, 0]} castShadow>
				<boxGeometry args={[0.05, 0.1, 0.32]} />
				<meshStandardMaterial map={planks('#6b4426', [1, 1], 3)} roughness={0.55} />
			</mesh>
			{/* receiver + grip */}
			<mesh position={[0, 0, -0.04]} castShadow>
				<boxGeometry args={[0.07, 0.09, 0.2]} />
				<meshStandardMaterial {...metal} />
			</mesh>
			<mesh position={[0, -0.08, -0.07]} rotation={[0.3, 0, 0]} castShadow>
				<boxGeometry args={[0.035, 0.1, 0.04]} />
				<meshStandardMaterial map={planks('#6b4426', [1, 1], 3)} roughness={0.55} />
			</mesh>
			{/* cooling shroud */}
			<mesh position={[0, 0.005, 0.26]} rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[0.05, 0.055, 0.46, 24]} />
				<meshStandardMaterial map={grooveTex()} roughness={0.4} metalness={0.8} />
			</mesh>
			<mesh position={[0, 0.005, 0.55]} rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[0.018, 0.022, 0.14, 12]} />
				<meshStandardMaterial {...metal} />
			</mesh>
			{/* pan magazine */}
			<mesh position={[0, 0.075, -0.02]} castShadow>
				<cylinderGeometry args={[0.12, 0.12, 0.035, 32]} />
				<meshStandardMaterial color="#3c4146" roughness={0.4} metalness={0.8} />
			</mesh>
			<mesh position={[0, 0.095, -0.02]}>
				<cylinderGeometry args={[0.035, 0.035, 0.012, 16]} />
				<meshStandardMaterial color="#25282b" roughness={0.4} metalness={0.8} />
			</mesh>
			{flash > 0 && (
				<group position={[0, 0.005, 0.66]}>
					<mesh rotation={[Math.PI / 2, 0, 0]} scale={[flash, flash, flash]}>
						<coneGeometry args={[0.07, 0.22, 10]} />
						<meshBasicMaterial color="#ffd36b" toneMapped={false} transparent opacity={0.9} />
					</mesh>
					<pointLight intensity={6 * flash} distance={4} color="#ffc060" />
				</group>
			)}
			{smoke > 0 &&
				Array.from({length: 6}, (_, i) => {
					const t = Math.max(0, smoke - i * 0.2);
					if (t <= 0) return null;
					return (
						<mesh key={i} position={[Math.sin(i * 2.1 + frame * 0.05) * 0.06, 0.05 + t * 0.35, 0.6 + t * 0.05]} castShadow={false}>
							<sphereGeometry args={[0.035 + t * 0.045, 12, 8]} />
							<meshStandardMaterial color="#d9d9d9" transparent opacity={Math.max(0, 0.75 - t * 0.25)} roughness={1} depthWrite={false} />
						</mesh>
					);
				})}
		</group>
	);
};

const paperTex = () =>
	tex('paper-held', 256, 340, (c, w, h) => {
		c.fillStyle = '#f5eedb';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#8c8577';
		c.lineWidth = 5;
		for (let i = 0; i < 8; i++) {
			c.beginPath();
			c.moveTo(24, 40 + i * 36);
			c.lineTo(w - 24 - (i % 3) * 40, 40 + i * 36);
			c.stroke();
		}
	});

// ---------------- the puppet ----------------
export const Puppet3D: React.FC<{
	look: SLook;
	state: SState | ((f: number) => SState);
	position: V3;
	yaw?: number;
	/** 0..1 how much the body turns toward the camera (1 = always faces camera) */
	faceCam?: number;
	scale?: number;
	seed?: number;
	contact?: boolean;
}> = ({look, state, position, yaw = 0, faceCam = 0.8, scale = 1, seed = 1, contact = true}) => {
	const frame = useCurrentFrame();
	const cam = useCam();
	const s = typeof state === 'function' ? state(frame) : state;

	const faceCanvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 768;
		c.height = 768;
		return c;
	}, []);
	const faceMap = useMemo(() => {
		const t = new THREE.CanvasTexture(faceCanvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [faceCanvas]);
	drawFaceCanvas(faceCanvas.getContext('2d')!, look, s, frame, seed);
	faceMap.needsUpdate = true;

	// ---- whole-body motion ----
	const walking = s.walk !== undefined;
	const wp = s.walk ?? 0;
	const stride = s.run ? 1.5 : 1;
	const bob = walking ? Math.abs(Math.sin(wp)) * 0.03 * stride : 0;
	const hop = (s.bounce ?? 0) * 0.16;
	const breathe = Math.sin(frame / 22 + seed) * 0.006;
	const shake = s.shake ? Math.sin(frame * 2.7 + seed) * 0.012 * s.shake : 0;
	const lift = bob + hop - (s.crouch ?? 0) * 0.34;
	const camYaw = Math.atan2(cam.pos[0] - position[0], cam.pos[2] - position[2]);
	const bodyYaw = camYaw * faceCam + yaw + (s.act ? Math.sin(frame / 41 + seed) * 0.22 : 0);

	// ---- pose (or automatic acting) ----
	let p1 = resolve(s.pose);
	let p0 = s.poseFrom ? resolve(s.poseFrom) : p1;
	let k = s.poseFrom ? easeIO(Math.min(1, Math.max(0, s.poseT ?? 1))) : 1;
	if (s.act) {
		const list = ACTS[s.act];
		const PER = 34;
		const tt = frame + seed * 13;
		const i = Math.floor(tt / PER);
		p0 = resolve(list[(i + list.length - 1) % list.length]);
		p1 = resolve(list[i % list.length]);
		k = easeIO(Math.min(1, (tt % PER) / 9));
	}
	const idle = (n: number) => (s.still ? 0 : noise1(frame / 30 + n, seed) * 0.012);
	let hl = mix3(p0.l, p1.l, k);
	let hr = mix3(p0.r, p1.r, k);
	hl = [hl[0] + idle(1), hl[1] + lift + idle(2), hl[2] + idle(3)];
	hr = [hr[0] + idle(4), hr[1] + lift + idle(5), hr[2] + idle(6)];
	// talking: beat gestures with the free hands (not while holding a gun / writing)
	const hk = s.held ?? 'none';
	const busy = hk === 'gun' || hk === 'pen' || hk === 'pitchfork' || hk === 'ball' || hk === 'mic' || s.pose === 'salute' || s.pose === 'head';
	if (s.talk && !busy) {
		const g1 = Math.sin(frame * 0.32 + seed) * 0.5 + 0.5;
		const g2 = Math.sin(frame * 0.27 + seed * 2 + 1.3) * 0.5 + 0.5;
		hr = [hr[0] + 0.12 * g1, hr[1] + 0.22 * g1, hr[2] + 0.14 * g1];
		hl = [hl[0] - 0.06 * g2, hl[1] + 0.1 * g2, hl[2] + 0.08 * g2];
	}
	if (walking && (s.pose ?? 'down') === 'down') {
		const sw = Math.sin(wp) * 0.16 * stride;
		hl[2] += sw;
		hr[2] -= sw;
	}
	const held = s.held ?? 'none';
	// gun held across the body, muzzle pointing front-right
	const GUN_POS: V3 = [0.03, 0.95 + lift, 0.2];
	const GUN_YAW = 0.95;
	if (held === 'gun' && (s.pose === 'hold' || s.pose === undefined)) {
		const dx = Math.sin(GUN_YAW);
		const dz = Math.cos(GUN_YAW);
		hr = [GUN_POS[0] - dx * 0.06 + idle(7), GUN_POS[1] - 0.08, GUN_POS[2] - dz * 0.06];
		hl = [GUN_POS[0] + dx * 0.26 + idle(8), GUN_POS[1] - 0.04, GUN_POS[2] + dz * 0.26];
	}

	// ---- arms ----
	const arms = ([-1, 1] as const).map((side) => {
		const sh = v(side * SH_X, SH_Y + lift + breathe, 0);
		const h = side < 0 ? hl : hr;
		const target = v(h[0], h[1], h[2]);
		const {joint, end} = ik3(sh, target, UPPER, FORE, v(side, -0.35, -0.35).normalize());
		return {sh, joint, end};
	});
	// ---- legs ----
	const legs = ([-1, 1] as const).map((side) => {
		const hip = v(side * 0.075, HIP_Y + lift, 0);
		let foot = v(side * 0.11, 0.045, 0.02);
		if (walking) {
			const ph = wp + (side > 0 ? Math.PI : 0);
			foot = v(side * 0.1, 0.045 + Math.max(0, Math.cos(ph)) * 0.09 * stride, Math.sin(ph) * 0.24 * stride);
		}
		if (hop > 0) foot.y += hop * 0.8;
		const {joint, end} = ik3(hip, foot, THIGH, SHIN, v(0, 0, 1));
		return {hip, joint, end, side};
	});

	// idle life: slow head turns + nods while talking
	const headYaw = (s.face ?? 0) * 0.55 + noise1(frame / 70, seed + 11) * 0.12;
	const nod = s.talk ? Math.sin(frame * 0.45 + seed) * 0.06 : noise1(frame / 55, seed + 5) * 0.04;
	const tilt = (s.tilt ?? 0) + noise1(frame / 45, seed + 3) * 0.05;
	// weight shift from foot to foot when standing
	const sway = walking || s.still ? 0 : noise1(frame / 80, seed + 17) * 0.035;
	const talkBob = s.talk ? Math.abs(Math.sin(frame * 0.55)) * 0.012 : 0;
	const sq = s.squash ?? 0;

	return (
		<group position={position}>
			{contact && (
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[0.62, 0.5, 1]}>
					<planeGeometry args={[1, 1]} />
					<meshBasicMaterial map={softDisc('rgba(0,0,0,0.7)', 'contact3d')} transparent opacity={0.45} depthWrite={false} />
				</mesh>
			)}
			<group rotation={[0, bodyYaw, (s.lean ?? 0) + sway]} scale={[scale * (1 + sq * 0.06), scale * (1 - sq * 0.06), scale]} position={[shake, 0, 0]}>
				{/* legs + shoes */}
				{legs.map((l) => (
					<group key={l.side}>
						<Limb a={l.hip} j={l.joint} b={l.end} r={LEG} />
						<Ball p={[l.end.x + l.side * 0.012, l.end.y - 0.01, l.end.z + 0.05]} r={0.065} scale={[1.05, 0.72, 1.75]} rough={0.35} />
					</group>
				))}
				{/* body */}
				<mesh geometry={bodyGeo()} position={[0, BODY_BOT + lift, 0]} scale={[1, 1 + breathe * 2, 0.8]} castShadow receiveShadow>
					<meshStandardMaterial map={outfitTex(look)} roughness={0.85} />
				</mesh>
				{/* head */}
				<group position={[0, HEAD_Y + lift + breathe + talkBob, 0]} rotation={[tilt * 0.3 + nod, headYaw, tilt]}>
					<mesh castShadow receiveShadow>
						<sphereGeometry args={[HEAD_R, 48, 32]} />
						<meshStandardMaterial color={look.skin ?? '#f6f4ee'} roughness={0.55} />
					</mesh>
					<mesh geometry={faceShellGeo()}>
						<meshStandardMaterial map={faceMap} transparent alphaTest={0.05} roughness={0.5} polygonOffset polygonOffsetFactor={-2} />
					</mesh>
					<Hair look={look} />
					<Hat look={look} />
					{s.blind && (
						<group>
							<mesh position={[0, 0.0, 0]} castShadow>
								<cylinderGeometry args={[HEAD_R * 1.04, HEAD_R * 1.04, 0.1, 32, 1, true]} />
								<meshStandardMaterial color="#1a1a1a" roughness={0.8} side={THREE.DoubleSide} />
							</mesh>
							<mesh position={[0, 0, -HEAD_R * 1.05]} castShadow>
								<sphereGeometry args={[0.035, 10, 8]} />
								<meshStandardMaterial color="#1a1a1a" roughness={0.8} />
							</mesh>
						</group>
					)}
					{look.glasses &&
						[-1, 1].map((sd) => (
							<mesh key={sd} position={[sd * 0.068, -0.006, HEAD_R * 1.02]} rotation={[0, sd * 0.27, 0]} castShadow>
								<torusGeometry args={[0.046, 0.007, 6, 4, Math.PI * 2]} />
								<meshStandardMaterial color="#141414" roughness={0.3} />
							</mesh>
						))}
					{look.glasses && (
						<mesh position={[0, 0.0, HEAD_R * 1.045]} rotation={[0, 0, Math.PI / 2]}>
							<cylinderGeometry args={[0.005, 0.005, 0.045, 6]} />
							<meshStandardMaterial color="#141414" />
						</mesh>
					)}
				</group>
				{/* held props */}
				{held === 'gun' && (
					<group position={GUN_POS} rotation={[0.04, GUN_YAW, 0]}>
						<LewisGun flash={s.flash} smoke={s.smoke} frame={frame} />
					</group>
				)}
				{held === 'paper' && (
					<mesh position={[hr[0] - 0.02, hr[1] + 0.12, hr[2] + 0.02]} rotation={[-0.25, 0.1, 0.05]} castShadow>
						<boxGeometry args={[0.2, 0.27, 0.004]} />
						<meshStandardMaterial map={paperTex()} roughness={0.9} />
					</mesh>
				)}
				{held === 'ticket' && (
					<group position={[hr[0] + 0.02, hr[1] + 0.1, hr[2] + 0.03]} rotation={[-0.2, 0.2, 0.15]}>
						<mesh castShadow>
							<boxGeometry args={[0.24, 0.13, 0.006]} />
							<meshStandardMaterial color="#ffcf3a" emissive="#ffb300" emissiveIntensity={0.9} metalness={0.8} roughness={0.25} />
						</mesh>
						<sprite scale={[0.7, 0.7, 1]}>
							<spriteMaterial map={softDisc('rgba(255,210,80,1)', 'tick-glow')} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
						</sprite>
					</group>
				)}
				{held === 'ball' && (
					<group position={[(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.1, (hl[2] + hr[2]) / 2]}>
						<mesh>
							<sphereGeometry args={[0.11, 32, 20]} />
							<meshStandardMaterial color="#cfefff" transparent opacity={0.42} roughness={0.04} metalness={0.2} depthWrite={false} />
						</mesh>
						<mesh position={[-0.035, 0.045, 0.08]}>
							<sphereGeometry args={[0.022, 10, 8]} />
							<meshBasicMaterial color="#ffffff" toneMapped={false} />
						</mesh>
					</group>
				)}
				{(held === 'coin' || (s.coins ?? 0) > 0) &&
					Array.from({length: Math.max(1, s.coins ?? 1)}, (_, i) => (
						<mesh key={i} position={[hr[0], hr[1] + 0.07 + i * 0.022, hr[2] + 0.03]} castShadow>
							<cylinderGeometry args={[0.055, 0.055, 0.018, 20]} />
							<meshStandardMaterial color="#f2c230" emissive="#8a5a00" emissiveIntensity={0.4} metalness={0.9} roughness={0.25} />
						</mesh>
					))}
				{held === 'mic' && (
					<group position={[hr[0], hr[1] + 0.06, hr[2]]} rotation={[0.35, 0, 0]}>
						<mesh castShadow>
							<cylinderGeometry args={[0.018, 0.013, 0.17, 10]} />
							<meshStandardMaterial color="#1b1b1b" roughness={0.4} metalness={0.5} />
						</mesh>
						<mesh position={[0, 0.1, 0]} castShadow>
							<sphereGeometry args={[0.032, 12, 10]} />
							<meshStandardMaterial color="#9a9ea6" roughness={0.5} metalness={0.7} />
						</mesh>
					</group>
				)}
				{held === 'pen' && (
					<mesh position={[hr[0] + 0.02, hr[1] + 0.05, hr[2]]} rotation={[0.5, 0, -0.5]} castShadow>
						<cylinderGeometry args={[0.007, 0.007, 0.14, 8]} />
						<meshStandardMaterial color="#1f2f4a" roughness={0.3} metalness={0.4} />
					</mesh>
				)}
				{held === 'pitchfork' && (
					<group position={[hr[0], 0, hr[2]]}>
						<mesh position={[0, 0.95, 0]} castShadow>
							<cylinderGeometry args={[0.018, 0.018, 1.9, 8]} />
							<meshStandardMaterial map={planks('#8a5a2b', [1, 3], 2)} roughness={0.7} />
						</mesh>
						{[-0.07, 0, 0.07].map((x) => (
							<mesh key={x} position={[x, 2.0, 0]} castShadow>
								<cylinderGeometry args={[0.007, 0.005, 0.22, 6]} />
								<meshStandardMaterial color="#8d9095" metalness={0.85} roughness={0.35} />
							</mesh>
						))}
						<mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
							<cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
							<meshStandardMaterial color="#8d9095" metalness={0.85} roughness={0.35} />
						</mesh>
					</group>
				)}
				{/* arms + hands (stick parts) */}
				{arms.map((a, i) => (
					<group key={i}>
						<Limb a={a.sh} j={a.joint} b={a.end} />
						<Ball p={a.end} r={0.056} rough={0.4} />
					</group>
				))}
			</group>
		</group>
	);
};

/**
 * Walk along a path: returns where the character is at progress k (0..1), which way it faces,
 * and the leg phase so the feet match the distance travelled (no sliding).
 */
export const walkAlong = (pts: V3[], k: number): {pos: V3; yaw: number; walk: number} => {
	const segs = pts.slice(1).map((b, i) => {
		const a = pts[i];
		return {a, b, len: Math.hypot(b[0] - a[0], b[2] - a[2])};
	});
	const total = segs.reduce((s, g) => s + g.len, 0);
	let d = Math.max(0, Math.min(1, k)) * total;
	const dist = d;
	for (const g of segs) {
		if (d <= g.len || g === segs[segs.length - 1]) {
			const u = g.len > 0 ? Math.min(1, d / g.len) : 0;
			return {pos: [g.a[0] + (g.b[0] - g.a[0]) * u, 0, g.a[2] + (g.b[2] - g.a[2]) * u], yaw: Math.atan2(g.b[0] - g.a[0], g.b[2] - g.a[2]), walk: dist * 6.2};
		}
		d -= g.len;
	}
	return {pos: pts[0], yaw: 0, walk: 0};
};

/** Same props as the old 2D <Stick>, so episodes switch with one import. */
export const Stick3D: React.FC<{
	look: SLook;
	state: SState | ((f: number) => SState);
	position: V3;
	height?: number;
	seed?: number;
	flip?: boolean;
	tint?: string;
	shadow?: number;
	yaw?: number;
}> = ({look, state, position, height = 2.0, seed = 1, flip, shadow, yaw}) => (
	<Puppet3D look={look} state={state} position={position} seed={seed} scale={height / 2.0} yaw={yaw ?? (flip ? -0.75 : 0)} contact={shadow !== 0} />
);

void hash;
