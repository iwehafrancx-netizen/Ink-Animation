/**
 * Part 7 (558 - 656 s): Leo knows what Friday brings (imagined: the drone at sunset, lost, Leo going in after it).
 * Training: sprints round the barn, the silo, up and down the yard, the bored chickens. Learning the maze from the
 * round attic window (left at the G, right at the T, through the A, never the 6). Midnight: IShowSpeed climbs down,
 * walks every path slowly, closes a gap in the corn with his long hands, goes back to his pole. Friday on the porch,
 * Grandad's newspaper; seven o'clock: the drone over the barn with the GTA 6 box; it ignores the front door, gets
 * excited over the giant logo in the corn, drops the box in the middle of the maze and flies home. "Leo. No."
 * The sun half gone: Leo pulls the Ronaldo shirt off the line over his head and runs into the maze.
 */
import React from 'react';
import * as THREE from 'three';
import {Pole, d, drone, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, S, SH, st, tn, WT, H, ALL, headOf, stateOf, SIT, POINT, LOOK_UP, CHEER, WAVE, SCARED} from './core';
import {ARMS, CLING, PUSH} from './common';
import {farm} from './scenes';
import {HOUSE, LINE, MAZE_C, POLE, ROUND_WIN, SILO, BARN, COOP, FENCE_Z} from './World';
import {Drone, GtaBox} from './props';
import {G, Corn, Plant, RealShirt} from './Glb';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose, STUD} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
const F = HOUSE.floor;
const A = HOUSE.attic;
// ---------------------------------------------------------------- times
const N086 = LS('n086');
const T_DRONE1 = WT('n086', 'the', 9);
const T_LOST = WT('n086', 'the', 14);
const T_GETIT = WT('n086', 'and', 18);
const N087 = LS('n087');
const T_BARN = WT('n087', 'sprints');
const T_SILO = WT('n087', 'sprints', 4);
const T_YARD = WT('n087', 'sprints', 8);
const T_HENS = WT('n087', 'until');
const N088 = LS('n088');
const T_WINDOW = WT('n088', 'from');
const T_LOGO = WT('n088', 'from', 9);
const T_G = WT('n088', 'left');
const T_T = WT('n088', 'right');
const T_A = WT('n088', 'straight');
const T_6 = WT('n088', 'and', 30);
const T_DEAD = WT('n088', 'the', 37);
const N089 = LS('n089');
const N090 = LS('n090');
const T_CLIMB = WT('n090', 'ishowspeed');
const T_WALKED = WT('n090', 'walked');
const T_NOTRUN = WT('n090', 'not');
const T_JUST = WT('n090', 'just');
const T_LIKE = WT('n090', 'like');
const N091 = LS('n091');
const T_PUSHED = WT('n091', 'pushed');
const T_CLOSED = WT('n091', 'closed');
const T_BACK = WT('n091', 'then');
const T_SPREAD = WT('n091', 'spread');
const N092 = LS('n092');
const N093 = LS('n093');
const N094 = LS('n094');
const T_PRETEND = WT('n094', 'pretending');
const T_PAGE = WT('n094', 'he');
const N095 = LS('n095');
const T_HEARD = WT('n095', 'i');
const T_BUZZ = WT('n095', 'buzzing');
const N096 = LS('n096');
const T_SEE = WT('n096', 'i');
const T_GTA = WT('n096', 'gta');
const L012 = LS('l012');
const T_FRONT = WT('l012', 'front');
const N097 = LS('n097');
const T_OVERBARN = WT('n097', 'it', 4);
const T_SAW = WT('n097', 'then');
const T_EXCITED = WT('n097', 'and', 20);
const N098 = LS('n098');
const T_DROP = WT('n098', 'dropped');
const T_AWAY = WT('n098', 'and', 14);
const G017 = LS('g017');
const N099 = LS('n099');
const T_FIVE = WT('n099', 'i');
const N100 = LS('n100');
const T_GRAB = WT('n100', 'pulled');
const T_COLD = WT('n100', 'because');
const T_INTO = WT('n100', 'and', 18);
const G018 = LS('g018');
const N101 = LS('n101');

// ---------------------------------------------------------------- places
const SP: V3 = [POLE[0], 0.7, POLE[2]];
const BED_HIPS: V3 = [-2.4, A + 0.52, -3.3];
const BED_HEAD: V3 = [-2.4, A + 0.78, -3.95];
const WIN_LEO: V3 = [0, A + 0.5, ROUND_WIN[2] + 0.45];
const PORCH_LEO: V3 = [-0.3, -0.05, HOUSE.z1 + 2.75];
const CHAIR_G: V3 = [2.3, F, HOUSE.z1 + 1.45];
/** the drop clearing in the middle of the maze, and the gap IShowSpeed closes on the outer ring path */
export const BOX_P: V3 = [MAZE_C[0] + 0.6, 0, MAZE_C[2] + 0.4];
export const GAP: V3 = [-12.4, 0, -47];
const RING_Z = -47;

