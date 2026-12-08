/**
 * Part 8 (656 - 813 s): into the maze in Grandad's Ronaldo shirt. Gary standing in the path, phone ringing; the GTA 6
 * box in the clearing; the sun goes down; the empty pole; barking from everywhere, the crows, the chase; hiding under the
 * corn while his long legs go past; the dead ends (the corn had moved); IShowSpeed crawls out, stands up, sniffs, reaches
 * ... and stops at the shirt. Happy huge. Leo holds the shirt up like a flag and walks him out past Gary and the others
 * (postman, footballer, bride, Doug) to his pole. Grandad at the gate with a torch: "Is that my signed shirt?"
 *
 * All the walking routes were measured on the maze mask (paths 2.4 m wide); nobody walks through corn.
 */
import React from 'react';
import * as THREE from 'three';
import {ALL, d, f, FOURS, GRAB, headOf, HUNCH, k, LOOK_DOWN, LOOK_UP, lookFrom, mv, onA, PI, Pole, reg, S, SCARED, SH, stateOf, tn} from './core';
import {ARMS, DROOP, FLAG} from './common';
import {farm} from './scenes';
import {ClothSheet, FENCE_Z, POLE, Tod} from './World';
import {Beam, Flock, GtaBox, Phone} from './props';
import {Corn, Plant} from './Glb';
import {BOX_P, GapCorn} from './P7Drone';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose, STUD} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P2 = [number, number];
type P = Partial<Pose>;

// ---------------------------------------------------------------- words (s), from timings.json
const N101 = 656.37;
const N102 = 659.13;
const T_WHISPER = 663.27;
const N103 = 665.68;
const T_STOPPED = 666.79;
const N104 = 667.54;
const T_PHONE = 669.1;
const T_FIELD = 670.56;
const T_THERE = 672.27;
const T_FACING = 673.6;
const N105 = 675.13;
const N106 = 676.53;
const T_LOOK = 678.04;
const T_BACKL = 679.22;
const T_TURNED = 680.13;
const N107 = 681.81;
const T_MIDDLE = 682.67;
const T_BOX = 684.39;
const N108 = 686.96;
const T_SUN = 687.67;
const N109 = 689.0;
const T_CRICK = 690.02;
const T_EVEN = 691.51;
const N110 = 693.25;
const T_EMPTY = 696.12;
const N111 = 697.43;
const T_EVERY = 698.42;
const N112 = 700.64;
const T_CROWS = 701.5;
const T_RAN = 703.77;
const N113 = 704.7;
const T_LEFT = 705.38;
const T_RIGHT = 706.09;
const T_BEHIND = 707.25;
const T_HANDS = 708.83;
const T_DOG = 711.16;
const N114 = 713.47;
const T_LAY = 714.62;
const T_LEGS = 716.92;
const T_STRAW = 719.61;
const N115 = 722.92;
const T_SLOWLY = 723.61;
const N116 = 725.28;
const T_KEPT = 727.25;
const N117 = 728.25;
const T_EXCEPT = 729.73;
const T_MORNING = 731.69;
const N118 = 733.52;
const T_ANOTHER = 734.32;
const T_MOVED = 735.58;
const N119 = 737.96;
const T_SPLIT = 739.33;
const N120 = 741.35;
const T_SLEEVES = 743.76;
const T_MOUTH = 745.65;
const T_EYES = 747.26;
const N121 = 751.12;
const T_KEPTUP = 752.83;
const T_FINGERS = 756.12;
const N122 = 758.81;
const T_WINDOW = 760.58;
const N123 = 761.88;
const T_HESTOP = 762.59;
const N124 = 763.63;
const N125 = 764.99;
const T_THING = 766.07;
const T_GSHIRT = 768.87;
const T_WHITE = 770.26;
const N126 = 772.43;
const T_HUGE = 773.41;
const T_HAPPY = 775.6;
const T_PUPPY = 776.61;
const N127 = 778.65;
const T_OFF = 779.48;
const T_HELD = 780.86;
const T_WALKED = 782.59;
const N128 = 783.79;
const T_OUT = 785.0;
const T_LR = 786.2;
const T_GARY = 786.95;
const N129 = 789.36;
const T_OTHERS = 790.98;
const T_POST = 792.19;
const T_FOOT = 793.03;
const T_BRIDE = 793.76;
const T_DOUG = 794.39;
const T_ALL = 794.97;
const N130 = 797.82;
const T_TURN = 798.85;
const N131 = 801.25;
const T_POLE = 803.55;
const N132 = 804.57;
const T_SHAKE = 806.79;
const T_SAW = 808.13;
const T_MOUTHG = 809.13;
const G019 = 810.37;
const L013 = 812.03;
const END8 = 813.24;

const SWAP = 780.0;
const SUNDOWN = 688.25;

