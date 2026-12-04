/**
 * "Never bet against the quiet guy" (Dec 2026): Roblox music meme Short, no narrator, cut to the music.
 * Music: "Cut and Run" by Kevin MacLeod (incompetech.com), CC BY 4.0 (credit in the description), public/cards/song.wav
 * = 92 beats of 0.55 s (j = beat index): calm start, a quiet breakdown from j39 (everybody stares), the drop on j52.
 * Story: four men play cards under one lamp. The boss deals. The quiet guy (hero) peeks: four aces (POV). Gary and the
 * pizza guy fold, the boss goes ALL IN, the hero calmly pushes all his cash in with one hand. Stare-down. The boss slaps
 * down four kings and laughs, reaching for the pot. The hero flicks his cards: they spin and land - FOUR ACES (drop).
 * He pulls the pot, money rains, shades on, the cash jumps into a briefcase, he walks home at night with it.
 */
import React from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor, actorState, AVATARS, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {CamFn, chase, drone, droneAt, orbit, seq, Station} from '../../engine/roblox/Drone';
import {addLife, LifeAct, SITTING, STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, mat, std, TodLights} from '../town1/Sets';
import {signTex} from '../gcf/Props';
import {LakeStreet, SAM_Z} from '../swap/Lake';
import {Bill, Briefcase, Bundle, BUNDLE, Card, CardId, CardRoom, CASE, Chips, cid, Fan, FELT_Y, LAMP_Y, PokerTable, RealProp, SeatChair, Whisky} from './CardProps';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const CARDS_FPS = 60;
const FPS = CARDS_FPS;
const P = 60 / 109.1;
const j = (n: number) => n * P;
export const CARDS_END = j(92);
const END = CARDS_END;
export const CARDS_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const d = (x: number) => (x * PI) / 180;
const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const f = (t: number, face: string) => ({t, face});
const mv = (t0: number, t1: number, to: V3, run?: boolean) => ({t0, t1, to, run});
const tn = (t: number, yaw: number) => ({t, yaw});
const an = (t: number, clip: string, w = 1, speed = 1): AnimKey => ({t, clip, w, speed});
const yawTo = (a: V3, c: V3) => Math.atan2(c[0] - a[0], c[2] - a[2]);
const lerpV = (a: V3, c: V3, u: number): V3 => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u];
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => {
	const u = cl(x);
	return u * u * (3 - 2 * u);
};
const hash = (x: number) => {
	const s = Math.sin(x * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
const DROP = j(52);

// ---------------------------------------------------------------- seats (table at the origin, felt top FELT_Y)
const SR = 1.12;
type Pl = 'hero' | 'gary' | 'boss' | 'pizza';
const SEAT: Record<Pl, {x: number; z: number; yaw: number}> = {
	hero: {x: 0, z: -SR, yaw: 0},
	gary: {x: SR, z: 0, yaw: -PI / 2},
	boss: {x: 0, z: SR, yaw: PI},
	pizza: {x: -SR, z: 0, yaw: PI / 2},
};
const SEAT_Y = 0.475;
/** a point on the table relative to a player: fwd towards the centre, side = his right */
const spot = (pl: Pl, fwd: number, side: number, y = FELT_Y): V3 => {
	const s = SEAT[pl];
	const fx = Math.sin(s.yaw);
	const fz = Math.cos(s.yaw);
	return [s.x + fx * fwd - fz * side, y, s.z + fz * fwd + fx * side];
};
const CARDS_FWD = 0.5;
const HANDS: Record<Pl, CardId[]> = {
	hero: ['JD', 'AC', 'AD', 'AH', 'AS'].map(cid),
	boss: ['7C', 'KD', 'KC', 'KH', 'KS'].map(cid),
	gary: ['3C', 'QH', '8D', '5S', '2H'].map(cid),
	pizza: ['4D', '10C', '6H', 'JC', '9S'].map(cid),
};

// ---------------------------------------------------------------- story beats
const tDeal0 = j(5);
const DEAL_ORDER: Pl[] = ['hero', 'pizza', 'boss', 'gary'];
const tDeal = (c: number) => tDeal0 + 0.08 + (c * P) / 2;
const DEAL_FLY = 0.3;
const tPick = j(15);
const tPeek = j(21);
const tGaryBet = j(25);
const tGaryFold = j(27);
const tPizzaBet = j(29);
const tHeroBet = j(31);
const tBossAll = j(33);
const tHeroAll = j(35);
const tPizzaFold = j(37);
const tSlap = j(47);
const tReach = j(49);
const tRaise = j(51);
const tFlick = j(51) + 0.28;
const tLand = DROP;
const tPull = j(56);
const tShades = j(60);
const tCase = j(62);
const tJump = [j(62) + 0.5, j(63) + 0.25, j(64)];
const tLid = j(65);
const tStand = j(66);
const tStreet = j(70);

// ---------------------------------------------------------------- poses
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
const SHUFFLE_A = SIT({lh: [-0.25, 0.3, -1.4], rh: [0.25, 0.3, -1.4], hw: [1, 1, 0], head: [d(-16), 0, 0], torso: [d(-4), 0, 0]});
const SHUFFLE_B = SIT({lh: [-0.1, 0.42, -1.4], rh: [0.12, 0.25, -1.45], hw: [1, 1, 0], head: [d(-14), d(4), 0], torso: [d(-4), 0, 0]});
const DEAL_R = SIT({lh: [-0.15, 0.3, -1.35], rh: [0.5, 0.35, -2.0], hw: [1, 1, 0], head: [d(-8), d(6), 0], torso: [d(-6), d(-6), 0]});
const DEAL_L = SIT({lh: [-0.15, 0.3, -1.35], rh: [-0.3, 0.35, -2.0], hw: [1, 1, 0], head: [d(-8), d(-6), 0], torso: [d(-6), d(6), 0]});
const WAIT = SIT({lh: [-0.4, 0.15, -1.35], rh: [0.4, 0.15, -1.35], hw: [1, 1, 0], head: [d(-6), 0, 0]});
const FAN = (head: V3 = [d(-16), 0, 0]): Partial<Pose> => SIT({rh: [0.25, 0.4, -1.3], lh: [-0.05, 0.42, -1.32], hw: [1, 1, 0], head, torso: [d(-4), 0, 0]});
const FAN_UP = FAN([d(4), 0, 0]);
const FAN_1 = (head: V3 = [d(2), 0, 0]): Partial<Pose> => SIT({rh: [0.3, 0.45, -1.3], hw: [0, 1, 0], la: [d(40), 0, d(6)], le: [d(70), 0, 0], head, torso: [d(-2), 0, 0]});
const BET = SIT({rh: [0.3, 0.45, -1.3], lh: [-0.25, 0.15, -2.3], hw: [1, 1, 0], torso: [d(-12), d(-6), 0], head: [d(-6), 0, 0]});
const FOLD = SIT({rh: [0.2, 0.3, -2.2], hw: [0, 1, 0], torso: [d(-10), 0, 0], head: [d(-10), 0, 0]});
const LEAN_BACK = SIT({torso: [d(10), 0, 0], la: [d(40), 0, d(30)], le: [d(70), 0, 0], ra: [d(40), 0, d(-30)], re: [d(70), 0, 0], head: [d(4), 0, 0]});
const SIT_CROSS = SIT({la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0], head: [d(2), 0, 0]});
const PUSH_ALL = SIT({lh: [-0.55, 0.15, -2.4], rh: [0.55, 0.15, -2.4], hw: [1, 1, 0], torso: [d(-18), 0, 0], head: [d(2), 0, 0]});
const PUSH_ONE = SIT({rh: [0.3, 0.45, -1.3], lh: [-0.4, 0.12, -2.4], hw: [1, 1, 0], torso: [d(-10), d(-8), 0], head: [d(4), 0, 0]});
const SLAP_UP = SIT({rh: [0.3, 1.2, -1.4], lh: [-0.4, 0.15, -1.4], hw: [1, 1, 0], torso: [d(4), 0, 0], head: [d(6), 0, 0]});
const SLAP = SIT({rh: [0.15, 0.1, -2.0], lh: [-0.4, 0.15, -1.4], hw: [1, 1, 0], torso: [d(-14), 0, 0], head: [d(-4), 0, 0]});
const LAUGH_BACK = SIT({torso: [d(14), 0, 0], head: [d(18), 0, 0], la: [d(60), 0, d(-10)], le: [d(60), 0, 0], ra: [d(60), 0, d(10)], re: [d(60), 0, 0]});
const REACH_POT = SIT({lh: [-0.5, 0.15, -2.6], rh: [0.5, 0.15, -2.6], hw: [1, 1, 0], torso: [d(-22), 0, 0], head: [d(4), 0, 0]});
const RAISE = SIT({rh: [0.45, 1.5, -1.2], hw: [0, 1, 0], la: [d(30), 0, d(4)], head: [d(6), 0, 0], torso: [d(2), 0, 0]});
const FLICK = SIT({rh: [0.25, 0.35, -2.1], hw: [0, 1, 0], torso: [d(-8), 0, 0], head: [d(-6), 0, 0]});
const SIT_SHOCK = SIT({la: [d(-30), 0, d(-20)], ra: [d(-30), 0, d(20)], torso: [d(12), 0, 0], head: [d(10), 0, 0]});
const SIT_HEAD = SIT({la: [d(160), 0, d(-30)], le: [d(70), 0, 0], ra: [d(160), 0, d(30)], re: [d(70), 0, 0], torso: [d(6), 0, 0], head: [d(4), 0, 0]});
const SIT_FACEPALM = SIT({rh: [0.1, 1.7, -0.75], hw: [0, 1, 0], torso: [d(-10), 0, 0], head: [d(-14), 0, 0]});
const PULL_A = SIT({lh: [-0.5, 0.12, -2.6], rh: [0.5, 0.12, -2.6], hw: [1, 1, 0], torso: [d(-22), 0, 0], head: [d(-4), 0, 0]});
const PULL_B = SIT({lh: [-0.6, 0.12, -1.5], rh: [0.6, 0.12, -1.5], hw: [1, 1, 0], torso: [d(-4), 0, 0], head: [d(-8), 0, 0]});
const SHADES_ON = SIT({rh: [0.35, 1.65, -0.9], lh: [-0.35, 1.65, -0.9], hw: [1, 1, 0], head: [d(6), 0, 0]});
const REACH_DOWN = SIT({rh: [1.4, -0.9, -0.6], hw: [0, 1, 0], torso: [d(-12), 0, d(-16)], head: [d(-10), d(-25), 0]});
const PACK_A = SIT({lh: [-0.2, 0.2, -1.9], rh: [0.6, 0.2, -1.8], hw: [1, 1, 0], torso: [d(-12), 0, 0], head: [d(-14), 0, 0]});
const PACK_B = SIT({lh: [-0.6, 0.2, -1.9], rh: [0.2, 0.2, -1.6], hw: [1, 1, 0], torso: [d(-12), 0, 0], head: [d(-12), 0, 0]});
const CROSS: Partial<Pose> = {la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]};
const DRINK: Partial<Pose> = {rh: [0.5, 1.15, -0.85], hw: [0, 1, 0], head: [d(-4), 0, 0]};
const HOLD_GLASS: Partial<Pose> = {ra: [d(28), 0, d(-6)], re: [d(62), 0, 0]};
const POLISH_A: Partial<Pose> = {rh: [0.1, 0.0, -1.5], lh: [-0.15, 0.1, -1.5], hw: [1, 1, 0], head: [d(-12), 0, 0]};
const POLISH_B: Partial<Pose> = {rh: [0.3, 0.1, -1.4], lh: [-0.1, 0.0, -1.5], hw: [1, 1, 0], head: [d(-10), d(10), 0]};
const CARRY: Partial<Pose> = {ra: [d(6), 0, d(-12)], re: [d(6), 0, 0], la: [d(4), 0, d(6)]};
const LOOK_BACK: Partial<Pose> = {...CARRY, head: [d(4), d(-10), 0], torso: [0, d(-12), 0]};
const STAND_PROUD: Partial<Pose> = {...CARRY, torso: [d(4), 0, 0], head: [d(8), 0, 0]};
/** while holding cards: small head moves (look at the cards, up at someone, at the pot) */
const fanFidget = (t0: number, t1: number, seed: number, oneHand = false): PoseKey[] => {
	const out: PoseKey[] = [];
	let t = t0 + 0.4 + hash(seed) * 0.5;
	let i = 0;
	while (t < t1 - 0.5) {
		const r = hash(seed * 7 + i);
		const head: V3 = r < 0.35 ? [d(-16), 0, 0] : r < 0.6 ? [d(4), d((hash(i + seed) - 0.5) * 50), 0] : r < 0.8 ? [d(-6), d((hash(i * 3 + seed) - 0.5) * 30), 0] : [d(-20), d(8), d(6)];
		out.push(k(t, oneHand ? FAN_1(head) : FAN(head)));
		t += 0.9 + hash(seed + i * 13) * 0.8;
		i++;
	}
	return out;
};

