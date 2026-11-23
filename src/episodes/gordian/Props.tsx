/**
 * The Gordian Knot: Gordium's temple courtyard, the ox cart tied to a post, the knot itself (twisted rope),
 * Alexander's sword and cloak, braziers, a parchment map of the empire, and a modern office.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {B, Cy, Glow, Label, Sp, V3} from '../../engine/low/Kit';
import {PB, PGround} from '../../engine/low/Space';
import {HdriEnv, PH} from '../../engine/real/assets';
import {tex} from '../../engine/real/tex';
import {Steam} from '../mpemba/Props';

// ---------------- rope ----------------
const ropeTex = (rep: [number, number]) =>
	tex('rope-twist', 256, 64, (c, w, h) => {
		c.fillStyle = '#b98d55';
		c.fillRect(0, 0, w, h);
		for (let i = -8; i < 24; i++) {
			const x = i * 16;
			const g = c.createLinearGradient(x, 0, x + 16, h);
			g.addColorStop(0, '#d9b07a');
			g.addColorStop(0.5, '#a5783f');
			g.addColorStop(1, '#6e4c25');
			c.fillStyle = g;
			c.beginPath();
			c.moveTo(x, 0);
			c.lineTo(x + 12, 0);
			c.lineTo(x + 12 + h * 0.6, h);
			c.lineTo(x + h * 0.6, h);
			c.closePath();
			c.fill();
		}
		for (let i = 0; i < 400; i++) {
			c.fillStyle = `rgba(255,240,200,${0.08 + (i % 5) * 0.02})`;
			c.fillRect((i * 37) % w, (i * 13) % h, 2, 1);
		}
	}, rep);
const RopeMat: React.FC<{rep?: [number, number]; o?: number}> = ({rep = [40, 1], o = 1}) => <meshStandardMaterial map={ropeTex(rep)} color="#e8d2a8" roughness={0.95} transparent={o < 1} opacity={o} depthWrite={o >= 1} />;

/** A rope along a list of points (smooth curve). */
export const Rope: React.FC<{pts: V3[]; r?: number; rep?: number}> = ({pts, r = 0.035, rep = 20}) => {
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), Math.max(16, pts.length * 12), r, 10, false), [JSON.stringify(pts), r]);
	return (
		<mesh geometry={geo} castShadow receiveShadow>
			<RopeMat rep={[rep, 1]} />
		</mesh>
	);
};
/** Rope coiled around a vertical (axis 'y') or horizontal ('z') pole. */
export const Coil: React.FC<{p: V3; r: number; h: number; turns: number; axis?: 'y' | 'z'; tube?: number}> = ({p, r, h, turns, axis = 'y', tube = 0.032}) => {
	const pts = useMemo(() => {
		const out: V3[] = [];
		const n = Math.round(turns * 16);
		for (let i = 0; i <= n; i++) {
			const a = (i / 16) * Math.PI * 2;
			const y = (i / n - 0.5) * h;
			out.push(axis === 'y' ? [Math.cos(a) * r, y, Math.sin(a) * r] : [Math.cos(a) * r, Math.sin(a) * r, y]);
		}
		return out;
	}, [r, h, turns, axis]);
	return (
		<group position={p}>
			<Rope pts={pts} r={tube} rep={Math.round(turns * 6)} />
		</group>
	);
};

const LOOPS = [
	{p: 2, q: 3, r: 0.24, rot: [0, 0, 0] as V3, dir: [0.7, 0.3, 0.5] as V3},
	{p: 3, q: 5, r: 0.22, rot: [1.1, 0.5, 0] as V3, dir: [-0.8, 0.2, 0.4] as V3},
	{p: 2, q: 5, r: 0.23, rot: [0.4, 1.2, 0.3] as V3, dir: [0.4, -0.2, -0.8] as V3},
	{p: 3, q: 4, r: 0.2, rot: [1.3, 0.2, 0.9] as V3, dir: [-0.5, 0.1, -0.7] as V3},
	{p: 3, q: 7, r: 0.21, rot: [0.2, 2.1, 1.4] as V3, dir: [0.9, 0.1, -0.2] as V3},
];
/**
 * THE knot: tangled loops of thick rope. cutT = seconds since the sword cut (<0 = intact): the loops fly apart and fall.
 * loose 0..1 = the "pin" version: loops slacken and slide off.
 */
