/**
 * "The Snowman Moves Closer To Your Door" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~126 s. A mystery thriller.
 * Rule: every snowman you build moves one step closer to your door by morning; it knocks three times; the kid who opens is gone.
 * Seven snowmen in the park (the missing kids' things on them), all facing Holt's Bakery (too warm for them). Leo gets one he
 * never built. The 1986 photo: Tommy Holt, the baker's little brother, built the first one. Leo works it out: it comes for the
 * DOOR. He and Mum carry their front door to the bakery, next to the ovens. Midnight: it walks in, knocks twice, melts:
 * inside is Tommy. The seven in the park fall apart, seven kids run home. Sting: a new snowman wearing Mum's hat.
 * Playbook section 12: sky opening through a window, 5 places, crowds, 5 full 360 orbits.
 */
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {TodLights} from '../town1/Sets';
import {std} from '../town1/Sets';
import {LEO_FRONT, WinterStreet} from '../numbers/Winter';
import {RoomLights} from '../speed/SpeedSets';
import {GlbLoader} from '../scarecrow/Glb';
import {
	ALL, Cast, CHEER, cl, d, drone, END, f, FPS, headOf, k, mv, onA, onTwo, orbit, PI, Post, reg, ROOM_BOX, run,
	S, SCARED, SH, SHOTS, SHOT_INFO, st, stateOf, tn, WAVE, yawTo, HANDS_HIPS, SIT, LOOK_DOWN, LOOK_UP, Place, PhoneProp, WT, LS, lerp,
} from './core';
import {BED, Bedroom, HouseRows, PAR, Parlour, SOFA_P, WIN_P} from '../cenat/Sets';
import {BAK, Bakery, BAKERY_FRONT, DOOR_STAND, DoorSlab, HeadWear, OVENS, Park, PARK_KIDS, PARK_MEN, PHOTO_P, SHOP_DOOR, Snowman} from './SnowSets';
import FILES from './facefiles.json';

export const SNOW_FPS = FPS;
export const SNOW_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.14) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const L3 = (a: V3, b: V3, x: number): V3 => [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];

// ---------------------------------------------------------------- times (public/snow/timings.json)
const N01 = LS('n01');
const T_BUILD = WT('n01', 'build');
const T_STEP1 = WT('n01', 'one');
const N02 = LS('n02');
const T_LOOKING = WT('n02', 'looking');
const T_REACH = WT('n02', 'and');
const T_KNOCKS = WT('n02', 'knocks');
const T_THREE = WT('n02', 'three');
const N03 = LS('n03');
const T_OPENS = WT('n03', 'opens');
const T_NEVER = WT('n03', 'never');
const N04 = LS('n04');
const T_FULL = WT('n04', 'full');
const T_SEVEN = WT('n04', 'seven');
const T_ONEFOR = WT('n04', 'one');
const N05 = LS('n05');
const N06 = LS('n06');
const T_BUT = WT('n06', 'but');
const T_LOOKED = WT('n06', 'looked');
const T_THERE = WT('n06', 'and');
const T_COAL = WT('n06', 'coal');
const T_GRIN = WT('n06', 'long') - 0.2;
const T_SCARF = WT('n06', 'red') - 0.3;
const L01 = LS('l01');
const M01 = LS('m01');
const N07 = LS('n07');
const T_AFTER = WT('n07', 'the', 1);
const T_COUNTED = WT('n07', 'leo');
const T_TEN = WT('n07', 'ten');
const N08 = LS('n08');
const T_PARK = WT('n08', 'first');
const N09 = LS('n09');
const T_BOBBLE = WT('n09', 'bobble') - 0.25;
const T_GLASSES = WT('n09', 'pair') - 0.15;
const T_FOOTBALL = WT('n09', 'football') - 0.15;
const T_THINGS = WT('n09', 'things');
const N10 = LS('n10');
const T_TOWARDS = WT('n10', 'towards');
const N11 = LS('n11');
const L02 = LS('l02');
const B01 = LS('b01');
const N12 = LS('n12');
const T_PHOTO = WT('n12', 'a');
const T_UNDER = WT('n12', 'under');
const B02 = LS('b02');
const N13 = LS('n13');
const T_DOOR = WT('n13', 'door') - 0.6;
const N14 = LS('n14');
const T_SO = WT('n14', 'so');
const N15 = LS('n15');
const T_STOOD = WT('n15', 'and');
const N16 = LS('n16');
const T_STEPS = WT('n16', 'step');
const T_DOWN = WT('n16', 'down');
const T_PASTPARK = WT('n16', 'past');
const T_IN = WT('n16', 'and');
const N17 = LS('n17');
const T_THIN = WT('n17', 'thin');
const T_EAR = WT('n17', 'with');
const N18 = LS('n18');
const T_ONCE = WT('n18', 'once');
const T_TWICE = WT('n18', 'twice');
const N19 = LS('n19');
const T_MELT = WT('n19', 'melt');
const N20 = LS('n20');
const T_HEAD = WT('n20', 'head');
const T_ARMS = WT('n20', 'arms');
const T_INSIDE = WT('n20', 'and');
const B03 = LS('b03');
const N21 = LS('n21');
const T_FELL = WT('n21', 'fell');
const T_KIDS = WT('n21', 'kids') - 0.3;
const T_RAN = WT('n21', 'and');
const N22 = LS('n22');
const T_NEVERFAR = WT('n22', 'they');
const N23 = LS('n23');
const T_NEWMAN = WT('n23', 'and');
const T_HAT = WT('n23', 'it', 0);

// ---------------------------------------------------------------- poses
const P_KNOCK = P({ra: [d(90), 0, 0], re: [d(30), 0, 0]});
const THINK = P({rh: [0.25, 1.05, -0.55], hw: [0, 1, 0], head: [d(10), 0, d(-8)], la: [d(10), 0, d(-6)]});
const IDEA_UP = P({ra: [d(150), 0, d(-10)], re: [d(40), 0, 0], head: [d(14), 0, 0], torso: [d(4), 0, 0]});
const CALL = P({lh: [-0.4, 1.3, -0.7], rh: [0.4, 1.3, -0.7], hw: [1, 1, 0], head: [d(14), 0, 0]}); // hands round mouth
const COUNT = P({ra: [d(80), 0, d(-20)], re: [d(40), 0, 0], la: [d(60), 0, d(10)], le: [d(70), 0, 0], head: [d(-6), 0, 0]});
const CARRY = P({lh: [-0.75, 0.2, -1.1], rh: [0.75, 0.2, -1.1], hw: [1, 1, 0], head: [d(-4), 0, 0]});
const LIFT = P({lh: [-0.8, 0.7, -1.0], rh: [0.8, 0.7, -1.0], hw: [1, 1, 0], head: [d(6), 0, 0], waist: [d(-6), 0, 0]});
const MUG = P({rh: [0.2, 0.6, -0.9], lh: [-0.2, 0.55, -0.9], hw: [1, 1, 0], head: [d(-4), 0, 0]});
const BAKE = P({lh: [-0.35, 0.3, -1.2], rh: [0.35, 0.3, -1.2], hw: [1, 1, 0], head: [d(-20), 0, 0], waist: [d(-6), 0, 0]});
const SAD = P({head: [d(-22), 0, d(6)], la: [d(10), 0, d(-4)], ra: [d(10), 0, d(4)], torso: [d(-4), 0, 0]});
const CURL = P({ll: [d(100), 0, d(-6)], rl: [d(100), 0, d(6)], lk: [d(-130), 0, 0], rk: [d(-130), 0, 0], rootY: -1.9, waist: [d(-30), 0, 0], head: [d(-20), 0, 0], la: [d(60), 0, d(30)], le: [d(100), 0, 0], ra: [d(60), 0, d(-30)], re: [d(100), 0, 0]});
const CURL2 = P({...CURL, head: [d(-16), d(8), 0]});
const KNEEL = P({ll: [d(90), 0, d(-6)], rl: [d(10), 0, d(6)], lk: [d(-100), 0, 0], rk: [d(-90), 0, 0], rootY: -0.9, waist: [d(-14), 0, 0], head: [d(-20), 0, 0], la: [d(40), 0, d(-6)], ra: [d(40), 0, d(6)]});
const KHUG = P({...KNEEL, lh: [-0.45, 0.3, -1.0], rh: [0.45, 0.3, -1.0], hw: [1, 1, 0], head: [d(-10), 0, 0]});
const HUG = P({lh: [-0.45, 0.55, -1.0], rh: [0.45, 0.55, -1.0], hw: [1, 1, 0], head: [d(4), 0, 0]});
const WINDOW = P({lh: [-0.4, 0.55, -1.25], rh: [0.4, 0.55, -1.25], hw: [1, 1, 0], head: [d(-6), 0, 0]});
const BALL = P({ra: [d(160), 0, d(-10)], re: [d(40), 0, 0], head: [d(4), 0, 0], torso: [d(-6), 0, 0]});