// ---------------------------------------------------------------- the cast
interface Act extends Actor {
	anims?: AnimKey[];
	ground?: boolean;
	rHand?: (t: number) => React.ReactNode;
}
const HT: Record<string, number> = {bk4: 1.2, principal: 1.05};
const hOf = (a: Act) => (a.size ?? 1) * (HT[a.avatar] ?? 1);
const Held: React.FC<{a: Act; p?: V3; r?: V3; children: React.ReactNode}> = ({a, p = [0, -0.2, 0], r = [-PI / 2, 0, 0], children}) => {
	const h = (AVATARS.get(a.avatar)?.data.height ?? 1) * (a.size ?? 1);
	return (
		<group position={p} rotation={r} scale={1 / (STUD * h)}>
			{children}
		</group>
	);
};
/** a fan of cards standing up out of the fist, faces towards the holder's eyes (like the phone in Grandma's video) */
const FAN_IN_HAND = {p: [-0.3, 0.05, 0] as V3, r: [-PI / 2, 0, PI / 2] as V3};
const fanSpread = (t: number) => 0.35 + 0.65 * sm((t - tPeek - 0.25) / 0.6);
const heldFan = (pl: Pl, tEnd: number) => (t: number) => (t >= tPick && t < tEnd ? <Held a={ROOM[pl]} p={FAN_IN_HAND.p} r={FAN_IN_HAND.r}><Fan cards={HANDS[pl]} spread={pl === 'hero' ? fanSpread(t) : 0.75} s={1.05} /></Held> : null);
const seatPos = (pl: Pl): V3 => [SEAT[pl].x, SEAT_Y, SEAT[pl].z];
const H_STAND: V3 = [0.62, 0, -1.42];
const DOOR_IN: V3 = [0.5, 0, -4.05];

