/**
 * "Mpemba's physics" remake: 3D ink world + 2D stickmen (canvas drawn, full face + body acting) standing in it.
 * Voice: the original Mpemba voiceover (public/ep7). One world: Magamba school (Usambara hills, Tanzania, 1963),
 * its cooking classroom with the freezer, and Osborne's lab. 2D props stay in 2D hands (no 2D/3D contact errors).
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {SLook, SPose, SState} from '../../engine/draw/stickman';
import {Arrow, HatchCatcher, ICyl, ILathe, InkLights, IRBox, ISphere, ITorus, ITube, PaintedSky, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow, Label} from '../../engine/low/Kit';
import {Stick} from '../../engine/real/Actors';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/ep7/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const MPEMBAINK_FRAMES = Math.ceil(timings.duration * 30) + 36;
const sec = (a: string) => tl.seconds(a);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const LIME = '#c8f03c';
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const fl = (t: number, at: number, dur = 1.1) => {
	const x = (t - at) / dur;
	if (x < 0 || x > 1) return 0;
	return Math.min(1, x / 0.12, (1 - x) / 0.3);
};
const flash = (base: string, t: number, ats: number[]) => mixC(base, LIME, Math.max(0, ...ats.map((a) => fl(t, a))));
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

// ---------------- people ----------------
const ERASTO: SLook = {shirt: '#f4f4ee', outfit: 'tee', hair: 'short', hairColor: '#141414', hat: 'none', accent: '#2a4f8a', logo: 'MSS'};
const ERASTO_OLD: SLook = {...ERASTO, shirt: '#dfe8f0', logo: undefined};
const KIDS: SLook[] = [
	{shirt: '#e0b23a', outfit: 'tee', hair: 'bun', hairColor: '#141414', hat: 'none', accent: '#8a5a24'},
	{shirt: '#4a7ae0', outfit: 'tee', hair: 'short', hairColor: '#141414', hat: 'none', accent: '#2a3a6a', pattern: 'stripes'},
	{shirt: '#e0524a', outfit: 'tee', hair: 'curly', hairColor: '#141414', hat: 'none', accent: '#8a2a24'},
	{shirt: '#5aa85a', outfit: 'tee', hair: 'bun', hairColor: '#141414', hat: 'none', accent: '#2a6a3a', pattern: 'dots'},
];
const TEACHER: SLook = {shirt: '#6a5642', outfit: 'vest', hair: 'short', hairColor: '#2a2a2a', hat: 'none', glasses: true, mustache: true};
const OSBORNE: SLook = {shirt: '#f6f6f2', outfit: 'tee', hair: 'short', hairColor: '#b89a5a', hat: 'none', glasses: true, accent: '#2a4f8a', logo: 'LAB'};
const SCI: SLook[] = [
	{shirt: '#f6f6f2', outfit: 'tee', hair: 'curly', hairColor: '#5a3a1a', hat: 'none', glasses: true, logo: 'LAB', accent: '#4a7ae0'},
	{shirt: '#f6f6f2', outfit: 'tee', hair: 'bun', hairColor: '#141414', hat: 'none', logo: 'LAB', accent: '#e0524a'},
];
const KID_H = 1.75;
const ADULT_H = 2.3;
/** smooth pose changes: list of [time, pose] */
const poses = (t: number, list: [number, SPose][]): Pick<SState, 'pose' | 'poseFrom' | 'poseT'> => {
	let i = 0;
	while (i + 1 < list.length && t >= list[i + 1][0]) i++;
	const [t0, p] = list[i];
	const from = i > 0 ? list[i - 1][1] : p;
	return {pose: p, poseFrom: from, poseT: k01(t, t0, t0 + 0.3)};
};
const CUP_POSE: SPose = {l: [196, 1000], r: [400, 780]};
const CUP_OUT: SPose = {l: [196, 1000], r: [560, 760]};
const STIR: SPose = {l: [300, 900], r: [440, 880]};
/** a stickman that can walk between two points (2D drawing, 3D position) */
const P: React.FC<{look: SLook; at: V3; to?: V3; walk?: [number, number]; t: number; s: SState; h?: number; seed: number}> = ({look, at, to, walk, t, s, h = KID_H, seed}) => {
	let pos = at;
	let st = s;
	if (to && walk) {
		const k = k01(t, walk[0], walk[1]);
		pos = [lerp(at[0], to[0], ease(k)), 0, lerp(at[2], to[2], ease(k))];
		if (k > 0 && k < 1) st = {...s, walk: t * 9, face: Math.sign(to[0] - at[0]) * 0.8};
	}
	return <Stick look={look} position={pos} height={h} seed={seed} state={st} />;
};

// ---------------- the school (1963, Usambara hills) ----------------
const ROOM = {x0: -4, x1: 4, z0: -3, z1: 3, h: 3};
const TABLE_H = 0.72;
const TA: V3 = [0.1, 0, -0.6];
const BOARD: V3 = [-1.2, 1.6, -2.96];
const FRZ: V3 = [3.0, 0, -2.55];
const TEACH_X = -2.45;
const CHALK_X0 = -1.92;
const plain = (key: string, col: string, dots = 0.03) =>
	tex(`mi-${key}`, 128, 128, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 80; i++) {
			c.fillStyle = `rgba(0,0,0,${dots * (0.5 + hash(i * 3.3))})`;
			c.fillRect(hash(i) * W, hash(i * 7.7) * H, 2, 2);
		}
	});
const planks = () =>
	tex('mi-planks', 256, 256, (c, W, H) => {
		c.fillStyle = '#c99a62';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = 'rgba(90,55,25,0.35)';
		c.lineWidth = 3;
		for (let y = 0; y <= H; y += 32) {
			c.beginPath();
			c.moveTo(0, y);
			c.lineTo(W, y);
			c.stroke();
		}
	});
const tin = () =>
	tex('mi-tin', 256, 256, (c, W, H) => {
		c.fillStyle = '#a7adb3';
		c.fillRect(0, 0, W, H);
		for (let x = 0; x < W; x += 16) {
			c.fillStyle = 'rgba(255,255,255,0.35)';
			c.fillRect(x, 0, 4, H);
			c.fillStyle = 'rgba(0,0,0,0.12)';
			c.fillRect(x + 8, 0, 4, H);
		}
		for (let i = 0; i < 12; i++) {
			c.fillStyle = 'rgba(150,80,40,0.25)';
			c.fillRect(hash(i) * W, hash(i * 3) * H, 18, 8);
		}
	});
