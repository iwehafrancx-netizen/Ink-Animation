/**
 * "IShowSpeed Lives in Grandad's Corn" (Dec 2026, long-form 16:9, 60 fps). Engine copied from 7 Days and adapted:
 * timeline (voice timings), poses, actors (lazy pose simulation per visible window, so 15 minutes stay light),
 * faces + talking mouths + barking, the cast renderer, monster claws, camera helpers and the shot list.
 */
import React from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {Actor, actorState, Pose, PoseKey, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, RigAvatar} from '../../engine/roblox/Rig';
import {CamFn, chase, drone, lookFrom, orbit, Station} from '../../engine/roblox/Drone';
import {addLife, SITTING, STAND as LIFE_STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot} from '../../engine/Shots';
import {Timings} from '../../engine/timeline';
import {B, std} from '../town1/Sets';
import TJ from '../../../public/scarecrow/timings.json';
import MOUTH from '../../../public/scarecrow/mouth.json';
import SETS from './faces.json';
import FACEFILES from './facefiles.json';
import {CAM, G} from './Glb';

export const FPS = 60;
export const TT = TJ as Timings;
export const END = TT.duration;
export const FRAMES = Math.round(END * FPS);
export const PI = Math.PI;
export const d = (x: number) => (x * PI) / 180;
const SET = SETS as Record<string, Record<string, string>>;
export const LINE = (id: string) => {
	const l = TT.lines.find((x) => x.id === id);
	if (!l) throw new Error(`no line ${id}`);
	return l;
};
/** start of word i of line id (s); negative i counts from the end */
export const W = (id: string, i = 0) => {
	const w = LINE(id).words;
	return w[i < 0 ? w.length + i : Math.min(i, w.length - 1)].start;
};
export const WE = (id: string, i = -1) => {
	const w = LINE(id).words;
	return w[i < 0 ? w.length + i : Math.min(i, w.length - 1)].end;
};
export const LS = (id: string) => LINE(id).start;
export const LE = (id: string) => LINE(id).end;
/** index of the first word that starts with txt (case-insensitive), from word `from` */
export const WI = (id: string, txt: string, from = 0) => {
	const ws = LINE(id).words;
	for (let i = from; i < ws.length; i++) if (ws[i].text.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(txt.toLowerCase())) return i;
	throw new Error(`word ${txt} not in ${id}`);
};
/** time of the word starting with txt in line id */
export const WT = (id: string, txt: string, from = 0) => W(id, WI(id, txt, from));
export const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
export const f = (t: number, face: string) => ({t, face});
export const mv = (t0: number, t1: number, to: V3, run?: boolean) => ({t0, t1, to, run});
export const tn = (t: number, yaw: number) => ({t, yaw});
export const an = (t: number, clip: string, w = 1, speed = 1): AnimKey => ({t, clip, w, speed});
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => {
	const u = cl(x);
	return u * u * (3 - 2 * u);
};
export const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

