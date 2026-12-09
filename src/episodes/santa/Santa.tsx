/**
 * "IShowSpeed Is Your Secret Santa" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~118 s.
 * Rule: every class does Secret Santa and the hat holds one extra name. Whoever pulls it gets IShowSpeed and must give
 * him a present he likes by Christmas Eve, or he takes you. Leo pulls the red paper; toy shop, Mum, the hall mirror;
 * at midnight the tall slim IShowSpeed comes down the chimney, opens a mirror, sees himself: SIUUU. Morning: a signed
 * Ronaldo shirt. New Year: Leo pulls the red name again.
 * Six places (playbook 11c): snowy street (day + night), the class party, the toy shop, the kitchen, the roof at night,
 * the Christmas living room. Wide/medium cameras (3.5-6 m), close only on IShowSpeed and two key reactions.
 */
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader, RbModel} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, glow, std, TodLights} from '../town1/Sets';
import {DiningRoom, WinterStreet} from '../numbers/Winter';
import {RoomLights} from '../speed/SpeedSets';
import {
	ALL, Cast, CHEER, cl, d, drone, END, f, FPS, headOf, k, LS, mv, onA, onP, onTwo, PI, POINT, Post, reg, ROOM_BOX, run,
	S, SCARED, SH, SHOTS, SHOT_INFO, SIUUU, st, stateOf, tn, WAVE, yawTo, HANDS_HIPS, LOOK_UP, circle,
} from './core';
import {
	ClassXmas, Football, GIFT, GoldChain, HeldMirror, HeldPresent, LIV, LivingXmas, NameHat, NamePaper, Poster, Present, SantaHat, Shirt, STEP, ToyShop, TREE,
} from './Sets';
import FILES from './facefiles.json';

export const SANTA_FPS = FPS;
export const SANTA_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);

// ---------------------------------------------------------------- times (s, from public/santa/timings.json)
const N01 = 0.19;
const T_HAT = 3.25; // "And every year ... in the hat"
const N02 = LS('n02');
const T_ISP = 7.15;
const T_GIVE = 8.08;
const T_IF = 10.43;
const T_TAKES = 11.21;
const N03 = LS('n03');
const N04 = LS('n04');
const T01 = LS('t01');
const N05 = LS('n05');
const T_THEO = 20.69; // "Theo got Mia"
const T_LEOS = 21.46; // "Then it was Leo's turn"
const N06 = LS('n06');
const T_WRITTEN = 23.84;
const T_RED = 25.86;
const T_ISP2 = 26.81;
const N07 = LS('n07');
const T_MRS = 29.11;
const K01 = LS('k01');
const N08 = LS('n08');
const T_OLIVER = 33.73;
const T_RONALDO = 35.16;
const T_PERFECT = 36.61;
const T_MESSI = 37.71;
const N09 = LS('n09');
const N10 = LS('n10');
const N11 = LS('n11');
const T_BALLS = 44.69;
const T_CHAINS = 45.38;
const T_ROBOT = 46.1;
const T_NONE = 47.24;
const N12 = LS('n12');
const M01 = LS('m01');
const N13 = LS('n13');
const T_STILL = 54.72; // "and Leo still had nothing"
const T_WALKED = 56.13;
const T_MIRROR = 56.95;
const T_IDEA = 57.95;
const N14 = LS('n14');
const T_TREE = 59.43;
const T_BED = 60.08;
const N15 = LS('n15');
const T_LANDED = 62.04;
const T_NOTSOFT = 62.39;
const T_HEAVY = 63.8;
const T_FOOT = 64.86;
const T_ANOTHER = 65.5;
const N16 = LS('n16');
const N17 = LS('n17');
const T_LEGS = 68.45;
const T_BODY = 69.87;
const T_UNFOLD = 70.49;
const N18 = LS('n18');
const T_TALL = 73.13;
const T_THIN = 75.03;
const T_ARMS = 75.8;
const T_HAT2 = 77.39;
const T_GRIN = 78.83;
const T_TEETH = 80.13;
const T_EYES = 81.09;
const N19 = LS('n19');
const T_TREE2 = 83.23;
const T_SNIFF = 84.43;
const T_SHOOK = 85.15;
const S01 = LS('s01');
const N20 = LS('n20');
const T_RIP = 87.51;
const T_INSIDE = 88.62;
const T_SAW = 90.41;
const N21 = LS('n21');
const S02 = LS('s02');
const N22 = LS('n22');
const T_CLIMBED = 98.81;
const T_GONE = 100.0;
const N23 = LS('n23');
const T_TREE3 = 102.09;
const T_SHIRT = 104.2;
const N24 = LS('n24');
const N25 = LS('n25');
const T_PULLED = 110.56;
const T_RED2 = 111.97;
const N26 = LS('n26');
const T_ISP3 = 113.34;

// ---------------------------------------------------------------- poses
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const HOLD_UP = P({rh: [0.3, 0.55, -1.35], lh: [-0.3, 0.55, -1.35], hw: [1, 1, 0], head: [d(-12), 0, 0]});
const REACH = P({ra: [d(105), 0, d(-6)], re: [d(15), 0, 0], head: [d(-8), 0, 0], torso: [d(-6), 0, 0]});
const HAT_HOLD = P({rh: [0.45, 0.35, -1.55], hw: [0, 1, 0], la: [d(14), 0, d(-8)]});
const CROUCH = P({waist: [d(-25), 0, 0], ll: [d(75), 0, d(-8)], rl: [d(75), 0, d(8)], lk: [d(-115), 0, 0], rk: [d(-115), 0, 0], rootY: -1.15, la: [d(55), 0, d(-10)], le: [d(40), 0, 0], ra: [d(55), 0, d(10)], re: [d(40), 0, 0], head: [d(18), 0, 0]});
const KNEEL_GIFT = P({...CROUCH, waist: [d(-40), 0, 0], la: [d(75), 0, d(10)], le: [d(25), 0, 0], ra: [d(75), 0, d(-10)], re: [d(25), 0, 0], head: [d(-6), 0, 0]});
const SHRUG = P({la: [d(30), 0, d(-40)], le: [d(80), 0, 0], ra: [d(30), 0, d(40)], re: [d(80), 0, 0], head: [d(-4), 0, d(10)], torso: [d(-4), 0, 0]});
const THINK = P({rh: [0.25, 1.05, -0.55], hw: [0, 1, 0], head: [d(10), 0, d(-8)], la: [d(10), 0, d(-6)]});
const IDEA_UP = P({ra: [d(150), 0, d(-10)], re: [d(40), 0, 0], head: [d(14), 0, 0], torso: [d(4), 0, 0]});
const CHEEKS = P({lh: [-0.4, 1.15, -0.6], rh: [0.4, 1.15, -0.6], hw: [1, 1, 0], head: [d(8), 0, d(10)]});
const WRAP = P({rh: [0.35, -0.2, -1.4], lh: [-0.35, -0.2, -1.4], hw: [1, 1, 0], head: [d(-28), 0, 0], torso: [d(-12), 0, 0]});
const CLUTCH = P({lh: [-0.3, 0.6, -0.8], rh: [0.3, 0.6, -0.8], hw: [1, 1, 0], head: [d(-6), 0, 0], torso: [d(-6), 0, 0]});
// IShowSpeed
const STAND_TALL = P({head: [d(4), 0, d(12)], la: [d(6), 0, d(-4)], ra: [d(6), 0, d(4)], le: [d(8), 0, 0], re: [d(8), 0, 0]});
const BENT = P({waist: [d(-34), 0, 0], torso: [d(-4), 0, 0], head: [d(32), 0, d(12)], la: [d(16), 0, d(-6)], ra: [d(16), 0, d(6)], le: [d(10), 0, 0], re: [d(10), 0, 0], lk: [d(-8), 0, 0], rk: [d(-8), 0, 0]});
const BENT2 = P({...BENT, head: [d(34), 0, d(-12)]});
const LAND = P({waist: [d(-55), 0, 0], ll: [d(80), 0, d(-10)], rl: [d(80), 0, d(10)], lk: [d(-120), 0, 0], rk: [d(-120), 0, 0], rootY: -1.75, head: [d(55), 0, 0], la: [d(60), 0, d(-25)], ra: [d(60), 0, d(25)]});
const RISE1 = P({waist: [d(-60), 0, 0], ll: [d(55), 0, d(-8)], rl: [d(55), 0, d(8)], lk: [d(-80), 0, 0], rk: [d(-80), 0, 0], rootY: -1.1, head: [d(60), 0, 0], la: [d(40), 0, d(-12)], ra: [d(40), 0, d(12)]});
const RISE2 = P({waist: [d(-48), 0, 0], ll: [d(25), 0, d(-6)], rl: [d(25), 0, d(6)], lk: [d(-35), 0, 0], rk: [d(-35), 0, 0], rootY: -0.45, head: [d(45), 0, d(8)], la: [d(25), 0, d(-8)], ra: [d(25), 0, d(8)]});
const DANGLE = P({la: [d(172), 0, d(-8)], ra: [d(172), 0, d(8)], le: [d(10), 0, 0], re: [d(10), 0, 0], ll: [d(-4), 0, 0], rl: [d(6), 0, 0], head: [d(-20), 0, 0]});
const SNIFF = P({waist: [d(-82), 0, 0], head: [d(62), 0, d(10)], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], ll: [d(20), 0, 0], rl: [d(20), 0, 0], rootY: -0.45, la: [d(40), 0, d(-10)], ra: [d(40), 0, d(10)]});
const EAR_A = P({...BENT, rh: [1.1, 1.45, -0.55], hw: [0, 1, 0], head: [d(20), 0, d(26)]});
const EAR_B = P({...BENT, rh: [1.1, 1.15, -0.75], hw: [0, 1, 0], head: [d(20), 0, d(26)]});
const OFFER = P({...BENT, rh: [0.35, 0.3, -1.9], hw: [0, 1, 0], head: [d(36), 0, d(16)]});
const RIP_A = P({...BENT, rh: [0.4, 0.3, -1.6], lh: [-0.5, 0.5, -1.5], hw: [1, 1, 0], head: [d(20), 0, 0]});
const RIP_B = P({...BENT, rh: [0.4, 0.3, -1.6], lh: [-1.4, 0.9, -0.8], hw: [1, 1, 0], head: [d(20), 0, 0]});
const MIRROR_LOOK = P({...BENT, rh: [0.25, 1.15, -1.45], hw: [0, 1, 0], head: [d(22), 0, 0]});
const MIRROR_LOOK2 = P({...MIRROR_LOOK, head: [d(22), 0, d(14)]});
const HUG_MIRROR = P({...BENT, rh: [0.15, 0.55, -0.75], lh: [-0.35, 0.4, -0.8], hw: [1, 1, 0], head: [d(20), 0, d(18)]});
const SIU_IN = P({...SIUUU, lk: [d(-25), 0, 0], rk: [d(-25), 0, 0], rootY: -0.45, head: [d(20), 0, 0]});
const SIT_RIDGE = P({ll: [d(80), 0, d(-14)], rl: [d(80), 0, d(14)], lk: [d(-80), 0, 0], rk: [d(-80), 0, 0], rootY: -2.2, la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)], head: [d(10), 0, d(14)]});
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.14) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));
const SHAKE_A = P({...SCARED, lk: [d(-12), 0, 0], rk: [d(-4), 0, 0]});
const SHAKE_B = P({...SCARED, lk: [d(-4), 0, 0], rk: [d(-12), 0, 0]});

