/**
 * Cao Chong weighs the elephant: a detailed elephant, Han-dynasty palace courtyard, river dock, boat with a
 * waterline mark, stones, a steelyard scale (gan cheng), a giant balance, bamboo slips.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {B, Cy, Glow, Label, LowLights, Sp, V3} from '../../engine/low/Kit';
import {PB, PGround} from '../../engine/low/Space';
import {HdriEnv, PH} from '../../engine/real/assets';
import {tex} from '../../engine/real/tex';
import {Steam} from '../mpemba/Props';

export const ZH = '"WenQuanYi Zen Hei"';

// ---------------- the elephant ----------------
const skinTex = () =>
	tex('elephant-skin', 512, 512, (c, w, h) => {
		c.fillStyle = '#8d8a86';
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 2600; i++) {
			const g = 110 + hash(i) * 50;
			c.fillStyle = `rgba(${g},${g - 3},${g - 6},0.35)`;
			c.fillRect(hash(i * 3) * w, hash(i * 7) * h, 2 + hash(i * 11) * 5, 1.5);
		}
		c.strokeStyle = 'rgba(60,58,55,0.35)';
		c.lineWidth = 1.4;
		for (let y = 6; y < h; y += 9 + hash(y) * 6) {
			c.beginPath();
			for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3 + hash(x + y) * 2);
			c.stroke();
		}
	}, [3, 3]);
const Skin: React.FC<{c?: string}> = ({c = '#a29d97'}) => <meshStandardMaterial map={skinTex()} color={c} roughness={0.92} />;

/** trunk centre-line in elephant-local space (13 points, tip last) */
export const trunkPts = (f: number, curl = 0): V3[] => {
	const sway = Math.sin(f * 0.06) * 0.25;
	const pts: V3[] = [];
	for (let i = 0; i <= 12; i++) {
		const u = i / 12;
		const down = 1 - curl;
		const x = Math.sin(u * 2.2 + f * 0.06) * 0.12 * u + sway * u * u * 0.4;
		const y = 2.05 - u * 1.55 * down + Math.sin(u * Math.PI) * 0.15 + curl * u * u * 0.9;
		const z = 2.0 + u * 0.35 + curl * u * 0.6 - u * u * 0.1 * down;
		pts.push([x, y, z]);
	}
	return pts;
};
/** Elephant facing +z, feet on y=0. walk = gait phase (radians, undefined = standing). */
export const Elephant: React.FC<{p: V3; ry?: number; f: number; walk?: number; s?: number; cloth?: boolean; trunkUp?: number}> = ({p, ry = 0, f, walk, s = 1, cloth = true, trunkUp = 0}) => {
	const trunk = useMemo(() => trunkPts(f, trunkUp), [Math.round(f), trunkUp]);
	const legs: [number, number, number][] = [
		[-0.5, 0.85, 0],
		[0.5, 0.85, Math.PI],
		[-0.5, -0.85, Math.PI],
		[0.5, -0.85, 0],
	];
	const ear = Math.sin(f * 0.11) * 0.18;
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			{/* body */}
			<mesh position={[0, 1.78, -0.05]} scale={[0.95, 0.92, 1.45]} castShadow receiveShadow>
				<sphereGeometry args={[1, 40, 28]} />
				<Skin />
			</mesh>
			{/* legs (swing from the hip/shoulder when walking) */}
			{legs.map(([x, z, ph], i) => {
				const swing = walk !== undefined ? Math.sin(walk + ph) * 0.32 : 0;
				return (
					<group key={i} position={[x, 1.25, z]} rotation={[swing, 0, 0]}>
						<mesh position={[0, -0.62, 0]} castShadow receiveShadow>
							<cylinderGeometry args={[0.27, 0.3, 1.25, 20]} />
							<Skin c="#9a958f" />
						</mesh>
						<Cy p={[0, -1.22, 0]} rt={0.3} rb={0.32} h={0.08} c="#7d7873" />
						{[-0.15, 0, 0.15].map((dx) => (
							<Sp key={dx} p={[dx, -1.2, 0.27]} rad={0.055} sc={[1, 0.8, 0.6]} c="#e6dccb" rough={0.5} />
						))}
					</group>
				);
			})}
			{/* head */}
			<mesh position={[0, 2.3, 1.45]} scale={[0.68, 0.7, 0.66]} castShadow>
				<sphereGeometry args={[1, 32, 24]} />
				<Skin />
			</mesh>
			<mesh position={[0, 2.62, 1.3]} scale={[0.5, 0.35, 0.45]} castShadow>
				<sphereGeometry args={[1, 24, 16]} />
				<Skin />
			</mesh>
			{/* ears */}
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.55, 2.3, 1.25]} rotation={[0, sd * (0.35 + ear), sd * -0.15]}>
					<mesh position={[sd * 0.28, -0.22, -0.12]} scale={[0.05, 0.5, 0.42]} castShadow>
						<sphereGeometry args={[1, 24, 16]} />
						<Skin c="#b0a8a2" />
					</mesh>
				</group>
			))}
			{/* eyes */}
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.42, 2.42, 1.9]}>
					<Sp p={[0, 0, 0]} rad={0.055} c="#1a1410" rough={0.2} />
					<Sp p={[sd * 0.015, 0.02, 0.04]} rad={0.015} c="#ffffff" e="#ffffff" ei={0.5} shadow={false} />
					<B p={[0, 0.07, 0.01]} r={[0, 0, sd * -0.2]} s={[0.12, 0.02, 0.03]} c="#5a5550" shadow={false} />
				</group>
			))}
			{/* tusks */}
			{[-1, 1].map((sd) => (
				<mesh key={sd} position={[sd * 0.22, 1.85, 1.95]} rotation={[1.2, 0, sd * -0.2]}>
					<coneGeometry args={[0.05, 0.38, 12]} />
					<meshStandardMaterial color="#f2ead8" roughness={0.35} />
				</mesh>
			))}
			{/* trunk: tapering segments along a swaying curve */}
			{trunk.slice(0, -1).map((a, i) => {
				const b = trunk[i + 1];
				const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
				const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
				const r0 = 0.24 - i * 0.015;
				return (
					<group key={i}>
						<mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow>
							<cylinderGeometry args={[r0 - 0.015, r0, d.length() + 0.02, 16]} />
							<Skin c="#a49f99" />
						</mesh>
						<mesh position={a}>
							<torusGeometry args={[r0 + 0.002, 0.006, 4, 20]} />
							<meshStandardMaterial color="#77726d" roughness={0.9} />
						</mesh>
					</group>
				);
			})}
			<Sp p={trunk[12]} rad={0.07} c="#8a857f" />
			{/* tail */}
			<group position={[0, 1.95, -1.42]} rotation={[0.25 + Math.sin(f * 0.09) * 0.1, Math.sin(f * 0.07) * 0.3, 0]}>
				<Cy p={[0, -0.4, 0]} rt={0.035} rb={0.02} h={0.8} c="#8a857f" />
				<Sp p={[0, -0.82, 0]} rad={0.05} sc={[1, 1.6, 1]} c="#2a2620" />
			</group>
			{/* red silk saddle cloth draped over the back, gold border and tassels (a royal gift) */}
			{cloth && (
				<group position={[0, 1.78, -0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[0.97, 1, 0.94]}>
					<mesh>
						<cylinderGeometry args={[1.0, 1.0, 1.4, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
						<meshStandardMaterial color="#b3161a" roughness={0.7} side={THREE.DoubleSide} />
					</mesh>
					{[-0.7, 0.7].map((y) => (
						<mesh key={y} position={[0, y, 0]}>
							<cylinderGeometry args={[1.01, 1.01, 0.08, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
							<meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
						</mesh>
					))}
					{[-1, 1].map((sd) => (
						<mesh key={sd} rotation={[0, sd > 0 ? Math.PI * 0.62 : Math.PI * 1.38, 0]}>
							<boxGeometry args={[0.05, 1.42, 2.02]} />
							<meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} transparent opacity={0} />
						</mesh>
					))}
				</group>
			)}
		</group>
	);
};

// ---------------- stones ----------------
export const Stone: React.FC<{p: V3; r?: number; seed?: number}> = ({p, r = 0.16, seed = 1}) => (
	<mesh position={p} rotation={[hash(seed) * 3, hash(seed * 3) * 3, hash(seed * 7) * 3]} scale={[1, 0.75 + hash(seed * 5) * 0.3, 0.9]} castShadow receiveShadow>
		<dodecahedronGeometry args={[r, 1]} />
		<meshStandardMaterial color={['#8a857c', '#9a948a', '#7a756d', '#a09a8e'][Math.floor(hash(seed * 9) * 4)]} roughness={0.95} flatShading />
	</mesh>
);
/** n stones piled in a heap centred at p (spread over a w x d area). */
export const StonePile: React.FC<{p: V3; n: number; w?: number; d?: number}> = ({p, n, w = 3, d = 1.8}) => {
	const slots = useMemo(() => {
		const out: V3[] = [];
		const cols = 9;
		const rows = 5;
		for (let layer = 0; layer < 8; layer++)
			for (let j = 0; j < rows - Math.floor(layer / 2); j++)
				for (let i = 0; i < cols - layer; i++) out.push([(i - (cols - layer - 1) / 2) * (w / cols) + (hash(out.length) - 0.5) * 0.08, 0.13 + layer * 0.2, (j - (rows - Math.floor(layer / 2) - 1) / 2) * (d / rows) + (hash(out.length * 3) - 0.5) * 0.08]);
		return out;
	}, [w, d]);
	return (
		<group position={p}>
			{slots.slice(0, n).map((q, i) => (
				<Stone key={i} p={q} r={0.15 + hash(i * 1.7) * 0.06} seed={i + 1} />
			))}
		</group>
	);
};

// ---------------- the boat ----------------
/** River boat along x. Deck top at boat-local y=0.55; the boat sinks by `sink`. The red mark sits at `mark` (boat-local y). */
export const BOAT_P: V3 = [1.2, 0, 0];
export const DECK_Y = 0.55;
export const Boat: React.FC<{p?: V3; sink: number; mark?: number; markGlow?: number; f: number; children?: React.ReactNode}> = ({p = BOAT_P, sink, mark, markGlow = 0, f, children}) => (
	<group position={[p[0], p[1] - sink + Math.sin(f * 0.05) * 0.01, p[2]]} rotation={[Math.sin(f * 0.04) * 0.006, 0, Math.sin(f * 0.033) * 0.004]}>
		<PB id="brown_planks_09" p={[0, -0.25, 0]} s={[6.6, 0.15, 2.2]} rep={[4, 1]} c="#9a6a3a" />
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<PB id="brown_planks_09" p={[0, 0.2, sd * 1.22]} r={[sd * -0.12, 0, 0]} s={[7.0, 0.95, 0.1]} rep={[5, 1]} c="#8a5a2e" />
				<B p={[0, 0.7, sd * 1.28]} s={[7.1, 0.08, 0.14]} c="#5a3418" />
				{[-3, -1.5, 0, 1.5, 3].map((x) => (
					<B key={x} p={[x, 0.2, sd * 1.15]} s={[0.08, 0.9, 0.08]} c="#5a3418" />
				))}
			</group>
		))}
		{[-1, 1].map((sd) => (
			<PB key={sd} id="brown_planks_09" p={[sd * 3.6, 0.35, 0]} r={[0, 0, sd * 0.45]} s={[0.12, 1.2, 2.5]} rep={[1, 1]} c="#8a5a2e" />
		))}
		<PB id="brown_planks_09" p={[0, DECK_Y - 0.03, 0]} s={[6.8, 0.06, 2.3]} rep={[6, 2]} c="#b58a5a" />
		{/* depth marks painted on the side (camera side, +z) */}
		{[0, 0.1, 0.2, 0.3, 0.4].map((y, i) => (
			<B key={i} p={[-2.6, y - 0.05, 1.29]} s={[i % 2 ? 0.12 : 0.22, 0.012, 0.01]} c="#f0e6cc" shadow={false} />
		))}
		{mark !== undefined && (
			<group position={[0, mark, 1.295]}>
				<B p={[0.5, 0, 0]} s={[2.6, 0.035, 0.008]} c="#d6261c" e="#d6261c" ei={0.4 + markGlow} shadow={false} />
				<Label id="boat-mark" text="記" p={[-0.95, 0.14, 0.006]} w={0.2} h={0.2} bg="transparent" fg="#d6261c" size={0.9} font={ZH} />
				{markGlow > 0 && <Glow p={[0.5, 0, 0.05]} s={2.0} c="#ff5a3a" o={0.5 * markGlow} />}
			</group>
		)}
		{/* mast + rolled sail + lantern */}
		<Cy p={[2.4, 1.9, 0]} rt={0.06} h={3.0} c="#5a3418" />
		<Cy p={[2.4, 2.9, 0]} r={[0, 0, Math.PI / 2]} rt={0.1} h={1.4} c="#c9b48a" />
		<Lantern p={[-3.1, 1.25, 0.9]} f={f} s={0.7} />
		<Cy p={[-3.1, 0.9, 0.9]} rt={0.02} h={0.7} c="#5a3418" />
		{children && <group position={[0, DECK_Y, 0]}>{children}</group>}
	</group>
);
/** expanding ripples on the water around the hull */
export const Ripples: React.FC<{p: V3; f: number; n?: number; strength?: number}> = ({p, f, n = 3, strength = 1}) => (
	<group position={[p[0], 0.012, p[2]]}>
		{Array.from({length: n}, (_, i) => {
			const a = ((f * 0.012 + i / n) % 1 + 1) % 1;
			return (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + a * 0.9, 1 + a * 1.6, 1]}>
					<ringGeometry args={[3.7, 3.78, 64]} />
					<meshBasicMaterial color="#e8f4f0" transparent opacity={(1 - a) * 0.35 * strength} depthWrite={false} />
				</mesh>
			);
		})}
	</group>
);

