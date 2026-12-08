/**
 * Part 9 (813 - 928 s): the shirt on top of the pole; IShowSpeed climbs up like a spider, pulls it on (way too small),
 * arms out wide: SIUUUU! Every crow for three miles lands on him. Morning: Grandad shouting in the yard, the ten
 * scarecrows climbing down and walking home; the postman's letters; Gary's phone ("Hi, Mum"); the trainers full of
 * straw; Doug covered in crows. The photo, Grandma's story. The wedding in the field. GTA 6 on the tiny TV (Grandad
 * drives a tractor). A new shirt every evening; the last Ronaldo shirt; the Messi shirt. Don't stop the car.
 */
import React from 'react';
import * as THREE from 'three';
import {ALL, d, f, headOf, k, lookFrom, mv, onA, onTwo, PI, Pole, reg, S, SCARED, SH, SIT, SIUUU, stateOf, tn, CHEER, WAVE, POINT, LOOK_UP} from './core';
import {ARMS, CLING, VICTIMS} from './common';
import {farm} from './scenes';
import {ClothSheet, HOUSE, POLE, ROAD_Z, Tod, VICTIM_POLES} from './World';
import {Crow, Flock, GtaBox, Phone} from './props';
import {G} from './Glb';
import {Photo, PhotoBorder} from './P5Clues';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose, STUD} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
const F = HOUSE.floor;

// ---------------------------------------------------------------- words (s)
const N133 = 813.24;
const T_HUNG = 814.39;
const T_SPD = 816.26;
const T_CLIMB = 817.0;
const T_LONG = 818.37;
const N134 = 820.88;
const T_SMALL = 821.9;
const T_SPREAD = 823.14;
const T_SCREAM = 824.75;
const I001 = 825.78;
const N135 = 826.77;
const T_CROWS = 827.72;
const N136 = 830.54;
const T_NIGHT = 831.66;
const N137 = 832.58;
const T_SHOUT = 833.8;
const T_RANDOWN = 835.56;
const N138 = 837.67;
const T_TEN = 839.52;
const T_SHAKING = 840.73;
const T_RUB = 842.49;
const T_HOME = 843.56;
const N139 = 845.43;
const T_LATE = 847.21;
const N140 = 848.81;
const X001 = 850.53;
const N141 = 852.95;
const T_FULL = 854.34;
const N142 = 856.84;
const D004 = 858.15;
const T_COVERED = 859.37;
const G020 = 861.19;
const N143 = 864.16;
const T_LOOKED = 866.37;
const G021 = 868.14;
const T_SAID = 871.43;
const T_PASSED = 873.04;
const T_FORGOT = 875.4;
const N144 = 876.85;
const T_WIPED = 877.7;
const N145 = 880.13;
const T_WAITING = 881.66;
const T_MARRIED = 884.15;
const T_FIELD = 885.67;
const T_GAVE = 887.22;
const T_RINGS = 889.08;
const N146 = 890.43;
const T_CRIED = 893.26;
const T_STRAW = 894.65;
const N147 = 896.92;
const T_GTA = 897.95;
const T_TINY = 899.38;
const T_GOOD = 901.53;
const T_TRACTOR = 903.03;
const N148 = 905.38;
const T_HANGS = 906.35;
const R1 = 909.15;
const R2 = 909.93;
const R3 = 910.62;
const T_STAYS = 911.5;
const N149 = 914.71;
const N150 = 917.13;
const T_ONLY = 919.0;
const N151 = 921.25;
const T_SCARE = 923.66;
const T_MESSI = 925.12;
const N152 = 926.51;
const END9 = 927.75;

// ---------------------------------------------------------------- places
const SP: V3 = [POLE[0], 0.7, POLE[2]];
const POLE_H = STUD * 2.3 * 5;
const BAR_Y = SP[1] + POLE_H * 0.68;
const LADDER: V3 = [0, 0, -23.55];
const LEO0: V3 = [0, 0, -24.4];
const LEO_SIDE: V3 = [1.7, 0, -24.7];
const SPD0: V3 = [0, 0, -27.1];
const G_GATE: V3 = [-1.7, 0, -11.25];
const YARD_G: V3 = [1.2, 0, -10.4];
const YARD_LEO: V3 = [2.6, 0, -10.0];
const DOUG_Y: V3 = [0.2, 0, -8.6];
const CHAIR: V3 = [2.3, F, HOUSE.z1 + 1.45];
const PORCH_LEO: V3 = [1.25, F, HOUSE.z1 + 2.05];
const ARCH: V3 = [5.5, 0, -18.2];
const COUCH_G: V3 = [-0.25, F, 3.62];
const COUCH_L: V3 = [0.68, F, 3.62];
const MAILBOX: V3 = [3.2, 0, ROAD_Z - 3.4];