// ---------------------------------------------------------------- routes (measured on the maze mask)
const lenOf = (pts: P2[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** point at arclength s along a polyline (s < 0 extends back from the first point) */
const at = (pts: P2[], s: number): V3 => {
	if (s <= 0) {
		const [a, b] = pts;
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		return [a[0] + ((a[0] - b[0]) / l) * -s, 0, a[1] + ((a[1] - b[1]) / l) * -s];
	}
	for (let i = 0; i < pts.length - 1; i++) {
		const a = pts[i];
		const b = pts[i + 1];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		if (s <= l) return [a[0] + ((b[0] - a[0]) * s) / l, 0, a[1] + ((b[1] - a[1]) * s) / l];
		s -= l;
	}
	const l = pts[pts.length - 1];
	return [l[0], 0, l[1]];
};
const endYaw = (pts: P2[]) => {
	const a = pts[pts.length - 2];
	const b = pts[pts.length - 1];
	return Math.atan2(b[0] - a[0], b[1] - a[1]);
};
type Seg = {pts: P2[]; t0: number; t1: number; run?: boolean};
/** moves for walking a polyline at even speed (sampled), optionally `back` metres behind; teleports to the start first */
const walk = (segs: Seg[], back = 0, dt = 0.2) => {
	const moves: ReturnType<typeof mv>[] = [];
	const turns: ReturnType<typeof tn>[] = [];
	for (const g of segs) {
		const v = lenOf(g.pts) / (g.t1 - g.t0);
		moves.push(mv(g.t0 - 0.004, g.t0 - 0.002, at(g.pts, -back)));
		for (let t = g.t0 + dt; t < g.t1 + dt - 1e-6; t += dt) {
			const tt = Math.min(t, g.t1);
			moves.push(mv(tt - dt, tt, at(g.pts, (tt - g.t0) * v - back), g.run));
		}
		turns.push(tn(g.t1 + 0.01, endYaw(g.pts)));
	}
	return {moves, turns};
};
/** where a walker is at time t (for cameras and heads that follow) */
const posOnSegs = (segs: Seg[], t: number, back = 0): V3 => {
	let last = segs[0];
	for (const g of segs) if (t >= g.t0) last = g;
	const v = lenOf(last.pts) / (last.t1 - last.t0);
	const tt = Math.min(Math.max(t, last.t0), last.t1);
	return at(last.pts, (tt - last.t0) * v - back);
};

// into the maze (from where Part 7 left him at the entrance), up the east side, round the corner to Gary
const R_IN: P2[] = [[0, -37.5], [0, -44.6], [1.4, -47], [26.3, -47], [27.3, -47.3], [27.65, -48.5], [27.65, -57.4], [27.4, -58.4], [26.7, -58.6]];
const GARY: V3 = [20.9, 0, -58.6];
const LEO_STOP: V3 = [24.3, 0, -58.6];
const SQUEEZE: P2[] = [[24.3, -58.6], [22.4, -57.75], [20.9, -57.6], [19.3, -58.2], [17.0, -59.85]];
const TO_BOX: P2[] = [[17.0, -59.85], [16.2, -61.1], [15, -62.8], [13.6, -64], [1.4, -64.0]];
const LEO_BOX: V3 = [1.4, 0, -64.0];
// the chase: from the clearing round the T to the corridor at x -4.6
const CH_A: P2[] = [[1.4, -64.0], [0.8, -65.1], [0.81, -66.57], [1.18, -67.88], [1.76, -69.57], [1.19, -70.83], [-0.4, -70.97], [-1.9, -70.97], [-3.56, -70.58]];
const CH_B: P2[] = [[-3.56, -70.58], [-4.6, -68.9], [-4.6, -67.4], [-4.4, -65.8], [-4.5, -64.4], [-4.6, -63.9]];
const CH_C: P2[] = [[-4.6, -63.9], [-4.6, -61.4]];
const HIDE: V3 = [-6.9, 0, -61.0];
const OUT_X = -8.8;
// the trapped corridor (x = -9): wall A at the north end (was open this morning), wall B slides in behind
const WALL_A_Z = -69.3;
const WALL_B_Z = -65.5;
const CORNER: V3 = [-9.55, 0, -68.6];
const SPD_STOP: V3 = [-9.0, 0, -66.35];
const SPD_NEAR: V3 = [-9.0, 0, -67.35];
const SPD_ASIDE: V3 = [-9.85, 0, -66.9];
// out: the dead end, the cross path; past Gary; the last corner and the others; out of the corn to the pole
const OUT_SEGS: Seg[] = [
	{pts: [[-9.55, -68.6], [-8.3, -67.4], [-8.3, -65.4], [-8.6, -64.1], [-5, -64]], t0: T_WALKED, t1: 786.6},
	{pts: [[16.6, -60.4], [17.6, -59.0], [19.3, -58.2], [20.9, -57.6], [22.4, -57.75], [23.6, -58.4]], t0: 786.6, t1: 789.3},
	{pts: [[27.65, -51.5], [27.65, -48.5], [27.3, -47.3], [26.3, -47], [10, -47]], t0: 789.3, t1: N131 - 0.1},
	{pts: [[0, -33.0], [0, -24.4]], t0: N131 - 0.05, t1: T_POLE + 0.6},
];
const SPD_SEGS: Seg[] = [
	{pts: [[SPD_ASIDE[0], SPD_ASIDE[2]], [-9.1, -65.4], [-8.9, -64.2], [-7.5, -64]], t0: 784.2, t1: 786.6},
	...OUT_SEGS.slice(1),
];
const SPD_BACK = 2.7;
const leoOut = (t: number) => posOnSegs(OUT_SEGS, t);
const LEO_FINAL: V3 = [0, 0, -24.4];
const G_GATE: V3 = [-1.7, 0, FENCE_Z + 0.75];

// ---------------------------------------------------------------- poses
const HOLD_BOX: P = {la: [d(40), 0, d(14)], le: [d(80), 0, 0], ra: [d(40), 0, d(-14)], re: [d(80), 0, 0]};
const SQUEEZE_P: P = {la: [d(10), 0, d(-4)], ra: [d(10), 0, d(4)], torso: [d(4), d(30), 0], head: [d(-14), d(-40), 0]};
const LIE_BACK: P = {ll: [d(2), 0, d(-3)], rl: [d(2), 0, d(3)], lk: [0, 0, 0], rk: [0, 0, 0], rootY: -2.05, torso: [d(84), 0, 0], head: [d(34), 0, 0], ...HOLD_BOX};
const DIVE: P = {la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], torso: [d(30), 0, 0], ll: [d(-30), 0, 0], rl: [d(-20), 0, 0]};
const CRAWL: P = {...FOURS, head: [d(50), 0, 0]};
const DRAG: P = {...HUNCH, la: [d(38), 0, d(-12)], le: [d(10), 0, 0], ra: [d(38), 0, d(12)], re: [d(10), 0, 0], head: [d(30), 0, d(8)]};
const CORNERED: P = {la: [d(70), 0, d(-14)], le: [d(110), 0, 0], ra: [d(70), 0, d(14)], re: [d(110), 0, 0], torso: [d(-10), 0, 0], head: [d(-6), 0, 0]};
const UP_HIM: P = {...CORNERED, head: [d(36), 0, 0]};
const AWAY: P = {...CORNERED, head: [d(10), d(40), d(10)]};
const SHIRT_OFF: P = {la: [d(170), 0, d(-30)], le: [d(70), 0, 0], ra: [d(170), 0, d(30)], re: [d(70), 0, 0], head: [d(-20), 0, 0], torso: [d(6), 0, 0]};
const SHIRT_LOW: P = {la: [d(70), 0, d(-6)], le: [d(40), 0, 0], ra: [d(70), 0, d(6)], re: [d(40), 0, 0], head: [d(-6), 0, 0]};
const BENT: P = {waist: [d(-52), 0, 0], torso: [d(-6), 0, 0], ll: [d(14), 0, d(-4)], rl: [d(14), 0, d(4)], lk: [d(-24), 0, 0], rk: [d(-24), 0, 0], la: [d(30), 0, d(-8)], le: [d(10), 0, 0], ra: [d(30), 0, d(8)], re: [d(10), 0, 0], head: [d(40), 0, 0]};
const HALF_UP: P = {...BENT, waist: [d(-64), 0, 0], lk: [d(-60), 0, 0], rk: [d(-60), 0, 0], ll: [d(50), 0, d(-6)], rl: [d(50), 0, d(6)], head: [d(60), 0, 0], la: [d(60), 0, d(-10)], ra: [d(60), 0, d(10)]};
const SNIFF_A: P = {...BENT, head: [d(52), 0, d(10)], waist: [d(-58), 0, 0]};
const SNIFF_B: P = {...BENT, head: [d(44), 0, d(-8)], waist: [d(-55), 0, 0]};
const REACH: P = {...BENT, ra: [d(70), 0, d(4)], re: [d(20), 0, 0], head: [d(46), 0, 0]};
const AT_CHEST: P = {...REACH, head: [d(30), 0, 0]};
const PUPPY: P = {...BENT, waist: [d(-40), 0, 0], la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], head: [d(30), 0, d(22)]};
const SHAKE_A: P = {ra: [d(80), d(-6), d(-4)], re: [d(10), 0, 0], la: [d(30), 0, d(-10)], le: [d(60), 0, 0], torso: [d(-4), 0, d(2)], head: [d(2), 0, d(2)]};
const SHAKE_B: P = {...SHAKE_A, ra: [d(77), d(-3), d(-6)], torso: [d(-4), 0, d(-2)], head: [d(2), 0, d(-2)]};
const shake = (t0: number, t1: number, per = 0.11) => {
	const out: ReturnType<typeof k>[] = [];
	for (let t = t0, i = 0; t < t1; t += per, i++) out.push(k(t, i % 2 ? SHAKE_A : SHAKE_B, 'pop'));
	return out;
};

