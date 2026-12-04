/**
 * "Never bet against the quiet guy" v2 (Dec 2026): Roblox aura Short, no narrator, cut to the music.
 * Music: "Fearless Funk" by DR MØB & Chris Linton (NCS, Brazilian funk; credit in the description) = public/cards2/song.wav.
 * The song is 130 bpm: a dark quiet build for 29 s, then the bass drops at DROP = 29.39 s.
 * Story (user, Dec 4): everything happens in the hall until he has the money in his car.
 *  door opens -> the hero walks in and takes the last empty chair (the others are already seated, glaring) -> the boss
 *  deals -> bets, money pushed to the middle, all in -> tension (sweat, angry eye contact) -> each man shows his hand
 *  (three nines, full house, four kings) -> the hero last: FOUR ACES on the drop -> he packs the money, walks out,
 *  gets into his black Ferrari (the door really opens) and drives away. Men only, angry faces, black suits / army.
 */
import React from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor, actorState, AVATARS, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader, RbModel} from '../../engine/roblox/Models';
import {CamFn, chase, drone, droneAt, orbit, seq, Station} from '../../engine/roblox/Drone';
import {addLife, LifeAct, STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {signTex} from '../gcf/Props';
import {Bill, Briefcase, Bundle, BUNDLE, Card, CardId, CardRoom, CASE, Chips, cid, Fan, FELT_Y, LAMP_Y, PokerTable, RealProp, ROOM as RM, SeatChair, Whisky} from '../cards/CardProps';
import {Car, CAR_SEAT, preloadCar} from './Car';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const CARDS2_FPS = 60;
const FPS = CARDS2_FPS;
export const CARDS2_END = 49.4;
const END = CARDS2_END;
export const CARDS2_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const BT = 60 / 130;
const DROP = 29.39;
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
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- the big table (felt top FELT_Y)
const TR = 1.55;
const SR = TR + 0.12;
type Pl = 'hero' | 'army' | 'boss' | 'navy';
const PLS: Pl[] = ['hero', 'army', 'boss', 'navy'];
const SEAT: Record<Pl, {x: number; z: number; yaw: number}> = {
	hero: {x: 0, z: -SR, yaw: 0},
	army: {x: SR, z: 0, yaw: -PI / 2},
	boss: {x: 0, z: SR, yaw: PI},
	navy: {x: -SR, z: 0, yaw: PI / 2},
};
const SEAT_Y = 0.475;
const seatPos = (pl: Pl): V3 => [SEAT[pl].x, SEAT_Y, SEAT[pl].z];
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
	army: ['5C', '5H', 'QS', 'QH', 'QD'].map(cid),
	navy: ['2D', 'JS', '9C', '9D', '9H'].map(cid),
};
/** head yaw (relative to his body) to look at another seat */
const lookAt = (pl: Pl, at: Pl | V3): number => {
	const s = SEAT[pl];
	const p: V3 = typeof at === 'string' ? seatPos(at) : at;
	return Math.max(-1.05, Math.min(1.05, wrap(Math.atan2(p[0] - s.x, p[2] - s.z) - s.yaw)));
};

// ---------------------------------------------------------------- story beats (seconds; the song's beat = BT)
const tDoor = 0.3;
const tWalk0 = 0.65;
const H_IN0: V3 = [0.5, 0, -4.7];
const H_IN1: V3 = [0.5, 0, -3.6];
const H_CHAIR: V3 = [0.58, 0, -2.02];
const tArrive = 3.45;
const tSit = 3.55;
const tDeal0 = 4.45;
const DEAL_ORDER: Pl[] = ['hero', 'navy', 'boss', 'army'];
const tDeal = (c: number) => tDeal0 + c * (BT / 2);
const DEAL_FLY = 0.32;
const tPick = 9.45;
const tPov = 10.1;
const tBet1: Record<Pl, number> = {army: 11.8, navy: 12.35, boss: 12.9, hero: 13.45};
const tBossAll = 14.3;
const tArmyAll = 15.45;
const tNavyAll = 17.0;
const tHeroAll = 18.0;
const tNavyShow = 23.85;
const tArmyShow = 25.2;
const tBossShow = 26.55;
const tReach = 27.75;
const tRaise = 28.55;
const tFlick = 29.0;
const tLand = DROP;
const tShades = 31.2;
const tPull = 32.1;
const tCase = 33.3;
const tJump = [33.8, 34.15, 34.5];
const tLid = 34.95;
const tStand = 35.6;
const H_UP: V3 = [0.62, 0, -2.05];
const H_DOOR: V3 = [0.5, 0, -4.0];
const H_GONE: V3 = [0.5, 0, -5.2];
const tToDoor = 35.95;
const tAtDoor = 38.3;
const tDoorOut = 37.7;
const tOut = 38.7;

