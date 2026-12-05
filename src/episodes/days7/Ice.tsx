/**
 * 7 Days - Day 3: Mr. Lou's ice cream truck on our street. Ava films; Speed has to perform for any camera.
 * Van parked at VP along z (front +z), serving window on the +x side (window x = VP.x + 1.0, z VP.z-1.45..+0.55).
 */
import React from 'react';
import {V3} from '../../engine/roblox/Rbx';
import {IceVan} from '../gcf/Props';
import {
	ALL, CHEER, cl, Cone, d, DANCE_A, DANCE_B, drone, f, FILM, FOURS, GRAB, HEART, headOf, HUNCH, k, LS, MONSTER, mv, Notebook, onA, onP, onTwo, PhoneProp, PI, POINT, reg, run, S, SCARED, SH,
	st, tn, WT, CARRIED, LOOK_UP, WRITE,
} from './core';
import {town, TOWN_EXTRAS} from './Home';

const VP: V3 = [2.0, 0, -8];
const WIN: V3 = [VP[0] + 1.0, 0, VP[2] - 0.45];
const ROOF = 2.74;
// ---------------------------------------------------------------- timing
const N301 = LS('n301');
const N302 = LS('n302');
const T_EVERY = WT('n302', 'even');
const N303 = LS('n303');
const T_DONTLIKE = WT('n303', 'i', 6);
const N303B = LS('n303b');
const T_LAUGHING = WT('n303b', 'standing');
const N304 = LS('n304');
const T_SHOWING = WT('n304', 'showing');
const N304B = LS('n304b');
const A301 = LS('a301');
const N305 = LS('n305');
const T_LOWER = WT('n305', 'it');
const N306 = LS('n306');
const T_NOBODY = WT('n306', 'nobody');
const N307 = LS('n307');
const T_DUCK = WT('n307', 'mr');
const N308 = LS('n308');
const T_FROZE = WT('n308', 'and', 6);
const N309 = LS('n309');
const T_SMILED = WT('n309', 'smiled');
const S301 = LS('s301');
const N310 = LS('n310');
const T_DANCE = WT('n310', 'he', 6);
const T_HEART = WT('n310', 'heart');
const N311 = LS('n311');
const T_MOMENT = WT('n311', 'the');
const T_JUMP = WT('n311', 'jumped');
const N312 = LS('n312');
const T_WINDOW = WT('n312', 'he', 4);
const T_TOOK = WT('n312', 'took');
const T_MUSIC = WT('n312', 'the', 9);
const N312B = LS('n312b');
const T_LOUWIN = WT('n312b', 'mr');
const T_STILL = WT('n312b', 'people');
const N313 = LS('n313');
const DAY3_END = LS('n401') - 2.4;
const DAY: [number, number] = [N301 - 2.5, T_MUSIC - 0.05];
const NEXT: [number, number] = [N312B - 0.05, DAY3_END];

