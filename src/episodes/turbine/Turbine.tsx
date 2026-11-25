/**
 * "Build a wind turbine" (build-it-from-scratch format, user's ElevenLabs voiceover).
 * ONE world (a grassy farm hill). The machine is built up step by step on the same model:
 * fan on a wooden pole -> generator (magnets + copper coils) -> 3-stage gearbox -> airfoil blades -> twist ->
 * 3 blades -> steel tower + nacelle -> wind vane + yaw motors -> pitch motors + brake -> lightning receptors ->
 * transformer + grid -> scaled to a real offshore-size machine (220 m rotor) -> wind farm.
 * Problems are red, fixes flash lime. Nothing passes through anything; everything stands on the ground.
 */
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {Arrow, HatchCatcher, ICyl, ILathe, Ink, InkLights, InkModel, IRBox, ISphere, ITorus, ITube, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow, Label} from '../../engine/low/Kit';
import {Preload} from '../../engine/real/assets';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/turbine/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const TURBINE_FRAMES = Math.ceil(timings.duration * 30) + 36;
const sec = (at: string) => tl.seconds(at);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const LIME = '#c8f03c';
const RED = '#e0262a';
const STEEL = '#eef0f2';
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const fl = (t: number, at: number, dur = 1.2) => {
	const x = (t - at) / dur;
	if (x < 0 || x > 1) return 0;
	return Math.min(1, x / 0.12, (1 - x) / 0.3);
};
const flash = (base: string, t: number, ats: number[]) => mixC(base, LIME, Math.max(0, ...ats.map((a) => fl(t, a))));
const pop = (t: number, at: number, d = 0.45) => {
	const x = k01(t, at, at + d);
	return x <= 0 ? 0 : x >= 1 ? 1 : 1 + Math.sin(x * Math.PI) * 0.18 * (1 - x) + (ease(x) - 1);
};

// ---------------- the story as numbers over time ----------------
const T = {
	spin: sec('l1@10'),
	gen: sec('l3@3'),
	elec: sec('l3@18'),
	gearbox: sec('l5@3'),
	x100: sec('l5@15'),
	door: sec('l6@15'),
	plane: sec('l7@3'),
	wing: sec('l7@5'),
	lift: sec('l7@12'),
	twist: sec('l8@20'),
	six: sec('l9@3'),
	two: sec('l9@11'),
	three: sec('l9@18'),
	tower: sec('l11@5'),
	windTurn: sec('l12@4'),
	vane: sec('l12@9'),
	yaw0: sec('l12@14'),
	storm: sec('l13@2'),
	pitchM: sec('l14@2'),
	pitch: sec('l14@10'),
	brake: sec('l14@22'),
	stop: sec('l14@26'),
	bolt1: sec('l15@13'),
	recept: sec('l16@3'),
	cable: sec('l16@10'),
	bolt2: sec('l16@14'),
	calm: sec('l17'),
	trans: sec('l18@3'),
	grid: sec('l18@14'),
	huge: sec('l19@1'),
	field: sec('l19@9'),
	home: sec('l20@11'),
	congrats: sec('l21'),
};
const omega = (t: number) => {
	// rotor speed, revolutions per second
	if (t < T.spin) return 0;
	if (t < sec('l4')) return 0.5 * ease(k01(t, T.spin, T.spin + 1.2));
	if (t < sec('l6')) return lerp(0.5, 0.22, k01(t, sec('l4'), sec('l4') + 0.8));
	if (t < T.wing) return 0.16;
	if (t < T.six) return lerp(0.16, 0.38, k01(t, T.wing + 0.4, T.wing + 1.6));
	if (t < T.two) return 0.2;
	if (t < T.three) return 0.4;
	if (t < sec('l10')) return 0.34;
	if (t < T.tower) return 0.16 + 0.1 * Math.sin(t * 2.6) * Math.sin(t * 1.3);
	if (t < T.windTurn) return lerp(0.16, 0.34, k01(t, T.tower, T.tower + 1.2));
	if (t < sec('l12@20')) return lerp(0.34, 0.06, k01(t, T.windTurn, T.windTurn + 0.8));
	if (t < T.storm) return lerp(0.06, 0.32, k01(t, sec('l12@20'), sec('l12@20') + 1));
	if (t < T.pitch) return lerp(0.32, 1.15, k01(t, T.storm, T.storm + 1.2));
	if (t < T.brake) return lerp(1.15, 0.2, ease(k01(t, T.pitch, T.pitch + 1.4)));
	if (t < T.calm) return lerp(0.2, 0, ease(k01(t, T.brake, T.stop)));
	if (t < T.huge) return 0.32 * ease(k01(t, T.calm, T.calm + 1.4));
	return lerp(0.32, 0.17, k01(t, T.huge, T.huge + 1.5));
};
const ANG: number[] = [0];
for (let i = 0; i < 30 * 140; i++) ANG.push(ANG[i] + (omega(i / 30) * Math.PI * 2) / 30);
const rotorAng = (t: number) => {
	const f = Math.max(0, t * 30);
	const i = Math.min(ANG.length - 2, Math.floor(f));
	return lerp(ANG[i], ANG[i + 1], f - i);
};
const nBlades = (t: number) => (t < T.six ? 4 : t < T.two ? 6 : t < T.three ? 2 : 3);
const airfoilK = (t: number) => ease(k01(t, T.wing, T.wing + 0.9));
const twistK = (t: number) => ease(k01(t, T.twist, T.twist + 0.9));
const pitchAng = (t: number) => 1.25 * ease(k01(t, T.pitch, T.pitch + 1.3)) * (1 - ease(k01(t, T.calm, T.calm + 1.2)));
const hugeK = (t: number) => ease(k01(t, T.huge, T.huge + 1.7));
const towerH = (t: number) => {
	const base = lerp(3, 12, ease(k01(t, T.tower, T.tower + 1.3)));
	return lerp(base, 150, hugeK(t));
};
const headS = (t: number) => lerp(1, 20, hugeK(t));
const bladeLen = (t: number) => lerp(1.05, 5.4, hugeK(t)); // head-local units
const yaw = (t: number) => (Math.PI / 3) * ease(k01(t, T.yaw0, T.yaw0 + 1.8)) + (t > T.two && t < T.three ? Math.sin(t * 9) * 0.07 : 0);
const windAng = (t: number) => (Math.PI / 3) * ease(k01(t, T.windTurn, T.windTurn + 0.8));
const stormK = (t: number) => k01(t, sec('l13'), T.storm + 0.3) * (1 - k01(t, T.calm, T.calm + 1.0));
const hubY = (t: number) => towerH(t) + 0.0;
/** world position of a point given in head-local coordinates */
const headToWorld = (t: number, q: V3): V3 => {
	const s = headS(t);
	const a = yaw(t);
	return [Math.sin(a) * q[2] * s + Math.cos(a) * q[0] * s, hubY(t) + q[1] * s, Math.cos(a) * q[2] * s - Math.sin(a) * q[0] * s];
};
const HUB_Z = 0.36;
const ROOT = 0.13;
/** tip of blade i (world) at time t (no pitch/twist; good for camera + lightning) */
const tipWorld = (t: number, i: number): V3 => {
	const n = nBlades(t);
	const a = rotorAng(t) + (i * Math.PI * 2) / n;
	const r = ROOT + bladeLen(t);
	return headToWorld(t, [-Math.sin(a) * r, Math.cos(a) * r, HUB_Z + 0.02]);
};
const highestBlade = (t: number) => [0, 1, 2].reduce((b, i) => (tipWorld(t, i)[1] > tipWorld(t, b)[1] ? i : b), 0);
const STRIKE_BLADE = highestBlade(T.bolt1);
const STRIKE_TIP = tipWorld(T.bolt1, STRIKE_BLADE);