export const KNOT_R = 0.34;
export const Knot: React.FC<{p: V3; s?: number; cutT?: number; loose?: number; ground?: number; o?: number}> = ({p, s = 1, cutT = -1, loose = 0, ground = 0, o = 1}) => (
	<group position={p} scale={s}>
		{LOOPS.map((L, i) => {
			let pos: V3 = [0, 0, 0];
			let rot: V3 = L.rot;
			let sc = 1 + loose * 0.55;
			if (cutT >= 0) {
				const t = cutT;
				const y = L.dir[1] * 1.2 * t - 4.9 * t * t;
				pos = [L.dir[0] * 1.1 * t, Math.max(ground - p[1] + 0.05, y), L.dir[2] * 1.1 * t];
				rot = [L.rot[0] + t * 3 * L.dir[0], L.rot[1] + t * 2, L.rot[2] + t * 3 * L.dir[2]];
				sc = 1 + Math.min(1, t * 1.5) * 0.4;
			}
			if (loose > 0) pos = [0, -loose * 0.25 * (1 + i * 0.15), 0];
			return (
				<group key={i} position={pos} rotation={rot} scale={[sc, cutT >= 0 && pos[1] <= ground - p[1] + 0.06 ? 0.35 : sc, sc]}>
					<mesh castShadow receiveShadow>
						<torusKnotGeometry args={[L.r, 0.045, 220, 12, L.p, L.q]} />
						<RopeMat rep={[90, 1]} o={o} />
					</mesh>
				</group>
			);
		})}
	</group>
);

// ---------------- ox cart + post ----------------
const planks = (c: string, n: number) =>
	tex(`planks-${c}-${n}`, 256, 256, (ctx, w, h) => {
		ctx.fillStyle = c;
		ctx.fillRect(0, 0, w, h);
		for (let i = 0; i < n; i++) {
			ctx.fillStyle = `rgba(0,0,0,${0.08 + (i % 3) * 0.04})`;
			ctx.fillRect(0, (i / n) * h, w, 3);
			for (let k = 0; k < 30; k++) {
				ctx.fillStyle = `rgba(60,30,10,${0.05 + hash(i * 31 + k) * 0.08})`;
				ctx.fillRect(hash(k * 7 + i) * w, (i / n) * h + hash(k + i * 3) * (h / n), 30 + hash(k) * 60, 1.5);
			}
		}
	});
