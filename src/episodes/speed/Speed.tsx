/**
 * "Don't Say His Name After Midnight" (Dec 2026): IShowSpeed-monster Roblox story Short (Bloxtown-Stories style).
 * A made-up fun monster story: in this town, say "Ronaldo" after midnight and the monster Speed comes; whoever he catches
 * can only bark. Leo's little sister says it in her sleep; Leo beats Speed with the one thing he can't resist: a goal
 * makes him do the Siuuu - and he jumps right into the old well. Twist: the dog says "Ronaldo".
 * Voice A (public/speed/voice.wav), our own creepy music box (public/music/creepy_box.wav) mixed in after the render.
 * One big yellow word per moment (lower third), quick shots that show exactly what the voice says.
 */
import React from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor, actorState, FACES, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {CamFn, chase, drone, orbit, Station} from '../../engine/roblox/Drone';
import {addLife, SITTING, STAND as LIFE_STAND} from '../../engine/roblox/Life';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, std} from '../town1/Sets';
import {Ball, BACK_DOOR, BED, Bedroom, Car, Dining, Dog, GOAL_Z, Living, RoomLights, Sky, Town, WELL, LAMPS} from './SpeedSets';
import TJ from '../../../public/speed/timings.json';
import MOUTH from '../../../public/speed/mouth.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const SPEED_FPS = 60;
const FPS = SPEED_FPS;
const TT = TJ as Timings;
const END = 76.6;
export const SPEED_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const d = (x: number) => (x * PI) / 180;
const LINE = (id: string) => TT.lines.find((l) => l.id === id)!;
/** start of word i of line id (s) */
const W = (id: string, i = 0) => LINE(id).words[i].start;
const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const f = (t: number, face: string) => ({t, face});
const mv = (t0: number, t1: number, to: V3, run?: boolean) => ({t0, t1, to, run});
const tn = (t: number, yaw: number) => ({t, yaw});
const an = (t: number, clip: string, w = 1, speed = 1): AnimKey => ({t, clip, w, speed});
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => {
	const u = cl(x);
	return u * u * (3 - 2 * u);
};
const SW = 0.12; // sidewalk top

// ---------------------------------------------------------------- poses
const SIT = (o: Partial<Pose> = {}): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
/** sitting on the floor / in bed, legs straight forward */
const FLOOR = (o: Partial<Pose> = {}): Partial<Pose> => ({ll: [d(88), 0, d(-3)], rl: [d(88), 0, d(3)], rootY: -2.05, la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], ...o});
/** lying on the back (from the floor-sitting pose: torso back) */
const LIE = (o: Partial<Pose> = {}): Partial<Pose> => FLOOR({torso: [d(84), 0, 0], ll: [d(2), 0, d(-3)], rl: [d(2), 0, d(3)], head: [d(-4), 0, 0], la: [d(-70), 0, d(-8)], ra: [d(-70), 0, d(8)], ...o});
const BARK: Partial<Pose> = {torso: [d(-22), 0, 0], head: [d(34), 0, 0], la: [d(70), 0, d(-12)], le: [d(75), 0, 0], ra: [d(70), 0, d(12)], re: [d(75), 0, 0], lk: [d(-18), 0, 0], rk: [d(-18), 0, 0], rootY: -0.25};
const BARK2: Partial<Pose> = {...BARK, torso: [d(-28), 0, 0], head: [d(44), 0, d(6)]};
const BARK_SIT: Partial<Pose> = SIT({torso: [d(-10), 0, 0], head: [d(14), 0, 0], la: [d(75), 0, d(-10)], le: [d(70), 0, 0], ra: [d(75), 0, d(10)], re: [d(70), 0, 0]});
const BARK_SIT2: Partial<Pose> = SIT({torso: [d(-14), 0, 0], head: [d(22), 0, d(-6)], la: [d(80), 0, d(-10)], le: [d(70), 0, 0], ra: [d(80), 0, d(10)], re: [d(70), 0, 0]});
const DOG_EAT: Partial<Pose> = SIT({torso: [d(-38), 0, 0], head: [d(-18), 0, 0], la: [d(60), 0, d(-14)], le: [d(40), 0, 0], ra: [d(60), 0, d(14)], re: [d(40), 0, 0]});
/** the monster stands HUNCHED: back bent forward, knees bent, head up, long arms dangling with the claws */
const HUNCH: Partial<Pose> = {waist: [d(-40), 0, 0], torso: [d(-4), 0, 0], ll: [d(18), 0, d(-4)], rl: [d(18), 0, d(4)], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], rootY: -0.3};
const MONSTER: Partial<Pose> = {...HUNCH, la: [d(58), 0, d(-14)], le: [d(35), 0, 0], ra: [d(58), 0, d(14)], re: [d(35), 0, 0], head: [d(36), 0, d(14)]};
const MONSTER2: Partial<Pose> = {...MONSTER, head: [d(38), 0, d(-12)]};
const GRAB: Partial<Pose> = {...HUNCH, la: [d(95), 0, d(10)], le: [d(25), 0, 0], ra: [d(95), 0, d(-10)], re: [d(25), 0, 0], head: [d(30), 0, d(10)]};
/** running on ALL FOURS: upper body bent flat, hands reaching the ground, head up looking forward */
const FOURS: Partial<Pose> = {waist: [d(-72), 0, 0], torso: [d(-8), 0, 0], head: [d(68), 0, 0], la: [d(80), 0, d(-8)], le: [d(12), 0, 0], ra: [d(80), 0, d(8)], re: [d(12), 0, 0], ll: [d(30), 0, d(-6)], rl: [d(30), 0, d(6)], lk: [d(-45), 0, 0], rk: [d(-45), 0, 0], rootY: -0.75};
const RUN_LEAN: Partial<Pose> = {torso: [d(-18), 0, 0], head: [d(14), 0, 0]};
const SKID: Partial<Pose> = {torso: [d(12), 0, 0], head: [d(14), 0, 0], la: [d(40), 0, d(-40)], ra: [d(40), 0, d(40)], ll: [d(-25), 0, 0], rl: [d(30), 0, 0], rootY: -0.3};
const TUCK: Partial<Pose> = {ll: [d(70), 0, d(-6)], rl: [d(70), 0, d(6)], lk: [d(-90), 0, 0], rk: [d(-90), 0, 0], la: [d(40), 0, d(-20)], ra: [d(40), 0, d(20)], le: [d(80), 0, 0], re: [d(80), 0, 0]};
const SPIN: Partial<Pose> = {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], ll: [d(10), 0, 0], rl: [d(-10), 0, 0]};
/** Siuuu: chest out, arms spread down and back, head thrown back, legs apart */
const SIUUU: Partial<Pose> = {la: [d(-20), 0, d(-55)], ra: [d(-20), 0, d(55)], torso: [d(16), 0, 0], head: [d(26), 0, 0], ll: [0, 0, d(-14)], rl: [0, 0, d(14)]};
const FALL: Partial<Pose> = {la: [d(160), 0, d(-30)], ra: [d(160), 0, d(30)], head: [d(20), 0, 0], ll: [d(20), 0, d(-10)], rl: [d(-10), 0, d(10)]};
const KICK_BACK: Partial<Pose> = {rl: [d(-50), 0, 0], rk: [d(-70), 0, 0], la: [d(20), 0, d(-35)], ra: [d(-20), 0, d(30)], torso: [d(-8), 0, 0], head: [d(-14), 0, 0]};
const KICK: Partial<Pose> = {rl: [d(80), 0, 0], rk: [0, 0, 0], ll: [d(-10), 0, 0], la: [d(30), 0, d(-50)], ra: [d(-10), 0, d(45)], torso: [d(10), 0, 0], head: [d(-6), 0, 0]};
const CROUCH_BALL: Partial<Pose> = {ll: [d(60), 0, d(-6)], rl: [d(60), 0, d(6)], lk: [d(-95), 0, 0], rk: [d(-95), 0, 0], torso: [d(-35), 0, 0], head: [d(-20), 0, 0], lh: [-0.35, -1.45, -1.4], rh: [0.35, -1.45, -1.4], hw: [1, 1, 0], rootY: -1.05};
const LOOK_UP: Partial<Pose> = {head: [d(30), 0, 0], torso: [d(4), 0, 0]};
const SHH: Partial<Pose> = {rh: [0.05, 1.3, -0.75], hw: [0, 1, 0], head: [d(-4), 0, 0]};
const WHISPER: Partial<Pose> = {rh: [0.35, 1.2, -0.75], hw: [0, 1, 0], head: [d(-6), d(14), d(-8)], torso: [d(-10), d(6), 0]};
const THROAT: Partial<Pose> = {rh: [0.05, 1.0, -0.6], lh: [-0.05, 0.95, -0.6], hw: [1, 1, 0], head: [d(10), 0, 0]};
const PAT: Partial<Pose> = {rh: [0.25, 1.0, -1.8], hw: [0, 1, 0], head: [d(-14), 0, 0], torso: [d(-8), 0, 0]};
const HOLD_HAND: Partial<Pose> = {lh: [-1.3, -0.55, -0.3], hw: [1, 0, 0], head: [d(-4), d(-30), 0]};
const SCARED: Partial<Pose> = {...{la: [d(45), 0, d(-10)], le: [d(70), 0, 0], ra: [d(45), 0, d(10)], re: [d(70), 0, 0]}, torso: [d(-8), 0, 0]};
const PHONE: Partial<Pose> = {rh: [0.35, 0.35, -1.25], lh: [-0.2, 0.3, -1.2], hw: [1, 1, 0], head: [d(-22), 0, 0]};
const SIT_PHONE: Partial<Pose> = SIT({rh: [0.3, 0.55, -1.2], lh: [-0.2, 0.5, -1.15], hw: [1, 1, 0], head: [d(-24), 0, 0]});

// ---------------------------------------------------------------- cast
interface Act extends Actor {
	anims?: AnimKey[];
	ground?: boolean;
	/** absolute position / yaw overrides (jumps) */
	posFn?: (t: number) => V3 | undefined;
	yawFn?: (t: number) => number | undefined;
	rHand?: (t: number) => React.ReactNode;
	/** spoken line ids (mouth on these) */
	talk?: string[];
	/** bark windows: bark faces flap with the voice */
	barks?: [number, number][];
	runMul?: number;
}
type Place = 'town' | 'dining' | 'living' | 'bed';
const life = (a: Act, mode: 'stand' | 'sit' = 'stand', only?: [number, number][]) => addLife(a, END, {mode, pool: mode === 'sit' ? SITTING : LIFE_STAND, only}) as Act;