// ---------------------------------------------------------------- poses (seated: rootY -2, hands in studs)
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
const SHUFFLE_A = SIT({lh: [-0.25, 0.3, -1.4], rh: [0.25, 0.3, -1.4], hw: [1, 1, 0], head: [d(-8), 0, 0], torso: [d(-4), 0, 0]});
const SHUFFLE_B = SIT({lh: [-0.1, 0.42, -1.4], rh: [0.12, 0.25, -1.45], hw: [1, 1, 0], head: [d(-6), d(4), 0], torso: [d(-4), 0, 0]});
const DEAL_R = SIT({lh: [-0.15, 0.3, -1.35], rh: [0.5, 0.35, -2.0], hw: [1, 1, 0], head: [d(-8), d(6), 0], torso: [d(-6), d(-6), 0]});
const DEAL_L = SIT({lh: [-0.15, 0.3, -1.35], rh: [-0.3, 0.35, -2.0], hw: [1, 1, 0], head: [d(-8), d(-6), 0], torso: [d(-6), d(6), 0]});
const WAIT = (yaw = 0, pitch = -4): Partial<Pose> => SIT({lh: [-0.4, 0.15, -1.35], rh: [0.4, 0.15, -1.35], hw: [1, 1, 0], head: [d(pitch), yaw, 0]});
const FAN = (head: V3 = [d(-16), 0, 0]): Partial<Pose> => SIT({rh: [0.25, 0.4, -1.3], lh: [-0.05, 0.42, -1.32], hw: [1, 1, 0], head, torso: [d(-4), 0, 0]});
const FAN_1 = (head: V3 = [d(2), 0, 0]): Partial<Pose> => SIT({rh: [0.32, 0.02, -1.5], hw: [0, 1, 0], la: [d(40), 0, d(6)], le: [d(70), 0, 0], head, torso: [d(-2), 0, 0]});
const BET = SIT({rh: [0.3, 0.45, -1.3], lh: [-0.35, 0.15, -2.35], hw: [1, 1, 0], torso: [d(-14), d(-6), 0], head: [d(-6), 0, 0]});
const PUSH_ALL = SIT({lh: [-0.55, 0.15, -2.45], rh: [0.55, 0.15, -2.45], hw: [1, 1, 0], torso: [d(-20), 0, 0], head: [d(4), 0, 0]});
const PUSH_ONE = SIT({rh: [0.3, 0.45, -1.3], lh: [-0.45, 0.12, -2.45], hw: [1, 1, 0], torso: [d(-12), d(-8), 0], head: [d(4), 0, 0]});
const LEAN_BACK = SIT({torso: [d(10), 0, 0], la: [d(40), 0, d(30)], le: [d(70), 0, 0], ra: [d(40), 0, d(-30)], re: [d(70), 0, 0], head: [d(4), 0, 0]});
const CROSS: Partial<Pose> = {la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]};
const FLIP = SIT({lh: [-0.3, 0.35, -2.1], rh: [0.3, 0.35, -2.1], hw: [1, 1, 0], torso: [d(-14), 0, 0], head: [d(-14), 0, 0]});
const SLAM_UP = SIT({rh: [0.3, 1.25, -1.4], lh: [-0.4, 0.15, -1.4], hw: [1, 1, 0], torso: [d(4), 0, 0], head: [d(6), 0, 0]});
const SLAM = SIT({rh: [0.15, 0.1, -2.05], lh: [-0.4, 0.15, -1.4], hw: [1, 1, 0], torso: [d(-16), 0, 0], head: [d(-2), 0, 0]});
const LAUGH_BACK = SIT({torso: [d(14), 0, 0], head: [d(18), 0, 0], la: [d(60), 0, d(-10)], le: [d(60), 0, 0], ra: [d(60), 0, d(10)], re: [d(60), 0, 0]});
const REACH_POT = SIT({lh: [-0.5, 0.15, -2.65], rh: [0.5, 0.15, -2.65], hw: [1, 1, 0], torso: [d(-24), 0, 0], head: [d(4), 0, 0]});
const RAISE = SIT({rh: [0.45, 1.5, -1.2], hw: [0, 1, 0], la: [d(30), 0, d(4)], head: [d(6), 0, 0], torso: [d(2), 0, 0]});
const FLICK = SIT({rh: [0.25, 0.35, -2.15], hw: [0, 1, 0], torso: [d(-8), 0, 0], head: [d(-6), 0, 0]});
const SIT_SHOCK = SIT({la: [d(-30), 0, d(-20)], ra: [d(-30), 0, d(20)], torso: [d(12), 0, 0], head: [d(10), 0, 0]});
const SIT_HEAD = SIT({la: [d(160), 0, d(-30)], le: [d(70), 0, 0], ra: [d(160), 0, d(30)], re: [d(70), 0, 0], torso: [d(6), 0, 0], head: [d(4), 0, 0]});
const SIT_FACEPALM = SIT({rh: [0.1, 1.7, -0.75], hw: [0, 1, 0], torso: [d(-10), 0, 0], head: [d(-14), 0, 0]});
const FIST_TABLE = SIT({rh: [0.3, 0.12, -1.75], lh: [-0.3, 0.12, -1.75], hw: [1, 1, 0], torso: [d(-12), 0, 0], head: [d(-2), 0, 0]});
const WIPE_BROW = SIT({rh: [-0.05, 1.85, -0.75], hw: [0, 1, 0], torso: [d(-4), 0, 0], head: [d(-8), 0, 0]});
const PULL_A = SIT({lh: [-0.5, 0.12, -2.65], rh: [0.5, 0.12, -2.65], hw: [1, 1, 0], torso: [d(-24), 0, 0], head: [d(-4), 0, 0]});
const PULL_B = SIT({lh: [-0.6, 0.12, -1.5], rh: [0.6, 0.12, -1.5], hw: [1, 1, 0], torso: [d(-4), 0, 0], head: [d(-8), 0, 0]});
const SHADES_ON = SIT({rh: [0.35, 1.65, -0.9], lh: [-0.35, 1.65, -0.9], hw: [1, 1, 0], head: [d(6), 0, 0]});
const REACH_DOWN = SIT({rh: [1.4, -0.9, -0.6], hw: [0, 1, 0], torso: [d(-12), 0, d(-16)], head: [d(-10), d(-25), 0]});
const PACK_A = SIT({lh: [-0.2, 0.2, -1.9], rh: [0.6, 0.2, -1.8], hw: [1, 1, 0], torso: [d(-12), 0, 0], head: [d(-14), 0, 0]});
const PACK_B = SIT({lh: [-0.6, 0.2, -1.9], rh: [0.2, 0.2, -1.6], hw: [1, 1, 0], torso: [d(-12), 0, 0], head: [d(-12), 0, 0]});
const CARRY: Partial<Pose> = {ra: [d(6), 0, d(-12)], re: [d(6), 0, 0], la: [d(4), 0, d(6)]};
const STAND_PROUD: Partial<Pose> = {...CARRY, torso: [d(4), 0, 0], head: [d(8), 0, 0]};
const DRIVE: Partial<Pose> = SIT({lh: [-0.35, 1.1, -1.5], rh: [0.35, 1.1, -1.5], hw: [1, 1, 0], head: [d(2), 0, 0]});
const POLISH_A: Partial<Pose> = {rh: [0.1, 0.0, -1.5], lh: [-0.15, 0.1, -1.5], hw: [1, 1, 0], head: [d(-12), 0, 0]};
const POLISH_B: Partial<Pose> = {rh: [0.3, 0.1, -1.4], lh: [-0.1, 0.0, -1.5], hw: [1, 1, 0], head: [d(-10), d(10), 0]};
/** holding cards: glances between the cards and the other men (angry eye contact) */
const fanStare = (pl: Pl, t0: number, t1: number, seed: number, oneHand = false): PoseKey[] => {
	const out: PoseKey[] = [];
	const others = PLS.filter((x) => x !== pl);
	let t = t0 + 0.2 + hash(seed) * 0.3;
	let i = 0;
	while (t < t1 - 0.35) {
		const r = hash(seed * 7 + i);
		const who = others[Math.floor(hash(seed * 3 + i * 11) * others.length)];
		const head: V3 = r < 0.3 ? [d(-16), 0, 0] : [d(2), lookAt(pl, who), 0];
		out.push(k(t, oneHand || r >= 0.3 ? FAN_1(head) : FAN(head)));
		t += 0.7 + hash(seed + i * 13) * 0.7;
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
const Held: React.FC<{a: Act; p?: V3; r?: V3; children: React.ReactNode}> = ({a, p = [0, -0.2, 0], r = [-PI / 2, 0, 0], children}) => {
	const h = (AVATARS.get(a.avatar)?.data.height ?? 1) * (a.size ?? 1);
	return (
		<group position={p} rotation={r} scale={1 / (STUD * h)}>
			{children}
		</group>
	);
};
const FAN_IN_HAND = {p: [-0.3, 0.05, 0] as V3, r: [-PI / 2, 0, PI / 2] as V3};
/** the hero's closed hand shows only the jack on top */
const HERO_FAN = ['AC', 'AD', 'AH', 'AS', 'JD'].map(cid);
const heldFan = (pl: Pl, tEnd: number, spread = 0.75) => (t: number) => (t >= tPick && t < tEnd ? <Held a={ROOM[pl]} p={FAN_IN_HAND.p} r={FAN_IN_HAND.r}><Fan cards={pl === 'hero' ? HERO_FAN : HANDS[pl]} spread={spread} s={1.05} /></Held> : null);
const CASE_IN_HAND = (a: Act) => <Held a={a} p={[0, -0.32, 0]} r={[0, PI / 2, 0]}><Briefcase p={[0, -0.24, 0]} r={[PI / 2, 0, 0]} /></Held>;

const ROOM: Record<string, Act> = {
	hero: {
		avatar: 'cd_hero', fs: 'hero', start: H_IN0, yaw0: 0, ground: false,
		moves: [mv(tWalk0, 1.9, H_IN1), mv(1.9, tArrive, H_CHAIR), mv(tSit, tSit + 0.35, seatPos('hero')), mv(tStand, tStand + 0.3, H_UP), mv(tToDoor, tAtDoor, H_DOOR), mv(tAtDoor + 0.05, tOut, H_GONE)],
		turns: [tn(tArrive, -0.35), tn(tSit, 0), tn(tStand + 0.3, yawTo(H_UP, H_DOOR))],
		keys: [
			k(0, STAND_PROUD), k(tWalk0, {...STAND_PROUD, head: [d(4), d(10), 0]}), k(2.2, {...STAND_PROUD, head: [d(2), d(-12), 0]}),
			k(tSit, WAIT(0, -6), 'pop'), k(tSit + 0.6, WAIT(lookAt('hero', 'boss'), 0)), k(tDeal0 + 1.6, WAIT(lookAt('hero', 'army'), 0)), k(tDeal0 + 3.0, WAIT(lookAt('hero', 'navy'), 0)), k(tDeal0 + 4.0, WAIT(0, -2)),
			k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			k(tPov, FAN([d(-22), 0, 0])), k(tPov + 0.9, FAN([d(0), 0, 0])), ...fanStare('hero', tPov + 1.6, tBet1.hero - 0.25, 11),
			k(tBet1.hero, BET, 'pop'), k(tBet1.hero + 0.45, FAN([d(0), 0, 0])), ...fanStare('hero', tBet1.hero + 0.6, tHeroAll - 0.3, 13),
			k(tHeroAll, PUSH_ONE, 'pop'), k(tHeroAll + 0.6, FAN_1()), k(19.5, FAN_1([d(2), lookAt('hero', 'army'), 0])), k(20.4, FAN_1([d(2), lookAt('hero', 'navy'), 0])), k(21.3, FAN_1([d(2), 0, 0])),
			k(tNavyShow + 0.1, FAN_1([d(-4), lookAt('hero', 'navy') * 0.7, 0])), k(tArmyShow + 0.1, FAN_1([d(-4), lookAt('hero', 'army') * 0.7, 0])), k(tBossShow + 0.1, FAN_1([d(-10), 0, 0])), k(tReach, FAN_1([d(0), 0, 0])),
			k(tRaise, RAISE, 'pop'), k(tFlick - 0.06, RAISE), k(tFlick, FLICK, 'pop'), k(tFlick + 0.45, SIT({...CROSS, torso: [d(8), 0, 0], head: [d(4), 0, 0]})),
			k(tShades - 0.2, SHADES_ON, 'pop'), k(tShades + 0.15, SIT({...CROSS, torso: [d(8), 0, 0], head: [d(4), 0, 0]})),
			k(tPull, PULL_A, 'pop'), k(tPull + 0.5, PULL_B), k(tPull + 0.9, LEAN_BACK),
			k(tCase - 0.5, REACH_DOWN, 'pop'), k(tCase, PACK_A, 'pop'), k(tJump[1] - 0.1, PACK_B), k(tJump[2] - 0.1, PACK_A), k(tLid - 0.1, SIT({lh: [-0.4, 0.6, -1.7], rh: [0.0, 0.6, -1.7], hw: [1, 1, 0], head: [d(-12), 0, 0]}), 'pop'),
			k(tLid + 0.2, SIT({lh: [-0.4, 0.25, -1.7], rh: [0.0, 0.25, -1.7], hw: [1, 1, 0], head: [d(-10), 0, 0]})),
			k(tStand, 'idle'), k(tStand + 0.3, STAND_PROUD), k(tAtDoor - 0.6, {...STAND_PROUD, head: [d(6), d(-30), 0], torso: [0, d(-10), 0]}), k(tAtDoor - 0.1, STAND_PROUD),
		],
		anims: [an(tSit, 'idle', 0), an(tStand + 0.3, 'idle', 0.3)],
		faces: [f(0, 'cold'), f(tSit + 0.6, 'glare'), f(tDeal0 + 4.2, 'cold'), f(tReach, 'cold'), f(tRaise, 'smirk'), f(tShades, 'cool'), f(tLid, 'coolsmirk'), f(tStand, 'cool')],
		rHand: (t) => {
			if (t < tFlick) return heldFan('hero', tFlick, 0.08)(t);
			if (t >= tStand) return CASE_IN_HAND(ROOM.hero);
			return null;
		},
	},
	boss: {
		avatar: 'cd_boss', fs: 'boss', start: seatPos('boss'), yaw0: PI, ground: false,
		keys: [
			k(0, SHUFFLE_A), ...Array.from({length: 10}, (_, i) => k(0.35 + i * 0.4, i % 2 ? SHUFFLE_A : {...SHUFFLE_B, head: [d(-2), d((hash(i) - 0.5) * 30), 0]})),
			k(1.2, {...SHUFFLE_B, head: [d(4), lookAt('boss', H_IN1) * 0.6, 0]}), k(2.6, {...SHUFFLE_A, head: [d(4), lookAt('boss', H_CHAIR) * 0.6, 0]}),
			...Array.from({length: 20}, (_, c) => k(tDeal(c) - 0.06, c % 2 ? DEAL_L : DEAL_R, 'pop')), k(tDeal(19) + 0.3, WAIT()),
			k(tPick - 0.2, SIT({rh: [-0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanStare('boss', tPick + 0.2, tBet1.boss - 0.25, 21), k(tBet1.boss, BET, 'pop'), k(tBet1.boss + 0.45, FAN([d(2), lookAt('boss', 'hero'), 0])),
			k(tBossAll - 0.25, SIT({rh: [0.1, 0.15, -1.6], hw: [0, 1, 0], head: [d(-6), 0, 0]})), k(tBossAll, PUSH_ALL, 'pop'), k(tBossAll + 0.55, LEAN_BACK),
			k(16.0, SIT({...CROSS, torso: [d(-6), 0, 0], head: [d(-2), lookAt('boss', 'navy') * 0.8, 0]})), k(17.8, SIT({...CROSS, torso: [d(-8), 0, 0], head: [d(-2), 0, 0]})),
			k(20.0, SIT({...CROSS, torso: [d(-10), 0, 0], head: [d(-4), 0, 0]})), k(22.0, SIT({...CROSS, torso: [d(-12), 0, 0], head: [d(-6), d(4), 0]})),
			k(tNavyShow + 0.2, SIT({...CROSS, head: [d(-8), lookAt('boss', 'navy') * 0.7, 0]})), k(tArmyShow + 0.2, SIT({...CROSS, head: [d(-8), lookAt('boss', 'army') * 0.7, 0]})),
			k(tBossShow - 0.3, SLAM_UP, 'pop'), k(tBossShow, SLAM, 'pop'), k(tBossShow + 0.2, LAUGH_BACK), k(tBossShow + 0.9, LAUGH_BACK),
			k(tReach, REACH_POT, 'pop'), k(tRaise, SIT({...REACH_POT, head: [d(10), 0, 0]})), k(DROP, SIT_SHOCK, 'pop'), k(30.3, FIST_TABLE, 'pop'), k(30.7, SIT_HEAD), k(32.6, SIT_FACEPALM), k(34.0, SIT({torso: [d(-16), 0, 0], head: [d(-24), 0, 0], la: [d(50), 0, 0], ra: [d(50), 0, 0]})),
			k(tAtDoor - 1.0, SIT({...CROSS, head: [d(0), lookAt('boss', H_DOOR), 0]})),
		],
		anims: [an(tBossShow + 0.3, 'laugh', 0.45), an(tReach, 'laugh', 0)],
		faces: [f(0, 'neutral'), f(1.0, 'side'), f(3.2, 'neutral'), f(tBossAll - 0.2, 'smug'), f(15.2, 'neutral'), f(tBossShow - 0.3, 'smug'), f(tBossShow + 0.2, 'laugh'), f(tRaise, 'neutral'), f(DROP, 'shock'), f(30.3, 'rage'), f(33.0, 'side')],
		rHand: (t) => heldFan('boss', tBossAll - 0.2)(t),
	},
	army: {
		avatar: 'cd_army', fs: 'army', start: seatPos('army'), yaw0: -PI / 2, ground: false,
		keys: [
			k(0, WAIT(lookAt('army', 'boss') * 0.5)), k(1.0, WAIT(lookAt('army', H_IN1), 4)), k(2.4, WAIT(lookAt('army', H_CHAIR), 0)), k(tSit + 0.4, WAIT(lookAt('army', 'hero'), 0)), k(6.0, SIT({...CROSS, head: [d(-4), lookAt('army', 'boss') * 0.6, 0]})), k(8.0, SIT({...CROSS, head: [d(-2), lookAt('army', 'hero'), 0]})),
			k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanStare('army', tPick + 0.2, tBet1.army - 0.25, 31), k(tBet1.army, BET, 'pop'), k(tBet1.army + 0.45, FAN()), ...fanStare('army', tBet1.army + 0.6, tArmyAll - 0.3, 32),
			k(tArmyAll, PUSH_ALL, 'pop'), k(tArmyAll + 0.5, FAN_1([d(2), lookAt('army', 'boss'), 0])), k(17.0, FAN_1([d(2), lookAt('army', 'navy'), 0])), k(18.2, FAN_1([d(2), lookAt('army', 'hero'), 0])),
			k(19.6, FAN_1([d(6), lookAt('army', 'boss'), 0])), k(21.0, FAN_1([d(2), lookAt('army', 'hero'), 0])), k(22.6, FAN_1([d(-4), 0, 0])),
			k(tArmyShow - 0.3, SLAM_UP, 'pop'), k(tArmyShow, SLAM, 'pop'), k(tArmyShow + 0.22, SIT({...CROSS, head: [d(6), lookAt('army', 'boss'), 0]})),
			k(tBossShow + 0.1, SIT({...CROSS, head: [d(-6), lookAt('army', 'boss') * 0.7, 0]})), k(tBossShow + 0.5, SIT_HEAD), k(tReach, SIT({...CROSS, head: [d(-4), lookAt('army', 'hero'), 0]})),
			k(DROP, SIT_SHOCK, 'pop'), k(30.4, SIT({...SIT_SHOCK, head: [d(8), lookAt('army', 'hero'), 0]})), k(31.5, FIST_TABLE), k(33.0, SIT({...CROSS, head: [d(2), lookAt('army', 'hero'), 0]})),
		],
		faces: [f(0, 'neutral'), f(1.2, 'side'), f(tSit + 0.4, 'neutral'), f(tArmyAll, 'snarl'), f(tArmyAll + 0.6, 'neutral'), f(tArmyShow - 0.3, 'snarl'), f(tArmyShow + 0.4, 'neutral'), f(tBossShow + 0.5, 'rage'), f(DROP, 'shock'), f(31.5, 'rage'), f(33.0, 'side')],
		rHand: (t) => heldFan('army', tArmyShow - 0.25)(t),
	},
	navy: {
		avatar: 'cd_navy', fs: 'navy', start: seatPos('navy'), yaw0: PI / 2, ground: false,
		keys: [
			k(0, WAIT(lookAt('navy', 'army') * 0.5)), k(1.1, WAIT(lookAt('navy', H_IN1), 2)), k(2.6, WAIT(lookAt('navy', H_CHAIR), 0)), k(tSit + 0.5, WAIT(lookAt('navy', 'hero'), -2)), k(6.2, SIT({lh: [-0.2, 0.15, -1.4], rh: [0.3, 0.15, -1.5], hw: [1, 1, 0], head: [d(-10), 0, 0]})), k(7.6, WIPE_BROW, 'pop'), k(8.2, WAIT(lookAt('navy', 'boss') * 0.8)),
			k(tPick - 0.2, SIT({rh: [0.2, 0.15, -1.9], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(tPick + 0.1, FAN(), 'pop'),
			...fanStare('navy', tPick + 0.2, tBet1.navy - 0.25, 41), k(tBet1.navy, BET, 'pop'), k(tBet1.navy + 0.45, FAN()), ...fanStare('navy', tBet1.navy + 0.6, 16.0, 42),
			k(16.1, FAN_1([d(-8), 0, 0])), k(16.45, FAN_1([d(4), lookAt('navy', 'boss'), 0])), k(16.75, WIPE_BROW, 'pop'),
			k(tNavyAll, PUSH_ALL, 'pop'), k(tNavyAll + 0.5, FAN_1([d(-6), 0, 0])), k(18.3, SIT({...FAN_1(), rh: [-0.05, 1.85, -0.75]})), k(18.8, FAN_1([d(2), lookAt('navy', 'hero'), 0])),
			k(20.6, FAN_1([d(-10), 0, 0])), k(21.4, FAN_1([d(2), lookAt('navy', 'boss'), 0])), k(22.8, FAN_1([d(-6), lookAt('navy', 'army') * 0.6, 0])),
			k(tNavyShow - 0.25, SIT({rh: [0.3, 0.4, -1.8], hw: [0, 1, 0], head: [d(-12), 0, 0]})), k(tNavyShow, FLIP, 'pop'), k(tNavyShow + 0.22, SIT({...CROSS, head: [d(2), lookAt('navy', 'army'), 0]})),
			k(tArmyShow + 0.2, SIT_FACEPALM), k(tBossShow + 0.3, SIT({...CROSS, head: [d(-6), lookAt('navy', 'boss') * 0.6, 0]})),
			k(DROP, SIT_SHOCK, 'pop'), k(30.6, SIT_HEAD), k(31.9, SIT_FACEPALM), k(33.4, SIT({...CROSS, head: [d(2), lookAt('navy', 'hero'), 0]})),
		],
		faces: [f(0, 'cold'), f(1.1, 'sweat'), f(tNavyShow + 0.45, 'glare'), f(tArmyShow + 0.2, 'sweat'), f(DROP, 'shock'), f(31.9, 'sweat')],
		rHand: (t) => heldFan('navy', tNavyShow - 0.2)(t),
	},
	g1: {
		avatar: 'cd_guard', fs: 'guard', start: [-0.95, 0, -3.7], yaw0: 1.2,
		keys: [k(0, CROSS), k(0.25, {...CROSS, head: [d(4), d(-20), 0]}), k(1.6, {...CROSS, head: [d(2), d(30), 0]}), k(2.7, {rh: [-0.2, 1.1, -1.7], hw: [0, 1, 0], head: [d(0), d(-10), 0]}, 'pop'), k(3.2, CROSS), k(tDoorOut - 0.25, {rh: [-0.2, 1.1, -1.7], hw: [0, 1, 0]}, 'pop'), k(tDoorOut + 0.4, CROSS)],
		turns: [tn(2.55, 2.1), tn(3.3, 1.2), tn(tDoorOut - 0.35, 2.1), tn(tDoorOut + 0.5, 1.2)],
		faces: [f(0, 'neutral')],
	},
	g2: {
		avatar: 'cd_guard', fs: 'guard', start: [-1.05, 0, 3.35], yaw0: PI - 0.3,
		keys: [k(0, CROSS), k(4.0, {...CROSS, head: [d(-6), d(10), 0]}), k(tBossShow + 0.4, {...CROSS, head: [d(-4), 0, 0]}), k(DROP, 'shock', 'pop'), k(30.6, CROSS)],
		faces: [f(0, 'neutral'), f(tBossShow + 0.4, 'smirk'), f(DROP, 'neutral')],
	},
	bar: {
		avatar: 'bk4', fs: 'bar', start: [-4.12, 0, 1.1], yaw0: PI / 2,
		keys: [...Array.from({length: 60}, (_, i) => k(i * 0.46, i % 2 ? POLISH_A : POLISH_B)).filter((x) => x.t < 22), k(22, {head: [d(-2), d(-14), 0]}), k(DROP, 'shock', 'pop'), k(30.8, 'mouthCover'), k(32.5, 'idle')],
		turns: [tn(22, PI / 2 + 0.5)],
		faces: [f(0, 'neutral'), f(22, 'side'), f(DROP, 'shock'), f(32.5, 'neutral')],
		rHand: (t) => (t < 22 ? <Held a={ROOM.bar} p={[0, -0.2, 0]} r={[0, 0, 0]}><mesh material={mat('glass', () => new THREE.MeshStandardMaterial({color: '#d8eef6', roughness: 0.05, transparent: true, opacity: 0.6}))}><cylinderGeometry args={[0.07, 0.06, 0.16, 14]} /></mesh></Held> : null),
	},
};
const CALM: LifeAct[] = STAND.filter((x) => typeof x.pose !== 'string' || ['cross', 'hipsIK'].includes(x.pose)).map((x) => ({...x, face: undefined}));
ROOM.g2 = addLife(ROOM.g2, END, {mode: 'stand', pool: CALM, seed: 'c2.g2', only: [[5.0, 26.0], [31.0, END]]});

// outside: the street in front of the hall, his black Ferrari at the kerb
const CAR_P0: V3 = [2.4, 0, 3.75];
const CAR_YAW = -PI / 2;
const CAR_S = 1.25;
const tCarDoor = 41.0;
const tGetIn = 41.55;
const tInCar = 42.15;
const tDoorShut = 42.6;
const tLights = 43.1;
const tDrive = 43.9;
const carX = (t: number) => {
	const u = Math.max(0, t - tDrive);
	const a = 3.2;
	const vmax = 15;
	const tm = vmax / a;
	return CAR_P0[0] + (u < tm ? 0.5 * a * u * u : 0.5 * a * tm * tm + vmax * (u - tm));
};
/** car model space -> world */
const carW = (m: V3, t: number): V3 => [carX(t) - m[2] * CAR_S, m[1] * CAR_S, CAR_P0[2] + m[0] * CAR_S];
const O_DOOR: V3 = [0, 0, -0.2];
const O_STEP: V3 = [0, 0, 0.9];
const O_CAR: V3 = carW([-1.32, 0, 0.22], 0);
const O_SEAT: V3 = [carW(CAR_SEAT, 0)[0], 0.33, carW(CAR_SEAT, 0)[2]];
const OUT: Record<string, Act> = {
	hero: {
		avatar: 'cd_hero', fs: 'hero', start: O_DOOR, yaw0: 0, ground: false,
		moves: [mv(tOut, tOut + 0.6, O_STEP), mv(tOut + 0.65, tCarDoor - 0.05, O_CAR), mv(tGetIn, tInCar, O_SEAT)],
		turns: [tn(tOut + 0.6, yawTo(O_STEP, O_CAR)), tn(tCarDoor - 0.1, 0.25), tn(tGetIn + 0.15, PI / 2)],
		keys: [k(0, STAND_PROUD), k(tOut + 0.5, {...STAND_PROUD, head: [d(6), d(14), 0]}), k(tCarDoor - 0.2, {...CARRY, la: [d(70), d(-20), d(10)], le: [d(30), 0, 0], head: [d(-4), 0, 0]}, 'pop'), k(tGetIn, {...CARRY, head: [d(-6), 0, 0]}), k(tGetIn + 0.35, SIT({...CARRY, head: [d(-4), 0, 0]})), k(tInCar, DRIVE, 'pop'), k(tLights, {...DRIVE, head: [d(2), d(-25), 0]}), k(tDrive - 0.2, DRIVE)],
		anims: [an(tGetIn, 'idle', 0)],
		faces: [f(0, 'cool'), f(tCarDoor, 'coolsmirk'), f(tGetIn, 'cool'), f(tLights, 'coolsmirk')],
		rHand: (t) => (t < tInCar ? CASE_IN_HAND(OUT.hero) : null),
	},
};

const ALL = {ROOM, OUT};
type Place = keyof typeof ALL;
const NF = CARDS2_FRAMES + 2;
const fr = (t: number) => Math.max(0, Math.min(NF - 1, Math.round(t * FPS)));
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
}
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
/** state: in the car the hero rides along with it */
const stateOf = (a: Act, t: number) => {
	const s = actorState(a, t);
	if (a === OUT.hero && t >= tInCar) {
		const p = carW(CAR_SEAT, t);
		return {...s, pos: [p[0], 0.33, p[2]] as V3, yaw: PI / 2, walking: false};
	}
	return s;
};
const faceFor = (a: Act, face: string) => {
	const set = SET[a.fs ?? 'guard'];
	return set[face] ?? set.neutral;
};
const hOf = (a: Act) => (AVATARS.get(a.avatar)?.data.height ?? 1.2) * (a.size ?? 1);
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
					face={faceFor(a, st.face)}
					size={a.size}
					ground={a.ground}
					rHand={a.rHand?.(t)}
				/>
			);
		})}
	</>
);
/** sweat: drops run down the navy man's temples (and the army man's once he loses) */
const Sweat: React.FC<{t: number}> = ({t}) => {
	const out: React.ReactNode[] = [];
	const who: [Pl, number, number][] = [['navy', 1.2, END], ['army', DROP + 0.5, END]];
	for (const [pl, t0, t1] of who) {
		if (t < t0 || t > t1) continue;
		const a = ROOM[pl];
		const hd = headOf('ROOM', pl, t);
		const s = stateOf(a, t);
		const fx = Math.sin(s.yaw);
		const fz = Math.cos(s.yaw);
		for (let i = 0; i < 3; i++) {
			const ph = ((t + i * 0.73) % 2.2) / 2.2;
			const side = (i % 2 ? 1 : -1) * 0.2;
			const y = hd[1] + 0.12 - ph * 0.26;
			const fw = 0.17 + ph * 0.02;
			out.push(
				<mesh key={`${pl}${i}`} position={[hd[0] + fx * fw - fz * side, y, hd[2] + fz * fw + fx * side]} scale={[1, 1.5, 1]} material={mat('sweat', () => new THREE.MeshPhysicalMaterial({color: '#cfe8ff', roughness: 0.02, transparent: true, opacity: 0.85, emissive: '#2a4a6a'}))}>
					<sphereGeometry args={[0.022, 10, 8]} />
				</mesh>,
			);
		}
	}
	return <>{out}</>;
};

// ---------------------------------------------------------------- cards + money on the table
const arc = (a: V3, c: V3, u: number, hgt: number): V3 => {
	const p = lerpV(a, c, u);
	return [p[0], p[1] + Math.sin(PI * u) * hgt, p[2]];
};
const yawOf = (pl: Pl) => SEAT[pl].yaw;
const slotPos = (pl: Pl, i: number): V3 => spot(pl, CARDS_FWD, (i - 2) * 0.1, FELT_Y + 0.003 + i * 0.0015);
const DEALER_HAND = (): V3 => spot('boss', 0.42, 0.02, 0.92);
/** face-up hands: fanned flat in front of the owner, readable from above */
const laidPos = (pl: Pl, i: number): V3 => spot(pl, CARDS_FWD + 0.08, (2 - i) * 0.15, FELT_Y + 0.003 + i * 0.002);
const LaidHand: React.FC<{pl: Pl}> = ({pl}) => (
	<>
		{HANDS[pl].map((c, i) => (
			<Card key={i} id={c} p={laidPos(pl, i)} r={[0, yawOf(pl) + (2 - i) * 0.06, 0]} s={1.15} />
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
/** a hand flipped face up: the five cards turn over on their long side and spread */
const Flip: React.FC<{pl: Pl; t0: number; t: number; slam?: boolean}> = ({pl, t0, t, slam}) => {
	const u = cl((t - t0) / (slam ? 0.12 : 0.3));
	const lift = slam ? (1 - u) * 0.18 : Math.sin(PI * u) * 0.12;
	return (
		<>
			{HANDS[pl].map((c, i) => {
				const from = slotPos(pl, i);
				const to = laidPos(pl, i);
				const p = lerpV(from, to, sm(u));
				return <Card key={i} id={c} p={[p[0], p[1] + lift, p[2]]} r={[(1 - sm(u)) * PI, yawOf(pl) + (2 - i) * 0.06 * u, 0]} s={1 + 0.15 * u} />;
			})}
		</>
	);
};
// money: every player has a stack of 8 bundles at his left; 2 go in on the first bet, the rest slide in on ALL IN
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
const tAll: Record<Pl, number> = {boss: tBossAll, army: tArmyAll, navy: tNavyAll, hero: tHeroAll};
let potN = 0;
for (const pl of PLS) {
	for (let i = 0; i < 8; i++) {
		const col = i % 2;
		const lev = Math.floor(i / 2);
		const home = spot(pl, 0.36 + col * 0.15, -0.6, FELT_Y + BUNDLE[1] / 2 + lev * (BUNDLE[1] + 0.003));
		const level = 7 - i;
		const first = level < 2;
		const tBet = first ? tBet1[pl] + level * 0.22 : tAll[pl] + 0.05;
		let pot: V3;
		let potYaw: number;
		if (!first) {
			// the rest of the stack slides in as one block, keeping its shape
			const base = spot(pl, 0.36 + 0.075, -0.6, 0);
			const tgt = spot(pl, SR - 0.42, -0.12, 0);
			pot = [home[0] - base[0] + tgt[0], home[1], home[2] - base[2] + tgt[2]];
			potYaw = yawOf(pl);
		} else {
			const n = potN++;
			const a = n * 2.4;
			const r = 0.12 + (n % 3) * 0.08;
			pot = [Math.cos(a) * r, FELT_Y + BUNDLE[1] / 2 + (n % 2) * (BUNDLE[1] + 0.003), Math.sin(a) * r];
			potYaw = hash(n) * 1.2 - 0.6 + (n % 2 ? PI / 2 : 0);
		}
		ITEMS.push({home, yaw: yawOf(pl), tBet, pot, potYaw, slide: !first, grp: ITEMS.length % 3});
	}
}
const CASE_P: V3 = [-0.36, FELT_Y + CASE[1] / 2, -SR + 0.62];
const CASE_FROM: V3 = [-0.65, 0.12, -SR - 0.25];
const pulled = (p: V3): V3 => [p[0] * 0.45 + 0.45, p[1], p[2] * 0.45 - SR + 0.75];
const itemAt = (it: Item, t: number): {p: V3; yaw: number} | null => {
	if (t < it.tBet) return {p: it.home, yaw: it.yaw};
	const u = (t - it.tBet) / (it.slide ? 0.55 : 0.4);
	if (u < 1) return {p: it.slide ? lerpV(it.home, it.pot, sm(u)) : arc(it.home, it.pot, sm(u), 0.3), yaw: it.yaw + (it.potYaw - it.yaw) * sm(u)};
	const pu = (t - tPull - 0.1) / 0.5;
	const pp = pu <= 0 ? it.pot : lerpV(it.pot, pulled(it.pot), sm(pu));
	const tj = tJump[it.grp] + (hash(it.home[0] * 9 + it.home[2] * 5 + it.home[1]) - 0.5) * 0.12;
	if (t < tj) return {p: pp, yaw: it.potYaw};
	const cu = (t - tj) / 0.32;
	if (cu >= 1) return null;
	return {p: arc(pp, [CASE_P[0], CASE_P[1] - 0.02, CASE_P[2]], sm(cu), 0.35), yaw: it.potYaw + cu * 3};
};
const RAIN = Array.from({length: 90}, (_, i) => {
	const a = hash(i * 3.3) * 2 * PI;
	const r = 0.2 + Math.sqrt(hash(i * 1.7)) * 2.8;
	return {x: Math.cos(a) * r, z: Math.sin(a) * r, t0: DROP + 0.15 + hash(i * 5.1) * 3.0, sp: 0.9 + hash(i * 2.9) * 0.6, ph: hash(i) * 6};
});
const rainAt = (b: (typeof RAIN)[number], t: number): {p: V3; r: V3} | null => {
	const u = t - b.t0;
	if (u < 0) return null;
	const floorY = Math.hypot(b.x, b.z) < TR - 0.02 ? FELT_Y + 0.004 : 0.012;
	const y = Math.max(floorY, 3.25 - u * b.sp);
	const landed = y <= floorY;
	const wob = landed ? 0 : Math.sin(u * 5 + b.ph) * 0.15;
	return {p: [b.x + wob, y, b.z + (landed ? 0 : Math.cos(u * 4 + b.ph) * 0.1)], r: landed ? [-PI / 2, 0, b.ph] : [-PI / 2 + Math.sin(u * 6 + b.ph) * 0.8, u * 2 + b.ph, Math.cos(u * 5) * 0.5]};
};
const SHOW: [Pl, number, boolean][] = [['navy', tNavyShow, false], ['army', tArmyShow, true], ['boss', tBossShow, true]];
const TableStuff: React.FC<{t: number; cam: CamPose}> = ({t, cam}) => {
	const out: React.ReactNode[] = [];
	// the deck in the boss's hands while shuffling / dealing
	if (t < tDeal(19) + 0.05) {
		const dealt = Math.max(0, Math.min(20, Math.floor((t - tDeal0) / (BT / 2)) + 1));
		const dp = spot('boss', 0.4, t < tDeal0 ? 0 : 0.05, FELT_Y + 0.003);
		out.push(<DownPile key="deck" p={dp} yaw={PI + (t < tDeal0 ? Math.sin(t * 9) * 0.15 : 0)} n={Math.max(1, Math.ceil((20 - (t < tDeal0 ? 0 : dealt)) / 3))} />);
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
			if (u < 1) out.push(<Card key={`d${c}`} id={HANDS[pl][i]} p={arc(DEALER_HAND(), to, sm(u), 0.14)} r={[PI, yaw + (1 - u) * 5, 0]} />);
			else out.push(<Card key={`d${c}`} id={HANDS[pl][i]} p={to} r={[PI, yaw, 0]} />);
		}
	}
	// the hands go face down on the felt before the show (after their all-in), then flip face up one by one
	for (const [pl, ts, slam] of SHOW) {
		if (t >= (pl === 'boss' ? tBossAll - 0.2 : ts - 0.25) && t < ts) out.push(<DownPile key={`dn${pl}`} p={spot(pl, CARDS_FWD - 0.05, 0.1, FELT_Y + 0.004)} yaw={yawOf(pl) + 0.2} />);
		if (t >= ts) out.push(<Flip key={`fl${pl}`} pl={pl} t0={ts} t={t} slam={slam} />);
	}
	// the hero's flick: five cards spin up out of his hand and land face up in a row - FOUR ACES
	if (t >= tFlick) {
		const from = fwdOf(ROOM.hero, tFlick, 0.55, 0.05, 0.62);
		HANDS.hero.forEach((c, i) => {
			const dt = tLand - tFlick;
			const t0 = tFlick + i * 0.02;
			const u = cl((t - t0) / (dt - i * 0.02));
			const to = laidPos('hero', i);
			const yaw = yawOf('hero') + (2 - i) * 0.06;
			if (u < 1) out.push(<Card key={`h${i}`} id={c} p={arc(from, to, u, 0.55 + i * 0.03)} r={[(1 - u) * (PI * 3 + i * 0.4), yaw + (1 - u) * (i - 2) * 1.5, 0]} s={1.15} />);
			else out.push(<Card key={`h${i}`} id={c} p={to} r={[0, yaw, 0]} s={1.15} />);
		});
	}
	// money
	ITEMS.forEach((it, i) => {
		const s = itemAt(it, t);
		if (s) out.push(<Bundle key={`b${i}`} p={s.p} yaw={s.yaw} />);
	});
	PLS.forEach((pl, i) => {
		out.push(<Chips key={`c${pl}`} p={spot(pl, 0.38, 0.5)} n={6 + i} col={['#c41e2a', '#2a5aa8', '#f0c020', '#1a1a1a'][i]} />);
		out.push(<Chips key={`c2${pl}`} p={spot(pl, 0.52, 0.42)} n={4 + i} col={['#2a5aa8', '#c41e2a', '#1a1a1a', '#f0c020'][i]} />);
		out.push(<Whisky key={`w${pl}`} p={spot(pl, 0.25, 0.33)} level={[0.35, 0.7, 0.55, 0.8][i]} />);
	});
	out.push(<RealProp key="ccase" id="cigarette_case" p={spot('boss', 0.24, -0.15)} yaw={PI + 0.3} s={1.5} />);
	out.push(<RealProp key="cpack" id="cigarette_pack" p={spot('army', 0.26, -0.2)} s={1.7} r={[-PI / 2, -PI / 2 + 0.5, 0]} />);
	out.push(<RealProp key="cpack2" id="cigarette_pack" p={spot('navy', 0.24, -0.2)} s={1.7} r={[-PI / 2, PI / 2 - 0.3, 0]} />);
	// the briefcase: up from the floor onto the table, cash jumps in, lid shuts
	if (t >= tCase - 0.3 && t < tStand) {
		const u = cl((t - tCase + 0.3) / 0.3);
		const p = arc(CASE_FROM, CASE_P, sm(u), 0.3);
		const lid = t < tLid ? sm((t - tCase) / 0.25) : 1 - sm((t - tLid) / 0.15);
		out.push(<Briefcase key="case" p={p} yaw={PI} lid={lid} />);
	}
	// money rain on the drop (never closer than 1.1 m to the lens)
	if (t > DROP) {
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
		<Bloom intensity={dim ? 0.6 : 0.7} luminanceThreshold={dim ? 0.92 : 0.82} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={0.15} />
		<Vignette offset={0.3} darkness={dim ? 0.5 : 0.55} />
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
			<spotLight position={[0, LAMP_Y, 0]} target={target} angle={1.1} penumbra={0.55} intensity={10 + flash * 16} decay={2} distance={0} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4} />
			<pointLight position={[0, 2.6, 2.4]} intensity={2.4} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[0, 2.6, -2.4]} intensity={2.4} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[2.4, 2.6, 0]} intensity={1.6} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[-2.4, 2.6, 0]} intensity={1.6} distance={7} decay={1.6} color="#ffb070" />
			<pointLight position={[-3.6, 2.4, 1.3]} intensity={2.5} distance={4} decay={1.6} color="#ff6a5a" />
			{([[4.2, 2.2, 0], [-1.0, 2.2, -4.2], [2.4, 2.2, -4.2], [1.0, 2.2, 4.2], [-4.2, 2.2, -2.0]] as V3[]).map((q, i) => (
				<pointLight key={i} position={q} intensity={1.8} distance={5} decay={1.6} color="#ffb870" />
			))}
		</>
	);
};
const SKIN = '#a46c46';
const SLEEVE = '#141416';
/** first person: the hero's own hands holding his closed cards (only the jack shows), fixed in front of the lens */
const PovHands: React.FC<{t: number; cam: CamPose}> = ({t, cam}) => {
	const q = React.useMemo(() => {
		const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
		return new THREE.Quaternion().setFromRotationMatrix(m);
	}, [cam.pos[0], cam.pos[1], cam.pos[2], cam.look[0], cam.look[1], cam.look[2]]);
	const bob = Math.sin(t * 2.1) * 0.004;
	return (
		<group position={cam.pos} quaternion={q}>
			<group position={[0.05, -0.24 + bob, -0.5]} rotation={[-0.5, 0.05, -0.12]}>
				<Fan cards={HERO_FAN} spread={0.08} s={0.62} />
				<B p={[0.03, 0.0, -0.02]} s={[0.085, 0.085, 0.085]} m={std(SKIN, 0.7)} round={0.012} />
				<B p={[0.08, -0.12, 0.12]} s={[0.1, 0.1, 0.3]} r={[0.6, 0.3, 0]} m={std(SLEEVE, 0.85)} round={0.015} />
				<B p={[-0.1, 0.05, -0.015]} s={[0.075, 0.075, 0.075]} m={std(SKIN, 0.7)} round={0.012} />
				<B p={[-0.16, -0.08, 0.12]} s={[0.09, 0.09, 0.3]} r={[0.6, -0.4, 0]} m={std(SLEEVE, 0.85)} round={0.015} />
			</group>
		</group>
	);
};
const doorAt = (t: number) => (t < 3.4 ? sm((t - tDoor) / 0.55) * (1 - sm((t - 2.75) / 0.45)) : sm((t - tDoorOut) / 0.5));
const Room: React.FC<{t: number; cam: CamPose; hide?: string[]; pov?: boolean}> = ({t, cam, hide, pov}) => (
	<>
		<RoomLights t={t} />
		<CardRoom t={t} door={doorAt(t)} rug={3.1} />
		<PokerTable r={TR} />
		{PLS.map((pl) => {
			const s = SEAT[pl];
			return <SeatChair key={pl} p={[s.x - Math.sin(s.yaw) * 0.06, 0, s.z - Math.cos(s.yaw) * 0.06]} yaw={s.yaw} boss={pl === 'boss'} />;
		})}
		<TableStuff t={t} cam={cam} />
		<Sweat t={t} />
		<Cast place="ROOM" t={t} hide={hide} />
		{pov && <PovHands t={t} cam={cam} />}
		<Post dim />
	</>
);
// the street in front of the hall at night
const brickTex = () =>
	ctex('brick2', 512, 512, (c, W, H) => {
		c.fillStyle = '#2a1712';
		c.fillRect(0, 0, W, H);
		for (let r = 0; r < 16; r++)
			for (let i = 0; i < 9; i++) {
				const x = i * 64 - (r % 2) * 32;
				const l = 20 + ((r * 7 + i * 13) % 9);
				c.fillStyle = `hsl(12, 38%, ${l}%)`;
				c.fillRect(x + 2, r * 32 + 2, 60, 28);
			}
	}, [6, 2]);
const asphaltTex = () =>
	ctex('asph2', 256, 256, (c, W, H) => {
		c.fillStyle = '#1c1d20';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 1400; i++) {
			const v = 22 + Math.floor(hash(i) * 22);
			c.fillStyle = `rgb(${v},${v},${v + 3})`;
			c.fillRect(hash(i * 3.1) * W, hash(i * 7.7) * H, 2, 2);
		}
	}, [20, 4]);
const winTex = () =>
	ctex('cwin2', 256, 512, (c, W, H) => {
		c.fillStyle = '#121418';
		c.fillRect(0, 0, W, H);
		for (let r = 0; r < 8; r++)
			for (let i = 0; i < 4; i++) {
				const on = hash(r * 9 + i * 3.3) > 0.5;
				c.fillStyle = on ? '#ffcf80' : '#1d2530';
				c.fillRect(i * 64 + 12, r * 64 + 14, 40, 36);
			}
	});
const OutsideSet: React.FC<{t: number}> = ({t}) => {
	const door = t < tOut + 0.9 ? 1 : 1 - sm((t - tOut - 0.9) / 0.4);
	const bm = mat('brickm', () => new THREE.MeshStandardMaterial({map: brickTex(), roughness: 0.9}));
	return (
		<group>
			{/* road + sidewalk + kerb */}
			<mesh position={[30, -0.01, 8]} rotation={[-PI / 2, 0, 0]} receiveShadow material={mat('asphm', () => new THREE.MeshStandardMaterial({map: asphaltTex(), roughness: 0.55, metalness: 0.1}))}>
				<planeGeometry args={[140, 14]} />
			</mesh>
			<B p={[30, 0.06, 1.4]} s={[140, 0.12, 2.8]} m={std('#5a5a60', 0.8)} round={0.004} />
			{Array.from({length: 24}, (_, i) => (
				<B key={i} p={[-30 + i * 6, 0.005, 8.2]} s={[3, 0.01, 0.15]} m={std('#d8c870', 0.6)} noShadow round={0.001} />
			))}
			{/* the hall: brick front, the door (open while he steps out), the neon sign */}
			<B p={[-3.5, 3, -0.25]} s={[6.4, 6, 0.5]} m={bm} />
			<B p={[3.5, 3, -0.25]} s={[6.4, 6, 0.5]} m={bm} />
			<B p={[0, 4.2, -0.25]} s={[0.6, 3.6, 0.5]} m={bm} />
			<mesh position={[0, 1.2, -0.45]} material={glow([0.55, 0.32, 0.16])}>
				<planeGeometry args={[0.7, 2.4]} />
			</mesh>
			<group position={[-0.3, 0, -0.02]} rotation={[0, door * 1.5, 0]}>
				<B p={[0.3, 1.2, 0]} s={[0.6, 2.4, 0.06]} m={std('#4a1c14', 0.5)} />
			</group>
			<mesh position={[0, 3.0, 0.03]} material={mat('osign', () => new THREE.MeshBasicMaterial({map: signTex('osign', ['LUCKY 7'], '#1a0a0a', '#ff4a5a', 512, 160, 'Montserrat', '#ffe0a0'), toneMapped: false}))}>
				<planeGeometry args={[2.0, 0.62]} />
			</mesh>
			<pointLight position={[0, 2.8, 0.8]} intensity={6} distance={6} decay={1.6} color="#ff5a6a" />
			{/* the rest of the street: lit windows on both sides, lamps */}
			{Array.from({length: 14}, (_, i) => {
				const x = -24 + i * 7 + (i > 2 && i < 5 ? 100 : 0);
				const h = 7 + hash(i) * 6;
				return x > -7 && x < 7 ? null : (
					<mesh key={i} position={[x, h / 2, -0.6 - hash(i * 3) * 0.8]} material={mat(`bw${i % 3}`, () => new THREE.MeshStandardMaterial({map: winTex(), color: ['#8a7a70', '#707884', '#7a6a64'][i % 3], emissive: '#ffffff', emissiveMap: winTex(), emissiveIntensity: 0.55, roughness: 0.8}))}>
						<boxGeometry args={[6.6, h, 1]} />
					</mesh>
				);
			})}
			{Array.from({length: 16}, (_, i) => {
				const h = 8 + hash(i * 5) * 8;
				return (
					<mesh key={i} position={[-26 + i * 8, h / 2, 16.5]} material={mat(`bwo${i % 3}`, () => new THREE.MeshStandardMaterial({map: winTex(), color: ['#6a6460', '#5a6068', '#6a5a54'][i % 3], emissive: '#ffffff', emissiveMap: winTex(), emissiveIntensity: 0.5, roughness: 0.8}))}>
						<boxGeometry args={[7.6, h, 1]} />
					</mesh>
				);
			})}
			{[-6, 6.5, 19, 31, 43].map((x) => (
				<group key={x}>
					<RbModel id={MODEL.lamp} pos={[x, 0.12, 2.55]} yaw={PI} />
					<pointLight position={[x, 4.2, 3.0]} intensity={8} distance={11} decay={1.5} color="#ffd8a0" />
				</group>
			))}
		</group>
	);
};
const OutLights: React.FC = () => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = React.useMemo(() => new THREE.Object3D(), []);
	target.position.set(2, 0, 3);
	target.updateMatrixWorld();
	return (
		<>
			<color attach="background" args={['#0a0f1e']} />
			<fog attach="fog" args={['#0a0f1e', 18, 70]} />
			<primitive object={target} />
			<hemisphereLight args={['#7f93c8', '#1a1410', 0.6]} />
			<ambientLight intensity={0.25} color="#9fb0e0" />
			<directionalLight position={[-6, 12, 10]} target={target} intensity={0.9} color="#9fb4ff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
		</>
	);
};
const Outside: React.FC<{t: number}> = ({t}) => {
	const h = stateOf(OUT.hero, t).pos;
	return (
		<>
			<OutLights />
			<OutsideSet t={t} />
			<Car p={[carX(t), 0, CAR_P0[2]]} yaw={CAR_YAW} s={CAR_S} door={t < tDoorShut ? sm((t - tCarDoor) / 0.5) : 1 - sm((t - tDoorShut) / 0.35)} drive={(carX(t) - CAR_P0[0]) / CAR_S} lights={sm((t - tLights) / 0.25)} />
			<pointLight position={[h[0] - 1.2, 2.2, h[2] + 1.8]} intensity={5} distance={7} decay={1.5} color="#d8e0ff" />
			<pointLight position={[2.6, 4.2, 1.6]} intensity={14} distance={10} decay={1.4} color="#ffd8a8" />
			<pointLight position={[3.5, 3.0, 7.5]} intensity={6} distance={9} decay={1.5} color="#a8b8ff" />
			<Cast place="OUT" t={t} />
			<Post />
		</>
	);
};

