/**
 * Detailed props for "The Mpemba Effect": 1963 Tanzanian school kitchen, frosty freezer, steaming cups,
 * beakers, thermometers, molecules, chalk writing, dust in sunbeams.
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {B, Cy, Glow, Label, Sp, V3} from '../../engine/low/Kit';
import {PB, PGround} from '../../engine/low/Space';
import {PH, useTex} from '../../engine/real/assets';
import {softDisc} from '../../engine/real/tex';

export const CHALK = '"Permanent Marker"';

// ---------------- particles ----------------
/** Rising steam: soft puffs that drift, grow and fade. */
export const Steam: React.FC<{p: V3; f: number; n?: number; h?: number; s?: number; o?: number; spread?: number; rate?: number}> = ({p, f, n = 18, h = 0.7, s = 0.18, o = 0.35, spread = 0.05, rate = 1}) => (
	<group position={p}>
		{Array.from({length: n}, (_, i) => {
			const life = 70 / rate;
			const a = (((f + i * (life / n)) % life) + life) % life / life;
			const x = Math.sin(i * 2.3 + f * 0.05) * spread + Math.sin(a * 5 + i) * 0.05 * a;
			const z = Math.cos(i * 1.7 + f * 0.04) * spread;
			const sz = s * (0.4 + a * 1.4);
			return (
				<sprite key={i} position={[x, a * h, z]} scale={[sz, sz, 1]}>
					<spriteMaterial map={softDisc('rgba(255,255,255,0.9)', 'steam')} transparent opacity={o * Math.sin(a * Math.PI)} depthWrite={false} />
				</sprite>
			);
		})}
	</group>
);

/** Static instanced specks (frost crystals, sugar, sparkles) scattered in a box or on a ring. */
export const Specks: React.FC<{p?: V3; pts: V3[]; s?: number; c?: string; e?: string; ei?: number; seed?: number; shape?: 'oct' | 'box' | 'sphere'}> = ({p = [0, 0, 0], pts, s = 0.01, c = '#ffffff', e, ei = 0.4, seed = 1, shape = 'oct'}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		pts.forEach((q, i) => {
			d.position.set(q[0], q[1], q[2]);
			d.rotation.set(hash(i * 3.1 + seed) * 6, hash(i * 5.3 + seed) * 6, hash(i * 7.7 + seed) * 6);
			d.scale.setScalar(0.5 + hash(i * 9.1 + seed));
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
	}, [pts, seed]);
	return (
		<instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, pts.length)]} position={p} count={pts.length}>
			{shape === 'oct' ? <octahedronGeometry args={[s, 0]} /> : shape === 'box' ? <boxGeometry args={[s, s, s]} /> : <sphereGeometry args={[s, 6, 4]} />}
			<meshStandardMaterial color={c} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} roughness={0.25} metalness={0.1} />
		</instancedMesh>
	);
};
export const boxPts = (n: number, size: V3, seed = 1): V3[] => Array.from({length: n}, (_, i) => [(hash(i * 1.3 + seed) - 0.5) * size[0], (hash(i * 2.9 + seed) - 0.5) * size[1], (hash(i * 4.7 + seed) - 0.5) * size[2]]);
export const discPts = (n: number, r: number, y = 0, seed = 1): V3[] =>
	Array.from({length: n}, (_, i) => {
		const a = hash(i * 3.3 + seed) * Math.PI * 2;
		const rr = Math.sqrt(hash(i * 6.1 + seed)) * r;
		return [Math.cos(a) * rr, y + hash(i * 8.8 + seed) * 0.006, Math.sin(a) * rr];
	});
export const ringPts3 = (n: number, r: number, h: number, seed = 1): V3[] =>
	Array.from({length: n}, (_, i) => {
		const a = hash(i * 3.3 + seed) * Math.PI * 2;
		return [Math.cos(a) * r, hash(i * 5.5 + seed) * h, Math.sin(a) * r];
	});

