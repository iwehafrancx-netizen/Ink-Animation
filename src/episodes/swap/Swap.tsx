/**
 * "The Sleep Swap" (remake, Dec 2026): summer lake town "Willow Lake", voice A, bending rig (real Roblox R15 clips +
 * spring poses + arm IK), drone camera that flies between people instead of cutting. Body = avatar, FACE = whoever is
 * inside (that person's face set), so the swap is readable at a glance.
 */
import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Actor, actorState, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {droneAt, Station} from '../../engine/roblox/Drone';
import {addLife, blocksLens, EAT, Leg, LifeAct, route, SITTING, STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, std, TodLights} from '../town1/Sets';
import {Glass, Jug, Letter, PizzaBox, Plate, Sheep} from '../town2/Props';
import {Hallway, KitchenL, LakeStreet, MAYOR_DECK, MAYOR_Z, MayorRoom, MBED, SAM_BED, SAM_Z, SamRoom, TUB} from './Lake';
import TJ from '../../../public/town2/timings.json';
import MOUTH from '../../../public/town2/mouth.json';
import SETS from '../town2/faces.json';
import FILES from '../town2/facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
const END = TT.duration + 1.6;
export const SWAP_FRAMES = Math.ceil(END * FPS);
const S = (a: string) => tl.seconds(a);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const G = 0;
const SW = 0.12;
const d = (x: number) => (x * PI) / 180;
type TT_ = number | string;
const tt = (t: TT_) => (typeof t === 'string' ? S(t) : t);
const k = (t: TT_, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t: tt(t), pose, cls});
const f = (t: TT_, face: string) => ({t: tt(t), face});
const mv = (t0: TT_, t1: TT_, to: V3, run?: boolean) => ({t0: tt(t0), t1: tt(t1), to, run});
const tp = (t: TT_, to: V3) => mv(t, t, to);
const tn = (t: TT_, yaw: number) => ({t: tt(t), yaw});
const an = (t: TT_, clip: string, w = 1, speed = 1): AnimKey => ({t: tt(t), clip, w, speed});
const W = (a: TT_, b: TT_): [number, number] => [tt(a), tt(b)];
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const toRoadE = -PI / 2; // east side faces -x
const toRoadW = PI / 2;
const BOW: Partial<Pose> = {torso: [d(-38), 0, 0], head: [d(-15), 0, 0], la: [d(-10), 0, 0], ra: [d(-10), 0, 0], waist: [d(-12), 0, 0]};
const BACKPAIN: Partial<Pose> = {torso: [d(-12), 0, d(4)], ra: [d(-40), d(30), d(-60)], re: [d(70), 0, 0], head: [d(-5), 0, 0], ll: [d(90), 0, 0], rl: [d(90), 0, 0], lk: [d(-80), 0, 0], rk: [d(-80), 0, 0], rootY: -2};
const SNEEZE: Partial<Pose> = {torso: [d(-30), 0, 0], head: [d(-25), 0, 0], la: [d(70), 0, d(10)], ra: [d(70), 0, d(-10)], le: [d(80), 0, 0], re: [d(80), 0, 0], waist: [d(-15), 0, 0]};
const LIE = [-PI / 2, 0, 0] as V3;

interface Act extends Actor {
	anims?: AnimKey[];
	tilt?: (t: number) => V3 | undefined;
	ground?: boolean;
	rHand?: (t: number) => React.ReactNode;
}

// ---------------------------------------------------------------- street marks
const SAM_LAWN: V3 = [7.0, G, SAM_Z + 1.6];
const SAM_DOOR: V3 = [9.2, 0.36, SAM_Z];
const SAM_SW: V3 = [-3.9, SW, -9.6];
const MAYOR_PORCH: V3 = [-8.9, MAYOR_DECK, MAYOR_Z];
const MAYOR_DOOR: V3 = [-10.7, MAYOR_DECK, MAYOR_Z];
const PIZZA_P: V3 = [4.5, SW, 0.2];
const NB1_P: V3 = [4.55, SW, 1.55];
const CART: V3 = [5.25, SW, -0.75];
const MAIL_P: V3 = [-4.8, SW, MAYOR_Z - 2.6];
const MAILBOX_TOP: V3 = [-5.6, 1.12, MAYOR_Z - 2.6];
const RUN_A: V3 = [-1.2, G, -10.5];
const RUN_B: V3 = [1.2, G, -8.6];
const DAY = [W(0, 'n02@11'), W('n02@17', 'n05'), W('n06', 'n07'), W('n10', 'n12'), W('n18', 'n19'), W('n22', 'n22@16'), W('n24', END)];