const ROOM: Record<string, Act> = {
	hero: {
		avatar: 'theo', fs: 'hero', start: seatPos('hero'), yaw0: 0, ground: false,
		moves: [mv(tStand, tStand + 0.3, H_STAND), mv(tStand + 0.45, tStreet - 0.05, DOOR_IN)],
		turns: [tn(tStand + 0.3, yawTo(H_STAND, DOOR_IN))],
		keys: [
			k(0, WAIT), k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanFidget(tPick + 0.2, tPeek, 11),
			k(tPeek, FAN([d(-24), 0, 0])), k(tPeek + 1.0, FAN([d(-22), 0, 0])),
			k(j(23), FAN([d(-4), 0, 0])), ...fanFidget(j(23) + 0.2, tHeroBet - 0.3, 12),
			k(tHeroBet, BET, 'pop'), k(tHeroBet + 0.45, FAN_UP), ...fanFidget(tHeroBet + 0.6, tHeroAll - 0.3, 13),
			k(tHeroAll, PUSH_ONE, 'pop'), k(tHeroAll + 0.6, FAN_1()), k(j(37), FAN_1([d(2), d(8), 0])), k(j(39), FAN_1([d(2), 0, 0])),
			k(j(46), FAN_1([d(-2), 0, 0])), k(tSlap + 0.05, FAN_1([d(-14), 0, 0])), k(j(49), FAN_1([d(0), 0, 0])),
			k(tRaise, RAISE, 'pop'), k(tFlick - 0.06, RAISE), k(tFlick, FLICK, 'pop'), k(tFlick + 0.45, SIT({...CROSS, torso: [d(8), 0, 0], head: [d(4), 0, 0]})),
			k(tPull, PULL_A, 'pop'), k(tPull + 0.5, PULL_B), k(tPull + 0.9, LEAN_BACK),
			k(tShades - 0.2, SHADES_ON, 'pop'), k(tShades + 0.15, SIT_CROSS),
			k(tCase - 0.5, REACH_DOWN, 'pop'), k(tCase, PACK_A, 'pop'), k(tJump[1] - 0.1, PACK_B), k(tJump[2] - 0.1, PACK_A), k(tLid - 0.1, SIT({lh: [-0.4, 0.6, -1.7], rh: [0.0, 0.6, -1.7], hw: [1, 1, 0], head: [d(-12), 0, 0]}), 'pop'),
			k(tLid + 0.2, SIT({lh: [-0.4, 0.25, -1.7], rh: [0.0, 0.25, -1.7], hw: [1, 1, 0], head: [d(-10), 0, 0]})),
			k(tStand, 'idle'), k(tStand + 0.3, STAND_PROUD),
		],
		anims: [an(tStand + 0.3, 'idle', 0.3)],
		faces: [f(0, 'neutral'), f(tPeek + 0.9, 'smirk'), f(tPeek + 1.3, 'neutral'), f(tHeroAll, 'neutral'), f(j(41), 'neutral'), f(tSlap + 0.1, 'neutral'), f(j(50), 'smirk'), f(tFlick, 'smirk'), f(tPull, 'happy'), f(tShades, 'cool'), f(tLid, 'coolgrin'), f(tStand, 'cool')],
		rHand: (t) => {
			if (t < tFlick) return heldFan('hero', tFlick)(t);
			if (t >= tStand) return <Held a={ROOM.hero} p={[0, -0.32, 0]} r={[0, PI / 2, 0]}><Briefcase p={[0, -0.24, 0]} r={[PI / 2, 0, 0]} /></Held>;
			return null;
		},
	},
	boss: {
		avatar: 'principal', fs: 'boss', start: seatPos('boss'), yaw0: PI, ground: false,
		keys: [
			k(0, SHUFFLE_A), ...Array.from({length: 7}, (_, i) => k(0.35 + i * 0.36, i % 2 ? SHUFFLE_A : SHUFFLE_B)),
			...Array.from({length: 20}, (_, c) => k(tDeal(c) - 0.06, c % 2 ? DEAL_L : DEAL_R, 'pop')), k(tDeal(19) + 0.3, WAIT),
			k(tPick - 0.2, SIT({rh: [-0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanFidget(tPick + 0.2, tBossAll - 0.3, 21),
			k(tBossAll - 0.25, SIT({rh: [0.1, 0.15, -1.6], hw: [0, 1, 0], head: [d(-6), 0, 0]})), k(tBossAll, PUSH_ALL, 'pop'), k(tBossAll + 0.55, LEAN_BACK),
			k(j(39), SIT({...CROSS, torso: [d(-6), 0, 0], head: [d(-2), 0, 0]})), k(j(43), SIT({...CROSS, torso: [d(-8), 0, 0], head: [d(-4), 0, 0]})),
			k(tSlap - 0.3, SLAP_UP, 'pop'), k(tSlap, SLAP, 'pop'), k(tSlap + 0.35, LAUGH_BACK), k(j(48) + 0.3, LAUGH_BACK),
			k(tReach, REACH_POT, 'pop'), k(tRaise, SIT({...REACH_POT, head: [d(10), 0, 0]})), k(DROP, SIT_SHOCK, 'pop'), k(j(53) + 0.2, SIT_HEAD), k(j(56), SIT_FACEPALM), k(j(60), SIT({torso: [d(-16), 0, 0], head: [d(-24), 0, 0], la: [d(50), 0, 0], ra: [d(50), 0, 0]})),
		],
		anims: [an(tSlap + 0.3, 'laugh', 0.45), an(tReach, 'laugh', 0)],
		faces: [f(0, 'smug'), f(tPick + 0.4, 'smug'), f(tBossAll - 0.2, 'smile'), f(j(39), 'neutral'), f(tSlap - 0.3, 'smug'), f(tSlap + 0.2, 'laugh'), f(tRaise, 'sus'), f(DROP, 'shock'), f(j(56), 'pain')],
		rHand: (t) => heldFan('boss', tBossAll - 0.2)(t),
	},
	gary: {
		avatar: 'gary', fs: 'gary', start: seatPos('gary'), yaw0: -PI / 2, ground: false,
		keys: [
			k(0, WAIT), k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanFidget(tPick + 0.2, tGaryBet - 0.3, 31), k(tGaryBet, BET, 'pop'), k(tGaryBet + 0.5, FAN()),
			k(tGaryFold, FOLD, 'pop'), k(tGaryFold + 0.4, SIT_FACEPALM), k(j(29), LEAN_BACK), k(j(33), SIT({...LEAN_BACK, head: [d(6), d(-30), 0]})), k(j(35), SIT({...LEAN_BACK, head: [d(6), d(30), 0]})),
			k(j(39), SIT({...CROSS, head: [d(2), d(-35), 0]})), k(j(41), SIT({...CROSS, head: [d(2), d(35), 0]})), k(j(45), SIT({...CROSS, head: [d(2), d(-30), 0]})), k(j(47), SIT({...CROSS, head: [d(-6), d(-20), 0]})),
			k(DROP, SIT_HEAD, 'pop'), k(j(56), SIT({...SIT_HEAD, head: [d(4), d(40), 0]})), k(j(58), SIT({...LEAN_BACK, head: [d(4), d(35), 0]})),
		],
		faces: [f(0, 'neutral'), f(tPick + 0.4, 'worried'), f(tGaryFold, 'sad'), f(j(33), 'shock'), f(j(35), 'worried'), f(j(39), 'worried'), f(DROP, 'shock'), f(j(58), 'smile')],
		rHand: (t) => heldFan('gary', tGaryFold + 0.12)(t),
	},
	pizza: {
		avatar: 'pizza_guy', fs: 'pizza', start: seatPos('pizza'), yaw0: PI / 2, ground: false,
		keys: [
			k(0, WAIT), k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanFidget(tPick + 0.2, tPizzaBet - 0.3, 41), k(tPizzaBet, BET, 'pop'), k(tPizzaBet + 0.5, FAN()), ...fanFidget(tPizzaBet + 0.6, tPizzaFold - 0.3, 42),
			k(tPizzaFold, FOLD, 'pop'), k(tPizzaFold + 0.35, SIT({la: [d(150), 0, d(-40)], le: [d(40), 0, 0], ra: [d(150), 0, d(40)], re: [d(40), 0, 0], head: [d(6), 0, 0]})), k(j(39), SIT({...CROSS, head: [d(2), d(30), 0]})),
			k(j(43), SIT({...CROSS, head: [d(2), d(-30), 0]})), k(j(47), SIT({...CROSS, head: [d(-6), d(25), 0]})),
			k(DROP, SIT_SHOCK, 'pop'), k(j(54), SIT({la: [d(110), 0, d(-10)], le: [d(100), 0, 0], ra: [d(110), 0, d(10)], re: [d(100), 0, 0], head: [d(-2), 0, 0]})), k(j(57), SIT({...LEAN_BACK, head: [d(4), d(-35), 0]})),
		],
		faces: [f(0, 'neutral'), f(tPick + 0.4, 'sweat'), f(tPizzaBet + 0.5, 'worried'), f(tPizzaFold, 'sad'), f(j(39), 'worried'), f(DROP, 'shock'), f(j(57), 'laugh')],
		rHand: (t) => heldFan('pizza', tPizzaFold + 0.12)(t),
	},
	guard: {
		avatar: 'bk4', fs: 'guard', start: [-0.95, 0, 2.75], yaw0: PI - 0.25,
		keys: [k(0, CROSS), k(j(24), {...CROSS, head: [d(4), d(-10), 0]}), k(j(39), {...CROSS, head: [d(-4), d(-8), 0]}), k(DROP, 'shock', 'pop'), k(j(55), 'handsOnHead'), k(j(58), 'cross')],
		faces: [f(0, 'neutral'), f(j(47), 'smile'), f(DROP, 'shock')],
	},
	bar: {
		avatar: 'dad', fs: 'bar', start: [-4.12, 0, 1.1], yaw0: PI / 2,
		keys: [...Array.from({length: 40}, (_, i) => k(i * 0.55, i % 2 ? POLISH_A : POLISH_B)).filter((x) => x.t < j(39)), k(j(39), 'idle'), k(DROP, 'shock', 'pop'), k(j(54), 'mouthCover'), k(j(57), 'cheer', 'pop'), k(j(59), 'idle')],
		turns: [tn(j(39), PI / 2 + 0.6)],
		anims: [an(j(57), 'cheer', 0.5), an(j(59), 'idle', 0.3)],
		faces: [f(0, 'smile'), f(j(39), 'sus'), f(DROP, 'shock'), f(j(57), 'happy')],
		rHand: (t) => (t < j(39) ? <Held a={ROOM.bar} p={[0, -0.2, 0]} r={[0, 0, 0]}><mesh material={mat('glass', () => new THREE.MeshStandardMaterial({color: '#d8eef6', roughness: 0.05, transparent: true, opacity: 0.6}))}><cylinderGeometry args={[0.07, 0.06, 0.16, 14]} /></mesh></Held> : null),
	},
	fan: {
		avatar: 'jax', fs: 'crowd', start: [-2.75, 0, -1.95], yaw0: yawTo([-2.75, 0, -1.95], [0, 0, 0]),
		keys: [k(0, HOLD_GLASS), k(1.6, DRINK), k(2.0, HOLD_GLASS), k(j(33), 'shock', 'pop'), k(j(34), HOLD_GLASS), k(j(43), {...HOLD_GLASS, head: [d(-6), d(-10), 0]}), k(j(46), DRINK), k(j(46) + 0.4, HOLD_GLASS), k(DROP, 'handsOnHead', 'pop'), k(j(56), 'cheer', 'pop'), k(j(58), HOLD_GLASS)],
		anims: [an(j(56), 'cheer', 0.5), an(j(58), 'idle', 0.3)],
		faces: [f(0, 'smile'), f(j(33), 'shock'), f(j(34), 'sus'), f(DROP, 'shock'), f(j(56), 'joy')],
		rHand: (t) => (t < DROP || t > j(58) ? <Held a={ROOM.fan} p={[0, -0.2, 0]} r={[0, 0, 0]}><mesh material={std('#c8902a', 0.15)}><cylinderGeometry args={[0.06, 0.05, 0.14, 14]} /></mesh></Held> : null),
	},
};
// LIFE: the waiting players and the watchers keep moving
const CALM: LifeAct[] = STAND.filter((x) => typeof x.pose !== 'string' || ['chinScratch', 'cross', 'hipsIK', 'talkR'].includes(x.pose)).map((x) => ({...x, face: undefined}));
for (const id of ['gary', 'pizza', 'hero'] as const) ROOM[id] = addLife(ROOM[id], END, {mode: 'sit', pool: SITTING.slice(1, 5).map((x) => ({...x, face: undefined})), seed: `c.${id}`, only: [[0, tDeal0 + 0.3]]});
ROOM.fan = addLife(ROOM.fan, END, {mode: 'stand', pool: CALM, seed: 'c.fan', only: [[2.4, j(32)], [j(59), END]]});
ROOM.guard = addLife(ROOM.guard, END, {mode: 'stand', pool: CALM.filter((x) => x.pose === 'cross' || x.pose === 'hipsIK'), seed: 'c.guard', only: [[0, j(23)], [j(26), j(38)], [j(59), END]]});

// the street at night: walking home with the briefcase (the Parkers' house = his home)
const W0: V3 = [4.4, 0.12, -3.2];
const W1: V3 = [4.4, 0.12, SAM_Z];
const W2: V3 = [8.85, 0.1, SAM_Z];
const W3: V3 = [10.1, 0.36, SAM_Z];
const tTurnPath = j(81);
const tAtDoor = j(87) - 0.1;
const tLook = j(88);
const tIn = j(90);
const STREET: Record<string, Act> = {
	hero: {
		avatar: 'theo', fs: 'hero', start: W0, yaw0: 0, vis: [[0, tIn + 0.75]],
		moves: [mv(tStreet, tTurnPath, W1), mv(tTurnPath + 0.15, tAtDoor, W2), mv(tIn, tIn + 0.7, W3)],
		turns: [tn(tTurnPath, PI / 2), tn(tLook, -PI / 2 + 0.5), tn(tIn - 0.15, PI / 2)],
		keys: [k(0, CARRY), k(tAtDoor, STAND_PROUD), k(tLook - 0.1, LOOK_BACK, 'pop'), k(tLook + 0.2, {...CARRY, head: [d(8), d(-6), 0], la: [d(160), 0, d(-20)], le: [d(10), 0, 0]}, 'pop'), k(tIn - 0.2, CARRY)],
		anims: [an(tLook, 'idle', 0.3)],
		faces: [f(0, 'cool'), f(tLook, 'coolgrin')],
		rHand: () => <Held a={STREET.hero} p={[0, -0.32, 0]} r={[0, PI / 2, 0]}><Briefcase p={[0, -0.24, 0]} r={[PI / 2, 0, 0]} /></Held>,
	},
	n1: {
		avatar: 'nora', fs: 'crowd', start: [-4.35, 0.12, 4.2], yaw0: PI / 2 + 0.6,
		keys: [k(0, 'talkR'), k(j(80), {head: [d(4), d(-20), 0]}, 'pop'), k(j(82), 'mouthCover'), k(j(85), 'talkR')],
		turns: [tn(j(79.5), yawTo([-4.35, 0, 4.2], [4.4, 0, 2]))],
		faces: [f(0, 'happy'), f(j(80), 'shock'), f(j(85), 'smile')],
	},
	n2: {
		avatar: 'tess', fs: 'crowd', start: [-4.35, 0.12, 5.2], yaw0: PI / 2 - 0.6 + PI / 2,
		keys: [k(0, 'cross'), k(j(80) + 0.2, {head: [d(4), d(20), 0]}, 'pop'), k(j(82), 'point'), k(j(84), 'cross')],
		turns: [tn(j(79.7), yawTo([-4.35, 0, 5.2], [4.4, 0, 3]))],
		faces: [f(0, 'laugh'), f(j(80), 'shock'), f(j(84), 'sus')],
	},
};
STREET.n1 = addLife(STREET.n1, END, {mode: 'stand', pool: STAND, seed: 's.n1', only: [[0, j(79)], [j(86), END]]});
STREET.n2 = addLife(STREET.n2, END, {mode: 'stand', pool: STAND, seed: 's.n2', only: [[0, j(79)], [j(86), END]]});

const ALL = {ROOM, STREET};
type Place = keyof typeof ALL;
const NF = CARDS_FRAMES + 2;
const fr = (t: number) => Math.max(0, Math.min(NF - 1, Math.round(t * FPS)));
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
}
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const stateOf = (a: Act, t: number) => actorState(a, t);
const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	const blink = (t + ((a.start[0] * 3.7 + a.start[2]) % 3)) % 3.6 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy');
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};
const headOf = (place: Place, id: string, t: number, up = 0): V3 => {
	const a = ALL[place][id];
	const s = stateOf(a, t);
	const Pz = POSES[place][id][fr(t)];
	const h = STUD * hOf(a);
	return [s.pos[0], s.pos[1] + h * (4.5 + Pz.rootY) + up, s.pos[2]];
};
const fwdOf = (a: Act, t: number, fwd: number, side: number, y: number): V3 => {
	const s = stateOf(a, t);
	const fx = Math.sin(s.yaw);
	const fz = Math.cos(s.yaw);
	return [s.pos[0] + fx * fwd - fz * side, s.pos[1] + y, s.pos[2] + fz * fwd + fx * side];
};
const Cast: React.FC<{place: Place; t: number; hide?: string[]}> = ({place, t, hide}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			const st = stateOf(a, t);
			if (!st.visible || hide?.includes(id)) return null;
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={POSES[place][id][fr(t)]}
					anim={animAt(a.anims, t, st.walking, st.walkT, st.run, st.walkT)}
					face={faceFor(a, st.face, t)}
					size={a.size}
					ground={a.ground}
					rHand={a.rHand?.(t)}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- cards + money on the table
const arc = (a: V3, c: V3, u: number, hgt: number): V3 => {
	const p = lerpV(a, c, u);
	return [p[0], p[1] + Math.sin(PI * u) * hgt, p[2]];
};
const yawOf = (pl: Pl) => SEAT[pl].yaw;
/** slot k (0..4) of a player's face-down cards */
const slotPos = (pl: Pl, i: number): V3 => spot(pl, CARDS_FWD, (i - 2) * 0.1, FELT_Y + 0.003 + i * 0.0015);
const DEALER_HAND = (): V3 => spot('boss', 0.42, 0.02, 0.92);
/** where the folded hands land (face down, pushed forward) */
const MUCK = (pl: Pl): V3 => spot(pl, 0.78, 0.12, FELT_Y + 0.004);
/** face-up hands: fanned flat, tops pointing to the owner so the others can read them */
const laidPos = (pl: Pl, i: number): V3 => spot(pl, CARDS_FWD, (2 - i) * 0.13, FELT_Y + 0.003 + i * 0.002);
const LaidHand: React.FC<{pl: Pl; cards: CardId[]; u?: number}> = ({pl, cards}) => (
	<>
		{cards.map((c, i) => (
			<Card key={i} id={c} p={laidPos(pl, i)} r={[0, yawOf(pl) + (2 - i) * 0.08, 0]} />
		))}
	</>
);
const DownPile: React.FC<{p: V3; yaw: number; n?: number}> = ({p, yaw, n = 5}) => (
	<>
		{Array.from({length: n}, (_, i) => (
			<Card key={i} id={cid('AS')} p={[p[0] + Math.sin(i * 2.3) * 0.012, p[1] + i * 0.004, p[2] + Math.cos(i * 1.9) * 0.012]} r={[PI, yaw + (i - 2) * 0.09, 0]} />
		))}
	</>
);
// money: every player starts with a stack of 10 bundles at his left; bets fly into the pot pile in the middle
interface Item {
	home: V3;
	yaw: number;
	tBet: number;
	pot: V3;
	potYaw: number;
	slide: boolean;
	grp: number;
}
const ITEMS: Item[] = [];
const BETS: Record<Pl, number[]> = {
	gary: [tGaryBet, tGaryBet + 0.27],
	pizza: [tPizzaBet, tPizzaBet + 0.27],
	hero: [tHeroBet, tHeroBet + 0.27, ...Array(4).fill(tHeroAll + 0.05)],
	boss: Array(6).fill(tBossAll + 0.05),
};
let potN = 0;
for (const pl of ['gary', 'pizza', 'hero', 'boss'] as Pl[]) {
	for (let i = 0; i < 6; i++) {
		const col = i % 2;
		const lev = Math.floor(i / 2);
		const home = spot(pl, 0.36 + col * 0.15, -0.5, FELT_Y + BUNDLE[1] / 2 + lev * (BUNDLE[1] + 0.003));
		const level = 5 - i;
		const tBet = BETS[pl][level] ?? 99;
		const all = pl === 'boss' || (pl === 'hero' && level >= 2);
		let pot: V3 = [0, 0, 0];
		let potYaw = 0;
		if (tBet < 99 && all) {
			// the whole stack slides in as a block, keeping its shape
			const off = pl === 'boss' ? [0, 0.27] : [0, -0.27];
			const base = spot(pl, 0.36 + 0.075, -0.5, 0);
			pot = [home[0] - base[0] + off[0], home[1], home[2] - base[2] + off[1]];
			potYaw = yawOf(pl);
		} else if (tBet < 99) {
			const n = potN++;
			pot = [((n % 3) - 1) * 0.12 + 0.02, FELT_Y + BUNDLE[1] / 2 + Math.floor(n / 3) * (BUNDLE[1] + 0.003), ((n * 7) % 5 - 2) * 0.03];
			potYaw = hash(n) * 1.2 - 0.6 + (n % 2 ? PI / 2 : 0);
		}
		ITEMS.push({home, yaw: yawOf(pl), tBet, pot, potYaw, slide: all, grp: ITEMS.length % 3});
	}
}
const CASE_P: V3 = [-0.36, FELT_Y + CASE[1] / 2, -0.2];
const CASE_FROM: V3 = [-0.65, 0.12, -1.35];
const pulled = (p: V3): V3 => [p[0] * 0.55 + 0.5, p[1], p[2] * 0.55 - 0.32];
const itemAt = (it: Item, t: number): {p: V3; yaw: number} | null => {
	if (t < it.tBet) return {p: it.home, yaw: it.yaw};
	const u = (t - it.tBet) / (it.slide ? 0.45 : 0.38);
	if (u < 1) return {p: it.slide ? lerpV(it.home, it.pot, sm(u)) : arc(it.home, it.pot, sm(u), 0.25), yaw: it.yaw + (it.potYaw - it.yaw) * sm(u)};
	if (it.tBet > 90) return null;
	const pu = (t - tPull - 0.1) / 0.5;
	const pp = pu <= 0 ? it.pot : lerpV(it.pot, pulled(it.pot), sm(pu));
	const tj = tJump[it.grp] + (hash(it.home[0] * 9 + it.home[2] * 5 + it.home[1]) - 0.5) * 0.12;
	if (t < tj) return {p: pp, yaw: it.potYaw};
	const cu = (t - tj) / 0.32;
	if (cu >= 1) return null;
	return {p: arc(pp, [CASE_P[0], CASE_P[1] - 0.02, CASE_P[2]], sm(cu), 0.35), yaw: it.potYaw + cu * 3};
};
// money rain after the win (never closer than 1.1 m to the lens)
const RAIN = Array.from({length: 90}, (_, i) => {
	const a = hash(i * 3.3) * 2 * PI;
	const r = 0.2 + Math.sqrt(hash(i * 1.7)) * 2.3;
	return {x: Math.cos(a) * r, z: Math.sin(a) * r, t0: tPull + 0.1 + hash(i * 5.1) * 3.2, sp: 0.9 + hash(i * 2.9) * 0.6, ph: hash(i) * 6};
});
const rainAt = (b: (typeof RAIN)[number], t: number): {p: V3; r: V3} | null => {
	const u = t - b.t0;
	if (u < 0) return null;
	const floorY = Math.hypot(b.x, b.z) < 0.98 ? FELT_Y + 0.004 : 0.012;
	const y = Math.max(floorY, 3.25 - u * b.sp);
	const landed = y <= floorY;
	const wob = landed ? 0 : Math.sin(u * 5 + b.ph) * 0.15;
	return {p: [b.x + wob, y, b.z + (landed ? 0 : Math.cos(u * 4 + b.ph) * 0.1)], r: landed ? [-PI / 2, 0, b.ph] : [-PI / 2 + Math.sin(u * 6 + b.ph) * 0.8, u * 2 + b.ph, Math.cos(u * 5) * 0.5]};
};
const TableStuff: React.FC<{t: number; cam: CamPose}> = ({t, cam}) => {
	const out: React.ReactNode[] = [];
	// the deck in the boss's hands while shuffling / dealing
	if (t < tDeal(19)) {
		const left = 20 - DEAL_ORDER.length * 0 - Math.max(0, Math.min(20, Math.floor((t - tDeal0 - 0.08) / (P / 2)) + 1));
		const dp = t < tDeal0 ? spot('boss', 0.4, 0, FELT_Y + 0.003) : spot('boss', 0.4, 0.05, FELT_Y + 0.003);
		out.push(<DownPile key="deck" p={dp} yaw={PI + (t < tDeal0 ? Math.sin(t * 9) * 0.15 : 0)} n={Math.max(1, Math.ceil(left / 3))} />);
	}
	// dealt cards: flying, then face down at each seat until picked up
	if (t < tPick) {
		for (let c = 0; c < 20; c++) {
			const pl = DEAL_ORDER[c % 4];
			const i = Math.floor(c / 4);
			const t0 = tDeal(c);
			if (t < t0) continue;
			const u = (t - t0) / DEAL_FLY;
			const to = slotPos(pl, i);
			const yaw = yawOf(pl) + (i - 2) * 0.06;
			if (u < 1) {
				const from = DEALER_HAND();
				out.push(<Card key={`d${c}`} id={HANDS[pl][i]} p={arc(from, to, sm(u), 0.12)} r={[PI, yaw + (1 - u) * 5, 0]} />);
			} else out.push(<Card key={`d${c}`} id={HANDS[pl][i]} p={to} r={[PI, yaw, 0]} />);
		}
	}
	// folded hands
	for (const [pl, tf] of [['gary', tGaryFold], ['pizza', tPizzaFold]] as [Pl, number][]) {
		if (t < tf + 0.1) continue;
		const u = cl((t - tf - 0.1) / 0.3);
		const from = spot(pl, 0.4, 0.1, 1.0);
		out.push(<DownPile key={`m${pl}`} p={u < 1 ? arc(from, MUCK(pl), u, 0.1) : MUCK(pl)} yaw={yawOf(pl) + 0.4 + (1 - u) * 3} />);
	}
	// the boss's cards: put down for the all-in, slapped face up on j47
	if (t >= tBossAll - 0.2 && t < tSlap) out.push(<DownPile key="bd" p={spot('boss', CARDS_FWD - 0.05, 0.1, FELT_Y + 0.004)} yaw={PI + 0.2} />);
	if (t >= tSlap) {
		const u = cl((t - tSlap) / 0.12);
		out.push(
			<group key="bk" position={[0, (1 - u) * 0.15, 0]}>
				<LaidHand pl="boss" cards={HANDS.boss} />
			</group>,
		);
	}
	// the hero's flick: five cards spin up out of his hand and land face up in a row - FOUR ACES
	if (t >= tFlick) {
		const from = fwdOf(ROOM.hero, tFlick, 0.55, 0.05, 0.62);
		HANDS.hero.forEach((c, i) => {
			const dt = tLand - tFlick;
			const t0 = tFlick + i * 0.02;
			const u = cl((t - t0) / (dt - i * 0.02));
			const to = laidPos('hero', i);
			const yaw = yawOf('hero') + (2 - i) * 0.08;
			if (u < 1) out.push(<Card key={`h${i}`} id={c} p={arc(from, to, u, 0.55 + i * 0.03)} r={[(1 - u) * (PI * 3 + i * 0.4), yaw + (1 - u) * (i - 2) * 1.5, 0]} />);
			else out.push(<Card key={`h${i}`} id={c} p={to} r={[0, yaw, 0]} />);
		});
	}
	// money
	ITEMS.forEach((it, i) => {
		const s = itemAt(it, t);
		if (s) out.push(<Bundle key={`b${i}`} p={s.p} yaw={s.yaw} />);
	});
	(['hero', 'gary', 'boss', 'pizza'] as Pl[]).forEach((pl, i) => {
		out.push(<Chips key={`c${pl}`} p={spot(pl, 0.38, 0.4)} n={6 + i} col={['#c41e2a', '#2a5aa8', '#f0c020', '#1a1a1a'][i]} />);
		out.push(<Chips key={`c2${pl}`} p={spot(pl, 0.5, 0.33)} n={4 + i} col={['#2a5aa8', '#c41e2a', '#1a1a1a', '#f0c020'][i]} />);
	});
	// drinks, cigarettes, a cigarette case by the boss (real models)
	(['hero', 'gary', 'boss', 'pizza'] as Pl[]).forEach((pl, i) => out.push(<Whisky key={`w${pl}`} p={spot(pl, 0.25, 0.27)} level={[0.35, 0.7, 0.55, 0.8][i]} />));
	out.push(<RealProp key="ccase" id="cigarette_case" p={spot('boss', 0.24, -0.12)} yaw={PI + 0.3} s={1.5} />);
	out.push(<RealProp key="cpack" id="cigarette_pack" p={spot('gary', 0.26, -0.15)} yaw={-PI / 2 + 0.5} s={1.7} r={[-PI / 2, -PI / 2 + 0.5, 0]} />);
	out.push(<RealProp key="cpack2" id="cigarette_pack" p={spot('pizza', 0.24, -0.16)} s={1.7} r={[-PI / 2, PI / 2 - 0.3, 0]} />);
	// the briefcase: up from the floor onto the table, cash jumps in, lid shuts
	if (t >= tCase - 0.3 && t < tStand) {
		const u = cl((t - tCase + 0.3) / 0.3);
		const p = arc(CASE_FROM, CASE_P, sm(u), 0.3);
		const lid = t < tLid ? sm((t - tCase) / 0.25) : 1 - sm((t - tLid) / 0.15);
		out.push(<Briefcase key="case" p={p} yaw={PI} lid={lid} />);
	}
	// money rain
	if (t > tPull) {
		RAIN.forEach((b, i) => {
			const s = rainAt(b, t);
			if (!s) return;
			if (Math.hypot(s.p[0] - cam.pos[0], s.p[1] - cam.pos[1], s.p[2] - cam.pos[2]) < 1.1) return;
			out.push(<Bill key={`r${i}`} p={s.p} r={s.r} />);
		});
	}
	return <>{out}</>;
};

// ---------------------------------------------------------------- places
const Post: React.FC<{dim?: boolean}> = ({dim}) => (
	<EffectComposer multisampling={4}>
		<Bloom intensity={dim ? 0.6 : 0.55} luminanceThreshold={dim ? 0.92 : 0.8} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={0.18} />
		<Vignette offset={0.3} darkness={dim ? 0.5 : 0.42} />
		<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
	</EffectComposer>
);
const RoomLights: React.FC<{t: number}> = ({t}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = React.useMemo(() => {
		const o = new THREE.Object3D();
		o.position.set(0, 0, 0);
		o.updateMatrixWorld();
		return o;
	}, []);
	const flash = t >= DROP && t < DROP + 0.5 ? 1 - (t - DROP) / 0.5 : 0;
	return (
		<>
			<color attach="background" args={['#120c08']} />
			<primitive object={target} />
			<hemisphereLight args={['#ffd9b0', '#3a2414', 0.95]} />
			<ambientLight intensity={0.45} color="#ffcf9a" />
			<spotLight position={[0, LAMP_Y, 0]} target={target} angle={1.0} penumbra={0.55} intensity={9 + flash * 16} decay={2} distance={0} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4} />
			<pointLight position={[0, 2.6, 2.2]} intensity={2.2} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[0, 2.6, -2.2]} intensity={2.2} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[-3.6, 2.4, 1.3]} intensity={2.5} distance={4} decay={1.6} color="#ff6a5a" />
			<pointLight position={[3.0, 2.2, 0]} intensity={1.6} distance={6} decay={1.6} color="#ffc890" />
			{([[4.2, 2.2, 0], [-1.0, 2.2, -4.2], [2.4, 2.2, -4.2], [1.0, 2.2, 4.2], [-4.2, 2.2, -2.0]] as V3[]).map((q, i) => (
				<pointLight key={i} position={q} intensity={1.8} distance={5} decay={1.6} color="#ffb870" />
			))}
		</>
	);
};
const SKIN = '#e8b07a';
const SLEEVE = '#2f9a3e';
/** first person: the hero's own Roblox hands holding his cards, fixed in front of the lens */
const PovHands: React.FC<{t: number; cam: CamPose; low?: boolean}> = ({t, cam, low}) => {
	const q = React.useMemo(() => {
		const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
		return new THREE.Quaternion().setFromRotationMatrix(m);
	}, [cam.pos[0], cam.pos[1], cam.pos[2], cam.look[0], cam.look[1], cam.look[2]]);
	const bob = Math.sin(t * 2.1) * 0.004;
	const fp: V3 = low ? [0.07, -0.25 + bob, -0.5] : [0.03, -0.17 + bob, -0.46];
	return (
		<group position={cam.pos} quaternion={q}>
			<group position={fp} rotation={[low ? -0.5 : -0.3, 0.05, -0.12]}>
				<Fan cards={HANDS.hero} spread={fanSpread(t)} s={0.62} />
				{/* right hand holding the bottom of the fan, sleeve going back out of the frame */}
				<B p={[0.03, 0.0, -0.02]} s={[0.085, 0.085, 0.085]} m={std(SKIN, 0.7)} round={0.012} />
				<B p={[0.08, -0.12, 0.12]} s={[0.1, 0.1, 0.3]} r={[0.6, 0.3, 0]} m={std(SLEEVE, 0.85)} round={0.015} />
				{/* left thumb pushing the cards open */}
				<B p={[-0.1, 0.05, -0.015]} s={[0.075, 0.075, 0.075]} m={std(SKIN, 0.7)} round={0.012} />
				<B p={[-0.16, -0.08, 0.12]} s={[0.09, 0.09, 0.3]} r={[0.6, -0.4, 0]} m={std(SLEEVE, 0.85)} round={0.015} />
			</group>
		</group>
	);
};
const Room: React.FC<{t: number; cam: CamPose; hide?: string[]; pov?: 'fan' | 'low'}> = ({t, cam, hide, pov}) => {
	const door = sm((t - (tStreet - 1.0)) / 0.5);
	return (
		<>
			<RoomLights t={t} />
			<CardRoom t={t} door={door} />
			<PokerTable />
			{(Object.keys(SEAT) as Pl[]).map((pl) => {
				const s = SEAT[pl];
				return <SeatChair key={pl} p={[s.x - Math.sin(s.yaw) * 0.06, 0, s.z - Math.cos(s.yaw) * 0.06]} yaw={s.yaw} boss={pl === 'boss'} />;
			})}
			<TableStuff t={t} cam={cam} />
			<Cast place="ROOM" t={t} hide={hide} />
			{pov && <PovHands t={t} cam={cam} low={pov === 'low'} />}
			<Post dim />
		</>
	);
};
const Street: React.FC<{t: number; focus: V3}> = ({t, focus}) => {
	const door = t < tAtDoor - 0.3 ? 0 : t < tIn + 0.9 ? sm((t - tAtDoor + 0.3) / 0.5) : 1 - sm((t - tIn - 0.9) / 0.4);
	const h = stateOf(STREET.hero, t).pos;
	return (
		<>
			<TodLights tod={2} focus={focus} area={14} />
			<LakeStreet t={t} night={1} samDoor={door} />
			{/* cover the town sign of the other story */}
			<group position={[-6.3, 0, -3.8]} rotation={[0, PI / 2, 0]}>
				<mesh position={[0, 1.55, 0.1]} material={mat('wsign2', () => new THREE.MeshStandardMaterial({map: signTex('wsign2', ['WILLOW LAKE', 'drive slow'], '#2f6b4a', '#fff6d8')}))}>
					<planeGeometry args={[2.6, 1.3]} />
				</mesh>
			</group>
			<pointLight position={[h[0] - 1.6, 2.2, h[2] + 1.6]} intensity={9} distance={8} decay={1.5} color="#d8e0ff" />
			<pointLight position={[h[0] - 2.2, 1.6, h[2] - 0.5]} intensity={5} distance={7} decay={1.5} color="#ffd8a8" />
			<Cast place="STREET" t={t} />
			<Post />
		</>
	);
};