const MUMHAT = () => (
	<group position={[0, 0.08, 0]}>
		<HeadWear w="mumhat" r={0.82} />
	</group>
);
const RedScarf = () => (
	<group position={[0, 0.98, 0]}>
		<mesh rotation={[PI / 2, 0, 0]} scale={[1.15, 0.65, 1]} material={std('#c8282a', 0.95)}>
			<torusGeometry args={[0.62, 0.18, 10, 26]} />
		</mesh>
		<mesh position={[0.32, -0.5, -0.55]} rotation={[0.1, 0, 0.1]} material={std('#c8282a', 0.95)}>
			<boxGeometry args={[0.3, 0.9, 0.1]} />
		</mesh>
	</group>
);

// ================================================================ THE STREET
// Leo's house: front wall at x = LEO_FRONT (9.5), door at z = 0, facing -x. Nora's house (old victim): front at x = -11.7.
const DOOR_L: V3 = [LEO_FRONT - 0.9, 0, 0.0]; // the snowman's last step in front of Leo's door
const YARD0: V3 = [6.9, 0, -3.4]; // where it first stood
const stepPos = (n: number): V3 => L3(YARD0, DOOR_L, Math.min(1, n / 12));
/** number of steps by time (it only moves between shots) */
const yardSteps = (t: number) => (t < N07 ? 0 : t < T_AFTER ? 1 : t < N14 ? 2 : 11);
// the walk at midnight: out of the yard, down the street towards the park end of town (-z)
const WALK0: V3 = stepPos(11);
const WALK_PATH: V3[] = [WALK0, [6.6, 0, -1.2], [4.8, 0, -2.4], [3.0, 0, -8], [2.0, 0, -22]];
const walkAt = (t: number): {p: V3; yaw: number} => {
	const u = cl((t - N16) / (T_PASTPARK - N16 - 0.2));
	const segs = WALK_PATH.length - 1;
	const x = u * segs;
	const i = Math.min(segs - 1, Math.floor(x));
	const fr = x - i;
	// step-like motion: snaps forward in hops (the "step. step. step.")
	const hop = Math.floor(fr * 4) / 4 + sm4(fr * 4 - Math.floor(fr * 4)) / 4;
	return {p: L3(WALK_PATH[i], WALK_PATH[i + 1], hop), yaw: yawTo(WALK_PATH[i], WALK_PATH[i + 1])};
};
function sm4(x: number) {
	const y = cl((x - 0.55) / 0.45);
	return y * y * (3 - 2 * y);
}
const NORA_DOOR: V3 = [-11.2, 0, 0.6];
const NORA0: V3 = [-7.4, 0, 3.4];
const noraMan = (t: number): V3 => (t < T_STEP1 ? NORA0 : t < N02 ? L3(NORA0, NORA_DOOR, 0.12) : t < T_REACH ? L3(NORA0, NORA_DOOR, 0.45) : L3(NORA0, NORA_DOOR, 0.86));

ROOM_BOX.leoroom = [[-BED.w / 2 + 0.3, 0.35, -BED.d / 2 + 0.3], [BED.w / 2 - 0.3, BED.h - 0.3, BED.d / 2 - 0.3]];
ROOM_BOX.parlour = [[-PAR.w / 2 + 0.3, 0.35, -PAR.d / 2 + 0.3], [PAR.w / 2 - 0.3, PAR.h - 0.3, PAR.d / 2 - 0.3]];
ROOM_BOX.bakery = [[-BAK.w / 2 + 0.3, 0.35, -BAK.d / 2 + 0.3], [BAK.w / 2 - 0.3, BAK.h - 0.3, BAK.d / 2 - 0.3]];