const STREET: Record<string, Act> = {
	sam: {
		avatar: 'ben', fs: 'sam', start: SAM_LAWN, yaw0: toRoadE + 0.3,
		vis: [W(0, 'n02@11'), W('n02@17', 'n05'), W('n06', 'n07'), W('n10', 'n12'), W('n22', 'n22@9'), W('n24', END)],
		moves: [tp('n10', SAM_SW), tp('n22', SAM_LAWN)],
		turns: [tn('n01@4', toRoadE + 0.6), tn('n03', toRoadE - 0.2), tn('n06@13', toRoadE + 0.3), tn('n10', yawTo(SAM_SW, MAYOR_PORCH)), tn('n11@9', yawTo(SAM_SW, MAYOR_PORCH) + 0.5), tn('n22', toRoadE + 0.3)],
		keys: [
			k(0, 'idle'), k('n01@8', 'shrug'), k('n02', 'idle'), k('n02@5', 'explain'), k('n02@9', 'idle'), k('n06', 'idle'), k('n06@13', 'sad'), k('n10', 'idle'), k('n10@10', 'chinScratch'),
			k('n11@9', 'hipsIK'), k('p01', 'cross'), k('n22', 'cheer', 'pop'), k('n22@4', 'idle'), k('n24', 'idle'), k('n24@10', 'point', 'pop'), k('n24@14', 'wave'),
		],
		faces: [f(0, 'happy'), f('n01@8', 'sus'), f('n02', 'happy'), f('n06@13', 'sad'), f('n10', 'sus'), f('n11@9', 'neutral'), f('p01', 'sus'), f('n22', 'joy'), f('n24', 'happy')],
	},
	// mom inside the pizza guy, handing out pizza
	pizzaMom: {
		avatar: 'pizza_guy', fs: 'mom', start: [4.5, SW, -3.0], yaw0: 0,
		vis: [W(0, 'n02@11'), W('n02@17', 'n05')], moves: [mv(0, 'n01@8', PIZZA_P)], turns: [tn('n01@9', yawTo(PIZZA_P, NB1_P))],
		keys: [k(0, 'hold'), k('n03@10', 'hold'), k('n03@12', 'cheer', 'pop'), k('n03@15', 'hipsIK')],
		faces: [f(0, 'smile'), f('n03@9', 'happy')],
	},
	nb1: {avatar: 'gary', fs: 'crowd', start: NB1_P, yaw0: PI, vis: [W(0, 'n02@11'), W('n02@17', 'n05')], keys: [k(0, 'idle'), k('n03@11', 'hold', 'pop'), k('n03@14', 'cheer', 'pop')], anims: [an('n03@14', 'cheer', 0.5)], faces: [f(0, 'neutral'), f('n03@11', 'happy')]},
	nb3: {avatar: 'nora', fs: 'crowd2', start: [4.4, SW, 3.0], yaw0: PI - 0.3, vis: [W(0, 'n02@11'), W('n02@17', 'n05')], keys: [k(0, 'idle'), k('n03@12', 'cheer', 'pop')], anims: [an('n03@12', 'clap', 0.7)], faces: [f(0, 'smile'), f('n03@12', 'happy')]},
	// dad inside the mailman, wrong house (the mayor's mailbox)
	mailDad: {
		avatar: 'fogg', fs: 'dad', start: [-4.6, SW, -27], yaw0: 0,
		vis: [W(0, 'n02@11'), W('n02@17', 'n05')], moves: [mv('n02@17', 'n04@4', MAIL_P)], turns: [tn('n04@5', yawTo(MAIL_P, MAILBOX_TOP))],
		keys: [k(0, 'holdOne'), k('n04@9', 'reach'), k('n04@13', 'shrug', 'pop'), k('n04@15', 'idle')],
		faces: [f(0, 'smile'), f('n04@13', 'happy')],
	},
	// the mayor (in his own body), on his porch
	mayor: {
		avatar: 'principal', fs: 'mayor', start: MAYOR_PORCH, yaw0: toRoadW - 0.2,
		vis: [W('n10', 'n12')], moves: [mv(S('p01@5') + 0.35, S('n12') - 0.05, MAYOR_DOOR)], turns: [tn('n11@9', toRoadW + 0.35), tn(S('p01@5') + 0.15, -PI / 2)],
		keys: [k(0, 'idle'), k('n10@10', 'wave'), k('n11@7', 'idle'), k('n11@9', 'wave2'), k('p01', 'cheer', 'pop'), k('p01@3', 'wave'), k(S('p01@5') + 0.15, 'sad')],
		faces: [f(0, 'smile'), f(S('p01@5') + 0.15, 'sad')], lines: ['p01'],
	},
	// Sam inside the mayor, running home through bowing neighbours
	samMayor: {
		avatar: 'principal', fs: 'sam', start: MAYOR_DOOR, yaw0: toRoadW,
		vis: [W('n18', 'n19')],
		moves: [mv('n18@1', 'n18@4', [-7.3, G, MAYOR_Z], true), mv('n18@4', 'n18@12', RUN_A, true), mv('n18@12', 'n18@20', RUN_B), mv('n18@24', 'n19', [6.2, G, -4.0], true)],
		turns: [tn('n18@20', yawTo(RUN_B, [4.4, SW, -8.8])), tn('n18@24', 0.9)],
		keys: [k(0, 'idle'), k('n18@16', BOW), k('n18@19', 'idle'), k('n18@21', 'wave', 'pop'), k('n18@24', 'idle')],
		faces: [f(0, 'shock'), f('n18@12', 'worried'), f('n18@21', 'blank')],
	},
	// the ending montage: Sam in a new body every day
	chefSam: {avatar: 'lunchlady', fs: 'sam', start: [4.5, SW, 9.5], yaw0: toRoadE + 0.4, vis: [W('n22@9', 'n23')], keys: [k(0, 'holdOne'), k('n22@10', 'cheer', 'pop'), k('n22@12', 'idle')], faces: [f(0, 'joy')]},
	grandmaSam: {avatar: 'grandma', fs: 'sam', start: [4.6, SW, 12.2], yaw0: toRoadE + 0.2, vis: [W('n22@9', 'n23')], keys: [k(0, 'idle'), k('n22@11', 'wave', 'pop')], faces: [f(0, 'happy'), f('n22@11', 'joy')]},
	docSam: {avatar: 'doctor', fs: 'sam', start: [4.5, SW, 14.9], yaw0: toRoadE - 0.1, vis: [W('n22@9', 'n23')], keys: [k(0, 'idle'), k('n22@17', SNEEZE, 'pop'), k(S('n22@17') + 0.45, 'idle'), k(S('n22@17') + 0.9, SNEEZE, 'pop')], faces: [f(0, 'worried'), f('n22@17', 'pain'), f(S('n22@17') + 0.4, 'dizzy')]},
};
// walkers on both sidewalks (user, Dec 3: people walk WITH PURPOSE and are never frozen): they walk, stop to wave at a
// neighbour / check the phone / look at a house, walk on; in n06 they stop and laugh at their new bodies; when the
// story is at the mayor's house (n10..) they pass his porch and wave at him.
const WALK: [string, string][] = [['tess', 'crowd'], ['red', 'crowd2'], ['skye', 'crowd'], ['theo', 'crowd2'], ['rosa', 'crowd'], ['mia', 'crowd2']];
const PAUSE_ACTS: Pick<Leg, 'act' | 'clip' | 'face'>[] = [
	{act: 'wave', clip: 'hello', face: 'happy'},
	{act: 'holdFront', face: 'neutral'},
	{act: 'chinScratch', face: 'sus'},
	{act: 'talkR', clip: 'agree', face: 'happy'},
];
const clampRoute = (start: V3, r: ReturnType<typeof route>, tEnd: number) => {
	const moves: NonNullable<Act['moves']> = [];
	let p = start;
	for (const m of r.moves) {
		if (m.t0 >= tEnd) break;
		if (m.t1 <= tEnd) {
			moves.push(m);
			p = m.to;
			continue;
		}
		const kk = (tEnd - m.t0) / (m.t1 - m.t0);
		const to: V3 = [p[0] + (m.to[0] - p[0]) * kk, p[1], p[2] + (m.to[2] - p[2]) * kk];
		moves.push({...m, t1: tEnd, to});
		p = to;
		break;
	}
	const cut = <T extends {t: number}>(x: T[]) => x.filter((e) => e.t < tEnd - 0.05);
	return {moves, keys: cut(r.keys), turns: cut(r.turns), anims: cut(r.anims), faces: cut(r.faces), at: p};
};
const walkLegs = (i: number, x: number, z0: number, dir: number, n: number, lookAt?: V3): Leg[] => {
	const legs: Leg[] = [];
	let z = z0;
	for (let j = 0; j < n; j++) {
		z += dir * (3.5 + ((i * 7 + j * 3) % 4));
		const a = PAUSE_ACTS[(i + j) % PAUSE_ACTS.length];
		const across: V3 = [-x * 2.2, SW, z + dir * 2];
		legs.push({to: [x, SW, z], speed: 1.15 + (i % 3) * 0.12, pause: 1.4 + ((i + j) % 3) * 0.45, ...a, look: lookAt ?? (a.act === 'wave' || a.act === 'talkR' ? across : undefined)});
	}
	return legs;
};
WALK.forEach(([name, fs], i) => {
	const side = i % 2 ? 1 : -1;
	const dir = i % 4 < 2 ? 1 : -1;
	const x = side * (dir > 0 ? 4.2 : 4.75);
	const z0 = -22 + ((i * 11) % 26) + (side > 0 ? 8 : 0);
	const start: V3 = [x, SW, z0];
	const tStop = S('n06@7');
	const a = clampRoute(start, route(start, walkLegs(i, x, z0, dir, 12)), tStop);
	// n10..: they pass the mayor's house and wave at him
	const nearMayor: V3 = [x, SW, MAYOR_Z + (i - 2.5) * 3.2];
	const b = route(nearMayor, walkLegs(i + 1, x, nearMayor[2] - dir * 6, dir, 6, i % 2 ? undefined : MAYOR_PORCH), S('n10'));
	STREET[`w${i}`] = {
		avatar: name, fs, start, yaw0: dir > 0 ? 0 : PI,
		vis: [W(0, 'n02@11'), W('n02@17', 'n05'), W('n06', 'n07'), W('n10', 'n12')],
		moves: [...a.moves, tp('n10', [x, SW, nearMayor[2] - dir * 6]), ...b.moves],
		turns: [...a.turns, tn(tStop + 0.2, dir > 0 ? -side * 0.9 : PI + side * 0.9), tn('n10', dir > 0 ? 0 : PI), ...b.turns],
		keys: [...a.keys, k(tStop + 0.1 * (i % 3), 'laugh', 'pop'), k(S('n07'), 'idle'), ...b.keys.filter((q) => q.t > 0)],
		anims: [...a.anims, an(tStop + 0.1 * (i % 3), 'laugh', 0.6), an(S('n07'), 'idle', 0), ...b.anims],
		faces: [...a.faces, f(tStop, 'laugh'), f(S('n10'), 'neutral'), ...b.faces.filter((q) => q.t > 0)],
	};
});
// background life on the street (always busy): two neighbours chatting on the bench, two kids chasing each other
// round the picnic table, a neighbour gardening by Sam's flower bed
const DAYV = [W(0, 'n02@11'), W('n02@17', 'n05'), W('n06', 'n07'), W('n10', 'n12'), W('n18', 'n19'), W('n22', END)];
STREET.bg0 = {avatar: 'nora', fs: 'crowd2', start: [-6.45, 0.47, 14.62], yaw0: PI / 2 + 0.35, ground: false, vis: DAYV, keys: [k(0, 'sit')], anims: [an(0, 'sit', 0)], faces: [f(0, 'smile')]};
STREET.bg1 = {avatar: 'gary', fs: 'crowd', start: [-6.45, 0.47, 15.38], yaw0: PI / 2 - 0.35, ground: false, vis: DAYV, keys: [k(0, 'sit')], anims: [an(0, 'sit', 0)], faces: [f(0, 'happy')]};
const PIC: V3 = [-9.5, G, 9];
const loop = (r: number, ph: number): Leg[] => Array.from({length: 40}, (_, j) => {
	const a = ph + (j * PI) / 3;
	return {to: [PIC[0] + Math.cos(a) * r, G, PIC[2] + Math.sin(a) * r * 1.3] as V3, run: true, speed: 2.6};
});
const chase0 = route([PIC[0] + 2.2, G, PIC[2]], loop(2.2, 0));
const chase1 = route([PIC[0] + 2.2 * Math.cos(-1.3), G, PIC[2] + 2.86 * Math.sin(-1.3)], loop(2.2, -1.3));
STREET.bg2 = {avatar: 'zoe', fs: 'kidB', start: [PIC[0] + 2.2, G, PIC[2]], yaw0: 0, size: 0.8, vis: DAYV, moves: chase0.moves, keys: [k(0, 'idle')], faces: [f(0, 'laugh')]};
STREET.bg3 = {avatar: 'milo', fs: 'kidA', start: chase1.moves[0] ? [PIC[0] + 2.2 * Math.cos(-1.3), G, PIC[2] + 2.86 * Math.sin(-1.3)] : PIC, yaw0: 0, size: 0.8, vis: DAYV, moves: chase1.moves, keys: [k(0, 'reach')], faces: [f(0, 'joy')]};
const KNEEL_A: Partial<Pose> = {ll: [d(-70), 0, 0], rl: [d(80), 0, 0], rootY: -1.1, torso: [d(-20), 0, 0], la: [d(60), 0, d(-6)], ra: [d(70), 0, d(6)], head: [d(-20), 0, 0]};
const KNEEL_B: Partial<Pose> = {...KNEEL_A, ra: [d(40), 0, d(10)], la: [d(75), 0, d(-10)], torso: [d(-28), 0, 0]};
STREET.bg4 = {
	avatar: 'jax', fs: 'crowd', start: [7.9, G, SAM_Z - 3.4], yaw0: PI / 2, vis: DAYV,
	keys: Array.from({length: 90}, (_, j) => k(j * 1.35, j % 5 === 4 ? {...KNEEL_A, torso: [d(-4), 0, 0], head: [d(6), d(30), 0], ra: [d(150), 0, d(-20)]} : j % 2 ? KNEEL_A : KNEEL_B)),
	faces: [f(0, 'smile')],
};
// the people near Sam who laugh at their bodies in the morning
const LAUGH: [string, V3, number, string][] = [['dex', [4.3, SW, 4.6], -PI / 2 - 0.5, 'kidA'], ['gary', [4.9, SW, 3.4], -PI / 2 - 0.1, 'crowd'], ['nora', [4.3, SW, 2.2], -PI / 2 + 0.4, 'crowd2']];
LAUGH.forEach(([name, p, yaw, fs], i) => {
	STREET[`lg${i}`] = {avatar: name, fs, start: p, yaw0: yaw, vis: [W('n06', 'n07')], keys: [k(0, 'laugh', 'pop'), k(S('n06@8') + i * 0.12, 'pointLaugh', 'pop'), k(S('n06@11') + i * 0.1, 'laugh')], anims: [an(0, 'biglaugh', 0.5)], faces: [f(0, 'laugh')]};
});
// neighbours who bow and wave at the "mayor" running home
const BOWERS: [string, V3, number][] = [['tess', [4.3, SW, -10.6], -PI / 2 + 0.2], ['gary', [4.5, SW, -7.0], -PI / 2 - 0.4], ['rosa', [-4.4, SW, -6.6], PI / 2 - 0.3], ['theo', [4.6, SW, -4.2], -PI / 2]];
BOWERS.forEach(([name, p, yaw], i) => {
	STREET[`b${i}`] = {
		avatar: name, fs: i % 2 ? 'crowd2' : 'crowd', start: p, yaw0: yaw, vis: [W('n18', 'n19')],
		turns: [tn('n18@12', yawTo(p, RUN_B))],
		keys: [k(0, 'idle'), k(S('n18@15') + i * 0.12, BOW), k(S('n18@17') + i * 0.1, 'wave', 'pop')],
		faces: [f(0, 'smile'), f('n18@14', 'shock'), f('n18@17', 'happy')],
	};
});

