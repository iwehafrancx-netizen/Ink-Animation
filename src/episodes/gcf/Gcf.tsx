/**
 * "Grandma's cool friends" (Dec 2026): Roblox music meme Short. No narrator: the whole video is cut to the song
 * (public/gcf/song.wav, beat map public/gcf/beats.json: full bass 0-7 s, quiet 7-25.3 s, DROP at 25.36 s).
 * Story: Grandma and her grandson buy ice cream; three skater bullies knock the boy's cone down and steal Grandma's;
 * Grandma calmly makes ONE call; the old riders' club in a garage answers, puts on shades; on the drop the bikes roar
 * out, circle the bullies, the bullies flee, the boy gets a giant cone, Grandma rides off on the back of a chopper.
 */
import React, {useMemo} from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor, actorState, AVATARS, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {CamFn, chase, drone, droneAt, orbit, seq, Station} from '../../engine/roblox/Drone';
import {addLife, blocksLens, Leg, LifeAct, route, SITTING, STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, std, TodLights} from '../town1/Sets';
import {LakeStreet} from '../swap/Lake';
import {BIKE, CardTable, Chair, Chopper, Cone, FlipPhone, GAR, Garage, Handset, IceVan, RotaryPhone, SCOOP, Skateboard, Splat, VAN} from './Props';
import BEATS from '../../../public/gcf/beats.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const GCF_FPS = 60;
const FPS = GCF_FPS;
const BT0 = (BEATS as {beats: number[]}).beats;
/** v3 (Dec 4): 8 beats of the quiet part were added to the song after beat 20, so the fight plays slower */
const DT = BT0[20] - BT0[12];
const S = (t: number) => t + DT;
export const GCF_END = 39.0 + DT;
const END = GCF_END;
export const GCF_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const BT = BT0.map((x, i) => (i >= 20 ? x + DT : x));
const b = (i: number) => BT[i];
const PI = Math.PI;
const G = 0;
const SW = 0.12;
const d = (x: number) => (x * PI) / 180;
const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const f = (t: number, face: string) => ({t, face});
const mv = (t0: number, t1: number, to: V3, run?: boolean) => ({t0, t1, to, run});
const tp = (t: number, to: V3) => mv(t, t, to);
const tn = (t: number, yaw: number) => ({t, yaw});
const an = (t: number, clip: string, w = 1, speed = 1): AnimKey => ({t, clip, w, speed});
const W = (a: number, c: number): [number, number] => [a, c];
const yawTo = (a: V3, c: V3) => Math.atan2(c[0] - a[0], c[2] - a[2]);
const DROP = b(45);

// ---------------------------------------------------------------- poses
const RIDE: Partial<Pose> = {ll: [d(78), 0, d(-10)], rl: [d(78), 0, d(10)], lk: [d(-38), 0, 0], rk: [d(-38), 0, 0], rootY: -2, lh: [-1.2, 0.72, -1.75], rh: [1.2, 0.72, -1.75], hw: [1, 1, 0], torso: [d(-3), 0, 0], head: [d(4), 0, 0]};
const RIDE_CROSS: Partial<Pose> = {...RIDE, lh: undefined, rh: undefined, hw: [0, 0, 0], la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0], head: [d(6), 0, 0]};
const RIDE_FIST: Partial<Pose> = {...RIDE, rh: undefined, hw: [1, 0, 0], ra: [d(165), 0, d(25)], re: [d(20), 0, 0], head: [d(14), 0, 0]};
const RIDE_BACK: Partial<Pose> = {...RIDE, lh: [-0.9, -0.1, -1.4], rh: [0.9, -0.1, -1.4], hw: [1, 1, 0]};
const RIDE_BACK_FIST: Partial<Pose> = {...RIDE_BACK, rh: undefined, hw: [1, 0, 0], ra: [d(170), 0, d(20)], re: [d(10), 0, 0], head: [d(12), 0, d(-8)]};
const SKATE: Partial<Pose> = {ll: [d(22), 0, d(-14)], rl: [d(-14), 0, d(14)], lk: [d(-32), 0, 0], rk: [d(-22), 0, 0], rootY: -0.28, la: [d(30), 0, d(-48)], ra: [d(20), 0, d(58)], torso: [d(-6), d(-10), 0], head: [d(6), d(12), 0]};
const SKATE2: Partial<Pose> = {...SKATE, la: [d(15), 0, d(-62)], ra: [d(35), 0, d(40)], torso: [d(-10), d(-14), 0]};
const SWIPE: Partial<Pose> = {...SKATE, ra: [d(70), d(-30), d(-70)], re: [d(10), 0, 0], torso: [d(-6), d(30), 0]};
const HOLD1: Partial<Pose> = {ra: [d(28), 0, d(-6)], re: [d(62), 0, 0]};
const LICK: Partial<Pose> = {rh: [0.5, 1.15, -0.8], hw: [0, 1, 0], head: [d(-4), 0, 0]};
const PHONE_LOOK: Partial<Pose> = {rh: [0.25, 0.35, -1.3], hw: [0, 1, 0], head: [d(-22), 0, 0], torso: [d(-4), 0, 0]};
const PHONE_PRESS: Partial<Pose> = {rh: [0.25, 0.35, -1.3], lh: [-0.05, 0.42, -1.3], hw: [1, 1, 0], head: [d(-24), 0, 0], torso: [d(-5), 0, 0]};
const PHONE_EAR: Partial<Pose> = {rh: [1.0, 1.6, -0.35], hw: [0, 1, 0], head: [d(2), 0, d(-10)], la: [d(10), 0, d(-6)]};
const SIT_EAR: Partial<Pose> = {...PHONE_EAR, ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2};
const COUNT: Partial<Pose> = {rh: [1.05, 1.3, -1.0], hw: [0, 1, 0], head: [d(4), 0, d(6)], la: [d(10), 0, d(-8)]};
const COUNT2: Partial<Pose> = {...COUNT, rh: [1.0, 1.15, -1.1]};
const KNUCKLE_A: Partial<Pose> = {lh: [-0.2, 0.25, -1.25], rh: [0.18, 0.35, -1.2], hw: [1, 1, 0], torso: [d(-6), 0, 0], head: [d(-8), 0, 0]};
const KNUCKLE_B: Partial<Pose> = {lh: [-0.1, 0.4, -1.2], rh: [0.28, 0.25, -1.25], hw: [1, 1, 0], torso: [d(-6), d(6), 0], head: [d(-4), d(-8), 0]};
const SHADES_ON: Partial<Pose> = {rh: [0.35, 1.65, -0.9], lh: [-0.35, 1.65, -0.9], hw: [1, 1, 0], head: [d(6), 0, 0]};
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
const CARDS: Partial<Pose> = SIT({lh: [-0.3, 0.25, -1.3], rh: [0.3, 0.3, -1.3], hw: [1, 1, 0], head: [d(-14), 0, 0]});
const HOLD_HEAD: Partial<Pose> = {ra: [d(84), 0, d(-4)], re: [d(4), 0, 0], torso: [d(8), d(-6), 0], head: [d(16), d(10), 0], la: [d(40), 0, d(30)], le: [d(70), 0, 0]};
const WM1: Partial<Pose> = {la: [d(170), 0, d(-20)], ra: [d(30), 0, d(20)], torso: [d(-14), 0, 0], head: [d(-6), 0, 0], ll: [d(20), 0, 0], rl: [d(-18), 0, 0]};
const WM2: Partial<Pose> = {la: [d(30), 0, d(-20)], ra: [d(170), 0, d(20)], torso: [d(-14), 0, 0], head: [d(-6), 0, 0], ll: [d(-18), 0, 0], rl: [d(20), 0, 0]};
const LOOKDOWN: Partial<Pose> = {head: [d(-14), 0, 0], torso: [d(-6), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]};
const GIANT: Partial<Pose> = {lh: [-0.55, -0.05, -1.2], rh: [0.55, -0.05, -1.2], hw: [1, 1, 0], head: [d(14), 0, 0]};
const POLISH_A: Partial<Pose> = {torso: [d(-35), 0, 0], waist: [d(-15), 0, 0], rh: [0.6, -1.2, -1.3], hw: [0, 1, 0], head: [d(-15), 0, 0], la: [d(10), 0, d(-10)]};
const POLISH_B: Partial<Pose> = {...POLISH_A, rh: [0.1, -1.1, -1.4]};
const HEADTURN = (yaw: number): Partial<Pose> => SIT({head: [d(4), yaw, 0], torso: [0, yaw * 0.25, 0]});