// ---------------------------------------------------------------- camera
// rules (docs/VIDEO_GUIDE.md): orbits for the table, people at 2.6-3.5 m with a narrow fov for close faces,
// chase() for the walk, cameras between the seats (never behind someone's head), first-person shots from the hero.
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const RH = (id: string, t: number, up = 0) => headOf('ROOM', id, t, up);
const C0: V3 = [0, 0.9, 0];
const SHAKES: [number, number, number][] = [
	[DROP, DROP + 0.55, 0.06],
	[tSlap, tSlap + 0.3, 0.03],
	[tBossAll + 0.1, tBossAll + 0.4, 0.015],
];
const DR = (cam: CamFn) => (t: number): CamPose => {
	const p = cam(t);
	let s = 0;
	for (const [a, c, m] of SHAKES) if (t >= a && t < c) s = Math.max(s, m * (1 - (t - a) / (c - a)));
	if (!s) return p;
	const ox = Math.sin(t * 91) * s;
	const oy = Math.cos(t * 77) * s;
	return {...p, pos: [p.pos[0] + ox, p.pos[1] + oy, p.pos[2]], look: [p.look[0] + ox * 0.6, p.look[1] + oy * 0.6, p.look[2]]};
};
/** first person: the camera in front of the hero's eyes */
const pov = (look: (t: number) => V3, fov = 58, push = 0): CamFn => (t) => {
	const hd = RH('hero', t, 0.06);
	const lk = look(t);
	const dx = lk[0] - hd[0];
	const dz = lk[2] - hd[2];
	const L = Math.hypot(dx, dz) || 1;
	const fwd = 0.08 + push * cl((t - tPeek) / 2);
	return {pos: [hd[0] + (dx / L) * fwd, hd[1], hd[2] + (dz / L) * fwd], look: lk, fov};
};
// 1. intro: crane down out of the dark onto the table under the lamp
const CAM_1 = drone([st(0, [-1.2, 1.1, 0.9], (3 * PI) / 4 - 0.15, 14, 4.6, {fov: 56}), st(0.25, [0, 1.0, 0], PI / 4, 26, 3.6, {fly: 2.4, fov: 50, dir: -1, lift: 0.4})]);
// 2. the deal: one full 360 round the table
const CAM_2 = orbit({target: C0, t0: tDeal0, dur: tPick - tDeal0, yaw0: PI / 4, turns: 1, dir: 1, pitch: 38, dist: 3.5, fov: 50, ease: 0.25});
// 3. everybody looks at his cards
const CAM_3 = drone([
	st(tPick, [0, 1.0, 0], (3 * PI) / 4, 26, 3.6, {fov: 50, drift: 3}),
	st(j(17), RH('boss', j(17) + 0.3, -0.15), PI - 0.5, 18, 3.0, {cut: true, fov: 40, creep: 0.15}),
	st(j(19), RH('gary', j(19) + 0.3, -0.15), -PI / 2 - 0.4, 34, 3.0, {cut: true, fov: 42, creep: 0.15}),
]);
// 4. POV: the hero peeks at his cards ... four aces
const CAM_4 = pov((t) => lerpV(spot('hero', 0.55, 0, FELT_Y), RH('boss', t, -0.3), 0.25), 56, 0.04);
const CAM_5 = drone([
	st(j(23), RH('hero', j(23) + 0.3, -0.12), 0.55, 18, 3.0, {fov: 40, creep: 0.15}),
	st(j(24), RH('guard', j(24) + 0.3, -0.15), PI - 1.0, 12, 2.9, {cut: true, fov: 44}),
]);
// 5. the bets: each player in turn, the cash flying in
const midP = (a: V3, c: V3, up = 0): V3 => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + up, (a[2] + c[2]) / 2];
const CAM_6 = drone([
	st(tGaryBet, midP(RH('gary', tGaryBet), C0, -0.2), -PI / 2 - 0.75, 30, 3.0, {fov: 44, creep: 0.12}),
	st(tGaryFold, RH('gary', tGaryFold + 0.4, -0.15), -PI / 2 - 0.4, 34, 3.0, {cut: true, fov: 42}),
	st(tPizzaBet, midP(RH('pizza', tPizzaBet), C0, -0.2), PI / 2 + 0.75, 30, 3.0, {cut: true, fov: 44}),
	st(tHeroBet, midP(RH('hero', tHeroBet), C0, -0.2), 0.75, 30, 3.0, {cut: true, fov: 44}),
]);
// 6. ALL IN (the boss), all in (the hero, one hand), the pizza guy is out
const CAM_7 = drone([
	st(tBossAll, midP(RH('boss', tBossAll), C0, -0.25), PI - 0.62, 26, 3.1, {fov: 46, creep: 0.15}),
	st(tHeroAll, midP(RH('hero', tHeroAll), C0, -0.25), 0.62, 26, 3.1, {cut: true, fov: 46, creep: 0.15}),
	st(tPizzaFold, RH('pizza', tPizzaFold + 0.3, -0.15), PI / 2 + 0.4, 34, 3.0, {cut: true, fov: 44}),
]);
// 7. the stare-down (quiet part): tight faces, POV across the table, a swing from one to the other
const CAM_8 = drone([
	st(j(39), RH('boss', j(39) + 0.3, -0.12), PI - 0.32, 12, 3.4, {fov: 42, creep: 0.2, drift: 0.5}),
	st(j(41), RH('hero', j(41) + 0.3, -0.12), 0.32, 12, 3.4, {cut: true, fov: 42, creep: 0.2, drift: 0.5}),
]);
const CAM_9 = pov((t) => RH('boss', t, -0.12), 34);
const CAM_10 = drone([
	st(j(45), RH('boss', j(45) + 0.3, -0.1), PI - 0.45, 14, 3.1, {fov: 36}),
	st(j(46), RH('hero', j(46) + 0.3, -0.1), 0.45, 14, 3.1, {fly: 0.55, dir: -1, lift: 1.0}),
]);
// 8. four kings slapped down (from above the hero's shoulder), the boss laughs and reaches for the pot; the hero smirks
const CAM_11 = drone([
	st(tSlap, spot('boss', CARDS_FWD, 0, FELT_Y + 0.1), PI, 40, 2.6, {fov: 46, creep: 0.2}),
	st(j(48), midP(RH('boss', j(48)), C0, 0), PI - 0.5, 20, 3.1, {cut: true, fov: 40, creep: 0.2}),
	st(tRaise, RH('hero', tRaise + 0.2, -0.05), 0.4, 10, 3.0, {cut: true, fov: 42, creep: 0.3}),
]);
// 9. DROP: the aces land (from above the boss's side, the hero behind his cards), the faces
const CAM_12 = drone([
	st(DROP, spot('hero', CARDS_FWD, 0, FELT_Y + 0.15), 0.1, 38, 2.7, {fov: 50, creep: 0.25}),
	st(j(53), RH('boss', j(53) + 0.3, -0.1), PI - 0.4, 14, 3.0, {cut: true, fov: 40}),
	st(j(54), RH('gary', j(54) + 0.3, -0.15), -PI / 2 - 0.4, 34, 3.0, {cut: true, fov: 42}),
	st(j(55), midP(RH('pizza', j(55)), RH('guard', j(55)), -0.2), PI / 2 + 0.95, 14, 3.4, {cut: true, fov: 44}),
]);
// 10. the hero pulls the pot, money rains: a swing round the table; shades on
const CAM_13 = seq([
	[tPull, orbit({target: (t) => lerpV([0, 0.95, -0.3], RH('hero', t, -0.3), 0.4), t0: tPull, dur: tShades - tPull, yaw0: 0.9, turns: 0.32, dir: -1, pitch: 36, dist: 3.3, fov: 46, ease: 0.2})],
	[tShades, drone([st(tShades, RH('hero', tShades + 0.3, -0.1), 0.35, 10, 3.0, {fov: 40, creep: 0.2})])],
]);
// 11. the case
const CAM_14 = drone([st(tCase, [CASE_P[0] + 0.1, 0.95, CASE_P[2] - 0.05], 0.85, 36, 2.7, {fov: 46, creep: 0.2, drift: 3})]);
// 12. he stands up and walks to the door (side view, locked to him)
const CAM_15 = chase({target: (t) => {
	const s = stateOf(ROOM.hero, t).pos;
	return [s[0], 1.05, Math.max(-2.9, s[2])];
}, yaw: PI / 2 + 0.55, pitch: 8, dist: 2.7, fov: 50, smooth: 0.4});
// 13. outside at night: in front of him, then a full 360 round him, then the door
const heroSt = (t: number): V3 => {
	const p = stateOf(STREET.hero, t).pos;
	return [p[0], p[1] + 1.05, p[2]];
};
const CAM_16 = chase({target: heroSt, yaw: 0.35, pitch: 8, dist: 3.3, fov: 46, smooth: 0.4});
const CAM_17 = orbit({target: heroSt, t0: j(78), dur: tTurnPath - j(78), yaw0: 0.35, turns: 1, dir: -1, pitch: 12, dist: 3.3, fov: 46, ease: 0.15});
const CAM_18 = seq([[tTurnPath, chase({target: heroSt, yaw: -PI / 2 + 0.95, pitch: 9, dist: 3.6, fov: 48, smooth: 0.5})], [tLook - 0.15, drone([
	st(tLook - 0.15, headOf('STREET', 'hero', tLook + 0.3, -0.35), -PI / 2 + 0.25, 6, 3.2, {fov: 44, creep: 0.2}),
	st(tIn + 0.2, [9.4, 1.2, SAM_Z], -PI / 2 + 0.3, 8, 4.4, {cut: true, fov: 44, creep: 0.1}),
])]]);

