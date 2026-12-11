/**
 * "The Midnight Bell" (user's own script, Dec 10 2026) - vertical Short 1080x1920, 60 fps, ~176 s.
 * Leo narrates. Rule: when the midnight bell rings, stand still or get taken. Tobi freezes on one leg; the faceless Bell Keeper
 * checks everyone; it looks at Leo and he looks back; Brick's phone rings: Brick is gone. Kai (the old clock-shop owner): the
 * 13th ring was for Leo; Samuel (the Mayor's son) became the Keeper 30 years ago; the Keeper is blind, hears movement, the
 * bell is its heart. Leo, Tobi and Zara climb the tower at 11:50: dozens of frozen people, Brick among them. Tobi throws his
 * phone (loud embarrassing song) to lure the Keeper; Leo pulls the clapper out; the bell swings silent; the Keeper cracks
 * like stone: it is Samuel. Everyone wakes. The Mayor hugs his son; Kai smiles in the dark; "The rule's gone."; Brick says
 * thanks (still a bully). Sets: BellSets.tsx (real Poly Haven models + photo textures), the Keeper is a real creature.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {CamPose} from '../../engine/three/Camera';
import {loadClips} from '../../engine/roblox/Rig';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {TodLights} from '../town1/Sets';
import {RoomLights} from '../speed/SpeedSets';
import {GlbLoader} from '../scarecrow/Glb';
import {
	ALL, Cast, CHEER, cl, d, drone, END, f, FPS, headOf, k, mv, onA, onTwo, orbit, PI, Post, reg, ROOM_BOX,
	S, SCARED, SHOTS, SHOT_INFO, st, stateOf, tn, WAVE, yawTo, LOOK_UP, PHONE, POINT, WT, LS, LE, lerp, PhoneProp, SIT, WHISPER, FILM,
} from './core';
import {
	Bell, BELL_P, CHAIRS, Clapper, COUNTER, HALL, Keeper, KeeperPose, LADDER_BASE, pathAt, PhotoSamuel, PODIUM, School, Shop, SHOP, SHOP_DOOR,
	STAIR_PATH, TI, TOWER, TOWER_DOOR, Town, TowerInside, KAI_SHOP, loadPhoto,
} from './BellSets';
import FILES from './facefiles.json';
import {Monster, MonsterPose, RealLoader} from './Real';

export const BELL2_FPS = FPS;
export const BELL2_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const L3 = (a: V3, b: V3, x: number): V3 => [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];
const sm = (x: number) => {
	const c = cl(x);
	return c * c * (3 - 2 * c);
};

// ---------------------------------------------------------------- times (public/bell/timings.json)
const N01 = LS('n01');
const T_BELL1 = WT('n01', 'bell');
const T_STAND = WT('n01', 'stand');
const T_IFMOVE = WT('n01', 'if');
const N02 = LS('n02');
const T_NOBODY = WT('n02', 'nobody');
const N03 = LS('n03');
const T_THEN3 = WT('n03', 'then');
const N04 = LS('n04');
const T_ONELEG = WT('n04', 'tobi');
const T_IDIDNT = WT('n04', 'i');
const N05 = LS('n05');
const T_SOMETHING = WT('n05', 'something');
const T_CHECKING = WT('n05', 'checking');
const N06 = LS('n06');
const T_BREATH = WT('n06', 'could') - 0.2;
const N07 = LS('n07');
const T_LOOKED = WT('n07', 'looked');
const T_BUTI = WT('n07', 'but');
const N08 = LS('n08');
const T_PHONE8 = WT('n08', 'phone');
const N09 = LS('n09');
const T_GONE = WT('n09', 'thing');
const T_BRICK9 = WT('n09', 'so');
const N10 = LS('n10');
const K01 = LS('k01');
const T_THIRTEEN = WT('k01', 'thirteen');
const T_TWELVE = WT('k01', 'it');
const T_THAT13 = WT('k01', 'that');
const L01 = LS('l01');
const K02 = LS('k02');
const T_NOBODYL = WT('k02', 'nobody');
const K03 = LS('k03');
const T_SAMUEL = WT('k03', 'boy') - 0.2;
const T_MAYORSON = WT('k03', 'he');
const T_BECAME = WT('k03', 'became') - 0.15;
const L02 = LS('l02');
const K04 = LS('k04');
const T_TONIGHT = WT('k04', 'tonight');
const T_FREE = WT('k04', 'so');
const L03 = LS('l03');
const K05 = LS('k05');
const T_FROZEN5 = WT('k05', 'frozen');
const K06 = LS('k06');
const T_CANTSEE = WT('k06', 'the');
const T_HEARS = WT('k06', 'it');
const T_HEART = WT('k06', 'and');
const T_IFBELL = WT('k06', 'if');
const N11 = LS('n11');
const T01 = LS('t01');
const Z01 = LS('z01');
const T02 = LS('t02');
const N12 = LS('n12');
const N13 = LS('n13');
const T_DOZENS = WT('n13', 'dozens');
const T_YEARS = WT('n13', 'some');
const T_THEREBRICK = WT('n13', 'and');
const T03 = LS('t03');
const Z02 = LS('z02');
const N14 = LS('n14');
const T_HUGE = WT('n14', 'bell') - 0.1;
const T_POINTED = WT('n14', 'zara');
const T_HITS = WT('n14', 'heavy') - 0.1;
const Z03 = LS('z03');
const N15 = LS('n15');
const T_1159 = WT('n15', 'it');
const N16 = LS('n16');
const T_COULDNT = WT('n16', 'it');
const N17 = LS('n17');
const N18 = LS('n18');
const T_THREW = WT('n18', 'threw');
const T_PLAY = WT('n18', 'made');
const T04 = LS('t04');
const N19 = LS('n19');
const T_SECONDS = WT('n19', 'that');
const N20 = LS('n20');
const T_GRABBED = WT('n20', 'grabbed');
const T_HEAVY = WT('n20', 'it');
const T_SHAKING = WT('n20', 'my');
const N21 = LS('n21');
const T_MIDNIGHT = WT('n21', 'midnight');
const T_SWING = WT('n21', 'bell') - 0.1;
const N22 = LS('n22');
const N23 = LS('n23');
const T_PULL = WT('n23', 'pulled');
const T_CLANG = LE('n23') + 0.15;
const N24 = LS('n24');
const T_NOSOUND = WT('n24', 'but');
const N25 = LS('n25');
const T_STOPPED = WT('n25', 'stopped');
const T_CRACK = WT('n25', 'then');
const N26 = LS('n26');
const T_FELL = WT('n26', 'fell');
const T_BOY = WT('n26', 'it');
const T_SAMUEL2 = WT('n26', 'samuel');
const T_PHOTO2 = WT('n26', 'same') - 0.15;
const T_AGED = WT('n26', 'he');
const S01 = LS('s01');
const N27 = LS('n27');
const B01 = LS('b01');
const T_SONG = WT('b01', 'and');
const T05 = LS('t05');
const N28 = LS('n28');
const T_SAW = WT('n28', 'when');
const T_KNEES = WT('n28', 'fell');
const T_THIRTY = WT('n28', 'thirty');
const T_HIDING = WT('n28', 'hiding') - 0.1;
const N29 = LS('n29');
const T_KAI29 = WT('n29', 'saw');
const N30 = LS('n30');
const M01 = LS('m01');
const B02 = LS('b02');
const L04 = LS('l04');
const B03 = LS('b03');
const N31 = LS('n31');
const T_HI = WT('n31', 'but');

// ---------------------------------------------------------------- poses
const FREEZE_STEP = P({ll: [d(-22), 0, 0], rl: [d(26), 0, 0], lk: [d(-28), 0, 0], la: [d(28), 0, d(-6)], ra: [d(-24), 0, d(6)], le: [d(20), 0, 0], head: [d(2), 0, 0]});
const ONE_LEG = P({rl: [d(-34), 0, d(4)], rk: [d(-86), 0, 0], ll: [d(4), 0, 0], la: [d(15), 0, d(-70)], le: [d(10), 0, 0], ra: [d(15), 0, d(70)], re: [d(10), 0, 0], torso: [d(8), 0, d(-4)], head: [d(-4), 0, d(6)]});
const ONE_LEG2 = P({...ONE_LEG, la: [d(18), 0, d(-74)], ra: [d(12), 0, d(66)], torso: [d(8), 0, d(-6)], head: [d(-6), 0, d(10)]});
const STIFF = P({la: [d(4), 0, d(-4)], ra: [d(4), 0, d(4)], head: [d(0), 0, 0]});
const STIFF_EYES = P({la: [d(6), 0, d(-6)], ra: [d(6), 0, d(6)], head: [d(8), d(-28), 0]});
const LAUGH_W = P({torso: [d(6), 0, 0], head: [d(10), d(20), 0], ra: [d(40), 0, d(10)], re: [d(60), 0, 0]});
const GRAB_ARM = P({rh: [0.75, 0.5, -1.4], hw: [0, 1, 0], torso: [d(-6), d(-10), 0], head: [d(-4), 0, 0]});
const PULLED = P({la: [d(60), 0, d(-10)], le: [d(10), 0, 0], torso: [d(8), 0, 0], head: [d(4), 0, 0]});
const LEAN_IN = P({waist: [d(-14), 0, 0], torso: [d(-6), 0, 0], la: [d(30), 0, d(-10)], le: [d(50), 0, 0], ra: [d(30), 0, d(10)], re: [d(50), 0, 0], head: [d(-8), 0, 0]});
const EXPLAIN = P({ra: [d(60), 0, d(-10)], re: [d(70), 0, 0], la: [d(15), 0, d(-6)], head: [d(2), 0, d(-4)]});
const EXPLAIN2 = P({la: [d(60), 0, d(10)], le: [d(70), 0, 0], ra: [d(15), 0, d(6)], head: [d(2), 0, d(4)]});
const SHRUG = P({la: [d(40), 0, d(-40)], le: [d(80), 0, 0], ra: [d(40), 0, d(40)], re: [d(80), 0, 0], head: [d(4), 0, d(8)]});
const HANDS_UP_Q = P({la: [d(50), 0, d(-30)], le: [d(60), 0, 0], ra: [d(50), 0, d(30)], re: [d(60), 0, 0], head: [d(10), 0, 0], torso: [d(-4), 0, 0]});
const POINT_UP = P({ra: [d(165), 0, d(-12)], re: [d(6), 0, 0], head: [d(34), 0, 0], torso: [d(-4), 0, 0]});
const LOOK_UP2 = P({head: [d(34), 0, 0], torso: [d(-8), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]});
const CROSS = P({lh: [0.35, 0.55, -0.8], rh: [-0.35, 0.55, -0.8], hw: [1, 1, 0], head: [d(6), 0, d(-6)], torso: [d(-4), 0, 0]});
const HOLD_PHONE_UP = P({rh: [0.3, 1.35, -0.8], hw: [0, 1, 0], head: [d(10), d(-20), 0], la: [d(10), 0, d(-6)]});
const THROW_BACK = P({ra: [d(150), 0, d(30)], re: [d(70), 0, 0], torso: [d(-10), d(30), 0], head: [d(6), d(-20), 0]});
const THROW_FWD = P({ra: [d(70), 0, d(-20)], re: [d(5), 0, 0], torso: [d(10), d(-20), 0], head: [d(-10), d(-10), 0]});
const CLIMB = P({la: [d(172), 0, d(-14)], le: [d(18), 0, 0], ra: [d(172), 0, d(14)], re: [d(18), 0, 0], head: [d(40), 0, 0], torso: [d(-4), 0, 0], ll: [d(30), 0, 0], lk: [d(-40), 0, 0]});
const CLIMB2 = P({...CLIMB, la: [d(168), 0, d(-10)], ra: [d(176), 0, d(18)], head: [d(42), 0, d(4)]});
const HANG_PULL = P({la: [d(160), 0, d(-6)], le: [d(70), 0, 0], ra: [d(160), 0, d(6)], re: [d(70), 0, 0], head: [d(30), 0, 0], torso: [d(-12), 0, 0], waist: [d(-10), 0, 0], ll: [d(30), 0, 0], lk: [d(-50), 0, 0]});
const HOLD_LADDER = P({lh: [-0.3, 0.9, -0.7], rh: [0.3, 1.2, -0.7], hw: [1, 1, 0], head: [d(30), 0, 0]});
const KNEEL_HUG = P({ll: [d(90), 0, d(-6)], rl: [d(10), 0, d(6)], lk: [d(-100), 0, 0], rk: [d(-90), 0, 0], rootY: -0.9, waist: [d(-14), 0, 0], lh: [-0.45, 0.3, -1.0], rh: [0.45, 0.3, -1.0], hw: [1, 1, 0], head: [d(-6), 0, d(8)]});
const HUGGED = P({lh: [-0.45, 0.6, -0.9], rh: [0.45, 0.6, -0.9], hw: [1, 1, 0], head: [d(-10), 0, d(-8)]});
const STRETCH = P({la: [d(170), 0, d(-20)], ra: [d(170), 0, d(20)], le: [d(30), 0, 0], re: [d(30), 0, 0], torso: [d(-8), 0, 0], head: [d(20), 0, 0]});
const LOOK_L = P({head: [d(4), d(40), 0], torso: [0, d(10), 0]});
const LOOK_R = P({head: [d(4), d(-40), 0], torso: [0, d(-10), 0]});
const PODIUM_TALK = P({lh: [-0.4, 0.45, -1.0], rh: [0.4, 0.45, -1.0], hw: [1, 1, 0], head: [d(4), 0, 0]});
const PODIUM_UP = P({ra: [d(120), 0, d(-20)], re: [d(30), 0, 0], lh: [-0.4, 0.45, -1.0], hw: [1, 0, 0], head: [d(10), 0, 0]});
const SMUG = P({lh: [-1.55, -0.5, 0.1], rh: [1.55, -0.5, 0.1], hw: [1, 1, 0], le: [d(90), 0, 0], re: [d(90), 0, 0], head: [d(10), 0, d(-6)]});
const FLASH = P({rh: [0.3, 0.6, -1.3], hw: [0, 1, 0], head: [d(-4), 0, 0]});
const FLASH_UP = P({rh: [0.3, 1.0, -1.25], hw: [0, 1, 0], head: [d(18), 0, 0]});
const SHH = P({rh: [0.0, 1.32, -0.55], hw: [0, 1, 0], head: [d(-4), 0, 0]});
const shakes = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.12) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));
const FlashProp: React.FC = () => (
	<group rotation={[PI / 2, 0, 0]}>
		<mesh material={new THREE.MeshStandardMaterial({color: '#2a2a2a', roughness: 0.4, metalness: 0.6})}>
			<cylinderGeometry args={[0.18, 0.14, 1.0, 12]} />
		</mesh>
		<mesh position={[0, 0.52, 0]} material={new THREE.MeshBasicMaterial({color: new THREE.Color(2, 1.9, 1.6), toneMapped: false})}>
			<cylinderGeometry args={[0.2, 0.2, 0.05, 12]} />
		</mesh>
	</group>
);

// ================================================================ TOWN cast
const SW = 0.14; // sidewalk height
const NIGHT1: [number, number][] = [[0, N02 - 0.05]];
const NIGHT3: [number, number][] = [[N03 - 0.1, N10 - 0.05]];
// n01: people out late freeze when the bell rings
[
	['lily', 5.4, 2, PI, 0],
	['doctor', -5.6, -6, 0, 1],
	['rosa', 5.8, -18, PI, 2],
	['ben', -5.2, -26, 0.3, 3],
	['doug', 5.5, 12, PI, 4],
].forEach(([av, x, z, y, i]) => {
	reg('town', `x1_${i}`, {
		avatar: av as string, fs: 'crowd', start: [x as number, SW, z as number], yaw0: y as number, vis: NIGHT1,
		moves: [mv(0, T_BELL1 + 0.25 + (i as number) * 0.06, [x as number, SW, (z as number) + ((y as number) > 1 ? -1.6 : 1.6)])],
		keys: [k(0, 'idle'), k(T_BELL1 + 0.3 + (i as number) * 0.06, [FREEZE_STEP, STIFF, SCARED, STIFF_EYES, FREEZE_STEP][i as number], 'pop')],
		faces: [f(0, 'neutral'), f(T_BELL1 + 0.3, 'worried')],
	});
});
// n03-n09: Leo + Tobi walk home late
const LEO_ST: V3 = [5.0, SW, 6.4];
const TOBI_ST: V3 = [6.2, SW, 5.6];
const BRICK_ST: V3 = [-5.4, SW, 8.4];
const E1: V3 = [-5.5, SW, -8.0];
const E2: V3 = [5.7, SW, -1.2];
reg('town', 'leo', {
	avatar: 'kai', fs: 'leo', start: [5.0, SW, 20], yaw0: PI, vis: NIGHT3,
	moves: [mv(N03 - 0.1, T_THEN3 + 0.6, LEO_ST)],
	keys: [k(0, 'idle'), k(N03, LAUGH_W), k(T_THEN3 + 0.62, FREEZE_STEP, 'pop'), k(N07 + 0.1, STIFF_EYES), k(T_BUTI, P({...STIFF_EYES, head: [d(14), d(-30), 0]}))],
	faces: [f(0, 'laugh'), f(T_THEN3 + 0.3, 'shock'), f(N05 + 0.2, 'terror'), f(N07, 'shock'), f(T_BUTI, 'terror'), f(N08 + 0.2, 'shock')],
});
reg('town', 'tobi', {
	avatar: 'milo', fs: 'max', start: [6.2, SW, 19.2], yaw0: PI, vis: NIGHT3,
	moves: [mv(N03 - 0.1, T_THEN3 + 0.6, TOBI_ST)],
	keys: [k(0, 'idle'), k(N03, P({...LAUGH_W, head: [d(10), d(-20), 0]})), k(T_THEN3 + 0.62, FREEZE_STEP, 'pop'), k(T_ONELEG + 0.1, ONE_LEG, 'pop'), ...shakes(N06 + 0.2, N07, ONE_LEG, ONE_LEG2, 0.18), k(N07, ONE_LEG)],
	faces: [f(0, 'laugh'), f(T_THEN3 + 0.3, 'shock'), f(N05, 'terror'), f(N06, 'worried'), f(N07 + 0.3, 'terror')],
});
reg('town', 'brick', {
	avatar: 'jax', fs: 'crowd', start: [-5.4, SW, 18], yaw0: PI, vis: [[N03 - 0.1, N09 - 0.6]],
	moves: [mv(N03 - 0.1, T_THEN3 + 0.6, BRICK_ST)],
	keys: [k(0, PHONE), k(T_THEN3 + 0.62, P({...PHONE, head: [d(-10), 0, 0]}), 'pop'), k(T_PHONE8 + 0.1, P({...PHONE, head: [d(-28), 0, 0]}))],
	faces: [f(0, 'smile'), f(T_THEN3 + 0.4, 'worried'), f(T_PHONE8, 'terror')],
	rHand: (t) => <PhoneProp lit={t < T_THEN3 || t > T_PHONE8 - 0.1} />,
});
reg('town', 'e1', {avatar: 'rosa', fs: 'crowd', start: E1, yaw0: PI / 2, vis: NIGHT3, keys: [k(0, P({...FREEZE_STEP, head: [d(-4), 0, 0]}))], faces: [f(0, 'worried'), f(T_CHECKING, 'terror')]});
reg('town', 'e2', {avatar: 'doctor', fs: 'crowd', start: E2, yaw0: -PI / 2, vis: NIGHT3, keys: [k(0, STIFF)], faces: [f(0, 'worried'), f(T_CHECKING + 0.6, 'terror')]});
reg('town', 'e3', {avatar: 'lily', fs: 'crowd', start: [-5.6, SW, -20], yaw0: PI / 2 + 0.3, vis: NIGHT3, keys: [k(0, SCARED)], faces: [f(0, 'terror')]});
reg('town', 'e4', {avatar: 'gary', fs: 'crowd', start: [5.5, SW, -16], yaw0: -PI / 2 - 0.4, vis: NIGHT3, keys: [k(0, STIFF_EYES)], faces: [f(0, 'worried')]});

/** the Keeper on the street */
type KS = {p: V3; yaw: number; pose: KeeperPose} | null;
const walkSeg = (t: number, t0: number, t1: number, a: V3, b: V3) => {
	const u = cl((t - t0) / (t1 - t0));
	const p = L3(a, b, u);
	const dist = Math.hypot(b[0] - a[0], b[2] - a[2]) * u;
	return {p, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), ph: dist * 2.3, moving: u > 0 && u < 1};
};
const KW0: V3 = [-0.6, 0, -24];
const KW1: V3 = [-3.4, 0, E1[2] + 0.2];
const KW2: V3 = [3.5, 0, E2[2] - 0.2];
const KW3: V3 = [6.2, SW, TOBI_ST[2] - 1.55];
const KW4: V3 = [-3.6, SW, BRICK_ST[2] - 0.5];
const T_K0 = N05 + 0.1;
const T_K1 = T_CHECKING - 0.3;
const T_K1b = T_CHECKING + 0.45;
const T_K2 = T_CHECKING + 0.95;
const T_K2b = N06 - 0.4;
const T_K3 = N06 + 0.1;
const keeperTown = (t: number): KS => {
	if (t >= T_IFMOVE - 0.3 && t < N02) {
		return {p: [0.3, 0, -34], yaw: 0, pose: {hy: Math.sin(t * 1.3) * 0.3, ht: 0.25, lean: 0.15}};
	}
	if (t < T_K0 || t >= N09 - 0.6) return null;
	if (t < T_K1) {
		const w = walkSeg(t, T_K0, T_K1, KW0, KW1);
		return {p: w.p, yaw: w.yaw, pose: {ph: w.ph, walk: 1, lean: 0.2, hy: Math.sin(t * 2) * 0.15}};
	}
	if (t < T_K1b) {
		const u = sm((t - T_K1) / 0.3) * (1 - sm((t - T_K1b + 0.25) / 0.25));
		return {p: KW1, yaw: -PI / 2, pose: {lean: 0.2 + 0.5 * u, hp: 0.6 * u, crouch: 0.3 * u, reach: 0.15 * u}};
	}
	if (t < T_K2) {
		const w = walkSeg(t, T_K1b, T_K2, KW1, KW2);
		return {p: w.p, yaw: w.yaw, pose: {ph: w.ph, walk: 1, lean: 0.25}};
	}
	if (t < T_K2b) {
		const u = sm((t - T_K2) / 0.3) * (1 - sm((t - T_K2b + 0.2) / 0.2));
		return {p: KW2, yaw: PI / 2, pose: {lean: 0.2 + 0.45 * u, hp: 0.5 * u, crouch: 0.25 * u, ht: 0.3 * u}};
	}
	if (t < T_K3) {
		const w = walkSeg(t, T_K2b, T_K3, KW2, KW3);
		return {p: w.p, yaw: w.yaw, pose: {ph: w.ph, walk: 1, lean: 0.25}};
	}
	if (t < T_PHONE8 + 0.25) {
		// in front of Tobi, leaning close; then turns its head to Leo
		const u = sm((t - T_K3) / 0.6);
		const hyL = -0.55 * sm((t - N07 - 0.1) / 0.35);
		const hyB = -1.25 * sm((t - T_PHONE8) / 0.2);
		const breathe = Math.sin(t * 2.4) * 0.04;
		return {p: KW3, yaw: 0, pose: {lean: 0.25 + 0.42 * u + breathe, hp: 0.65 * u - (t > N07 ? 0.25 * sm((t - N07) / 0.4) : 0), crouch: 0.38 * u, reach: 0.12 * u, hy: t < T_PHONE8 ? hyL : hyB, ht: t < N07 ? 0.2 * u : 0}};
	}
	const w = walkSeg(t, T_PHONE8 + 0.25, N09 - 0.62, KW3, KW4);
	return {p: w.p, yaw: w.yaw, pose: {ph: w.ph, walk: 1.2, lean: 0.35, reach: 0.4}};
};

