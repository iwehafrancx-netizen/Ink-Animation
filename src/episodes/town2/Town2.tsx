/**
 * "The Sleep Swap" - In this town, every night you wake up in someone else's body.
 * Body = avatar, FACE = whoever is inside (face set of that person). Real R6 avatars, bounce posing, tiny fast voice.
 */
import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Actor, actorState, Pose, PoseKey, RbxAvatar, RbxLoader, simulate, V3} from '../../engine/roblox/Rbx';
import {Suburb} from '../../engine/roblox/RbWorld';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, Bedroom, HalePorch, Kitchen, School, std, TodLights} from '../town1/Sets';
import {Bathtub, Glass, Jug, Letter, MayorRoom, PizzaBox, Plate, Sheep} from './Props';
import TJ from '../../../public/town2/timings.json';
import MOUTH from '../../../public/town2/mouth.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
const END = TT.duration + 1.5;
export const TOWN2_FRAMES = Math.ceil(END * FPS);
const S = (a: string) => tl.seconds(a);
const SET = SETS as Record<string, Record<string, string>>;
const G = 0.02;
const SW = 0.12;
const PI = Math.PI;
const d = (x: number) => (x * PI) / 180;
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
type TT_ = number | string;
const tt = (t: TT_) => (typeof t === 'string' ? S(t) : t);
const k = (t: TT_, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t: tt(t), pose, cls});
const f = (t: TT_, face: string) => ({t: tt(t), face});
const mv = (t0: TT_, t1: TT_, to: V3, run?: boolean) => ({t0: tt(t0), t1: tt(t1), to, run});
const tp = (t: TT_, to: V3) => mv(t, t, to);
const tn = (t: TT_, yaw: number) => ({t: tt(t), yaw});
const W = (a: TT_, b: TT_): [number, number] => [tt(a), tt(b)];
const BOW: Partial<Pose> = {torso: [d(-38), 0, 0], head: [d(-15), 0, 0], la: [d(-10), 0, 0], ra: [d(-10), 0, 0]};
const BACKPAIN: Partial<Pose> = {torso: [d(-12), 0, d(4)], ra: [d(-40), d(30), d(-60)], head: [d(-5), 0, 0]};
const SNEEZE: Partial<Pose> = {torso: [d(-30), 0, 0], head: [d(-25), 0, 0], la: [d(70), 0, d(10)], ra: [d(70), 0, d(-10)]};
const THINK: Partial<Pose> = {ra: [d(120), d(-30), d(-25)], head: [d(8), d(-10), d(6)]};

interface ActorX extends Actor {
	tilt?: (t: number) => V3 | undefined;
}

// ---------------------------------------------------------------- street places
const SAM_LAWN: V3 = [7.0, G, 6.9];
const SAM_DOOR: V3 = [9.75, G, 6.0];
const MAYOR_DOOR: V3 = [-9.75, 0.32, 0.0];
const MAYOR_PORCH: V3 = [-8.45, 0.32, -0.3];
const toRoad = -PI / 2;
const PIZZA_P: V3 = [4.55, SW, -3.0];
const NB1_P: V3 = [4.6, SW, -1.75];
const MAIL_P: V3 = [-5.85, G, -1.0];
const MAILBOX: V3 = [-6.4, 1.1, -1.6];
const STREET_DAY = [W(0, 'n02@11'), W('n02@17', 'n05'), W('n06', 'n07'), W('n10', 'n12')];