/** Solid wooden wheel (3 planks), iron rim, hub. Axis along x. */
const Wheel: React.FC<{p: V3; r?: number}> = ({p, r = 0.55}) => (
	<group position={p} rotation={[0, 0, Math.PI / 2]}>
		<mesh castShadow receiveShadow>
			<cylinderGeometry args={[r, r, 0.09, 40]} />
			<meshStandardMaterial map={planks('#8a5a2e', 3)} roughness={0.85} />
		</mesh>
		<mesh rotation={[0, 0, 0]}>
			<torusGeometry args={[r, 0.025, 8, 48]} />
			<meshStandardMaterial color="#3a3530" metalness={0.7} roughness={0.5} />
		</mesh>
		<group rotation={[Math.PI / 2, 0, 0]}>
			<mesh rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[r, 0.022, 8, 48]} />
				<meshStandardMaterial color="#3a3530" metalness={0.7} roughness={0.5} />
			</mesh>
		</group>
		<Cy p={[0, 0, 0]} rt={0.11} h={0.2} c="#5a3a1e" />
		{[-1, 1].map((sd) => (
			<B key={sd} p={[0, sd * 0.06, 0]} s={[r * 1.7, 0.015, 0.1]} c="#5a3a1e" />
		))}
	</group>
);
/** Ox cart with its yoke pole pointing toward +z, ending at the post. Pin = small wooden pin through the pole. */
export const CART_P: V3 = [0, 0, -1.6];
export const KNOT_P: V3 = [-0.12, 1.0, 1.6];
export const PIN_P: V3 = [0, 1.0, 1.12];
export const OxCart: React.FC<{p?: V3; pinOut?: number}> = ({p = CART_P, pinOut = 0}) => (
	<group position={p}>
		{/* bed + sides */}
		<PB id="old_planks_02" p={[0, 0.78, 0]} s={[1.3, 0.08, 2.1]} rep={[1, 2]} c="#c9a27a" />
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<PB id="old_planks_02" p={[sd * 0.63, 1.0, 0]} s={[0.05, 0.38, 2.1]} rep={[2, 1]} c="#b8946c" />
				{[-0.9, -0.3, 0.3, 0.9].map((z) => (
					<B key={z} p={[sd * 0.66, 1.0, z]} s={[0.06, 0.45, 0.07]} c="#5a3a1e" />
				))}
			</group>
		))}
		<PB id="old_planks_02" p={[0, 1.0, -1.03]} s={[1.3, 0.38, 0.05]} rep={[2, 1]} c="#b8946c" />
		{/* axle + wheels */}
		<Cy p={[0, 0.55, -0.2]} r={[0, 0, Math.PI / 2]} rt={0.06} h={1.7} c="#4a3018" />
		<Wheel p={[0.8, 0.55, -0.2]} />
		<Wheel p={[-0.8, 0.55, -0.2]} />
		{/* old cargo: sacks, an amphora, straw */}
		<Sp p={[-0.3, 0.98, -0.5]} rad={0.22} sc={[1, 0.7, 1.2]} c="#cdb88e" rough={0.95} />
		<Sp p={[0.25, 0.95, -0.7]} rad={0.18} sc={[1.1, 0.7, 1]} c="#c2ab80" rough={0.95} />
		<PH id="antique_ceramic_vase_01" position={[0.3, 0.82, 0.3]} rotation={[0, 0, 0.15]} scale={1.1} />
		{Array.from({length: 40}, (_, i) => (
			<B key={i} p={[(hash(i) - 0.5) * 1.1, 0.83 + hash(i * 3) * 0.03, (hash(i * 7) - 0.5) * 1.8]} r={[0, hash(i * 5) * 3, 0.1]} s={[0.25, 0.006, 0.01]} c="#d8c070" shadow={false} />
		))}
		{/* yoke pole sloping down to the post */}
		<mesh position={[0, 0.9, 2.0]} rotation={[Math.PI / 2 - 0.06, 0, 0]} castShadow>
			<cylinderGeometry args={[0.06, 0.07, 2.4, 14]} />
			<meshStandardMaterial map={planks('#7a5030', 6)} roughness={0.8} />
		</mesh>
		{/* yoke crossbar at the front */}
		<B p={[0, 0.98, 2.35]} s={[1.6, 0.1, 0.12]} c="#6a4426" />
		{[-0.6, 0.6].map((x) => (
			<mesh key={x} position={[x, 0.88, 2.35]} rotation={[0, 0, Math.PI / 2]}>
				<torusGeometry args={[0.16, 0.03, 8, 20, Math.PI]} />
				<meshStandardMaterial color="#6a4426" roughness={0.8} />
			</mesh>
		))}
		{/* the small pin through the pole */}
		<group position={[PIN_P[0] - p[0], PIN_P[1] - p[1] + pinOut * 0.45, PIN_P[2] - p[2]]}>
			<Cy p={[0, 0, 0]} rt={0.022} h={0.32} c="#5a3418" rough={0.6} />
			<Sp p={[0, 0.17, 0]} rad={0.035} c="#5a3418" />
		</group>
	</group>
);
export const POST_P: V3 = [-0.34, 0, 1.62];
export const Post: React.FC<{p?: V3}> = ({p = POST_P}) => (
	<group position={p}>
		<Cy p={[0, 0.12, 0]} rt={0.3} rb={0.36} h={0.24} c="#8d8a82" rough={0.9} />
		<mesh position={[0, 1.0, 0]} castShadow receiveShadow>
			<cylinderGeometry args={[0.11, 0.13, 1.8, 16]} />
			<meshStandardMaterial map={planks('#6a4426', 8)} roughness={0.85} />
		</mesh>
		<Sp p={[0, 1.92, 0]} rad={0.12} sc={[1, 0.5, 1]} c="#5a3a1e" />
		<Coil p={[0, 1.55, 0]} r={0.135} h={0.22} turns={4} />
	</group>
);