// ================================================================ STREET (day) + ROOF / STREET (night)
const LEO_DOOR: V3 = [8.6, 0, 0];
const SIDE_X = 4.4;
// day: kids walking to school along Leo's sidewalk (towards -z)
const walkers = [
	{id: 'leoW', avatar: 'kai', fs: 'leo', from: [SIDE_X - 0.3, 0, 6.0] as V3, to: [SIDE_X - 0.3, 0, -14] as V3, t0: N01 - 0.2},
	{id: 'miaW', avatar: 'mia', fs: 'girl', from: [SIDE_X + 0.45, 0, 6.6] as V3, to: [SIDE_X + 0.45, 0, -13.4] as V3, t0: N01 - 0.2},
	{id: 'theoW', avatar: 'theo', fs: 'crowd', from: [SIDE_X, 0, 9.2] as V3, to: [SIDE_X, 0, -10.8] as V3, t0: N01 - 0.2},
	{id: 'bk1', avatar: 'bk1', fs: 'crowd', from: [-SIDE_X, 0, -9] as V3, to: [-SIDE_X, 0, 11] as V3, t0: 0},
	{id: 'bk2', avatar: 'bk2', fs: 'crowd', from: [-SIDE_X - 0.4, 0, -7.6] as V3, to: [-SIDE_X - 0.4, 0, 12.4] as V3, t0: 0},
];
const DAY1: [number, number] = [0, T_HAT];
for (const w of walkers) reg('street', w.id, {avatar: w.avatar, fs: w.fs, start: w.from, yaw0: yawTo(w.from, w.to), vis: [DAY1], moves: [mv(w.t0, w.t0 + 15, w.to)], faces: [f(0, 'happy')]});
// n04: "the last day of school before Christmas": Leo comes out of his door and walks to school with Mia
const LEO_WALK2: V3 = [SIDE_X - 0.3, 0, -8];
reg('street', 'leo2', {
	avatar: 'kai', fs: 'leo', start: LEO_DOOR, yaw0: -PI / 2, vis: [[N04 - 0.1, T01 - 0.05]],
	moves: [mv(N04 - 0.2, N04 + 1.0, [SIDE_X - 0.3, 0, 0.2]), mv(N04 + 1.0, N04 + 4.5, LEO_WALK2)],
	keys: [k(0, 'idle')], faces: [f(0, 'happy')],
});
reg('street', 'mia2', {avatar: 'mia', fs: 'girl', start: [SIDE_X + 0.4, 0, 1.6], yaw0: PI, vis: [[N04 - 0.1, T01 - 0.05]], moves: [mv(N04 + 0.5, N04 + 4.7, [SIDE_X + 0.45, 0, -7.4])], keys: [k(0, WAVE, 'pop'), k(N04 + 0.6, 'idle')], faces: [f(0, 'happy')]});
reg('street', 'bk3', {avatar: 'bk3', fs: 'crowd', start: [-SIDE_X, 0, -6], yaw0: 0, vis: [[N04 - 0.1, T01 - 0.05]], moves: [mv(N04 - 0.2, N04 + 4, [-SIDE_X, 0, 0])], faces: [f(0, 'smile')]}, 'stand');

// night: the roof of Leo's house (x = 14, ridge along z at y ~ 7.62), the chimney at [15, 6.2-8.6, 3.8]
const RIDGE_Y = 7.62;
const ROOF_LAND: V3 = [14.0, RIDGE_Y, -2.6];
const ROOF_CHIM: V3 = [14.0, RIDGE_Y, 2.7];
const CHIMNEY: V3 = [15.0, 8.6, 3.8];
const TEASE1: [number, number] = [T_ISP - 0.05, T_GIVE - 0.05];
const TEASE2: [number, number] = [T_TAKES - 0.3, N03 - 0.05];
// teaser: far down the street under a lamp
const LAMP_SPOT: V3 = [4.7, 0, -9.4];
reg('roof', 'spdLamp', {avatar: 'speed_mon', fs: 'speed', start: LAMP_SPOT, yaw0: 0.1, slim: 0.52, vis: [TEASE1], keys: [k(0, STAND_TALL), k(T_ISP + 0.5, {...STAND_TALL, head: [d(10), 0, d(22)]})], faces: [f(0, 'glow')], eyes: true, headProp: () => <SantaHat />});
// teaser: on a roof, leaning towards us
reg('roof', 'spdTake', {avatar: 'speed_mon', fs: 'speed', start: [14.0, RIDGE_Y, 0.5], yaw0: -PI / 2, slim: 0.52, vis: [TEASE2], keys: [k(0, BENT), k(T_TAKES + 0.05, {...BENT, la: [d(90), 0, d(-10)], ra: [d(90), 0, d(10)], le: [d(30), 0, 0], re: [d(30), 0, 0], head: [d(40), 0, d(18)]}, 'pop')], faces: [f(0, 'glow'), f(T_TAKES, 'wide')], eyes: true, headProp: () => <SantaHat />});
// the flashback: Oliver on his porch last Christmas holds up the poster; IShowSpeed in front of him
const OLI_P: V3 = [-8.4, 0, 0.0];
const OLI_SPD: V3 = [-5.9, 0, 0.4];
const FLASH: [number, number] = [T_OLIVER - 0.05, N09 - 0.05];
reg('roof', 'oliver', {
	avatar: 'remy', fs: 'crowd', start: OLI_P, yaw0: PI / 2, vis: [FLASH],
	keys: [k(0, 'idle'), k(T_OLIVER + 0.3, HOLD_UP, 'pop'), k(T_MESSI + 0.3, SCARED, 'pop'), ...shakes(T_MESSI + 0.5, N09, SHAKE_A, SHAKE_B)],
	faces: [f(0, 'happy'), f(T_PERFECT, 'smile'), f(T_MESSI + 0.3, 'terror')],
	rHand: (t) => (t >= T_OLIVER + 0.3 && t < T_MESSI + 0.3 ? <Poster /> : null),
});
reg('roof', 'spdOli', {
	avatar: 'speed_mon', fs: 'speed', start: [-2.6, 0, 0.4], yaw0: -PI / 2, slim: 0.52, vis: [FLASH], eyes: true, headProp: () => <SantaHat />,
	moves: [mv(T_OLIVER - 0.2, T_RONALDO, OLI_SPD)],
	keys: [k(0, BENT), k(T_PERFECT, {...BENT, head: [d(26), 0, d(-4)]}), k(T_MESSI - 0.05, {...BENT, waist: [d(-50), 0, 0], la: [d(85), 0, d(-12)], le: [d(30), 0, 0], ra: [d(85), 0, d(12)], re: [d(30), 0, 0], head: [d(50), 0, 0]}, 'pop')],
	faces: [f(0, 'glow'), f(T_MESSI, 'wide')],
});
// midnight: he lands on the roof and walks to the chimney (two heavy steps)
reg('roof', 'spdRoof', {
	avatar: 'speed_mon', fs: 'speed', start: ROOF_LAND, yaw0: 0, slim: 0.52, vis: [[N15 - 0.05, N16 - 0.05]], eyes: true, headProp: () => <SantaHat />,
	posFn: (t) => (t < T_LANDED ? [ROOF_LAND[0], RIDGE_Y + 9 * (1 - cl((t - (T_LANDED - 0.5)) / 0.5)) ** 1.6, ROOF_LAND[2]] : undefined),
	moves: [mv(T_FOOT - 0.55, T_ANOTHER + 0.3, ROOF_CHIM)],
	keys: [k(0, DANGLE), k(T_LANDED - 0.02, LAND, 'pop'), k(T_NOTSOFT + 0.4, RISE1), k(T_NOTSOFT + 0.9, RISE2), k(T_HEAVY - 0.3, STAND_TALL), k(T_ANOTHER + 0.4, {...STAND_TALL, head: [d(-20), 0, d(10)]})],
	faces: [f(0, 'glow')],
	runMul: 0.7,
});
// the end: he sits on the ridge by the chimney and waves at us
reg('roof', 'spdEnd', {
	avatar: 'speed_mon', fs: 'speed', start: [14.0, RIDGE_Y, 2.4], yaw0: -PI / 2 + 0.1, slim: 0.52, vis: [[T_ISP3 - 0.05, END + 0.5]], eyes: true, headProp: () => <SantaHat />, ground: false,
	keys: [k(0, SIT_RIDGE), k(T_ISP3 + 0.6, {...SIT_RIDGE, ...WAVE, head: [d(10), 0, d(16)]}, 'pop'), k(T_ISP3 + 1.3, {...SIT_RIDGE, ra: [d(160), 0, d(5)], re: [d(40), 0, 0]}), k(T_ISP3 + 1.7, {...SIT_RIDGE, ...WAVE}), k(T_ISP3 + 2.1, {...SIT_RIDGE, ra: [d(160), 0, d(5)], re: [d(40), 0, 0]}), k(T_ISP3 + 2.6, {...SIT_RIDGE, head: [d(16), 0, d(20)]})],
	faces: [f(0, 'glow'), f(END - 1.8, 'wide')],
});