// ---------------------------------------------------------------- van drives in, then parks
const vanZ = (t: number) => (t < N302 + 3.0 ? VP[2] + 7.5 * Math.pow(Math.max(0, N302 + 3.0 - t), 1.25) : VP[2]);
TOWN_EXTRAS.push((t) => (t >= DAY[0] && t < DAY3_END ? <IceVan p={[VP[0], 0, t < N312B ? vanZ(t) : VP[2]]} t={t} /> : null));
// a "SCOOPS" stand-by sign + bin by the kerb
const LOU_IN: V3 = [VP[0] + 0.35, 0.55, VP[2] - 0.45];
reg('town', 'lou', {avatar: 'pizza_guy', fs: 'crowd', start: LOU_IN, yaw0: PI / 2, ground: false, vis: [[N302 + 3.0, T_TOOK + 0.2]], posFn: (t) => (t < T_TOOK ? undefined : (() => {
	const s = headOf(ALL.town.spdIce, t, 0);
	return [s[0] + 0.45, s[1] - 1.45, s[2]] as V3;
})()),
moves: [mv(T_DUCK + 0.1, T_DUCK + 0.6, [VP[0] - 0.3, 0.55, VP[2] - 1.6])],
keys: [k(0, 'idle'), ...Array.from({length: 8}, (_, b) => k(N303 + b * 0.9, {ra: [d(60 + (b % 2) * 40), 0, d(10)], re: [d(30), 0, 0], head: [d(-6), d(b % 2 ? 10 : -10), 0]})), k(N305, {head: [d(14), d(10), 0]}), k(T_DUCK + 0.1, {...SCARED, waist: [d(-40), 0, 0], rootY: -0.9}, 'pop'), k(T_TOOK, CARRIED)],
faces: [f(0, 'smile'), f(N305, 'worried'), f(N306, 'terror')], rHand: (t) => (t > N303 && t < N303B ? <Cone c="#ff8fb8" /> : null)});
reg('town', 'lou2', {avatar: 'pizza_guy', fs: 'crowd', start: [VP[0] + 0.5, 0.55, VP[2] - 0.45], yaw0: PI / 2, ground: false, vis: [NEXT], keys: [k(0, {ra: [d(50), 0, d(10)], re: [d(40), 0, 0]})], faces: [f(0, 'neutral')], barks: [[T_LOUWIN + 0.3, T_LOUWIN + 1.5], [T_LOUWIN + 2.3, T_LOUWIN + 3.4], [T_STILL + 0.4, T_STILL + 1.6]], rHand: () => <Cone c="#7fe0c0" />});