// ---------------- Alexander's things ----------------
/** Sword (kopis-like). Grip centre at the origin, blade along +y. */
export const Sword: React.FC<{p: V3; q?: THREE.Quaternion; r?: V3; s?: number; glint?: number}> = ({p, q, r, s = 1, glint = 0}) => (
	<group position={p} quaternion={q} rotation={q ? undefined : r} scale={s}>
		<B p={[0, 0.4, 0]} s={[0.055, 0.66, 0.008]} c="#dfe4ea" metal={1} rough={0.12} />
		<B p={[0, 0.38, 0.0045]} s={[0.008, 0.56, 0.002]} c="#9aa2ac" metal={1} rough={0.2} shadow={false} />
		<mesh position={[0, 0.76, 0]} rotation={[0, 0, 0]}>
			<coneGeometry args={[0.028, 0.08, 4]} />
			<meshStandardMaterial color="#dfe4ea" metalness={1} roughness={0.12} />
		</mesh>
		<B p={[0, 0.065, 0]} s={[0.17, 0.025, 0.035]} c="#c9a24a" metal={0.9} rough={0.25} />
		<Cy p={[0, -0.02, 0]} rt={0.017} h={0.13} c="#3a2214" rough={0.7} />
		{[-0.06, -0.02, 0.02].map((y) => (
			<Cy key={y} p={[0, y, 0]} rt={0.019} h={0.008} c="#c9a24a" metal={0.9} />
		))}
		<Sp p={[0, -0.1, 0]} rad={0.026} c="#c9a24a" metal={0.9} rough={0.25} />
		{glint > 0 && <Glow p={[0, 0.6, 0.01]} s={0.5 * glint} c="#ffffff" o={0.9 * glint} />}
	</group>
);
/** Red cloak hanging from the shoulders (follow the body's yaw; body must use faceCam 0). */
export const Cloak: React.FC<{p: V3; yaw: number; s?: number; f: number; c?: string}> = ({p, yaw, s = 1, f, c = '#a3161a'}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<mesh position={[0, 0.92, -0.06]} rotation={[0.08 + Math.sin(f * 0.07) * 0.03, 0, 0]} castShadow>
			<cylinderGeometry args={[0.2, 0.31, 0.78, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
			<meshStandardMaterial color={c} roughness={0.85} side={THREE.DoubleSide} />
		</mesh>
		{[-1, 1].map((sd) => (
			<Sp key={sd} p={[sd * 0.16, 1.24, 0.02]} rad={0.03} c="#d4af37" metal={0.9} rough={0.25} />
		))}
	</group>
);
/** Bronze round shield. */
export const Shield: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
	<group position={p} rotation={r}>
		<Cy p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} rt={0.36} h={0.05} c="#b0843a" metal={0.85} rough={0.35} />
		<mesh position={[0, 0, 0.028]}>
			<circleGeometry args={[0.22, 32]} />
			<meshStandardMaterial color="#8a1a1a" roughness={0.6} />
		</mesh>
		<Label id="shield-star" text="✸" p={[0, 0, 0.031]} w={0.34} h={0.34} bg="transparent" fg="#e6c25a" size={0.95} />
	</group>
);