// ---------------------------------------------------------------- poses
const CLIMB_A: P = {...CLING};
const CLIMB_B: P = {...CLING, la: [d(120), 0, d(-20)], le: [d(60), 0, 0], ra: [d(150), 0, d(30)], re: [d(40), 0, 0], ll: [d(10), 0, d(-14)], lk: [d(-20), 0, 0], rl: [d(40), 0, d(14)], rk: [d(-60), 0, 0]};
const LADDER_UP: P = {la: [d(150), 0, d(-10)], le: [d(40), 0, 0], ra: [d(110), 0, d(10)], re: [d(60), 0, 0], ll: [d(30), 0, 0], lk: [d(-40), 0, 0], head: [d(20), 0, 0]};
const LADDER_HANG: P = {la: [d(165), 0, d(-14)], le: [d(14), 0, 0], ra: [d(165), 0, d(14)], re: [d(14), 0, 0], head: [d(30), 0, 0]};
const PULL_ON: P = {la: [d(170), 0, d(-30)], le: [d(80), 0, 0], ra: [d(170), 0, d(30)], re: [d(80), 0, 0], head: [d(-20), 0, 0], ll: [0, 0, d(-6)], rl: [0, 0, d(6)]};
const TIGHT: P = {la: [d(20), 0, d(-30)], le: [d(40), 0, 0], ra: [d(20), 0, d(30)], re: [d(40), 0, 0], head: [d(-14), 0, d(10)], ll: [0, 0, d(-6)], rl: [0, 0, d(6)]};
const SHOUT_UP: P = {la: [d(150), 0, d(-30)], le: [d(30), 0, 0], ra: [d(150), 0, d(30)], re: [d(30), 0, 0], head: [d(16), 0, 0]};
const RUB: P = {lh: [-0.25, 1.45, -0.75], rh: [0.25, 1.45, -0.75], hw: [1, 1, 0], head: [d(-6), 0, 0]};
const SHAKE_ARM_A: P = {la: [d(40), 0, d(-60)], le: [d(10), 0, 0], ra: [d(40), 0, d(60)], re: [d(10), 0, 0], torso: [0, d(14), 0]};
const SHAKE_ARM_B: P = {...SHAKE_ARM_A, torso: [0, d(-14), 0]};
const EAR: P = {rh: [0.72, 1.55, -0.2], hw: [0, 1, 0], la: [d(14), 0, d(-8)], head: [d(4), d(-10), 0]};
const LETTER: P = {ra: [d(78), d(-6), d(-4)], re: [d(10), 0, 0], la: [d(40), 0, d(10)], le: [d(70), 0, 0], head: [d(-8), 0, 0]};
const HOLD_PHOTO: P = {lh: [-0.2, 0.9, -1.0], rh: [0.2, 0.9, -1.0], hw: [1, 1, 0], head: [d(-14), 0, 0]};
const SIT_PHOTO: P = SIT({lh: [-0.25, 0.85, -1.15], rh: [0.25, 0.85, -1.15], hw: [1, 1, 0], head: [d(-20), 0, 0]});
const SIT_WIPE: P = SIT({rh: [0.15, 1.45, -0.55], lh: [-0.25, 0.85, -1.15], hw: [1, 1, 0], head: [d(-4), 0, d(6)]});
const PAD: P = SIT({lh: [-0.22, 0.5, -1.25], rh: [0.22, 0.5, -1.25], hw: [1, 1, 0], head: [d(2), 0, 0]});
const PAD_LEAN: P = SIT({lh: [-0.22, 0.55, -1.3], rh: [0.22, 0.55, -1.3], hw: [1, 1, 0], head: [d(4), 0, d(-8)], torso: [d(-8), 0, d(-6)]});
const PAD_CHEER: P = SIT({la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], head: [d(14), 0, 0]});
const ARM_IN_ARM: P = {la: [d(30), 0, d(20)], le: [d(80), 0, 0], head: [d(4), 0, 0]};
const BOUQUET: P = {lh: [-0.1, 0.75, -0.9], rh: [0.1, 0.75, -0.9], hw: [1, 1, 0], head: [d(6), 0, 0]};
const RING_BOX: P = {lh: [-0.12, 0.8, -1.05], rh: [0.12, 0.8, -1.05], hw: [1, 1, 0], head: [d(-10), 0, 0]};
const HOLD_BOX: P = {lh: [-0.42, 0.55, -1.05], rh: [0.42, 0.55, -1.05], hw: [1, 1, 0], head: [d(-28), 0, 0]};
const HOLD_UP: P = {la: [d(120), 0, d(-14)], le: [d(10), 0, 0], ra: [d(120), 0, d(14)], re: [d(10), 0, 0], head: [d(10), 0, 0]};
const CLAP_A: P = {lh: [-0.12, 0.9, -1.0], rh: [0.12, 0.9, -1.0], hw: [1, 1, 0]};
const CLAP_B: P = {lh: [-0.4, 0.95, -0.95], rh: [0.4, 0.95, -0.95], hw: [1, 1, 0]};
const claps = (t0: number, t1: number, base: P = {}, per = 0.16) => {
	const out: ReturnType<typeof k>[] = [];
	for (let t = t0, i = 0; t < t1; t += per, i++) out.push(k(t, {...base, ...(i % 2 ? CLAP_A : CLAP_B)}, 'pop'));
	return out;
};
const alt = (t0: number, t1: number, a: P, b: P, per: number) => {
	const out: ReturnType<typeof k>[] = [];
	for (let t = t0, i = 0; t < t1; t += per, i++) out.push(k(t, i % 2 ? b : a, 'pop'));
	return out;
};
const sm = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ---------------------------------------------------------------- cast: the night at the pole
// Leo climbs the ladder, hangs the shirt on top of the pole, climbs down, steps aside
reg('farm', 'leoF9', {
	avatar: 'kai', fs: 'leo', start: LEO0, yaw0: 0, vis: [[N133 - 0.05, N137 - 0.05]],
	posFn: (t) => {
		if (t < N133 + 0.1) return undefined;
		const up = sm((t - N133 - 0.1) / 0.9) - sm((t - T_HUNG - 1.3) / 0.6);
		if (t > T_HUNG + 1.9) return undefined;
		return [0, up * 1.45, LADDER[2] - 0.35 + up * 0.42];
	},
	moves: [mv(T_HUNG + 1.95, T_HUNG + 2.6, LEO_SIDE)],
	turns: [tn(T_HUNG + 2.65, -0.6), tn(T_CLIMB, -0.75)],
	keys: [k(0, {head: [d(10), 0, 0]}), k(N133 + 0.1, LADDER_UP, 'pop'), k(T_HUNG - 0.1, LADDER_HANG), k(T_HUNG + 0.6, LADDER_UP), k(T_HUNG + 2.6, LOOK_UP), k(T_SPD, SCARED), k(T_SPREAD, LOOK_UP), k(I001, {...SCARED, head: [d(24), 0, 0]}), k(N135 + 0.8, {...CHEER, head: [d(30), 0, 0]})],
	faces: [f(0, 'sus'), f(T_SPD, 'worried'), f(N134, 'sus'), f(T_SMALL, 'laugh'), f(I001, 'shock'), f(N135 + 0.8, 'joy'), f(N136, 'smile')],
	ground: false,
});
// IShowSpeed: up the pole like a spider
reg('farm', 'spdC9', {
	avatar: 'speed_crow_tr', fs: 'crowN', start: SPD0, yaw0: 0, vis: [[N133 - 0.05, N134 + 0.1]], hat: 'straw', straw: true, fingers: true, eyes: 1,
	moves: [mv(T_SPD + 0.3, T_CLIMB, [0.45, 0, -22.55], true)],
	posFn: (t) => {
		if (t < T_CLIMB) return undefined;
		const u = sm((t - T_CLIMB) / (N134 - T_CLIMB - 0.4));
		return [0.45 * (1 - u), SP[1] * u, -22.55 + 0.55 * u];
	},
	keys: [k(0, {head: [d(36), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}), ...alt(T_CLIMB, N134 - 0.4, CLIMB_A, CLIMB_B, 0.32), k(N134 - 0.35, ARMS(2, 0))],
	faces: [f(0, 'glow'), f(T_CLIMB, 'happy')],
});
// IShowSpeed in the shirt: pulls it on (too small), arms out, SIUUUU, the crows; still all night; there for good
const SHIRT_ON = N134 + 0.1;
reg('farm', 'spdS9', {
	avatar: 'speed_shirt', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[SHIRT_ON, T_ONLY + 1.0]], hat: 'straw', straw: true, fingers: true, pole: true,
	eyes: (t) => (t < N137 ? 0.6 : 0),
	keys: [k(0, PULL_ON), k(T_SMALL - 0.1, TIGHT, 'pop'), k(T_SPREAD + 0.1, ARMS(0), 'pop'), k(T_SCREAM + 0.4, {...ARMS(0), head: [d(20), 0, 0]}), k(I001 - 0.05, SIUUU, 'pop'), k(N135 + 0.6, ARMS(2)),
		k(N146, ARMS(8, 10)), k(T_STRAW, ARMS(12, 10)), k(N147, ARMS(4))],
	faces: [f(0, 'glow'), f(T_SMALL, 'happy'), f(T_SCREAM, 'siuuu'), f(N135 + 0.8, 'happy'), f(N136 + 0.6, 'shut'), f(N137, 'day'), f(N145, 'happy'), f(T_CRIED, 'cry'), f(N147, 'happy')],
});
// the Messi shirt (from the last evening on)
reg('farm', 'spdM9', {
	avatar: 'speed_messi', fs: 'crowN', start: SP, yaw0: 0, ground: false, vis: [[T_ONLY + 1.0, END9 + 0.3]], hat: 'straw', straw: true, fingers: true, pole: true,
	eyes: (t) => (t < N151 ? 0.3 : t < N152 ? 0.8 : 1.4),
	keys: [k(0, ARMS(6)), k(T_MESSI, ARMS(4, 0)), k(N152 + 0.1, ARMS(-6, 0), 'pop')],
	faces: [f(0, 'neutral'), f(N151, 'glow'), f(N152 + 0.1, 'glow')],
});
// Grandad at the gate with his torch (still), then in the yard in the morning shouting; then to Doug
reg('farm', 'gGate9', {avatar: 'grandad', fs: 'grandad', start: G_GATE, yaw0: PI, hat: 'flat', vis: [[N133 - 0.05, N137 - 0.05]], keys: [k(0, {ra: [d(60), 0, d(-4)], re: [d(10), 0, 0], head: [d(6), 0, 0]}), k(I001, {...SCARED, head: [d(20), 0, 0]}), k(N135 + 1, {ra: [d(60), 0, d(-4)], head: [d(16), 0, 0]})], faces: [f(0, 'shock'), f(T_SMALL, 'sus'), f(I001, 'terror'), f(N136, 'shock')]});
reg('farm', 'gYard9', {
	avatar: 'grandad', fs: 'grandad', start: YARD_G, yaw0: PI, hat: 'flat', vis: [[N137 - 0.05, N143 - 0.05]],
	turns: [tn(N142 - 0.3, -0.7)],
	keys: [k(0, SHOUT_UP), ...alt(T_SHOUT, N138, SHOUT_UP, {...SHOUT_UP, la: [d(120), 0, d(-40)], ra: [d(120), 0, d(40)]}, 0.3), k(N138, POINT), k(N142 - 0.3, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}), k(G020, {ra: [d(70), d(-30), d(-6)], re: [d(20), 0, 0]})],
	faces: [f(0, 'shock'), f(N138, 'joy'), f(N142, 'sus'), f(G020, 'laugh')], talk: ['g020'],
});
reg('farm', 'leoPj9', {
	avatar: 'kai', fs: 'leo', start: [4.9, 0, 3.8], yaw0: PI, vis: [[T_RANDOWN - 0.1, N143 - 0.05]],
	moves: [mv(T_RANDOWN, T_RANDOWN + 1.2, [4.9, 0, -6.2], true), mv(T_RANDOWN + 1.2, N138 + 0.2, YARD_LEO, true)],
	turns: [tn(N138 + 0.25, PI - 0.15), tn(N142 - 0.3, -1.6)],
	keys: [k(0, 'idle'), k(N138 + 0.2, LOOK_UP), k(T_HOME, CHEER), k(N142, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}), k(D004, {head: [d(0), 0, d(8)]})],
	faces: [f(0, 'worried'), f(N138, 'shock'), f(T_HOME, 'joy'), f(N142, 'happy'), f(T_COVERED, 'laugh')],
});
// the ten scarecrows: asleep on their poles, climbing down, shaking out the straw, rubbing their eyes, walking home
const TEN = [...VICTIMS, {id: 'vDoug', avatar: 'doug', hat: 'cowboy' as const, who: 'Doug'}];
TEN.forEach((v, i) => {
	const p0 = VICTIM_POLES[i];
	const off = (i % 4) * 0.12;
	const down = T_SHAKING - 1.6 + off;
	const home: V3 = [p0[0] * 0.6 + 1.2, 0, p0[2] + 6.5];
	reg('farm', `ten${i}`, {
		avatar: v.avatar, fs: 'crowd', start: [p0[0], 0.45, p0[2]], yaw0: (i % 3 - 1) * 0.18, vis: [[N138 - 0.1, N139 - 0.05]], straw: true, hat: v.hat === 'veil' || v.hat === 'post' ? v.hat : undefined, ground: false,
		posFn: (t) => (t < down ? [p0[0], 0.45, p0[2]] : t < down + 0.8 ? [p0[0], 0.45 * (1 - sm((t - down) / 0.8)), p0[2] + 0.5 * sm((t - down) / 0.8)] : undefined),
		moves: [mv(down + 0.8, down + 0.81, [p0[0], 0, p0[2] + 0.5]), mv(T_HOME + off, T_HOME + 5 + off, home)],
		keys: [k(0, ARMS(8)), k(down, CLING, 'pop'), k(down + 0.8, 'idle'), ...alt(T_SHAKING + off, T_RUB, SHAKE_ARM_A, SHAKE_ARM_B, 0.22), k(T_RUB + off, RUB, 'pop'), k(T_HOME + off, 'idle')],
		faces: [f(0, 'sleep'), f(down, 'shock'), f(T_RUB, 'sleep'), f(T_HOME, 'smile')],
	});
});
// the postman at the mailbox with his letters (a few years late)
reg('farm', 'post9', {
	avatar: 'fogg', fs: 'crowd', start: [1.2, 0, MAILBOX[2] - 3.2], yaw0: 0.4, hat: 'post', vis: [[N139 - 0.1, N140 - 0.05]],
	moves: [mv(N139, N139 + 1.1, [MAILBOX[0] - 0.1, 0, MAILBOX[2] - 0.8])],
	turns: [tn(N139 + 1.15, 0.05)],
	keys: [k(0, LETTER), k(T_LATE, {...LETTER, head: [d(4), d(-30), 0]}), k(T_LATE + 0.8, WAVE)],
	faces: [f(0, 'smile'), f(T_LATE, 'happy')],
	rHand: () => (
		<mesh position={[0, -0.55, -0.35]} rotation={[0, 0, 0]}>
			<boxGeometry args={[0.65, 0.42, 0.04]} />
			<meshStandardMaterial color="#efe8d8" roughness={0.8} />
		</mesh>
	),
});
// Gary finally answers his phone
reg('farm', 'gary9', {
	avatar: 'theo', fs: 'crowd', start: [3.6, 0, -15.2], yaw0: 0.2, vis: [[N140 - 0.1, N141 - 0.05]], straw: true,
	keys: [k(0, {rh: [0.35, 0.35, -1.25], hw: [0, 1, 0], head: [d(-20), 0, 0]}), k(N140 + 0.7, EAR, 'pop')],
	faces: [f(0, 'shock'), f(N140 + 0.7, 'worried'), f(X001 + 0.9, 'smile')],
	talk: ['x001'],
	rHand: () => <Phone ring={0.5} />,
});
// Doug got his hat back (and he's covered in crows)
reg('farm', 'doug9', {
	avatar: 'doug', fs: 'doug', start: DOUG_Y, yaw0: PI - 0.7, vis: [[N142 - 0.1, N143 - 0.05]], straw: true,
	hat: (t) => (t >= N142 + 0.55 ? 'cowboy' : undefined),
	keys: [k(0, {ra: [d(160), 0, d(10)], re: [d(30), 0, 0], head: [d(4), 0, 0]}), k(N142 + 0.5, {ra: [d(150), 0, d(10)], re: [d(60), 0, 0]}), k(D004, {la: [d(40), 0, d(-40)], le: [d(50), 0, 0], ra: [d(40), 0, d(40)], re: [d(50), 0, 0], head: [d(6), 0, d(10)]}), k(G020 + 0.6, {head: [d(-10), 0, 0]})],
	faces: [f(0, 'happy'), f(D004, 'shock'), f(T_COVERED, 'worried'), f(G020 + 1.2, 'sus')], talk: ['d004'],
});
// the porch: the photo from the attic; Grandma's story
reg('farm', 'gChair9', {
	avatar: 'grandad', fs: 'grandad', start: CHAIR, yaw0: 0, hat: 'flat', ground: false, vis: [[N143 - 0.1, N145 - 0.05]],
	turns: [tn(N143, 0.5)],
	keys: [k(0, SIT({head: [d(4), d(-20), 0]})), k(N143 + 1.2, SIT_PHOTO), k(G021 + 0.2, SIT({...SIT_PHOTO, head: [d(-4), d(-26), 0]})), k(T_FORGOT, SIT_PHOTO), k(T_WIPED - 0.1, SIT_WIPE, 'pop'), k(T_WIPED + 0.9, SIT({...SIT_PHOTO, head: [d(0), d(-30), 0]}))],
	faces: [f(0, 'neutral'), f(T_LOOKED, 'sus'), f(G021, 'neutral'), f(T_PASSED, 'worried'), f(N144, 'happy'), f(T_WIPED + 0.9, 'smile')],
	talk: ['g021'],
});
reg('farm', 'leoPorch9', {
	avatar: 'kai', fs: 'leo', start: PORCH_LEO, yaw0: 2.25, ground: false, vis: [[N143 - 0.1, N145 - 0.05]],
	keys: [k(0, HOLD_PHOTO), k(N143 + 1.2, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(-10), 0, 0]}), k(N144, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(0), 0, d(6)]})],
	faces: [f(0, 'sus'), f(G021, 'neutral'), f(T_PASSED, 'teary'), f(N144, 'smile')],
});
// Grandma (sepia memory): the shirt on his pole every summer
reg('farm', 'gma9', {avatar: 'grandma', fs: 'mom', start: [POLE[0] + 1.0, 0, POLE[2] + 0.35], yaw0: -PI / 2 + 0.55, vis: [[G021 + 0.3, T_PASSED - 0.05]], keys: [k(0, {la: [d(155), 0, d(-14)], le: [d(18), 0, 0], ra: [d(155), 0, d(14)], re: [d(18), 0, 0], head: [d(24), 0, 0]}), k(T_SAID, {la: [d(20), 0, d(-8)], ra: [d(60), 0, d(8)], head: [d(10), d(30), 0]})], faces: [f(0, 'smile'), f(T_SAID, 'joy')]});
// the wedding in Grandad's field (the bride, the groom, Grandad gives her away, Leo with the rings, everyone)
const AISLE0: V3 = [ARCH[0] - 0.4, 0, -11.9];
const BRIDE_AT: V3 = [ARCH[0] - 0.55, 0, ARCH[2] + 0.9];
reg('farm', 'bride9', {
	avatar: 'bride', fs: 'girl', start: AISLE0, yaw0: PI, hat: 'veil', vis: [[N145 - 0.1, N147 - 0.05]],
	moves: [mv(T_MARRIED, T_GAVE + 0.6, BRIDE_AT)],
	turns: [tn(T_GAVE + 0.7, PI / 2 + 0.2)],
	keys: [k(0, BOUQUET)], faces: [f(0, 'joy'), f(T_GAVE, 'happy'), f(T_RINGS, 'laugh')],
	rHand: () => (
		<group position={[0, -0.5, -0.2]}>
			{[[-0.12, 0, 0, '#f4f0f4'], [0.12, 0.04, 0.05, '#f6c8d8'], [0, 0.12, -0.04, '#ffffff'], [0.02, 0.02, 0.15, '#f2a8c0']].map(([x, y, z, c], i) => (
				<mesh key={i} position={[x as number, y as number, z as number]}>
					<sphereGeometry args={[0.16, 8, 6]} />
					<meshStandardMaterial color={c as string} roughness={0.8} />
				</mesh>
			))}
		</group>
	),
});
reg('farm', 'groom9', {avatar: 'dex', fs: 'crowd', start: [ARCH[0] + 0.55, 0, ARCH[2] + 0.9], yaw0: -PI / 2 - 0.2, vis: [[N145 - 0.1, N147 - 0.05]], keys: [k(0, {la: [d(10), 0, d(10)], le: [d(40), 0, 0], ra: [d(10), 0, d(-10)], re: [d(40), 0, 0]}), k(T_RINGS + 0.6, {ra: [d(70), 0, d(-6)], re: [d(30), 0, 0]})], faces: [f(0, 'smile'), f(T_GAVE + 0.6, 'joy')]});
reg('farm', 'gWed9', {
	avatar: 'grandad', fs: 'grandad', start: [AISLE0[0] + 0.62, 0, AISLE0[2]], yaw0: PI, hat: 'flat', vis: [[N145 - 0.1, N147 - 0.05]],
	moves: [mv(T_MARRIED, T_GAVE + 0.6, [BRIDE_AT[0] + 0.62, 0, BRIDE_AT[2] + 1.0]), mv(T_GAVE + 0.8, T_GAVE + 1.8, [ARCH[0] - 2.2, 0, ARCH[2] + 2.6])],
	turns: [tn(T_GAVE + 1.85, PI / 2 + 0.6)],
	keys: [k(0, ARM_IN_ARM), k(T_GAVE + 0.7, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}), k(T_RINGS + 0.8, {rh: [0.15, 1.45, -0.55], hw: [0, 1, 0], head: [d(-4), 0, d(6)]})],
	faces: [f(0, 'happy'), f(T_GAVE, 'smile'), f(T_RINGS, 'happy')],
});
reg('farm', 'leoRing9', {
	avatar: 'kai', fs: 'leo', start: [ARCH[0] + 1.9, 0, ARCH[2] + 2.8], yaw0: PI, vis: [[N145 - 0.1, N147 - 0.05]],
	moves: [mv(T_RINGS - 0.35, T_RINGS + 0.6, [ARCH[0] + 0.5, 0, ARCH[2] + 1.75])],
	turns: [tn(T_RINGS + 0.65, PI - 0.3)],
	keys: [k(0, RING_BOX)], faces: [f(0, 'smile'), f(T_RINGS, 'joy')],
	rHand: () => (
		<mesh position={[0, -0.55, -0.1]}>
			<boxGeometry args={[0.36, 0.26, 0.36]} />
			<meshStandardMaterial color="#b0202c" roughness={0.5} />
		</mesh>
	),
});
const GUESTS: [string, string, string?][] = [['ben', 'crowd'], ['tess', 'girl'], ['milo', 'crowd', 'flat'], ['remy', 'crowd'], ['skye', 'girl'], ['theo', 'crowd'], ['footy', 'crowd'], ['fogg', 'crowd', 'post'], ['doug', 'doug', 'cowboy'], ['mom', 'mom']];
GUESTS.forEach(([av, fs, hat], i) => {
	const row = Math.floor(i / 5);
	const col = i % 5;
	const side = col < 2 ? -1 : 1;
	const x = ARCH[0] + side * (1.3 + (col < 2 ? col : col - 2) * 0.95);
	const p: V3 = [x, 0, ARCH[2] + 4.0 + row * 1.25];
	reg('farm', `guest${i}`, {
		avatar: av, fs, start: p, yaw0: PI + side * 0.12, vis: [[N145 - 0.1, N147 - 0.05]], hat: hat as 'flat' | 'post' | 'cowboy' | undefined,
		keys: [k(0, {la: [d(8), 0, d(-6)], ra: [d(8), 0, d(6)], head: [d(4), d(side * -12), 0]}), ...claps(T_RINGS + 0.5 + (i % 3) * 0.05, T_RINGS + 1.8)],
		faces: [f(0, 'smile'), f(T_GAVE, 'happy'), f(T_RINGS + 0.4, 'joy')],
	}, 'stand');
});
// GTA 6 on the tiny TV all weekend (Grandad drives a tractor)
reg('farm', 'gCouch9', {avatar: 'grandad', fs: 'grandad', start: COUCH_G, yaw0: PI, hat: 'flat', ground: false, vis: [[N147 - 0.1, N148 - 0.05]], keys: [k(0, PAD), k(T_GOOD, PAD_LEAN), k(T_TRACTOR + 0.4, PAD), k(T_TRACTOR + 1.0, PAD_LEAN)], faces: [f(0, 'happy'), f(T_GOOD, 'laugh'), f(T_TRACTOR, 'joy')], rHand: () => <Pad />});
reg('farm', 'leoCouch9', {avatar: 'kai', fs: 'leo', start: COUCH_L, yaw0: PI, ground: false, vis: [[N147 - 0.1, N148 - 0.05]], keys: [k(0, PAD), k(T_GOOD, SIT({head: [d(0), d(40), 0], la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)]})), k(T_TRACTOR, PAD_CHEER)], faces: [f(0, 'joy'), f(T_GOOD, 'shock'), f(T_TRACTOR, 'laugh')], rHand: (t) => (t < T_GOOD ? <Pad /> : null)});
// every evening: Grandad hangs a new shirt on the pole (the box of shirts running out; the last one)
reg('farm', 'gEve9', {
	avatar: 'grandad', fs: 'grandad', start: [0.9, 0, -23.2], yaw0: -0.9, hat: 'flat', vis: [[N148 - 0.1, R1 - 0.05]],
	keys: [k(0, HOLD_UP), k(T_HANGS + 0.8, {...HOLD_UP, la: [d(160), 0, d(-14)], ra: [d(160), 0, d(14)]})], faces: [f(0, 'happy'), f(T_HANGS + 0.8, 'smile')],
});
reg('farm', 'gBox9', {
	avatar: 'grandad', fs: 'grandad', start: [0.7, F, HOUSE.z1 + 1.4], yaw0: 0.3, hat: 'flat', ground: false, vis: [[N149 - 0.1, T_ONLY - 0.05]],
	keys: [k(0, HOLD_BOX), k(N150 + 0.6, {...HOLD_BOX, head: [d(-6), d(30), 0]}), k(N150 + 1.4, HOLD_UP)], faces: [f(0, 'worried'), f(N150 + 1.0, 'sus'), f(N150 + 1.4, 'think')],
});
reg('farm', 'gLast9', {
	avatar: 'grandad', fs: 'grandad', start: [1.1, 0, -23.4], yaw0: -0.7, hat: 'flat', vis: [[T_ONLY - 0.1, N151 - 0.05]],
	keys: [k(0, {la: [d(160), 0, d(-14)], ra: [d(160), 0, d(14)], head: [d(24), 0, 0]}), k(T_ONLY + 1.1, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(20), 0, 0]})], faces: [f(0, 'sus'), f(T_ONLY + 1.1, 'worried')],
});