// ---------------------------------------------------------------- camera
// rules (docs/VIDEO_GUIDE.md): people at 2.6-3.5 m with a narrow fov for close faces, chase() for walks, orbits for
// the table, cameras between the seats (never behind someone's head), first-person shots from the hero.
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const RH = (id: string, t: number, up = 0) => headOf('ROOM', id, t, up);
const C0: V3 = [0, 0.9, 0];
const SHAKES: [number, number, number][] = [
	[DROP, DROP + 0.55, 0.06],
	[30.3, 30.6, 0.03],
	[tBossShow, tBossShow + 0.3, 0.02],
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
const pov = (look: (t: number) => V3, fov = 58): CamFn => (t) => {
	const hd = RH('hero', t, 0.06);
	const lk = look(t);
	const dx = lk[0] - hd[0];
	const dz = lk[2] - hd[2];
	const L = Math.hypot(dx, dz) || 1;
	return {pos: [hd[0] + (dx / L) * 0.08, hd[1], hd[2] + (dz / L) * 0.08], look: lk, fov};
};
const midP = (a: V3, c: V3, up = 0): V3 => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + up, (a[2] + c[2]) / 2];
const heroR = (t: number): V3 => {
	const p = stateOf(ROOM.hero, t).pos;
	return [p[0], 1.05, p[2]];
};
const heroO = (t: number): V3 => {
	const p = stateOf(OUT.hero, t).pos;
	return [p[0], 1.05, p[2]];
};
/** the seat-side view of a player: between his neighbours, looking at his face from across the table */
const faceCam = (pl: Pl, t: number, off = 0.35, pitch = 14, dist = 3.1, fov = 40, o: Partial<Station> = {}) => st(t, RH(pl, t + 0.3, -0.12), yawOf(pl) + off, pitch, dist, {fov, creep: 0.18, ...o});
// 1. the door opens, he walks in (camera inside the hall by the right wall)
const CAM_1 = drone([st(0, [0.4, 1.2, -3.7], 0.72, 8, 4.4, {fov: 54, creep: 0.12, drift: -2})]);
// 2. walking to the table: in front of him, the door behind him
const CAM_2 = chase({target: heroR, yaw: -0.35, pitch: 12, dist: 3.5, fov: 50, smooth: 0.35});
// 3. he sits, the boss shuffles and deals: one slow 360 round the big table
const CAM_3 = seq([
	[tDeal0 - 0.1, orbit({target: [0, 0.85, 0], t0: tDeal0 - 0.1, dur: tPick - tDeal0 + 0.1, yaw0: PI / 4, turns: 1, dir: 1, pitch: 38, dist: 2.6, fov: 54, ease: 0.3})],
]);
// 4. cards up: the boss looks, then the hero's POV (closed cards, angry men across)
const CAM_4 = drone([faceCam('boss', tPick, -0.4, 12, 3.2, 38)]);
const CAM_5 = pov((t) => lerpV(spot('hero', 0.5, 0, FELT_Y), RH('boss', t, -0.25), sm((t - tPov - 0.6) / 0.7) * 0.9 + 0.1), 54);
// 5. the bets: each man in turn, the money flying into the middle
const betCam = (pl: Pl, t: number, cut: boolean, side = 0.75) => st(t, midP(RH(pl, t), C0, -0.25), yawOf(pl) + side, 30, 3.3, {fov: 46, creep: 0.15, cut});
const CAM_6 = drone([betCam('army', tBet1.army - 0.05, false), betCam('navy', tBet1.navy - 0.05, true, -0.75), betCam('boss', tBet1.boss - 0.05, true), betCam('hero', tBet1.hero - 0.05, true, -0.75)]);
// 6. ALL IN: the boss's whole stack slides in (low, from the middle of the table)
const CAM_7 = drone([st(tBossAll - 0.15, midP(RH('boss', tBossAll), C0, -0.3), PI + 0.62, 18, 3.2, {fov: 44, creep: 0.2})]);
const CAM_8 = drone([betCam('army', tArmyAll - 0.1, false, 0.62)]);
// 7. the navy man sweats ... and pushes it all in
const CAM_9 = drone([faceCam('navy', 16.1, 0.3, -3, 3.3, 34, {creep: 0.35})]);
const CAM_10 = drone([betCam('navy', tNavyAll - 0.1, false, -0.62)]);
// 8. the hero: one hand, calm
const CAM_11 = drone([st(tHeroAll - 0.1, midP(RH('hero', tHeroAll), C0, -0.3), 0.62, 16, 3.1, {fov: 44, creep: 0.2})]);
// 9. tension: angry eye contact, face after face, then his POV on the boss
const CAM_12 = drone([
	faceCam('boss', 18.7, 0.3, 10, 3.2, 36),
	faceCam('army', 19.6, -0.35, 10, 3.2, 36, {cut: true}),
	faceCam('navy', 20.5, 0.35, -3, 3.2, 34, {cut: true}),
	faceCam('hero', 21.4, -0.3, 10, 3.2, 36, {cut: true}),
]);
const CAM_13 = pov((t) => RH('boss', t, -0.1), 32);
const CAM_14 = orbit({target: [0, 0.95, 0], t0: 23.2, dur: tNavyShow - 23.2, yaw0: PI / 2 + 0.7, turns: 0.06, dir: -1, pitch: 26, dist: 4.4, fov: 46, ease: 0.1});
// 10. the show: three nines, full house, four kings (boss laughs, reaches for the pot), the hero raises his hand
const showCam = (pl: Pl, t: number, cut: boolean) => st(t, spot(pl, CARDS_FWD + 0.05, 0, FELT_Y + 0.1), yawOf(pl) + 0.35, 58, 2.5, {fov: 50, creep: 0.2, cut});
const CAM_15 = drone([showCam('navy', tNavyShow - 0.1, false), faceCam('navy', tNavyShow + 0.65, 0.3, -2, 3.2, 38, {cut: true}), showCam('army', tArmyShow - 0.15, true), faceCam('army', tArmyShow + 0.65, -0.3, 10, 3.2, 38, {cut: true})]);
const CAM_16 = drone([
	st(tBossShow - 0.2, spot('boss', CARDS_FWD + 0.05, 0, FELT_Y + 0.1), PI + 0.35, 58, 2.5, {fov: 48, creep: 0.2}),
	faceCam('boss', tBossShow + 0.6, -0.25, 12, 3.1, 38, {cut: true}),
	st(tReach, midP(RH('boss', tReach), C0, -0.1), PI - 0.6, 22, 3.4, {cut: true, fov: 44, creep: 0.2}),
	faceCam('hero', tRaise - 0.05, 0.35, 6, 3.0, 40, {cut: true, creep: 0.3}),
]);
// 11. DROP: the aces land, the faces
const CAM_17 = drone([
	st(DROP, spot('hero', CARDS_FWD + 0.1, 0, FELT_Y + 0.2), 0.2, 30, 2.6, {fov: 50, creep: 0.25}),
	faceCam('boss', 30.2, 0.3, 12, 3.1, 38, {cut: true}),
	faceCam('army', 30.75, -0.3, 12, 3.1, 38, {cut: true}),
	faceCam('hero', tShades - 0.25, 0.3, 8, 3.0, 38, {cut: true}),
	st(31.85, midP(RH('navy', 31.85), RH('g2', 31.85), -0.2), PI / 2 + 0.9, 14, 3.4, {cut: true, fov: 44}),
]);
// 12. he pulls the pot (a swing round), the case, he stands and walks to the door
const CAM_18 = orbit({target: (t) => lerpV([0, 0.95, -0.4], RH('hero', t, -0.3), 0.45), t0: tPull, dur: tCase - tPull, yaw0: 0.95, turns: 0.3, dir: -1, pitch: 34, dist: 3.4, fov: 46, ease: 0.2});
const CAM_19 = drone([st(tCase, [CASE_P[0] + 0.15, 0.98, CASE_P[2] - 0.05], 0.8, 34, 2.7, {fov: 46, creep: 0.2, drift: 3})]);
const CAM_20 = (t: number): CamPose => {
	const h = heroR(t);
	const a = heroR(t - 0.15);
	const b = heroR(t + 0.15);
	return {pos: [3.3, 1.75, -3.9], look: [(h[0] + a[0] + b[0]) / 3, 1.15, (h[2] + a[2] + b[2]) / 3], fov: 50};
};
// 13. outside: out of the door to the car, the door opens, he gets in, lights, gone
// he walks out of the door TOWARD the camera (face seen), the car waits on the right
const CAM_21 = (t: number): CamPose => {
	const a = heroO(t - 0.15), h = heroO(t), b = heroO(t + 0.15);
	const u = sm((t - tOut) / 2.2);
	return {pos: [6.3 - 0.5 * u, 1.75, 0.95 + 0.15 * u], look: [(h[0] + a[0] + b[0]) / 3, 1.2, (h[2] + a[2] + b[2]) / 3], fov: 46};
};
// high over the open car: his face, the door swinging open, him dropping into the seat
const CAM_22 = drone([st(tCarDoor - 0.15, [2.3, 1.0, 2.6], 0.13, 30, 6.4, {fov: 44, creep: 0.12, drift: 1.2})]);
const CAM_23 = drone([st(tDoorShut - 0.1, carW([0, 0.6, -1.4], 0), 0.85 + PI / 2 - PI / 2, 6, 5.0, {fov: 44, creep: 0.1})]);
const CAM_24 = (t: number): CamPose => {
	const cx = carX(t);
	const u = sm((t - tDrive) / 4);
	const look: V3 = [cx + 1, 0.8, CAR_P0[2]];
	const pos: V3 = [CAR_P0[0] - 5.5 + u * 1.5, 1.4 + u * 3.2, CAR_P0[2] + 3.2 + u * 1.0];
	return {pos, look, fov: 44};
};