// customers
const LEO_Q: V3 = [WIN[0] + 0.85, 0, WIN[2] + 0.1];
const ZOE_Q: V3 = [WIN[0] + 1.3, 0, WIN[2] - 0.9];
reg('town', 'leoIce', {
	avatar: 'kai', fs: 'leo', start: [9.2, 0, -2.5], yaw0: PI, vis: [DAY],
	moves: [mv(N302 + 0.5, N302 + 4.5, LEO_Q), mv(N307 + 0.2, N307 + 2.4, [9.0, 0, -13], true)],
	turns: [tn(N302 + 4.6, -PI / 2), tn(N303 + 2.2, 0.35), tn(N305, -PI / 2 + 0.2), tn(N306, -PI / 2 - 0.3)],
	keys: [k(0, 'idle'), k(N303, {ra: [d(80), 0, d(8)], re: [d(20), 0, 0]}), k(N303 + 2.2, {ra: [d(60), 0, d(-10)], re: [d(40), 0, 0], la: [d(60), 0, d(10)], le: [d(70), 0, 0]}), k(T_DONTLIKE, {la: [d(60), 0, d(10)], le: [d(110), 0, 0], head: [d(-6), 0, 0]}), k(N303B + 2, {la: [d(50), 0, d(10)], le: [d(100), 0, 0], head: [d(10), d(-20), 0]}), k(N306, {...SCARED, ...LOOK_UP}, 'pop')],
	faces: [f(0, 'neutral'), f(N303 + 3, 'smile'), f(T_LAUGHING, 'laugh'), f(N304, 'smile'), f(N305, 'sus'), f(N306, 'terror')],
	rHand: (t) => (t > N303 + 1.2 && t < N303 + 2.6 ? <Cone c="#ff8fb8" /> : null), lHand: (t) => (t > N303 + 1.6 && t < N307 + 0.3 ? <Cone c="#6b3f22" /> : null),
}, 'stand');
reg('town', 'zoeIce', {
	avatar: 'zoe', fs: 'zoe', start: [8.6, 0, -1.4], yaw0: PI, vis: [DAY],
	moves: [mv(N302 + 0.8, N302 + 4.8, ZOE_Q), mv(N307 + 0.1, N307 + 2.3, [8.4, 0, -12.2], true)],
	turns: [tn(N302 + 5.0, -PI / 2 + 0.6), tn(N303 + 2.6, 0.5), tn(N306, -PI / 2 - 0.3)],
	keys: [k(0, 'idle'), k(N303 + 2.6, {ra: [d(70), 0, d(8)], re: [d(70), 0, 0], head: [d(-4), 0, 0]}), ...Array.from({length: 6}, (_, b) => k(N303B + b * 0.6, {ra: [d(70), 0, d(8)], re: [d(110 - (b % 2) * 30), 0, 0], head: [d(-4 + (b % 2) * 8), 0, 0]})), k(N306, {...SCARED, ...LOOK_UP}, 'pop')],
	faces: [f(0, 'happy'), f(N303B, 'joy'), f(N305, 'worried'), f(N306, 'terror')],
	rHand: (t) => (t > N303 + 2.5 && t < N307 + 0.3 ? <Cone c="#ff8fb8" /> : null),
}, 'stand');
// Ava filming (talks to her phone) - stays to film Speed, then runs
const AVA0: V3 = [WIN[0] + 2.6, 0, WIN[2] + 1.8];
reg('town', 'ava', {
	avatar: 'mia', fs: 'girl', start: [10.5, 0, 6], yaw0: PI, vis: [DAY],
	moves: [mv(N302 + 1.0, N302 + 5.5, AVA0), mv(T_MOMENT - 0.2, T_MOMENT + 2.4, [4.6, 0, 14], true)],
	turns: [tn(N302 + 5.6, -PI / 2 - 0.5), tn(T_SHOWING, -PI / 2 + 0.6), tn(N304B, 0.3), tn(N307 + 0.2, -0.3), tn(N308 + 0.4, -PI / 2 - 0.6)],
	keys: [k(0, FILM), k(T_SHOWING, {...FILM, la: [d(60), 0, d(20)], le: [d(60), 0, 0]}), k(N304B, {rh: [0.25, 1.35, -1.4], hw: [0, 1, 0], la: [d(30), 0, d(-20)], head: [d(2), 0, 0]}), k(N307 + 0.2, {...SCARED, rh: [0.5, 0.6, -1.0]}, 'pop'), k(N308 + 0.4, FILM, 'pop'), k(T_MOMENT - 0.2, SCARED, 'pop')],
	faces: [f(0, 'happy'), f(N305, 'worried'), f(N306, 'terror'), f(N308 + 0.4, 'shock'), f(N310, 'sus'), f(T_MOMENT - 0.2, 'terror')],
	talk: ['a301'], rHand: () => <PhoneProp lit face />,
}, 'stand');
// neighbours queue + flee
const NB: [string, string, V3, V3][] = [['tess', 'crowd', [11, 0, -14], [WIN[0] + 1.0, 0, WIN[2] - 2.0]], ['ben', 'crowd', [12, 0, 3], [WIN[0] + 2.2, 0, WIN[2] - 0.2]], ['rosa', 'girl', [-9, 0, -4], [WIN[0] + 1.4, 0, WIN[2] - 3.15]], ['dex', 'crowd', [-8, 0, -16], [WIN[0] + 2.4, 0, WIN[2] - 1.6]], ['nora', 'girl', [11, 0, -20], [WIN[0] + 2.4, 0, WIN[2] - 2.6]]];
NB.forEach(([av, fs, a, b], i) => reg('town', `nb${i}`, {
	avatar: av, fs, start: a, yaw0: PI / 2, vis: [DAY],
	moves: [mv(N302 + 0.4 + i * 0.5, N302 + 5.5 + i * 0.4, b), mv(N307 + 0.05 * i, N307 + 3, [i % 2 ? -10 : 12, 0, b[2] + (i - 2) * 5], true)],
	turns: [tn(N302 + 6 + i * 0.4, -PI / 2 + (i - 2) * 0.3)],
	keys: [k(0, 'idle'), k(T_LAUGHING + i * 0.1, {torso: [d(-14), 0, 0], head: [d(20), 0, 0], la: [d(30), 0, d(-30)], le: [d(90), 0, 0], ra: [d(30), 0, d(30)], re: [d(90), 0, 0]}, 'pop'), k(T_LAUGHING + 1.6, 'idle'), k(N306, {...SCARED, ...LOOK_UP}, 'pop')],
	faces: [f(0, 'smile'), f(T_LAUGHING, 'laugh'), f(N305, 'worried'), f(N306, 'terror')],
	rHand: (t) => (t > N303 + 2 + i * 0.4 && t < N307 + 0.5 ? <Cone c={['#ff8fb8', '#7fe0c0', '#6b3f22', '#fff1c8', '#8fc8ff'][i]} /> : null),
}, 'stand'));
// next day customers
reg('town', 'cust0', {avatar: 'theo', fs: 'crowd', start: [WIN[0] + 1.0, 0, WIN[2] + 0.2], yaw0: -PI / 2, vis: [NEXT], keys: [k(0, {ra: [d(70), 0, d(8)], re: [d(30), 0, 0]})], faces: [f(0, 'worried')]}, 'stand');
reg('town', 'cust1', {avatar: 'lily', fs: 'girl', start: [WIN[0] + 1.9, 0, WIN[2] - 0.8], yaw0: -PI / 2 - 0.3, vis: [NEXT], keys: [k(0, 'idle')], faces: [f(0, 'worried')]}, 'stand');
reg('town', 'leoNote3', {avatar: 'kai', fs: 'leo', start: [WIN[0] + 1.9, 0, WIN[2] + 2.0], yaw0: -PI / 2 + 0.7, vis: [NEXT], keys: [k(0, {...WRITE, ll: [0, 0, 0], rl: [0, 0, 0], rootY: 0})], faces: [f(0, 'sus'), f(N313, 'think')], rHand: () => <Notebook />});