// ---------------- geometry: blades, gears, airfoil ----------------
const geoCache = new Map<string, THREE.BufferGeometry>();
const naca = (x: number, th: number) => 5 * th * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
/** one blade along +y from its root, chord along x, thickness along z. k: flat plywood -> airfoil; tw: twist amount */
const bladeGeo = (len: number, k: number, tw: number) => {
	const key = `bl${len.toFixed(2)}|${k.toFixed(2)}|${tw.toFixed(2)}`;
	if (geoCache.has(key)) return geoCache.get(key)!;
	const NS = 14;
	const M = 22;
	const pos: number[] = [];
	for (let i = 0; i <= NS; i++) {
		const u = i / NS;
		const chord = lerp(0.24, lerp(0.27, 0.07, Math.pow(u, 0.75)) * (u < 0.08 ? lerp(0.75, 1, u / 0.08) : 1), k) * (i === NS ? 0.35 : 1);
		const th = lerp(0.04, 0.16, k);
		const camber = lerp(0, 0.035, k);
		const tht = tw * 0.42 * Math.pow(1 - u, 1.4);
		for (let j = 0; j < M; j++) {
			const a = (j / M) * Math.PI * 2;
			const x = 0.5 + 0.5 * Math.cos(a);
			const sgn = Math.sin(a) >= 0 ? 1 : -1;
			let yz = sgn * naca(Math.min(1, Math.max(0, x)), th) + camber * 4 * x * (1 - x);
			if (k < 1) yz = lerp(sgn * Math.min(0.02 / Math.max(chord, 0.05), 0.08) * 0.5 * (Math.abs(Math.sin(a)) > 0.15 ? 1 : Math.abs(Math.sin(a)) / 0.15), yz, k);
			const X = (x - 0.3) * chord;
			const Z = yz * chord;
			pos.push(X * Math.cos(tht) - Z * Math.sin(tht), u * len, X * Math.sin(tht) + Z * Math.cos(tht));
		}
	}
	const idx: number[] = [];
	for (let i = 0; i < NS; i++)
		for (let j = 0; j < M; j++) {
			const a = i * M + j;
			const b = i * M + ((j + 1) % M);
			const c = (i + 1) * M + j;
			const d = (i + 1) * M + ((j + 1) % M);
			idx.push(a, c, b, b, c, d);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	geoCache.set(key, g);
	return g;
};
/** spur gear in the XY plane (turns about z) */
const gearGeo = (R: number, teeth: number, th: number) => {
	const key = `g${R}|${teeth}|${th}`;
	if (geoCache.has(key)) return geoCache.get(key)!;
	const s = new THREE.Shape();
	const h = Math.min(0.022, R * 0.18);
	for (let i = 0; i < teeth; i++) {
		const a0 = (i / teeth) * Math.PI * 2;
		const da = (Math.PI * 2) / teeth;
		const pts: [number, number][] = [[R - h, a0], [R - h, a0 + da * 0.15], [R, a0 + da * 0.3], [R, a0 + da * 0.55], [R - h, a0 + da * 0.7]];
		pts.forEach(([r, a], j) => (i === 0 && j === 0 ? s.moveTo(r * Math.cos(a), r * Math.sin(a)) : s.lineTo(r * Math.cos(a), r * Math.sin(a))));
	}
	s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: th, bevelEnabled: false, curveSegments: 4});
	g.translate(0, 0, -th / 2);
	g.computeVertexNormals();
	geoCache.set(key, g);
	return g;
};
const airfoilShapeGeo = (chord: number, th: number) => {
	const key = `af${chord}|${th}`;
	if (geoCache.has(key)) return geoCache.get(key)!;
	const s = new THREE.Shape();
	const N = 40;
	for (let j = 0; j <= N; j++) {
		const a = (j / N) * Math.PI * 2;
		const x = 0.5 + 0.5 * Math.cos(a);
		const sgn = Math.sin(a) >= 0 ? 1 : -1;
		const y = sgn * naca(x, 0.15) + 0.04 * 4 * x * (1 - x);
		const X = (x - 0.3) * chord;
		if (j === 0) s.moveTo(X, y * chord);
		else s.lineTo(X, y * chord);
	}
	const g = new THREE.ExtrudeGeometry(s, {depth: th, bevelEnabled: false});
	g.translate(0, 0, -th / 2);
	g.computeVertexNormals();
	geoCache.set(key, g);
	return g;
};
const Gear: React.FC<{p: V3; R: number; n: number; a: number; c: string; th?: number}> = ({p, R, n, a, c, th = 0.035}) => (
	<group position={p} rotation={[0, 0, a]}>
		<Ink geo={gearGeo(R, n, th)} c={c} ol={0.25} edge={40} />
		<ICyl r={[Math.PI / 2, 0, 0]} rt={0.016} h={th + 0.012} c="#5d646c" edges={false} />
	</group>
);