// --- TOWN, night intro (0 - 15.1)
const T_RON = W('n01', 6);
const T_SPEED = W('n01', 9);
const talkA: Act = life({avatar: 'dex', fs: 'crowd', start: [4.2, SW, 8.65], yaw0: -PI / 2 + 0.55, vis: [[0, 3.0]], keys: [k(0, 'idle'), k(T_RON - 0.12, WHISPER, 'pop'), k(T_RON + 0.9, {...WHISPER, head: [d(-2), d(20), 0]})], faces: [f(0, 'smile'), f(T_RON - 0.12, 'sus')], talk: ['n01w']}, 'stand', [[0, T_RON - 0.6]]);
const talkB: Act = life({avatar: 'milo', fs: 'crowd', start: [4.25, SW, 9.5], yaw0: -PI / 2 - 0.35, vis: [[0, 3.0]], turns: [tn(T_RON + 0.55, -PI / 2)], keys: [k(0, 'idle'), k(T_RON + 0.5, 'handsOnHead', 'pop')], faces: [f(0, 'smile'), f(T_RON + 0.5, 'terror')]}, 'stand', [[0, T_RON - 0.6]]);
const N02 = W('n02');
const T_GLOW = W('n02', 9);
const T_GRIN = W('n02', 13);
const T_RUNS = W('n02', 19);
const spdA: Act = {
	avatar: 'speed_mon', fs: 'speed', start: [0, 0, -36], yaw0: 0, vis: [[0, T_RUNS]],
	moves: [mv(N02, T_GLOW - 0.1, [0, 0, -32])],
	keys: [k(0, MONSTER), k(0.9, MONSTER2), k(1.8, MONSTER), k(T_SPEED, {...MONSTER, head: [d(32), 0, d(18)]}, 'pop'), k(N02 + 0.6, MONSTER2), k(T_GLOW, {...MONSTER, head: [d(40), 0, d(8)]}, 'pop'), k(T_GRIN, {...MONSTER2, head: [d(44), 0, d(-16)]}, 'pop'), k(T_GRIN + 0.6, MONSTER)],
	anims: [an(T_GRIN, 'laugh', 0.5)],
	faces: [f(0, 'neutral'), f(1.0, 'l'), f(T_SPEED - 0.05, 'neutral'), f(N02 + 0.7, 'r'), f(N02 + 1.4, 'neutral'), f(T_GLOW - 0.02, 'glow'), f(T_GRIN - 0.02, 'wide')],
};
const CAR = {t0: T_RUNS, t1: W('n03'), z0: -14, z1: 6};
const carZ = (t: number) => lerp(CAR.z0, CAR.z1, (t - CAR.t0) / (CAR.t1 - CAR.t0));
const spdRun: Act = {avatar: 'speed_mon', fs: 'speed', start: [-1.4, 0, -24], yaw0: 0, vis: [[T_RUNS, W('n03')]], moves: [mv(T_RUNS, W('n03'), [-1.4, 0, 12], true)], keys: [k(T_RUNS, FOURS)], faces: [f(0, 'wide')], runMul: 1.9};
const N03 = W('n03');
const T_CATCH = W('n03', 2);
const T_BARK = W('n03', 7);
const victim: Act = {
	avatar: 'dad', fs: 'crowd', start: [-4.4, SW, 21.5], yaw0: PI, vis: [[N03 - 0.1, W('n04')]],
	moves: [mv(N03 - 0.1, T_CATCH, [-4.4, SW, 18.2])],
	keys: [k(0, PHONE), k(T_CATCH + 0.05, 'shock', 'pop'), k(T_CATCH + 0.4, SCARED), k(T_BARK, BARK, 'pop'), ...[0, 1, 2, 3].map((i) => k(T_BARK + 0.2 + i * 0.22, i % 2 ? BARK : BARK2))],
	faces: [f(0, 'neutral'), f(T_CATCH + 0.05, 'terror')],
	barks: [[T_BARK, W('n04')]],
	rHand: (t) => (t < T_CATCH + 0.05 ? <PhoneProp /> : null),
};
const spdGrab: Act = {avatar: 'speed_mon', fs: 'speed', start: [-4.0, SW, 21.2], yaw0: PI, vis: [[N03, W('n04')]], moves: [mv(N03, T_CATCH, [-4.15, SW, 18.95])], keys: [k(0, MONSTER), k(T_CATCH, GRAB, 'pop'), k(T_BARK, 'pointLaugh', 'pop'), k(T_BARK + 0.5, 'laugh')], anims: [an(T_BARK, 'laugh', 0.6)], faces: [f(0, 'wide'), f(T_CATCH + 0.3, 'glow'), f(T_BARK, 'wide')]};
const N04 = W('n04');
const T_NOBODY = W('n04', 8);
const rosa: Act = life({avatar: 'rosa', fs: 'mom', start: [-8.7, 0.02, 7.2], yaw0: PI / 2, vis: [[N04 - 0.2, W('n05')]], keys: [k(0, 'idle'), k(N04 + 0.1, 'wave', 'pop'), k(N04 + 0.9, {la: [d(10), 0, d(-8)], ra: [d(120), d(-20), d(20)], re: [d(60), 0, 0], head: [d(4), d(-10), 0]}), k(T_NOBODY, 'mouthCover')], anims: [an(N04 + 0.1, 'hello', 0.5)], faces: [f(0, 'worried')]}, 'stand', []);
const mia1: Act = {avatar: 'mia', fs: 'girl', start: [-4.6, SW, 11], yaw0: -PI / 2, vis: [[N04 - 0.2, T_NOBODY]], moves: [mv(N04 + 0.15, T_NOBODY + 0.05, [-8.3, 0.02, 8.0], true)], faces: [f(0, 'worried')]};
const ben: Act = {avatar: 'ben', fs: 'crowd', start: [4.4, SW, -4.9], yaw0: -PI / 2 - 0.55, vis: [[T_NOBODY - 0.3, W('n05')]], keys: [k(0, 'explain'), k(T_NOBODY + 0.35, 'mouthCover', 'pop')], faces: [f(0, 'talk'), f(T_NOBODY + 0.35, 'terror')], talk: ['n04']};
const red: Act = {avatar: 'red', fs: 'crowd', start: [4.4, SW, -6.0], yaw0: -PI / 2 + 0.55, vis: [[T_NOBODY - 0.3, W('n05')]], turns: [tn(T_NOBODY + 0.15, -PI / 2 + 0.9)], keys: [k(0, 'cross'), k(T_NOBODY + 0.15, SHH, 'pop')], faces: [f(0, 'neutral'), f(T_NOBODY + 0.15, 'sus')]};

// --- TOWN, day (15.1 - 18.2): Leo, the kids laughing at a phone
const N05 = W('n05');
const T_LAUGH = W('n05', 7);
const T_OTHER = W('n05', 12);
const N06 = W('n06');
const leoDay: Act = {
	avatar: 'kai', fs: 'leo', start: [4.5, SW, -6.0], yaw0: 0, vis: [[N05 - 0.1, N06]],
	moves: [mv(N05, T_LAUGH + 0.4, [4.5, SW, -1.6])],
	keys: [k(N05 + 0.3, 'wave', 'pop'), k(N05 + 1.1, 'idle'), k(T_OTHER - 0.1, 'cross', 'pop')],
	anims: [an(N05 + 0.3, 'hello', 0.4)],
	faces: [f(0, 'smile'), f(T_LAUGH + 0.3, 'neutral'), f(T_OTHER - 0.1, 'sus')],
};
const gary: Act = life({avatar: 'gary', fs: 'crowd', start: [-4.4, SW, -2.5], yaw0: PI / 2, vis: [[N05 - 0.1, N06]], keys: [k(0, 'idle'), k(N05 + 0.45, 'wave', 'pop'), k(N05 + 1.3, 'idle')], anims: [an(N05 + 0.45, 'hello', 0.4)], faces: [f(0, 'smile')]}, 'stand', [[N05 + 1.5, N06]]);
const kidLaugh = (avatar: string, fs: string, p: V3, yaw: number, i: number, phone = false): Act => ({
	avatar, fs, start: p, yaw0: yaw, vis: [[N05 - 0.1, N06]],
	keys: phone ? [k(0, PHONE), ...[0, 1, 2, 3, 4].map((n) => k(T_LAUGH - 0.4 + n * 0.45, {...PHONE, head: [d(-18 + (n % 2) * 10), 0, d((n % 2) * 6)], torso: [d(-6 + (n % 2) * 8), 0, 0]}))] : [k(0, 'idle'), ...[0, 1, 2, 3].map((n) => k(T_LAUGH - 0.4 + n * 0.5 + i * 0.12, n % 2 ? 'laugh' : 'pointLaugh'))],
	anims: phone ? [] : [an(T_LAUGH - 0.4, 'laugh', 0.6)],
	faces: [f(0, 'smile'), f(T_LAUGH - 0.4 + i * 0.1, 'laugh')],
	rHand: phone ? () => <PhoneProp /> : undefined,
});
const kids = {
	kidA: kidLaugh('mia', 'girl', [4.3, SW, 1.3], -PI / 2, 0, true),
	kidB: kidLaugh('skye', 'girl', [4.7, SW, 0.45], -PI / 2 + 0.6, 1),
	kidC: kidLaugh('remy', 'crowd', [4.75, SW, 2.15], -PI / 2 - 0.6, 2),
};

// --- TOWN, last summer: Speed catches Max (18.2 - 19.85)
const T_CAUGHT = W('n06', 3);
const T_MAX = W('n06', 7);
const N06b = W('n06', 8);
const maxNight: Act = {
	avatar: 'jax', fs: 'max', start: [1.2, 0, -33.6], yaw0: 0, vis: [[N06 - 0.1, N06b]],
	moves: [mv(N06, T_CAUGHT - 0.1, [1.2, 0, -31.2])],
	keys: [k(N06, 'idle'), k(T_CAUGHT - 0.05, {...SCARED, head: [d(6), d(35), 0], torso: [0, d(10), 0]}, 'pop'), k(T_MAX - 0.15, BARK, 'pop'), k(T_MAX + 0.15, BARK2)],
	faces: [f(0, 'smile'), f(T_CAUGHT - 0.05, 'terror'), f(T_MAX - 0.15, 'bark')],
	barks: [[T_MAX - 0.15, N06b]],
};
const spdMax: Act = {avatar: 'speed_mon', fs: 'speed', start: [0.3, 0, -40], yaw0: 0, vis: [[N06 - 0.1, N06b]], moves: [mv(N06 + 0.05, T_CAUGHT + 0.15, [0.95, 0, -32.0], true)], keys: [k(0, FOURS), k(T_CAUGHT + 0.15, GRAB, 'pop')], faces: [f(0, 'wide'), f(T_CAUGHT + 0.3, 'glow')], runMul: 1.5};