// ---------------------------------------------------------------- rides (skateboards + bikes): position over time
interface TK {
	t: number;
	x: number;
	z: number;
}
interface Track {
	pos: V3[];
	yaw: number[];
	dist: number[];
	lean: number[];
	speed: number[];
}
const NF = GCF_FRAMES + 2;
const crAt = (ks: TK[], t: number): [number, number] => {
	if (t <= ks[0].t) return [ks[0].x, ks[0].z];
	const n = ks.length;
	if (t >= ks[n - 1].t) return [ks[n - 1].x, ks[n - 1].z];
	let i = 0;
	while (i < n - 2 && ks[i + 1].t <= t) i++;
	const p0 = ks[Math.max(0, i - 1)];
	const p1 = ks[i];
	const p2 = ks[i + 1];
	const p3 = ks[Math.min(n - 1, i + 2)];
	// time-correct Catmull-Rom (tangents = real velocities): no overshoot when the keys are unevenly spaced in time
	// (the old uniform version shot a bike 15 m ahead and back = "the bike disappeared", Dec 4)
	const h = Math.max(1e-6, p2.t - p1.t);
	const u = (t - p1.t) / h;
	const v1 = (a: number, c: number, ta: number, tc: number) => (c - a) / Math.max(1e-6, tc - ta);
	const herm = (a: number, bb: number, c: number, e: number) => {
		const m1 = (i === 0 ? v1(bb, c, p1.t, p2.t) : v1(a, c, p0.t, p2.t)) * h;
		const m2 = (i + 2 > n - 1 ? v1(bb, c, p1.t, p2.t) : v1(bb, e, p1.t, p3.t)) * h;
		const u2 = u * u;
		const u3 = u2 * u;
		return (2 * u3 - 3 * u2 + 1) * bb + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2;
	};
	return [herm(p0.x, p1.x, p2.x, p3.x), herm(p0.z, p1.z, p2.z, p3.z)];
};
const makeTrack = (ks: TK[], yaw0: number, y = 0): Track => {
	const tr: Track = {pos: [], yaw: [], dist: [], lean: [], speed: []};
	let yaw = yaw0;
	let dist = 0;
	let prev = crAt(ks, 0);
	for (let i = 0; i < NF; i++) {
		const t = i / FPS;
		const p = crAt(ks, t);
		const nx = crAt(ks, t + 1 / FPS);
		const vx = (nx[0] - p[0]) * FPS;
		const vz = (nx[1] - p[1]) * FPS;
		const sp = Math.hypot(vx, vz);
		if (sp > 0.4) yaw = Math.atan2(vx, vz);
		dist += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
		prev = p;
		tr.pos.push([p[0], y, p[1]]);
		tr.yaw.push(yaw);
		tr.dist.push(dist);
		tr.speed.push(sp);
	}
	for (let i = 0; i < NF; i++) {
		const a = tr.yaw[Math.max(0, i - 2)];
		const c = tr.yaw[Math.min(NF - 1, i + 2)];
		let dy = c - a;
		while (dy > PI) dy -= 2 * PI;
		while (dy < -PI) dy += 2 * PI;
		const rate = (dy * FPS) / 4;
		tr.lean.push(Math.max(-0.38, Math.min(0.38, -rate * tr.speed[i] * 0.05)));
	}
	return tr;
};
const fr = (t: number) => Math.max(0, Math.min(NF - 1, Math.round(t * FPS)));
const at = (tr: Track, t: number) => ({pos: tr.pos[fr(t)], yaw: tr.yaw[fr(t)], dist: tr.dist[fr(t)], lean: tr.lean[fr(t)], speed: tr.speed[fr(t)]});
const rot = (yaw: number, x: number, z: number): [number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

// ---------------------------------------------------------------- the street (Willow Lake road runs along z)
const VAN_P: V3 = [2.3, 0, 8.0];
const VENDOR: V3 = [VAN_P[0] - 0.35, VAN.floor, 7.4];
const BOY_BUY: V3 = [3.95, SW, 7.9];
const GMA_BUY: V3 = [4.55, SW, 6.7];
const K: V3 = [3.95, SW, 2.4];
const GM: V3 = [4.6, SW, 3.1];
const K_CHARGE: V3 = [4.59, SW, 2.18];
const K_BACK: V3 = [4.05, SW, 2.45];
const L_STOP: V3 = [3.0, G, 4.25];
const L_GMA: V3 = [5.15, SW, 2.55];
const L_LICK: V3 = [5.25, SW, 1.95];
const L_VIA: V3 = [4.3, SW, 1.6];
const P_RUN: V3 = [-3.5, G, 3.6];
const B2_STOP: V3 = [1.6, G, 5.6];
const B3_STOP: V3 = [2.4, G, 6.4];
const C: V3 = [-0.2, G, 1.4];
const L_MID: V3 = [0.2, G, 1.6];
const B2_MID: V3 = [-0.35, G, 1.15];
const B3_MID: V3 = [-0.4, G, 1.95];
const SPLAT: V3 = [4.25, SW - 0.11, 1.8];

// bullies' skate tracks: they glide in from far down the road
const skateKeys = (x: number, delay: number, stop: V3): TK[] => [
	{t: 0, x, z: -34},
	{t: 5.34 + delay, x, z: -16.5},
	{t: 7.3 + delay, x, z: -4.2},
	{t: 8.13 + delay, x: x + 0.1, z: stop[2] - 1.85},
	{t: 8.5 + delay, x: (x + stop[0]) / 2, z: stop[2] - 0.45},
	{t: 8.85 + delay, x: stop[0], z: stop[2]},
	{t: 9.2 + delay, x: stop[0], z: stop[2]},
];
const SK_L = makeTrack(skateKeys(3.1, 0, L_STOP), 0, 0.125);
const SK_B2 = makeTrack(skateKeys(2.4, 0.25, B2_STOP).map((q, i) => (i === 3 ? {...q, z: 0.6} : q)), 0, 0.125);
const SK_B3 = makeTrack(skateKeys(1.8, 0.45, B3_STOP), 0, 0.125);
const OFF_L = 8.9;
const OFF_B2 = 9.15;
const OFF_B3 = 9.35;

// bikes: straight up the road, a clockwise circle round the bullies, then turn in and stop facing them
const CR_X = 2.95;
const CR_Z = 4.9;
const STOP_K = 0.74;
const RING_V = 12.0;
const ell = (a: number, k = 1): [number, number] => [C[0] + CR_X * k * Math.cos(a), C[2] + CR_Z * k * Math.sin(a)];
const T_STOP = S(30.25);
const [LANE_X, ENTRY_Z] = ell(d(-150));
const bikeKeys = (i: number): {ks: TK[]; stopA: number} => {
	const te = S(28.3) + i * 0.3;
	const ks: TK[] = [{t: 0, x: LANE_X, z: ENTRY_Z - 12 * (te - 0)}, {t: te - 1.0, x: LANE_X, z: ENTRY_Z - 12}, {t: te, x: LANE_X, z: ENTRY_Z}];
	let a = d(-150);
	for (let t = te + 0.1; t <= T_STOP + 1e-6; t += 0.1) {
		// even speed round the ellipse: angle step = distance / local radius
		a -= (RING_V * 0.1) / Math.hypot(CR_X * Math.sin(a), CR_Z * Math.cos(a));
		const [x, z] = ell(a);
		ks.push({t, x, z});
	}
	const [sx, sz] = ell(a, STOP_K);
	ks.push({t: T_STOP + 0.35, x: sx, z: sz});
	ks.push({t: T_STOP + 0.5, x: sx, z: sz});
	return {ks, stopA: a};
};
// riders in arrival order (bk5 leads), bk1 = the boss, stops next to the boy and Grandma
const ORDER = ['bk5', 'bk4', 'bk2', 'bk1', 'bk3'];
const BIKE_COL: Record<string, [string, string]> = {bk1: ['#1a1a1e', '#ff6a1a'], bk2: ['#b8202e', '#ffd040'], bk3: ['#2a3a8a', '#e0e8ff'], bk4: ['#2f5a34', '#ffb02e'], bk5: ['#8a2a7a', '#ff9ad8']};
const FINAL_T = b(65);
const finalKeys = (id: string, stop: V3, base: TK[]): TK[] => {
	const lane: Record<string, [number, number]> = {bk1: [0.1, 0], bk5: [-1.6, 0.35], bk4: [1.7, 0.6], bk3: [-0.6, 0.95]};
	const L = lane[id];
	if (!L) return base;
	const t0 = FINAL_T + L[1];
	return [
		...base,
		{t: t0, x: stop[0], z: stop[2]},
		{t: t0 + 0.45, x: (stop[0] + L[0]) / 2 + 0.4, z: stop[2] - 1.6},
		{t: t0 + 1.0, x: L[0], z: -3.5},
		{t: t0 + 1.6, x: L[0], z: -10},
		{t: t0 + 2.2, x: L[0], z: -17.5},
		{t: t0 + 2.8, x: L[0], z: -26},
		{t: t0 + 3.4, x: L[0], z: -35},
	];
};
const BIKES: Record<string, Track> = {};
const BIKE_STOP: Record<string, V3> = {};
ORDER.forEach((id, i) => {
	const {ks, stopA} = bikeKeys(i);
	const stop: V3 = [ell(stopA, STOP_K)[0], G, ell(stopA, STOP_K)[1]];
	BIKE_STOP[id] = stop;
	BIKES[id] = makeTrack(finalKeys(id, stop, ks), 0);
});
const wheelieAt = (t: number) => {
	const u = t - FINAL_T - 0.35;
	if (u < 0) return 0;
	return Math.min(0.32, u * 1.4) * (1 + 0.12 * Math.sin(u * 9)) * (u > 2.2 ? Math.max(0, 1 - (u - 2.2) * 2) : 1);
};
const seatAt = (id: string, t: number, back = false) => {
	const s = at(BIKES[id], t);
	const wh = id === 'bk1' ? wheelieAt(t) : 0;
	const z = back ? BIKE.backZ : BIKE.seatZ;
	const yy = back ? BIKE.backY : BIKE.seatY;
	// pitch round the rear wheel contact
	const dz = z - BIKE.rearZ;
	const zz = BIKE.rearZ + dz * Math.cos(wh) - yy * Math.sin(wh);
	const y = yy * Math.cos(wh) + dz * Math.sin(wh);
	const [ox, oz] = rot(s.yaw, 0, zz);
	return {pos: [s.pos[0] + ox, y, s.pos[2] + oz] as V3, yaw: s.yaw, tilt: [-wh, 0, s.lean] as V3};
};

// ---------------------------------------------------------------- the cast
interface RideState {
	pos: V3;
	yaw: number;
	tilt?: V3;
}
interface Act extends Actor {
	anims?: AnimKey[];
	tilt?: (t: number) => V3 | undefined;
	ground?: boolean;
	ride?: (t: number) => RideState | undefined;
	rHand?: (t: number) => React.ReactNode;
}
const AV_H: Record<string, number> = {};
const HT: Record<string, number> = {bk1: 1.15, bk2: 1.2, bk3: 1.25, bk4: 1.2, bk5: 1.16, grandma: 1.1, lunchlady: 1.15};
const hOf = (a: Act) => (a.size ?? 1) * (HT[a.avatar] ?? 1);
/** held in the hand, in metres (hand frame: -y = along the fingers, -z = up when the forearm points forward) */
const Held: React.FC<{a: Act; p?: V3; r?: V3; children: React.ReactNode}> = ({a, p = [0, -0.2, 0], r = [-PI / 2, 0, 0], children}) => {
	const h = (AVATARS.get(a.avatar)?.data.height ?? 1) * (a.size ?? 1);
	return (
		<group position={p} rotation={r} scale={1 / (STUD * h)}>
			{children}
		</group>
	);
};
void AV_H;
/** Roblox-size props in the fist (user, Dec 4: "I didn't see that she was holding a phone"): the hand block is ~0.33 m,
 * so a held object must be bigger than the hand and STICK OUT past the fingers (only its end is inside the fist). */
const PHONE_IN_HAND = {p: [0, -0.02, 0.05] as V3, r: [PI, 0, 0] as V3, s: [3.6, 3.1, 2.6] as V3};
/** looking at the phone: it stands UP out of the fist, screen towards her face */
const PHONE_LOOK_IN_HAND = {p: [-0.3, 0.05, 0] as V3, r: [-PI / 2, 0, PI / 2] as V3};
const HANDSET_IN_HAND = {p: [0, -0.1, 0.05] as V3, r: [0, 0, PI / 2] as V3, s: 1.7};

const tBuyK = b(4);
const tBuyG = b(5);
// v3 story (user, Dec 4): the leader SNATCHES the boy's cone, the boy tries to get it back and is PUSHED to the ground;
// Grandma drops her cone, steps up with her fists ready, and they push HER to the ground too; from the ground she calls.
const tTake = b(14);
const tKnock = tTake;
const tKidGo = b(18);
const tPushK = BT0[20];
const tDropC = tPushK + 0.25;
const tGmaGo = 13.0;
const tPushG = 14.8;
const tPhone = b(27);
const tPress = b(28);
const tEar = b(28) + 0.32;
const tUp = b(29) + 1.0;
const L_SW: V3 = [3.75, SW, 4.4];
const KR: V3 = [3.98, SW, 3.5];
const KF: V3 = [4.12, SW, 2.88];
const GF: V3 = [4.32, SW, 3.78];
const GD: V3 = [4.95, SW, 3.25];
const K_SIDE: V3 = [5.35, SW, 2.65];
const B2_VIA: V3 = [3.9, SW, 5.45];
const B2_P: V3 = [4.25, SW, 4.55];
const B2_BACK: V3 = B2_STOP;
const GSPLAT: V3 = [4.72, SW, 2.72];
const PUSH_L: Partial<Pose> = {la: [d(88), 0, d(2)], le: [d(4), 0, 0], ra: [d(150), 0, d(8)], re: [d(20), 0, 0], torso: [d(-12), d(-16), 0], head: [d(-2), 0, 0], ll: [d(-12), 0, 0], rl: [d(18), 0, 0]};
const PUSH2: Partial<Pose> = {la: [d(88), 0, d(4)], ra: [d(88), 0, d(-4)], le: [d(4), 0, 0], re: [d(4), 0, 0], torso: [d(-14), 0, 0], ll: [d(-14), 0, 0], rl: [d(20), 0, 0]};
const CONE_UP: Partial<Pose> = {ra: [d(160), 0, d(8)], re: [d(12), 0, 0], la: [d(20), 0, d(-12)], head: [d(8), 0, 0], torso: [d(4), d(10), 0]};
const REACH_UP: Partial<Pose> = {la: [d(150), 0, d(-8)], ra: [d(150), 0, d(8)], torso: [d(4), 0, 0], head: [d(18), 0, 0]};
const FALLSIT: Partial<Pose> = {ll: [d(84), 0, d(-10)], rl: [d(80), 0, d(10)], lk: [d(-18), 0, 0], rk: [d(-26), 0, 0], rootY: -2, torso: [d(16), 0, 0], la: [d(-38), 0, d(-16)], ra: [d(-38), 0, d(16)], le: [d(10), 0, 0], re: [d(10), 0, 0], head: [d(-2), 0, 0]};
const FALL_CRY: Partial<Pose> = {...FALLSIT, la: [d(70), 0, d(10)], le: [d(110), 0, 0], ra: [d(70), 0, d(-10)], re: [d(110), 0, 0], head: [d(-12), 0, 0], torso: [d(-4), 0, 0]};
const FIGHT_A: Partial<Pose> = {lh: [-0.35, 1.1, -1.3], rh: [0.4, 0.75, -0.9], hw: [1, 1, 0], torso: [d(-8), d(10), 0], head: [d(-4), 0, 0], ll: [d(-10), 0, d(-8)], rl: [d(14), 0, d(8)]};
const FIGHT_B: Partial<Pose> = {...FIGHT_A, lh: [-0.4, 0.75, -0.9], rh: [0.35, 1.1, -1.4], torso: [d(-8), d(-10), 0]};
const SIT_PH = (o: Partial<Pose>): Partial<Pose> => ({...FALLSIT, ...o, torso: [d(8), 0, 0]});
const STREET: Record<string, Act> = {
	gma: {
		avatar: 'grandma', fs: 'gma', start: GMA_BUY, yaw0: -PI / 2,
		moves: [mv(b(6) + 0.1, 7.55, GM), mv(tGmaGo, tGmaGo + 0.7, GF), mv(tPushG + 0.05, tPushG + 0.32, GD)],
		turns: [tn(b(5) + 0.25, PI - 0.25), tn(7.6, -PI / 2 - 0.35), tn(tTake + 0.1, yawTo(GM, L_SW)), tn(tPushK + 0.1, yawTo(GM, KF)), tn(tGmaGo, yawTo(GM, GF)), tn(tGmaGo + 0.7, yawTo(GF, L_SW)), tn(tPushG + 1.0, yawTo(GD, L_SW)), tn(b(26), 1.2), tn(b(41) - 0.3, -0.5), tn(b(50), yawTo(GD, C)), tn(S(32.1), yawTo(GD, K)), tn(b(61) - 0.4, -0.2)],
		keys: [
			k(0, 'idle'), k(1.0, 'talkR'), k(b(5) - 0.15, 'reach'), k(b(5) + 0.15, HOLD1), k(7.6, HOLD1), k(tTake + 0.05, 'shock', 'pop'), k(9.2, HOLD1), k(tPushK + 0.12, 'shock', 'pop'), k(tPushK + 0.7, 'hipsIK'),
			k(tGmaGo, 'idle'), ...Array.from({length: 4}, (_, i) => k(tGmaGo + 0.7 + i * 0.26, i % 2 ? FIGHT_B : FIGHT_A, i ? 'light' : 'pop')),
			k(tPushG + 0.06, 'shock', 'pop'), k(tPushG + 0.25, FALLSIT, 'pop'), k(tPushG + 1.3, {...FALLSIT, head: [d(4), d(-25), 0]}), k(b(26), {...FALLSIT, head: [d(-4), 0, 0]}),
			k(tPhone, SIT_PH(PHONE_LOOK), 'pop'), k(tPress, SIT_PH(PHONE_PRESS)), k(tEar, SIT_PH(PHONE_EAR), 'pop'), k(tEar + 0.8, SIT_PH(PHONE_EAR)), k(tUp, 'hipsIK'), k(b(41), 'hipsIK'),
			k(b(42), COUNT, 'pop'), k(b(42) + 0.25, COUNT2), k(b(43), COUNT, 'pop'), k(b(43) + 0.25, COUNT2), k(b(44), COUNT, 'pop'), k(b(44) + 0.3, 'hipsIK'),
			k(S(28.2), 'hipsIK'), k(b(56), 'laugh'), k(S(32.1), 'cheer', 'pop'), k(S(32.9), 'hipsIK'), k(b(61), 'idle'), k(b(62) - 0.2, SHADES_ON, 'pop'), k(b(62) + 0.12, 'hipsIK'),
			k(b(63) - 0.08, RIDE_BACK), k(b(64), RIDE_BACK_FIST, 'pop'), k(b(64) + 0.5, RIDE_BACK), k(b(66), RIDE_BACK_FIST, 'pop'), k(b(67), RIDE_BACK),
		],
		anims: [an(0, 'idle', 0.4), an(tPushG, 'idle', 0), an(tUp, 'idle', 0.4), an(b(56), 'laugh', 0.5), an(S(32.1), 'idle', 0.3), an(S(35.2), 'idle', 0)],
		faces: [f(0, 'smile'), f(b(4), 'happy'), f(b(5) + 0.1, 'laugh'), f(5.0, 'smile'), f(tTake + 0.05, 'shock'), f(9.0, 'sus'), f(tPushK + 0.1, 'shock'), f(tPushK + 0.9, 'angry'), f(tPushG + 0.05, 'shock'), f(tPushG + 0.35, 'pain'), f(tPushG + 1.3, 'angry'), f(b(26), 'smirk'), f(tPress + 0.15, 'smile'), f(b(41), 'smirk'), f(b(56), 'laugh'), f(S(32.1), 'happy'), f(b(61), 'smirk'), f(b(62), 'cool'), f(b(64), 'coolgrin')],
		ride: (t) => (t >= b(63) - 0.02 ? seatAt('bk1', t, true) : undefined),
		rHand: (t) => (t >= tBuyG && t < tDropC ? <Held a={STREET.gma}><Cone scoops={[SCOOP.choc, SCOOP.van]} bite={Math.min(1, Math.max(0, (t - 4) / 6)) * 0.6} /></Held> : t >= tPhone && t < S(23.0) ? <Held a={STREET.gma} p={t < tEar ? PHONE_LOOK_IN_HAND.p : PHONE_IN_HAND.p} r={t < tEar ? PHONE_LOOK_IN_HAND.r : PHONE_IN_HAND.r}><group scale={PHONE_IN_HAND.s}><FlipPhone open={t > tPhone + 0.2 ? 1 : 0} lit={t > tPress} /></group></Held> : null),
	},
	kid: {
		avatar: 'milo', fs: 'kid', size: 0.8, start: BOY_BUY, yaw0: -PI / 2,
		moves: [mv(b(6), 7.5, K), mv(tKidGo + 0.05, tKidGo + 0.65, KR), mv(tPushK + 0.05, tPushK + 0.32, KF), mv(tUp, tUp + 0.6, K_SIDE), mv(b(57) - 0.7, b(57), [4.15, SW, 2.55])],
		turns: [tn(b(4) + 0.2, -0.5), tn(b(4) + 0.8, -PI / 2), tn(7.55, -PI / 2 - 0.25), tn(tTake + 0.25, yawTo(K, L_STOP)), tn(9.3, yawTo(K, L_SW)), tn(tKidGo + 0.65, yawTo(KR, L_SW)), tn(tPushG, yawTo(KF, GD)), tn(tPushG + 1.2, -1.6), tn(tUp + 0.6, yawTo(K_SIDE, GD) - 0.3), tn(b(43), yawTo(K_SIDE, GD)), tn(b(50), yawTo(K_SIDE, C)), tn(b(57), -PI / 2 - 0.2)],
		keys: [
			k(0, 'idle'), k(b(3), 'reach'), k(b(4), 'cheer', 'pop'), k(b(4) + 0.4, HOLD1), k(5.5, LICK), k(5.8, HOLD1), k(6.4, LICK), k(6.7, HOLD1), k(tTake - 0.02, 'shock', 'pop'), k(8.7, LOOKDOWN), k(b(16), 'sad'),
			k(tKidGo, 'idle'), k(tKidGo + 0.7, REACH_UP, 'pop'), k(tKidGo + 0.9, 'reach'), k(tKidGo + 1.05, REACH_UP), k(tKidGo + 1.2, 'reach'),
			k(tPushK + 0.06, 'shock', 'pop'), k(tPushK + 0.22, FALLSIT, 'pop'), k(tPushK + 0.9, FALL_CRY), k(tPushG + 0.1, {...FALLSIT, head: [d(4), d(20), 0]}, 'pop'), k(tPushG + 1.2, FALL_CRY), k(tUp, 'sad'),
			k(b(43), 'lookUp'), k(b(45), 'idle'), k(S(28.2), 'scared'), k(b(56), 'cheer', 'pop'), k(S(31.9), 'idle'), k(b(58), GIANT, 'pop'), k(b(59), 'cheer', 'pop'), k(b(60), GIANT),
			k(b(66), 'cheer', 'pop'), k(b(67), GIANT),
		],
		anims: [an(b(4), 'cheer', 0.5), an(b(4) + 0.6, 'idle', 0.3), an(8.7, 'sad', 0.5), an(tKidGo, 'idle', 0.3), an(tPushK, 'idle', 0), an(tUp, 'sad', 0.5), an(b(41), 'idle', 0.3), an(b(56), 'cheer', 0.5), an(b(58), 'idle', 0.3)],
		faces: [f(0, 'happy'), f(b(4), 'joy'), f(b(5), 'happy'), f(tTake, 'shock'), f(8.8, 'teary'), f(tKidGo, 'angry'), f(tPushK + 0.05, 'shock'), f(tPushK + 0.3, 'pain'), f(tPushK + 0.8, 'teary'), f(tPushG, 'shock'), f(tPushG + 0.6, 'teary'), f(tUp, 'sus'), f(b(43), 'shock'), f(S(28.2), 'shock'), f(b(56), 'joy'), f(b(58), 'love'), f(b(59), 'joy')],
		rHand: (t) => (t >= tBuyK && t < tTake ? <Held a={STREET.kid}><Cone scoops={[SCOOP.mint, SCOOP.pink]} bite={Math.min(1, Math.max(0, (t - 5.5) / 2)) * 0.5} /></Held> : null),
	},
	vendor: {
		avatar: 'lunchlady', fs: 'vendor', start: VENDOR, yaw0: PI / 2, ground: false,
		turns: [tn(b(4) + 0.2, PI / 2 + 0.35), tn(b(5) + 0.2, PI / 2), tn(tKnock, PI / 2 - 0.6), tn(b(57), PI / 2 - 0.6)],
		keys: [k(0, HOLD1), k(b(3) + 0.1, 'reach'), k(b(4) + 0.1, HOLD1), k(b(4) + 0.4, 'reach'), k(b(5) + 0.1, 'wave'), k(b(6), 'idle'), k(tKnock + 0.05, 'shock', 'pop'), k(b(16), 'mouthCover'), k(b(19), 'cross'), k(tPushK + 0.1, 'shock', 'pop'), k(tPushK + 0.8, 'mouthCover'), k(tPushG + 0.1, 'handsOnHead', 'pop'), k(tPushG + 1.5, 'cross'), k(b(58), 'cheer', 'pop'), k(b(60), 'wave')],
		anims: [an(b(58), 'cheer', 0.5)],
		faces: [f(0, 'smile'), f(b(4), 'happy'), f(tKnock, 'shock'), f(b(19), 'sus'), f(tPushK + 0.1, 'shock'), f(S(28.2), 'shock'), f(b(58), 'cheer')],
		rHand: (t) => (t < tBuyK ? <Held a={STREET.vendor}><Cone scoops={[SCOOP.mint, SCOOP.pink]} /></Held> : t < tBuyG ? <Held a={STREET.vendor}><Cone scoops={[SCOOP.choc, SCOOP.van]} /></Held> : null),
	},
	// the bullies (skate in, then on foot)
	leader: {
		avatar: 'remy', fs: 'bully', start: L_STOP, yaw0: yawTo(L_STOP, K),
		ride: (t) => (t < OFF_L ? {...at(SK_L, t), yaw: at(SK_L, t).yaw + 0.55} : undefined),
		moves: [mv(9.0, 9.55, L_SW), mv(DROP + 0.1, S(27.6), L_MID), mv(b(55) + 0.05, S(33.0), [-11, G, 6.5], true)],
		turns: [tn(OFF_L, yawTo(L_STOP, K) - 0.3), tn(9.6, yawTo(L_SW, K)), tn(tKidGo + 0.3, yawTo(L_SW, KR)), tn(tGmaGo + 0.3, yawTo(L_SW, GF)), tn(tPushG + 0.6, yawTo(L_SW, GD) + 0.3), tn(b(41), yawTo(L_SW, GD)), tn(S(28.2), yawTo(L_MID, [3, 0, -4])), tn(S(29.0), yawTo(L_MID, P_RUN) + 0.3), tn(S(30.4), yawTo(L_MID, P_RUN))],
		keys: [
			k(0, SKATE), k(6.2, SKATE2), k(6.9, SKATE), k(tTake - 0.12, SWIPE, 'pop'), k(tTake + 0.2, {...SKATE, ...HOLD1}), k(OFF_L, HOLD1), k(9.6, 'laugh', 'pop'), k(9.85, LICK), k(10.15, HOLD1), k(10.25, 'pointLaugh'),
			k(tKidGo + 0.55, CONE_UP, 'pop'), k(tPushK - 0.06, PUSH_L, 'pop'), k(tPushK + 0.4, CONE_UP), k(tPushK + 0.6, 'laugh'), k(12.3, LICK), k(12.6, HOLD1), k(13.2, 'laugh'),
			k(tPushG - 0.08, PUSH_L, 'pop'), k(tPushG + 0.4, 'laugh'), k(16.2, LICK), k(16.5, 'pointLaugh'), k(17.4, 'laugh'), k(b(26), 'laugh'), k(b(28), 'pointLaugh'), k(b(29), 'idle'),
			k(b(41), 'pointLaugh', 'pop'), k(b(42), 'laugh'), k(DROP, 'idle'), k(S(28.2), 'scared'), k(b(52), 'handsOnHead'), k(b(54), 'scared'), k(b(55), 'shock', 'pop'), k(b(56), 'idle'),
		],
		anims: [an(9.6, 'laugh', 0.5), an(10.3, 'idle', 0.3), an(tPushK + 0.6, 'laugh', 0.45), an(12.3, 'idle', 0.3), an(13.2, 'laugh', 0.4), an(14.5, 'idle', 0.3), an(tPushG + 0.4, 'biglaugh', 0.5), an(b(29), 'idle', 0.3), an(b(41), 'laugh', 0.5), an(DROP, 'idle', 0.3)],
		faces: [f(0, 'smug'), f(tTake - 0.1, 'laugh'), f(9.0, 'smug'), f(9.6, 'laugh'), f(9.85, 'yum'), f(10.2, 'laugh'), f(10.8, 'smug'), f(tPushK + 0.4, 'laugh'), f(12.3, 'yum'), f(13.0, 'laugh'), f(14.5, 'smug'), f(tPushG + 0.3, 'laugh'), f(b(29), 'smug'), f(b(41), 'laugh'), f(DROP, 'sus'), f(S(28.2), 'shock'), f(b(52), 'terror')],
		rHand: (t) => (t >= tTake && t < S(27.0) ? <Held a={STREET.leader}><Cone scoops={[SCOOP.mint, SCOOP.pink]} bite={0.5 + Math.min(0.5, Math.max(0, (t - 9.8) / 10))} /></Held> : null),
	},
	b2: {
		avatar: 'red', fs: 'bully', start: B2_STOP, yaw0: yawTo(B2_STOP, K),
		ride: (t) => (t < OFF_B2 ? {...at(SK_B2, t), yaw: at(SK_B2, t).yaw + 0.5} : undefined),
		moves: [mv(tGmaGo + 0.1, tGmaGo + 0.8, B2_VIA), mv(tGmaGo + 0.8, tGmaGo + 1.3, B2_P), mv(17.0, 17.4, B2_VIA), mv(17.4, 18.0, B2_BACK), mv(DROP + 0.2, S(27.2), B2_MID), mv(b(55) + 0.15, S(33.0), [-10.5, G, 4.6], true)],
		turns: [tn(OFF_B2, yawTo(B2_STOP, K)), tn(9.2, yawTo(B2_STOP, K) - 0.6), tn(tKidGo + 0.3, yawTo(B2_STOP, KR)), tn(tGmaGo + 1.2, yawTo(B2_P, GF)), tn(18.0, yawTo(B2_BACK, GD)), tn(S(28.2), yawTo(B2_MID, [-3, 0, -3])), tn(S(29.0), yawTo(B2_MID, P_RUN) - 0.3), tn(S(30.4), yawTo(B2_MID, P_RUN))],
		keys: [k(0, SKATE2), k(6.5, SKATE), k(OFF_B2, 'idle'), k(9.3, 'laugh', 'pop'), k(9.9, 'pointLaugh'), k(tPushK + 0.2, 'laugh', 'pop'), k(12.3, 'cross'), k(tGmaGo + 1.3, 'hipsIK'), k(tPushG - 0.1, PUSH2, 'pop'), k(tPushG + 0.35, 'laugh'), k(16.6, 'pointLaugh'), k(b(26), 'laugh'), k(b(29), 'cross'), k(b(41) + 0.1, 'laugh', 'pop'), k(DROP, 'idle'), k(S(28.2), 'scared'), k(b(53), 'handsOnHead'), k(b(55), 'shock', 'pop')],
		anims: [an(9.3, 'biglaugh', 0.5), an(10.3, 'idle', 0.3), an(tPushK + 0.2, 'laugh', 0.5), an(12.3, 'idle', 0.3), an(tPushG + 0.35, 'biglaugh', 0.5), an(b(29), 'idle', 0.3), an(b(41), 'laugh', 0.5), an(DROP, 'idle', 0.3)],
		faces: [f(0, 'smug'), f(9.3, 'laugh'), f(10.4, 'smug'), f(tPushK + 0.2, 'laugh'), f(12.4, 'smug'), f(tPushG + 0.3, 'laugh'), f(b(29), 'smug'), f(b(41), 'laugh'), f(DROP, 'sus'), f(S(28.2), 'shock'), f(b(53), 'terror')],
	},
	b3: {
		avatar: 'kai', fs: 'bully', start: B3_STOP, yaw0: yawTo(B3_STOP, K),
		ride: (t) => (t < OFF_B3 ? {...at(SK_B3, t), yaw: at(SK_B3, t).yaw + 0.6} : undefined),
		moves: [mv(DROP + 0.3, S(27.4), B3_MID), mv(b(55) + 0.25, S(33.0), [-11.5, G, 8.2], true)],
		turns: [tn(OFF_B3, yawTo(B3_STOP, K)), tn(9.2, yawTo(B3_STOP, K) - 0.6), tn(tKidGo + 0.3, yawTo(B3_STOP, KR)), tn(tGmaGo + 0.3, yawTo(B3_STOP, GF)), tn(tPushG + 0.5, yawTo(B3_STOP, GD)), tn(S(28.2), yawTo(B3_MID, [-3, 0, 5])), tn(S(29.0), yawTo(B3_MID, P_RUN) + 0.4), tn(S(30.4), yawTo(B3_MID, P_RUN))],
		keys: [k(0, SKATE), k(6.8, SKATE2), k(OFF_B3, 'idle'), k(9.4, 'pointLaugh', 'pop'), k(10.1, 'laugh'), k(10.6, 'hipsIK'), k(tPushK + 0.25, 'pointLaugh', 'pop'), k(12.3, 'laugh'), k(13.0, 'hipsIK'), k(13.5, 'pointLaugh'), k(14.2, 'hipsIK'), k(tPushG + 0.3, 'pointLaugh', 'pop'), k(16.0, 'laugh'), k(b(29), 'hipsIK'), k(b(41) + 0.2, 'pointLaugh', 'pop'), k(DROP, 'idle'), k(S(28.2), 'scared'), k(b(52), 'mouthCover'), k(b(55), 'shock', 'pop')],
		anims: [an(9.4, 'laugh', 0.5), an(10.6, 'idle', 0.3), an(tPushK + 0.25, 'biglaugh', 0.5), an(13.0, 'idle', 0.3), an(tPushG + 0.3, 'biglaugh', 0.5), an(b(29), 'idle', 0.3), an(b(41), 'biglaugh', 0.5), an(DROP, 'idle', 0.3)],
		faces: [f(0, 'smug'), f(9.4, 'laugh'), f(10.6, 'smug'), f(tPushK + 0.25, 'laugh'), f(13.0, 'smug'), f(13.5, 'laugh'), f(14.2, 'smug'), f(tPushG + 0.3, 'laugh'), f(b(29), 'smug'), f(b(41), 'laugh2'), f(DROP, 'sus'), f(S(28.2), 'shock'), f(b(52), 'terror')],
	},
	// bystanders: two kids in the queue, neighbours on the bench, a gardener, walkers
	q1: {
		avatar: 'zoe', fs: 'crowd', size: 0.8, start: [4.25, SW, 9.3], yaw0: -PI / 2 - 0.2,
		turns: [tn(tKnock + 0.1, yawTo([4.25, SW, 9.3], K)), tn(DROP, -PI / 2), tn(S(28.3), yawTo([4.25, SW, 9.3], C))],
		keys: [k(0, 'idle'), k(tKnock + 0.1, 'mouthCover', 'pop'), k(b(18), 'idle'), k(b(56), 'cheer', 'pop'), k(b(58), 'cheer', 'pop')],
		anims: [an(b(56), 'cheer', 0.6)],
		faces: [f(0, 'happy'), f(tKnock + 0.1, 'shock'), f(b(18), 'worried'), f(S(28.3), 'shock'), f(b(56), 'joy')],
	},
	q2: {
		avatar: 'lily', fs: 'crowd', size: 0.78, start: [4.5, SW, 10.1], yaw0: -PI / 2 + 0.2,
		turns: [tn(tKnock + 0.15, yawTo([4.5, SW, 10.1], K)), tn(S(28.3), yawTo([4.5, SW, 10.1], C))],
		keys: [k(0, 'idle'), k(tKnock + 0.15, 'shock', 'pop'), k(b(17), 'cross'), k(b(56) + 0.1, 'cheer', 'pop')],
		anims: [an(b(56), 'cheer', 0.6)],
		faces: [f(0, 'smile'), f(tKnock + 0.1, 'shock'), f(b(17), 'sus'), f(S(28.3), 'shock'), f(b(56), 'joy')],
	},
	bn1: {avatar: 'nora', fs: 'crowd', start: [-6.45, 0.47, 2.62], yaw0: PI / 2 + 0.35, ground: false, keys: [k(0, 'sit'), k(S(28.3), SIT({head: [d(4), d(-25), 0]})), k(b(57), 'sitWave', 'pop')], anims: [an(0, 'sit', 0)], faces: [f(0, 'smile'), f(S(28.3), 'shock'), f(b(57), 'joy')]},
	bn2: {avatar: 'theo', fs: 'crowd', start: [-6.45, 0.47, 3.38], yaw0: PI / 2 - 0.35, ground: false, keys: [k(0, 'sit'), k(S(28.3), SIT({head: [d(4), d(20), 0]})), k(b(57) + 0.2, 'sitWave', 'pop')], anims: [an(0, 'sit', 0)], faces: [f(0, 'happy'), f(S(28.3), 'shock'), f(b(57), 'joy')]},
};
// a gardener kneeling at the Parkers' flower bed, again and again
const KNEEL_A: Partial<Pose> = {ll: [d(-70), 0, 0], rl: [d(80), 0, 0], rootY: -1.1, torso: [d(-20), 0, 0], la: [d(60), 0, d(-6)], ra: [d(70), 0, d(6)], head: [d(-20), 0, 0]};
const KNEEL_B: Partial<Pose> = {...KNEEL_A, ra: [d(40), 0, d(10)], la: [d(75), 0, d(-10)], torso: [d(-28), 0, 0]};
STREET.gard = {
	avatar: 'jax', fs: 'crowd', start: [7.6, G, 9.8], yaw0: -PI / 2 + 0.5,
	keys: [...Array.from({length: 20}, (_, j) => k(j * 1.35, j % 5 === 4 ? {...KNEEL_A, torso: [d(-4), 0, 0], head: [d(6), d(30), 0], ra: [d(150), 0, d(-20)]} : j % 2 ? KNEEL_A : KNEEL_B)), k(S(28.3), {...KNEEL_A, torso: [0, 0, 0], head: [d(8), d(-30), 0]}), k(b(57), 'cheer', 'pop')],
	faces: [f(0, 'smile'), f(S(28.3), 'shock'), f(b(57), 'joy')],
};
// walkers with purpose on the west sidewalk
const WALKERS: [string, number, number][] = [['tess', -18, 1], ['dex', 16, -1], ['skye', -6, 1]];
WALKERS.forEach(([name, z0, dir], i) => {
	const x = dir > 0 ? -4.2 : -4.7;
	const legs: Leg[] = Array.from({length: 8}, (_, j) => ({to: [x, SW, z0 + dir * (j + 1) * 4.5] as V3, speed: 1.2 + i * 0.1, pause: j % 2 ? 1.2 : 0, act: j % 4 === 1 ? 'wave' : 'holdFront', clip: j % 4 === 1 ? 'hello' : undefined, face: 'happy', look: j % 4 === 1 ? ([4, 1, z0 + dir * (j + 1) * 4.5] as V3) : undefined}));
	const r = route([x, SW, z0], legs);
	const cut = (tEnd: number) => ({moves: r.moves.filter((m) => m.t0 < tEnd), keys: r.keys.filter((q) => q.t < tEnd), turns: r.turns.filter((q) => q.t < tEnd), anims: r.anims.filter((q) => q.t < tEnd), faces: r.faces.filter((q) => q.t < tEnd)});
	const c = cut(S(28.0));
	STREET[`w${i}`] = {avatar: name, fs: 'crowd', start: [x, SW, z0], yaw0: dir > 0 ? 0 : PI, ...c, keys: [...c.keys, k(S(28.3), 'shock', 'pop'), k(b(57), 'cheer', 'pop')], faces: [...c.faces, f(S(28.3), 'shock'), f(b(57), 'joy')]};
});
// the riders on the street (from the drop)
const RIDE_KEYS = (id: string): PoseKey[] => {
	const base = [k(0, RIDE), k(b(48), RIDE_FIST, 'pop'), k(b(49), RIDE), k(T_STOP + 0.4, RIDE_CROSS, 'pop')];
	if (id === 'bk1') return [...base, k(b(58), RIDE_FIST, 'pop'), k(b(59), RIDE_CROSS), k(FINAL_T - 0.3, RIDE), k(b(66), RIDE_FIST, 'pop'), k(b(67), RIDE)];
	if (id === 'bk2') return base;
	return [...base, k(b(59) + 0.1 * ORDER.indexOf(id), RIDE_FIST, 'pop'), k(b(60), RIDE_CROSS), k(FINAL_T - 0.3, RIDE)];
};
ORDER.forEach((id) => {
	const dismount = id === 'bk2' ? S(31.4) : 99;
	STREET[`r_${id}`] = {
		avatar: id, fs: 'biker', start: [BIKE_STOP[id][0] + 0.7, G, BIKE_STOP[id][2]], yaw0: PI / 2, vis: [W(S(26.0), END)],
		ride: (t) => (t < dismount ? seatAt(id, t) : undefined),
		ground: id === 'bk2' ? undefined : false,
		keys: id === 'bk2' ? [...RIDE_KEYS(id), k(dismount, 'idle'), k(S(31.6), GIANT), k(b(58), 'reach', 'pop'), k(b(58) + 0.35, 'cheer', 'pop'), k(b(59) + 0.2, 'hipsIK'), k(b(61), 'cheer', 'pop'), k(b(62), 'cross')] : RIDE_KEYS(id),
		turns: id === 'bk2' ? [tn(dismount, yawTo([3.25, G, 1.95], K)), tn(b(61) + 0.3, yawTo([3.0, G, 0.4], K))] : undefined,
		moves: id === 'bk2' ? [mv(dismount + 0.1, dismount + 1.0, [3.25, G, 1.95]), mv(b(60) + 0.1, b(61) + 0.3, [3.0, G, 0.4])] : undefined,
		anims: id === 'bk2' ? [an(b(58) + 0.35, 'cheer', 0.5), an(b(59) + 0.2, 'idle', 0.3)] : undefined,
		faces: [f(0, 'cool'), f(b(48), 'grin'), f(b(49), 'cool'), f(b(58), 'cheer'), f(b(60), 'grin'), f(FINAL_T, 'cool'), f(b(66), 'cheer')],
		rHand: undefined,
	};
});
// ---------------------------------------------------------------- the club garage (inside), bikers at the card table
const TABLE: V3 = [0, 0, -1.7];
const SEAT_B: V3 = [0, 0.475, -2.62];
const SEAT_L: V3 = [-0.98, 0.475, -1.7];
const SEAT_R: V3 = [0.98, 0.475, -1.7];
const JUKE: V3 = [3.5, G, -2.65];
const POLISH: V3 = [-2.75, G, 0.6];
const PHONE_P: V3 = [0.12, 0.77, -2.12];
const tRing0 = b(29);
const tPick = b(31);
const tHang = b(37);
const GARAGE: Record<string, Act> = {
	bk1: {
		avatar: 'bk1', fs: 'biker', start: SEAT_B, yaw0: 0, ground: false,
		keys: [k(0, CARDS), k(b(30), SIT({head: [d(-20), 0, 0], la: [d(60), 0, 0]})), k(tPick - 0.1, SIT({rh: [0.25, 0.3, -1.4], hw: [0, 1, 0], head: [d(-20), 0, 0]})), k(tPick + 0.15, SIT_EAR, 'pop'), k(b(34), SIT_EAR), k(tHang - 0.35, SIT({rh: [0.2, 0.25, -1.4], hw: [0, 1, 0]})), k(tHang - 0.22, SIT(SHADES_ON), 'pop'), k(tHang + 0.06, SIT({la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]}))],
		faces: [f(0, 'smile'), f(tRing0 + 0.1, 'neutral'), f(tPick + 0.3, 'serious'), f(tHang - 0.02, 'cool')],
		rHand: (t) => (t >= tPick && t < tHang - 0.3 ? <Held a={GARAGE.bk1} p={HANDSET_IN_HAND.p} r={HANDSET_IN_HAND.r}><group scale={HANDSET_IN_HAND.s}><Handset /></group></Held> : t < tRing0 + 0.4 ? <Held a={GARAGE.bk1} p={[0, -0.25, 0]} r={[0, 0, 0]}><B p={[0, 0, 0]} s={[0.07, 0.1, 0.004]} m={std('#ffffff', 0.6)} /></Held> : null),
	},
	bk3: {
		avatar: 'bk3', fs: 'biker', start: SEAT_L, yaw0: PI / 2, ground: false,
		keys: [k(0, CARDS), k(b(34), HEADTURN(d(-40)), 'pop'), k(b(38) - 0.25, SIT(SHADES_ON), 'pop'), k(b(38) + 0.06, SIT({la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]}))],
		faces: [f(0, 'smile'), f(tRing0 + 0.2, 'neutral'), f(b(34), 'serious'), f(b(38) - 0.02, 'cool')],
	},
	bk4: {
		avatar: 'bk4', fs: 'biker', start: SEAT_R, yaw0: -PI / 2, ground: false,
		keys: [k(0, CARDS), k(b(35), HEADTURN(d(40)), 'pop'), k(b(39) - 0.25, SIT(SHADES_ON), 'pop'), k(b(39) + 0.06, SIT(KNUCKLE_A)), k(b(39) + 0.2, SIT(KNUCKLE_B)), k(b(39) + 0.34, SIT(KNUCKLE_A)), k(b(39) + 0.5, SIT({la: [d(50), d(-20), d(20)], le: [d(100), d(30), 0], ra: [d(50), d(20), d(-20)], re: [d(100), d(-30), 0]}))],
		faces: [f(0, 'happy'), f(tRing0 + 0.2, 'neutral'), f(b(35), 'serious'), f(b(39) - 0.02, 'cool')],
	},
	bk5: {
		avatar: 'bk5', fs: 'biker', start: JUKE, yaw0: -0.5,
		keys: [k(0, 'idle'), k(b(36), {head: [d(4), d(-35), 0], torso: [0, d(-10), 0]}, 'pop'), k(b(40) - 0.25, SHADES_ON, 'pop'), k(b(40) + 0.06, KNUCKLE_A), k(b(40) + 0.2, KNUCKLE_B), k(b(40) + 0.34, KNUCKLE_A), k(b(40) + 0.5, 'cross')],
		anims: [an(0, 'dance', 0.55), an(b(36), 'idle', 0.3)],
		faces: [f(0, 'happy'), f(b(36), 'serious'), f(b(40) - 0.02, 'cool')],
	},
	bk2: {
		avatar: 'bk2', fs: 'biker', start: POLISH, yaw0: -PI / 2 + 0.3,
		moves: [mv(b(37), b(38), [0, G, 1.2]), mv(b(38), b(39), [2.6, G, -1.6])],
		turns: [tn(b(39) + 0.05, -0.45)],
		keys: [...Array.from({length: 30}, (_, j) => k(j * 0.42, j % 2 ? POLISH_A : POLISH_B)).filter((q) => q.t < b(36)), k(b(36), 'idle'), k(b(40) - 0.2, SHADES_ON, 'pop'), k(b(40) + 0.1, KNUCKLE_B), k(b(40) + 0.24, KNUCKLE_A), k(b(40) + 0.38, KNUCKLE_B), k(b(40) + 0.55, 'hipsIK')],
		faces: [f(0, 'smile'), f(b(36), 'serious'), f(b(40) + 0.0, 'cool')],
		rHand: (t) => (t < b(36) ? <Held a={GARAGE.bk2} p={[0, -0.2, 0]} r={[0, 0, 0]}><B p={[0, 0, 0]} s={[0.14, 0.04, 0.12]} m={std('#f0d040', 0.9)} round={0.02} /></Held> : null),
	},
};
// the exit on the drop: riders on their bikes behind the door (garage coordinates)
const EXIT: Record<string, [number, number, number]> = {bk1: [0, 2.6, 0], bk3: [-1.5, 2.2, 0.08], bk4: [1.5, 2.2, 0.12], bk5: [-0.8, 0.2, 0.22], bk2: [0.8, 0.2, 0.28]};
const EXIT_T: Record<string, Track> = {};
for (const [id, [x, z, dl]] of Object.entries(EXIT)) {
	const t0 = DROP + 0.12 + dl;
	const ks: TK[] = [{t: 0, x, z}, {t: t0, x, z}];
	for (let i = 1; i <= 12; i++) {
		const u = i * 0.1;
		ks.push({t: t0 + u, x: x * (1 + u * 0.35), z: z + 0.5 * 34 * u * u});
	}
	EXIT_T[id] = makeTrack(ks, 0);
}
const EXIT_CAST: Record<string, Act> = Object.fromEntries(
	Object.keys(EXIT).map((id) => [
		id,
		{
			avatar: id, fs: 'biker', start: [0, 0, 0] as V3, yaw0: 0, ground: false,
			ride: (t: number) => {
				const s = at(EXIT_T[id], t);
				const [ox, oz] = rot(s.yaw, 0, BIKE.seatZ);
				return {pos: [s.pos[0] + ox, BIKE.seatY, s.pos[2] + oz] as V3, yaw: s.yaw, tilt: [0, 0, 0] as V3};
			},
			keys: [k(0, RIDE), k(DROP + 0.5, RIDE_FIST, 'pop'), k(DROP + 0.9, RIDE)],
			faces: [f(0, 'cool'), f(DROP + 0.4, 'grin')],
		} as Act,
	]),
);