const SC = (from: number, fn: (t: number) => React.ReactNode) => (c: {f: number}) => fn(from + c.f / FPS);
const shot = (from: number, cam: CamFn, scene: (t: number) => React.ReactNode, o: Partial<Shot> = {}): Shot => ({at: from, fade: 0, cam: [], pose: DR(cam), scene: SC(from, scene), ...o});
const roomShot = (from: number, cam: CamFn, o: Partial<Shot> = {}, hide?: string[], pv?: boolean) => shot(from, cam, (t) => <Room t={t} cam={DR(cam)(t)} hide={hide} pov={pv} />, o);
const outShot = (from: number, cam: CamFn, o: Partial<Shot> = {}) => shot(from, cam, (t) => <Outside t={t} />, o);
const shots: Shot[] = [
	roomShot(0, CAM_1, {fade: 20}),
	roomShot(1.75, CAM_2),
	roomShot(tDeal0 - 0.1, CAM_3),
	roomShot(tPick, CAM_4),
	roomShot(tPov, CAM_5, {}, ['hero'], true),
	roomShot(tBet1.army - 0.05, CAM_6),
	roomShot(tBossAll - 0.15, CAM_7),
	roomShot(tArmyAll - 0.1, CAM_8),
	roomShot(16.1, CAM_9),
	roomShot(tNavyAll - 0.1, CAM_10),
	roomShot(tHeroAll - 0.1, CAM_11),
	roomShot(18.7, CAM_12),
	roomShot(22.3, CAM_13, {}, ['hero'], true),
	roomShot(23.2, CAM_14),
	roomShot(tNavyShow - 0.1, CAM_15),
	roomShot(tBossShow - 0.2, CAM_16),
	roomShot(DROP, CAM_17, {trans: 'flash', fade: 10}),
	roomShot(tPull, CAM_18),
	roomShot(tCase, CAM_19),
	roomShot(tStand, CAM_20),
	outShot(tOut, CAM_21),
	outShot(tCarDoor - 0.15, CAM_22),
	outShot(tDoorShut - 0.1, CAM_23),
	outShot(tDrive, CAM_24),
];