const Acacia: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<ITube pts={[[0, 0, 0], [0.1, 1.2, 0], [0.5, 2.3, 0.1]]} rad={0.13} c="#7a5030" ol={0.25} />
		<ITube pts={[[0.08, 1.1, 0], [-0.4, 2.0, 0.0]]} rad={0.08} c="#7a5030" ol={0.25} />
		<ISphere p={[0.1, 2.5, 0]} sc={[2.4, 0.45, 1.8]} rad={1} c="#7cae4a" />
		<ISphere p={[0.7, 2.75, 0.2]} sc={[1.3, 0.3, 1.1]} rad={1} c="#8ac05a" />
	</group>
);
const Outside: React.FC = () => (
	<group>
		<PaintedSky p={[0, 10, -80]} w={260} h={70} />
		<group rotation={[0, Math.PI / 2, 0]}>
			<PaintedSky p={[0, 10, -80]} w={260} h={70} />
		</group>
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[300, 300]} c="#ffffff" map={plain('grass', '#9cc867', 0.04)} />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, 0.004, 6]} size={[16, 9]} c="#ffffff" map={plain('yard', '#d9b98a', 0.05)} />
		{/* Usambara hills */}
		{[[-30, -55, 18], [5, -60, 22], [35, -50, 16], [-60, -10, 20], [-55, 25, 16]].map(([x, z, r], i) => (
			<ISphere key={i} p={[x, -r * 0.55, z]} sc={[1.6, 1, 1]} rad={r} c={i % 2 ? '#6fa04a' : '#7aae55'} ol={0.12} />
		))}
		{[[-8, -10], [9, -9], [-12, 4], [13, -3], [-11, 10], [-16, -4], [16, 4]].map(([x, z], i) => (
			<Acacia key={i} p={[x, 0, z]} s={0.9 + hash(i) * 0.5} />
		))}
	</group>
);
const Wall: React.FC<{p: V3; r?: V3; s: [number, number]; c?: string}> = ({p, r, s, c = '#efe6d2'}) => <HatchCatcher p={p} r={r} size={s} c="#ffffff" map={plain(`wall${c}`, c, 0.025)} />;
const BoardText = (t: number): string[] => {
	if (t < sec('l11') || t > sec('l23')) return ['ICE CREAM  (Form 3)', '1. Boil milk + sugar', '2. LET IT COOL DOWN!', '3. Then into the freezer'];
	return ['PHYSICS  (Form 6)', 'Heat & temperature', 'Q = m c ΔT', 'Guest: Dr. D. Osborne'];
};
const Classroom: React.FC<{t: number; ext?: boolean}> = ({t, ext}) => {
	const lines = BoardText(t);
	const chalk = t > sec('l23') ? 1 : k01(t, sec('l8@9'), sec('l8@12') + 0.3);
	const physicsQ = (t > sec('l8@9') && t < sec('l11')) || t > sec('l23');
	const quantum = t > sec('l23@6');
	return (
		<group>
			{/* floor inside */}
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, 0.006, 0]} size={[8, 6]} c="#ffffff" map={plain('floor', '#b9805a', 0.05)} />
			{/* back wall + chalkboard */}
			<Wall p={[0, 1.5, ROOM.z0]} s={[8, 3]} />
			<IRBox p={[0, 0.5, ROOM.z0 + 0.02]} s={[8, 1.0, 0.03]} rad={0.005} c="#7fb3a8" paint={false} edges={false} ol={0} />
			<IRBox p={BOARD} s={[2.7, 1.25, 0.05]} rad={0.02} c="#2f5a44" paint={false} />
			<IRBox p={[BOARD[0], BOARD[1] - 0.66, BOARD[2] + 0.05]} s={[2.7, 0.05, 0.08]} rad={0.01} c="#8a5a34" />
			{lines.map((ln, i) => (
				<Label key={`${ln}${i}`} id={`mi-b-${ln}`} text={ln} p={[BOARD[0] + 0.25, BOARD[1] + 0.45 - i * 0.2, BOARD[2] + 0.03]} w={1.9} h={0.17} bg="transparent" fg={i === 2 && t < sec('l11') ? '#ffe680' : '#f2efe6'} size={0.62} font="Montserrat" />
			))}
			{physicsQ &&
				[
					['MPEMBA\'S', 1.25, Math.min(1, chalk * 2)],
					['PHYSICS?', 1.07, Math.max(0, chalk * 2 - 1)],
				].map(([txt, y, k]) =>
					(k as number) > 0.01 ? (
						<group key={txt as string} position={[CHALK_X0 + 0.22 * (k as number), y as number, BOARD[2] + 0.035]} scale={[k as number, 1, 1]}>
							<Label id={`mi-mp-${txt}`} text={txt as string} w={0.44} h={0.17} bg="transparent" fg="#ffffff" size={1} />
						</group>
					) : null,
				)}
			{quantum && <Label id="mi-qu" text="QUANTUM?!" p={[-0.75, 1.16, BOARD[2] + 0.035]} w={0.55} h={0.17} bg="transparent" fg="#ffd23f" size={0.9} />}
			{/* wall clock (spins during the time-lapse) */}
			<group position={[1.4, 2.4, ROOM.z0 + 0.03]}>
				<ICyl r={[Math.PI / 2, 0, 0]} rt={0.2} h={0.04} c="#ffffff" paint={false} />
				<ITorus R={0.2} t={0.02} c="#5a4a3a" />
				{(() => {
					const spin = t > sec('l5') && t < sec('l6') ? (t - sec('l5')) * 14 : 0;
					return (
						<group position={[0, 0, 0.03]}>
							<IRBox r={[0, 0, -spin]} p={[Math.sin(spin) * 0.07, Math.cos(spin) * 0.07, 0]} s={[0.012, 0.14, 0.006]} rad={0.003} c="#2a2622" edges={false} />
							<IRBox r={[0, 0, -spin / 12 - 1]} p={[Math.sin(spin / 12 + 1) * 0.045, Math.cos(spin / 12 + 1) * 0.045, 0.004]} s={[0.016, 0.09, 0.006]} rad={0.003} c="#2a2622" edges={false} />
						</group>
					);
				})()}
			</group>
			{/* left wall with two windows looking at the hills */}
			<Wall p={[ROOM.x0, 0.5, 0]} r={[0, Math.PI / 2, 0]} s={[6, 1]} />
			<Wall p={[ROOM.x0, 2.6, 0]} r={[0, Math.PI / 2, 0]} s={[6, 0.8]} />
			<Wall p={[ROOM.x0, 1.6, 0]} r={[0, Math.PI / 2, 0]} s={[1.6, 1.2]} />
			<Wall p={[ROOM.x0, 1.6, -2.7]} r={[0, Math.PI / 2, 0]} s={[0.6, 1.2]} />
			<Wall p={[ROOM.x0, 1.6, 2.7]} r={[0, Math.PI / 2, 0]} s={[0.6, 1.2]} />
			{[-1.6, 1.6].map((z) => (
				<group key={z}>
					<IRBox p={[ROOM.x0 + 0.04, 1.0, z]} s={[0.12, 0.05, 1.7]} rad={0.01} c="#5a8a6a" paint={false} />
					<IRBox p={[ROOM.x0 + 0.02, 1.6, z]} s={[0.04, 1.2, 0.04]} rad={0.005} c="#5a8a6a" paint={false} />
					<IRBox p={[ROOM.x0 + 0.02, 1.6, z]} s={[0.04, 0.04, 1.6]} rad={0.005} c="#5a8a6a" paint={false} />
				</group>
			))}
			{/* right wall with the door */}
			<Wall p={[ROOM.x1, 1.5, -1.2]} r={[0, -Math.PI / 2, 0]} s={[3.6, 3]} />
			<Wall p={[ROOM.x1, 1.5, 2.3]} r={[0, -Math.PI / 2, 0]} s={[1.4, 3]} />
			<Wall p={[ROOM.x1, 2.55, 1.1]} r={[0, -Math.PI / 2, 0]} s={[1.0, 0.9]} />
			<group position={[ROOM.x1, 0, 0.6]} rotation={[0, -1.3, 0]}>
				<IRBox p={[0.0, 1.05, 0.5]} s={[0.05, 2.1, 1.0]} rad={0.01} c="#8a5a34" />
			</group>
			{/* front wall + tin roof: only seen from outside */}
			{ext && (
				<group>
					<Wall p={[-2.8, 1.5, ROOM.z1]} s={[2.4, 3]} c="#f2e4c4" />
					<Wall p={[2.8, 1.5, ROOM.z1]} s={[2.4, 3]} c="#f2e4c4" />
					<Wall p={[0, 0.5, ROOM.z1]} s={[3.2, 1]} c="#f2e4c4" />
					<Wall p={[0, 2.6, ROOM.z1]} s={[3.2, 0.8]} c="#f2e4c4" />
					<IRBox p={[0, 0.25, ROOM.z1 + 0.01]} s={[8, 0.5, 0.03]} rad={0.005} c="#c4553e" paint={false} edges={false} />
					<IRBox p={[0, 1.0, ROOM.z1 + 0.06]} s={[3.3, 0.05, 0.12]} rad={0.01} c="#5a8a6a" paint={false} />
					{[-0.8, 0.8].map((x) => (
						<IRBox key={x} p={[x, 1.6, ROOM.z1 + 0.02]} s={[0.04, 1.2, 0.04]} rad={0.005} c="#5a8a6a" paint={false} />
					))}
					{[-1, 1].map((sd) => (
						<group key={sd} position={[0, 3.45, sd * 1.6]} rotation={[sd * 0.3, 0, 0]}>
							<mesh castShadow>
								<boxGeometry args={[8.6, 0.04, 3.5]} />
								<meshLambertMaterial map={tin()} />
							</mesh>
						</group>
					))}
					<IRBox p={[0, 3.0, ROOM.z1]} s={[8.2, 0.08, 0.08]} rad={0.01} c="#8a5a34" />
					{/* school sign */}
					<group position={[2.2, 0, 5.2]}>
						{[-0.7, 0.7].map((x) => (
							<ICyl key={x} p={[x, 0.7, 0]} rt={0.04} h={1.4} c="#8a5a34" />
						))}
						<IRBox p={[0, 1.3, 0]} s={[1.8, 0.45, 0.05]} rad={0.02} c="#2a4f8a" />
						<Label id="mi-sign" text="MAGAMBA SECONDARY SCHOOL" p={[0, 1.3, 0.03]} w={1.7} h={0.3} bg="transparent" fg="#ffffff" size={0.55} />
					</group>
				</group>
			)}
			{/* ceiling: planks, beams and two hanging bulbs */}
			<mesh position={[0, ROOM.h, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[8, 6]} />
				<meshLambertMaterial map={planks()} side={THREE.DoubleSide} />
			</mesh>
			{[-2, 0, 2].map((x) => (
				<IRBox key={x} p={[x, ROOM.h - 0.08, 0]} s={[0.14, 0.16, 6]} rad={0.01} c="#8a5a34" shadow={false} />
			))}
			{[-1.0, 1.8].map((x) => (
				<group key={x} position={[x, 0, -0.6]}>
					<ITube pts={[[0, ROOM.h, 0], [0, 2.55, 0]]} rad={0.008} c="#2a2622" ol={0} />
					<ILathe p={[0, 2.42, 0]} pts={[[0.0, 0.13], [0.03, 0.13], [0.16, 0.0], [0.155, 0.0]]} c="#3a5a4a" double paint={false} shadow={false} />
					<ISphere p={[0, 2.43, 0]} rad={0.045} c="#fff6d8" emissive="#fff0b0" ei={0.8} ol={0.2} paint={false} />
					<Glow p={[0, 2.38, 0]} s={0.45} c="#fff0c0" o={0.45} />
				</group>
			))}
			{/* tables, bowls, a charcoal stove */}
			<Table p={TA} t={t} bowls />
			{t < sec('l11') && <group position={[1.7, 0, -2.6]}>
				<ILathe pts={[[0, 0], [0.2, 0], [0.24, 0.3], [0.2, 0.34], [0.0, 0.34]]} c="#3a3f46" />
				<Glow p={[0, 0.3, 0.1]} s={0.3} c="#ff8a3a" o={0.5} />
				<ILathe p={[0, 0.34, 0]} pts={[[0, 0], [0.16, 0], [0.18, 0.18], [0.19, 0.2], [0.17, 0.2]]} c="#d8d2c6" double paint={false} />
				<Steam p={[0, 0.56, 0]} t={t} />
			</group>}
			{/* shelf with jars on the back wall */}
			<IRBox p={[2.5, 1.9, ROOM.z0 + 0.15]} s={[1.6, 0.04, 0.3]} rad={0.01} c="#8a5a34" />
			{[0, 1, 2, 3, 4].map((i) => (
				<ILathe key={i} p={[1.9 + i * 0.3, 1.92, ROOM.z0 + 0.15]} pts={[[0, 0], [0.07, 0], [0.07, 0.18], [0.05, 0.22], [0, 0.22]]} c={['#e8d8a8', '#f3e6c8', '#d8b878', '#efe3c2', '#c8a060'][i]} paint={false} />
			))}
		</group>
	);
};
const Steam: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => (
	<group position={p} scale={s}>
		{[0, 1, 2].map((i) => {
			const u = ((t * 0.45 + i / 3) % 1 + 1) % 1;
			return <ISphere key={i} p={[Math.sin(t * 2 + i) * 0.04, u * 0.5, 0]} rad={0.05 * (0.5 + u) * (1 - u * 0.6)} c="#ffffff" ol={0.25} paint={false} />;
		})}
	</group>
);
const Table: React.FC<{p: V3; t: number; bowls?: boolean}> = ({p, t, bowls}) => (
	<group position={p}>
		<mesh position={[0, TABLE_H - 0.025, 0]} castShadow receiveShadow>
			<boxGeometry args={[2.2, 0.05, 0.8]} />
			<meshLambertMaterial map={planks()} />
		</mesh>
		<IRBox p={[0, TABLE_H - 0.025, 0]} s={[2.2, 0.05, 0.8]} rad={0.01} c="#c99a62" />
		{[-1.02, 1.02].map((x) => [-0.34, 0.34].map((z) => <IRBox key={`${x}${z}`} p={[x, (TABLE_H - 0.05) / 2, z]} s={[0.06, TABLE_H - 0.05, 0.06]} rad={0.01} c="#8a5a34" />))}
		{bowls &&
			[-0.75, 0, 0.75].map((x, i) => (
				<group key={x} position={[x, TABLE_H, -0.27]}>
					<ILathe pts={[[0, 0], [0.1, 0], [0.16, 0.09], [0.165, 0.1], [0.155, 0.1]]} c="#e8eef4" double paint={false} />
					<ICyl p={[0, 0.075, 0]} rt={0.135} h={0.004} c="#f3e6c8" ol={0} edges={false} />
					{t < sec('l4') && <ITorus p={[0, 0.079, 0]} r={[Math.PI / 2, 0, t * 4 + i]} R={0.07} t={0.004} arc={4.2} c="#e8d8b0" ol={0} />}
					{t >= sec('l4') && <ITube pts={[[-0.03, 0.06, 0.02], [0.08, 0.1, 0.05], [0.2, 0.15, 0.08]]} rad={0.008} c="#9aa2aa" ol={0.2} />}
				</group>
			))}
	</group>
);