const STREET: Record<string, ActorX> = {
	sam: {
		avatar: 'ben', fs: 'sam', start: SAM_LAWN, yaw0: toRoad + 0.3,
		vis: [...STREET_DAY, W('n22', 'n22@9'), W('n24', END)],
		turns: [tn('n10', toRoad - 0.3), tn('n24', toRoad + 0.35)],
		keys: [k(0, 'idle'), k('n01@8', 'shrug'), k('n02', 'idle'), k('n06@13', 'sad'), k('n07', 'idle'), k('n10', 'idle'), k('n24', 'idle'), k('n24@10', 'point', 'pop'), k('n24@14', 'wave')],
		faces: [f(0, 'happy'), f('n06@13', 'sad'), f('n10', 'sus'), f('n11@9', 'neutral'), f('n24', 'happy')],
	},
	// mom inside the pizza guy, handing out pizza
	pizzaMom: {
		avatar: 'pizza_guy', fs: 'mom', start: [4.55, SW, -9], yaw0: 0,
		vis: [W(0, 'n05')], moves: [mv(0, 'n03@4', PIZZA_P)], turns: [tn('n03@5', yawTo(PIZZA_P, NB1_P))],
		keys: [k(0, 'holdOne'), k('n03@9', 'hold'), k('n03@11', 'cheer', 'pop'), k('n03@14', 'hold')],
		faces: [f(0, 'smile'), f('n03@9', 'happy')],
	},
	nb1: {avatar: 'gary', fs: 'crowd', start: NB1_P, yaw0: PI, vis: [W(0, 'n05')], keys: [k(0, 'idle'), k('n03@10', 'hold'), k('n03@12', 'cheer', 'pop')], faces: [f(0, 'neutral'), f('n03@10', 'happy')]},
	// dad inside the mailman, wrong house
	mailDad: {
		avatar: 'fogg', fs: 'dad', start: [-4.6, SW, -6], yaw0: 0,
		vis: [W(0, 'n05')], moves: [mv(0, 'n04@3', MAIL_P)], turns: [tn('n04@4', yawTo(MAIL_P, [MAILBOX[0], 0, MAILBOX[2]]))],
		keys: [k(0, 'holdOne'), k('n04@10', 'reach'), k('n04@13', 'shrug')],
		faces: [f(0, 'smile'), f('n04@13', 'happy')],
	},
	nb2: {avatar: 'nora', fs: 'crowd2', start: [-9.75, G, -1.2], yaw0: PI / 2, vis: [W('n04@9', 'n05')], moves: [mv('n04@9', 'n04@13', [-7.4, G, -1.3])], turns: [tn('n04@13', yawTo([-7.4, G, -1.3], MAIL_P))], keys: [k(0, 'idle'), k('n04@14', 'shrug')], faces: [f(0, 'shock')]},
	// the mayor (in his own body)
	mayor: {
		avatar: 'principal', fs: 'mayor', start: MAYOR_PORCH, yaw0: PI / 2,
		vis: [W(0, 'n12')], moves: [mv(S('p01@5') + 0.2, 'n12', MAYOR_DOOR)], turns: [tn(S('p01@5') + 0.1, -PI / 2)],
		keys: [k(0, 'idle'), k('n10@10', 'wave'), k('p01', 'cheer', 'pop'), k('p01@3', 'wave'), k('n11@9', 'wave'), k(S('p01@5') + 0.1, 'idle')],
		faces: [f(0, 'smile'), f(S('p01@5') + 0.1, 'sad')], lines: ['p01'],
	},
	// Sam inside the mayor, running home through bowing neighbours
	samMayor: {
		avatar: 'principal', fs: 'sam', start: MAYOR_DOOR, yaw0: PI / 2,
		vis: [W('n18', 'n19')],
		moves: [mv('n18@1', 'n18@7', [-2.0, G, 2.5], true), mv('n18@7', 'n18@20', [4.0, SW, 4.5]), mv('n18@24', 'n18@30', [9.3, G, 6.0], true)],
		turns: [tn('n18@20', yawTo([4.0, SW, 4.5], [4.4, SW, 7.0])), tn('n18@24', PI / 2)],
		keys: [k(0, 'idle'), k('n18@16', BOW), k('n18@19', 'idle'), k('n18@21', 'wave', 'pop'), k('n18@24', 'idle')],
		faces: [f(0, 'shock'), f('n18@12', 'worried'), f('n18@21', 'blank')],
	},
};
// walkers (day) - in n06 they stop and laugh at their new bodies
const WALK: [string, string][] = [['tess', 'crowd'], ['red', 'crowd2'], ['skye', 'crowd'], ['theo', 'crowd2'], ['rosa', 'crowd'], ['mia', 'crowd2']];
WALK.forEach(([name, fs], i) => {
	const side = i % 2 ? 1 : -1;
	const dir = i % 4 < 2 ? 1 : -1;
	const x = side * (dir > 0 ? 4.25 : 4.95);
	const z0 = -24 + ((i * 11) % 26);
	const sp = 1.2 + (i % 3) * 0.12;
	const tStop = S('n06@7');
	const zAt = (t: number) => z0 + dir * sp * Math.min(t, tStop);
	STREET[`w${i}`] = {
		avatar: name, fs, start: [x, SW, z0], yaw0: dir > 0 ? 0 : PI,
		vis: STREET_DAY, moves: [mv(0, tStop, [x, SW, zAt(tStop)])],
		keys: [k(0, 'idle'), k(tStop + 0.1 * (i % 3), 'laugh', 'pop'), k(S('n07'), 'idle')],
		faces: [f(0, 'neutral'), f(tStop, 'laugh')],
	};
});
const LAUGH: [string, V3, number][] = [['nora', [4.35, SW, -1.0], -PI / 2 - 0.3], ['tess', [4.9, SW, -2.3], -PI / 2], ['gary', [4.3, SW, -3.5], -PI / 2 + 0.3]];
LAUGH.forEach(([name, p, yaw], i) => {
	STREET[`lg${i}`] = {avatar: name, fs: i % 2 ? 'crowd2' : 'crowd', start: p, yaw0: yaw, vis: [W('n06', 'n06@13')], keys: [k(0, 'laugh', 'pop'), k(S('n06@8') + i * 0.1, 'pointLaugh', 'pop')], faces: [f(0, 'laugh')]};
});
// neighbours who bow and wave at the "mayor" running home
const BOWERS: [string, V3, number][] = [['tess', [-4.4, SW, 3.5], PI / 2], ['gary', [4.4, SW, 2.2], -PI / 2], ['rosa', [4.9, SW, 6.6], -PI / 2 - 0.6], ['theo', [6.6, G, 3.2], -PI / 2 + 0.3]];
BOWERS.forEach(([name, p, yaw], i) => {
	STREET[`b${i}`] = {
		avatar: name, fs: i % 2 ? 'crowd2' : 'crowd', start: p, yaw0: yaw, vis: [W('n18', 'n19')],
		keys: [k(0, 'idle'), k(S('n18@15') + i * 0.12, BOW), k(S('n18@17') + i * 0.1, 'wave', 'pop')],
		faces: [f(0, 'smile'), f('n18@17', 'happy')],
	};
});