// day square (n02, n30/m01): Mayor at the podium, townspeople on chairs
const SUNDAY: [number, number][] = [[N02 - 0.05, N03 - 0.1], [N30 - 0.1, B02 - 0.1]];
const MAYOR_POD: V3 = [0, 0.5, PODIUM[2] + 0.1];
reg('town', 'mayorPod', {
	avatar: 'mayor', fs: 'crowd', start: MAYOR_POD, yaw0: 0, vis: SUNDAY, talk: ['m01'],
	keys: [k(0, PODIUM_TALK), k(N02 + 0.6, PODIUM_UP), k(T_NOBODY, PODIUM_TALK), k(N30, PODIUM_TALK), k(M01 + 0.2, PODIUM_UP), k(M01 + 1.2, P({...CHEER, head: [d(14), 0, 0]}))],
	faces: [f(0, 'neutral'), f(N02 + 0.6, 'sus'), f(N30, 'smile'), f(M01 + 1.0, 'joy')],
});
reg('town', 'samPod', {avatar: 'theo', fs: 'crowd', start: [1.6, 0.5, PODIUM[2] - 0.3], yaw0: -0.2, vis: [[N30 - 0.1, B02 - 0.1]], keys: [k(0, 'idle'), k(M01 + 1.2, CHEER)], faces: [f(0, 'smile'), f(M01 + 1.0, 'joy')]}, 'stand');
const CROWD_AV = ['rosa', 'doctor', 'lily', 'ben', 'doug', 'gary', 'mia', 'skye', 'tess', 'remy', 'nora', 'red', 'grandma', 'pizza_guy', 'mom', 'dad', 'principal', 'lunchlady', 'dex', 'footy', 'fogg', 'bride'];
CHAIRS.forEach((c, i) => {
	if (i % 4 === 3 && i > 8) return;
	const av = CROWD_AV[i % CROWD_AV.length];
	reg('town', `sit${i}`, {avatar: av, fs: 'crowd', start: [c[0], 0, c[2] - 0.05], yaw0: PI, vis: SUNDAY, keys: [k(0, SIT()), k(M01 + 1.1 + hash(i) * 0.3, SIT(CHEER))], faces: [f(0, i % 3 ? 'neutral' : 'sus'), f(N30, 'smile'), f(M01 + 1.0, 'joy')]}, 'sit');
});
// our kids + Kai + Brick stand at the side on the last Sunday
reg('town', 'leoSun', {avatar: 'kai', fs: 'leo', start: [7.6, 0, PODIUM[2] + 6.5], yaw0: PI + 0.5, vis: [[N30 - 0.1, B02 - 0.1]], keys: [k(0, 'idle'), k(M01 + 1.1, CHEER)], faces: [f(0, 'smile'), f(M01 + 1.0, 'joy')]}, 'stand');
reg('town', 'tobiSun', {avatar: 'milo', fs: 'max', start: [8.6, 0, PODIUM[2] + 6.9], yaw0: PI + 0.5, vis: [[N30 - 0.1, B02 - 0.1]], keys: [k(0, 'idle'), k(M01 + 1.2, CHEER)], faces: [f(0, 'smile'), f(M01 + 1.0, 'joy')]}, 'stand');
reg('town', 'zaraSun', {avatar: 'zoe', fs: 'zoe', start: [6.7, 0, PODIUM[2] + 7.1], yaw0: PI + 0.4, vis: [[N30 - 0.1, B02 - 0.1]], keys: [k(0, 'idle'), k(M01 + 1.15, CHEER)], faces: [f(0, 'smile'), f(M01 + 1.0, 'joy')]}, 'stand');
reg('town', 'kaiSun', {avatar: 'grandad', fs: 'crowd', start: [-8.2, 0, PODIUM[2] + 7.4], yaw0: PI - 0.6, vis: [[N30 - 0.1, B02 - 0.1]], keys: [k(0, SMUG)], faces: [f(0, 'smile')]}, 'stand');
// standing listeners at the back on the first Sunday
[
	['skye', -9.0, -49],
	['dex', 9.2, -48.5],
	['grandma', -8.0, -47.6],
	['footy', 8.0, -47],
].forEach(([av, x, z], i) => reg('town', `back${i}`, {avatar: av as string, fs: 'crowd', start: [x as number, 0, z as number], yaw0: yawTo([x as number, 0, z as number], MAYOR_POD), vis: SUNDAY, keys: [k(0, 'idle')], faces: [f(0, 'neutral')]}, 'stand'));