// ---------------------------------------------------------------- poses
const LIE = (o: P = {}): P => ({ll: [d(2), 0, d(-3)], rl: [d(2), 0, d(3)], lk: [0, 0, 0], rk: [0, 0, 0], rootY: -2.05, torso: [d(84), 0, 0], head: [d(-4), 0, 0], la: [d(8), 0, d(-6)], ra: [d(8), 0, d(6)], ...o});
const LIE_THINK: P = LIE({head: [d(-4), d(30), 0], ra: [d(120), 0, d(-20)], re: [d(110), 0, 0]});
const WIN_LOOK: P = {la: [d(60), 0, d(-10)], le: [d(50), 0, 0], ra: [d(60), 0, d(10)], re: [d(50), 0, 0], head: [d(-14), 0, 0]};
const WIN_POINT: P = {...WIN_LOOK, ra: [d(80), d(-10), d(-6)], re: [d(10), 0, 0]};
const SIT_SKY: P = SIT({head: [d(24), 0, 0], la: [d(20), 0, d(-16)], ra: [d(20), 0, d(16)]});
const SIT_PAPER: P = SIT({lh: [-0.45, 0.65, -1.3], rh: [0.45, 0.65, -1.3], hw: [1, 1, 0], head: [d(-10), 0, 0]});
const SIT_PEEK: P = SIT({lh: [-0.45, 0.65, -1.3], rh: [0.45, 0.65, -1.3], hw: [1, 1, 0], head: [d(14), d(30), 0]});
const STAND_STERN: P = {ra: [d(70), d(-10), d(-6)], re: [d(10), 0, 0], la: [d(20), 0, d(-6)], head: [d(4), 0, 0]};
const SHOUT: P = {la: [d(120), 0, d(-30)], le: [d(70), 0, 0], ra: [d(120), 0, d(30)], re: [d(70), 0, 0], head: [d(14), 0, 0], torso: [d(-8), 0, 0]};
const SHIRT_ON: P = {la: [d(170), 0, d(-20)], le: [d(40), 0, 0], ra: [d(170), 0, d(20)], re: [d(40), 0, 0], head: [d(-10), 0, 0]};
const PUSH_CORN: P = {la: [d(80), d(-40), d(-60)], le: [d(10), 0, 0], ra: [d(80), d(40), d(60)], re: [d(10), 0, 0], head: [d(-10), 0, 0], torso: [d(8), 0, 0]};
const CLOSE_CORN: P = {la: [d(85), d(30), d(-10)], le: [d(10), 0, 0], ra: [d(85), d(-30), d(10)], re: [d(10), 0, 0], head: [d(-14), 0, 0], torso: [d(10), 0, 0]};

// ---------------------------------------------------------------- the drone's flight
/** [t, x, y, z]: over the hill -> the barn -> the front door -> over the house -> the barn -> sees the logo -> excited -> the middle -> away */
const DK: [number, number, number, number][] = [
	[T_BUZZ - 0.6, -95, 30, 40],
	[N096 + 1.6, -21, 13, 0],
	[T_FRONT + 0.4, -2, 8, 10],
	[N097 + 0.9, 0, 10, -1],
	[T_OVERBARN + 0.9, -19, 12, -2],
	[T_SAW + 1.2, -8, 16, -38],
	[T_EXCITED, -2, 17, -52],
	[N098 + 0.2, -1, 17, -56],
	[T_DROP - 0.1, BOX_P[0], 4.3, BOX_P[2]],
	[T_AWAY + 0.2, BOX_P[0], 5.0, BOX_P[2]],
	[T_AWAY + 3.5, 60, 34, -120],
];
const sm = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const droneAt = (t: number): {p: V3; yaw: number} => {
	const raw = (tt: number): V3 => {
		if (tt <= DK[0][0]) return [DK[0][1], DK[0][2], DK[0][3]];
		for (let i = 0; i < DK.length - 1; i++) {
			const a = DK[i];
			const b = DK[i + 1];
			if (tt <= b[0]) {
				const u = (tt - a[0]) / (b[0] - a[0]);
				const e = i === 0 ? u : sm(u) * 0.6 + u * 0.4;
				return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e];
			}
		}
		const l = DK[DK.length - 1];
		return [l[1], l[2], l[3]];
	};
	const p = raw(t);
	// very, very excited: little loops and bounces over the logo
	if (t > T_EXCITED - 0.2 && t < N098 + 0.2) {
		const u = t - T_EXCITED + 0.2;
		p[0] += Math.sin(u * 7) * 1.6;
		p[2] += Math.cos(u * 7) * 1.6;
		p[1] += Math.abs(Math.sin(u * 9)) * 1.2;
	}
	const q = raw(t + 0.15);
	let yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
	if (Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.01) yaw = 0;
	if (t > T_EXCITED - 0.2 && t < N098 + 0.2) yaw = (t - T_EXCITED) * 9;
	return {p, yaw};
};
const boxAt = (t: number): V3 | null => {
	if (t < T_DROP) return null;
	const dt = t - T_DROP;
	const y0 = droneAt(T_DROP).p[1] - 0.95;
	const y = Math.max(BOX_P[1], y0 - 4.9 * dt * dt);
	return [BOX_P[0], y, BOX_P[2]];
};
const DroneNow: React.FC<{t: number}> = ({t}) => {
	if (t < T_BUZZ - 0.7 || t > T_AWAY + 3.6) return null;
	const {p, yaw} = droneAt(t);
	return <Drone p={p} yaw={yaw} t={t} box={t < T_DROP} />;
};
/** the box in the clearing (also used by the maze part) */
export const BoxDown: React.FC<{t: number}> = ({t}) => {
	const b = boxAt(t);
	return b ? <GtaBox p={b} yaw={0.4} s={1.2} /> : null;
};
/** imagined drone (n086): over the farm at sunset, then circling lost over the maze */
const ImagDrone: React.FC<{t: number}> = ({t}) => {
	const lost = t >= T_LOST;
	const p: V3 = lost ? [Math.sin(t * 0.9) * 9, 13, -64 + Math.cos(t * 0.9) * 9] : [-24 + (t - T_DRONE1) * 9, 11, -4 - (t - T_DRONE1) * 2];
	const yaw = lost ? t * 0.9 + PI / 2 : PI / 2 - 0.2;
	return <Drone p={p} yaw={yaw} t={t} box />;
};