// ---------------- the freezer (1960s upright, hollow so we can see inside) ----------------
const FW = 0.82;
const FH = 1.62;
const FD = 0.66;
const SHELVES = [0.42, 0.82, 1.22];
const SLOTS = [-0.28, -0.14, 0, 0.14, 0.28];
const ERASTO_SLOT: [number, number] = [2, 4]; // top shelf, right-most
type CupFill = 'liquid' | 'hot' | 'ice';
const Cup3: React.FC<{p: V3; fill: CupFill; t: number; s?: number}> = ({p, fill, t, s = 1}) => (
	<group position={p} scale={s}>
		<ILathe pts={[[0, 0], [0.042, 0], [0.05, 0.11], [0.053, 0.114], [0.047, 0.114]]} c={fill === 'ice' ? '#e8f4fa' : '#c9ced4'} double paint={false} />
		<ICyl p={[0, 0.095, 0]} rt={0.047} h={0.004} c={fill === 'ice' ? '#ffffff' : '#f3e6c8'} ol={0} edges={false} />
		{fill === 'ice' && [0, 1, 2, 3].map((i) => <IRBox key={i} p={[Math.cos(i * 1.6) * 0.03, 0.105, Math.sin(i * 1.6) * 0.03]} r={[0.4, i, 0.3]} s={[0.012, 0.025, 0.012]} rad={0.002} c="#cfe8f6" edges={false} ol={0.2} paint={false} />)}
		{fill === 'hot' && <Steam p={[0, 0.13, 0]} t={t} s={0.5} />}
	</group>
);
const Freezer: React.FC<{p: V3; open: number; t: number; erasto?: 'none' | 'hot' | 'ice'; slideIn?: number; frozen?: number; label?: string; children?: React.ReactNode; cups?: boolean; placed?: number[]}> = ({p, open, t, erasto = 'none', slideIn = 1, frozen = 0, label, children, cups = true, placed = []}) => {
	const W = '#f4f1e8';
	return (
		<group position={p}>
			{/* hollow body */}
			<IRBox p={[0, FH / 2, -FD / 2 + 0.02]} s={[FW, FH, 0.04]} rad={0.02} c={W} paint={false} />
			<IRBox p={[-FW / 2 + 0.02, FH / 2, 0]} s={[0.04, FH, FD]} rad={0.02} c={W} paint={false} />
			<IRBox p={[FW / 2 - 0.02, FH / 2, 0]} s={[0.04, FH, FD]} rad={0.02} c={W} paint={false} />
			<IRBox p={[0, FH - 0.04, 0]} s={[FW, 0.08, FD]} rad={0.04} c={W} paint={false} />
			<IRBox p={[0, 0.08, 0]} s={[FW, 0.16, FD]} rad={0.02} c={W} paint={false} />
			<IRBox p={[0, FH / 2, -FD / 2 + 0.045]} s={[FW - 0.08, FH - 0.2, 0.004]} rad={0.002} c="#d9e6ee" paint={false} edges={false} ol={0} />
			{/* frost on the back */}
			{[0, 1, 2, 3, 4, 5].map((i) => <IRBox key={i} p={[-0.3 + i * 0.12, FH - 0.18, -FD / 2 + 0.05]} s={[0.05, 0.03, 0.01]} rad={0.004} c="#ffffff" edges={false} ol={0} paint={false} />)}
			{/* wire shelves */}
			{SHELVES.map((y) => (
				<group key={y}>
					<IRBox p={[0, y - 0.01, 0]} s={[FW - 0.08, 0.012, FD - 0.06]} rad={0.004} c="#c9ced4" paint={false} edges={false} ol={0.2} />
				</group>
			))}
			{cups &&
				SHELVES.map((y, si) =>
					SLOTS.map((x, ci) => {
						const mine = si === ERASTO_SLOT[0] && ci === ERASTO_SLOT[1];
						if (mine) {
							if (erasto === 'none') return null;
							const z = lerp(0.6, 0.02, ease(slideIn));
							return <Cup3 key={`${si}${ci}`} p={[x, y, z]} fill={frozen > 0.5 ? 'ice' : erasto === 'ice' ? 'ice' : 'hot'} t={t} />;
						}
						const late = si === 1 && ci < placed.length ? placed[ci] : -1;
						if (late >= 0 && t < late) return null;
						const zIn = late >= 0 ? lerp(0.35, 0, ease(k01(t, late, late + 0.35))) : 0;
						return <Cup3 key={`${si}${ci}`} p={[x, y, 0.02 + (ci % 2) * 0.03 + zIn]} fill="liquid" t={t} />;
					}),
				)}
			{children}
			{/* door, hinged on the right */}
			<group position={[FW / 2, 0, FD / 2]} rotation={[0, open * 1.95, 0]}>
				<IRBox p={[-FW / 2, FH / 2, 0.04]} s={[FW, FH, 0.08]} rad={0.04} c={W} paint={false} />
				<IRBox p={[-FW + 0.08, FH * 0.62, 0.1]} s={[0.04, 0.28, 0.04]} rad={0.015} c="#c9ced4" />
				<IRBox p={[-FW / 2, FH - 0.2, 0.082]} s={[0.3, 0.06, 0.004]} rad={0.006} c="#c9ced4" edges={false} ol={0.2} paint={false} />
				{label && <Label id={`mi-fl-${label}`} text={label} p={[-FW / 2, FH - 0.2, 0.086]} w={0.28} h={0.05} bg="transparent" fg="#2a3a5a" size={0.7} />}
			</group>
			{/* cold mist when open */}
			{open > 0.3 && [0, 1, 2].map((i) => <ISphere key={i} p={[-0.2 + i * 0.2, 0.3 + Math.sin(t * 2 + i) * 0.05, FD / 2 + 0.15 + ((t * 0.3 + i * 0.3) % 1) * 0.3]} rad={0.09} c="#eef6fa" opacity={0.45} paint={false} />)}
		</group>
	);
};