// ---------------- the turbine ----------------
const Blade: React.FC<{t: number; i: number; n: number; c: string; hi?: boolean}> = ({t, i, n, c, hi}) => {
	const len = bladeLen(t);
	const k = airfoilK(t);
	const tw = twistK(t);
	const a = (i * Math.PI * 2) / n;
	const pitch = pitchAng(t);
	return (
		<group rotation={[0, 0, a]}>
			<group position={[0, ROOT, 0]} rotation={[0, pitch, 0]}>
				<Ink geo={bladeGeo(len, k, tw)} c={hi ? mixC(c, LIME, 0.9) : c} ol={0.22} edge={55} paint={k < 0.5} />
				{/* root collar */}
				{k > 0.5 && <ICyl p={[0, 0.02, 0]} rt={0.07} rb={0.08} h={0.06} c={STEEL} edges={false} />}
				{/* lightning receptor at the tip */}
				{t > T.recept - 2 && <ICyl p={[0.0, len - 0.02, 0]} rt={0.018} h={0.012} c={flash('#9aa2aa', t, [T.recept])} edges={false} />}
				{t > T.cable && t < T.calm + 4 && <ITube pts={[[0.0, len - 0.03, 0], [0.01, len * 0.5, 0], [0.0, 0.02, 0]]} rad={0.006} c={flash('#e0b23a', t, [T.cable])} ol={0} />}
			</group>
		</group>
	);
};
const TurbineMain: React.FC<{t: number; ghost?: number}> = ({t, ghost = 0}) => {
	const f = t * 30;
	const H = towerH(t);
	const hk = hugeK(t);
	const s = headS(t);
	const n = nBlades(t);
	const ang = rotorAng(t);
	const gk = pop(t, T.gen);
	const bk = ease(k01(t, T.gearbox, T.gearbox + 0.9));
	const houseK = ease(k01(t, T.tower - 0.6, T.tower + 0.4));
	const tower = t >= T.tower;
	const wood = '#b88a52';
	// generator slides back and up when the gearbox is put in
	const genP: V3 = [0, lerp(0, 0.17, bk), lerp(-0.3, -0.5, bk)];
	const w1 = ang;
	const w2 = -ang * 4.67;
	const w3 = ang * 4.67 * 4.67;
	const w4 = -Math.sign(omega(t)) * Math.min(Math.abs(ang * 4.67 ** 3), 1e9);
	// fast shafts: cap visible speed (no strobe)
	const cap = (spd: number) => (t * 30 * Math.min(Math.abs(spd), 0.33)) % (Math.PI * 2);
	const fast2 = omega(t) > 0 ? cap(omega(t) * 4.67 * (Math.PI * 2) / 30) : 0;
	const fast3 = omega(t) > 0 ? cap(omega(t) * 21.8 * (Math.PI * 2) / 30) : 0;
	const fast4 = omega(t) > 0 ? cap(omega(t) * 102 * (Math.PI * 2) / 30) : 0;
	void w2;
	void w3;
	void w4;
	const gen = flash('#e8eef4', t, [T.gen]);
	const shake = t > T.storm && t < T.pitch + 0.8 ? 0.015 * stormK(t) : 0;
	return (
		<group>
			{/* ---- pole / tower ---- */}
			{!tower ? (
				<group>
					<ICyl p={[0, 1.5, 0]} rt={0.06} rb={0.075} h={3.0} c={wood} />
					{/* the pole stands in a little concrete foot */}
					<ICyl p={[0, 0.04, 0]} rt={0.16} rb={0.2} h={0.08} c="#c9c4bb" />
				</group>
			) : (
				<group>
					<ILathe pts={[[lerp(0.36, 4.6, hk), 0], [lerp(0.36, 4.6, hk), 0.02], [lerp(0.22, 2.6, hk), H - 0.3 * s], [0, H - 0.3 * s]]} c={flash(STEEL, t, [T.tower + 0.2])} paint={false} edge={80} />
					<ICyl p={[0, 0.1 * (1 + hk * 8), 0]} rt={lerp(0.6, 7, hk)} rb={lerp(0.66, 7.6, hk)} h={0.2 * (1 + hk * 8)} c="#c9c4bb" />
					{/* door at the bottom of the tower */}
					<IRBox p={[0, lerp(0.55, 3, hk), lerp(0.35, 4.6, hk) - 0.01]} s={[lerp(0.28, 1.2, hk), lerp(0.75, 2.4, hk), 0.03]} rad={0.01} c="#8d949c" />
				</group>
			)}
			{/* ---- head (yaws on top of the pole / tower) ---- */}
			<group position={[shake * Math.sin(f * 2.1), H, shake * Math.cos(f * 2.7)]} rotation={[0, yaw(t), 0]} scale={s}>
				{/* yaw bearing ring + motors (tower only) */}
				{tower && (
					<group position={[0, -0.27, -0.1]}>
						<ICyl rt={0.25} h={0.05} c={flash('#8d949c', t, [T.yaw0])} />
						{[-1, 1].map((sd) => (
							<ICyl key={sd} p={[sd * 0.16, 0.08, -0.1]} rt={0.035} h={0.11} c={flash('#5d646c', t, [T.yaw0])} />
						))}
					</group>
				)}
				{/* bed plate */}
				<IRBox p={[0, -0.2, -0.22]} s={[0.36, 0.04, lerp(0.55, 1.15, Math.max(bk, gk > 0 ? 0.45 : 0))]} rad={0.01} c={tower ? '#7d858d' : wood} />
				{!tower && <IRBox p={[0, -0.12, 0.0]} s={[0.12, 0.13, 0.12]} rad={0.01} c={wood} />}
				{/* main bearing + main shaft */}
				<IRBox p={[0, -0.07, 0.16]} s={[0.14, 0.2, 0.1]} rad={0.02} c="#6c737a" />
				<group rotation={[0, 0, w1]}>
					<ICyl p={[0, 0, 0.12]} r={[Math.PI / 2, 0, 0]} rt={0.028} h={bk > 0.5 ? 0.38 : 0.5} c="#9aa2aa" edges={false} />
				</group>
				{/* generator: casing (x-ray), magnets on the rotor, copper coils around */}
				{gk > 0 && (
					<group position={genP} scale={gk}>
						<ICyl r={[Math.PI / 2, 0, 0]} rt={0.14} h={0.34} c={gen} ghost={0.8} />
						<group rotation={[0, 0, bk > 0.5 ? fast4 : w1]}>
							<ICyl r={[Math.PI / 2, 0, 0]} rt={0.018} h={0.46} c="#9aa2aa" edges={false} />
							{Array.from({length: 6}, (_, i) => {
								const a = (i / 6) * Math.PI * 2;
								return <IRBox key={i} p={[Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0]} r={[0, 0, a]} s={[0.05, 0.05, 0.26]} rad={0.008} c={flash(i % 2 ? '#e0524a' : '#4a7ae0', t, [sec('l3@8')])} />;
							})}
						</group>
						{Array.from({length: 8}, (_, i) => {
							const a = (i / 8) * Math.PI * 2;
							return (
								<group key={i} position={[Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0]} rotation={[0, 0, a]}>
									<ITorus r={[0, Math.PI / 2, 0]} sc={[1, 1, 2.6]} R={0.03} t={0.009} c={flash('#d07a3a', t, [sec('l3@11')])} ol={0.3} />
								</group>
							);
						})}
						{/* feet on the bed plate */}
						<IRBox p={[0, -0.15, 0]} s={[0.2, 0.04, 0.26]} rad={0.008} c="#5d646c" />
						{bk > 0.5 && <IRBox p={[0, -0.27, 0]} s={[0.1, 0.2, 0.18]} rad={0.008} c="#5d646c" />}
					</group>
				)}
				{/* gearbox: three stages, ~4.7x each = ~100x (drops in from above) */}
				{bk > 0 && (
					<group position={[0, (1 - bk) * 0.7, 0]}>
						<IRBox p={[0, 0.085, -0.12]} s={[0.2, 0.5, 0.34]} rad={0.03} c={flash('#e0a03a', t, [T.gearbox + 0.6])} ghost={0.85} />
						<Gear p={[0, 0, -0.0]} R={0.14} n={42} a={w1} c="#c9a24a" />
						<Gear p={[0, 0.17, -0.0]} R={0.032} n={9} a={fast2} c="#c9a24a" />
						<ICyl p={[0, 0.17, -0.06]} r={[Math.PI / 2, 0, 0]} rt={0.014} h={0.12} c="#9aa2aa" edges={false} />
						<Gear p={[0, 0.17, -0.12]} R={0.14} n={42} a={fast2} c="#d8b45a" />
						<Gear p={[0, 0.0, -0.12]} R={0.032} n={9} a={fast3} c="#d8b45a" />
						<ICyl p={[0, 0.0, -0.18]} r={[Math.PI / 2, 0, 0]} rt={0.014} h={0.12} c="#9aa2aa" edges={false} />
						<Gear p={[0, 0.0, -0.24]} R={0.14} n={42} a={fast3} c="#e6c46a" />
						<Gear p={[0, 0.17, -0.24]} R={0.032} n={9} a={fast4} c={flash('#e6c46a', t, [T.x100])} />
						<ICyl p={[0, 0.17, -0.3]} r={[Math.PI / 2, 0, 0]} rt={0.014} h={0.12} c="#9aa2aa" edges={false} />
					</group>
				)}
				{/* brake disc + caliper on the fast shaft */}
				{t > T.brake - 0.3 && (
					<group position={[0, 0.17, -0.315]} scale={pop(t, T.brake - 0.3)}>
						<group rotation={[0, 0, fast4]}>
							<ICyl r={[Math.PI / 2, 0, 0]} rt={0.085} h={0.012} c={flash('#b9bfc6', t, [T.brake])} />
						</group>
						<IRBox p={[0, 0.085, 0]} s={[0.05, 0.05, 0.04]} rad={0.008} c={flash(RED, t, [T.brake])} />
					</group>
				)}
				{/* nacelle housing (with the tower), x-ray so the parts stay visible, solid when huge */}
				{houseK > 0 && (
					<group scale={[1, 1, 1]}>
						<IRBox p={[0, 0.06, -0.24]} s={[0.46, 0.62, 1.22]} rad={0.14} c={STEEL} paint={false} ghost={lerp(1 - houseK * 0.2, 0, hk)} />
						{/* wind vane + cup anemometer on the roof */}
						{t > T.vane - 0.2 && (
							<group position={[0, 0.37, -0.7]} scale={pop(t, T.vane - 0.2)}>
								<ICyl p={[0.07, 0.07, 0]} rt={0.006} h={0.14} c="#5d646c" edges={false} />
								<group position={[0.07, 0.14, 0]} rotation={[0, (windAng(t) - yaw(t)) * 1 + Math.PI, 0]}>
									<IRBox p={[0, 0, 0.05]} s={[0.006, 0.05, 0.08]} rad={0.002} c={flash(RED, t, [T.vane])} />
									<ICyl p={[0, 0, -0.03]} r={[Math.PI / 2, 0, 0]} rt={0.0001} rb={0.012} h={0.03} c={flash('#3a3f46', t, [T.vane])} edges={false} />
								</group>
								<ICyl p={[-0.07, 0.07, 0]} rt={0.006} h={0.14} c="#5d646c" edges={false} />
								<group position={[-0.07, 0.15, 0]} rotation={[0, f * 0.35, 0]}>
									{[0, 1, 2].map((i) => {
										const a = (i / 3) * Math.PI * 2;
										return (
											<group key={i} rotation={[0, a, 0]}>
												<ICyl p={[0.03, 0, 0]} r={[0, 0, Math.PI / 2]} rt={0.003} h={0.06} c="#5d646c" edges={false} />
												<ISphere p={[0.06, 0, 0]} rad={0.014} c={flash('#ffffff', t, [T.vane + 0.3])} />
											</group>
										);
									})}
								</group>
							</group>
						)}
					</group>
				)}
				{/* rotor: hub + spinner + blades */}
				<group position={[0, 0, HUB_Z]} rotation={[0, 0, ang]}>
					{airfoilK(t) < 0.5 ? (
						<ICyl r={[Math.PI / 2, 0, 0]} rt={0.09} h={0.08} c={wood} />
					) : (
						<group>
							<ILathe r={[Math.PI / 2, 0, 0]} pts={[[0.0, -0.08], [0.15, -0.08], [0.17, 0.0], [0.15, 0.1], [0.09, 0.19], [0.0, 0.23]]} c={STEEL} paint={false} edge={80} ghost={t > T.pitchM - 0.3 && t < T.brake ? 0.8 : 0} />
							{/* pitch motors at each blade root (inside the hub) */}
							{t > T.pitchM - 0.3 &&
								Array.from({length: n}, (_, i) => {
									const a = (i * Math.PI * 2) / n;
									return (
										<group key={i} rotation={[0, 0, a]}>
											<ICyl p={[0.05, 0.08, 0.02]} rt={0.022} h={0.06} c={flash('#5d646c', t, [T.pitchM])} />
										</group>
									);
								})}
						</group>
					)}
					{Array.from({length: n}, (_, i) => (
						<Blade key={`${n}-${i}`} t={t} i={i} n={n} c={airfoilK(t) < 0.5 ? '#d8b07a' : '#ffffff'} hi={(fl(t, T.wing + 0.5) > 0 && true) || (n === 3 && fl(t, T.three) > 0) || fl(t, T.twist + 0.3) > 0} />
					))}
					{/* tip faster than the middle: speed arrows on blade 0 */}
					{t > sec('l8@1') && t < sec('l8@19') && (
						<group>
							<Arrow a={[0, 0.42, 0.06]} b={[-0.12, 0.42, 0.06]} c={LIME} rad={0.012} />
							<Arrow a={[0, ROOT + bladeLen(t) - 0.04, 0.06]} b={[-0.42, ROOT + bladeLen(t) - 0.04, 0.06]} c={RED} rad={0.014} />
						</group>
					)}
				</group>
			</group>
			{void ghost}
		</group>
	);
};
/** a finished big turbine for the wind farm (no inside parts) */
const FarmTurbine: React.FC<{p: V3; t: number; ph: number; s?: number}> = ({p, t, ph, s = 1}) => {
	const a = t * 0.17 * Math.PI * 2 + ph;
	return (
		<group position={p} scale={s}>
			<ILathe pts={[[4.6, 0], [2.6, 147], [0, 147]]} c={STEEL} paint={false} edge={80} ol={0.15} />
			<group position={[0, 150, 0]} rotation={[0, Math.PI / 3, 0]} scale={20}>
				<IRBox p={[0, 0.06, -0.24]} s={[0.46, 0.62, 1.22]} rad={0.14} c={STEEL} paint={false} ol={0.15} />
				<group position={[0, 0, HUB_Z]} rotation={[0, 0, a]}>
					<ILathe r={[Math.PI / 2, 0, 0]} pts={[[0.0, -0.08], [0.15, -0.08], [0.17, 0.0], [0.15, 0.1], [0.09, 0.19], [0.0, 0.23]]} c={STEEL} paint={false} edge={80} ol={0.15} />
					{[0, 1, 2].map((i) => (
						<group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
							<group position={[0, ROOT, 0]}>
								<Ink geo={bladeGeo(5.4, 1, 1)} c="#ffffff" ol={0.15} edge={55} paint={false} />
							</group>
						</group>
					))}
				</group>
			</group>
		</group>
	);
};