// ---------------------------------------------------------------- the gap IShowSpeed closes
const GAP_PLANTS = (u: number): Plant[] =>
	Array.from({length: 6}, (_, i) => {
		const side = i % 2 ? 1 : -1;
		const zEnd = RING_Z - 1.0 + (i / 5) * 2.0;
		const zStart = RING_Z + side * 1.7;
		return {x: GAP[0] + (i % 3 - 1) * 0.35, z: zStart + (zEnd - zStart) * u, s: 0.95 + (i % 3) * 0.05, r: i * 1.7, lean: side * (1 - u) * 0.25};
	});
export const gapK = (t: number) => sm((t - T_PUSHED - 0.3) / (T_CLOSED + 0.4 - T_PUSHED - 0.3));
/** the closed gap (from n091 on, the path on the ring is blocked here) */
export const GapCorn: React.FC<{t: number}> = ({t}) => (t < T_PUSHED ? null : <Corn plants={GAP_PLANTS(gapK(t))} t={t} sway={0.03} />);

// ---------------------------------------------------------------- props
const paperTex = () => {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 360;
	const g = c.getContext('2d')!;
	g.fillStyle = '#ece6d6';
	g.fillRect(0, 0, 512, 360);
	g.fillStyle = '#222';
	g.font = 'bold 44px serif';
	g.textAlign = 'center';
	g.fillText('THE MILL ROAD NEWS', 256, 58);
	g.fillRect(20, 74, 472, 4);
	g.font = 'bold 26px serif';
	g.textAlign = 'left';
	g.fillText('Prize marrow stolen again', 24, 118);
	g.fillStyle = '#555';
	for (let y = 140; y < 340; y += 16) {
		g.fillRect(24, y, 220, 6);
		g.fillRect(268, y, 220, 6);
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
let PAPER: THREE.Texture | null = null;
const Newspaper: React.FC<{t: number}> = ({t}) => {
	PAPER ??= paperTex();
	const a = ALL.farm.gPorch;
	const s = stateOf(a, t);
	const h = headOf(a, t, 0);
	return (
		<group position={[h[0] + Math.sin(s.yaw) * 0.42, h[1] - 0.28, h[2] + Math.cos(s.yaw) * 0.42]} rotation={[-0.25, s.yaw, 0]}>
			<mesh>
				<planeGeometry args={[0.62, 0.44]} />
				<meshStandardMaterial map={PAPER} side={THREE.DoubleSide} roughness={0.9} />
			</mesh>
		</group>
	);
};

// ---------------------------------------------------------------- cast
// n086: awake in bed, then (imagined) at the edge of the maze at dusk
reg('farm', 'leoBed7', {avatar: 'kai', fs: 'leo', start: BED_HIPS, yaw0: 0, ground: false, vis: [[N086 - 0.1, T_DRONE1 - 0.05], [N092 - 0.1, N093 - 0.05]], keys: [k(0, LIE_THINK), k(N092, LIE({head: [d(-4), d(40), 0]}))], faces: [f(0, 'think'), f(N092, 'worried')]});
reg('farm', 'leoImag', {avatar: 'kai', fs: 'leo', start: [0, 0, -33.2], yaw0: PI, vis: [[T_GETIT - 0.1, N087 - 0.05]], moves: [mv(T_GETIT + 0.2, N087, [0, 0, -35.2])], keys: [k(0, SCARED)], faces: [f(0, 'worried')]});
// n087: training
reg('farm', 'leoBarn', {avatar: 'kai', fs: 'leo', start: [-13.4, 0, -6.5], yaw0: 0, vis: [[N087 - 0.1, T_SILO - 0.05]], moves: [mv(N087 + 0.1, T_SILO, [-13.4, 0, 7.0], true)], keys: [k(0, 'idle')], faces: [f(0, 'sus'), f(T_BARN, 'joy')]});
reg('farm', 'leoSilo', {avatar: 'kai', fs: 'leo', start: [-23.6, 0, 6.5], yaw0: 0, vis: [[T_SILO - 0.1, T_YARD - 0.05]], moves: [mv(T_SILO, T_SILO + 0.55, [-25.4, 0, 10.0], true), mv(T_SILO + 0.55, T_YARD, [-29.8, 0, 10.6], true)], keys: [k(0, 'idle')], faces: [f(0, 'joy')]});
reg('farm', 'leoYard', {avatar: 'kai', fs: 'leo', start: [4.5, 0, 8.2], yaw0: -PI / 2, vis: [[T_YARD - 0.1, N088 - 0.05]], moves: [mv(T_YARD, T_HENS, [-4.5, 0, 8.2], true), mv(T_HENS, T_HENS + 1.3, [4.5, 0, 8.6], true), mv(T_HENS + 1.3, N088, [-3.5, 0, 8.4], true)], keys: [k(0, 'idle')], faces: [f(0, 'joy'), f(T_HENS, 'happy')]});
// n088 / n089: at the round attic window (standing on a crate), day then night
reg('farm', 'leoWin', {
	avatar: 'kai', fs: 'leo', start: WIN_LEO, yaw0: PI, ground: false, vis: [[T_WINDOW - 0.1, N089 + 4.2]],
	keys: [k(0, WIN_LOOK), k(T_G - 0.1, WIN_POINT, 'pop'), k(T_T, {...WIN_POINT, ra: [d(80), d(-30), d(-6)]}), k(T_A, {...WIN_POINT, ra: [d(80), d(-5), d(-6)]}), k(T_6, {...WIN_POINT, ra: [d(80), d(20), d(-6)]}), k(T_DEAD, WIN_LOOK), k(N089, {...WIN_LOOK, head: [d(-20), 0, 0]})],
	faces: [f(0, 'think'), f(T_G, 'idea'), f(T_6, 'worried'), f(N089, 'sus')],
});
reg('farm', 'leoWinN', {avatar: 'kai', fs: 'leo', start: WIN_LEO, yaw0: PI, ground: false, vis: [[T_LIKE - 0.1, N091 - 0.05], [T_BACK - 0.1, N092 - 0.05]], keys: [k(0, {...WIN_LOOK, head: [d(-24), 0, 0]})], faces: [f(0, 'terror')]});
// IShowSpeed: on his pole by day; at midnight he climbs down, walks the maze, closes the gap, goes back
reg('farm', 'spd7', {
	avatar: 'speed_crow_tr', fs: 'crow', start: SP, yaw0: 0, ground: false, hat: 'straw', straw: true, fingers: true, pole: true, vis: [[N086 - 0.1, T_CLIMB - 0.05], [T_BACK - 0.05, N101 + 0.2]],
	keys: [k(0, ARMS(6)), k(T_BACK, {la: [d(10), 0, d(-10)], ra: [d(10), 0, d(10)], head: [d(-20), 0, 0]}), k(T_SPREAD - 0.1, ARMS(4), 'pop'), k(N093, ARMS(6)), k(T_DROP + 0.4, ARMS(0, -20)), k(N100, ARMS(4, -10))],
	faces: [f(0, 'neutral'), f(T_BACK, 'glow'), f(T_SPREAD + 0.8, 'neutral'), f(N093, 'neutral'), f(T_DROP + 0.4, 'l'), f(N100, 'neutral')],
});
reg('farm', 'spdClimb', {
	avatar: 'speed_crow_tr', fs: 'crowN', start: SP, yaw0: 0, ground: false, hat: 'straw', straw: true, fingers: true, eyes: 1, vis: [[T_CLIMB - 0.1, T_WALKED - 0.05]],
	posFn: (t) => { const u = sm((t - T_CLIMB) / (T_WALKED - T_CLIMB)); return [SP[0], SP[1] * (1 - u), SP[2] + 0.35 * u]; },
	keys: [k(0, ARMS(2)), k(T_CLIMB + 0.1, CLING, 'pop')], faces: [f(0, 'glow')],
});
const WALK_A: V3 = [3.5, 0, RING_Z];
const WALK_B: V3 = [GAP[0] + 1.3, 0, RING_Z];
reg('farm', 'spdMaze', {
	avatar: 'speed_crow_tr', fs: 'crowN', start: WALK_A, yaw0: -PI / 2, hat: 'straw', straw: true, fingers: true, eyes: 1, vis: [[T_WALKED - 0.1, T_BACK - 0.05]],
	moves: [mv(T_WALKED, N091 + 0.9, WALK_B)],
	keys: [k(0, {la: [d(6), 0, d(-6)], ra: [d(6), 0, d(6)], head: [d(-10), 0, d(6)]}), k(T_PUSHED - 0.2, PUSH_CORN, 'pop'), k(T_CLOSED - 0.4, CLOSE_CORN), k(T_CLOSED + 0.6, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(-6), d(20), 0]})],
	faces: [f(0, 'glow'), f(T_LIKE, 'glow'), f(N091, 'glow')],
});
// Friday: the porch (Leo sits watching the sky; Grandad in his rocking chair with the newspaper)
const W_PORCH: [number, number] = [N093 - 0.1, N099 - 0.05];
reg('farm', 'leoPorch', {
	avatar: 'kai', fs: 'leo', start: PORCH_LEO, yaw0: 0, ground: false, vis: [[N093 - 0.1, T_SEE - 0.05]],
	keys: [k(0, SIT_SKY), k(N094, SIT({head: [d(10), d(30), 0]})), k(N095, SIT_SKY), k(T_HEARD, SIT({head: [d(30), d(-30), 0]}), 'pop')],
	faces: [f(0, 'sus'), f(N094, 'neutral'), f(N095, 'sus'), f(T_HEARD, 'shock')],
});
reg('farm', 'leoYell', {
	avatar: 'kai', fs: 'leo', start: [-0.4, 0, HOUSE.z1 + 4.6], yaw0: -0.5, vis: [[T_SEE - 0.1, N099 - 0.05]],
	keys: [k(0, POINT), k(T_GTA, {...POINT, head: [d(20), 0, 0]}), k(L012 - 0.05, WAVE, 'pop'), k(L012 + 0.5, CHEER), k(T_FRONT - 0.05, {...POINT, ra: [d(90), d(60), d(-6)]}, 'pop'), k(N097, {...LOOK_UP, la: [d(30), 0, d(-20)], ra: [d(30), 0, d(20)]}), k(T_SAW, {...SCARED, head: [d(20), 0, 0]}), k(T_DROP, {la: [d(120), 0, d(-40)], le: [d(80), 0, 0], ra: [d(120), 0, d(40)], re: [d(80), 0, 0], head: [d(0), 0, 0]}, 'pop')],
	turns: [tn(T_FRONT, -0.9), tn(N097 + 0.5, PI - 0.4), tn(T_OVERBARN, -PI / 2 - 0.4), tn(T_SAW + 0.5, PI - 0.2)],
	faces: [f(0, 'shock'), f(T_GTA, 'joy'), f(L012, 'joy'), f(N097, 'sus'), f(T_SAW, 'worried'), f(T_DROP, 'terror')],
	talk: ['l012'],
});
reg('farm', 'gPorch', {
	avatar: 'grandad', fs: 'grandad', start: CHAIR_G, yaw0: 0, ground: false, hat: 'flat', vis: [[N093 - 0.1, G017 - 0.3]],
	keys: [k(0, SIT_PAPER), k(T_PAGE + 0.4, SIT_PEEK), k(T_PAGE + 1.6, SIT_PAPER), k(T_HEARD, SIT_PEEK)],
	faces: [f(0, 'neutral'), f(T_PAGE + 0.4, 'sus'), f(T_PAGE + 1.6, 'neutral'), f(T_HEARD, 'worried')],
});
// Grandad on his feet at the top of the porch steps, then at the gate
reg('farm', 'gStand', {
	avatar: 'grandad', fs: 'grandad', start: [0.9, F, HOUSE.z1 + 2.2], yaw0: -0.15, ground: false, hat: 'flat', vis: [[G017 - 0.3, N100 + 0.6]],
	keys: [k(0, STAND_STERN)], faces: [f(0, 'sus'), f(N099, 'worried')], talk: ['g017'],
});
reg('farm', 'gGate7', {
	avatar: 'grandad', fs: 'grandad', start: [-2.6, 0, FENCE_Z + 1.2], yaw0: PI, hat: 'flat', vis: [[N100 + 0.6, N101 + 0.2]],
	keys: [k(0, SHOUT)], faces: [f(0, 'terror')], talk: ['g018'],
});
// Leo runs: to the line, the shirt over his head, out through the gate, past the pole, into the maze
const RUN_A: V3 = [-8.4, 0, -6.2];
const AT_LINE: V3 = [LINE.x0 + 0.5 * (LINE.x1 - LINE.x0) + 0.3, 0, LINE.z + 0.55];
reg('farm', 'leoRun', {
	avatar: 'kai', fs: 'leo', start: RUN_A, yaw0: PI + 0.5, vis: [[N099 - 0.1, T_GRAB + 0.45]],
	moves: [mv(N100 + 0.05, T_GRAB - 0.15, AT_LINE, true)],
	keys: [k(0, {head: [d(10), 0, 0]}), k(T_GRAB - 0.15, SHIRT_ON, 'pop')],
	faces: [f(0, 'worried'), f(T_FIVE, 'sus'), f(N100, 'shock')],
});
reg('farm', 'leoShirt', {
	avatar: 'leo_shirt', fs: 'leo', start: AT_LINE, yaw0: PI + 0.5, vis: [[T_GRAB + 0.4, N101 + 0.3]],
	moves: [mv(T_GRAB + 0.55, T_GRAB + 2.0, [-0.9, 0, FENCE_Z + 0.6], true), mv(T_GRAB + 2.0, T_GRAB + 2.5, [-0.8, 0, FENCE_Z - 1.2], true), mv(T_GRAB + 2.5, T_INTO + 0.2, [-1.6, 0, -24], true), mv(T_INTO + 0.2, G018 + 0.8, [0, 0, -34.5], true), mv(G018 + 0.8, N101 + 0.3, [0, 0, -37.5], true)],
	keys: [k(0, {la: [d(150), 0, d(-20)], le: [d(60), 0, 0], ra: [d(150), 0, d(20)], re: [d(60), 0, 0]}), k(T_GRAB + 0.6, 'idle')],
	faces: [f(0, 'shock'), f(T_GRAB + 0.6, 'worried')],
});