// ---------------------------------------------------------------- poses
export const SIT = (o: Partial<Pose> = {}): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
export const FLOOR = (o: Partial<Pose> = {}): Partial<Pose> => ({ll: [d(88), 0, d(-3)], rl: [d(88), 0, d(3)], rootY: -2.05, la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], ...o});
export const LIE = (o: Partial<Pose> = {}): Partial<Pose> => FLOOR({torso: [d(84), 0, 0], ll: [d(2), 0, d(-3)], rl: [d(2), 0, d(3)], head: [d(-4), 0, 0], la: [d(-70), 0, d(-8)], ra: [d(-70), 0, d(8)], ...o});
export const BARK: Partial<Pose> = {torso: [d(-22), 0, 0], head: [d(34), 0, 0], la: [d(70), 0, d(-12)], le: [d(75), 0, 0], ra: [d(70), 0, d(12)], re: [d(75), 0, 0], lk: [d(-18), 0, 0], rk: [d(-18), 0, 0], rootY: -0.25};
export const BARK2: Partial<Pose> = {...BARK, torso: [d(-28), 0, 0], head: [d(44), 0, d(6)]};
export const BARK_SIT: Partial<Pose> = SIT({torso: [d(-10), 0, 0], head: [d(14), 0, 0], la: [d(75), 0, d(-10)], le: [d(70), 0, 0], ra: [d(75), 0, d(10)], re: [d(70), 0, 0]});
export const HUNCH: Partial<Pose> = {waist: [d(-40), 0, 0], torso: [d(-4), 0, 0], ll: [d(18), 0, d(-4)], rl: [d(18), 0, d(4)], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], rootY: -0.3};
export const MONSTER: Partial<Pose> = {...HUNCH, la: [d(58), 0, d(-14)], le: [d(35), 0, 0], ra: [d(58), 0, d(14)], re: [d(35), 0, 0], head: [d(36), 0, d(14)]};
export const MONSTER2: Partial<Pose> = {...MONSTER, head: [d(38), 0, d(-12)]};
export const GRAB: Partial<Pose> = {...HUNCH, la: [d(95), 0, d(10)], le: [d(25), 0, 0], ra: [d(95), 0, d(-10)], re: [d(25), 0, 0], head: [d(30), 0, d(10)]};
export const FOURS: Partial<Pose> = {waist: [d(-72), 0, 0], torso: [d(-8), 0, 0], head: [d(68), 0, 0], la: [d(80), 0, d(-8)], le: [d(12), 0, 0], ra: [d(80), 0, d(8)], re: [d(12), 0, 0], ll: [d(30), 0, d(-6)], rl: [d(30), 0, d(6)], lk: [d(-45), 0, 0], rk: [d(-45), 0, 0], rootY: -0.75};
/** the monster stands up straight and poses for a camera ("what's up chat") */
export const POSE_CHAT: Partial<Pose> = {torso: [d(4), 0, 0], la: [d(20), 0, d(-20)], ra: [d(150), 0, d(20)], re: [d(30), 0, 0], head: [d(4), 0, d(-8)]};
export const HEART: Partial<Pose> = {lh: [-0.25, 1.35, -1.0], rh: [0.25, 1.35, -1.0], hw: [1, 1, 0], head: [d(-4), 0, d(6)], torso: [d(2), 0, 0]};
export const DANCE_A: Partial<Pose> = {la: [d(140), 0, d(-40)], ra: [d(30), 0, d(40)], torso: [d(4), 0, d(8)], head: [d(6), 0, d(10)], ll: [d(20), 0, 0], lk: [d(-30), 0, 0]};
export const DANCE_B: Partial<Pose> = {la: [d(30), 0, d(-40)], ra: [d(140), 0, d(40)], torso: [d(4), 0, d(-8)], head: [d(6), 0, d(-10)], rl: [d(20), 0, 0], rk: [d(-30), 0, 0]};
export const ARGUE: Partial<Pose> = {...HUNCH, waist: [d(-25), 0, 0], ra: [d(100), 0, d(-10)], re: [d(10), 0, 0], la: [d(40), 0, d(-30)], le: [d(60), 0, 0], head: [d(20), 0, d(8)]};
export const ARGUE2: Partial<Pose> = {...HUNCH, waist: [d(-25), 0, 0], la: [d(100), 0, d(10)], le: [d(10), 0, 0], ra: [d(40), 0, d(30)], re: [d(60), 0, 0], head: [d(22), 0, d(-8)]};
export const SIUUU: Partial<Pose> = {la: [d(-20), 0, d(-55)], ra: [d(-20), 0, d(55)], torso: [d(16), 0, 0], head: [d(26), 0, 0], ll: [0, 0, d(-14)], rl: [0, 0, d(14)]};
export const SPIN: Partial<Pose> = {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], ll: [d(10), 0, 0], rl: [d(-10), 0, 0]};
export const TUCK: Partial<Pose> = {ll: [d(70), 0, d(-6)], rl: [d(70), 0, d(6)], lk: [d(-90), 0, 0], rk: [d(-90), 0, 0], la: [d(40), 0, d(-20)], ra: [d(40), 0, d(20)], le: [d(80), 0, 0], re: [d(80), 0, 0]};
export const FALL: Partial<Pose> = {la: [d(160), 0, d(-30)], ra: [d(160), 0, d(30)], head: [d(20), 0, 0], ll: [d(20), 0, d(-10)], rl: [d(-10), 0, d(10)]};
export const KICK_BACK: Partial<Pose> = {rl: [d(-50), 0, 0], rk: [d(-70), 0, 0], la: [d(20), 0, d(-35)], ra: [d(-20), 0, d(30)], torso: [d(-8), 0, 0], head: [d(-14), 0, 0]};
export const KICK: Partial<Pose> = {rl: [d(80), 0, 0], rk: [0, 0, 0], ll: [d(-10), 0, 0], la: [d(30), 0, d(-50)], ra: [d(-10), 0, d(45)], torso: [d(10), 0, 0], head: [d(-6), 0, 0]};
export const LOOK_UP: Partial<Pose> = {head: [d(30), 0, 0], torso: [d(4), 0, 0]};
export const LOOK_DOWN: Partial<Pose> = {head: [d(-24), 0, 0]};
export const SCARED: Partial<Pose> = {la: [d(45), 0, d(-10)], le: [d(70), 0, 0], ra: [d(45), 0, d(10)], re: [d(70), 0, 0], torso: [d(-8), 0, 0]};
export const POINT: Partial<Pose> = {ra: [d(90), d(-10), d(-6)], re: [d(4), 0, 0], head: [d(4), 0, 0]};
export const WHISPER: Partial<Pose> = {rh: [0.35, 1.2, -0.75], hw: [0, 1, 0], head: [d(-6), d(14), d(-8)], torso: [d(-10), d(6), 0]};
export const PHONE: Partial<Pose> = {rh: [0.35, 0.35, -1.25], lh: [-0.2, 0.3, -1.2], hw: [1, 1, 0], head: [d(-22), 0, 0]};
/** holding a phone up to film (arm out, phone at eye height) */
export const FILM: Partial<Pose> = {rh: [0.5, 1.25, -1.9], hw: [0, 1, 0], head: [d(-2), 0, 0], la: [d(10), 0, d(-6)]};
export const WRITE: Partial<Pose> = SIT({rh: [0.35, 0.65, -1.5], hw: [0, 1, 0], head: [d(-26), 0, 0], la: [d(40), 0, d(4)], torso: [d(-8), 0, 0]});
export const BOARD: Partial<Pose> = {ra: [d(150), 0, d(-6)], re: [d(10), 0, 0], head: [d(10), 0, 0]};
export const HANDS_HIPS: Partial<Pose> = {lh: [-1.55, -0.5, 0.1], rh: [1.55, -0.5, 0.1], hw: [1, 1, 0], le: [d(90), 0, 0], re: [d(90), 0, 0], torso: [d(4), 0, 0], head: [d(6), 0, 0]};
export const CHEER: Partial<Pose> = {la: [d(165), 0, d(-20)], ra: [d(165), 0, d(20)], head: [d(14), 0, 0], torso: [d(6), 0, 0]};
export const WAVE: Partial<Pose> = {ra: [d(160), 0, d(25)], re: [d(20), 0, 0], head: [d(6), 0, d(-6)]};
export const HOLD_HAND_L: Partial<Pose> = {lh: [-1.3, -0.55, -0.3], hw: [1, 0, 0]};
export const HOLD_HAND_R: Partial<Pose> = {rh: [1.3, -0.55, -0.3], hw: [0, 1, 0]};
export const SWING: Partial<Pose> = {ra: [d(150), 0, d(-40)], re: [d(30), 0, 0], la: [d(150), 0, d(-20)], le: [d(30), 0, 0], torso: [d(-10), d(-20), 0]};
export const SIP: Partial<Pose> = SIT({rh: [0.15, 1.2, -0.7], hw: [0, 1, 0], head: [d(-2), 0, 0]});
export const HUG_SELF: Partial<Pose> = FLOOR({la: [d(60), 0, d(30)], le: [d(100), 0, 0], ra: [d(60), 0, d(-30)], re: [d(100), 0, 0], head: [d(-20), 0, 0], torso: [d(-14), 0, 0], ll: [d(60), 0, d(-3)], rl: [d(60), 0, d(3)], lk: [d(-70), 0, 0], rk: [d(-70), 0, 0]});
export const CARRIED: Partial<Pose> = {la: [d(40), 0, d(-30)], ra: [d(40), 0, d(30)], ll: [d(10), 0, d(-8)], rl: [d(-10), 0, d(8)], head: [d(-6), 0, 0]};