/** Dust motes floating in a sunbeam + the beam itself. */
export const SunBeam: React.FC<{from: V3; to: V3; w?: number; f: number; o?: number}> = ({from, to, w = 1.2, f, o = 0.07}) => {
	const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
	const len = dir.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
	const e = new THREE.Euler().setFromQuaternion(q);
	const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
	return (
		<group>
			<mesh position={mid} rotation={e}>
				<cylinderGeometry args={[w * 0.6, w * 0.75, len, 4, 1, true]} />
				<meshBasicMaterial color="#fff1c8" transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
			</mesh>
			{Array.from({length: 40}, (_, i) => {
				const u = hash(i * 1.9);
				const drift = Math.sin(f * 0.02 + i) * 0.08;
				const p: V3 = [from[0] + (to[0] - from[0]) * u + (hash(i * 3.3) - 0.5) * w + drift, from[1] + (to[1] - from[1]) * u + (hash(i * 5.1) - 0.5) * w + Math.sin(f * 0.015 + i * 2) * 0.06, from[2] + (to[2] - from[2]) * u + (hash(i * 7.3) - 0.5) * w];
				return (
					<sprite key={i} position={p} scale={[0.018, 0.018, 1]}>
						<spriteMaterial map={softDisc('rgba(255,245,210,1)', 'mote')} transparent opacity={0.55 + Math.sin(f * 0.1 + i) * 0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
					</sprite>
				);
			})}
		</group>
	);
};

// ---------------- sky dome (real photo sky behind windows) ----------------
export const SKY_JPG = 'assets/ph/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky.jpg';
export const SKY_GOLD = 'assets/ph/qwantani_late_afternoon_puresky/qwantani_late_afternoon_puresky.jpg';
export const SkyDome: React.FC<{url?: string; r?: number; rot?: number; i?: number}> = ({url = SKY_JPG, r = 90, rot = 0, i = 1}) => {
	const t = useTex(url);
	if (!t) return null;
	return (
		<mesh rotation={[0, rot, 0]}>
			<sphereGeometry args={[r, 48, 24]} />
			<meshBasicMaterial map={t} side={THREE.BackSide} toneMapped={false} color={new THREE.Color(i, i, i)} />
		</mesh>
	);
};

// ---------------- kitchen pieces ----------------
/** Aluminium cup of ice-cream mixture. state: liquid (glossy, wobbling) / frozen (crystals, frost) */
export const Cup: React.FC<{p: V3; f: number; frozen?: number; hot?: boolean; name?: string; s?: number; id?: string; ry?: number}> = ({p, f, frozen = 0, hot, name, s = 1, id = 'cup', ry = 0}) => {
	const wob = frozen > 0.5 ? 0 : Math.sin(f * 0.25 + p[0] * 9) * 0.004;
	const frost = useMemo(() => ringPts3(46, 0.066, 0.085, p[0] * 13 + p[2] * 7), [p[0], p[2]]);
	const top = useMemo(() => discPts(40, 0.055, 0, p[0] * 3 + 1), [p[0]]);
	return (
		<group position={p} scale={s} rotation={[0, ry, 0]}>
			<mesh position={[0, 0.045, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.068, 0.052, 0.09, 28, 1, true]} />
				<meshStandardMaterial color="#dfe3e8" metalness={0.45} roughness={0.3} side={THREE.DoubleSide} />
			</mesh>
			<mesh position={[0, 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<circleGeometry args={[0.052, 24]} />
				<meshStandardMaterial color="#b9bec6" metalness={0.85} roughness={0.35} />
			</mesh>
			<mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[0.068, 0.0035, 6, 32]} />
				<meshStandardMaterial color="#e2e6ec" metalness={0.9} roughness={0.25} />
			</mesh>
			{/* the mixture */}
			<mesh position={[0, 0.074 + wob, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1 + wob * 8, 1]}>
				<circleGeometry args={[0.063, 28]} />
				<meshStandardMaterial color={frozen > 0.5 ? '#fbf8f1' : '#f1e6c8'} roughness={frozen > 0.5 ? 0.85 : 0.08} metalness={0} />
			</mesh>
			{frozen > 0 && (
				<>
					<Specks p={[0, 0.076, 0]} pts={top.slice(0, Math.floor(top.length * frozen))} s={0.006} c="#ffffff" e="#dff4ff" ei={0.5} />
					<Specks pts={frost.slice(0, Math.floor(frost.length * frozen))} s={0.0055} c="#f4fbff" e="#cfefff" ei={0.35} seed={4} />
					{frozen > 0.8 && <Glow p={[0.03, 0.09, 0.03]} s={0.16} c="#dff4ff" o={0.5 + Math.sin(f * 0.3) * 0.3} />}
				</>
			)}
			{hot && <Steam p={[0, 0.08, 0]} f={f} n={14} h={0.45} s={0.07} o={0.4} spread={0.02} />}
			{name && <Label id={`${id}-${name}`} text={name} p={[0, 0.045, 0.061]} r={[-0.18, 0, 0]} w={0.11} h={0.03} bg="#f6f2e4" fg="#1a1a1a" size={0.72} font={CHALK} />}
		</group>
	);
};

/** Spoon in a bowl at stirring angle a: tip in the milk, handle leaning out. Relative to the bowl's base centre. */
export const spoonTip = (a: number): V3 => [Math.cos(a) * 0.05, 0.11, Math.sin(a) * 0.05];
export const spoonTop = (a: number): V3 => [Math.cos(a) * 0.12, 0.36, Math.sin(a) * 0.12];
const Stick: React.FC<{a: V3; b: V3; r: number; c: string}> = ({a, b, r, c}) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return (
		<mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow>
			<cylinderGeometry args={[r, r * 1.2, d.length(), 10]} />
			<meshStandardMaterial color={c} roughness={0.7} />
		</mesh>
	);
};
/** Enamel mixing bowl resting ON the surface (base at y=0), milk inside, wooden spoon at angle a. */
export const Bowl: React.FC<{p: V3; f: number; a?: number; hot?: boolean}> = ({p, f, a = 0.6, hot}) => {
	const tip = spoonTip(a);
	const top = spoonTop(a);
	return (
		<group position={p}>
			<mesh position={[0, 0.15, 0]} castShadow receiveShadow>
				<sphereGeometry args={[0.15, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
				<meshStandardMaterial color="#f4f4ee" roughness={0.3} side={THREE.DoubleSide} />
			</mesh>
			<Cy p={[0, 0.006, 0]} rt={0.06} rb={0.065} h={0.012} c="#e8e8e0" />
			<mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[0.15, 0.007, 8, 40]} />
				<meshStandardMaterial color="#2a4f8a" roughness={0.3} />
			</mesh>
			<mesh position={[0, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1]}>
				<circleGeometry args={[0.144, 36]} />
				<meshStandardMaterial color="#efe2c0" roughness={0.1} />
			</mesh>
			{/* milk swirls around the spoon */}
			<mesh position={[tip[0], 0.117, tip[2]]} rotation={[-Math.PI / 2, 0, 0]}>
				<ringGeometry args={[0.018, 0.026, 20]} />
				<meshStandardMaterial color="#f8f0da" roughness={0.1} />
			</mesh>
			<Stick a={tip} b={top} r={0.008} c="#a8763e" />
			<Sp p={[tip[0], tip[1] - 0.005, tip[2]]} rad={0.024} sc={[1.2, 0.4, 1.2]} c="#a8763e" rough={0.7} />
			{hot && <Steam p={[0, 0.12, 0]} f={f} n={16} h={0.55} s={0.12} o={0.3} spread={0.06} />}
		</group>
	);
};

/** Glass jar with coloured contents + paper label (shelves). */
export const Jar: React.FC<{p: V3; c: string; fill?: number; label?: string; id: string; h?: number}> = ({p, c, fill = 0.7, label, id, h = 0.22}) => (
	<group position={p}>
		<Cy p={[0, (h * fill) / 2, 0]} rt={0.058} h={h * fill} c={c} rough={0.8} />
		<Cy p={[0, h / 2, 0]} rt={0.065} h={h} c="#dcefff" opacity={0.25} rough={0.05} metal={0.1} />
		<Cy p={[0, h + 0.015, 0]} rt={0.062} h={0.03} c="#8a8f98" metal={0.8} rough={0.35} />
		{label && <Label id={`jar-${id}`} text={label} p={[0, h * 0.45, 0.066]} w={0.11} h={0.06} bg="#f2e8cc" fg="#3a2a1a" size={0.5} font={CHALK} />}
	</group>
);

/** Sack of sugar/flour with stencilled Swahili text. */
export const Sack: React.FC<{p: V3; text: string; id: string; ry?: number}> = ({p, text, id, ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<Sp p={[0, 0.28, 0]} rad={0.25} sc={[1, 1.15, 0.75]} c="#d8c79e" rough={0.95} />
		<Cy p={[0, 0.58, 0]} rt={0.06} rb={0.12} h={0.12} c="#cdbb90" rough={0.95} />
		<Label id={`sack-${id}`} text={text} p={[0, 0.3, 0.19]} w={0.3} h={0.12} bg="transparent" fg="#7a2a1a" size={0.7} font={CHALK} />
	</group>
);

/** Wall clock with real moving hands. t = minutes since 12:00 */
export const WallClock: React.FC<{p: V3; t: number; r?: V3; s?: number}> = ({p, t, r, s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<Cy p={[0, 0, 0]} r={[Math.PI / 2, 0, 0]} rt={0.24} h={0.05} c="#5a3a1a" rough={0.5} />
		<mesh position={[0, 0, 0.027]}>
			<circleGeometry args={[0.21, 40]} />
			<meshStandardMaterial color="#f6f0e0" roughness={0.6} />
		</mesh>
		{Array.from({length: 12}, (_, i) => {
			const a = (i / 12) * Math.PI * 2;
			return <B key={i} p={[Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.03]} r={[0, 0, -a]} s={[0.012, i % 3 === 0 ? 0.04 : 0.022, 0.004]} c="#1a1a1a" shadow={false} />;
		})}
		<group position={[0, 0, 0.034]} rotation={[0, 0, -((t / 720) * Math.PI * 2)]}>
			<B p={[0, 0.05, 0]} s={[0.014, 0.11, 0.004]} c="#111" shadow={false} />
		</group>
		<group position={[0, 0, 0.038]} rotation={[0, 0, -((t / 60) * Math.PI * 2)]}>
			<B p={[0, 0.075, 0]} s={[0.009, 0.16, 0.004]} c="#111" shadow={false} />
		</group>
		<Sp p={[0, 0, 0.042]} rad={0.012} c="#b08a2a" metal={0.8} />
		<mesh position={[0, 0, 0.05]}>
			<circleGeometry args={[0.215, 40]} />
			<meshStandardMaterial color="#ffffff" transparent opacity={0.12} roughness={0.02} metalness={0.3} />
		</mesh>
	</group>
);

/** 1960s chest freezer: lid hinged at the back swings up; inside a frosty basket full of cups. */
export const FRIDGE_P: V3 = [3.0, 0, -3.25];
export const FZ_Y = 0.62; // basket height (bottom of the cups)
export const Fridge: React.FC<{p?: V3; open?: number; f: number; children?: React.ReactNode; light?: number}> = ({p = FRIDGE_P, open = 0, f, children, light = 1}) => {
	const frostRim = useMemo(() => [...boxPts(70, [1.4, 0.02, 0.05], 3).map((q) => [q[0], q[1], q[2] + 0.34] as V3), ...boxPts(70, [1.4, 0.02, 0.05], 4).map((q) => [q[0], q[1], q[2] - 0.34] as V3)], []);
	const frostLid = useMemo(() => boxPts(220, [1.3, 0.012, 0.62], 5), []);
	const frostWall = useMemo(() => boxPts(160, [1.36, 0.22, 0.012], 8), []);
	void f;
	return (
		<group position={p}>
			{/* body with rounded front edge */}
			{/* hollow body: outer walls + floor */}
			<B p={[0, 0.43, 0.37]} s={[1.5, 0.78, 0.06]} c="#f2f1ea" rough={0.25} metal={0.05} />
			<B p={[0, 0.43, -0.37]} s={[1.5, 0.78, 0.06]} c="#f2f1ea" rough={0.25} metal={0.05} />
			<B p={[0.72, 0.43, 0]} s={[0.06, 0.78, 0.8]} c="#f2f1ea" rough={0.25} metal={0.05} />
			<B p={[-0.72, 0.43, 0]} s={[0.06, 0.78, 0.8]} c="#f2f1ea" rough={0.25} metal={0.05} />
			<B p={[0, 0.07, 0]} s={[1.5, 0.06, 0.8]} c="#e8e8e2" />
			<mesh position={[0, 0.82, 0.38]} rotation={[0, 0, Math.PI / 2]} castShadow>
				<cylinderGeometry args={[0.03, 0.03, 1.5, 12]} />
				<meshStandardMaterial color="#f2f1ea" roughness={0.25} />
			</mesh>
			<B p={[0, 0.05, 0.36]} s={[1.4, 0.1, 0.06]} c="#9aa0a8" metal={0.8} rough={0.3} />
			{Array.from({length: 10}, (_, i) => (
				<B key={i} p={[-0.55 + i * 0.03, 0.12, 0.401]} s={[0.012, 0.08, 0.004]} c="#6a7078" shadow={false} />
			))}
			<Label id="fr-badge" text="FROSTMASTER" p={[0.35, 0.62, 0.402]} w={0.44} h={0.07} bg="#c9ced6" fg="#1f3f7a" size={0.7} />
			<Sp p={[0.62, 0.62, 0.405]} rad={0.012} c="#ff3a2a" e="#ff3a2a" ei={1.2} />
			{/* frosty cavity */}
			{/* rim around the opening (open in the middle) */}
			<B p={[0, 0.81, 0.36]} s={[1.5, 0.04, 0.08]} c="#e8f1f6" rough={0.7} />
			<B p={[0, 0.81, -0.36]} s={[1.5, 0.04, 0.08]} c="#e8f1f6" rough={0.7} />
			<B p={[0.71, 0.81, 0]} s={[0.08, 0.04, 0.8]} c="#e8f1f6" rough={0.7} />
			<B p={[-0.71, 0.81, 0]} s={[0.08, 0.04, 0.8]} c="#e8f1f6" rough={0.7} />
			{/* inner walls (white, frosty) */}
			<B p={[0, 0.6, -0.31]} s={[1.36, 0.42, 0.02]} c="#e4eef4" rough={0.6} />
			<B p={[0, 0.6, 0.31]} s={[1.36, 0.42, 0.02]} c="#e4eef4" rough={0.6} />
			<B p={[0.67, 0.6, 0]} s={[0.02, 0.42, 0.62]} c="#e4eef4" rough={0.6} />
			<B p={[-0.67, 0.6, 0]} s={[0.02, 0.42, 0.62]} c="#e4eef4" rough={0.6} />
			<Specks p={[0, 0.835, 0]} pts={frostRim} s={0.006} c="#ffffff" e="#e8f6ff" ei={0.3} />
			<Specks p={[0, 0.66, -0.295]} pts={frostWall} s={0.006} c="#ffffff" e="#e8f6ff" ei={0.3} seed={9} />
			{/* wire basket */}
			{Array.from({length: 12}, (_, i) => (
				<Cy key={i} p={[-0.6 + i * 0.11, FZ_Y - 0.005, 0]} r={[Math.PI / 2, 0, 0]} rt={0.004} h={0.6} c="#cfd4da" metal={0.9} rough={0.3} />
			))}
			{[-0.28, 0, 0.28].map((z) => (
				<Cy key={z} p={[0, FZ_Y - 0.005, z]} r={[0, 0, Math.PI / 2]} rt={0.004} h={1.3} c="#cfd4da" metal={0.9} rough={0.3} />
			))}
			<B p={[0, FZ_Y - 0.12, 0]} s={[1.34, 0.22, 0.64]} c="#dfe9f0" rough={0.6} />
			<pointLight position={[0, 0.95, 0.1]} intensity={1.6 * light * open} distance={1.5} color="#dff0ff" />
			{open > 0.2 && <Steam p={[0, 0.84, -0.2]} f={f} n={8} h={0.18} s={0.12} o={0.08} spread={0.45} rate={0.6} />}
			{children}
			{/* lid hinged at the back */}
			<group position={[0, 0.85, -0.4]} rotation={[-open * 1.75, 0, 0]}>
				<B p={[0, 0.04, 0.4]} s={[1.52, 0.08, 0.82]} c="#f6f5ef" rough={0.22} />
				<B p={[0, -0.005, 0.4]} s={[1.36, 0.02, 0.66]} c="#dfe7ec" rough={0.5} />
				<Specks p={[0, -0.02, 0.4]} pts={frostLid} s={0.006} c="#ffffff" e="#e8f6ff" ei={0.3} seed={2} />
				<B p={[0, 0.04, 0.82]} s={[0.3, 0.05, 0.05]} c="#d7dbe2" metal={0.95} rough={0.15} />
			</group>
		</group>
	);
};
/** cup slots in the basket (relative to the freezer): 2 rows x 6 */
export const FZ_SLOTS: V3[] = Array.from({length: 12}, (_, i) => [-0.55 + (i % 6) * 0.22, FZ_Y, -0.13 + Math.floor(i / 6) * 0.26]);

// ---------------- the room ----------------
const WIN_Z = [-1.7, 1.6];
/** 1963 school kitchen classroom. Windows in the right wall (sun comes in through them). */
export const Kitchen: React.FC<{f: number; children?: React.ReactNode; board?: string[]; boardHi?: number; gold?: boolean; fan?: boolean}> = ({f, children, board = [], boardHi = -1, gold, fan = true}) => (
	<group>
		<SkyDome url={gold ? SKY_GOLD : SKY_JPG} rot={1.2} />
		{/* outside: dirt yard + trees seen through the windows */}
		<PGround id="brown_mud_dry" p={[0, -0.02, 0]} size={[120, 120]} rep={[30, 30]} />
		{[
			[9, -5, 1.3, 'island_tree_01'],
			[12, 1, 1.6, 'island_tree_02'],
			[8.5, 4, 1.1, 'searsia_burchellii'],
			[15, -9, 1.8, 'island_tree_02'],
			[10, 8, 1.4, 'island_tree_01'],
		].map(([x, z, s, id], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i, 0]} scale={s as number} />
		))}
		{/* floor + skirting */}
		<PGround id="concrete_floor_painted" p={[0, 0.005, 0]} size={[10, 8]} rep={[4, 3]} c="#e0a088" />
		{/* back wall: blue dado + cream plaster */}
		<PB id="blue_plaster_weathered" p={[0, 0.6, -4.05]} s={[10, 1.2, 0.1]} rep={[5, 1]} />
		<PB id="painted_plaster_wall" p={[0, 2.3, -4.05]} s={[10, 2.2, 0.1]} rep={[5, 1]} c="#f3e7cc" />
		<B p={[0, 1.21, -3.99]} s={[10, 0.04, 0.03]} c="#2a4f8a" />
		{/* left wall (door) */}
		<PB id="blue_plaster_weathered" p={[-5.05, 0.6, 0]} s={[0.1, 1.2, 8]} rep={[4, 1]} />
		<PB id="painted_plaster_wall" p={[-5.05, 2.3, 0]} s={[0.1, 2.2, 8]} rep={[4, 1]} c="#f3e7cc" />
		<B p={[-4.98, 1.1, 2.6]} s={[0.06, 2.2, 1.0]} c="#7a4a24" />
		<Sp p={[-4.93, 1.1, 2.25]} rad={0.035} c="#c9a24a" metal={0.9} />
		{/* right wall with two windows (built around the openings) */}
		<PB id="blue_plaster_weathered" p={[5.05, 0.5, 0]} s={[0.1, 1.0, 8]} rep={[4, 1]} />
		<PB id="painted_plaster_wall" p={[5.05, 3.0, 0]} s={[0.1, 0.8, 8]} rep={[4, 1]} c="#f3e7cc" />
		{[
			[-3.2, 1.6],
			[-0.05, 1.9],
			[3.15, 1.7],
		].map(([z, w], i) => (
			<PB key={i} id="painted_plaster_wall" p={[5.05, 1.8, z]} s={[0.1, 1.6, w]} rep={[1, 1]} c="#f3e7cc" />
		))}
		{WIN_Z.map((z) => (
			<group key={z} position={[5.05, 1.8, z]}>
				{/* frame, mullions, louvres (glass slats), burglar bars */}
				{[-0.72, 0.72].map((dz) => (
					<B key={dz} p={[0, 0, dz]} s={[0.14, 1.6, 0.06]} c="#6b4423" />
				))}
				<B p={[0, 0.78, 0]} s={[0.14, 0.06, 1.5]} c="#6b4423" />
				<B p={[0, -0.78, 0]} s={[0.22, 0.06, 1.6]} c="#6b4423" />
				<B p={[0, 0, 0]} s={[0.1, 1.5, 0.04]} c="#6b4423" />
				{Array.from({length: 7}, (_, i) => (
					<B key={i} p={[0, -0.6 + i * 0.2, 0]} r={[0, 0, 0.5]} s={[0.12, 0.012, 1.38]} c="#cfe7ef" opacity={0.25} shadow={false} />
				))}
				{Array.from({length: 6}, (_, i) => (
					<Cy key={i} p={[-0.04, 0, -0.6 + i * 0.24]} rt={0.008} h={1.5} c="#2a2a2a" metal={0.6} />
				))}
			</group>
		))}
		{/* ceiling + beam + fan + bulb */}
		<B p={[0, 3.45, 0]} s={[10.2, 0.1, 8.2]} c="#efe6d2" shadow={false} />
		<B p={[0, 3.33, 0]} s={[10, 0.16, 0.22]} c="#7a5a3a" shadow={false} />
		{fan && (
			<group position={[-0.5, 3.38, 0.6]} rotation={[0, f * 0.35, 0]} scale={1.1}>
				<PH id="ceiling_fan" shadow={false} />
			</group>
		)}
		<Cy p={[2, 3.1, 1.5]} rt={0.005} h={0.6} c="#111" />
		<Sp p={[2, 2.75, 1.5]} rad={0.06} c="#fff4d0" e="#ffe8a8" ei={1.5} />
		<pointLight position={[2, 2.6, 1.5]} intensity={3} distance={7} color="#ffe2b0" />
		{/* chalkboard on the back wall */}
		<B p={[-0.6, 2.0, -3.97]} s={[3.4, 1.5, 0.06]} c="#5a3a1a" />
		<B p={[-0.6, 2.0, -3.935]} s={[3.2, 1.32, 0.02]} c="#26372c" rough={0.95} />
		<B p={[-0.6, 1.2, -3.9]} s={[3.2, 0.05, 0.1]} c="#5a3a1a" />
		{[-1.6, -1.3, 0.4].map((x, i) => (
			<B key={i} p={[x, 1.24, -3.88]} r={[0, i * 0.4, 0]} s={[0.07, 0.015, 0.015]} c={i === 2 ? '#f0d36a' : '#f4f4f0'} />
		))}
		{board.length > 0 && (
			<group position={[-0.6, 2.0, -3.92]}>
				{board.map((t, i) => (
					<Label key={i} id={`board-${i}-${t}`} text={t} p={[0, 0.48 - i * 0.32, 0]} w={3.0} h={0.3} bg="transparent" fg={i === boardHi ? '#ffe36a' : '#eef2ea'} size={0.78} font={CHALK} />
				))}
			</group>
		)}
		{/* wall clock, calendar, picture, notices */}
		<Label id="cal-1963" text={'JULY\n1963'} p={[-3.4, 2.3, -3.99]} w={0.55} h={0.7} bg="#fbf6e8" fg="#a1201a" size={0.62} border="#333" />
		<PH id="hanging_picture_frame_01" position={[2.0, 2.4, -3.99]} scale={0.8} />
		<Label id="notice-usafi" text={'USAFI\nNI AFYA'} p={[1.1, 2.2, -3.99]} w={0.5} h={0.4} bg="#fff3b0" fg="#1a3a1a" size={0.6} font={CHALK} />
		{/* shelves with jars + cabinet + stove */}
		<group position={[-4.3, 0, -3.75]}>
			<PH id="painted_wooden_shelves" scale={1.5} />
			<Jar p={[-0.1, 0.62, 0.2]} c="#f4f0e6" id="j1" label="SUKARI" />
			<Jar p={[0.12, 0.62, 0.2]} c="#c98a3a" id="j2" label="CHAI" h={0.18} />
			<Jar p={[-0.08, 1.13, 0.2]} c="#e8d8a8" id="j3" label="UNGA" />
			<Jar p={[0.13, 1.13, 0.2]} c="#7a3a1a" id="j4" label="KAKAO" h={0.16} />
		</group>
		<group position={[-2.6, 0, -3.65]}>
			<PH id="painted_wooden_cabinet" scale={1.15} />
			<PH id="brass_pot_01" position={[-0.3, 1.36, 0]} scale={1.1} />
			<PH id="jug_01" position={[0.25, 1.36, 0]} scale={1.1} />
			<PH id="vintage_electric_kettle" position={[0.0, 1.36, 0.05]} />
		</group>
		<group position={[-4.3, 0, -1.6]} rotation={[0, Math.PI / 2, 0]}>
			<PH id="electric_stove" scale={1.15} />
			<PH id="pot_enamel_01" position={[-0.1, 0.99, 0.05]} scale={1.3} />
			<Steam p={[-0.1, 1.2, 0.05]} f={f} n={16} h={0.9} s={0.2} o={0.3} />
		</group>
		<Sack p={[-4.4, 0, 0.6]} text="SUKARI" id="s1" ry={1.2} />
		<Sack p={[-4.55, 0, 1.15]} text="UNGA" id="s2" ry={1.6} />
		<PH id="plastic_crate_01" position={[-4.4, 0, -0.2]} rotation={[0, 0.3, 0]} scale={1.3} />
		{/* sunbeams through the two windows */}
		{WIN_Z.map((z) => (
			<SunBeam key={z} from={[5, 2.0, z]} to={[2.2, 0.05, z + 0.9]} w={1.1} f={f} o={gold ? 0.1 : 0.06} />
		))}
		{children}
	</group>
);

/** Long work table (scaled for kids) with a cloth runner. */
export const TABLE_H = 0.96 * 0.818; // kid hands (pose 'type', scale 0.85) rest exactly on this top
export const WorkTable: React.FC<{p: V3; ry?: number; children?: React.ReactNode}> = ({p, ry = 0, children}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<PH id="painted_wooden_table" scale={[1, 0.818, 1]} />
		<B p={[0, TABLE_H + 0.003, 0]} s={[2.0, 0.004, 0.42]} c="#d8e8f0" rough={0.9} shadow={false} />
		{Array.from({length: 9}, (_, i) => (
			<B key={i} p={[-0.9 + i * 0.225, TABLE_H + 0.006, 0]} s={[0.02, 0.003, 0.42]} c="#6a8fc0" shadow={false} />
		))}
		<group position={[0, TABLE_H, 0]}>{children}</group>
	</group>
);

// ---------------- lab ----------------
/** Glass beaker with water (level), optional ice growing from the top, bubbles, convection, steam. */
export const Beaker: React.FC<{p: V3; f: number; level?: number; ice?: number; hot?: boolean; bubbles?: number; flow?: number; label?: string; id: string; s?: number; temp?: number; molecules?: number}> = ({p, f, level = 0.8, ice = 0, hot, bubbles = 0, flow = 0, label, id, s = 1, temp, molecules = 0}) => {
	const H = 0.3;
	const R = 0.11;
	const wl = H * level;
	return (
		<group position={p} scale={s}>
			{/* water */}
			<mesh position={[0, wl / 2, 0]}>
				<cylinderGeometry args={[R * 0.94, R * 0.94, wl, 32]} />
				<meshStandardMaterial color={hot ? '#bfe4ff' : '#9fd4f5'} transparent opacity={0.45} roughness={0.05} depthWrite={false} />
			</mesh>
			<mesh position={[0, wl, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<circleGeometry args={[R * 0.94, 32]} />
				<meshStandardMaterial color="#d8f0ff" transparent opacity={0.7} roughness={0.02} metalness={0.2} />
			</mesh>
			{ice > 0 && (
				<group>
					<mesh position={[0, wl - (wl * ice) / 2, 0]}>
						<cylinderGeometry args={[R * 0.95, R * 0.95, wl * ice, 32]} />
						<meshStandardMaterial color="#f2fbff" transparent opacity={0.85} roughness={0.5} />
					</mesh>
					<Specks p={[0, wl, 0]} pts={discPts(60, R * 0.9, 0, 9)} s={0.008} c="#ffffff" e="#dff4ff" ei={0.4} />
				</group>
			)}
			{/* glass */}
			<mesh position={[0, H / 2, 0]}>
				<cylinderGeometry args={[R, R, H, 36, 1, true]} />
				<meshStandardMaterial color="#e8f6ff" transparent opacity={0.22} roughness={0.02} metalness={0.3} side={THREE.DoubleSide} depthWrite={false} />
			</mesh>
			<mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[R, 0.004, 6, 36]} />
				<meshStandardMaterial color="#ffffff" transparent opacity={0.6} roughness={0.02} />
			</mesh>
			{/* measuring marks */}
			{Array.from({length: 6}, (_, i) => (
				<B key={i} p={[0, 0.05 + i * 0.045, R + 0.001]} s={[i % 2 ? 0.02 : 0.035, 0.003, 0.001]} c="#2a4f8a" shadow={false} />
			))}
			{/* bubbles of dissolved gas */}
			{bubbles > 0 &&
				Array.from({length: Math.round(28 * bubbles)}, (_, i) => {
					const u = ((f * (0.004 + hash(i) * 0.006) + hash(i * 3.7)) % 1) * wl;
					const a = hash(i * 9.1) * 6.28;
					const rr = hash(i * 2.2) * R * 0.75;
					return <Sp key={i} p={[Math.cos(a) * rr + Math.sin(f * 0.1 + i) * 0.004, u, Math.sin(a) * rr]} rad={0.004 + hash(i * 5.5) * 0.006} c="#ffffff" opacity={0.75} rough={0.05} shadow={false} />;
				})}
			{/* convection: warm water rises in the middle, cool water sinks at the sides */}
			{flow > 0 &&
				Array.from({length: 26}, (_, i) => {
					const side = i % 2 ? 1 : -1;
					const ph = (f * 0.012 * flow + hash(i * 4.1)) % 1;
					const ang = ph * Math.PI * 2;
					const x = side * (R * 0.45 + Math.cos(ang) * R * 0.38);
					const y = wl / 2 + Math.sin(ang) * wl * 0.38 * side;
					const warm = Math.cos(ang) < 0;
					return <Sp key={i} p={[x, y, (hash(i * 7.7) - 0.5) * 0.08]} rad={0.007} c={warm ? '#ff6a3a' : '#3a8aff'} e={warm ? '#ff6a3a' : '#3a8aff'} ei={0.8} shadow={false} />;
				})}
			{/* water molecules escaping (evaporation) */}
			{molecules > 0 &&
				Array.from({length: Math.round(14 * molecules)}, (_, i) => {
					const u = ((f * 0.01 + hash(i * 3.3)) % 1);
					const x = (hash(i * 1.1) - 0.5) * R * 1.6 + Math.sin(f * 0.05 + i) * 0.02;
					const z = (hash(i * 2.3) - 0.5) * R;
					return (
						<group key={i} position={[x, wl + u * 0.5, z]} rotation={[f * 0.05 + i, f * 0.04, 0]} scale={1 - u * 0.4}>
							<Sp p={[0, 0, 0]} rad={0.014} c="#e8413a" rough={0.3} shadow={false} />
							<Sp p={[0.014, 0.01, 0]} rad={0.008} c="#ffffff" rough={0.3} shadow={false} />
							<Sp p={[-0.014, 0.01, 0]} rad={0.008} c="#ffffff" rough={0.3} shadow={false} />
						</group>
					);
				})}
			{hot && <Steam p={[0, wl + 0.02, 0]} f={f} n={16} h={0.5} s={0.1} o={0.35} spread={0.04} />}
			{temp !== undefined && <Thermo p={[R * 0.55, 0.02, -R * 0.3]} t={temp} />}
			{label && <Label id={`bk-${id}-${label}`} text={label} p={[0, -0.05, R + 0.01]} w={0.26} h={0.06} bg="#ffffff" fg={hot ? '#c0281a' : '#1a4f9a'} size={0.65} />}
		</group>
	);
};
/** Glass thermometer. t in °C (-10..100) */
export const Thermo: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const k = Math.max(0, Math.min(1, (t + 10) / 110));
	return (
		<group position={p} rotation={[0, 0, -0.12]}>
			<Cy p={[0, 0.2, 0]} rt={0.009} h={0.4} c="#f4fbff" opacity={0.4} rough={0.02} />
			<Sp p={[0, 0.01, 0]} rad={0.012} c="#d6261c" e="#d6261c" ei={0.3} />
			<Cy p={[0, 0.02 + (0.36 * k) / 2, 0]} rt={0.0035} h={0.36 * k} c="#d6261c" e="#d6261c" ei={0.3} />
		</group>
	);
};

export const LAB_BENCH: V3 = [0, 0, -1.6];
/** University physics lab, late 1960s. */
export const Lab: React.FC<{f: number; children?: React.ReactNode; board?: React.ReactNode}> = ({f, children, board}) => (
	<group>
		<PGround id="old_wooden_floor_02" size={[12, 10]} rep={[5, 4]} c="#e8d8c0" />
		<PB id="beige_wall_001" p={[0, 1.8, -3.6]} s={[12, 3.6, 0.1]} rep={[5, 2]} />
		<PB id="beige_wall_001" p={[-5, 1.8, 0]} s={[0.1, 3.6, 10]} rep={[4, 2]} />
		<PB id="beige_wall_001" p={[5, 1.8, 0]} s={[0.1, 3.6, 10]} rep={[4, 2]} />
		<B p={[0, 3.65, 0]} s={[12, 0.1, 10]} c="#ece6da" shadow={false} />
		{[-1.5, 1.5].map((x) => (
			<group key={x} position={[x, 3.58, -0.5]}>
				<PH id="mounted_fluorescent_lights" shadow={false} scale={1.3} />
				<pointLight position={[0, -0.3, 0]} intensity={5} distance={8} color="#f4fbff" />
			</group>
		))}
		{/* lab bench */}
		<group position={LAB_BENCH}>
			<B p={[0, 0.88, 0]} s={[3.2, 0.06, 1.0]} c="#2a2a2e" rough={0.35} />
			<B p={[0, 0.43, 0]} s={[3.1, 0.84, 0.95]} c="#6b4a2a" rough={0.6} />
			{[-1.05, 0, 1.05].map((x) => (
				<group key={x}>
					<B p={[x, 0.5, 0.48]} s={[0.98, 0.7, 0.02]} c="#7a5634" />
					<B p={[x, 0.75, 0.5]} s={[0.16, 0.025, 0.03]} c="#c9a24a" metal={0.9} rough={0.25} />
				</group>
			))}
			<PH id="chemistry_set" position={[-0.95, 0.91, -0.15]} scale={1.1} />
			<PH id="bunsen_burner" position={[0.95, 0.91, -0.25]} scale={1.3} />
			<PH id="vintage_microscope" position={[1.35, 0.91, -0.2]} scale={1.3} />
			<PH id="alarm_clock_01" position={[1.15, 0.91, 0.25]} scale={1.4} rotation={[0, -0.4, 0]} />
			<PH id="clipboard" position={[-0.4, 0.91, 0.3]} scale={1.3} rotation={[0, 0.3, 0]} />
		</group>
		<group position={[-4.2, 0, -3.2]}>
			<PH id="steel_frame_shelves_01" scale={0.1} />
			<PH id="book_encyclopedia_set_01" position={[-0.25, 1.06, 0]} scale={1.2} />
			<PH id="book_encyclopedia_set_01" position={[-0.25, 0.43, 0]} scale={1.2} />
		</group>
		<PH id="metal_stool_01" position={[1.5, 0, -0.6]} scale={1.1} />
		<PH id="metal_stool_01" position={[-1.6, 0, -0.5]} scale={1.1} rotation={[0, 0.6, 0]} />
		{/* chest freezer */}
		<group position={[3.6, 0, -2.9]}>
			<B p={[0, 0.45, 0]} s={[1.3, 0.9, 0.75]} c="#f2f2ee" rough={0.25} />
			<B p={[0, 0.93, 0]} s={[1.32, 0.06, 0.77]} c="#e6e6e0" rough={0.25} />
			<Label id="lab-fz" text="FREEZER  -18°C" p={[0, 0.65, 0.38]} w={0.8} h={0.12} bg="#1f3f7a" fg="#ffffff" size={0.6} />
		</group>
		{/* blackboard */}
		<B p={[-0.4, 2.2, -3.53]} s={[4.2, 1.6, 0.05]} c="#5a3a1a" />
		<B p={[-0.4, 2.2, -3.5]} s={[4.0, 1.42, 0.02]} c="#23302a" rough={0.95} />
		<group position={[-0.4, 2.2, -3.48]}>{board}</group>
		<Label id="lab-sign" text={'PHYSICS DEPT.\nUNIVERSITY COLLEGE, DAR ES SALAAM'} p={[3.0, 2.8, -3.54]} w={1.6} h={0.42} bg="#1f2a3a" fg="#f4e6b0" size={0.4} />
		<group position={[2.6, 2.0, -3.54]}>
			<WallClock p={[0, 0, 0]} t={f * 0.5} s={0.9} />
		</group>
		<PH id="vintage_oil_lamp" position={[-1.3, 0.91 + 0, LAB_BENCH[2] - 0.3]} scale={0.9} />
		{children}
		<Glow p={[0, 3, 0]} s={8} c="#f4fbff" o={0.05} />
		{void f}
	</group>
);

/** The 1969 paper "Cool?" by Mpemba & Osborne (Physics Education 4, 172). */
export const Paper: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r, s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<B p={[0, 0, 0]} s={[0.42, 0.003, 0.58]} c="#f6f1e2" rough={0.95} />
		<Label id="paper-head" text="PHYSICS EDUCATION · 1969" p={[0, 0.003, -0.25]} r={[-Math.PI / 2, 0, 0]} w={0.38} h={0.03} bg="transparent" fg="#555" size={0.7} />
		<Label id="paper-title" text="Cool?" p={[0, 0.003, -0.17]} r={[-Math.PI / 2, 0, 0]} w={0.38} h={0.09} bg="transparent" fg="#111" size={0.85} font={'Georgia, serif'} />
		<Label id="paper-auth" text="E. B. MPEMBA  &  D. G. OSBORNE" p={[0, 0.003, -0.1]} r={[-Math.PI / 2, 0, 0]} w={0.38} h={0.03} bg="transparent" fg="#222" size={0.75} />
		{Array.from({length: 16}, (_, i) => (
			<B key={i} p={[i % 5 === 4 ? -0.05 : 0, 0.002, -0.05 + i * 0.019]} s={[i % 5 === 4 ? 0.22 : 0.33, 0.001, 0.006]} c="#8a8a8a" shadow={false} />
		))}
		{/* little graph in the paper */}
		<B p={[0.1, 0.002, 0.2]} s={[0.14, 0.001, 0.1]} c="#ffffff" shadow={false} />
	</group>
);

void PGround;