const SC = (from: number, fn: (t: number) => React.ReactNode) => (c: {f: number}) => fn(from + c.f / FPS);
const shot = (from: number, cam: CamFn, scene: (t: number) => React.ReactNode, o: Partial<Shot> = {}): Shot => ({at: from, fade: 0, cam: [], pose: DR(cam), scene: SC(from, scene), ...o});
const roomShot = (from: number, cam: CamFn, o: Partial<Shot> = {}, hide?: string[], pv?: 'fan' | 'low') => shot(from, cam, (t) => <Room t={t} cam={DR(cam)(t)} hide={hide} pov={pv} />, o);
const streetShot = (from: number, cam: CamFn, focus: V3, o: Partial<Shot> = {}) => shot(from, cam, (t) => <Street t={t} focus={focus} />, o);
const shots: Shot[] = [
	roomShot(0, CAM_1, {fade: 20}),
	roomShot(tDeal0, CAM_2),
	roomShot(tPick, CAM_3),
	roomShot(tPeek, CAM_4, {}, ['hero'], 'fan'),
	roomShot(j(23), CAM_5),
	roomShot(tGaryBet, CAM_6),
	roomShot(tBossAll, CAM_7),
	roomShot(j(39), CAM_8),
	roomShot(j(43), CAM_9, {}, ['hero'], 'low'),
	roomShot(j(45), CAM_10),
	roomShot(tSlap, CAM_11),
	roomShot(DROP, CAM_12, {trans: 'flash', fade: 10}),
	roomShot(tPull, CAM_13),
	roomShot(tCase, CAM_14),
	roomShot(tStand, CAM_15),
	streetShot(tStreet, CAM_16, [4, 0, 2], {trans: 'dissolve', fade: 10}),
	streetShot(j(78), CAM_17, [5, 0, 4]),
	streetShot(tTurnPath, CAM_18, [8, 0, 6]),
];