// ---------------- Osborne's lab (same world, another building) ----------------
const LAB: V3 = [40, 0, 0];
const BENCH_H = 0.92;
const Lab: React.FC<{t: number}> = ({t}) => (
	<group position={LAB}>
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, 0.006, 0]} size={[9, 7]} c="#ffffff" map={plain('labfloor', '#cfd6dc', 0.03)} />
		<Wall p={[4.5, 1.6, 0]} r={[0, -Math.PI / 2, 0]} s={[7, 3.2]} c="#e8eef0" />
		<mesh position={[0, 3.2, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
			<planeGeometry args={[9, 7.5]} />
			<meshLambertMaterial map={plain('labceil', '#f2f4f5', 0.02)} side={THREE.DoubleSide} />
		</mesh>
		{[-1.2, 1.2].map((x) => (
			<group key={x} position={[x, 3.12, -1.2]}>
				<IRBox s={[1.3, 0.06, 0.18]} rad={0.02} c="#ffffff" paint={false} shadow={false} />
				<IRBox p={[0, -0.04, 0]} s={[1.2, 0.03, 0.1]} rad={0.012} c="#fffbe8" emissive="#fff8d8" ei={0.7} paint={false} edges={false} />
			</group>
		))}
		<Wall p={[0, 1.6, -3]} s={[9, 3.2]} c="#e8eef0" />
		<Wall p={[-4.5, 1.6, 0]} r={[0, Math.PI / 2, 0]} s={[7, 3.2]} c="#e8eef0" />
		{/* window */}
		<IRBox p={[-1.6, 1.9, -2.97]} s={[1.6, 1.1, 0.04]} rad={0.01} c="#9fd0f0" paint={false} />
		<IRBox p={[-1.6, 1.9, -2.94]} s={[0.04, 1.1, 0.03]} rad={0.005} c="#ffffff" paint={false} />
		<IRBox p={[-1.6, 1.9, -2.94]} s={[1.6, 0.04, 0.03]} rad={0.005} c="#ffffff" paint={false} />
		{/* shelves with glassware */}
		{[1.4, 2.0].map((y) => (
			<IRBox key={y} p={[1.4, y, -2.82]} s={[2.4, 0.04, 0.3]} rad={0.01} c="#8a5a34" />
		))}
		{Array.from({length: 10}, (_, i) => (
			<ILathe key={i} p={[0.4 + (i % 5) * 0.5, i < 5 ? 1.42 : 2.02, -2.82]} pts={i % 2 ? [[0, 0], [0.08, 0], [0.08, 0.2], [0.03, 0.3], [0.03, 0.34], [0, 0.34]] : [[0, 0], [0.07, 0], [0.07, 0.22], [0.075, 0.23], [0, 0.23]]} c={['#9fd0f0', '#f0b0b0', '#b0f0c0', '#e8eef4', '#f3e6a8'][i % 5]} ghost={0.55} />
		))}
		{/* periodic-table poster */}
		<IRBox p={[-3.3, 1.9, -2.97]} s={[1.0, 0.7, 0.02]} rad={0.01} c="#ffffff" paint={false} />
		{Array.from({length: 36}, (_, i) => (
			<IRBox key={i} p={[-3.72 + (i % 9) * 0.105, 2.1 - Math.floor(i / 9) * 0.12, -2.955]} s={[0.09, 0.1, 0.004]} rad={0.004} c={['#f6b0b0', '#b0d0f6', '#f6e6a0', '#b6e6b0'][i % 4]} edges={false} ol={0} paint={false} />
		))}
		{/* bench */}
		<IRBox p={[0, BENCH_H - 0.03, -1.3]} s={[3.2, 0.06, 0.9]} rad={0.02} c="#3a3f46" paint={false} />
		<IRBox p={[0, (BENCH_H - 0.06) / 2, -1.3]} s={[3.1, BENCH_H - 0.06, 0.8]} rad={0.02} c="#d8dde2" paint={false} />
		{[-1.15, -0.39, 0.39, 1.15].map((x) => (
			<group key={x} position={[x, (BENCH_H - 0.06) / 2 + 0.02, -0.895]}>
				<IRBox s={[0.7, BENCH_H - 0.2, 0.02]} rad={0.01} c="#e8ecef" paint={false} />
				<IRBox p={[x < 0 ? 0.27 : -0.27, 0.22, 0.02]} s={[0.03, 0.14, 0.025]} rad={0.01} c="#8d949c" />
			</group>
		))}
		<IRBox p={[0, 0.04, -0.9]} s={[3.1, 0.08, 0.04]} rad={0.01} c="#3a3f46" paint={false} edges={false} />
		<Freezer p={[2.4, 0, -2.45]} open={t > sec('l14@4') && t < sec('l16') ? 1 : 0} t={t} cups={false} label="LAB" />
	</group>
);
/** big glass beaker with water (+ ice / steam / bubbles / convection) on the bench */
const Beaker: React.FC<{p: V3; t: number; level?: number; ice?: number; steam?: boolean; bubbles?: boolean; swirl?: boolean; therm?: string; label?: string; s?: number}> = ({p, t, level = 0.75, ice = 0, steam, bubbles, swirl, therm, label, s = 1}) => {
	const H = 0.3;
	const R = 0.12;
	const wl = H * level;
	return (
		<group position={p} scale={s}>
			<ILathe pts={[[0, 0.004], [R, 0.004], [R, H], [R + 0.012, H + 0.008], [R - 0.004, H + 0.008]]} c="#e4f2f8" ghost={0.85} edge={80} />
			<ILathe pts={[[0, 0.008], [R - 0.008, 0.008], [R - 0.008, wl], [0, wl]]} c={mixC('#7cc8ee', '#f4fbff', ice)} opacity={0.75} edge={89} />
			{ice > 0.05 && Array.from({length: 10}, (_, i) => <IRBox key={i} p={[Math.cos(i * 2.4) * 0.07 * Math.sqrt(hash(i)), 0.03 + hash(i * 3) * (wl - 0.05), Math.sin(i * 2.4) * 0.07 * Math.sqrt(hash(i))]} r={[i, i * 2, 0]} s={[0.03 * ice, 0.03 * ice, 0.03 * ice]} rad={0.004} c="#ffffff" edges={false} ol={0.2} paint={false} />)}
			{steam && <Steam p={[0, H + 0.02, 0]} t={t} s={1.3} />}
			{bubbles &&
				Array.from({length: 8}, (_, i) => {
					const u = ((t * 0.5 + hash(i * 3.1)) % 1 + 1) % 1;
					return <ISphere key={i} p={[(hash(i) - 0.5) * 0.15, 0.02 + u * (wl - 0.03), (hash(i * 7) - 0.5) * 0.1]} rad={0.008 + hash(i * 2) * 0.006} c="#ffffff" ol={0.3} paint={false} />;
				})}
			{swirl &&
				[-1, 1].map((sd) => {
					const pts: V3[] = Array.from({length: 13}, (_, k) => {
						const a = (k / 12) * Math.PI * 2 + t * 2 * sd;
						return [sd * 0.05 + Math.cos(a) * 0.035, wl / 2 + Math.sin(a) * wl * 0.32, 0.02];
					});
					return <ITube key={sd} pts={pts} rad={0.005} c="#e0524a" ol={0} />;
				})}
			{therm && (
				<group>
					<ICyl p={[0.06, H * 0.6, 0.0]} r={[0, 0, -0.15]} rt={0.008} h={H * 1.1} c="#ffffff" ghost={0.6} />
					<ICyl p={[0.055, H * 0.25, 0.0]} r={[0, 0, -0.15]} rt={0.005} h={H * 0.4} c="#e0262a" edges={false} />
					<Label id={`mi-th-${therm}`} text={therm} p={[0.0, H + 0.12, 0.13]} w={0.26} h={0.07} bg="#ffffff" fg={therm.includes('9') ? '#e0262a' : '#2a3ad8'} size={0.8} border="#2a2622" />
				</group>
			)}
			{label && <Label id={`mi-bl-${label}`} text={label} p={[0, -0.06, R + 0.02]} w={0.3} h={0.06} bg="transparent" fg="#2a2622" size={0.8} />}
		</group>
	);
};
const Paper: React.FC<{t: number}> = ({t}) => {
	const k = ease(k01(t, sec('l16@6') - 0.4, sec('l16@6') + 0.2));
	if (k <= 0) return null;
	return (
		<group position={[LAB[0] - 0.1, BENCH_H + 0.004 + (1 - k) * 0.4, -1.15]} rotation={[-Math.PI / 2 + 0.0, 0, 0.08]}>
			<IRBox s={[0.42, 0.56, 0.004]} rad={0.004} c="#fbf8ef" paint={false} />
			<Label id="mi-pj" text="PHYSICS EDUCATION · 1969" p={[0, 0.23, 0.004]} w={0.38} h={0.04} bg="transparent" fg="#6a6a6a" size={0.75} />
			<Label id="mi-pt" text="Cool?" p={[0, 0.15, 0.004]} w={0.36} h={0.1} bg="transparent" fg="#141414" size={0.9} />
			<Label id="mi-pa" text="E. B. Mpemba & D. G. Osborne" p={[0, 0.07, 0.004]} w={0.4} h={0.05} bg="transparent" fg="#2a3ad8" size={0.75} />
			{Array.from({length: 8}, (_, i) => (
				<IRBox key={i} p={[0, 0.0 - i * 0.04, 0.004]} s={[0.34 - (i % 3) * 0.05, 0.008, 0.001]} rad={0.002} c="#9a9384" edges={false} ol={0} paint={false} />
			))}
		</group>
	);
};
const QMark: React.FC<{p: V3; t: number; at: number; s?: number; c?: string}> = ({p, t, at, s = 1, c = '#ffd23f'}) => {
	const k = ease(k01(t, at, at + 0.35));
	if (k <= 0) return null;
	return (
		<group position={[p[0], p[1] + Math.sin(t * 3) * 0.03, p[2]]} scale={k * s}>
			<ITube pts={[[-0.1, 0.25, 0], [-0.08, 0.36, 0], [0.04, 0.4, 0], [0.12, 0.3, 0], [0.06, 0.18, 0], [0, 0.1, 0], [0, 0.02, 0]]} rad={0.035} c={c} ol={0.35} />
			<ISphere p={[0, -0.09, 0]} rad={0.04} c={c} />
		</group>
	);
};

// ---------------- the story, per scene ----------------
type Where = 'ext' | 'class' | 'lab';
interface Look {
	where: Where;
}
const T = {
	put: sec('l4@9'),
	slide: sec('l4@11'),
	shut: sec('l5'),
	reopen: sec('l6@1'),
	frozen: sec('l6@3'),
};
const freezerOpen = (t: number) => {
	if (t < sec('l3@1')) return 0;
	if (t < T.shut) return ease(k01(t, sec('l3@1'), sec('l3@1') + 0.5));
	if (t < T.reopen) return 1 - ease(k01(t, T.shut, T.shut + 0.4));
	if (t < sec('l11')) return ease(k01(t, T.reopen, T.reopen + 0.4));
	return 0;
};
const ClassPeople: React.FC<{t: number}> = ({t}) => {
	const young = t < sec('l11') || t > sec('l23');
	const laugh = t > sec('l9') && t < sec('l10');
	const stir = t < sec('l4');
	const sneaky = t > sec('l4') && t < sec('l4@8');
	// Erasto's path: table -> freezer -> teacher -> back
	const eAt: V3 = [TA[0], 0, TA[2] - 0.55];
	const eFrz: V3 = [FRZ[0] - 0.8, 0, FRZ[2] + 0.75];
	const eTeach: V3 = [-1.5, 0, -2.05];
	let ep: V3 = eAt;
	let ewalk: [V3, V3, number, number] | null = null;
	if (t > sec('l4@8') - 0.9 && t < sec('l5')) ewalk = [eAt, eFrz, sec('l4@8') - 0.9, sec('l4@8') + 0.1];
	else if (t >= sec('l5') && t < sec('l7')) ep = eFrz;
	else if (t >= sec('l7') && t < sec('l10')) ewalk = [eFrz, eTeach, sec('l7') - 0.3, sec('l7@3') + 0.2];
	else if (t >= sec('l10') && t < sec('l11')) ep = eTeach;
	else if (t > sec('l23')) ep = eTeach;
	if (ewalk) ep = ewalk[0];
	const eCup: SState['cup'] = t < T.put ? 'hot' : 'ice';
	const hasCup = (t > sec('l4@7') && t < T.put + 0.15) || (t > sec('l6@6') && t < sec('l11')) || t > sec('l23');
	const ePose = poses(t, [
		[0, STIR],
		[sec('l4'), 'down'],
		[sec('l4@7'), CUP_POSE],
		[sec('l4@9'), CUP_OUT],
		[T.put + 0.2, 'down'],
		[sec('l6@6'), CUP_POSE],
		[sec('l8'), CUP_OUT],
		[sec('l9'), CUP_POSE],
	]);
	const eState: SState = {
		...ePose,
		held: hasCup ? 'cup' : stir ? 'spoon' : 'none',
		cup: eCup,
		eyes: sneaky ? 'side' : t > sec('l6@3') && t < sec('l7') ? 'wide' : (t > sec('l9') && t < sec('l10')) || t > sec('l23') ? 'lidded' : 'dot',
		mouth: t > sec('l6@3') && t < sec('l7') ? 'o' : t > sec('l7') && t < sec('l8') ? 'smile' : t > sec('l9') && t < sec('l10') ? 'frown' : t > sec('l10') ? 'smirk' : 'flat',
		brows: t > sec('l23') ? 0 : t > sec('l10') ? 0.6 : t > sec('l9') ? -0.5 : 0,
		browCock: t > sec('l23') ? 1 : 0,
		browUp: t > sec('l6@3') && t < sec('l7') ? 1 : 0,
		face: sneaky ? (Math.sin((t - sec('l4')) * 5) > 0 ? -0.8 : 0.8) : t > sec('l7') && t < sec('l10') ? -0.6 : 0,
		talk: t > sec('l7') && t < sec('l7$'),
		act: stir ? 'stir' : t > sec('l7') && t < sec('l8') ? 'explain' : undefined,
		still: hasCup,
	};
	if (t > sec('l4@8') + 0.2 && t < T.put + 0.6) eState.face = 0.9;
	if (t > sec('l6@3') && t < sec('l7')) eState.bounce = Math.max(0, Math.sin((t - sec('l6@3')) * 6)) * 0.25;
	// teacher at the board
	const tPose = poses(t, [
		[0, 'down'],
		[sec('l2'), 'point'],
		[sec('l2$'), 'down'],
		[sec('l8'), 'hips'],
		[sec('l8@8'), {l: [196, 1000], r: [600, 470]}],
		[sec('l8@12') + 0.4, 'shrug'],
		[sec('l9'), 'hips'],
	]);
	const writing = t > sec('l8@8') && t < sec('l8@12') + 0.4;
	if (writing && t > sec('l8@9')) {
		const ch = k01(t, sec('l8@9'), sec('l8@12') + 0.3);
		const line = ch < 0.5 ? 0 : 1;
		const u = line ? ch * 2 - 1 : ch * 2;
		tPose.pose = {l: [196, 1000], r: [600 + u * 270, line ? 820 : 700]};
		tPose.poseFrom = undefined;
	}
	const tTalk = (t > sec('l2') && t < sec('l2$')) || (t > sec('l8') && t < sec('l8$'));
	const tState: SState = {
		...tPose,
		act: tTalk && !writing && !(t > sec('l2@4') && t < sec('l2@12')) && !(t > sec('l8@12') && t < sec('l9')) ? 'explain' : undefined,
		held: writing ? 'pen' : 'none',
		eyes: t > sec('l8') && t < sec('l9') ? 'lidded' : 'dot',
		mouth: t > sec('l8') && t < sec('l9') ? 'frown' : (t > sec('l9') && t < sec('l10')) || t > sec('l23') ? 'smirk' : 'smile',
		brows: t > sec('l8') && t < sec('l9') ? 0.5 : 0,
		browCock: t > sec('l23') ? 1 : 0,
		talk: (t > sec('l2') && t < sec('l2$')) || (t > sec('l8') && t < sec('l8$')),
		tilt: t > sec('l8@4') && t < sec('l8@7') ? Math.sin(t * 9) * 0.12 : 0,
		face: writing ? 0.8 : t > sec('l2@14') && t < sec('l3') ? 0.9 : t > sec('l7') && t < sec('l8@8') ? 0.6 : 0.25,
	};
	const teacherPos: V3 = [t > sec('l9') && t < sec('l23') ? TEACH_X : lerp(TEACH_X, TEACH_X + 0.22, ease(k01(t, sec('l8@7'), sec('l8@9')))), 0, -2.4];
	return (
		<group>
			{young ? (
				<>
					<P look={TEACHER} at={teacherPos} t={t} h={ADULT_H} seed={9} s={tState} />
					{ewalk ? <P look={ERASTO} at={ewalk[0]} to={ewalk[1]} walk={[ewalk[2], ewalk[3]]} t={t} seed={1} s={eState} /> : <P look={ERASTO} at={ep} t={t} seed={1} s={eState} />}
					{/* table A kids */}
					{[[TA[0] - 0.75, 0], [TA[0] + 0.75, 1]].map(([x, i]) => (
						<P key={i} look={KIDS[i]} at={[x, 0, TA[2] - 0.55]} t={t} seed={3 + i} s={{held: stir ? 'spoon' : 'none', act: laugh ? 'laugh' : stir ? 'stir' : undefined, pose: laugh ? 'hips' : 'type', eyes: laugh ? 'happy' : t > sec('l6@3') && t < sec('l7') ? 'wide' : 'dot', mouth: laugh ? 'grin' : stir ? 'flat' : t > sec('l6@3') && t < sec('l7') ? 'o' : 'smile', talk: laugh, bounce: laugh ? Math.abs(Math.sin(t * 9 + i)) * 0.35 : 0, lean: laugh ? Math.sin(t * 9 + i) * 0.05 : 0, face: laugh ? -0.8 : t > sec('l4') && t < sec('l9') ? 0.9 : i ? -0.3 : 0.3}} />
					))}
					{/* other students rush in through the door with their cups, fill the freezer, and leave */}
					{[0, 1].map((i) => {
						const door: V3 = [ROOM.x1 + 0.5, 0, 1.1 + i * 0.3];
						const spot: V3 = [FRZ[0] - 0.3 - i * 0.55, 0, FRZ[2] + 0.72 + i * 0.2];
						const tIn0 = sec('l3@5') - 1.2 + i * 0.3;
						const tIn1 = sec('l3@9') + i * 0.3;
						const tOut0 = sec('l4@2') + i * 0.2;
						const tOut1 = sec('l4@8') + i * 0.2;
						if (t < tIn0 || t > tOut1) return null;
						const leaving = t > tOut0;
						const hold = t < sec('l3@11') + i * 0.2 - 0.05;
						return <P key={i} look={KIDS[2 + i]} at={leaving ? spot : door} to={leaving ? door : spot} walk={leaving ? [tOut0, tOut1] : [tIn0, tIn1]} t={t} seed={5 + i} s={{held: hold ? 'cup' : 'none', cup: 'cold', pose: hold ? (t > sec('l3@9') ? CUP_OUT : CUP_POSE) : 'down', eyes: 'dot', mouth: 'smile', face: -0.5}} />;
					})}
				</>
			) : (
				<>
					{/* years later: physics class; Osborne visits */}
					<P look={OSBORNE} at={[ROOM.x1 + 0.6, 0, 1.1]} to={[1.3, 0, -1.5]} walk={[sec('l11@3'), sec('l11@9')]} t={t} h={ADULT_H} seed={30} s={{...poses(t, [[0, 'down'], [sec('l12'), 'down'], [sec('l13'), 'down']]), act: t > sec('l13') ? 'think' : t > sec('l12') ? 'write' : undefined, held: t > sec('l13') ? 'none' : 'clipboard', eyes: 'dot', mouth: t > sec('l13') ? 'flat' : 'smile', brows: t > sec('l13') ? 0.3 : 0, talk: false, face: t > sec('l11@9') ? -0.8 : -0.6}} />
					<P look={ERASTO_OLD} at={[-0.3, 0, -1.6]} t={t} h={KID_H * 1.08} seed={1} s={{...poses(t, [[0, 'down'], [sec('l12'), 'up'], [sec('l12@2'), 'up']]), act: t > sec('l12@2') && t < sec('l13') ? 'ask' : undefined, eyes: 'dot', mouth: t > sec('l12') ? 'smile' : 'flat', talk: t > sec('l12') && t < sec('l12$'), face: t > sec('l11@8') ? 0.85 : 0.2, brows: t > sec('l12') ? -0.3 : 0}} />
					{[[-1.3, 0], [-2.2, 2]].map(([x, i]) => (
						<P key={i} look={KIDS[i]} at={[x, 0, -1.55]} t={t} h={KID_H * 1.05} seed={11 + i} s={{eyes: 'dot', mouth: t > sec('l12') ? 'smirk' : 'flat', face: t > sec('l11@8') ? 0.9 : 0.3, pose: 'pockets'}} />
					))}
				</>
			)}
		</group>
	);
};
const LabPeople: React.FC<{t: number}> = ({t}) => {
	const L = (x: number, z: number): V3 => [LAB[0] + x, 0, z];
	const explain = t > sec('l17');
	if (!explain) {
		const surprised = t > sec('l15@8');
		return (
			<group>
				<P look={OSBORNE} at={L(1.4, -1.95)} t={t} h={ADULT_H} seed={30} s={{...poses(t, [[0, 'down'], [sec('l14@4'), 'point'], [sec('l15'), 'down'], [sec('l15@8'), 'head'], [sec('l16'), 'down']]), act: t > sec('l15') && t < sec('l15@8') ? 'write' : t > sec('l16@2') ? 'explain' : undefined, talk: t > sec('l16@2') && t < sec('l16@11'), held: t < sec('l15@8') ? 'clipboard' : 'none', eyes: surprised && t < sec('l16') ? 'wide' : 'dot', mouth: surprised && t < sec('l16') ? 'o' : t > sec('l16') ? 'grin' : 'flat', browUp: surprised && t < sec('l16') ? 1 : 0, face: -0.5}} />
				{t > sec('l16') && <P look={ERASTO_OLD} at={L(-0.8, -1.95)} to={L(-0.25, -1.95)} walk={[sec('l16'), sec('l16@3')]} t={t} h={KID_H * 1.08} seed={1} s={{pose: 'present', act: t > sec('l16@12') ? 'clap' : undefined, eyes: 'happy', mouth: 'grin', face: 0.7}} />}
			</group>
		);
	}
	const shrug = t > sec('l21@4');
	return (
		<group>
			<P look={SCI[0]} at={L(-0.8, -2.0)} t={t} h={ADULT_H} seed={41} s={{...poses(t, [[0, 'head'], [sec('l18'), 'point'], [sec('l20'), 'point'], [sec('l21@4'), 'shrug']]), act: t > sec('l18@4') && t < sec('l21@4') ? 'explain' : undefined, eyes: t < sec('l18') ? 'lidded' : 'dot', mouth: t < sec('l18') ? 'wavy' : shrug ? 'frown' : 'smile', talk: t > sec('l18') && t < sec('l20$'), brows: t < sec('l18') ? -0.5 : 0, face: 0.4}} />
			<P look={SCI[1]} at={L(0.8, -2.0)} t={t} h={ADULT_H * 0.96} seed={42} s={{...poses(t, [[0, 'think'], [sec('l20'), 'present'], [sec('l21@4'), 'shrug']]), act: t < sec('l18') ? 'think' : t > sec('l20') && t < sec('l21@4') ? 'explain' : undefined, eyes: 'dot', mouth: shrug ? 'frown' : 'flat', talk: t > sec('l20') && t < sec('l20$'), browCock: t < sec('l20') ? 1 : 0, face: -0.4}} />
		</group>
	);
};
const LabProps: React.FC<{t: number}> = ({t}) => {
	const B = (x: number): V3 => [LAB[0] + x, BENCH_H, -1.2];
	// Osborne's test inside the lab freezer
	if (t < sec('l17')) {
		const hotIce = ease(k01(t, sec('l15@5'), sec('l15@9')));
		const coldIce = ease(k01(t, sec('l15@9') + 0.4, sec('l16@2')));
		return (
			<group>
				<group position={[LAB[0] + 2.4, 0.83, -2.45]}>
					<Beaker p={[-0.16, 0, 0]} t={t} ice={hotIce} steam={hotIce < 0.3} s={0.7} therm={hotIce > 0.9 ? '0°C' : '90°C'} label="HOT" />
					<Beaker p={[0.16, 0, 0]} t={t} ice={coldIce * 0.9} s={0.7} therm={coldIce > 0.9 ? '0°C' : '25°C'} label="COLD" />
				</group>
				<Paper t={t} />
			</group>
		);
	}
	// explanations on the bench
	const evap = t > sec('l18') && t < sec('l20');
	const gas = t > sec('l20') && t < sec('l20@9');
	const swirl = t > sec('l20@9') && t < sec('l21');
	const careful = t > sec('l21');
	const lvl = evap ? lerp(0.75, 0.55, ease(k01(t, sec('l19@2'), sec('l19@14')))) : 0.75;
	const sameIce = careful ? ease(k01(t, sec('l21@4'), sec('l21@9'))) : 0;
	return (
		<group>
			<Beaker p={B(-0.3)} t={t} level={lvl} steam={evap || swirl} swirl={swirl} therm={careful ? (sameIce > 0.9 ? '0°C' : '90°C') : '90°C'} label="HOT" ice={sameIce} s={1.2} />
			<Beaker p={B(0.3)} t={t} bubbles={gas} therm={careful ? (sameIce > 0.9 ? '0°C' : '25°C') : '25°C'} label="COLD" ice={sameIce} s={1.2} />
			{evap && t > sec('l19@8') && <Arrow a={[LAB[0] - 0.49, BENCH_H + 0.3, -1.2]} b={[LAB[0] - 0.49, BENCH_H + 0.2, -1.2]} c="#e0262a" rad={0.01} />}
			{careful && (
				<group position={[LAB[0], BENCH_H, -1.25]}>
					<ICyl p={[0, 0.06, 0]} r={[Math.PI / 2, 0, 0]} rt={0.06} h={0.03} c="#e0b23a" />
					<Label id="mi-sw" text={sameIce > 0.9 ? '42:00' : `${Math.floor(k01(t, sec('l21@4'), sec('l21@9')) * 42)}:00`} p={[0, 0.06, 0.017]} w={0.1} h={0.04} bg="#ffffff" fg="#141414" size={0.8} />
				</group>
			)}
			<QMark p={[LAB[0], 2.25, -1.8]} t={t} at={sec('l17@4')} s={1.5} />
			{t > sec('l22') && <QMark p={[LAB[0], 2.3, -1.8]} t={t} at={sec('l22@2')} s={2} c="#e0524a" />}
		</group>
	);
};
const Scene: React.FC<{c: ShotCtx; t0: number; L: Look}> = ({c, t0, L}) => {
	const t = t0 + c.f / 30;
	const where = L.where;
	const fOpen = freezerOpen(t);
	const slide = ease(k01(t, T.slide - 0.2, T.slide + 0.6));
	const erasto: 'none' | 'hot' | 'ice' = t < T.slide - 0.2 || t > sec('l6@6') ? 'none' : t < T.frozen ? 'hot' : 'ice';
	return (
		<group>
			<InkLights focus={where === 'lab' ? [LAB[0], 1, -1] : [0, 1, 0]} area={where === 'ext' ? 14 : 5} sun={[-6, 9, 5]} bg="#bfe0f4" sunI={1.05} />
			<Outside />
			<Classroom t={t} ext={where === 'ext'} />
			{where !== 'lab' && <Freezer p={FRZ} open={fOpen} t={t} erasto={erasto} slideIn={slide} frozen={t > T.frozen ? 1 : 0} label="KELVIN" placed={[sec('l3@11'), sec('l3@11') + 0.2]} />}
			{where !== 'lab' && <ClassPeople t={t} />}
			{where === 'ext' && (
				<group>
					{[[-3.2, 8.2, 0], [5.6, 8.6, 1]].map(([x, z, i]) => (
						<P key={i} look={KIDS[i]} at={[x, 0, z]} to={[i ? 5.2 : -0.6, 0, i ? 4.4 : 6.2]} walk={[0.2, 4]} t={t} seed={20 + i} s={{eyes: 'dot', mouth: 'smile'}} />
					))}
				</group>
			)}
			{where === 'lab' && (
				<group>
					<Lab t={t} />
					<LabPeople t={t} />
					<LabProps t={t} />
				</group>
			)}
		</group>
	);
};
const S = (at: string | number, L: Look, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, fade: 6, scene: (c) => <Scene c={c} t0={typeof at === 'number' ? at : sec(at)} L={L} />});
const EXT: Look = {where: 'ext'};
const CLS: Look = {where: 'class'};
const LB: Look = {where: 'lab'};
const O = (at: string, L: Look, c: V3, r: number, h: number, a0: number, a1: number, until: string, fov = 42, trans?: Shot['trans']): Shot =>
	S(at, L, orbitKeys(c, r, h, a0, a1, sec(at), sec(until), 2, fov, c[1]), trans);