// ---------------- fire ----------------
export const Brazier: React.FC<{p: V3; f: number}> = ({p, f}) => (
	<group position={p}>
		{[0, 1, 2].map((i) => {
			const a = (i / 3) * Math.PI * 2;
			return <Cy key={i} p={[Math.cos(a) * 0.18, 0.45, Math.sin(a) * 0.18]} r={[Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]} rt={0.018} h={0.95} c="#5a4630" metal={0.7} />;
		})}
		<mesh position={[0, 0.98, 0]} castShadow>
			<sphereGeometry args={[0.28, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
			<meshStandardMaterial color="#8a6a3a" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} />
		</mesh>
		{Array.from({length: 7}, (_, i) => {
			const fl = 0.75 + Math.sin(f * 0.6 + i * 1.7) * 0.25;
			return (
				<mesh key={i} position={[Math.cos(i * 0.9) * 0.1, 1.08 + fl * 0.12, Math.sin(i * 0.9) * 0.1]}>
					<coneGeometry args={[0.07, 0.35 * fl, 8]} />
					<meshBasicMaterial color={i % 2 ? '#ffb347' : '#ff6a1a'} transparent opacity={0.85} toneMapped={false} />
				</mesh>
			);
		})}
		<Glow p={[0, 1.2, 0]} s={1.6} c="#ff8a2a" o={0.6 + Math.sin(f * 0.5) * 0.1} />
		<pointLight position={[0, 1.35, 0]} intensity={4 + Math.sin(f * 0.7) * 0.8} distance={6} color="#ff9a4a" />
		<Steam p={[0, 1.4, 0]} f={f} n={8} h={1.2} s={0.25} o={0.12} />
	</group>
);

// ---------------- Gordium: temple courtyard of Zeus ----------------
const Column: React.FC<{p: V3; h?: number}> = ({p, h = 4.2}) => (
	<group position={p}>
		<B p={[0, 0.12, 0]} s={[0.78, 0.24, 0.78]} c="#e8e0d0" rough={0.7} />
		<mesh position={[0, h / 2 + 0.24, 0]} castShadow receiveShadow>
			<cylinderGeometry args={[0.27, 0.31, h, 20]} />
			<meshStandardMaterial color="#efe8da" roughness={0.6} />
		</mesh>
		{Array.from({length: 10}, (_, i) => {
			const a = (i / 10) * Math.PI * 2;
			return <B key={i} p={[Math.cos(a) * 0.29, h / 2 + 0.24, Math.sin(a) * 0.29]} r={[0, -a, 0]} s={[0.012, h * 0.98, 0.03]} c="#cfc6b4" shadow={false} />;
		})}
		<B p={[0, h + 0.32, 0]} s={[0.78, 0.16, 0.78]} c="#e8e0d0" rough={0.7} />
		<Cy p={[0, h + 0.22, 0]} rt={0.36} rb={0.3} h={0.1} c="#e8e0d0" />
	</group>
);
export const Gordium: React.FC<{f: number; time?: 'golden' | 'day' | 'sunset'; children?: React.ReactNode; crowd?: React.ReactNode}> = ({f, time = 'golden', children}) => (
	<group>
		<HdriEnv time={time} focus={[0, 0, 0]} area={14} fog={false} />
		<PGround id="brown_mud_dry" p={[0, -0.01, 0]} size={[160, 160]} rep={[40, 40]} />
		<PGround id="cobblestone_floor_04" p={[0, 0.005, -1]} size={[16, 16]} rep={[6, 6]} />
		{/* temple of Zeus at the back */}
		<group position={[0, 0, -8]}>
			{[0, 1, 2].map((i) => (
				<B key={i} p={[0, 0.12 + i * 0.24, 0.6 - i * 0.35]} s={[11 - i * 0.6, 0.24, 4.2 - i * 0.7]} c="#ddd4c2" rough={0.8} />
			))}
			{[-4.2, -2.5, -0.85, 0.85, 2.5, 4.2].map((x) => (
				<Column key={x} p={[x, 0.72, 1.4]} />
			))}
			<B p={[0, 5.55, 1.4]} s={[10, 0.5, 0.9]} c="#e8e0d0" />
			<mesh position={[0, 6.3, 1.4]} rotation={[0, 0, 0]} scale={[5.4, 1, 0.42]}>
				<cylinderGeometry args={[1, 1, 1, 3, 1]} />
				<meshStandardMaterial color="#e2d9c8" roughness={0.7} />
			</mesh>
			<Label id="temple-name" text="ΙΕΡΟΝ ΔΙΟΣ" p={[0, 5.55, 1.86]} w={4} h={0.38} bg="transparent" fg="#6a4a2a" size={0.75} font={'Georgia, serif'} />
			<PB id="medieval_wall_01" p={[0, 3, -0.6]} s={[10, 6, 0.4]} rep={[4, 2]} c="#e0d2b8" />
			<B p={[0, 2.0, -0.38]} s={[1.6, 3.4, 0.06]} c="#3a2614" />
		</group>
		{/* side walls with banners, lion + bull heads */}
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<PB id="medieval_wall_01" p={[sd * 7, 1.6, -2]} s={[0.4, 3.2, 12]} rep={[5, 1]} c="#e6d6ba" />
				{[-4, 0.5].map((z, i) => (
					<group key={z}>
						<B p={[sd * 6.78, 2.1, z]} s={[0.03, 1.8, 0.8]} c={i ? '#7a1a1a' : '#1f3a6a'} />
						<Label id={`ban-${sd}-${i}`} text="☀" p={[sd * 6.76, 2.3, z]} r={[0, -sd * Math.PI / 2, 0]} w={0.6} h={0.6} bg="transparent" fg="#e6c25a" size={0.9} />
					</group>
				))}
				<PH id={sd < 0 ? 'lion_head' : 'bull_head'} position={[sd * 6.8, 2.6, -1.8]} rotation={[0, -sd * Math.PI / 2, 0]} scale={1.3} />
			</group>
		))}
		{/* statues on plinths */}
		<B p={[-4.6, 0.6, -4.5]} s={[1.2, 1.2, 0.8]} c="#ddd4c2" />
		<PH id="horse_statue_01" position={[-4.6, 1.2, -4.5]} rotation={[0, 0.5, 0]} scale={7} />
		<B p={[4.6, 0.7, -4.5]} s={[0.7, 1.4, 0.7]} c="#ddd4c2" />
		<PH id="marble_bust_01" position={[4.6, 1.4, -4.5]} rotation={[0, -0.4, 0]} scale={1.8} />
		{/* vases, goblets on a table, stools */}
		{[
			['antique_ceramic_vase_01', -6.3, -6.2, 1.6],
			['ceramic_vase_02', -6.2, -5.4, 1.5],
			['ceramic_vase_03', 6.3, -6.1, 2],
			['antique_ceramic_vase_01', 6.2, -5.2, 1.3],
		].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i, 0]} scale={s as number} />
		))}
		<group position={[5.2, 0, 1.5]}>
			<PH id="round_wooden_table_01" scale={0.8} />
			<PH id="brass_goblets" position={[0, 0.8, 0]} />
			<PH id="brass_pot_02" position={[0.2, 0.8, 0.3]} />
			<PH id="folding_wooden_stool" position={[0.9, 0, 0]} />
		</group>
		<Brazier p={[-2.6, 0, -2.6]} f={f} />
		<Brazier p={[2.6, 0, -2.6]} f={f + 20} />
		{/* trees + far hills */}
		{[
			['island_tree_02', -10, -9, 2],
			['searsia_burchellii', 9.5, -8, 1.6],
			['island_tree_01', 12, 3, 2],
			['searsia_burchellii', -11, 4, 1.4],
		].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i * 1.3, 0]} scale={s as number} />
		))}
		{[-1, 1].map((sd) => (
			<PH key={sd} id="namaqualand_boulder_05" position={[sd * 40, -2, -60]} scale={18} rotation={[0, sd, 0]} />
		))}
		<OxCart />
		<Post />
		{children}
	</group>
);

