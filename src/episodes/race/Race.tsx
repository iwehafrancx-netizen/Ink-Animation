/**
 * "IShowSpeed Takes The Fastest Kid" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~142 s. A mystery thriller.
 * Rule: every Christmas the winner of the last-day race goes missing on Christmas Eve (open window, empty bed, warm Santa hat).
 * Leo, always last, slides on the ice and wins. A card: "See you on Christmas Eve. IShowSpeed." He investigates: Jake's
 * room (scratch marks), the trophy cabinet (every name scratched out, IShowSpeed underneath), the footprints, the old rink
 * where the seven missing kids skate laps for him. Midnight: "Race me." "No. You win." The medal + the repainted board:
 * red eyes go white, SIUUU, he runs over the roofs, the kids come home. Now everybody lets him finish first.
 * Playbook section 12: sky opening through the class window, big full places, many people, 5 full 360 orbits.
 */
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {glow, TodLights} from '../town1/Sets';
import {WinterStreet} from '../numbers/Winter';
import {RoomLights} from '../speed/SpeedSets';
import {GlbLoader} from '../scarecrow/Glb';
import {
	ALL, Cast, CHEER, cl, d, drone, END, f, FPS, headOf, k, mv, onA, onTwo, orbit, PI, POINT, Post, reg, ROOM_BOX, run,
	S, SCARED, SH, SHOTS, SHOT_INFO, SIUUU, st, stateOf, tn, WAVE, yawTo, HANDS_HIPS, FLOOR, LIE, PHONE, SIT, LOOK_DOWN, Place, PhoneProp,
} from './core';
import {
	BED, BED_P, BOARD_P, Bedroom, CABINET_X, Card, ClassBig, CLS, Corridor, DESK_POS, FINISH_X, HALL, HouseRows, ICE_X, Medal, PAR, Parlour,
	PILLOW, POSTERS_X, Rink, RINK, SantaHat, SchoolGrounds, SOFA_P, START_X, Stopwatch, TRACK, TV_P, Whistle, WIN_P,
} from './Sets';
import FILES from './facefiles.json';

export const RACE_FPS = FPS;
export const RACE_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.14) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));

// ---------------------------------------------------------------- times (s, public/race/timings.json)
const T_TOWN = 0.46;
const T_SCHOOL = 2.75;
const T_WINS = 3.41;
const T_MISSING = 5.0;
const N02 = 6.53;
const T_MORNING = 8.39;
const T_BED = 9.61;
const T_PILLOW = 10.4;
const T_WARM = 12.04;
const N03 = 12.89;
const T_POSTERS = 14.47;
const N04 = 16.23;
const T_LAST = 17.52;
const N05 = 19.31;
const C01 = 20.63;
const T_GO = 21.09;
const N06 = 21.77;
const T_ICE = 23.71;
const T_SLID = 24.95;
const T_FIRST = 26.14;
const N07 = 27.04;
const T_COACH = 27.95;
const T_MEDAL = 28.79;
const N08 = 30.15;
const T_RED = 31.97;
const T_SEE = 32.48;
const T_ISP1 = 33.49;
const N09 = 34.67;
const T_NOBODY = 35.84;
const T_LOOKING = 37.35;
const N10 = 38.61;
const T_JAKE = 40.2;
const T_SISTER = 41.84;
const K01 = 43.9;
const T_SAID = 45.69;
const N11 = 47.29;
const T_SCRATCH = 48.57;
const T_WAY = 50.37;
const N12 = 51.72;
const T_BOARD = 53.64;
const T_FASTEST = 54.58;
const T_EVERY = 55.85;
const N13 = 57.78;
const T_UNDER = 59.17;
const T_GOLD = 60.01;
const T_ISP2 = 61.94;
const N14 = 63.33;
const T_LONG = 63.94;
const T_CANT = 67.24;
const N15 = 69.74;
const T_THIN = 72.29;
const T_FOLLOW = 73.47;
const T_WOODS = 74.83;
const T_RINK = 75.53;
const N16 = 77.69;
const T_INSIDE = 78.57;
const T_ROUND = 80.38;
const T_JAKE2 = 81.42;
const N17 = 82.81;
const T_TWICE = 84.54;
const T_LAMP = 85.67;
const T_HAT = 86.78;
const T_GRIN = 87.89;
const T_EYES = 89.26;
const T_WATCH = 90.65;
const S01 = 92.04;
const N18 = 93.16;
const T_OVER = 94.79;
const T_YEARS = 96.02;
const N19 = 97.6;
const T_SLEEP = 98.31;
const T_PLAN = 98.9;
const N20 = 100.25;
const T_LEOSWIN = 101.61;
const T_OPENED = 102.34;
const T_LEGS = 103.32;
const T_BENT = 104.72;
const T_LOOKED = 106.68;
const S02 = 107.45;
const L01 = 108.7;
const N21 = 109.89;
const T_NECK = 110.66;
const T_TURNED = 111.75;
const T_PAINTED = 113.81;
const T_ISP3 = 115.82;
const T_FOREVER = 116.85;
const N22 = 119.06;
const T_EYES2 = 121.2;
const T_WHITE = 122.0;
const S03 = 122.77;
const N23 = 125.64;
const T_SNOW = 127.7;
const N24 = 130.27;
const T_HOME = 132.14;
const N25 = 134.2;
const T_NOW = 135.6;
const N26 = 137.23;
const T_FINISH = 139.06;

// ---------------------------------------------------------------- poses
const READY = P({waist: [d(-28), 0, 0], la: [d(-30), 0, d(-8)], ra: [d(50), 0, d(8)], re: [d(40), 0, 0], lk: [d(-35), 0, 0], rk: [d(-10), 0, 0], ll: [d(30), 0, 0], rl: [d(-12), 0, 0], rootY: -0.3, head: [d(30), 0, 0]});
const COACH_UP = P({ra: [d(170), 0, d(10)], re: [d(5), 0, 0], la: [d(10), 0, d(-6)], head: [d(6), 0, 0]});
const GIVE = P({rh: [0.35, 0.95, -1.3], lh: [-0.35, 0.95, -1.3], hw: [1, 1, 0], head: [d(-10), 0, 0], torso: [d(-6), 0, 0]});
const SLIP = P({la: [d(150), 0, d(-50)], ra: [d(150), 0, d(50)], head: [d(24), 0, 0], torso: [d(14), 0, 0], ll: [d(40), 0, 0], rl: [d(-20), 0, 0]});
const FALLEN = P(FLOOR({torso: [d(30), 0, 0], la: [d(-40), 0, d(-30)], ra: [d(-40), 0, d(30)], head: [d(-10), 0, d(10)]}));
const SLIDE = P(LIE({la: [d(160), 0, d(-30)], ra: [d(160), 0, d(30)]}));
const PANT = P({waist: [d(-30), 0, 0], lh: [-0.6, -1.2, -0.7], rh: [0.6, -1.2, -0.7], hw: [1, 1, 0], head: [d(20), 0, 0], lk: [d(-20), 0, 0], rk: [d(-20), 0, 0], rootY: -0.25});
const THINK = P({rh: [0.25, 1.05, -0.55], hw: [0, 1, 0], head: [d(10), 0, d(-8)], la: [d(10), 0, d(-6)]});
const IDEA_UP = P({ra: [d(150), 0, d(-10)], re: [d(40), 0, 0], head: [d(14), 0, 0], torso: [d(4), 0, 0]});
const LAUGH = P({la: [d(30), 0, d(-20)], le: [d(90), 0, 0], ra: [d(30), 0, d(20)], re: [d(90), 0, 0], torso: [d(10), 0, 0], head: [d(18), 0, 0]});
const SHRUG = P({la: [d(30), 0, d(-40)], le: [d(80), 0, 0], ra: [d(30), 0, d(40)], re: [d(80), 0, 0], head: [d(-4), 0, d(10)], torso: [d(-4), 0, 0]});
const CROUCH = P({waist: [d(-25), 0, 0], ll: [d(75), 0, d(-8)], rl: [d(75), 0, d(8)], lk: [d(-115), 0, 0], rk: [d(-115), 0, 0], rootY: -1.15, la: [d(55), 0, d(-10)], le: [d(40), 0, 0], ra: [d(55), 0, d(10)], re: [d(40), 0, 0], head: [d(18), 0, 0]});
const PEEK = P({...CROUCH, head: [d(4), 0, 0], la: [d(80), 0, d(10)], le: [d(50), 0, 0], ra: [d(80), 0, d(-10)], re: [d(50), 0, 0]});
const PAINT_A = P({...CROUCH, waist: [d(-10), 0, 0], ra: [d(110), 0, d(-6)], re: [d(20), 0, 0], head: [d(6), 0, 0]});
const PAINT_B = P({...PAINT_A, ra: [d(80), 0, d(-12)], re: [d(30), 0, 0]});
const HOLD_CARD = P({rh: [0.3, 0.05, -1.35], lh: [-0.3, 0.05, -1.35], hw: [1, 1, 0], head: [d(-16), 0, 0]});
const REACH_UP = P({rh: [0.35, 2.1, -0.9], lh: [-0.35, 2.1, -0.9], hw: [1, 1, 0], head: [d(30), 0, 0], torso: [d(4), 0, 0]});
const TURN_BOARD = P({rh: [0.5, 0.6, -1.2], lh: [-0.5, 0.6, -1.2], hw: [1, 1, 0], head: [d(-4), 0, 0]});
const SKATE_A = P({waist: [d(-24), 0, 0], ll: [d(10), 0, d(-26)], lk: [d(-20), 0, 0], rl: [d(-14), 0, d(4)], rk: [d(-14), 0, 0], la: [d(40), 0, d(-14)], ra: [d(-30), 0, d(10)], head: [d(18), 0, 0]});
const SKATE_B = P({waist: [d(-24), 0, 0], rl: [d(10), 0, d(26)], rk: [d(-20), 0, 0], ll: [d(-14), 0, d(-4)], lk: [d(-14), 0, 0], ra: [d(40), 0, d(14)], la: [d(-30), 0, d(-10)], head: [d(18), 0, 0]});
const TIRED = P({waist: [d(-36), 0, 0], lh: [-0.6, -1.2, -0.7], rh: [0.6, -1.2, -0.7], hw: [1, 1, 0], head: [d(-6), 0, 0], lk: [d(-20), 0, 0], rk: [d(-20), 0, 0], rootY: -0.25});
const HUG = P({lh: [-0.45, 0.55, -1.0], rh: [0.45, 0.55, -1.0], hw: [1, 1, 0], head: [d(4), 0, 0]});
const JOG = P({la: [d(30), 0, d(-10)], le: [d(70), 0, 0], ra: [d(-10), 0, d(10)], re: [d(70), 0, 0]});
// IShowSpeed
const TALL = P({head: [d(4), 0, d(12)], la: [d(6), 0, d(-4)], ra: [d(6), 0, d(4)], le: [d(8), 0, 0], re: [d(8), 0, 0]});
const WATCH_UP = P({...TALL, rh: [0.55, 1.05, -1.2], hw: [0, 1, 0], head: [d(-6), 0, d(14)]});
const SHOUT = P({waist: [d(-30), 0, 0], la: [d(40), 0, d(-40)], le: [d(30), 0, 0], ra: [d(60), 0, d(30)], re: [d(20), 0, 0], head: [d(36), 0, 0], lk: [d(-15), 0, 0], rk: [d(-15), 0, 0], rootY: -0.2});
const STOOP = P({waist: [d(-58), 0, 0], torso: [d(-6), 0, 0], head: [d(52), 0, d(12)], la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], le: [d(14), 0, 0], re: [d(14), 0, 0], lk: [d(-16), 0, 0], rk: [d(-16), 0, 0], rootY: -0.25});
const STOOP2 = P({...STOOP, head: [d(56), 0, d(-14)]});
const STOOP_LOW = P({...STOOP, waist: [d(-80), 0, 0], head: [d(70), 0, 0], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], ll: [d(25), 0, 0], rl: [d(25), 0, 0], rootY: -0.6});
const STEP_IN = P({...STOOP, rl: [d(70), 0, d(4)], rk: [d(-60), 0, 0]});
const SIU_ROOM = P({...SIUUU, waist: [d(-30), 0, 0], head: [d(40), 0, 0], lk: [d(-20), 0, 0], rk: [d(-20), 0, 0], rootY: -0.3});
const SIU_DAY = P({...SIUUU});