// ---------------- props: lantern, ding, steelyard, balance, bamboo slips ----------------
export const Lantern: React.FC<{p: V3; f: number; s?: number}> = ({p, f, s = 1}) => (
	<group position={p} scale={s} rotation={[0, 0, Math.sin(f * 0.05 + p[0]) * 0.05]}>
		<Cy p={[0, 0.32, 0]} rt={0.008} h={0.25} c="#2a1a10" />
		<Cy p={[0, 0.19, 0]} rt={0.12} h={0.04} c="#c9a24a" metal={0.8} />
		<Sp p={[0, 0, 0]} rad={0.22} sc={[1, 0.85, 1]} c="#d6261c" e="#ff5a2a" ei={0.6} rough={0.6} />
		{[-0.15, 0, 0.15].map((y) => (
			<mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[Math.sqrt(0.22 * 0.22 - y * y) * 1.01, 0.005, 4, 24]} />
				<meshStandardMaterial color="#5a1a10" />
			</mesh>
		))}
		<Cy p={[0, -0.19, 0]} rt={0.1} h={0.04} c="#c9a24a" metal={0.8} />
		<Cy p={[0, -0.32, 0]} rt={0.03} rb={0.05} h={0.2} c="#d4af37" />
		<Glow p={[0, 0, 0]} s={0.9} c="#ff8a4a" o={0.45} />
	</group>
);
/** bronze ding cauldron with incense smoke */
export const Ding: React.FC<{p: V3; f: number}> = ({p, f}) => (
	<group position={p}>
		{[0, 1, 2].map((i) => {
			const a = (i / 3) * Math.PI * 2;
			return <Cy key={i} p={[Math.cos(a) * 0.28, 0.2, Math.sin(a) * 0.28]} rt={0.05} rb={0.07} h={0.4} c="#5a6a4a" metal={0.6} rough={0.5} />;
		})}
		<mesh position={[0, 0.62, 0]} castShadow>
			<cylinderGeometry args={[0.42, 0.34, 0.5, 28]} />
			<meshStandardMaterial color="#6a7a52" metalness={0.65} roughness={0.45} />
		</mesh>
		{[-1, 1].map((sd) => (
			<mesh key={sd} position={[sd * 0.3, 0.95, 0]} rotation={[0, Math.PI / 2, 0]}>
				<torusGeometry args={[0.1, 0.025, 8, 16, Math.PI]} />
				<meshStandardMaterial color="#6a7a52" metalness={0.65} roughness={0.45} />
			</mesh>
		))}
		<mesh position={[0, 0.62, 0]}>
			<torusGeometry args={[0.39, 0.02, 6, 32]} />
			<meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} />
		</mesh>
		<Steam p={[0, 0.9, 0]} f={f} n={12} h={1.6} s={0.22} o={0.18} spread={0.08} rate={0.6} />
	</group>
);
/** Steelyard (gan cheng) hanging from a tripod: basket of stones on the short arm, bronze weight on the long arm. */
export const Steelyard: React.FC<{p: V3; tilt?: number; wx?: number; stones?: number; f: number}> = ({p, tilt = 0, wx = 0.6, stones = 4, f}) => (
	<group position={p}>
		{[0, 1, 2].map((i) => {
			const a = (i / 3) * Math.PI * 2 + 0.3;
			return <Cy key={i} p={[Math.cos(a) * 0.55, 1.25, Math.sin(a) * 0.55]} r={[-Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42]} rt={0.035} h={2.7} c="#6a4426" />;
		})}
		<Cy p={[0, 2.25, 0]} rt={0.008} h={0.4} c="#c9b48a" />
		<group position={[0, 2.03, 0]} rotation={[0, 0, tilt + Math.sin(f * 0.08) * 0.01]}>
			<Cy p={[0.35, 0, 0]} r={[0, 0, Math.PI / 2]} rt={0.02} rb={0.028} h={1.5} c="#8a5a2e" />
			{Array.from({length: 12}, (_, i) => (
				<Sp key={i} p={[0.05 + i * 0.09, 0.022, 0]} rad={0.006} c="#f0e6cc" shadow={false} />
			))}
			{/* basket on the short arm */}
			<group position={[-0.32, 0, 0]} rotation={[0, 0, -(tilt + Math.sin(f * 0.08) * 0.01)]}>
				{[-1, 1].map((sd) => (
					<Cy key={sd} p={[sd * 0.1, -0.25, 0]} r={[0, 0, sd * 0.35]} rt={0.004} h={0.5} c="#c9b48a" />
				))}
				<mesh position={[0, -0.6, 0]} castShadow>
					<cylinderGeometry args={[0.22, 0.17, 0.25, 20, 1, true]} />
					<meshStandardMaterial color="#a8803e" roughness={0.9} side={THREE.DoubleSide} />
				</mesh>
				<Cy p={[0, -0.72, 0]} rt={0.17} h={0.02} c="#8a6a2e" />
				{Array.from({length: stones}, (_, i) => (
					<Stone key={i} p={[(hash(i) - 0.5) * 0.18, -0.62 + Math.floor(i / 3) * 0.08, (hash(i * 3) - 0.5) * 0.18]} r={0.08} seed={i + 30} />
				))}
			</group>
			{/* sliding bronze weight */}
			<group position={[wx, 0, 0]} rotation={[0, 0, -(tilt + Math.sin(f * 0.08) * 0.01)]}>
				<Cy p={[0, -0.12, 0]} rt={0.004} h={0.24} c="#c9b48a" />
				<Cy p={[0, -0.3, 0]} rt={0.06} rb={0.08} h={0.16} c="#7a6a3a" metal={0.8} rough={0.35} />
			</group>
		</group>
	</group>
);
/** Giant equal-arm balance: elephant on one platform, stones on the other. */
export const Balance: React.FC<{p: V3; tilt?: number; children?: (side: -1 | 1) => React.ReactNode}> = ({p, tilt = 0, children}) => {
	const L = 2.8;
	return (
		<group position={p}>
			<PB id="dark_wooden_planks" p={[0, 3.4, 0]} s={[0.5, 6.8, 0.5]} rep={[1, 4]} c="#c9a27a" />
			<Cy p={[0, 0.2, 0]} rt={1.0} rb={1.2} h={0.4} c="#8d8a82" />
			<group position={[0, 6.6, 0]} rotation={[0, 0, tilt]}>
				<PB id="dark_wooden_planks" s={[L * 2 + 0.4, 0.3, 0.35]} rep={[6, 1]} c="#c9a27a" />
				<Sp p={[0, 0, 0.2]} rad={0.15} c="#c9a24a" metal={0.85} />
				{([-1, 1] as const).map((sd) => (
					<group key={sd} position={[sd * L, 0, 0]} rotation={[0, 0, -tilt]}>
						{[-1, 1].map((k) =>
							[-1, 1].map((m) => (
								<mesh key={`${k}${m}`} position={[k * 0.65, -2.6, m * 0.62]} rotation={[m * -0.23, 0, k * 0.24]}>
									<cylinderGeometry args={[0.02, 0.02, 5.4, 6]} />
									<meshStandardMaterial color="#c9b48a" roughness={0.9} />
								</mesh>
							)),
						)}
						<PB id="dark_wooden_planks" p={[0, -5.3, 0]} s={[2.8, 0.2, 2.6]} rep={[2, 2]} c="#b58a5a" />
						<group position={[0, -5.2, 0]}>{children?.(sd)}</group>
					</group>
				))}
			</group>
		</group>
	);
};
/** Bamboo slips scroll with brush-written characters. */
export const BambooSlips: React.FC<{p: V3; r?: V3; n?: number}> = ({p, r, n = 18}) => (
	<group position={p} rotation={r}>
		{Array.from({length: n}, (_, i) => (
			<group key={i} position={[(i - n / 2) * 0.032, 0, 0]}>
				<B s={[0.028, 0.006, 0.42]} c={i % 3 ? '#d9c08a' : '#cdb27a'} rough={0.8} />
				{Array.from({length: 6}, (_, k) => (
					<B key={k} p={[0, 0.004, -0.17 + k * 0.065]} s={[0.012, 0.002, 0.03 + hash(i * 7 + k) * 0.02]} c="#1a1410" shadow={false} />
				))}
			</group>
		))}
		{[-0.12, 0.12].map((z) => (
			<B key={z} p={[0, 0.005, z]} s={[n * 0.032 + 0.02, 0.004, 0.006]} c="#6a4426" shadow={false} />
		))}
	</group>
);