// ---------------------------------------------------------------- overlays
const Title: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	let pulse = 0;
	if (t >= DROP) for (let i = 52; i < 92; i++) if (t >= j(i) && t < j(i) + 0.2) pulse = 1 - (t - j(i)) / 0.2;
	const style: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.063 * width, WebkitTextStroke: `${0.012 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.35)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.085, left: 30, right: 30, textAlign: 'center', transform: `scale(${1 + pulse * 0.06})`, ...style}}>
				<span style={{color: '#ff2a2a'}}>Never bet</span>
				<span style={{color: '#ffffff'}}> against the quiet guy :</span>
			</div>
		</AbsoluteFill>
	);
};
const POPS: [number, number, string, string][] = [
	[tBossAll + 0.05, tHeroAll, 'ALL IN', '#ffd83a'],
	[tHeroAll + 0.1, tPizzaFold, 'all in.', '#ffffff'],
	[tSlap + 0.05, j(49), 'FOUR KINGS', '#ffffff'],
	[DROP, j(55), 'FOUR ACES', '#ffd83a'],
];
const Pops: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	const p = POPS.find(([a, c]) => t >= a && t < c);
	const base: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, WebkitTextStroke: `${0.013 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)'};
	const fade = t > END - 0.7 ? cl((t - END + 0.7) / 0.6) : 0;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{p && <div style={{...base, top: height * 0.66, fontSize: 0.115 * width, color: p[3], transform: `scale(${1.3 - 0.3 * Math.min(1, (t - p[0]) / 0.09)})`}}>{p[2]}</div>}
			{fade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: fade}} />}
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
const MODELS = [MODEL.lamp, MODEL.fence, MODEL.mailbox, MODEL.bench, MODEL.picnic, MODEL.trash, MODEL.bush, MODEL.flowerBush, MODEL.flowerBed, MODEL.pine];
export const Cards: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#120c08'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Title />
						<Pops />
						<Audio src={staticFile('cards/song.wav')} />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
void B;
// debug: positions for numeric checks (esbuild bundle)
export const __DBG = {ALL, stateOf, headOf, shots, droneAt, j, CAMS: {CAM_1, CAM_2, CAM_3, CAM_4, CAM_5, CAM_6, CAM_7, CAM_8, CAM_9, CAM_10, CAM_11, CAM_12, CAM_13, CAM_14, CAM_15, CAM_16, CAM_17, CAM_18}};