// ---------------------------------------------------------------- Sam's room
const BED_LIE: V3 = [SAM_BED.x0 + 0.25 + 1.5, SAM_BED.top + 0.1, SAM_BED.z];
const BED_SIT: V3 = [-2.9, 0.62, SAM_BED.z + 0.75];
const UPSIDE: V3 = [-1.0, 1.55, -2.62];
const TUB_SIT: V3 = [TUB[0] + 0.35, 0.22, TUB[2]];
const ROOM: Record<string, Act> = {
	sam: {
		avatar: 'ben', fs: 'sam', start: BED_LIE, yaw0: PI / 2, ground: false,
		vis: [W('n07', 'n09@4'), W('n12', 'n12@9')],
		moves: [tp('n07@10', BED_SIT), tp('n08@3', BED_LIE), tp('n08@5', UPSIDE), tp('n08@8', TUB_SIT), tp('n09', BED_SIT), tp('n12', BED_LIE)],
		turns: [tn('n07@10', 0.15), tn('n08@3', PI / 2), tn('n08@5', PI), tn('n08@8', -PI / 2 + 0.5), tn('n09', 0.3), tn('n12', PI / 2)],
		keys: [k(0, 'idle'), k('n07@10', 'sitSad'), k('n07@13', 'sitHand'), k('n07@15', 'sitSad'), k('n08', 'sit'), k('n08@3', 'idle'), k('n08@5', 'idle'), k('n08@8', 'sitSad'), k('n09', 'sit'), k('n09@2', 'sitSad'), k('n12', 'idle')],
		anims: [an(0, 'idle', 0.3), an('n07@10', 'sit', 0), an('n08@3', 'idle', 0.2), an('n08@8', 'sit', 0), an('n12', 'idle', 0.2)],
		faces: [f(0, 'sleep'), f('n07@6', 'blank'), f('n07@10', 'neutral'), f('n07@13', 'sad'), f('n08', 'sus'), f('n08@3', 'blank'), f('n08@4', 'dizzy'), f('n08@5', 'pain'), f('n08@8', 'sad'), f('n09', 'worried'), f('n12', 'blank'), f('n12@6', 'sleep')],
		tilt: (t) => ((t < S('n07@10')) || (t >= S('n08@3') && t < S('n08@5')) || t >= S('n12') ? LIE : t >= S('n08@5') && t < S('n08@8') ? [PI, 0, 0] : undefined),
	},
	doc: {avatar: 'doctor', fs: 'doc', start: [-1.5, G, -0.6], yaw0: -2.2, vis: [W('n09', 'n09@4')], keys: [k(0, 'chinScratch'), k('n09@2', 'shrug', 'pop')], faces: [f(0, 'confused'), f('n09@2', 'worried')]},
	// the mayor inside Sam's body, asleep in Sam's bed
	mayorSam: {avatar: 'ben', fs: 'mayor', start: BED_LIE, yaw0: PI / 2, ground: false, vis: [W('n17@7', 'n18')], keys: [k(0, 'idle')], anims: [an(0, 'idle', 0.2)], faces: [f(0, 'sleep')], tilt: () => LIE},
};
// ---------------------------------------------------------------- school hallway
const SCHOOL: Record<string, Act> = {
	sam: {avatar: 'ben', fs: 'sam', start: [0.3, G, -2.5], yaw0: 0.25, keys: [k(0, 'sad'), k('b01@3', 'facepalmIK')], faces: [f(0, 'sad'), f('b01@3', 'teary')]},
	bully: {avatar: 'remy', fs: 'bully', start: [-1.3, G, -0.9], yaw0: 2.3, keys: [k(0, 'cross'), k('b01', 'pointLaugh', 'pop'), k('b01@3', 'point'), k('b01@4', 'laugh')], anims: [an('b01@4', 'laugh', 0.5)], faces: [f(0, 'laugh')], lines: ['b01']},
	k1: {avatar: 'kai', fs: 'kidA', start: [1.9, G, -0.8], yaw0: -2.3, keys: [k(0, 'idle'), k('b01@2', 'pointLaugh', 'pop')], anims: [an('b01@2', 'laugh', 0.6)], faces: [f(0, 'laugh')]},
	k2: {avatar: 'mia', fs: 'kidB', start: [-2.4, G, -2.2], yaw0: 1.4, keys: [k(0, 'mouthCover')], faces: [f(0, 'laugh')]},
	k3: {avatar: 'milo', fs: 'kidA', start: [2.6, G, -2.3], yaw0: -1.6, keys: [k(0, 'laugh')], anims: [an(0, 'biglaugh', 0.5)], faces: [f(0, 'laugh')]},
	k4: {avatar: 'skye', fs: 'kidB', start: [-4.2, G, -1.2], yaw0: 0.6, keys: [k(0, 'holdFront')], faces: [f(0, 'neutral')]},
};
// ---------------------------------------------------------------- the mayor's bedroom
const MB_LIE: V3 = [MBED.x0 + 0.3 + 1.9, MBED.top + 0.12, MBED.z];
const MB_SIT: V3 = [-2.9, MBED.top - 0.05, MBED.z + 1.15];
const MR_MID: V3 = [0.3, G, 0.3];
const MR_COFFEE: V3 = [3.2, G, -2.0];
const MR_CAL: V3 = [2.4, G, -2.3];
const MAYOR_ROOM: Record<string, Act> = {
	samMayor: {
		avatar: 'principal', fs: 'sam', start: MB_LIE, yaw0: PI / 2, ground: false,
		vis: [W('n12@9', 'n16@10'), W('n17', 'n17@7')],
		moves: [tp('n13', MB_SIT), tp('s01', MR_MID), mv('n14', 'n14@5', [-0.6, G, 0.9]), mv('n14@8', 'n14@11', [2.0, G, -0.9], true), mv('n14@13', 'n14@16', MR_CAL)],
		turns: [tn('n13', 0.1), tn('s01', 0.15), tn('n14@5', -1.0), tn('n14@11', -2.5), tn('n14@16', -2.2), tn('n15', 0.25), tn('n17', 0.1)],
		keys: [
			k(0, 'idle'), k('n13', 'sit'), k('n13@3', 'sitHand'), k('n13@8', BACKPAIN), k('n13@11', 'shock', 'pop'), k('s01', 'cheer', 'pop'), k('s01@3', 'cheer', 'pop'), k('n14', 'idle'), k('n14@5', 'handsOnHead'), k('n14@10', 'idle'),
			k('n14@12', 'shock', 'pop'), k('n14@17', 'lookUp'), k('n14@25', 'point', 'pop'), k('n15', 'idle'), k('n15@7', 'shock', 'pop'), k('n16', 'thinkIK'), k('n16@5', 'pointUp', 'pop'), k('n17', 'cheeks'), k('n17@3', 'handsOut'),
		],
		anims: [an(0, 'idle', 0.2), an('n13', 'sit', 0), an('s01', 'cheer', 0.6), an('n14', 'idle')],
		faces: [f(0, 'sleep'), f('n12@15', 'blank'), f('n13', 'shock'), f('n13@8', 'pain'), f('n13@11', 'shock'), f('s01', 'joy'), f('n14', 'sus'), f('n14@9', 'shock'), f('n14@25', 'blank'), f('n15', 'worried'), f('n16', 'sus'), f('n16@5', 'shock'), f('n17', 'worried')],
		tilt: (t) => (t < S('n13') ? LIE : undefined),
		lines: ['s01'],
	},
	mayorPast: {avatar: 'principal', fs: 'mayor', start: MB_SIT, yaw0: 0.1, ground: false, vis: [W('n16@10', 'n17')], keys: [k(0, 'sitSad'), k('n16@19', 'sitHand')], anims: [an(0, 'sit', 0)], faces: [f(0, 'tired')]},
	mayor: {avatar: 'principal', fs: 'mayor', start: MB_LIE, yaw0: PI / 2, ground: false, vis: [W('n21@5', 'n22')], keys: [k(0, 'idle')], anims: [an(0, 'idle', 0.15)], faces: [f(0, 'sleep')], tilt: () => LIE},
};
// ---------------------------------------------------------------- kitchen (table at 0,0)
const SEAT_BACK: V3 = [0, 0.47, -1.0];
const SEAT_L: V3 = [-1.45, 0.47, 0.05];
const KITCHEN: Record<string, Act> = {
	lilyGrandma: {avatar: 'grandma', fs: 'lily', start: SEAT_BACK, yaw0: 0, ground: false, vis: [W('n05', 'n06')], keys: [k(0, 'sit'), k('n05@10', 'sitHand'), k('n05@12', 'sitTalk'), k('l01', 'sitWave', 'pop')], anims: [an(0, 'sit', 0)], faces: [f(0, 'happy'), f('n05@10', 'love')], lines: ['l01']},
	mayorSam: {
		avatar: 'ben', fs: 'mayor', start: SEAT_BACK, yaw0: 0, ground: false, vis: [W('n19', 'n22')],
		keys: [k(0, 'sit'), k('n19@11', 'sitHand'), k('m01', 'sitTalk'), k('m01@4', 'sitSad'), k('m02', 'sitTalk'), k('m02@4', 'sitSad'), k('n20@5', 'sit'), k('l02', 'sitHand'), k('o01', 'sitWave', 'pop'), k('n21', 'sit')],
		anims: [an(0, 'sit', 0)],
		faces: [f(0, 'neutral'), f('n19@3', 'smile'), f('m01', 'sad'), f('m02@4', 'teary'), f('n20@5', 'smile'), f('l02', 'happy')], lines: ['m01', 'm02'],
	},
	samMayor: {
		avatar: 'principal', fs: 'sam', start: [1.9, G, 2.2], yaw0: -PI / 2 - 0.5, vis: [W('n19', 'n22')],
		moves: [mv('n19@1', 'n19@4', [1.05, G, 1.0])], turns: [tn('n19@4', yawTo([1.05, G, 1.0], SEAT_BACK) - 0.2), tn('o01', yawTo([1.05, G, 1.0], [-1.0, 0, -1.35]))],
		keys: [k(0, 'idle'), k('n19@4', 'shock', 'pop'), k('n19@9', 'hipsIK'), k('s02', 'talkR'), k('s02@3', 'handsOut'), k('m02', 'idle'), k('m02@9', 'sad'), k('n20', 'idle'), k('o01', 'cheeks')],
		faces: [f(0, 'worried'), f('n19@4', 'shock'), f('n19@9', 'sus'), f('m01', 'worried'), f('m02@9', 'teary'), f('o01', 'happy')], lines: ['s02'],
	},
	mom: {
		avatar: 'mom', fs: 'mom', start: [-1.0, G, -1.4], yaw0: 0.7, vis: [W('n19', 'n22'), W('n23', END)],
		moves: [mv('n20@4', 'n20@6', [-0.5, G, -1.25]), tp('n21', [-1.0, G, -1.4]), tp('n23', [-1.15, G, -1.3])],
		turns: [tn('n20@6', 0.35), tn('n20@12', 0.6), tn('o01', 0.95), tn('n23', 0.8)],
		keys: [k(0, 'cross'), k('m02@6', 'mouthCover'), k('n20', 'idle'), k('n20@5', 'reach'), k('n20@10', 'idle'), k('o01', 'talkL'), k('o01@4', 'idle'), k('n23', 'cheer', 'pop'), k('n23@4', 'idle')],
		faces: [f(0, 'worried'), f('m02@6', 'sad'), f('n20@5', 'smile'), f('o01', 'happy')], lines: ['o01'],
	},
	dad: {avatar: 'dad', fs: 'dad', start: [1.05, G, -1.45], yaw0: -0.6, vis: [W('n19', 'n22'), W('n23', END)], moves: [tp('n23', [1.25, G, -1.25])], keys: [k(0, 'idle'), k('n20@14', 'holdOne'), k('n20@19', 'idle'), k('n23', 'cheer', 'pop'), k('n23@4', 'idle')], faces: [f(0, 'worried'), f('n20@14', 'smile')]},
	lily: {avatar: 'lily', fs: 'lily', start: SEAT_L, yaw0: PI / 2, size: 0.82, ground: false, vis: [W('n19', 'n22'), W('n23', END)], keys: [k(0, 'sit'), k('l02', 'sitWave', 'pop'), k('o01', 'sitHand')], anims: [an(0, 'sit', 0)], faces: [f(0, 'shock'), f('n20', 'neutral'), f('l02', 'love'), f('o01', 'happy')], lines: ['l02']},
	// Saturday: Sam in his own body, the mayor in some new body (gary)
	samSat: {avatar: 'ben', fs: 'sam', start: [-0.5, 0.47, -1.0], yaw0: 0, ground: false, vis: [W('n23', END)], keys: [k(0, 'sit'), k('n23@12', 'sitWave', 'pop')], anims: [an(0, 'sit', 0)], faces: [f(0, 'happy')]},
	mayorSat: {avatar: 'gary', fs: 'mayor', start: [0.5, 0.47, -1.0], yaw0: 0, ground: false, vis: [W('n23', END)], keys: [k(0, 'sit'), k('n23@13', 'sitWave', 'pop')], anims: [an(0, 'sit', 0)], faces: [f(0, 'smile')]},
};