// ---------------- the world ----------------
const Billboard: React.FC<{p: V3; children: React.ReactNode}> = ({p, children}) => {
	const cam = useThree((s) => s.camera);
	return (
		<group position={p} quaternion={cam.quaternion.clone()}>
			{children}
		</group>
	);
};
const skyTex = () =>
	tex('turbine-sky', 1024, 512, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#6fa6dd');
		g.addColorStop(0.45, '#b8d6ee');
		g.addColorStop(0.5, '#dfeaf0');
		g.addColorStop(0.505, '#9cc864');
		g.addColorStop(1, '#a9d36b');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 22; i++) {
			const x = hash(i * 3.3) * W;
			const y = 60 + hash(i * 5.5) * H * 0.3;
			c.fillStyle = '#ffffff';
			for (let k = 0; k < 5; k++) {
				c.beginPath();
				c.ellipse(x + k * 16, y - Math.sin(k) * 7, 20 + hash(i + k) * 12, 10 + hash(i * k) * 6, 0, 0, Math.PI * 2);
				c.fill();
			}
			c.strokeStyle = 'rgba(80,100,130,0.35)';
			c.lineWidth = 1.5;
			c.beginPath();
			c.moveTo(x - 18, y + 8);
			c.lineTo(x + 80, y + 8);
			c.stroke();
		}
		// distant hills on the horizon
		c.fillStyle = '#a9c79a';
		c.beginPath();
		c.moveTo(0, H * 0.5);
		for (let x = 0; x <= W; x += 16) c.lineTo(x, H * 0.5 - 6 - Math.abs(Math.sin(x * 0.011)) * 22 - hash(x) * 4);
		c.lineTo(W, H * 0.52);
		c.lineTo(0, H * 0.52);
		c.fill();
	});