const AV = ['mia', 'theo', 'tess', 'ben', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5', 'milo', 'nora', 'zoe', 'remy', 'skye', 'dex', 'red', 'footy', 'leo_shirt'];
const FS_OF = (av: string) => (['mia', 'tess', 'nora', 'zoe', 'skye', 'lily'].includes(av) ? 'girl' : 'crowd');
const ADULTS = ['dad', 'mom', 'doug', 'rosa', 'gary', 'grandad', 'grandma', 'mayor', 'principal', 'lunchlady', 'doctor', 'pizza_guy', 'fogg'];
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const MEDAL_ON_LEO = (t: number) => t >= T_MEDAL + 0.2 && t < T_NECK + 0.15;
const leoMedal = (t: number) => (MEDAL_ON_LEO(t) ? <Medal /> : null);
const SPD = {avatar: 'speed_mon', fs: 'speed', slim: 0.52, eyes: true, headProp: () => <SantaHat />};

// ================================================================ SCHOOL (outside): opening, the races, the footprints
const FRONT_Z = TRACK.c[2] + TRACK.r; // 21: the front straight
const LANE = (i: number) => FRONT_Z - 1.6 + i * 0.8;
// crowd on the bleachers (24) + parents by the fence (8): one crowd for every school day scene
const CROWD_VIS: [number, number][] = [[T_WINS - 0.05, T_MISSING - 0.05], [T_LAST - 0.05, N08 - 0.05], [N25 - 0.05, END + 0.5]];
for (let r = 0; r < 3; r++)
	for (let c = 0; c < 8; c++) {
		const i = r * 8 + c;
		const av = i % 3 === 0 ? ADULTS[i % ADULTS.length] : AV[(i * 5) % AV.length];
		const p: V3 = [-9.0 + c * 1.95 + (r % 2) * 0.5, 0.0 + r * 0.45, 26.6 + r * 0.7];
		reg('school', `fan${i}`, {
			avatar: av, fs: FS_OF(av), start: p, yaw0: PI + (c - 4) * 0.06, vis: CROWD_VIS,
			keys: [k(0, SIT()), k(T_WINS + 0.2, SIT(CHEER), 'pop'), k(T_WINS + 1.0, SIT()), k(T_GO, SIT(CHEER), 'pop'), k(T_GO + 1.2 + hash(i) * 0.5, SIT()), k(N07, SIT({head: [d(-6), 0, 0]})), k(T_MEDAL, SIT({la: [d(40), 0, d(-10)], le: [d(80), 0, 0], ra: [d(40), 0, d(10)], re: [d(80), 0, 0]}))
				, k(N26 + 1.2 + hash(i) * 0.3, SIT(CHEER), 'pop'), k(N26 + 2.4, SIT()), k(T_FINISH + 0.5, SIT(CHEER), 'pop')],
			faces: [f(0, 'happy'), f(T_WINS, 'joy'), f(T_MISSING, 'smile'), f(T_GO, 'happy'), f(T_FIRST, 'shock'), f(N07, 'worried'), f(N25, 'smile'), f(T_FINISH, 'joy')],
		}, 'sit');
	}
for (let i = 0; i < 8; i++) {
	const av = ADULTS[(i * 3 + 1) % ADULTS.length];
	const p: V3 = [12.8 + (i % 4) * 1.1, 0, 24.3 + Math.floor(i / 4) * 0.9];
	reg('school', `par${i}`, {
		avatar: av, fs: FS_OF(av), start: p, yaw0: PI - 0.3 + hash(i + 9) * 0.3, vis: CROWD_VIS,
		keys: [k(0, 'idle'), k(T_WINS + 0.2, CHEER, 'pop'), k(T_WINS + 1.2, 'idle'), k(T_GO + 0.1, i % 2 ? PHONE : CHEER, 'pop'), k(N07, 'idle'), k(T_COACH, i % 2 ? SCARED : 'idle'), k(T_FINISH + 0.4, CHEER, 'pop')],
		faces: [f(0, 'happy'), f(T_FIRST, 'shock'), f(N07, 'worried'), f(N25, 'smile'), f(T_FINISH, 'joy')],
		rHand: (t) => (i % 2 && t >= T_GO + 0.1 && t < N07 ? <PhoneProp /> : null),
	}, 'stand');
}
// opening: kids walk into school under the sky shot
for (let i = 0; i < 10; i++) {
	const av = AV[(i * 7) % AV.length];
	const from: V3 = [-6 + (i % 5) * 2.6 + hash(i) * 0.8, 0, 2 + Math.floor(i / 5) * 2.5];
	reg('school', `walk${i}`, {avatar: av, fs: FS_OF(av), start: from, yaw0: PI, vis: [[0, T_SCHOOL]], moves: [mv(0, 6, [from[0] * 0.3, 0, -7.5])], faces: [f(0, 'happy')]});
}
// "the kid who wins it": Jake, seven years ago, across the line
reg('school', 'jakeWin', {
	avatar: 'jax', fs: 'crowd', start: [FINISH_X - 4.5, 0, FRONT_Z], yaw0: PI / 2, vis: [[T_WINS - 0.05, T_MISSING - 0.05]],
	moves: [mv(T_WINS - 0.05, T_WINS + 0.75, [FINISH_X + 1.6, 0, FRONT_Z], true)],
	keys: [k(0, 'idle'), k(T_WINS + 0.8, CHEER, 'pop')], faces: [f(0, 'happy'), f(T_WINS + 0.7, 'joy')],
});
for (let i = 0; i < 3; i++) {
	reg('school', `jr${i}`, {avatar: AV[i + 3], fs: FS_OF(AV[i + 3]), start: [FINISH_X - 7 - i * 1.2, 0, LANE(i === 1 ? 3 : i)], yaw0: PI / 2, vis: [[T_WINS - 0.05, T_MISSING - 0.05]], moves: [mv(T_WINS - 0.05, T_WINS + 1.3, [FINISH_X + 0.5 - i, 0, LANE(i === 1 ? 3 : i)], true)], keys: [k(0, 'idle'), k(T_WINS + 1.35, PANT)], faces: [f(0, 'worried')]});
}
// PE: Leo last, again
const PE_VIS: [number, number][] = [[T_LAST - 0.05, N05 - 0.05]];
for (let i = 0; i < 6; i++) {
	const av = AV[(i * 3 + 2) % AV.length];
	reg('school', `pe${i}`, {avatar: av, fs: FS_OF(av), start: [-9 + (i % 3) * 0.9, 0, LANE(i % 5)], yaw0: PI / 2, vis: PE_VIS, moves: [mv(T_LAST - 0.3, N05 + 0.5, [7 - (i % 3) * 0.9, 0, LANE(i % 5)], true)], faces: [f(0, 'happy')]});
}
reg('school', 'leoPE', {avatar: 'kai', fs: 'leo', start: [-14.5, 0, LANE(2)], yaw0: PI / 2, vis: PE_VIS, moves: [mv(T_LAST - 0.3, N05 + 0.5, [-5.0, 0, LANE(2)], true)], faces: [f(0, 'worried')], runMul: 0.8});
// THE RACE: 24 racers in 4 lanes x 6 rows, Leo alone in the middle lane at the back
const RACE_VIS: [number, number][] = [[N05 - 0.05, N08 - 0.05]];
const RLANES = [0, 1, 3, 4];
for (let r = 0; r < 6; r++)
	for (let l = 0; l < 4; l++) {
		const i = r * 4 + l;
		const av = AV[(i * 7 + 3) % AV.length];
		const z = LANE(RLANES[l]);
		const p0: V3 = [START_X - 0.5 - r * 0.9, 0, z];
		const tArr = 22.7 + hash(i) * 0.7 + r * 0.05;
		const xStop = ICE_X[0] + 0.4 + hash(i + 40) * 3.0;
		const zStop = z + (hash(i + 80) - 0.5) * 0.4;
		reg('school', `rc${i}`, {
			avatar: av, fs: FS_OF(av), start: p0, yaw0: PI / 2 + (hash(i) - 0.5) * 0.1, vis: RACE_VIS,
			moves: [mv(T_GO + 0.08 + r * 0.05, tArr, [xStop, 0, zStop], true)],
			turns: [tn(tArr + 0.05, PI / 2 + (hash(i + 7) - 0.5) * 1.2)],
			keys: [k(0, 'idle'), k(C01, READY, 'pop'), k(T_GO, 'idle'), k(tArr - 0.05, SLIP, 'pop'), k(tArr + 0.35, FALLEN, 'pop'), k(N07 + 0.3 + hash(i) * 0.6, SIT({la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)], ll: [d(70), 0, d(-6)], rl: [d(70), 0, d(6)], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], rootY: -2.05, head: [d(-4), d((hash(i) - 0.5) * 60), 0]}))],
			faces: [f(0, 'happy'), f(C01, 'sus'), f(tArr - 0.05, 'shock'), f(tArr + 0.5, 'worried'), f(T_FIRST, 'shock')],
		});
	}