// ---------------------------------------------------------------- actors
export type Place = 'farm' | 'town';
export interface Act extends Actor {
	anims?: AnimKey[];
	ground?: boolean;
	posFn?: (t: number) => V3 | undefined;
	yawFn?: (t: number) => number | undefined;
	rHand?: (t: number) => React.ReactNode;
	lHand?: (t: number) => React.ReactNode;
	talk?: string[];
	barks?: [number, number][];
	runMul?: number;
	/** eyes glow (yellow headlight light) when visible at night */
	eyes?: boolean | number | ((t: number) => number);
	/** worn on the head */
	hat?: 'straw' | 'cowboy' | 'cap' | 'veil' | 'post' | 'flat' | ((t: number) => string | undefined);
	/** a scarecrow on a pole: post + crossbar drawn behind them */
	pole?: boolean;
	/** straw poking out of sleeves/collar */
	straw?: boolean;
	/** long straw fingers */
	fingers?: boolean | ((t: number) => boolean);
}
export const ALL: Record<Place, Record<string, Act>> = {farm: {}, town: {}};
/** register an actor; life: fill quiet time with small actions inside its visible windows */
export const reg = (pl: Place, id: string, a: Act, life?: 'stand' | 'sit') => {
	ALL[pl][id] = life ? (addLife(a, END, {mode: life, pool: life === 'sit' ? SITTING : LIFE_STAND, only: a.vis}) as Act) : a;
	return id;
};
export const HEIGHT: Record<string, number> = {dad: 1.2, grandad: 1.2, doug: 1.18, speed_mon: 2.3, speed_crow: 2.3, speed_crow_tr: 2.3, speed_shirt: 2.3, speed_messi: 2.3, mom: 1.16, fogg: 1.2, gary: 1.2, rosa: 1.16, principal: 1.18, pizza_guy: 1.15, grandma: 1.08, mayor: 1.2, lunchlady: 1.15, doctor: 1.18};
export const hOf = (a: Act) => (HEIGHT[a.avatar] ?? 1) * (a.size ?? 1);
export const stateOf = (a: Act, t: number) => {
	const s = actorState(a, t);
	const p = a.posFn?.(t);
	const y = a.yawFn?.(t);
	return {...s, pos: p ?? s.pos, yaw: y ?? s.yaw, walking: p ? false : s.walking};
};
/** lazy pose simulation over the actor's visible span only */
const PCACHE = new Map<Act, {t0: number; poses: Pose[]}>();
export const poseAt = (a: Act, t: number): Pose => {
	let c = PCACHE.get(a);
	if (!c) {
		const vs = a.vis ?? [[0, END]];
		const t0 = Math.max(0, Math.min(...vs.map((v) => v[0])) - 1.0);
		const t1 = Math.min(END + 0.5, Math.max(...vs.map((v) => v[1])) + 0.5);
		const ks = (a.keys ?? [{t: 0, pose: 'idle'}]).map((x) => ({...x, t: Math.max(0, x.t - t0)}));
		c = {t0, poses: simulate(ks, t1 - t0, FPS)};
		PCACHE.set(a, c);
	}
	const i = Math.max(0, Math.min(c.poses.length - 1, Math.round((t - c.t0) * FPS)));
	return c.poses[i];
};
export const headOf = (a: Act, t: number, up = 0): V3 => {
	const s = stateOf(a, t);
	const P = poseAt(a, t);
	const w = Math.abs(P.waist?.[0] ?? 0);
	const kk = STUD * hOf(a) * 2.0;
	const fwd = kk * Math.sin(w);
	return [s.pos[0] + Math.sin(s.yaw) * fwd, s.pos[1] + STUD * hOf(a) * (4.5 + P.rootY) - kk * (1 - Math.cos(w)) + up, s.pos[2] + Math.cos(s.yaw) * fwd];
};
export const H = (pl: Place, id: string, up = 0) => (t: number) => headOf(ALL[pl][id], t, up);
export const yawOfA = (pl: Place, id: string) => (t: number) => stateOf(ALL[pl][id], t).yaw;
export const mouthAt = (t: number) => (MOUTH as number[])[Math.floor(t * 30)] ?? 0;
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end + 0.05);
export const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'] ?? SET.crowd;
	const line = lineAt(t);
	if (a.barks?.some(([b0, b1]) => t >= b0 && t < b1)) {
		const open = Math.floor((t + a.start[0]) / 0.17) % 2 === 0;
		if (a.fs === 'crow' || a.fs === 'crowN') return open ? set.siuuu : set.glow;
		return open ? set.bark ?? 'bark_open' : set.barkS ?? 'bark_shut';
	}
	if (a.fs === 'crow' || a.fs === 'crowN') return set[face] ?? set.neutral;
	if (a.fs === 'sack') {
		const bl = (t + ((a.start[0] * 3.7 + a.start[2]) % 4)) % 4.6 < 0.12 && face === 'neutral';
		return bl ? set.blink : set[face] ?? set.neutral;
	}
	if (line && a.talk?.includes(line.id)) {
		if (a.fs === 'speed') return mouthAt(t) > 0.25 ? set.wide ?? set.neutral : set.neutral;
		const m = mouthAt(t);
		const step = Math.floor(t / 0.1) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		// talk with the character's OWN face (its eyes stay, only the mouth moves); never swap to another face style
		const FF = FACEFILES as Record<string, string>;
		const base = [set[face], set.talk, set.neutral].find((b) => b && FF[`${b} talk1`]);
		if (kk === 0) return base ?? set.talk ?? set.neutral;
		return base ? FF[`${base} talk${kk}`] : `tse_neutral_talk${kk}`;
	}
	const blink = (t + ((a.start[0] * 3.7 + a.start[2]) % 3)) % 3.4 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy') && a.fs !== 'speed';
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};