// LIFE: everyone keeps doing something in the gaps (scripted keys win)
const CALM: LifeAct[] = STAND.filter((x) => typeof x.pose !== 'string' || ['chinScratch', 'cross', 'hipsIK', 'talkR', 'talkL'].includes(x.pose)).map((x) => ({...x, face: undefined}));
for (const id of ['q1', 'q2', 'gard'] as const) STREET[id] = addLife(STREET[id], END, {mode: 'stand', pool: STAND, seed: `st.${id}`, skip: [[tKnock - 0.4, tUp], [S(27.8), END]]});
for (const id of ['bn1', 'bn2'] as const) STREET[id] = addLife(STREET[id], END, {mode: 'sit', pool: SITTING, seed: `st.${id}`, skip: [[S(27.8), END]]});
STREET.vendor = addLife(STREET.vendor, END, {mode: 'stand', pool: CALM, seed: 'vendor', skip: [[0, b(6)]]});
for (const id of ['bk3', 'bk4'] as const) GARAGE[id] = addLife(GARAGE[id], END, {mode: 'sit', pool: SITTING.slice(0, 4), seed: `g.${id}`, only: [[0, tRing0]]});
GARAGE.bk1 = addLife(GARAGE.bk1, END, {mode: 'sit', pool: SITTING.slice(0, 2), seed: 'g.bk1', only: [[0, tRing0]]});