// ---------------------------------------------------------------- props
const Pad: React.FC = () => (
	<mesh position={[0, -0.5, -0.25]}>
		<boxGeometry args={[0.7, 0.18, 0.36]} />
		<meshStandardMaterial color="#1e2026" roughness={0.5} />
	</mesh>
);
/** the shirt on top of the pole (before he pulls it on) */
const TopShirt: React.FC<{t: number}> = ({t}) => (t >= T_HUNG && t < SHIRT_ON ? (
	<group position={[0, BAR_Y + 0.3, SP[2] - 0.14]} rotation={[0, PI, 0]}>
		<ClothSheet kind="ronaldo" s={1.2} />
	</group>
) : null);
const Ladder: React.FC<{t: number}> = ({t}) => (t < N137 ? <G id="wooden_ladder" p={LADDER} yaw={0} tilt={[0.28, 0]} s={0.62} /> : null);
const VictimPoles: React.FC = () => <>{VICTIM_POLES.map((p, i) => <Pole key={i} p={[p[0], 0.45, p[2]]} yaw={(i % 3 - 1) * 0.18} h={STUD * (i === 0 ? 1.2 : 1) * 5} />)}</>;
/** crows on IShowSpeed (from the SIUUU night on) and on Doug */
const CROW_SPOTS: V3[] = [[0, 0.62, 0], [0.5, 0.05, 0], [-0.55, 0.05, 0.05], [1.0, -0.05, 0], [-1.0, -0.05, 0], [0.25, 0.7, 0.1], [-0.3, 0.68, -0.05]];
const CrowsOn: React.FC<{t: number; id: string; n?: number; from: number}> = ({t, id, n = 7, from}) => {
	if (t < from) return null;
	const a = ALL.farm[id];
	if (!stateOf(a, t).visible) return null;
	const h = headOf(a, t);
	const s = stateOf(a, t);
	return (
		<>
			{CROW_SPOTS.slice(0, n).map((c, i) => {
				const x = Math.cos(s.yaw) * c[0] + Math.sin(s.yaw) * c[2];
				const z = -Math.sin(s.yaw) * c[0] + Math.cos(s.yaw) * c[2];
				return <Crow key={i} p={[h[0] + x, h[1] + c[1] - (i > 0 && i < 5 ? 0.3 : 0), h[2] + z]} yaw={s.yaw + (i % 2 ? 0.8 : -0.6)} t={t} seed={i + 3} />;
			})}
		</>
	);
};
/** straw falling from his eyes (he cried) */
const StrawTears: React.FC<{t: number}> = ({t}) => {
	if (t < T_STRAW - 0.3 || t > N147) return null;
	const h = headOf(ALL.farm.spdS9, t);
	return (
		<>
			{Array.from({length: 10}, (_, i) => {
				const ph = ((t - T_STRAW + i * 0.17) % 1.2 + 1.2) % 1.2;
				const side = i % 2 ? 1 : -1;
				return (
					<mesh key={i} position={[h[0] + side * 0.16 + Math.sin(i * 3) * 0.03, h[1] + 0.05 - ph * 1.6, h[2] + 0.3 + ph * 0.1]} rotation={[0.4 + i, 0, 0.6 * side]}>
						<cylinderGeometry args={[0.008, 0.008, 0.12, 3]} />
						<meshStandardMaterial color="#e6c460" />
					</mesh>
				);
			})}
		</>
	);
};
/** the wedding arch (flowers) and a few white chairs */
const Arch: React.FC = () => (
	<group position={ARCH}>
		{[-1.1, 1.1].map((x) => (
			<mesh key={x} position={[x, 1.25, 0]} castShadow>
				<boxGeometry args={[0.12, 2.5, 0.12]} />
				<meshStandardMaterial color="#f4f0ea" roughness={0.7} />
			</mesh>
		))}
		<mesh position={[0, 2.5, 0]} castShadow>
			<boxGeometry args={[2.5, 0.14, 0.14]} />
			<meshStandardMaterial color="#f4f0ea" roughness={0.7} />
		</mesh>
		{Array.from({length: 22}, (_, i) => {
			const u = i / 21;
			const x = u < 0.3 ? -1.1 : u > 0.7 ? 1.1 : -1.1 + ((u - 0.3) / 0.4) * 2.2;
			const y = u < 0.3 ? 0.6 + (u / 0.3) * 1.9 : u > 0.7 ? 2.5 - ((u - 0.7) / 0.3) * 1.9 : 2.55;
			return (
				<mesh key={i} position={[x + Math.sin(i * 7) * 0.06, y, 0.08]}>
					<sphereGeometry args={[0.11, 8, 6]} />
					<meshStandardMaterial color={['#f6c8d8', '#ffffff', '#f2a8c0', '#fff0b0'][i % 4]} roughness={0.8} />
				</mesh>
			);
		})}
	</group>
);
/** the GTA 6 game on Grandad's tiny TV: a city street, a red tractor in the middle of the road */
const gameTex = (t: number) => {
	const c = document.createElement('canvas');
	c.width = 320;
	c.height = 240;
	const g = c.getContext('2d')!;
	const sky = g.createLinearGradient(0, 0, 0, 120);
	sky.addColorStop(0, '#ff7ab8');
	sky.addColorStop(1, '#ffc078');
	g.fillStyle = sky;
	g.fillRect(0, 0, 320, 120);
	for (let i = 0; i < 9; i++) {
		g.fillStyle = ['#3a2a5a', '#2c3a6a', '#4a2a4a'][i % 3];
		const w = 26 + (i * 13) % 20;
		const h = 40 + (i * 37) % 60;
		g.fillRect(i * 36 - ((t * 40) % 36), 120 - h, w, h);
	}
	// palm trees
	g.strokeStyle = '#1c2a1c';
	g.lineWidth = 4;
	for (let i = 0; i < 3; i++) {
		const x = 40 + i * 110 - ((t * 60) % 110);
		g.beginPath();
		g.moveTo(x, 130);
		g.lineTo(x + 6, 70);
		g.stroke();
	}
	g.fillStyle = '#3a3a44';
	g.beginPath();
	g.moveTo(0, 240);
	g.lineTo(130, 120);
	g.lineTo(190, 120);
	g.lineTo(320, 240);
	g.fill();
	g.fillStyle = '#f0e070';
	for (let i = 0; i < 6; i++) {
		const v = ((i / 6 + t * 0.8) % 1);
		const y = 120 + v * v * 120;
		g.fillRect(158 - v * 3, y, 4 + v * 6, 4 + v * 10);
	}
	// the tractor (Grandad)
	g.fillStyle = '#c8282a';
	g.fillRect(130, 170, 60, 30);
	g.fillRect(160, 150, 26, 22);
	g.fillStyle = '#151515';
	g.beginPath();
	g.arc(140, 202, 13, 0, PI * 2);
	g.arc(182, 205, 9, 0, PI * 2);
	g.fill();
	g.fillStyle = '#ffffff';
	g.font = 'bold 18px sans-serif';
	g.fillText('GTA VI', 10, 230);
	g.fillStyle = '#7cf07c';
	g.fillText('$ 1,000,000', 205, 24);
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	return tx;
};
const Screen: React.FC<{t: number}> = ({t}) => {
	const tex = React.useMemo(() => gameTex(Math.round(t * 12) / 12), [Math.round(t * 12)]);
	return (
		<mesh position={[0.2, F + 0.8 + 0.2, 0.6 + 0.2]}>
			<planeGeometry args={[0.44, 0.31]} />
			<meshBasicMaterial map={tex} toneMapped={false} />
		</mesh>
	);
};
/** a car driving down Mill Road at night (headlights) */
const CAR_Z = ROAD_Z + 1.4;
const carX = (t: number) => -70 + (t - N151 + 0.3) * 13 * (1 - 0.45 * sm((t - T_SCARE) / 2.5));
const NightCar: React.FC<{t: number}> = ({t}) => {
	const tg = React.useMemo(() => new THREE.Object3D(), []);
	const x = carX(t);
	tg.position.set(x + 20, 0, CAR_Z);
	tg.updateMatrixWorld();
	return (
		<>
			<G id="car_NormalCar1" p={[x, 0, CAR_Z]} yaw={PI / 2} />
			<primitive object={tg} />
			<spotLight position={[x + 2.2, 0.8, CAR_Z]} target={tg} angle={0.5} penumbra={0.5} intensity={30} distance={40} decay={1.2} color="#fff4d8" />
		</>
	);
};