// ---------------------------------------------------------------- props
const clawGeo = (() => {
	const g = new THREE.ConeGeometry(0.11, 1.15, 6);
	g.translate(0, 0.575, 0);
	g.rotateX(PI);
	return g;
})();
const clawMat = new THREE.MeshStandardMaterial({color: '#141012', roughness: 0.35, metalness: 0.2});
export const Claws: React.FC = () => (
	<group position={[0, -0.15, 0]}>
		{[-0.33, -0.11, 0.11, 0.33].map((x, i) => (
			<mesh key={i} geometry={clawGeo} material={clawMat} position={[x, 0, -0.12]} rotation={[0.35 + Math.abs(x) * 0.2, 0, x * 0.5]} castShadow />
		))}
		<mesh geometry={clawGeo} material={clawMat} position={[0.45, 0.25, 0.1]} rotation={[0.2, 0, 0.9]} scale={0.7} />
	</group>
);
/** a phone held in the hand; lit = screen glowing (filming) */
export const PhoneProp: React.FC<{lit?: boolean; face?: boolean}> = ({lit = true, face}) => (
	<group position={[-0.3, 0.05, 0]} rotation={face ? [0, PI / 2, 0] : [-PI / 2, 0, PI / 2]} scale={1 / STUD}>
		<B p={[0, 0, 0]} s={[0.085, 0.17, 0.014]} m={std('#1a1c22', 0.3, 0.3)} round={0.006} />
		<mesh position={[0, 0, 0.008]}>
			<planeGeometry args={[0.074, 0.15]} />
			<meshBasicMaterial color={lit ? [0.9, 1.1, 1.5] : [0.05, 0.05, 0.06]} toneMapped={false} />
		</mesh>
		<mesh position={[0, 0, -0.008]} rotation={[0, PI, 0]}>
			<planeGeometry args={[0.074, 0.15]} />
			<meshBasicMaterial color={lit ? [0.9, 1.1, 1.5] : [0.05, 0.05, 0.06]} toneMapped={false} />
		</mesh>
	</group>
);
export const Notebook: React.FC = () => (
	<group position={[-0.3, 0.05, -0.1]} rotation={[-PI / 2, 0, PI / 2]} scale={1 / STUD}>
		<B p={[0, 0, 0]} s={[0.17, 0.22, 0.02]} m={std('#2f6fd0', 0.7)} round={0.004} />
		<B p={[0, 0, 0.012]} s={[0.15, 0.2, 0.005]} m={std('#fbfaf2', 0.9)} />
	</group>
);
export const Cone: React.FC<{c: string}> = ({c}) => (
	<group position={[-0.2, 0.3, -0.2]} scale={1 / STUD}>
		<mesh position={[0, 0.06, 0]} rotation={[PI, 0, 0]}>
			<coneGeometry args={[0.045, 0.14, 10]} />
			<meshStandardMaterial color="#d6a35a" roughness={0.8} />
		</mesh>
		<mesh position={[0, 0.15, 0]}>
			<sphereGeometry args={[0.055, 12, 10]} />
			<meshStandardMaterial color={c} roughness={0.7} />
		</mesh>
	</group>
);
export const Mug: React.FC = () => (
	<group position={[-0.3, 0.2, -0.15]} scale={1 / STUD}>
		<mesh>
			<cylinderGeometry args={[0.045, 0.04, 0.1, 12]} />
			<meshStandardMaterial color="#c8392f" roughness={0.6} />
		</mesh>
	</group>
);
export const Poker: React.FC = () => (
	<group position={[0, -0.3, 0]} rotation={[0.2, 0, 0]} scale={1 / STUD}>
		<mesh position={[0, -0.35, 0]}>
			<cylinderGeometry args={[0.012, 0.012, 0.8, 6]} />
			<meshStandardMaterial color="#2a2a2e" roughness={0.4} metalness={0.7} />
		</mesh>
	</group>
);
export const Whistle: React.FC = () => (
	<group position={[0, 0.2, -0.2]} scale={1 / STUD}>
		<B p={[0, 0, 0]} s={[0.06, 0.035, 0.035]} m={std('#e8c030', 0.3, 0.6)} round={0.012} />
	</group>
);
/** a held soccer ball (Jay carries it) */
export const HeldBall: React.FC = () => (
	<group position={[0, -0.5, -0.4]} scale={1 / STUD}>
		<mesh>
			<sphereGeometry args={[0.11, 16, 12]} />
			<meshStandardMaterial color="#f4f4f0" roughness={0.5} />
		</mesh>
	</group>
);