const LEO_RACE: V3 = [START_X - 5.9, 0, LANE(2)];
const SLIDE_END = 8.2;
const leoSlide = (t: number): V3 | undefined => {
	if (t < T_ICE || t > T_FIRST + 0.6) return undefined;
	const u = cl((t - T_ICE) / (T_FIRST + 0.6 - T_ICE));
	const e = 1 - (1 - u) ** 1.6;
	return [ICE_X[0] + (SLIDE_END - ICE_X[0]) * e, 0.05, LANE(2)];
};
reg('school', 'leoRace', {
	avatar: 'kai', fs: 'leo', start: LEO_RACE, yaw0: PI / 2, vis: RACE_VIS, posFn: leoSlide,
	moves: [mv(T_GO + 0.35, T_ICE, [ICE_X[0], 0, LANE(2)], true), mv(T_ICE + 0.01, T_FIRST + 0.6, [SLIDE_END, 0, LANE(2)])],
	turns: [tn(T_COACH - 0.2, PI)],
	keys: [k(0, 'idle'), k(C01, READY, 'pop'), k(T_GO + 0.2, 'idle'), k(T_ICE - 0.05, SLIP, 'pop'), k(T_ICE + 0.25, SLIDE, 'pop'), k(T_FIRST + 0.7, FALLEN, 'pop'), k(N07 + 0.3, 'idle'), k(T_COACH, {head: [d(-10), 0, 0]}), k(T_MEDAL + 0.2, {head: [d(-24), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}), k(T_MEDAL + 0.8, {head: [d(-4), 0, 0]})],
	faces: [f(0, 'worried'), f(C01, 'think'), f(T_GO, 'worried'), f(T_ICE, 'shock'), f(T_SLID, 'terror'), f(T_FIRST + 0.3, 'shock'), f(N07, 'sus'), f(T_MEDAL, 'worried')],
	torsoProp: leoMedal, runMul: 0.85,
});
const COACH_P: V3 = [START_X + 0.6, 0, FRONT_Z - 3.0];
const COACH_MEDAL: V3 = [SLIDE_END, 0, LANE(2) - 1.15];
reg('school', 'coach', {
	avatar: 'gary', fs: 'crowd', start: COACH_P, yaw0: 0.4, vis: RACE_VIS, talk: ['c01'],
	moves: [mv(T_FIRST - 0.6, T_COACH - 0.15, COACH_MEDAL)],
	turns: [tn(T_COACH - 0.1, 0)],
	keys: [k(0, 'idle'), k(C01, COACH_UP, 'pop'), k(T_GO, {...COACH_UP, ra: [d(40), 0, d(30)]}, 'pop'), k(T_GO + 0.8, HANDS_HIPS), k(T_FIRST - 0.6, 'idle'), k(T_COACH, GIVE), k(T_MEDAL + 0.3, {...GIVE, rh: [0.35, 1.4, -0.9], lh: [-0.35, 1.4, -0.9]}), k(T_MEDAL + 0.9, {head: [d(-12), 0, 0]})],
	faces: [f(0, 'neutral'), f(C01, 'happy'), f(T_FIRST, 'shock'), f(N07, 'worried')],
	torsoProp: () => <Whistle />,
	rHand: (t) => (t >= T_COACH - 0.3 && t < T_MEDAL + 0.2 ? <group scale={0.8}><Medal /></group> : null),
}, 'stand');
// night: the footprints (Leo comes out of the school)
const PRINT0: V3 = [1.2, 0, -8.6];
const PRINT1: V3 = [16, 0, 40];
const printAt = (u: number): V3 => [PRINT0[0] + (PRINT1[0] - PRINT0[0]) * u, 0.02, PRINT0[2] + (PRINT1[2] - PRINT0[2]) * u];
const PRINT_YAW = yawTo(PRINT0, PRINT1);
const LEO_PRINT: V3 = printAt(0.1);
reg('school', 'leoNight', {
	avatar: 'kai', fs: 'leo', start: [0, 0, -8.2], yaw0: 0.2, vis: [[N15 - 0.05, T_FOLLOW - 0.05]],
	moves: [mv(N15, T_THIN - 0.4, [LEO_PRINT[0] - 0.7, 0, LEO_PRINT[2] - 0.2])],
	turns: [tn(T_THIN - 0.35, PRINT_YAW + 0.9)],
	keys: [k(0, 'idle'), k(N15 + 0.2, {head: [d(-20), 0, 0]}), k(T_THIN - 0.3, CROUCH, 'pop'), k(T_THIN + 0.4, {...CROUCH, ra: [d(70), 0, d(-6)], re: [d(10), 0, 0], head: [d(30), 0, 0]})],
	faces: [f(0, 'worried'), f(T_THIN, 'shock')],
	torsoProp: leoMedal,
});
// the last race: everyone jogs, the tall one in the Santa hat wins
const FIN_VIS: [number, number][] = [[N25 - 0.05, END + 0.5]];
for (let i = 0; i < 12; i++) {
	const av = i === 0 ? 'kai' : i === 1 ? 'jax' : AV[(i * 5 + 1) % AV.length];
	const z = LANE(i % 5);
	const p0: V3 = [START_X + 1.0 - Math.floor(i / 5) * 1.2, 0, z];
	reg('school', `fr${i}`, {
		avatar: av, fs: i === 0 ? 'leo' : FS_OF(av), start: p0, yaw0: PI / 2, vis: FIN_VIS,
		moves: [mv(N25, END, [FINISH_X - 2.2 - hash(i) * 2.5, 0, z])],
		keys: [k(0, JOG), k(T_FINISH + 0.3, CHEER, 'pop'), k(T_FINISH + 1.2, JOG)],
		faces: [f(0, 'happy'), f(N26, 'laugh'), f(T_FINISH, 'joy')],
	});
}
const SPD_FIN = (t: number): V3 | undefined => {
	if (t > T_FINISH + 0.7) return undefined;
	const u = (t - (N26 - 0.4)) / (T_FINISH + 0.7 - (N26 - 0.4));
	return [-16 + (FINISH_X + 4 + 16) * cl(u), 0, LANE(2) + 0.1];
};
reg('school', 'spdFin', {
	...SPD, fs: 'speedW', start: [FINISH_X + 4, 0, LANE(2) + 0.1], yaw0: PI / 2, vis: [[N26 - 0.45, END + 0.5]], eyes: false,
	posFn: SPD_FIN, posRun: (t) => t < T_FINISH + 0.7,
	turns: [tn(T_FINISH + 0.8, PI - 0.15)],
	keys: [k(0, TALL), k(T_FINISH + 0.75, SIU_DAY, 'pop'), k(T_FINISH + 2.1, {...TALL, ...WAVE}), k(T_FINISH + 2.6, {...TALL, ra: [d(150), 0, d(5)], re: [d(40), 0, 0]}), k(T_FINISH + 3.0, {...TALL, ...WAVE})],
	faces: [f(0, 'happy'), f(T_FINISH + 0.7, 'siuuu'), f(T_FINISH + 1.9, 'laugh')],
	torsoProp: () => <Medal />,
	runMul: 0.6,
});

// ================================================================ CLASS (24 kids, Leo in row 3)
ROOM_BOX.class = [[-CLS.w / 2 + 0.3, 0.35, -CLS.d / 2 + 0.3], [CLS.w / 2 - 0.3, CLS.h - 0.3, CLS.d / 2 - 0.3]];
const CL_VIS: [number, number][] = [[1.65, T_WINS - 0.05], [N04 - 0.05, T_LAST - 0.05], [N09 - 0.05, T_NOBODY - 0.05]];
const LEO_DESK = 14;
const kidAt = (i: number): V3 => [DESK_POS[i][0], 0, DESK_POS[i][2] + 0.62];
const TEACH: V3 = [1.6, 0, -CLS.d / 2 + 1.3];
DESK_POS.forEach((_, i) => {
	if (i === LEO_DESK) return;
	const av = AV[(i * 7 + 1) % AV.length];
	const p = kidAt(i);
	const nb = i % 6 < 5 ? i + 1 : i - 1;
	const toNb = yawTo(p, kidAt(nb));
	const isFriend = i === 13 || i === 15 || i === 8;
	reg('class', `kid${i}`, {
		avatar: av, fs: FS_OF(av), start: p, yaw0: PI, vis: CL_VIS,
		turns: [tn(2.0 + hash(i) * 0.8, i % 3 === 0 ? toNb : PI), tn(N04, isFriend ? yawTo(p, kidAt(LEO_DESK)) : PI + (hash(i) - 0.5) * 0.6), tn(N09, isFriend ? yawTo(kidAt(LEO_DESK), p) : PI + (hash(i + 3) - 0.5) * 1.2)],
		keys: [k(0, 'idle'), k(2.0 + hash(i) * 0.6, i % 4 === 1 ? CHEER : 'idle', 'pop'), k(3.0, 'idle'), k(N04 + 0.2, isFriend ? LAUGH : 'idle', 'pop'), k(N04 + 1.0, 'idle')],
		faces: [f(0, 'happy'), f(N04, isFriend ? 'laugh' : 'smile'), f(N09, isFriend ? 'worried' : 'neutral')],
	}, 'stand');
});
reg('class', 'leo', {
	avatar: 'kai', fs: 'leo', start: kidAt(LEO_DESK), yaw0: PI, vis: CL_VIS,
	turns: [tn(N04, PI + 0.6), tn(N09, PI)],
	keys: [k(0, 'idle'), k(2.2, CHEER, 'pop'), k(3.0, 'idle'), k(N04 + 0.1, LAUGH, 'pop'), k(N04 + 0.6, HANDS_HIPS), k(N09, THINK), k(N09 + 0.6, {head: [d(-20), 0, 0]})],
	faces: [f(0, 'happy'), f(N04, 'laugh'), f(N09, 'worried')],
	torsoProp: leoMedal,
}, 'stand');
reg('class', 'teacher', {avatar: 'rosa', fs: 'crowd', start: TEACH, yaw0: 0, vis: CL_VIS, headProp: () => <group scale={0.62}><SantaHat /></group>, keys: [k(0, POINT), k(2.6, CHEER, 'pop'), k(3.3, 'idle')], faces: [f(0, 'happy')]}, 'stand');

// ================================================================ HALL: posters + trophy cabinet
ROOM_BOX.hall = [[-HALL.w / 2 + 0.3, 0.35, -HALL.d / 2 + 0.35], [HALL.w / 2 - 0.3, HALL.h - 0.3, HALL.d / 2 - 0.3]];
const HALL_VIS: [number, number][] = [[N03 - 0.05, N04 - 0.05], [N12 - 0.05, T_LONG - 0.05], [T_CANT - 0.05, N15 - 0.05]];
const LEO_CAB: V3 = [CABINET_X - 0.2, 0, -HALL.d / 2 + 2.0];
// kids in the hall: at the lockers, two looking at the posters, two walking the far ends
[[-11.6, -2.6, 0.3], [-10.4, -2.7, 0.2], [10.6, -2.6, -0.2], [11.8, -2.7, -0.4], [POSTERS_X - 3.4, -1.9, -0.5], [POSTERS_X + 3.2, -1.9, 0.5]].forEach(([x, z, yo], i) => {
	const av = AV[(i * 5 + 4) % AV.length];
	reg('hall', `hk${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: PI + yo, vis: HALL_VIS, keys: [k(0, i < 4 ? PHONE : 'idle')], faces: [f(0, i < 4 ? 'smile' : 'worried')], rHand: () => (i < 4 ? <PhoneProp /> : null)}, 'stand');
});
reg('hall', 'leo', {
	avatar: 'kai', fs: 'leo', start: [0.5, 0, 0.6], yaw0: PI / 2, vis: HALL_VIS,
	moves: [mv(N12, T_BOARD - 0.2, LEO_CAB)],
	turns: [tn(T_BOARD - 0.15, PI), tn(T_CANT - 0.1, 0.4)],
	keys: [k(0, 'idle'), k(T_BOARD, {head: [d(6), 0, 0]}), k(T_EVERY, THINK, 'pop'), k(N13, {head: [d(6), 0, 0], torso: [d(-6), 0, 0]}), k(T_ISP2, SCARED, 'pop'), k(N14, THINK, 'pop'), k(N14 + 0.45, IDEA_UP, 'pop'), k(T_CANT, {...SCARED, head: [d(-6), 0, 0]})],
	faces: [f(0, 'sus'), f(T_BOARD, 'think'), f(N13, 'sus'), f(T_ISP2, 'shock'), f(N14, 'think'), f(N14 + 0.4, 'idea'), f(T_CANT, 'worried')],
	torsoProp: leoMedal,
});

// flashback (school track, long ago): little IShowSpeed wins; then the big one gets angry at a faster kid
const FLASH: [number, number] = [T_LONG - 0.05, T_CANT - 0.05];
reg('school', 'spdKid', {
	avatar: 'speed_mon', fs: 'speedDay', start: [FINISH_X - 6, 0, LANE(2)], yaw0: PI / 2, size: 0.42, vis: [FLASH],
	moves: [mv(T_LONG, T_LONG + 1.4, [FINISH_X + 1.5, 0, LANE(2)], true)],
	keys: [k(0, 'idle'), k(T_LONG + 1.45, SIUUU, 'pop'), k(T_LONG + 2.4, CHEER, 'pop')],
	faces: [f(0, 'happy'), f(T_LONG + 1.4, 'siuuu'), f(T_LONG + 2.3, 'laugh')],
});

// ================================================================ LEO'S ROOM: the card (night), the plan, midnight
ROOM_BOX.leoroom = [[-BED.w / 2 + 0.3, 0.35, -BED.d / 2 + 0.3], [BED.w / 2 - 0.3, BED.h - 0.3, BED.d / 2 - 0.3]];
const ROOM_CARD: [number, number] = [N08 - 0.05, T_ISP1 - 0.05];
const ROOM_PLAN: [number, number] = [T_SLEEP - 0.05, N20 - 0.05];
const ROOM_MID: [number, number] = [T_LEOSWIN - 0.05, N23 - 0.05];
const BED_EDGE: V3 = [BED_P[0] + 0.75, 0, -1.7];
reg('leoroom', 'leoCard', {
	avatar: 'kai', fs: 'leo', start: [0.6, 0, 2.6], yaw0: PI, vis: [ROOM_CARD],
	moves: [mv(N08, N08 + 1.3, [PILLOW[0] + 0.95, 0, PILLOW[2] + 0.75])],
	turns: [tn(N08 + 1.35, yawTo([PILLOW[0] + 0.95, 0, PILLOW[2] + 0.75], PILLOW)), tn(T_RED - 0.3, PI / 2 + 0.6)],
	keys: [k(0, 'idle'), k(N08 + 1.4, {head: [d(-24), 0, 0]}), k(T_RED - 0.4, HOLD_CARD, 'pop'), k(T_SEE, {...HOLD_CARD, head: [d(-12), 0, 0]}), ...shakes(T_SEE + 0.4, T_ISP1, P({...HOLD_CARD, lk: [d(-8), 0, 0]}), P({...HOLD_CARD, rk: [d(-8), 0, 0]}), 0.12)],
	faces: [f(0, 'smile'), f(N08 + 1.3, 'sus'), f(T_RED, 'worried'), f(T_SEE, 'terror')],
	torsoProp: leoMedal,
});
reg('leoroom', 'leoPlan', {
	avatar: 'kai', fs: 'leo', start: [BOARD_P[0] + 1.25, 0, BOARD_P[2] + 0.2], yaw0: -PI / 2, vis: [ROOM_PLAN],
	keys: [...shakes(T_SLEEP, T_PLAN, PAINT_A, PAINT_B, 0.22), k(T_PLAN, {...CROUCH, head: [d(10), d(-30), 0]}, 'pop')],
	faces: [f(0, 'think'), f(T_PLAN, 'idea')],
	torsoProp: leoMedal,
	rHand: () => (
		<mesh position={[0, -0.9, 0]} material={glow([1.4, 1.0, 0.3])}>
			<cylinderGeometry args={[0.05, 0.05, 0.9, 6]} />
		</mesh>
	),
});
const LEO_GIVE: V3 = [0.15, 0, -1.25];
const SPD_ROOM: V3 = [1.25, 0, -1.0];
const SPD_SEE: V3 = [0.2, 0, 0.6];
const LEO_BOARD: V3 = [BOARD_P[0] + 0.95, 0, BOARD_P[2] + 0.75];
reg('leoroom', 'leoMid', {
	avatar: 'kai', fs: 'leo', start: BED_EDGE, yaw0: PI / 2, vis: [ROOM_MID],
	moves: [mv(L01 - 0.2, L01 + 0.3, [BED_EDGE[0] + 0.5, 0, -1.4]), mv(N21, T_NECK - 0.4, LEO_GIVE), mv(T_NECK + 0.6, T_TURNED + 0.5, LEO_BOARD)],
	turns: [tn(T_LEGS, PI / 2 + 0.3), tn(L01, yawTo([BED_EDGE[0] + 0.5, 0, -1.4], SPD_ROOM)), tn(T_NECK - 0.35, yawTo(LEO_GIVE, SPD_ROOM)), tn(T_TURNED + 0.55, -PI / 2 - 0.4), tn(T_PAINTED, yawTo(LEO_BOARD, SPD_SEE))],
	keys: [
		k(0, SIT({head: [d(-10), 0, 0], la: [d(40), 0, d(-6)], le: [d(70), 0, 0], ra: [d(40), 0, d(6)], re: [d(70), 0, 0]})), k(T_OPENED, SIT({head: [d(6), 0, 0]}), 'pop'),
		...shakes(T_BENT, S02, SIT({lk: [d(-8), 0, 0]}), SIT({rk: [d(-8), 0, 0]}), 0.13),
		k(L01 - 0.2, 'idle', 'pop'), k(L01 + 0.2, {head: [d(14), 0, 0], la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)]}),
		k(T_NECK - 0.45, REACH_UP, 'pop'), k(T_NECK + 0.5, 'idle'), k(T_TURNED + 0.5, TURN_BOARD, 'pop'), k(T_PAINTED, {...HANDS_HIPS, head: [d(14), 0, 0]}), k(T_FOREVER, {...POINT, ra: [d(80), d(30), d(-6)]}, 'pop'), k(N22, {head: [d(14), 0, 0]}), k(S03, CHEER, 'pop'), k(S03 + 1.2, 'idle'),
	],
	faces: [f(0, 'worried'), f(T_OPENED, 'shock'), f(T_LEGS, 'terror'), f(L01 - 0.3, 'sus'), f(N21, 'think'), f(T_PAINTED, 'smile'), f(N22, 'worried'), f(T_WHITE, 'shock'), f(S03, 'joy')],
	torsoProp: leoMedal,
	ground: true,
});
const spdWin = (t: number): V3 | undefined => {
	if (t < T_LEGS + 1.3) {
		const u = cl((t - T_LEGS) / 1.3);
		return [WIN_P[0] + 1.5 - (WIN_P[0] + 1.5 - SPD_ROOM[0] - 0.6) * u, 0, WIN_P[2] + (SPD_ROOM[2] - WIN_P[2]) * u];
	}
	if (t > N23 - 0.3) {
		const u = cl((t - (N23 - 0.3)) / 0.5);
		return [SPD_ROOM[0] + 0.6 + (WIN_P[0] + 1.6 - SPD_ROOM[0] - 0.6) * u, 0.9 * Math.sin(u * PI), SPD_ROOM[2]];
	}
	return undefined;
};
reg('leoroom', 'spdRoom', {
	...SPD, start: [SPD_ROOM[0] + 0.6, 0, SPD_ROOM[2]], yaw0: -PI / 2, vis: [[T_LEGS - 0.05, N23 + 0.3]], talk: ['s02'],
	fsFn: (t) => (t < T_WHITE ? 'speed' : 'speedW'),
	posFn: spdWin,
	moves: [mv(T_LEGS + 1.35, T_BENT, SPD_ROOM), mv(T_TURNED + 0.6, T_ISP3 - 0.4, SPD_SEE)],
	turns: [tn(T_BENT + 0.1, yawTo(SPD_ROOM, BED_EDGE)), tn(L01 + 0.2, yawTo(SPD_ROOM, LEO_GIVE)), tn(T_TURNED + 0.65, yawTo(SPD_SEE, BOARD_P)), tn(N23 - 0.35, PI / 2)],
	keys: [
		k(0, STEP_IN), k(T_LEGS + 0.6, STOOP), k(T_BENT, STOOP2), k(T_LOOKED, {...STOOP, head: [d(64), d(-10), 0]}), k(S02 - 0.1, {...STOOP, waist: [d(-66), 0, 0], head: [d(60), 0, 0], la: [d(50), 0, d(-20)], ra: [d(50), 0, d(20)]}, 'pop'),
		k(L01 + 0.2, STOOP), k(T_NECK - 0.45, STOOP_LOW, 'pop'), k(T_NECK + 0.6, STOOP), k(T_TURNED + 0.6, STOOP2), k(T_ISP3, {...STOOP, head: [d(46), 0, 0]}), k(N22, {...STOOP, head: [d(48), 0, d(10)]}), k(T_EYES2, {...STOOP, head: [d(44), 0, d(-6)]}),
		k(S03 - 0.05, SIU_ROOM, 'pop'), k(S03 + 1.6, STOOP), k(N23 - 0.3, STEP_IN, 'pop'),
	],
	faces: [f(0, 'glow'), f(T_LOOKED, 'sus'), f(S02 - 0.1, 'wide'), f(L01, 'neutral'), f(T_NECK, 'sus'), f(T_ISP3, 'neutral'), f(N22, 'smile'), f(T_WHITE, 'happy'), f(S03 - 0.05, 'siuuu'), f(S03 + 1.5, 'laugh')],
	torsoProp: (t) => (t >= T_NECK + 0.15 ? <Medal /> : null),
	posRun: (t) => t > N23 - 0.3,
});
const boardYaw = (t: number) => {
	if (t < T_LEOSWIN) return PI / 2;
	const u = cl((t - (T_TURNED + 0.6)) / 0.7);
	return -PI / 2 + PI * u;
};

// ================================================================ JAKE'S HOUSE: the parlour + his room
ROOM_BOX.parlour = [[-PAR.w / 2 + 0.3, 0.35, -PAR.d / 2 + 0.3], [PAR.w / 2 - 0.3, PAR.h - 0.3, PAR.d / 2 - 0.3]];
ROOM_BOX.jakeroom = ROOM_BOX.leoroom;
const PAR_VIS: [number, number][] = [[T_JAKE - 0.05, T_SISTER - 0.05]];
reg('parlour', 'mum', {avatar: 'mom', fs: 'mom', start: [SOFA_P[0] - 0.4, 0, SOFA_P[2] - 0.15], yaw0: PI, vis: PAR_VIS, keys: [k(0, SIT({head: [d(-8), 0, 0], rh: [0.2, 0.5, -1.0], hw: [0, 1, 0]})), k(T_JAKE + 0.6, SIT({head: [d(-2), d(50), 0]}))], faces: [f(0, 'worried')], ground: true});
reg('parlour', 'dadP', {avatar: 'dad', fs: 'crowd', start: [SOFA_P[0] + 2.4, 0, -1.2], yaw0: -PI / 2, vis: PAR_VIS, keys: [k(0, SIT({head: [d(4), 0, 0]})), k(T_JAKE + 0.5, SIT({head: [d(-4), d(-40), 0]}))], faces: [f(0, 'neutral'), f(T_JAKE + 0.5, 'worried')], ground: true});
reg('parlour', 'leoP', {avatar: 'kai', fs: 'leo', start: [3.0, 0, 3.6], yaw0: PI + 0.4, vis: PAR_VIS, moves: [mv(T_JAKE, T_JAKE + 1.2, [1.6, 0, 1.9])], keys: [k(0, 'idle'), k(T_JAKE + 1.2, {head: [d(-4), d(30), 0]})], faces: [f(0, 'worried')], torsoProp: leoMedal});
reg('parlour', 'sisP', {avatar: 'lily', fs: 'girl', start: [SOFA_P[0] - 0.2, 0, -1.9], yaw0: 0.3, vis: PAR_VIS, keys: [k(0, FLOOR({head: [d(-20), 0, 0], rh: [0.2, -0.4, -1.1], hw: [0, 1, 0]}))], faces: [f(0, 'neutral')]});
const JR_VIS: [number, number][] = [[T_SISTER - 0.05, N12 - 0.05]];
const SIS: V3 = [0.2, 0, 0.6];
const LEO_JR: V3 = [-0.9, 0, 1.6];
const LEO_WIN: V3 = [WIN_P[0] - 1.0, 0, WIN_P[2] + 0.1];
reg('jakeroom', 'sis', {
	avatar: 'lily', fs: 'girl', start: SIS, yaw0: yawTo(SIS, LEO_JR), vis: JR_VIS, talk: ['k01'],
	turns: [tn(N11 + 0.4, yawTo(SIS, LEO_WIN))],
	keys: [k(0, P({lh: [-0.3, 0.6, -0.9], rh: [0.3, 0.6, -0.9], hw: [1, 1, 0], head: [d(-6), 0, 0]})), k(K01, {head: [d(-4), 0, d(10)], la: [d(20), 0, d(-10)]}), k(T_SAID, {ra: [d(70), 0, d(-30)], re: [d(60), 0, 0], head: [d(4), 0, d(-8)]}, 'pop'), k(N11, 'idle'), k(T_WAY, SCARED, 'pop')],
	faces: [f(0, 'teary'), f(K01, 'worried'), f(T_SAID, 'smile'), f(N11, 'worried'), f(T_WAY, 'shock')],
	rHand: (t) => (t < K01 ? <group position={[0, -0.6, -0.4]} scale={0.25}><SantaHat /></group> : null),
}, 'stand');
reg('jakeroom', 'leoJ', {
	avatar: 'kai', fs: 'leo', start: LEO_JR, yaw0: yawTo(LEO_JR, SIS), vis: JR_VIS,
	moves: [mv(N11 + 0.1, T_SCRATCH - 0.3, LEO_WIN)],
	turns: [tn(T_SCRATCH - 0.25, PI / 2)],
	keys: [k(0, 'idle'), k(K01, {head: [d(-6), 0, 0]}), k(T_SAID + 0.4, {la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)], head: [d(4), 0, 0]}), k(T_SCRATCH, {...POINT, ra: [d(100), 0, d(-6)]}, 'pop'), k(T_WAY, {...SCARED, head: [d(10), 0, 0]}, 'pop')],
	faces: [f(0, 'worried'), f(T_SAID, 'sus'), f(T_SCRATCH, 'shock'), f(T_WAY, 'terror')],
	torsoProp: leoMedal,
}, 'stand');

// ================================================================ RINK (night) + the woods (morning)
const RK_NIGHT: [number, number] = [T_WOODS - 0.05, N19 - 0.05];
const SKATERS = ['jax', 'nora', 'milo', 'skye', 'remy', 'footy', 'zoe'];
const skateTau = (t: number) => (t < S01 ? t : t < N18 + 0.2 ? S01 : t - (N18 + 0.2 - S01));
const lapU = (i: number, t: number) => i / 7 + skateTau(t) * 0.085;
SKATERS.forEach((av, i) => {
	reg('rink', `sk${i}`, {
		avatar: av, fs: FS_OF(av), start: RINK.c, yaw0: 0, vis: [[N16 - 0.05, N19 - 0.05]],
		posFn: (t) => rinkLap(lapU(i, t), 0.72 + (i % 3) * 0.06),
		yawFn: (t) => {
			const a = rinkLap(lapU(i, t) - 0.003, 0.72 + (i % 3) * 0.06);
			const b = rinkLap(lapU(i, t) + 0.003, 0.72 + (i % 3) * 0.06);
			return yawTo(a, b);
		},
		keys: [...shakes(N16 - 0.1, S01, SKATE_A, SKATE_B, 0.42 + i * 0.01), k(S01 + 0.05, TIRED, 'pop'), ...shakes(N18 + 0.2, N19, SKATE_A, SKATE_B, 0.5)],
		faces: [f(0, 'worried'), f(S01, 'teary'), f(N18 + 0.2, 'worried')],
	});
});
const rinkLap = (u: number, kk: number): V3 => [RINK.c[0] + Math.sin(u * PI * 2) * RINK.a * kk, 0.06, RINK.c[2] + Math.cos(u * PI * 2) * RINK.b * kk];
const JAKE_SK = 'sk0';
reg('rink', 'spdRink', {
	...SPD, start: [0, 0.05, 0], yaw0: 0.4, vis: [[N17 - 0.05, N19 - 0.05]], talk: ['s01'],
	yawFn: (t) => {
		if (t >= S01 - 0.2 && t < N18 + 0.4) return undefined;
		const j = rinkLap(lapU(0, t), 0.72);
		return yawTo([0, 0, 0], j);
	},
	turns: [tn(S01 - 0.2, PI / 2 - 0.4)],
	keys: [k(0, TALL), k(T_HAT, {...TALL, head: [d(-4), 0, d(16)]}), k(T_WATCH - 0.1, WATCH_UP, 'pop'), k(S01 - 0.1, SHOUT, 'pop'), k(S01 + 0.9, WATCH_UP), k(T_OVER, {...WATCH_UP, la: [d(100), 0, d(-20)], le: [d(10), 0, 0]}, 'pop'), k(T_YEARS, WATCH_UP)],
	faces: [f(0, 'glow'), f(T_GRIN, 'wide'), f(T_EYES, 'glow'), f(S01 - 0.1, 'wide'), f(N18 + 0.5, 'glow')],
	rHand: () => <Stopwatch k={2.1} />,
});
const HIDE: V3 = [RINK.a + 1.2, 0, 0.3];
reg('rink', 'leoHide', {
	avatar: 'kai', fs: 'leo', start: HIDE, yaw0: -PI / 2, vis: [[N16 - 0.05, N19 - 0.05]],
	keys: [k(0, PEEK), k(S01, {...PEEK, head: [d(-10), 0, 0]}, 'pop'), k(T_YEARS, {...PEEK, head: [d(8), d(20), 0]})],
	faces: [f(0, 'worried'), f(N17, 'shock'), f(T_EYES, 'terror'), f(S01, 'terror'), f(N18, 'worried')],
	torsoProp: leoMedal,
});
const PATH0: V3 = [1.5, 0, 36];
reg('rink', 'leoWoods', {
	avatar: 'kai', fs: 'leo', start: PATH0, yaw0: PI, vis: [[T_WOODS - 0.05, N16 - 0.05]],
	moves: [mv(T_WOODS - 0.1, N16 + 0.3, [3.5, 0, RINK.b + 3.5], true)],
	faces: [f(0, 'worried'), f(T_RINK, 'shock')],
	torsoProp: leoMedal,
});
// morning: the seven walk out of the woods
const MORN_VIS: [number, number][] = [[N24 - 0.05, T_HOME - 0.05]];
SKATERS.forEach((av, i) => {
	const p0: V3 = [(i % 3 - 1) * 1.1 + 0.4, 0, RINK.b + 4 + Math.floor(i / 3) * 1.4 - 2];
	reg('rink', `back${i}`, {avatar: av, fs: FS_OF(av), start: p0, yaw0: 0, vis: MORN_VIS, moves: [mv(N24, T_HOME + 0.5, [p0[0], 0, p0[2] + 7])], keys: [k(0, 'idle'), k(N24 + 1.0 + i * 0.1, i % 2 ? WAVE : 'idle', 'pop'), k(N24 + 2.2, 'idle')], faces: [f(0, 'smile'), f(N24 + 1, 'happy')]});
});

// ================================================================ TOWN: search party, neighbours, Jake's house, roofs, reunion
const LEO_HOUSE_X = 14.0;
const RIDGE_Y = 7.62;
const JAKE_DOOR: V3 = [-11.3, 0, 0];
const T_NIGHT1: [number, number] = [N02 - 0.05, T_MORNING - 0.05];
[[-4.4, -6, 0.0], [-4.6, 3, PI], [4.4, -1, 0.2], [4.2, 8, PI]].forEach(([x, z, y], i) => {
	const av = ['dad', 'mom', 'doug', 'gary'][i];
	reg('town', `search${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: y, vis: [T_NIGHT1], moves: [mv(N02, T_MORNING + 0.5, [x, 0, z + (y > 1 ? -5 : 5)])], keys: [k(0, P({rh: [0.4, 0.8, -1.2], hw: [0, 1, 0], head: [d(4), d(i % 2 ? 30 : -30), 0]}))], faces: [f(0, 'worried')], rHand: () => <PhoneProp />});
});
reg('town', 'mumJake', {avatar: 'mom', fs: 'mom', start: [JAKE_DOOR[0] + 1.6, 0.36, 0.6], yaw0: -PI / 2 + 2.6, vis: [T_NIGHT1], keys: [k(0, P({lh: [-0.4, 1.2, -0.6], rh: [0.4, 1.2, -0.6], hw: [1, 1, 0], head: [d(14), 0, 0]}))], faces: [f(0, 'teary')]}, 'stand');
// the tease on the roof ("IShowSpeed.")
reg('town', 'spdTease', {...SPD, start: [LEO_HOUSE_X, RIDGE_Y, 3.2], yaw0: -PI / 2, vis: [[T_ISP1 - 0.05, N09 - 0.05]], ground: false, keys: [k(0, TALL), k(T_ISP1 + 0.4, {...TALL, head: [d(12), 0, d(22)]})], faces: [f(0, 'glow')]});
// neighbours won't talk (day)
const NB_VIS: [number, number][] = [[T_NOBODY - 0.05, T_JAKE - 0.05]];
reg('town', 'leoAsk', {
	avatar: 'kai', fs: 'leo', start: [4.1, 0, 6.0], yaw0: PI, vis: NB_VIS,
	moves: [mv(T_NOBODY - 0.2, T_NOBODY + 0.6, [4.6, 0, 3.0]), mv(T_LOOKING - 0.1, N10 + 0.2, [3.5, 0, -6.0]), mv(N10 + 0.3, T_JAKE - 0.1, [-6.5, 0, -0.6])],
	turns: [tn(T_NOBODY + 0.65, PI / 2), tn(T_NOBODY + 1.2, PI / 2)],
	keys: [k(0, 'idle'), k(T_NOBODY + 0.6, {ra: [d(60), 0, d(-20)], re: [d(40), 0, 0], head: [d(10), 0, 0]}, 'pop'), k(T_NOBODY + 1.2, SHRUG), k(T_LOOKING, 'idle')],
	faces: [f(0, 'think'), f(T_NOBODY + 0.8, 'worried'), f(T_LOOKING, 'sus')],
	torsoProp: leoMedal,
});
reg('town', 'nb1', {avatar: 'dad', fs: 'crowd', start: [6.9, 0, 3.0], yaw0: -PI / 2, vis: NB_VIS, moves: [mv(T_NOBODY + 0.8, T_LOOKING + 0.8, [9.5, 0, 0.6])], turns: [tn(T_NOBODY + 0.75, PI / 2 + 0.3)], keys: [k(0, P({rh: [0.3, 0.2, -1.2], lh: [-0.3, 0.6, -1.0], hw: [1, 1, 0], head: [d(-10), 0, 0]})), k(T_NOBODY + 0.4, {head: [d(-14), d(-30), 0]}), k(T_NOBODY + 0.75, 'idle')], faces: [f(0, 'neutral'), f(T_NOBODY + 0.3, 'worried')]});
reg('town', 'nb2', {avatar: 'grandma', fs: 'crowd', start: [-4.6, 0, 4.0], yaw0: PI / 2, vis: NB_VIS, turns: [tn(T_NOBODY + 0.9, -PI / 2)], moves: [mv(T_NOBODY + 1.0, T_LOOKING + 1.0, [-7.0, 0, 6.5])], faces: [f(0, 'worried')]});
reg('town', 'nb3', {avatar: 'mayor', fs: 'crowd', start: [-4.3, 0, -9.0], yaw0: 0, vis: NB_VIS, keys: [k(0, PHONE)], faces: [f(0, 'neutral')], rHand: () => <PhoneProp />}, 'stand');
// Leo runs (out of town following the prints / home)
reg('town', 'leoRunOut', {avatar: 'kai', fs: 'leo', start: [3.6, 0, 12], yaw0: PI, vis: [[T_FOLLOW - 0.05, T_WOODS - 0.05]], moves: [mv(T_FOLLOW - 0.1, T_WOODS + 0.3, [3.6, 0, -6], true)], faces: [f(0, 'worried')], torsoProp: leoMedal});
reg('town', 'leoRunHome', {avatar: 'kai', fs: 'leo', start: [-3.6, 0, -12], yaw0: 0, vis: [[N19 - 0.05, T_SLEEP - 0.05]], moves: [mv(N19 - 0.1, T_SLEEP + 0.3, [3.4, 0, -1.0], true)], faces: [f(0, 'terror')], torsoProp: leoMedal});
// the run over the roofs
const ROOF_HOUSES = [17, 0, -17, -34];
const ROOF_Z0 = 23;
const ROOF_V = 14.5;
const roofZ = (t: number) => ROOF_Z0 - (t - (N23 + 0.05)) * ROOF_V;
const roofY = (z: number) => {
	for (const c of ROOF_HOUSES) if (Math.abs(z - c) <= 6.3) return RIDGE_Y;
	const lo = ROOF_HOUSES.find((c) => c < z && z - c > 6.3 && z - c < 10.7);
	if (lo !== undefined) {
		const s = (z - (lo + 6.3)) / 4.4;
		return RIDGE_Y + 1.8 * Math.sin(PI * cl(s));
	}
	return RIDGE_Y;
};
const T_ROOF: [number, number] = [N23 - 0.05, N24 - 0.05];
reg('town', 'spdRoof', {
	...SPD, fs: 'speedW', eyes: false, start: [LEO_HOUSE_X, RIDGE_Y, ROOF_Z0], yaw0: PI, vis: [T_ROOF], ground: false,
	posFn: (t) => {
		const z = roofZ(t);
		return [LEO_HOUSE_X, roofY(z), z];
	},
	posRun: () => true,
	keys: [k(0, TALL)], faces: [f(0, 'laugh')],
	torsoProp: () => <Medal />,
	runMul: 0.55,
});
const crossT = (zc: number) => N23 + 0.05 + (ROOF_Z0 - zc) / ROOF_V;
// morning: the kids come home
const REUNION: [number, number][] = [[T_HOME - 0.05, N25 - 0.05]];
const JAKE_HOME: V3 = [-6.6, 0, 0.6];
reg('town', 'jakeHome', {avatar: 'jax', fs: 'crowd', start: [-2.2, 0, 4.6], yaw0: -PI / 2, vis: REUNION, moves: [mv(T_HOME, T_HOME + 0.9, [JAKE_HOME[0] + 0.6, 0, JAKE_HOME[2]], true)], keys: [k(0, 'idle'), k(T_HOME + 0.9, HUG, 'pop')], faces: [f(0, 'joy')]});
reg('town', 'mumHome', {avatar: 'mom', fs: 'mom', start: JAKE_HOME, yaw0: PI / 2, vis: REUNION, keys: [k(0, HUG)], faces: [f(0, 'joy')]});
reg('town', 'sisHome', {avatar: 'lily', fs: 'girl', start: [JAKE_HOME[0] - 0.4, 0, JAKE_HOME[2] + 1.3], yaw0: PI / 2 - 0.4, vis: REUNION, keys: [k(0, CHEER), k(T_HOME + 1.2, 'idle')], faces: [f(0, 'joy')]}, 'stand');
[[3.2, -3, 'nora', 'dad'], [3.4, 6, 'milo', 'rosa'], [-3.4, -7, 'skye', 'doug'], [-3.2, 8, 'remy', 'grandma'], [3.0, -11, 'footy', 'gary'], [-3.0, 13, 'zoe', 'mayor']].forEach(([x, z, kid, ad], i) => {
	const px = (x as number) + Math.sign(x as number) * 1.3;
	reg('town', `rk${i}`, {avatar: kid as string, fs: FS_OF(kid as string), start: [x as number, 0, z as number], yaw0: (x as number) > 0 ? PI / 2 : -PI / 2, vis: REUNION, keys: [k(0, HUG)], faces: [f(0, 'joy')]});
	reg('town', `ra${i}`, {avatar: ad as string, fs: FS_OF(ad as string), start: [px, 0, z as number], yaw0: (x as number) > 0 ? -PI / 2 : PI / 2, vis: REUNION, keys: [k(0, HUG)], faces: [f(0, 'joy')]});
});
void [SH, LOOK_DOWN, stateOf, THREE];

// ---------------------------------------------------------------- scene builders
const Prints: React.FC<{n: number}> = ({n}) => (
	<>
		{Array.from({length: n}, (_, i) => {
			const p = printAt(i / n);
			const sd = i % 2 ? 1 : -1;
			return (
				<mesh key={i} position={[p[0] + Math.cos(PRINT_YAW) * 0.22 * sd, 0.025, p[2] - Math.sin(PRINT_YAW) * 0.22 * sd]} rotation={[-PI / 2, 0, PRINT_YAW]} scale={[0.12, 0.42, 1]}>
					<circleGeometry args={[1, 14]} />
					<meshStandardMaterial color="#8a9cc4" roughness={1} />
				</mesh>
			);
		})}
	</>
);
const School: React.FC<{t: number}> = ({t}) => {
	const night = t >= N15 - 0.1 && t < T_FOLLOW;
	const flash = t >= FLASH[0] && t < FLASH[1];
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={night ? [2, 1, -6] : [0, 1, 20]} area={night ? 14 : 22} />
			{night && <pointLight position={[1, 4, -6]} intensity={3} color="#a8b8ff" distance={16} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 110, 460]} />
			<SchoolGrounds t={t} night={night ? 1 : 0} />
			{night && <Prints n={40} />}
			<Cast pl="school" t={t} night={night} />
			<Post night={night} sat={flash ? -0.55 : night ? 0.05 : 0.2} />
		</>
	);
};
const Class: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, 0]} area={9} />
		<pointLight position={[0, 3.4, 0]} intensity={5} color="#fff1dc" distance={14} decay={1.3} />
		<ClassBig t={t} />
		<Cast pl="class" t={t} />
		<Post sat={0.2} />
	</>
);
const Hall: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={HALL.h} />
		<pointLight position={[POSTERS_X, 3.0, 0]} intensity={3} color="#fff0d8" distance={9} decay={1.3} />
		<pointLight position={[CABINET_X, 3.0, 0]} intensity={3} color="#fff0d8" distance={9} decay={1.3} />
		<Corridor t={t} />
		<Cast pl="hall" t={t} />
		<Post sat={0.18} />
	</>
);
const LeoRoom: React.FC<{t: number}> = ({t}) => {
	const open = t < T_OPENED ? 0 : t < N23 + 0.5 ? cl((t - T_OPENED) / 0.6) : 1;
	const card = t >= N08 - 0.1 && t < T_RED - 0.4;
	return (
		<>
			<RoomLights night focus={[0, 1, -1]} lamp={t < T_LEOSWIN ? 0.6 : 0.15} h={BED.h} />
			<ambientLight intensity={0.45} color="#5a6cc8" />
			<pointLight position={[WIN_P[0] - 0.6, 2.0, WIN_P[2]]} color="#8aa0ff" intensity={2.6} distance={8} decay={1.2} />
			<pointLight position={[BED_P[0] + 1.05, 0.9, -2.7]} color="#ffb070" intensity={t < T_LEOSWIN ? 2.2 : 0.9} distance={4} decay={1.3} />
			<Bedroom t={t} who="leo" night={1} open={open} wind={open} card={card} board={t >= T_SLEEP - 0.1 ? boardYaw(t) : undefined} />
			<Cast pl="leoroom" t={t} night />
			{t >= T_RED - 0.4 && t < T_ISP1 && <WorldCard t={t} />}
			<Post night sat={0.08} />
		</>
	);
};
/** the card held up in Leo's hands (world space, in front of his chest, text towards where he faces) */
const WorldCard: React.FC<{t: number}> = ({t}) => {
	const a = ALL.leoroom.leoCard;
	const h = headOf(a, t, 0);
	const y = stateOf(a, t).yaw;
	return (
		<group position={[h[0] + Math.sin(y) * 0.45, h[1] - 0.78, h[2] + Math.cos(y) * 0.45]} rotation={[0, y, 0]}>
			<group rotation={[PI / 2 - 0.25, 0, 0]}>
				<Card p={[0, 0, 0]} s={0.6} />
			</group>
		</group>
	);
};
const JakeRoom: React.FC<{t: number}> = ({t}) => {
	const flash = t < N03;
	const night = t < T_MORNING;
	return (
		<>
			<RoomLights night={night} focus={[0, 1, -1]} lamp={night ? 0 : 1} h={BED.h} />
			{night && <ambientLight intensity={0.5} color="#5a6cc8" />}
			{night && <pointLight position={[WIN_P[0] - 0.8, 2.0, WIN_P[2]]} color="#8aa0ff" intensity={3} distance={8} decay={1.2} />}
			{!night && <pointLight position={[WIN_P[0] - 1.0, 2.0, WIN_P[2]]} color="#fff2dc" intensity={3} distance={9} decay={1.2} />}
			<Bedroom t={t} who="jake" night={night ? 1 : 0} open={flash ? 1 : 0} wind={flash ? 1 : 0} hat={flash} scratches />
			{flash && t >= T_WARM - 0.1 && <Steam t={t} />}
			<Cast pl="jakeroom" t={t} night={night} />
			<Post night={night} sat={0.14} />
		</>
	);
};
const Steam: React.FC<{t: number}> = ({t}) => (
	<group position={[PILLOW[0], PILLOW[1] + 0.2, PILLOW[2] + 0.1]}>
		{Array.from({length: 8}, (_, i) => {
			const u = (t * 0.5 + i / 8) % 1;
			return (
				<mesh key={i} position={[Math.sin(i * 2.1 + t) * 0.08, u * 0.7, Math.cos(i * 1.3) * 0.06]} scale={0.05 + u * 0.08}>
					<sphereGeometry args={[1, 8, 6]} />
					<meshBasicMaterial color="#ffffff" transparent opacity={0.35 * (1 - u)} depthWrite={false} />
				</mesh>
			);
		})}
	</group>
);
const ParlourS: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={PAR.h} />
		<pointLight position={[-1, 2.8, 1]} color="#ffe6c0" intensity={2.4} distance={10} decay={1.4} />
		<Parlour t={t} />
		<Cast pl="parlour" t={t} />
		<Post sat={0.2} />
	</>
);
const RinkS: React.FC<{t: number}> = ({t}) => {
	const day = t >= N24 - 0.1;
	const lights = day ? 0 : t < N16 + 0.08 ? 0 : 1;
	return (
		<>
			<TodLights tod={day ? 0.4 : 2} focus={day ? [0, 1, 12] : [0, 1, 0]} area={18} />
			{!day && <pointLight position={[0, 6, 6]} intensity={lights ? 2 : 4} color="#a8b8ff" distance={30} />}
			<Rink t={t} lights={lights} />
			<Cast pl="rink" t={t} night={!day} />
			<Post night={!day} sat={day ? 0.2 : 0.06} />
		</>
	);
};
const SnowBlow: React.FC<{t: number}> = ({t}) => (
	<>
		{ROOF_HOUSES.flatMap((zc) =>
			[LEO_HOUSE_X, -16.2, -14.0].map((hx, j) => {
				const u = (t - crossT(zc) - j * 0.08) / 1.6;
				if (u < 0 || u > 1) return null;
				return (
					<group key={`${zc}${hx}`} position={[hx, RIDGE_Y - 0.6, zc]}>
						{Array.from({length: 26}, (_, i) => {
							const s = i % 2 ? 1 : -1;
							const zz = ((i * 37) % 23) / 2 - 5.5;
							const out = u * (2.5 + (i % 5) * 0.6);
							return (
								<mesh key={i} position={[s * (1.5 + out), 0.4 + u * 1.2 - u * u * 2.2 + (i % 3) * 0.3, zz]} scale={0.35 + u * 0.6}>
									<sphereGeometry args={[0.5, 8, 6]} />
									<meshStandardMaterial color="#f4f8ff" transparent opacity={0.85 * (1 - u)} roughness={1} depthWrite={false} />
								</mesh>
							);
						})}
					</group>
				);
			}),
		)}
	</>
);
const Town: React.FC<{t: number}> = ({t}) => {
	const night = !(t >= T_NOBODY - 0.1 && t < T_JAKE) && !(t >= T_HOME - 0.1 && t < N25);
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, 0]} area={18} />
			{night && <pointLight position={[2, 6, 2]} intensity={3} color="#a8b8ff" distance={24} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 90, 400]} />
			<WinterStreet t={t} night={night ? 1 : 0} haleDoor={t >= N02 && t < T_MORNING ? 1 : 0} />
			<HouseRows t={t} night={night ? 1 : 0} z0={-48} z1={48} x={[-36, 36]} />
			<HouseRows t={t} night={night ? 1 : 0} z0={-40} z1={40} x={[-56, 56]} />
			<SnowBlow t={t} />
			<Cast pl="town" t={t} night={night} />
			<Post night={night} sat={night ? 0.06 : 0.2} />
		</>
	);
};
const SS = (t: number) => <School t={t} />;
const SC = (t: number) => <Class t={t} />;
const SHL = (t: number) => <Hall t={t} />;
const SLR = (t: number) => <LeoRoom t={t} />;
const SJR = (t: number) => <JakeRoom t={t} />;
const SP = (t: number) => <ParlourS t={t} />;
const SR = (t: number) => <RinkS t={t} />;
const ST = (t: number) => <Town t={t} />;
const hd = (pl: Place, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
/** full 360 orbit round a point (target fn), radius dist */
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
const mid = (pl: Place, a: string, b: string, up = -0.3) => (t: number): V3 => {
	const p = hd(pl, a, t, up);
	const q = hd(pl, b, t, up);
	return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
};

// ---------------------------------------------------------------- shots
// n01: the sky over the town -> down to the school -> in through a classroom window
const WIN_OUT: V3 = [-8.0, 6.4, -9.9];
S(0, drone([
	st(0, [0, 2, 6], 0.35, 62, 70, {fov: 50}),
	st(0.95, [-4, 4, -6], 0.15, 34, 30, {fov: 50}),
	st(1.68, WIN_OUT, 0.02, 4, 1.6, {fov: 52}),
]), 'school', SS);
S(1.68, drone([st(1.68, [1.5, 1.3, 0.5], -PI / 2, 18, 7.0, {fov: 56}), st(T_SCHOOL + 0.6, [1.5, 1.3, 0.5], -PI / 2 + 0.45, 22, 6.4, {fov: 56})]), 'class', SC);
// "the kid who wins it": the finish line, years ago
S(T_WINS - 0.05, drone([st(T_WINS - 0.05, [FINISH_X, 1.3, FRONT_Z], PI - 0.6, 8, 7.0, {fov: 52, drift: 6})]), 'school', SS);
// "goes missing on Christmas Eve": Jake's room that night: window open, curtains blowing, the bed empty
S(T_MISSING - 0.05, drone([st(T_MISSING - 0.05, [0.8, 1.2, -1.0], -0.75, 10, 4.6, {fov: 56, creep: 0.5, drift: 4})]), 'jakeroom', SJR);
// n02: nobody knows where they go: the search on the street at night
S(N02 - 0.05, drone([st(N02 - 0.05, [-2, 1.5, 0], PI / 2 - 0.5, 14, 12, {fov: 50, creep: 1.0, drift: -3})]), 'town', ST);
// the morning: the window, the bed, the hat, still warm
S(T_MORNING - 0.05, drone([st(T_MORNING - 0.05, [WIN_P[0], 1.4, WIN_P[2]], -PI / 2 + 0.45, 6, 4.6, {fov: 54, drift: 4})]), 'jakeroom', SJR);
S(T_BED - 0.05, drone([st(T_BED - 0.05, [BED_P[0], 0.6, BED_P[2]], 0.5, 24, 3.6, {fov: 52, drift: -5})]), 'jakeroom', SJR);
S(T_PILLOW - 0.05, drone([st(T_PILLOW - 0.05, [PILLOW[0], PILLOW[1] + 0.1, PILLOW[2] + 0.1], 0.3, 30, 2.4, {fov: 46, creep: 0.25, drift: 4})]), 'jakeroom', SJR);
// n03: seven winners, seven Christmases, seven posters
S(N03 - 0.05, drone([st(N03 - 0.05, [POSTERS_X - 1.5, 1.7, -HALL.d / 2 + 0.2], 0.35, 6, 3.6, {fov: 50}), st(T_POSTERS, [POSTERS_X + 1.2, 1.7, -HALL.d / 2 + 0.2], -0.3, 6, 3.6, {fov: 50})]), 'hall', SHL);
S(T_POSTERS - 0.05, drone([st(T_POSTERS - 0.05, [POSTERS_X, 1.6, -HALL.d / 2 + 0.2], 0.05, 4, 6.0, {fov: 52, creep: 0.6})]), 'hall', SHL);
// n04: Leo never worried (laughing at his desk) ... last in everything (PE)
S(N04 - 0.05, drone([st(N04 - 0.05, [-1.1, 1.1, 2.4], PI + 0.35, 32, 4.6, {fov: 54, drift: 4})]), 'class', SC);
S(T_LAST - 0.05, run('school', 'leoPE', {yaw: PI + 0.6, dist: 6.5, pitch: 8, fov: 52, up: -0.4}), 'school', SS);
// n05: until this year's race: the start line, all of them
S(N05 - 0.05, drone([st(N05 - 0.05, [START_X - 2.5, 1.1, FRONT_Z], PI / 2 + 0.7, 12, 8.5, {fov: 54, drift: -6})]), 'school', SS);
// c01: Ready... Go!
S(C01 - 0.05, onA('school', 'coach', C01, {dist: 3.8, off: 0.2, pitch: 6, up: -0.4, fov: 46, push: -0.2}), 'school', SS);
S(T_GO - 0.05, drone([st(T_GO - 0.05, [START_X - 1.5, 1.0, FRONT_Z], -PI / 2 - 0.6, 10, 7.5, {fov: 56, drift: 8})]), 'school', SS);
// n06: Leo last; the ice; the slide; over the line first
S(N06 - 0.05, run('school', 'leoRace', {yaw: PI + 0.55, dist: 6.0, pitch: 10, fov: 54, up: -0.3}), 'school', SS);
S(T_ICE - 0.1, drone([st(T_ICE - 0.1, [ICE_X[0] + 1.5, 0.6, FRONT_Z], PI + 0.35, 18, 6.0, {fov: 54, drift: 5})]), 'school', SS);
S(T_SLID - 0.05, run('school', 'leoRace', {yaw: PI + 0.9, dist: 4.4, pitch: 12, fov: 50, up: -0.8}), 'school', SS);
S(T_FIRST - 0.2, drone([st(T_FIRST - 0.2, [FINISH_X, 1.0, FRONT_Z], -PI / 2 - 0.9, 8, 6.0, {fov: 54, creep: 0.4})]), 'school', SS);
// n07: nobody cheered (the silent crowd); Coach Dan, the medal: ORBIT 360
S(N07 - 0.05, drone([st(N07 - 0.05, [-3, 1.4, 27.2], PI + 0.2, 6, 8.5, {fov: 52, creep: 0.6})]), 'school', SS);
S(T_COACH - 0.05, ring(mid('school', 'coach', 'leoRace'), T_COACH - 0.05, N08 - T_COACH, {yaw0: PI - 0.9, dist: 3.8, pitch: 12, fov: 50}), 'school', SS);
// n08: that night: the card on the pillow; red writing; IShowSpeed (on a roof outside)
S(N08 - 0.05, drone([st(N08 - 0.05, [-0.4, 1.1, -1.0], 2.4, 10, 4.2, {fov: 56, drift: -4})]), 'leoroom', SLR);
S(T_RED - 0.4, onA('leoroom', 'leoCard', T_RED, {dist: 2.6, off: 0.35, pitch: 18, up: -0.5, fov: 44, push: -0.12}), 'leoroom', SLR);
S(T_ISP1 - 0.05, drone([st(T_ISP1 - 0.05, [LEO_HOUSE_X, RIDGE_Y + 1.4, 3.2], -PI / 2 + 0.25, -14, 11, {fov: 46, creep: 1.2})]), 'town', ST);
// n09: four days; nobody would talk; so he went looking himself
S(N09 - 0.05, drone([st(N09 - 0.05, [-1.1, 1.2, 2.4], PI - 0.5, 16, 5.6, {fov: 56, drift: 5})]), 'class', SC);
S(T_NOBODY - 0.05, onTwo('town', 'leoAsk', 'nb1', T_NOBODY + 0.7, {dist: 4.6, pitch: 8, fov: 50}), 'town', ST);
S(T_LOOKING - 0.05, run('town', 'leoAsk', {yaw: -PI / 2 - 0.6, dist: 5.5, pitch: 8, fov: 52, up: -0.4}), 'town', ST);
// n10: Jake's house -> the parlour -> the sister in his room
S(N10 - 0.05, drone([st(N10 - 0.05, [-8, 2.5, -0.6], PI / 2 - 0.6, 10, 12, {fov: 52, creep: 1.2})]), 'town', ST);
S(T_JAKE - 0.05, drone([st(T_JAKE - 0.05, [SOFA_P[0], 1.0, -0.6], 0.7, 14, 6.0, {fov: 58, drift: -5})]), 'parlour', SP);
S(T_SISTER - 0.05, onTwo('jakeroom', 'sis', 'leoJ', T_SISTER, {dist: 4.0, pitch: 10, fov: 52}), 'jakeroom', SJR);
// k01: "He was the fastest kid in town": ORBIT 360 round the sister and Leo
S(K01 - 0.05, ring(mid('jakeroom', 'sis', 'leoJ'), K01 - 0.05, N11 - K01, {yaw0: yawTo(SIS, LEO_JR) - PI / 2, dist: 2.9, pitch: 10, fov: 52}), 'jakeroom', SJR);
// n11: the window; the scratch marks; too long for a person
S(N11 - 0.05, run('jakeroom', 'leoJ', {yaw: -0.4, dist: 3.8, pitch: 8, fov: 52, up: -0.4}), 'jakeroom', SJR);
S(T_SCRATCH - 0.05, drone([st(T_SCRATCH - 0.05, [WIN_P[0] - 0.1, 1.35, WIN_P[2] - 0.2], -PI / 2 + 1.0, 26, 2.3, {fov: 46, creep: 0.3})]), 'jakeroom', SJR);
S(T_WAY - 0.05, onTwo('jakeroom', 'leoJ', 'sis', T_WAY, {dist: 4.2, pitch: 8, fov: 50, side: 1}), 'jakeroom', SJR);
// n12: the trophy cabinet; the board; fastest in town; every winner's name
S(N12 - 0.05, run('hall', 'leo', {yaw: 0.45, dist: 5.0, pitch: 10, fov: 52, up: -0.4}), 'hall', SHL);
S(T_BOARD - 0.1, drone([st(T_BOARD - 0.1, [CABINET_X, 1.7, -HALL.d / 2 + 0.6], 0.25, 4, 5.5, {fov: 52, creep: 1.0})]), 'hall', SHL);
S(T_FASTEST - 0.05, drone([st(T_FASTEST - 0.05, [CABINET_X + 0.25, 2.3, -HALL.d / 2 + 0.45], -0.15, 6, 2.5, {fov: 44, creep: 0.2, drift: 3})]), 'hall', SHL);
S(T_EVERY - 0.05, onA('hall', 'leo', T_EVERY, {yaw: PI - 0.9, dist: 3.2, pitch: 4, up: -0.3, fov: 46}), 'hall', SHL);
// n13: scratched out; under the scratches; old gold; IShowSpeed
S(N13 - 0.05, drone([st(N13 - 0.05, [CABINET_X + 0.25, 2.0, -HALL.d / 2 + 0.45], 0.2, 2, 2.2, {fov: 42, creep: 0.3})]), 'hall', SHL);
S(T_UNDER - 0.05, drone([st(T_UNDER - 0.05, [CABINET_X + 0.25, 1.75, -HALL.d / 2 + 0.45], -0.25, 0, 2.0, {fov: 40, creep: 0.35, drift: 3})]), 'hall', SHL);
S(T_ISP2 - 0.05, SH(drone([st(T_ISP2 - 0.05, [CABINET_X + 0.25, 1.95, -HALL.d / 2 + 0.45], 0.0, 0, 2.3, {fov: 40, creep: 0.4})]), 0.01, T_ISP2, T_ISP2 + 0.4), 'hall', SHL);
// n14: Leo got it; long ago (flashback: little IShowSpeed wins); he can't stand anyone faster
S(N14 - 0.05, onA('hall', 'leo', N14, {yaw: PI - 0.75, dist: 3.0, pitch: 4, up: -0.25, fov: 44, push: -0.15}), 'hall', SHL);
S(T_LONG - 0.05, drone([st(T_LONG - 0.05, [FINISH_X - 1, 1.0, FRONT_Z], PI - 0.55, 8, 6.5, {fov: 52, drift: 6})]), 'school', SS);
S(T_CANT - 0.05, onA('hall', 'leo', T_CANT + 0.3, {dist: 3.4, off: 0.2, pitch: 6, up: -0.3, fov: 46, push: -0.15}), 'hall', SHL);
// n15: footprints outside the school (night); long and thin; he follows them out of town, the woods, the old rink
S(N15 - 0.05, drone([st(N15 - 0.05, [1.5, 1.0, -6.5], 0.3, 18, 8.0, {fov: 54, drift: 4})]), 'school', SS);
S(T_THIN - 0.05, drone([st(T_THIN - 0.05, [LEO_PRINT[0], 0.4, LEO_PRINT[2]], PRINT_YAW + PI - 0.8, 34, 2.8, {fov: 48, creep: 0.3})]), 'school', SS);
S(T_FOLLOW - 0.05, run('town', 'leoRunOut', {yaw: PI + 0.55, dist: 5.6, pitch: 10, fov: 52, up: -0.4}), 'town', ST);
S(T_WOODS - 0.05, run('rink', 'leoWoods', {yaw: PI - 0.5, dist: 5.4, pitch: 10, fov: 54, up: -0.4}), 'rink', SR);
S(T_RINK - 0.05, drone([st(T_RINK - 0.05, [0, 1.5, RINK.b + 2.5], 0.25, 10, 10, {fov: 54, creep: 1.2})]), 'rink', SR);
// n16: the lights come on; seven kids skating: ORBIT 360 over the rink; Jake one of them
S(N16 - 0.05, ring(() => [0, 1.0, 0], N16 - 0.05, T_JAKE2 - N16, {yaw0: 0.4, dist: 15, pitch: 22, fov: 54}), 'rink', SR);
S(T_JAKE2 - 0.05, run('rink', JAKE_SK, {off: PI / 2 + 0.3, dist: 4.4, pitch: 8, fov: 50, up: -0.4}), 'rink', SR);
// n17: and in the middle stood IShowSpeed ... the description (wide, then low, then close on the key words)
S(N17 - 0.05, drone([st(N17 - 0.05, [0, 2.2, 0], PI / 2 - 0.1, 4, 12, {fov: 50, creep: 1.6})]), 'rink', SR);
S(N17 + 0.75, onA('rink', 'leoHide', N17 + 0.8, {yaw: -PI / 2 + PI - 0.5, dist: 3.4, pitch: 6, up: -0.3, fov: 46}), 'rink', SR);
S(T_TWICE - 0.05, drone([st(T_TWICE - 0.05, [0, 2.2, 0], 0.5, -14, 7.5, {fov: 56, drift: 3})]), 'rink', SR);
S(T_LAMP - 0.05, drone([st(T_LAMP - 0.05, [-3, 3.0, -3], -0.6, 2, 10.5, {fov: 52, drift: -2})]), 'rink', SR);
S(T_HAT - 0.05, onA('rink', 'spdRink', T_HAT, {dist: 3.6, off: 0.3, pitch: -6, up: 0.35, fov: 44, push: -0.15}), 'rink', SR);
S(T_GRIN - 0.05, onA('rink', 'spdRink', T_GRIN, {dist: 2.6, off: -0.1, pitch: -2, up: 0.0, fov: 40, push: -0.1}), 'rink', SR);
S(T_EYES - 0.05, onA('rink', 'spdRink', T_EYES, {dist: 2.2, off: 0.05, pitch: -2, up: 0.03, fov: 36, push: -0.08}), 'rink', SR);
S(T_WATCH - 0.05, onA('rink', 'spdRink', T_WATCH, {dist: 3.8, off: 0.55, pitch: 8, up: -0.6, fov: 46}), 'rink', SR);
// s01: Again! (shake)
S(S01 - 0.05, SH(onA('rink', 'spdRink', S01, {dist: 4.6, off: 0.1, pitch: -8, up: -0.2, fov: 52, push: -0.5}), 0.05, S01, S01 + 0.7), 'rink', SR);
// n18: they start over; they'd been racing him for years
S(N18 - 0.05, drone([st(N18 - 0.05, [0, 1.6, 0], -0.9, 16, 11, {fov: 54, drift: 5})]), 'rink', SR);
S(T_OVER - 0.05, onA('rink', 'spdRink', T_OVER, {dist: 4.0, off: -0.5, pitch: 4, up: -0.4, fov: 48}), 'rink', SR);
S(T_YEARS - 0.05, run('rink', JAKE_SK, {off: -PI / 2 - 0.2, dist: 3.8, pitch: 8, fov: 48, up: -0.3}), 'rink', SR);
// n19: Leo ran home; didn't sleep; had a plan (painting the board)
S(N19 - 0.05, run('town', 'leoRunHome', {yaw: 0.7, dist: 5.4, pitch: 10, fov: 52, up: -0.4}), 'town', ST);
S(T_SLEEP - 0.05, drone([st(T_SLEEP - 0.05, [BOARD_P[0] + 0.7, 1.0, BOARD_P[2]], 0.15, 12, 3.8, {fov: 52, drift: 4})]), 'leoroom', SLR);
S(T_PLAN - 0.05, onA('leoroom', 'leoPlan', T_PLAN + 0.2, {yaw: PI / 2 + 0.6, dist: 3.0, pitch: 10, up: -0.4, fov: 46, push: -0.1}), 'leoroom', SLR);
// n20: Christmas Eve, midnight (the house); the window opens; two long legs; bent under the ceiling; looks at the medal
S(N20 - 0.05, drone([st(N20 - 0.05, [LEO_HOUSE_X, 4.5, 0], -PI / 2 - 0.35, 8, 18, {fov: 50, creep: 2.5})]), 'town', ST);
S(T_LEOSWIN - 0.05, drone([st(T_LEOSWIN - 0.05, [WIN_P[0], 1.4, WIN_P[2]], -PI / 2 - 0.5, 6, 4.4, {fov: 56, creep: 0.4})]), 'leoroom', SLR);
S(T_LEGS - 0.05, drone([st(T_LEGS - 0.05, [WIN_P[0] - 0.8, 0.8, WIN_P[2] - 0.2], -PI / 2 + 0.3, 6, 4.0, {fov: 56, drift: -4})]), 'leoroom', SLR);
S(T_BENT - 0.05, drone([st(T_BENT - 0.05, [0.4, 1.7, -1.2], 0.75, 4, 5.0, {fov: 58, drift: 4})]), 'leoroom', SLR);
S(T_LOOKED - 0.05, onA('leoroom', 'spdRoom', T_LOOKED, {dist: 3.2, off: 0.4, pitch: -2, up: -0.1, fov: 46, push: -0.1}), 'leoroom', SLR);
// s02 / l01: "Race me." "No. You win."
S(S02 - 0.05, onA('leoroom', 'spdRoom', S02, {dist: 2.6, off: -0.2, pitch: -4, up: 0.0, fov: 42, push: -0.12}), 'leoroom', SLR);
S(L01 - 0.05, onTwo('leoroom', 'leoMid', 'spdRoom', L01 + 0.3, {dist: 4.6, pitch: 4, fov: 54}), 'leoroom', SLR);
// n21: the medal round his neck; the board turned round; IShowSpeed. Fastest in Town. Forever.
S(N21 - 0.05, onTwo('leoroom', 'leoMid', 'spdRoom', T_NECK, {dist: 4.2, pitch: 6, fov: 54, side: -1, at: T_NECK}), 'leoroom', SLR);
S(T_TURNED - 0.05, drone([st(T_TURNED - 0.05, [BOARD_P[0] + 0.6, 1.2, BOARD_P[2]], 0.7, 8, 4.6, {fov: 56, drift: -4})]), 'leoroom', SLR);
S(T_PAINTED - 0.05, drone([st(T_PAINTED - 0.05, [BOARD_P[0], 1.05, BOARD_P[2]], PI / 2 - 0.15, 2, 2.6, {fov: 46, creep: 0.25})]), 'leoroom', SLR);
S(T_FOREVER - 0.05, onA('leoroom', 'spdRoom', T_FOREVER, {dist: 3.0, off: 0.2, pitch: -2, up: 0.0, fov: 44, push: -0.1}), 'leoroom', SLR);
// n22: he looks at it for a long time: ORBIT 360 round him and Leo; the eyes go red -> white
S(N22 - 0.05, ring(mid('leoroom', 'spdRoom', 'leoMid', -0.6), N22 - 0.05, T_EYES2 - N22 + 0.1, {yaw0: -PI / 2, dist: 2.7, pitch: 4, fov: 56}), 'leoroom', SLR);
S(T_EYES2 + 0.05, onA('leoroom', 'spdRoom', T_EYES2 + 0.1, {dist: 2.3, off: 0.0, pitch: -2, up: 0.02, fov: 38, push: -0.06}), 'leoroom', SLR);
// s03: SIUUU (shake)
S(S03 - 0.05, SH(drone([st(S03 - 0.05, [SPD_SEE[0], 1.4, SPD_SEE[2]], -0.9, 14, 4.4, {fov: 62, drift: 6})]), 0.05, S03, S03 + 1.1), 'leoroom', SLR);
// n23: out of the window and over the roofs, the snow blows off every house
S(N23 - 0.05, run('town', 'spdRoof', {yaw: -PI / 2 - 0.55, dist: 13, pitch: 4, fov: 52, up: -1.4}), 'town', ST);
S(T_SNOW - 0.05, drone([st(T_SNOW - 0.05, [LEO_HOUSE_X - 2, 5, -20], -PI / 2 - 0.2, 16, 26, {fov: 52, drift: -3})]), 'town', ST);
// n24: morning: seven kids walk out of the woods; back home: ORBIT 360 round Jake and his mum
S(N24 - 0.05, drone([st(N24 - 0.05, [0.4, 1.2, RINK.b + 4], 0.0, 10, 5.0, {fov: 54, creep: -0.8})]), 'rink', SR);
S(T_HOME - 0.05, ring(mid('town', 'jakeHome', 'mumHome', -0.5), T_HOME - 0.05, N25 - T_HOME, {yaw0: 0.3, dist: 4.2, pitch: 12, fov: 54}), 'town', ST);
// n25: the race still happens; nobody tries to win
S(N25 - 0.05, drone([st(N25 - 0.05, [START_X + 1, 1.0, FRONT_Z], -PI / 2 - 0.7, 12, 8.0, {fov: 54, drift: 5})]), 'school', SS);
S(T_NOW - 0.05, run('school', 'fr0', {yaw: PI + 0.6, dist: 4.6, pitch: 8, fov: 50, up: -0.4}), 'school', SS);
// n26: they let the tall one in the Santa hat finish first
S(N26 - 0.05, run('school', 'spdFin', {yaw: PI + 0.5, dist: 9, pitch: 6, fov: 54, up: -1.2}), 'school', SS);
S(T_FINISH + 0.6, drone([st(T_FINISH + 0.6, [FINISH_X + 4, 2.2, LANE(2)], PI - 0.25, 4, 8.5, {fov: 54, drift: 4})]), 'school', SS);

SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
void [CROUCH, hd, MODEL, TV_P, DESK_POS];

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
const MODELS = [MODEL.xmasTree, MODEL.presents, MODEL.desk, MODEL.clock, MODEL.bookshelf, MODEL.lamp, MODEL.pine, MODEL.fence, MODEL.mailbox, MODEL.snowman, MODEL.bench, MODEL.trash, MODEL.bush, MODEL.bus, MODEL.trophy];
const GLBS = ['hi_Bed_Single', 'hi_NightStand_1', 'hi_Light_Floor1', 'hi_Carpet_1', 'hi_Drawer_1', 'hi_Bookshelf', 'hi_Shelf_1', 'hi_Chair_1', 'hi_Houseplant_1', 'hi_Couch_Medium1', 'hi_Couch_Small1', 'hi_Table_RoundLarge', 'hi_Fireplace', 'hi_Light_Ceiling1', 'car_SUV', 'car_NormalCar1', 'car_Taxi'];
export const RaceShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<GlbLoader ids={GLBS}>
				<ModelLoader ids={MODELS}>
					<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
						<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
							<ShotStack shots={SHOTS} tl={tl} real />
							<Fade />
						</AbsoluteFill>
					</RbxLoader>
				</ModelLoader>
			</GlbLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO};