// ---------------------------------------------------------------- cast: Leo
// approach: run in, round the corner, stop at Gary; squeeze past; look back; run to the box; pick it up
const IN = walk([
	{pts: R_IN, t0: N101 + 0.2, t1: N103 + 0.25, run: true},
	{pts: [[26.7, -58.6], [LEO_STOP[0], LEO_STOP[2]]], t0: N103 + 0.25, t1: T_STOPPED},
	{pts: SQUEEZE, t0: N106 + 0.15, t1: T_BACKL + 0.2},
	{pts: TO_BOX, t0: N107 - 0.4, t1: T_MIDDLE + 1.3, run: true},
]);
reg('farm', 'leoA8', {
	avatar: 'leo_shirt', fs: 'leo', start: [0, 0, -37.5], yaw0: PI, vis: [[N101 + 0.28, SUNDOWN]],
	moves: IN.moves,
	turns: [...IN.turns, tn(T_BACKL + 0.25, PI / 2 - 0.5), tn(T_TURNED + 0.5, PI / 2 - 0.3), tn(T_MIDDLE + 1.35, -PI / 2)],
	keys: [k(0, {head: [d(10), 0, 0]}), k(N102 + 1.6, {head: [d(24), d(-14), 0]}), k(T_STOPPED, SCARED, 'pop'), k(N106, SQUEEZE_P), k(T_BACKL + 0.2, {...SCARED, head: [d(0), d(30), 0]}), k(N107 - 0.4, 'idle'),
		k(N108 + 0.05, {...HOLD_BOX, waist: [d(-38), 0, 0], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], ll: [d(30), 0, 0], rl: [d(30), 0, 0], head: [d(-10), 0, 0], rootY: -0.45}), k(N108 + 0.45, HOLD_BOX)],
	faces: [f(0, 'worried'), f(N102 + 1.6, 'sus'), f(T_STOPPED, 'terror'), f(N106, 'worried'), f(T_BACKL, 'shock'), f(N107, 'joy'), f(N108, 'happy')],
});
// at dusk in the clearing with the box: the silence, the empty pole, the bark, the run
const CHASE = walk([
	{pts: CH_A, t0: T_RAN + 0.22, t1: T_RIGHT + 0.3, run: true},
	{pts: CH_B, t0: T_BEHIND + 0.55, t1: T_HANDS + 1.1, run: true},
	{pts: CH_C, t0: N114 - 0.55, t1: N114 + 0.05, run: true},
]);
const CHASE_SEGS: Seg[] = [
	{pts: CH_A, t0: T_RAN + 0.22, t1: T_RIGHT + 0.3},
	{pts: CH_B, t0: T_BEHIND + 0.55, t1: T_HANDS + 1.1},
	{pts: CH_C, t0: N114 - 0.55, t1: N114 + 0.05},
];
const yawA = endYaw(CH_A);
reg('farm', 'leoB8', {
	avatar: 'leo_shirt', fs: 'leo', start: LEO_BOX, yaw0: -PI / 2, vis: [[SUNDOWN, N114 + 0.12]],
	moves: CHASE.moves,
	turns: [tn(N110 + 0.2, 0.15), tn(T_EVERY, -1.6), tn(T_EVERY + 0.5, 1.3), tn(T_EVERY + 1.0, PI - 0.4), tn(T_EVERY + 1.5, 0.4), tn(N112 + 0.2, -0.5), ...CHASE.turns.slice(0, 1),
		tn(T_RIGHT + 0.35, yawA - 1.2), tn(T_BEHIND + 0.05, yawA + PI), ...CHASE.turns.slice(1)],
	keys: [k(0, HOLD_BOX), k(N110 + 0.2, {...HOLD_BOX, head: [d(14), 0, 0]}), k(N111 + 0.2, {...HOLD_BOX, head: [d(4), d(30), 0]}, 'pop'), k(T_EVERY, {...HOLD_BOX, head: [d(10), 0, 0]}),
		k(T_HANDS + 1.15, {...HOLD_BOX, waist: [d(-20), 0, 0], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], ll: [d(20), 0, 0], rl: [d(20), 0, 0], rootY: -0.3, head: [d(10), d(20), 0]}), k(N114 - 0.55, HOLD_BOX)],
	faces: [f(0, 'happy'), f(N109, 'sus'), f(N110, 'worried'), f(T_EMPTY, 'shock'), f(N111, 'terror'), f(T_HANDS + 1.15, 'worried'), f(N114 - 0.55, 'terror')],
});
const chaseHead = (t: number) => headOf(ALL.farm.leoB8, t);
// under the corn: dive, lie flat with the box on his chest, crawl out the other side
reg('farm', 'leoC8', {
	avatar: 'leo_shirt', fs: 'leo', start: [-4.6, 0, -61.4], yaw0: -PI / 2, vis: [[N114 + 0.12, T_KEPT + 0.08]],
	moves: [mv(N114 + 0.15, N114 + 0.55, HIDE), mv(N116 + 0.8, T_KEPT, [OUT_X, 0, HIDE[2]])],
	turns: [tn(N114 + 0.56, -PI / 2)],
	keys: [k(0, DIVE), k(N114 + 0.5, LIE_BACK, 'heavy'), k(T_LEGS, {...LIE_BACK, head: [d(44), 0, d(8)]}), k(N115, {...LIE_BACK, head: [d(40), 0, 0]}), k(N116 + 0.75, CRAWL, 'pop')],
	faces: [f(0, 'terror'), f(T_LAY, 'worried'), f(T_LEGS, 'terror'), f(N116, 'worried')],
});
// the trapped corridor: run north, wall; turn: another wall; back into the corner; IShowSpeed
reg('farm', 'leoD8', {
	avatar: 'leo_shirt', fs: 'leo', start: [OUT_X, 0, HIDE[2]], yaw0: PI, vis: [[T_KEPT + 0.08, SWAP]],
	moves: [mv(T_KEPT + 0.1, T_EXCEPT + 0.4, [-9.0, 0, -66.0], true), mv(T_EXCEPT + 0.4, T_EXCEPT + 1.2, [-9.0, 0, -68.1])],
	posFn: (t) => (t < N119 + 0.1 ? undefined : t > N119 + 0.75 ? CORNER : [-9.0 + (CORNER[0] + 9.0) * (t - N119 - 0.1) / 0.65, 0, -68.1 + (CORNER[2] + 68.1) * (t - N119 - 0.1) / 0.65]),
	turns: [tn(T_EXCEPT + 1.25, PI), tn(N118 + 0.12, 0.05), tn(N119 + 0.1, 0.1)],
	keys: [k(0, HOLD_BOX), k(T_EXCEPT + 1.2, {...HOLD_BOX, head: [d(10), 0, 0]}), k(N118 + 0.1, HOLD_BOX), k(N120 + 0.1, CORNERED, 'pop'), k(N121 + 0.3, UP_HIM), k(N122, AWAY), k(N124 + 0.2, UP_HIM),
		k(N125 + 0.1, {...CORNERED, head: [d(-34), 0, 0]}), k(N126, UP_HIM), k(N127 + 0.3, SHIRT_OFF), k(T_OFF + 0.3, {...SHIRT_OFF, head: [d(-30), 0, 0]})],
	faces: [f(0, 'terror'), f(T_EXCEPT, 'shock'), f(T_MORNING, 'worried'), f(N118, 'shock'), f(T_MOVED, 'worried'), f(N119, 'terror'), f(N122, 'terror'), f(N125, 'shock'), f(T_WHITE, 'idea'), f(N126, 'shock'), f(T_HAPPY, 'sus'), f(T_PUPPY, 'smile'), f(N127, 'think')],
});
// the shirt off and held up like a flag; walking him out; at the pole; "Not now, Grandad!"
const OUT = walk(OUT_SEGS);
reg('farm', 'leoE8', {
	avatar: 'kai', fs: 'leo', start: CORNER, yaw0: 0.1, vis: [[SWAP, END8 + 0.3]],
	moves: OUT.moves, turns: [...OUT.turns, tn(L013 - 0.3, -0.12)],
	keys: [k(0, SHIRT_LOW), k(T_HELD, FLAG, 'pop'), k(G019 + 0.6, {...FLAG, head: [d(4), d(-10), 0]})],
	faces: [f(0, 'worried'), f(T_HELD, 'sus'), f(N128, 'smile'), f(N129, 'shock'), f(T_ALL, 'worried'), f(N131, 'smile'), f(N132, 'neutral'), f(G019, 'sus'), f(L013, 'shock')],
	talk: ['l013'],
});