const ALL = {STREET, GARAGE, EXIT: EXIT_CAST};
type Place = keyof typeof ALL;
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
}
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const stateOf = (a: Act, t: number) => {
	const st = actorState(a, t);
	const r = a.ride?.(t);
	if (r) return {...st, pos: r.pos, yaw: r.yaw, walking: false, tilt: r.tilt};
	return {...st, tilt: a.tilt?.(t)};
};
const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	const blink = (t + ((a.start[0] * 3.7) % 3)) % 3.6 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy');
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};
/** head position (m) for camera targets */
const headOf = (place: Place, id: string, t: number, up = 0): V3 => {
	const a = ALL[place][id];
	const s = stateOf(a, t);
	const P = POSES[place][id][fr(t)];
	const h = STUD * hOf(a);
	return [s.pos[0], s.pos[1] + h * (4.5 + P.rootY) + up, s.pos[2]];
};
const PASSERBY = /^(w\d|q\d|bn\d|gard)$/;
const HIDE_CACHE = new Map<string, Set<string>>();
const blockersOf = (place: Place, camFn: CamFn, win: [number, number]) => {
	const key = `${place}${win[0]}`;
	const hit = HIDE_CACHE.get(key);
	if (hit) return hit;
	const out = new Set<string>();
	for (let t = win[0]; t < win[1]; t += 0.1) {
		const cam = camFn(t);
		for (const [id, a] of Object.entries(ALL[place])) {
			if (!PASSERBY.test(id) || out.has(id)) continue;
			const st = stateOf(a, t);
			if (st.visible && blocksLens(cam, st.pos, STUD * hOf(a) * 4.6)) out.add(id);
		}
	}
	HIDE_CACHE.set(key, out);
	return out;
};
const Cast: React.FC<{place: Place; t: number; blockers?: Set<string>}> = ({place, t, blockers}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			const st = stateOf(a, t);
			if (!st.visible || blockers?.has(id)) return null;
			const P = POSES[place][id];
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={P[fr(t)]}
					anim={animAt(a.anims, t, st.walking, st.walkT, st.run, st.walkT)}
					face={faceFor(a, st.face, t)}
					size={a.size}
					tilt={st.tilt}
					ground={a.ground}
					rHand={a.rHand?.(t)}
				/>
			);
		})}
	</>
);
const fwdOf = (a: Act, t: number, fwd: number, side: number, y: number): V3 => {
	const st = stateOf(a, t);
	const fx = Math.sin(st.yaw);
	const fz = Math.cos(st.yaw);
	return [st.pos[0] + fx * fwd - fz * side, st.pos[1] + y, st.pos[2] + fz * fwd + fx * side];
};