// ================================================================ CLASS
ROOM_BOX.class = [[-6.75, 0.35, -5.75], [6.75, 3.55, 5.75]];
const MRS: V3 = [-4.6, 0, -0.6];
const GRP: V3 = [-3.3, 1.15, -0.6];
const MRS_ASIDE: V3 = [-4.9, 0, -2.3];
const LEO_FRONT_YAW = -PI / 2 + 0.85;
const OLI_DESK: V3 = [1.4, 0.8, 1.8];
const KIDS: Record<string, {p: V3; av: string; fs: string}> = {
	mia: {p: [-3.37, 0, -2.18], av: 'mia', fs: 'girl'},
	theo: {p: [-2.80, 0, -1.48], av: 'theo', fs: 'crowd'},
	leo: {p: [-2.60, 0, -0.60], av: 'kai', fs: 'leo'},
	tess: {p: [-2.80, 0, 0.28], av: 'tess', fs: 'crowd'},
	ben: {p: [-3.37, 0, 0.98], av: 'ben', fs: 'crowd'},
};
const CLASS1: [number, number] = [T_HAT - 0.05, N08 + 1.25];
const CLASS2: [number, number] = [N09 - 0.05, N11 - 0.05];
const CLASS3: [number, number] = [N24 - 0.05, T_ISP3 - 0.05];
const CL_VIS: [number, number][] = [CLASS1, CLASS2, [N03 - 0.05, N04 - 0.05], CLASS3];
const facing = (p: V3) => yawTo(p, MRS);
const mrsAt = (who: string): V3 => {
	const p = KIDS[who].p;
	const y = yawTo(p, MRS);
	return [p[0] + Math.sin(y) * 0.95, 0, p[2] + Math.cos(y) * 0.95];
};
reg('class', 'mrs', {
	avatar: 'rosa', fs: 'crowd', start: MRS, yaw0: 0, vis: CL_VIS, talk: ['t01'], headProp: () => <SantaHat s={0.95} />,
	moves: [mv(N05 - 0.2, N05 + 0.5, mrsAt('mia')), mv(T_THEO - 0.25, T_THEO + 0.3, mrsAt('theo')), mv(T_LEOS - 0.2, T_LEOS + 0.35, mrsAt('leo')), mv(T_LEOS + 0.85, N06 + 0.2, MRS_ASIDE), mv(N24 - 0.1, N24 + 0.2, MRS), mv(N25 - 0.3, N25 + 0.3, mrsAt('leo')), mv(T_PULLED + 0.2, T_PULLED + 0.9, MRS_ASIDE)],
	turns: [tn(N05 + 0.55, yawTo(mrsAt('mia'), KIDS.mia.p)), tn(T_THEO + 0.35, yawTo(mrsAt('theo'), KIDS.theo.p)), tn(T_LEOS + 0.4, yawTo(mrsAt('leo'), KIDS.leo.p)), tn(N06 + 0.25, yawTo(MRS_ASIDE, KIDS.leo.p)), tn(N24 + 0.25, PI / 2), tn(N25 + 0.35, yawTo(mrsAt('leo'), KIDS.leo.p)), tn(T_PULLED + 0.95, yawTo(MRS_ASIDE, KIDS.leo.p))],
	keys: [k(0, HAT_HOLD), k(T01, {...HAT_HOLD, la: [d(120), 0, d(-20)], le: [d(30), 0, 0]}, 'pop'), k(T01 + 1.3, HAT_HOLD), k(T_MRS, {...HAT_HOLD, head: [d(-8), 0, 0]}), k(N09, {...HAT_HOLD, head: [d(-12), d(-30), 0]}), k(N24, {...HAT_HOLD, la: [d(120), 0, d(-20)], le: [d(30), 0, 0]}, 'pop'), k(N24 + 1.4, HAT_HOLD), k(T_RED2, {...HAT_HOLD, la: [d(45), 0, d(-10)], le: [d(70), 0, 0]}, 'pop')],
	faces: [f(0, 'happy'), f(T01, 'joy'), f(T_ISP2, 'neutral'), f(T_MRS + 0.2, 'worried'), f(N09, 'worried'), f(N24, 'happy'), f(T_RED2, 'shock')],
	rHand: () => <NameHat />,
}, 'stand');
for (const [id, kd] of Object.entries(KIDS)) {
	if (id === 'leo') continue;
	const isMia = id === 'mia';
	const isTheo = id === 'theo';
	const pickT = isMia ? N05 + 0.6 : isTheo ? T_THEO + 0.4 : -1;
	reg('class', id, {
		avatar: kd.av, fs: kd.fs, start: kd.p, yaw0: facing(kd.p), vis: CL_VIS, talk: isMia ? ['k01'] : [],
		turns: [tn(T_ISP2 + 0.3, yawTo(kd.p, KIDS.leo.p)), tn(N08 + 0.4, facing(kd.p)), tn(N10, yawTo(kd.p, KIDS.leo.p)), tn(N24, facing(kd.p)), tn(T_RED2 + 0.1, yawTo(kd.p, KIDS.leo.p))],
		keys: [
			k(0, 'idle'), ...(pickT > 0 ? [k(pickT, REACH, 'pop'), k(pickT + 0.45, HOLD_UP, 'pop'), k(pickT + 1.4, 'idle')] : []),
			k(N03 + 0.2, id === 'theo' ? CHEER : 'idle', 'pop'), k(N03 + 1.2, 'idle'),
			k(T_ISP2 + 0.3, SCARED, 'pop'), ...(isMia ? [k(K01, {...SCARED, head: [d(-6), 0, d(10)]}), k(K01 + 0.6, {...SHRUG})] : []), k(N08 + 0.4, 'idle'), k(N10, {...SCARED, torso: [d(-4), 0, 0]}),
			k(N24, 'idle'), k(T_RED2 + 0.1, SCARED, 'pop'),
		],
		faces: [f(0, 'happy'), f(N03, 'laugh'), f(N04, 'happy'), f(T_ISP2 + 0.2, 'shock'), f(N07 + 0.5, 'worried'), f(N08 + 0.4, 'neutral'), f(N10, 'worried'), f(N24, 'happy'), f(T_RED2 + 0.1, 'shock')],
	}, 'stand');
}
const PAPER_ON = (t: number) => (t >= T_LEOS + 0.75 && t < N08 + 1.3) || (t >= T_PULLED && t < END);
reg('class', 'leo', {
	avatar: 'kai', fs: 'leo', start: KIDS.leo.p, yaw0: facing(KIDS.leo.p), vis: CL_VIS,
	turns: [tn(K01 + 0.1, yawTo(KIDS.leo.p, KIDS.mia.p) * 0.5 + facing(KIDS.leo.p) * 0.5), tn(N08 + 0.3, facing(KIDS.leo.p)), tn(N09 + 0.3, yawTo(KIDS.leo.p, OLI_DESK)), tn(N10, facing(KIDS.leo.p))],
	keys: [
		k(0, 'idle'), k(N03, {...HANDS_HIPS, head: [d(10), 0, d(10)]}, 'pop'), k(N03 + 1.2, {la: [d(20), 0, d(-30)], le: [d(100), 0, 0], ra: [d(20), 0, d(30)], re: [d(100), 0, 0], head: [d(6), 0, 0]}),
		k(T_LEOS + 0.2, REACH, 'pop'), k(T_LEOS + 0.7, HOLD_UP, 'pop'), k(T_RED, {...HOLD_UP, head: [d(-18), 0, 0]}), k(T_ISP2, {...HOLD_UP, torso: [d(-8), 0, 0], head: [d(-20), 0, 0]}, 'pop'),
		k(N07, {...HOLD_UP, head: [d(2), d(-30), 0]}), k(N07 + 1.0, {...HOLD_UP, head: [d(2), d(30), 0]}), k(N08 + 1.3, 'idle'),
		k(N09 + 0.3, {head: [d(-6), 0, 0]}), k(N10, THINK, 'pop'),
		k(N24, 'idle'), k(N25 + 0.4, REACH, 'pop'), k(T_PULLED, HOLD_UP, 'pop'), k(T_RED2, {...HOLD_UP, torso: [d(-10), 0, 0], head: [d(-22), 0, 0]}, 'pop'), ...shakes(N26, T_ISP3, P({...HOLD_UP, lk: [d(-10), 0, 0]}), P({...HOLD_UP, rk: [d(-10), 0, 0]}), 0.12),
	],
	faces: [f(0, 'happy'), f(N03, 'laugh'), f(N04, 'happy'), f(T_LEOS, 'smile'), f(T_WRITTEN, 'sus'), f(T_RED, 'worried'), f(T_ISP2, 'terror'), f(N08 + 1.3, 'worried'), f(N09, 'worried'), f(N10, 'think'), f(N24, 'happy'), f(N25 + 0.5, 'worried'), f(T_RED2, 'terror')],
}, 'stand');