// eating: hand to mouth again and again while the food is on the table
KITCHEN.lilyGrandma = addLife(KITCHEN.lilyGrandma, END, {pool: EAT, mode: 'eat', only: [W(S('n05') + 0.3, 'n05@10')], seed: 'lgEat'});
KITCHEN.mayorSam = addLife(KITCHEN.mayorSam, END, {pool: EAT, mode: 'eat', only: [W('n19@3', 'n19@11'), W('n20@6', 'l02')], seed: 'msEat'});
const ALL = {STREET, ROOM, SCHOOL, MAYOR_ROOM, KITCHEN};
const EXTRA = /^(w|lg|b|bg|nb)\d/;
/** only people just passing through / in the background may be left out of a shot (never the group a shot is about) */
const PASSERBY = /^(w|bg)\d/;
const CALM: LifeAct[] = STAND.filter((x) => typeof x.pose !== 'string' || ['chinScratch', 'cross', 'hipsIK', 'thinkIK', 'talkR', 'talkL'].includes(x.pose)).map((x) => ({...x, face: undefined}));
const CALM_SIT: LifeAct[] = SITTING.filter((x) => x.face !== 'laugh').map((x) => ({...x, face: undefined}));
// LIFE (user, Dec 3): every person on screen is always doing something, even when the voice talks about someone else.
// Scripted story keys win; addLife fills only the quiet gaps. Lying sleepers and the scripted heroes are left alone.
const NO_LIFE = new Set(['ROOM.sam', 'ROOM.mayorSam', 'MAYOR_ROOM.samMayor', 'MAYOR_ROOM.mayor', 'MAYOR_ROOM.mayorPast', 'STREET.samMayor', 'STREET.bg2', 'STREET.bg3', 'STREET.bg4', 'STREET.chefSam', 'STREET.grandmaSam', 'STREET.docSam']);
for (const [place, cast] of Object.entries(ALL) as [string, Record<string, Act>][]) {
	for (const [id, a] of Object.entries(cast)) {
		if (NO_LIFE.has(`${place}.${id}`)) continue;
		const first = a.keys?.[0]?.pose;
		const sitting = typeof first === 'string' && first.startsWith('sit');
		// extras: the full set (laugh, wave, phone...); story characters: calm actions that never change their mood
		const extra = EXTRA.test(id) || /^k\d|^doc/.test(id);
		const pool = id === 'mayor' && place === 'STREET' ? STAND : extra ? (sitting ? SITTING : STAND) : sitting ? CALM_SIT : CALM;
		cast[id] = addLife(a, END, {mode: sitting ? 'sit' : 'stand', pool, seed: `${place}.${id}`});
	}
}
type Place = keyof typeof ALL;
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END);
}
const AVATARS = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const HEIGHT: Record<string, number> = {principal: 1.25, mom: 1.16, dad: 1.2, grandma: 1.1, pizza_guy: 1.2, fogg: 1.2, gary: 1.15, doctor: 1.2, lunchlady: 1.15, rosa: 1.16};
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end);
const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	const line = lineAt(t);
	if (line && a.lines?.includes(line.id) && set.talk) {
		const m = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
		const step = Math.floor(t / 0.12) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? set.talk : `${set.talk} talk${kk}`;
	}
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	const blink = (t + ((a.start[0] * 3.7) % 3)) % 3.6 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy');
	if (blink && set.sleep && a.fs !== 'mayor') return set.sleep;
	return set[face] ?? set.neutral;
};
const posOf = (a: Act, t: number) => actorState(a, t).pos;
/** where a character's head is (m), for camera targets */
const headOf = (place: Place, id: string, t: number, up = 0): V3 => {
	const a = ALL[place][id];
	const p = posOf(a, t);
	const P = POSES[place][id][Math.min(POSES[place][id].length - 1, Math.round(t * FPS))];
	const h = STUD * (a.size ?? 1) * (HEIGHT[a.avatar] ?? 1);
	const tl_ = a.tilt?.(t);
	if (tl_ && Math.abs(tl_[0] + PI / 2) < 0.01) {
		// lying on the back: head is 4.5 * h along -forward
		const y = actorState(a, t).yaw;
		return [p[0] - Math.sin(y) * h * 4.3, p[1] + 0.2 + up, p[2] - Math.cos(y) * h * 4.3];
	}
	return [p[0], p[1] + h * (4.5 + P.rootY) + up, p[2]];
};
/** extras that would block the lens at ANY moment of the shot are left out of the whole shot (no popping) */
const HIDE_CACHE = new Map<string, Set<string>>();
const blockersOf = (place: Place, stations: Station[], win: [number, number]) => {
	const key = `${place}${win[0]}`;
	const hit = HIDE_CACHE.get(key);
	if (hit) return hit;
	const out = new Set<string>();
	for (let t = win[0]; t < win[1]; t += 0.2) {
		const cam = droneAt(stations, t);
		for (const [id, a] of Object.entries(ALL[place])) {
			if (!PASSERBY.test(id) || out.has(id)) continue;
			const st = actorState(a, t);
			if (st.visible && blocksLens(cam, st.pos, STUD * (a.size ?? 1) * 4.6)) out.add(id);
		}
	}
	HIDE_CACHE.set(key, out);
	return out;
};
const Cast: React.FC<{place: Place; t: number; hide?: string[]; cam?: CamPose; blockers?: Set<string>}> = ({place, t, hide = [], cam, blockers}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			if (hide.includes(id)) return null;
			const st = actorState(a, t);
			if (!st.visible) return null;
			if (blockers?.has(id)) return null;
			const P = POSES[place][id];
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={P[Math.min(P.length - 1, Math.round(t * FPS))]}
					anim={animAt(a.anims, t, st.walking, st.walkT, st.run, st.walkT)}
					face={faceFor(a, st.face, t)}
					size={a.size}
					tilt={a.tilt?.(t)}
					ground={a.ground}
					rHand={a.rHand?.(t)}
				/>
			);
		})}
	</>
);
const handAt = (a: Act, t: number, fwd: number, side: number, y: number): V3 => {
	const st = actorState(a, t);
	const fx = Math.sin(st.yaw);
	const fz = Math.cos(st.yaw);
	return [st.pos[0] + fx * fwd - fz * side, st.pos[1] + y, st.pos[2] + fz * fwd + fx * side];
};