// ---------------------------------------------------------------- Sam's bedroom (bed along x, head at -x)
const LIE = (x: number, y: number, z: number): V3 => [x, y, z];
const BED_ROOT = LIE(0.75, 0.73, -1.6);
const BEDROOM: Record<string, ActorX> = {
	sam: {
		avatar: 'ben', fs: 'sam', start: [0.25, 0.58, -1.25], yaw0: 0,
		vis: [W('n07', 'n09@4'), W('n12', 'n12@9')],
		moves: [tp('n08', BED_ROOT), tp('n08@5', [0.35, 2.25, -1.3]), tp('n08@8', [-1.75, 0.3, 0.95]), tp('n09', [0.25, 0.58, -1.25]), tp('n12', BED_ROOT)],
		turns: [tn('n08', PI / 2), tn('n08@5', PI), tn('n08@8', 0), tn('n09', 0), tn('n12', PI / 2)],
		keys: [k(0, 'sitSad'), k('n07@13', {ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(20), 0, d(-40)], ra: [d(20), 0, d(40)], head: [0, 0, d(8)]}), k('n08', 'idle'), k('n08@5', 'idle'), k('n08@8', 'sit'), k('n09', 'sit'), k('n12', 'idle')],
		faces: [f(0, 'neutral'), f('n07@13', 'blank'), f('n08', 'blank'), f('n08@3', 'dizzy'), f('n08@5', 'pain'), f('n08@8', 'sad'), f('n09', 'worried'), f('n12', 'blank'), f('n12@6', 'sleep')],
		tilt: (t) => ((t >= S('n08') && t < S('n08@5')) || t >= S('n12') ? [-PI / 2, 0, 0] : t >= S('n08@5') && t < S('n08@8') ? [PI, 0, 0] : undefined),
	},
	doc: {avatar: 'doctor', fs: 'doc', start: [1.55, G, -0.35], yaw0: -2.0, vis: [W('n09', 'n09@4')], keys: [k(0, 'holdOne'), k('n09@2', 'shrug')], faces: [f(0, 'confused'), f('n09@2', 'worried')]},
	// the mayor inside Sam's body, asleep in Sam's bed
	mayorSam: {
		avatar: 'ben', fs: 'mayor', start: BED_ROOT, yaw0: PI / 2, vis: [W('n17@7', 'n18')],
		keys: [k(0, 'idle')], faces: [f(0, 'sleep')], tilt: () => [-PI / 2, 0, 0],
	},
	chefSam: {avatar: 'doctor', fs: 'sam', start: [0.6, G, -0.2], yaw0: 0.3, vis: [W('n22@13', 'n23')], keys: [k(0, 'idle'), k('n22@17', SNEEZE, 'pop'), k(S('n22@17') + 0.5, 'idle')], faces: [f(0, 'worried'), f('n22@17', 'pain'), f(S('n22@17') + 0.5, 'dizzy')]},
};
// ---------------------------------------------------------------- the mayor's bedroom
const MBED: V3 = [0.54, 0.83, -1.55];
const MAYOR_ROOM: Record<string, ActorX> = {
	samMayor: {
		avatar: 'principal', fs: 'sam', start: MBED, yaw0: PI / 2, vis: [W('n12@9', 'n16@10'), W('n17', 'n17@7')],
		moves: [tp('n13', [-0.9, 0.64, -1.55]), tp('s01', [0.6, G, -0.2]), mv('n14', 'n14@9', [1.2, G, 0.3]), mv('n14@10', 'n14@13', [-1.7, G, 0.2]), mv('n14@14', 'n14@19', [0.6, G, -1.75])],
		turns: [tn('n13', PI / 2), tn('s01', 0.1), tn('n14@9', PI / 2 - 0.2), tn('n14@13', -PI / 2 + 0.2), tn('n14@19', -2.4), tn('n15', 0.2)],
		keys: [k(0, 'idle'), k('n13', 'sit'), k('n13@8', {...BACKPAIN, ll: [d(90), 0, 0], rl: [d(90), 0, 0], rootY: -2}), k('s01', 'cheer', 'pop'), k('s01@3', 'cheer', 'pop'), k('n14', 'idle'), k('n14@19', 'lookUp'), k('n15', 'idle'), k('n15@7', 'shock', 'pop'), k('n16', THINK), k('n16@5', 'pointUp', 'pop'), k('n17', 'idle')],
		faces: [f(0, 'sleep'), f('n12@15', 'blank'), f('n13', 'shock'), f('n13@8', 'pain'), f('n13@11', 'shock'), f('s01', 'joy'), f('n14', 'sus'), f('n14@9', 'shock'), f('n14@25', 'blank'), f('n15', 'worried'), f('n16', 'sus'), f('n16@5', 'shock'), f('n17', 'worried')],
		tilt: (t) => (t < S('n13') ? [-PI / 2, 0, 0] : undefined),
		lines: ['s01'],
	},
	mayorPast: {avatar: 'principal', fs: 'mayor', start: [-0.9, 0.64, -1.55], yaw0: PI / 2, vis: [W('n16@10', 'n17')], keys: [k(0, 'sit')], faces: [f(0, 'tired')]},
	mayor: {avatar: 'principal', fs: 'mayor', start: MBED, yaw0: PI / 2, vis: [W('n21@5', 'n22')], keys: [k(0, 'idle')], faces: [f(0, 'sleep')], tilt: () => [-PI / 2, 0, 0]},
};
// ---------------------------------------------------------------- kitchen (table at 0,0; back seats face the camera)
const SEAT_BACK: V3 = [0, 0.47, -0.85];
const KITCHEN: Record<string, ActorX> = {
	lilyGrandma: {avatar: 'grandma', fs: 'lily', start: SEAT_BACK, yaw0: 0, vis: [W('n05', 'n06')], keys: [k(0, 'sit'), k('n05@10', 'sitTalk'), k('l01', 'sitWave', 'pop')], faces: [f(0, 'happy'), f('n05@10', 'love')], lines: ['l01']},
	mayorSam: {avatar: 'ben', fs: 'mayor', start: SEAT_BACK, yaw0: 0, vis: [W('n19', 'n22')], keys: [k(0, 'sit'), k('n19@11', 'sitTalk'), k('m01', 'sitSad'), k('m02@4', 'sitSad'), k('n20@5', 'sit'), k('l02', 'sitHand')], faces: [f(0, 'neutral'), f('m01', 'sad'), f('m02@4', 'teary'), f('n20@5', 'smile')], lines: ['m01', 'm02']},
	samMayor: {avatar: 'principal', fs: 'sam', start: [1.75, G, 1.4], yaw0: -PI / 2 - 0.4, vis: [W('n19', 'n22')], moves: [mv('n19@1', 'n19@4', [0.9, G, 0.95])], turns: [tn('n19@4', yawTo([0.9, G, 0.95], SEAT_BACK))], keys: [k(0, 'idle'), k('n19@4', 'shock', 'pop'), k('n19@9', 'idle'), k('s02', 'talkR'), k('n20', 'idle')], faces: [f(0, 'shock'), f('m01', 'worried'), f('m02@4', 'sad'), f('o01', 'happy')], lines: ['s02']},
	mom: {avatar: 'mom', fs: 'mom', start: [-1.0, G, -0.95], yaw0: 0.9, vis: [W('n19', 'n22'), W('n23', END)], moves: [mv('n20@4', 'n20@6', [-0.45, G, -0.95]), tp('n23', [-1.05, G, -0.95])], turns: [tn('n20@6', 0.4), tn('o01', 0.9)], keys: [k(0, 'cross'), k('n20@5', 'reach'), k('n20@10', 'idle'), k('o01', 'hug'), k('n23', 'idle')], faces: [f(0, 'worried'), f('n20@4', 'sad'), f('o01', 'smile')], lines: ['o01']},
	dad: {avatar: 'dad', fs: 'dad', start: [0.9, G, -1.15], yaw0: -0.7, vis: [W('n19', 'n22'), W('n23', END)], moves: [tp('n23', [1.1, G, -0.9])], keys: [k(0, 'idle'), k('n20@14', 'holdOne'), k('n20@19', 'idle'), k('n23', 'cheer', 'pop')], faces: [f(0, 'worried'), f('n20@14', 'smile')]},
	lily: {avatar: 'lily', fs: 'lily', start: [-1.15, 0.47, 0.05], yaw0: PI / 2, size: 0.82, vis: [W('n19', 'n22'), W('n23', END)], keys: [k(0, 'sit'), k('l02', 'sitWave', 'pop'), k('o01', 'sit')], faces: [f(0, 'shock'), f('n20', 'neutral'), f('l02', 'love'), f('o01', 'happy')], lines: ['l02']},
	// Saturday: Sam in his own body, the mayor in some new body (gary)
	samSat: {avatar: 'ben', fs: 'sam', start: [-0.45, 0.47, -0.85], yaw0: 0, vis: [W('n23', END)], keys: [k(0, 'sit'), k('n23@12', 'sitWave', 'pop')], faces: [f(0, 'happy')]},
	mayorSat: {avatar: 'gary', fs: 'mayor', start: [0.45, 0.47, -0.85], yaw0: 0, vis: [W('n23', END)], keys: [k(0, 'sit'), k('n23@13', 'sitWave', 'pop')], faces: [f(0, 'smile')]},
	chefSam: {avatar: 'lunchlady', fs: 'sam', start: [-1.6, G, -1.9], yaw0: 0.3, vis: [W('n22@9', 'n22@11')], keys: [k(0, 'holdOne'), k('n22@10', 'cheer', 'pop')], faces: [f(0, 'joy')]},
};
const SCHOOL: Record<string, ActorX> = {
	sam: {avatar: 'ben', fs: 'sam', start: [0.2, G, 0.4], yaw0: 0.3, keys: [k(0, 'sad')], faces: [f(0, 'sad')]},
	bully: {avatar: 'remy', fs: 'bully', start: [-1.35, G, 1.05], yaw0: 2.2, keys: [k(0, 'laugh'), k('b01', 'pointLaugh', 'pop'), k('b01@3', 'laugh')], faces: [f(0, 'laugh')], lines: ['b01']},
	k1: {avatar: 'kai', fs: 'kidA', start: [1.5, G, 1.2], yaw0: -2.0, keys: [k(0, 'laugh'), k('b01@3', 'pointLaugh')], faces: [f(0, 'laugh')]},
	k2: {avatar: 'dex', fs: 'kidB', start: [-1.1, G, -0.9], yaw0: 1.2, keys: [k(0, 'pointLaugh')], faces: [f(0, 'laugh')]},
	k3: {avatar: 'milo', fs: 'kidA', start: [1.6, G, -0.7], yaw0: -1.3, keys: [k(0, 'cross')], faces: [f(0, 'laugh')]},
};
// grandma-Sam on the street in the ending montage
STREET.grandmaSam = {avatar: 'grandma', fs: 'sam', start: [6.4, G, 7.4], yaw0: toRoad + 0.4, vis: [W('n22@11', 'n22@13')], keys: [k(0, 'wave', 'pop')], faces: [f(0, 'joy')]};