// ---------------------------------------------------------------- cast renderer
const fingerGeo = (() => {
	const g = new THREE.CylinderGeometry(0.035, 0.07, 1.5, 5);
	g.translate(0, -0.75, 0);
	return g;
})();
const twigMat = new THREE.MeshStandardMaterial({color: '#6b4a26', roughness: 0.9});
const strawMat = new THREE.MeshStandardMaterial({color: '#e2bd5a', roughness: 0.85});
const strawGeo = (() => {
	const g = new THREE.CylinderGeometry(0.012, 0.02, 0.55, 3);
	g.translate(0, 0.27, 0);
	return g;
})();
/** a tuft of straw (local studs), pointing along -y by default */
export const Tuft: React.FC<{p?: V3; r?: V3; n?: number; len?: number}> = ({p = [0, 0, 0], r = [PI, 0, 0], n = 7, len = 1}) => (
	<group position={p} rotation={r}>
		{Array.from({length: n}, (_, i) => (
			<mesh key={i} geometry={strawGeo} material={strawMat} rotation={[((i * 37) % 9) * 0.07 - 0.3, i * 0.9, ((i * 53) % 7) * 0.08 - 0.25]} scale={[1, len * (0.7 + ((i * 29) % 5) * 0.12), 1]} />
		))}
	</group>
);
/** long twig fingers, as long as garden rakes */
export const Fingers: React.FC = () => (
	<group position={[0, -0.25, 0]}>
		{[-0.33, -0.11, 0.11, 0.33].map((x, i) => (
			<mesh key={i} geometry={fingerGeo} material={twigMat} position={[x, 0, -0.08]} rotation={[0.25 + Math.abs(x) * 0.3, 0, x * 0.4]} castShadow />
		))}
		<mesh geometry={fingerGeo} material={twigMat} position={[0.42, 0.25, 0.1]} rotation={[0.2, 0, 0.9]} scale={0.6} />
		<Tuft p={[0, 0.55, 0]} r={[0, 0, 0]} n={6} len={0.8} />
	</group>
);
const capMat = (c: string) => new THREE.MeshStandardMaterial({color: c, roughness: 0.85});
const CAPS: Record<string, THREE.Material> = {flat: capMat('#5d5448'), post: capMat('#22305a'), veil: new THREE.MeshStandardMaterial({color: '#fbfbff', roughness: 0.6, transparent: true, opacity: 0.85, side: THREE.DoubleSide})};
/** hats in head-local studs (head centre at the origin, top of the head at about y 0.6, face towards -z) */
export const Hat: React.FC<{kind: string}> = ({kind}) => {
	if (kind === 'cowboy') return <G id="cowboyhat" p={[0, 0.42, 0.05]} s={2.75 / 0.44} />;
	if (kind === 'straw')
		return (
			<>
				<G id="strawhat" p={[0, 0.5, 0]} s={3.3 / 0.5} tint="#b8913e" />
				{/* straw hair poking out under the brim */}
				{Array.from({length: 9}, (_, i) => {
					const a = -PI * 0.72 + (i / 8) * PI * 1.44; // around the back and sides (the face is at a = PI)
					return <Tuft key={i} p={[Math.sin(a) * 0.95, 0.45, -Math.cos(a) * 0.95 * -1]} r={[PI - 0.5 * Math.cos(a), 0, 0.5 * Math.sin(a)]} n={5} len={0.75} />;
				})}
			</>
		);
	if (kind === 'flat' || kind === 'post' || kind === 'cap')
		return (
			<group position={[0, 0.5, 0.02]}>
				<mesh material={CAPS[kind === 'post' ? 'post' : 'flat']} scale={[1.08, 0.42, 1.12]}>
					<sphereGeometry args={[1, 20, 10, 0, PI * 2, 0, PI / 2]} />
				</mesh>
				<mesh material={CAPS[kind === 'post' ? 'post' : 'flat']} position={[0, 0.04, -0.95]} scale={[0.95, 0.06, 0.55]}>
					<sphereGeometry args={[1, 16, 8]} />
				</mesh>
			</group>
		);
	if (kind === 'veil')
		return (
			<group position={[0, 0.55, 0.2]}>
				<mesh material={CAPS.veil} position={[0, -0.9, 0.55]} rotation={[0.12, 0, 0]}>
					<cylinderGeometry args={[0.85, 1.5, 2.6, 18, 1, true, -PI * 0.7, PI * 1.4]} />
				</mesh>
				<mesh position={[0, 0.1, 0]}>
					<torusGeometry args={[0.85, 0.08, 6, 20]} />
					<meshStandardMaterial color="#f7e4ec" roughness={0.6} />
				</mesh>
			</group>
		);
	return null;
};
/** the wooden post + crossbar a scarecrow hangs on (world space, behind the actor) */
export const Pole: React.FC<{p: V3; yaw: number; h: number; arm?: number}> = ({p, yaw, h, arm = 1}) => (
	<group position={[p[0], 0, p[2]]} rotation={[0, yaw, 0]}>
		<mesh position={[0, (p[1] + h * 0.8) / 2, -0.2 * arm]} castShadow receiveShadow material={POLE_MAT}>
			<boxGeometry args={[0.13, p[1] + h * 0.8, 0.13]} />
		</mesh>
		<mesh position={[0, p[1] + h * 0.68, -0.2 * arm]} castShadow material={POLE_MAT}>
			<boxGeometry args={[h * 1.05 * arm, 0.11, 0.11]} />
		</mesh>
	</group>
);
const POLE_MAT = new THREE.MeshStandardMaterial({color: '#6e5232', roughness: 0.95});
const valOr = <X,>(v: X | ((t: number) => X) | undefined, t: number): X | undefined => (typeof v === 'function' ? (v as (t: number) => X)(t) : v);
/** when IShowSpeed wears Leo's white trainers (set by scenes.tsx) */
export const SHOE_WIN = {t0: -1, t1: -1};
const SHOE_W = new THREE.MeshStandardMaterial({color: '#f4f4f0', roughness: 0.6});
const SHOE_R = new THREE.MeshStandardMaterial({color: '#c83a30', roughness: 0.6});
const TWIG = new THREE.MeshStandardMaterial({color: '#6b4a2a', roughness: 0.9});
/** Leo's white trainers on a scarecrow foot (studs), twig toes poking out of the front */
const Shoe: React.FC = () => (
	<group position={[0, 0.25, -0.12]}>
		<mesh position={[0, 0, 0]} material={SHOE_W} castShadow><boxGeometry args={[1.12, 0.62, 1.5]} /></mesh>
		<mesh position={[0, -0.3, 0]} material={SHOE_R}><boxGeometry args={[1.18, 0.14, 1.56]} /></mesh>
		{[-0.3, -0.05, 0.2].map((z, i) => <mesh key={i} position={[0, 0.32, z - 0.25]} material={SHOE_R}><boxGeometry args={[0.7, 0.05, 0.07]} /></mesh>)}
		{[-0.32, -0.1, 0.12, 0.34].map((x, i) => (
			<mesh key={x} position={[x, -0.08, -0.95 - (i % 2) * 0.08]} rotation={[PI / 2 - 0.15, 0, (x * 0.6)]} material={TWIG} castShadow>
				<cylinderGeometry args={[0.07, 0.09, 0.55, 5]} />
			</mesh>
		))}
	</group>
);
export const Cast: React.FC<{pl: Place; t: number; hide?: string[]; night?: boolean}> = ({pl, t, hide, night}) => (
	<>
		{Object.entries(ALL[pl]).map(([id, a]) => {
			if (hide?.includes(id)) return null;
			const s = stateOf(a, t);
			if (!s.visible) return null;
			const wt = s.walkT * (s.run ? a.runMul ?? 1 : 1);
			const fing = valOr(a.fingers, t);
			const hat = valOr(a.hat, t);
			const eyes = valOr<number | boolean>(a.eyes as never, t);
			const eyeK = typeof eyes === 'number' ? eyes : eyes ? (night ? 1 : 0) : 0;
			const h = eyeK > 0 ? headOf(a, t, 0.05) : null;
			const shoe = t >= SHOE_WIN.t0 && t < SHOE_WIN.t1 && a.avatar.startsWith('speed_') ? <Shoe /> : undefined;
			const tuftR = a.straw ? <Tuft p={[0, 0.35, 0]} r={[0, 0, 0]} n={6} len={0.7} /> : null;
			return (
				<group key={id}>
					<RigAvatar
						name={a.avatar}
						pos={s.pos}
						yaw={s.yaw}
						pose={poseAt(a, t)}
						anim={animAt(a.anims, t, s.walking, wt, s.run, wt)}
						face={faceFor(a, s.face, t)}
						size={a.size}
						ground={a.ground}
						rHand={a.rHand?.(t) ?? (fing ? <Fingers /> : tuftR)}
						lHand={a.lHand?.(t) ?? (fing ? <Fingers /> : tuftR)}
						lFoot={shoe}
						rFoot={shoe}
						headProp={
							<>
								{hat && <Hat kind={hat} />}
								{a.straw && <Tuft p={[0, -0.55, 0]} r={[0, 0, 0]} n={9} len={0.9} />}
							</>
						}
					/>
					{a.pole && <Pole p={s.pos} yaw={s.yaw} h={STUD * hOf(a) * 5} />}
					{h && <pointLight position={[h[0] + Math.sin(s.yaw) * 1.2, h[1], h[2] + Math.cos(s.yaw) * 1.2]} color="#ffd36a" intensity={3.2 * eyeK} distance={7} decay={1.4} />}
				</group>
			);
		})}
	</>
);
export const Post: React.FC<{night?: boolean; sat?: number}> = ({night, sat}) => (
	<EffectComposer multisampling={4}>
		<Bloom intensity={night ? 0.8 : 0.45} luminanceThreshold={0.82} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={sat ?? (night ? 0.05 : 0.18)} />
		<Vignette offset={0.3} darkness={night ? 0.55 : 0.3} />
		<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
	</EffectComposer>
);