const X = LAB[0];
const SHOTS: Shot[] = [
	// 1963, Magamba school in the Usambara hills
	S(0, EXT, [K([10, 5, 15], [0, 1.6, 2], 42), K([5.5, 2.6, 10.5], [0, 1.5, 2.5], 40, 'l1@8')]),
	O('l1@8', CLS, [0.1, 1.0, -1.0], 4.1, 2.45, 0.55, 0.15, 'l2', 48, 'zoom'),
	O('l2', CLS, [-1.95, 1.35, -2.4], 4, 2.35, -0.25, 0.15, 'l2@14', 48, 'dissolve'),
	O('l2@14', CLS, [3.0, 1.0, -2.5], 3.9, 2.25, -0.5, -0.3, 'l3', 48, 'whip'),
	O('l3', CLS, [3.0, 1.0, -2.5], 3, 2.05, 0.0, -0.25, 'l3@7', 40, 'zoom'),
	O('l3@7', CLS, [2.4, 1.0, -1.4], 4.1, 2.45, -0.7, -0.35, 'l4', 48, 'whip'),
	O('l4', CLS, [0.1, 1.0, -1.2], 3.7, 2.3, 0.3, -0.1, 'l4@8', 48, 'zoom'),
	O('l4@8', CLS, [2.5, 1.0, -2.0], 3.9, 2.3, -0.55, -0.3, 'l4@11', 48, 'whip'),
	O('l4@11', CLS, [3.1, 1.2, -2.55], 2.3, 1.85, 0.12, -0.08, 'l5', 40, 'zoom'),
	O('l5', CLS, [2.2, 1.5, -2.5], 4.1, 2.35, -0.35, 0.0, 'l6', 48, 'dissolve'),
	O('l6', CLS, [3.1, 1.2, -2.55], 2.3, 1.85, -0.1, 0.1, 'l6@6', 40, 'whip'),
	O('l6@6', CLS, [2.2, 1.1, -1.75], 3.7, 2.2, -0.4, -0.6, 'l7', 48, 'zoom'),
	O('l7', CLS, [0.3, 1.1, -1.9], 4.3, 2.5, 0.3, -0.2, 'l8', 48, 'whip'),
	O('l8', CLS, [-1.9, 1.3, -2.3], 4.1, 2.3, 0.3, 0.0, 'l8@9', 48, 'zoom'),
	O('l9', CLS, [-0.5, 1.0, -1.6], 4.3, 2.5, -0.3, 0.15, 'l10', 48, 'whip'),
	O('l10', CLS, [-1.5, 1.05, -2.05], 3.7, 2.2, -0.45, -0.25, 'l11', 48, 'zoom'),
	// years later: Osborne visits
	O('l11', CLS, [-1.0, 1.15, -1.6], 4.2, 2.4, -0.15, 0.15, 'l11@3', 48, 'dissolve'),
	S('l11@3', CLS, [K([-0.9, 2.3, 2.5], [3.4, 1.0, 0.3], 48), K([-0.6, 2.25, 2.4], [1.9, 1.05, -0.9], 48, 'l12')], 'whip'),
	O('l12', CLS, [0.5, 1.2, -1.6], 4.3, 2.4, 0.15, -0.15, 'l13', 48, 'whip'),
	O('l13', CLS, [1.3, 1.3, -1.5], 3.9, 2.4, 0.45, 0.2, 'l14', 48, 'zoom'),
	// Osborne's lab
	O('l14', LB, [X + 1.2, 1.1, -1.8], 4.3, 2.5, -0.3, 0.15, 'l15', 48, 'flash'),
	O('l15', LB, [X + 2.4, 0.95, -2.45], 1.8, 1.6, 0.1, -0.1, 'l15@8', 38, 'zoom'),
	O('l15@8', LB, [X + 1.4, 1.3, -1.95], 3.9, 2.3, -0.35, -0.1, 'l16', 48, 'whip'),
	O('l16', LB, [X + 0.55, 1.2, -1.9], 4.5, 2.5, 0.2, -0.1, 'l16@9', 48, 'dissolve'),
	O('l16@9', LB, [X - 0.15, 1.25, -1.35], 2.0, 1.95, 0.3, 0.0, 'l17', 44, 'zoom'),
	O('l17', LB, [X, 1.5, -1.7], 4.5, 2.2, -0.25, 0.25, 'l18', 48, 'whip'),
	O('l18', LB, [X - 0.3, 1.3, -1.4], 3.3, 1.85, 0.3, 0.05, 'l20', 40, 'zoom'),
	O('l20', LB, [X, 1.3, -1.4], 3.1, 1.8, -0.3, 0.3, 'l21', 40, 'whip'),
	O('l21', LB, [X, 1.45, -1.6], 4.1, 2.1, 0.2, -0.2, 'l22', 48, 'dissolve'),
	O('l22', LB, [X, 1.5, -1.6], 3.9, 2.35, -0.2, 0.3, 'l23', 48, 'dissolve'),
	// quantum physics?
	O('l23', CLS, [-1.9, 1.3, -2.4], 4, 2.2, -0.2, 0.05, 'l23$', 48, 'flash'),
];
const CAPS: Cap[] = [
	{t0: 0.2, t1: sec('l1@5'), text: '1963', color: 'blue', big: true},
	{t0: sec('l1@5'), t1: sec('l1@8'), text: 'erasto mpemba'},
	{t0: sec('l1@8'), t1: sec('l2'), text: 'making ice cream'},
	{t0: sec('l2@4'), t1: sec('l3'), text: 'let it cool down first'},
	{t0: sec('l3'), t1: sec('l3@6'), text: 'the freezer is almost full', color: 'red'},
	{t0: sec('l4'), t1: sec('l4@8'), text: 'so erasto…'},
	{t0: sec('l4@8'), t1: sec('l5'), text: 'put it in HOT', color: 'red'},
	{t0: sec('l5'), t1: sec('l6'), text: 'something strange…'},
	{t0: sec('l6'), t1: sec('l7'), text: 'the hot one froze first!', color: 'blue'},
	{t0: sec('l8'), t1: sec('l9'), text: '"mpemba\'s physics"', color: 'red'},
	{t0: sec('l9'), t1: sec('l10'), text: 'ha ha ha', color: 'red'},
	{t0: sec('l10'), t1: sec('l11'), text: "he couldn't let it go"},
	{t0: sec('l11'), t1: sec('l11@5'), text: 'years later…'},
	{t0: sec('l11@5'), t1: sec('l12'), text: 'dr. dennis osborne'},
	{t0: sec('l12'), t1: sec('l13'), text: 'the same question'},
	{t0: sec('l13'), t1: sec('l14'), text: "he didn't laugh"},
	{t0: sec('l14'), t1: sec('l15'), text: 'he tried it'},
	{t0: sec('l15'), t1: sec('l16'), text: 'hot froze first, too', color: 'blue'},
	{t0: sec('l16'), t1: sec('l16@12'), text: '1969: "cool?"', color: 'blue'},
	{t0: sec('l16@12'), t1: sec('l17'), text: 'the mpemba effect', big: true},
	{t0: sec('l17'), t1: sec('l18'), text: 'nobody has fully explained it', color: 'red'},
	{t0: sec('l18'), t1: sec('l19@8'), text: 'evaporation?'},
	{t0: sec('l19@8'), t1: sec('l20'), text: 'less water to freeze', color: 'blue'},
	{t0: sec('l20'), t1: sec('l20@9'), text: 'dissolved gases?'},
	{t0: sec('l20@9'), t1: sec('l21'), text: 'how the water moves?'},
	{t0: sec('l21'), t1: sec('l22'), text: 'some find no effect at all', color: 'red'},
	{t0: sec('l22'), t1: sec('l23'), text: 'still an open question'},
	{t0: sec('l23'), t1: sec('l23$') + 1.0, text: 'quantum physics?'},
];
export const MpembaInk: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('mpembaink/mix.wav')} />
	</InkFrame>
);