// ---------------- sets ----------------
/** Han palace courtyard: granite paving, hall with red columns + tiled roof with upturned eaves, banners, lanterns, ding. */
export const Palace: React.FC<{f: number; children?: React.ReactNode; night?: boolean}> = ({f, children, night}) => (
	<group>
		{night ? (
			<LowLights bg="#0a1020" sky="#5a6aa8" ground="#2a2420" sun="#9fb0ff" sunI={0.6} sunDir={[-0.4, 1, 0.5]} focus={[0, 0, 0]} area={14} hemiI={0.5} />
		) : (
			<HdriEnv time="day" focus={[0, 0, -2]} area={16} fog={false} />
		)}
		<PGround id="brown_mud_dry" p={[0, -0.01, 0]} size={[200, 200]} rep={[50, 50]} />
		<PGround id="granite_tile" p={[0, 0.006, -1]} size={[22, 18]} rep={[8, 7]} c="#d8d4cc" />
		<group position={[0, 0, -8]}>
			{/* stone platform + steps */}
			{[0, 1, 2].map((i) => (
				<B key={i} p={[0, 0.15 + i * 0.3, 1.2 - i * 0.4]} s={[16 - i * 0.8, 0.3, 5 - i * 0.8]} c="#e2ddd2" rough={0.8} />
			))}
			{/* red lacquer columns + painted beams */}
			{[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => (
				<group key={x}>
					<Cy p={[x, 2.75, 1.6]} rt={0.24} h={4.2} c="#a3161a" rough={0.35} />
					<Cy p={[x, 0.95, 1.6]} rt={0.34} h={0.12} c="#e2ddd2" />
				</group>
			))}
			<B p={[0, 4.95, 1.6]} s={[13.2, 0.35, 0.35]} c="#2a6a5a" />
			<B p={[0, 4.6, 1.6]} s={[13.2, 0.18, 0.3]} c="#1f4f8a" />
			{Array.from({length: 22}, (_, i) => (
				<B key={i} p={[-6.3 + i * 0.6, 4.95, 1.79]} s={[0.25, 0.25, 0.02]} c={i % 2 ? '#d4af37' : '#c0141a'} shadow={false} />
			))}
			{/* walls with lattice windows + door */}
			<B p={[0, 2.75, -0.3]} s={[14, 4.2, 0.3]} c="#e8dcc4" />
			{[-4.8, -2.4, 2.4, 4.8].map((x) => (
				<group key={x} position={[x, 2.6, -0.13]}>
					<B s={[1.6, 1.8, 0.05]} c="#5a1a10" />
					{Array.from({length: 7}, (_, i) => (
						<B key={`v${i}`} p={[-0.7 + i * 0.233, 0, 0.03]} s={[0.04, 1.75, 0.03]} c="#c9a24a" shadow={false} />
					))}
					{Array.from({length: 7}, (_, i) => (
						<B key={`h${i}`} p={[0, -0.8 + i * 0.27, 0.03]} s={[1.55, 0.04, 0.03]} c="#c9a24a" shadow={false} />
					))}
				</group>
			))}
			<B p={[0, 2.2, -0.13]} s={[1.8, 2.9, 0.06]} c="#9a1414" />
			{Array.from({length: 15}, (_, i) => (
				<Sp key={i} p={[-0.6 + (i % 5) * 0.3, 1.4 + Math.floor(i / 5) * 0.6, -0.08]} rad={0.035} c="#d4af37" metal={0.9} />
			))}
			<B p={[0, 4.15, 1.75]} s={[2.2, 0.7, 0.08]} c="#1a1a1a" />
			<Label id="plaque" text="丞相府" p={[0, 4.15, 1.8]} w={2.0} h={0.6} bg="transparent" fg="#d4af37" size={0.85} font={ZH} />
			{/* tiled roof with upturned eaves */}
			{[-1, 1].map((sd) => (
				<PB key={sd} id="clay_roof_tiles" p={[0, 6.0, 0.5 + sd * 1.6]} r={[sd * 0.5, 0, 0]} s={[15.6, 0.15, 3.8]} rep={[8, 2]} c="#5a5a5a" />
			))}
			<B p={[0, 6.85, 0.5]} s={[15.8, 0.3, 0.35]} c="#3a3a3a" />
			{[-1, 1].map((sx) =>
				[-1, 1].map((sz) => (
					<mesh key={`${sx}${sz}`} position={[sx * 7.9, 5.35, 0.5 + sz * 3.0]} rotation={[sz * -0.6, 0, sx * -0.6]}>
						<coneGeometry args={[0.18, 0.9, 6]} />
						<meshStandardMaterial color="#3a3a3a" roughness={0.8} />
					</mesh>
				)),
			)}
		</group>
		{/* banners with the character Cao */}
		{[-6.5, 6.5].map((x, i) => (
			<group key={x} position={[x, 0, -3]}>
				<Cy p={[0, 3, 0]} rt={0.05} h={6} c="#2a1a10" />
				<group position={[0.0, 4.6, 0.05]} rotation={[0, Math.sin(f * 0.04 + i) * 0.08, 0]}>
					<B p={[0.55, 0, 0]} s={[1.0, 2.2, 0.02]} c={i ? '#1a1a1a' : '#a3161a'} />
					<Label id={`cao-${i}`} text="曹" p={[0.55, 0.1, 0.015]} w={0.9} h={0.9} bg="transparent" fg="#d4af37" size={0.9} font={ZH} />
				</group>
			</group>
		))}
		{[-3.6, 3.6].map((x) => (
			<Lantern key={x} p={[x, 4.2, -6.3]} f={f} />
		))}
		<Ding p={[0, 0, -4.2]} f={f} />
		{/* furniture under the veranda */}
		<PH id="chinese_screen_panels" position={[-1.6, 0.9, -7.6]} scale={1.3} />
		<PH id="chinese_screen_panels" position={[1.6, 0.9, -7.6]} scale={1.3} />
		<PH id="chinese_armchair" position={[0, 0.9, -7.3]} scale={1.1} />
		<PH id="antique_ceramic_vase_01" position={[-5.0, 0.9, -7.2]} scale={1.8} />
		<PH id="antique_ceramic_vase_01" position={[5.0, 0.9, -7.2]} scale={1.8} />
		{/* trees + far hills */}
		{[['island_tree_02', -11, -6, 2.2], ['searsia_burchellii', 10, -5, 1.8], ['island_tree_01', 12, 4, 2], ['searsia_burchellii', -12, 5, 1.6]].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i * 1.3, 0]} scale={s as number} />
		))}
		{children}
	</group>
);