// ---------------------------------------------------------------- cameras
export type TF = (t: number) => V3;
const smoothV = (fn: TF, t: number, win = 0.3): V3 => {
	const n = 7;
	const o: V3 = [0, 0, 0];
	for (let i = 0; i < n; i++) {
		const p = fn(t + ((i / (n - 1)) - 0.5) * win);
		o[0] += p[0] / n;
		o[1] += p[1] / n;
		o[2] += p[2] / n;
	}
	return o;
};
export interface CamO {
	/** yaw offset from the subject's facing (0 = straight in front) */
	off?: number;
	pitch?: number;
	dist?: number;
	fov?: number;
	/** head height offset of the look target (m) */
	up?: number;
	/** slow sideways swing (rad/s) and push (m/s, negative = in) */
	drift?: number;
	push?: number;
	/** fixed world yaw instead of the subject's facing */
	yaw?: number;
	/** facing sampled at this time (default: shot start) */
	at?: number;
}
/** on a person: in front of them (their facing at shot start + off), drifting slowly; follows them if they move */
export const onA = (pl: Place, id: string, t0: number, o: CamO = {}): CamFn => {
	const a = ALL[pl][id];
	if (!a) throw new Error(`no actor ${pl}.${id}`);
	const baseYaw = o.yaw ?? stateOf(a, o.at ?? t0 + 0.05).yaw + (o.off ?? 0);
	const dr = o.drift ?? 0.035;
	return (t) => {
		const tg = smoothV((x) => headOf(a, x, o.up ?? -0.22), t, 0.35);
		const dt = t - t0;
		return lookFrom(tg, baseYaw + dr * dt, (o.pitch ?? 5) + dt * 0.15, Math.max(2.1, (o.dist ?? 3.0) + (o.push ?? -0.05) * dt), o.fov ?? 42);
	};
};
/** two people in one frame: looks at the middle of their heads from the side both face most (side = 1 / -1 picks it) */
export const onTwo = (pl: Place, a: string, b: string, t0: number, o: CamO & {side?: 1 | -1} = {}): CamFn => {
	const A = ALL[pl][a];
	const Bb = ALL[pl][b];
	const pa = headOf(A, t0 + 0.05);
	const pb = headOf(Bb, t0 + 0.05);
	const line = yawTo(pa, pb);
	const fa = stateOf(A, t0 + 0.05).yaw;
	const fb = stateOf(Bb, t0 + 0.05).yaw;
	const n1 = line + PI / 2;
	const n2 = line - PI / 2;
	const score = (y: number) => Math.cos(y - fa) + Math.cos(y - fb);
	const base = o.yaw ?? (o.side ? (o.side > 0 ? n1 : n2) : score(n1) >= score(n2) ? n1 : n2) + (o.off ?? 0);
	const sep = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]);
	const dist = o.dist ?? Math.max(3.0, sep * 1.25 + 1.6);
	const dr = o.drift ?? 0.03;
	return (t) => {
		const m = smoothV((x) => {
			const p = headOf(A, x, o.up ?? -0.3);
			const q = headOf(Bb, x, o.up ?? -0.3);
			return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
		}, t, 0.4);
		const dt = t - t0;
		return lookFrom(m, base + dr * dt, (o.pitch ?? 6) + dt * 0.1, dist + (o.push ?? -0.04) * dt, o.fov ?? 45);
	};
};
/** a fixed spot (wide / establishing), drifting */
export const onP = (p: V3, yaw: number, pitch: number, dist: number, t0: number, o: {fov?: number; drift?: number; push?: number; rise?: number} = {}): CamFn => (t) => {
	const dt = t - t0;
	return lookFrom([p[0], p[1] + (o.rise ?? 0) * dt, p[2]], yaw + (o.drift ?? 0.025) * dt, pitch, dist + (o.push ?? -0.08) * dt, o.fov ?? 48);
};
/** follow a runner/walker from a side relative to their heading */
export const run = (pl: Place, id: string, o: {off?: number; pitch?: number; dist?: number; fov?: number; up?: number; yaw?: number} = {}): CamFn => {
	const a = ALL[pl][id];
	return chase({target: (t) => headOf(a, t, o.up ?? -0.4), yaw: o.yaw ?? o.off ?? 0.6, yawOf: o.yaw === undefined ? (t) => stateOf(a, t).yaw : undefined, pitch: o.pitch ?? 6, dist: o.dist ?? 4.5, fov: o.fov ?? 50, smooth: 0.35});
};
export const circle = (pl: Place, id: string, t0: number, dur: number, o: {yaw0?: number; turns?: number; pitch?: number; dist?: number; fov?: number; up?: number; dir?: 1 | -1} = {}): CamFn => {
	const a = ALL[pl][id];
	return orbit({target: (t) => headOf(a, t, o.up ?? -0.3), t0, dur, yaw0: o.yaw0 ?? stateOf(a, t0 + 0.05).yaw - 0.6, turns: o.turns ?? 0.25, dir: o.dir ?? 1, pitch: o.pitch ?? 6, dist: o.dist ?? 3.2, fov: o.fov ?? 45});
};
export const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 48, ...o});
export {drone, chase, orbit, lookFrom};
/** camera shake for screams / slams (decays over [t0, t1]) */
export const SH = (cam: CamFn, amp = 0, t0 = 0, t1 = 0): CamFn => (t: number): CamPose => {
	const p = cam(t);
	if (!amp || t < t0 || t > t1) return p;
	const s = amp * (1 - (t - t0) / (t1 - t0));
	const ox = Math.sin(t * 91) * s;
	const oy = Math.cos(t * 77) * s;
	return {...p, pos: [p.pos[0] + ox, p.pos[1] + oy, p.pos[2]], look: [p.look[0] + ox * 0.5, p.look[1] + oy * 0.5, p.look[2]]};
};