// ---------------------------------------------------------------- places
const Post: React.FC<{dof?: V3; night?: boolean}> = ({dof, night}) => {
	const target = useMemo(() => (dof ? new THREE.Vector3(...dof) : undefined), [dof?.join(',')]);
	return (
		<EffectComposer multisampling={4}>
			{target ? <DepthOfField target={target} focalLength={0.03} bokehScale={3.5} /> : <></>}
			<Bloom intensity={night ? 0.8 : 0.42} luminanceThreshold={0.85} luminanceSmoothing={0.15} mipmapBlur />
			<HueSaturation saturation={night ? 0.2 : 0.16} />
			<Vignette offset={0.35} darkness={night ? 0.5 : 0.28} />
			<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
		</EffectComposer>
	);
};
const todStreet = (t: number) => (t >= S('n02@11') && t < S('n02@17') ? 2 : 0);
const Street: React.FC<{t: number; focus: V3; dof?: V3; night?: boolean; st?: Station[]; win?: [number, number]}> = ({t, focus, dof, night: forceNight, st: stations, win}) => {
	const cam = stations ? droneAt(stations, t) : undefined;
	const blockers = stations && win ? blockersOf('STREET', stations, win) : undefined;
	const tod = forceNight ? 2 : todStreet(t);
	const night = tod > 1.5 ? 1 : 0;
	const pizzaGiven = t > S('n03@11');
	const letterIn = t > S('n04@12');
	const mayorDoor = t > S('p01@5') && t < S('n12') ? 1 : t >= S('n18') && t < S('n18@4') ? 1 : 0;
	const samDoor = t > S('n18@28') && t < S('n19') ? 1 : 0;
	// midnight: every window in town flashes as the bodies swap back
	const flash = night && t > S('n02@14') ? Math.max(0, 1 - Math.abs(t - S('n02@15')) * 2.5) : 0;
	return (
		<>
			<TodLights tod={tod} focus={focus} area={15} />
			{night > 0 && <pointLight position={[focus[0] + 2, 4, focus[2] + 3]} intensity={3 + flash * 30} color={flash > 0.1 ? '#bfd4ff' : '#a8b8ff'} distance={22} />}
			<LakeStreet t={t} night={night} samDoor={samDoor} mayorDoor={mayorDoor} />
			{/* pizza cart + boxes */}
			{t < S('n05') && (
				<group>
					<B p={[CART[0], 0.55, CART[2]]} s={[0.7, 0.08, 0.9]} m={std('#d8483a', 0.6)} />
					{[[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.4], [0.3, 0.4]].map(([x, z]) => (
						<B key={`${x}${z}`} p={[CART[0] + x, 0.3, CART[2] + z]} s={[0.05, 0.5, 0.05]} m={std('#555', 0.4, 0.6)} />
					))}
					{Array.from({length: 5}, (_, i) => (
						<PizzaBox key={i} p={[CART[0], 0.62 + i * 0.055, CART[2]]} />
					))}
					<PizzaBox p={pizzaGiven ? handAt(STREET.nb1, t, 0.42, 0, 1.08) : handAt(STREET.pizzaMom, t, 0.5, 0, 1.18)} r={[0, actorState(STREET.pizzaMom, t).yaw, 0]} />
					<Letter p={letterIn ? [MAILBOX_TOP[0] + 0.05, MAILBOX_TOP[1] + 0.1, MAILBOX_TOP[2]] : handAt(STREET.mailDad, t, 0.48, -0.32, 1.05)} r={[0, PI / 2, letterIn ? 0.3 : 0]} />
				</group>
			)}
			<Cast place="STREET" t={t} cam={cam} blockers={blockers} />
			<Post dof={dof} night={night > 0.5} />
		</>
	);
};
const Room: React.FC<{t: number; night?: boolean}> = ({t, night}) => {
	const sheepT = t - S('n08@3');
	const lying = t < S('n07@10') || (t >= S('n08@3') && t < S('n08@5')) || (t >= S('n12') && t < S('n12@9')) || (t >= S('n17@7') && t < S('n18'));
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, 0]} area={7} />
			<SamRoom night={night ? 1 : 0}>
				{lying && <B p={[(SAM_BED.x0 + SAM_BED.x1) / 2 + 0.55, SAM_BED.top + 0.17, SAM_BED.z]} s={[1.35, 0.1, 1.24]} m={std('#3f6fb8', 0.75)} round={0.04} />}
				{t >= S('n08@5') && t < S('n08@8') && <B p={[UPSIDE[0], 0.05, UPSIDE[2]]} s={[0.5, 0.1, 0.4]} m={std('#ffffff', 0.85)} round={0.04} />}
				{sheepT > 0 && sheepT < 2.4 &&
					[0, 1, 2, 3].map((i) => {
						const u = (sheepT - i * 0.45) / 0.9;
						if (u < 0 || u > 1) return null;
						return <Sheep key={i} p={[-3.6 + u * 2.4, 1.2 + Math.sin(u * PI) * 0.7, SAM_BED.z + 0.4]} s={1.2} />;
					})}
				{/* doctor's clipboard */}
				{t >= S('n09') && t < S('n09@4') && <B p={handAt(ROOM.doc, t, 0.38, 0.28, 0.95)} r={[0.6, actorState(ROOM.doc, t).yaw, 0]} s={[0.3, 0.4, 0.02]} m={std('#c8a070', 0.8)} />}
				<Cast place="ROOM" t={t} />
			</SamRoom>
			<Post night={night} />
		</>
	);
};
const School: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, 0]} area={8} />
		<Hallway>
			<Cast place="SCHOOL" t={t} />
		</Hallway>
		<Post dof={[0.3, 1.4, -2.5]} />
	</>
);
const Mayor: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const night = t >= S('n21');
	const lying = t < S('n13') || t >= S('n21@5');
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, 0]} area={8} />
			<MayorRoom t={t} night={night ? 1 : 0} ring={(t >= S('n14@6') && t < S('n14@10')) || (t >= S('n16@10') && t < S('n17'))}>
				{lying && <B p={[(MBED.x0 + MBED.x1) / 2 + 0.45, MBED.top + 0.19, MBED.z]} s={[2.0, 0.1, 2.08]} m={std('#7a1e2e', 0.75)} round={0.04} />}
				<Cast place="MAYOR_ROOM" t={t} />
			</MayorRoom>
			<Post dof={dof} night={night} />
		</>
	);
};
const Kitchen: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const sat = t >= S('n23');
	const extra = t >= S('n20@8');
	return (
		<>
			<TodLights tod={0} focus={[0, 1, 0]} area={7} />
			<KitchenL banner={sat ? 'SATURDAY PANCAKES!' : 'GOOD MORNING!'}>
				{[[0, -1.0, 0], [-0.5, -1.0, 0], [0.5, -1.0, 0], [-1.45, 0.05, PI / 2]].map(([x, z, r], i) => (
					<group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
						<B p={[0, 0.45, -0.02]} s={[0.44, 0.05, 0.44]} m={std('#8a5a32', 0.6)} />
						<B p={[0, 0.78, -0.24]} s={[0.44, 0.62, 0.05]} m={std('#8a5a32', 0.6)} />
						{[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.15], [0.18, 0.15]].map(([a, b]) => (
							<B key={`${a}${b}`} p={[a, 0.22, b]} s={[0.04, 0.44, 0.04]} m={std('#8a5a32', 0.6)} />
						))}
					</group>
				))}
				{t < S('n06') && <Plate p={[0, 0.8, -0.35]} items="cookies" n={Math.max(1, 12 - Math.floor((t - S('n05')) * 3))} />}
				{t >= S('n19') && t < S('n22') && <Plate p={[0, 0.8, -0.38]} items="pancakes" n={extra ? 4 : 3} />}
				{t >= S('n19') && t < S('n22') && <Glass p={[0.34, 0.86, -0.36]} fill={t > S('n20@16') ? 0.85 : 0.1} />}
				{t >= S('n20@13') && t < S('n20@19') && <Jug p={handAt(KITCHEN.dad, t, 0.5, -0.1, 0.95)} r={[0, 0, t > S('n20@15') ? 1.1 : 0]} />}
				{sat && [-0.5, 0, 0.5].map((x) => <Plate key={x} p={[x, 0.8, -0.38]} items="pancakes" n={4} />)}
				<Cast place="KITCHEN" t={t} />
			</KitchenL>
			<Post dof={dof} />
		</>
	);
};