// n12: the three sneak to the tower door at 11:50 (flashlights)
const DOOR_OUT: V3 = [TOWER_DOOR[0], 0.24, TOWER_DOOR[2] + 0.7];
const sneak = (id: string, av: string, fs: string, off: V3) =>
	reg('town', id, {
		avatar: av, fs, start: [-2.4 + off[0], 0, -66 + off[2]], yaw0: PI, vis: [[N12 - 0.1, N13 - 0.05]],
		moves: [mv(N12, N13 - 0.3, [DOOR_OUT[0] + off[0], 0.24, DOOR_OUT[2] + off[2]])],
		keys: [k(0, FLASH)], faces: [f(0, 'worried')], rHand: () => <FlashProp />,
	});
sneak('leoSn', 'kai', 'leo', [0, 0, 0]);
sneak('tobiSn', 'milo', 'max', [1.0, 0, 1.1]);
sneak('zaraSn', 'zoe', 'zoe', [-1.0, 0, 1.0]);

// n28-n29: outside the tower: Samuel, the kids, people coming out; the Mayor runs and hugs him; Kai in the dark
const OUT: [number, number][] = [[N28 - 0.1, N30 - 0.1]];
const SAM_OUT: V3 = [0.8, 0.24, TOWER_DOOR[2] + 1.6];
const MAYOR_RUN0: V3 = [-4.0, 0, -58];
const MAYOR_HUG: V3 = [0.8, 0.24, SAM_OUT[2] + 0.75];
reg('town', 'samOut', {avatar: 'theo', fs: 'crowd', start: SAM_OUT, yaw0: 0.1, vis: OUT, keys: [k(0, 'idle'), k(T_KNEES + 0.25, HUGGED)], faces: [f(0, 'worried'), f(T_SAW, 'shock'), f(T_KNEES + 0.3, 'teary')]});
reg('town', 'mayorRun', {
	avatar: 'mayor', fs: 'crowd', start: MAYOR_RUN0, yaw0: yawTo(MAYOR_RUN0, MAYOR_HUG), vis: OUT,
	moves: [mv(N28, T_KNEES - 0.15, MAYOR_HUG, true)], turns: [tn(T_KNEES - 0.1, PI)],
	keys: [k(0, 'idle'), k(T_KNEES, KNEEL_HUG)], faces: [f(0, 'shock'), f(T_SAW, 'teary')],
});
reg('town', 'kaiDark', {avatar: 'grandad', fs: 'crowd', start: [-11.5, 0, -67], yaw0: yawTo([-11.5, 0, -67], SAM_OUT), vis: OUT, keys: [k(0, SMUG)], faces: [f(0, 'smile')]});
[
	['leoOut', 'kai', 'leo', [-1.6, 0.24, TOWER_DOOR[2] + 1.9]],
	['tobiOut', 'milo', 'max', [-2.7, 0.24, TOWER_DOOR[2] + 2.6]],
	['zaraOut', 'zoe', 'zoe', [2.6, 0.24, TOWER_DOOR[2] + 2.3]],
	['brickOut', 'jax', 'crowd', [3.8, 0.24, TOWER_DOOR[2] + 3.4]],
].forEach(([id, av, fs, p]) => reg('town', id as string, {avatar: av as string, fs: fs as string, start: p as V3, yaw0: yawTo(p as V3, SAM_OUT), vis: OUT, keys: [k(0, 'idle')], faces: [f(0, 'smile'), f(T_KNEES, 'teary')]}, 'stand'));
// the freed people walking out of the tower into the square
const FREED = ['rosa', 'doctor', 'lily', 'ben', 'gary', 'skye', 'tess', 'remy', 'nora', 'red', 'mia', 'doug'];
FREED.forEach((av, i) => {
	const a: V3 = [((i % 3) - 1) * 0.7, 0, TOWER_DOOR[2] - 0.6];
	const b: V3 = [(hash(i) - 0.5) * 16, 0, TOWER_DOOR[2] + 5 + hash(i + 5) * 8];
	const t0 = N28 + i * 0.55;
	reg('town', `freed${i}`, {avatar: av, fs: 'crowd', start: a, yaw0: yawTo(a, b), vis: [[t0, N30 - 0.1]], moves: [mv(t0, t0 + 3.6, b)], keys: [k(0, 'idle'), k(t0 + 3.7, i % 2 ? STRETCH : LOOK_L), k(t0 + 4.8, 'idle')], faces: [f(0, 'shock'), f(t0 + 3.5, 'smile')]});
});

// b02-n31: day street: Leo walks home, Brick catches up, then walks off
const END_VIS: [number, number][] = [[B02 - 0.1, END]];
reg('town', 'leoEnd', {avatar: 'kai', fs: 'leo', start: [5.0, SW, 14], yaw0: PI, vis: END_VIS, talk: ['l04'], moves: [mv(B02 - 0.1, N31 + 1.0, [5.0, SW, 0.5])], turns: [tn(B02 + 0.4, PI - 0.25)], keys: [k(0, 'idle')], faces: [f(0, 'neutral'), f(B02 + 0.5, 'sus'), f(L04, 'smile'), f(B03 + 0.4, 'sus'), f(T_HI, 'happy')]});
reg('town', 'brickEnd', {
	avatar: 'jax', fs: 'crowd', start: [6.3, SW, 17.4], yaw0: PI, vis: END_VIS, talk: ['b02', 'b03'],
	moves: [mv(B02 - 0.1, B03 + 0.9, [6.2, SW, 4.2]), mv(B03 + 1.0, END, [-5.6, SW, -3.0])],
	keys: [k(0, 'idle'), k(B02 + 0.3, P({ra: [d(150), 0, d(25)], re: [d(20), 0, 0], head: [d(6), d(30), 0]})), k(B02 + 1.0, P({head: [d(4), d(30), 0]})), k(B03, P({lh: [-1.55, -0.5, 0.1], rh: [1.55, -0.5, 0.1], hw: [1, 1, 0], le: [d(90), 0, 0], re: [d(90), 0, 0], head: [d(12), d(30), 0]})), k(B03 + 1.0, 'idle')],
	faces: [f(0, 'smile'), f(B03, 'sus'), f(N31, 'smile')],
});
[
	['mia', -5.3, 8, 0],
	['grandma', -5.6, -10, PI],
	['dad', 5.6, -12, 0],
	['pizza_guy', -5.4, 2, 0],
].forEach(([av, x, z, y], i) => reg('town', `walk${i}`, {avatar: av as string, fs: 'crowd', start: [x as number, SW, z as number], yaw0: y as number, vis: END_VIS, moves: [mv(B02, END, [x as number, SW, (z as number) + ((y as number) > 1 ? -9 : 9)])], keys: [k(0, i % 2 ? PHONE : 'idle')], faces: [f(0, 'smile')], rHand: () => (i % 2 ? <PhoneProp /> : null)}));