// --- TOWN, lights out, the corn field, barking getting closer (31.6 - 37.1)
const N09 = W('n09');
const T_OUT = W('n09', 5);
const N10 = W('n10');
const T_LAUGHED = W('n10', 6);
const T_BARKING = W('n10', 8);
const N11 = W('n11');
const T_CLOSER = W('n10', 12);
const spdCorn: Act = {avatar: 'speed_mon', fs: 'speed', start: [0, 0, -44.2], yaw0: 0, vis: [[N10, T_BARKING]], keys: [k(N10, MONSTER), k(T_LAUGHED, {...MONSTER, head: [d(18), 0, d(10)], torso: [d(-8), 0, 0]}, 'pop'), k(T_LAUGHED + 0.3, {...MONSTER, head: [d(32), 0, d(-10)]})], faces: [f(0, 'glow'), f(T_LAUGHED, 'wide')]};
const barker = (avatar: string, x: number, z0: number, ph: number): Act => ({
	avatar, fs: 'crowd', start: [x, 0, z0], yaw0: 0, vis: [[T_BARKING - 0.1, N11]],
	moves: [mv(T_BARKING, N11, [x, 0, z0 + 4.5])],
	keys: [k(T_BARKING - 0.1, BARK), ...[0, 1, 2, 3, 4, 5].map((i) => k(T_BARKING + ph + i * 0.3, i % 2 ? BARK : BARK2))],
	faces: [f(0, 'bark')],
	barks: [[T_BARKING - 0.1, N11]],
});
export const __barker = barker;
/** he steps out of the corn through the gap in the fence onto the empty road */
const spdOut: Act = {avatar: 'speed_mon', fs: 'speed', start: [0, 0, -43.0], yaw0: 0, vis: [[T_BARKING - 0.1, T_CLOSER]], moves: [mv(T_BARKING - 0.1, T_CLOSER + 0.3, [0, 0, -36.5])], keys: [k(0, MONSTER), k(T_BARKING + 0.5, MONSTER2), k(T_BARKING + 1.0, MONSTER)], faces: [f(0, 'glow'), f(T_BARKING + 0.6, 'wide')]};
/** then walks alone down the empty street (everyone is home) and turns towards Leo's house */
const spdWalk: Act = {avatar: 'speed_mon', fs: 'speed', start: [0, 0, -11.0], yaw0: 0, vis: [[T_CLOSER - 0.05, N11]], moves: [mv(T_CLOSER - 0.05, N11 - 0.5, [0.6, 0, -4.2]), mv(N11 - 0.5, N11 + 0.3, [2.6, 0, -2.6])], turns: [tn(N11 - 0.6, 1.0)], keys: [k(0, MONSTER), k(T_CLOSER + 0.5, MONSTER2), k(T_CLOSER + 1.0, MONSTER)], faces: [f(0, 'glow'), f(T_CLOSER + 0.4, 'r')]};

// --- TOWN, the chase (40.0 - 45.6)
const N12 = W('n12');
const T_FIRST = W('n12', 5);
const N12B = W('n12b');
const T_MOUTH = W('n12b', 8);
const T_TEETH = W('n12b', 17);
const T_CLAWS = W('n12b', 23);
const N12C = W('n12c');
const T_FAST = W('n12c', 0);
const T_REMEMBER = W('n12c', 6);
const T_ONE = W('n12c', 10);
const T_IDEA = W('n12c', 15);
const N13 = W('n13');
const leoC: Act = {avatar: 'kai', fs: 'leo', start: [-0.6, 0, 11.5], yaw0: 0, vis: [[N12 - 0.1, N13]], moves: [mv(N12 - 0.1, N13, [-0.6, 0, 44.0], true)], faces: [f(0, 'terror'), f(T_REMEMBER + 0.2, 'think'), f(T_IDEA, 'idea')]};
const zoeC: Act = {avatar: 'zoe', fs: 'zoe', start: [0.35, 0, 10.9], yaw0: 0, vis: [[N12 - 0.1, N13]], moves: [mv(N12 - 0.1, N13, [0.35, 0, 43.4], true)], faces: [f(0, 'terror')]};
const CLAW_UP: Partial<Pose> = {waist: [d(-5), 0, 0], torso: [d(2), 0, 0], la: [d(150), 0, d(-30)], le: [d(40), 0, 0], ra: [d(150), 0, d(30)], re: [d(40), 0, 0], head: [d(-6), 0, 0]};
const spdC: Act = {avatar: 'speed_mon', fs: 'speed', start: [1.1, 0, 8.0], yaw0: 0, vis: [[N12 - 0.1, N13]], moves: [mv(N12 - 0.1, N13, [1.1, 0, 41.0], true)], keys: [k(0, FOURS), k(T_CLAWS - 0.1, CLAW_UP, 'pop'), k(N12C, FOURS)], faces: [f(0, 'wide'), f(T_MOUTH, 'wide'), f(T_TEETH, 'wide'), f(T_CLAWS, 'glow'), f(T_FAST, 'glow'), f(T_ONE, 'wide')], runMul: 1.0};

// --- PARK, day flashback (45.6 - 47.6)
const T_SCORES = W('n13', 2);
const T_GOAL1 = W('n13', 4);
const T_SIUUU1 = W('n13', 10);
const N14 = W('n14');
const SPOT: V3 = [0, 0, 52.5];
const kicker: Act = {avatar: 'remy', fs: 'crowd', start: [-0.35, 0, 50.6], yaw0: 0, vis: [[N13 - 0.1, N14]], moves: [mv(N13, T_SCORES - 0.05, [-0.25, 0, 52.05], true)], keys: [k(N13, 'idle'), k(T_SCORES - 0.15, KICK_BACK, 'pop'), k(T_SCORES + 0.02, KICK, 'pop'), k(T_GOAL1 + 0.2, 'cheer', 'pop')], anims: [an(T_GOAL1 + 0.2, 'cheer', 0.6)], faces: [f(0, 'neutral'), f(T_GOAL1, 'joy')]};
const T_JUMP1 = W('n13', 6);
const speedDay: Act = {
	avatar: 'speed_mon', fs: 'speedDay', size: 0.52, start: [2.7, 0, 56.2], yaw0: -2.5, vis: [[N13 - 0.1, N14]],
	moves: [mv(T_GOAL1 + 0.05, T_JUMP1, [1.6, 0, 55.0], true)],
	posFn: (t) => (t >= T_JUMP1 && t < T_SIUUU1 ? [1.6, Math.sin(PI * cl((t - T_JUMP1) / (T_SIUUU1 - T_JUMP1))) * 0.9, 55.0] : undefined),
	yawFn: (t) => (t >= T_JUMP1 && t < T_SIUUU1 ? -2.4 + 2 * PI * sm((t - T_JUMP1) / (T_SIUUU1 - T_JUMP1)) : t >= T_SIUUU1 ? -PI / 2 - 0.3 : undefined),
	keys: [k(0, 'cheer'), k(T_JUMP1, TUCK, 'pop'), k(T_JUMP1 + 0.15, SPIN), k(T_SIUUU1 - 0.02, SIUUU, 'pop')],
	anims: [an(0, 'cheer', 0.5), an(T_JUMP1, 'jump', 0.6), an(T_SIUUU1, 'idle')],
	faces: [f(0, 'happy'), f(T_SIUUU1 - 0.02, 'siuuu')],
};
const fanA: Act = {avatar: 'mia', fs: 'girl', start: [4.6, 0, 53.4], yaw0: -PI / 2 - 0.2, vis: [[N13 - 0.1, N14]], keys: [k(0, 'idle'), k(T_GOAL1, 'cheer', 'pop'), k(T_SIUUU1, 'laugh')], anims: [an(T_GOAL1, 'cheer', 0.6)], faces: [f(0, 'smile'), f(T_GOAL1, 'joy')]};
const fanB: Act = {avatar: 'dex', fs: 'crowd', start: [4.7, 0, 54.6], yaw0: -PI / 2 - 0.4, vis: [[N13 - 0.1, N14]], keys: [k(0, 'idle'), k(T_GOAL1 + 0.1, 'cheer', 'pop'), k(T_SIUUU1, 'pointLaugh')], anims: [an(T_GOAL1 + 0.1, 'clap', 0.6)], faces: [f(0, 'smile'), f(T_GOAL1, 'joy')]};

// --- PARK, night: the ball, the kick, the Siuuu, the well (47.6 - 56.8)
const T_PARK = W('n14', 5);
const T_PUT = W('n14', 6);
const T_OPEN = W('n14', 13);
const T_KICKED = W('n14', 16);
const T_EVERY = W('n14', 20);
const N15 = W('n15');
const T_JUMPED = W('n15', 3);
const T_SPUN = W('n15', 5);
const S01 = W('s01');
const N16 = W('n16');
const T_WELL = W('n16', 7);
const N17 = W('n17');
const BALL0: V3 = [0.5, 0, 52.2];
const NET: V3 = [0.35, 0.75, 59.45];
const ballAt = (t: number): {p: V3; spin: number} => {
	if (t < T_PUT + 0.1) return {p: BALL0, spin: 0};
	if (t < T_PUT + 0.55) {
		const u = sm((t - T_PUT - 0.1) / 0.45);
		return {p: [lerp(BALL0[0], SPOT[0], u), 0.05 * Math.sin(PI * u), lerp(BALL0[2], SPOT[2], u)], spin: 0};
	}
	if (t < T_KICKED + 0.03) return {p: SPOT, spin: 0};
	const fl = 0.42;
	if (t < T_KICKED + 0.03 + fl) {
		const u = (t - T_KICKED - 0.03) / fl;
		return {p: [lerp(SPOT[0], NET[0], u), lerp(0, NET[1], u) + Math.sin(PI * u) * 0.5, lerp(SPOT[2], NET[2], u)], spin: u * 14};
	}
	const u = cl((t - T_KICKED - 0.03 - fl) / 0.3);
	return {p: [NET[0], NET[1] * (1 - u * u), NET[2] - 0.1 * u], spin: 14 + u * 2};
};
const goalShakeAt = (t: number) => {
	const a = t - (T_KICKED + 0.45);
	const b = t - (T_GOAL1 + 0.02);
	const one = (x: number) => (x > 0 && x < 0.8 ? Math.sin(x * 26) * Math.exp(-x * 5) : 0);
	return t > 50 ? one(a) : one(b);
};
const leoPBase: Actor = {avatar: 'kai', start: [-0.6, 0, 43.6], yaw0: 0, moves: [mv(N14 - 0.1, T_PUT - 0.05, [0.2, 0, 51.8], true), mv(T_PUT + 0.75, T_PUT + 1.05, [-1.2, 0, 51.4])]};
const leoP: Act = {
	avatar: 'kai', fs: 'leo', start: [-0.6, 0, 43.6], yaw0: 0, vis: [[N14 - 0.1, N17]],
	moves: [mv(N14 - 0.1, T_PUT - 0.05, [0.2, 0, 51.8], true), mv(T_PUT + 0.75, T_PUT + 1.05, [-1.2, 0, 51.4]), mv(T_KICKED - 0.42, T_KICKED - 0.06, [-0.3, 0, 52.05], true)],
	turns: [tn(T_PUT + 1.1, 0.6), tn(N15 - 0.3, 0.25)],
	posFn: (t) => (t > T_PUT + 0.7 && t < T_KICKED - 0.42 ? actorState(leoPBase, t).pos : undefined),
	yawFn: (t) => (t > T_PUT + 0.7 && t < T_KICKED - 0.42 ? 0.6 : undefined),
	keys: [k(T_PUT, CROUCH_BALL, 'pop'), k(T_PUT + 0.6, 'idle'), k(T_KICKED - 0.18, KICK_BACK, 'pop'), k(T_KICKED, KICK, 'pop'), k(T_KICKED + 0.45, 'idle'), k(N15 - 0.3, SCARED, 'pop'), k(T_JUMPED, {...SCARED, ...LOOK_UP}), k(T_WELL, {...LOOK_UP, head: [d(10), 0, 0]})],
	faces: [f(0, 'terror'), f(T_PUT, 'sus'), f(T_KICKED - 0.2, 'shock'), f(N15 - 0.3, 'terror'), f(S01, 'shock')],
};
const zoeP: Act = {
	avatar: 'zoe', fs: 'zoe', start: [0.35, 0, 43.0], yaw0: 0, vis: [[N14 - 0.1, N17]],
	moves: [mv(N14 - 0.1, T_PUT + 0.1, [-2.1, 0, 50.0], true)],
	turns: [tn(T_PUT + 0.2, 0.5), tn(N15 - 0.2, 0.3)],
	keys: [k(T_PUT + 0.2, SCARED, 'pop'), k(T_OPEN, 'mouthCover'), k(N15, SCARED, 'pop'), k(T_JUMPED, {...SCARED, ...LOOK_UP}), k(S01, 'handsOnHead', 'pop')],
	faces: [f(0, 'terror'), f(T_KICKED + 0.5, 'shock'), f(N15, 'terror'), f(S01, 'shock')],
};
/** the jump: rise over the goal, hang (spin, Siuuu), drop right into the well */
const J0 = T_JUMPED;
const J1 = T_SPUN - 0.05;
const J2 = N16 + 0.05;
const J3 = J2 + 0.42;
const jumpPos = (t: number): V3 | undefined => {
	if (t < J0) return undefined;
	if (t < J1) {
		const u = (t - J0) / (J1 - J0);
		return [lerp(0.6, 0.3, u), 3.0 * (1 - (1 - u) * (1 - u)), lerp(55.5, 58.2, u)];
	}
	if (t < J2) {
		const u = (t - J1) / (J2 - J1);
		return [lerp(0.3, 0.1, u), 3.0 + Math.sin(PI * u) * 0.35, lerp(58.2, 61.0, u)];
	}
	const u = (t - J2) / (J3 - J2);
	if (u < 1) return [lerp(0.1, WELL[0], u), 3.0 - 2.6 * u * u, lerp(61.0, WELL[2], sm(u * 1.15))];
	return [WELL[0], Math.max(-3, 0.4 - (t - J3) * 9), WELL[2]];
};
const SP_SIU = S01 - 0.04;
const spdP: Act = {
	avatar: 'speed_mon', fs: 'speed', start: [-0.4, 0, 41.5], yaw0: 0, vis: [[T_KICKED - 0.4, N16 + 0.75]],
	moves: [mv(T_KICKED - 0.3, N15, [0.6, 0, 55.5], true)],
	posFn: jumpPos,
	yawFn: (t) => (t < J0 ? undefined : t < T_SPUN ? 0 : t < SP_SIU ? 0 + 3 * 2 * PI * sm((t - T_SPUN) / (SP_SIU - T_SPUN)) + (PI * (t - T_SPUN)) / (SP_SIU - T_SPUN) : PI),
	keys: [k(0, FOURS), k(N15, SKID, 'pop'), k(J0, TUCK, 'pop'), k(T_SPUN, SPIN, 'pop'), k(SP_SIU, SIUUU, 'pop'), k(J2, FALL, 'pop')],
	anims: [an(J0, 'jump', 0.5), an(J2, 'fall', 0.7)],
	faces: [f(0, 'wide'), f(N15, 'glow'), f(J0, 'wide'), f(SP_SIU, 'siuuu'), f(J2 + 0.05, 'wide')],
	ground: false,
	runMul: 1.6,
};