// ---------------------------------------------------------------- the drone camera, place by place
const st = (t: TT_, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t: tt(t), target, yaw, pitch, dist, fov: 50, ...o});
const H = (id: string, t: TT_, up = 0, place: Place = 'STREET') => headOf(place, id, tt(t), up);
const yE = toRoadE;
const yW = toRoadW;
const DR = (stations: Station[]) => (t: number) => droneAt(stations, t);
const STREET_1 = [
	st(0, [-3, 1.0, 2], 0.7, 30, 24, {fov: 55, drift: 2}),
	st('n01@4', H('sam', 'n01@6', 0), yE + 0.75, 10, 4.2, {fly: 1.4}),
	st('n01@8', H('pizzaMom', 'n01@11', 0.1), 0.55, 6, 3.0, {fly: 0.7, dir: 1}),
	st('n02', H('sam', 'n02@2', 0.1), yE + 0.85, 6, 3.2, {fly: 1.2}),
	st('n02@11', [3, 1.5, 0], yE + 0.6, 22, 18, {cut: true, drift: 3}),
	st('n02@17', [4.5, 1.3, 0.9], yE + 0.15, 8, 5.2, {cut: true, drift: 2}),
	st('n03', H('pizzaMom', 'n03@2', 0.1), yE + 1.05, 6, 2.9, {fly: 0.9}),
	st('n03@9', [4.5, 1.35, 0.9], yE + 0.35, 8, 3.6, {fly: 0.8}),
	st('n04', H('mailDad', 'n04@3', 0.1), -0.9, 10, 3.8, {cut: true}),
	st('n04@9', [-5.2, 1.25, MAYOR_Z - 2.6], -PI / 2 - 0.75, 8, 2.9, {fly: 0.8}),
];
const STREET_2 = [
	st('n06', [1.0, 1.6, 2.5], yE + 0.3, 20, 15, {fov: 54, drift: 2}),
	st('n06@7', H('lg1', 'n06@8', 0), yE + 0.15, 6, 3.6, {fly: 1.1}),
	st('n06@13', H('sam', 'n06@14', 0.05), yE + 0.55, 6, 2.6, {fly: 1.0, dir: 1}),
];
const STREET_3 = [
	st('n10', H('sam', 'n10@2', 0), yawTo(SAM_SW, MAYOR_PORCH) + 0.5, 8, 3.0, {fov: 52}),
	st('n10@9', H('mayor', 'n10@10', 0.1), yW + 0.25, 8, 4.6, {cut: true}),
	st('n11', H('sam', 'n11@2', 0), yawTo(SAM_SW, MAYOR_PORCH) + 0.6, 6, 2.8, {cut: true}),
	st('n11@8', H('mayor', 'n11@9', 0.1), yW + 0.65, 6, 3.5, {cut: true}),
	st('p01', H('mayor', 'p01@1', 0.1), yW + 0.3, 4, 2.4, {fly: 0.7}),
	st('p01@5', [-9.6, 1.9, MAYOR_Z], yW + 0.1, 14, 6.5, {fly: 1.2, drift: 2}),
];
// run home: ride beside the mayor's body as it runs, then land on the bowing neighbours
const RIDE: Station[] = Array.from({length: 6}, (_, i) => {
	const t = S('n18@1') + i * 0.45;
	const p = posOf(STREET.samMayor, t + 0.35);
	return st(t, [p[0], 1.3, p[2]], 0.95, 18, 4.6, {fly: 0.45, creep: 0, drift: 0});
});
const STREET_4 = [
	st('n18', H('samMayor', 'n18', 0), yW + 0.35, 6, 3.4, {fov: 52}),
	...RIDE,
	st('n18@12', [1.5, 1.4, -8.4], -0.75, 14, 7.5, {fly: 1.0}),
	st('n18@20', H('samMayor', 'n18@21', 0), 1.3, 6, 3.0, {fly: 0.9}),
	st('n18@24', [5.0, 1.3, -3.0], -0.4, 12, 8.0, {fly: 1.0}),
];
const STREET_5 = [
	st('n22', H('sam', 'n22@2', 0.05), yE + 0.55, 6, 3.0, {fov: 52}),
	st('n22@9', H('chefSam', 'n22@10', 0), yE + 0.45, 6, 3.0, {fly: 0.7}),
	st('n22@11', H('grandmaSam', 'n22@12', 0), yE + 0.4, 6, 3.0, {fly: 0.6}),
	st('n22@13', H('docSam', 'n22@15', 0), yE + 0.35, 6, 2.8, {fly: 0.6, drift: 0}),
	st('n22@18', H('docSam', 'n22@18', -0.2), yE + 0.3, 8, 3.4, {fly: 0.5, drift: 0}),
];
const STREET_6 = [
	st('n24', H('sam', 'n24@1', 0.05), yE + 0.6, 6, 2.9, {fov: 52}),
	st('n24@9', H('sam', 'n24@10', 0.25), yE + 0.15, 2, 2.0, {fly: 0.6}),
	st('n24@14', [2, 2.5, 3], yE + 1.0, 30, 22, {fly: 2.6, drift: 2}),
];
const NIGHT_1 = [st('n21', [5, 2.5, 0], yE + 0.55, 26, 22, {fov: 54, drift: 3})];
const RM = (id: string, t: TT_, up = 0) => headOf('ROOM', id, tt(t), up);
const ROOM_1 = [
	st('n07', RM('sam', 'n07@2', 0), 0.75, 34, 2.6, {fov: 52}),
	st('n07@9', RM('sam', 'n07@12', 0), 0.25, 8, 2.7, {fly: 1.0}),
	st('n08', RM('sam', 'n08', 0), 0.3, 6, 3.0, {fly: 0.6}),
	st('n08@3', [-2.6, 1.15, SAM_BED.z + 0.2], 0.1, 16, 3.4, {fly: 0.6}),
	st('n08@5', [UPSIDE[0], 0.8, UPSIDE[2]], 0.15, 2, 3.0, {fly: 0.7}),
	st('n08@8', [TUB_SIT[0], 0.95, TUB_SIT[2]], -0.35, 12, 2.9, {cut: true}),
	st('n09', [-2.2, 1.1, -0.9], -0.4, 14, 3.8, {cut: true}),
];
const ROOM_2 = [st('n12', RM('sam', 'n12@2', 0), 0.6, 40, 2.4, {fov: 52, creep: 0.15}), st('n12@4', RM('sam', 'n12@6', 0.05), 0.35, 42, 2.0, {fly: 1.4})];
const ROOM_3 = [st('n17@7', RM('mayorSam', 'n17@8', 0), 0.6, 30, 2.4, {fov: 50, creep: 0.12})];
const SCHOOL_1 = [
	st('n09@4', SCHOOL ? headOf('SCHOOL', 'sam', S('n09@5'), 0) : [0, 1, 0], 0.2, 8, 3.2, {fov: 52}),
	st('b01', headOf('SCHOOL', 'bully', S('b01'), 0), 2.0, 6, 2.6, {fly: 0.7, dir: 1}),
	st('b01@4', [0, 1.3, -1.6], 0.15, 14, 5.0, {fly: 0.8}),
];
const MR = (id: string, t: TT_, up = 0) => headOf('MAYOR_ROOM', id, tt(t), up);
const MAYOR_1 = [
	st('n12@9', [-2.8, 1.0, MBED.z], 0.6, 28, 3.0, {fov: 52}),
	st('n12@12', MR('samMayor', 'n12@14', 0), 0.45, 22, 2.4, {fly: 1.2}),
	st('n13', MR('samMayor', 'n13@2', 0), 0.15, 4, 2.4, {fly: 0.5}),
	st('n13@6', MR('samMayor', 'n13@11', 0.1), 0.55, 6, 2.5, {fly: 0.8}),
	st('s01', MR('samMayor', 's01', 0), 0.2, 6, 3.4, {fly: 0.6}),
	st('n14', [-0.3, 1.3, -0.2], -0.9, 14, 4.6, {fly: 1.0}),
	st('n14@5', [-2.0, 0.6, 0.6], 0.6, 20, 2.6, {fly: 1.0, lift: -0.3}),
	st('n14@10', [3.6, 1.1, -2.9], 0.35, 35, 1.8, {cut: true}),
	st('n14@13', [1.2, 2.0, -3.17], -0.35, 4, 2.2, {cut: true}),
	st('n14@24', [1.2, 2.0, -3.17], -0.3, 2, 1.3, {fly: 0.6, creep: 0}),
	st('n15', MR('samMayor', 'n15@2', 0), 0.25, 6, 2.6, {fly: 0.9}),
	st('n15@9', MR('samMayor', 'n15@10', -0.1), 0.3, 14, 3.4, {fly: 1.0}),
	st('n16', MR('samMayor', 'n16@1', 0), 0.0, 6, 2.2, {fly: 1.0}),
	st('n16@10', MR('mayorPast', 'n16@11', 0), 0.3, 8, 2.4, {cut: true, creep: 0.12}),
	st('n17', MR('samMayor', 'n17', 0), 0.1, 6, 2.3, {cut: true}),
];
const MAYOR_2 = [st('n21@5', [-2.8, 1.0, MBED.z], 0.5, 40, 3.4, {fov: 52, creep: 0.15}), st('n21@11', MR('mayor', 'n21@12', 0), 0.3, 50, 1.9, {fly: 1.8})];
const KT = (id: string, t: TT_, up = 0) => headOf('KITCHEN', id, tt(t), up);
const KITCHEN_1 = [
	st('n05', [0, 1.1, -0.7], 0.05, 16, 3.6, {fov: 52}),
	st('n05@9', KT('lilyGrandma', 'n05@10', 0), 0.15, 6, 2.0, {fly: 0.9}),
	st('l01', KT('lilyGrandma', 'l01', 0), -0.2, 4, 1.7, {fly: 0.5}),
];
const KITCHEN_2 = [
	st('n19', [0.2, 1.2, -0.4], 0.75, 18, 5.0, {fov: 52}),
	st('n19@4', KT('mayorSam', 'n19@6', 0), -0.3, 14, 2.0, {fly: 0.9}),
	st('n19@11', [0, 0.85, -0.4], 0.15, 60, 1.3, {fly: 0.6}),
	st('m01', KT('mayorSam', 'm01', 0), -0.25, 4, 1.9, {fly: 0.8}),
	st('s02', KT('samMayor', 's02', 0), -2.5, 10, 1.7, {cut: true}),
	st('m02', KT('mayorSam', 'm02', 0), 0.25, 4, 1.9, {cut: true}),
	st('n20', KT('mom', 'n20@1', -0.1), 0.6, 10, 3.0, {fly: 0.9}),
	st('n20@13', KT('dad', 'n20@15', -0.2), -0.5, 10, 2.6, {fly: 0.9}),
	st('l02', KT('lily', 'l02', 0), PI / 2 + 0.3, 4, 1.8, {fly: 0.9}),
	st('o01', KT('mom', 'o01', 0), 1.05, 10, 2.3, {fly: 0.8}),
];
const KITCHEN_3 = [st('n23', [0, 1.15, -0.6], -0.25, 16, 4.6, {fov: 52}), st('n23@11', KT('mayorSat', 'n23@12', 0), 0.1, 6, 2.0, {fly: 0.9}), st('n23@15', [0, 1.1, -0.7], 0.2, 22, 4.2, {fly: 1.4})];
const shots: Shot[] = [
	{at: 0, fade: 0, cam: [], pose: DR(STREET_1), scene: (c) => <Street st={STREET_1} win={[0, S('n05')]} t={c.f / FPS} focus={[2, 0, -4]} />},
	{at: 'n05', fade: 0, cam: [], pose: DR(KITCHEN_1), scene: (c) => <Kitchen t={S('n05') + c.f / FPS} />},
	{at: 'n06', fade: 6, cam: [], pose: DR(STREET_2), scene: (c) => <Street st={STREET_2} win={[S('n06'), S('n07')]} t={S('n06') + c.f / FPS} focus={[4, 0, 3]} />},
	{at: 'n07', fade: 6, cam: [], pose: DR(ROOM_1), scene: (c) => <Room t={S('n07') + c.f / FPS} />},
	{at: 'n09@4', fade: 0, cam: [], pose: DR(SCHOOL_1), scene: (c) => <School t={S('n09@4') + c.f / FPS} />},
	{at: 'n10', fade: 6, cam: [], pose: DR(STREET_3), scene: (c) => <Street st={STREET_3} win={[S('n10'), S('n12')]} t={S('n10') + c.f / FPS} focus={[-6, 0, -12]} />},
	{at: 'n12', fade: 8, cam: [], pose: DR(ROOM_2), scene: (c) => <Room t={S('n12') + c.f / FPS} night />},
	{at: 'n12@9', fade: 0, cam: [], pose: DR(MAYOR_1), scene: (c) => <Mayor t={S('n12@9') + c.f / FPS} />},
	{at: 'n17@7', fade: 0, cam: [], pose: DR(ROOM_3), scene: (c) => <Room t={S('n17@7') + c.f / FPS} />},
	{at: 'n18', fade: 0, cam: [], pose: DR(STREET_4), scene: (c) => <Street st={STREET_4} win={[S('n18'), S('n19')]} t={S('n18') + c.f / FPS} focus={[0, 0, -4]} />},
	{at: 'n19', fade: 0, cam: [], pose: DR(KITCHEN_2), scene: (c) => <Kitchen t={S('n19') + c.f / FPS} />},
	{at: 'n21', fade: 8, cam: [], pose: DR(NIGHT_1), scene: (c) => <Street t={S('n02@12') + c.f / FPS} focus={[4, 0, 0]} night />},
	{at: 'n21@5', fade: 6, cam: [], pose: DR(MAYOR_2), scene: (c) => <Mayor t={S('n21@5') + c.f / FPS} />},
	{at: 'n22', fade: 8, cam: [], pose: DR(STREET_5), scene: (c) => <Street st={STREET_5} win={[S('n22'), S('n23')]} t={S('n22') + c.f / FPS} focus={[5, 0, 10]} />},
	{at: 'n23', fade: 6, cam: [], pose: DR(KITCHEN_3), scene: (c) => <Kitchen t={S('n23') + c.f / FPS} />},
	{at: 'n24', fade: 6, cam: [], pose: DR(STREET_6), scene: (c) => <Street st={STREET_6} win={[S('n24'), END]} t={S('n24') + c.f / FPS} focus={[5, 0, 6]} />},
];