// ---------------------------------------------------------------- cast: IShowSpeed
const CROW = {fs: 'crowN', hat: 'straw' as const, straw: true, fingers: true, eyes: 1};
// galloping on all fours down the next corridor ("hands slapping the dirt")
reg('farm', 'spdRun8', {
	avatar: 'speed_crow_tr', ...CROW, start: [-9, 0, -57.4], yaw0: PI, vis: [[T_HANDS - 0.1, N114 - 0.6]],
	moves: [mv(T_HANDS, N114 - 0.9, [-9, 0, -69.2], true)],
	keys: [k(0, FOURS), k(T_DOG, {...FOURS, head: [d(76), 0, d(-10)]})], faces: [f(0, 'glow')], runMul: 0.8,
	barks: [[T_HANDS, T_HANDS + 0.5], [T_DOG + 0.3, T_DOG + 0.8]],
});
// the long legs walking past Leo's face, fingers dragging; stop; turn round slowly
reg('farm', 'spdPass8', {
	avatar: 'speed_crow_tr', ...CROW, start: [-4.6, 0, -57.3], yaw0: PI, vis: [[T_LEGS - 0.4, N116 + 0.6]],
	moves: [mv(T_LEGS - 0.2, T_STRAW + 0.6, [-4.6, 0, -61.9]), mv(T_STRAW + 0.6, N115 + 0.05, [-4.6, 0, -62.25])],
	turns: [tn(N115 + 0.1, PI), tn(T_SLOWLY + 0.1, PI - 0.5), tn(T_SLOWLY + 0.45, PI - 1.0), tn(T_SLOWLY + 0.8, PI - 1.5), tn(T_SLOWLY + 1.15, PI - 2.1), tn(T_SLOWLY + 1.5, PI - 2.7), tn(T_SLOWLY + 1.85, 0)],
	keys: [k(0, DRAG), k(T_STRAW, {...DRAG, la: [d(46), 0, d(-6)], ra: [d(50), 0, d(6)], head: [d(40), 0, 0]}), k(N115, {...DRAG, head: [d(20), d(-30), 0]})],
	faces: [f(0, 'glow'), f(N115, 'sniff'), f(N115 + 1.0, 'glow_l')],
});
// out of the corn at the dead end: crawl, stand up (and up), sniff, reach... the shirt. Happy huge. Puppy.
reg('farm', 'spdRise8', {
	avatar: 'speed_crow_tr', ...CROW, start: [-9, 0, -64.4], yaw0: PI, vis: [[T_SPLIT + 0.6, T_WALKED + 1.65]],
	moves: [mv(N120 + 0.05, N120 + 1.7, SPD_STOP), mv(T_KEPTUP, T_KEPTUP + 1.6, SPD_NEAR), mv(T_WALKED - 0.55, T_WALKED - 0.05, SPD_ASIDE)],
	turns: [tn(T_WALKED, PI - 0.4), tn(T_WALKED + 0.6, 0.5), tn(T_WALKED + 1.2, 0.2)],
	keys: [k(0, FOURS), k(T_SLEEVES, {...FOURS, la: [d(70), 0, d(-14)], head: [d(70), 0, d(8)]}), k(T_MOUTH, {...FOURS, head: [d(82), 0, 0]}),
		k(N121 + 0.25, HALF_UP), k(T_KEPTUP, {...BENT, waist: [d(-58), 0, 0], head: [d(54), 0, 0]}), k(T_KEPTUP + 1.6, BENT), k(T_FINGERS, {...BENT, la: [d(56), 0, d(-6)], ra: [d(56), 0, d(6)]}),
		k(N122, SNIFF_A), k(N122 + 0.55, SNIFF_B), k(N122 + 1.1, SNIFF_A), k(N122 + 1.65, SNIFF_B), k(N122 + 2.2, SNIFF_A),
		k(N123 + 0.1, REACH), k(T_HESTOP, REACH, 'heavy'), k(N124, AT_CHEST), k(N126 + 0.9, {...AT_CHEST, ra: [d(30), 0, d(8)], head: [d(34), 0, d(10)]}), k(T_PUPPY, PUPPY, 'pop'),
		k(T_OFF, {...PUPPY, head: [d(44), 0, 0]}), k(T_HELD, {...PUPPY, head: [d(54), 0, 0]})],
	faces: [f(0, 'glow'), f(T_MOUTH, 'glow'), f(N122, 'sniff'), f(N123, 'glow'), f(N124, 'glow_l'), f(T_HUGE, 'happy'), f(T_PUPPY, 'puppy'), f(T_HELD, 'happy')],
	barks: [[T_MOUTH, T_MOUTH + 0.9]],
});
// following the flag
const SF = walk(SPD_SEGS, SPD_BACK);
reg('farm', 'spdF8', {
	avatar: 'speed_crow_tr', ...CROW, start: SPD_ASIDE, yaw0: 0.2, vis: [[T_WALKED + 1.65, END8 + 0.3]],
	moves: SF.moves, turns: SF.turns,
	keys: [k(0, {...PUPPY, waist: [d(-30), 0, 0], head: [d(40), 0, 0]})],
	faces: [f(0, 'happy'), f(N131, 'puppy'), f(N132, 'happy')],
});

// ---------------------------------------------------------------- cast: Gary, the others, Grandad
/** heads (and eyes) turned to follow a walker */
const watch = (p: V3, yaw0: number, t0: number, t1: number, who: (t: number) => V3, base: (look: number) => P, per = 0.25) => {
	const keys: ReturnType<typeof k>[] = [];
	for (let t = t0; t < t1; t += per) {
		const q = who(t);
		let a = Math.atan2(q[0] - p[0], q[2] - p[2]) - yaw0;
		while (a > PI) a -= 2 * PI;
		while (a < -PI) a += 2 * PI;
		keys.push(k(t, base(Math.max(-75, Math.min(75, (a * 180) / PI)))));
	}
	return keys;
};
const GARY_PHONE = (t: number) => <Phone ring={0.6 + 0.6 * Math.max(0, Math.sin(t * 22))} />;
reg('farm', 'gary8', {
	avatar: 'theo', fs: 'sack', start: GARY, yaw0: PI / 2, vis: [[N101 + 0.2, END8 + 0.3]], straw: true,
	turns: [tn(T_TURNED, PI / 2 + 0.9), tn(T_TURNED + 0.3, PI / 2 + 1.8), tn(T_TURNED + 0.6, PI / 2 + 2.6), tn(T_TURNED + 0.9, -PI / 2)],
	keys: [k(0, ARMS(6)), ...watch(GARY, -PI / 2, 786.6, 790.0, (t) => leoOut(t), (l) => ARMS(4, l))],
	faces: [f(0, 'neutral'), f(T_TURNED, 'l'), f(T_TURNED + 1.2, 'neutral')],
	rHand: GARY_PHONE,
});
const OTHERS: {id: string; avatar: string; hat?: 'post' | 'veil' | 'flat' | 'cowboy'}[] = [
	{id: 'oPost', avatar: 'fogg', hat: 'post'}, {id: 'oFoot', avatar: 'footy'}, {id: 'oBride', avatar: 'bride', hat: 'veil'}, {id: 'oDoug', avatar: 'doug', hat: 'cowboy'},
	{id: 'o5', avatar: 'ben'}, {id: 'o6', avatar: 'tess'}, {id: 'o7', avatar: 'milo', hat: 'flat'}, {id: 'o8', avatar: 'remy'}, {id: 'o9', avatar: 'skye'},
];
export const OTHER_P: V3[] = OTHERS.map((_, i) => [24.2 - i * 1.65, 0, i % 2 ? -47.7 : -46.3]);
OTHERS.forEach((o, i) => {
	const p = OTHER_P[i];
	const yaw0 = i % 2 ? PI : 0;
	reg('farm', o.id, {
		avatar: o.avatar, fs: 'sack', start: p, yaw0, vis: [[N129 - 0.1, END8 + 0.3]], straw: true, hat: o.hat,
		keys: [k(0, ARMS(6 + (i % 3) * 3)), ...watch(p, yaw0, T_TURN + (i % 3) * 0.12, N131, (t) => leoOut(t), (l) => ARMS(2, l), 0.2)],
		faces: [f(0, 'neutral'), f(T_TURN + 0.3, i % 2 ? 'r' : 'l')],
	});
});
reg('farm', 'gGate8', {
	avatar: 'grandad', fs: 'grandad', start: G_GATE, yaw0: PI, hat: 'flat', vis: [[N132 - 0.3, END8 + 0.3]],
	keys: [...shake(N132 - 0.3, T_SAW), k(T_SAW, SHAKE_A), k(T_MOUTHG, {...SHAKE_A, head: [d(10), 0, 0], ra: [d(50), 0, d(-4)]}), k(G019, {...SHAKE_A, ra: [d(50), 0, d(-4)], la: [d(60), d(20), d(-10)], le: [d(70), 0, 0]})],
	faces: [f(0, 'worried'), f(T_SAW + 0.3, 'shock'), f(G019, 'sus'), f(L013 + 0.3, 'shock')],
	talk: ['g019'],
	rHand: () => (
		<mesh position={[0, -0.45, -0.5]} rotation={[PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.13, 0.17, 1.0, 10]} />
			<meshStandardMaterial color="#2c2c30" roughness={0.4} metalness={0.4} />
		</mesh>
	),
});