// --- TOWN, morning: everyone stops barking (56.8 - 58.5)
const T_STOP = W('n17', 3);
const T_ONCE = W('n17', 6);
const T_HOME = W('n17', 7);
const morning = (avatar: string, p: V3, yaw: number, ph: number, look: number): Act => ({
	avatar, fs: 'crowd', start: p, yaw0: yaw, vis: [[N17 - 0.1, T_HOME]],
	keys: [k(0, BARK), k(N17 + ph, BARK2), k(N17 + 0.3 + ph, BARK), k(T_STOP + 0.05, THROAT, 'pop'), k(T_STOP + 0.35, {...THROAT, head: [d(6), look, 0]}), k(T_ONCE - 0.1, 'cheer', 'pop')],
	anims: [an(T_ONCE - 0.1, 'cheer', 0.6)],
	faces: [f(0, 'bark'), f(T_STOP + 0.05, 'shock'), f(T_ONCE - 0.1, 'joy')],
	barks: [[N17 - 0.1, T_STOP + 0.05]],
});
const mornings = {m1: morning('dad', [-1.3, 0, 2.2], 0.5, 0, d(40)), m2: morning('gary', [0.3, 0, 3.4], 0.1, 0.1, d(-35)), m3: morning('ben', [1.5, 0, 1.7], -0.4, 0.05, d(30))};

const TOWN: Record<string, Act> = {talkA, talkB, spdA, spdRun, victim, spdGrab, rosa, mia1, ben, red, leoDay, gary, ...kids, maxNight, spdMax, spdCorn, spdOut, spdWalk, leoC, zoeC, spdC, kicker, speedDay, fanA, fanB, leoP, zoeP, spdP, ...mornings};

// --- DINING (19.85 - 24.5 night, 58.5 - 63.1 morning)
const T_NOW = W('n06', 8);
const T_MOM = W('n06', 16);
const M01 = W('m01');
const N07 = W('n07');
const T_HOME2 = T_HOME;
const M02 = W('m02');
const N18 = W('n18');
const T_THOUGHT = W('n18', 6);
const N19 = W('n19');
const DSEAT_MAX: V3 = [-1.42, 0.47, 0];
const DSEAT_LEO: V3 = [1.42, 0.47, 0];
const DSEAT_ZOE: V3 = [0.4, 0.47, -0.9];
const maxD: Act = {
	avatar: 'jax', fs: 'max', start: DSEAT_MAX, yaw0: PI / 2, ground: false, vis: [[T_NOW - 0.2, N07], [T_HOME2 - 0.2, N19]],
	keys: [
		k(0, BARK_SIT), ...[0, 1, 2, 3].map((i) => k(T_NOW + i * 0.28, i % 2 ? BARK_SIT : BARK_SIT2)), k(T_NOW + 1.15, DOG_EAT, 'pop'), ...[0, 1, 2, 3].map((i) => k(T_NOW + 1.5 + i * 0.4, i % 2 ? DOG_EAT : {...DOG_EAT, head: [d(-10), 0, 0]})), k(M01 - 0.1, BARK_SIT, 'pop'), k(M01 + 0.32, BARK_SIT2, 'pop'),
		// morning: quiet, then "Leo?"
		k(T_HOME2 - 0.2, SIT({head: [d(-10), 0, 0]})), k(W('n17', 13), SIT({head: [d(4), 0, 0], la: [d(50), 0, 0], ra: [d(50), 0, 0]})), k(M02, SIT({head: [d(8), 0, d(-8)], ra: [d(70), 0, d(10)], re: [d(40), 0, 0]}), 'pop'), k(N18, SIT({la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], head: [d(14), 0, 0]}), 'pop'),
	],
	faces: [f(0, 'bark'), f(T_NOW + 1.15, 'barkS'), f(M01 - 0.1, 'bark'), f(T_HOME2 - 0.2, 'neutral'), f(M02 + 0.5, 'smile'), f(N18, 'joy')],
	barks: [[T_NOW - 0.2, T_NOW + 1.15], [M01 - 0.1, N07]],
	talk: ['m02'],
};
const leoD: Act = {
	avatar: 'kai', fs: 'leo', start: DSEAT_LEO, yaw0: -PI / 2, ground: false, vis: [[T_NOW - 0.2, N07], [T_HOME2 - 0.2, N19]],
	keys: [k(0, SIT({head: [d(-6), 0, 0]})), k(M01, SIT({torso: [d(8), 0, 0], la: [d(40), 0, d(-10)], ra: [d(40), 0, d(10)], head: [d(4), 0, 0]}), 'pop'), k(T_HOME2 - 0.2, SIT({rh: [0.1, 1.15, -0.85], hw: [0, 1, 0]})), k(T_HOME2 + 0.4, SIT()), k(M02 + 0.05, SIT({torso: [d(10), 0, 0], la: [d(50), 0, d(-14)], ra: [d(50), 0, d(14)], head: [d(6), 0, 0]}), 'pop'), k(N18, SIT({la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], head: [d(14), 0, 0]}), 'pop'), k(T_THOUGHT, SIT({head: [d(0), d(-35), 0]}))],
	faces: [f(0, 'worried'), f(M01, 'shock'), f(M01 + 0.6, 'worried'), f(T_HOME2 - 0.2, 'smile'), f(M02 + 0.05, 'shock'), f(M02 + 0.55, 'teary'), f(N18, 'joy'), f(T_THOUGHT, 'sus')],
};
const zoeD: Act = life({avatar: 'zoe', fs: 'zoe', start: DSEAT_ZOE, yaw0: 0, ground: false, vis: [[T_NOW - 0.2, N07], [T_HOME2 - 0.2, N19]], keys: [k(0, 'sit'), k(M01, SIT({la: [d(60), 0, 0], ra: [d(60), 0, 0], head: [d(4), d(-30), 0]}), 'pop'), k(M01 + 0.8, 'sit'), k(M02 + 0.1, SIT({head: [d(4), d(-40), 0]}), 'pop'), k(N18, SIT({la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], head: [d(14), 0, 0]}), 'pop')], faces: [f(0, 'neutral'), f(M02 + 0.1, 'shock'), f(N18, 'joy')]}, 'sit', [[T_NOW, M01 - 0.3], [T_HOME2, M02 - 0.3]]);
const momD: Act = {
	avatar: 'mom', fs: 'mom', start: [-1.3, 0, -0.62], yaw0: -0.2, vis: [[T_NOW - 0.2, N07], [T_HOME2 - 0.2, N19]],
	turns: [tn(T_HOME2 - 0.2, 0.9)],
	keys: [k(0, 'holdFront'), k(T_MOM - 0.1, PAT, 'pop'), k(T_MOM + 0.35, {...PAT, rh: [0.4, 1.1, -1.75]}), k(T_MOM + 0.7, PAT), k(T_MOM + 1.05, {...PAT, rh: [0.4, 1.1, -1.75]}), k(M01, 'hipsIK'), k(T_HOME2 - 0.2, 'holdFront'), k(M02 + 0.1, 'mouthCover', 'pop'), k(N18, 'hug', 'pop')],
	faces: [f(0, 'smile'), f(T_MOM - 0.1, 'happy'), f(M02 + 0.1, 'shock'), f(N18, 'joy')],
};
const DINING: Record<string, Act> = {maxD, leoD, zoeD, momD};
const DOG_DINE: V3 = [2.7, 0, -1.7];