// ---------------------------------------------------------------- captions
const YELLOW = new Set(['town', 'asleep', 'body', 'midnight', 'swap', 'swapped', 'mom', 'dad', 'lily', 'pizza', 'mailman', 'grandma', 'cookies', 'except', 'sam', 'stuck', 'mayor', 'everything', 'mustache', 'tie', 'awake', 'never', 'slept', 'partner', 'mine', 'pancakes', 'scared', 'loves', 'saturday', 'sheep', 'bathtub', 'wrong', 'clocks', 'coffee', 'twenty', 'thirty', 'chef', 'doctor', 'sneezing']);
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
	const pop = Math.min(1, (t - c.t0 + 0.03) / 0.08);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.07 * width, lineHeight: 1.1, WebkitTextStroke: `${0.011 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)', transform: `scale(${0.85 + 0.15 * pop})`}}>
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
const MODELS = [MODEL.lamp, MODEL.fence, MODEL.mailbox, MODEL.bench, MODEL.picnic, MODEL.trash, MODEL.bush, MODEL.flowerBush, MODEL.flowerBed, MODEL.clock, MODEL.vending, MODEL.trophy];
export const Swap: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATARS} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#cfe3f2'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Captions />
						<Audio src={staticFile('town2/mix_lake.wav')} />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