// ---------------------------------------------------------------- props and corn that moves
const boxAt = (t: number): {p: V3; yaw: number} | null => {
	if (t < N108 + 0.35) return {p: BOX_P, yaw: 0.4};
	if (t >= N120 + 0.15) return {p: [-9.25, 0, -68.05], yaw: 0.9};
	if (t >= N114 + 0.55 && t < N116 + 0.75) return {p: [HIDE[0] + 0.32, 0.27, HIDE[2]], yaw: PI / 2};
	if (t >= N116 + 0.75 && t < T_KEPT + 0.08) return {p: [OUT_X + 0.9, 0, HIDE[2] + 0.4], yaw: 0.3};
	const id = t < SUNDOWN ? 'leoA8' : t < N114 + 0.12 ? 'leoB8' : t < T_KEPT + 0.08 ? 'leoC8' : 'leoD8';
	const a = ALL.farm[id];
	const s = stateOf(a, t);
	const h = headOf(a, t);
	return {p: [h[0] + Math.sin(s.yaw) * 0.34, h[1] - 0.78, h[2] + Math.cos(s.yaw) * 0.34], yaw: s.yaw};
};
const Box8: React.FC<{t: number}> = ({t}) => {
	const b = boxAt(t);
	return b ? <GtaBox p={b.p} yaw={b.yaw} s={0.9} /> : null;
};
/** the shirt in Leo's hands: low in front of him, then up over his head like a flag (facing back, at IShowSpeed) */
const Flag: React.FC<{t: number}> = ({t}) => {
	if (t < SWAP) return null;
	const a = ALL.farm.leoE8;
	const s = stateOf(a, t);
	const h = headOf(a, t);
	const up = t >= T_HELD + 0.1;
	const back = up ? -0.16 : 0.36;
	const y = up ? h[1] + 0.78 : h[1] - 0.3;
	const sw = Math.sin(t * 3.1) * 0.05;
	return (
		<group position={[h[0] + Math.sin(s.yaw) * back, y, h[2] + Math.cos(s.yaw) * back]} rotation={[sw, s.yaw + (up ? PI : 0), 0]}>
			<ClothSheet kind="ronaldo" s={up ? 0.95 : 0.82} />
		</group>
	);
};
/** Grandad's torch beam (shaking) */
const Torch: React.FC<{t: number}> = ({t}) => {
	if (t < N132 - 0.3) return null;
	const g = ALL.farm.gGate8;
	const s = stateOf(g, t);
	const h = headOf(g, t);
	const from: V3 = [h[0] + Math.sin(s.yaw) * 0.5 - Math.cos(s.yaw) * 0.25, h[1] - 0.5, h[2] + Math.cos(s.yaw) * 0.5 + Math.sin(s.yaw) * 0.25];
	const j = t < T_SAW ? 0.35 : 0.08;
	const to: V3 = [LEO_FINAL[0] + Math.sin(t * 17) * j, 1.0 + Math.cos(t * 13) * j, LEO_FINAL[2] + 0.4];
	return <Beam from={from} to={to} k={1.4} />;
};
/** IShowSpeed's eyes as a lamp: Leo's shadow on the corn behind him */
const EyeLamp: React.FC<{t: number}> = ({t}) => {
	const tg = React.useMemo(() => new THREE.Object3D(), []);
	if (t < N120 + 0.5 || t > N121 + 0.3) return null;
	const h = headOf(ALL.farm.spdRise8, t, 0.05);
	tg.position.set(CORNER[0], 0.9, CORNER[2] - 0.6);
	tg.updateMatrixWorld();
	return (
		<>
			<primitive object={tg} />
			<spotLight position={h} target={tg} angle={0.5} penumbra={0.4} intensity={22} distance={9} decay={1.3} color="#ffd36a" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
		</>
	);
};
/** a row of corn plants across the x -9 corridor (offset u slides them in from the side, split opens them) */
const wallPlants = (z: number, slide = 0, split = 0): Plant[] =>
	Array.from({length: 8}, (_, i) => {
		const row = i % 2;
		const xi = Math.floor(i / 2);
		const x0 = -10.0 + xi * 0.62 + row * 0.3;
		const side = x0 < -9 ? -1 : 1;
		return {x: x0 + side * (slide * 1.6 + split * 0.55), z: z + (row - 0.5) * 0.55, s: 0.98 + (i % 3) * 0.04, r: i * 2.1 + z, lean: side * (slide * 0.35 + split * 0.45)};
	});
const ramp = (t: number, a: number, b: number) => {
	const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
	return x * x * (3 - 2 * x);
};
const Walls: React.FC<{t: number}> = ({t}) => {
	if (t < N114) return null;
	const bIn = 1 - ramp(t, T_MORNING, N118 - 0.1);
	const split = ramp(t, T_SPLIT + 0.4, T_SPLIT + 1.3) - ramp(t, T_WALKED - 1.0, T_WALKED - 0.2) * 0.4;
	const plants = [...wallPlants(WALL_A_Z), ...(t >= T_MORNING ? wallPlants(WALL_B_Z, bIn, split) : [])];
	return <Corn plants={plants} t={t} sway={0.02} rustle={t > T_SPLIT && t < N120 + 1.5 ? {x: -9, z: WALL_B_Z, r: 1.4, a: 1.2} : undefined} />;
};
const EmptyPole: React.FC = () => <Pole p={[POLE[0], 0.7, POLE[2]]} yaw={0} h={STUD * 2.3 * 5} />;

// ---------------------------------------------------------------- corn shaking (the barking from everywhere)
const rustleAt = (t: number) => {
	if (t >= T_RAN - 2.6 && t < T_RAN) return {x: 1, z: -64, r: 16, a: 0.7};
	const h = t >= N113 && t < T_HANDS ? chaseHead(t) : null;
	const yw = h ? stateOf(ALL.farm.leoB8, t).yaw : 0;
	if (h && t >= T_LEFT && t < T_RIGHT) return {x: h[0] + Math.cos(yw) * 3, z: h[2] - Math.sin(yw) * 3, r: 2.2, a: 1.2};
	if (h && t >= T_RIGHT && t < T_BEHIND) return {x: h[0] - Math.cos(yw) * 3, z: h[2] + Math.sin(yw) * 3, r: 2.2, a: 1.2};
	if (h && t >= T_BEHIND) return {x: h[0] - Math.sin(yw) * 3.5, z: h[2] - Math.cos(yw) * 3.5, r: 2.4, a: 1.2};
	if (t >= T_HANDS && t < N114 - 0.6) {
		const p = stateOf(ALL.farm.spdRun8, t).pos;
		return {x: p[0], z: p[2], r: 2.0, a: 1.0};
	}
	if (t >= T_LEGS - 0.2 && t < N115) {
		const p = stateOf(ALL.farm.spdPass8, t).pos;
		return {x: p[0], z: p[2], r: 1.6, a: 0.5};
	}
	return undefined;
};

// ---------------------------------------------------------------- scenes
const todAt = (t: number): Tod => (t < SUNDOWN ? 'pink' : 'dusk');
const windAt = (t: number) => (t < SUNDOWN ? 0.45 : t < N112 - 0.3 ? 0 : t < N114 ? 0.3 : 0.05);
const MZ = (focus: V3, area = 14, tod?: Tod) => (t: number) =>
	farm(tod ?? todAt(t), focus, {
		area,
		wind: windAt(t),
		rustle: rustleAt(t),
		tractor: true,
		extra: (tt) => (
			<>
				<GapCorn t={tt} />
				<Box8 t={tt} />
				<Walls t={tt} />
				<Flag t={tt} />
				<EyeLamp t={tt} />
				<Torch t={tt} />
				<EmptyPole />
				{tt >= T_CROWS - 0.3 && tt < T_CROWS + 3.5 && <Flock c={[1, 0.5, -64]} t={tt} t0={T_CROWS - 0.3} n={22} />}
			</>
		),
	})(t);