// ================================================================ SHOP cast (n10 - k06)
const SHOP_VIS: [number, number][] = [[N10 - 0.1, N11 - 0.05]];
const KAI_P: V3 = [0.7, 0, -0.2];
const LEO_P: V3 = [-0.7, 0, 1.0];
const T_KAI_ARR = N10 + 1.3;
reg('shop', 'kai', {
	avatar: 'grandad', fs: 'crowd', start: [-2.7, 0, 3.4], yaw0: yawTo([-2.7, 0, 3.4], SHOP_DOOR), vis: SHOP_VIS, talk: ['k01', 'k02', 'k03', 'k04', 'k05', 'k06'],
	moves: [mv(T_KAI_ARR, K01 - 0.1, KAI_P)], turns: [tn(K01 - 0.05, yawTo(KAI_P, LEO_P))],
	keys: [
		k(0, GRAB_ARM), k(T_KAI_ARR, 'idle'), k(K01 + 0.3, EXPLAIN), k(T_THIRTEEN, P({...EXPLAIN, ra: [d(110), 0, d(-10)]})), k(T_TWELVE, EXPLAIN2), k(T_THAT13, POINT),
		k(K02, P({ra: [d(40), 0, d(-30)], re: [d(60), 0, 0], head: [d(-6), 0, d(10)]})), k(T_NOBODYL, LEAN_IN),
		k(K03, EXPLAIN2), k(T_SAMUEL, P({rh: [0.4, 0.15, -1.0], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(T_MAYORSON, EXPLAIN), k(T_BECAME, LEAN_IN),
		k(K04, P({head: [d(-6), 0, d(-8)]})), k(T_TONIGHT, POINT), k(T_FREE, EXPLAIN2),
		k(K05, EXPLAIN), k(T_FROZEN5, P({...EXPLAIN, head: [d(-10), 0, 0]})),
		k(K06, LEAN_IN), k(T_HEARS, P({...LEAN_IN, rh: [0.2, 1.45, -0.5], hw: [0, 1, 0]})), k(T_HEART, P({...LEAN_IN, rh: [0.15, 0.95, -0.35], hw: [0, 1, 0]})), k(T_IFBELL, EXPLAIN),
	],
	faces: [f(0, 'worried'), f(K01, 'neutral'), f(T_THAT13, 'sus'), f(K02, 'worried'), f(K03, 'neutral'), f(K04, 'worried'), f(K06, 'sus')],
});
reg('shop', 'leo', {
	avatar: 'kai', fs: 'leo', start: [SHOP_DOOR[0], 0, SHOP_DOOR[2] + 0.4], yaw0: PI, vis: SHOP_VIS, talk: ['l01', 'l02', 'l03'],
	moves: [mv(N10 + 0.2, K01 - 0.3, LEO_P)], turns: [tn(K01 - 0.2, yawTo(LEO_P, KAI_P))],
	keys: [k(0, PULLED), k(K01 - 0.25, 'idle'), k(T_THIRTEEN, SCARED), k(L01, HANDS_UP_Q), k(K02 + 0.3, CROSS), k(K03, 'idle'), k(T_SAMUEL + 0.3, P({head: [d(-20), 0, 0]})), k(L02, SHRUG), k(K04, SCARED), k(L03, HANDS_UP_Q), k(K05 + 0.3, SCARED), k(K06, P({head: [d(-4), 0, 0], torso: [d(-6), 0, 0]})), k(T_IFBELL, P({head: [d(4), 0, 0]}))],
	faces: [f(0, 'shock'), f(K01, 'worried'), f(T_THAT13 + 0.3, 'terror'), f(L01, 'shock'), f(K02 + 0.4, 'worried'), f(K03 + 0.4, 'think'), f(L02, 'sus'), f(T_TONIGHT, 'terror'), f(L03, 'worried'), f(K06, 'think'), f(T_IFBELL + 0.4, 'idea')],
});
ROOM_BOX.shop = [[-SHOP.w / 2 + 0.35, 0.5, -SHOP.d / 2 + 0.35], [SHOP.w / 2 - 0.35, SHOP.h - 0.25, SHOP.d / 2 - 0.35]];

// ================================================================ SCHOOL cast (n11 - t02)
const SCH_VIS: [number, number][] = [[N11 - 0.1, N12 - 0.05]];
const L_S: V3 = [0.6, 0, -6.6];
const T_S: V3 = [1.75, 0, -7.6];
const Z_S: V3 = [-0.5, 0, -8.0];
reg('school', 'leo', {avatar: 'kai', fs: 'leo', start: L_S, yaw0: yawTo(L_S, [0.5, 0, -7.9]), vis: SCH_VIS, keys: [k(0, EXPLAIN), k(N11 + 0.7, EXPLAIN2), k(T01, 'idle'), k(Z01 + 0.4, P({head: [d(4), d(30), 0]})), k(T02 + 0.8, SHRUG)], faces: [f(0, 'worried'), f(T01, 'sus'), f(Z01, 'smile'), f(T02 + 1.0, 'laugh')]}, 'stand');
reg('school', 'tobi', {avatar: 'milo', fs: 'max', start: T_S, yaw0: yawTo(T_S, L_S), vis: SCH_VIS, talk: ['t01', 't02'], keys: [k(0, 'idle'), k(T01, HANDS_UP_Q), k(T01 + 1.8, P({...HANDS_UP_Q, head: [d(14), 0, d(10)]})), k(T02, CROSS), k(T02 + 0.8, POINT)], faces: [f(0, 'shock'), f(T01, 'shock'), f(T02, 'sus'), f(T02 + 1.0, 'laugh')]});
reg('school', 'zara', {
	avatar: 'zoe', fs: 'zoe', start: [-1.2, 0, -12.0], yaw0: 0, vis: SCH_VIS, talk: ['z01'],
	moves: [mv(N11 + 0.2, Z01 - 0.1, Z_S)], turns: [tn(Z01, yawTo(Z_S, L_S))],
	keys: [k(0, 'idle'), k(Z01, P({lh: [-1.55, -0.5, 0.1], hw: [1, 0, 0], le: [d(90), 0, 0], ra: [d(60), 0, d(-10)], re: [d(60), 0, 0], head: [d(6), 0, d(-8)]})), k(T02, CROSS)],
	faces: [f(0, 'neutral'), f(Z01, 'sus'), f(T02 + 1.0, 'smile')],
}, 'stand');
[
	['mia', -1.0, -14, 0, 14],
	['dex', 1.2, 12, PI, -12],
	['skye', -1.5, 10, PI, -14],
	['footy', 0.9, -15, 0, 13],
	['remy', -1.9, 1.0, PI / 2, 1.0],
	['red', 2.0, 3.0, -PI / 2, 3.0],
].forEach(([av, x, z, y, z1], i) =>
	reg('school', `kid${i}`, {avatar: av as string, fs: 'crowd', start: [x as number, 0, z as number], yaw0: y as number, vis: SCH_VIS, moves: i < 4 ? [mv(N11 + i * 0.6, N12, [x as number, 0, z1 as number])] : [], keys: [k(0, i % 3 === 0 ? PHONE : i === 4 ? WAVE : 'idle')], faces: [f(0, 'smile')], rHand: () => (i % 3 === 0 ? <PhoneProp /> : null)}, i >= 4 ? 'stand' : undefined),
);
ROOM_BOX.school = [[-HALL.w / 2 + 0.4, 0.6, -HALL.l / 2 + 0.5], [HALL.w / 2 - 0.4, HALL.h - 0.25, HALL.l / 2 - 0.5]];

// ================================================================ TOWER inside cast
const TOP = TI.top;
const STAT_VIS: [number, number][] = [[K05 - 0.1, K06 - 0.05], [N13 - 0.1, N28 - 0.1]];
const T_WAKE = N27 + 0.1;
const dustK = (t: number) => (t < T_WAKE ? 1 : 1 - cl((t - T_WAKE) / 0.9));
const STAT_POSES = [FREEZE_STEP, STIFF, SCARED, STIFF_EYES, PHONE, POINT, WAVE, P({...FREEZE_STEP, head: [d(-10), d(20), 0]}), LOOK_UP, CROSS];
const STAT_AV = ['rosa', 'doctor', 'lily', 'ben', 'gary', 'skye', 'tess', 'remy', 'nora', 'red', 'mia', 'doug', 'grandma', 'pizza_guy', 'dex', 'footy', 'fogg', 'principal', 'lunchlady', 'bride', 'mom', 'dad', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5'];
const STATUES: V3[] = [];
for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
	const x = -2.9 + c * 1.16 + (r % 2) * 0.4 + (hash(r * 6 + c) - 0.5) * 0.3;
	const z = -3.1 + r * 1.2 + (hash(r * 9 + c + 3) - 0.5) * 0.3;
	if (z > 1.3 && Math.abs(x) < 1.6) continue; // the way in from the door
	STATUES.push([x, 0, z]);
}
const BRICK_T: V3 = [1.3, 0, 1.5];
STATUES.forEach((p, i) => {
	if (Math.hypot(p[0] - BRICK_T[0], p[2] - BRICK_T[2]) < 0.8) return;
	const av = STAT_AV[i % STAT_AV.length];
	const y = PI + (hash(i + 20) - 0.5) * 1.6;
	reg('tower', `stat${i}`, {
		avatar: av, fs: 'crowd', start: p, yaw0: y, vis: STAT_VIS, dust: dustK,
		keys: [k(0, STAT_POSES[i % STAT_POSES.length]), k(T_WAKE + hash(i) * 0.5, STRETCH), k(T_WAKE + 1.2 + hash(i + 1) * 0.6, i % 2 ? LOOK_L : LOOK_R), k(T_WAKE + 2.4 + hash(i + 2), 'idle')],
		faces: [f(0, ['worried', 'terror', 'shock', 'neutral'][i % 4]), f(T_WAKE + 0.4, 'shock'), f(T_WAKE + 2.0, i % 3 ? 'worried' : 'smile')],
		rHand: () => (STAT_POSES[i % STAT_POSES.length] === PHONE ? <PhoneProp lit={false} /> : null),
	});
});
reg('tower', 'brick', {
	avatar: 'jax', fs: 'crowd', start: BRICK_T, yaw0: PI + 0.25, vis: STAT_VIS, dust: dustK, talk: ['b01'],
	keys: [k(0, P({...PHONE, head: [d(-28), 0, 0]})), k(T_WAKE + 0.3, STRETCH), k(B01, LOOK_L), k(B01 + 0.9, LOOK_R), k(T_SONG, P({la: [d(40), 0, d(-30)], le: [d(70), 0, 0], ra: [d(40), 0, d(30)], re: [d(70), 0, 0], head: [d(10), d(-20), 0]}))],
	faces: [f(0, 'terror'), f(T_WAKE + 0.4, 'shock'), f(B01, 'sus'), f(T_SONG, 'worried')],
	rHand: (t) => <PhoneProp lit={t > T_WAKE} />,
});
// the kids in the tower: enter, look, climb (path), belfry positions
type Track = {t: number; p: V3; yaw: number}[];
const track = (tr: Track) => (t: number): V3 | undefined => {
	if (t <= tr[0].t) return tr[0].p;
	for (let i = 1; i < tr.length; i++) if (t <= tr[i].t) return L3(tr[i - 1].p, tr[i].p, sm((t - tr[i - 1].t) / (tr[i].t - tr[i - 1].t)));
	return tr[tr.length - 1].p;
};
const T_CLIMB0 = N14 - 0.1;
const T_CUTUP = N14 + 0.55;
const T_ARR = T_HUGE - 0.1;
const climbU = (t: number, lag: number) => {
	const tt = t - lag;
	if (tt < T_CLIMB0) return -1;
	if (tt < T_CUTUP) return 0.22 * cl((tt - T_CLIMB0) / (T_CUTUP - T_CLIMB0));
	if (tt < T_ARR) return 0.84 + 0.16 * cl((tt - T_CUTUP) / (T_ARR - T_CUTUP));
	return 1;
};
const BEL_LEO: V3 = [0.65, TOP, 2.05];
const BEL_ZARA: V3 = [-0.75, TOP, 1.55];
const BEL_TOBI: V3 = [-2.4, TOP, 2.7];
const GROUND_LEO: V3 = [-0.2, 0, 2.4];
const GROUND_ZARA: V3 = [-1.0, 0, 2.9];
const GROUND_TOBI: V3 = [0.6, 0, 2.6];
const T_LADDER0 = N20;
const T_LADDER1 = N20 + 0.7;
const T_DROP = T_CLANG - 0.25;
const ON_LADDER: V3 = [0, TOP + 1.42, LADDER_BASE[2] + 0.3];
const LEO_AFTER: V3 = [0.35, TOP, 1.85];
const kidPos = (who: 'leo' | 'zara' | 'tobi') => (t: number): V3 | undefined => {
	const lag = who === 'leo' ? 0 : who === 'zara' ? 0.12 : 0.24;
	const gp = who === 'leo' ? GROUND_LEO : who === 'zara' ? GROUND_ZARA : GROUND_TOBI;
	const bp = who === 'leo' ? BEL_LEO : who === 'zara' ? BEL_ZARA : BEL_TOBI;
	if (t < N13 + 1.2) return L3([gp[0], 0, 4.4], gp, sm((t - N13 + 0.1) / 1.3));
	const u = climbU(t, lag);
	if (u < 0) return gp;
	if (u < 1) {
		const pa = pathAt(STAIR_PATH, u).p;
		return [pa[0] + (who === 'tobi' ? 0.0 : 0), pa[1], pa[2]];
	}
	const t1 = T_ARR + lag;
	if (t < t1 + 0.9) return L3(STAIR_PATH[STAIR_PATH.length - 1], bp, sm((t - t1) / 0.9));
	if (who === 'leo') {
		if (t < T_LADDER0) return bp;
		if (t < T_LADDER0 + 0.35) return L3(bp, [0, TOP, LADDER_BASE[2] + 0.55], sm((t - T_LADDER0) / 0.35));
		if (t < T_LADDER1) return L3([0, TOP, LADDER_BASE[2] + 0.55], ON_LADDER, sm((t - T_LADDER0 - 0.35) / (T_LADDER1 - T_LADDER0 - 0.35)));
		if (t < T_DROP) {
			const sh = t > T_SHAKING ? Math.sin(t * 70) * 0.008 : 0;
			const tug = t > T_PULL ? Math.max(0, Math.sin((t - T_PULL) * 9)) * 0.05 : 0;
			return [ON_LADDER[0] + sh, ON_LADDER[1] - tug, ON_LADDER[2] + tug * 0.5];
		}
		if (t < T_DROP + 0.35) {
			const u2 = cl((t - T_DROP) / 0.35);
			const p = L3(ON_LADDER, LEO_AFTER, u2);
			return [p[0], p[1] + Math.sin(u2 * PI) * 0.15, p[2]];
		}
		return LEO_AFTER;
	}
	if (who === 'zara' && t >= T_LADDER0 - 0.5 && t < T_DROP + 0.4) return L3(bp, [0.75, TOP, LADDER_BASE[2] + 0.2], sm((t - T_LADDER0 + 0.5) / 0.5));
	if (who === 'zara' && t >= T_DROP + 0.4) return L3([0.75, TOP, LADDER_BASE[2] + 0.2], [1.6, TOP, 1.6], sm((t - T_DROP - 0.4) / 0.5));
	if (who === 'tobi' && t >= N18 && t < N19) return L3(bp, [-2.7, TOP, 3.1], sm((t - N18) / 0.3));
	if (who === 'tobi' && t >= N19) return L3([-2.7, TOP, 3.1], [-1.4, TOP, 2.2], sm((t - N19 - 1) / 0.8));
	return bp;
};
const kidYaw = (who: 'leo' | 'zara' | 'tobi') => (t: number): number | undefined => {
	const lag = who === 'leo' ? 0 : who === 'zara' ? 0.12 : 0.24;
	if (t < N13 + 1.2) return PI;
	const u = climbU(t, lag);
	if (u >= 0 && u < 1) return pathAt(STAIR_PATH, u).yaw;
	const t1 = T_ARR + lag;
	const bp = who === 'leo' ? BEL_LEO : who === 'zara' ? BEL_ZARA : BEL_TOBI;
	if (u === 1 && t < t1 + 0.9) return yawTo(STAIR_PATH[STAIR_PATH.length - 1], bp);
	if (u < 0) {
		// ground floor: look round at the statues; Tobi + Zara face Brick
		if (who === 'tobi' && t > T03 - 0.4) return yawTo(GROUND_TOBI, BRICK_T);
		if (who === 'zara' && t > Z02 - 0.3) return yawTo(GROUND_ZARA, GROUND_TOBI);
		return PI + Math.sin(t * 0.8 + lag * 9) * 0.6;
	}
	if (who === 'leo' && t >= T_LADDER0) return t < T_DROP + 0.3 ? PI : 0;
	if (who === 'zara' && t >= T_LADDER0 - 0.5 && t < T_DROP + 0.4) return -PI / 2;
	if (who === 'tobi' && t >= N17 && t < N19 + 1) return t < N18 ? yawTo(BEL_TOBI, BEL_LEO) : PI - 0.4;
	if (t > N16 - 0.2 && t < N19) return yawTo(bp, [3.6, TOP, 3.6]);
	if (t >= T_HUGE && t < N15) return yawTo(bp, [0, TOP, 0]);
	return yawTo(bp, [0, TOP, 0]);
};
const TOW_KIDS: [number, number][] = [[N13 - 0.1, N27 - 0.05]];
reg('tower', 'leo', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 4.4], yaw0: PI, vis: TOW_KIDS, posFn: kidPos('leo'), yawFn: kidYaw('leo'), posRun: (t) => (t > N13 && t < N13 + 1.2) || (climbU(t, 0) >= 0 && climbU(t, 0) < 1) || (t > T_ARR && t < T_ARR + 0.9),
	keys: [
		k(0, FLASH), k(T_DOZENS, FLASH_UP), k(T03, FLASH), k(N14, 'idle'), k(T_HUGE + 0.4, LOOK_UP2), k(Z03, P({head: [d(20), 0, 0]})), k(N15, STIFF), k(N16, STIFF_EYES), k(N17 + 0.4, P({head: [d(0), d(-40), 0]})),
		k(T_LADDER0, CLIMB), k(T_GRABBED, CLIMB2), ...shakes(T_SHAKING, T_PULL, CLIMB, CLIMB2, 0.07), k(T_PULL, HANG_PULL), ...shakes(T_PULL + 0.2, T_DROP, HANG_PULL, P({...HANG_PULL, torso: [d(-18), 0, 0]}), 0.1),
		k(T_DROP + 0.4, SCARED), k(N24, P({...SCARED, head: [d(20), 0, 0]})), k(N25, STIFF), k(T_CRACK, SCARED), k(T_FELL, P({...SCARED, torso: [d(-10), 0, 0]})), k(T_BOY, P({head: [d(-4), 0, 0]})), k(S01 + 0.4, P({head: [d(-6), 0, d(10)]})),
	],
	faces: [f(0, 'worried'), f(T_DOZENS, 'shock'), f(T03 + 0.6, 'sus'), f(N14 + 0.6, 'shock'), f(N15, 'terror'), f(N17, 'worried'), f(T_LADDER0, 'worried'), f(T_SHAKING, 'terror'), f(T_DROP, 'shock'), f(N24, 'worried'), f(N25, 'terror'), f(T_FELL, 'shock'), f(T_BOY + 0.3, 'sus'), f(S01 + 0.5, 'smile')],
	rHand: (t) => (t < T_LADDER0 - 0.3 ? <FlashProp /> : null),
});
reg('tower', 'zara', {
	avatar: 'zoe', fs: 'zoe', start: [-1, 0, 4.4], yaw0: PI, vis: TOW_KIDS, talk: ['z02', 'z03'], posFn: kidPos('zara'), yawFn: kidYaw('zara'), posRun: (t) => (t > N13 && t < N13 + 1.2) || (climbU(t, 0.12) >= 0 && climbU(t, 0.12) < 1),
	keys: [k(0, FLASH), k(Z02, P({...FLASH, la: [d(60), 0, d(-30)], le: [d(60), 0, 0], head: [d(6), 0, d(10)]})), k(N14, 'idle'), k(T_POINTED, POINT_UP), k(Z03, P({...POINT_UP, head: [d(10), d(30), 0]})), k(Z03 + 1.4, 'idle'), k(N15, STIFF), k(T_LADDER0 - 0.4, HOLD_LADDER), k(T_DROP + 0.4, SCARED), k(N25, STIFF), k(T_FELL, SCARED)],
	faces: [f(0, 'worried'), f(T_DOZENS, 'shock'), f(Z02, 'sus'), f(N14 + 0.5, 'shock'), f(T_POINTED, 'think'), f(N15, 'terror'), f(T_LADDER0, 'worried'), f(T_FELL, 'shock'), f(S01 + 0.5, 'smile')],
	rHand: (t) => (t < N14 ? <FlashProp /> : null),
});
reg('tower', 'tobi', {
	avatar: 'milo', fs: 'max', start: [1, 0, 4.4], yaw0: PI, vis: TOW_KIDS, talk: ['t03', 't04'], posFn: kidPos('tobi'), yawFn: kidYaw('tobi'), posRun: (t) => (t > N13 && t < N13 + 1.2) || (climbU(t, 0.24) >= 0 && climbU(t, 0.24) < 1),
	keys: [
		k(0, FLASH), k(T03, P({...FLASH, head: [d(-4), 0, d(12)]})), k(T03 + 1.0, P({...FLASH, la: [d(40), 0, d(-30)], le: [d(70), 0, 0]})), k(Z02 + 0.2, SHRUG), k(N14, 'idle'), k(N15, STIFF), k(N16, STIFF_EYES),
		k(N17 + 0.2, HOLD_PHONE_UP), k(N17 + 1.0, P({...HOLD_PHONE_UP, head: [d(-14), d(-30), 0]})), k(N17 + 1.3, HOLD_PHONE_UP), k(T_THREW - 0.35, THROW_BACK), k(T_THREW + 0.05, THROW_FWD), k(T_THREW + 0.6, STIFF), k(T04, SHH), k(T04 + 1.4, STIFF), k(N19 + 1.4, 'idle'), k(N25, STIFF), k(T_FELL, SCARED),
	],
	faces: [f(0, 'worried'), f(T_DOZENS, 'shock'), f(T03, 'sus'), f(Z02, 'laugh'), f(N14 + 0.6, 'shock'), f(N15, 'terror'), f(N17, 'worried'), f(T_THREW, 'terror'), f(T04, 'sus'), f(T_FELL, 'shock'), f(S01 + 0.5, 'smile')],
	rHand: (t) => (t < N14 ? <FlashProp /> : t > N17 && t < T_THREW ? <PhoneProp lit /> : null),
});
reg('tower', 'samuel', {avatar: 'theo', fs: 'crowd', start: [0.4, TOP, 3.0], yaw0: PI, vis: [[T_FELL + 0.25, N27 - 0.05]], talk: ['s01'], keys: [k(0, P({head: [d(-20), 0, 0], la: [d(10), 0, d(-4)], ra: [d(10), 0, d(4)]})), k(T_SAMUEL2, P({head: [d(4), d(-10), 0]})), k(S01, P({head: [d(6), 0, d(8)], la: [d(30), 0, d(-10)], le: [d(40), 0, 0]}))], faces: [f(0, 'sleep'), f(T_FELL + 0.9, 'worried'), f(T_SAMUEL2, 'shock'), f(S01, 'worried')]});
// ground floor after waking: kids came down
const DOWN: [number, number][] = [[N27 - 0.05, N28 - 0.1]];
reg('tower', 'leoDn', {avatar: 'kai', fs: 'leo', start: [-0.4, 0, 3.4], yaw0: PI + 0.3, vis: DOWN, keys: [k(0, 'idle'), k(B01 + 0.5, P({head: [d(4), d(20), 0]}))], faces: [f(0, 'happy'), f(B01, 'smile'), f(T05, 'laugh')]}, 'stand');
reg('tower', 'tobiDn', {avatar: 'milo', fs: 'max', start: [0.7, 0, 3.7], yaw0: yawTo([0.7, 0, 3.7], BRICK_T), vis: DOWN, talk: ['t05'], keys: [k(0, 'idle'), k(T05, P({lh: [-0.2, 0.6, -0.6], rh: [0.2, 0.6, -0.6], hw: [1, 1, 0], head: [d(-10), d(30), 0]}))], faces: [f(0, 'smile'), f(T_SONG, 'sus'), f(T05, 'sus')]});
reg('tower', 'zaraDn', {avatar: 'zoe', fs: 'zoe', start: [-1.4, 0, 3.9], yaw0: PI - 0.2, vis: DOWN, keys: [k(0, 'idle'), k(T05 + 0.2, CROSS)], faces: [f(0, 'happy'), f(T05 + 0.3, 'laugh')]}, 'stand');
ROOM_BOX.tower = [[-TI.half + 0.35, 0.5, -TI.half + 0.35], [TI.half - 0.35, TI.roof - 0.4, TI.half - 0.35]];

/** the Keeper in the tower */
const KD: V3[] = [[3.55, TOP, 3.55], [3.6, TOP, 4.15], [-3.6, 9, 4.15], [-3.85, 9, 3.75]];
const KSTOP: V3 = [0.4, TOP, 3.0];
const T_KUP0 = N15 + 0.2;
const T_KTOP = N16 - 0.1;
const T_KDN0 = N19 + 0.05;
const T_KDN1 = N19 + 1.2;
const T_KUP2a = N22 + 0.3;
const T_KUP2b = N22 + 1.4;
const keeperTower = (t: number): KS => {
	// cutaways in the shop talk (k03 'became the Bell Keeper', k06 'can't see / hears')
	if ((t >= T_BECAME - 0.1 && t < L02) || (t >= T_CANTSEE - 0.1 && t < T_HEART)) {
		return {p: [1.6, TOP, -2.6], yaw: -0.4, pose: {hy: Math.sin(t * 0.9) * 0.4, ht: t > T_HEARS ? 0.45 * Math.sin((t - T_HEARS) * 2.0) : 0.1, hp: 0.15, lean: 0.15}};
	}
	if (t < T_KUP0 || t >= T_FELL + 1.2) return null;
	if (t < T_KTOP) {
		const u = lerp(0.52, 1, sm((t - T_KUP0) / (T_KTOP - T_KUP0)));
		const pa = pathAt(STAIR_PATH, u);
		return {p: pa.p, yaw: pa.yaw, pose: {ph: (t - T_KUP0) * 5.5, walk: 0.9, lean: 0.3}};
	}
	if (t < T_KDN0) {
		const turn = Math.sin((t - T_KTOP) * 0.9) * 0.9;
		return {p: KD[0], yaw: -PI * 0.75, pose: {hy: turn, ht: 0.3 * Math.sin((t - T_KTOP) * 1.7), hp: 0.2, lean: 0.25}};
	}
	if (t < T_KDN1) {
		const pa = pathAt(KD, (t - T_KDN0) / (T_KDN1 - T_KDN0));
		return {p: pa.p, yaw: pa.yaw, pose: {ph: (t - T_KDN0) * 9, walk: 1.2, lean: 0.4, reach: 0.25}};
	}
	if (t < T_KUP2a) {
		return {p: KD[3], yaw: 0.6, pose: {lean: 0.55, hp: 0.6, crouch: 0.35, hy: Math.sin(t * 1.1) * 0.25}};
	}
	if (t < T_KUP2b) {
		const pa = pathAt([...KD].reverse(), (t - T_KUP2a) / (T_KUP2b - T_KUP2a));
		return {p: pa.p, yaw: pa.yaw, pose: {ph: (t - T_KUP2a) * 10, walk: 1.3, lean: 0.45, reach: 0.3}};
	}
	if (t < T_STOPPED + 0.2) {
		const u = sm((t - T_KUP2b) / (T_STOPPED + 0.2 - T_KUP2b));
		const p = L3(KD[0], KSTOP, u);
		return {p, yaw: yawTo(KD[0], KSTOP), pose: {ph: (t - T_KUP2b) * 4.5, walk: u < 1 ? 1 : 0, lean: 0.3, reach: 0.4}};
	}
	const crack = sm((t - T_CRACK) / (T_FELL - T_CRACK - 0.1));
	const fall = cl((t - T_FELL + 0.1) / 0.9);
	return {p: KSTOP, yaw: PI, pose: {lean: 0.5, hp: 0.5, crouch: 0.25, reach: 0.55 * (1 - crack), crack, fall, hy: Math.sin(t * 1.5) * 0.08}};
};

// the real monster driven by the old Keeper track: walking -> real walk clip, fast -> run, standing -> idle
const toMon = (pose: KeeperPose, t: number): MonsterPose => {
	const w = pose.walk ?? 0;
	return {clip: w > 1.05 ? 'run' : w > 0.05 ? 'walk' : 'idle', ct: t, crack: pose.crack, fall: pose.fall, hy: pose.hy, lean: (pose.lean ?? 0) * 0.25};
};
const KeeperM: React.FC<{ks: NonNullable<KS>; t: number}> = ({ks, t}) => <Monster p={ks.p} yaw={ks.yaw} h={3.3} pose={toMon(ks.pose, t)} t={t} />;

// ---------------------------------------------------------------- bell + clock state
const swingAt = (t: number) => {
	if (t >= T_SWING && t < N26 + 6) {
		const a = t < T_DROP ? 0.12 * sm((t - T_SWING) / 1.2) : 0.12 + 0.2 * sm((t - T_DROP) / 1.4);
		const fade = 1 - sm((t - N26 - 3) / 3);
		return Math.sin((t - T_SWING) * 2.3) * a * fade;
	}
	if (t < N02) return Math.sin(t * 2.3) * 0.5 * cl((t - 0.4) / 0.8); // n01 the bell ringing
	if (t >= N03 + 2.4 && t < N09 + 0.1) return Math.sin(t * 2.3) * 0.5; // last night
	return 0;
};
const shakeAt = (t: number) => (t < N02 || (t >= N03 + 2.4 && t < N09 + 0.1) ? 1 : t >= T_SWING && t < N26 ? 0.6 : 0);
const hoursAt = (t: number) => (t < N02 ? 12.0 : t < N09 + 1 ? 0.02 : t < N13 ? 11.84 : t < N21 ? (t < T_1159 ? 11.95 : 11.985) : 12.0);
const clapperAt = (t: number): 'in' | 'gone' => (t >= T_DROP && t < N29 ? 'gone' : t >= N29 ? 'gone' : 'in');

// ---------------------------------------------------------------- scene builders
const nightTown = (t: number) => t < N02 || (t >= N03 - 0.2 && t < N10) || (t >= N12 - 0.2 && t < N13) || (t >= N15 && t < N16 + 0.2) || (t >= N21 && t < N22) || (t >= N28 - 0.2 && t < N30);
const FlashLights: React.FC<{lights: {p: V3; yaw: number; pitch: number}[]}> = ({lights}) => {
	const targets = useMemo(() => [0, 1, 2, 3].map(() => new THREE.Object3D()), []);
	return (
		<>
			{lights.slice(0, 4).map((l, i) => {
				const tg = targets[i];
				tg.position.set(l.p[0] + Math.sin(l.yaw) * 4, l.p[1] - Math.tan(l.pitch) * 4, l.p[2] + Math.cos(l.yaw) * 4);
				tg.updateMatrixWorld();
				return (
					<group key={i}>
						<primitive object={tg} />
						<spotLight position={l.p} target={tg} angle={0.42} penumbra={0.55} intensity={14} distance={16} decay={1.3} color="#fff2d8" />
					</group>
				);
			})}
		</>
	);
};
const kidFlash = (pl: 'town' | 'tower', ids: string[], t: number, pitch = 0.25) =>
	ids
		.filter((id) => ALL[pl][id] && stateOf(ALL[pl][id], t).visible)
		.map((id) => {
			const s = stateOf(ALL[pl][id], t);
			const h = headOf(ALL[pl][id], t, -0.35);
			return {p: [h[0] + Math.sin(s.yaw) * 0.4, h[1], h[2] + Math.cos(s.yaw) * 0.4] as V3, yaw: s.yaw, pitch};
		});
const TownS: React.FC<{t: number}> = ({t}) => {
	const night = nightTown(t) ? 1 : 0;
	const ks = keeperTown(t);
	const focusZ = t < N02 ? 0 : t < N10 ? 6 : t >= N12 - 0.2 && t < N13 ? -70 : t >= N28 - 0.2 && t < N30 ? -72 : t >= N30 - 0.2 && t < B02 ? -56 : 6;
	return (
		<>
			<TodLights tod={night ? 2 : 0} focus={[0, 1, focusZ]} area={24} />
			{night ? <hemisphereLight args={['#6c84c8', '#1c1c26', 1.1]} /> : null}
			{night ? <directionalLight position={[-40, 80, 30]} color="#a8bcff" intensity={1.3} /> : null}
			{night ? <fog attach="fog" args={['#121a34', 40, 220]} /> : <fog attach="fog" args={['#d9e8f2', 60, 260]} />}
			{night &&
				[0, 1, 2, 3, 4, 5].map((i) => {
					const z = Math.round(focusZ / 12) * 12 + (i - 2) * 12 + 4;
					return <pointLight key={i} position={[i % 2 ? 4.2 : -4.2, 4.0, z]} color="#ffc27a" intensity={9} distance={14} decay={1.6} />;
				})}
			{night && <pointLight position={[0, 6, TOWER[2] + 12]} color="#ffc27a" intensity={6} distance={24} decay={1.4} />}
			<Town night={night} hours={hoursAt(t)} swing={swingAt(t)} shake={shakeAt(t)} t={t} chairs={(t >= N02 - 0.1 && t < N03) || (t >= N30 - 0.2 && t < B02)} />
			{ks && <KeeperM ks={ks} t={t} />}
			{/* Brick's phone left on the pavement */}
			{t >= N09 - 0.1 && t < N10 && (
				<group position={[BRICK_ST[0] + 0.3, SW + 0.01, BRICK_ST[2] - 0.4]} rotation={[0, 0.4, 0]}>
					<mesh material={new THREE.MeshStandardMaterial({color: '#151515'})}>
						<boxGeometry args={[0.08, 0.012, 0.16]} />
					</mesh>
					<mesh position={[0, 0.008, 0]} rotation={[-PI / 2, 0, 0]} material={new THREE.MeshBasicMaterial({color: new THREE.Color(0.9, 1.2, 1.7), toneMapped: false})}>
						<planeGeometry args={[0.07, 0.145]} />
					</mesh>
					<pointLight position={[0, 0.25, 0]} color="#9ac0ff" intensity={1.4} distance={3} />
				</group>
			)}
			{t >= N12 - 0.2 && t < N13 && <FlashLights lights={kidFlash('town', ['leoSn', 'tobiSn', 'zaraSn'], t, 0.12)} />}
			<Cast pl="town" t={t} night={!!night} />
			<Post night={!!night} sat={night ? 0.08 : 0.2} />
		</>
	);
};
const ShopS: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, 0]} lamp={0.9} h={SHOP.h} />
		<pointLight position={[1.2, 2.2, SHOP.d / 2 - 1.0]} color="#fff0d8" intensity={4} distance={9} decay={1.2} />
		<Shop t={t} hours={9.3 + (t - N10) / 3600} />
		{t >= T_SAMUEL - 0.2 && <PhotoSamuel p={[COUNTER[0] - 0.75, 1.27, COUNTER[2] + 0.28]} yaw={0.35} tiltBack={-0.15} s={0.95} />}
		<Cast pl="shop" t={t} />
		<Post sat={0.16} />
	</>
);
const SchoolS: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, -6]} lamp={1} h={HALL.h} />
		<pointLight position={[0, 2.8, -6]} color="#fff6e8" intensity={3} distance={12} decay={1.3} />
		<pointLight position={[0, 2.8, 4]} color="#fff6e8" intensity={2.5} distance={12} decay={1.3} />
		<School t={t} />
		<Cast pl="school" t={t} />
		<Post sat={0.2} />
	</>
);
const TowerS: React.FC<{t: number}> = ({t}) => {
	const ks = keeperTower(t);
	const ladder = t >= T_DROP + 0.25 ? 'down' : 'up';
	const heart = (t >= T_HEART - 0.1 && t < T_IFBELL + 1.5) ? 1 : 0;
	const phone = t >= T_THREW + 0.55 && t < N28;
	const flying = t >= T_THREW && t < T_THREW + 0.55;
	const fu = cl((t - T_THREW) / 0.55);
	const fallU = cl((t - T_DROP) / 0.4);
	return (
		<>
			<RoomLights night focus={[0, TOP + 3, 0]} lamp={0.6} h={TI.roof} />
			<color attach="background" args={['#05070f']} />
			<TowerInside t={t} swing={swingAt(t)} shake={shakeAt(t)} clap={Math.sin((t - T_SWING) * 2.3 - 0.6) * 0.05} clapper={clapperAt(t)} ladder={ladder} heart={heart} phone={phone} />
			{flying && (
				<group position={[lerp(-2.6, -3.95, fu), TOP + 1.3 + Math.sin(fu * PI) * 0.8 - fu * 4.3, lerp(3.0, 3.95, fu)]} rotation={[fu * 9, fu * 5, 0]}>
					<mesh material={new THREE.MeshStandardMaterial({color: '#151515'})}>
						<boxGeometry args={[0.08, 0.012, 0.16]} />
					</mesh>
				</group>
			)}
			{/* the clapper falling + lying on the floor */}
			{t >= T_DROP && fallU < 1 && <Clapper p={[0, lerp(BELL_P[1] - 1.6, TOP + 0.25, fallU * fallU), 0.1]} tilt={fallU * 1.5} />}
			{t >= T_DROP && fallU >= 1 && <Clapper p={[0.2, TOP + 0.22, 0.4]} yaw={0.5} />}
			{ks && <KeeperM ks={ks} t={t} />}
			{t >= T_FELL && t < T_FELL + 1.5 && <pointLight position={[KSTOP[0], TOP + 1.6, KSTOP[2]]} color="#ffd8a0" intensity={10 * (1 - cl((t - T_FELL) / 1.5))} distance={8} />}
			{t < N14 + 0.4 && <FlashLights lights={kidFlash('tower', ['leo', 'zara', 'tobi'], t, 0.2)} />}
			<Cast pl="tower" t={t} night />
			<Post night sat={0.1} />
		</>
	);
};
const STW = (t: number) => <TownS t={t} />;
const SSH = (t: number) => <ShopS t={t} />;
const SSC = (t: number) => <SchoolS t={t} />;
const STO = (t: number) => <TowerS t={t} />;
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
const hd = (pl: 'town' | 'shop' | 'school' | 'tower', id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
const kHead = (fn: (t: number) => KS, t: number): V3 => {
	const k2 = fn(t);
	return k2 ? [k2.p[0], k2.p[1] + 2.9, k2.p[2]] : [0, 3, 0];
};
const TOWER_TOP: V3 = [TOWER[0], 26, TOWER[2]];

// ================================================================ SHOTS
// ---- n01: the town at midnight: fly down from the sky past the tower; the bell rings; people freeze; something in the fog
S(0, drone([st(0, [0, 18, -50], 0.15, 32, 70, {fov: 54}), st(T_BELL1 - 0.1, [0, BELFRY_TOP(), TOWER[2]], 0.35, 12, 22, {fov: 50})]), 'town', STW);
S(T_BELL1 + 0.15, ring(() => [0, 23, TOWER[2]], T_BELL1 + 0.15, T_STAND - T_BELL1 + 0.3, {yaw0: 0.6, dist: 19, pitch: 3, fov: 54, turns: 0.35}), 'town', STW);
S(T_STAND - 0.1, drone([st(T_STAND - 0.1, [5.0, 1.1, 0.8], -1.15, 6, 5.0, {fov: 54, creep: 0.6})]), 'town', STW);
S(T_IFMOVE - 0.2, drone([st(T_IFMOVE - 0.2, [0.3, 2.4, -34], 0.05, 4, 14, {fov: 44, creep: 1.8})]), 'town', STW);
// ---- n02: Sunday: the Mayor at the podium, the town listening
S(N02 - 0.05, drone([st(N02 - 0.05, [0, 2.0, PODIUM[2] + 2], 0.2, 14, 13, {fov: 52, drift: -3})]), 'town', STW);
S(N02 + 1.2, onA('town', 'mayorPod', N02 + 1.2, {dist: 3.4, pitch: 2, up: -0.4, fov: 46, push: -0.1}), 'town', STW);
S(T_NOBODY - 0.05, drone([st(T_NOBODY - 0.05, [0, 1.0, CHAIRS[12][2]], PI - 0.35, 10, 6.5, {fov: 52, drift: 3})]), 'town', STW);
// ---- n03: last night: Leo and Tobi walking home, laughing (chase); then the bell
S(N03 - 0.05, (t) => {
	const m = L3(hd('town', 'leo', t, -0.4), hd('town', 'tobi', t, -0.4), 0.5);
	return drone([st(t, m, PI + 0.5, 7, 4.0, {fov: 50})])(t);
}, 'town', STW);
S(T_THEN3 - 0.05, drone([st(T_THEN3 - 0.05, [0, BELFRY_TOP(), TOWER[2]], 0.0, -4, 40, {fov: 30, creep: 1.5})]), 'town', STW);
// ---- n04: we froze. Tobi on one leg: 360 orbit round the two frozen kids
S(N04 - 0.05, (t) => drone([st(N04 - 0.05, L3(hd('town', 'leo', t, -0.6), hd('town', 'tobi', t, -0.6), 0.5), PI / 2 + 1.5, 12, 4.4, {fov: 50, drift: 25})])(t), 'town', STW);
S(T_IDIDNT, onA('town', 'tobi', T_IDIDNT, {yaw: PI - 0.4, dist: 3.4, pitch: 2, up: -0.5, fov: 48}), 'town', STW);
// ---- n05: footsteps; something tall walking down the street; checking every person
S(N05 - 0.05, drone([st(N05 - 0.05, [0.2, 0.3, -18], 0.25, 2, 6.5, {fov: 46, creep: 0.4})]), 'town', STW);
S(T_SOMETHING - 0.05, (t) => drone([st(t, kHead(keeperTown, t), 0.35, -6, 6.8, {fov: 50})])(t), 'town', STW);
S(T_CHECKING - 0.1, drone([st(T_CHECKING - 0.1, [-4.4, 1.6, E1[2]], 0.7, 4, 5.6, {fov: 50, creep: 0.4})]), 'town', STW);
S(T_CHECKING + 0.95, drone([st(T_CHECKING + 0.95, [4.5, 1.8, E2[2]], -0.4, 6, 6.2, {fov: 52})]), 'town', STW);
// ---- n06: it stopped right in front of Tobi; breathing
S(N06 - 0.05, drone([st(N06 - 0.05, [6.1, 1.8, 4.9], -PI / 2, 4, 4.6, {fov: 50, creep: 0.5})]), 'town', STW);
S(T_BREATH - 0.05, drone([st(T_BREATH - 0.05, [6.2, 1.55, 5.0], -PI / 2 + 0.55, 0, 2.3, {fov: 44, creep: 0.25})]), 'town', STW);
// ---- n07: it turned and looked straight at me; I looked back
S(N07 - 0.05, drone([st(N07 - 0.05, [6.0, 2.6, 4.2], PI + 0.2, 4, 3.2, {fov: 46, creep: 0.3})]), 'town', STW);
S(T_LOOKED - 0.05, onA('town', 'leo', T_LOOKED, {yaw: -0.25, dist: 2.4, pitch: 2, up: -0.15, fov: 40, push: -0.12}), 'town', STW);
S(T_BUTI - 0.05, drone([st(T_BUTI - 0.05, [5.5, 2.2, 5.3], -PI / 2 - 0.25, 6, 5.0, {fov: 50, drift: 3})]), 'town', STW);
// ---- n08: Brick's phone ringing across the road
S(N08 - 0.05, onA('town', 'brick', N08, {yaw: PI / 2 + 0.6, dist: 3.0, pitch: 4, up: -0.3, fov: 46}), 'town', STW);
S(T_PHONE8 + 0.3, drone([st(T_PHONE8 + 0.3, [0.5, 1.8, 7.0], -0.05, 8, 9.0, {fov: 54})]), 'town', STW);
// ---- black (bell stops) then n09: the tower quiet; the empty street; Brick's phone on the ground
S(N08 + 1.5, (t) => ({pos: [0, -50, 0], look: [0, -60, 0], fov: 40}), 'town', () => <color attach="background" args={['#000000']} />);
S(N09 - 0.05, drone([st(N09 - 0.05, [0, 22, TOWER[2]], 0.05, 6, 30, {fov: 40, creep: 0.4})]), 'town', STW);
S(T_GONE - 0.05, drone([st(T_GONE - 0.05, [1.5, 1.2, 0], PI + 0.25, 8, 11, {fov: 52, creep: 0.5})]), 'town', STW);
S(T_BRICK9 - 0.05, drone([st(T_BRICK9 - 0.05, [BRICK_ST[0] + 0.2, 0.4, BRICK_ST[2] - 0.3], PI / 2 + 0.4, 22, 2.6, {fov: 48, creep: 0.3})]), 'town', STW);
// ---- n10: the next morning: Kai's shop (street outside, then inside: he pulls Leo in)
S(N10 - 0.05, drone([st(N10 - 0.05, [KAI_SHOP.x, 2.6, KAI_SHOP.z], PI / 2 + 0.3, 8, 11, {fov: 54, creep: 0.8})]), 'town', STW);
S(N10 + 0.9, drone([st(N10 + 0.9, [-2.6, 1.2, 3.2], PI - 0.9, 8, 3.6, {fov: 56, creep: 0.4})]), 'shop', SSH);
// ---- k01: thirteen times (orbit 360 in the shop round the two)
S(K01 - 0.05, ring(() => [0, 1.25, 0.4], K01 - 0.05, T_TWELVE - K01 + 0.1, {yaw0: PI + 0.4, dist: 2.9, pitch: 10, fov: 54}), 'shop', SSH);
S(T_TWELVE + 0.05, onA('shop', 'kai', T_TWELVE + 0.1, {off: 0.25, dist: 2.6, pitch: 2, up: -0.3, fov: 46}), 'shop', SSH);
S(T_THAT13 - 0.05, drone([st(T_THAT13 - 0.05, [0, 1.25, 0.4], -PI / 2 + 0.2, 6, 3.4, {fov: 52, creep: 0.5})]), 'shop', SSH);
// ---- l01 + k02
S(L01 - 0.1, onA('shop', 'leo', L01, {off: 0.2, dist: 2.4, pitch: 2, up: -0.2, fov: 44}), 'shop', SSH);
S(K02 - 0.05, onTwo('shop', 'kai', 'leo', K02, {dist: 3.2, pitch: 6, fov: 50}), 'shop', SSH);
S(T_NOBODYL - 0.05, onA('shop', 'kai', T_NOBODYL, {off: -0.2, dist: 2.2, pitch: -2, up: -0.15, fov: 42, push: -0.1}), 'shop', SSH);
// ---- k03: thirty years ago: the photo of Samuel; the Mayor's son; became the Keeper (cut to the tower)
S(K03 - 0.05, drone([st(K03 - 0.05, [0.2, 1.3, 0.2], PI / 2 + 0.6, 10, 3.4, {fov: 52, drift: 3})]), 'shop', SSH);
S(T_SAMUEL - 0.05, drone([st(T_SAMUEL - 0.05, [COUNTER[0] - 0.75, 1.28, COUNTER[2] + 0.28], 0.35, 10, 0.75, {fov: 40, creep: 0.15})]), 'shop', SSH);
S(T_MAYORSON - 0.05, drone([st(T_MAYORSON - 0.05, [0, 1.3, 0.3], -0.6, 8, 3.2, {fov: 52, drift: -3})]), 'shop', SSH);
S(T_BECAME - 0.05, drone([st(T_BECAME - 0.05, [1.6, TOP + 2.7, -2.55], -0.4, 0, 2.4, {fov: 50, creep: 0.3})]), 'tower', STO);
// ---- l02 + k04
S(L02 - 0.05, onA('shop', 'leo', L02, {off: -0.3, dist: 2.5, pitch: 3, up: -0.2, fov: 44}), 'shop', SSH);
S(K04 - 0.05, onA('shop', 'kai', K04, {off: 0.35, dist: 2.6, pitch: 3, up: -0.3, fov: 46}), 'shop', SSH);
S(T_TONIGHT - 0.05, drone([st(T_TONIGHT - 0.05, [0, 20, TOWER[2]], 0.1, 10, 34, {fov: 44, creep: 0.6})]), 'town', STW);
S(T_FREE - 0.05, drone([st(T_FREE - 0.05, [COUNTER[0] - 0.75, 1.28, COUNTER[2] + 0.28], 0.15, 16, 0.9, {fov: 42, creep: 0.2})]), 'shop', SSH);
// ---- l03 + k05: kept up in the tower, frozen, still alive (cut to the statues)
S(L03 - 0.1, onTwo('shop', 'leo', 'kai', L03, {dist: 3.0, pitch: 5, fov: 50}), 'shop', SSH);
S(K05 + 0.4, drone([st(K05 + 0.4, [0, 1.2, -0.5], PI + 0.3, 18, 6.0, {fov: 56, creep: 0.8})]), 'tower', STO);
S(T_FROZEN5 - 0.05, drone([st(T_FROZEN5 - 0.05, [BRICK_T[0], 1.3, BRICK_T[2]], PI + 0.5, 4, 2.6, {fov: 46, creep: 0.3})]), 'tower', STO);
// ---- k06: listen carefully; the Keeper can't see (faceless head); hears movement; the bell is its heart
S(K06 - 0.05, onTwo('shop', 'kai', 'leo', K06, {dist: 2.6, pitch: 4, fov: 48, push: -0.12}), 'shop', SSH);
S(T_CANTSEE - 0.05, drone([st(T_CANTSEE - 0.05, [1.6, TOP + 3.0, -2.55], -0.4, 0, 1.4, {fov: 40, creep: 0.2})]), 'tower', STO);
S(T_HEARS - 0.05, drone([st(T_HEARS - 0.05, [1.6, TOP + 2.7, -2.6], -1.2, 4, 2.6, {fov: 44, drift: 4})]), 'tower', STO);
S(T_HEART - 0.05, drone([st(T_HEART - 0.05, [BELL_P[0], BELL_P[1] - 1.7, BELL_P[2]], 0.5, -28, 2.4, {fov: 54, creep: 0.3})]), 'tower', STO);
S(T_IFBELL - 0.05, onA('shop', 'leo', T_IFBELL, {off: 0.3, dist: 2.6, pitch: 2, up: -0.2, fov: 46, push: -0.12}), 'shop', SSH);
// ---- n11 - t02: school hallway
S(N11 - 0.05, drone([st(N11 - 0.05, [0.5, 1.3, -7.2], PI - 0.15, 10, 6.0, {fov: 54, creep: 0.8})]), 'school', SSC);
S(T01 - 0.05, onA('school', 'tobi', T01, {off: 0.2, dist: 2.8, pitch: 3, up: -0.3, fov: 46}), 'school', SSC);
S(T01 + 1.9, drone([st(T01 + 1.9, [0.6, 1.2, -7.3], PI / 2 + 0.2, 6, 4.2, {fov: 52, drift: 3})]), 'school', SSC);
S(Z01 - 0.05, onA('school', 'zara', Z01, {off: 0.1, dist: 2.7, pitch: 3, up: -0.3, fov: 46, push: -0.1}), 'school', SSC);
S(T02 - 0.05, onTwo('school', 'tobi', 'leo', T02, {dist: 3.4, pitch: 5, fov: 50}), 'school', SSC);
S(T02 + 1.25, drone([st(T02 + 1.25, [0.6, 1.2, -7.3], -PI / 2 - 0.3, 8, 4.6, {fov: 54, drift: -3})]), 'school', SSC);
// ---- n12: 11:50, sneaking into the tower (clock, then the three at the door)
S(N12 - 0.05, drone([st(N12 - 0.05, [0, 21, TOWER[2] + 5], 0.05, -4, 10, {fov: 46, creep: 0.4})]), 'town', STW);
S(N12 + 0.9, (t) => drone([st(t, L3(hd('town', 'leoSn', t, -0.4), hd('town', 'zaraSn', t, -0.4), 0.5), 0.5, 16, 5.0, {fov: 54})])(t), 'town', STW);
// ---- n13: dozens of people frozen like statues: 360 orbit over the dusty crowd; Brick
S(N13 - 0.05, drone([st(N13 - 0.05, [0.2, 1.4, 2.8], PI + 0.1, 6, 3.6, {fov: 54, creep: 0.4})]), 'tower', STO);
S(T_DOZENS - 0.05, ring(() => [0, 1.1, -0.8], T_DOZENS - 0.05, T_THEREBRICK - T_DOZENS + 0.05, {yaw0: 0.2, dist: 3.4, pitch: 24, fov: 58}), 'tower', STO);
S(T_THEREBRICK - 0.05, drone([st(T_THEREBRICK - 0.05, [BRICK_T[0], 1.2, BRICK_T[2]], PI + 0.3, 48, 3.4, {fov: 48, creep: 0.25})]), 'tower', STO);
// ---- t03 + z02
S(T03 - 0.05, drone([st(T03 - 0.05, [BRICK_T[0], 1.2, BRICK_T[2]], PI + 0.3, 30, 3.8, {fov: 54, creep: 0.3})]), 'tower', STO);
S(Z02 - 0.1, onA('tower', 'zara', Z02, {off: 0.2, dist: 2.8, pitch: 24, up: -0.3, fov: 48}), 'tower', STO);
// ---- n14: climbing (chase up the first flight, cut to the top); the bell was huge; the clapper
S(N14 - 0.05, (t) => drone([st(t, hd('tower', 'zara', t, -0.4), 2.5, 16, 4.0, {fov: 56})])(t), 'tower', STO);
S(T_CUTUP, drone([st(T_CUTUP, [1.5, TOP + 1.2, 3.2], -0.5, 14, 4.6, {fov: 56, creep: 0.4})]), 'tower', STO);
S(T_HUGE - 0.05, drone([st(T_HUGE - 0.05, [0, BELL_P[1] - 1.0, 0], 0.6, -24, 4.2, {fov: 58, creep: 0.4})]), 'tower', STO);
S(T_POINTED - 0.05, drone([st(T_POINTED - 0.05, [-0.2, TOP + 1.6, 1.2], 0.9, 12, 3.8, {fov: 54, drift: 3})]), 'tower', STO);
S(T_HITS, drone([st(T_HITS, [0, BELL_P[1] - 1.9, 0], 0.2, -62, 1.9, {fov: 56, creep: 0.25})]), 'tower', STO);
// ---- z03
S(Z03 - 0.05, onA('tower', 'zara', Z03, {off: -0.3, dist: 2.5, pitch: 6, up: -0.3, fov: 46}), 'tower', STO);
// ---- n15: footsteps up the stairs (the Keeper climbing, from above); it was 11:59 (the tower clock)
S(N15 - 0.05, drone([st(N15 - 0.05, [0, TOP - 1.5, 2.0], 0.2, 8, 3.4, {fov: 54, creep: 0.3})]), 'tower', STO);
S(T_KUP0 + 0.6, (t) => drone([st(t, kHead(keeperTower, t), 2.6, 40, 5.0, {fov: 54})])(t), 'tower', STO);
S(T_1159 - 0.05, drone([st(T_1159 - 0.05, [0, 21, TOWER[2] + 5], 0.05, -2, 6.4, {fov: 44, creep: 0.2})]), 'town', STW);
// ---- n16: the Keeper was here: turning its head; they freeze
S(N16 - 0.05, drone([st(N16 - 0.05, [3.4, TOP + 2.6, 3.4], -PI * 0.75 + 0.5, 2, 3.6, {fov: 50, creep: 0.3})]), 'tower', STO);
S(T_COULDNT - 0.05, drone([st(T_COULDNT - 0.05, [0.2, TOP + 1.6, 2.6], PI * 0.75 + 0.15, 10, 7.0, {fov: 58, drift: 2})]), 'tower', STO);
// ---- n17: Tobi slowly holds up his phone, nods at Leo
S(N17 - 0.05, onA('tower', 'tobi', N17, {off: 0.35, dist: 2.6, pitch: 4, up: -0.3, fov: 46, push: -0.1}), 'tower', STO);
S(N17 + 1.3, onTwo('tower', 'tobi', 'leo', N17 + 1.3, {dist: 3.6, pitch: 8, fov: 52}), 'tower', STO);
// ---- n18: he threw his phone down the stairs; it plays the loudest song
S(N18 - 0.05, (t) => ({pos: [-0.4 + 0.05 * (t - N18), TOP + 2.3, 4.4], look: [-2.6, TOP + 1.0, 2.9], fov: 58}), 'tower', STO);
S(T_THREW + 0.25, drone([st(T_THREW + 0.25, [-3.85, 9.1, 3.95], 0.6, 38, 3.0, {fov: 50, creep: 0.4})]), 'tower', STO);
S(T04 - 0.05, onA('tower', 'tobi', T04, {off: -0.2, dist: 2.2, pitch: 2, up: -0.2, fov: 42}), 'tower', STO);
// ---- n19: the Keeper went after the sound (rushing down); a few seconds
S(N19 - 0.05, (t) => drone([st(t, kHead(keeperTower, t), 1.0, 22, 5.4, {fov: 56})])(t), 'tower', STO);
S(T_SECONDS - 0.05, drone([st(T_SECONDS - 0.05, [-3.85, 10.6, 3.75], 0.4, 30, 4.4, {fov: 52, creep: 0.3})]), 'tower', STO);
// ---- n20: Leo climbs up into the bell; grabbed the metal piece; heavy; hands shaking
S(N20 - 0.05, drone([st(N20 - 0.05, [0.1, TOP + 1.9, 0.9], 0.95, 6, 4.2, {fov: 56, creep: 0.4})]), 'tower', STO);
S(T_GRABBED - 0.05, drone([st(T_GRABBED - 0.05, [0, BELL_P[1] - 1.75, 0.1], 0.9, -70, 1.3, {fov: 62, creep: 0.15})]), 'tower', STO);
S(T_SHAKING - 0.05, drone([st(T_SHAKING - 0.05, [0.1, TOP + 2.1, 0.7], -0.9, 4, 3.4, {fov: 54, creep: 0.3})]), 'tower', STO);
// ---- n21: midnight came (the tower clock outside); the bell starts to swing
S(N21 - 0.05, drone([st(N21 - 0.05, [0, 22.5, TOWER[2] + 5], 0.1, -6, 12, {fov: 46, creep: 0.5})]), 'town', STW);
S(T_SWING - 0.05, drone([st(T_SWING - 0.05, [0, BELL_P[1] - 1.2, 0], -PI / 2 + 0.2, 0, 5.6, {fov: 56, creep: 0.4})]), 'tower', STO);
// ---- n22: and the Keeper heard me (head snaps up, races up)
S(N22 - 0.05, (t) => drone([st(t, kHead(keeperTower, t), 0.3, 10, 3.6, {fov: 50})])(t), 'tower', STO);
// ---- n23: I pulled as hard as I could (from below, the bell + legs); CLANG
S(N23 - 0.05, drone([st(N23 - 0.05, [0, TOP + 2.2, 0.6], 0.5, 0, 3.6, {fov: 56, creep: 0.4})]), 'tower', STO);
S(T_CLANG - 0.25, drone([st(T_CLANG - 0.25, [0.2, TOP + 0.5, 0.5], 1.2, 22, 3.0, {fov: 54, creep: 0.3})]), 'tower', STO);
// ---- n24: the bell swung, but no sound
S(N24 - 0.05, drone([st(N24 - 0.05, [0, BELL_P[1] - 1.0, 0], PI / 2 - 0.1, -6, 6.4, {fov: 56, creep: 0.4})]), 'tower', STO);
// ---- n25: it stopped right in front of me; cracked like old stone
S(N25 - 0.05, drone([st(N25 - 0.05, [0.4, TOP + 1.9, 2.4], -PI / 2 + 0.15, 6, 4.4, {fov: 54, creep: 0.4})]), 'tower', STO);
S(T_CRACK - 0.05, drone([st(T_CRACK - 0.05, [0.4, TOP + 2.4, 3.0], PI - 0.7, 4, 3.4, {fov: 50, creep: 0.4})]), 'tower', STO);
// ---- n26: the darkness fell away; just a boy; Samuel; the same boy from Kai's photo; hadn't aged a day
S(N26 - 0.05, drone([st(N26 - 0.05, [0.4, TOP + 1.6, 3.0], -PI / 2 - 0.3, 8, 4.8, {fov: 54, drift: 3})]), 'tower', STO);
S(T_BOY - 0.05, onA('tower', 'samuel', T_BOY, {yaw: PI + 0.35, dist: 2.6, pitch: 4, up: -0.2, fov: 44, push: -0.1}), 'tower', STO);
S(T_PHOTO2 - 0.05, drone([st(T_PHOTO2 - 0.05, [COUNTER[0] - 0.75, 1.28, COUNTER[2] + 0.28], 0.2, 8, 0.7, {fov: 40, creep: 0.12})]), 'shop', SSH);
S(T_AGED - 0.05, onA('tower', 'samuel', T_AGED, {yaw: PI - 0.3, dist: 2.2, pitch: 2, up: -0.2, fov: 42}), 'tower', STO);
// ---- s01: is it over?
S(S01 - 0.1, onTwo('tower', 'samuel', 'leo', S01, {dist: 3.4, pitch: 6, fov: 50}), 'tower', STO);
// ---- n27: downstairs everyone wakes (dust falls away, stretching)
S(N27 - 0.05, drone([st(N27 - 0.05, [0, 1.3, -0.6], PI + 0.25, 14, 5.6, {fov: 58, creep: 0.6})]), 'tower', STO);
// ---- b01 + t05: Brick: whose terrible song is that? 360 orbit round Brick and the kids
S(B01 - 0.05, ring(() => [BRICK_T[0] - 0.2, 1.2, BRICK_T[2] + 0.6], B01 - 0.05, T05 - B01 + 0.05, {yaw0: PI - 0.2, dist: 3.6, pitch: 32, fov: 54}), 'tower', STO);
S(T05 - 0.05, onA('tower', 'tobiDn', T05, {off: 0.2, dist: 2.4, pitch: 3, up: -0.3, fov: 44}), 'tower', STO);
// ---- n28: the Mayor came running; saw Samuel; knees; held him (orbit 360 round them); 30 years; hiding the truth
S(N28 - 0.05, (t) => drone([st(t, hd('town', 'mayorRun', t, -0.4), PI - 0.5, 8, 5.4, {fov: 54})])(t), 'town', STW);
S(T_SAW - 0.05, onA('town', 'samOut', T_SAW, {yaw: 0.3, dist: 3.0, pitch: 4, up: -0.3, fov: 46}), 'town', STW);
S(T_KNEES - 0.05, ring(() => [MAYOR_HUG[0], 1.0, (MAYOR_HUG[2] + SAM_OUT[2]) / 2], T_KNEES - 0.05, T_HIDING - T_KNEES + 0.05, {yaw0: PI / 2, dist: 5.6, pitch: 26, fov: 50, dir: -1, turns: 0.3}), 'town', STW);
S(T_HIDING - 0.05, drone([st(T_HIDING - 0.05, [0.5, 1.4, TOWER_DOOR[2] + 3], 0.25, 10, 9.0, {fov: 54, creep: 0.8})]), 'town', STW);
// ---- n29: Kai standing in the dark, smiling
S(N29 - 0.05, drone([st(N29 - 0.05, [-3, 1.4, -72], 0.8, 6, 10, {fov: 52, drift: 3})]), 'town', STW);
S(T_KAI29 - 0.05, onA('town', 'kaiDark', T_KAI29, {off: 0.25, dist: 3.0, pitch: 2, up: -0.3, fov: 44, push: -0.1}), 'town', STW);
// ---- n30 + m01: that Sunday: the rule's gone (360 orbit round the podium)
S(N30 - 0.05, drone([st(N30 - 0.05, [0, 2.2, PODIUM[2] + 3], 0.15, 12, 12, {fov: 54, creep: 0.8})]), 'town', STW);
S(WT('n30', 'said') - 0.05, onA('town', 'mayorPod', WT('n30', 'said'), {dist: 3.2, pitch: 2, up: -0.4, fov: 46}), 'town', STW);
S(M01 - 0.05, ring(() => [0.6, 1.8, PODIUM[2] + 0.3], M01 - 0.05, B02 - M01 + 0.05, {yaw0: -0.5, dist: 6.0, pitch: 10, fov: 54}), 'town', STW);
// ---- b02 - n31: walking home; Brick: thanks; no problem; doesn't mean we're friends; he walks off; Leo smiles
S(B02 - 0.05, (t) => drone([st(t, L3(hd('town', 'leoEnd', t, -0.4), hd('town', 'brickEnd', t, -0.4), 0.5), PI + 0.35, 6, 4.0, {fov: 50})])(t), 'town', STW);
S(L04 - 0.05, onA('town', 'leoEnd', L04, {off: 0.35, dist: 2.6, pitch: 3, up: -0.3, fov: 44}), 'town', STW);
S(B03 - 0.05, onA('town', 'brickEnd', B03, {off: -0.35, dist: 2.6, pitch: 3, up: -0.3, fov: 44}), 'town', STW);
S(N31 - 0.05, drone([st(N31 - 0.05, [4.2, 1.3, 1.6], PI - 0.3, 10, 6.6, {fov: 54, creep: 0.6})]), 'town', STW);
S(T_HI - 0.05, onA('town', 'leoEnd', T_HI, {off: 0.1, dist: 2.6, pitch: 2, up: -0.25, fov: 44, push: -0.12}), 'town', STW);

function BELFRY_TOP() {
	return 29.5;
}
SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
// THE BOOK: no cuts inside a place. Every shot flies from where the last one was; the camera stays back (>= 4.6 m).
{
	const info = [...SHOT_INFO].sort((a, b) => a.t - b.t);
	const sm = (u: number) => u * u * (3 - 2 * u);
	const far = (pl: string, p: CamPose): CamPose => {
		const d = [p.pos[0] - p.look[0], p.pos[1] - p.look[1], p.pos[2] - p.look[2]];
		const L = Math.hypot(d[0], d[1], d[2]);
		const m = pl === 'tower' ? 3.6 : 4.6;
		if (L >= m || L < 1e-3) return p;
		let pos: V3 = [p.look[0] + (d[0] * m) / L, p.look[1] + (d[1] * m) / L, p.look[2] + (d[2] * m) / L];
		const bx = ROOM_BOX[pl as 'shop'];
		if (bx) pos = pos.map((v, i) => Math.min(bx[1][i], Math.max(bx[0][i], v))) as V3;
		return {...p, pos, fov: Math.max(p.fov, 46)};
	};
	for (let i = 0; i < SHOTS.length; i++) {
		const own = SHOTS[i].pose!;
		const pl = info[i].pl;
		const base = (t: number) => far(pl, own(t));
		if (i === 0 || info[i - 1].pl !== pl) { SHOTS[i].pose = base; continue; }
		const prev = SHOTS[i - 1].pose!;
		const t0 = SHOTS[i].at as number;
		const t1 = i + 1 < SHOTS.length ? (SHOTS[i + 1].at as number) : t0 + 3;
		const B = Math.min(1.3, Math.max(0.5, (t1 - t0) * 0.6));
		const mix = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
		SHOTS[i].pose = (t: number) => {
			const b = base(t);
			if (t >= t0 + B) return b;
			const a = prev(t), u = sm(Math.max(0, (t - t0) / B));
			return {...b, pos: mix(a.pos, b.pos, u), look: mix(a.look, b.look, u), fov: lerp(a.fov, b.fov, u)};
		};
	}
}

const ClipGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = React.useState(() => delayRender('clips'));
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		Promise.all([loadClips(), loadPhoto()]).then(() => {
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
const GLBS = [
	'bl_lamp', 'fire_hydrant', 'metal_trash_can', 'modular_street_seating', 'utility_box_01', 'water_manhole_cover', 'covered_car', 'bl_shrub', 'shrub_01', 'bl_bench',
	'plastic_monobloc_chair_01', 'painted_wooden_table', 'large_castle_door',
	'vintage_grandfather_clock_01', 'mantel_clock_01', 'wall_clock', 'vintage_telephone_wall_clock', 'alarm_clock_01', 'pocket_watch', 'wooden_bookshelf_worn', 'book_encyclopedia_set_01',
	'wooden_display_shelves_01', 'bl_register', 'magnifying_glass_01', 'desk_lamp_arm_01', 'bl_oil_lamp', 'ArmChair_01', 'vintage_cabinet_01', 'WoodenTable_02',
	'SchoolDesk_01', 'SchoolChair_01', 'standing_chalkboard_01', 'fire_alarm', 'mounted_fluorescent_lights', 'korean_fire_extinguisher_01', 'WetFloorSign_01',
	'bl_ladder', 'wooden_ladder_02', 'lantern_chandelier_01', 'bl_crate', 'wooden_crate_02', 'worn_metal_rack', 'bl_barrels',
];
export const Bell2Short: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<RealLoader>
			<GlbLoader ids={GLBS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Fade />
					</AbsoluteFill>
				</RbxLoader>
			</GlbLoader>
			</RealLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO, keeperTown, keeperTower};
void [WHISPER, FILM, SIT, LOOK_UP, P, hash, TOWER_TOP, Bell, LADDER_BASE, SHOP_DOOR, PhotoSamuel, T_KUP0];