// ---------------------------------------------------------------- places
const Post: React.FC<{dim?: boolean}> = ({dim}) => (
	<EffectComposer multisampling={4}>
		<Bloom intensity={dim ? 0.75 : 0.45} luminanceThreshold={0.82} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={0.2} />
		<Vignette offset={0.35} darkness={dim ? 0.45 : 0.28} />
		<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
	</EffectComposer>
);
const Street: React.FC<{t: number; focus: V3; cam?: CamFn; win?: [number, number]}> = ({t, focus, cam, win}) => {
	const blockers = cam && win ? blockersOf('STREET', cam, win) : undefined;
	// Grandma's cone drops out of her hand when the boy is pushed, and splats
	const fly = (t - tDropC) / 0.42;
	const from = useMemo(() => fwdOf(STREET.gma, tDropC, 0.3, -0.12, 0.9), []);
	const giantHeld = t >= S(31.5);
	return (
		<>
			<TodLights tod={0.15} focus={focus} area={16} />
			<LakeStreet t={t} night={0} />
			<IceVan p={VAN_P} t={t} />
			{/* skateboards: under the feet while riding, then left on the road */}
			{([['leader', SK_L, OFF_L, '#ff5a2a'], ['b2', SK_B2, OFF_B2, '#2a9aff'], ['b3', SK_B3, OFF_B3, '#5ad44a']] as [string, Track, number, string][]).map(([id, tr, off, col]) => {
				const s = at(tr, Math.min(t, off));
				return <Skateboard key={id} p={[s.pos[0], 0, s.pos[2]]} yaw={s.yaw} col={col} roll={s.dist / 0.032} flip={id === 'b3' && t > b(55) + 0.4} />;
			})}
			{/* the boy's cone: flying, then splatted */}
			{fly > 0 && fly < 1 && <Cone p={[from[0] + (GSPLAT[0] - from[0]) * fly, from[1] + (GSPLAT[1] - from[1]) * fly + Math.sin(fly * PI) * 0.2, from[2] + (GSPLAT[2] - from[2]) * fly]} r={[fly * 5, 0, fly * 3]} scoops={[SCOOP.choc, SCOOP.van]} />}
			{fly >= 1 && t < DROP && <Splat p={[GSPLAT[0], SW, GSPLAT[2]]} c={SCOOP.choc} k={Math.min(1, (t - tDropC - 0.42) * 6)} />}
			{/* bikes */}
			{ORDER.map((id) => {
				if (t < S(26.0)) return null;
				const s = at(BIKES[id], t);
				return <Chopper key={id} p={s.pos} yaw={s.yaw} col={BIKE_COL[id][0]} flame={BIKE_COL[id][1]} dist={s.dist} lean={s.lean} wheelie={id === 'bk1' ? wheelieAt(t) : 0} />;
			})}
			{/* the giant cone: carried by the biker, then hugged by the boy */}
			{giantHeld && <Cone p={t < b(58) + 0.15 ? fwdOf(STREET.r_bk2, t, 0.42, 0, 0.55) : fwdOf(STREET.kid, t, 0.34, 0, 0.2)} s={4.2} scoops={[SCOOP.pink, SCOOP.mint, SCOOP.choc]} />}
			<Cast place="STREET" t={t} blockers={blockers} />
			<Post />
		</>
	);
};
const BIKES_IN: [string, V3, number][] = [['bk1', [-3.6, 0, 1.0], 0.5], ['bk3', [-3.7, 0, 3.0], 0.4], ['bk4', [3.7, 0, 1.2], -0.5], ['bk5', [3.6, 0, 3.0], -0.4], ['bk2', [-2.0, 0, 0.6], PI / 2 - 0.2]];
const Club: React.FC<{t: number}> = ({t}) => {
	const ring = t >= tRing0 && t < tPick ? t - tRing0 + 0.05 : 0;
	return (
		<>
			<TodLights tod={0.3} focus={[0, 1, 0]} area={8} />
			<ambientLight intensity={0.35} color="#ffd9b0" />
			<Garage door={0} t={t} />
			<CardTable p={TABLE} t={t} />
			{[[SEAT_B, 0], [SEAT_L, PI / 2], [SEAT_R, -PI / 2]].map(([p, y], i) => (
				<Chair key={i} p={[(p as V3)[0] - Math.sin(y as number) * 0.05, 0, (p as V3)[2] - Math.cos(y as number) * 0.05]} yaw={y as number} />
			))}
			<RotaryPhone p={PHONE_P} yaw={0.2} ring={ring} off={t >= tPick && t < tHang - 0.3} />
			{BIKES_IN.map(([id, p, y]) => (
				<Chopper key={id} p={p} yaw={y} col={BIKE_COL[id][0]} flame={BIKE_COL[id][1]} light={false} />
			))}
			<Cast place="GARAGE" t={t} />
			<Post dim />
		</>
	);
};
const ClubOut: React.FC<{t: number}> = ({t}) => {
	const door = Math.min(1, Math.max(0, (t - DROP) / 0.22));
	return (
		<>
			<TodLights tod={0.15} focus={[0, 1, 6]} area={14} />
			<group position={[0, 0, 0]}>
				<Garage door={door} t={t} outside />
				{Object.keys(EXIT).map((id) => {
					const s = at(EXIT_T[id], t);
					return <Chopper key={id} p={s.pos} yaw={s.yaw} col={BIKE_COL[id][0]} flame={BIKE_COL[id][1]} dist={s.dist} />;
				})}
				<Cast place="EXIT" t={t} />
			</group>
			<Post />
		</>
	);
};