const wn = (c: CamFn, near: number): CamFn => (t) => ({...c(t), near});
const nearC = (near: number, pos: V3, look: V3, fov: number, slide: V3, t0: number): CamFn => (t) => ({...fixed(pos, look, fov, slide, t0)(t), near});
const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};
const hd = (id: string, up = 0) => (t: number) => headOf(ALL.farm[id], t, up);
const yw = (id: string) => (t: number) => stateOf(ALL.farm[id], t).yaw;
/** a camera in front of a walker, along the corridor (yaw offset small so it stays inside the path) */
const front = (id: string, o: {dist?: number; pitch?: number; off?: number; fov?: number; up?: number} = {}): CamFn => (t) =>
	lookFrom(hd(id, o.up ?? -0.25)(t), yw(id)(t) + (o.off ?? 0.18), o.pitch ?? 6, o.dist ?? 3.2, o.fov ?? 46);
const above = (id: string, yaw: number, pitch: number, dist: number, fov = 46, up = -0.3): CamFn => (t) => lookFrom(hd(id, up)(t), yaw, pitch, dist, fov);

// ---------------------------------------------------------------- shots
// n101: left at the G, right at the T, straight through the A (running in, in the shirt)
S(N101 - 0.02, (t) => lookFrom(hd('leoA8')(t), PI + 0.3, 62, 13, 46), 'farm', MZ([4, 0, -46], 18));
S(657.75, front('leoA8', {dist: 3.3, pitch: 4}), 'farm', MZ([12, 0, -47]));
// n102: the corn taller than I remembered, way over my head; it whispered every time the wind moved
S(N102 - 0.05, front('leoA8', {dist: 3.0, pitch: -10, up: -0.6, fov: 54}), 'farm', MZ([20, 0, -47]));
S(661.41, (t) => { const h = hd('leoA8')(t); return lookFrom(h, yw('leoA8')(t) + 0.15, 58, 4.4, 50); }, 'farm', MZ([26, 0, -50]));
S(T_WHISPER - 0.05, (t) => { const h = hd('leoA8')(t); return {pos: [h[0] + 0.3, 3.4, h[2] - 3.2], look: [h[0] + 0.4, 2.2, h[2] - 8], fov: 50}; }, 'farm', MZ([27, 0, -54]));
// n103: then I turned a corner, and I stopped
S(N103 - 0.05, (t) => lookFrom(hd('leoA8', -0.2)(t), -PI / 2 + 0.05, 30, 3.1, 46), 'farm', MZ([24, 0, -58]));
// n104: Gary was standing in the path. The scarecrow with the phone. Not in the field any more. Right there, arms out, facing me
S(N104 - 0.05, () => lookFrom(headOf(ALL.farm.gary8, N104, -0.15), PI / 2, 12, 3.7, 48), 'farm', MZ([22, 0, -58]));
S(T_PHONE - 0.05, fixed([GARY[0] + 2.6, 1.6, GARY[2] + 1.5], [GARY[0], 1.25, GARY[2] + 0.4], 44, [0, 0, -0.05], T_PHONE), 'farm', MZ([22, 0, -58]));
S(T_FIELD - 0.05, fixed([5, 2.6, -17.5], [5.5, 1.2, -27.5], 46, [0.15, 0, 0], T_FIELD), 'farm', MZ([5, 0, -25], 18));
S(T_THERE - 0.05, (t) => lookFrom([22.6, 0.9, -58.6], PI / 2 + 0.3, 28 + (t - T_THERE) * 2, 5.0, 46), 'farm', MZ([22, 0, -58]));
S(T_FACING - 0.05, fixed([23.55, 1.62, -58.6], hd('gary8', -0.1), 46, [-0.04, 0, 0], T_FACING), 'farm', MZ([22, 0, -58]));
// n105: his phone was still ringing
S(N105 - 0.05, fixed([GARY[0] + 2.4, 1.5, GARY[2] + 2.0], [GARY[0], 1.25, GARY[2] + 0.4], 42, [0, 0, 0], N105), 'farm', MZ([22, 0, -58]));
// n106: I squeezed past him; didn't look at his face; looked back: he'd turned round to watch me go
S(N106 - 0.05, (t) => lookFrom([GARY[0] + 0.2, 0.6, GARY[2]], PI / 2 - 0.35, 52, 5.2 - (t - N106) * 0.2, 46), 'farm', MZ([21, 0, -58]));
S(T_LOOK - 0.05, front('leoA8', {dist: 2.9, pitch: 6, off: 0.1}), 'farm', MZ([18, 0, -59]));
S(T_BACKL - 0.05, nearC(1.3, [18.4, 1.55, -58.95], hd('gary8', -0.1)(T_BACKL), 44, [0, 0, 0], T_BACKL), 'farm', MZ([20, 0, -59]));
// n107: and then I found it; in the very middle, in the dirt; a cardboard box; GTA 6
S(N107 - 0.05, front('leoA8', {dist: 3.4, pitch: 8}), 'farm', MZ([8, 0, -64]));
S(T_MIDDLE - 0.05, (t) => lookFrom([(BOX_P[0] + 1.5) / 2, 0.6, (BOX_P[2] - 63.8) / 2], 0.35, 30 + (t - T_MIDDLE) * 2, 6.0 - (t - T_MIDDLE) * 0.6, 46), 'farm', MZ([1, 0, -64]));
S(T_BOX - 0.05, (t) => lookFrom([BOX_P[0], 0.7, BOX_P[2]], -0.5, 24, 3.4 - (t - T_BOX) * 0.08, 44), 'farm', MZ(BOX_P, 10));
// n108: I picked it up; and the sun went down (the light goes, cut to dusk)
S(N108 - 0.05, above('leoA8', -PI / 2 + 0.3, 10, 2.9, 44), 'farm', MZ(LEO_BOX, 10));
S(T_SUN - 0.05, fixed([0.2, 1.7, -65.6], [-60, 6, -110], 46, [0, 0.05, 0], T_SUN), 'farm', MZ(LEO_BOX, 14));
// n109: everything went quiet; no crickets; no wind; even the corn stopped whispering
S(N109 - 0.05, (t) => lookFrom(hd('leoB8', -0.2)(t), -PI / 2 + 0.2, 6, 3.3 - (t - N109) * 0.18, 44), 'farm', MZ(LEO_BOX, 12));
S(T_CRICK - 0.05, fixed([4.6, 2.9, -62.2], [8, 2.2, -70], 46, [0.12, 0, 0], T_CRICK), 'farm', MZ(LEO_BOX, 14));
S(T_EVEN - 0.05, fixed([-1.6, 0.6, -64.3], [-2.4, 1.8, -60.4], 50, [0, 0.06, 0], T_EVEN), 'farm', MZ(LEO_BOX, 12));
// n110: I looked over the corn, towards the pole in the middle of the field. It was empty.
S(N110 - 0.05, (t) => lookFrom(hd('leoB8', -0.2)(t), 0.12, 4, 3.0, 44), 'farm', MZ(LEO_BOX, 12));
S(694.3, fixed([1.2, 2.9, -61.0], [POLE[0], 2.6, POLE[2]], 30, [0, 0, 0.12], 694.3), 'farm', MZ([0, 0, -40], 24));
S(T_EMPTY - 0.05, fixed([1.4, 2.6, -28.5], [POLE[0], 2.6, POLE[2]], 36, [0, 0, 0.2], T_EMPTY), 'farm', MZ(POLE, 14));
// n111: the bark; from everywhere at once (Leo spins)
S(N111 - 0.05, (t) => lookFrom(hd('leoB8', -0.2)(t), 0.3, 4, 2.7, 42), 'farm', MZ(LEO_BOX, 12));
S(T_EVERY - 0.05, (t) => lookFrom(hd('leoB8', -0.3)(t), 0.3 + (t - T_EVERY) * 1.2, 14, 3.1, 48), 'farm', MZ(LEO_BOX, 12));
// n112: the corn shook; the crows flew up, black and screaming; and I ran
S(N112 - 0.05, SH((t) => lookFrom([1, 0, -64], 0.4, 36, 15, 50), 0.05, N112, T_CROWS), 'farm', MZ(LEO_BOX, 20));
S(T_CROWS - 0.05, fixed([2.6, 0.9, -61.9], [1, 6, -66], 54, [0, 0, 0], T_CROWS), 'farm', MZ(LEO_BOX, 14));
S(T_RAN - 0.05, front('leoB8', {dist: 3.3, pitch: 6}), 'farm', MZ(LEO_BOX, 12));
// n113: barking on my left; on my right; right behind me; his hands slapping the dirt, fast, like a dog
S(N113 - 0.05, front('leoB8', {dist: 3.2, pitch: 10}), 'farm', MZ([0, 0, -68], 12));
S(T_RIGHT - 0.05, (t) => lookFrom(hd('leoB8', -0.3)(t), yawA + 0.15, 22, 3.6, 48), 'farm', MZ([-2, 0, -70], 12));
S(T_BEHIND - 0.05, SH(front('leoB8', {dist: 3.0, pitch: 8, off: 0.1}), 0.03, T_BEHIND, T_HANDS), 'farm', MZ([-4, 0, -68], 12));
S(T_HANDS - 0.05, fixed([-9.1, 0.55, -71.6], hd('spdRun8', -0.2), 50, [0, 0, 0], T_HANDS), 'farm', MZ([-9, 0, -64], 14));
S(T_DOG - 0.05, (t) => { const p = stateOf(ALL.farm.spdRun8, t).pos; return {pos: [p[0] + 0.6, 0.55, p[2] - 4.6], look: [p[0], 0.95, p[2]], fov: 50}; }, 'farm', MZ([-9, 0, -66], 12));
S(712.0, (t) => lookFrom(hd('leoB8', -0.3)(t), -0.1, 12, 3.0, 44), 'farm', MZ([-4.6, 0, -64], 12));
// n114: I dived under the corn and lay flat, the box on my chest; two long legs past my face; straw fingers in the dirt
S(N114 - 0.05, fixed([-4.9, 3.2, -58.4], [-5.8, 0.6, -61.2], 50, [0, 0, 0], N114), 'farm', MZ(HIDE, 10));
S(T_LAY - 0.05, (t) => ({pos: [HIDE[0] + 0.2, 3.1 - (t - T_LAY) * 0.05, HIDE[2] + 0.35], look: [HIDE[0] + 0.45, 0.2, HIDE[2]], fov: 48}), 'farm', MZ(HIDE, 10));
S(T_LEGS - 0.05, fixed([-5.62, 0.34, -63.0], [-5.6, 0.45, -60.2], 58, [0, 0, 0], T_LEGS), 'farm', MZ(HIDE, 10));
S(T_STRAW - 0.05, fixed([-5.75, 0.35, -64.2], [-5.7, 0.3, -61.4], 50, [0, 0, 0.03], T_STRAW), 'farm', MZ(HIDE, 10));
// n115: then they stopped; slowly, they turned around
S(N115 - 0.05, fixed([-4.3, 4.4, -67.6], hd('spdPass8', -0.6), 48, [0, 0, 0], N115), 'farm', MZ(HIDE, 12));
S(T_SLOWLY - 0.05, (t) => ({pos: [HIDE[0] + 0.25, 2.9, HIDE[2] + 0.2], look: [HIDE[0] + 0.7, 0.3, HIDE[2] - 0.2], fov: 54}), 'farm', MZ(HIDE, 10));
// n116: I didn't wait. I crawled out the other side and kept running
S(N116 - 0.05, fixed([-9.5, 1.0, -63.6], [-8.0, 0.4, -61.0], 50, [0, 0, 0], N116), 'farm', MZ(HIDE, 10));
S(T_KEPT - 0.05, front('leoD8', {dist: 3.2, pitch: 8, off: 0.05}), 'farm', MZ([-9, 0, -64], 10));
// n117: right at the A; left at the T; except the T was a dead end; it wasn't a dead end this morning
S(N117 - 0.05, wn((t) => lookFrom(hd('leoD8')(t), 0.2, 38, 5.2, 46), 1.6), 'farm', MZ([-9, 0, -66], 14));
S(T_EXCEPT - 0.05, (t) => lookFrom(hd('leoD8', -0.3)(t), PI, 40, 3.0, 46), 'farm', MZ([-9, 0, -67], 10));
S(T_MORNING - 0.05, wn((t) => lookFrom(hd('leoD8', -0.2)(t), PI - 0.1, 30, 2.9, 42), 1.7), 'farm', MZ([-9, 0, -67], 10));
// n118: I turned around: another dead end; the corn had moved; or someone had moved it
S(N118 - 0.05, (t) => lookFrom(hd('leoD8', -0.2)(t), 0.05, 16, 2.25, 46), 'farm', MZ([-9, 0, -67], 10));
S(T_ANOTHER - 0.05, fixed([-8.7, 3.0, -64.3], [-9.2, 0.6, -68.6], 50, [0, 0, 0], T_ANOTHER), 'farm', MZ([-9, 0, -67], 10));
S(T_MOVED - 0.05, (t) => lookFrom([-9, 0.6, -67.3], 0.25, 48 - (t - T_MOVED) * 2, 7 + (t - T_MOVED) * 0.8, 46), 'farm', MZ([-9, 0, -67], 16));
// n119: I backed into the corner; and the corn in front of me split open
S(N119 - 0.05, (t) => lookFrom(hd('leoD8', -0.2)(t), 0.25, 14, 2.6, 44), 'farm', MZ([-9, 0, -67], 10));
S(T_SPLIT - 0.05, nearC(3.7, [-4.6, 1.9, -66.2], [-9.3, 1.5, -67.6], 40, [0, 0, -0.06], T_SPLIT), 'farm', MZ([-9, 0, -67], 10));
// n120: IShowSpeed crawled out on all fours; straw out of his sleeves; mouth way too wide; eyes so bright, my own shadow behind me
S(N120 - 0.05, fixed([-8.35, 0.55, -68.6], hd('spdRise8', -0.2), 50, [0, 0, 0], N120), 'farm', MZ([-9, 0, -67], 10));
S(T_SLEEVES - 0.05, nearC(3.7, [-4.6, 1.6, -69.4], [-9.3, 1.8, -67.4], 42, [0, 0, 0.06], T_SLEEVES), 'farm', MZ([-9, 0, -67], 10));
S(T_MOUTH - 0.05, (t) => { const h = hd('spdRise8', -0.2)(t); return {pos: [-4.6, 1.5, -66.6], look: h, fov: 30, near: 3.7}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_EYES - 0.05, (t) => { const h = hd('leoD8', -0.15)(t); return {pos: [-4.6, 1.4, -69.0], near: 4.1, look: h, fov: 26}; }, 'farm', MZ([-9, 0, -67], 10));
// n121: then he stood up; slowly; and kept standing up, twice as tall as me, bent over, fingers by my head
S(N121 - 0.05, fixed([-8.3, 0.4, -69.1], hd('spdRise8'), 62, [0, 0, 0], N121), 'farm', MZ([-9, 0, -67], 10));
S(T_KEPTUP - 0.05, nearC(3.7, [-4.6, 1.9, -66.2], [-9.3, 1.5, -67.6], 40, [0, 0, -0.06], T_KEPTUP), 'farm', MZ([-9, 0, -67], 10));
S(T_FINGERS - 0.05, nearC(3.7, [-4.6, 1.6, -69.4], [-9.3, 1.8, -67.4], 42, [0, 0, 0.06], T_FINGERS), 'farm', MZ([-9, 0, -67], 10));
// n122: he sniffed me: long, slow sniffs; just like at my window
S(N122 - 0.05, (t) => { const h = hd('spdRise8')(t); return {pos: [h[0] + 0.55, h[1] - 0.95, h[2] - 1.6], look: h, fov: 44, near: 1.2}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_WINDOW - 0.05, (t) => { const h = hd('leoD8', -0.15)(t); return {pos: [-4.6, 1.4, -69.0], near: 4.1, look: h, fov: 26}; }, 'farm', MZ([-9, 0, -67], 10));
// n123: he reached down; and then he stopped
S(N123 - 0.05, nearC(3.7, [-4.6, 1.6, -69.4], [-9.3, 1.8, -67.4], 42, [0, 0, 0.06], N123), 'farm', MZ([-9, 0, -67], 10));
S(T_HESTOP - 0.05, (t) => { const h = hd('spdRise8')(t); return {pos: [h[0] + 0.5, h[1] - 0.9, h[2] - 1.7], look: h, fov: 42, near: 1.25}; }, 'farm', MZ([-9, 0, -67], 10));
// n124: he was looking at my chest
S(N124 - 0.05, (t) => { const h = hd('spdRise8')(t); return {pos: [h[0] + 0.6, h[1] - 1.1, h[2] - 1.5], look: h, fov: 38, near: 1.15}; }, 'farm', MZ([-9, 0, -67], 10));
// n125: I looked down too: not my hoodie; Grandad's shirt; white; number seven; Ronaldo
S(N125 - 0.05, (t) => { const h = hd('leoD8', -0.15)(t); return {pos: [-4.6, 1.4, -69.0], near: 4.1, look: h, fov: 28}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_THING - 0.05, (t) => { const h = hd('leoD8', -0.6)(t); return {pos: [h[0] + 0.2, h[1] + 1.0, h[2] + 1.1], look: [h[0], h[1] + 0.15, h[2]], fov: 52, near: 0.3}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_WHITE - 0.05, (t) => { const h = hd('leoD8', -0.55)(t); return {pos: [h[0] + 0.15, h[1] + 0.75, h[2] + 1.15 - (t - T_WHITE) * 0.04], look: [h[0], h[1] + 0.05, h[2]], fov: 46, near: 0.3}; }, 'farm', MZ([-9, 0, -67], 10));
// n126: IShowSpeed's eyes went huge; not scary huge; happy huge; a tiny noise, like a puppy
S(N126 - 0.05, (t) => { const h = hd('spdRise8')(t); return {pos: [h[0] + 0.45, h[1] - 0.9, h[2] - 1.75 + (t - N126) * 0.1], look: h, fov: 38, near: 1.25}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_PUPPY - 0.05, nearC(3.7, [-4.6, 1.9, -66.2], [-9.3, 1.5, -67.6], 40, [0, 0, -0.06], T_PUPPY), 'farm', MZ([-9, 0, -67], 10));
// n127: so I took the shirt off, very slowly; held it over my head like a flag; and I walked
S(N127 - 0.05, (t) => { const h = hd('leoD8', -0.15)(t); return {pos: [-4.6, 1.4, -69.0], near: 3.7, look: h, fov: 30}; }, 'farm', MZ([-9, 0, -67], 10));
S(T_HELD - 0.05, nearC(1.9, [-9.85, 2.75, -71.3], [-9.2, 2.3, -67.6], 46, [0, 0.04, 0.05], T_HELD), 'farm', MZ([-9, 0, -67], 10));
S(T_WALKED - 0.05, front('leoE8', {dist: 4.6, pitch: 20, off: 0.15, up: 0}), 'farm', MZ([-8.5, 0, -66], 10));
// n128: IShowSpeed followed it; out of the dead end; left; right; past Gary, still standing in the path
S(N128 - 0.05, (t) => lookFrom(hd('spdF8', -0.6)(t), yw('spdF8')(t) + 0.1, 16, 3.4, 48), 'farm', MZ([-8.5, 0, -65], 10));
S(T_OUT - 0.05, wn(front('leoE8', {dist: 3.8, pitch: 14, off: 0.1, up: 0}), 1.5), 'farm', MZ([-7, 0, -64], 14));
S(T_LR - 0.05, wn((t) => lookFrom(hd('spdF8', -0.6)(t), yw('spdF8')(t) + 0.5, 20, 4.4, 48), 1.6), 'farm', MZ([2, 0, -62], 24));
S(T_GARY - 0.05, nearC(1.0, [22.6, 7.6, -52.8], [21.2, 1.0, -58.3], 46, [0.12, 0, 0], T_GARY), 'farm', MZ(GARY, 10));
// n129: round the last corner: the others; the postman; the footballer; the bride; Doug; arms out, waiting
S(N129 - 0.05, front('leoE8', {dist: 3.4, pitch: 14, off: 0.12, up: 0}), 'farm', MZ([26, 0, -49], 12));
S(T_OTHERS - 0.05, (t) => lookFrom([18, 0.8, -47], -PI / 2 + 0.1, 16, 10.5 + (t - T_OTHERS) * 0.4, 46), 'farm', MZ([18, 0, -47], 16));
OTHERS.slice(0, 4).forEach((o, i) => {
	const t0 = [T_POST, T_FOOT, T_BRIDE, T_DOUG][i];
	const p = OTHER_P[i];
	const yaw0 = i % 2 ? PI : 0;
	S(t0 - 0.05, () => lookFrom(headOf(ALL.farm[o.id], t0, -0.1), yaw0 + (i % 2 ? 0.35 : -0.35), 24, 3.6, 44), 'farm', MZ(p, 10));
});
S(T_ALL - 0.05, (t) => lookFrom([17, 0.6, -47], 0.2 + (t - T_ALL) * 0.04, 34, 9.5, 48), 'farm', MZ([17, 0, -47], 18));
// n130: every single one of them turned their heads to watch the shirt go by
S(N130 - 0.05, front('leoE8', {dist: 4.6, pitch: 26, off: 0.1, up: 0}), 'farm', MZ([16, 0, -47], 12));
S(T_TURN + 0.3, fixed([OTHER_P[5][0] - 6.5, 1.7, -47], [OTHER_P[5][0], 1.4, -47], 44, [0.15, 0, 0], T_TURN + 0.3), 'farm', MZ([14, 0, -47], 16));
// n131: we walked all the way out of the corn, across the field, to his pole
S(N131 - 0.05, fixed([3.5, 2.4, -26.5], (t) => { const p = leoOut(t); return [p[0], 1.4, p[2] - 0.8]; }, 46, [0, 0, 0], N131), 'farm', MZ([0, 0, -28], 16));
S(T_POLE - 0.05, (t) => lookFrom([0, 1.6, -24.4], 0.5 + (t - T_POLE) * 0.05, 18, 5.2, 46), 'farm', MZ(POLE, 14));
// n132: Grandad at the gate with a torch, shaking; when he saw what I was holding, his mouth fell open
S(N132 - 0.05, onA('farm', 'gGate8', N132, {dist: 2.9, off: 0.2, pitch: 4, fov: 42}), 'farm', MZ(G_GATE, 14));
S(T_SAW - 0.05, (t) => lookFrom(hd('leoE8', 0.15)(t), 0.55, 6, 3.4, 44), 'farm', MZ(LEO_FINAL, 14));
S(T_MOUTHG - 0.05, onA('farm', 'gGate8', T_MOUTHG, {dist: 2.6, off: -0.15, pitch: 2, fov: 38}), 'farm', MZ(G_GATE, 14));
// g019: "Is that my signed shirt?"  l013: "Not now, Grandad!"
S(G019 - 0.05, onA('farm', 'gGate8', G019, {dist: 2.8, off: 0.25, pitch: 2, fov: 40}), 'farm', MZ(G_GATE, 14));
S(L013 - 0.05, (t) => lookFrom(hd('leoE8')(t), -0.1, 4, 2.9, 42), 'farm', MZ(LEO_FINAL, 14));
void [DROOP, GRAB, LOOK_DOWN, LOOK_UP, chaseHead, CHASE_SEGS, T_SHAKE, posOnSegs];
