/**
 * "Say Cheese" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~191 s. A mystery: the thing taking the kids is Leo.
 * THE BOOK (docs/BLOXTOWN_PLAYBOOK.md): cut when the script changes place or time; fly inside one place; 360 on big
 * still moments; never behind walls (ROOM_BOX keeps cameras inside each room). The monster is Leo himself (rigged
 * Roblox): his sleeping smile gets wider and wider, his eyes turn scary, he grows tall and thin, blood-red veins.
 */
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {CamPose} from '../../engine/three/Camera';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {TodLights, B, std} from '../town1/Sets';
import {RoomLights} from '../speed/SpeedSets';
import {GlbLoader} from '../scarecrow/Glb';
import {
	ALL, Cast, cl, d, drone, END, f, FPS, headOf, k, mv, onA, onTwo, orbit, PI, POINT, Post, reg, ROOM_BOX, run,
	S, SCARED, SHOTS, SHOT_INFO, st, tn, yawTo, LIE, PHONE, SIT, LOOK_DOWN, LOOK_UP, Place, PhoneProp, WT, LS, LE, WHISPER, HANDS_HIPS,
} from './core';
import {BED, BED_P, Bedroom, ClassBig, CLS, Corridor, DESK_POS, HALL, Laptop, LIB, Library, PAR, Parlour, SOFA_P, Sign, OldPhoto} from './Sets';
import FILES from './facefiles.json';
import * as K from './Kitchen';
import {Canteen, Seat} from './Canteen';
import * as TR from './TobiRoom';
import {G} from '../scarecrow/Glb';
import {Captions} from '../../engine/Captions';
import CAPT from '../../../public/cheese/timings.json';

export const CHEESE_FPS = FPS;
export const CHEESE_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.14) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));

// ---------------------------------------------------------------- times
const N01 = LS('n01');
const T_STUDENTS = WT('n01', 'the', 6);
const N02 = LS('n02');
const T_PHOTO = WT('n02', 'photo');
const T_NEXT = WT('n02', 'the', 6);
const T_AGAIN = WT('n02', 'then');
const N03 = LS('n03');
const N04 = LS('n04');
const M01 = LS('m01');
const N05 = LS('n05');
const T_JAW = WT('n05', 'and', 0);
const N06 = LS('n06');
const T_LINES = WT('n06', 'everyone');
const T_IF6 = WT('n06', 'if');
const N07 = LS('n07');
const N08 = LS('n08');
const Z01 = LS('z01');
const T01 = LS('t01');
const N09 = LS('n09');
const T_SICK = WT('n09', 'i', 0);
const N10 = LS('n10');
const T_WHO = WT('n10', 'but');
const N11 = LS('n11');
const T_HID11 = WT('n11', 'she');
const N12 = LS('n12');
const T_MISSED = WT('n12', 'i');
const B01 = LS('b01');
const N13 = LS('n13');
const T_DANIELS = WT('n13', 'daniels');
const N14 = LS('n14');
const T_FOUND = WT('n14', 'she');
const Z02 = LS('z02');
const T02 = LS('t02');
const N15 = LS('n15');
const T_SLEPT = WT('n15', 'that');
const N16 = LS('n16');
const N17 = LS('n17');
const N18 = LS('n18');
const N19 = LS('n19');
const T_FULL = WT('n19', 'i', 6);
const N20 = LS('n20');
const T_CAMERA20 = WT('n20', 'a', 5);
const N21 = LS('n21');
const N22 = LS('n22');
const T_TOBIUP = WT('n22', 'then');
const N23 = LS('n23');
const T03 = LS('t03');
const T04 = LS('t04');
const N24 = LS('n24');
const N25 = LS('n25');
const N26_ = LS('n26');
const T_BLACK = N26_ - 1.6;
const N26 = LS('n26');
const N27 = LS('n27');
const T_HANDS = WT('n27', 'i', 6);
const N28 = LS('n28');
const N29 = LS('n29');
const N30 = LS('n30');
const T_SHOES = WT('n30', 'she', 4);
const N31 = LS('n31');
const Z03 = LS('z03');
const N32 = LS('n32');
const T_END_BLACK = LE('n32') + 0.25;

// ---------------------------------------------------------------- poses
const HOLD_UP = P({rh: [0.35, 1.45, -0.75], hw: [0, 1, 0], head: [d(6), 0, 0], la: [d(14), 0, d(-6)]});
const FILM2 = P({rh: [0.2, 1.4, -0.9], lh: [-0.2, 1.4, -0.9], hw: [1, 1, 0], head: [d(-4), 0, 0]});
const CRY = P({lh: [-0.15, 1.65, -0.35], rh: [0.15, 1.65, -0.35], hw: [1, 1, 0], head: [d(-24), 0, 0], torso: [d(-8), 0, 0]});
const PLACE = P({rh: [0.3, 0.9, -1.2], hw: [0, 1, 0], head: [d(-14), 0, 0], waist: [d(-10), 0, 0]});
const TYPE = P(SIT({rh: [0.25, 0.75, -1.4], lh: [-0.25, 0.75, -1.4], hw: [1, 1, 0], head: [d(-8), 0, 0]}));
const ANGRY = P({...HANDS_HIPS, head: [d(-6), 0, d(6)], torso: [d(-6), 0, 0]});
const POINT_DOWN = P({ra: [d(60), d(10), d(-6)], re: [d(10), 0, 0], head: [d(-10), 0, 0]});
const PALMS = P({lh: [-0.25, 0.7, -0.75], rh: [0.25, 0.7, -0.75], hw: [1, 1, 0], head: [d(-38), 0, 0]});
const YAWN = P({la: [d(160), 0, d(-30)], ra: [d(160), 0, d(30)], head: [d(18), 0, 0], torso: [d(-4), 0, 0]});
const BEAST = P({waist: [d(-18), 0, 0], head: [d(-12), 0, 0], la: [d(40), 0, d(-30)], ra: [d(40), 0, d(30)], le: [d(60), 0, 0], re: [d(60), 0, 0], lk: [d(-10), 0, 0], rk: [d(-10), 0, 0]});
const BEAST2 = P({...BEAST, la: [d(80), 0, d(-40)], ra: [d(80), 0, d(40)], head: [d(-20), d(10), 0]});
const RISE = P({ll: [d(80), 0, d(-4)], rl: [d(80), 0, d(4)], lk: [d(-90), 0, 0], rk: [d(-90), 0, 0], rootY: -1.1, waist: [d(-40), 0, 0], head: [d(-20), 0, 0], la: [d(50), 0, d(-20)], ra: [d(50), 0, d(20)]});