const ALL = {STREET, BEDROOM, MAYOR_ROOM, KITCHEN, SCHOOL};
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END);
}
const AVATARS = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end);
const faceFor = (a: Actor, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	const line = lineAt(t);
	if (line && a.lines?.includes(line.id) && set.talk) {
		const m = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
		const step = Math.floor(t / 0.12) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? set.talk : `${set.talk} talk${kk}`;
	}
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	const blink = (t + (a.start[0] * 3.7) % 3) % 3.6 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy');
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};
const Cast: React.FC<{place: keyof typeof ALL; t: number; hide?: string[]}> = ({place, t, hide = []}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			if (hide.includes(id)) return null;
			const st = actorState(a, t);
			if (!st.visible) return null;
			const P = POSES[place][id];
			return <RbxAvatar key={id} name={a.avatar} pos={st.pos} yaw={st.yaw} pose={P[Math.min(P.length - 1, Math.round(t * FPS))]} face={faceFor(a, st.face, t)} walking={st.walking} walkT={st.walkT} run={st.run} size={a.size} tilt={a.tilt?.(t)} />;
		})}
	</>
);
// ---------------------------------------------------------------- scenes
const Post: React.FC<{dof?: V3; night?: boolean}> = ({dof, night}) => {
	const target = useMemo(() => (dof ? new THREE.Vector3(...dof) : undefined), [dof?.join(',')]);
	return (
		<EffectComposer multisampling={4}>
			{target ? <DepthOfField target={target} focalLength={0.03} bokehScale={4} /> : <></>}
			<Bloom intensity={night ? 0.7 : 0.4} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
			<HueSaturation saturation={night ? 0.25 : 0.12} />
			<Vignette offset={0.35} darkness={night ? 0.5 : 0.35} />
			<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
		</EffectComposer>
	);
};
const handOf = (a: Actor, t: number, fwd = 0.45, side = 0.3, y = 1.0): V3 => {
	const st = actorState(a, t);
	const fx = Math.sin(st.yaw);
	const fz = Math.cos(st.yaw);
	return [st.pos[0] + fx * fwd - fz * side, st.pos[1] + y, st.pos[2] + fz * fwd + fx * side];
};
const todStreet = (t: number) => (t >= S('n02@11') && t < S('n02@17') ? 2 : t >= S('n21') && t < S('n21@5') ? 2 : 0);
const StreetScene: React.FC<{t: number; focus: V3; dof?: V3; hide?: string[]}> = ({t, focus, dof, hide}) => {
	const tod = todStreet(t);
	const pizzaGiven = t > S('n03@11');
	const letterIn = t > S('n04@12');
	return (
		<>
			<TodLights tod={tod} focus={focus} area={11} />
			<Suburb />
			<HalePorch t={t} />
			{t < S('n05') && <PizzaBox p={pizzaGiven ? handOf(STREET.nb1, t, 0.42, 0, 1.0) : handOf(STREET.pizzaMom, t, 0.5, 0, 1.12)} r={[0, actorState(STREET.pizzaMom, t).yaw, 0]} />}
			{t < S('n05') && Array.from({length: 4}, (_, i) => <PizzaBox key={i} p={[5.3, 0.16 + i * 0.055, -3.6]} />)}
			{t < S('n05') && <Letter p={letterIn ? [MAILBOX[0] + 0.05, MAILBOX[1] + 0.15, MAILBOX[2]] : handOf(STREET.mailDad, t, 0.5, -0.3, 1.0)} r={[0, PI / 2, letterIn ? 0.3 : 0]} />}
			<Cast place="STREET" t={t} hide={hide} />
			<Post dof={dof} night={tod > 1.5} />
		</>
	);
};
const BedroomScene: React.FC<{t: number; night?: boolean}> = ({t, night}) => {
	const sheepT = t - S('n08@3');
	const lying = (t >= S('n08') && t < S('n08@5')) || (t >= S('n12') && t < S('n12@9')) || (t >= S('n17@7') && t < S('n18'));
	return (
		<>
			<Bedroom night={night}>
				<Bathtub p={[-1.75, 0, 1.0]} />
				{lying && <B p={[0.3, 0.84, -1.6]} s={[1.15, 0.1, 1.16]} m={std('#3f6fb8', 0.7)} round={0.04} />}
				{sheepT > 0 && sheepT < 2.2 &&
					[0, 1, 2].map((i) => {
						const u = (sheepT - i * 0.45) / 0.9;
						if (u < 0 || u > 1) return null;
						return <Sheep key={i} p={[-0.9 + u * 2.6, 1.0 + Math.sin(u * PI) * 0.7, -0.6]} />;
					})}
				<Cast place="BEDROOM" t={t} />
			</Bedroom>
			<Post night={night} />
		</>
	);
};
const MayorScene: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const lying = t < S('n13') || t >= S('n21@5');
	return (
		<>
			<MayorRoom t={t} ring={(t >= S('n14@5') && t < S('n14@13')) || (t >= S('n16@10') && t < S('n17'))}>
				{lying && <B p={[0.15, 0.98, -1.55]} s={[1.4, 0.08, 1.86]} m={std('#7a1e2e', 0.7)} round={0.04} />}
				<Cast place="MAYOR_ROOM" t={t} />
			</MayorRoom>
			<Post dof={dof} night />
		</>
	);
};
const KitchenScene: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const sat = t >= S('n23');
	const extra = t >= S('n20@7');
	return (
		<>
			<Kitchen t={t} balloons={false} banner={sat ? 'SATURDAY PANCAKES!' : 'GOOD MORNING!'}>
				{[[-0.0, -0.85], [-0.45, -0.85], [0.45, -0.85]].map(([x, z], i) => (
					<group key={i}>
						<B p={[x, 0.45, z - 0.05]} s={[0.42, 0.05, 0.42]} m={std('#8a5a32', 0.6)} />
						<B p={[x, 0.75, z - 0.27]} s={[0.42, 0.6, 0.05]} m={std('#8a5a32', 0.6)} />
					</group>
				))}
				<B p={[-1.12, 0.45, 0.05]} s={[0.36, 0.05, 0.36]} m={std('#8a5a32', 0.6)} />
				{t < S('n06') && <Plate p={[0, 0.8, -0.3]} items="cookies" n={Math.max(1, 12 - Math.floor((t - S('n05')) * 3))} />}
				{t >= S('n19') && t < S('n22') && <Plate p={[0, 0.8, -0.32]} items="pancakes" n={extra ? 4 : 3} />}
				{t >= S('n19') && t < S('n22') && <Glass p={[0.32, 0.86, -0.3]} fill={t > S('n20@16') ? 0.85 : 0.1} />}
				{t >= S('n20@13') && t < S('n20@19') && <Jug p={handOf(KITCHEN.dad, t, 0.5, -0.1, 0.95)} r={[0, 0, t > S('n20@15') ? 1.1 : 0]} />}
				{sat && [-0.45, 0, 0.45].map((x) => <Plate key={x} p={[x, 0.8, -0.32]} items="pancakes" n={4} />)}
				<Cast place="KITCHEN" t={t} />
			</Kitchen>
			<Post dof={dof} />
		</>
	);
};
const SchoolScene: React.FC<{t: number}> = ({t}) => (
	<>
		<School>
			<Cast place="SCHOOL" t={t} />
		</School>
		<Post />
	</>
);