// ---------------------------------------------------------------- overlays
const Title: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	let pulse = 0;
	if (t >= DROP) {
		const b = (t - DROP) / BT;
		pulse = Math.max(0, 1 - (b - Math.floor(b)) * BT / 0.2);
	}
	if (t > tOut) return null;
	const style: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.063 * width, WebkitTextStroke: `${0.012 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.35)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.085, left: 30, right: 30, textAlign: 'center', transform: `scale(${1 + pulse * 0.06})`, ...style}}>
				<span style={{color: '#ff2a2a'}}>Never bet</span>
				<span style={{color: '#ffffff'}}> against the quiet guy</span>
			</div>
		</AbsoluteFill>
	);
};
const POPS: [number, number, string, string][] = [
	[tBossAll + 0.05, tArmyAll - 0.1, 'ALL IN', '#ffd83a'],
	[tNavyShow + 0.2, tNavyShow + 1.25, 'THREE NINES', '#ffffff'],
	[tArmyShow + 0.05, tArmyShow + 1.25, 'FULL HOUSE', '#ffffff'],
	[tBossShow + 0.05, tReach, 'FOUR KINGS', '#ffffff'],
	[DROP, DROP + 1.6, 'FOUR ACES', '#ffd83a'],
];
const Pops: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	const p = POPS.find(([a, c]) => t >= a && t < c);
	const base: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, WebkitTextStroke: `${0.013 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)'};
	const fade = t > END - 1.0 ? cl((t - END + 1.0) / 0.9) : 0;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{p && <div style={{...base, top: height * 0.78, fontSize: 0.11 * width, color: p[3], transform: `scale(${1.3 - 0.3 * Math.min(1, (t - p[0]) / 0.09)})`}}>{p[2]}</div>}
			{fade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: fade}} />}
		</AbsoluteFill>
	);
};
const ClipGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = React.useState(() => delayRender('clips'));
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		Promise.all([loadClips(), preloadCar()]).then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
const MODELS = [MODEL.lamp];
export const Cards2: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#120c08'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Title />
						<Pops />
						<Audio src={staticFile('cards2/song.wav')} />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
void RM;
// debug: positions for numeric checks (esbuild bundle)
export const __DBG = {ALL, stateOf, headOf, shots, droneAt, SEAT, carW, carX, OUT_CAR: O_CAR};