// --- LIVING (24.5 - 31.6 the sleepover, 37.1 - 40.0 the door)
const T_SLEEPOVER = W('n07', 9);
const T_TWELVE = W('n08', 1);
const T_ONE1 = W('n08', 3);
const T_SAT = W('n08', 5);
const Z01 = W('z01');
const N09s = N09;
const T_SHOOK = W('n11', 3);
const T_GRAB = W('n11', 5);
const T_RAN = W('n11', 10);
const T_LIE = T_TWELVE - 0.4;
const zoeL: Act = {
	avatar: 'zoe', fs: 'zoe', start: [-0.9, 0.1, 0.25], yaw0: 0, ground: false, vis: [[N07 - 0.2, N09s]],
	keys: [k(0, FLOOR({rh: [0.5, 0.4, -1.1], hw: [0, 1, 0], head: [d(4), d(30), 0]})), k(N07 + 0.9, FLOOR({rh: [0.4, 0.6, -1.0], hw: [0, 1, 0], head: [d(10), d(34), d(6)], torso: [d(6), d(10), 0]})), k(T_SLEEPOVER, FLOOR({rh: [0.5, 0.4, -1.1], hw: [0, 1, 0], head: [d(2), d(25), 0]})), k(T_LIE, LIE()), k(T_SAT - 0.05, FLOOR({torso: [d(40), 0, 0], la: [d(40), 0, d(-6)], ra: [d(40), 0, d(6)]})), k(T_SAT + 0.25, FLOOR({torso: [d(-4), 0, 0], head: [d(-12), 0, d(10)], la: [d(55), 0, d(-6)], ra: [d(55), 0, d(6)]})), k(Z01 - 0.1, FLOOR({torso: [d(-2), 0, 0], head: [d(-4), 0, d(6)], la: [d(55), 0, d(-6)], ra: [d(55), 0, d(6)]}))],
	anims: [an(N07, 'laugh', 0.4), an(T_LIE, 'idle')],
	faces: [f(0, 'laugh'), f(T_SLEEPOVER, 'happy'), f(T_LIE, 'sleep')],
	talk: ['z01'],
	rHand: (t) => (t < T_LIE ? <Flashlight /> : null),
};
const lilyL: Act = {avatar: 'lily', fs: 'girl', start: [0.6, 0.1, 0.25], yaw0: 0, ground: false, vis: [[N07 - 0.2, N09s]], keys: [k(0, FLOOR({head: [d(4), d(-30), 0], torso: [d(6), d(-8), 0]})), k(N07 + 0.6, FLOOR({head: [d(10), d(-34), d(-6)], torso: [d(10), d(-10), 0], la: [d(60), 0, d(-10)], ra: [d(60), 0, d(10)]})), k(N07 + 1.4, FLOOR({head: [d(4), d(-25), 0]})), k(T_LIE + 0.1, LIE({head: [d(-4), d(-20), 0]}))], anims: [an(N07, 'laugh', 0.5), an(T_LIE, 'idle')], faces: [f(0, 'laugh'), f(N07 + 1.4, 'happy'), f(T_LIE + 0.1, 'sleep')]};
const leoL: Act = {avatar: 'kai', fs: 'leo', start: [-1.3, 0.47, -2.3], yaw0: 0.15, ground: false, vis: [[N07 - 0.2, N09s]], keys: [k(0, SIT_PHONE), k(T_SLEEPOVER, SIT_PHONE), k(T_SAT + 0.3, SIT({head: [d(-6), d(8), 0], rh: [0.3, 0.3, -1.1], hw: [0, 1, 0]}), 'pop'), k(Z01 + 0.55, SIT({torso: [d(10), 0, 0], la: [d(50), 0, d(-12)], ra: [d(50), 0, d(12)], head: [d(4), 0, 0]}), 'pop')], faces: [f(0, 'smile'), f(T_LIE, 'neutral'), f(T_SAT + 0.3, 'worried'), f(Z01 + 0.55, 'shock')], rHand: (t) => (t < T_SAT + 0.3 ? <PhoneProp /> : null)};
const LEO2: V3 = [-1.6, 0, 1.4];
const ZOE2: V3 = [-0.85, 0, 1.4];
const leoL2: Act = {
	avatar: 'kai', fs: 'leo', start: LEO2, yaw0: -PI / 2, vis: [[N11 - 0.2, N12]],
	turns: [tn(T_GRAB - 0.05, PI / 2 - 0.35)],
	moves: [mv(T_RAN - 0.05, N12 - 0.12, [2.55, 0, -3.9], true)],
	keys: [k(0, SCARED), k(T_GRAB - 0.05, {rh: [0.3, -0.25, -1.75], hw: [0, 1, 0], head: [d(-6), 0, 0]}, 'pop'), k(T_RAN - 0.1, 'idle')],
	faces: [f(0, 'terror'), f(T_GRAB, 'worried')],
};
const zoeL2: Act = {avatar: 'zoe', fs: 'zoe', start: ZOE2, yaw0: -PI / 2, vis: [[N11 - 0.2, N12]], turns: [tn(T_GRAB + 0.1, -PI / 2 + 0.35)], moves: [mv(T_RAN + 0.05, N12 - 0.02, [2.75, 0, -3.9], true)], keys: [k(0, 'mouthCover'), k(T_GRAB + 0.1, {lh: [-0.3, -0.25, -1.75], hw: [1, 0, 0], head: [d(-6), 0, 0]}, 'pop'), k(T_RAN, 'idle')], faces: [f(0, 'terror')]};
const LIVING: Record<string, Act> = {zoeL, lilyL, leoL, leoL2, zoeL2};

// --- BEDROOM (63.1 - end)
const D01 = W('d01');
const T_LOOKED = W('n19', 9);
const T_SAID = W('n19', 14);
const T_TERROR = D01 + 1.3;
const leoB: Act = {
	avatar: 'kai', fs: 'leo', start: [-0.95, 0.58, BED.z], yaw0: PI / 2, ground: false, vis: [[N19 - 0.2, END + 1]],
	keys: [k(0, LIE({head: [d(-4), d(-14), 0]})), k(T_LOOKED, LIE({head: [d(14), d(8), 0]}), 'pop'), k(T_TERROR, FLOOR({torso: [d(8), 0, 0], la: [d(45), 0, d(-10)], le: [d(70), 0, 0], ra: [d(45), 0, d(10)], re: [d(70), 0, 0], head: [d(-4), 0, 0]}), 'pop')],
	faces: [f(0, 'sleep'), f(N19 + 0.9, 'neutral'), f(T_LOOKED, 'worried'), f(D01, 'shock'), f(T_TERROR, 'terror')],
};
const BED_DOG: V3 = [0.95, 0, -1.95];
const BEDR: Record<string, Act> = {leoB};

const ALL: Record<Place, Record<string, Act>> = {town: TOWN, dining: DINING, living: LIVING, bed: BEDR};

// ---------------------------------------------------------------- simulate poses
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [pl, cast] of Object.entries(ALL)) {
	POSES[pl] = {};
	for (const [id, a] of Object.entries(cast)) POSES[pl][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
}
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const NF = SPEED_FRAMES + 2;
const fr = (t: number) => Math.max(0, Math.min(NF - 1, Math.round(t * FPS)));
const HEIGHT: Record<string, number> = {dad: 1.2, speed_mon: 2.3, mom: 1.16, fogg: 1.2, gary: 1.15, rosa: 1.16};
const hOf = (a: Act) => (HEIGHT[a.avatar] ?? 1) * (a.size ?? 1);
const stateOf = (a: Act, t: number) => {
	const s = actorState(a, t);
	const p = a.posFn?.(t);
	const y = a.yawFn?.(t);
	return {...s, pos: p ?? s.pos, yaw: y ?? s.yaw, walking: p ? false : s.walking};
};
const headOf = (pl: Place, id: string, t: number, up = 0): V3 => {
	const a = ALL[pl][id];
	const s = stateOf(a, t);
	const P = POSES[pl][id][fr(t)];
	const w = Math.abs(P.waist?.[0] ?? 0);
	const k = STUD * hOf(a) * 2.0;
	const fwd = k * Math.sin(w);
	return [s.pos[0] + Math.sin(s.yaw) * fwd, s.pos[1] + STUD * hOf(a) * (4.5 + P.rootY) - k * (1 - Math.cos(w)) + up, s.pos[2] + Math.cos(s.yaw) * fwd];
};
const mouthAt = (t: number) => (MOUTH as number[])[Math.floor(t * 30)] ?? 0;
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end + 0.05);
const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	const line = lineAt(t);
	if (a.barks?.some(([b0, b1]) => t >= b0 && t < b1)) {
		const open = line ? mouthAt(t) > 0.25 : Math.floor(t / 0.16) % 2 === 0;
		return open ? set.bark ?? 'bark_open' : set.barkS ?? 'bark_shut';
	}
	const talking = (line && a.talk?.includes(line.id)) || (a.talk?.includes('n01w') && t >= T_RON - 0.05 && t < T_RON + 0.5) || (a.talk?.includes('n04') && t >= T_NOBODY - 0.3 && t < T_NOBODY + 0.35);
	if (talking) {
		const base = a.fs === 'zoe' ? 'tse_sleep' : 'tse_neutral';
		const m = line && a.talk?.includes(line.id) ? mouthAt(t) : 0.4 + 0.4 * Math.sin(t * 40);
		const step = Math.floor(t / 0.1) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? (a.fs === 'zoe' ? 'tse_sleep' : set.talk ?? set.neutral) : `${base}_talk${kk}`;
	}
	const blink = (t + ((a.start[0] * 3.7 + a.start[2]) % 3)) % 3.4 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy') && a.fs !== 'speed';
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};

// ---------------------------------------------------------------- props held
const PhoneProp: React.FC = () => (
	<group position={[-0.3, 0.05, 0]} rotation={[-PI / 2, 0, PI / 2]} scale={1 / STUD}>
		<B p={[0, 0, 0]} s={[0.075, 0.15, 0.014]} m={std('#1a1c22', 0.3, 0.3)} round={0.006} />
		<mesh position={[0, 0, 0.008]}>
			<planeGeometry args={[0.064, 0.13]} />
			<meshBasicMaterial color={[0.6, 0.85, 1.3]} toneMapped={false} />
		</mesh>
	</group>
);
const Flashlight: React.FC = () => (
	<group position={[0, -0.25, -0.2]} rotation={[-0.4, 0, 0]} scale={1 / STUD}>
		<mesh rotation={[PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.025, 0.03, 0.2, 12]} />
			<meshStandardMaterial color="#e8c040" roughness={0.4} />
		</mesh>
		<mesh position={[0, 0, -0.105]}>
			<circleGeometry args={[0.024, 12]} />
			<meshBasicMaterial color={[3, 2.8, 2.2]} toneMapped={false} />
		</mesh>
	</group>
);

/** monster claws: four long curved black claws coming out of the hand (hand-local studs, hand points down) */
const clawGeo = (() => {
	const g = new THREE.ConeGeometry(0.11, 1.15, 6);
	g.translate(0, 0.575, 0);
	g.rotateX(PI);
	return g;
})();
const clawMat = new THREE.MeshStandardMaterial({color: '#141012', roughness: 0.35, metalness: 0.2});
const Claws: React.FC = () => (
	<group position={[0, -0.15, 0]}>
		{[-0.33, -0.11, 0.11, 0.33].map((x, i) => (
			<mesh key={i} geometry={clawGeo} material={clawMat} position={[x, 0, -0.12]} rotation={[0.35 + Math.abs(x) * 0.2, 0, x * 0.5]} castShadow />
		))}
		<mesh geometry={clawGeo} material={clawMat} position={[0.45, 0.25, 0.1]} rotation={[0.2, 0, 0.9]} scale={0.7} />
	</group>
);