// Speed: on the roof -> frozen by the camera -> poses -> jumps -> through the window -> runs off with Lou
const SP_ROOF: V3 = [VP[0], ROOF, VP[2] - 1.75];
const SP_YAW = Math.atan2(AVA0[0] - SP_ROOF[0], AVA0[2] - SP_ROOF[2]);
const SP_LAND: V3 = [WIN[0] + 0.7, 0, WIN[2] - 0.2];
reg('town', 'spdIce', {
	avatar: 'speed_mon', fs: 'speed', start: SP_ROOF, yaw0: PI / 2 + 0.4, ground: false, vis: [[N306 - 0.05, T_MUSIC - 0.05]],
	posFn: (t) => {
		if (t < T_JUMP) return undefined;
		const u = cl((t - T_JUMP) / 0.55);
		if (u >= 1) return undefined;
		return [SP_ROOF[0] + (SP_LAND[0] - SP_ROOF[0]) * u, ROOF * (1 - u) + 1.2 * Math.sin(u * PI), SP_ROOF[2] + (SP_LAND[2] - SP_ROOF[2]) * u];
	},
	moves: [mv(T_JUMP + 0.55, T_JUMP + 0.56, SP_LAND), mv(T_TOOK + 0.25, T_TOOK + 2.6, [3.2, 0, 14], true)],
	turns: [tn(N308 + 0.6, SP_YAW), tn(T_JUMP, PI / 2 + 0.3), tn(T_JUMP + 0.6, -PI / 2)],
	keys: [k(0, MONSTER), k(N307, {...HUNCH, la: [d(100), 0, d(-30)], ra: [d(100), 0, d(30)], head: [d(30), 0, 0]}, 'pop'), k(T_FROZE, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(0), 0, 0]}, 'pop'), k(T_SMILED, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(-4), 0, d(8)]}), k(S301, {ra: [d(150), 0, d(30)], re: [d(20), 0, 0]}, 'pop'),
		...Array.from({length: 4}, (_, b) => k(T_DANCE + b * 0.35, b % 2 ? DANCE_B : DANCE_A, 'pop')), k(T_HEART, HEART, 'pop'), k(T_MOMENT, FOURS, 'pop'), k(T_JUMP + 0.55, FOURS), k(T_WINDOW, GRAB, 'pop'), k(T_TOOK + 0.25, MONSTER)],
	faces: [f(0, 'glow'), f(T_FROZE, 'neutral'), f(T_SMILED, 'wide'), f(S301, 'happy'), f(T_HEART, 'smile'), f(T_MOMENT, 'wide')], talk: ['s301'],
});