// ================================================================ TOY SHOP
ROOM_BOX.shop = [[-3.75, 0.35, -3.2], [3.75, 3.3, 3.25]];
const SHOP: [number, number] = [N11 - 0.05, N12 - 0.05];
const ITEM_Z = -2.2;
reg('shop', 'leo', {
	avatar: 'kai', fs: 'leo', start: [-0.6, 0, 1.6], yaw0: PI - 0.4, vis: [SHOP],
	moves: [mv(N11, T_BALLS - 0.35, [-1.9, 0, ITEM_Z]), mv(T_BALLS + 0.3, T_CHAINS - 0.05, [0, 0, ITEM_Z]), mv(T_CHAINS + 0.35, T_ROBOT - 0.05, [1.55, 0, ITEM_Z])],
	turns: [tn(T_BALLS - 0.3, 0.35), tn(T_CHAINS, 0.3), tn(T_ROBOT, PI - 0.3), tn(T_ROBOT + 0.5, 0.2)],
	keys: [k(0, 'idle'), k(T_BALLS - 0.3, HOLD_UP, 'pop'), k(T_BALLS + 0.3, 'idle'), k(T_CHAINS, HOLD_UP, 'pop'), k(T_CHAINS + 0.35, 'idle'), k(T_ROBOT, {...POINT, ra: [d(80), 0, d(-4)]}, 'pop'), k(T_ROBOT + 0.5, {...HANDS_HIPS}), k(T_NONE, SHRUG, 'pop'), k(T_NONE + 0.5, {...SHRUG, head: [d(-12), 0, d(-10)]})],
	faces: [f(0, 'think'), f(T_BALLS, 'sus'), f(T_CHAINS, 'think'), f(T_ROBOT + 0.3, 'laugh'), f(T_NONE, 'worried')],
	rHand: (t) => (t >= T_BALLS - 0.3 && t < T_BALLS + 0.3 ? <Football /> : t >= T_CHAINS && t < T_CHAINS + 0.35 ? <GoldChain /> : null),
});
reg('shop', 'keeper', {avatar: 'doug', fs: 'crowd', start: [3.6, 0, 0.9], yaw0: -PI / 2 - 0.3, vis: [SHOP], headProp: () => <SantaHat s={0.9} />, keys: [k(0, 'idle'), k(T_ROBOT + 0.2, CHEER, 'pop'), k(T_ROBOT + 1.0, 'idle')], faces: [f(0, 'smile'), f(T_ROBOT, 'laugh')]}, 'stand');
reg('shop', 'shopper', {avatar: 'lily', fs: 'girl', start: [-2.9, 0, -0.2], yaw0: -PI / 2 - 0.4, vis: [SHOP], keys: [k(0, 'idle')], faces: [f(0, 'smile')]}, 'stand');
const robotOn = (t: number) => t >= T_ROBOT + 0.05 && t < T_ROBOT + 1.1;

// ================================================================ KITCHEN (day two)
const KITCHEN: [number, number] = [N12 - 0.05, N13 - 0.05];
reg('kitchen', 'mum', {
	avatar: 'mom', fs: 'mom', start: [-0.5, 0, -0.95], yaw0: 0.15, vis: [KITCHEN], talk: ['m01'],
	turns: [tn(N12 + 0.6, 0.65)],
	keys: [k(0, WRAP), k(N12 + 0.6, 'idle'), k(M01, {...CHEEKS}, 'pop'), k(M01 + 1.3, {ra: [d(80), 0, d(-30)], re: [d(60), 0, 0], la: [d(15), 0, d(-6)], head: [d(6), 0, d(10)]}), k(M01 + 2.3, {la: [d(60), 0, d(25)], le: [d(70), 0, 0], ra: [d(60), 0, d(-25)], re: [d(70), 0, 0], head: [d(4), 0, d(-8)]})],
	faces: [f(0, 'smile'), f(M01, 'happy')],
}, 'stand');
reg('kitchen', 'leo', {
	avatar: 'kai', fs: 'leo', start: [3.2, 0, 2.4], yaw0: -2.2, vis: [KITCHEN],
	moves: [mv(N12, N12 + 1.2, [1.0, 0, 0.9])], turns: [tn(N12 + 1.25, yawTo([1.0, 0, 0.9], [-0.5, 0, -0.95]))],
	keys: [k(0, 'idle'), k(N12 + 1.3, THINK, 'pop'), k(M01 + 1.4, {head: [d(-10), 0, d(8)]}), k(M01 + 2.5, SHRUG)],
	faces: [f(0, 'worried'), f(M01, 'think'), f(M01 + 2.4, 'worried')],
}, 'stand');
reg('kitchen', 'dad', {avatar: 'dad', fs: 'crowd', start: [-2.6, 0, 0.4], yaw0: 1.1, vis: [KITCHEN], keys: [k(0, P({rh: [0.3, 0.9, -1.0], lh: [-0.3, 0.9, -1.0], hw: [1, 1, 0], head: [d(-10), 0, 0]}))], faces: [f(0, 'smile')]}, 'stand');