const Cast: React.FC<{pl: Place; t: number; hide?: string[]}> = ({pl, t, hide}) => (
	<>
		{Object.entries(ALL[pl]).map(([id, a]) => {
			if (hide?.includes(id)) return null;
			const st = stateOf(a, t);
			if (!st.visible) return null;
			const wt = st.walkT * (st.run ? a.runMul ?? 1 : 1);
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={POSES[pl][id][fr(t)]}
					anim={animAt(a.anims, t, st.walking, wt, st.run, wt)}
					face={faceFor(a, st.face, t)}
					size={a.size}
					ground={a.ground}
					rHand={a.rHand?.(t) ?? (a.fs === 'speed' ? <Claws /> : undefined)}
					lHand={a.fs === 'speed' ? <Claws /> : undefined}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- scenes
const Post: React.FC<{night?: boolean}> = ({night}) => (
	<EffectComposer multisampling={4}>
		<Bloom intensity={night ? 0.8 : 0.5} luminanceThreshold={0.82} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={night ? 0.02 : 0.12} />
		<Vignette offset={0.3} darkness={night ? 0.6 : 0.4} />
		<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
	</EffectComposer>
);
/** lamps: on at night until the lights go out (they die one after another, from the corn field towards town) */
const lampsAt = (t: number, day: boolean) => {
	if (day) return LAMPS.map(() => 0);
	if (t < T_OUT - 0.6 || (t >= N06 && t < N06b + 0.1)) return LAMPS.map(() => 1);
	return LAMPS.map((p, i) => {
		const order = [...LAMPS].sort((a, b) => a[2] - b[2]).indexOf(p);
		const t0 = T_OUT - 0.55 + order * 0.13;
		if (t < t0) return 1;
		const x = t - t0;
		return x < 0.18 ? (Math.sin(x * 90) > 0 ? 0.6 : 0.1) : 0;
	});
};
const windowsAt = (t: number, day: boolean) => (day ? 0 : t < T_OUT || (t >= N06 && t < N06b + 0.1) ? 1 : 0);
/** red glow at Speed's eyes (night) */
const speedLights = (t: number) => {
	const out: React.ReactNode[] = [];
	for (const id of ['spdA', 'spdGrab', 'spdMax', 'spdCorn', 'spdOut', 'spdWalk', 'spdC', 'spdP', 'spdRun']) {
		const a = TOWN[id];
		const s = stateOf(a, t);
		if (!s.visible) continue;
		const h = headOf('town', id, t, 0.05);
		const fw: V3 = [Math.sin(s.yaw) * 1.5, -0.2, Math.cos(s.yaw) * 1.5];
		const glowing = s.face === 'glow' ? 1 : 0.35;
		out.push(<pointLight key={id} position={[h[0] + fw[0], h[1] + fw[1], h[2] + fw[2]]} color="#ff2a1a" intensity={(id === 'spdA' && t >= T_GLOW && t < T_GRIN ? 2.6 : id === 'spdCorn' ? 6 : id === 'spdP' ? 1.0 : 2.2) * glowing} distance={6} decay={1.4} />);
	}
	return out;
};
const TownScene: React.FC<{t: number; day?: boolean; focus: V3; hide?: string[]}> = ({t, day = false, focus, hide}) => {
	const b = ballAt(t);
	const showBall = (t >= N14 - 0.1 && t < N17) || (t >= N13 - 0.1 && t < N14);
	const fb = t >= N13 - 0.1 && t < N14;
	const fbBall = (): {p: V3; spin: number} => {
		if (t < T_SCORES) return {p: SPOT, spin: 0};
		const u = cl((t - T_SCORES) / 0.3);
		if (u < 1) return {p: [lerp(0, -0.4, u), Math.sin(PI * u) * 0.45 + u * 0.6, lerp(SPOT[2], 59.4, u)], spin: u * 12};
		const v = cl((t - T_SCORES - 0.3) / 0.3);
		return {p: [-0.4, 0.6 * (1 - v * v), 59.4 - 0.1 * v], spin: 12};
	};
	const bb = fb ? fbBall() : b;
	return (
		<>
			<Sky night={!day} focus={focus} />
			<Town t={t} night={!day} lampLit={lampsAt(t, day)} windows={windowsAt(t, day)} goalShake={goalShakeAt(t)}>
				{t >= CAR.t0 - 0.1 && t < CAR.t1 && (
					<group rotation={[0, PI, 0]}>
						<Car p={[-1.75, 0, -carZ(t)]} wheel={-t * 30} />
					</group>
				)}
				{showBall && <Ball p={bb.p} spin={bb.spin} />}
				{t >= T_WELL && t < N17 && (
					<>
						{[-1, 1].map((s) => (
							<mesh key={s} position={[WELL[0] + s * 0.05, 0.035, WELL[2]]} rotation={[-PI / 2, 0, 0]}>
								<circleGeometry args={[0.022, 10]} />
								<meshBasicMaterial color={[5 * (1 - cl((t - N16 - 1.4) / 0.8)), 0.2, 0.1]} toneMapped={false} />
							</mesh>
						))}
					</>
				)}
				<Cast pl="town" t={t} hide={hide} />
				{!day && speedLights(t)}
			</Town>
			<Post night={!day} />
		</>
	);
};
const DiningScene: React.FC<{t: number; focus: V3}> = ({t, focus}) => {
	const night = t < 40;
	const dogFace = FACES.get(t >= T_THOUGHT + 0.25 ? 'dog_face' : 'dog_face');
	return (
		<>
			<RoomLights night={night} focus={focus} />
			<Dining night={night}>
				<Cast pl="dining" t={t} />
				{!night && <Dog p={DOG_DINE} yaw={-1.0} headYaw={t > T_THOUGHT + 0.25 ? 1.15 : 0.2 * Math.sin(t * 2)} faceTex={dogFace} tail={t * 9} />}
			</Dining>
			<Post night={night} />
		</>
	);
};
const LivingScene: React.FC<{t: number; focus: V3}> = ({t, focus}) => {
	const dark = t >= N11 - 0.3;
	const clock = dark ? '' : t < T_ONE1 ? '12:00' : '12:01';
	const back = sm((t - (T_RAN - 0.2)) / 0.35);
	const shake = t >= T_SHOOK - 0.45 && t < T_GRAB + 0.6 ? 1 : 0;
	return (
		<>
			<RoomLights night focus={focus} lamp={dark ? 0 : 0.55} tv={dark ? 0 : 1} />
			{dark && <pointLight position={[-1.2, 2.2, -2.6]} color="#7a90e0" intensity={8} distance={10} decay={1.3} />}
			{dark && <pointLight position={[-1.0, 2.0, 2.6]} color="#8aa0f0" intensity={5} distance={8} decay={1.3} />}
			{!dark && t < T_LIE && <pointLight position={[-0.3, 1.2, 1.2]} color="#fff2c0" intensity={0.8} distance={3} decay={1.6} />}
			<Living night t={t} clock={clock} frontShake={shake} backOpen={dark ? back : 0}>
				<Cast pl="living" t={t} />
			</Living>
			<Post night />
		</>
	);
};
const BedScene: React.FC<{t: number; focus: V3}> = ({t, focus}) => {
	const creepy = t >= D01 - 0.05;
	const dogYaw = -PI / 2;
	// the dog turns its head to Leo ("looked right at me"), and tilts it on "Ronaldo"
	const hy = t < T_LOOKED ? 0.5 : 0.5 - 0.5 * sm((t - T_LOOKED) / 0.25);
	const tilt = creepy ? 0.25 * sm((t - D01) / 0.2) + mouthAt(t) * 0.08 : 0;
	return (
		<>
			<RoomLights night focus={focus} lamp={0.8} />
			<pointLight position={[1.6, 2.2, -1.2]} color="#8aa0f0" intensity={4} distance={7} decay={1.3} />
			{creepy && <pointLight position={[BED_DOG[0] - 0.9, 1.0, BED_DOG[2] + 0.25]} color="#ff2a1a" intensity={0.35} distance={1.8} decay={1.8} />}
			<Bedroom night eyes={t >= T_TERROR + 0.6 ? 1 : 0}>
				<B p={[-0.25, 0.66, BED.z]} s={[1.35, 0.12, 1.14]} m={std('#3f6fb8', 0.8)} round={0.04} />
				<Cast pl="bed" t={t} />
				<Dog p={BED_DOG} yaw={dogYaw} headYaw={hy} headTilt={tilt} faceTex={FACES.get(creepy ? 'dog_creepy' : 'dog_face')} tail={creepy ? 0 : t * 8} />
			</Bedroom>
			<Post night />
		</>
	);
};

// ---------------------------------------------------------------- cameras
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const HT = (id: string, t: number, up = 0) => headOf('town', id, t, up);
const HD = (id: string, t: number, up = 0) => headOf('dining', id, t, up);
const HL = (id: string, t: number, up = 0) => headOf('living', id, t, up);
const SH = (cam: CamFn, amp = 0, t0 = 0, t1 = 0) => (t: number): CamPose => {
	const p = cam(t);
	if (!amp || t < t0 || t > t1) return p;
	const s = amp * (1 - (t - t0) / (t1 - t0));
	const ox = Math.sin(t * 91) * s;
	const oy = Math.cos(t * 77) * s;
	return {...p, pos: [p.pos[0] + ox, p.pos[1] + oy, p.pos[2]], look: [p.look[0] + ox * 0.5, p.look[1] + oy * 0.5, p.look[2]]};
};
type Sc = ((t: number) => React.ReactNode) & {pl?: Place; hide?: string[]};
const tag = (fn: (t: number) => React.ReactNode, pl: Place, hide?: string[]): Sc => Object.assign(fn, {pl, hide});
const town = (focus: V3, day = false, hide?: string[]): Sc => tag((t) => <TownScene t={t} day={day} focus={focus} hide={hide} />, 'town', hide);
const dining: Sc = tag((t) => <DiningScene t={t} focus={[0, 1, 0]} />, 'dining');
const living: Sc = tag((t) => <LivingScene t={t} focus={[0, 1, 0]} />, 'living');
const bed: Sc = tag((t) => <BedScene t={t} focus={[-0.5, 1, -1.5]} />, 'bed');
const SC = (from: number, fn: Sc) => (c: {f: number}) => fn(from + c.f / FPS);
const shots: Shot[] = [];
const SHOT_PL: {pl: Place; hide?: string[]}[] = [];
const S = (from: number, cam: CamFn, scene: Sc, o: Partial<Shot> = {}) => {
	SHOT_PL.push({pl: scene.pl ?? 'town', hide: scene.hide});
	shots.push({at: from, fade: 0, cam: [], pose: cam, scene: SC(from, scene), ...o});
};

// 1. "In this town" - high over the night street, towards the corn field and the moon
S(0, drone([st(0, [4, 1.5, -6], 0.6, 20, 17, {fov: 50, creep: 0.6, drift: -2.5})]), town([4, 0, -4]), {fade: 14});
// 2. "if you say Ronaldo after midnight" - a kid whispers it, his friend grabs his head
S(1.1, drone([st(1.1, [4.22, 1.25, 9.07], -PI / 2, 4, 3.0, {creep: 0.35, drift: 2})]), town([4, 0, 9]));
// 3. "IShowSpeed comes for you" - at the end of the street, in front of the corn
S(T_SPEED - 0.06, drone([st(T_SPEED - 0.06, HT('spdA', T_SPEED, -0.9), 0.12, -6, 8.0, {fov: 46}), st(T_SPEED + 0.25, HT('spdA', T_SPEED + 0.5, -0.3), 0.08, -8, 5.2, {fov: 46, fly: 1.1, creep: 0.2})]), town([0, 0, -36]));
// 4. "at night Speed isn't a streamer anymore" - he walks towards us
S(N02, chase({target: (t) => HT('spdA', t, -1.2), yaw: 0.45, pitch: -6, dist: 6.4, fov: 48}), town([0, 0, -33]));
// 5. "His eyes glow red" - close on the eyes
S(T_GLOW - 0.04, drone([st(T_GLOW - 0.04, HT('spdA', T_GLOW, -0.05), 0.08, -2, 5.0, {fov: 34, creep: 0.4, drift: 0})]), town([0, 0, -32]));
// 6. "he grins from ear to ear" - slow orbit round the grin
S(T_GRIN - 0.04, orbit({target: HT('spdA', T_GRIN, -0.1), t0: T_GRIN - 0.04, dur: T_RUNS - T_GRIN, yaw0: -0.45, turns: 0.12, pitch: -6, dist: 4.6, fov: 40}), town([0, 0, -32]));
// 7. "and he runs faster than a car" - side tracking, he overtakes the car
S(T_RUNS - 0.03, chase({target: (t) => HT('spdRun', t, -1.4), yaw: -PI / 2 + 0.65, pitch: 4, dist: 7.0, fov: 50, smooth: 0.15}), town([0, 0, 0]));
// 8. "Anyone he catches can never talk again" - Speed behind a man on his phone
S(N03 - 0.04, drone([st(N03 - 0.04, HT('victim', T_CATCH, -0.25), PI - 0.35, 6, 3.2, {creep: 0.3, drift: -2})]), town([-4.4, 0, 19]));
// 9. "They can only bark."
S(T_BARK - 0.05, drone([st(T_BARK - 0.05, HT('victim', T_BARK + 0.3, -0.3), PI + 0.3, 4, 2.6, {fov: 46, creep: 0.4, drift: 2})]), town([-4.4, 0, 19]));
// 10. "That's why our town goes quiet after dark." - a mum calls her girl in
S(N04 - 0.03, drone([st(N04 - 0.03, [-6.6, 1.0, 8.6], PI / 2 + 0.45, 16, 7.5, {fov: 50}), st(N04 + 0.6, [-6.6, 1.2, 8.6], PI / 2 + 0.25, 28, 11, {fly: 1.1, creep: 0.1})]), town([-7, 0, 8]));
// 11. "Nobody even whispers."
S(T_NOBODY - 0.05, drone([st(T_NOBODY - 0.05, [4.25, 1.3, -5.45], -PI / 2, 4, 3.0, {creep: 0.3, drift: 2})]), town([4.4, 0, -5.4]));
// 12. "My name is Leo" (day) - walking along the street, waving at a neighbour
S(N05 - 0.04, chase({target: (t) => HT('leoDay', t, -0.35), yaw: -0.5, pitch: 6, dist: 3.1, fov: 48}), town([4, 0, -4], true));
// 13. "and I don't laugh at the Speed jokes like the other kids" - the kids laughing at a phone, then swing to Leo
S(T_LAUGH - 0.03, drone([st(T_LAUGH - 0.03, [4.45, 1.25, 1.3], -PI / 2, 4, 3.1, {creep: 0.3, drift: -2}), st(T_OTHER - 0.15, HT('leoDay', T_OTHER, -0.3), -0.85, 6, 2.9, {fly: 0.55, creep: 0.3})]), town([4.4, 0, 0], true));
// 14. "Last summer, Speed caught my big brother Max."
S(N06 - 0.03, drone([st(N06 - 0.03, HT('maxNight', T_CAUGHT, -0.3), 0.3, 6, 3.5, {creep: 0.4, drift: 2})]), town([1, 0, -32]));
// 15. "Now Max barks" - at the dinner table
S(T_NOW - 0.04, drone([st(T_NOW - 0.04, HD('maxD', T_NOW, -0.2), 0.97, 8, 2.6, {fov: 46, creep: 0.4, drift: 2})]), dining);
// 16. "at the dinner table" - wide
S(W('n06', 11) - 0.04, drone([st(W('n06', 11) - 0.04, [0, 0.9, -0.1], 0.67, 38, 4.8, {creep: 0.3, drift: 2})]), dining);
// 17. "and Mom acts like it's normal" - she pats his head
S(T_MOM - 0.12, drone([st(T_MOM - 0.12, HD('momD', T_MOM, -0.35), 0.6, 6, 2.9, {creep: 0.3, drift: -2})]), dining);
// 18. "Woof! Woof!" - Max, then Leo's face
S(M01 - 0.05, drone([st(M01 - 0.05, HD('maxD', M01, -0.15), 0.97, 4, 2.3, {fov: 44, creep: 0.4})]), dining);
// 19. "Until one night, my little sister Zoe" - giggling with her friend in their sleeping bags
S(N07 - 0.04, drone([st(N07 - 0.04, [-0.15, 0.6, 0.2], 0.25, 14, 3.2, {creep: 0.3, drift: 2})]), living);
// 20. "had a sleepover in the living room" - wide room, TV glow, Leo on the sofa
S(T_SLEEPOVER - 0.05, drone([st(T_SLEEPOVER - 0.05, [0, 0.9, -0.6], -0.12, 16, 5.2, {creep: 0.3, drift: -1.5})]), living);
// 21. "At twelve oh one" - the clock
S(W('n08') - 0.03, drone([st(W('n08') - 0.03, [3.62, 0.71, -0.05], -PI / 2, 4, 1.6, {fov: 40, creep: 0.4, drift: 0})]), living);
// 22. "she sat up in her sleep"
S(T_SAT - 0.12, drone([st(T_SAT - 0.12, [-0.9, 0.6, 0.3], 0.45, 4, 2.6, {fov: 46, creep: 0.3, drift: 2})]), living);
// 23. "and said one word... Ronaldo..." - push in on her face
S(W('n08', 10) - 0.04, drone([st(W('n08', 10) - 0.04, HL('zoeL', Z01, -0.1), 0.35, 4, 2.6, {fov: 44}), st(Z01 - 0.2, HL('zoeL', Z01, -0.05), 0.3, 2, 2.0, {fov: 40, fly: 1.2, creep: 0.2})]), living);
// 24. Leo on the sofa: shock
S(Z01 + 0.5, drone([st(Z01 + 0.5, HL('leoL', Z01 + 0.6, -0.2), -0.3, 6, 2.5, {fov: 46, creep: 0.5})]), living);
// 25. "Every light on our street went out" - the lamps die one by one, from the corn towards us
S(N09 - 0.03, drone([st(N09 - 0.03, [0, 2, -4], 0.12, 16, 18, {fov: 50, creep: 0.35, drift: 0.8})]), town([0, 0, 0], false, ['spdCorn']));
// 26. "Far away in the corn field" - over the fence, the moonlit corn
S(N10 - 0.03, drone([st(N10 - 0.03, [0, 1.6, -58], 0.04, 6, 17.5, {fov: 50, creep: 0.6, drift: 0.5})]), town([0, 0, -52], false, ['spdCorn']));
// 27. "something laughed" - red eyes in the path between the corn
S(T_LAUGHED - 0.05, drone([st(T_LAUGHED - 0.05, HT('spdCorn', T_LAUGHED, -0.3), 0.05, -10, 6.4, {fov: 40}), st(T_LAUGHED + 0.1, HT('spdCorn', T_LAUGHED, -0.2), 0.05, -12, 4.6, {fov: 40, fly: 0.5, creep: 0.3})]), town([0, 0, -44]));
// 28. "Then the barking started" - low on the road: the giant steps out of the corn through the gap in the fence
S(T_BARKING - 0.05, chase({target: (t) => HT('spdOut', t, -1.3), yaw: 0.12, pitch: -7, dist: 7.5, fov: 48, smooth: 0.25}), town([0, 0, -38]));
// 28b. "and it was getting closer" - the EMPTY street (everyone is home): he walks alone between the dark houses towards Leo's house
S(T_CLOSER - 0.05, drone([st(T_CLOSER - 0.05, [1.6, 1.7, -5.5], 0.32, 9, 11.5, {fov: 50, creep: 0.5, drift: 1})]), town([2, 0, -4]));
// 29. "The front door shook."
S(N11 - 0.04, SH(drone([st(N11 - 0.04, [-3.9, 1.3, -0.4], PI / 2 + 0.45, 4, 2.9, {fov: 48, creep: 0.5, drift: 0}), st(T_SHOOK + 0.22, [-1.22, 1.25, 1.4], -0.75, 4, 2.9, {fov: 48, fly: 0.45, creep: 0.4})]), 0.04, T_SHOOK - 0.05, T_SHOOK + 0.35), living);
// 30. "I grabbed Zoe's hand, and we ran out the back"
S(T_GRAB - 0.05, drone([st(T_GRAB - 0.05, [-1.22, 1.2, 1.4], 0.15, 6, 2.8, {fov: 48, creep: 0.3})]), living);
S(T_RAN - 0.05, drone([st(T_RAN - 0.05, [1.2, 1.1, -1.6], 0.785, 8.7, 3.3, {fov: 50, creep: 0.2, drift: -2})]), living);
// 31. "Speed was right behind us" - in front of them, Speed gaining behind
S(N12 - 0.04, chase({target: (t) => {
	const a = HT('leoC', t);
	const b = HT('spdC', t);
	return [lerp(a[0], b[0], 0.4), a[1] + 0.2, lerp(a[2], b[2], 0.4)];
}, yaw: 0.55, pitch: 8, dist: 7.5, fov: 50}), town([0, 0, 18]));
// 31b. "That was the first time I saw IShowSpeed up close" - low in front of the giant, then pushing in
S(T_FIRST - 0.04, chase({target: (t) => HT('spdC', t, -1.4 + 1.0 * sm((t - T_FIRST) / 2.2)), yaw: 0.35, pitch: 7, dist: 7.0, fov: 50, smooth: 0.25}), town([0, 0, 24]));
// 31c. "He was twice as tall as my dad" - from the side: tiny kids, giant behind them
S(N12B - 0.04, chase({target: (t) => { const a = HT('leoC', t); const b = HT('spdC', t); return [lerp(a[0], b[0], 0.5), 1.6, lerp(a[2], b[2], 0.5)]; }, yaw: -PI / 2 + 0.35, pitch: 3, dist: 8.5, fov: 60, smooth: 0.2}), town([0, 0, 27]));
// 31d. "His mouth went all the way to his ears" - on the grin
S(T_MOUTH - 0.04, chase({target: (t) => HT('spdC', t, -0.25), yaw: 0.6, pitch: -13, dist: 4.6, fov: 40, smooth: 0.2}), town([0, 0, 30]));
// 31e. "his teeth were sharp like knives" - closer
S(T_TEETH - 0.04, chase({target: (t) => HT('spdC', t, -0.3), yaw: 0.35, pitch: -14, dist: 3.8, fov: 34, smooth: 0.2}), town([0, 0, 32]));
// 31f. "and his claws were huge" - he raises both clawed hands
S(T_CLAWS - 0.04, chase({target: (t) => HT('spdC', t, -0.5), yaw: 0.45, pitch: -5, dist: 7.0, fov: 46, smooth: 0.2}), town([0, 0, 33]));
// 32. "He was way too fast." - beside Speed
S(T_FAST - 0.04, chase({target: (t) => HT('spdC', t, -1.0), yaw: 0.3, pitch: -4, dist: 6.0, fov: 48, smooth: 0.2}), town([0, 0, 30]));
// 33. "Then I remembered" - Leo's face, running
S(T_REMEMBER - 0.04, chase({target: (t) => HT('leoC', t, -0.25), yaw: -0.4, pitch: 4, dist: 2.6, fov: 46, smooth: 0.2}), town([0, 0, 35]));
// 34. "the one thing Speed can never stop himself from doing" - Speed's grin, then Leo gets the idea
S(T_ONE - 0.04, chase({target: (t) => HT('spdC', t, -0.4), yaw: 0.95, pitch: -2, dist: 5.0, fov: 46, smooth: 0.2}), town([0, 0, 38]));
S(T_IDEA - 0.04, chase({target: (t) => HT('leoC', t, -0.3), yaw: -0.6, pitch: 3, dist: 2.6, fov: 46, smooth: 0.2}), town([0, 0, 42]));
// 35. FLASHBACK (day): "When someone scores a goal"
S(N13 - 0.04, drone([st(N13 - 0.04, [0.3, 0.8, 55.0], -PI / 2 - 0.25, 10, 7.2, {fov: 50, creep: 0.3, drift: -1})]), town([0, 0, 55], true), {trans: 'flash', fade: 8});
// 36. "he has to do the Siuuu"
S(T_JUMP1 - 0.08, drone([st(T_JUMP1 - 0.08, [1.6, 1.4, 55.0], -PI / 2 - 0.3, 2, 3.4, {fov: 50}), st(T_SIUUU1 - 0.05, HT('speedDay', T_SIUUU1 + 0.1, -0.35), -PI / 2 - 0.3, -2, 2.8, {fly: 0.3, creep: 0.4})]), town([1, 0, 55], true));
// 37. "So I ran into the park" (night)
S(N14 - 0.04, chase({target: (t) => HT('leoP', t, -0.3), yaw: 0.35, pitch: 7, dist: 4.0, fov: 50}), town([0, 0, 48]), {trans: 'flash', fade: 8});
// 38. "put the ball in front of" - he kneels and puts the ball on the spot
S(T_PUT - 0.06, drone([st(T_PUT - 0.06, [0.1, 0.65, 52.0], 0.55, 10, 2.8, {fov: 48, creep: 0.3, drift: 2})]), town([0, 0, 52]));
// 39. "the open goal" - low behind the ball: the goal, and the old well right behind it
S(T_OPEN - 0.04, drone([st(T_OPEN - 0.04, [0, 0.75, GOAL_Z], PI, -1.4, 8.2, {fov: 46, creep: 0.4, drift: 0})]), town([0, 0, 58]));
// 40. "and kicked it in" - side view, the ball flies into the net
S(T_KICKED - 0.42, chase({target: (t) => { const b = ballAt(t).p; return [b[0] * 0.6 - 0.1, 0.75, b[2]] as V3; }, yaw: 0.85, pitch: 8, dist: 3.6, fov: 50, smooth: 0.25}), town([0, 0, 55]));
// 41. "with everything I had" - Speed storms in from the gate
S(T_EVERY - 0.04, chase({target: (t) => HT('spdP', t, -1.0), yaw: 0.5, pitch: 0, dist: 6.2, fov: 48, smooth: 0.2}), town([0, 0, 52]));
// 42. "Speed stopped." - he stares at the net
S(N15 - 0.04, drone([st(N15 - 0.04, HT('spdP', N15 + 0.1, -0.3), 0.35, -4, 4.6, {fov: 44, creep: 0.4})]), town([0, 0, 55]));
// 43. "He jumped." - low angle, up over the goal
S(T_JUMPED - 0.02, chase({target: (t) => HT('spdP', t, -1.3), yaw: 0.7, pitch: -10, dist: 9.0, fov: 50, smooth: 0.15}), town([0, 0, 58]));
// 44. "He spun." - orbit round him in the air
S(T_SPUN - 0.04, orbit({target: (t) => HT('spdP', t, -1.3), t0: T_SPUN - 0.04, dur: S01 - T_SPUN, yaw0: 0.5, turns: 0.35, dir: 1, pitch: -6, dist: 7.5, fov: 50}), town([0, 0, 59]));
// 45. "Siuuuuu!" - the Siuuu in mid air, from below
S(S01 - 0.05, drone([st(S01 - 0.05, HT('spdP', S01 + 0.3, -0.9), PI + 0.15, -12, 7.0, {fov: 50, creep: 0.5, drift: 2})]), town([0, 2, 60]));
// 46. "And he landed right in the old well" - wide: the goal, the well, he drops in
S(N16 - 0.04, drone([st(N16 - 0.04, [0.2, 1.4, 61.0], -PI / 2 - 0.45, 12, 7.2, {fov: 50, creep: 0.3, drift: 0})]), town([0, 0, 61]));
// 47. "behind the goal" - looking down into the well: two red eyes far below, fading
S(T_WELL - 0.04, drone([st(T_WELL - 0.04, [WELL[0], 0.1, WELL[2]], 0.12, 38, 3.0, {fov: 46, creep: 0.5, drift: 2})]), town([0, 0, 63]));
// 48. "The whole town stopped barking at once." (morning)
S(N17 - 0.04, orbit({target: [0.15, 1.2, 2.4], t0: N17 - 0.04, dur: T_HOME - N17, yaw0: 0.2, turns: 0.06, pitch: 9, dist: 4.6, fov: 50}), town([0, 0, 2], true));
// 49. "At home, Max said his first word in a year." (morning)
S(T_HOME - 0.04, drone([st(T_HOME - 0.04, [0, 0.9, -0.1], 0.67, 38, 4.8, {creep: 0.2}), st(W('n17', 11) - 0.1, HD('maxD', M02, -0.15), 0.97, 6, 2.5, {fov: 46, fly: 0.9, creep: 0.3})]), dining, {trans: 'flash', fade: 8});
// 50. "Leo?" - Max speaks, then Leo's face
S(M02 - 0.04, drone([st(M02 - 0.04, HD('maxD', M02, -0.15), 0.97, 4, 2.3, {fov: 42, creep: 0.4})]), dining);
// 51. "We were free." - everyone cheers
S(N18 - 0.04, drone([st(N18 - 0.04, [0, 0.95, -0.2], 0.67, 36, 4.8, {creep: 0.3, drift: 2})]), dining);
// 52. "At least, I thought we were." - Leo's smile fades... the dog turns to us
S(W('n18', 3) - 0.04, drone([st(W('n18', 3) - 0.04, HD('leoD', T_THOUGHT, -0.2), -0.97, 6, 3.0, {fov: 42, creep: 0.15}), st(T_THOUGHT + 0.25, [DOG_DINE[0] - 0.1, 0.82, DOG_DINE[2] + 0.1], 0.18, 6, 2.3, {fov: 44, fly: 0.35, creep: 0.4})]), dining);
// 53. "The next night, our dog sat by my bed"
S(N19 - 0.04, drone([st(N19 - 0.04, [-0.3, 0.7, -2.0], 1.07, 20, 3.2, {fov: 50, creep: 0.35, drift: 1.5})]), bed);
// 54. "looked right at me, and said..." - Leo's view: the dog stares at us
S(T_LOOKED - 0.04, drone([st(T_LOOKED - 0.04, [BED_DOG[0] - 0.25, 0.85, BED_DOG[2]], -1.15, 12, 2.6, {fov: 42, creep: 0.4, drift: 0})]), bed);
// 55. "Ronaldo." - red eyes, push in
S(D01 - 0.05, SH(drone([st(D01 - 0.05, [BED_DOG[0] - 0.25, 0.88, BED_DOG[2]], -1.2, 10, 2.2, {fov: 38, creep: 0.9, drift: 0})]), 0.025, D01, D01 + 0.6), bed);
// 56. Leo in terror
S(T_TERROR - 0.04, drone([st(T_TERROR - 0.04, [-1.3, 0.95, BED.z], 0.85, 10, 2.5, {fov: 46, creep: 0.4})]), bed);
// 57. outside the window: two red eyes in the corn
S(T_TERROR + 0.62, drone([st(T_TERROR + 0.62, [1.7, 1.6, -2.9], 0.02, 0, 2.0, {fov: 44, creep: 1.6, drift: 0})]), bed);

// ---------------------------------------------------------------- captions: ONE big yellow word at a time
const WORDS = TT.lines.flatMap((l) => l.words.map((w, i) => ({text: w.text, start: w.start, end: l.words[i + 1]?.start ?? l.end + 0.3})));
const clean = (s: string) => s.replace(/[.,;:"]/g, '').replace(/\.\.\./g, '').toUpperCase();
const Caption: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	const w = WORDS.find((x) => t >= x.start - 0.02 && t < x.end);
	if (!w) return null;
	const age = t - w.start;
	const s = age < 0.07 ? 0.75 + (age / 0.07) * 0.35 : age < 0.12 ? 1.1 - ((age - 0.07) / 0.05) * 0.1 : 1;
	const txt = clean(w.text);
	const size = Math.min(0.13, 0.95 / Math.max(5, txt.length) * 1.25) * width;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.66, left: 0, right: 0, textAlign: 'center', transform: `scale(${s})`}}>
				<span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color: '#ffe21f', WebkitTextStroke: `${0.016 * width}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.55)', letterSpacing: 1}}>{txt}</span>
			</div>
		</AbsoluteFill>
	);
};
/** flashback = warm memory tint; the end fades to black */
const Overlay: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const fb = t >= N13 - 0.04 && t < N14 - 0.04;
	const out = cl((t - (END - 0.45)) / 0.4);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{fb && <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(255,220,150,0) 45%, rgba(255,200,120,0.45) 100%)', mixBlendMode: 'multiply'}} />}
			{out > 0 && <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${out})`}} />}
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
const MODELS = [MODEL.fence, MODEL.mailbox, MODEL.trash, MODEL.bush, MODEL.flowerBed, MODEL.bench];
export const SpeedShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Overlay />
						<Caption />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
void THREE;
void BACK_DOOR;
export const __DBG = {ALL, headOf, shots, stateOf, POSES, SHOT_PL};