// ---------------- parchment map (the empire spreads) ----------------
type LL = [number, number];
const X = (lon: number) => ((lon - 17) / 63) * 1024;
const Y = (lat: number) => ((46 - lat) / 37) * 640;
const poly = (c: CanvasRenderingContext2D, pts: LL[]) => {
	c.beginPath();
	pts.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la))));
	c.closePath();
};
const SEAS: LL[][] = [
	[[17, 41], [19, 40], [21, 38], [22.5, 36.5], [23.5, 38], [24, 40.5], [26, 40.8], [26.5, 38.5], [28, 36.7], [31, 36.6], [36, 36.6], [35.5, 34.5], [34.5, 32], [32, 31.2], [29.5, 31.2], [25, 32], [20, 32.5], [17, 32.8]],
	[[28, 41.5], [29, 43], [30, 45.5], [33, 46], [37, 45], [41.5, 41.8], [38, 41], [33, 41.8]],
	[[47, 44.5], [50, 46], [53.5, 45], [53, 41], [54, 38], [52, 36.8], [50, 37.2], [49, 38.5], [49.5, 41]],
	[[48, 30], [50, 29.5], [51.5, 27.5], [54, 26.5], [56.4, 26.5], [56.3, 24.2], [52, 24.2], [50.5, 25.5], [49, 27.5]],
	[[32.5, 30], [34.8, 28], [38.5, 22.5], [43.3, 12.8], [42.5, 12.5], [39, 18], [36.5, 22], [33.5, 27]],
	[[56.5, 24], [59, 25.3], [62, 25.2], [66.5, 25], [68.5, 23.3], [70, 21], [72.5, 19], [73.5, 15], [75.5, 10], [42, 9], [44, 12], [50, 13], [54, 16.5], [58, 20.5]],
];
const EMPIRE: LL[] = [[20.5, 41.8], [24, 42], [28, 41.3], [33, 41.6], [40, 41], [45, 40], [50, 39.5], [55, 40], [60, 40.5], [66, 39], [71, 37], [74.5, 33.5], [73, 29], [70, 25.5], [66, 25.3], [60, 25.3], [57, 26.5], [52, 27.5], [48.5, 29.8], [46, 30.5], [40, 30.5], [35.5, 29], [32.5, 25], [30.5, 24], [28, 27], [25.5, 31.3], [30, 31.4], [34.5, 32.5], [35.6, 35], [31, 36.6], [27.5, 37], [24.5, 38], [22, 37], [20.5, 39]];
const CITIES: [string, LL][] = [['Pella', [22.5, 40.8]], ['GORDIUM', [32, 39.6]], ['Babylon', [44.4, 32.5]], ['Persepolis', [52.9, 29.9]], ['Alexandria', [29.9, 31.2]], ['Taxila', [72.8, 33.7]]];
const drawMap = (c: CanvasRenderingContext2D, w: number, h: number, k: number, asia: boolean) => {
	// parchment
	const g = c.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.7);
	g.addColorStop(0, '#ecd9a8');
	g.addColorStop(1, '#b89458');
	c.fillStyle = g;
	c.fillRect(0, 0, w, h);
	for (let i = 0; i < 90; i++) {
		c.fillStyle = `rgba(120,80,30,${0.03 + hash(i) * 0.05})`;
		c.beginPath();
		c.arc(hash(i * 3) * w, hash(i * 7) * h, 8 + hash(i * 11) * 40, 0, Math.PI * 2);
		c.fill();
	}
	// seas
	c.fillStyle = 'rgba(70,110,130,0.55)';
	SEAS.forEach((s) => {
		poly(c, s);
		c.fill();
	});
	c.strokeStyle = 'rgba(40,60,70,0.6)';
	c.lineWidth = 2;
	SEAS.forEach((s) => {
		poly(c, s);
		c.stroke();
	});
	// rivers
	c.strokeStyle = 'rgba(50,90,120,0.8)';
	c.lineWidth = 2.5;
	[[[38.5, 39], [40, 36.5], [42.5, 34.5], [44.4, 32.5], [47, 31], [48, 30]], [[41, 38.2], [43.2, 36.4], [44.5, 34], [46.5, 31.5], [48, 30]], [[31, 31.2], [31.2, 28], [32.6, 25], [32.9, 22], [32.5, 18]], [[73, 35], [72, 32], [70.5, 28], [68.5, 25]]].forEach((r) => {
		c.beginPath();
		(r as LL[]).forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la))));
		c.stroke();
	});
	// the empire spreading west -> east
	if (k > 0) {
		c.save();
		c.beginPath();
		c.rect(0, 0, X(20 + k * 56), h);
		c.clip();
		c.fillStyle = 'rgba(170,25,25,0.38)';
		poly(c, EMPIRE);
		c.fill();
		c.strokeStyle = 'rgba(140,10,10,0.9)';
		c.lineWidth = 4;
		c.setLineDash([12, 8]);
		poly(c, EMPIRE);
		c.stroke();
		c.restore();
	}
	if (asia) {
		c.font = '900 88px Georgia, serif';
		c.fillStyle = 'rgba(90,40,10,0.75)';
		c.textAlign = 'center';
		c.fillText('ASIA', X(50), Y(35.5));
	}
	c.font = 'italic 700 26px Georgia, serif';
	c.textAlign = 'left';
	CITIES.forEach(([n, [lo, la]]) => {
		c.fillStyle = n === 'GORDIUM' ? '#8a0f0f' : '#3a2410';
		c.beginPath();
		c.arc(X(lo), Y(la), n === 'GORDIUM' ? 9 : 6, 0, Math.PI * 2);
		c.fill();
		c.fillText(n, X(lo) + 12, Y(la) + 8);
	});
	// compass rose
	c.strokeStyle = '#4a3010';
	c.lineWidth = 2;
	c.beginPath();
	c.arc(940, 560, 40, 0, Math.PI * 2);
	c.stroke();
	c.font = '700 26px Georgia, serif';
	c.fillStyle = '#4a3010';
	c.fillText('N', 931, 510);
	// border
	c.strokeStyle = '#5a3a14';
	c.lineWidth = 10;
	c.strokeRect(8, 8, w - 16, h - 16);
};
/** Parchment map with rolled ends. k = how far the empire has spread (0..1). */
export const MapScroll: React.FC<{p: V3; r?: V3; s?: number; k?: number; asia?: boolean}> = ({p, r, s = 1, k = 0, asia = true}) => {
	const kq = Math.round(k * 24) / 24;
	const t = tex(`map-${kq}-${asia}`, 1024, 640, (c, w, h) => drawMap(c, w, h, kq, asia));
	return (
		<group position={p} rotation={r} scale={s}>
			<mesh receiveShadow>
				<planeGeometry args={[1.6, 1.0]} />
				<meshStandardMaterial map={t} roughness={0.9} side={THREE.DoubleSide} />
			</mesh>
			{[-1, 1].map((sd) => (
				<group key={sd}>
					<Cy p={[sd * 0.82, 0, 0.03]} rt={0.05} h={1.08} c="#d9c08a" rough={0.9} />
					<Cy p={[sd * 0.82, 0, 0.03]} rt={0.02} h={1.22} c="#5a3418" />
				</group>
			))}
		</group>
	);
};