// ---------------------------------------------------------------- scenes
const ATTIC7 = (tod: 'night' | 'day') => (t: number) => farm(tod, [-1.5, A, -2.5], {area: 10, house: {lamps: tod === 'night' ? 0.25 : 0.4, attic: <G id="wooden_crate_01" p={[0, A, ROUND_WIN[2] + 0.45]} />}})(t);
const IMAG = (tod: 'gold' | 'dusk', focus: V3) => (t: number) => farm(tod, focus, {area: 18, extra: (tt) => <ImagDrone t={tt} />})(t);
const DAY7 = (focus: V3, area = 18) => (t: number) => farm('day', focus, {area})(t);
const MID = (focus: V3) => (t: number) => farm('night', focus, {area: 16, extra: (tt) => <><GapCorn t={tt} />{tt >= T_CLIMB - 0.1 && tt < T_BACK && <Pole p={SP} yaw={0} h={STUD * 2.3 * 5} />}</>})(t);
const PORCH7 = (tod: 'day' | 'gold') => (t: number) => farm(tod, [0, 0, HOUSE.z1 + 2], {area: 16, extra: (tt) => <><DroneNow t={tt} /><BoxDown t={tt} /><GapCorn t={tt} />{tt < G017 - 0.3 && <Newspaper t={tt} />}</>})(t);
/** Leo pulls the Ronaldo shirt off the line and up over his head (n100 'pulled') */
const PullShirt: React.FC<{t: number}> = ({t}) => {
	if (t < T_GRAB - 0.12 || t >= T_GRAB + 0.42) return null;
	const a = ALL.farm.leoRun;
	const s = stateOf(a, t);
	const h = headOf(a, t, 0);
	const k = Math.min(1, Math.max(0, (t - T_GRAB + 0.12) / 0.5));
	const e = k * k * (3 - 2 * k);
	const fwd = 0.42 - e * 0.32;
	const y = LINE.h + 0.05 + e * (h[1] + 0.55 - LINE.h - 0.05);
	return (
		<group position={[h[0] + Math.sin(s.yaw) * fwd, y, h[2] + Math.cos(s.yaw) * fwd]} rotation={[-0.2 * e, s.yaw + PI, 0]}>
			<RealShirt s={0.82} />
		</group>
	);
};
const SKY7 = (tod: 'gold' | 'pink', focus: V3, area = 24) => (t: number) => farm(tod, focus, {area, extra: (tt) => <><DroneNow t={tt} /><BoxDown t={tt} /><GapCorn t={tt} /><PullShirt t={tt} /></>})(t);