const AV = ['mia', 'theo', 'tess', 'ben', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5', 'milo', 'zoe', 'skye', 'dex', 'red', 'jax'];
const FS_OF = (av: string) => (['mia', 'tess', 'nora', 'zoe', 'skye', 'lily', 'dex', 'footy'].includes(av) ? 'girl' : 'crowd');
const ADULTS = ['dad', 'mom', 'doug', 'rosa', 'gary', 'grandad', 'grandma', 'mayor', 'lunchlady', 'doctor', 'fogg'];

// n01-n03: Nora (an earlier year): she built one; it knocks; she opens; gone
reg('town', 'nora', {
	avatar: 'nora', fs: 'girl', start: [-8.4, 0, 2.6], yaw0: yawTo([-8.4, 0, 2.6], NORA0), vis: [[N01 - 0.1, T_STEP1 - 0.05]],
	keys: [k(0, P({ra: [d(60), 0, d(-20)], re: [d(40), 0, 0], la: [d(60), 0, d(20)], le: [d(40), 0, 0], head: [d(-10), 0, 0]})), k(T_BUILD, CHEER, 'pop')],
	faces: [f(0, 'happy'), f(T_BUILD, 'joy')],
});
reg('town', 'noraDoor', {
	avatar: 'nora', fs: 'girl', start: [-11.9, 0.36, 0.6], yaw0: PI / 2, vis: [[T_OPENS - 0.05, T_NEVER - 0.05]],
	moves: [mv(T_OPENS, T_OPENS + 0.4, [-11.4, 0.36, 0.6])],
	keys: [k(0, 'idle'), k(T_OPENS + 0.3, SCARED, 'pop')], faces: [f(0, 'sus'), f(T_OPENS + 0.3, 'terror')],
});
// n05 / day street: kids playing (snowballs, sledging), NOBODY building; parents watching
const DAY_VIS: [number, number][] = [[N05 - 0.05, N06 - 0.05], [N08 - 0.05, T_PARK - 0.05]];
[[-2.2, 6, 0], [-0.6, 3.6, PI], [1.6, 7, PI + 0.5], [2.4, 3.2, 0.3], [-4.6, 10, PI / 2], [4.6, 11, -PI / 2], [-1.4, 12, 0.5], [1.0, 14.5, PI]].forEach(([x, z, y], i) => {
	const av = AV[(i * 4 + 1) % AV.length];
	reg('town', `play${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: y, vis: DAY_VIS, keys: [k(0, i % 2 ? BALL : CHEER), k(1.2 + hash(i), 'idle'), ...[N05 + 0.2 + hash(i) * 0.5, N08 + hash(i) * 0.5].map((tt, j) => k(tt, (i + j) % 2 ? BALL : CHEER, 'pop'))], faces: [f(0, 'laugh')]}, 'stand');
});
[[-4.5, 1, PI / 2, 'mom'], [4.4, 5, -PI / 2, 'dad'], [-4.4, 16, PI / 2, 'grandma']].forEach(([x, z, y, av], i) =>
	reg('town', `ad${i}`, {avatar: av as string, fs: FS_OF(av as string), start: [x as number, 0, z as number], yaw0: y as number, vis: DAY_VIS, keys: [k(0, i === 1 ? P({ra: [d(40), 0, d(-10)], re: [d(70), 0, 0], head: [d(-4), d(20), 0]}) : 'idle'), k(N05 + 1.2, {head: [d(-6), 0, d(12)]})], faces: [f(0, 'smile'), f(N05 + 1.0, 'worried')]}, 'stand'),
);
// n07: Leo in the yard counting the steps
reg('town', 'leoCount', {
	avatar: 'kai', fs: 'leo', start: [8.6, 0.0, 0.9], yaw0: yawTo([8.6, 0, 0.9], stepPos(2)), vis: [[T_AFTER - 0.05, N08 - 0.05]],
	keys: [k(0, LOOK_DOWN), k(T_COUNTED, COUNT, 'pop'), k(T_COUNTED + 0.4, P({...COUNT, re: [d(60), 0, 0]})), k(T_TEN, {...SCARED, head: [d(-4), 0, 0]}, 'pop')],
	faces: [f(0, 'sus'), f(T_COUNTED, 'think'), f(T_TEN, 'worried')],
});
reg('town', 'leoOut', {avatar: 'kai', fs: 'leo', start: [3.2, 0, 2], yaw0: PI, vis: [[N08 - 0.05, T_PARK - 0.05]], moves: [mv(N08, T_PARK + 0.2, [2.6, 0, -9])], faces: [f(0, 'think')]});
// n14: night, Leo + Mum lift the front door off; n15 they carry it down the street
const LIFTV: [number, number] = [T_SO - 0.05, N15 - 0.05];
reg('town', 'leoLift', {avatar: 'kai', fs: 'leo', start: [9.05, 0.36, 0.75], yaw0: PI / 2 + 0.25, vis: [LIFTV], keys: [k(0, LIFT)], faces: [f(0, 'think'), f(T_SO + 1.2, 'smile')]});
reg('town', 'mumLift', {avatar: 'mom', fs: 'mom', start: [9.05, 0.36, -0.75], yaw0: PI / 2 - 0.25, vis: [LIFTV], headProp: MUMHAT, keys: [k(0, LIFT)], faces: [f(0, 'worried')]});
const CARRY0 = 4.6;
const carryZ = (t: number) => lerp(CARRY0, -12, cl((t - N15) / (T_STOOD - N15)));
reg('town', 'leoCarry', {avatar: 'kai', fs: 'leo', start: [2.6, 0, 0], yaw0: PI, vis: [[N15 - 0.05, T_STOOD - 0.05]], posFn: (t) => [2.6, 0, carryZ(t) + 0.0], posRun: () => true, keys: [k(0, CARRY)], faces: [f(0, 'think')]});
reg('town', 'mumCarry', {avatar: 'mom', fs: 'mom', start: [2.6, 0, 1.3], yaw0: PI, vis: [[N15 - 0.05, T_STOOD - 0.05]], posFn: (t) => [2.6, 0, carryZ(t) + 1.35], posRun: () => true, headProp: MUMHAT, keys: [k(0, CARRY)], faces: [f(0, 'worried')]});
// n21: seven kids run home; parents hug them in the street (night)
const HOME_VIS: [number, number][] = [[T_RAN - 0.05, N22 - 0.05]];
PARK_KIDS.forEach((av, i) => {
	const x = i % 2 ? 3.2 : -3.2;
	const z = -10 + i * 3.0;
	reg('town', `runk${i}`, {avatar: av, fs: FS_OF(av), start: [x * 0.2, 0, z - 8], yaw0: 0, vis: HOME_VIS, moves: [mv(T_RAN - 0.05, T_RAN + 1.2 + i * 0.1, [x, 0, z], true)], turns: [tn(T_RAN + 1.25 + i * 0.1, x > 0 ? PI / 2 : -PI / 2)], keys: [k(0, 'idle'), k(T_RAN + 1.3 + i * 0.1, HUG, 'pop')], faces: [f(0, 'joy')]});
	const ad = ['dad', 'rosa', 'doug', 'mom', 'gary', 'grandma', 'fogg'][i];
	reg('town', `par${i}`, {avatar: ad, fs: FS_OF(ad), start: [x + Math.sign(x) * 1.3, 0, z], yaw0: x > 0 ? -PI / 2 : PI / 2, vis: HOME_VIS, keys: [k(0, P({la: [d(90), 0, d(-30)], ra: [d(90), 0, d(30)]})), k(T_RAN + 1.3 + i * 0.1, HUG, 'pop')], faces: [f(0, 'shock'), f(T_RAN + 1.0, 'joy')]}, 'stand');
});

// ================================================================ LEO'S BEDROOM (window on the right wall, facing -x... looking out at +x)
const LEO_WIN: V3 = [WIN_P[0] - 0.75, 0, WIN_P[2]];
const LR_VIS: [number, number][] = [[T_BUT - 0.05, T_THERE - 0.05], [L01 - 0.05, M01 - 0.05], [N23 - 0.05, T_NEWMAN - 0.05]];
reg('leoroom', 'leoWin', {
	avatar: 'kai', fs: 'leo', start: [0.4, 0, 1.6], yaw0: PI / 2, vis: LR_VIS, talk: ['l01'],
	moves: [mv(T_BUT, T_LOOKED + 0.2, LEO_WIN)], turns: [tn(T_LOOKED + 0.25, PI / 2), tn(L01 - 0.05, PI / 2 + 2.4), tn(N23 - 0.05, PI / 2)],
	keys: [k(0, P({la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)], head: [d(10), 0, 0]})), k(T_BUT + 0.5, 'idle'), k(T_LOOKED + 0.3, WINDOW, 'pop'), k(L01, CALL, 'pop'), k(L01 + 1.0, P({...CALL, head: [d(20), 0, 0]})), k(N23, WINDOW), k(N23 + 1.2, {...WINDOW, head: [d(-12), 0, 0]})],
	faces: [f(0, 'happy'), f(T_LOOKED, 'smile'), f(T_LOOKED + 0.8, 'sus'), f(L01, 'worried'), f(N23, 'smile')],
});
// ================================================================ PARLOUR: Mum with her tea, in her pink hat
reg('parlour', 'mumTea', {
	avatar: 'mom', fs: 'mom', start: [SOFA_P[0] + 1.4, 0, SOFA_P[2] + 1.0], yaw0: PI + 0.5, vis: [[M01 - 0.05, N07 - 0.05]], talk: ['m01'], headProp: MUMHAT,
	keys: [k(0, MUG), k(M01 + 0.3, {head: [d(10), d(30), 0]}), k(M01 + 1.4, P({ra: [d(60), 0, d(-20)], re: [d(60), 0, 0], la: [d(20), 0, d(-10)], head: [d(4), 0, d(-10)]})), k(M01 + 2.6, MUG)],
	faces: [f(0, 'smile'), f(M01 + 0.3, 'sus'), f(M01 + 1.4, 'worried')],
	rHand: () => <mesh position={[0, -0.6, -0.1]} material={std('#e8e2f2', 0.4)}><cylinderGeometry args={[0.18, 0.15, 0.35, 14]} /></mesh>,
});
reg('parlour', 'dadSofa', {avatar: 'dad', fs: 'crowd', start: [SOFA_P[0] - 0.4, 0, SOFA_P[2] - 0.15], yaw0: PI, vis: [[M01 - 0.05, N07 - 0.05]], keys: [k(0, SIT({rh: [0.35, 0.35, -1.25], lh: [-0.2, 0.3, -1.2], hw: [1, 1, 0], head: [d(-22), 0, 0]})), k(M01 + 1.0, SIT({head: [d(-4), d(40), 0]}))], faces: [f(0, 'neutral'), f(M01 + 1.0, 'sus')], ground: true, rHand: () => <PhoneProp />});

// ================================================================ THE PARK
const PK_VIS: [number, number][] = [[N04 - 0.05, N05 - 0.05], [T_PARK - 0.05, N11 - 0.05]];
const LEO_PK: V3 = [-0.6, 0, 4.2];
reg('park', 'leoPark', {
	avatar: 'kai', fs: 'leo', start: [-1.5, 0, 8.5], yaw0: PI, vis: [[T_PARK - 0.05, N11 - 0.05]],
	moves: [mv(T_PARK, N09 + 0.6, LEO_PK)], turns: [tn(T_BOBBLE - 0.1, yawTo(LEO_PK, PARK_MEN[0].p)), tn(T_GLASSES - 0.1, yawTo(LEO_PK, PARK_MEN[1].p)), tn(T_FOOTBALL - 0.1, yawTo(LEO_PK, PARK_MEN[2].p)), tn(N10, yawTo(LEO_PK, BAKERY_FRONT))],
	keys: [k(0, 'idle'), k(N09 + 0.7, LOOK_UP), k(T_BOBBLE, {ra: [d(80), 0, d(-10)], head: [d(4), 0, 0]}, 'pop'), k(T_THINGS, SCARED, 'pop'), k(N10, THINK, 'pop'), k(T_TOWARDS, {ra: [d(90), d(-10), d(-6)], re: [d(4), 0, 0]}, 'pop')],
	faces: [f(0, 'sus'), f(T_THINGS, 'worried'), f(N10, 'think'), f(T_TOWARDS, 'shock')],
});
// a few people walking through the park (giving the snowmen a wide berth)
[[-6.0, 7.0, 6.0, -6.0, 'doug'], [7.5, 6.5, 7.5, -7.5, 'lily'], [-9.0, -6.5, 5.0, -7.0, 'gary']].forEach(([x0, z0, x1, z1, av], i) =>
	reg('park', `pw${i}`, {avatar: av as string, fs: FS_OF(av as string), start: [x0 as number, 0, z0 as number], yaw0: yawTo([x0 as number, 0, z0 as number], [x1 as number, 0, z1 as number]), vis: PK_VIS, moves: [mv(N04, N04 + 9, [x1 as number, 0, z1 as number]), mv(T_PARK, T_PARK + 9, [x0 as number, 0, z0 as number])], turns: [tn(T_PARK - 0.05, yawTo([x1 as number, 0, z1 as number], [x0 as number, 0, z0 as number]))], keys: [k(0, i === 1 ? P({rh: [0.35, 0.35, -1.25], lh: [-0.2, 0.3, -1.2], hw: [1, 1, 0], head: [d(-22), 0, 0]}) : 'idle')], faces: [f(0, 'neutral')], rHand: () => (i === 1 ? <PhoneProp /> : null)}),
);
// n21: the seven snowmen fall apart; the kids stand up
const KIDS_UP = T_KIDS - 0.1;
PARK_MEN.forEach((m, i) =>
	reg('park', `kidUp${i}`, {avatar: PARK_KIDS[i], fs: FS_OF(PARK_KIDS[i]), start: m.p, yaw0: yawTo(m.p, BAKERY_FRONT) + PI, vis: [[T_FELL + 0.4, T_RAN - 0.05]], keys: [k(0, CURL), k(KIDS_UP + i * 0.06, 'idle', 'pop'), k(KIDS_UP + 0.4 + i * 0.06, CHEER, 'pop')], faces: [f(0, 'sleep'), f(KIDS_UP, 'shock'), f(KIDS_UP + 0.4, 'joy')]}),
);
// n22: the town builds its snowmen outside the bakery (day)
const BUILD_VIS: [number, number][] = [[N22 - 0.05, N23 - 0.05]];
[[-4.0, -6.8], [-2.2, -7.4], [2.2, -7.2], [4.0, -6.6], [-5.6, -5.6], [5.6, -5.4], [0, -5.4], [-3.0, -4.6], [3.2, -4.6]].forEach(([x, z], i) => {
	const av = i % 3 === 0 ? ADULTS[i % ADULTS.length] : AV[(i * 5 + 2) % AV.length];
	reg('park', `bd${i}`, {avatar: av, fs: FS_OF(av), start: [x, 0, z], yaw0: i % 2 ? 0.6 : -0.6, vis: BUILD_VIS, keys: [k(0, i % 3 ? KNEEL : P({ra: [d(60), 0, d(-20)], re: [d(40), 0, 0], la: [d(60), 0, d(20)], le: [d(40), 0, 0], head: [d(-10), 0, 0]})), k(N22 + 1 + hash(i), i % 2 ? CHEER : 'idle', 'pop'), k(N22 + 2.4 + hash(i), i % 3 ? KNEEL : 'idle')], faces: [f(0, 'happy'), f(N22 + 1, 'laugh')]}, 'stand');
});

// ================================================================ THE BAKERY
const HOLT_P: V3 = [1.0, 0, -1.55]; // behind the counter
const LEO_BK: V3 = [0.6, 0, 1.0];
const BK_DAY: [number, number][] = [[N11 - 0.05, N14 - 0.05]];
reg('bakery', 'holt', {
	avatar: 'grandad', fs: 'crowd', start: HOLT_P, yaw0: yawTo(HOLT_P, LEO_BK), vis: BK_DAY, talk: ['b01', 'b02'],
	moves: [mv(N12 + 0.4, T_UNDER, [3.6, 0, -1.6])], turns: [tn(T_UNDER + 0.05, yawTo([3.6, 0, -1.6], LEO_BK))],
	keys: [k(0, BAKE), k(L02 + 1.0, {head: [d(-4), d(-14), 0]}), k(B01, {ra: [d(50), 0, d(-30)], re: [d(70), 0, 0], head: [d(-6), 0, d(8)]}, 'pop'), k(B01 + 2.6, P({la: [d(70), 0, d(-30)], le: [d(40), 0, 0], ra: [d(70), 0, d(30)], re: [d(40), 0, 0], head: [d(6), 0, 0]})), k(N12, BAKE), k(B02, SAD, 'pop')],
	faces: [f(0, 'smile'), f(L02 + 0.6, 'sus'), f(B01, 'neutral'), f(B02, 'worried'), f(N13, 'worried')],
});
reg('bakery', 'leoBk', {
	avatar: 'kai', fs: 'leo', start: [1.6, 0, 3.8], yaw0: PI, vis: BK_DAY, talk: ['l02'],
	moves: [mv(N11, N11 + 1.4, LEO_BK), mv(N12 + 0.2, T_PHOTO - 0.1, [4.6, 0, -1.6])],
	turns: [tn(N11 + 1.45, yawTo(LEO_BK, HOLT_P)), tn(T_PHOTO, PI / 2), tn(B02 - 0.1, -PI / 2 - 0.3), tn(N13 - 0.05, -0.3)],
	keys: [k(0, 'idle'), k(L02, {ra: [d(80), 0, d(-30)], re: [d(10), 0, 0], head: [d(6), 0, 0]}, 'pop'), k(L02 + 1.0, 'idle'), k(T_PHOTO, LOOK_UP), k(T_UNDER, {...LOOK_UP, head: [d(14), 0, 0]}), k(B02, 'idle'), k(N13, THINK, 'pop'), k(T_DOOR, IDEA_UP, 'pop')],
	faces: [f(0, 'sus'), f(L02, 'think'), f(B01, 'shock'), f(T_PHOTO, 'sus'), f(T_UNDER, 'shock'), f(B02, 'worried'), f(N13, 'think'), f(T_DOOR, 'idea')],
});
[[3.0, 2.6, PI / 2, 'rosa'], [4.6, 2.6, -PI / 2, 'doug']].forEach(([x, z, y, av], i) =>
	reg('bakery', `cust${i}`, {avatar: av as string, fs: FS_OF(av as string), start: [x as number, 0, z as number], yaw0: y as number, vis: BK_DAY, keys: [k(0, SIT({rh: [0.15, 1.2, -0.7], hw: [0, 1, 0], head: [d(-2), 0, 0]})), k(N11 + 2 + i, SIT({head: [d(-4), d(30), 0]})), k(L02 + 2, SIT({rh: [0.15, 1.2, -0.7], hw: [0, 1, 0], head: [d(-2), 0, 0]}))], faces: [f(0, 'smile')], ground: true}),
);
reg('bakery', 'cust2', {avatar: 'lily', fs: 'girl', start: [-1.6, 0, 0.6], yaw0: yawTo([-1.6, 0, 0.6], HOLT_P), vis: BK_DAY, keys: [k(0, 'idle'), k(N11 + 1, WAVE), k(N11 + 2, 'idle')], faces: [f(0, 'happy')]}, 'stand');
// midnight in the bakery: Holt, Leo, Mum wait beside the ovens + the stood-up door
const NIGHT_BK: [number, number][] = [[T_STOOD - 0.05, N16 - 0.05], [T_IN - 0.05, N21 - 0.05]];
const HOLT_N: V3 = [-0.5, 0, 2.3];
const LEO_N: V3 = [-1.5, 0, 2.9];
const MUM_N: V3 = [-2.6, 0, 3.3];
const SNOW_IN: V3 = [DOOR_STAND[0] + 1.25, 0, DOOR_STAND[2]]; // where it stops: right in front of the door
const lookAtSnow = (p: V3) => yawTo(p, SNOW_IN);
reg('bakery', 'holtN', {avatar: 'grandad', fs: 'crowd', start: HOLT_N, yaw0: lookAtSnow(HOLT_N), vis: NIGHT_BK, talk: ['b03'],
	moves: [mv(B03 - 0.2, B03 + 0.5, [SNOW_IN[0] + 0.7, 0, SNOW_IN[2] - 0.2])], turns: [tn(B03 + 0.55, yawTo([SNOW_IN[0] + 0.7, 0, SNOW_IN[2] - 0.2], SNOW_IN))],
	keys: [k(0, SCARED), k(N19, LOOK_DOWN), k(T_INSIDE, {...SCARED, head: [d(-20), 0, 0]}, 'pop'), k(B03 + 0.55, KHUG, 'pop')], faces: [f(0, 'worried'), f(T_INSIDE, 'shock'), f(B03, 'worried')]});
reg('bakery', 'leoN', {avatar: 'kai', fs: 'leo', start: LEO_N, yaw0: lookAtSnow(LEO_N), vis: NIGHT_BK, keys: [k(0, 'idle'), k(N17, {...SCARED, head: [d(24), 0, 0]}, 'pop'), ...shakes(T_ONCE, N19, P({...SCARED, head: [d(24), 0, 0], lk: [d(-8), 0, 0]}), P({...SCARED, head: [d(24), 0, 0], rk: [d(-8), 0, 0]}), 0.13), k(N19 + 0.3, {head: [d(10), 0, 0]}), k(T_INSIDE, {...SCARED, head: [d(-10), 0, 0]}, 'pop'), k(N21 - 0.3, CHEER, 'pop')], faces: [f(0, 'worried'), f(N17, 'terror'), f(N19, 'shock'), f(T_INSIDE, 'shock'), f(B03, 'teary')]});
reg('bakery', 'mumN', {avatar: 'mom', fs: 'mom', start: MUM_N, yaw0: lookAtSnow(MUM_N), vis: NIGHT_BK, headProp: MUMHAT, keys: [k(0, P({la: [d(30), 0, d(-10)], ra: [d(30), 0, d(10)], head: [d(4), 0, 0]})), k(N17, {...SCARED, head: [d(20), 0, 0]}, 'pop'), k(T_INSIDE, {lh: [-0.2, 1.3, -0.5], rh: [0.2, 1.3, -0.5], hw: [1, 1, 0], head: [d(-14), 0, 0]}, 'pop')], faces: [f(0, 'worried'), f(N17, 'terror'), f(T_INSIDE, 'shock'), f(B03, 'worried')]});
// Tommy, inside the snow (11 years old for forty years), red scarf
reg('bakery', 'tommy', {avatar: 'theo', fs: 'crowd', start: SNOW_IN, yaw0: yawTo(SNOW_IN, HOLT_N), vis: [[T_INSIDE - 0.3, N21 - 0.05]], torsoProp: RedScarf,
	keys: [...shakes(T_INSIDE - 0.3, B03 + 0.6, CURL, CURL2, 0.1), k(B03 + 0.6, P({...CURL, head: [d(10), 0, 0]})), k(B03 + 0.9, HUG, 'pop')],
	faces: [f(0, 'sleep'), f(T_INSIDE + 0.6, 'worried'), f(B03, 'worried'), f(B03 + 0.8, 'joy')]});

// ---------------------------------------------------------------- the snowman over time (bakery, midnight)
const bakeryWalk = (t: number): V3 => {
	// in through the shop door, step step step to the stood-up door
	const u = cl((t - T_IN) / (N17 - T_IN));
	const a: V3 = [SHOP_DOOR[0], 0, BAK.d / 2 + 0.4];
	const hop = Math.floor(u * 4) / 4 + sm4(u * 4 - Math.floor(u * 4)) / 4;
	return L3(a, SNOW_IN, Math.min(1, hop));
};
const meltAt = (t: number) => cl((t - T_MELT + 0.3) / 3.2);
const headOff = (t: number) => cl((t - T_HEAD) / 0.6);
const armsDrop = (t: number) => cl((t - T_ARMS) / 0.4);
const knockAt = (t: number) => {
	const tt = [T_ONCE, T_TWICE].find((x) => t >= x - 0.12 && t < x + 0.25);
	return tt ? cl((t - tt + 0.12) / 0.37) : 0;
};

// ---------------------------------------------------------------- scene builders
const nightOf = (t: number) => t < N05 || (t >= N14 && t < N22);
const Town: React.FC<{t: number}> = ({t}) => {
	const night = nightOf(t);
	const yardMan = t >= T_BUT && t < N16;
	const walk = t >= N16 && t < T_PASTPARK + 0.5 ? walkAt(t) : null;
	const noraMorning = t >= T_STEP1 && t < N02;
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, 0]} area={18} />
			{night && <pointLight position={[2, 6, 2]} intensity={3} color="#a8b8ff" distance={24} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 90, 400]} />
			<WinterStreet t={t} night={night ? 1 : 0} noSnowman leoDoor={t >= N14 ? 1 : 0} haleDoor={t >= T_OPENS && t < N04 ? 1 : 0} />
			<HouseRows t={t} night={night ? 1 : 0} z0={-48} z1={48} x={[-36, 36]} />
			{/* Nora's snowman (an earlier winter) */}
			{t < T_NEVER && <Snowman p={noraMan(t)} yaw={yawTo(noraMan(t), NORA_DOOR)} wear="bobble" scarf="#3a6ad0" glow={night && !noraMorning} arm={t >= T_KNOCKS - 0.3 && t < N03 ? 1 : 0} knock={t >= T_KNOCKS - 0.1 && t < N03 ? ((t - T_KNOCKS) * 2.4) % 1 : 0} />}
			{/* Leo's snowman in the yard */}
			{yardMan && <Snowman p={stepPos(yardSteps(t))} yaw={yawTo(stepPos(yardSteps(t)), [LEO_FRONT, 0, 0])} scarf="#c8282a" glow={night} h={1.0} />}
			{walk && <Snowman p={walk.p} yaw={walk.yaw} scarf="#c8282a" glow h={1.45} slim={0.72} />}
			{/* the front door between Leo and Mum */}
			{t >= T_SO && t < N15 && <DoorSlab p={[9.15, 0.36 + 0.15 * cl((t - T_SO - 0.6) / 0.6), 0]} yaw={PI / 2} />}
			{t >= N15 && t < T_STOOD && <DoorSlab p={[2.6, 0.35, carryZ(t) + 0.68]} yaw={0} tilt={0} />}
			{/* n23: the new snowman in Mum's hat */}
			{t >= N23 && <Snowman p={[6.9, 0, -3.0]} yaw={yawTo([6.9, 0, -3], [LEO_FRONT, 0, 0])} wear="mumhat" h={0.95} />}
			<Cast pl="town" t={t} night={night} />
			<Post night={night} sat={night ? 0.06 : 0.2} />
		</>
	);
};
const LeoRoom: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={BED.h} />
		<pointLight position={[WIN_P[0] - 1.0, 2.0, WIN_P[2]]} color="#fff2dc" intensity={3.2} distance={9} decay={1.2} />
		<Bedroom t={t} who="leo" night={0} />
		<Cast pl="leoroom" t={t} />
		<Post sat={0.16} />
	</>
);
const ParlourS: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -1]} lamp={1} h={PAR.h} />
		<pointLight position={[-1, 2.8, 1]} color="#ffe6c0" intensity={2.4} distance={10} decay={1.4} />
		<Parlour t={t} />
		<Cast pl="parlour" t={t} />
		<Post sat={0.18} />
	</>
);
const ParkS: React.FC<{t: number}> = ({t}) => {
	const night = t < N05 || (t >= N16 && t < N22);
	const apart = t >= N21 ? cl((t - T_FELL + 0.1) / 0.7) : 0;
	const walk = t >= T_PASTPARK - 0.3 && t < T_IN;
	const wu = cl((t - T_PASTPARK + 0.3) / (T_IN - T_PASTPARK + 0.3));
	const wp: V3 = [lerp(-1.2, 0, wu), 0, lerp(6, BAKERY_FRONT[2] + 1.4, wu)];
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, -2]} area={18} />
			{night && <pointLight position={[0, 6, 2]} intensity={3} color="#a8b8ff" distance={26} />}
			<fog attach="fog" args={[night ? '#1a2548' : '#d9e8f2', 70, 300]} />
			<Park t={t} night={night ? 1 : 0} apart={apart} men={t < N22} />
			{walk && <Snowman p={wp} yaw={PI} scarf="#c8282a" glow h={1.45} slim={0.72} />}
			{t >= N22 && [[-3.2, -8.4], [-1.0, -8.8], [1.2, -8.7], [3.4, -8.2], [-4.8, -7.6], [5.0, -7.4]].map(([x, z], i) => (
				<Snowman key={i} p={[x, 0, z]} yaw={0.2 * (i % 2 ? 1 : -1)} h={0.6 + 0.12 * cl((t - N22 - i * 0.3) / 1.2)} wear={(['bobble', 'cap', 'none', 'earmuffs', 'bow', 'none'] as const)[i]} scarf={i % 2 ? '#3a8ad0' : '#d0a020'} />
			))}
			<Cast pl="park" t={t} night={night} />
			<Post night={night} sat={night ? 0.06 : 0.2} />
		</>
	);
};
const BakeryS: React.FC<{t: number}> = ({t}) => {
	const night = t >= N14;
	const inside = t >= T_IN - 0.05 && t < N21;
	const sp = bakeryWalk(t);
	const melt = meltAt(t);
	return (
		<>
			<RoomLights night={night} focus={[0, 1, 0]} lamp={night ? 0.5 : 1} h={BAK.h} />
			<pointLight position={[1, 3.2, 1]} intensity={night ? 1.2 : 3} color="#fff0d8" distance={14} decay={1.3} />
			<Bakery t={t} night={night ? 1 : 0} standDoor={night} shopOpen={inside && t < N17 + 0.5 ? 1 : 0} />
			{inside && melt < 1 && (
				<Snowman p={sp} yaw={yawTo(sp, DOOR_STAND)} scarf="#c8282a" glow={melt < 0.3} h={1.45 * (1 - 0.1 * melt)} slim={0.72} arm={t >= T_ONCE - 0.5 && t < N19 + 0.5 ? 1 : 0} knock={knockAt(t)} melt={melt * 0.9} head={headOff(t)} drop={armsDrop(t)} />
			)}
			{inside && melt >= 1 && <Snowman p={sp} yaw={0} melt={1} apart={1} />}
			<Cast pl="bakery" t={t} night={night} />
			<Post night={night} sat={night ? 0.1 : 0.18} />
		</>
	);
};
const ST_ = (t: number) => <Town t={t} />;
const SLR = (t: number) => <LeoRoom t={t} />;
const SPAR = (t: number) => <ParlourS t={t} />;
const SPK = (t: number) => <ParkS t={t} />;
const SBK = (t: number) => <BakeryS t={t} />;
const hd = (pl: Place, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
void [hd, stateOf, SH, HANDS_HIPS, onTwo, OVENS, PHOTO_P, P_KNOCK, run];

// ---------------------------------------------------------------- shots
const NM = (t: number) => noraMan(t);
// n01: the sky over the snowy town at night -> down to Nora's yard as she finishes her snowman
S(0, drone([
	st(0, [0, 2, 0], 0.35, 62, 70, {fov: 50}),
	st(1.0, [-6, 2, 2], -PI / 2 + 0.6, 28, 22, {fov: 50}),
	st(T_BUILD - 0.05, [-8.0, 1.1, 3.0], -PI / 2 + 1.3, 10, 5.0, {fov: 52}),
]), 'town', ST_);
S(T_BUILD + 0.2, drone([st(T_BUILD + 0.2, [-7.8, 1.0, 3.0], 0.9, 8, 4.2, {fov: 50, drift: 4})]), 'town', ST_);
// "one step closer to your door by morning": morning, the snowman one step nearer the house
S(T_STEP1 - 0.05, drone([st(T_STEP1 - 0.05, [NM(T_STEP1)[0] - 1.6, 1.0, NM(T_STEP1)[2] - 1.2], -0.3 + PI / 2, 10, 6.0, {fov: 52, creep: 0.6})]), 'town', ST_);
// n02: it only moves when nobody looks (night); it reaches the door; knocks; three times
S(N02 - 0.05, drone([st(N02 - 0.05, [NM(N02)[0], 1.0, NM(N02)[2]], 0.9, 6, 5.4, {fov: 52, drift: 4})]), 'town', ST_);
S(T_REACH - 0.05, drone([st(T_REACH - 0.05, [NM(T_REACH)[0] - 0.4, 1.1, NM(T_REACH)[2]], PI / 2 + 0.7, 8, 4.0, {fov: 50, creep: 0.4})]), 'town', ST_);
S(T_KNOCKS - 0.25, drone([st(T_KNOCKS - 0.25, [NM(T_KNOCKS)[0] - 0.4, 1.3, NM(T_KNOCKS)[2]], 2.2, 4, 2.6, {fov: 46, creep: 0.2})]), 'town', ST_);
// n03: the kid who opens the door; never seen again (the open door, empty)
S(N03 - 0.05, drone([st(N03 - 0.05, [-11.3, 1.3, 0.6], PI / 2 + 0.3, 6, 4.2, {fov: 50, creep: 0.4})]), 'town', ST_);
S(T_NEVER - 0.05, drone([st(T_NEVER - 0.05, [-11.3, 1.3, 0.6], PI / 2 - 0.2, 10, 7.5, {fov: 52, creep: -1.0})]), 'town', ST_);
// n04: the park: full of snowmen; seven: ORBIT 360 round the seven; one for every kid (the noticeboard)
S(N04 - 0.05, drone([st(N04 - 0.05, [0, 1.2, -2], 0.1, 28, 15, {fov: 54, creep: 1.4})]), 'park', SPK);
S(T_SEVEN - 0.05, ring(() => [0.6, 0.9, 0.6], T_SEVEN - 0.05, T_ONEFOR - T_SEVEN + 0.05, {yaw0: 0.2, dist: 8.0, pitch: 14, fov: 56}), 'park', SPK);
S(T_ONEFOR - 0.05, drone([st(T_ONEFOR - 0.05, [-8.5, 1.5, -1.6], PI / 2, 4, 3.4, {fov: 50, creep: 0.4})]), 'park', SPK);
// n05: so nobody builds snowmen (the street by day: kids playing, no snowmen)
S(N05 - 0.05, drone([st(N05 - 0.05, [0, 1.2, 8], PI - 0.4, 16, 12, {fov: 54, drift: 4})]), 'town', ST_);
// n06: Leo never built one; the first day of the holidays (cheering in his room); looks out of the window; the snowman in the garden
S(N06 - 0.05, drone([st(N06 - 0.05, [5.0, 1.4, 0], -PI / 2 + 0.4, 18, 11, {fov: 54, creep: 1.0})]), 'town', ST_);
S(T_BUT - 0.05, onA('leoroom', 'leoWin', T_BUT, {yaw: -PI / 2 - 0.5, dist: 4.4, pitch: 10, up: -0.4, fov: 54}), 'leoroom', SLR);
S(T_LOOKED + 0.3, onA('leoroom', 'leoWin', T_LOOKED + 0.4, {yaw: PI / 2 + 1.15, dist: 3.0, pitch: 8, up: -0.3, fov: 52, push: -0.1}), 'leoroom', SLR);
S(T_THERE - 0.05, drone([st(T_THERE - 0.05, [YARD0[0], 1.0, YARD0[2]], -PI / 2 + 0.7, 36, 7.5, {fov: 52, creep: 1.2})]), 'town', ST_);
S(T_COAL - 0.05, drone([st(T_COAL - 0.05, [YARD0[0], 1.72, YARD0[2]], yawTo(YARD0, [LEO_FRONT, 0, 0]) - 0.2, 4, 1.4, {fov: 40, creep: 0.15})]), 'town', ST_);
S(T_GRIN - 0.05, drone([st(T_GRIN - 0.05, [YARD0[0], 1.62, YARD0[2]], yawTo(YARD0, [LEO_FRONT, 0, 0]) + 0.3, -2, 1.2, {fov: 38, creep: 0.1})]), 'town', ST_);
S(T_SCARF - 0.05, drone([st(T_SCARF - 0.05, [YARD0[0], 1.3, YARD0[2]], yawTo(YARD0, [LEO_FRONT, 0, 0]) - 0.5, 6, 2.6, {fov: 46, drift: -8})]), 'town', ST_);
// l01: "Mum! Did you build a snowman?" / m01: Mum in the parlour: ORBIT 360 round Mum and Dad
S(L01 - 0.05, onA('leoroom', 'leoWin', L01, {off: 0.3, dist: 3.4, pitch: 8, up: -0.3, fov: 50, push: -0.12}), 'leoroom', SLR);
S(M01 - 0.05, ring((t) => {
	const a = hd('parlour', 'mumTea', t, -0.5);
	const b = hd('parlour', 'dadSofa', t, -0.3);
	return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}, M01 - 0.05, N07 - M01, {yaw0: PI + 0.3, dist: 4.8, pitch: 20, fov: 56}), 'parlour', SPAR);
// n07: next morning: one step closer; the morning after: two; Leo counted; ten more steps -> the door
S(N07 - 0.05, drone([st(N07 - 0.05, [stepPos(1)[0], 1.0, stepPos(1)[2]], -PI / 2 + 0.9, 18, 6.4, {fov: 52, drift: 4})]), 'town', ST_);
S(T_AFTER - 0.05, drone([st(T_AFTER - 0.05, [7.9, 1.0, -0.9], -PI / 2 - 0.35, 14, 6.6, {fov: 54, drift: 4})]), 'town', ST_);
S(T_COUNTED - 0.05, drone([st(T_COUNTED - 0.05, [8.0, 1.1, -0.7], -PI / 2 + 0.45, 8, 5.0, {fov: 52, creep: 0.4})]), 'town', ST_);
S(T_TEN - 0.05, drone([st(T_TEN - 0.05, [8.8, 1.2, -1.2], -PI / 2 + 0.5, 12, 4.6, {fov: 52, creep: 0.4})]), 'town', ST_);
// n08: Leo goes looking for answers (walking down the street); first, the park
S(N08 - 0.05, run('town', 'leoOut', {yaw: -0.5, dist: 5.4, pitch: 10, fov: 52, up: -0.4}), 'town', ST_);
S(T_PARK - 0.05, drone([st(T_PARK - 0.05, [-0.5, 1.2, 2.0], 0.2, 14, 10, {fov: 54, creep: 1.0})]), 'park', SPK);
// n09: every snowman was wearing something: bobble hat, glasses, football scarf; the missing kids' things
S(N09 - 0.05, onA('park', 'leoPark', N09 + 0.7, {off: 0.5, dist: 4.4, pitch: 10, up: -0.4, fov: 54}), 'park', SPK);
const PM = (i: number, up = 1.5) => [PARK_MEN[i].p[0], up * PARK_MEN[i].h, PARK_MEN[i].p[2]] as V3;
const PY = (i: number) => yawTo(PARK_MEN[i].p, BAKERY_FRONT);
S(T_BOBBLE - 0.05, drone([st(T_BOBBLE - 0.05, PM(0, 1.75), PY(0) + 0.4, 6, 1.6, {fov: 42, creep: 0.2})]), 'park', SPK);
S(T_GLASSES - 0.05, drone([st(T_GLASSES - 0.05, PM(1, 1.7), PY(1) - 0.3, 2, 1.4, {fov: 40, creep: 0.15})]), 'park', SPK);
S(T_FOOTBALL - 0.05, drone([st(T_FOOTBALL - 0.05, PM(2, 1.4), PY(2) + 0.3, 6, 1.8, {fov: 42, drift: 6})]), 'park', SPK);
S(T_THINGS - 0.05, drone([st(T_THINGS - 0.05, [-8.5, 1.5, -1.6], PI / 2 + 0.3, 4, 3.0, {fov: 48, creep: 0.3})]), 'park', SPK);
// n10: all facing the same way (from behind them, down to the bakery); towards the bakery
S(N10 - 0.05, drone([st(N10 - 0.05, [0.5, 1.2, -1.0], 0.0, 18, 9, {fov: 54, creep: 1.0})]), 'park', SPK);
S(T_TOWARDS - 0.05, drone([st(T_TOWARDS - 0.05, [0, 3.2, BAKERY_FRONT[2]], 0.05, 4, 9.5, {fov: 52, creep: 1.5})]), 'park', SPK);
// n11: the baker, Mr Holt (bakery by day, customers)
S(N11 - 0.05, drone([st(N11 - 0.05, [1.2, 1.2, -0.8], 0.15, 16, 6.4, {fov: 56, creep: 1.0})]), 'bakery', SBK);
// l02 / b01: ORBIT 360 round Leo and Mr Holt
S(L02 - 0.05, ring((t) => {
	const a = hd('bakery', 'leoBk', t, -0.4);
	const b = hd('bakery', 'holt', t, -0.4);
	return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}, L02 - 0.05, N12 - L02, {yaw0: PI / 2 + 0.3, dist: 4.8, pitch: 16, fov: 56}), 'bakery', SBK);
// n12: the old photo on the bakery wall; a boy in a red scarf; next to a snowman; Tommy Holt
S(N12 - 0.05, onA('bakery', 'leoBk', N12 + 0.6, {off: -0.8, dist: 4.0, pitch: 10, up: -0.4, fov: 54}), 'bakery', SBK);
S(T_PHOTO - 0.05, drone([st(T_PHOTO - 0.05, [PHOTO_P[0], PHOTO_P[1], PHOTO_P[2]], -PI / 2, 2, 1.25, {fov: 44, creep: 0.25})]), 'bakery', SBK);
S(T_UNDER - 0.05, drone([st(T_UNDER - 0.05, [PHOTO_P[0], PHOTO_P[1] - 0.25, PHOTO_P[2]], -PI / 2 - 0.15, 0, 0.95, {fov: 40, creep: 0.1})]), 'bakery', SBK);
// b02: "My little brother. He built the very first one."
S(B02 - 0.05, onTwo('bakery', 'holt', 'leoBk', B02, {dist: 4.0, pitch: 8, fov: 52}), 'bakery', SBK);
// n13: Leo got it (idea); coming for the door
S(N13 - 0.05, onA('bakery', 'leoBk', N13, {off: 0.2, dist: 3.2, pitch: 6, up: -0.3, fov: 48, push: -0.12}), 'bakery', SBK);
S(T_DOOR - 0.05, drone([st(T_DOOR - 0.05, [LEO_FRONT - 0.1, 1.3, 0], -PI / 2 + 0.25, 6, 5.4, {fov: 50, creep: 1.0})]), 'town', ST_);
// n14: two nights later: one step from Leo's house; Leo and Mum take the door off its hinges
S(N14 - 0.05, drone([st(N14 - 0.05, [stepPos(11)[0], 1.2, stepPos(11)[2]], -PI / 2 - 0.6, 10, 6.4, {fov: 54, drift: -4})]), 'town', ST_);
S(T_SO - 0.05, onTwo('town', 'leoLift', 'mumLift', T_SO + 0.3, {yaw: -PI / 2, dist: 4.6, pitch: 10, fov: 54}), 'town', ST_);
// n15: they carry it through the snow (chase); stood up inside next to the big ovens
S(N15 - 0.05, run('town', 'leoCarry', {yaw: -0.9, dist: 6.4, pitch: 12, fov: 54, up: -0.4}), 'town', ST_);
S(T_STOOD - 0.05, drone([st(T_STOOD - 0.05, [DOOR_STAND[0] - 0.2, 1.1, DOOR_STAND[2] - 0.6], 0.35, 14, 3.4, {fov: 58, drift: 5})]), 'bakery', SBK);
// n16: midnight: the snowman came (in the yard, eyes glowing); step, step, step: down the street; past the park; in through the bakery door
S(N16 - 0.05, drone([st(N16 - 0.05, [WALK0[0], 1.6, WALK0[2]], -PI / 2 - 0.4, 6, 5.2, {fov: 52, creep: 0.5})]), 'town', ST_);
S(T_STEPS - 0.05, (t) => {
	const w = walkAt(t);
	return drone([st(t, [w.p[0], 1.4, w.p[2]], w.yaw + 0.6, 8, 5.4, {fov: 54})])(t);
}, 'town', ST_);
S(T_PASTPARK - 0.05, drone([st(T_PASTPARK - 0.05, [0, 1.4, 1.0], 0.5, 12, 9, {fov: 54, drift: 4})]), 'park', SPK);
S(T_IN - 0.05, drone([st(T_IN - 0.05, [SHOP_DOOR[0] - 0.6, 1.4, 2.0], PI - 0.5, 14, 6.0, {fov: 58, creep: 0.6})]), 'bakery', SBK);
// n17: taller than Mr Holt, thin as a lamp post, a grin ear to ear: ORBIT 360 round the snowman and the three
S(N17 - 0.05, ring(() => [(SNOW_IN[0] + HOLT_N[0]) / 2, 1.4, (SNOW_IN[2] + HOLT_N[2]) / 2], N17 - 0.05, T_EAR - N17, {yaw0: PI / 2 + 0.3, dist: 4.6, pitch: 8, fov: 58}), 'bakery', SBK);
S(T_EAR - 0.05, drone([st(T_EAR - 0.05, [SNOW_IN[0], 2.3, SNOW_IN[2]], yawTo(SNOW_IN, DOOR_STAND) + 0.75, -2, 2.6, {fov: 42, creep: 0.2})]), 'bakery', SBK);
// n18: raises its stick hand to knock; once; twice
S(N18 - 0.05, drone([st(N18 - 0.05, [SNOW_IN[0] - 0.4, 1.7, SNOW_IN[2]], yawTo(SNOW_IN, DOOR_STAND) + 1.1, 4, 4.0, {fov: 52, creep: 0.4})]), 'bakery', SBK);
S(T_ONCE - 0.1, drone([st(T_ONCE - 0.1, [DOOR_STAND[0] + 0.2, 1.75, DOOR_STAND[2]], PI / 2 + 0.9, 4, 2.2, {fov: 46, creep: 0.2})]), 'bakery', SBK);
// n19: then it started to melt (the ovens glow; drips; it sags)
S(N19 - 0.05, drone([st(N19 - 0.05, [SNOW_IN[0], 1.3, SNOW_IN[2]], yawTo(SNOW_IN, LEO_N) + 0.9, 6, 4.4, {fov: 54, creep: 0.6})]), 'bakery', SBK);
// n20: its head slid off; its arms dropped; inside: a boy in a red scarf, curled up, shivering
S(N20 - 0.05, drone([st(N20 - 0.05, [SNOW_IN[0], 1.2, SNOW_IN[2]], yawTo(SNOW_IN, LEO_N) - 0.9, 10, 3.8, {fov: 54, drift: 4})]), 'bakery', SBK);
S(T_INSIDE - 0.05, drone([st(T_INSIDE - 0.05, [SNOW_IN[0], 0.5, SNOW_IN[2]], yawTo(SNOW_IN, HOLT_N) + 0.2, 14, 2.6, {fov: 46, creep: 0.3})]), 'bakery', SBK);
// b03: "Tommy?": ORBIT 360 round Holt and Tommy
S(B03 - 0.25, ring((t) => {
	const a = hd('bakery', 'holtN', t, -0.6);
	return [(a[0] + SNOW_IN[0]) / 2, 0.8, (a[2] + SNOW_IN[2]) / 2];
}, B03 - 0.25, N21 - B03 + 0.25, {yaw0: yawTo(SNOW_IN, LEO_N), dist: 3.4, pitch: 16, fov: 54}), 'bakery', SBK);
// n21: in the park, the seven fall apart; seven kids stand up; run home (the street, parents)
S(N21 - 0.05, drone([st(N21 - 0.05, [0.6, 1.0, 0.6], 0.15, 18, 9.5, {fov: 56, creep: 0.8})]), 'park', SPK);
S(T_KIDS - 0.05, drone([st(T_KIDS - 0.05, [0.6, 1.0, 0.6], 0.5, 10, 8.0, {fov: 56, drift: -4})]), 'park', SPK);
S(T_RAN - 0.05, drone([st(T_RAN - 0.05, [0, 1.2, -2], 0.15, 14, 11, {fov: 54, creep: 1.2})]), 'town', ST_);
// n22: now every winter: snowmen built outside the bakery (day): ORBIT 360 over the families; they never get very far
S(N22 - 0.05, ring(() => [0, 1.0, -6.8], N22 - 0.05, T_NEVERFAR - N22, {yaw0: 0.1, dist: 9.0, pitch: 18, fov: 56}), 'park', SPK);
S(T_NEVERFAR - 0.05, drone([st(T_NEVERFAR - 0.05, [0, 2.4, BAKERY_FRONT[2] + 1], 0.0, 10, 10.5, {fov: 54, creep: -1.0})]), 'park', SPK);
// n23: this morning: Leo at the window; a new snowman in the garden; wearing his mum's hat
S(N23 - 0.05, onA('leoroom', 'leoWin', N23 + 0.3, {yaw: PI / 2 + 1.15, dist: 3.0, pitch: 8, up: -0.3, fov: 52, push: -0.1}), 'leoroom', SLR);
S(T_NEWMAN - 0.05, drone([st(T_NEWMAN - 0.05, [6.9, 1.0, -3.0], -PI / 2 + 0.7, 30, 7.0, {fov: 52, creep: 1.0})]), 'town', ST_);
S(T_HAT - 0.05, drone([st(T_HAT - 0.05, [6.9, 1.7, -3.0], yawTo([6.9, 0, -3], [LEO_FRONT, 0, 0]), 2, 1.6, {fov: 40, creep: 0.25})]), 'town', ST_);

SHOTS.sort((a, b) => (a.at as number) - (b.at as number));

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
export const SnowShort: React.FC = () => (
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