// ---------------------------------------------------------------- scenes
const POLE9 = (tod: Tod, focus: V3 = POLE, area = 14, extra?: (t: number) => React.ReactNode, hide?: string[]) => (t: number) =>
	farm(tod, focus, {
		area,
		hide,
		extra: (tt) => (
			<>
				<Ladder t={tt} />
				<TopShirt t={tt} />
				{tt >= T_CROWS - 0.2 && tt < T_CROWS + 3 && <Flock c={[SP[0], 3.2, SP[2]]} t={tt} t0={T_CROWS - 0.2} n={26} land={[SP[0], 3.25, SP[2]]} />}
				<CrowsOn t={tt} id="spdS9" from={T_CROWS + 2.6} />
				<StrawTears t={tt} />
				{tt >= N138 - 0.1 && tt < N139 && <VictimPoles />}
				{tt >= N145 - 0.1 && tt < N147 && <Arch />}
				{extra?.(tt)}
			</>
		),
	})(t);
const YARD9 = (focus: V3, hide?: string[]) => (t: number) => farm('day', focus, {area: 14, hide, extra: (tt) => <><CrowsOn t={tt} id="doug9" n={5} from={0} /><CrowsOn t={tt} id="spdS9" from={0} /></>})(t);
const SEPIA = -0.62;
const memory = (cam: CamFn) => (t: number) =>
	farm('gold', POLE, {area: 14, sat: SEPIA, hide: ['spdS9', 'leoF9', 'gGate9'], extra: (tt) => <><PhotoBorder cam={cam} t={tt} /><G id="scarecrow_deco" p={[POLE[0], 0, POLE[2]]} yaw={0} /><group position={[POLE[0] + 0.45, 1.55, POLE[2] + 0.42]} rotation={[0, 0.15, 0]}><ClothSheet kind="ronaldo" s={0.78} /></group></>})(t);