const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};
const inBox = (cam: CamFn, lo: V3, hi: V3): CamFn => (t) => {
	const p = cam(t);
	return {...p, pos: [Math.min(hi[0], Math.max(lo[0], p.pos[0])), Math.min(hi[1], Math.max(lo[1], p.pos[1])), Math.min(hi[2], Math.max(lo[2], p.pos[2]))]};
};
const AT = (cam: CamFn) => inBox(cam, [-1.9, A + 0.7, -4.6], [1.9, A + 2.1, 4.6]);
const top = (x: number, z: number, dist: number, fov = 46, yaw = 0, pitch = 72): CamFn => () => lookFrom([x, 0, z], yaw, pitch, dist, fov);
const dr = (t: number): V3 => droneAt(t).p;
/** the window from outside, looking in at Leo's face */
const WIN_OUT = (t0: number, fov = 36): CamFn => fixed([0.15, ROUND_WIN[1] - 0.2, ROUND_WIN[2] - 1.5], [0, ROUND_WIN[1] - 0.2, ROUND_WIN[2]], fov, [0, 0, 0.08], t0);

// ---------------------------------------------------------------- shots
// n086: awake (attic); imagined: the drone at sunset; lost over the maze; Leo at the edge of the corn
S(N086 - 0.05, AT(fixed([-0.6, A + 1.7, -2.6], BED_HEAD, 46, [0, -0.02, 0], N086)), 'farm', ATTIC7('night'));
S(T_DRONE1 - 0.05, (t) => lookFrom([-24 + (t - T_DRONE1) * 9, 11, -4 - (t - T_DRONE1) * 2], PI / 2 + 0.9, -4, 9, 46), 'farm', IMAG('gold', [-16, 0, -6]));
S(T_LOST - 0.05, (t) => ({pos: [0, 16, -51], look: [Math.sin(t * 0.9) * 9, 12.4, -64 + Math.cos(t * 0.9) * 9], fov: 50}), 'farm', IMAG('gold', [0, 0, -64]));
S(T_GETIT - 0.05, fixed([0.2, 1.4, -38.4], H('farm', 'leoImag', -0.2), 44, [0, 0, 0.25], T_GETIT), 'farm', farm('dusk', [0, 0, -36], {area: 12}));
// n087: sprints round the barn, round the silo, up and down the yard; the chickens get bored
S(N087 - 0.05, (t) => { const h = headOf(ALL.farm.leoBarn, t, -0.3); return lookFrom(h, 0.3 + (t - N087) * 0.05, 10, 6.5, 46); }, 'farm', DAY7([-14, 0, 0]));
S(T_BARN - 0.05, (t) => { const h = headOf(ALL.farm.leoBarn, t, -0.3); return lookFrom(h, 0.55, 8, 4.0, 46); }, 'farm', DAY7([-14, 0, 0]));
S(T_SILO - 0.05, (t) => { const h = headOf(ALL.farm.leoSilo, t, -0.3); return lookFrom(h, -PI / 2 + 0.5, 8, 5.0, 48); }, 'farm', DAY7(SILO));
S(T_YARD - 0.05, (t) => { const h = headOf(ALL.farm.leoYard, t, -0.3); return lookFrom(h, -PI / 2 + 0.55, 6, 5.0, 46); }, 'farm', DAY7([0, 0, 8]));
S(T_HENS - 0.05, onP([COOP[0] - 1.6, 0.4, COOP[2] + 2.6], 0.6, 8, 3.2, T_HENS, {fov: 46, push: -0.1}), 'farm', DAY7([COOP[0], 0, COOP[2] + 2]));
S(T_HENS + 1.2, onP([0, 1.2, 8.4], 0.1, 6, 10, T_HENS + 1.2, {fov: 50, push: -0.2}), 'farm', DAY7([0, 0, 8]));
// n088: from the attic window: the whole logo; left at the G, right at the T, through the A; never the 6
S(N088 - 0.05, onP([0, 6, -5], PI - 0.05, -4, 9, N088, {fov: 44, push: -0.6}), 'farm', ATTIC7('day'));
S(T_WINDOW - 0.05, WIN_OUT(T_WINDOW), 'farm', ATTIC7('day'));
S(T_LOGO - 0.05, drone([st(T_LOGO - 0.05, [0, 0, -64], 0, 34, 52, {fov: 50}), st(T_G - 0.1, [0, 0, -64], 0, 70, 58, {fov: 50, fly: 0.3})]), 'farm', ATTIC7('day'));
S(T_G - 0.05, top(-20.8, -64, 34, 46, 0), 'farm', ATTIC7('day'));
S(T_T - 0.05, top(-6.8, -64, 34, 46, 0), 'farm', ATTIC7('day'));
S(T_A - 0.05, top(7.2, -64, 34, 46, 0), 'farm', ATTIC7('day'));
S(T_6 - 0.05, top(21.2, -64, 30, 46, 0), 'farm', ATTIC7('day'));
S(T_DEAD - 0.05, WIN_OUT(T_DEAD, 32), 'farm', ATTIC7('day'));
// n089: the night before: watching the field from the window
S(N089 - 0.05, onP([0, ROUND_WIN[1], ROUND_WIN[2]], PI - 0.05, 4, 6, N089, {fov: 40, push: -0.8}), 'farm', ATTIC7('night'));
// n090: midnight: IShowSpeed climbs down; walks the maze, slowly, every path; like he was learning it too
S(N090 - 0.05, onP([SP[0], 2.2, SP[2]], 0.15, 4, 9, N090, {fov: 44, push: -0.8}), 'farm', MID(POLE));
S(T_CLIMB - 0.05, onA('farm', 'spdClimb', T_CLIMB, {dist: 4.6, off: 0.3, pitch: 4, fov: 44}), 'farm', MID(POLE));
S(T_WALKED - 0.05, (t) => { const h = headOf(ALL.farm.spdMaze, t); return lookFrom([h[0], 0, h[2]], 0.2, 62, 14, 46); }, 'farm', MID([0, 0, RING_Z]));
S(T_NOTRUN - 0.05, (t) => { const h = headOf(ALL.farm.spdMaze, t, -0.3); return lookFrom(h, -PI / 2, 6, 6.5, 44); }, 'farm', MID([0, 0, RING_Z]));
S(T_JUST - 0.05, (t) => { const h = headOf(ALL.farm.spdMaze, t, -0.3); return lookFrom(h, -PI / 2 + 0.6, 22, 7.5, 46); }, 'farm', MID([0, 0, RING_Z]));
S(T_LIKE - 0.05, WIN_OUT(T_LIKE), 'farm', ATTIC7('night'));
// n091: at a corner he stops, pushes the corn together, closes the gap; back to the pole, arms out
S(N091 - 0.05, (t) => { const h = headOf(ALL.farm.spdMaze, t, -0.3); return lookFrom(h, -PI / 2 + 0.25, 8, 5.5, 44); }, 'farm', MID(GAP));
S(T_PUSHED - 0.05, fixed([GAP[0] - 4.2, 2.6, RING_Z + 0.6], [GAP[0] + 0.4, 1.5, RING_Z], 44, [0.15, 0, 0], T_PUSHED), 'farm', MID(GAP));
S(T_CLOSED - 0.05, (t) => lookFrom([GAP[0], 0.8, RING_Z], -PI / 2 - 0.2, 40, 9 - (t - T_CLOSED) * 0.4, 46), 'farm', MID(GAP));
S(T_BACK - 0.05, onP([SP[0], 2.2, SP[2]], 0.1, 4, 8, T_BACK, {fov: 44, push: -0.4}), 'farm', MID(POLE));
S(T_SPREAD - 0.05, onA('farm', 'spd7', T_SPREAD, {dist: 4.8, off: -0.2, pitch: 2, fov: 44, push: -0.1}), 'farm', MID(POLE));
// n092: I didn't sleep much after that
S(N092 - 0.05, AT(fixed([-0.4, A + 1.8, -1.6], BED_HEAD, 40, [0, 0, 0.02], N092)), 'farm', ATTIC7('night'));
// n093: Friday: the porch, eyes on the sky
S(N093 - 0.05, onP([0.5, 1.4, HOUSE.z1 + 2.4], 0.2, 6, 8, N093, {fov: 46, push: -0.3}), 'farm', PORCH7('day'));
S(N093 + 1.6, onA('farm', 'leoPorch', N093 + 1.6, {dist: 2.6, off: 0.3, pitch: 4, fov: 40}), 'farm', PORCH7('day'));
// n094: Grandad in his rocking chair, pretending to read; the same page for three hours
S(N094 - 0.05, onTwo('farm', 'gPorch', 'leoPorch', N094, {dist: 4.4, fov: 46, yaw: 0.15}), 'farm', PORCH7('day'));
S(T_PRETEND - 0.05, onA('farm', 'gPorch', T_PRETEND, {dist: 2.6, off: 0.6, pitch: 8, fov: 40}), 'farm', PORCH7('day'));
S(T_PAGE - 0.05, (t) => { const h = headOf(ALL.farm.gPorch, t); return lookFrom([h[0], h[1] - 0.2, h[2] + 0.4], 0.35, 6, 1.7, 40); }, 'farm', PORCH7('day'));
// n095: seven o'clock: a buzzing, over the hill
S(N095 - 0.05, onA('farm', 'leoPorch', N095, {dist: 2.6, off: -0.3, pitch: 2, fov: 40}), 'farm', PORCH7('gold'));
S(T_BUZZ - 0.05, (t) => ({pos: [-8, 3.0, 14], look: dr(t), fov: 7}), 'farm', SKY7('gold', [-10, 0, 6]));
// n096: over the barn with the box hanging underneath; Leo sees the logo: GTA 6
S(N096 - 0.05, (t) => lookFrom(dr(t), PI / 2 + 0.6, -6, 9, 48), 'farm', SKY7('gold', [-16, 0, 2]));
S(T_SEE - 0.05, onA('farm', 'leoYell', T_SEE, {dist: 2.8, off: 0.4, pitch: -4, fov: 42}), 'farm', PORCH7('gold'));
S(T_GTA - 0.05, (t) => { const p = dr(t); return lookFrom([p[0], p[1] - 0.95, p[2]], PI / 2 - 0.5, 4, 2.6, 40); }, 'farm', SKY7('gold', [-8, 0, 6]));
// l012: here! over here! front door!
S(L012 - 0.05, onA('farm', 'leoYell', L012, {dist: 3.0, off: 0.2, pitch: -2, fov: 44}), 'farm', PORCH7('gold'));
S(T_FRONT - 0.05, (t) => ({pos: [1.4, 1.2, HOUSE.z1 + 7.5], look: dr(t), fov: 50}), 'farm', PORCH7('gold'));
// n097: over the house; over the barn; it sees the giant logo; very, very excited
S(N097 - 0.05, (t) => ({pos: [-1.5, 1.4, HOUSE.z1 + 6], look: dr(t), fov: 56}), 'farm', PORCH7('gold'));
S(T_OVERBARN - 0.05, (t) => lookFrom(dr(t), -0.4, 22, 12, 50), 'farm', SKY7('gold', [-14, 0, 0]));
S(T_SAW - 0.05, (t) => { const p = dr(t); return {pos: [p[0] + 0.4, p[1] + 0.6, p[2] + 2.2], look: [0, 0, -64], fov: 50}; }, 'farm', SKY7('gold', [0, 0, -50], 30));
S(T_EXCITED - 0.05, (t) => lookFrom(dr(t), 0.3, 10, 5.5, 50), 'farm', SKY7('gold', [0, 0, -54], 30));
// n098: straight to the middle of the maze, drops the box in the dirt, flies away home
S(N098 - 0.05, (t) => lookFrom(dr(t), 0.5, 16, 6.5, 50), 'farm', SKY7('gold', [0, 0, -60], 30));
S(T_DROP - 0.05, fixed([BOX_P[0] + 3.8, 2.0, BOX_P[2] + 3.2], [BOX_P[0], 1.8, BOX_P[2]], 46, [0, 0, 0], T_DROP), 'farm', SKY7('gold', BOX_P, 14));
S(T_AWAY - 0.05, (t) => ({pos: [BOX_P[0] + 6, 4.5, BOX_P[2] + 8], look: dr(t), fov: 48}), 'farm', SKY7('gold', BOX_P, 20));
// g017: Leo. No.
S(G017 - 0.05, onA('farm', 'gStand', G017, {dist: 2.8, off: 0.2, pitch: -2, fov: 40}), 'farm', PORCH7('gold'));
// n099: the sun halfway behind the hills; maybe five minutes
S(N099 - 0.05, fixed([-14, 4.5, -15], [-100, 6, -110], 40, [0, 0.05, 0], N099), 'farm', SKY7('pink', [-8, 0, -8]));
S(T_FIVE - 0.05, onA('farm', 'leoRun', T_FIVE, {dist: 2.6, off: 0.3, pitch: 2, fov: 40}), 'farm', SKY7('pink', [-8, 0, -8]));
// n100: so I ran; the shirt off the line over my head; it was getting cold; into the maze
S(N100 - 0.05, (t) => { const h = headOf(ALL.farm.leoRun, t, -0.3); return lookFrom(h, PI - 0.9, 8, 4.5, 46); }, 'farm', SKY7('pink', [-9, 0, -8]));
S(T_GRAB - 0.05, ((c) => (t: number) => ({...c(t), near: 1.7}))(onA('farm', 'leoShirt', T_GRAB + 0.45, {dist: 3.0, yaw: PI + 0.6, pitch: 8, fov: 44})), // near clip: a scarecrow passes the lens (v2 watch)
  'farm', SKY7('pink', [-9, 0, -8]));
S(T_COLD - 0.05, (t) => { const h = headOf(ALL.farm.leoShirt, t, -0.3); return lookFrom(h, PI + 0.4, 8, 5.0, 46); }, 'farm', SKY7('pink', [-1, 0, -18]));
S(T_INTO - 0.05, onP([0, 1.4, -34.5], PI + 0.05, 8, 8.5, T_INTO, {fov: 48, push: -0.3}), 'farm', SKY7('pink', [0, 0, -30]));
// g018: Leo! Leo, come back! (Grandad at the gate)
S(G018 - 0.05, onA('farm', 'gGate7', G018, {dist: 2.8, off: 0.2, pitch: 2, fov: 40}), 'farm', SKY7('pink', [-2, 0, -12]));
S(G018 + 1.0, fixed([0.3, 1.5, -40.5], H('farm', 'leoShirt', -0.25), 46, [0, 0, -0.4], G018 + 1.0), 'farm', SKY7('pink', [0, 0, -38], 14));
void [SH, mv, PUSH, BARN, d, tn];