/** Old writer's scroll lying open with lines of Greek text and a name. */
export const Scroll: React.FC<{p: V3; r?: V3; name: string; id: string}> = ({p, r, name, id}) => (
	<group position={p} rotation={r}>
		<B s={[0.5, 0.004, 0.34]} c="#e6d2a0" rough={0.95} />
		<Label id={`scroll-${id}`} text={name} p={[0, 0.004, -0.11]} r={[-Math.PI / 2, 0, 0]} w={0.44} h={0.07} bg="transparent" fg="#3a1e0a" size={0.8} font={'Georgia, serif'} />
		{Array.from({length: 7}, (_, i) => (
			<B key={i} p={[i % 3 === 2 ? -0.05 : 0, 0.003, -0.04 + i * 0.03]} s={[i % 3 === 2 ? 0.3 : 0.4, 0.001, 0.008]} c="#5a3a1a" shadow={false} />
		))}
		{[-1, 1].map((sd) => (
			<Cy key={sd} p={[sd * 0.26, 0.02, 0]} r={[Math.PI / 2, 0, 0]} rt={0.025} h={0.36} c="#d9c08a" />
		))}
	</group>
);

// ---------------- today: a modern office ----------------
export const Office: React.FC<{f: number; children?: React.ReactNode; board?: React.ReactNode}> = ({f, children, board}) => (
	<group>
		<PGround id="laminate_floor_02" size={[10, 8]} rep={[5, 4]} />
		<PB id="painted_plaster_wall" p={[0, 1.8, -3]} s={[10, 3.6, 0.1]} rep={[5, 2]} c="#eef0f2" />
		<PB id="painted_plaster_wall" p={[-4, 1.8, 0]} s={[0.1, 3.6, 8]} rep={[4, 2]} c="#e8ecef" />
		<B p={[0, 3.65, 0]} s={[10, 0.1, 8]} c="#f4f4f4" shadow={false} />
		<group position={[-0.3, 0, -1.6]}>
			<PH id="metal_office_desk" />
			<PH id="classic_laptop" position={[-0.55, 0.79, 0.05]} rotation={[0, 0.3, 0]} />
			<PH id="desk_lamp_arm_01" position={[0.8, 0.79, -0.2]} />
			<PH id="office_notepads" position={[0.35, 0.79, 0.2]} />
			<PH id="stationery_supplies" position={[0.6, 0.79, 0.1]} />
		</group>
		<PH id="potted_plant_02" position={[-3.3, 0, -2.4]} scale={1.4} />
		<PH id="modern_arm_chair_01" position={[2.6, 0, -1.2]} rotation={[0, -0.6, 0]} />
		{/* whiteboard */}
		<B p={[0.2, 1.9, -2.94]} s={[2.8, 1.5, 0.04]} c="#fbfbfb" rough={0.2} />
		<B p={[0.2, 1.12, -2.9]} s={[2.8, 0.05, 0.1]} c="#9aa0a8" metal={0.7} />
		<group position={[0.2, 1.9, -2.91]}>{board}</group>
		{/* window with a city view */}
		<B p={[3.95, 2.0, -0.5]} s={[0.05, 1.6, 2.2]} c="#bfe3ff" e="#dff0ff" ei={0.6} shadow={false} />
		{children}
		{void f}
	</group>
);
/** A tangled mess of black cables (the modern knot). cutT >= 0: cut and falling apart. */
export const CableMess: React.FC<{p: V3; cutT?: number}> = ({p, cutT = -1}) => (
	<group position={p}>
		{LOOPS.map((L, i) => {
			const t = Math.max(0, cutT);
			const pos: V3 = cutT >= 0 ? [L.dir[0] * 0.5 * t, Math.max(-0.12, -2.5 * t * t), L.dir[2] * 0.4 * t] : [0, 0, 0];
			return (
				<group key={i} position={pos} rotation={[L.rot[0] + t * L.dir[0], L.rot[1], L.rot[2] + t * 2 * L.dir[2]]} scale={0.45 * (1 + Math.min(1, t) * 0.5)}>
					<mesh castShadow>
						<torusKnotGeometry args={[L.r, 0.03, 200, 8, L.p, L.q]} />
						<meshStandardMaterial color={['#151515', '#2a2a2a', '#f2f2f2', '#1a1a1a', '#c0392b'][i]} roughness={0.4} />
					</mesh>
				</group>
			);
		})}
	</group>
);

void Glow;
void PGround;