// ---------------------------------------------------------------- shots
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS;
const C = (a: V3, b: V3, l: V3, fov = 50, l2?: V3): CamKey[] => [{pos: a, look: l, fov}, {pos: b, look: l2 ?? l, fov}];
/** in front of a point facing yaw: off = angle off the face direction */
const F = (p: V3, yaw: number, dist: number, h: number, lookH: number, off = 0.35, fov = 48, push = 0.25): CamKey[] => {
	const a = yaw + off;
	return C([p[0] + Math.sin(a) * dist, p[1] + h, p[2] + Math.cos(a) * dist], [p[0] + Math.sin(a) * (dist - push), p[1] + h, p[2] + Math.cos(a) * (dist - push)], [p[0], p[1] + lookH, p[2]], fov);
};
const SH = (at: string, cam: CamKey[], scene: (c: ShotCtx) => React.ReactNode, shake?: number): Shot => ({at, fade: 0, cam, scene, shake});
const St = (focus: V3, dof?: V3, hide?: string[]) => (c: ShotCtx) => <StreetScene t={g(c)} focus={focus} dof={dof} hide={hide} />;
const Bd = (night?: boolean) => (c: ShotCtx) => <BedroomScene t={g(c)} night={night} />;
const My = (dof?: V3) => (c: ShotCtx) => <MayorScene t={g(c)} dof={dof} />;
const Kt = (dof?: V3) => (c: ShotCtx) => <KitchenScene t={g(c)} dof={dof} />;
const SAMH: V3 = [SAM_LAWN[0], 1.6, SAM_LAWN[2]];
const shots: Shot[] = [
	{at: 0, cam: F(SAM_LAWN, toRoad + 0.3, 2.6, 1.55, 1.5, 0.35, 48), scene: St(SAM_LAWN)},
	SH('n01@5', C([2.0, 3.8, 13.5], [2.3, 3.4, 12.0], [5.0, 0.9, 4.0], 54), St([4, 0, 4])),
	SH('n02', F(SAM_LAWN, toRoad + 0.3, 2.2, 1.55, 1.55, 0.2, 46), St(SAM_LAWN, SAMH)),
	SH('n02@11', C([0.5, 6, 16], [0.6, 7, 19], [3, 0.5, 0], 54), St([2, 0, 3])),
	SH('n02@17', C([2.2, 1.6, 1.0], [2.4, 1.55, 0.4], [4.6, 1.3, -6], 48), St([4.5, 0, -5])),
	SH('n03', C([2.3, 1.75, -0.2], [2.45, 1.72, -0.4], [4.55, 1.4, -2.4], 50), St(PIZZA_P)),
	SH('n03@9', C([3.1, 1.55, -0.9], [3.2, 1.55, -1.0], [4.55, 1.45, -2.4], 46), St(PIZZA_P)),
	SH('n04', C([-7.4, 1.65, -3.4], [-7.3, 1.62, -3.2], [-5.85, 1.35, -1.0], 50), St(MAIL_P)),
	SH('n04@10', C([-7.3, 1.45, -2.9], [-7.2, 1.45, -2.75], [-6.0, 1.25, -1.1], 48), St(MAIL_P)),
	SH('n05', C([0, 1.9, 4.4], [0, 1.8, 3.8], [0, 1.0, -0.6], 54), Kt()),
	SH('n05@10', C([0.35, 1.25, 1.2], [0.3, 1.25, 1.05], [0, 1.15, -0.6], 46), Kt([0, 1.2, -0.8])),
	SH('n06', C([0.6, 2.2, -7.8], [0.8, 2.1, -7.2], [4.4, 1.1, -2.2], 54), St([3, 0, -3])),
	SH('n06@7', C([1.7, 1.6, -1.0], [1.9, 1.58, -1.2], [4.6, 1.35, -2.2], 50), St([4, 0, -2])),
	SH('n06@13', F(SAM_LAWN, toRoad + 0.3, 2.2, 1.5, 1.5, 0.3, 46), St(SAM_LAWN, SAMH)),
	SH('n07', C([0.5, 1.6, 2.4], [0.5, 1.55, 2.0], [0.25, 1.1, -1.25], 50), Bd()),
	SH('n07@13', C([0.3, 1.25, 1.0], [0.28, 1.25, 0.9], [0.25, 1.3, -1.25], 44), Bd()),
	SH('n08', C([-0.2, 2.45, -1.1], [-0.22, 2.4, -1.15], [-0.6, 0.75, -1.6], 52, [-0.3, 0.9, -1.4]), Bd(true)),
	SH('n08@5', C([0.4, 0.95, 1.3], [0.4, 0.97, 1.15], [0.35, 1.2, -1.3], 54), Bd(true)),
	SH('n08@8', C([-1.6, 1.25, 2.4], [-1.62, 1.24, 2.25], [-1.75, 0.95, 0.95], 48), Bd(true)),
	SH('n09', C([0.4, 1.7, 2.6], [0.5, 1.65, 2.3], [0.7, 1.1, -0.8], 52), Bd()),
	SH('n09@4', C([0, 1.8, 4.6], [0, 1.7, 4.0], [0, 1.2, 0], 56), (c) => <SchoolScene t={g(c)} />),
	SH('b01', C([-0.2, 1.45, 3.3], [-0.3, 1.45, 3.1], [-1.35, 1.4, 1.05], 46), (c) => <SchoolScene t={g(c)} />),
	SH('b01@3', C([0.9, 1.5, 3.0], [0.8, 1.48, 2.8], [0.2, 1.35, 0.4], 46), (c) => <SchoolScene t={g(c)} />),
	SH('n10', C([-3.0, 1.9, 3.6], [-3.4, 1.8, 3.2], [-8.4, 1.4, -0.2], 50), St([-8, 0, 0])),
	SH('n10@10', F(MAYOR_PORCH, PI / 2, 2.8, 1.55, 1.7, 0.35, 48), St(MAYOR_PORCH)),
	SH('n11', F(SAM_LAWN, toRoad - 0.3, 2.4, 1.5, 1.5, 0.35, 46), St(SAM_LAWN)),
	SH('n11@9', C([-4.6, 1.8, 3.4], [-4.9, 1.75, 3.0], [-9.0, 1.5, 0.0], 48), St([-9, 0, 0])),
	SH('p01', F(MAYOR_PORCH, PI / 2, 2.2, 1.6, 1.75, -0.3, 46), St(MAYOR_PORCH, [MAYOR_PORCH[0], 2.0, MAYOR_PORCH[2]])),
	SH('n12', C([-0.2, 2.45, -1.1], [-0.22, 2.4, -1.15], [-0.6, 0.75, -1.6], 52), Bd(true)),
	SH('n12@9', C([-0.55, 2.7, -0.95], [-0.6, 2.6, -1.0], [-1.15, 0.8, -1.55], 50), My()),
	SH('n13', F([-0.9, 0.64, -1.55], PI / 2, 2.0, 0.9, 0.8, -0.5, 46), My([-0.9, 1.6, -1.55])),
	SH('n13@8', F([-0.9, 0.64, -1.55], PI / 2, 1.6, 0.85, 0.85, -0.35, 44), My([-0.9, 1.6, -1.55])),
	SH('s01', F([0.6, G, -0.2], 0.1, 2.6, 1.6, 1.6, 0.25, 50), My()),
	SH('n14', C([0.5, 1.8, 2.4], [0.8, 1.75, 2.2], [1.4, 1.0, -0.4], 52, [1.0, 1.0, -0.2]), My()),
	SH('n14@5', C([1.4, 1.1, 0.6], [1.5, 1.1, 0.5], [2.6, 0.9, -0.4], 46), My()),
	SH('n14@10', C([-1.0, 1.4, 1.6], [-1.1, 1.4, 1.4], [-2.6, 1.0, 0.2], 48), My()),
	SH('n14@14', C([1.6, 1.7, -0.4], [1.5, 1.72, -0.55], [0.1, 1.85, -2.2], 50), My()),
	SH('n14@26', C([-0.35, 1.95, -1.55], [-0.35, 1.95, -1.7], [-0.35, 1.95, -2.64], 48), My()),
	SH('n15', F([0.6, G, -1.75], 0.2, 2.4, 1.6, 1.7, 0.2, 48), My()),
	SH('n15@9', C([1.2, 2.6, 1.6], [1.4, 2.8, 2.0], [-0.3, 1.0, -1.2], 52), My()),
	SH('n16', F([0.6, G, -1.75], 0.2, 1.9, 1.75, 1.8, -0.3, 46), My([0.6, 2.05, -1.75])),
	SH('n16@10', F([-0.9, 0.64, -1.55], PI / 2, 2.1, 0.9, 0.8, -0.5, 48), My()),
	SH('n17', F([0.6, G, -1.75], 0.2, 2.2, 1.7, 1.8, 0.3, 46), My()),
	SH('n17@7', C([-0.2, 2.45, -1.1], [-0.22, 2.4, -1.15], [-0.6, 0.75, -1.6], 50), Bd(true)),
	SH('n18', C([-5.6, 1.7, 4.2], [-5.4, 1.7, 4.4], [-9.4, 1.4, 0.2], 52, [-3.0, 1.2, 2.4]), St([-6, 0, 1])),
	SH('n18@7', C([-4.8, 1.9, 7.5], [0.5, 1.9, 8.5], [-2.0, 1.2, 2.5], 54, [3.6, 1.2, 4.5]), St([0, 0, 4])),
	SH('n18@15', C([1.4, 2.2, 7.0], [1.6, 2.15, 6.8], [4.0, 1.1, 3.8], 52), St([4, 0, 4])),
	SH('n18@21', C([3.5, 1.7, 6.9], [3.55, 1.7, 6.8], [4.0, 1.75, 4.5], 50, [7.5, 1.4, 5.8]), St([4, 0, 5])),
	SH('n19', C([0, 1.9, 4.6], [0, 1.85, 4.0], [0, 1.0, -0.4], 54), Kt()),
	SH('n19@4', F(SEAT_BACK, 0, 1.9, 0.85, 0.7, 0.2, 46), Kt([0, 1.3, -0.85])),
	SH('m01', F(SEAT_BACK, 0, 1.7, 0.9, 0.75, -0.25, 44), Kt([0, 1.3, -0.85])),
	SH('s02', C([0.25, 1.55, -0.45], [0.27, 1.55, -0.4], [0.9, 1.85, 0.95], 50), Kt([0.9, 2.0, 0.95])),
	SH('m02', F(SEAT_BACK, 0, 1.6, 0.8, 0.72, 0.15, 44), Kt([0, 1.3, -0.85])),
	SH('n20', C([-0.2, 1.5, 1.4], [-0.22, 1.48, 1.25], [-0.45, 1.0, -0.8], 48), Kt()),
	SH('n20@13', C([-0.9, 1.4, 1.2], [-0.85, 1.38, 1.05], [0.5, 1.05, -0.6], 48), Kt()),
	SH('l02', F([-1.15, 0.47, 0.05], PI / 2, 1.8, 0.65, 0.55, 0.3, 46), Kt([-1.15, 1.1, 0.05])),
	SH('o01', C([0.3, 1.5, 1.6], [0.25, 1.48, 1.45], [-0.45, 1.4, -0.95], 46), Kt([-0.45, 1.6, -0.95])),
	SH('n21', C([0.5, 6, 16], [0.6, 7, 18.5], [3, 0.5, 0], 54), St([2, 0, 3])),
	SH('n21@5', C([-0.55, 2.7, -0.95], [-0.6, 2.6, -1.0], [-1.15, 0.8, -1.55], 50), My()),
	SH('n22', F(SAM_LAWN, toRoad + 0.35, 2.4, 1.5, 1.5, 0.3, 46), St(SAM_LAWN)),
	SH('n22@9', C([-0.6, 1.6, 0.6], [-0.7, 1.58, 0.4], [-1.6, 1.5, -1.9], 46), Kt()),
	SH('n22@11', F([6.4, G, 7.4], toRoad + 0.4, 2.4, 1.5, 1.4, 0.2, 46), St([6.4, 0, 7.4])),
	SH('n22@13', C([0.8, 1.6, 2.3], [0.75, 1.58, 2.1], [0.6, 1.4, -0.2], 46), Bd()),
	SH('n23', C([0, 1.9, 4.2], [0, 1.8, 3.6], [0, 1.0, -0.6], 54), Kt()),
	SH('n23@11', F([0.45, 0.47, -0.85], 0, 1.8, 0.85, 0.8, -0.2, 44), Kt([0.45, 1.3, -0.85])),
	SH('n24', F(SAM_LAWN, toRoad + 0.35, 2.6, 1.5, 1.5, 0.3, 48), St(SAM_LAWN, SAMH)),
	SH('n24@9', C([4.0, 1.4, 8.4], [3.6, 2.6, 10.5], [7.0, 1.4, 6.9], 50, [6.8, 1.2, 6.6]), St(SAM_LAWN)),
];