const PORCH9 = (t: number) => {
	const a = ALL.farm.gChair9;
	const h = headOf(a, t);
	const s = stateOf(a, t);
	const held = t >= N143 + 1.0;
	const ph: V3 = held ? [h[0] + Math.sin(s.yaw) * 0.42, h[1] - 0.42, h[2] + Math.cos(s.yaw) * 0.42] : [PORCH_LEO[0] + Math.sin(2.25) * 0.4, PORCH_LEO[1] + 0.95, PORCH_LEO[2] + Math.cos(2.25) * 0.4];
	return farm('day', [1.5, F, HOUSE.z1 + 1.5], {area: 12, extra: () => <Photo p={ph} yaw={held ? s.yaw + PI : 2.25 + PI} pitch={-0.7} flip={0} />})(t);
};
const ROOM9 = (t: number) => farm('day', [0.2, F, 2.4], {area: 10, house: {lamps: 0.8, front: <Screen t={t} />}})(t);
const ROAD9 = (t: number) => farm('night', [0, 0, 0], {area: 30, extra: (tt) => <NightCar t={tt} />})(t);
const BOX9 = (t: number) => farm('day', [1, F, HOUSE.z1 + 1.5], {area: 12, extra: (tt) => {
	const a = ALL.farm.gBox9;
	const h = headOf(a, tt);
	const s = stateOf(a, tt);
	const up = tt >= N150 + 1.4;
	return (
		<>
			{!up && <GtaBox p={[h[0] + Math.sin(s.yaw) * 0.45, h[1] - 0.95, h[2] + Math.cos(s.yaw) * 0.45]} yaw={s.yaw} s={1.6} />}
			{up && <group position={[h[0] + Math.sin(s.yaw) * 0.42, h[1] + 0.62, h[2] + Math.cos(s.yaw) * 0.42]} rotation={[0, s.yaw + PI, 0]}><ClothSheet kind="messi" s={0.7} /></group>}
		</>
	);
}})(t);