// ---------------------------------------------------------------- camera
// RULES (docs/VIDEO_GUIDE.md): anything that MOVES is filmed with chase() (locked to it, even speed, never stop-and-go);
// 360 orbits with orbit(); still shots with drone stations; people at medium distance (2.4-3.5 m, head to knees).
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const H = (id: string, t: number, up = 0, place: Place = 'STREET') => headOf(place, id, t, up);
const mid = (a: V3, c: V3, up = 0): V3 => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + up, (a[2] + c[2]) / 2];
const lerpV = (a: V3, c: V3, k: number): V3 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k];
const sm = (x: number) => {
	const u = Math.min(1, Math.max(0, x));
	return u * u * (3 - 2 * u);
};
// impact shakes (only on the big hits)
const SHAKES: [number, number, number][] = [
	[DROP, DROP + 0.6, 0.07],
	[b(55), b(55) + 0.5, 0.05],
	[tPushK, tPushK + 0.25, 0.025],
	[tPushG, tPushG + 0.3, 0.03],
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
const walkMid = (t: number): V3 => mid(stateOf(STREET.kid, t).pos, stateOf(STREET.gma, t).pos, 0.95);
const lead = (t: number) => at(SK_L, t).pos;
const bikeP = (id: string, y = 0.95) => (t: number): V3 => {
	const p = at(BIKES[id], t).pos;
	return [p[0], y, p[2]];
};
const bikeYaw = (id: string) => (t: number) => at(BIKES[id], t).yaw;

const G_ORBIT0 = -1.3;
const G_TURNS = 0.27;
const BIKE_SIDE = 0.8;
// 1. intro: one flight from the sky down onto the ice-cream van and the queue
const CAM_1 = drone([st(0, [3.6, 1.3, 7.8], -0.15, 42, 17, {fov: 54}), st(0.25, [3.9, 1.25, 7.6], 0.4, 10, 6.4, {fly: 1.45})]);
// 2. at the window: the boy gets his cone (cheers), then Grandma
const CAM_2 = drone([
	st(b(3), [3.75, 1.3, 7.6], 0.3, 6, 3.6, {cut: true, fov: 50}),
	st(b(4), H('kid', b(4) + 0.3, -0.25), 0.3, 6, 3.0, {fly: 0.5}),
	st(b(5), H('gma', b(5) + 0.3, -0.25), PI - 0.45, 6, 3.0, {cut: true}),
]);
// 3. walking with their cones: the camera glides backwards in front of them at their speed
const CAM_3 = chase({target: walkMid, yaw: PI + 0.25, pitch: 8, dist: 4.2, fov: 50});
// 4. the skaters roll in: low camera riding ahead of the leader; then on the leader's smug face as he rolls up
const CAM_4 = seq([
	[b(9), chase({target: (t) => {
		const p = lead(t);
		return [p[0] - 0.4, 1.0, p[2] - 0.8];
	}, yaw: 0.35, pitch: -4, dist: 4.8, fov: 54})],
	[b(11), chase({target: (t) => H('leader', t, -0.2), yawOf: (t) => at(SK_L, Math.min(t, OFF_L - 0.3)).yaw, yaw: 0.55, pitch: 4, dist: 2.9, fov: 50})],
]);
// 5. the snatch: the leader grabs the boy's cone as he rolls past
const CAM_5 = drone([st(b(12), [3.6, 1.0, 2.6], -PI / 2 + 0.45, 10, 5.0, {fov: 52, creep: 0.25})]);
// 6. the boy's empty hand + sad face, then the leader licking HIS cone
const CAM_6 = drone([
	st(b(15), H('kid', b(15) + 0.3, -0.3), -0.9, 8, 2.9, {creep: 0.1, drift: 3}),
	st(9.55, H('leader', 9.85, -0.25), PI - 0.6, 8, 2.9, {fly: 0.5}),
]);
// 7. the other two laugh
const BULLY_MID: V3 = [(B2_STOP[0] + B3_STOP[0]) / 2, 1.2, (B2_STOP[2] + B3_STOP[2]) / 2];
const CAM_7 = drone([st(b(17), BULLY_MID, -2.52, 8, 3.4, {fov: 50, drift: 4})]);
// 8. the boy goes to get it back, reaches, gets pushed down (side view from the road, slow swing)
const FIGHT_K: V3 = mid(KR, L_SW, 0.85);
const CAM_8 = orbit({target: FIGHT_K, t0: tKidGo, dur: tPushK + 0.9 - tKidGo, yaw0: -PI / 2 + 0.12, turns: 0.035, dir: -1, pitch: 12, dist: 3.5, fov: 50, ease: 0});
// 9. Grandma: shocked, angry; she walks up with her fists ready; they push her down; they laugh; she sits there
const FIGHT_G: V3 = [4.3, 0.9, 3.85];
const CAM_9 = seq([
	[tPushK + 0.9, drone([st(tPushK + 0.9, H('gma', tPushK + 1.2, -0.3), -1.6, 10, 3.0, {creep: 0.15})])],
	[tGmaGo + 0.75, orbit({target: FIGHT_G, t0: tGmaGo + 0.75, dur: tPushG + 1.1 - tGmaGo - 0.75, yaw0: -2.0, turns: 0.04, dir: 1, pitch: 14, dist: 3.6, fov: 50, ease: 0})],
	[tPushG + 1.1, drone([
		st(tPushG + 1.1, mid(H('leader', tPushG + 1.3), H('b2', tPushG + 1.3), -0.3), 2.6, 8, 3.4, {drift: 3}),
		st(17.0, mid(KF, GD, 0.55), -1.75, 18, 3.0, {cut: true, creep: 0.12}),
		st(18.1, H('gma', 18.4, -0.2), -0.2, 12, 2.7, {fly: 0.6}),
	])],
]);
// 10. Grandma: calm. Phone out, one button, to the ear (waist-up, phone hand towards the lens)
const CAM_10 = drone([
	st(b(26), H('gma', b(26) + 0.3, -0.3), 0.75, 14, 2.9, {fov: 48, creep: 0.12}),
	st(tPress - 0.1, H('gma', tPress, -0.4), 0.7, 16, 2.6, {fly: 0.35}),
	st(tEar, H('gma', tEar + 0.3, -0.25), 0.45, 10, 2.8, {fly: 0.35}),
]);
// 11. the garage: a full 360 round the card table while the phone rings, landing on the boss as he answers
const GH = (id: string, t: number, up = 0) => headOf('GARAGE', id, t, up);
const T11 = b(33) - tRing0;
const CAM_11 = orbit({
	target: (t) => lerpV([0, 0.95, -1.6], GH('bk1', t, -0.2), sm((t - tRing0 - 0.4) / (T11 - 0.4))),
	t0: tRing0, dur: T11, yaw0: 0.12 - 2 * PI, turns: 1, dir: 1,
	pitch: (u) => 26 + 22 * Math.sin(PI * u), dist: 3.4, fov: 54, ease: 0.25,
});
const CAM_12 = drone([
	st(b(33), GH('bk1', b(33) + 0.2, -0.15), 0.05, 6, 2.2, {cut: true, creep: 0.1}),
	st(b(34), GH('bk3', b(34) + 0.2, -0.15), 0.95, 6, 2.2, {cut: true}),
	st(b(35), GH('bk4', b(35) + 0.2, -0.15), -0.95, 6, 2.2, {cut: true}),
	st(b(36), GH('bk5', b(36) + 0.2, -0.3), -0.95, 6, 2.6, {cut: true}),
]);
const CAM_13 = drone([
	st(b(37), GH('bk1', b(37) + 0.3, -0.12), 0.0, 4, 2.05, {cut: true, creep: 0.2}),
	st(b(38), GH('bk3', b(38) + 0.3, -0.12), 1.05, 4, 2.05, {cut: true, creep: 0.2}),
	st(b(39), GH('bk4', b(39) + 0.3, -0.12), -1.05, 4, 2.05, {cut: true, creep: 0.2}),
	st(b(40), mid(GH('bk5', b(40) + 0.3), GH('bk2', b(40) + 0.3), -0.25), -0.4, 6, 3.8, {cut: true, creep: 0.2}),
]);
// 14. back on the street: the bullies laugh at Grandma; she counts down 3, 2, 1 (punch in a little on each)
const CAM_14 = drone([
	st(b(41), mid(H('leader', b(41)), H('b2', b(41)), -0.25), 2.65, 8, 4.5, {fov: 50}),
	st(b(42), H('gma', b(42) + 0.2, -0.3), 0.05, 6, 2.9, {cut: true}),
	st(b(43), H('gma', b(43) + 0.2, -0.25), -0.05, 4, 2.6, {cut: true}),
	st(b(44), H('gma', b(44) + 0.2, -0.2), 0.1, 4, 2.35, {cut: true, creep: 0.25}),
]);
// 15. DROP: the garage door flies up and the bikes roar out past the lens
const CAM_15 = drone([st(DROP, [0, 1.15, GAR.d / 2 - 1.5], 0.42, 2, 8.6, {fov: 56, creep: 0.4})]);
// 16. the road: riding alongside the column (locked to it, whole bikes + wheels in frame), then ahead of the leader
const CAM_16 = seq([
	[b(47), chase({target: (t) => {
		const a = at(BIKES.bk4, t).pos;
		const c = at(BIKES.bk5, t).pos;
		return [(a[0] + c[0]) / 2, 0.85, (a[2] + c[2]) / 2];
	}, yawOf: bikeYaw('bk5'), yaw: 1.05, pitch: 9, dist: 6.2, fov: 54})],
	[b(49), chase({target: bikeP('bk5', 0.9), yawOf: bikeYaw('bk5'), yaw: 0.18, pitch: 5, dist: 6.0, fov: 54})],
]);
// 17. the circle round the bullies: a full 360 the other way round to the bikes, then low on their scared faces
const CAM_17 = seq([
	[b(50), orbit({target: [C[0], 0.85, C[2]], t0: b(50), dur: b(53) - b(50), yaw0: -0.4, turns: 1, dir: 1, pitch: (u) => 30 - 14 * u, dist: 6.6, fov: 54, ease: 0.15})],
	[b(53), drone([st(b(53), [C[0] + 0.05, 1.05, C[2] + 0.2], yawTo(C, P_RUN), 30, 2.6, {drift: 8})])],
]);
// 18. the bikes stop in a ring; the bullies scream and run for the lake (filmed from the side, nobody runs into the lens)
const CAM_18 = drone([
	st(b(54), [C[0], 0.9, C[2]], 0.9, 40, 7.5, {fov: 54, drift: 6}),
	st(b(55), mid(H('leader', b(55)), H('b3', b(55)), -0.3), -0.4, 15, 3.6, {cut: true}),
	st(b(56), [-3.0, 1.0, 3.4], 1.25, 16, 9.0, {cut: true, drift: 4}),
]);
// 19. the giant cone (side view: biker and boy both in profile)
const CAM_19 = drone([
	st(b(57), mid(H('kid', b(57)), H('r_bk2', b(57)), -0.3), -0.55, 8, 3.6, {fov: 50, creep: 0.12}),
	st(b(59), [4.0, 1.2, 8.6], PI - 0.35, 8, 4.0, {cut: true}),
	st(b(60), [C[0] + 0.6, 1.1, C[2]], 2.1, 14, 6.5, {cut: true, drift: 6}),
]);
// 20. Grandma: the camera swings round her as the shades go on; then she is on the back of the boss's bike
const CAM_20 = seq([
	[b(61), orbit({target: (t) => H('gma', t, -0.25), t0: b(61), dur: b(63) - b(61), yaw0: G_ORBIT0, turns: G_TURNS, dir: 1, pitch: 6, dist: (u) => 3.0 - 0.4 * u, fov: 50, ease: 0.2})],
	[b(63), drone([st(b(63), mid(seatAt('bk1', b(63)).pos, seatAt('bk1', b(63), true).pos, 0.55), at(BIKES.bk1, b(63)).yaw + BIKE_SIDE, 24, 3.7, {creep: 0.15})])],
]);
// 21. the boss pops a wheelie and away they go: the camera rides backwards in front of the bike at its speed
const CAM_21 = chase({target: (t) => {
	const p = at(BIKES.bk1, t).pos;
	return [p[0], 1.1, p[2]];
}, yaw: PI + 0.14, pitch: 28, dist: 6.0, fov: 52});

const SC = (from: number, fn: (t: number) => React.ReactNode) => (c: {f: number}) => fn(from + c.f / FPS);
const shot = (from: number, cam: CamFn, scene: (t: number) => React.ReactNode, o: Partial<Shot> = {}): Shot => ({at: from, fade: 0, cam: [], pose: DR(cam), scene: SC(from, scene), ...o});
const streetShot = (from: number, to: number, cam: CamFn, focus: V3, o: Partial<Shot> = {}) => shot(from, cam, (t) => <Street t={t} focus={focus} cam={cam} win={[from, to]} />, o);
const shots: Shot[] = [
	streetShot(0, b(3), CAM_1, [3, 0, 6]),
	streetShot(b(3), b(6), CAM_2, [4, 0, 7]),
	streetShot(b(6), b(9), CAM_3, [4, 0, 4]),
	streetShot(b(9), b(12), CAM_4, [3, 0, -6]),
	streetShot(b(12), b(15), CAM_5, [3, 0, 3]),
	streetShot(b(15), b(17), CAM_6, [3, 0, 3]),
	streetShot(b(17), tKidGo, CAM_7, [3, 0, 3]),
	streetShot(tKidGo, tPushK + 0.9, CAM_8, [4, 0, 3]),
	streetShot(tPushK + 0.9, b(26), CAM_9, [4, 0, 3]),
	streetShot(b(26), tRing0, CAM_10, [4, 0, 3]),
	shot(tRing0, CAM_11, (t) => <Club t={t} />),
	shot(b(33), CAM_12, (t) => <Club t={t} />),
	shot(b(37), CAM_13, (t) => <Club t={t} />),
	streetShot(b(41), DROP, CAM_14, [3, 0, 3]),
	shot(DROP, CAM_15, (t) => <ClubOut t={t} />, {trans: 'flash', fade: 12}),
	streetShot(b(47), b(50), CAM_16, [-2, 0, -8], {trans: 'whip', fade: 12, dir: 1}),
	streetShot(b(50), b(54), CAM_17, [0, 0, 1]),
	streetShot(b(54), b(57), CAM_18, [0, 0, 1]),
	streetShot(b(57), b(61), CAM_19, [2, 0, 2]),
	streetShot(b(61), b(65), CAM_20, [3, 0, 2]),
	streetShot(b(65), END, CAM_21, [1, 0, -6]),
];

// ---------------------------------------------------------------- overlays: the meme title, the countdown, name tags
const Title: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	let pulse = 0;
	if (t >= DROP) for (const x of BT) if (x >= DROP && t >= x && t < x + 0.2) pulse = 1 - (t - x) / 0.2;
	const style: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.063 * width, WebkitTextStroke: `${0.012 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.35)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.085, left: 30, right: 30, textAlign: 'center', transform: `scale(${1 + pulse * 0.06})`, ...style}}>
				<span style={{color: '#ff2a2a'}}>Grandma's</span>
				<span style={{color: '#ffffff'}}> cool friends :</span>
			</div>
		</AbsoluteFill>
	);
};
const POPS: [number, number, string, string][] = [
	[b(42), b(43), '3', '#ffffff'],
	[b(43), b(44), '2', '#ffffff'],
	[b(44), DROP, '1', '#ffd83a'],
];
const TAGS: [number, number, string][] = [
	[b(37), b(38), 'Thunder Gus'],
	[b(38), b(39), 'The Boss'],
	[b(39), b(40), 'Iron Walt'],
	[b(40), b(41), 'Rosa & Big Sal'],
];
const Pops: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	const p = POPS.find(([a, c]) => t >= a && t < c);
	const g = TAGS.find(([a, c]) => t >= a + 0.18 && t < c);
	const base: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, WebkitTextStroke: `${0.014 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{p && <div style={{...base, top: height * 0.6, fontSize: 0.32 * width, color: p[3], transform: `scale(${1.35 - 0.35 * Math.min(1, (t - p[0]) / 0.09)})`}}>{p[2]}</div>}
			{g && <div style={{...base, top: height * 0.7, fontSize: 0.075 * width, color: '#ffd83a', transform: `scale(${1.2 - 0.2 * Math.min(1, (t - g[0] - 0.18) / 0.08)})`}}>{g[2]} :</div>}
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
export const Gcf: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#cfe3f2'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Title />
						<Pops />
						<Audio src={staticFile('gcf/song.wav')} />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
// debug: positions for numeric checks (esbuild bundle)
export const __DBG = {ALL, stateOf, headOf, shots, BIKES, BIKE_STOP, at, droneAt, CAMS: {CAM_1, CAM_2, CAM_3, CAM_4, CAM_5, CAM_6, CAM_7, CAM_8, CAM_9, CAM_10, CAM_11, CAM_14, CAM_16, CAM_17, CAM_18, CAM_19, CAM_20, CAM_21}};