// ---------------------------------------------------------------- shots
const TD = town(true, [VP[0], 1, VP[2]]);
const TN = town(false, [VP[0], 1, VP[2]]);
S(N301 - 2.4, drone([st(N301 - 2.4, [VP[0], 1.5, VP[2] + 6], -0.5, 18, 16, {fov: 52, drift: 1})]), 'town', TD);
S(N302 - 0.05, drone([st(N302 - 0.05, [VP[0], 1.4, VP[2] + 4], 0.35, 8, 9, {fov: 50}), st(N302 + 3.4, [VP[0], 1.4, VP[2]], PI / 2 + 0.3, 10, 8.5, {fov: 50})]), 'town', TD);
S(T_EVERY - 0.05, drone([st(T_EVERY - 0.05, [WIN[0] + 1.6, 1.0, WIN[2]], PI / 2 + 0.5, 14, 7.0, {fov: 52, drift: 1})]), 'town', TD);
S(N303 - 0.05, onTwo('town', 'leoIce', 'lou', N303 + 0.3, {dist: 3.4, pitch: 6, yaw: PI / 2 + 0.6}), 'town', TD);
S(N303 + 2.3, onTwo('town', 'leoIce', 'zoeIce', N303 + 2.4, {dist: 3.6, pitch: 8, yaw: 0.5}), 'town', TD);
S(T_DONTLIKE - 0.05, onA('town', 'leoIce', T_DONTLIKE, {dist: 2.8, yaw: 0.1, fov: 42}), 'town', TD);
S(N303B - 0.05, onA('town', 'zoeIce', N303B, {dist: 2.4, yaw: 0.25, fov: 40, pitch: 8}), 'town', TD);
S(T_LAUGHING - 0.05, drone([st(T_LAUGHING - 0.05, [WIN[0] + 1.8, 1.0, WIN[2] - 0.3], PI / 2 + 0.2, 12, 6.0, {fov: 52, drift: 1.2})]), 'town', TD);
S(N304 - 0.05, onA('town', 'ava', N304 + 0.1, {dist: 3.0, yaw: -1.0, pitch: 4}), 'town', TD);
S(T_SHOWING - 0.05, onA('town', 'ava', T_SHOWING + 0.1, {dist: 2.4, yaw: 0.1, pitch: 10, fov: 40}), 'town', TD);
S(N304B - 0.05, onA('town', 'ava', N304B + 0.1, {dist: 2.6, off: 0.1, pitch: 4}), 'town', TD);
S(A301 - 0.05, onA('town', 'ava', A301 + 0.1, {dist: 2.2, off: 0.15, pitch: 2, fov: 40}), 'town', TD);
S(N305 - 0.05, drone([st(N305 - 0.05, [VP[0] + 0.5, 1.6, VP[2] - 0.6], PI / 2 + 0.7, 4, 6.0, {fov: 50, creep: 0.4})]), 'town', TD);
S(T_LOWER - 0.05, drone([st(T_LOWER - 0.05, [VP[0], 2.4, VP[2]], PI / 2 + 1.2, 25, 5.0, {fov: 48, creep: 0.4})]), 'town', TD);
S(N306 - 0.05, drone([st(N306 - 0.05, [SP_ROOF[0], ROOF + 1.2, SP_ROOF[2]], PI / 2 + 0.6, -24, 6.0, {fov: 48, creep: 0.5})]), 'town', TD);
S(T_NOBODY - 0.05, onA('town', 'spdIce', T_NOBODY, {dist: 3.0, yaw: PI / 2 + 0.4, pitch: -10, fov: 42}), 'town', TD);
S(N307 - 0.05, drone([st(N307 - 0.05, [WIN[0] + 2.0, 1.2, WIN[2]], PI / 2 + 0.9, 16, 9.0, {fov: 52})]), 'town', TD);
S(T_DUCK - 0.05, onP([VP[0] + 0.2, 1.2, VP[2] - 1.0], PI / 2 + 0.2, 6, 3.2, T_DUCK, {fov: 50}), 'town', TD);
S(N308 - 0.05, onA('town', 'ava', N308 + 0.5, {dist: 2.6, yaw: -0.8, pitch: 4}), 'town', TD);
S(T_FROZE - 0.05, onA('town', 'spdIce', T_FROZE, {dist: 4.4, yaw: SP_YAW, pitch: -8, fov: 42}), 'town', TD);
S(N309 - 0.05, onA('town', 'spdIce', N309, {dist: 4.4, yaw: SP_YAW + 0.25, pitch: -6, fov: 42, push: -0.15}), 'town', TD);
S(S301 - 0.05, onA('town', 'spdIce', S301, {dist: 4.0, yaw: SP_YAW - 0.1, pitch: -4, fov: 42}), 'town', TD);
S(N310 - 0.05, onTwo('town', 'ava', 'spdIce', N310, {dist: 6.5, pitch: 6, yaw: SP_YAW + 1.3}), 'town', TD);
S(T_DANCE - 0.05, onA('town', 'spdIce', T_DANCE, {dist: 4.4, yaw: SP_YAW + 0.4, pitch: -6, fov: 44}), 'town', TD);
S(T_HEART - 0.05, onA('town', 'spdIce', T_HEART, {dist: 4.0, yaw: SP_YAW, pitch: -4, fov: 42}), 'town', TD);
S(N311 - 0.05, run('town', 'ava', {yaw: 0.15, dist: 4.0, pitch: 10}), 'town', TD);
S(T_JUMP - 0.05, drone([st(T_JUMP - 0.05, [WIN[0], 1.6, WIN[2]], PI - 0.25, 10, 7.0, {fov: 52})]), 'town', TD);
S(T_WINDOW - 0.05, onP([WIN[0], 1.6, WIN[2]], PI / 2 + 1.2, 4, 4.4, T_WINDOW, {fov: 48}), 'town', TD);
S(T_TOOK - 0.05, run('town', 'spdIce', {off: 0.7, dist: 6.0, pitch: 8}), 'town', TD);
S(T_MUSIC - 0.05, drone([st(T_MUSIC - 0.05, [VP[0], 1.4, VP[2]], PI / 2 + 0.8, 10, 9.0, {fov: 50, drift: 1.2})]), 'town', TN);
S(N312B - 0.05, drone([st(N312B - 0.05, [WIN[0] + 1.2, 1.3, WIN[2]], PI / 2 + 0.6, 18, 5.0, {fov: 50, drift: 1})]), 'town', TD);
S(T_LOUWIN - 0.05, onA('town', 'lou2', T_LOUWIN, {dist: 2.6, yaw: PI / 2 + 0.3, pitch: 2, fov: 42}), 'town', TD);
S(T_STILL - 0.05, onTwo('town', 'cust0', 'lou2', T_STILL, {dist: 3.6, pitch: 18, yaw: PI / 2 + 0.5}), 'town', TD);
S(N313 - 0.05, onA('town', 'leoNote3', N313, {dist: 2.6, off: 0.3, pitch: 14, fov: 42}), 'town', TD);
S(N313 + 2.6, onA('town', 'leoNote3', N313 + 2.6, {dist: 2.4, off: 0.6, pitch: 4, fov: 40}), 'town', TD);
void [CHEER, POINT, SH, LOOK_UP];
