/**
 * "Kai Cenat Is In Your Christmas Present" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~136 s. A mystery thriller.
 * Rule: every Christmas Eve one kid finds a purple present with no name ("Open me alone") and is gone by morning.
 * Leo (mum works nights) gets one. He investigates: Maya's room (cut headset, a purple camera light), the library (the 2005
 * newspaper: Kai Cenat streamed and nobody watched; "I'll go get my own viewers"), the mayor (the big screen in the square).
 * Midnight: Kai climbs out of the box: "You're alone. Now you watch me." Leo is live on the big screen: "You wanted viewers?"
 * The chat, the hearts: "W chat." Eyes purple -> white, the six kids come home. Sting: Mum forgot to tune in.
 * Playbook section 12: sky opening through a window, many places, full rooms, crowds, 5 full 360 orbits.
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
import {TodLights} from '../town1/Sets';
import {WinterStreet} from '../numbers/Winter';
import {RoomLights} from '../speed/SpeedSets';
import {GlbLoader} from '../scarecrow/Glb';
import {
	ALL, Cast, CHEER, cl, d, drone, END, f, FPS, headOf, k, mv, onA, onTwo, orbit, PI, POINT, Post, reg, ROOM_BOX, run,
	S, SCARED, SH, SHOTS, SHOT_INFO, st, stateOf, tn, WAVE, yawTo, HANDS_HIPS, LIE, PHONE, SIT, LOOK_DOWN, LOOK_UP, Place, PhoneProp, WT, LS, LE, W,
	HEART,
} from './core';
import {
	BED, BED_P, Bedroom, BEANS, Card, CamLight, ClassBig, CLS, Corridor, CutHeadset, DESK_POS, HALL, HouseRows, Laptop, LIB, Library, NeckPhones, NEWS_DESK,
	PAR, Parlour, PILLOW, POSTERS_X, Present, SOFA_P, SQ_SCREEN, STR, StreamRoom, TownSquare, WIN_P,
} from './Sets';
import FILES from './facefiles.json';

export const CENAT_FPS = FPS;
export const CENAT_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.14) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// ---------------------------------------------------------------- times (public/cenat/timings.json)
const N01 = LS('n01');
const T_TREE = WT('n01', 'under');
const T_MORNING = WT('n01', 'and');
const N02 = LS('n02');
const T_PAPER = WT('n02', 'purple');
const T_CARD = WT('n02', 'little');
const N03 = LS('n03');
const T_SIXKIDS = WT('n03', 'six', 2);
const N04 = LS('n04');
const T_NIGHTS = WT('n04', 'his');
const T_TV = WT('n04', 'was');
const N05 = LS('n05');
const N06 = LS('n06');
const T_UNDER = WT('n06', 'and');
const T_PP = WT('n06', 'purple');
const L01 = LS('l01');
const M01 = LS('m01');
const N07 = LS('n07');
const T_MIDNIGHT = WT('n07', 'christmas');
const N08 = LS('n08');
const T_LOOKING = WT('n08', 'he');
const N09 = LS('n09');
const T_MAYA = WT('n09', 'maya', 5);
const T_KEEPS = WT('n09', 'her');
const M02 = LS('m02');
const N10 = LS('n10');
const T_WIRE = WT('n10', 'wire');
const T_CORNER = WT('n10', 'and');
const T_CAMERA = WT('n10', 'like');
const N11 = LS('n11');
const T_PAPERS = WT('n11', 'in');
const T_BOY = WT('n11', 'boy');
const T_KAI1 = WT('n11', 'kai');
const N12 = LS('n12');
const T_NOBODY = WT('n12', 'and');
const T_SAID = WT('n12', 'on');
const T_IF = WT('n12', 'if');
const T_GONE = WT('n12', 'the', 15);
const N13 = LS('n13');
const T_FOREVER0 = WT('n13', 'he', 8);
const T_ALONE = WT('n13', 'and');
const N14 = LS('n14');
const T_EVERY = WT('n14', 'every');
const T_SCREEN = WT('n14', 'in', 18);
const T_ASKED = WT('n14', 'leo', 3);
const L02 = LS('l02');
const N15 = LS('n15');
const T_OPENED = WT('n15', 'the');
const T_CLIMB = WT('n15', 'and');
const N16 = LS('n16');
const T_THIN = WT('n16', 'thin');
const T_PHONES = WT('n16', 'with');
const T_GRIN = WT('n16', 'a', 14);
const T_EYES = WT('n16', 'and', 16);
const T_BEHIND = WT('n16', 'behind');
const K01 = LS('k01');
const N17 = LS('n17');
const T_TURNED = WT('n17', 'he');
const T_LIVE = WT('n17', 'he', 5);
const T_TOWN = WT('n17', 'and');
const L03 = LS('l03');
const N18 = LS('n18');
const T_CHAT = WT('n18', 'the', 5);
const T_HEARTS = WT('n18', 'hearts');
const T_FIRST = WT('n18', 'for');
const T_PEOPLE = WT('n18', 'people');
const K02 = LS('k02');
const N19 = LS('n19');
const T_WHITE = WT('n19', 'white');
const T_PULLED = WT('n19', 'he');
const T_RAN = WT('n19', 'and');
const N20 = LS('n20');
const T_NOBODY2 = WT('n20', 'nobody');
const N21 = LS('n21');
const T_PILLOW = WT('n21', 'and');
const T_PP2 = WT('n21', 'purple');
void [LE, W, T_SIXKIDS];

// ---------------------------------------------------------------- poses
const KNEEL = P({ll: [d(90), 0, d(-6)], rl: [d(10), 0, d(6)], lk: [d(-100), 0, 0], rk: [d(-90), 0, 0], rootY: -0.9, waist: [d(-14), 0, 0], head: [d(-20), 0, 0], la: [d(40), 0, d(-6)], ra: [d(40), 0, d(6)]});
const KNEEL_REACH = P({...KNEEL, rh: [0.3, -0.6, -1.3], lh: [-0.3, -0.6, -1.3], hw: [1, 1, 0], head: [d(-30), 0, 0]});
const HOLD_CARD = P({rh: [0.3, 0.05, -1.35], lh: [-0.3, 0.05, -1.35], hw: [1, 1, 0], head: [d(-16), 0, 0]});
const CALL = P({rh: [0.55, 1.55, -0.25], hw: [0, 1, 0], head: [d(-4), 0, d(-8)], la: [d(20), 0, d(-10)]});
const THINK = P({rh: [0.25, 1.05, -0.55], hw: [0, 1, 0], head: [d(10), 0, d(-8)], la: [d(10), 0, d(-6)]});
const IDEA_UP = P({ra: [d(150), 0, d(-10)], re: [d(40), 0, 0], head: [d(14), 0, 0], torso: [d(4), 0, 0]});
const READ = P({rh: [0.3, 0.2, -1.2], lh: [-0.3, 0.2, -1.2], hw: [1, 1, 0], head: [d(-34), 0, 0], waist: [d(-12), 0, 0]});
const TYPE = P(SIT({rh: [0.25, 0.75, -1.4], lh: [-0.25, 0.75, -1.4], hw: [1, 1, 0], head: [d(-8), 0, 0]}));
const TYPE2 = P(SIT({rh: [0.25, 0.8, -1.35], lh: [-0.25, 0.72, -1.45], hw: [1, 1, 0], head: [d(-6), d(6), 0]}));
const BAG = P({la: [d(10), 0, d(-14)], le: [d(60), 0, 0], ...WAVE});
const HUG = P({lh: [-0.45, 0.55, -1.0], rh: [0.45, 0.55, -1.0], hw: [1, 1, 0], head: [d(4), 0, 0]});
const PRESENT_SHOW = P({rh: [0.5, 0.5, -1.1], hw: [0, 1, 0], ra: [d(60), 0, 0], head: [d(-6), 0, d(6)]});
const TURN_LAPTOP = P({rh: [0.4, 0.1, -1.4], lh: [-0.4, 0.1, -1.4], hw: [1, 1, 0], waist: [d(-20), 0, 0], head: [d(-10), 0, 0]});
// Kai Cenat (tall, slim, bent under the ceiling)
const TALL = P({head: [d(4), 0, d(12)], la: [d(6), 0, d(-4)], ra: [d(6), 0, d(4)], le: [d(8), 0, 0], re: [d(8), 0, 0]});
const STOOP = P({waist: [d(-58), 0, 0], torso: [d(-6), 0, 0], head: [d(52), 0, d(12)], la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], le: [d(14), 0, 0], re: [d(14), 0, 0], lk: [d(-16), 0, 0], rk: [d(-16), 0, 0], rootY: -0.25});
const STOOP2 = P({...STOOP, head: [d(56), 0, d(-14)]});
const CLIMB = P({...STOOP, waist: [d(-70), 0, 0], la: [d(100), 0, d(-30)], ra: [d(100), 0, d(30)], le: [d(40), 0, 0], re: [d(40), 0, 0], head: [d(60), 0, 0]});
const LOOM = P({...STOOP, la: [d(70), 0, d(-26)], ra: [d(70), 0, d(26)], le: [d(30), 0, 0], re: [d(30), 0, 0], head: [d(46), 0, 0]});
const STARE = P({...STOOP, waist: [d(-66), 0, 0], head: [d(62), 0, 0], la: [d(10), 0, d(-4)], ra: [d(10), 0, d(4)]});
const W_CHAT = P({...STOOP, waist: [d(-50), 0, 0], ra: [d(120), 0, d(30)], re: [d(40), 0, 0], head: [d(40), 0, d(-10)]});
const PULL = P({...STOOP, waist: [d(-80), 0, 0], la: [d(110), 0, d(-6)], ra: [d(110), 0, d(6)], head: [d(70), 0, 0], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], rootY: -0.5});

const AV = ['mia', 'theo', 'tess', 'ben', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5', 'milo', 'nora', 'zoe', 'remy', 'skye', 'dex', 'red', 'footy', 'leo_shirt', 'jax', 'lily'];
const FS_OF = (av: string) => (['mia', 'tess', 'nora', 'zoe', 'skye', 'lily', 'dex', 'footy'].includes(av) ? 'girl' : 'crowd');
const ADULTS = ['dad', 'mom', 'doug', 'rosa', 'gary', 'grandad', 'grandma', 'mayor', 'principal', 'lunchlady', 'doctor', 'pizza_guy', 'fogg'];
const KAI = {avatar: 'kai_mon', fs: 'kai', slim: 0.52, eyes: true, torsoProp: () => <NeckPhones />};
const TAKEN = ['jax', 'nora', 'milo', 'skye', 'remy', 'dex']; // Jake, Amira, Tom, Priya, Sam, Maya (Maya = dex)

// ================================================================ MAYA'S PARLOUR (night, opening): she finds the present
ROOM_BOX.mayapar = [[-PAR.w / 2 + 0.3, 0.35, -PAR.d / 2 + 0.3], [PAR.w / 2 - 0.3, PAR.h - 0.3, PAR.d / 2 - 0.3]];
ROOM_BOX.parlour = ROOM_BOX.mayapar;
const GIFT: V3 = [1.7, 0, -2.3];
const MAYA_KNEEL: V3 = [1.6, 0, -1.45];
reg('mayapar', 'maya', {
	avatar: 'dex', fs: 'girl', start: [-1.5, 0, 2.6], yaw0: PI - 0.6, vis: [[1.6, T_MORNING - 0.05]],
	moves: [mv(1.7, T_TREE + 0.3, MAYA_KNEEL)],
	turns: [tn(T_TREE + 0.35, yawTo(MAYA_KNEEL, GIFT))],
	keys: [k(0, 'idle'), k(T_TREE + 0.4, KNEEL, 'pop'), k(T_TREE + 1.0, KNEEL_REACH)],
	faces: [f(0, 'happy'), f(T_TREE + 0.4, 'shock'), f(T_TREE + 1.0, 'smile')],
});

// ================================================================ MAYA'S ROOM (morning: gone / day: Leo + her mum)
ROOM_BOX.mayaroom = [[-BED.w / 2 + 0.3, 0.35, -BED.d / 2 + 0.3], [BED.w / 2 - 0.3, BED.h - 0.3, BED.d / 2 - 0.3]];
ROOM_BOX.leoroom = ROOM_BOX.mayaroom;
ROOM_BOX.kidroom = ROOM_BOX.mayaroom;
ROOM_BOX.mumroom = ROOM_BOX.mayaroom;
const MR_VIS: [number, number][] = [[T_KEEPS - 0.05, N11 - 0.05]];
const MUM2: V3 = [-0.6, 0, 1.2];
const LEO_MR: V3 = [0.6, 0, 1.6];
const LEO_DESK: V3 = [2.55, 0, 0.6];
const HEADSET: V3 = [2.75, 0.78, 1.3];
const CAM_P: V3 = [BED.w / 2 - 0.2, BED.h - 0.3, -BED.d / 2 + 0.2];
reg('mayaroom', 'mum2', {
	avatar: 'rosa', fs: 'mom', start: MUM2, yaw0: yawTo(MUM2, LEO_MR), vis: MR_VIS, talk: ['m02'],
	turns: [tn(N10 + 0.2, yawTo(MUM2, LEO_DESK))],
	keys: [k(0, P({lh: [-0.3, 0.6, -0.9], rh: [0.3, 0.6, -0.9], hw: [1, 1, 0], head: [d(-6), 0, 0]})), k(M02, {head: [d(-4), 0, d(10)], la: [d(20), 0, d(-10)]}), k(M02 + 1.4, {ra: [d(70), 0, d(-30)], re: [d(60), 0, 0], head: [d(4), 0, d(-8)]}, 'pop'), k(M02 + 2.7, P({lh: [-0.2, 1.3, -0.5], rh: [0.2, 1.3, -0.5], hw: [1, 1, 0], head: [d(-14), 0, 0]})), k(N10, 'idle'), k(T_CAMERA, SCARED, 'pop')],
	faces: [f(0, 'worried'), f(M02 + 2.6, 'teary'), f(N10, 'worried'), f(T_CAMERA, 'shock')],
}, 'stand');
reg('mayaroom', 'leoM', {
	avatar: 'kai', fs: 'leo', start: LEO_MR, yaw0: yawTo(LEO_MR, MUM2), vis: MR_VIS,
	moves: [mv(N10 + 0.05, WT('n10', 'found') + 0.3, LEO_DESK)],
	turns: [tn(WT('n10', 'found') + 0.35, yawTo(LEO_DESK, [HEADSET[0], 0, HEADSET[2]])), tn(T_CORNER + 0.1, yawTo(LEO_DESK, CAM_P))],
	keys: [k(0, 'idle'), k(M02, {head: [d(-6), 0, 0]}), k(M02 + 2.6, {la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)], head: [d(4), 0, 0]}), k(WT('n10', 'found') + 0.4, {...LOOK_DOWN, ra: [d(50), 0, d(-6)], re: [d(20), 0, 0]}), k(T_CORNER + 0.15, {...LOOK_UP, head: [d(40), 0, 0]}, 'pop'), k(T_CAMERA, {...SCARED, head: [d(34), 0, 0]}, 'pop')],
	faces: [f(0, 'worried'), f(M02 + 2.6, 'sus'), f(N10, 'think'), f(T_WIRE, 'shock'), f(T_CORNER, 'sus'), f(T_CAMERA, 'terror')],
}, 'stand');

// ================================================================ CLASS (24 kids, Leo in row 3): n04
ROOM_BOX.class = [[-CLS.w / 2 + 0.3, 0.35, -CLS.d / 2 + 0.3], [CLS.w / 2 - 0.3, CLS.h - 0.3, CLS.d / 2 - 0.3]];
const CL_VIS: [number, number][] = [[N04 - 0.05, T_NIGHTS - 0.05]];
const LEO_SEAT = 14;
const kidAt = (i: number): V3 => [DESK_POS[i][0], 0, DESK_POS[i][2] + 0.62];
DESK_POS.forEach((_, i) => {
	if (i === LEO_SEAT) return;
	const av = AV[(i * 7 + 1) % AV.length];
	const p = kidAt(i);
	const nb = i % 6 < 5 ? i + 1 : i - 1;
	reg('class', `kid${i}`, {
		avatar: av, fs: FS_OF(av), start: p, yaw0: PI, vis: CL_VIS,
		turns: [tn(N04 + hash(i) * 0.6, i % 3 === 0 ? yawTo(p, kidAt(nb)) : PI + (hash(i) - 0.5) * 0.5)],
		keys: [k(0, 'idle'), k(N04 + 0.3 + hash(i) * 0.4, i % 4 === 1 ? P({...WAVE}) : 'idle', 'pop'), k(N04 + 1.2, 'idle')],
		faces: [f(0, i % 2 ? 'happy' : 'smile')],
	}, 'stand');
});
reg('class', 'leoC', {
	avatar: 'kai', fs: 'leo', start: kidAt(LEO_SEAT), yaw0: PI, vis: CL_VIS,
	turns: [tn(N04 + 0.2, PI + 0.7)],
	keys: [k(0, 'idle'), k(N04 + 0.3, {...HANDS_HIPS, head: [d(8), d(-20), 0]}), k(WT('n04', 'it') , P({la: [d(30), 0, d(-40)], le: [d(80), 0, 0], ra: [d(30), 0, d(40)], re: [d(80), 0, 0], head: [d(-4), 0, d(10)]}), 'pop')],
	faces: [f(0, 'smile'), f(N04 + 0.3, 'laugh')],
}, 'stand');
reg('class', 'teacher', {avatar: 'gary', fs: 'crowd', start: [1.6, 0, -CLS.d / 2 + 1.3], yaw0: 0, vis: CL_VIS, keys: [k(0, POINT), k(N04 + 0.9, 'idle')], faces: [f(0, 'happy')]}, 'stand');

// ================================================================ HALL: the six missing posters, kids passing
ROOM_BOX.hall = [[-HALL.w / 2 + 0.3, 0.35, -HALL.d / 2 + 0.35], [HALL.w / 2 - 0.3, HALL.h - 0.3, HALL.d / 2 - 0.3]];
const HALL_VIS: [number, number][] = [[N03 - 0.05, N04 - 0.05]];
[[-11.6, -2.6, 0.3], [-10.4, -2.7, 0.2], [POSTERS_X - 3.4, -1.9, -0.5], [POSTERS_X + 3.4, -1.9, 0.5], [3, 1.6, PI / 2]].forEach(([x, z, yo], i) => {
	const av = AV[(i * 5 + 4) % AV.length];
	reg('hall', `hk${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: PI + yo, vis: HALL_VIS, keys: [k(0, i < 2 ? PHONE : 'idle')], faces: [f(0, i < 2 ? 'smile' : 'worried')], rHand: () => (i < 2 ? <PhoneProp /> : null)}, 'stand');
});

// ================================================================ LEO'S PARLOUR: Mum leaves for work; the present
const LP_VIS: [number, number][] = [[T_NIGHTS - 0.05, N06 - 0.05], [T_UNDER - 0.05, M01 - 0.05], [N07 - 0.05, T_LOOKING + 0.6]];
const LEO_KNEEL: V3 = [1.6, 0, -1.45];
const LEO_DOOR: V3 = [3.8, 0, 3.4];
reg('parlour', 'leoSofa', {
	avatar: 'kai', fs: 'leo', start: [SOFA_P[0], 0, SOFA_P[2] - 0.15], yaw0: PI, vis: [[T_NIGHTS - 0.05, N06 - 0.05]],
	keys: [k(0, SIT({head: [d(-4), d(40), 0]})), k(T_TV, SIT({head: [d(-6), 0, 0], la: [d(40), 0, d(-6)], le: [d(70), 0, 0], ra: [d(40), 0, d(6)], re: [d(70), 0, 0]})), k(N05, SIT({head: [d(-2), d(-30), 0]}))],
	faces: [f(0, 'smile'), f(T_TV, 'neutral'), f(N05, 'sus')], ground: true,
});
reg('parlour', 'mumGo', {
	avatar: 'mom', fs: 'mom', start: [-2.6, 0, 2.2], yaw0: PI / 2, vis: [[T_NIGHTS - 0.05, T_TV - 0.05]],
	moves: [mv(T_NIGHTS + 0.5, T_TV, [-4.0, 0, 3.4])],
	turns: [tn(T_NIGHTS + 0.1, yawTo([-2.6, 0, 2.2], [SOFA_P[0], 0, SOFA_P[2]]))],
	keys: [k(0, BAG), k(T_NIGHTS + 0.5, 'idle')], faces: [f(0, 'smile')],
	lHand: () => <mesh position={[0, -0.6, 0]}><boxGeometry args={[0.5, 0.45, 0.2]} /><meshStandardMaterial color="#3a2a4a" roughness={0.8} /></mesh>,
});
reg('parlour', 'leoGift', {
	avatar: 'kai', fs: 'leo', start: LEO_DOOR, yaw0: PI + 0.4, vis: [[T_UNDER - 0.05, M01 - 0.05], [N07 - 0.05, T_LOOKING + 0.6]], talk: ['l01'],
	moves: [mv(T_UNDER - 0.05, T_UNDER + 1.1, LEO_KNEEL), mv(N08 + 0.6, T_LOOKING + 0.6, LEO_DOOR)],
	turns: [tn(T_UNDER + 1.15, yawTo(LEO_KNEEL, GIFT)), tn(N07 - 0.05, 0.3), tn(N08 + 0.55, yawTo(LEO_KNEEL, LEO_DOOR))],
	keys: [k(0, 'idle'), k(T_UNDER + 1.2, KNEEL, 'pop'), k(L01 - 0.1, P({...KNEEL, ...CALL}), 'pop'), k(N07, HOLD_CARD, 'pop'), ...shakes(T_MIDNIGHT, N08, P({...HOLD_CARD, lk: [d(-8), 0, 0]}), P({...HOLD_CARD, rk: [d(-8), 0, 0]}), 0.12), k(N08 + 0.5, 'idle', 'pop')],
	faces: [f(0, 'neutral'), f(T_UNDER + 1.0, 'shock'), f(T_PP, 'sus'), f(L01, 'worried'), f(N07, 'sus'), f(T_MIDNIGHT, 'terror'), f(N08 + 0.3, 'think')],
	rHand: (t) => (t >= L01 - 0.1 && t < M01 ? <PhoneProp /> : null),
});

// ================================================================ TOWN: search at night, Mum at work, Leo walking, Maya's door, kids home
const T_NIGHT1: [number, number] = [N02 - 0.05, T_PAPER - 0.05];
[[-4.4, -6, 0.0], [-4.6, 3, PI], [4.4, -1, 0.2], [4.2, 8, PI]].forEach(([x, z, y], i) => {
	const av = ['dad', 'mom', 'doug', 'gary'][i];
	reg('town', `search${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: y, vis: [T_NIGHT1], moves: [mv(N02, T_PAPER + 0.5, [x, 0, z + (y > 1 ? -4 : 4)])], keys: [k(0, P({rh: [0.4, 0.8, -1.2], hw: [0, 1, 0], head: [d(4), d(i % 2 ? 30 : -30), 0]}))], faces: [f(0, 'worried')], rHand: () => <PhoneProp />});
});
reg('town', 'mumWork', {avatar: 'mom', fs: 'mom', start: [4.4, 0, -1], yaw0: -PI / 2 + 0.3, vis: [[M01 - 0.05, N07 - 0.05]], talk: ['m01'], keys: [k(0, CALL), k(M01 + 0.7, {...CALL, la: [d(40), 0, d(-30)], le: [d(70), 0, 0]})], faces: [f(0, 'smile'), f(M01 + 0.6, 'happy')], rHand: () => <PhoneProp />}, 'stand');
reg('town', 'workMate', {avatar: 'doctor', fs: 'crowd', start: [4.6, 0, 1.4], yaw0: PI, vis: [[M01 - 0.05, N07 - 0.05]], keys: [k(0, PHONE)], faces: [f(0, 'neutral')], rHand: () => <PhoneProp />}, 'stand');
reg('town', 'leoHome', {avatar: 'kai', fs: 'leo', start: [3.6, 0, 12], yaw0: PI, vis: [[N06 - 0.05, T_UNDER - 0.05]], moves: [mv(N06 - 0.1, T_UNDER + 0.3, [3.6, 0, 2])], faces: [f(0, 'happy')]});
reg('town', 'leoOut', {avatar: 'kai', fs: 'leo', start: [-3.6, 0, -12], yaw0: 0, vis: [[T_LOOKING + 0.6, N09 - 0.05]], moves: [mv(T_LOOKING + 0.5, N09 + 0.3, [-3.6, 0, -4], true)], faces: [f(0, 'sus')]});
const MAYA_DOOR: V3 = [-11.3, 0, 0];
reg('town', 'leoDoor', {avatar: 'kai', fs: 'leo', start: [-5.0, 0, -2.5], yaw0: -PI / 2, vis: [[N09 - 0.05, T_MAYA - 0.05]], moves: [mv(N09, N09 + 0.8, [-8.4, 0, 0.4])], turns: [tn(N09 + 0.85, -PI / 2)], keys: [k(0, 'idle'), k(N09 + 0.85, {ra: [d(80), 0, d(-10)], re: [d(60), 0, 0]}, 'pop'), k(N09 + 1.1, 'idle')], faces: [f(0, 'think')]});
reg('town', 'mumDoor', {avatar: 'rosa', fs: 'mom', start: [MAYA_DOOR[0] + 1.6, 0.36, 0.5], yaw0: PI / 2, vis: [[N09 + 0.5, T_MAYA - 0.05]], keys: [k(0, P({lh: [-0.3, 0.6, -0.9], rh: [0.3, 0.6, -0.9], hw: [1, 1, 0], head: [d(-6), 0, 0]}))], faces: [f(0, 'teary')]}, 'stand');
// neighbours + walkers in the day scenes
const DAY_VIS: [number, number][] = [[N06 - 0.05, T_UNDER - 0.05], [T_LOOKING + 0.6, T_MAYA - 0.05]];
[[-4.3, -9, 0, 'mayor'], [4.4, 6, PI, 'grandma'], [-4.4, 8, PI / 2, 'doug'], [4.3, -8, -PI / 2, 'lily']].forEach(([x, z, y, av], i) => {
	reg('town', `nb${i}`, {avatar: av as string, fs: FS_OF(av as string), start: [x as number, 0, z as number], yaw0: y as number, vis: DAY_VIS, keys: [k(0, i % 2 ? PHONE : 'idle')], faces: [f(0, 'smile')], rHand: () => (i % 2 ? <PhoneProp /> : null)}, 'stand');
});
// the six come home through the snow in their socks; parents hug them
const HOME_VIS: [number, number][] = [[T_RAN - 0.05, N20 - 0.05]];
TAKEN.forEach((av, i) => {
	const x = i % 2 ? 3.2 : -3.2;
	const z = -9 + i * 3.2;
	reg('town', `runk${i}`, {avatar: av, fs: FS_OF(av), start: [x * 0.2, 0, z + 9], yaw0: PI, vis: HOME_VIS, moves: [mv(T_RAN - 0.05, T_RAN + 1.2 + i * 0.1, [x, 0, z], true)], keys: [k(0, 'idle'), k(T_RAN + 1.3 + i * 0.1, HUG, 'pop')], faces: [f(0, 'joy')]});
	const ad = ['dad', 'rosa', 'doug', 'mom', 'gary', 'grandma'][i];
	reg('town', `par${i}`, {avatar: ad, fs: FS_OF(ad), start: [x + Math.sign(x) * 1.3, 0, z], yaw0: x > 0 ? -PI / 2 : PI / 2, vis: HOME_VIS, keys: [k(0, P({la: [d(90), 0, d(-30)], ra: [d(90), 0, d(30)]})), k(T_RAN + 1.3 + i * 0.1, HUG, 'pop')], faces: [f(0, 'shock'), f(T_RAN + 1.0, 'joy')]}, 'stand');
});

// ================================================================ LIBRARY: the old newspaper
ROOM_BOX.library = [[-LIB.w / 2 + 0.3, 0.35, -LIB.d / 2 + 0.3], [LIB.w / 2 - 0.3, LIB.h - 0.3, LIB.d / 2 - 0.3]];
const LIB_VIS: [number, number][] = [[N11 - 0.05, N12 - 0.05], [N13 - 0.05, T_FOREVER0 - 0.05], [T_ALONE - 0.05, N14 - 0.05]];
const LEO_PAPER: V3 = [NEWS_DESK[0] - 0.4, 0, NEWS_DESK[2] + 0.95];
reg('library', 'leoL', {
	avatar: 'kai', fs: 'leo', start: [-2, 0, 4.6], yaw0: PI - 0.6, vis: LIB_VIS,
	moves: [mv(N11, T_PAPERS + 0.2, LEO_PAPER)],
	turns: [tn(T_PAPERS + 0.25, PI), tn(N13 + 0.1, 0.3)],
	keys: [k(0, 'idle'), k(T_PAPERS + 0.3, READ, 'pop'), k(T_KAI1, {...READ, head: [d(-20), 0, 0]}, 'pop'), k(N13, THINK, 'pop'), k(N13 + 0.6, IDEA_UP, 'pop'), k(T_ALONE, {...SCARED, head: [d(-4), 0, 0]})],
	faces: [f(0, 'sus'), f(T_PAPERS, 'think'), f(T_KAI1, 'shock'), f(N13, 'think'), f(N13 + 0.5, 'idea'), f(T_ALONE, 'worried')],
});
[[-3.5, 1.5 + 0.9, PI], [-3.5, 3.8 - 0.9, 0], [4.5, 2.6 + 0.9, PI], [4.5, 2.6 - 0.9, 0], [-3.0, 3.8 + 0.9, PI]].forEach(([x, z, y], i) => {
	const av = i % 2 ? ADULTS[(i * 3) % ADULTS.length] : AV[(i * 5 + 2) % AV.length];
	reg('library', `rd${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: y, vis: LIB_VIS, keys: [k(0, SIT({rh: [0.2, 0.6, -1.2], lh: [-0.2, 0.6, -1.2], hw: [1, 1, 0], head: [d(-24), 0, 0]})), k(4 + hash(i) * 50, SIT({head: [d(-10), d(30), 0]})), k(60 + hash(i) * 10, SIT({rh: [0.2, 0.6, -1.2], lh: [-0.2, 0.6, -1.2], hw: [1, 1, 0], head: [d(-24), 0, 0]}))], faces: [f(0, 'neutral')], ground: true});
});
reg('library', 'librarian', {avatar: 'grandma', fs: 'crowd', start: [-5.0, 0, -0.6], yaw0: PI / 2, vis: LIB_VIS, keys: [k(0, READ)], faces: [f(0, 'neutral')]}, 'stand');

// ================================================================ KAI'S ROOM, 20 years ago (flashback)
const KID_VIS: [number, number] = [N12 - 0.05, T_GONE - 0.05];
reg('kidroom', 'kaiKid', {
	avatar: 'kai_mon', fs: 'kai', size: 0.45, start: [2.85, 0, 1.95], yaw0: PI, vis: [KID_VIS], eyes: false,
	keys: [...shakes(N12, T_NOBODY, P({rh: [0.25, 0.1, -1.3], lh: [-0.25, 0.1, -1.3], hw: [1, 1, 0], head: [d(-14), 0, 0]}), P({rh: [0.25, 0.15, -1.25], lh: [-0.25, 0.05, -1.35], hw: [1, 1, 0], head: [d(-12), d(6), 0]}), 0.2), k(T_NOBODY, {head: [d(-14), d(20), 0]}), k(T_SAID, {head: [d(4), 0, 0], ra: [d(60), 0, d(-10)], re: [d(60), 0, 0]}), k(T_IF, {head: [d(10), 0, 0], la: [d(60), 0, d(-20)], le: [d(60), 0, 0], ra: [d(60), 0, d(20)], re: [d(60), 0, 0]}, 'pop')],
	faces: [f(0, 'smile'), f(T_NOBODY, 'sus'), f(T_IF, 'wide')],
	ground: true,
	torsoProp: () => <NeckPhones />,
});

// ================================================================ THE SQUARE: the mayor (day), the countdown, the live stream (night)
const SQ_CROWD: [number, number][] = [[T_EVERY - 0.05, T_ASKED - 0.05], [T_LIVE - 0.05, L03 - 0.05], [T_HEARTS - 0.05, T_FIRST - 0.05], [T_PEOPLE - 0.05, K02 - 0.05], [N20 - 0.05, N21 - 0.05]];
const liveNow = (t: number) => t >= T_LIVE - 0.1;
for (let r = 0; r < 4; r++)
	for (let c = 0; c < 8; c++) {
		const i = r * 8 + c;
		const av = i % 3 === 0 ? ADULTS[i % ADULTS.length] : AV[(i * 5) % AV.length];
		const p: V3 = [-7 + c * 2.0 + (r % 2) * 0.6 + (hash(i) - 0.5) * 0.5, 0, -4 + r * 1.9 + (hash(i + 5) - 0.5) * 0.5];
		reg('square', `cr${i}`, {
			avatar: av, fs: FS_OF(av), start: p, yaw0: yawTo(p, [0, 0, SQ_SCREEN[2]]), vis: SQ_CROWD,
			keys: [k(0, LOOK_UP), k(T_LIVE + 0.3 + hash(i) * 0.4, i % 3 ? P({...LOOK_UP, ...PHONE, head: [d(10), 0, 0]}) : CHEER, 'pop'), k(T_HEARTS + hash(i) * 0.3, i % 2 ? HEART : CHEER, 'pop'), k(T_PEOPLE, LOOK_UP), k(N20, i % 4 === 0 ? CHEER : LOOK_UP, 'pop'), k(N20 + 1.4, i % 3 === 1 ? HEART : LOOK_UP)],
			faces: [f(0, 'happy'), f(T_LIVE, 'shock'), f(T_LIVE + 0.8, 'joy'), f(N20, 'happy')],
			rHand: (t) => (i % 3 && liveNow(t) && t < T_HEARTS ? <PhoneProp /> : null),
		}, 'stand');
	}
const MAYOR_P: V3 = [1.2, 0, -6.4];
const LEO_SQ: V3 = [-0.4, 0, -4.9];
const MAY_VIS: [number, number][] = [[N14 - 0.05, T_EVERY - 0.05], [T_ASKED - 0.05, N15 - 0.05]];
reg('square', 'mayor', {avatar: 'mayor', fs: 'crowd', start: MAYOR_P, yaw0: yawTo(MAYOR_P, LEO_SQ), vis: MAY_VIS, keys: [k(0, 'idle'), k(L02 + 0.6, {head: [d(-10), d(10), 0]}), k(L02 + 1.4, {...HANDS_HIPS, head: [d(-6), 0, 0]})], faces: [f(0, 'smile'), f(L02 + 0.5, 'sus'), f(L02 + 1.6, 'happy')]}, 'stand');
reg('square', 'leoSq', {avatar: 'kai', fs: 'leo', start: [-4, 0, 2], yaw0: PI - 0.6, vis: MAY_VIS, talk: ['l02'], moves: [mv(N14, N14 + 1.0, LEO_SQ)], turns: [tn(N14 + 1.05, yawTo(LEO_SQ, MAYOR_P))], keys: [k(0, 'idle'), k(L02, {ra: [d(100), 0, d(-30)], re: [d(10), 0, 0], head: [d(20), 0, 0]}, 'pop'), k(L02 + 1.0, P({lh: [-0.2, 0.6, -0.9], rh: [0.2, 0.6, -0.9], hw: [1, 1, 0], head: [d(10), 0, 0]}))], faces: [f(0, 'think'), f(L02, 'worried')]});
[[6, -2, 'doug'], [-7, -1, 'lily'], [8, 4, 'grandad']].forEach(([x, z, av], i) => reg('square', `sqw${i}`, {avatar: av as string, fs: FS_OF(av as string), start: [x as number, 0, z as number], yaw0: (x as number) > 0 ? -PI / 2 : PI / 2, vis: MAY_VIS, keys: [k(0, i === 1 ? PHONE : 'idle')], faces: [f(0, 'smile')], rHand: () => (i === 1 ? <PhoneProp /> : null)}, 'stand'));

// ================================================================ LEO'S ROOM (Christmas Eve): the box opens
const LR_VIS: [number, number][] = [[N15 - 0.05, T_BEHIND - 0.05], [K01 - 0.05, T_LIVE - 0.05], [L03 - 0.05, T_HEARTS - 0.05], [T_FIRST - 0.05, T_PEOPLE - 0.05], [K02 - 0.05, T_RAN - 0.05]];
const BOX: V3 = [0.2, 0, -0.9];
const LEO_LR: V3 = [2.2, 0, 0.9];
const KAI_P: V3 = [0.2, 0, -1.25];
const LAPTOP: V3 = [2.95, 0.77, 1.25];
reg('leoroom', 'leoR', {
	avatar: 'kai', fs: 'leo', start: LEO_LR, yaw0: yawTo(LEO_LR, BOX), vis: LR_VIS, talk: ['l03'],
	turns: [tn(T_TURNED - 0.05, yawTo(LEO_LR, [LAPTOP[0], 0, LAPTOP[2]])), tn(T_LIVE + 0.1, yawTo(LEO_LR, KAI_P))],
	keys: [
		k(0, 'idle'), k(T_OPENED, SCARED, 'pop'), k(T_CLIMB, {...SCARED, head: [d(20), 0, 0]}, 'pop'),
		...shakes(N16, T_BEHIND, P({...SCARED, head: [d(26), 0, 0], lk: [d(-8), 0, 0]}), P({...SCARED, head: [d(26), 0, 0], rk: [d(-8), 0, 0]}), 0.13),
		k(K01, {...SCARED, head: [d(30), 0, 0]}), k(N17, {head: [d(20), 0, 0], ...HANDS_HIPS}, 'pop'), k(T_TURNED, TURN_LAPTOP, 'pop'), k(T_LIVE + 0.2, {...POINT, ra: [d(70), d(30), d(-6)], head: [d(24), 0, 0]}, 'pop'),
		k(L03, {...HANDS_HIPS, head: [d(28), 0, 0]}), k(T_FIRST, {head: [d(24), 0, 0]}), k(K02 + 0.4, CHEER, 'pop'), k(N19, {head: [d(20), 0, 0]}), k(T_PULLED + 0.4, CHEER, 'pop'), k(T_PULLED + 1.5, WAVE),
	],
	faces: [f(0, 'sus'), f(N15 + 0.6, 'worried'), f(T_OPENED, 'shock'), f(T_CLIMB, 'terror'), f(N17, 'sus'), f(T_TURNED, 'smile'), f(L03, 'sus'), f(K02, 'joy'), f(N19, 'shock'), f(T_PULLED, 'joy')],
}, 'stand');
const kaiRise = (t: number): V3 | undefined => {
	if (t > T_CLIMB + 1.5) return undefined;
	const u = cl((t - T_CLIMB) / 1.5);
	return [KAI_P[0], -4.2 * (1 - u) ** 1.6, KAI_P[2]];
};
reg('leoroom', 'kaiR', {
	...KAI, start: KAI_P, yaw0: yawTo(KAI_P, LEO_LR), vis: [[T_CLIMB - 0.05, T_BEHIND - 0.05], [K01 - 0.05, T_LIVE - 0.05], [L03 - 0.05, T_HEARTS - 0.05], [T_FIRST - 0.05, T_PEOPLE - 0.05], [K02 - 0.05, T_RAN - 0.05]], talk: ['k01', 'k02'],
	fsFn: (t) => (t < T_WHITE ? 'kai' : 'kaiW'),
	posFn: kaiRise,
	turns: [tn(L03 + 0.4, yawTo(KAI_P, [LAPTOP[0], 0, LAPTOP[2]])), tn(N19 + 0.1, yawTo(KAI_P, LEO_LR)), tn(T_PULLED, yawTo(KAI_P, BOX) + 0.01)],
	keys: [
		k(0, CLIMB), k(T_CLIMB + 1.3, STOOP), k(N16, STOOP2), k(T_PHONES, STOOP), k(K01 - 0.1, LOOM, 'pop'), k(K01 + 1.2, STOOP2),
		k(L03 + 0.4, STARE), k(T_FIRST, {...STARE, head: [d(56), 0, d(10)]}), k(K02 - 0.1, W_CHAT, 'pop'), k(K02 + 1.0, STOOP), k(T_WHITE, {...STOOP, head: [d(44), 0, 0]}),
		k(T_PULLED, PULL, 'pop'), ...shakes(T_PULLED + 0.4, T_RAN, PULL, P({...PULL, la: [d(70), 0, d(-10)], ra: [d(70), 0, d(10)]}), 0.3),
	],
	faces: [f(0, 'glow'), f(T_GRIN, 'wide'), f(T_EYES, 'glow'), f(K01 - 0.1, 'wide'), f(L03, 'neutral'), f(T_FIRST, 'smile'), f(K02, 'happy'), f(T_WHITE, 'happy')],
});
// the six come out of the box one by one
TAKEN.forEach((av, i) => {
	const t0 = T_PULLED + 0.45 + i * 0.3;
	const to: V3 = [BOX[0] - 1.6 + (i % 3) * 1.0, 0, BOX[2] + 1.0 + Math.floor(i / 3) * 0.9];
	reg('leoroom', `out${i}`, {avatar: av, fs: FS_OF(av), start: BOX, yaw0: PI / 2, vis: [[t0, T_RAN - 0.05]], moves: [mv(t0, t0 + 0.4, to)], posFn: (t) => (t < t0 + 0.4 ? [BOX[0] + (to[0] - BOX[0]) * cl((t - t0) / 0.4), 0.8 * Math.sin(PI * cl((t - t0) / 0.4)), BOX[2] + (to[2] - BOX[2]) * cl((t - t0) / 0.4)] : undefined), turns: [tn(t0 + 0.45, yawTo(to, LEO_LR))], keys: [k(0, CHEER), k(t0 + 0.5, 'idle')], faces: [f(0, 'joy')]});
});

// ================================================================ THE STREAM ROOM (inside the box): six kids on beanbags
const SR_VIS: [number, number][] = [[T_FOREVER0 - 0.05, T_ALONE - 0.05], [T_BEHIND - 0.05, K01 - 0.05]];
TAKEN.forEach((av, i) => {
	const b = BEANS[i];
	reg('stream', `bean${i}`, {avatar: av, fs: FS_OF(av), start: [b[0], 0.05, b[2] + 0.1], yaw0: yawTo(b, [0, 0, -STR.d / 2]), vis: SR_VIS, keys: [k(0, SIT({head: [d(10), 0, 0], la: [d(14), 0, d(-6)], ra: [d(14), 0, d(6)], rootY: -2.15}))], faces: [f(0, i % 2 ? 'teary' : 'worried')], ground: true});
});

// ================================================================ MUM'S ROOM (sting)
reg('mumroom', 'mumEnd', {avatar: 'mom', fs: 'mom', start: [0.4, 0, -0.6], yaw0: yawTo([0.4, 0, -0.6], PILLOW), vis: [[T_PILLOW - 0.05, END + 0.5]], keys: [k(0, 'idle'), k(T_PP2 - 0.3, SCARED, 'pop')], faces: [f(0, 'sleep'), f(T_PILLOW + 0.6, 'sus'), f(T_PP2 - 0.3, 'shock')]}, 'stand');
reg('parlour', 'mumSleep', {avatar: 'mom', fs: 'mom', start: [SOFA_P[0], 0, SOFA_P[2] - 0.15], yaw0: PI, vis: [[N21 - 0.05, T_PILLOW - 0.05]], keys: [k(0, SIT({head: [d(-30), 0, d(20)], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}))], faces: [f(0, 'sleep')], ground: true});
void [SH, stateOf, THREE, LIE, HUG, PRESENT_SHOW, Card, TYPE, TYPE2];

// ---------------------------------------------------------------- scene builders
const giftOpen = (t: number) => (t < T_OPENED ? 0 : cl((t - T_OPENED) / 0.5));
const MayaPar: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night focus={[0, 1, -1]} lamp={0.35} h={PAR.h} />
		<ambientLight intensity={0.4} color="#5a6cc8" />
		<pointLight position={[2.6, 2.2, -2.6]} color="#ffd08a" intensity={2.2} distance={6} />
		<Parlour t={t} />
		<Present p={GIFT} yaw={0.3} glowing />
		<Cast pl="mayapar" t={t} night />
		<Post night sat={0.1} />
	</>
);
const LeoPar: React.FC<{t: number}> = ({t}) => {
	const eve = false;
	const carded = t >= N07 - 0.1;
	return (
		<>
			<RoomLights night={eve} focus={[0, 1, -1]} lamp={1} h={PAR.h} />
			<pointLight position={[-1, 2.8, 1]} color="#ffe6c0" intensity={2.4} distance={10} decay={1.4} />
			<Parlour t={t} />
			{t >= T_UNDER - 0.1 && !(t >= N07 - 0.1 && t < N08 + 0.6) && <Present p={GIFT} yaw={0.3} glowing={t < N07} />}
			{carded && t < N08 + 0.6 && <WorldCard t={t} />}
			<Cast pl="parlour" t={t} night={eve} />
			<Post night={eve} sat={0.18} />
		</>
	);
};
/** the card in Leo's hands (in front of his chest) */
const WorldCard: React.FC<{t: number}> = ({t}) => {
	const a = ALL.parlour.leoGift;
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
const MayaRoom: React.FC<{t: number}> = ({t}) => {
	const morning = t < N02;
	return (
		<>
			<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={BED.h} />
			<pointLight position={[WIN_P[0] - 1.0, 2.0, WIN_P[2]]} color="#fff2dc" intensity={3} distance={9} decay={1.2} />
			<Bedroom t={t} who="jake" night={0} open={morning ? 1 : 0} wind={morning ? 1 : 0} />
			{morning && <Present p={[0.3, 0, -1.0]} yaw={0.5} open={1} />}
			<CutHeadset p={HEADSET} yaw={0.3} />
			<CamLight p={CAM_P} t={t} />
			<Cast pl="mayaroom" t={t} />
			<Post sat={0.14} />
		</>
	);
};
const ClassS: React.FC<{t: number}> = ({t}) => (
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
		<Corridor t={t} />
		<Cast pl="hall" t={t} />
		<Post sat={0.18} />
	</>
);
const Town: React.FC<{t: number}> = ({t}) => {
	const day = (t >= N06 - 0.1 && t < T_UNDER) || (t >= T_LOOKING + 0.5 && t < T_MAYA);
	const night = !day;
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, 0]} area={18} />
			{night && <pointLight position={[2, 6, 2]} intensity={3} color="#a8b8ff" distance={24} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 90, 400]} />
			<WinterStreet t={t} night={night ? 1 : 0} haleDoor={t >= N09 && t < T_MAYA ? 1 : 0} />
			<HouseRows t={t} night={night ? 1 : 0} z0={-48} z1={48} x={[-36, 36]} />
			<HouseRows t={t} night={night ? 1 : 0} z0={-40} z1={40} x={[-56, 56]} />
			<Cast pl="town" t={t} night={night} />
			<Post night={night} sat={night ? 0.06 : 0.2} />
		</>
	);
};
const LibraryS: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, 0]} lamp={1} h={LIB.h} />
		<pointLight position={[0, 3.6, 1]} intensity={3} color="#fff0d8" distance={14} decay={1.3} />
		<Library t={t} />
		<Cast pl="library" t={t} />
		<Post sat={0.16} />
	</>
);
const KidRoom: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night focus={[0, 1, -1]} lamp={0.8} h={BED.h} />
		<ambientLight intensity={0.9} color="#7a8ce8" />
		<pointLight position={[2.8, 1.4, 1.0]} color="#a070ff" intensity={2} distance={5} />
		<Bedroom t={t} who="jake" night={1} />
		<Laptop p={[2.9, 0.77, 1.3]} yaw={0} live zero />
		<Cast pl="kidroom" t={t} night />
		<Post night sat={-0.55} />
	</>
);
const Square: React.FC<{t: number}> = ({t}) => {
	const night = !(t >= N14 - 0.1 && t < T_EVERY) && !(t >= T_ASKED - 0.1 && t < N15);
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, -4]} area={20} />
			{night && <pointLight position={[0, 7, 4]} intensity={3} color="#a8b8ff" distance={30} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 90, 400]} />
			<TownSquare t={t} night={night ? 1 : 0} mode={liveNow(t) ? 'live' : 'count'} />
			<Cast pl="square" t={t} night={night} />
			<Post night={night} sat={night ? 0.08 : 0.2} />
		</>
	);
};
const LeoRoom: React.FC<{t: number}> = ({t}) => {
	const purple = t >= WT('n15', 'purple') - 0.1 && t < T_WHITE;
	return (
		<>
			<RoomLights night focus={[0, 1, -1]} lamp={0.4} h={BED.h} />
			<ambientLight intensity={0.45} color={purple ? '#7a3ad0' : '#5a6cc8'} />
			{purple && <pointLight position={[0, 2.6, 0]} color="#a040ff" intensity={4} distance={9} decay={1.2} />}
			{!purple && <pointLight position={[0, 2.6, 0]} color="#fff0e0" intensity={2} distance={9} decay={1.2} />}
			<Bedroom t={t} who="leo" night={1} />
			<Present p={BOX} yaw={0.2} open={giftOpen(t)} glowing={purple} />
			<Laptop p={LAPTOP} yaw={t < T_TURNED + 0.2 ? PI - 0.3 : PI - 0.3 + cl((t - T_TURNED - 0.2) / 0.5) * (yawTo([LAPTOP[0], 0, LAPTOP[2]], KAI_P) - PI + 0.3)} live />
			<Cast pl="leoroom" t={t} night />
			<Post night sat={0.08} />
		</>
	);
};
const Stream: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night focus={[0, 1, 0]} lamp={0.2} h={STR.h} />
		<StreamRoom t={t} />
		<Cast pl="stream" t={t} night />
		<Post night sat={0.1} />
	</>
);
const MumRoom: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={BED.h} />
		<pointLight position={[WIN_P[0] - 1.0, 2.0, WIN_P[2]]} color="#fff2dc" intensity={3} distance={9} decay={1.2} />
		<Bedroom t={t} who="jake" night={0} />
		<Present p={[PILLOW[0], PILLOW[1] - 0.05, PILLOW[2] + 0.25]} yaw={0.4} s={0.7} glowing />
		<Cast pl="mumroom" t={t} />
		<Post sat={0.12} />
	</>
);
const SMP = (t: number) => <MayaPar t={t} />;
const SLP = (t: number) => <LeoPar t={t} />;
const SMR = (t: number) => <MayaRoom t={t} />;
const SC = (t: number) => <ClassS t={t} />;
const SHL = (t: number) => <Hall t={t} />;
const ST = (t: number) => <Town t={t} />;
const SL = (t: number) => <LibraryS t={t} />;
const SK = (t: number) => <KidRoom t={t} />;
const SQ = (t: number) => <Square t={t} />;
const SLR = (t: number) => <LeoRoom t={t} />;
const SSR = (t: number) => <Stream t={t} />;
const SMU = (t: number) => <MumRoom t={t} />;
const hd = (pl: Place, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
const mid = (pl: Place, a: string, b: string, up = -0.3) => (t: number): V3 => {
	const p = hd(pl, a, t, up);
	const q = hd(pl, b, t, up);
	return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
};

// ---------------------------------------------------------------- shots
// n01: the sky over the town at night -> down to a house -> in through the parlour window (Maya, last year)
S(0, drone([
	st(0, [0, 2, 0], 0.35, 62, 70, {fov: 50}),
	st(0.95, [-8, 3, 0], -PI / 2 + 0.3, 30, 26, {fov: 50}),
	st(1.6, [-11.3, 2.0, -1.0], -PI / 2 + 0.05, 6, 2.2, {fov: 52}),
]), 'town', ST);
S(1.6, drone([st(1.6, [0.4, 1.0, -0.6], -PI / 2 - 0.5, 14, 6.0, {fov: 56}), st(T_TREE, [1.4, 0.9, -1.8], -PI / 2 + 0.2, 16, 4.6, {fov: 54})]), 'mayapar', SMP);
S(T_TREE + 0.6, onA('mayapar', 'maya', T_TREE + 0.7, {yaw: 0.9, dist: 3.0, pitch: 14, up: -0.4, fov: 48, push: -0.1}), 'mayapar', SMP);
// "by the morning, that kid is gone": her room, window open, the box empty
S(T_MORNING - 0.05, drone([st(T_MORNING - 0.05, [0.0, 1.0, -1.2], -0.75, 14, 4.6, {fov: 56, creep: 0.5, drift: 4})]), 'mayaroom', SMR);
// n02: nobody sees who brings it: the search on the street at night; the purple paper, the bow; the card
S(N02 - 0.05, drone([st(N02 - 0.05, [-2, 1.5, 0], PI / 2 - 0.5, 14, 12, {fov: 50, creep: 1.0, drift: -3})]), 'town', ST);
S(T_PAPER - 0.05, drone([st(T_PAPER - 0.05, [GIFT[0], 0.35, GIFT[2]], 0.6, 22, 2.4, {fov: 46, drift: 8})]), 'mayapar', SMP);
S(T_CARD - 0.05, drone([st(T_CARD - 0.05, [GIFT[0] + 0.1, 0.6, GIFT[2] + 0.1], 0.3, 50, 1.6, {fov: 40, creep: 0.2})]), 'mayapar', SMP);
// n03: six presents, six Christmases, six kids: the posters in the school corridor
S(N03 - 0.05, drone([st(N03 - 0.05, [POSTERS_X - 1.5, 1.7, -HALL.d / 2 + 0.2], 0.35, 6, 3.6, {fov: 50}), st(WT('n03', 'six', 2), [POSTERS_X + 1.2, 1.7, -HALL.d / 2 + 0.2], -0.3, 6, 3.6, {fov: 50})]), 'hall', SHL);
S(WT('n03', 'six', 2) - 0.05, drone([st(WT('n03', 'six', 2) - 0.05, [POSTERS_X, 1.6, -HALL.d / 2 + 0.2], 0.05, 4, 6.5, {fov: 52, creep: 0.6})]), 'hall', SHL);
// n04: Leo didn't believe it (laughing in class); Mum works nights; just him and the TV: ORBIT 360 round Leo on the sofa
S(N04 - 0.05, drone([st(N04 - 0.05, [-1.1, 1.1, 2.4], PI + 0.35, 30, 4.8, {fov: 54, drift: 4})]), 'class', SC);
S(T_NIGHTS - 0.05, onTwo('parlour', 'leoSofa', 'mumGo', T_NIGHTS, {dist: 5.0, pitch: 14, fov: 54}), 'parlour', SLP);
S(T_TV - 0.05, ring((t) => hd('parlour', 'leoSofa', t, -0.6), T_TV - 0.05, N06 - T_TV, {yaw0: PI, dist: 3.0, pitch: 26, fov: 54}), 'parlour', SLP);
// n06: three days before Christmas: Leo walks home; under his tree: the present; purple paper; purple bow
S(N06 - 0.05, run('town', 'leoHome', {yaw: PI + 0.6, dist: 5.6, pitch: 8, fov: 52, up: -0.4}), 'town', ST);
S(T_UNDER - 0.05, onA('parlour', 'leoGift', T_UNDER + 1.3, {off: 0.7, dist: 3.6, pitch: 16, up: -0.4, fov: 52}), 'parlour', SLP);
S(T_PP - 0.05, drone([st(T_PP - 0.05, [GIFT[0], 0.4, GIFT[2]], -1.2, 18, 2.6, {fov: 46, drift: -6})]), 'parlour', SLP);
// l01 / m01: "Mum? Did you get me something?" / "Get you what, baby? I'm at work."
S(L01 - 0.05, onA('parlour', 'leoGift', L01, {off: 0.9, dist: 3.0, pitch: 10, up: -0.4, fov: 46, push: -0.1}), 'parlour', SLP);
S(M01 - 0.05, onA('town', 'mumWork', M01, {dist: 3.2, off: 0.3, pitch: 6, up: -0.3, fov: 46, push: -0.1}), 'town', ST);
// n07: the card: open me alone; Christmas Eve; midnight
S(N07 - 0.05, onA('parlour', 'leoGift', N07, {dist: 2.6, off: 0.35, pitch: 18, up: -0.5, fov: 44, push: -0.12}), 'parlour', SLP);
S(T_MIDNIGHT - 0.05, onA('parlour', 'leoGift', T_MIDNIGHT, {dist: 2.4, off: -0.3, pitch: 4, up: -0.1, fov: 42, push: -0.08}), 'parlour', SLP);
// n08: he didn't open it; went looking for answers
S(N08 - 0.05, drone([st(N08 - 0.05, [1.8, 1.0, -0.6], 1.4, 14, 5.0, {fov: 54, drift: 4})]), 'parlour', SLP);
S(T_LOOKING + 0.55, run('town', 'leoOut', {yaw: -0.6, dist: 5.4, pitch: 8, fov: 52, up: -0.4}), 'town', ST);
// n09: Maya's house (the door); Maya (her poster); her room the same
S(N09 - 0.05, drone([st(N09 - 0.05, [-9.5, 1.6, 0.3], PI / 2 - 0.55, 8, 7.5, {fov: 52, creep: 1.0})]), 'town', ST);
S(T_MAYA - 0.05, drone([st(T_MAYA - 0.05, [POSTERS_X + 2.6, 1.6, -HALL.d / 2 + 0.2], 0.0, 2, 1.9, {fov: 44, creep: 0.2})]), 'hall', SHL);
S(T_KEEPS - 0.05, drone([st(T_KEEPS - 0.05, [0.2, 1.1, 0.2], 0.4, 18, 5.6, {fov: 58, drift: -5})]), 'mayaroom', SMR);
// m02: "I only went downstairs for one minute...": ORBIT 360 round her and Leo
S(M02 - 0.05, ring(mid('mayaroom', 'mum2', 'leoM'), M02 - 0.05, N10 - M02, {yaw0: yawTo(MUM2, LEO_MR) - PI / 2, dist: 3.0, pitch: 10, fov: 52}), 'mayaroom', SMR);
// n10: the desk, the headset, the wire cut clean; up in the corner, a purple light; like a camera
S(N10 - 0.05, onA('mayaroom', 'leoM', N10 + 0.6, {off: 0.5, dist: 3.4, pitch: 12, up: -0.4, fov: 52}), 'mayaroom', SMR);
S(T_WIRE - 0.3, drone([st(T_WIRE - 0.3, [HEADSET[0] + 0.15, HEADSET[1], HEADSET[2]], -0.4, 34, 1.3, {fov: 44, creep: 0.15})]), 'mayaroom', SMR);
S(T_CORNER - 0.05, drone([st(T_CORNER - 0.05, [CAM_P[0], CAM_P[1] - 0.6, CAM_P[2]], -0.7, -16, 3.6, {fov: 50, creep: 0.8})]), 'mayaroom', SMR);
S(T_CAMERA - 0.05, onA('mayaroom', 'leoM', T_CAMERA, {yaw: PI - 0.4, dist: 3.0, pitch: -4, up: -0.3, fov: 46, push: -0.1}), 'mayaroom', SMR);
// n11: the library; the old newspapers; a boy with big headphones; Kai Cenat
S(N11 - 0.05, drone([st(N11 - 0.05, [0, 1.4, 1.5], 0.2, 16, 9.5, {fov: 56, creep: 1.2})]), 'library', SL);
S(T_PAPERS - 0.05, onA('library', 'leoL', T_PAPERS + 0.3, {off: 0.6, dist: 2.8, pitch: 26, up: -0.4, fov: 48}), 'library', SL);
S(T_BOY - 0.05, drone([st(T_BOY - 0.05, [NEWS_DESK[0] - 0.4, 0.82, NEWS_DESK[2] + 0.05], 0.0, 62, 1.25, {fov: 44, creep: 0.12})]), 'library', SL);
S(T_KAI1 - 0.05, SH(drone([st(T_KAI1 - 0.05, [NEWS_DESK[0] - 0.4, 0.82, NEWS_DESK[2] + 0.0], 0.0, 70, 0.95, {fov: 40, creep: 0.1})]), 0.01, T_KAI1, T_KAI1 + 0.4), 'library', SL);
// n12: twenty years ago: Kai streams every night; nobody watched (0 watching); "if nobody watches me..."; gone
S(N12 - 0.05, drone([st(N12 - 0.05, [2.8, 0.9, 1.6], PI - 0.5, 14, 3.4, {fov: 54, drift: 4})]), 'kidroom', SK);
S(T_NOBODY - 0.05, drone([st(T_NOBODY - 0.05, [2.9, 0.95, 1.3], 0.45, 22, 1.5, {fov: 44, creep: 0.15})]), 'kidroom', SK);
S(T_SAID - 0.05, onA('kidroom', 'kaiKid', T_SAID, {off: 0.6, dist: 2.0, pitch: 10, up: -0.2, fov: 44, push: -0.12}), 'kidroom', SK);
S(T_GONE - 0.05, drone([st(T_GONE - 0.05, [2.8, 0.8, 1.2], 0.5, 18, 2.0, {fov: 54, drift: -3})]), 'kidroom', SK);
// n13: Leo got it; he takes them to watch him (the purple room); forever; he only comes when you're alone
S(N13 - 0.05, onA('library', 'leoL', N13 + 0.3, {yaw: 0.45, dist: 3.0, pitch: 6, up: -0.3, fov: 46, push: -0.12}), 'library', SL);
S(T_FOREVER0 - 0.05, drone([st(T_FOREVER0 - 0.05, [0, 0.8, 1.6], PI + 0.1, 18, 6.0, {fov: 56, creep: 0.8})]), 'stream', SSR);
S(T_ALONE - 0.05, drone([st(T_ALONE - 0.05, [LEO_PAPER[0], 1.0, LEO_PAPER[2]], 0.5, 34, 6.5, {fov: 52, creep: -1.0})]), 'library', SL);
// n14: the mayor (day, the square); the countdown crowd (night); the big screen; Leo asks
S(N14 - 0.05, run('square', 'leoSq', {yaw: PI / 2 + 0.7, dist: 6.0, pitch: 10, fov: 52, up: -0.4}), 'square', SQ);
S(T_EVERY - 0.05, drone([st(T_EVERY - 0.05, [0, 1.6, 0], 0.1, 20, 13, {fov: 54, drift: 3})]), 'square', SQ);
S(T_SCREEN - 0.05, drone([st(T_SCREEN - 0.05, [0, 5.0, SQ_SCREEN[2]], 0.15, 4, 11, {fov: 52, creep: 1.0})]), 'square', SQ);
S(T_ASKED - 0.05, onTwo('square', 'leoSq', 'mayor', T_ASKED, {dist: 4.4, pitch: 8, fov: 50}), 'square', SQ);
// l02: "Can I have the big screen at midnight?": ORBIT 360 round Leo and the mayor
S(L02 - 0.05, ring(mid('square', 'leoSq', 'mayor'), L02 - 0.05, N15 - L02, {yaw0: yawTo(LEO_SQ, MAYOR_P) + PI / 2, dist: 3.6, pitch: 10, fov: 52}), 'square', SQ);
// n15: Christmas Eve: Leo's room goes purple; the present opens; out climbs Kai Cenat
S(N15 - 0.05, drone([st(N15 - 0.05, [0.8, 1.1, -0.2], 0.9, 20, 5.2, {fov: 58, drift: 4})]), 'leoroom', SLR);
S(T_OPENED - 0.05, drone([st(T_OPENED - 0.05, [BOX[0], 0.5, BOX[2]], 1.0, 24, 2.2, {fov: 48, creep: 0.3})]), 'leoroom', SLR);
S(T_CLIMB - 0.05, drone([st(T_CLIMB - 0.05, [BOX[0], 1.4, BOX[2]], 1.1, -4, 4.8, {fov: 58, drift: 3})]), 'leoroom', SLR);
// n16: the description: tall (wide, low); thin; headphones; grin; purple eyes; behind him, inside the box: the six
S(N16 - 0.05, onTwo('leoroom', 'kaiR', 'leoR', N16, {dist: 4.6, pitch: 8, fov: 60}), 'leoroom', SLR);
S(T_THIN - 0.05, onA('leoroom', 'kaiR', T_THIN, {dist: 4.2, yaw: 0.3, pitch: 0, up: 1.05, fov: 52, push: -0.1}), 'leoroom', SLR);
S(T_PHONES - 0.05, onA('leoroom', 'kaiR', T_PHONES, {dist: 3.4, off: -0.3, pitch: 4, up: 0.10, fov: 44, push: -0.08}), 'leoroom', SLR);
S(T_GRIN - 0.05, onA('leoroom', 'kaiR', T_GRIN, {dist: 3.8, off: 0.1, pitch: 4, up: 1.05, fov: 40, push: -0.08}), 'leoroom', SLR);
S(T_EYES - 0.05, onA('leoroom', 'kaiR', T_EYES, {dist: 3.6, off: -0.05, pitch: 4, up: 1.09, fov: 36, push: -0.06}), 'leoroom', SLR);
S(T_BEHIND - 0.05, drone([st(T_BEHIND - 0.05, [0, 0.8, 1.8], PI + 0.3, 26, 6.4, {fov: 56, creep: 1.0})]), 'stream', SSR);
// k01: "You're alone. Now you watch me." (shake)
S(K01 - 0.05, SH(onA('leoroom', 'kaiR', K01, {dist: 4.2, off: 0.1, pitch: -2, up: 0.45, fov: 50, push: -0.4}), 0.05, K01, K01 + 0.8), 'leoroom', SLR);
// n17: but Leo wasn't alone; he turned his laptop round; live on the big screen; the whole town watching
S(N17 - 0.05, onA('leoroom', 'leoR', N17, {dist: 3.0, off: 0.3, pitch: 6, up: -0.3, fov: 46, push: -0.1}), 'leoroom', SLR);
S(T_TURNED - 0.05, drone([st(T_TURNED - 0.05, [LAPTOP[0], LAPTOP[1] + 0.25, LAPTOP[2]], 2.4, 18, 1.8, {fov: 46, drift: -10})]), 'leoroom', SLR);
S(T_LIVE - 0.05, drone([st(T_LIVE - 0.05, [0, 5.0, SQ_SCREEN[2]], 0.2, 2, 12, {fov: 54, creep: -1.2})]), 'square', SQ);
S(T_TOWN - 0.05, drone([st(T_TOWN - 0.05, [0, 1.6, 0], PI - 0.3, 22, 11, {fov: 54, drift: 5})]), 'square', SQ);
// l03: "You wanted viewers? You've got them.": ORBIT 360 round Leo and Kai Cenat
S(L03 - 0.05, ring(mid('leoroom', 'kaiR', 'leoR', -0.6), L03 - 0.05, N18 - L03 + 0.4, {yaw0: yawTo(KAI_P, LEO_LR) + PI / 2, dist: 3.0, pitch: 8, fov: 58}), 'leoroom', SLR);
// n18: he stares at the screen; the chat; hearts everywhere; for the first time in twenty years; people watching him
S(N18 + 0.35, onA('leoroom', 'kaiR', N18 + 0.4, {yaw: yawTo(KAI_P, LAPTOP) + 0.2, dist: 4.0, pitch: 0, up: 1.05, fov: 44, push: -0.08}), 'leoroom', SLR);
S(T_CHAT - 0.05, drone([st(T_CHAT - 0.05, [LAPTOP[0], LAPTOP[1] + 0.22, LAPTOP[2]], yawTo([LAPTOP[0], 0, LAPTOP[2]], KAI_P), 8, 1.1, {fov: 44, creep: 0.12})]), 'leoroom', SLR);
S(T_HEARTS - 0.05, drone([st(T_HEARTS - 0.05, [0, 1.6, 1], PI - 0.2, 12, 8, {fov: 54, drift: -4})]), 'square', SQ);
S(T_FIRST - 0.05, onA('leoroom', 'kaiR', T_FIRST, {yaw: yawTo(KAI_P, LAPTOP) - 0.2, dist: 3.7, pitch: 2, up: 1.07, fov: 40, push: -0.06}), 'leoroom', SLR);
S(T_PEOPLE - 0.05, drone([st(T_PEOPLE - 0.05, [0, 1.6, 2], 0.3, 34, 14, {fov: 54, drift: 4})]), 'square', SQ);
// k02: "W chat."
S(K02 - 0.05, onA('leoroom', 'kaiR', K02, {yaw: yawTo(KAI_P, LEO_LR), dist: 4.2, pitch: 0, up: 0.35, fov: 48, push: -0.2}), 'leoroom', SLR);
// n19: purple -> white; he pulls the six out of the box; they run home through the snow in their socks
S(N19 - 0.05, onA('leoroom', 'kaiR', N19 + 0.2, {dist: 3.6, off: 0.0, pitch: 4, up: 1.07, fov: 38, push: -0.05}), 'leoroom', SLR);
S(T_PULLED - 0.05, drone([st(T_PULLED - 0.05, [BOX[0] - 0.5, 1.0, BOX[2] + 0.6], 0.6, 22, 5.6, {fov: 58, drift: 4})]), 'leoroom', SLR);
S(T_RAN - 0.05, drone([st(T_RAN - 0.05, [0, 1.2, -3], 0.15, 14, 11, {fov: 54, creep: 1.2})]), 'town', ST);
// n20: every Christmas Eve at midnight the whole town watches: ORBIT 360 over the crowd; nobody misses it
S(N20 - 0.05, ring(() => [0, 1.4, -1], N20 - 0.05, T_NOBODY2 - N20, {yaw0: 0.3, dist: 12, pitch: 20, fov: 54}), 'square', SQ);
S(T_NOBODY2 - 0.05, drone([st(T_NOBODY2 - 0.05, [0, 3.0, -4], 0.0, 10, 16, {fov: 54, creep: 1.0})]), 'square', SQ);
// n21: this year Mum forgot (asleep on the sofa); this morning, on her pillow: a present
S(N21 - 0.05, drone([st(N21 - 0.05, [SOFA_P[0], 0.8, SOFA_P[2]], 0.3, 14, 3.6, {fov: 54, drift: 4})]), 'parlour', SLP);
S(T_PILLOW - 0.05, onTwo('mumroom', 'mumEnd', 'mumEnd', T_PILLOW, {yaw: 0.6, dist: 4.4, pitch: 12, fov: 54}), 'mumroom', SMU);
S(T_PP2 - 0.05, drone([st(T_PP2 - 0.05, [PILLOW[0], PILLOW[1] + 0.2, PILLOW[2] + 0.25], 0.4, 26, 2.2, {fov: 46, creep: 0.35})]), 'mumroom', SMU);

SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
void [DESK_POS, MODEL];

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
export const CenatShort: React.FC = () => (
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