const SkyDome: React.FC<{storm: number}> = ({storm}) => (
	<group>
		<mesh>
			<sphereGeometry args={[1900, 32, 16]} />
			<meshBasicMaterial map={skyTex()} side={THREE.BackSide} toneMapped={false} fog={false} />
		</mesh>
		{storm > 0.01 && (
			<mesh>
				<sphereGeometry args={[1850, 32, 16]} />
				<meshBasicMaterial color="#4a5563" transparent opacity={storm * 0.72} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
			</mesh>
		)}
	</group>
);
const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<ICyl p={[0, 1.1, 0]} rt={0.16} rb={0.24} h={2.2} c="#8a6236" />
		<ISphere p={[0, 3.0, 0]} rad={1.5} c="#6fae4a" />
		<ISphere p={[0.9, 2.5, 0.3]} rad={1.0} c="#79b852" />
		<ISphere p={[-0.8, 2.6, -0.2]} rad={1.05} c="#68a544" />
	</group>
);
const roofGeo = (w: number, h: number, d: number) => {
	const key = `roof${w}|${h}|${d}`;
	if (geoCache.has(key)) return geoCache.get(key)!;
	const s = new THREE.Shape();
	s.moveTo(-w / 2, 0);
	s.lineTo(w / 2, 0);
	s.lineTo(0, h);
	s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});
	g.translate(0, 0, -d / 2);
	geoCache.set(key, g);
	return g;
};
const House: React.FC<{p: V3; ry?: number; s?: number; lit?: number; wall?: string; roof?: string}> = ({p, ry = 0, s = 1, lit = 0, wall = '#f3e6cf', roof = '#c4553e'}) => {
	const win = mixC('#5a7fa0', '#ffd65a', lit);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<IRBox p={[0, 1.6, 0]} s={[6, 3.2, 4.6]} rad={0.05} c={wall} />
			<group position={[0, 3.2, 0]} rotation={[0, Math.PI / 2, 0]}>
				<Ink geo={roofGeo(5.4, 2.2, 6.6)} c={roof} ol={0.25} edge={30} />
			</group>
			<IRBox p={[1.6, 4.4, -0.8]} s={[0.6, 1.6, 0.6]} rad={0.03} c="#9a5a44" />
			<IRBox p={[-1.4, 1.05, 2.31]} s={[1.0, 2.1, 0.06]} rad={0.03} c="#7a4a2a" />
			{[-0.2, 1.7].map((x) => (
				<IRBox key={x} p={[x, 1.9, 2.31]} s={[1.0, 0.9, 0.06]} rad={0.03} c={win} emissive={lit > 0 ? '#ffd65a' : undefined} ei={lit * 0.6} />
			))}
			{lit > 0.05 && <Glow p={[0.8, 1.9, 2.6]} s={4 * lit} c="#ffe08a" o={0.6 * lit} />}
		</group>
	);
};
const Fence: React.FC<{t: number}> = ({t}) => {
	// gate swings open in the wind on "like a door"
	const gate = ease(k01(t, T.door - 0.6, T.door + 0.2)) * (1 - ease(k01(t, sec('l7@2'), sec('l7@4'))));
	return (
		<group position={[0, 0, 3.4]}>
			{Array.from({length: 13}, (_, i) => {
				const x = -7 + i * 1.2;
				if (x > 1.0 && x < 2.5) return null;
				return <ICyl key={i} p={[x, 0.5, 0]} rt={0.05} h={1.0} c="#a8784a" />;
			})}
			<IRBox p={[-3.0, 0.75, 0]} s={[8.0, 0.08, 0.04]} rad={0.01} c="#b8885a" />
			<IRBox p={[-3.0, 0.35, 0]} s={[8.0, 0.08, 0.04]} rad={0.01} c="#b8885a" />
			<IRBox p={[4.9, 0.75, 0]} s={[4.8, 0.08, 0.04]} rad={0.01} c="#b8885a" />
			<IRBox p={[4.9, 0.35, 0]} s={[4.8, 0.08, 0.04]} rad={0.01} c="#b8885a" />
			{/* gate hinged on the post at x=1.0 */}
			<group position={[1.0, 0, 0]} rotation={[0, -gate * 1.4, 0]}>
				<IRBox p={[0.7, 0.75, 0]} s={[1.35, 0.08, 0.04]} rad={0.01} c={flash('#c8985a', t, [T.door])} />
				<IRBox p={[0.7, 0.35, 0]} s={[1.35, 0.08, 0.04]} rad={0.01} c={flash('#c8985a', t, [T.door])} />
				<IRBox p={[0.7, 0.55, 0]} r={[0, 0, 0.27]} s={[1.4, 0.06, 0.035]} rad={0.01} c="#c8985a" />
			</group>
			{/* mailbox */}
			<group position={[3.4, 0, 0.6]}>
				<ICyl p={[0, 0.5, 0]} rt={0.04} h={1.0} c="#a8784a" />
				<IRBox p={[0, 1.08, 0]} s={[0.22, 0.2, 0.42]} rad={0.08} c="#4a7ae0" />
			</group>
		</group>
	);
};
/** little lamp on a post, wired to the generator: shows when power arrives */
const BulbPost: React.FC<{t: number}> = ({t}) => {
	if (t > T.tower) return null;
	const lit = t < T.elec ? 0 : t < T.x100 ? 0.25 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7) : t < sec('l6') ? 1 : 0.85;
	const flow = t > T.elec && t < T.tower;
	const cable: V3[] = [[0.06, 2.83, -0.25], [0.08, 2.6, -0.1], [0.08, 1.2, 0.0], [0.1, 0.05, 0.1], [0.6, 0.02, 0.5], [1.2, 0.02, 0.85], [1.3, 0.3, 0.85], [1.3, 1.0, 0.85]];
	const curve = new THREE.CatmullRomCurve3(cable.map((q) => new THREE.Vector3(...q)));
	return (
		<group>
			<group position={[1.3, 0, 0.85]}>
				<ICyl p={[0, 0.55, 0]} rt={0.05} h={1.1} c="#a8784a" />
				<ICyl p={[0, 1.13, 0]} rt={0.05} h={0.06} c="#3a3f46" />
				<group position={[0, 1.18, 0]} scale={4}>
					<InkModel id="lightbulb_01" ol={0.15} glassTint={lit > 0.5 ? '#fff2c8' : '#e4f2f8'} />
				</group>
				{lit > 0.05 && <Glow p={[0, 1.4, 0]} s={1.4 * lit} c="#fff0b0" o={0.8 * lit} />}
				{lit > 0.05 && <pointLight position={[0, 1.4, 0.3]} intensity={1.2 * lit} distance={3} color="#ffe6b0" />}
			</group>
			{t > T.gen && <ITube pts={curve.getPoints(30).map((v) => v.toArray() as V3)} rad={0.012} c="#2a2622" ol={0} />}
			{flow &&
				Array.from({length: 8}, (_, i) => {
					const u = (((t * (t < T.x100 ? 0.12 : 0.45) + i / 8) % 1) + 1) % 1;
					return <ISphere key={i} p={curve.getPoint(u).toArray() as V3} rad={0.026} c="#ffd23f" ol={0.3} />;
				})}
		</group>
	);
};
const Pylon: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		{[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => (
			<ITube key={i} pts={[[a * 1.2, 0, b * 1.2], [a * 0.35, 12, b * 0.35]]} rad={0.07} c="#7d858d" ol={0.2} />
		))}
		{[3, 6, 9].map((y) => (
			<IRBox key={y} p={[0, y, 0]} s={[2.4 - y * 0.15, 0.1, 2.4 - y * 0.15]} rad={0.02} c="#7d858d" />
		))}
		<IRBox p={[0, 10.5, 0]} s={[6, 0.18, 0.3]} rad={0.04} c="#7d858d" />
		{[-2.7, 0, 2.7].map((x) => (
			<ICyl key={x} p={[x, 10.0, 0]} rt={0.09} h={0.8} c="#4a7ae0" />
		))}
	</group>
);
const PYLONS: V3[] = [[-11, 0, 7], [-25, 0, 11], [-39, 0, 15]];
const wireArm = (p: V3, x: number): V3 => [p[0], 9.6, p[2] + x];
const Grid: React.FC<{t: number}> = ({t}) => {
	const lit = ease(k01(t, T.grid + 1.0, T.grid + 2.0));
	const flow = t > T.grid;
	const spans: V3[][] = [];
	for (let i = 0; i < PYLONS.length - 1; i++) {
		for (const x of [-2.7, 0, 2.7]) {
			const a = wireArm(PYLONS[i], 0);
			const b = wireArm(PYLONS[i + 1], 0);
			const xo: V3 = [0, 0, 0];
			void xo;
			const A: V3 = [a[0], a[1], a[2] + x * 0.95];
			const B: V3 = [b[0], b[1], b[2] + x * 0.95];
			const M: V3 = [(A[0] + B[0]) / 2, A[1] - 0.9, (A[2] + B[2]) / 2];
			spans.push([A, M, B]);
		}
	}
	const town: [V3, number][] = [[[-52, 0, 13], 0.4], [[-57, 0, 20], -0.2], [[-49, 0, 22], 0.9], [[-60, 0, 10], 0.1], [[-55, 0, 27], -0.5]];
	return (
		<group>
			{PYLONS.map((p, i) => (
				<group key={i} rotation={[0, 0, 0]}>
					<group position={p} rotation={[0, Math.atan2(4, 14), 0]}>
						<Pylon p={[0, 0, 0]} />
					</group>
				</group>
			))}
			{spans.map((sp, i) => (
				<ITube key={i} pts={sp} rad={0.035} c="#2a2622" ol={0} />
			))}
			{flow &&
				spans
					.filter((_, i) => i % 3 === 1)
					.map((sp, i) => {
						const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...sp[0]), new THREE.Vector3(...sp[1]).add(new THREE.Vector3(0, -0.9, 0)), new THREE.Vector3(...sp[2]));
						return Array.from({length: 5}, (_, k) => {
							const u = (((t * 0.6 + k / 5) % 1) + 1) % 1;
							return <ISphere key={`${i}-${k}`} p={c.getPoint(u).toArray() as V3} rad={0.18} c="#ffd23f" ol={0.3} />;
						});
					})}
			{town.map(([p, r], i) => (
				<House key={i} p={p} ry={r} s={0.8} lit={lit} wall={['#f3e6cf', '#e6eef3', '#f6dcc8', '#e8f0d8', '#f3e6cf'][i]} roof={['#c4553e', '#5a7fa0', '#8a5a44', '#c4553e', '#6b8f4a'][i]} />
			))}
		</group>
	);
};
const Transformer: React.FC<{t: number}> = ({t}) => {
	const k = pop(t, T.trans - 0.2);
	if (k <= 0) return null;
	const flow = t > T.trans + 0.6;
	return (
		<group>
			<group position={[2.2, 0, 1.3]} scale={k}>
				<IRBox p={[0, 0.06, 0]} s={[1.5, 0.12, 1.2]} rad={0.02} c="#c9c4bb" />
				<IRBox p={[0, 0.7, 0]} s={[1.2, 1.1, 0.9]} rad={0.05} c={flash('#6f9a6a', t, [T.trans])} />
				{Array.from({length: 7}, (_, i) => (
					<IRBox key={i} p={[-0.45 + i * 0.15, 0.7, 0.48]} s={[0.04, 0.9, 0.08]} rad={0.01} c="#5f8a5a" />
				))}
				<Label id="hv" text="⚡ HIGH VOLTAGE" p={[0, 1.0, 0.461]} w={0.7} h={0.14} bg="#ffd23f" fg="#141414" size={0.6} />
			</group>
			{/* cable from tower base to the transformer, then to the first pylon */}
			<ITube pts={[[0.3, 0.05, 0.3], [1.2, 0.04, 0.9], [1.9, 0.05, 1.2]]} rad={0.05} c="#2a2622" ol={0} />
			<ITube pts={[[2.0, 1.2, 1.3], [-4, 6, 4], [-11, 9.6, 7]]} rad={0.035} c="#2a2622" ol={0} />
			{flow &&
				Array.from({length: 8}, (_, i) => {
					const u = (((t * 0.5 + i / 8) % 1) + 1) % 1;
					const H = towerH(t);
					// down the tower, then along the ground to the transformer
					const p: V3 = u < 0.7 ? [0.0, H - (u / 0.7) * (H - 0.4), 0.45] : [lerp(0.3, 1.9, (u - 0.7) / 0.3), 0.15, lerp(0.45, 1.2, (u - 0.7) / 0.3)];
					return <ISphere key={i} p={p} rad={0.09} c="#ffd23f" ol={0.3} />;
				})}
		</group>
	);
};
const Plane: React.FC<{t: number}> = ({t}) => {
	const k = k01(t, T.plane - 0.5, T.plane + 3.5);
	if (k <= 0 || k >= 1) return null;
	const x = lerp(-16, 16, k);
	return (
		<group position={[x, 9.5 + k * 0.6, -18]} rotation={[0, 0, 0.04]}>
			<ILathe r={[0, 0, -Math.PI / 2]} pts={[[0, -1.4], [0.22, -1.2], [0.28, -0.5], [0.28, 0.8], [0.12, 1.5], [0, 1.6]]} c="#ffffff" paint={false} />
			<group position={[-0.1, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<Ink geo={airfoilShapeGeo(0.8, 3.4)} c={flash('#ffffff', t, [T.plane + 0.6])} ol={0.25} paint={false} />
			</group>
			<IRBox p={[-1.2, 0.35, 0]} s={[0.35, 0.6, 0.05]} rad={0.04} c={RED} />
			<IRBox p={[-1.25, 0.05, 0]} s={[0.35, 0.04, 1.2]} rad={0.02} c="#ffffff" />
		</group>
	);
};
/** cross-section of the new blade: air flows over the curve and makes lift */
const LiftDiagram: React.FC<{t: number}> = ({t}) => {
	const k = pop(t, sec('l7@6'));
	if (k <= 0 || t > sec('l8')) return null;
	const f = t * 30;
	const lines = [0.16, 0.08, -0.08, -0.15];
	return (
		<group position={[1.95, 2.72, 2.4]} scale={k * 0.62} rotation={[0, 0.67, 0]}>
			<Ink geo={airfoilShapeGeo(0.7, 0.06)} c={flash('#ffffff', t, [sec('l7@10')])} ol={0.3} paint={false} />
			{lines.map((y, i) => {
				const pts: V3[] = Array.from({length: 12}, (_, j) => {
					const x = -0.55 + j * 0.1;
					const bump = Math.exp(-((x - 0.05) ** 2) / 0.05) * (y > 0 ? 0.06 : 0.015);
					return [x, y + Math.sign(y) * bump, 0];
				});
				return (
					<group key={i}>
						<ITube pts={pts} rad={0.006} c="#7cc8ee" ol={0} />
						<ISphere p={pts[Math.floor(((f * 0.4 + i * 3) % 11) + 0)]} rad={0.014} c="#ffffff" ol={0.3} />
					</group>
				);
			})}
			{t > sec('l7@12') && <Arrow a={[0.0, 0.08, 0]} b={[0.0, 0.42, 0]} c={LIME} rad={0.022} />}
			{t > sec('l7@12') && (
				<Label id="lift" text="LIFT" p={[0.2, 0.36, 0]} w={0.3} h={0.1} bg="transparent" fg="#4a7a10" size={0.9} />
			)}
		</group>
	);
};
/** wind streaks blowing across (dir angle: where the wind comes from) */
const Wind: React.FC<{t: number; c: V3; span: number; y0: number; y1: number; n?: number; bumpy?: number; col?: string; strength?: number}> = ({t, c, span, y0, y1, n = 16, bumpy = 0, col = '#ffffff', strength = 1}) => {
	const a = windAng(t);
	const d: V3 = [-Math.sin(a), 0, -Math.cos(a)]; // blowing direction
	const side: V3 = [Math.cos(a), 0, -Math.sin(a)];
	const f = t * 30;
	return (
		<group>
			{Array.from({length: n}, (_, i) => {
				const u = (((f * 0.012 * strength + hash(i * 3.7)) % 1) + 1) % 1;
				const along = (u - 0.5) * span * 2;
				const sd = (hash(i * 1.3) - 0.5) * span * 1.4;
				const y = lerp(y0, y1, hash(i * 7.1));
				const L = span * 0.22 * strength;
				const pts: V3[] = Array.from({length: 6}, (_, j) => {
					const s = along + (j / 5) * L;
					const wob = bumpy * Math.sin(s * 2.2 + i) * 0.12 * span * 0.1;
					return [c[0] + d[0] * s + side[0] * sd, y + wob, c[2] + d[2] * s + side[2] * sd];
				});
				const fade = Math.sin(u * Math.PI);
				return fade > 0.15 ? <ITube key={i} pts={pts} rad={span * 0.0022 * (0.5 + fade * 0.5)} c={col} ol={0} opacity={0.85} /> : null;
			})}
		</group>
	);
};
const Rain: React.FC<{t: number; k: number; c: V3; r: number}> = ({t, k, c, r}) => {
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const N = 700;
	const arr = new Float32Array(N * 6);
	for (let i = 0; i < N; i++) {
		const x = c[0] + (hash(i * 1.1) - 0.5) * r * 2;
		const z = c[2] + (hash(i * 2.3) - 0.5) * r * 2;
		const y = ((hash(i * 3.7) * 30 - t * 18) % 30 + 30) % 30;
		arr.set([x, y, z, x - 0.25, y - 0.9, z - 0.1], i * 6);
	}
	geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
	if (k < 0.02) return null;
	return (
		<lineSegments geometry={geo}>
			<lineBasicMaterial color="#c8d6e6" transparent opacity={0.6 * k} />
		</lineSegments>
	);
};
const Bolt: React.FC<{t: number; at: number; to: V3}> = ({t, at, to}) => {
	const x = t - at;
	if (x < 0 || x > 0.55) return null;
	const on = x < 0.12 || (x > 0.2 && x < 0.3) || (x > 0.38 && x < 0.45);
	if (!on) return null;
	const pts: V3[] = Array.from({length: 9}, (_, i) => {
		const u = i / 8;
		return [to[0] + 3 * (1 - u) + (i % 2 ? 0.8 : -0.6) * (1 - u), to[1] + 30 * (1 - u), to[2] + (hash(i * 9 + at) - 0.5) * 2 * (1 - u)];
	});
	return (
		<group>
			<ITube pts={pts} rad={0.14} c="#fff7a8" ol={0.3} emissive="#fff7a8" ei={1} />
			<Glow p={to} s={6} c="#fff7c8" o={0.9} />
			<pointLight position={to} intensity={40} distance={60} color="#fff7d8" />
		</group>
	);
};
/** football field + a copy of one blade lying on it (blade longer than the field) */
const Field: React.FC<{t: number}> = ({t}) => {
	const k = ease(k01(t, T.field - 0.4, T.field + 0.6));
	if (k <= 0) return null;
	const ft = tex('pitch', 1050, 680, (c, W, H) => {
		for (let i = 0; i < 10; i++) {
			c.fillStyle = i % 2 ? '#6fb34a' : '#7cc055';
			c.fillRect((i * W) / 10, 0, W / 10, H);
		}
		c.strokeStyle = '#ffffff';
		c.lineWidth = 6;
		c.strokeRect(10, 10, W - 20, H - 20);
		c.beginPath();
		c.moveTo(W / 2, 10);
		c.lineTo(W / 2, H - 10);
		c.stroke();
		c.beginPath();
		c.arc(W / 2, H / 2, 91, 0, Math.PI * 2);
		c.stroke();
		c.strokeRect(10, H / 2 - 201, 165, 402);
		c.strokeRect(W - 175, H / 2 - 201, 165, 402);
	});
	return (
		<group position={[95, 0.06, 150]} rotation={[0, -0.5, 0]}>
			<mesh rotation={[-Math.PI / 2, 0, 0]} scale={[k, k, 1]}>
				<planeGeometry args={[105, 68]} />
				<meshLambertMaterial map={ft} />
			</mesh>
			{t > T.field + 0.4 && (
				<group position={[-55, 2.5, 0]} rotation={[0, 0, -Math.PI / 2]} scale={20}>
					<Ink geo={bladeGeo(5.4, 1, 1)} c={flash('#ffffff', t, [T.field + 0.6])} ol={0.2} paint={false} />
				</group>
			)}
		</group>
	);
};
const FARM: [V3, number][] = [[[-320, 0, -420], 1.1], [[260, 0, -360], 2.3], [[-560, 0, -120], 0.4], [[520, 0, -80], 3.1], [[-120, 0, -760], 1.7], [[180, 0, -700], 0.9], [[-760, 0, -520], 2.6]];

// ---------------- scenes ----------------
interface Look {
	focus?: V3;
	area?: number;
	farm?: boolean;
}
const Scene: React.FC<{c: ShotCtx; t0: number; L: Look}> = ({c, t0, L}) => {
	const t = t0 + c.f / 30;
	const st = stormK(t);
	const H = towerH(t);
	const hk = hugeK(t);
	const windCol = st > 0.3 ? '#e07a7a' : '#ffffff';
	return (
		<group>
			<InkLights focus={L.focus ?? [0, 2, 0]} area={L.area ?? 8} sun={[0.5 * (L.area ?? 8), 1.2 * (L.area ?? 8), 0.8 * (L.area ?? 8)]} bg="#dfeaf0" sunI={lerp(1.2, 0.35, st)} />
			<SkyDome storm={st} />
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[4000, 4000]} c={mixC('#a9d36b', '#7d9a5a', st)} rep={[300, 300]} />
			{/* a dirt path to the farmhouse */}
			<ITube pts={[[-1, 0.02, 2], [-4, 0.02, -1], [-8, 0.02, -4], [-10, 0.02, -5]]} rad={0.5} sc={[1, 0.04, 1]} c="#d9c39a" ol={0} />
			<House p={[-11, 0, -8]} ry={0.5} lit={t > T.home ? ease(k01(t, T.home, T.home + 0.5)) : 0} />
			<Tree p={[-5.5, 0, -5]} />
			<Tree p={[6.5, 0, -7]} s={1.2} />
			<Tree p={[-15, 0, 3]} s={1.1} />
			<Tree p={[11, 0, 3]} s={0.9} />
			<Tree p={[3.5, 0, -14]} s={1.3} />
			<Fence t={t} />
			{/* rocks and grass tufts */}
			{Array.from({length: 14}, (_, i) => (
				<ISphere key={i} p={[(hash(i * 2.1) - 0.5) * 30, 0.05, (hash(i * 4.3) - 0.5) * 30 + 2]} sc={[1.4, 0.5, 1]} rad={0.15 + hash(i) * 0.2} c="#b8b4aa" />
			))}
			<BulbPost t={t} />
			<TurbineMain t={t} />
			<Transformer t={t} />
			{t > sec('l17') - 0.5 && <Grid t={t} />}
			<Plane t={t} />
			<LiftDiagram t={t} />
			<Field t={t} />
			{(L.farm || t > T.congrats - 0.5) && FARM.map(([p, ph], i) => <FarmTurbine key={i} p={p} t={t} ph={ph} />)}
			{/* wind: around the rotor while small; near the ground slow + bumpy; at height strong */}
			{hk < 0.2 && (t < sec('l10') || t >= T.tower) && <Wind t={t} c={[0, H, 0]} span={t < T.tower ? 3.2 : 6} y0={H - 1.6} y1={H + 1.6} strength={st > 0.3 ? 2.2 : 1} col={windCol} />}
			{t >= sec('l10') && t < T.tower + 1.5 && <Wind t={t} c={[0, 0, 0]} span={8} y0={0.4} y1={3.2} bumpy={1} strength={0.55} col="#ffffff" n={20} />}
			{st > 0 && <Rain t={t} k={st} c={[0, 0, 0]} r={25} />}
			{st > 0.05 &&
				Array.from({length: 9}, (_, i) => (
					<group key={i} position={[(hash(i * 3.3) - 0.5) * 50, 26 + hash(i) * 6, (hash(i * 7.1) - 0.5) * 40 - 10]}>
						<ISphere rad={4 + hash(i * 2) * 2} c={mixC('#ffffff', '#6a7380', st)} ol={0.15} />
						<ISphere p={[4, -0.5, 1]} rad={3} c={mixC('#ffffff', '#6a7380', st)} ol={0.15} />
					</group>
				))}
			<Bolt t={t} at={T.bolt1} to={STRIKE_TIP} />
			<Bolt t={t} at={T.bolt2} to={STRIKE_TIP} />
			{/* current from the strike goes down the blade cable, the tower, into the ground */}
			{t > T.bolt2 && t < T.bolt2 + 2.2 &&
				Array.from({length: 10}, (_, i) => {
					const u = k01(t, T.bolt2 + i * 0.06, T.bolt2 + 1.4 + i * 0.06);
					if (u <= 0 || u >= 1) return null;
					const hub = headToWorld(t, [0, 0, HUB_Z]);
					const p: V3 = u < 0.35 ? [lerp(STRIKE_TIP[0], hub[0], u / 0.35), lerp(STRIKE_TIP[1], hub[1], u / 0.35), lerp(STRIKE_TIP[2], hub[2], u / 0.35)] : [0.0, lerp(hub[1], -0.3, (u - 0.35) / 0.65), 0.4];
					return <ISphere key={i} p={p} rad={0.09} c="#ffd23f" ol={0.3} />;
				})}
			{/* ground rod where the lightning cable ends */}
			{t > T.cable - 0.3 && t < T.huge && <ICyl p={[0.5, 0.15, 0.45]} rt={0.03} h={0.3} c={flash('#b87333', t, [sec('l16@15')])} />}
			{/* labels */}
			{t > sec('l4@8') && t < sec('l5') && (
				<Billboard p={[0.75, 3.55, 0.45]}>
					<Label id="rpm15" text="15 / min" w={0.42} h={0.11} bg="#ffffff" fg="#e0262a" size={0.7} border="#e0262a" />
				</Billboard>
			)}
			{t > sec('l4@16') && t < sec('l5') && (
				<Billboard p={[0.45, 2.62, -0.45]}>
					<Label id="rpm1000" text="1,000+ / min" w={0.55} h={0.11} bg="#ffffff" fg="#2a3ad8" size={0.7} border="#2a3ad8" />
				</Billboard>
			)}
			{t > T.home && (
				<Billboard p={[-11, 24, -8]}>
					<Label id="home1" text="1 home · 1 day" w={44} h={10} bg="#ffffff" fg="#2a3ad8" size={0.7} border="#2a3ad8" />
				</Billboard>
			)}
			{t > T.six && t < T.two && (
				<Billboard p={[0.9, 3.45, 0.6]}>
					<Label id="heavy" text="heavier + pricier" w={0.6} h={0.11} bg="#ffffff" fg="#e0262a" size={0.6} border="#e0262a" />
				</Billboard>
			)}
		</group>
	);
};
const S = (at: string, L: Look, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={sec(at)} L={L} />});
// camera helpers around the head after it yaws 60 degrees (rotor faces +x/+z)
const SH: Shot[] = [
	// 1. a fan on a pole, the wind pushes it
	S('l1', {focus: [0, 2, 0], area: 6}, [K([1.4, 3.15, 2.4], [0, 2.95, 0.2], 40), K([2.8, 2.3, 6.2], [0, 2.1, 0.3], 40)]),
	// 2. congratulations... but no electricity: the lamp stays dark
	S('l2', {focus: [0.6, 1.5, 0.4], area: 5}, [K([3.4, 2.0, 4.6], [0.6, 1.9, 0.3], 40), K([3.0, 1.8, 3.9], [0.8, 1.6, 0.5], 40)], 'dissolve'),
	// 3. generator: magnets past copper coils
	S('l3', {focus: [0, 3, 0], area: 3}, [K([1.5, 3.25, 0.7], [0, 3.0, -0.2], 40), K([1.2, 3.18, -0.15], [0, 3.0, -0.3], 40, 'l3@11')], 'zoom'),
	S('l3@15', {focus: [0.6, 2, 0.4], area: 5}, [K([2.6, 2.6, 3.4], [0.5, 2.1, 0.2], 40), K([2.8, 2.3, 3.8], [0.6, 1.8, 0.3], 40)], 'dissolve'),
	// 4. problem: slow blades vs a fast generator
	S('l4', {focus: [0, 3, 0], area: 4}, [K([2.2, 3.4, 2.6], [0, 3.0, -0.05], 40), K([2.0, 3.3, 2.2], [0, 3.0, -0.1], 40)], 'dissolve'),
	// 5. gearbox: drops in, three stages, ~100x; the lamp shines
	S('l5', {focus: [0, 3, 0], area: 3}, [K([1.25, 3.25, -0.15], [0, 3.05, -0.25], 40), K([1.1, 3.2, -0.2], [0, 3.05, -0.25], 40, 'l5@13')], 'zoom'),
	S('l5@14', {focus: [0.6, 2, 0.4], area: 5}, [K([3.2, 2.7, 3.2], [0.5, 2.3, 0.2], 40), K([3.4, 2.5, 3.6], [0.6, 2.1, 0.3], 40)], 'dissolve'),
	// 6. flat blades get pushed, like a door (the gate swings)
	S('l6', {focus: [0.5, 1.5, 1.5], area: 6}, [K([2.2, 2.4, 6.4], [0.4, 2.2, 0.8], 40), K([2.6, 1.8, 6.6], [1.0, 1.4, 2.0], 40, 'l6@13')], 'whip'),
	// 7. airplane wing shape + lift
	S('l7', {focus: [0, 3, 0], area: 6}, [K([1.6, 3.7, 4.2], [0.2, 4.2, -2.0], 40), K([2.9, 3.2, 3.6], [0.8, 2.8, 0.9], 40, 'l7@7')], 'dissolve'),
	// 8. tip faster than the middle -> twist
	S('l8', {focus: [0, 3, 0], area: 4}, [K([0.3, 3.0, 3.6], [0, 3.0, 0], 40), K([2.6, 3.3, 1.2], [0, 3.0, 0.3], 40, 'l8@19')], 'zoom'),
	// 9. how many blades
	S('l9', {focus: [0, 3, 0], area: 4}, [K([0.2, 3.1, 4.3], [0, 3.0, 0], 40), K([0.6, 3.0, 4.0], [0, 3.0, 0], 40)], 'dissolve'),
	// 10. near the ground: slow, bumpy wind
	S('l10', {focus: [-2, 2, -2], area: 14}, [K([7.5, 1.8, 10.5], [-1.5, 2.3, -2], 40), K([6.5, 1.5, 9.5], [-1.5, 2.2, -2], 40)], 'whip'),
	// 11. tall tower (crane up with it)
	S('l11', {focus: [0, 6, 0], area: 14}, [K([6, 2.2, 10], [0, 3, 0], 40), K([10, 8, 17], [0, 8, 0], 40, 'l11$')], 'dissolve'),
	// 12. wind changes; vane on top; yaw motors turn the head
	S('l12', {focus: [0, 12, 0], area: 8}, [K([6, 15.5, 8.5], [0, 12, 0], 40), K([3.0, 12.9, 3.2], [0, 11.9, -0.2], 40, 'l12@13'), K([3.6, 12.6, 1.4], [0, 11.8, -0.1], 40)], 'zoom'),
	// 13. storm
	S('l13', {focus: [0, 8, 0], area: 16}, [K([10, 7, 15], [0, 9, 0], 42), K([9, 8, 13], [0, 10, 0], 42)], 'flash'),
	// 14. pitch motors at the blade roots, then the brake
	S('l14', {focus: [0, 12, 0], area: 5}, [K([2.4, 12.5, 2.1], [0.3, 12.0, 0.2], 40), K([2.2, 12.4, 1.8], [0.3, 12.0, 0.2], 40)], 'zoom'),
	S('l14@18', {focus: [0, 12, 0], area: 5}, [K([0.9, 12.6, -1.9], [-0.25, 12.15, -0.15], 40), K([0.7, 12.55, -1.6], [-0.25, 12.15, -0.15], 40)], 'dissolve'),
	// 15. lightning
	S('l15', {focus: [0, 8, 0], area: 16}, [K([12, 6, 17], [0, 10, 0], 44), K([11, 7, 15], [0, 11, 0], 44)], 'whip'),
	// 16. receptors in the tips, cable down to the ground
	S('l16', {focus: [0, 8, 0], area: 12}, [K([STRIKE_TIP[0] + 2.2, STRIKE_TIP[1] + 0.4, STRIKE_TIP[2] + 2.6], STRIKE_TIP, 40), K([STRIKE_TIP[0] + 1.8, STRIKE_TIP[1] + 0.2, STRIKE_TIP[2] + 2.1], STRIKE_TIP, 40)], 'zoom'),
	S('l16@10', {focus: [0, 6, 0], area: 12}, [K([8, 9, 13], [0, 7, 0], 44), K([5, 2.5, 7.5], [0.3, 1.5, 0.4], 42)], 'dissolve'),
	// 17. not ready for the power lines
	S('l17', {focus: [-8, 5, 4], area: 30}, [K([22, 10, 36], [-7, 6, 5], 42), K([20, 9, 33], [-8, 6, 5], 42)], 'whip'),
	// 18. transformer, then into the grid -> the town lights up
	S('l18', {focus: [2, 1, 1], area: 6}, [K([5.2, 2.2, 5.2], [2.0, 0.9, 1.1], 40), K([4.8, 2.0, 4.5], [2.0, 0.9, 1.1], 40)], 'dissolve'),
	S('l18@11', {focus: [-20, 5, 8], area: 40}, [K([10, 9, 26], [-20, 5, 10], 44), K([4, 14, 32], [-40, 4, 14], 44)], 'dissolve'),
	// 19. make it huge (+ the football field)
	S('l19', {focus: [0, 60, 0], area: 260}, [K([14, 9, 22], [0, 10, 0], 42), K([240, 95, 430], [0, 120, 20], 42, 'l19@5'), K([250, 120, 420], [30, 60, 120], 42)], 'dissolve'),
	// 20. one turn = a home for a day (house tiny at the foot)
	S('l20', {focus: [0, 60, 0], area: 260}, [K([-300, 45, -210], [0, 110, 0], 42), K([-260, 40, -180], [0, 110, 0], 42)], 'whip'),
	// 21. congratulations: the wind farm
	S('l21', {focus: [0, 60, 0], area: 400, farm: true}, [K([150, 70, 330], [0, 120, 0], 44), K([330, 160, 620], [0, 110, -100], 46)], 'flash'),
];