const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};
const inRoom = (cam: CamFn): CamFn => (t) => {
	const p = cam(t);
	return {...p, pos: [Math.min(3.6, Math.max(-3.6, p.pos[0])), Math.min(HOUSE.ceil - 0.25, Math.max(F + 0.8, p.pos[1])), Math.min(4.7, Math.max(0.35, p.pos[2]))]};
};
const hd = (id: string, up = 0) => (t: number) => headOf(ALL.farm[id], t, up);
const SPH = (t: number) => headOf(ALL.farm[t < SHIRT_ON ? 'spdC9' : 'spdS9'], t);

// ---------------------------------------------------------------- shots
// n133: I climbed up and hung the shirt on top of the pole; IShowSpeed climbed up after it, like a spider
S(N133 - 0.05, (t) => lookFrom([0, 2.0, -23.0], -0.9 + (t - N133) * 0.04, 10, 5.0, 46), 'farm', POLE9('dusk'));
S(T_HUNG - 0.05, fixed([1.9, 2.7, -25.8], [0, 3.1, -22.4], 44, [0, 0, 0], T_HUNG), 'farm', POLE9('dusk'));
S(T_SPD - 0.05, (t) => lookFrom(hd('spdC9', -0.3)(t), -0.35, 10, 4.2, 46), 'farm', POLE9('dusk'));
S(T_LONG - 0.05, (t) => lookFrom([0.2, 3.0, -22.3], 0.6 + (t - T_LONG) * 0.12, 10, 7.0, 48), 'farm', POLE9('dusk'));
// n134: pulled the shirt on; way too small; arms out wide; and he screamed
S(N134 - 0.05, (t) => lookFrom(SPH(t), 0.15, -6, 3.6, 44), 'farm', POLE9('dusk'));
S(T_SMALL - 0.05, (t) => lookFrom([0, 2.6, -22], 0.5, 4, 6.2, 46), 'farm', POLE9('dusk'));
S(T_SPREAD - 0.05, (t) => lookFrom([0, 2.4, -22], 0.1, -8, 6.8 - (t - T_SPREAD) * 0.6, 48), 'farm', POLE9('dusk'));
// i001: SIUUUUU!
S(I001 - 0.12, SH((t) => lookFrom(SPH(t), 0.05, 14, 4.4 - (t - I001) * 0.8, 46), 0.09, I001 - 0.1, I001 + 0.9), 'farm', POLE9('dusk'));
// n135: every crow for three miles came back and landed on him
S(N135 - 0.05, (t) => lookFrom([0, 4, -22], 0.6, 18, 22 - (t - N135) * 1.5, 52), 'farm', POLE9('dusk', POLE, 24));
S(T_CROWS + 0.6, (t) => lookFrom([0, 3.0, -22], -0.3, 4, 5.0, 46), 'farm', POLE9('dusk'));
// n136: and then he didn't move again; all night
S(N136 - 0.05, (t) => lookFrom([0, 2.6, -22], 0.25, 6, 8.5 + (t - N136) * 0.5, 44), 'farm', POLE9('night'));
// n137: the next morning: Grandad shouting in the yard; I ran down in my pyjamas
S(N137 - 0.05, (t) => lookFrom([0, 1, -14], PI + 0.4, 14, 16, 50), 'farm', YARD9([0, 0, -12]));
S(T_SHOUT - 0.05, onA('farm', 'gYard9', T_SHOUT, {dist: 3.0, off: 0.2, pitch: 4, fov: 42}), 'farm', YARD9(YARD_G));
S(T_RANDOWN - 0.05, (t) => lookFrom(hd('leoPj9', -0.3)(t), PI + 0.2, 8, 4.0, 46), 'farm', YARD9([4, 0, -2]));
// n138: the scarecrows climbing down, all ten; shaking out the straw, rubbing their eyes, walking home
S(N138 - 0.05, (t) => lookFrom([0, 1, -21], 0.0, 26, 15, 50), 'farm', POLE9('day', [0, 0, -21], 22));
S(T_TEN - 0.05, (t) => lookFrom([VICTIM_POLES[2][0], 0.9, VICTIM_POLES[2][2]], 0.4, 10, 3.6, 46), 'farm', POLE9('day', VICTIM_POLES[2], 14));
S(T_SHAKING - 0.05, (t) => lookFrom([VICTIM_POLES[0][0], 1.0, VICTIM_POLES[0][2] + 0.5], 0.3, 8, 3.2, 46), 'farm', POLE9('day', VICTIM_POLES[0], 14));
S(T_RUB - 0.05, (t) => lookFrom([VICTIM_POLES[1][0], 1.0, VICTIM_POLES[1][2] + 0.5], -0.25, 8, 3.0, 44), 'farm', POLE9('day', VICTIM_POLES[1], 14));
S(T_HOME - 0.05, (t) => lookFrom([0, 0.8, -17 - (t - T_HOME) * 0.8], -0.4, 24, 12, 50), 'farm', POLE9('day', [0, 0, -16], 22));
// n139: the postman delivered his letters; a few years late, but he did it
S(N139 - 0.05, (t) => lookFrom(hd('post9', -0.1)(t), 0.3, 8, 3.4, 44), 'farm', farm('day', MAILBOX, {area: 12}));
// n140: Gary finally answered his phone; x001: "Hi, Mum. Yeah. Sorry. I'm on my way."
S(N140 - 0.05, onA('farm', 'gary9', N140, {dist: 2.8, off: 0.3, pitch: 4, fov: 42}), 'farm', POLE9('day', [3.6, 0, -15], 12));
// n141: my trainers on the porch, full of straw, laces still in a double knot
S(N141 - 0.05, fixed([-2.5, F + 0.95, HOUSE.z1 + 0.28], [-1.35, F + 0.1, HOUSE.z1 + 1.05], 44, [0.03, 0, 0], N141), 'farm', farm('day', [-1.6, F, HOUSE.z1 + 1], {area: 10, extra: () => <><pointLight position={[-1.3, F + 1.6, HOUSE.z1 + 1.4]} intensity={4} distance={5} decay={1.4} color="#fff1dc" /><hemisphereLight args={['#fff6e6', '#b8a890', 0.6]} /></>}));
// n142: Doug got his hat back. d004: "Boss? What happened? Why am I covered in crows?" g020: "Long story, Doug. Go milk the cows."
S(N142 - 0.05, onTwo('farm', 'doug9', 'gYard9', N142, {dist: 4.4, fov: 46, off: -0.35}), 'farm', YARD9(DOUG_Y, ['leoPj9']));
S(T_COVERED - 0.05, onTwo('farm', 'doug9', 'gYard9', T_COVERED, {dist: 4.2, fov: 46}), 'farm', YARD9(DOUG_Y, ['leoPj9']));
S(G020 - 0.05, onTwo('farm', 'gYard9', 'doug9', G020, {dist: 4.2, fov: 44, off: 0.4}), 'farm', YARD9(YARD_G, ['leoPj9']));
S(G020 + 1.4, onTwo('farm', 'doug9', 'gYard9', G020 + 1.4, {dist: 4.0, fov: 44, off: 0.45}), 'farm', YARD9(DOUG_Y, ['leoPj9']));
// n143: I showed Grandad the photo from the attic; he looked at it for a long time
S(N143 - 0.05, onTwo('farm', 'gChair9', 'leoPorch9', N143, {dist: 3.6, fov: 46, yaw: 0.3}), 'farm', PORCH9);
S(T_LOOKED - 0.05, onTwo('farm', 'gChair9', 'leoPorch9', T_LOOKED, {dist: 3.2, fov: 42, off: -0.2}), 'farm', PORCH9);
// g021: your grandmother hung that shirt on his pole every summer (sepia memory); after she passed... I forgot why
const CAM_MEM: CamFn = (t) => lookFrom([POLE[0] + 0.5, 1.4, POLE[2] + 0.2], 0.45 + (t - G021) * 0.03, 6, 4.2, 44);
S(G021 + 0.25, CAM_MEM, 'farm', memory(CAM_MEM));
S(T_PASSED - 0.05, onA('farm', 'gChair9', T_PASSED, {dist: 2.6, off: 0.25, pitch: 4, fov: 38}), 'farm', PORCH9);
S(T_FORGOT - 0.05, onTwo('farm', 'leoPorch9', 'gChair9', T_FORGOT, {dist: 3.4, fov: 44, off: -0.3}), 'farm', PORCH9);
// n144: he smiled, wiped his eyes, said I could keep the photo
S(N144 - 0.05, onA('farm', 'gChair9', N144, {dist: 2.6, off: 0.3, pitch: 6, fov: 40}), 'farm', PORCH9);
S(878.6, onTwo('farm', 'gChair9', 'leoPorch9', 878.6, {dist: 3.4, fov: 46, yaw: 0.35}), 'farm', PORCH9);
// n145: the bride: married that afternoon in Grandad's field; Grandad gave her away; I carried the rings
S(N145 - 0.05, onTwo('farm', 'bride9', 'gWed9', N145, {dist: 4.5, fov: 46}), 'farm', POLE9('gold', [ARCH[0], 0, -15], 16, undefined, ['guest0', 'guest2', 'guest5', 'guest7']));
S(T_MARRIED - 0.05, (t) => lookFrom([ARCH[0], 1.2, ARCH[2] + 2.5], PI - 0.15, 18, 6.8 - (t - T_MARRIED) * 0.3, 48), 'farm', POLE9('gold', [ARCH[0], 0, -15], 16));
S(T_GAVE - 0.05, onTwo('farm', 'bride9', 'gWed9', T_GAVE, {dist: 4.4, fov: 46}), 'farm', POLE9('gold', [ARCH[0], 0, -16], 14, undefined, ['guest0', 'guest2', 'guest5', 'guest7']));
S(T_RINGS - 0.05, (t) => ({...onA('farm', 'leoRing9', T_RINGS + 0.6, {dist: 3.2, off: 0.3, pitch: 10, fov: 44})(t), near: 2.0}), 'farm', POLE9('gold', [ARCH[0], 0, -16], 14, undefined, ['guest0', 'guest2', 'guest5', 'guest7']));
// n146: IShowSpeed watched the whole thing from his pole; he cried; some straw came out of his eyes
S(N146 - 0.05, (t) => lookFrom([2.5, 1.5, -19], -0.9, 14, 9 + (t - N146) * 0.3, 48), 'farm', POLE9('gold', [2, 0, -19], 16));
S(T_CRIED - 0.05, (t) => lookFrom(SPH(t), 0.1, -4, 3.0 - (t - T_CRIED) * 0.12, 40), 'farm', POLE9('gold'));
// n147: me and Grandad played GTA 6 on his tiny TV all weekend; he drives everywhere on a tractor
S(N147 - 0.05, inRoom(fixed([1.9, F + 1.5, 1.4], [0.2, F + 0.9, 3.4], 50, [0, 0, 0.03], N147)), 'farm', ROOM9);
S(T_TINY - 0.05, inRoom(fixed([0.2, F + 1.2, 2.3], [0.2, F + 1.0, 0.6], 40, [0, 0, -0.08], T_TINY)), 'farm', ROOM9);
S(T_GOOD - 0.05, inRoom(fixed([0.25, F + 1.25, 1.05], hd('gCouch9', -0.1), 46, [0, 0, 0], T_GOOD)), 'farm', ROOM9);
S(T_TRACTOR - 0.05, inRoom(fixed([0.2, F + 1.05, 1.5], [0.2, F + 1.0, 0.6], 34, [0, 0, -0.05], T_TRACTOR)), 'farm', ROOM9);
// n148: every evening Grandad hangs a new football shirt on the pole: Ronaldo, Ronaldo, Ronaldo; arms out all night, happy
S(N148 - 0.05, (t) => lookFrom([0, 2.0, -22], 0.5, 6, 6.0, 46), 'farm', POLE9('gold'));
S(R1 - 0.05, () => lookFrom([0, 2.6, -22], 0.3, -4, 5.5, 44), 'farm', POLE9('gold'));
S(R2 - 0.05, () => lookFrom([0, 2.6, -22], -0.4, -2, 5.0, 44), 'farm', POLE9('pink'));
S(R3 - 0.05, () => lookFrom([0, 2.6, -22], 0.05, -6, 4.6, 44), 'farm', POLE9('dusk'));
S(T_STAYS - 0.05, (t) => lookFrom([0, 2.6, -22], 0.2, 4, 7 + (t - T_STAYS) * 0.4, 46), 'farm', POLE9('night'));
// n149: but Grandad's running out of Ronaldo shirts; n150: last week he ran out completely
S(N149 - 0.05, onA('farm', 'gBox9', N149, {dist: 3.0, off: -0.6, pitch: 14, fov: 44}), 'farm', BOX9);
// so he hung up the only shirt he had left
S(T_ONLY - 0.05, (t) => lookFrom([0.4, 2.0, -22.6], 0.6, 6, 5.5, 46), 'farm', POLE9('dusk'));
// n151: so if you ever drive down Mill Road at night, and the scarecrow in the field is wearing a Messi shirt
S(N151 - 0.05, (t) => { const x = carX(t); return {pos: [x - 7, 2.0, CAR_Z + 4.5], look: [x + 2, 0.8, CAR_Z], fov: 48}; }, 'farm', ROAD9);
S(T_SCARE - 0.05, (t) => { const x = carX(t); return {pos: [x + 0.2, 1.25, CAR_Z - 0.2], look: [0, 2.6, -22], fov: 34 - (t - T_SCARE) * 5}; }, 'farm', ROAD9);
S(T_MESSI - 0.05, (t) => lookFrom([0, 2.7, -22], 0.02, -2, 4.2 - (t - T_MESSI) * 0.4, 40), 'farm', ROAD9);
// n152: don't stop the car
S(N152 - 0.05, SH((t) => lookFrom(SPH9(t), 0.0, -2, 2.4 - (t - N152) * 0.5, 38), 0.02, N152, END9), 'farm', ROAD9);
function SPH9(t: number) {
	return headOf(ALL.farm.spdM9, t);
}
void [WAVE, POINT, mv, ROAD_Z, LEO_SIDE];