/** River with a wooden dock (dock on -x side), willows, far hills, a pavilion across the water. */
export const DOCK_Y = 0.62;
export const River: React.FC<{f: number; children?: React.ReactNode; time?: 'day' | 'golden' | 'sunset'}> = ({f, children, time = 'day'}) => (
	<group>
		<HdriEnv time={time} focus={[0, 0, 0]} area={14} fog={false} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
			<planeGeometry args={[400, 400]} />
			<meshStandardMaterial color="#4f7d72" roughness={0.12} metalness={0.5} />
		</mesh>
		{/* near bank (behind the dock) */}
		<PGround id="brown_mud_dry" p={[-16, 0.4, 0]} size={[16, 60]} rep={[4, 15]} />
		<B p={[-8.5, 0.2, 0]} s={[1, 0.4, 60]} c="#6a5a42" />
		{/* dock */}
		<PB id="dark_wooden_planks" p={[-5.5, DOCK_Y - 0.06, 0]} s={[6, 0.12, 4.2]} rep={[4, 3]} c="#c9a27a" />
		{[-8, -6.5, -5, -3.6].map((x) =>
			[-1.9, 1.9].map((z) => (
				<Cy key={`${x}${z}`} p={[x, 0.15, z]} rt={0.1} h={1.1} c="#4a3018" />
			)),
		)}
		{[-1.9, 1.9].map((z) => (
			<Cy key={z} p={[-2.7, 0.9, z]} rt={0.09} h={0.7} c="#4a3018" />
		))}
		{/* far bank: pavilion + hills */}
		<PGround id="brown_mud_dry" p={[0, 0.2, -40]} size={[200, 40]} rep={[40, 8]} />
		<group position={[6, 0.2, -24]}>
			{[-1, 1].map((sx) =>
				[-1, 1].map((sz) => (
					<Cy key={`${sx}${sz}`} p={[sx * 1.2, 1.3, sz * 1.2]} rt={0.1} h={2.6} c="#a3161a" />
				)),
			)}
			<mesh position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]}>
				<coneGeometry args={[2.6, 1.2, 4]} />
				<meshStandardMaterial color="#3a3a3a" roughness={0.8} />
			</mesh>
		</group>
		{[-1, 0, 1].map((i) => (
			<PH key={i} id="namaqualand_boulder_05" position={[i * 45, -6, -90]} scale={22 + i * 4} rotation={[0, i, 0]} />
		))}
		{[['island_tree_02', -10, -4, 2], ['island_tree_01', -11, 5, 2.2], ['searsia_burchellii', 8, -26, 2], ['island_tree_02', -4, -26, 1.8]].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0.3, z as number]} rotation={[0, i, 0]} scale={s as number} />
		))}
		<Steam p={[0, 0.2, -6]} f={f} n={8} h={0.5} s={4} o={0.06} spread={6} rate={0.3} />
		{children}
	</group>
);

void PH;