const AV = ['mia', 'theo', 'tess', 'ben', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5', 'nora', 'remy', 'skye', 'dex', 'red', 'footy', 'leo_shirt', 'jax', 'lily'];
const FS_OF = (av: string) => (['mia', 'tess', 'nora', 'zoe', 'skye', 'lily', 'dex', 'footy'].includes(av) ? 'girl' : 'crowd');
const LEO = {avatar: 'kai', fs: 'leo'};
const TOBI = {avatar: 'milo', fs: 'max'};
const ZARA = {avatar: 'zoe', fs: 'zoe'};
const muddy = () => <mesh position={[0, -0.15, 0]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#3a2614" roughness={1} /></mesh>;

// ================================================================ CLASS (n01 day, n02 night + next day, n14, Monday n29-n32)
ROOM_BOX.class = [[-CLS.w / 2 + 0.3, 0.35, -CLS.d / 2 + 0.3], [CLS.w / 2 - 0.3, CLS.h - 0.3, CLS.d / 2 - 0.3]];
const seat = (i: number): V3 => [DESK_POS[i][0], 0, DESK_POS[i][2] + 0.62];
const SIGN_DESK = 8; // the desk with the scratched words
const MARCUS = 9; // Marcus' desk
const GIRL_DESK = 3; // the girl from the bathroom (n14)
const LEO_SEAT = 14;
const ZARA_SEAT = 15;
const TOBI_SEAT = 13;
const DAY1: [number, number][] = [[N01 - 0.05, N02 - 0.05]];
const NEXTDAY: [number, number][] = [[T_NEXT - 0.05, N03 - 0.05]];
const N14V: [number, number][] = [[N14 - 0.05, Z02 - 0.05]];
const MONDAY: [number, number][] = [[N29 - 0.05, END + 1]];
DESK_POS.forEach((_, i) => {
	if ([LEO_SEAT, ZARA_SEAT, TOBI_SEAT].includes(i)) return;
	const av = AV[(i * 7 + 1) % AV.length];
	const p = seat(i);
	const vis: [number, number][] = [...DAY1, ...(i === MARCUS ? [] : NEXTDAY), ...(i === GIRL_DESK ? [] : N14V), ...MONDAY];
	reg('class', `kid${i}`, {
		avatar: av, fs: FS_OF(av), start: p, yaw0: PI, vis,
		turns: [tn(T_NEXT + hash(i), PI + (i % 3 === 0 ? 0.8 : 0)), tn(N29 + 0.2, PI + (hash(i) - 0.5) * 0.4)],
		keys: [k(0, SIT({head: [d(-10), 0, 0]})), k(T_NEXT + 0.3, SIT({head: [d(-4), d(i % 2 ? 30 : -30), 0]})), k(N14, SIT({head: [d(-6), d(-40), 0]})), k(N29, SIT({head: [d(-16), 0, 0]}))],
		faces: [f(0, 'neutral'), f(T_NEXT, 'worried'), f(N14, 'worried'), f(N29, 'worried')],
		ground: true,
	});
});
reg('class', 'marcus', {avatar: 'jax', fs: 'crowd', start: [0.5, 0, -3.5], yaw0: PI - 0.3, vis: [[N02 - 0.05, T_NEXT - 0.05]], keys: [k(0, HOLD_UP), ...shakes(N02 + 0.5, T_PHOTO, HOLD_UP, P({...HOLD_UP, head: [d(10), d(10), 0]}), 0.3)], faces: [f(0, 'sus'), f(T_PHOTO, 'shock')], rHand: () => <PhoneProp lit />});
reg('class', 'teacher', {avatar: 'gary', fs: 'crowd', start: [1.6, 0, -CLS.d / 2 + 1.3], yaw0: 0, vis: [...DAY1, ...MONDAY], keys: [k(0, POINT), k(N01 + 2, 'idle')], faces: [f(0, 'neutral')]}, 'stand');
// Monday: Leo sits; Zara sits next to him; looks at his shoes; the phone under the desk
reg('class', 'leoMon', {
	...LEO, start: [seat(LEO_SEAT)[0], 0, seat(LEO_SEAT)[2] + 3], yaw0: PI, vis: MONDAY,
	moves: [mv(N29 + 0.1, N29 + 1.8, seat(LEO_SEAT))],
	turns: [tn(N29 + 1.85, PI), tn(Z03, PI - 0.5), tn(N32 - 0.3, PI - 0.15)],
	keys: [k(0, 'idle'), k(N29 + 1.9, SIT({head: [d(-6), 0, 0]}), 'pop'), k(Z03, SIT({head: [d(-4), d(-30), 0]})), k(N32 - 0.3, SIT({head: [d(4), 0, 0], la: [d(40), 0, d(-6)], ra: [d(40), 0, d(6)]}))],
	faces: [f(0, 'neutral'), f(N30, 'neutral'), f(Z03, 'worried'), f(N32, 'curl'), f(N32 + 0.9, 'sg1')],
	ground: true,
});
reg('class', 'zaraMon', {
	...ZARA, start: [seat(ZARA_SEAT)[0] + 2.5, 0, seat(ZARA_SEAT)[2] + 2], yaw0: PI, vis: [[N30 - 0.05, END + 1]], talk: ['z03'],
	moves: [mv(N30, N30 + 1.6, seat(ZARA_SEAT))],
	turns: [tn(N30 + 1.65, PI), tn(T_SHOES, PI + 0.7), tn(Z03 - 0.2, PI + 0.6)],
	keys: [k(0, 'idle'), k(N30 + 1.7, SIT({head: [d(-10), 0, 0]}), 'pop'), k(T_SHOES, SIT({head: [d(-40), d(10), 0]})), k(N31, SIT({rh: [0.3, 0.45, -0.7], hw: [0, 1, 0], head: [d(-30), 0, 0]})), k(Z03 - 0.2, SIT({rh: [-0.1, 0.95, -0.8], hw: [0, 1, 0], head: [d(10), d(10), 0]}), 'pop')],
	faces: [f(0, 'teary'), f(T_SHOES, 'sus'), f(Z03, 'worried')],
	rHand: (t) => (t > N31 ? <PhoneProp lit /> : null),
	ground: true,
});

// ================================================================ HALL: whispering group (n03); the photo wall (n06-n07); Zara hides cameras (n09);
// Brick (b01-n13); Zara crying (z02-t02)
ROOM_BOX.hall = [[-HALL.w / 2 + 0.3, 0.35, -HALL.d / 2 + 0.35], [HALL.w / 2 - 0.3, HALL.h - 0.3, HALL.d / 2 - 0.3]];
const WHISP: [number, number][] = [[N03 - 0.05, N04 - 0.05]];
const GROUP: V3 = [-2, 0, 0.6];
[0, 1, 2, 3, 4].forEach((i) => {
	const a = (i / 5) * PI * 2;
	const p: V3 = [GROUP[0] + Math.sin(a) * 1.25, 0, GROUP[2] + Math.cos(a) * 1.25];
	const av = ['bk2', 'tess', 'remy', 'lily', 'bk4'][i];
	reg('hall', `wh${i}`, {avatar: av, fs: FS_OF(av), size: 1.08, start: p, yaw0: yawTo(p, GROUP), vis: WHISP, keys: [k(0, i % 2 ? WHISPER : P({head: [d(-10), 0, d(8)]})), k(N03 + 3 + i * 0.4, i % 2 ? 'idle' : WHISPER)], faces: [f(0, 'sus'), f(WT('n03', 'its'), 'terror')]});
});
const PHOTO_V: [number, number][] = [[N06 - 0.05, N08 - 0.05]];
const PHOTO_X = [-3.4, -2.1, -0.8];
// photo day (n06): the class lines up on two real benches, a photographer with a real camera on a tripod; flash on "say cheese"
const T_CHEESE = WT('n06', 'cheese');
const PD_V: [number, number][] = [[N06 - 0.05, T_IF6 + 0.9]];
const PD_FRONT = (i: number): V3 => [4.2 + i * 0.66, 0, -1.6];
const PD_BACK = (i: number): V3 => [3.95 + i * 0.66, 0.45, -2.6];
const PHOTOG: V3 = [4.3, 0, 1.6];
for (let i = 0; i < 11; i++) {
	const front = i < 5;
	const to = front ? PD_FRONT(i) : PD_BACK(i - 5);
	const from: V3 = [to[0] + (hash(i + 40) - 0.5) * 3, 0, to[2] + 1.6 + hash(i + 50) * 1.2];
	const av = AV[(i * 5 + 2) % AV.length];
	const arrive = T_LINES + 0.2 + hash(i + 60) * 0.5;
	reg('hall', `pd${i}`, {
		avatar: av, fs: FS_OF(av), start: from, yaw0: yawTo(from, to), vis: PD_V,
		moves: [mv(N06 + 0.2 + hash(i) * 0.6, arrive, to)],
		turns: [tn(arrive + 0.05, 0)],
		keys: [k(0, 'idle'), k(arrive + 0.1, P({head: [d(4), 0, 0]}), 'pop'), k(T_CHEESE - 0.3, front ? P({head: [d(6), 0, 0], la: [d(20), 0, d(-6)]}) : P({head: [d(8), 0, d(4)]}))],
		faces: [f(0, 'neutral'), f(T_CHEESE - 0.25, 'happy')],
	});
}
reg('hall', 'photog', {
	avatar: 'fogg', fs: 'crowd', start: PHOTOG, yaw0: PI, vis: PD_V, talk: [],
	keys: [k(0, P({ra: [d(80), 0, d(-10)], re: [d(20), 0, 0], head: [d(4), 0, 0]})), k(T_LINES, P({ra: [d(120), 0, d(-20)], re: [d(10), 0, 0], head: [d(6), 0, 0]}), 'pop'), k(T_CHEESE - 0.6, P({rh: [0.15, 1.45, -0.5], lh: [-0.15, 1.45, -0.5], hw: [1, 1, 0], head: [d(-6), 0, 0]}), 'pop')],
	faces: [f(0, 'smile'), f(T_CHEESE - 0.6, 'happy')],
	rHand: (t) => (t > T_CHEESE - 0.7 ? <group scale={0.18}><G id="Camera_01" p={[0.6, -0.4, -0.4]} yaw={PI} /></group> : null),
});
reg('hall', 'leoPh', {
	...LEO, start: [1.6, 0, 0.6], yaw0: -PI / 2, vis: [[N07 - 0.05, N08 - 0.05]],
	moves: [mv(N07 - 0.2, N07 + 1.6, [-2.1, 0, -2.0])],
	turns: [tn(N07 + 1.65, PI), tn(N07 + 3.4, 0.7)],
	keys: [k(0, 'idle'), k(N07 + 1.5, POINT, 'pop'), k(N07 + 3.5, HANDS_HIPS), k(WT('n07', 'second'), P({head: [d(-10), 0, d(10)]})), k(WT('n07', 'third'), P({...HANDS_HIPS, head: [d(6), 0, d(-10)]}))],
	faces: [f(0, 'neutral'), f(N07, 'think'), f(WT('n07', 'second'), 'worried'), f(WT('n07', 'third'), 'smile')],
});
const HIDE_V: [number, number][] = [[N09 - 0.05, T_SICK - 0.05]];
reg('hall', 'zaraHide', {
	...ZARA, start: [8, 0, 1.6], yaw0: -PI / 2, vis: HIDE_V,
	moves: [mv(N09 + 0.1, N09 + 1.3, [4, 0, -2.4]), mv(N09 + 2.0, N09 + 3.2, [-1, 0, -2.4])],
	turns: [tn(N09 + 1.35, PI), tn(N09 + 3.25, PI)],
	keys: [k(0, 'idle'), k(N09 + 1.4, PLACE, 'pop'), k(N09 + 1.9, 'idle'), k(N09 + 3.3, PLACE, 'pop')],
	faces: [f(0, 'sus')],
});
// Leo sick in bed (n09 "I got sick that whole week") is in Tobi's room set? no: his own room -> uses 'parlour' (home)
const BRICK_V: [number, number][] = [[B01 - 0.05, N14 - 0.05]];
const BRICK_P: V3 = [1.2, 0, -0.6];
reg('hall', 'brick', {avatar: 'red', fs: 'crowd', size: 1.15, start: BRICK_P, yaw0: yawTo(BRICK_P, [-0.4, 0, 0.4]), vis: BRICK_V, talk: ['b01'], keys: [k(0, ANGRY), k(B01 + 0.9, P({ra: [d(90), 0, d(-10)], head: [d(4), 0, 0]}), 'pop'), k(B01 + 2.0, ANGRY)], faces: [f(0, 'sus')]}, 'stand');
reg('hall', 'leoB', {...LEO, start: [-0.4, 0, 0.4], yaw0: yawTo([-0.4, 0, 0.4], BRICK_P), vis: BRICK_V, turns: [tn(T_DANIELS, -PI / 2 - 0.3)], keys: [k(0, 'idle'), k(N13 + 3, P({head: [d(-6), 0, d(10)]}))], faces: [f(0, 'neutral'), f(T_DANIELS, 'think')]}, 'stand');
reg('hall', 'tobiB', {...TOBI, start: [-1.3, 0, -0.5], yaw0: yawTo([-1.3, 0, -0.5], BRICK_P), vis: BRICK_V, keys: [k(0, P({la: [d(20), 0, d(-10)], head: [d(4), 0, 0]}))], faces: [f(0, 'sus')]}, 'stand');
reg('hall', 'daniels', {avatar: 'gary', fs: 'crowd', size: 1.12, start: [-10, 0, 1.8], yaw0: PI / 2, vis: [[N13 - 0.05, N14 - 0.05]], moves: [mv(N13, N14, [-4, 0, 1.8])], faces: [f(0, 'neutral')]});
const CRY_V: [number, number][] = [[Z02 - 0.05, N15 - 0.05]];
const ZC: V3 = [-0.4, 0, 0.9];
const TC: V3 = [1.0, 0, 1.6];
const T_FAULT = WT('z02', 'my');
const T_THERE = WT('z02', 'put');
reg('hall', 'zaraCry', {
	...ZARA, start: ZC, yaw0: yawTo(ZC, TC), vis: CRY_V, talk: ['z02'],
	keys: [k(0, P({head: [d(-12), 0, 0], la: [d(14), 0, d(-4)], ra: [d(14), 0, d(4)]})), k(T_FAULT - 0.1, P({rh: [0.05, 0.95, 0.2], hw: [0, 1, 0], head: [d(-12), 0, 0]}), 'pop'), k(T_THERE, P({ra: [d(70), d(-30), d(-10)], re: [d(15), 0, 0], head: [d(-8), d(-20), 0]}), 'pop'), k(T02, CRY)],
	faces: [f(0, 'sad')],
});
reg('hall', 'tobiCry', {
	...TOBI, start: TC, yaw0: yawTo(TC, ZC), vis: CRY_V, talk: ['t02'],
	keys: [k(0, P({head: [d(-10), 0, 0]})), k(T02, P({lh: [-0.3, 1.1, -0.6], rh: [0.3, 1.1, -0.6], hw: [1, 1, 0], head: [d(-2), 0, 0]}), 'pop'), k(T02 + 1.0, P({la: [d(50), 0, d(-20)], ra: [d(50), 0, d(20)], le: [d(40), 0, 0], re: [d(40), 0, 0], head: [d(-6), d(10), 0]}), 'pop')],
	faces: [f(0, 'worried'), f(T02, 'sus'), f(T02 + 1.0, 'worried')],
});
// kids walking past in the hall scenes
[[-10, 1.9, 1], [9, -1.8, -1], [-6, -2.0, 1]].forEach(([x, z, dir], i) => {
	const av = AV[(i * 5 + 3) % AV.length];
	reg('hall', `walk${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: dir > 0 ? PI / 2 : -PI / 2, vis: BRICK_V, moves: [mv(B01, N14, [x + dir * 6, 0, z])], faces: [f(0, 'neutral')]});
});

// ================================================================ HOME (parlour, morning): Mom at the sink, Leo at the table; Leo sick (n09)
ROOM_BOX.parlour = [[-PAR.w / 2 + 0.3, 0.35, -PAR.d / 2 + 0.3], [PAR.w / 2 - 0.3, PAR.h - 0.3, PAR.d / 2 - 0.3]];
const HOME_V: [number, number][] = [[N04 - 0.05, N06 - 0.05], [T_SICK - 0.05, N10 - 0.05]];
const MOM_P: V3 = [K.STOVE[0], 0, K.STOVE[2] + 0.75];
const LEO_T: V3 = K.LEO_CHAIR;
const LEO_IN: V3 = [K.DOOR[0], 0, K.DOOR[2] - 0.6];
const LEO_STOP: V3 = [0.5, 0, 1.0];
const T_WIPE = WT('m01', 'wipe');
const T_TRACK = WT('m01', 'tracking');
const T_EAT = WT('m01', 'eat');
const T_NEVER = WT('n05', 'never');
const T_GRIND = WT('n05', 'mom');
const STIR = P({rh: [0.25, 0.95, -0.55], hw: [0, 1, 0], lh: [-0.3, 0.9, -0.5], head: [d(-22), 0, 0]});
const STIR2 = P({rh: [0.1, 0.95, -0.6], hw: [0, 1, 0], lh: [-0.3, 0.9, -0.5], head: [d(-22), 0, 0]});
reg('parlour', 'mom', {
	avatar: 'mom', fs: 'mom', start: MOM_P, yaw0: PI, vis: HOME_V, talk: ['m01'],
	turns: [tn(M01 - 0.15, yawTo(MOM_P, LEO_STOP)), tn(T_EAT + 0.2, yawTo(MOM_P, LEO_T)), tn(LE('n05') - 1.2, PI)],
	keys: [
		...shakes(N04 - 0.05, M01 - 0.2, STIR, STIR2, 0.35),
		k(M01 - 0.1, HANDS_HIPS, 'pop'),
		k(T_WIPE, POINT_DOWN, 'pop'),
		k(T_TRACK, P({ra: [d(55), d(-25), d(-6)], re: [d(10), 0, 0], head: [d(-14), d(-15), 0]}), 'pop'),
		k(T_EAT, P({ra: [d(75), d(10), 0], re: [d(15), 0, 0], head: [d(-4), 0, 0]}), 'pop'),
		k(T_EAT + 1.2, HANDS_HIPS),
		k(T_GRIND, P({...HANDS_HIPS, head: [d(-4), d(18), 0]}), 'pop'), k(T_GRIND + 0.35, P({...HANDS_HIPS, head: [d(-4), d(-18), 0]})), k(T_GRIND + 0.7, P({...HANDS_HIPS, head: [d(-4), d(14), 0]})), k(T_GRIND + 1.05, HANDS_HIPS),
		...shakes(LE('n05') - 1.0, N06, STIR, STIR2, 0.35),
		k(T_SICK, STIR),
	],
	rHand: (t) => (t < M01 - 0.15 || t > LE('n05') - 1.0 ? <G id="wooden_spoon" p={[0, -0.05, 0]} yaw={0} /> : null),
	faces: [f(0, 'smile'), f(M01 - 0.1, 'sus'), f(T_EAT, 'worried'), f(T_GRIND, 'sus'), f(LE('n05') - 1.0, 'smile')],
});
reg('parlour', 'leoHome', {
	...LEO, start: LEO_IN, yaw0: PI, vis: [[N04 - 0.05, N06 - 0.05]],
	moves: [mv(N04 + 0.2, N04 + 1.9, LEO_STOP), mv(T_EAT + 0.3, T_EAT + 1.2, [LEO_T[0], 0, LEO_T[2] + 0.35]), mv(T_EAT + 1.25, T_EAT + 1.45, LEO_T)],
	turns: [tn(N04 + 1.95, yawTo(LEO_STOP, MOM_P)), tn(T_EAT + 1.5, PI)],
	keys: [
		k(0, 'idle'),
		k(T_WIPE + 0.15, P({...LOOK_DOWN, head: [d(-40), 0, 0]}), 'pop'),
		k(T_TRACK + 0.2, P({head: [d(-20), d(30), 0]})),
		k(T_EAT, 'idle', 'pop'),
		k(T_EAT + 1.5, SIT({head: [d(-4), 0, 0]}), 'pop'),
		k(T_NEVER, SIT({rh: [0.25, 0.8, -0.75], hw: [0, 1, 0], head: [d(-8), 0, 0]}), 'pop'),
		k(T_NEVER + 0.6, SIT({rh: [0.25, 0.8, -0.45], hw: [0, 1, 0], head: [d(-10), d(-20), 0]})),
		k(T_JAW, SIT({rh: [0.22, 1.35, -0.3], hw: [0, 1, 0], head: [d(-4), 0, d(-12)]}), 'pop'),
		k(T_GRIND, SIT({rh: [0.22, 1.35, -0.3], hw: [0, 1, 0], head: [d(-4), d(25), d(-8)]})),
	],
	faces: [f(0, 'neutral'), f(T_WIPE, 'worried'), f(T_EAT, 'neutral'), f(T_NEVER, 'sus'), f(T_JAW, 'worried')],
	ground: true,
});
reg('parlour', 'leoSick', {...LEO, start: [K.SOFA[0] + 0.05, 0.42, K.SOFA[2] - 0.6], yaw0: 0, vis: [[T_SICK - 0.05, N10 - 0.05]], keys: [k(0, LIE({head: [d(10), d(30), 0]}))], faces: [f(0, 'worried')]});

// ================================================================ LUNCH (library tables as the canteen): the plan
ROOM_BOX.library = [[-LIB.w / 2 + 0.3, 0.35, -LIB.d / 2 + 0.3], [LIB.w / 2 - 0.3, LIB.h - 0.3, LIB.d / 2 - 0.3]];
const LUNCH_V: [number, number][] = [[N08 - 0.05, N09 - 0.05]];
const TBL: V3 = [-3.5, 0, 2.6];
reg('library', 'zaraL', {...ZARA, start: [TBL[0] - 0.5, 0, TBL[2] + 0.75], yaw0: PI, vis: LUNCH_V, talk: ['z01'], keys: [k(0, SIT(WHISPER)), k(Z01, SIT({ra: [d(80), 0, d(-30)], re: [d(40), 0, 0], head: [d(4), 0, 0]}), 'pop'), k(Z01 + 2.2, SIT({la: [d(80), 0, d(30)], le: [d(40), 0, 0]}), 'pop')], faces: [f(0, 'sus'), f(Z01, 'think')], ground: true});
reg('library', 'tobiL', {...TOBI, start: [TBL[0] + 0.5, 0, TBL[2] + 0.75], yaw0: PI, vis: LUNCH_V, talk: ['t01'], keys: [k(0, SIT({head: [d(-6), d(-20), 0]})), k(WT('z01', 'then'), SIT({head: [d(-4), d(10), 0]})), k(T01, SIT({ra: [d(100), 0, d(-20)], re: [d(20), 0, 0], head: [d(6), 0, 0]}), 'pop')], faces: [f(0, 'sus'), f(T01, 'smile')], ground: true});
reg('library', 'leoL', {...LEO, start: [TBL[0], 0, TBL[2] - 0.75], yaw0: 0, vis: LUNCH_V, keys: [k(0, SIT({head: [d(-6), 0, 0]}))], faces: [f(0, 'neutral'), f(T01, 'smile')], ground: true});
const LUNCH_KIDS: [number, number, number][] = [[2.2, 1.85, 0], [3.0, 1.85, 0], [3.8, 1.85, 0], [2.6, 3.35, PI], [3.4, 3.35, PI], [-4.2, -0.85, PI], [-2.8, -2.35, 0], [3.2, -0.85, PI]];
LUNCH_KIDS.forEach(([x, z, yaw], i) => {
	const av = AV[(i * 3 + 2) % AV.length];
	reg('library', `lk${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: yaw, vis: LUNCH_V, keys: [k(0, SIT({head: [d(-14), d(i % 2 ? 20 : -20), 0]})), k(N08 + 1 + hash(i) * 2, SIT({ra: [d(60), 0, d(-6)], re: [d(70), 0, 0], head: [d(-20), 0, 0]})), k(N08 + 3 + hash(i) * 2, SIT({head: [d(-6), d(i % 2 ? -25 : 25), 0]}))], faces: [f(0, i % 3 ? 'smile' : 'happy')], ground: true});
});

// ================================================================ TOBI'S ROOM: watching footage (n10); Friday night (n15-n16); morning (n17-n21, n26-n28);
// the night-vision footage (n22-n25)
ROOM_BOX.tobiroom = [[-BED.w / 2 + 0.3, 0.35, -BED.d / 2 + 0.3], [BED.w / 2 - 0.3, BED.h - 0.3, BED.d / 2 - 0.3]];
const DESK: V3 = [TR.T_CHAIR[0], 0, TR.T_CHAIR[2] - 0.6];
const LAPTOP: V3 = TR.T_LAPTOP;
const SHELF_RED: V3 = TR.T_CAM;
const BAG: V3 = TR.T_BAG; // Leo's sleeping bag on the floor
const TOBI_BED: V3 = [TR.T_BED[0], 0, TR.T_BED[2] + 0.2];
const N10V: [number, number][] = [[N10 - 0.05, N11 - 0.05]];
reg('tobiroom', 'tobiW', {...TOBI, start: [DESK[0], 0, DESK[2] + 0.6], yaw0: PI, vis: N10V, keys: [k(0, TYPE)], faces: [f(0, 'sus'), f(T_WHO, 'think')], ground: true});
reg('tobiroom', 'zaraW', {...ZARA, start: [DESK[0] + 0.65, 0, DESK[2] + 0.85], yaw0: PI + 0.5, vis: N10V, keys: [k(0, P({waist: [d(-12), 0, 0], head: [d(-18), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]})), k(T_WHO, P({...HANDS_HIPS, head: [d(-10), d(-30), 0]}))], faces: [f(0, 'sus'), f(T_WHO, 'think')]}, 'stand');
const FRI: [number, number][] = [[N15 - 0.05, N17 - 0.05]];
reg('tobiroom', 'tobiF', {...TOBI, start: [DESK[0], 0, DESK[2] + 0.6], yaw0: PI, vis: FRI, keys: [k(0, TYPE)], faces: [f(0, 'sus'), f(N16, 'think')], ground: true});
reg('tobiroom', 'leoF', {
	...LEO, start: [BAG[0], 0, BAG[2] + 0.4], yaw0: yawTo([BAG[0], 0, BAG[2]], LAPTOP), vis: FRI,
	keys: [k(0, SIT({head: [d(-14), 0, 0], rootY: -2.05})), k(N16 - 0.4, P({...YAWN, ...SIT({rootY: -2.05})}), 'pop'), k(N16 + 1.0, LIE(), 'pop')],
	faces: [f(0, 'smile'), f(N16 - 0.4, 'sleep'), f(N16 + 1.0, 'sleep')],
	ground: true,
});
const MORN: [number, number][] = [[N17 - 0.05, N22 - 0.05], [N26_, N29 - 0.05]];
reg('tobiroom', 'leoM', {
	...LEO, start: [BAG[0], 0, BAG[2]], yaw0: PI / 2, vis: MORN,
	moves: [mv(N18 - 0.1, N18 + 0.9, [0.2, 0, -0.6]), mv(N20 + 0.8, N20 + 2.2, [-2.5, 0, 0.75]), mv(N21, N21 + 1.2, [DESK[0], 0, DESK[2] + 0.6])],
	turns: [tn(N18 + 0.95, yawTo([0.2, 0, -0.6], TOBI_BED)), tn(N20 + 0.3, yawTo([0.2, 0, -0.6], [SHELF_RED[0], 0, SHELF_RED[2]])), tn(N20 + 2.25, -PI / 2), tn(N21 + 1.25, PI)],
	keys: [
		k(0, LIE()), k(N17 + 0.6, RISE, 'pop'), k(N17 + 1.4, PALMS, 'pop'), k(WT('n17', 'my', 5), P({...PALMS, rh: [0.25, 1.35, -0.35], hw: [0, 1, 0]})), k(N18 - 0.15, 'idle'), k(N18 + 1.0, LOOK_DOWN, 'pop'),
		k(N19, P({head: [d(4), 0, 0]})), k(T_FULL, P({lh: [-0.1, 0.6, -0.55], rh: [0.1, 0.6, -0.55], hw: [1, 1, 0], head: [d(6), 0, 0]})), k(N20 + 0.3, POINT, 'pop'), k(N20 + 2.3, LOOK_UP), k(N21 + 1.3, TYPE, 'pop'),
		k(N26_, TYPE), k(N26 + 0.4, P(SIT({head: [d(-6), 0, 0]}))), k(T_HANDS, P(SIT({lh: [-0.2, 0.5, -0.7], rh: [0.2, 0.5, -0.7], hw: [1, 1, 0], head: [d(-40), 0, 0]}))), k(N28, TYPE, 'pop'),
	],
	faces: [f(0, 'sleep'), f(N17 + 0.6, 'neutral'), f(N17 + 1.4, 'sus'), f(N18 + 0.9, 'shock'), f(N19, 'neutral'), f(T_FULL, 'sg1'), f(N20, 'sus'), f(T_CAMERA20, 'shock'), f(N21, 'worried'), f(N26_, 'terror'), f(N27, 'worried'), f(N28, 'neutral')],
	lHand: (t) => (t < N21 ? muddy() : null),
	rHand: (t) => (t < N21 ? muddy() : null),
	ground: true,
});
// the footage: 3 a.m.
const FOOT: [number, number] = [N22 - 0.05, T_BLACK];
const T_CHANGE = N25 - 0.2;
reg('tobiroom', 'leoSleep', {
	...LEO, start: [BAG[0], 0, BAG[2]], yaw0: PI / 2, vis: [[FOOT[0], T_CHANGE]],
	keys: [k(0, LIE())],
	faces: [f(0, 'sleep'), f(N24, 'sg0'), f(N24 + 0.5, 'sg1'), f(N24 + 1.0, 'sg2'), f(N24 + 1.6, 'sg3'), f(N24 + 2.2, 'sg4'), f(N24 + 2.8, 'sg5')],
	ground: true,
});
// the beast stands up and grows: three sizes swap (taller, thinner); veins all over; the smile still widening
[[1.15, 0.86, 0, 0.6], [1.35, 0.74, 0.6, 1.2], [1.6, 0.62, 1.2, 9]].forEach(([size, slim, a0, a1], i) => {
	reg('tobiroom', `beast${i}`, {
		avatar: 'leo_beast', fs: 'leo', size, slim, start: [BAG[0], 0, BAG[2]], yaw0: yawTo([BAG[0], 0, BAG[2]], [2.4, 0, 0.4]), vis: [[T_CHANGE + a0, Math.min(T_CHANGE + a1, T_BLACK)]],
		keys: [k(0, i === 0 ? RISE : BEAST), k(T_CHANGE + 0.6, BEAST), k(T_CHANGE + 1.6, BEAST2, 'pop')],
		faces: [f(0, 'mg0'), f(T_CHANGE + 0.5, 'mg1'), f(T_CHANGE + 1.0, 'mg2'), f(T_CHANGE + 1.4, 'mg3'), f(T_CHANGE + 1.8, 'beast')],
	});
});
const TOBI_NIGHT: V3 = [TOBI_BED[0] + 0.7, 0, TOBI_BED[2] + 0.4];
const TOBI_AT: V3 = [BAG[0] + 1.4, 0, BAG[2] - 0.2];
reg('tobiroom', 'tobiN', {
	...TOBI, start: TOBI_NIGHT, yaw0: PI / 2, vis: [FOOT], talk: ['t03', 't04'],
	moves: [mv(N23, N23 + 1.6, TOBI_AT)],
	turns: [tn(N23 + 1.65, yawTo(TOBI_AT, BAG))],
	keys: [k(0, 'idle'), ...shakes(N23 + 0.1, T04, P({...FILM2, lk: [d(-6), 0, 0]}), P({...FILM2, rk: [d(-6), 0, 0]}), 0.12), k(T04, P({...FILM2, head: [d(-14), 0, 0]})), k(N25, SCARED, 'pop')],
	faces: [f(0, 'worried'), f(T03, 'teary'), f(T04, 'worried'), f(N24 + 1.6, 'shock'), f(N25, 'terror')],
	rHand: () => <PhoneProp lit />,
});

// ================================================================ CINEMA: the class watching Night Runner 3; Leo's seat empty
const CIN = {w: 14, d: 14, h: 6};
ROOM_BOX.cinema = [[-CIN.w / 2 + 0.3, 0.35, -CIN.d / 2 + 0.5], [CIN.w / 2 - 0.3, CIN.h - 0.3, CIN.d / 2 - 0.3]];
const ROW_Z = (r: number) => -1.5 + r * 1.6;
const ROW_Y = (r: number) => r * 0.38;
const CIN_V: [number, number][] = [[N11 - 0.05, B01 - 0.05]];
const LEO_CIN = {r: 2, c: 4};
for (let r = 0; r < 4; r++)
	for (let c = 0; c < 8; c++) {
		if (r === LEO_CIN.r && c === LEO_CIN.c) continue;
		if (r === 3 && c >= 5) continue; // keep the popcorn-line view clear
		if ((r * 8 + c) % 5 === 3) continue;
		const i = r * 8 + c;
		const av = AV[(i * 5 + r) % AV.length];
		const p: V3 = [-4.9 + c * 1.4, ROW_Y(r), ROW_Z(r)];
		reg('cinema', `cs${i}`, {avatar: av, fs: FS_OF(av), start: p, yaw0: PI, vis: CIN_V, keys: [k(0, SIT({head: [d(8), 0, 0]})), k(N11 + 3 + hash(i) * 6, SIT({head: [d(8), d(20), 0], ra: [d(50), 0, d(-6)], re: [d(70), 0, 0]})), k(N12 + hash(i) * 3, SIT({head: [d(8), 0, 0]}))], faces: [f(0, i % 3 ? 'shock' : 'neutral')], ground: true});
	}
reg('cinema', 'zaraCin', {...ZARA, start: [-5.8, 0, -4.4], yaw0: PI, vis: [[N11 - 0.05, N12 - 0.05]], moves: [mv(T_HID11 - 0.6, T_HID11 + 0.4, [-1.2, 0, -5.4])], turns: [tn(T_HID11 + 0.45, PI)], keys: [k(0, 'idle'), k(T_HID11 + 0.5, PLACE, 'pop'), k(T_HID11 + 1.6, 'idle')], faces: [f(0, 'sus')]});
const STAND: V3 = [6.55, 0, 5.5];
const LINE = (i: number): V3 => [5.3 - i * 0.8, 0, 5.4];
[0].forEach((i) => {
	const av = AV[(i * 7 + 4) % AV.length];
	reg('cinema', `ln${i}`, {avatar: av, fs: FS_OF(av), start: LINE(i), yaw0: PI / 2, vis: [[T_MISSED - 0.05, B01 - 0.05]], keys: [k(0, 'idle'), k(T_MISSED + 1 + i * 0.7, P({head: [d(-10), d(i % 2 ? 25 : -25), 0]})), k(T_MISSED + 2.2 + i * 0.5, 'idle')], faces: [f(0, 'neutral')]}, 'stand');
});
reg('cinema', 'leoPop', {...LEO, start: LINE(1), yaw0: PI / 2, vis: [[T_MISSED - 0.05, B01 - 0.05]], keys: [k(0, P({head: [d(-6), d(-20), 0]})), k(T_MISSED + 1.6, P({...HANDS_HIPS, head: [d(14), 0, d(10)]}), 'pop'), k(T_MISSED + 3.0, P({head: [d(-4), d(20), 0]}))], faces: [f(0, 'neutral'), f(T_MISSED + 1.6, 'worried')]});

// ================================================================ scene builders
const ClassS: React.FC<{t: number}> = ({t}) => {
	const night = t >= N02 - 0.1 && t < T_NEXT;
	const flash = night && t >= T_PHOTO && t < T_PHOTO + 0.35;
	return (
		<>
			{night ? <RoomLights night focus={[0, 1, -2]} lamp={0.15} h={CLS.h} /> : <TodLights tod={0} focus={[0, 1, 0]} area={9} />}
			{night ? <ambientLight intensity={0.35} color="#4a5aa8" /> : <pointLight position={[0, 3.4, 0]} intensity={5} color="#fff1dc" distance={14} decay={1.3} />}
			{flash && <pointLight position={[0.6, 1.8, -4.3]} intensity={28} color="#ffffff" distance={18} decay={1.2} />}
			<ClassBig t={t} />
			{/* scratched words on the desk */}
			<group position={[DESK_POS[SIGN_DESK][0], 0.79, DESK_POS[SIGN_DESK][2]]} rotation={[-PI / 2, 0, 0]}>
				<Sign p={[0, 0, 0]} w={0.9} h={0.42} txt="NO PHONES. NO CAMERAS." bg="#b08850" fg="#3a2210" font={70} />
			</group>
			<Cast pl="class" t={t} night={night} />
			<Post night={night} sat={night ? 0.05 : 0.2} />
		</>
	);
};
const photoTex = (i: number) => {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 360;
	const g = c.getContext('2d')!;
	const bg = g.createLinearGradient(0, 0, 0, 360);
	bg.addColorStop(0, ['#8aa2c8', '#8fae86', '#c8a07a'][i]);
	bg.addColorStop(1, '#3a3a44');
	g.fillStyle = bg;
	g.fillRect(0, 0, 512, 360);
	const skin = ['#f2c9a0', '#d9a47a', '#a8724a', '#f5d6b8', '#7a4a2a'];
	const shirt = ['#c83a3a', '#3a6ac8', '#e8c23a', '#3aa85a', '#8a3ac8', '#e87a2a', '#ffffff', '#222222'];
	for (let r = 0; r < 3; r++)
		for (let k = 0; k < 9; k++) {
			const x = 40 + k * 54 + (r % 2) * 14;
			const y = 70 + r * 85;
			g.fillStyle = shirt[(k * 3 + r * 5 + i) % shirt.length];
			g.fillRect(x - 18, y + 22, 36, 44);
			g.fillStyle = skin[(k + r * 2 + i) % skin.length];
			g.fillRect(x - 14, y - 6, 28, 28);
			g.fillStyle = '#111';
			g.fillRect(x - 7, y + 3, 4, 4);
			g.fillRect(x + 3, y + 3, 4, 4);
			g.fillRect(x - 6, y + 13, 12, 2);
		}
	g.fillStyle = '#fff';
	g.font = 'bold 26px Montserrat, sans-serif';
	g.textAlign = 'center';
	g.fillText(`CLASS PHOTO ${2023 + i}`, 256, 345);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
const PHOTO_MATS: THREE.Material[] = [];
const ClassPhoto: React.FC<{i: number}> = ({i}) => {
	if (!PHOTO_MATS[i]) PHOTO_MATS[i] = new THREE.MeshStandardMaterial({map: photoTex(i), roughness: 0.5});
	return (
		<mesh position={[0, 0, 0.03]} material={PHOTO_MATS[i]}>
			<planeGeometry args={[1.08, 0.76]} />
		</mesh>
	);
};
/** a real security camera model with a small blinking red light */
export const HiddenCam: React.FC<{p: V3; yaw?: number; t: number; s?: number}> = ({p, yaw = 0, t, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<G id="security_camera_01" p={[0, 0, 0]} yaw={0} />
		{Math.floor(t * 1.5) % 2 === 0 && (
			<mesh position={[0.05, 0.06, 0.11]}>
				<sphereGeometry args={[0.012, 10, 8]} />
				<meshBasicMaterial color="#ff1a1a" toneMapped={false} />
			</mesh>
		)}
		<pointLight position={[0.05, 0.06, 0.14]} intensity={0.25} distance={0.8} color="#ff2020" />
	</group>
);
const Hall: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={HALL.h} />
		<pointLight position={[-6, 3.0, 0]} intensity={3} color="#fff0d8" distance={10} decay={1.3} />
		<pointLight position={[3, 3.0, 0]} intensity={3} color="#fff0d8" distance={10} decay={1.3} />
		<Corridor t={t} />
		{/* the official class photos (Leo in none of them) */}
		{PHOTO_X.map((x, i) => (
			<group key={x} position={[x, 1.7, -HALL.d / 2 + 0.1]}>
				<B p={[0, 0, 0]} s={[1.2, 0.9, 0.05]} m={std('#3a2a1a', 0.6)} />
				<ClassPhoto i={i} />
			</group>
		))}
		{/* photo day: two real benches, the photographer's real camera on its tripod, the flash */}
		{t >= PD_V[0][0] && t < PD_V[0][1] && (
			<>
				<G id="bl_bench" p={[4.85, 0, -2.55]} yaw={0} />
				<G id="bl_bench" p={[6.55, 0, -2.55]} yaw={0} />
				{t >= T_CHEESE && t < T_CHEESE + 0.25 && <pointLight position={[PHOTOG[0], 1.6, PHOTOG[2] - 0.8]} intensity={60} distance={12} color="#ffffff" />}
			</>
		)}
		{/* Zara's hidden cameras: real security cameras with a red light, on top of the lockers + the trophy cabinet */}
		{t >= N09 + 1.6 && <HiddenCam p={[4.0, 2.05, -HALL.d / 2 + 0.35]} yaw={0.3} t={t} />}
		{t >= N09 + 3.5 && <HiddenCam p={[-1.0, 2.05, -HALL.d / 2 + 0.35]} yaw={-0.3} t={t} />}
		<Cast pl="hall" t={t} />
		<Post sat={0.18} />
	</>
);
const Home: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={PAR.h} />
		<pointLight position={[1, 2.8, -1]} color="#fff2dc" intensity={3} distance={10} decay={1.3} />
		<K.Kitchen t={t} />
		<Cast pl="parlour" t={t} />
		<Post sat={0.18} />
	</>
);
const LUNCH_SEATS: Seat[] = [
	{p: [TBL[0] - 0.5, 0, TBL[2] + 0.75], yaw: PI}, {p: [TBL[0] + 0.5, 0, TBL[2] + 0.75], yaw: PI}, {p: [TBL[0], 0, TBL[2] - 0.75], yaw: 0},
	...LUNCH_KIDS.map(([x, z, yaw]) => ({p: [x, 0, z] as V3, yaw})),
];
const Lunch: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, 0]} lamp={1} h={LIB.h} />
		<pointLight position={[-3, 3.6, 2]} intensity={4} color="#fff0d8" distance={14} decay={1.3} />
		<pointLight position={[3, 3.6, 0]} intensity={4} color="#fff0d8" distance={14} decay={1.3} />
		<Canteen seats={LUNCH_SEATS} />
		<Cast pl="library" t={t} />
		<Post sat={0.18} />
	</>
);
const TobiRoom: React.FC<{t: number}> = ({t}) => {
	const footage = t >= N22 - 0.1 && t < N26_;
	const night = footage || (t >= N15 - 0.1 && t < N17);
	const flash = footage && t >= T04 + 0.6 && t < T04 + 0.85;
	const deleted = t >= N28 + 0.4;
	return (
		<>
			<RoomLights night={night} focus={[0, 1, -1]} lamp={night ? 0.3 : 1} h={BED.h} />
			{night ? <ambientLight intensity={footage ? 1.4 : 1.7} color={footage ? '#c8ffc8' : '#8a96d8'} /> : <pointLight position={[2.0, 2.0, -0.6]} color="#fff2dc" intensity={3} distance={9} decay={1.2} />}
			{!footage && night && <pointLight position={[LAPTOP[0], 1.2, LAPTOP[2]]} color="#9ac0ff" intensity={2.5} distance={4} />}
			{flash && <pointLight position={[TOBI_AT[0], 1.6, TOBI_AT[2]]} intensity={50} color="#ffffff" distance={10} />}
			<TR.TobiRoomSet t={t} night={night} torn={t > N17 - 0.1 && !footage} screen={deleted ? 'deleted' : t >= N21 ? 'file' : 'cctv'} mud={!night && t > N17 - 0.1 && !footage} camOn={!deleted} />
			<Cast pl="tobiroom" t={t} night={night} />
			<Post night={night} sat={footage ? -0.9 : night ? 0.08 : 0.16} />
		</>
	);
};
const movieTex = (t: number) => {
	const c = document.createElement('canvas');
	c.width = 640;
	c.height = 294;
	const g = c.getContext('2d')!;
	const sky = g.createLinearGradient(0, 0, 0, 294);
	sky.addColorStop(0, '#0a1430');
	sky.addColorStop(1, '#2a3a6a');
	g.fillStyle = sky;
	g.fillRect(0, 0, 640, 294);
	g.fillStyle = '#f4f0d8';
	g.beginPath();
	g.arc(520, 60, 30, 0, PI * 2);
	g.fill();
	const off = (t * 60) % 640;
	for (let i = 0; i < 14; i++) {
		const x = ((i * 70 - off + 1280) % 840) - 100;
		const h = 90 + ((i * 53) % 90);
		g.fillStyle = '#0c0f1c';
		g.fillRect(x, 294 - h, 62, h);
		g.fillStyle = '#e8c060';
		for (let w = 0; w < 6; w++) if ((i + w) % 3) g.fillRect(x + 8 + (w % 3) * 18, 294 - h + 14 + Math.floor(w / 3) * 24, 8, 10);
	}
	// the runner jumping between roofs
	const ph = t * 6;
	const ry = 150 - Math.abs(Math.sin(ph * 0.5)) * 30;
	g.fillStyle = '#000';
	g.fillRect(300, ry, 16, 30);
	g.fillRect(302, ry - 14, 12, 12);
	g.fillRect(296 + Math.sin(ph) * 8, ry + 30, 6, 20);
	g.fillRect(310 - Math.sin(ph) * 8, ry + 30, 6, 20);
	g.fillStyle = 'rgba(255,255,255,0.85)';
	g.font = 'bold 22px sans-serif';
	g.fillText('NIGHT RUNNER 3', 20, 30);
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	return tx;
};
const MOVIE = new Map<number, THREE.Material>();
const movieMat = (t: number) => {
	const k = Math.floor(t * 10);
	let m = MOVIE.get(k);
	if (!m) {
		if (MOVIE.size > 300) MOVIE.clear();
		m = new THREE.MeshBasicMaterial({map: movieTex(k / 10), toneMapped: false});
		MOVIE.set(k, m);
	}
	return m;
};
const Popcorn: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<mesh key={i} position={[0, 0.11, 0]} rotation={[0, (i * PI) / 3, 0]}>
				<cylinderGeometry args={[0.09, 0.07, 0.22, 6, 1, true, 0, PI / 3]} />
				<meshStandardMaterial color={i % 2 ? '#d81e28' : '#f4f4f4'} side={THREE.DoubleSide} />
			</mesh>
		))}
		<mesh position={[0, 0.24, 0]}>
			<sphereGeometry args={[0.09, 12, 8]} />
			<meshStandardMaterial color="#f2d890" roughness={1} />
		</mesh>
	</group>
);
const Cinema: React.FC<{t: number}> = ({t}) => {
	const scr = 0.6 + 0.4 * Math.abs(Math.sin(t * 1.7));
	return (
		<>
			<ambientLight intensity={1.3} color="#7080c0" />
			<pointLight position={[0, 4.5, 3]} intensity={6} color="#a8b8ff" distance={20} decay={1.2} />
			<pointLight position={[0, 3, -5]} intensity={8 * scr} color="#9ab8ff" distance={20} decay={1.2} />
			<pointLight position={[6, 2.5, 5.4]} intensity={2} color="#ffd8a0" distance={5} />
			<mesh position={[0, 0, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[CIN.w, CIN.d]} /><meshStandardMaterial color="#3a1418" roughness={0.9} /></mesh>
			{[[0, CIN.h / 2, -CIN.d / 2, 0], [0, CIN.h / 2, CIN.d / 2, PI], [-CIN.w / 2, CIN.h / 2, 0, PI / 2], [CIN.w / 2, CIN.h / 2, 0, -PI / 2]].map(([x, y, z, r], i) => (
				<mesh key={i} position={[x, y, z]} rotation={[0, r, 0]}><planeGeometry args={[CIN.w, CIN.h]} /><meshStandardMaterial color="#2a1a22" roughness={0.9} /></mesh>
			))}
			<mesh position={[0, CIN.h, 0]} rotation={[PI / 2, 0, 0]}><planeGeometry args={[CIN.w, CIN.d]} /><meshStandardMaterial color="#120c10" /></mesh>
			{/* the screen: the movie playing (Night Runner 3: a runner on the rooftops at night) */}
			<mesh position={[0, 3.2, -CIN.d / 2 + 0.05]} material={movieMat(t)}>
				<planeGeometry args={[10, 4.6]} />
			</mesh>
			{/* stepped floor + rows of real armchairs (red) */}
			{[0, 1, 2, 3].map((r) => (
				<group key={r}>
					<B p={[0, ROW_Y(r) / 2, ROW_Z(r) + 0.2]} s={[CIN.w - 1, ROW_Y(r) + 0.01, 1.6]} m={std('#2a1216', 0.9)} />
					{[0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
						<G key={c} id="ArmChair_01" p={[-4.9 + c * 1.4, ROW_Y(r), ROW_Z(r)]} yaw={PI} tint="#c02028" />
					))}
				</group>
			))}
			{/* Zara's hidden camera under the screen, facing the seats */}
			{t >= T_HID11 + 0.5 && <HiddenCam p={[-1.2, 0.55, -CIN.d / 2 + 0.5]} yaw={0} t={t} />}
			{/* the snack stand at the back: real counter, till, popcorn tubs */}
			<G id="modern_wooden_cabinet" p={STAND} yaw={-PI / 2} s={1.2} />
			<G id="CashRegister_01" p={[STAND[0] - 0.05, 1.0, STAND[2] - 0.6]} yaw={-PI / 2} />
			{[0, 1, 2, 3].map((i) => <Popcorn key={i} p={[STAND[0] - 0.05, 1.0, STAND[2] + 0.1 + i * 0.25]} />)}
			<Sign p={[CIN.w / 2 - 0.08, 2.4, STAND[2]]} yaw={-PI / 2} w={2.4} h={0.6} txt="SNACKS" bg="#c8202a" glowing />
			<pointLight position={[STAND[0] - 1.5, 2.4, STAND[2]]} intensity={4} color="#ffd8a0" distance={6} />
			<Cast pl="cinema" t={t} night />
			<Post night sat={0.1} />
		</>
	);
};
const SCL = (t: number) => <ClassS t={t} />;
const SHL = (t: number) => <Hall t={t} />;
const SHM = (t: number) => <Home t={t} />;
const SLU = (t: number) => <Lunch t={t} />;
const STR = (t: number) => <TobiRoom t={t} />;
const SCI = (t: number) => <Cinema t={t} />;
const hd = (pl: Place, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
const mid = (pl: Place, a: string, b: string, up = -0.3) => (t: number): V3 => {
	const p = hd(pl, a, t, up);
	const q = hd(pl, b, t, up);
	return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
};
const DS = (i: number): V3 => [DESK_POS[i][0], 0.8, DESK_POS[i][2]];

// ================================================================ SHOTS (cut = new place or new time; fly inside a place; 360 on still moments)
// Scene 1: the classroom: fly down over the desks to the scratched words
S(0, drone([st(0, [0, 1.0, 0], PI, 30, 8.5, {fov: 56}), st(T_STUDENTS - 0.6, DS(SIGN_DESK), PI + 0.3, 50, 2.6, {fov: 50})]), 'class', SCL);
// Scene 2: night, Marcus takes the photo (flash) -> next day: his desk empty
S(N02 - 0.05, drone([st(N02 - 0.05, [0.5, 1.2, -3.5], PI + 0.6, 12, 5.0, {fov: 54, creep: 0.8}), st(T_PHOTO, [0.5, 1.4, -3.5], PI - 0.4, 8, 4.0, {fov: 52})]), 'class', SCL);
S(T_NEXT - 0.05, drone([st(T_NEXT - 0.05, DS(MARCUS), PI - 0.4, 24, 4.0, {fov: 52}), st(T_AGAIN, [0, 1.0, 0], PI, 26, 8.0, {fov: 56})]), 'class', SCL);
// Scene 3: students whispering in the hall: 360 round the group
S(N03 - 0.05, drone([st(N03 - 0.05, [GROUP[0], 1.1, GROUP[2]], PI / 2 - 0.7, 22, 4.6, {fov: 58}), st(N03 + 4.0, [GROUP[0], 1.1, GROUP[2]], PI / 2 + 0.1, 20, 4.3, {fov: 58}), st(WT('n03', 'its'), [GROUP[0], 1.2, GROUP[2]], PI / 2 + 0.7, 16, 3.9, {fov: 56})]), 'hall', SHL);
// Scene 4: home in the morning: Mom at the sink -> fly to Leo at the table
S(N04 - 0.05, drone([st(N04 - 0.05, [1.2, 1.0, -1.0], 0.35, 16, 5.0, {fov: 58}), st(M01, [1.55, 1.2, -1.0], Math.atan2(LEO_STOP[0] - MOM_P[0], LEO_STOP[2] - MOM_P[2]) + 0.3, 10, 5.4, {fov: 56}), st(T_TRACK, [0.4, 0.5, 1.5], 0.9, 32, 3.6, {fov: 54}), st(T_EAT + 0.2, [1.2, 1.0, -1.0], 0.35, 16, 4.6, {fov: 56}), st(N05 + 0.2, [K.LEO_CHAIR[0], 1.0, K.LEO_CHAIR[2] - 0.2], PI - 0.3, 22, 3.3, {fov: 52}), st(T_GRIND - 0.3, [1.6, 1.2, -2.0], -0.35, 10, 4.2, {fov: 56})]), 'parlour', SHM);
// Scene 5-6: the photo wall; Leo in none of them
S(N06 - 0.05, drone([st(N06 - 0.05, [5.55, 1.0, -1.8], 0.25, 18, 5.0, {fov: 58}), st(T_CHEESE - 0.4, [5.55, 1.1, -2.1], 0.2, 14, 4.3, {fov: 56}), st(T_IF6, [-2.1, 1.7, -HALL.d / 2], 0.0, 4, 3.0, {fov: 54})]), 'hall', SHL);
S(N07 - 0.05, drone([st(N07 - 0.05, [-2.1, 1.4, -2.6], 0.55, 8, 4.2, {fov: 56})]), 'hall', SHL);
// Scene 7: lunch: the plan: 360 round the three
S(N08 - 0.05, drone([st(N08 - 0.05, [TBL[0], 1.0, TBL[2]], 0.9, 26, 5.2, {fov: 58}), st(Z01 - 0.2, [TBL[0] - 0.2, 1.0, TBL[2] + 0.5], PI - 0.45, 18, 3.4, {fov: 54}), st(WT('z01', 'then'), [TBL[0], 1.0, TBL[2] + 0.4], PI - 0.15, 18, 3.6, {fov: 54})]), 'library', SLU);
S(T01 - 0.05, drone([st(T01 - 0.05, [TBL[0] + 0.4, 1.0, TBL[2] + 0.6], PI + 0.35, 14, 2.9, {fov: 52})]), 'library', SLU);
// Scene 8: Zara hides cameras in the hall (follow her); Leo sick at home
S(N09 - 0.05, drone([st(N09 - 0.05, [6, 1.2, -0.4], 0.3, 10, 6.0, {fov: 56}), st(N09 + 1.4, [4, 1.1, -2.4], 0.2, 12, 5.0, {fov: 54}), st(N09 + 3.3, [-1, 1.1, -2.4], -0.2, 12, 5.0, {fov: 54})]), 'hall', SHL);
S(T_SICK - 0.05, drone([st(T_SICK - 0.05, [K.SOFA[0], 0.6, K.SOFA[2] - 0.3], PI / 2 + 0.25, 24, 4.6, {fov: 56, creep: 0.4})]), 'parlour', SHM);
// Scene 9: Tobi's room, watching the footage
S(N10 - 0.05, drone([st(N10 - 0.05, [DESK[0] - 0.5, 1.1, DESK[2] + 0.5], -1.0, 20, 3.8, {fov: 60}), st(T_WHO, [LAPTOP[0], 0.9, LAPTOP[2]], 0.35, 40, 2.3, {fov: 52})]), 'tobiroom', STR);
// Scene 10-11: the cinema: rows of faces; Zara hides the camera; fly along to Leo's empty seat; Leo at the popcorn line
S(N11 - 0.05, drone([st(N11 - 0.05, [0, 1.4, 0.8], PI, 8, 6.4, {fov: 60}), st(T_HID11 - 0.3, [-1.2, 0.8, -6.0], 0.5, 14, 3.0, {fov: 56})]), 'cinema', SCI);
S(N12 - 0.05, drone([st(N12 - 0.05, [0, 1.4, 1.0], PI + 0.15, 6, 6.6, {fov: 60}), st(T_MISSED - 0.4, [-4.9 + LEO_CIN.c * 1.4, ROW_Y(LEO_CIN.r) + 0.7, ROW_Z(LEO_CIN.r)], PI + 0.2, 16, 3.2, {fov: 54})]), 'cinema', SCI);
S(T_MISSED + 0.6, drone([st(T_MISSED + 0.6, [4.6, 1.1, 5.6], -0.9, 16, 3.6, {fov: 60, creep: 0})]), 'cinema', SCI);
// Scene 12: Brick in the hall; Mr. Daniels walks past
S(B01 - 0.05, onTwo('hall', 'brick', 'leoB', B01, {dist: 5.0, pitch: 8, fov: 54}), 'hall', SHL);
S(T_DANIELS - 0.3, run('hall', 'daniels', {yaw: PI / 2 + 1.3, dist: 5.0, pitch: 18, fov: 54, up: -0.4}), 'hall', SHL);
// Scene 13: another empty desk
S(N14 - 0.05, drone([st(N14 - 0.05, [0, 1.0, 0], PI, 24, 8.0, {fov: 56}), st(T_FOUND, DS(GIRL_DESK), PI + 0.4, 26, 4.0, {fov: 52})]), 'class', SCL);
// Scene 14: Zara crying, Tobi scared: fly from her face to his
S(Z02 - 0.05, drone([st(Z02 - 0.05, [ZC[0], 1.2, ZC[2]], yawTo(ZC, TC) + 0.5, 8, 2.6, {fov: 54}), st(T02 - 0.1, [TC[0], 1.2, TC[2]], yawTo(TC, ZC) + PI + 0.5, 14, 3.4, {fov: 54})]), 'hall', SHL);
// Scene 15-16: Friday night at Tobi's: snacks, the laptop; Leo falls asleep
S(N15 - 0.05, drone([st(N15 - 0.05, [1.7, 0.8, 1.3], -0.6, 22, 4.4, {fov: 60}), st(N16, [1.6, 0.6, 1.2], -0.9, 30, 4.0, {fov: 60})]), 'tobiroom', STR);
// Scene 17-19: morning: muddy hands; the empty bed, the torn blanket; Leo calm: 360 round him
S(N17 - 0.05, drone([st(N17 - 0.05, [BAG[0], 0.6, BAG[2]], PI / 2 + 0.4, 26, 3.8, {fov: 54}), st(N18 - 0.2, [BAG[0], 1.0, BAG[2]], PI / 2 - 0.4, 14, 4.0, {fov: 54}), st(N18 + 0.6, [TOBI_BED[0], 0.7, TOBI_BED[2] + 0.4], 0.7, 22, 3.6, {fov: 54})]), 'tobiroom', STR);
S(N19 - 0.05, ring((t) => hd('tobiroom', 'leoM', t, -0.5), N19 - 0.05, N20 - N19, {yaw0: 0.8, dist: 2.7, pitch: 10, fov: 56}), 'tobiroom', STR);
// Scene 20-21: the red light on the bookshelf; Leo opens the file
S(N20 - 0.05, drone([st(N20 - 0.05, hd('tobiroom', 'leoM', N20, -0.4), 1.6, 6, 3.6, {fov: 52}), st(T_CAMERA20 - 0.2, SHELF_RED, PI / 2 - 0.4, 0, 2.6, {fov: 48})]), 'tobiroom', STR);
S(N21 - 0.05, drone([st(N21 - 0.05, [LAPTOP[0], 1.0, LAPTOP[2]], 0.4, 18, 3.4, {fov: 52})]), 'tobiroom', STR);
// Scene 22-26: the footage (night vision, 3 a.m.): Tobi gets up; walks over shaking; "say cheese"; the smile; the change: 360
S(N22 - 0.05, drone([st(N22 - 0.05, [0, 0.8, -0.2], 0.9, 30, 4.6, {fov: 58}), st(T_TOBIUP, [TOBI_NIGHT[0], 1.0, TOBI_NIGHT[2]], 0.9, 24, 4.6, {fov: 58})]), 'tobiroom', STR);
S(N23 - 0.05, drone([st(N23 - 0.05, [(TOBI_AT[0] + BAG[0]) / 2, 0.8, BAG[2]], 0.9, 20, 4.6, {fov: 56}), st(T03, hd('tobiroom', 'tobiN', T03, -0.3), 0.9 - PI / 2, 6, 3.4, {fov: 50})]), 'tobiroom', STR);
S(N24 - 0.05, drone([st(N24 - 0.05, [BAG[0] - 0.75, 0.35, BAG[2]], PI / 2 + 0.25, 62, 1.6, {fov: 46, creep: 0.2})]), 'tobiroom', STR);
S(T_CHANGE, ring(() => [BAG[0], 2.0, BAG[2]], T_CHANGE, T_BLACK - T_CHANGE, {yaw0: 0.4, dist: 2.9, pitch: 6, fov: 66, turns: 0.5}), 'tobiroom', STR);
// Scene 27: black screen + scream (the Black overlay); Scene 28-30: Leo frozen at the laptop; his hands; deleted
S(N26_, drone([st(N26_, [LAPTOP[0], 1.0, LAPTOP[2] + 0.35], -0.8, 6, 2.4, {fov: 52}), st(N27 - 0.1, [LAPTOP[0], 1.0, LAPTOP[2] + 0.35], -1.25, 4, 2.0, {fov: 52})]), 'tobiroom', STR);
S(N28 - 0.05, drone([st(N28 - 0.05, [LAPTOP[0], 0.95, LAPTOP[2]], 0.6, 16, 2.4, {fov: 48})]), 'tobiroom', STR);
// Scene 31-35: Monday: the quiet class, Tobi's desk empty; Zara sits; the shoes; the phone under the desk; the curl of the smile
S(N29 - 0.05, drone([st(N29 - 0.05, [0, 1.0, 1.5], PI, 22, 8.0, {fov: 56}), st(N29 + 2.0, DS(TOBI_SEAT), PI + 0.3, 24, 4.4, {fov: 54})]), 'class', SCL);
S(N30 - 0.05, drone([st(N30 - 0.05, [(DESK_POS[LEO_SEAT][0] + DESK_POS[ZARA_SEAT][0]) / 2, 0.9, DESK_POS[LEO_SEAT][2] + 0.62], PI, 16, 4.2, {fov: 52}), st(T_SHOES, [(DESK_POS[LEO_SEAT][0] + DESK_POS[ZARA_SEAT][0]) / 2, 0.9, DESK_POS[LEO_SEAT][2] + 0.62], PI + 0.15, 22, 3.4, {fov: 50})]), 'class', SCL);
S(N31 - 0.05, drone([st(N31 - 0.05, [DESK_POS[ZARA_SEAT][0] - 0.3, 0.6, DESK_POS[ZARA_SEAT][2] + 0.62], PI + 0.6, 30, 2.4, {fov: 50})]), 'class', SCL);
S(Z03 - 0.05, drone([st(Z03 - 0.05, [DESK_POS[ZARA_SEAT][0], 1.0, DESK_POS[ZARA_SEAT][2] + 0.62], PI + 0.35, 12, 2.6, {fov: 48}), st(LE('z03'), [DESK_POS[ZARA_SEAT][0] - 0.4, 1.0, DESK_POS[ZARA_SEAT][2] + 0.62], PI + 0.2, 12, 2.4, {fov: 48})]), 'class', SCL);
S(N32 - 0.05, drone([st(N32 - 0.05, [DESK_POS[LEO_SEAT][0], 1.0, DESK_POS[LEO_SEAT][2] + 0.62], PI - 0.25, 10, 2.6, {fov: 46, creep: 0.6})]), 'class', SCL);
void [LOOK_UP, PHONE, POINT_DOWN, SHOTS, MODEL];

const NO_BLEND = [T_MISSED + 0.6, Z02 - 0.05];
SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
// THE BOOK: inside one place every shot flies from where the last one was (no jump cuts); a new place = a cut.
{
	const info = [...SHOT_INFO].sort((a, b) => a.t - b.t);
	const sm = (u: number) => u * u * (3 - 2 * u);
	const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
	for (let i = 1; i < SHOTS.length; i++) {
		const t0 = SHOTS[i].at as number;
		const sameTime = !(t0 >= T_NEXT - 0.1 && t0 < T_NEXT + 0.1) && !(t0 >= N22 - 0.1 && t0 < N22 + 0.1) && !(t0 >= N26_ - 0.1 && t0 < N26_ + 0.1) && !(t0 >= N17 - 0.1 && t0 < N17 + 0.1) && !(t0 >= N14 - 0.1 && t0 < N14 + 0.1) && !(t0 >= N29 - 0.1 && t0 < N29 + 0.1) && !NO_BLEND.some((x) => Math.abs(t0 - x) < 0.1);
		if (info[i - 1].pl !== info[i].pl || !sameTime || t0 - (SHOTS[i - 1].at as number) > 30) continue;
		const own = SHOTS[i].pose!;
		const prev = SHOTS[i - 1].pose!;
		const t1 = i + 1 < SHOTS.length ? (SHOTS[i + 1].at as number) : t0 + 3;
		const Bl = Math.min(1.3, Math.max(0.5, (t1 - t0) * 0.5));
		const mix = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
		SHOTS[i].pose = (t: number): CamPose => {
			const b = own(t);
			if (t >= t0 + Bl) return b;
			const a = prev(t);
			const u = sm(Math.max(0, (t - t0) / Bl));
			return {...b, pos: mix(a.pos, b.pos, u), look: mix(a.look, b.look, u), fov: lerp(a.fov, b.fov, u)};
		};
	}
}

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
/** black screens (scene 27 + the end), the night-vision look + REC timestamp on the footage */
const DBG = false;
const DebugCam: React.FC<{t: number}> = ({t}) => {
	let i = 0;
	while (i < SHOTS.length - 1 && (SHOTS[i + 1].at as number) <= t) i++;
	const c = SHOTS[i].pose!(t);
	return <div style={{position: 'absolute', top: 300, left: 20, color: '#0f0', fontSize: 40, background: '#000'}}>{`shot ${i} at ${(SHOTS[i].at as number).toFixed(2)} ${SHOT_INFO.slice().sort((a, b) => a.t - b.t)[i].pl} t=${t.toFixed(2)} pos ${c.pos.map((v) => v.toFixed(1)).join(',')} look ${c.look.map((v) => v.toFixed(1)).join(',')}`}</div>;
};
const Overlay: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	if (DBG) return <DebugCam t={t} />;
	const black = (t >= T_BLACK && t < N26_) || t >= T_END_BLACK;
	const footage = t >= N22 - 0.05 && t < T_BLACK;
	const glitch = t >= T_CHANGE + 0.9 && t < T_BLACK && Math.floor(t * 20) % 3 === 0;
	if (black) return <AbsoluteFill style={{backgroundColor: '#000'}} />;
	if (!footage) return null;
	const s = Math.floor((t - N22) + 0);
	return (
		<AbsoluteFill style={{backgroundColor: 'rgba(40,255,80,0.16)', mixBlendMode: 'normal'}}>
			<div style={{position: 'absolute', top: 120, left: 70, color: '#ff3030', fontSize: 54, fontFamily: 'monospace', fontWeight: 700}}>● REC</div>
			<div style={{position: 'absolute', top: 120, right: 70, color: '#e8ffe8', fontSize: 50, fontFamily: 'monospace'}}>{`03:00:${String(s).padStart(2, '0')}`}</div>
			<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 6px)'}} />
			{glitch && <AbsoluteFill style={{backgroundColor: 'rgba(255,255,255,0.25)', transform: `translateX(${(hash(Math.floor(t * 20)) - 0.5) * 60}px)`}} />}
		</AbsoluteFill>
	);
};
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const MODELS = [MODEL.xmasTree, MODEL.presents, MODEL.desk, MODEL.clock, MODEL.bookshelf, MODEL.lamp, MODEL.pine, MODEL.fence, MODEL.mailbox, MODEL.snowman, MODEL.bench, MODEL.trash, MODEL.bush, MODEL.bus, MODEL.trophy];
const GLBS = ['CashRegister_01', 'desk_lamp_arm_01', 'alarm_clock_01', 'WoodenTable_02', 'Camera_01', 'bl_bench', 'modern_wooden_cabinet', 'coffee_table_round_01', 'SchoolDesk_01', 'SchoolChair_01', 'metal_office_desk', 'binder_notebook', 'stationery_supplies', 'dining_chair_02', 'security_camera_01', 'security_camera_02', 'book_encyclopedia_set_01', 'wooden_bookshelf_worn', 'classic_laptop', 'carved_wooden_plate', 'wooden_spoon', 'wooden_bowl_01', 'GothicBed_01', 'throw_pillows_01', 'electric_stove', 'vintage_microwave', 'vintage_electric_kettle', 'jug_01', 'dining_table', 'ArmChair_01', 'Sofa_01', 'sofa_02', 'television_02', 'ClassicNightstand_01', 'drawer_cabinet', 'potted_plant_01', 'potted_plant_02', 'wall_clock', 'painted_wooden_shelves', 'food_apple_01', 'croissant', 'office_notepads', 'hi_Bed_Single', 'hi_NightStand_1', 'hi_Light_Floor1', 'hi_Carpet_1', 'hi_Drawer_1', 'hi_Bookshelf', 'hi_Shelf_1', 'hi_Chair_1', 'hi_Houseplant_1', 'hi_Couch_Medium1', 'hi_Couch_Small1', 'hi_Table_RoundLarge', 'hi_Fireplace', 'hi_Light_Ceiling1', 'car_SUV', 'car_NormalCar1', 'car_Taxi'];
export const CheeseShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<GlbLoader ids={GLBS}>
				<ModelLoader ids={MODELS}>
					<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
						<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
							<ShotStack shots={SHOTS} tl={tl} real />
							<Overlay />
							<Captions timings={CAPT as never} size={76} stroke={14} top="80%" highlight={false} />
						</AbsoluteFill>
					</RbxLoader>
				</ModelLoader>
			</GlbLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO};