// ================================================================ LIVING ROOM (Christmas Eve, midnight, morning)
ROOM_BOX.living = [[-LIV.w / 2 + 0.25, 0.35, -LIV.d / 2 + 0.25], [LIV.w / 2 - 0.25, LIV.h - 0.2, LIV.d / 2 - 0.25]];
const EVE: [number, number] = [N13 - 0.05, N15 - 0.05];
const NIGHT: [number, number] = [N16 - 0.05, N23 - 0.05];
const MORN: [number, number] = [N23 - 0.05, N24 - 0.05];
const MIRROR_P: V3 = [-LIV.w / 2 + 0.12, 0, -1.3];
const LEO_MIR: V3 = [-3.45, 0, -1.3];
const GIFT_KNEEL: V3 = [GIFT[0] - 0.75, 0, GIFT[2] + 0.55];
// Christmas Eve: worried by the window, walks past the mirror, idea, wraps it, puts it under the tree, goes to bed
reg('living', 'leoEve', {
	avatar: 'kai', fs: 'leo', start: [-1.6, 0, -2.6], yaw0: PI - 0.5, vis: [EVE],
	moves: [mv(T_WALKED - 0.2, T_MIRROR - 0.1, LEO_MIR), mv(N14 - 0.6, N14 + 0.2, GIFT_KNEEL), mv(T_BED - 0.1, T_BED + 0.6, [STEP(0)[0] - 0.1, 0, 3.4]), mv(T_BED + 0.6, N15 + 0.2, STEP(7))],
	turns: [tn(T_STILL, PI - 0.2), tn(T_WALKED - 0.25, -PI / 2 + 0.3), tn(T_MIRROR, -PI / 2), tn(T_IDEA, 0.2), tn(N14 + 0.25, yawTo(GIFT_KNEEL, GIFT))],
	keys: [k(0, P({head: [d(-14), 0, 0], la: [d(10), 0, d(-4)], ra: [d(10), 0, d(4)]})), k(T_STILL, THINK, 'pop'), k(T_WALKED - 0.2, 'idle'), k(T_MIRROR, {head: [d(4), 0, 0]}), k(T_IDEA - 0.1, IDEA_UP, 'pop'), k(N14 - 0.6, 'idle'), k(N14 + 0.25, KNEEL_GIFT, 'pop'), k(T_TREE + 0.5, {...KNEEL_GIFT, head: [d(6), 0, 0]}), k(T_BED - 0.15, 'idle')],
	faces: [f(0, 'worried'), f(T_STILL, 'teary'), f(T_WALKED, 'worried'), f(T_MIRROR + 0.4, 'think'), f(T_IDEA - 0.05, 'idea'), f(N14, 'happy'), f(T_BED, 'smile')],
	rHand: (t) => (t >= N14 - 0.6 && t < T_TREE ? <HeldPresent /> : null),
});
// midnight: Leo peeks from the stairs
const LEO_STAIR = STEP(6);
const LEO_STAIR_YAW = yawTo(LEO_STAIR, [0, 0, -2.6]);
reg('living', 'leoNight', {
	avatar: 'kai', fs: 'leo', start: STEP(9), yaw0: PI, vis: [NIGHT], ground: true,
	moves: [mv(N16 + 0.1, N16 + 1.2, LEO_STAIR)],
	turns: [tn(N16 + 1.25, LEO_STAIR_YAW)],
	keys: [k(0, 'idle'), k(N16 + 1.2, CROUCH, 'pop'), k(T_LEGS, {...CROUCH, head: [d(26), 0, 0]}), ...shakes(N18 + 0.5, N18 + 3, P({...CROUCH, head: [d(26), 0, d(4)]}), P({...CROUCH, head: [d(26), 0, d(-4)]}), 0.16), k(S01, {...CROUCH, la: [d(60), 0, d(30)], le: [d(100), 0, 0], ra: [d(60), 0, d(-30)], re: [d(100), 0, 0]}, 'pop'), k(N22, {...CROUCH, head: [d(20), 0, d(10)]}), k(N22 + 0.6, {...CROUCH, ra: [d(120), 0, d(20)], re: [d(30), 0, 0]}, 'pop')],
	faces: [f(0, 'worried'), f(T_LEGS, 'shock'), f(N18, 'terror'), f(N20, 'worried'), f(S02, 'shock'), f(N22, 'happy'), f(T_GONE, 'joy')],
});
// IShowSpeed comes down the chimney, unfolds, goes to the tree, the mirror, SIUUU, back up
const HEARTH: V3 = [0, 0, -LIV.d / 2 + 0.42];
const OUT: V3 = [0.1, 0, -2.35];
const AT_TREE: V3 = [1.55, 0, -1.05];
const yGift = yawTo(AT_TREE, GIFT);
const yLeo = yawTo(AT_TREE, LEO_STAIR);
const chimY = (t: number): V3 | undefined => {
	if (t < N18 - 1) {
		const u = cl((t - (T_LEGS - 0.3)) / (T_BODY + 0.25 - (T_LEGS - 0.3)));
		return [HEARTH[0], 1.9 * (1 - u) ** 1.1, HEARTH[2]];
	}
	if (t > T_CLIMBED + 0.4) {
		const u = cl((t - (T_CLIMBED + 0.4)) / 0.9);
		return [HEARTH[0], 3.6 * u ** 1.4, HEARTH[2]];
	}
	return undefined;
};
reg('living', 'spd', {
	avatar: 'speed_mon', fs: 'speed', start: HEARTH, yaw0: 0, slim: 0.52, vis: [[T_LEGS - 0.3, T_GONE - 0.1]], talk: ['s01'], eyes: true, headProp: () => <SantaHat />,
	posFn: chimY,
	moves: [mv(T_UNFOLD, T_UNFOLD + 1.2, OUT), mv(N19 + 0.1, T_TREE2 + 0.6, AT_TREE), mv(N22 + 1.0, T_CLIMBED + 0.3, HEARTH)],
	turns: [tn(T_TREE2 + 0.65, yGift), tn(S01 - 0.25, yLeo), tn(N20 + 1.0, yLeo - 0.5), tn(N22 + 0.95, PI), tn(T_CLIMBED + 0.35, 0)],
	keys: [
		k(0, DANGLE), k(T_BODY + 0.2, LAND, 'pop'), k(T_UNFOLD + 0.3, RISE1), k(T_UNFOLD + 0.8, RISE2), k(T_UNFOLD + 1.3, BENT), k(T_TALL + 0.6, BENT2), k(T_ARMS, {...BENT, la: [d(4), 0, d(-2)], ra: [d(4), 0, d(2)], le: [0, 0, 0], re: [0, 0, 0]}), k(T_HAT2, BENT),
		k(T_GRIN, {...BENT, head: [d(38), 0, d(6)]}), k(T_EYES, {...BENT, head: [d(40), 0, 0]}),
		k(N19 + 0.1, BENT), k(T_SNIFF - 0.1, SNIFF, 'pop'), k(T_SNIFF + 0.35, {...SNIFF, head: [d(62), 0, d(-10)]}),
		k(T_SHOOK - 0.1, EAR_A, 'pop'), ...shakes(T_SHOOK, S01 - 0.25, EAR_A, EAR_B, 0.11), k(S01 - 0.2, OFFER, 'pop'),
		k(T_RIP - 0.05, RIP_A, 'pop'), k(T_RIP + 0.2, RIP_B, 'pop'), k(T_RIP + 0.45, RIP_A, 'pop'), k(T_RIP + 0.7, RIP_B, 'pop'), k(T_INSIDE, MIRROR_LOOK, 'pop'), k(T_SAW, MIRROR_LOOK2), k(N21, {...MIRROR_LOOK, head: [d(16), 0, d(-6)]}),
		k(S02 - 0.05, SIU_IN, 'pop'), k(N22, HUG_MIRROR, 'pop'), k(N22 + 0.9, BENT), k(T_CLIMBED + 0.3, DANGLE, 'pop'),
	],
	faces: [f(0, 'glow'), f(T_GRIN, 'wide'), f(T_EYES, 'glow'), f(T_SNIFF, 'sus'), f(T_SHOOK, 'glow'), f(S01 - 0.2, 'wide'), f(T_INSIDE, 'neutral'), f(T_SAW, 'smile'), f(N21, 'happy'), f(S02 - 0.05, 'siuuu'), f(N22, 'laugh'), f(T_CLIMBED, 'glow')],
	rHand: (t) => (t >= T_SHOOK - 0.1 && t < T_RIP + 0.8 ? <HeldPresent k={2.1} /> : t >= T_RIP + 0.8 && t < T_CLIMBED + 0.2 ? <HeldMirror k={2.1} /> : null),
	runMul: 0.8,
});
// morning: Leo, Mum and Dad at the tree; Leo holds up the signed shirt
reg('living', 'leoMorn', {
	avatar: 'kai', fs: 'leo', start: [0.9, 0, 0.6], yaw0: PI - 0.6, vis: [MORN],
	moves: [mv(N23 + 0.1, T_TREE3 - 0.2, GIFT_KNEEL)], turns: [tn(T_TREE3 - 0.15, yawTo(GIFT_KNEEL, GIFT)), tn(T_SHIRT - 0.4, 0.15)],
	keys: [k(0, 'idle'), k(T_TREE3, KNEEL_GIFT, 'pop'), k(T_SHIRT - 0.4, HOLD_UP, 'pop'), k(T_SHIRT + 0.2, {...HOLD_UP, head: [d(8), 0, 0]}), k(T_SHIRT + 0.9, {...HOLD_UP, rh: [0.4, 1.3, -1.1], lh: [-0.4, 1.3, -1.1]}, 'pop')],
	faces: [f(0, 'smile'), f(T_TREE3, 'shock'), f(T_SHIRT, 'joy')],
	rHand: (t) => (t >= T_SHIRT - 0.4 ? <Shirt /> : null),
});
reg('living', 'mumMorn', {avatar: 'mom', fs: 'mom', start: [-1.2, 0, 0.2], yaw0: 0.9, vis: [MORN], keys: [k(0, 'idle'), k(T_SHIRT, CHEEKS, 'pop')], faces: [f(0, 'smile'), f(T_SHIRT, 'joy')]}, 'stand');
reg('living', 'dadMorn', {avatar: 'dad', fs: 'crowd', start: [-0.2, 0, 1.3], yaw0: PI - 0.2, vis: [MORN], keys: [k(0, 'idle'), k(T_SHIRT, CHEER, 'pop'), k(T_SHIRT + 0.9, 'idle')], faces: [f(0, 'smile'), f(T_SHIRT, 'joy')]}, 'stand');