// ---------------------------------------------------------------- shots
export type SceneFn = (t: number) => React.ReactNode;
export const SHOTS: Shot[] = [];
export const SHOT_INFO: {t: number; pl: Place; src?: string}[] = [];
/** a shot from time `from` (s): camera fn + scene fn (absolute time) */
/** closed rooms: cameras of that place are kept inside this box (min x,y,z / max x,y,z) so they never sit in a wall */
export const ROOM_BOX: Partial<Record<Place, [V3, V3]>> = {};
const boxed = (cam: CamFn, pl: Place): CamFn => (t) => {
	const bx = ROOM_BOX[pl];
	const p = cam(t);
	if (!bx) return p;
	const c = (v: number, i: number) => Math.min(bx[1][i], Math.max(bx[0][i], v));
	return {...p, pos: [c(p.pos[0], 0), c(p.pos[1], 1), c(p.pos[2], 2)]};
};
export const S = (from: number, cam: CamFn, pl: Place, scene: SceneFn, o: Partial<Shot> = {}) => {
	SHOT_INFO.push({t: from, pl, src: (globalThis as any).__SHOT_SRC ? new Error().stack?.split('\n')[2] : undefined});
	const cb = boxed(cam, pl);
	SHOTS.push({
		at: from,
		fade: 0,
		cam: [],
		pose: cb,
		scene: (c: {f: number}) => {
			const t = from + c.f / FPS;
			CAM.pos = cb(t).pos as V3;
			CAM.t = t;
			return scene(t);
		},
		...o,
	});
};