const CAPS: Cap[] = [
	{t0: sec('l1'), t1: sec('l1@9'), text: 'a fan on a pole'},
	{t0: sec('l1@9'), t1: sec('l2'), text: 'the wind spins it'},
	{t0: sec('l2'), t1: sec('l2@6'), text: 'a spinning fan!'},
	{t0: sec('l2@6'), t1: sec('l3'), text: 'but no electricity', color: 'red'},
	{t0: sec('l3@3'), t1: sec('l3@8'), text: 'a generator'},
	{t0: sec('l3@8'), t1: sec('l3@15'), text: 'magnets + copper'},
	{t0: sec('l3@15'), t1: sec('l4'), text: 'electricity!'},
	{t0: sec('l4'), t1: sec('l4@8'), text: 'problem', color: 'red'},
	{t0: sec('l4@8'), t1: sec('l4@13'), text: '15 turns a minute', color: 'blue'},
	{t0: sec('l4@13'), t1: sec('l5'), text: 'needs 1,000+', color: 'blue'},
	{t0: sec('l5'), t1: sec('l5@9'), text: 'a gearbox'},
	{t0: sec('l5@9'), t1: sec('l6'), text: '100x faster', color: 'blue', big: true},
	{t0: sec('l6'), t1: sec('l6@9'), text: 'flat blades waste wind', color: 'red'},
	{t0: sec('l6@9'), t1: sec('l7'), text: 'pushed like a door', color: 'red'},
	{t0: sec('l7'), t1: sec('l7@6'), text: 'airplane wings'},
	{t0: sec('l7@6'), t1: sec('l7@13'), text: 'the curve makes lift'},
	{t0: sec('l7@13'), t1: sec('l8'), text: 'faster + stronger'},
	{t0: sec('l8'), t1: sec('l8@15'), text: 'tip moves faster', color: 'red'},
	{t0: sec('l8@15'), t1: sec('l9'), text: 'give it a twist'},
	{t0: sec('l9'), t1: sec('l9@3'), text: 'how many blades?'},
	{t0: sec('l9@3'), t1: sec('l9@11'), text: 'more = heavy + costly', color: 'red'},
	{t0: sec('l9@11'), t1: sec('l9@18'), text: 'two shake', color: 'red'},
	{t0: sec('l9@18'), t1: sec('l10'), text: 'three: balanced', color: 'blue'},
	{t0: sec('l10'), t1: sec('l10@11'), text: 'slow, bumpy wind', color: 'red'},
	{t0: sec('l10@11'), t1: sec('l11'), text: 'trees + buildings', color: 'red'},
	{t0: sec('l11'), t1: sec('l11@7'), text: 'a tall tower'},
	{t0: sec('l11@7'), t1: sec('l12'), text: 'stronger, steadier wind'},
	{t0: sec('l12'), t1: sec('l12@6'), text: 'wind changes direction', color: 'red'},
	{t0: sec('l12@6'), t1: sec('l12@13'), text: 'a wind vane'},
	{t0: sec('l12@13'), t1: sec('l13'), text: 'motors turn the head'},
	{t0: sec('l13'), t1: sec('l13@4'), text: 'a storm', color: 'red'},
	{t0: sec('l13@4'), t1: sec('l14'), text: 'too much wind!', color: 'red'},
	{t0: sec('l14'), t1: sec('l14@9'), text: 'pitch motors'},
	{t0: sec('l14@9'), t1: sec('l14@18'), text: 'twist: wind slips past'},
	{t0: sec('l14@18'), t1: sec('l15'), text: 'a big brake'},
	{t0: sec('l15'), t1: sec('l15@8'), text: 'the tallest thing around'},
	{t0: sec('l15@8'), t1: sec('l16'), text: 'lightning!', color: 'red', big: true},
	{t0: sec('l16'), t1: sec('l16@8'), text: 'metal catchers in the tips'},
	{t0: sec('l16@8'), t1: sec('l17'), text: 'a cable to the ground'},
	{t0: sec('l17'), t1: sec('l18'), text: 'not ready for power lines', color: 'red'},
	{t0: sec('l18'), t1: sec('l18@8'), text: 'a transformer'},
	{t0: sec('l18@8'), t1: sec('l19'), text: 'into the grid'},
	{t0: sec('l19'), t1: sec('l19@4'), text: 'make it huge', big: true},
	{t0: sec('l19@4'), t1: sec('l20'), text: 'blade > football field', color: 'blue'},
	{t0: sec('l20'), t1: sec('l20@10'), text: 'one turn of the blades', color: 'blue'},
	{t0: sec('l20@10'), t1: sec('l21'), text: '= a home for a whole day', color: 'blue'},
	{t0: sec('l21'), t1: sec('l21$') + 1.0, text: 'congratulations!', big: true},
	{t0: sec('l21@1'), t1: sec('l21$') + 1.0, text: 'you built a wind turbine', row: 1},
];

export const WindTurbine: React.FC = () => (
	<InkFrame>
		<Preload models={['lightbulb_01']}>
			<ShotStack shots={SH} tl={tl} real />
		</Preload>
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('turbine/mix.wav')} />
	</InkFrame>
);