// ---------------------------------------------------------------- scenes
/** a name paper held up in front of a person's chest (world space, text facing where they face) */
const WorldPaper: React.FC<{pl: keyof typeof ALL; id: string; t: number; red?: boolean; txt: string}> = ({pl, id, t, red, txt}) => {
	const a = ALL[pl][id];
	const h = headOf(a, t, 0);
	const y = stateOf(a, t).yaw;
	return (
		<group position={[h[0] + Math.sin(y) * 0.42, h[1] - 0.5, h[2] + Math.cos(y) * 0.42]} rotation={[0, y, 0]} scale={0.3}>
			<group rotation={[-0.25, 0, 0]}>
				<NamePaper red={red} txt={txt} />
			</group>
		</group>
	);
};
const DayStreet: React.FC<{t: number; focus: V3}> = ({t, focus}) => (
	<>
		<TodLights tod={0} focus={focus} area={14} />
		<WinterStreet t={t} night={0} leoDoor={t >= N04 - 0.3 && t < N04 + 0.9 ? 1 : 0} />
		<Cast pl="street" t={t} />
		<Post sat={0.2} />
	</>
);
const NightStreet: React.FC<{t: number; focus: V3}> = ({t, focus}) => (
	<>
		<TodLights tod={2} focus={focus} area={14} />
		<pointLight position={[focus[0] - 2, focus[1] + 3, focus[2] + 2]} intensity={3} color="#a8b8ff" distance={14} />
		<WinterStreet t={t} night={1} />
		{t >= T_LANDED && t < T_LANDED + 0.9 && <SnowPuff p={ROOF_LAND} u={(t - T_LANDED) / 0.9} />}
		<Cast pl="roof" t={t} night />
		<Post night sat={0.05} />
	</>
);
const SnowPuff: React.FC<{p: V3; u: number}> = ({p, u}) => (
	<group position={p}>
		{Array.from({length: 14}, (_, i) => {
			const a = (i / 14) * PI * 2;
			const r = 0.3 + u * 1.6;
			return (
				<mesh key={i} position={[Math.sin(a) * r, 0.15 + Math.sin(u * PI) * 0.5 * ((i % 3) + 1) * 0.4, Math.cos(a) * r]} scale={0.25 + u * 0.3}>
					<sphereGeometry args={[0.5, 8, 6]} />
					<meshStandardMaterial color="#f4f8ff" transparent opacity={0.8 * (1 - u)} roughness={1} />
				</mesh>
			);
		})}
	</group>
);
const daysAt = (t: number) => (t >= N24 - 0.1 ? 0 : 3);
const Class: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, -2]} area={7} />
		<pointLight position={[0, 3.3, -1]} intensity={4} color="#fff1dc" distance={12} decay={1.3} />
		<ClassXmas t={t} days={daysAt(t)} />
		<Cast pl="class" t={t} />
		{PAPER_ON(t) && <WorldPaper pl="class" id="leo" t={t} red txt="IShowSpeed" />}
		{t > N05 + 1.0 && t < N05 + 2.0 && <WorldPaper pl="class" id="mia" t={t} txt="Theo" />}
		{t > T_THEO + 0.8 && t < T_THEO + 1.8 && <WorldPaper pl="class" id="theo" t={t} txt="Mia" />}
		<Post sat={0.2} />
	</>
);
const Shop: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={3.6} />
		<pointLight position={[0, 3.2, 1.5]} intensity={4} color="#fff0d8" distance={10} decay={1.3} />
		<ToyShop t={t} />
		{robotOn(t) && (
			<>
				<mesh position={[1.9, 1.67, -2.9]} material={glow([0.4, 2.2, 3.0])}>
					<sphereGeometry args={[0.06, 8, 6]} />
				</mesh>
				<pointLight position={[1.9, 1.7, -2.6]} color="#6ad0ff" intensity={3} distance={3} />
			</>
		)}
		<Cast pl="shop" t={t} />
		<Post sat={0.22} />
	</>
);
const Kitchen: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, 0]} area={6} />
		<DiningRoom t={t} night={0}>
			{/* presents being wrapped on the table */}
			<Present p={[-0.4, 0.85, -0.25]} s={0.32} c="#2f7a3f" r="#f2c040" yaw={0.3} />
			<Present p={[0.5, 0.85, -0.3]} s={0.26} c="#2f5ea8" r="#ffffff" yaw={-0.4} />
			<mesh position={[0.05, 0.856, 0.1]} rotation={[-PI / 2, 0, 0.3]} material={std('#c8202a', 0.6)}>
				<planeGeometry args={[0.8, 0.5]} />
			</mesh>
			<mesh position={[-0.9, 0.9, 0.2]} rotation={[0, 0, PI / 2]} material={std('#e9e2d0', 0.7)}>
				<cylinderGeometry args={[0.07, 0.07, 0.7, 12]} />
			</mesh>
		</DiningRoom>
		<Cast pl="kitchen" t={t} />
		<Post sat={0.2} />
	</>
);
const giftState = (t: number): 'box' | 'open' | 'none' | 'shirt' => {
	if (t < T_TREE + 0.05) return t < N13 ? 'box' : 'none';
	if (t < T_SHOOK - 0.1) return 'box';
	if (t < T_RIP + 0.8) return 'none';
	if (t < N23) return 'open';
	if (t < T_SHIRT - 0.4) return 'shirt';
	return 'open';
};
const Mirror: React.FC = () => (
	<group position={[MIRROR_P[0], 1.25, MIRROR_P[2]]} rotation={[0, PI / 2, 0]}>
		<B p={[0, 0, 0]} s={[0.85, 1.9, 0.06]} m={std('#c9a24a', 0.3, 0.7)} round={0.03} />
		<mesh position={[0, 0, 0.035]} material={std('#cfe0ee', 0.04, 0.95)}>
			<planeGeometry args={[0.72, 1.76]} />
		</mesh>
		{[[-0.15, 0.4, 0.6], [0.1, -0.1, 0.4]].map(([x, y, l], i) => (
			<mesh key={i} position={[x, y, 0.04]} rotation={[0, 0, 0.6]} material={glow([1.3, 1.4, 1.5])}>
				<planeGeometry args={[0.04, l]} />
			</mesh>
		))}
	</group>
);
const Soot: React.FC<{t: number}> = ({t}) => {
	const u = cl((t - T_GONE) / 1.2);
	if (u <= 0 || u >= 1) return null;
	return (
		<group position={[HEARTH[0], 0, HEARTH[2] + 0.1]}>
			{Array.from({length: 22}, (_, i) => (
				<mesh key={i} position={[((i * 37) % 17) / 10 - 0.8, 1.5 - ((u * 2.2 + i * 0.07) % 1.5), ((i * 13) % 7) / 10 - 0.3]}>
					<sphereGeometry args={[0.025, 5, 4]} />
					<meshBasicMaterial color="#1a1614" />
				</mesh>
			))}
		</group>
	);
};
const Living: React.FC<{t: number}> = ({t}) => {
	const night = t >= N15 - 0.1 && t < N23 - 0.05;
	const teaser = t < N03;
	const dark = night || teaser;
	const lamp = dark ? 0 : 1;
	return (
		<>
			<RoomLights night={dark} focus={[0, 1, -1]} lamp={lamp} h={LIV.h} />
			{dark && <ambientLight intensity={0.5} color="#5a6cc8" />}
			{dark && <pointLight position={[-2.9, 2.2, -2.6]} color="#8aa0ff" intensity={2.2} distance={8} decay={1.2} />}
			{dark && <pointLight position={[TREE[0] - 0.3, 1.2, TREE[2] + 0.9]} color="#ffb070" intensity={2.4} distance={5} decay={1.3} />}
			{dark && <pointLight position={[1.5, 2.6, 1.8]} color="#7f9cff" intensity={1.6} distance={9} decay={1.2} />}
			{dark && <pointLight position={[HEARTH[0], 0.35, HEARTH[2] + 0.75]} color="#ff6a2a" intensity={3.2} distance={3.2} decay={1.4} />}
			{dark && <mesh position={[HEARTH[0], 0.08, HEARTH[2] + 0.1]} material={glow([1.6, 0.45, 0.1])}><boxGeometry args={[0.9, 0.05, 0.3]} /></mesh>}
			{dark && <pointLight position={[0, 1.2, -1.6]} color="#9fb0ff" intensity={2.4} distance={4.5} decay={1.3} />}
			{!dark && <pointLight position={[-2, 2.6, 2]} color="#ffe6c0" intensity={2.2} distance={9} decay={1.4} />}
			<LivingXmas t={t} night={dark} gift={giftState(t)} lamp={lamp} />
			<Mirror />
			<Soot t={t} />
			<Cast pl="living" t={t} night={dark} />
			<Post night={dark} sat={dark ? 0.05 : 0.22} />
		</>
	);
};
const SD = (focus: V3) => (t: number) => <DayStreet t={t} focus={focus} />;
const SN = (focus: V3) => (t: number) => <NightStreet t={t} focus={focus} />;
const SC = (t: number) => <Class t={t} />;
const SS = (t: number) => <Shop t={t} />;
const SK = (t: number) => <Kitchen t={t} />;
const SL = (t: number) => <Living t={t} />;
const hd = (pl: keyof typeof ALL, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);