// ---------------------------------------------------------------- captions
const YELLOW = new Set(['town', 'asleep', 'body', 'midnight', 'swap', 'swapped', 'mom', 'dad', 'lily', 'pizza', 'mailman', 'grandma', 'cookies', 'except', 'sam', 'stuck', 'mayor', 'everything', 'mustache', 'tie', 'awake', 'never', 'slept', 'partner', 'mine', 'pancakes', 'scared', 'loves', 'saturday', 'thirty', 'twelve', 'sheep', 'bathtub']);
const CHUNKS = (() => {
	const out: {t0: number; t1: number; words: string[]}[] = [];
	for (const l of TT.lines) {
		let cur: typeof l.words = [];
		const flush = () => {
			if (cur.length) out.push({t0: cur[0].start, t1: cur[cur.length - 1].end, words: cur.map((w) => w.text)});
			cur = [];
		};
		for (const w of l.words) {
			cur.push(w);
			if (/[.,?!]$/.test(w.text) || cur.length >= 3) flush();
		}
		flush();
	}
	return out;
})();
const Captions: React.FC = () => {
	const fr = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = fr / FPS;
	const c = [...CHUNKS].reverse().find((x) => t >= x.t0 - 0.03);
	if (!c || t > c.t1 + 0.3) return null;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.07 * width, lineHeight: 1.1, WebkitTextStroke: `${0.011 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)'}}>
				{c.words.map((w, i) => {
					const bare = w.replace(/[^a-zA-Z]/g, '').toLowerCase();
					return (
						<span key={i} style={{color: YELLOW.has(bare) ? '#ffd83a' : '#ffffff'}}>
							{w.replace(/[.,]/g, '')}
							{i < c.words.length - 1 ? ' ' : ''}
						</span>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

export const Town2: React.FC = () => (
	<InkFrame>
		<RbxLoader avatars={AVATARS} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
			<AbsoluteFill style={{backgroundColor: '#cfe3f2'}}>
				<ShotStack shots={shots} tl={tl} real />
				<Captions />
				<Audio src={staticFile('town2/mix.wav')} />
			</AbsoluteFill>
		</RbxLoader>
	</InkFrame>
);