// ---------------------------------------------------------------- shots
// n01: snowy street, kids walking to school; then the class party and the hat
S(0, drone([st(0, [4.2, 1.2, 3.0], -0.55, 22, 9.5, {fov: 52, drift: 3})]), 'street', SD([4, 1, 2]));
S(1.85, run('street', 'leoW', {yaw: PI + 0.5, dist: 4.4, pitch: 10, fov: 48, up: -0.5}), 'street', SD([4, 1, -2]));
S(T_HAT - 0.05, drone([st(T_HAT - 0.05, GRP, -0.75, 14, 5.4, {fov: 54, drift: 5})]), 'class', SC);
S(4.75, onA('class', 'mrs', 4.8, {dist: 3.3, off: 0.4, pitch: 18, up: -0.55, fov: 42, push: -0.2}), 'class', SC);
// n02: whoever pulls that name ... IShowSpeed under the lamp ... the present ... he takes you
S(N02 - 0.05, drone([st(N02 - 0.05, [-3.6, 1.2, -0.6], -0.45, 12, 5.0, {fov: 52, drift: -5})]), 'class', SC);
S(T_ISP - 0.05, SH(drone([st(T_ISP - 0.05, [LAMP_SPOT[0], 2.2, LAMP_SPOT[2]], 0.05, 4, 7.5, {fov: 44, creep: 0.9})]), 0.012, T_ISP, T_ISP + 0.5), 'roof', SN(LAMP_SPOT));
S(T_GIVE - 0.05, drone([st(T_GIVE - 0.05, [GIFT[0] - 0.3, 0.6, GIFT[2]], 0.5, 18, 3.2, {fov: 48, creep: 0.4, drift: -4})]), 'living', SL);
S(T_IF - 0.05, drone([st(T_IF - 0.05, [12.5, 7.6, 0.5], -PI / 2 - 0.35, -12, 8.5, {fov: 50, creep: 0.6})]), 'roof', SN([14, 7, 0]));
S(T_TAKES - 0.05, SH(onA('roof', 'spdTake', T_TAKES, {dist: 3.9, off: 0.15, pitch: -6, up: -0.4, fov: 46, push: -0.5}), 0.02, T_TAKES, T_TAKES + 0.4), 'roof', SN([14, 7, 0]));
// n03: Leo laughs it off with his friends
S(N03 - 0.05, drone([st(N03 - 0.05, [-2.7, 1.1, -0.9], -PI / 2 + 0.75, 12, 4.4, {fov: 50, drift: 4})]), 'class', SC);
S(13.75, drone([st(13.75, GRP, -PI / 2 - 0.45, 16, 4.4, {fov: 54, drift: -5})]), 'class', SC);
// n04: the last day of school before Christmas
S(N04 - 0.05, drone([st(N04 - 0.05, [7.0, 1.4, 0.2], -PI / 2 + 0.45, 10, 7.2, {fov: 50, drift: -3})]), 'street', SD([7, 1, 0]));
S(16.0, run('street', 'leo2', {yaw: PI + 0.45, dist: 4.6, pitch: 8, fov: 48, up: -0.5}), 'street', SD([4, 1, -4]));
// t01: Mrs Holly with the hat
S(T01 - 0.05, onA('class', 'mrs', T01, {dist: 4.2, off: 0.2, pitch: 6, fov: 46, up: -0.4}), 'class', SC);
S(18.35, drone([st(18.35, GRP, -0.5, 14, 5.8, {fov: 52, drift: -6})]), 'class', SC);
// n05: Mia, Theo, then Leo's turn
S(N05 - 0.05, onTwo('class', 'mrs', 'mia', N05 + 0.6, {dist: 3.8, pitch: 8, fov: 46, side: 1}), 'class', SC);
S(T_THEO - 0.05, onTwo('class', 'mrs', 'theo', T_THEO + 0.4, {dist: 3.8, pitch: 8, fov: 46, side: 1}), 'class', SC);
S(T_LEOS - 0.05, drone([st(T_LEOS - 0.05, [-3.1, 1.2, -0.6], 0.15, 14, 4.2, {fov: 50, drift: -5})]), 'class', SC);
// n06: the paper; written in red; IShowSpeed (one key close-up of the paper + his face)
S(N06 - 0.05, onA('class', 'leo', N06, {dist: 3.2, yaw: LEO_FRONT_YAW, pitch: 12, up: -0.35, fov: 42, push: -0.15}), 'class', SC);
S(T_RED - 0.05, onA('class', 'leo', T_RED, {dist: 2.3, yaw: -PI / 2 + 0.2, pitch: 22, up: -0.55, fov: 38, push: -0.12}), 'class', SC);
S(T_ISP2 - 0.05, SH(onA('class', 'leo', T_ISP2, {dist: 2.6, yaw: -PI / 2 + 0.3, pitch: 4, up: -0.1, fov: 38, push: -0.25}), 0.012, T_ISP2, T_ISP2 + 0.4), 'class', SC);
// n07: the class goes quiet; Mrs Holly stops smiling
S(N07 - 0.05, drone([st(N07 - 0.05, GRP, -PI / 2 + 0.55, 18, 4.6, {fov: 56, creep: 0.4, drift: 4})]), 'class', SC);
S(T_MRS - 0.05, onA('class', 'mrs', T_MRS, {dist: 3.3, off: -0.3, pitch: 6, up: -0.3, fov: 42, push: -0.15, at: T_MRS + 0.3}), 'class', SC);
// k01: Mia whispers
S(K01 - 0.05, onTwo('class', 'mia', 'leo', K01, {dist: 3.4, pitch: 8, fov: 44, side: -1}), 'class', SC);
// n08: nobody knew; flashback: Oliver, the poster, signed by Messi
S(N08 - 0.05, drone([st(N08 - 0.05, GRP, PI / 2 - 0.5, 12, 6.0, {fov: 52, drift: 6})]), 'class', SC);
S(T_OLIVER - 0.05, drone([st(T_OLIVER - 0.05, [-7.2, 1.5, 0.2], 0.45, 10, 7.0, {fov: 50, creep: 0.8, drift: -3})]), 'roof', SN([-9, 1, 0]));
S(T_RONALDO - 0.05, onTwo('roof', 'oliver', 'spdOli', T_RONALDO, {dist: 5.2, pitch: 6, fov: 48, side: -1}), 'roof', SN([-7, 1, 0]));
S(T_MESSI - 0.05, SH(onA('roof', 'spdOli', T_MESSI, {dist: 3.6, off: 0.3, pitch: -4, up: -0.3, fov: 46, push: -0.3, at: T_MESSI + 0.1}), 0.02, T_MESSI + 0.1, T_MESSI + 0.6), 'roof', SN([-9, 1, 0]));
// n09: Oliver's desk, empty ever since
S(N09 - 0.05, drone([st(N09 - 0.05, OLI_DESK, -PI / 2 + 0.6, 22, 3.6, {fov: 46, creep: 0.7})]), 'class', SC);
// n10: three days to find the perfect present
S(N10 - 0.05, onA('class', 'leo', N10, {dist: 3.8, yaw: -PI / 2 + 0.3, pitch: 6, up: -0.4, fov: 44, push: -0.25}), 'class', SC);
// n11: the toy shop
S(N11 - 0.05, drone([st(N11 - 0.05, [-0.6, 1.3, -1.0], 0.15, 12, 5.4, {fov: 54, drift: -5})]), 'shop', SS);
S(T_BALLS - 0.35, onA('shop', 'leo', T_BALLS, {yaw: 0.25, dist: 3.4, pitch: 8, up: -0.45, fov: 46, drift: 0.12}), 'shop', SS);
S(T_ROBOT - 0.1, drone([st(T_ROBOT - 0.1, [1.6, 1.2, -2.5], 0.3, 10, 3.6, {fov: 48, drift: 4})]), 'shop', SS);
S(T_NONE - 0.05, onA('shop', 'leo', T_NONE, {yaw: 0.2, dist: 3.6, pitch: 6, up: -0.4, fov: 44, push: -0.2}), 'shop', SS);
// n12 + m01: Mum
S(N12 - 0.05, drone([st(N12 - 0.05, [0.2, 1.2, 0], 0.35, 14, 5.4, {fov: 52, drift: -4})]), 'kitchen', SK);
S(M01 - 0.05, onA('kitchen', 'mum', M01, {dist: 3.4, off: 0.15, pitch: 6, up: -0.4, fov: 44, push: -0.12}), 'kitchen', SK);
S(51.85, onTwo('kitchen', 'mum', 'leo', 51.9, {dist: 4.2, pitch: 8, fov: 48, side: 1}), 'kitchen', SK);
// n13: Christmas Eve, still nothing; past the mirror; the idea
S(N13 - 0.05, drone([st(N13 - 0.05, [-1.4, 1.3, -2.4], 0.4, 10, 5.2, {fov: 52, drift: -4})]), 'living', SL);
S(T_STILL - 0.05, onA('living', 'leoEve', T_STILL, {yaw: 0.15, dist: 3.6, pitch: 6, up: -0.4, fov: 44, push: -0.15}), 'living', SL);
S(T_WALKED - 0.05, run('living', 'leoEve', {yaw: 0.25, dist: 4.0, pitch: 8, fov: 48, up: -0.45}), 'living', SL);
S(T_IDEA - 0.1, onA('living', 'leoEve', T_IDEA, {yaw: 0.35, dist: 2.7, pitch: 6, up: -0.2, fov: 40, push: -0.15}), 'living', SL);
// n14: wraps it, under the tree, to bed
S(N14 - 0.05, onA('living', 'leoEve', N14 + 0.3, {yaw: 0.25, dist: 3.8, pitch: 12, up: -0.6, fov: 48, at: N14 + 0.3}), 'living', SL);
S(T_BED - 0.05, run('living', 'leoEve', {yaw: -0.9, dist: 4.4, pitch: 6, fov: 52, up: -0.5}), 'living', SL);
// n15: midnight: the house; he lands on the roof; heavy; one foot, another
S(N15 - 0.05, drone([st(N15 - 0.05, [12.5, 5.2, 0], -PI / 2 - 0.25, 6, 15, {fov: 50, creep: 1.0})]), 'roof', SN([14, 6, 0]));
S(T_LANDED - 0.12, SH(drone([st(T_LANDED - 0.12, [14.0, 8.8, -2.6], -PI / 2 - 0.5, -6, 6.5, {fov: 52, drift: 3})]), 0.05, T_LANDED, T_LANDED + 0.6), 'roof', SN([14, 7, -2]));
S(T_HEAVY - 0.05, SH(drone([st(T_HEAVY - 0.05, [0, 2.6, -1.0], 0.2, -26, 3.4, {fov: 54, drift: 3})]), 0.02, T_FOOT, T_FOOT + 0.3), 'living', SL);
S(T_FOOT - 0.3, run('roof', 'spdRoof', {yaw: -PI / 2 + 0.5, dist: 5.0, pitch: -4, fov: 50, up: -1.6}), 'roof', SN([14, 7, 0]));
// n16: Leo creeps to the top of the stairs
S(N16 - 0.05, run('living', 'leoNight', {yaw: -0.8, dist: 3.8, pitch: 4, fov: 48, up: -0.4}), 'living', SL);
// n17: two long thin legs come down the chimney; the body unfolds
S(N17 - 0.05, drone([st(N17 - 0.05, [0, 1.1, -3.4], 0.1, 6, 4.4, {fov: 50, creep: 0.6})]), 'living', SL);
S(T_LEGS - 0.05, drone([st(T_LEGS - 0.05, [0, 0.9, -3.5], -0.25, 2, 3.6, {fov: 48, creep: 0.35, drift: 3})]), 'living', SL);
S(T_UNFOLD - 0.05, drone([st(T_UNFOLD - 0.05, [0.1, 1.6, -2.6], 0.3, -8, 5.0, {fov: 54, drift: -3})]), 'living', SL);
// n18: the description: tall (low wide), thin, arms, the hat, the grin, the teeth, the eyes
S(N18 - 0.05, onTwo('living', 'leoNight', 'spd', N18, {dist: 5.6, pitch: 10, fov: 54, side: 1}), 'living', SL);
S(T_TALL - 0.05, drone([st(T_TALL - 0.05, [0.1, 1.8, -2.35], 0.25, -18, 4.6, {fov: 56, drift: 4})]), 'living', SL);
S(T_THIN - 0.05, drone([st(T_THIN - 0.05, [0.1, 1.5, -2.35], -PI / 2 - 0.15, 0, 5.0, {fov: 54, drift: -3})]), 'living', SL);
S(T_HAT2 - 0.05, onA('living', 'spd', T_HAT2, {yaw: 0.35, dist: 3.0, pitch: 0, up: 0.1, fov: 42, push: -0.15}), 'living', SL);
S(T_GRIN - 0.05, onA('living', 'spd', T_GRIN, {yaw: 0.1, dist: 2.4, pitch: -2, up: -0.05, fov: 38, push: -0.12}), 'living', SL);
S(T_TEETH + 0.3, onA('living', 'leoNight', T_TEETH + 0.3, {dist: 2.9, off: 0.2, pitch: 6, up: -0.15, fov: 40, push: -0.1}), 'living', SL);
S(T_EYES - 0.05, SH(onA('living', 'spd', T_EYES, {yaw: -0.05, dist: 2.1, pitch: -2, up: 0.02, fov: 34, push: -0.1}), 0.01, T_EYES, T_EYES + 0.5), 'living', SL);
// n19: straight to the tree; sniffs; shakes
S(N19 - 0.05, run('living', 'spd', {yaw: 0.9, dist: 5.2, pitch: 8, fov: 52, up: -0.9}), 'living', SL);
S(T_SNIFF - 0.15, onA('living', 'spd', T_SNIFF + 0.2, {yaw: yGift + PI / 2, dist: 2.6, pitch: 2, up: -0.5, fov: 58, at: T_SNIFF + 0.2}), 'living', SL);
S(T_SHOOK - 0.05, onA('living', 'spd', T_SHOOK, {yaw: yGift + 0.9, dist: 3.6, pitch: 2, up: -0.4, fov: 46}), 'living', SL);
// s01: "Is this for me?" (to Leo)
S(S01 - 0.05, onA('living', 'spd', S01, {yaw: yLeo - 0.25, dist: 3.0, pitch: -4, up: -0.2, fov: 42, push: -0.15, at: S01}), 'living', SL);
// n20: rips the paper; a mirror; he sees ...
S(N20 - 0.05, onTwo('living', 'leoNight', 'spd', N20, {dist: 5.4, pitch: 10, fov: 54, side: 1}), 'living', SL);
S(T_INSIDE - 0.05, onA('living', 'spd', T_INSIDE, {yaw: yLeo - 1.2, dist: 3.3, pitch: 2, up: -0.3, fov: 44, push: -0.1}), 'living', SL);
S(T_SAW - 0.05, circle('living', 'spd', T_SAW, N21 - T_SAW, {yaw0: yLeo - 1.0, turns: 0.12, pitch: 2, dist: 3.0, fov: 44, up: -0.2}), 'living', SL);
// n21: Himself (close: mirror + face)
S(N21 - 0.05, onA('living', 'spd', N21, {yaw: yLeo - 0.6, dist: 2.3, pitch: 0, up: 0.0, fov: 38, push: -0.1}), 'living', SL);
// s02: SIUUU (low wide, shake)
S(S02 - 0.05, SH(drone([st(S02 - 0.05, [1.4, 1.6, -1.0], -0.5, -10, 4.6, {fov: 58, drift: 6})]), 0.05, S02, S02 + 1.1), 'living', SL);
// n22: he liked it; back up the chimney; gone
S(N22 - 0.05, onTwo('living', 'leoNight', 'spd', N22, {dist: 5.2, pitch: 8, fov: 52, side: 1}), 'living', SL);
S(98.3, drone([st(98.3, [0, 1.3, -3.3], 0.2, 4, 4.4, {fov: 50, creep: 0.4})]), 'living', SL);
S(T_GONE - 0.05, drone([st(T_GONE - 0.05, [0, 0.9, -3.4], 0.05, 6, 3.4, {fov: 46, creep: 0.4})]), 'living', SL);
// n23: morning; one more present; the shirt
S(N23 - 0.05, drone([st(N23 - 0.05, [1.4, 1.2, -1.2], 0.45, 12, 5.4, {fov: 54, drift: -4})]), 'living', SL);
S(T_TREE3 - 0.05, onA('living', 'leoMorn', T_TREE3, {yaw: 0.4, dist: 3.6, pitch: 14, up: -0.6, fov: 46}), 'living', SL);
S(T_SHIRT - 0.45, onA('living', 'leoMorn', T_SHIRT, {yaw: 0.15, dist: 3.5, pitch: 6, up: -0.4, fov: 46, push: -0.15, at: T_SHIRT}), 'living', SL);
// n24: New Year Secret Santa
S(N24 - 0.05, drone([st(N24 - 0.05, [-5.2, 1.8, -0.8], PI / 2 + 0.3, 6, 6.5, {fov: 54, drift: -4})]), 'class', SC);
S(107.0, drone([st(107.0, GRP, -0.6, 12, 5.4, {fov: 52, drift: 5})]), 'class', SC);
// n25: Leo pulls a name ... red again
S(N25 - 0.05, drone([st(N25 - 0.05, [-3.1, 1.2, -0.6], 0.15, 14, 4.2, {fov: 50, drift: -5})]), 'class', SC);
S(T_RED2 - 0.05, onA('class', 'leo', T_RED2, {dist: 2.3, yaw: -PI / 2 + 0.2, pitch: 22, up: -0.55, fov: 38, push: -0.12}), 'class', SC);
// n26: Leo's face; IShowSpeed on the roof waving
S(N26 - 0.05, SH(onA('class', 'leo', N26, {dist: 2.8, yaw: -PI / 2 + 0.3, pitch: 4, up: -0.1, fov: 40, push: -0.2}), 0.01, N26, N26 + 0.3), 'class', SC);
S(T_ISP3 - 0.05, drone([st(T_ISP3 - 0.05, [14.0, 8.6, 2.4], -PI / 2 + 0.15, -4, 6.0, {fov: 48, creep: 1.1})]), 'roof', SN([14, 7, 2]));

SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
void [LOOK_UP, CHIMNEY, hd, stateOf, onP, THREE, RbModel];

const ClipGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = React.useState(() => delayRender('clips'));
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		loadClips().then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
const Fade: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const a = cl((t - (END - 0.9)) / 0.8);
	return a > 0 ? <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${a})`}} /> : null;
};
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const MODELS = [MODEL.xmasTree, MODEL.presents, MODEL.desk, MODEL.clock, MODEL.bookshelf, MODEL.lamp, MODEL.pine, MODEL.fence, MODEL.mailbox, MODEL.snowman, MODEL.bench, MODEL.trash, MODEL.bush];
export const SantaShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Fade />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO};
