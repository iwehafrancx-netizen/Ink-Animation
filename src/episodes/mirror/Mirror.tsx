/**
 * "The Covered Mirror" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~250 s. The user's story, 37 scenes.
 * THE BOOK (docs/BLOXTOWN_PLAYBOOK.md): the camera flies like a drone inside a place and only cuts on a new place, a new
 * time, a flashback or black; 360 on big still moments; never behind walls (ROOM_BOX); kept back so people are seen whole.
 * The mirror: a real frame; behind it a mirrored copy of the room with its own actors, so the reflection can act alone.
 * Scene 1: the reflection smiles before the person does, small to very, very wide (ref_s0..8), while the light flickers.
 */
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {ShotStack} from '../../engine/Shots';
import {CamPose} from '../../engine/three/Camera';
import {CamFn} from '../../engine/roblox/Drone';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {GlbLoader} from '../scarecrow/Glb';
import {G} from '../scarecrow/Glb';
import {B, std, glow} from '../town1/Sets';
import {Captions} from '../../engine/Captions';
import CAPT from '../../../public/mirror/timings.json';
import FILES from './facefiles.json';
import {
	ALL, Cast, d, drone, END, f, FPS, headOf, k, mv, orbit, PI, Post, reg, ROOM_BOX, S, SHOTS, SHOT_INFO, st, tn, yawTo,
	LIE, SIT, LOOK_DOWN, Place, WT, LS, LE, HUG_SELF, SCARED, FLOOR, POINT, WHISPER, HANDS_HIPS,
} from './core';
import {
	AmbWord, Classroom, CDESK, CL, Corridor, Glass, GlassO, Hammer, HL, Kitchen, KT, KTABLE, LEO_BED, LeoRoom, Lit, Living, LR, LR_ZM, LV, LV_TABLE,
	MayorHouse, MirrorPiece, MirrorWorld, MY, OPEN, OpenHall, Pen, Photo, photoURL, ROAD_HALF, SIDEWALK, Street, Watch, Cloth,
} from './Sets';

export const MIRROR_FPS = FPS;
export const MIRROR_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const alt = (t0: number, t1: number, a: Partial<Pose>, b: Partial<Pose>, step = 0.16) => Array.from({length: Math.max(1, Math.floor((t1 - t0) / step))}, (_, i) => k(t0 + i * step, i % 2 ? a : b, 'pop'));

// ---------------------------------------------------------------- times (all from the voice)
const N01 = LS('n01');
const N02 = LS('n02');
const T_MOVES = WT('n02', 'moves');
const N03 = LS('n03');
const T_MYMOM = WT('n03', 'my');
const M01 = LS('m01');
const T_GOODNIGHT = WT('m01', 'goodnight');
const N04 = LS('n04');
const N05 = LS('n05');
const N06 = LS('n06');
const T_CHOC = WT('n06', 'suddenly');
const N07 = LS('n07');
const T_CLIMBED = WT('n07', 'climbed');
const T_REAL = WT('n07', 'real');
const T01 = LS('t01');
const Z01 = LS('z01');
const N08 = LS('n08');
const M02 = LS('m02');
const L01 = LS('l01');
const N09 = LS('n09');
const N10 = LS('n10');
const KNOCK_SOFT = [WT('n10', 'knocking'), WT('n10', 'knocking') + 0.35, WT('n10', 'soft'), WT('n10', 'knuckles'), WT('n10', 'glass')];
const N11 = LS('n11');
const T_WINDOWS = WT('n11', 'windows');
const N12 = LS('n12');
const T_PUSHED = WT('n12', 'pushed');
const N13 = LS('n13');
const T_SORRY = WT('n13', 'sorry');
const T02 = LS('t02');
const B01 = LS('b01');
const T_LEAVE = WT('b01', 'leave');
const N14 = LS('n14');
const N15 = LS('n15');
const T_SMASH = WT('n15', 'smashing');
const N16 = LS('n16');
const T_WIFE = WT('n16', 'wife');
const T_STAND = WT('n16', 'stand');
const N17 = LS('n17');
const Z02 = LS('z02');
const N18 = LS('n18');
const T_LAUGH = WT('n18', 'laughed');
const N19 = LS('n19');
const T_WALK = WT('n19', 'walking');
const T03 = LS('t03');
const T_FRONT = WT('t03', 'front');
const L02 = LS('l02');
const T04 = LS('t04');
const N20 = LS('n20');
const N21 = LS('n21');
const N22 = LS('n22');
const N23 = LS('n23');
const T_WATCH23 = WT('n23', 'watch');
const N24 = LS('n24');
const T_RIGHT = WT('n24', 'right');
const N25 = LS('n25');
const N26 = LS('n26');
const T_FLIP = WT('n26', 'flipped');
const T_SUMMER = WT('n26', 'summer');
const N27 = LS('n27');
const KNOCK_LOUD = ['knocking', 'came', 'again', 'louder', 'ever', 'someone', 'begging'].map((w) => WT('n27', w));
const N28 = LS('n28');
const T_PULLED = WT('n28', 'pulled');
const N29 = LS('n29');
const T_COPY = WT('n29', 'copying');
const T_CRY = WT('n29', 'crying') - 0.3;
const N30 = LS('n30');
const T_BREATH = WT('n30', 'breathed');
const T_WROTE = WT('n30', 'wrote');
const N31 = LS('n31');
const N32 = LS('n32');
const FB = [WT('n32', 'left'), WT('n32', 'watch'), WT('n32', 'ambulance'), WT('n32', 'summer')];
const FB_END = LE('n32') + 0.05;
const N33 = LS('n33');
const N34 = LS('n34');
const T_KNOCK34 = WT('n34', 'knocking');
const N35 = LS('n35');
const T_DOOR = WT('n35', 'door');
const T_MOMTHERE = WT('n35', 'mom');
const M03 = LS('m03');
const N36 = LS('n36');
const M04 = LS('m04');
const T_TALK = WT('m04', 'talk');
const N37 = LS('n37');
const T_SHED = WT('n37', "she'd");
const M05 = LS('m05');
const N38 = LS('n38');
const T_PICKED = WT('n38', 'picked');
const T_COVERED = WT('n38', 'covered');
const L03 = LS('l03');
const N39 = LS('n39');
const T_WOKE = WT('n39', 'woke');
const N40 = LS('n40');
const T_PUSHH = WT('n40', 'pushed');
const T_WATER = WT('n40', 'moved');
const T_GRAB = WT('n40', 'grabbed');
const T_PULL = WT('n40', 'pulled');
const M06 = LS('m06');
const N41 = LS('n41');
const T_JUMP = WT('n41', 'jumped');
const T_GRABHER = WT('n41', 'grabbed');
const N42 = LS('n42');
const T_HARD = WT('n42', 'pulled');
const N43 = LS('n43');
const T_FELL = WT('n43', 'fell');
const N44 = LS('n44');
const N45 = LS('n45');
const T_PRESS = WT('n45', 'pressed');
const T_LOOKED = WT('n45', 'looked');
const N46 = LS('n46');
const T_FADE = WT('n46', 'fade');
const T_EMPTY = WT('n46', 'empty');
const N47 = LS('n47');
const T_NOBODY = WT('n47', 'nobody');
const T_ASKS = WT('n47', 'asks') - 0.3;
const N48 = LS('n48');
const N49 = LS('n49');
const T_NOTEVEN = WT('n49', 'not');
const T_END_BLACK = LE('n49') + 1.2;

// ---------------------------------------------------------------- poses
const WRITE_L = P(SIT({lh: [-0.3, 0.65, -1.5], hw: [1, 0, 0], head: [d(-26), 0, 0], ra: [d(30), 0, d(-4)], torso: [d(-8), 0, 0]}));
const WRITE_L2 = P(SIT({lh: [-0.15, 0.65, -1.45], hw: [1, 0, 0], head: [d(-26), 0, 0], ra: [d(30), 0, d(-4)], torso: [d(-8), 0, 0]}));
const SHOW_L = P(SIT({la: [d(120), 0, d(-10)], le: [d(40), 0, 0], head: [d(4), 0, 0]}));
const TOUCH = P({lh: [-0.4, 1.45, -1.55], rh: [0.4, 1.45, -1.55], hw: [1, 1, 0], head: [d(2), 0, 0]});
const POUND_A = P({lh: [-0.4, 1.5, -1.7], rh: [0.4, 1.5, -1.7], hw: [1, 1, 0], head: [d(-4), 0, 0], torso: [d(6), 0, 0]});
const POUND_B = P({lh: [-0.45, 1.75, -1.0], rh: [0.45, 1.75, -1.0], hw: [1, 1, 0], head: [d(4), 0, 0], torso: [d(-4), 0, 0]});
const CRY = P({lh: [-0.15, 1.65, -0.35], rh: [0.15, 1.65, -0.35], hw: [1, 1, 0], head: [d(-24), 0, 0], torso: [d(-8), 0, 0]});
const WRITE_GLASS = (x: number, y: number) => P({rh: [x, y, -1.6], hw: [0, 1, 0], head: [d(-4), 0, 0], la: [d(14), 0, d(-6)]});
const BREATHE = P({torso: [d(12), 0, 0], head: [d(-6), 0, 0], la: [d(14), 0, d(-6)], ra: [d(14), 0, d(6)]});
const PULL = P({lh: [-0.3, 1.25, -1.3], rh: [0.3, 1.25, -1.3], hw: [1, 1, 0], torso: [d(-16), 0, 0], waist: [d(8), 0, 0], lk: [d(-20), 0, 0], rk: [d(-20), 0, 0], rootY: -0.25});
const GRAB_BACK = P({lh: [-0.3, 1.1, -1.0], rh: [0.3, 1.1, -1.0], hw: [1, 1, 0], torso: [d(-14), 0, 0], lk: [d(-24), 0, 0], rk: [d(-24), 0, 0], rootY: -0.3});
const HUG = P({la: [d(85), d(-20), d(40)], le: [d(70), 0, 0], ra: [d(85), d(20), d(-40)], re: [d(70), 0, 0], head: [d(-10), d(20), 0]});
const SWING_UP = P({ra: [d(165), 0, d(10)], re: [d(30), 0, 0], la: [d(20), 0, d(-10)], torso: [d(-10), 0, 0], head: [d(10), 0, 0]});
const SWING_DOWN = P({ra: [d(70), 0, d(-6)], re: [d(5), 0, 0], la: [d(20), 0, d(-10)], torso: [d(18), 0, 0], waist: [d(-12), 0, 0], head: [d(-6), 0, 0]});
const HOLD_PHOTO = P(SIT({rh: [0.15, 0.4, -1.1], hw: [0, 1, 0], head: [d(-12), 0, 0]}));
const LOOK_WRIST = P({rh: [0.1, 1.0, -0.9], hw: [0, 1, 0], head: [d(-30), d(10), 0]});
const LOOK_WRIST_S = P(SIT({rh: [0.1, 1.0, -0.9], hw: [0, 1, 0], head: [d(-30), d(10), 0]}));
const REACH_TABLE = P(SIT({rh: [0.2, 0.3, -1.6], hw: [0, 1, 0], head: [d(-34), 0, 0], waist: [d(-20), 0, 0]}));
const SIT_BED = P(SIT({head: [d(4), 0, 0]}));
const CHOC_OFFER = P({rh: [0.25, 1.0, -1.3], hw: [0, 1, 0], head: [d(-6), 0, 0]});
const PUSH_AWAY = P(SIT({lh: [-0.1, 1.1, -1.1], hw: [1, 0, 0], head: [d(4), d(-30), 0], torso: [d(-10), 0, 0]}));
const SHOW_CAST = P({ra: [d(100), 0, d(-10)], re: [d(70), 0, 0], head: [d(-6), 0, 0]});
const LAUGH = P({torso: [d(-8), 0, 0], head: [d(14), 0, 0], la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)]});
const SHOVE = P({lh: [-0.3, 1.2, -1.7], rh: [0.3, 1.2, -1.7], hw: [1, 1, 0], torso: [d(14), 0, 0], head: [d(-4), 0, 0]});
const SORRY = P({head: [d(-28), 0, 0], la: [d(10), 0, d(8)], ra: [d(10), 0, d(-8)], torso: [d(-4), 0, 0]});
const COVER_EYES = P(SIT({lh: [-0.12, 1.6, -0.45], rh: [0.12, 1.6, -0.45], hw: [1, 1, 0], head: [d(-20), 0, 0]}));
const PICK = P({rh: [0.2, -0.5, -1.0], lh: [-0.2, -0.5, -1.0], hw: [1, 1, 0], waist: [d(-55), 0, 0], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], head: [d(-20), 0, 0], rootY: -0.4});
const RAISE_CLOTH = P({lh: [-0.4, 2.1, -1.4], rh: [0.4, 2.1, -1.4], hw: [1, 1, 0], head: [d(14), 0, 0]});

// ---------------------------------------------------------------- cast
const LEO = {avatar: 'kai', fs: 'leo'};
const TOBI = {avatar: 'milo', fs: 'max'};
const ZARA = {avatar: 'zoe', fs: 'zoe'};
const MOM = {avatar: 'mom', fs: 'mom'};
const watch = () => <Watch />;
const AV = ['mia', 'theo', 'tess', 'ben', 'bk1', 'bk2', 'bk3', 'bk4', 'bk5', 'nora', 'remy', 'skye', 'dex', 'footy', 'jax', 'lily'];
const FS_OF = (av: string) => (['mia', 'tess', 'nora', 'zoe', 'skye', 'lily', 'dex', 'footy'].includes(av) ? 'girl' : 'crowd');

// ================================================================ scene 1 + 4: the stranger's hallway mirror
const OZM = -OPEN.d / 2;
ROOM_BOX.open = [[-OPEN.w / 2 + 0.3, 0.4, -OPEN.d / 2 + 0.6], [OPEN.w / 2 - 0.3, OPEN.h - 0.3, OPEN.d / 2 - 0.25]];
const OP: V3 = [-0.2, 0, OZM + 1.15];
const S1: [number, number][] = [[0, N03 - 0.05]];
const T_IN = LE('n01') + 0.15; // sky opening ends: through the front door into the hallway
const SMILE0 = T_IN + 0.35;
const SMILE_T = [0, 0.45, 0.9, 1.35, 1.8, 2.3, 2.8, 3.3, 3.9].map((x) => SMILE0 + x); // s0..s8
reg('open', 'stranger', {
	avatar: 'nora', fs: 'girl', start: OP, yaw0: PI, vis: S1,
	moves: [mv(T_MOVES + 1.3, T_MOVES + 2.4, [OP[0] + 0.3, 0, OP[2] + 1.2])],
	keys: [k(0, P({head: [d(-4), 0, 0]})), k(SMILE0 + 1.2, P({head: [d(2), 0, 0]})), k(SMILE0 + 2.3, SCARED, 'pop'), k(T_MOVES + 1.3, P({...SCARED, torso: [d(-14), 0, 0]}))],
	faces: [f(0, 'neutral'), f(SMILE0 + 1.0, 'sus'), f(SMILE0 + 2.0, 'shock'), f(SMILE0 + 2.9, 'terror')],
});
// the reflection: copies her, then smiles on its own, wider and wider; then it MOVES first: walks up to the glass
reg('oref', 'sref', {
	avatar: 'nora', fs: 'girl', start: OP, yaw0: PI, vis: S1,
	fsFn: (t) => (t < SMILE_T[0] ? 'girl' : 'ref'),
	moves: [mv(T_MOVES, T_MOVES + 0.8, [OP[0], 0, OZM + 0.5])],
	keys: [k(0, P({head: [d(-4), 0, 0]})), k(SMILE_T[3], P({head: [d(-6), 0, d(7)]})), k(SMILE_T[6], P({head: [d(-12), 0, d(16)], torso: [d(6), 0, 0]})), k(T_MOVES + 0.85, P({...TOUCH, head: [d(-14), 0, d(18)]}), 'pop')],
	faces: [f(0, 'neutral'), ...SMILE_T.map((x, i) => f(x, `s${i}`))],
});
// scene 4: a reflection climbs out (ripple); the real one is left behind the glass, pounding
const S4: [number, number][] = [[N07 - 0.05, T01 - 0.05]];
reg('open', 'climber', {
	avatar: 'theo', fs: 'ref', start: [0, 0, OZM - 0.9], yaw0: 0, vis: S4,
	moves: [mv(T_CLIMBED, T_CLIMBED + 1.6, [0.1, 0, OZM + 1.2]), mv(T_REAL - 0.3, T_REAL + 1.4, [1.8, 0, 1.2])],
	keys: [k(0, P({head: [d(-10), 0, d(12)]}))],
	faces: [f(0, 's5'), f(T_REAL, 's7')],
});
reg('oref', 'trapped', {
	avatar: 'theo', fs: 'crowd', start: [0, 0, OZM + 0.45], yaw0: PI, vis: [[T_CLIMBED + 1.6, T01 - 0.05]],
	keys: [k(0, TOUCH), ...alt(T_REAL - 0.6, T01, POUND_A, POUND_B, 0.2)],
	faces: [f(0, 'terror')],
});
const FLICK = (t: number) => {
	if (t >= LE('n02') + 0.05) return 0;
	if (t < SMILE_T[2]) return 1;
	const thr = 0.12 + 0.5 * cl((t - SMILE_T[2]) / 6);
	return hash(Math.floor(t * 17)) > thr ? 0.9 + 0.3 * hash(Math.floor(t * 31)) : 0.22;
};
const OpenScene: React.FC<{t: number}> = ({t}) => {
	const s4 = t >= N07 - 0.1;
	const lamp = s4 ? 0.0 : FLICK(t);
	const rip = s4 ? Math.max(ramp(t, T_CLIMBED - 0.4, T_CLIMBED + 0.3) * (1 - ramp(t, T_CLIMBED + 1.8, T_CLIMBED + 3)), 0) : 0;
	return (
		<>
			<Lit bg="#020308" />
			<ambientLight intensity={s4 ? 0.6 : 0.05 + 0.1 * lamp} color={s4 ? '#4a5aa8' : '#8090c0'} />
			<hemisphereLight args={['#6070a8', '#201810', s4 ? 0.9 : 0.08 + 0.3 * lamp]} />
			{lamp > 0.01 && <pointLight position={[0, OPEN.h - 0.6, 0.0]} color="#ffd9a8" intensity={7 * lamp} distance={9} decay={1.4} />}
			{s4 && <pointLight position={[0.0, 1.6, OZM - 1.0]} color="#7a9aff" intensity={9 * (0.5 + rip)} distance={8} decay={1.5} />}
			<mesh position={[0, OPEN.h - 0.32, 0.2]} material={glow(lamp > 0.3 ? [1.8, 1.5, 1.1] : [0.08, 0.07, 0.06])}>
				<sphereGeometry args={[0.12, 12, 10]} />
			</mesh>
			<OpenHall />
			<MirrorPiece p={[OPEN.mx, OPEN.my, OZM]} t={t} cloth={0} glass={{t, ripple: rip, touch: [[0, 1.1]]}} />
			<Cast pl="open" t={t} />
			<MirrorWorld zm={OZM}>
				<OpenHall inMirror />
				{lamp > 0.01 && <pointLight position={[0, OPEN.h - 0.6, 0.0]} color="#ffd9a8" intensity={7 * lamp} distance={9} decay={1.4} />}
				{s4 && <pointLight position={[1.0, 1.8, 1.0]} color="#7a8ad8" intensity={5} distance={8} decay={1.4} />}
				<pointLight position={[0, 1.6, 0.5]} color="#8090c0" intensity={s4 ? 2.5 : 0.8 + 2 * lamp} distance={7} decay={1.4} />
				<Cast pl="open" t={t} hide={['stranger', 'climber']} />
				<Cast pl="oref" t={t} />
			</MirrorWorld>
			<Post night sat={0.08} />
		</>
	);
};

// ================================================================ Leo's bedroom (scenes 2, 6, 18-37)
ROOM_BOX.leoroom = [[-LR.w / 2 + 0.3, 0.4, -LR.d / 2 + 0.7], [LR.w / 2 - 0.3, LR.h - 0.3, LR.d / 2 - 0.25]];
const MX = LR.mx;
const FRONT = (dz: number, dx = 0): V3 => [MX + dx, 0, LR_ZM + dz];
const BED_LIE: V3 = [LEO_BED[0], 0.55, LEO_BED[2] - 0.2];
const BED_SIT: V3 = [LEO_BED[0] + 0.6, 0.5, LEO_BED[2] + 0.2];
const S2: [number, number][] = [[T_MYMOM - 0.05, N04 - 0.05]];
const S6: [number, number][] = [[N10 - 0.05, N12 - 0.05]];
const SBIG: [number, number][] = [[N27 - 0.05, END + 1]];
const FBLO: [number, number][] = [[FB[0] - 0.05, FB_END + 0.05]]; // (Leo is also in the flashbacks' own places)
void FBLO;
reg('leoroom', 'leo', {
	...LEO, start: BED_LIE, yaw0: PI / 2, vis: [...S2, ...S6, ...SBIG],
	posFn: (t) => {
		if (t < N27 - 0.1) return BED_LIE;
		if (t < N28 + 0.05) return BED_SIT;
		if (t >= N39 - 0.1 && t < T_JUMP) return t < T_WOKE ? BED_LIE : BED_SIT;
		if (t >= N47 - 0.1 && t < N48 + 0.2) return [-1.6, 0, LR.d / 2 - 1.2];
		return undefined;
	},
	yawFn: (t) => {
		if (t < N27 - 0.1) return PI / 2;
		if (t < N28 + 0.05) return PI / 2;
		if (t >= N39 - 0.1 && t < T_JUMP) return PI / 2;
		if (t >= N47 - 0.1 && t < N48 + 0.2) return PI;
		return undefined;
	},
	moves: [
		mv(N28 + 0.1, T_PULLED - 0.1, FRONT(0.75)),
		mv(N36 + 0.2, N36 + 1.2, FRONT(1.6, 0.9)),
		mv(T_PICKED - 0.4, T_PICKED, FRONT(1.05, 0.1)),
		mv(T_COVERED - 0.25, T_COVERED, FRONT(0.7)),
		mv(T_COVERED + 0.6, L03 - 0.2, FRONT(1.6, 0.6)),
		mv(T_JUMP + 0.05, T_GRABHER - 0.05, FRONT(1.15, -0.15), true),
		mv(T_FELL + 0.1, T_FELL + 0.5, FRONT(1.7, -0.15)),
		mv(T_PRESS - 0.9, T_PRESS, FRONT(0.5)),
		mv(N48 + 0.3, N49 + 0.2, FRONT(1.0)),
	],
	turns: [tn(N28 + 0.1, PI), tn(T_MOMTHERE, yawTo(FRONT(1.0), [LR.w / 2 - 0.8, 0, 1.6])), tn(M03 + 0.4, PI - 0.4), tn(N36 + 0.2, yawTo(FRONT(1.6, 0.9), [MX - 0.5, 0, LR_ZM + 0.8])), tn(N38 + 0.1, yawTo(FRONT(1.6, 0.9), [MX - 1.0, 0, LR_ZM + 1.1])), tn(T_PICKED - 0.4, PI), tn(L03 - 0.2, 0.25), tn(T_JUMP + 0.05, PI), tn(T_FELL + 0.1, PI), tn(N48 + 0.3, PI)],
	keys: [
		k(0, LIE({head: [d(10), d(20), 0]})),
		k(N10, LIE({head: [d(10), d(-30), 0]})),
		k(T_WINDOWS, LIE({head: [d(10), d(50), 0]})),
		k(N27 - 0.1, SIT_BED, 'pop'),
		...KNOCK_LOUD.map((x, i) => k(x, SIT({head: [d(4), d(i % 2 ? 8 : -8), 0], la: [d(40), 0, d(-10)], ra: [d(40), 0, d(10)]}))),
		k(N28 + 0.1, 'idle', 'pop'),
		k(T_PULLED - 0.1, RAISE_CLOTH, 'pop'),
		k(T_PULLED + 0.4, P({lh: [-0.3, 0.6, -1.0], rh: [0.3, 0.6, -1.0], hw: [1, 1, 0]})),
		k(N29, 'idle'),
		k(T_CRY, P({head: [d(-4), 0, 0]})),
		k(N32, SCARED),
		k(N33, P({head: [d(-20), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]})),
		k(N34, 'idle'),
		k(T_PICKED, PICK, 'pop'),
		k(T_PICKED + 0.55, RAISE_CLOTH),
		k(T_COVERED + 0.5, 'idle'),
		k(N39 - 0.1, LIE({head: [d(10), d(-20), 0]}), 'pop'),
		k(T_WOKE, SIT_BED, 'pop'),
		k(T_JUMP + 0.05, 'idle', 'pop'),
		k(T_GRABHER, GRAB_BACK, 'pop'),
		k(T_FELL + 0.05, FLOOR({head: [d(10), 0, 0]}), 'pop'),
		k(T_PRESS - 0.9, 'idle', 'pop'),
		k(T_PRESS, TOUCH),
		k(N47 - 0.1, WRITE_L, 'pop'),
		...alt(N47, N48, WRITE_L, WRITE_L2, 0.35),
		k(N48 + 0.3, 'idle', 'pop'),
		k(N49 + 0.3, P({head: [d(-2), 0, 0]})),
	],
	faces: [
		f(0, 'neutral'), f(N10, 'worried'), f(N27, 'terror'), f(N28, 'worried'), f(N29, 'shock'), f(N32, 'terror'), f(N33, 'shock'),
		f(T_MOMTHERE, 'worried'), f(N38, 'neutral'), f(L03 - 0.25, 's2'), f(L03 + 0.5, 's3'),
		f(N39, 'sleep'), f(T_WOKE, 'shock'), f(T_JUMP, 'terror'), f(N44, 'teary'), f(N47, 'neutral'), f(N49, 'neutral'),
	],
	talk: ['l03'],
	rHand: watch,
	lHand: (t) => (t >= N47 - 0.1 && t < N48 + 0.2 ? <Pen /> : null),
});
const MOM_DOOR: V3 = [LR.w / 2 - 0.7, 0, 1.6];
reg('leoroom', 'mom', {
	...MOM, start: FRONT(0.7, -0.15), yaw0: PI, vis: [[T_MYMOM - 0.05, N04 - 0.05], [N35 - 0.05, N39 - 0.05], [N39 - 0.05, T_FELL + 0.5]],
	posFn: (t) => {
		if (t < N04) return undefined;
		if (t >= N35 - 0.1 && t < M04) return MOM_DOOR;
		if (t >= N39 - 0.1 && t < T_PUSHH) return FRONT(0.6, -0.05);
		if (t >= T_FELL && t < T_FELL + 0.5) {
			const u = ramp(t, T_FELL, T_FELL + 0.45);
			return [MX - 0.05, 0, LR_ZM + 0.55 - u * 0.95];
		}
		return undefined;
	},
	yawFn: (t) => (t >= N35 - 0.1 && t < T_MOMTHERE + 0.1 ? -PI / 2 : undefined),
	moves: [mv(M04 + 0.1, T_TALK - 0.1, FRONT(0.6, -0.35)), mv(T_PUSHH - 0.2, T_PUSHH + 0.2, FRONT(0.5, -0.05)), mv(T_HARD, T_HARD + 0.25, FRONT(0.35, -0.05))],
	turns: [tn(T_GOODNIGHT - 0.1, PI / 2 + 0.6), tn(T_MOMTHERE + 0.1, yawTo(MOM_DOOR, FRONT(0, 0))), tn(M04 + 0.1, yawTo(MOM_DOOR, FRONT(0.6, -0.35))), tn(T_TALK - 0.1, PI), tn(M05 - 0.2, PI / 2 + 0.5), tn(N39 - 0.1, PI)],
	keys: [
		k(0, RAISE_CLOTH), k(T_MYMOM + 1.2, P({lh: [-0.4, 1.4, -1.3], rh: [0.4, 1.4, -1.3], hw: [1, 1, 0]}), 'pop'), k(M01, P({head: [d(-6), 0, d(6)]})), k(T_GOODNIGHT, 'idle'),
		k(N35, 'idle', 'pop'), k(T_TALK, P({rh: [0.25, 1.45, -1.45], hw: [0, 1, 0], head: [d(-4), 0, d(8)]})), k(M05 - 0.2, P({lh: [-0.2, 1.1, -0.8], rh: [0.2, 1.1, -0.8], hw: [1, 1, 0], head: [d(-4), 0, 0]})),
		k(N39 - 0.1, TOUCH, 'pop'), k(T_PUSHH, POUND_A), k(T_PULL, PULL), ...alt(M06, T_HARD, PULL, P({...PULL, torso: [d(-22), 0, 0]}), 0.4),
		k(T_HARD, P({...TOUCH, torso: [d(16), 0, 0]}), 'pop'),
	],
	faces: [f(0, 'neutral'), f(M01, 'smile'), f(N35, 'neutral'), f(M03, 'smile'), f(M04, 'neutral'), f(M05, 'teary'), f(N39, 'worried'), f(M06, 'teary'), f(T_HARD, 'terror')],
	talk: ['m01', 'm03', 'm04', 'm05', 'm06'],
});
// behind the glass: the REAL Leo (copies, then cries, breathes, writes, knocks); later Mom with him (hug), then they fade
const RL: V3 = FRONT(0.75);
const fadeOut = (t: number) => 1 - ramp(t, T_FADE - 0.2, T_EMPTY + 0.2);
reg('refl', 'rleo', {
	...LEO, start: RL, yaw0: PI, vis: [[N27 - 0.05, T_EMPTY + 0.3]],
	fade: fadeOut,
	moves: [
		mv(N28 + 0.1, T_PULLED - 0.1, RL),
		mv(N30 - 0.1, T_BREATH - 0.1, FRONT(0.42)),
		mv(M04 + 0.4, T_TALK, FRONT(0.45, -0.25)),
		mv(N39 - 0.2, N39, FRONT(0.45, 0)),
		mv(T_FELL + 0.4, N44 + 0.3, FRONT(0.85, 0.25)),
	],
	turns: [tn(M03 - 0.3, yawTo(FRONT(0.75), MOM_DOOR) * 0 + PI - 0.5), tn(M04 + 0.4, PI), tn(T_FELL + 0.4, -PI / 2), tn(T_LOOKED, PI - 0.3)],
	keys: [
		k(0, SIT_BED), k(N28 + 0.1, 'idle', 'pop'), k(T_PULLED - 0.1, RAISE_CLOTH, 'pop'), k(T_PULLED + 0.4, P({lh: [-0.3, 0.6, -1.0], rh: [0.3, 0.6, -1.0], hw: [1, 1, 0]})),
		k(N29, 'idle'), k(T_COPY + 0.2, P({head: [d(-14), 0, d(-6)]})), k(T_CRY, CRY),
		k(T_BREATH - 0.1, BREATHE), k(T_WROTE, WRITE_GLASS(0.1, 1.95)),
		...Array.from({length: 10}, (_, i) => k(T_WROTE + 0.2 + i * 0.24, WRITE_GLASS(0.25 - (i % 4) * 0.12, 1.95 - Math.floor(i / 4) * 0.3))),
		k(N31 + 0.1, P({head: [d(-6), 0, 0], la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]})),
		k(N33, CRY), ...alt(T_KNOCK34 - 0.3, N35, POUND_A, POUND_B, 0.22), k(N35, 'idle', 'pop'),
		k(T_TALK, P({lh: [-0.25, 1.45, -1.45], hw: [1, 0, 0], head: [d(4), 0, 0]})),
		k(N39, TOUCH, 'pop'), k(T_GRAB, P({...TOUCH, torso: [d(12), 0, 0]})),
		k(T_FELL + 0.4, HUG, 'pop'), k(T_LOOKED, P({...HUG, head: [d(-6), d(-20), 0]})),
	],
	faces: [f(0, 'worried'), f(N29, 'neutral'), f(T_COPY, 'sad'), f(T_CRY, 'teary'), f(N31, 'teary'), f(M03, 'teary'), f(N39, 'teary'), f(N44, 'happy'), f(T_LOOKED, 'sad')],
	rHand: (t) => (t > 0 ? null : null),
	lHand: watch,
	ground: true,
});
reg('refl', 'rmom', {
	...MOM, start: FRONT(0.85, -0.25), yaw0: PI / 2, vis: [[T_FELL + 0.45, T_EMPTY + 0.3]],
	fade: fadeOut,
	turns: [tn(T_LOOKED, PI - 0.2)],
	keys: [k(0, HUG), k(T_LOOKED, P({...HUG, head: [d(-8), d(10), 0]}))],
	faces: [f(0, 'teary'), f(N44 + 1.5, 'happy'), f(T_LOOKED, 'sad')],
});
const clothOn = (t: number) => {
	if (t < T_MYMOM + 0.3) return 0;
	if (t < N04) return ramp(t, T_MYMOM + 0.3, T_MYMOM + 1.3);
	if (t < T_PULLED) return 1;
	if (t < T_COVERED - 0.1) return 1 - ramp(t, T_PULLED, T_PULLED + 0.55);
	if (t < N39 - 0.1) return ramp(t, T_COVERED - 0.1, T_COVERED + 0.5);
	return 0;
};
const knockAt = (t: number) => {
	let v = 0;
	for (const x of KNOCK_SOFT) if (t >= x && t < x + 0.25) v = Math.max(v, 0.35 * (1 - (t - x) / 0.25));
	for (const x of KNOCK_LOUD) if (t >= x && t < x + 0.3) v = Math.max(v, 1.0 * (1 - (t - x) / 0.3));
	return v;
};
const LeoScene: React.FC<{t: number}> = ({t}) => {
	const day = t >= N47 - 0.1;
	const am3 = t >= N39 - 0.1 && t < N47;
	const doorOpen = t >= N35 && t < N39 ? ramp(t, T_DOOR - 0.3, T_DOOR + 0.5) : 0;
	const rip = am3 ? Math.max(ramp(t, T_PUSHH, T_WATER) * 0.8, ramp(t, T_HARD - 0.1, T_HARD + 0.2) * 1.6 * (1 - ramp(t, T_FELL + 0.8, N44 + 1))) : 0;
	const glass: GlassO = {
		t,
		fog: t >= T_BREATH && t < N35 ? ramp(t, T_BREATH, T_BREATH + 0.6) * (1 - ramp(t, N33 + 1, N34)) : 0,
		write: t >= T_WROTE ? ramp(t, T_WROTE + 0.1, T_WROTE + 2.6) : 0,
		ripple: rip,
		touch: [[-0.25, 1.35], [0.25, 1.35]],
	};
	const shake = t >= T_HARD && t < T_HARD + 0.6 ? Math.sin(t * 90) * 0.02 : 0;
	return (
		<>
			<Lit bg="#03040a" />
			{day ? (
				<>
					<hemisphereLight args={['#ffffff', '#8a7a68', 1.0]} />
					<directionalLight position={[-6, 5, 2]} intensity={1.6} color="#fff2dc" />
					<pointLight position={[0, LR.h - 0.5, 0]} intensity={3} color="#fff1dc" distance={10} decay={1.3} />
				</>
			) : (
				<>
					<hemisphereLight args={['#6a7ac0', '#2a2018', am3 ? 0.45 : 0.6]} />
					<ambientLight intensity={0.12} color="#8fa0e0" />
					{!am3 && <pointLight position={[-1.25, 0.95, -LR.d / 2 + 0.6]} intensity={2.6} color="#ffcf9a" distance={6} decay={1.5} />}
					<pointLight position={[MX, 1.5, LR_ZM + 1.8]} intensity={am3 ? 3.5 + rip * 6 : 1.2} color={am3 ? '#7a9aff' : '#a8b4d8'} distance={6} decay={1.4} />
					{doorOpen > 0 && <pointLight position={[LR.w / 2 + 0.6, 2.0, 1.6]} intensity={8 * doorOpen} color="#ffd8a0" distance={7} decay={1.4} />}
					<pointLight position={[-LR.w / 2 + 0.4, 1.6, -1.1]} intensity={1.2} color="#6a7ac8" distance={4} decay={1.6} />
				</>
			)}
			<group position={[shake, 0, 0]}>
				<LeoRoom night={!day} door={doorOpen} />
				<MirrorPiece p={[MX, LR.my, LR_ZM]} t={t} cloth={clothOn(t)} knock={knockAt(t)} glass={glass} />
			</group>
			<Cast pl="leoroom" t={t} />
			<MirrorWorld zm={LR_ZM}>
				<LeoRoom inMirror night={!day} door={doorOpen} />
				<pointLight position={[0, LR.h - 0.6, 0.5]} intensity={day ? 4 : am3 ? 2.5 + rip * 4 : 2.2} color={day ? '#fff1dc' : '#a8b4d8'} distance={9} decay={1.3} />
				<Cast pl="leoroom" t={t} hide={t >= T_PULLED - 0.3 ? ['leo'] : []} />
				<Cast pl="refl" t={t} />
			</MirrorWorld>
			<Post night={!day} sat={day ? 0.15 : 0.06} />
		</>
	);
};

// ================================================================ street: night (scene 2) + walking home (scene 14)
ROOM_BOX.street = [[-60, 0.6, -8.5], [60, 40, 8.5]];
const SW = ROAD_HALF + 1.3;
const AMB_STOP = 10.5;
const WALK0 = T_WALK - 0.2;
const WALK1 = WALK0 + 3.0;
reg('street', 'leo', {
	...LEO, start: [-7.0, 0, SW], yaw0: PI / 2, vis: [[N19 - 0.05, N21 - 0.05]],
	moves: [mv(N19, WALK1, [1.0, 0, SW])],
	turns: [tn(WALK1 + 0.1, yawTo([1.0, 0, SW], [AMB_STOP, 0, ROAD_HALF / 2])), tn(T03 + 0.6, yawTo([1.0, 0, SW], [0.0, 0, SW + 0.9])), tn(L02 - 0.1, yawTo([1.0, 0, SW], [0.0, 0, SW + 0.9])), tn(N20 - 0.1, yawTo([1.0, 0, SW], [0.0, 0, SW + 0.9]))],
	keys: [k(0, 'idle'), k(L02 + 0.6, POINT, 'pop'), k(LE('l02'), 'idle')],
	faces: [f(0, 'neutral'), f(T03, 'think'), f(L02, 'neutral'), f(T04, 'neutral'), f(N20, 'neutral')],
	talk: ['l02'],
	rHand: watch,
});
reg('street', 'tobi', {
	...TOBI, start: [-8.0, 0, SW + 0.9], yaw0: PI / 2, vis: [[N19 - 0.05, N21 - 0.05]],
	moves: [mv(N19, WALK1, [0.0, 0, SW + 0.9])],
	turns: [tn(WALK1 + 0.1, yawTo([0.0, 0, SW + 0.9], [1.0, 0, SW])), tn(T_FRONT - 0.3, yawTo([0.0, 0, SW + 0.9], [AMB_STOP, 0, ROAD_HALF / 2])), tn(L02, yawTo([0.0, 0, SW + 0.9], [1.0, 0, SW])), tn(T04 - 0.1, yawTo([0.0, 0, SW + 0.9], [1.0, 0, SW]))],
	keys: [k(0, 'idle'), k(T_FRONT - 0.2, POINT, 'pop'), k(LE('t03'), 'idle'), k(T04, HANDS_HIPS, 'pop')],
	faces: [f(0, 'neutral'), f(T03, 'think'), f(L02, 'sus'), f(T04, 'laugh')],
	talk: ['t03', 't04'],
});
// the ambulance comes towards them, lights flashing, and stops by the kerb ahead (front towards them)
const ambX = (t: number) => {
	const a = T_WALK + 0.3;
	const b = T_WALK + 2.6;
	if (t < a) return 60;
	if (t > b) return AMB_STOP;
	const u = (t - a) / (b - a);
	return 60 + (AMB_STOP - 60) * (1 - (1 - u) * (1 - u));
};
const StreetScene: React.FC<{t: number}> = ({t}) => {
	const night = t < N04;
	const ax = ambX(t);
	const flash = Math.floor(t * 4) % 2 === 0;
	return (
		<>
			<Lit bg={night ? '#060914' : '#bcd6ee'} />
			{night ? (
				<>
					<hemisphereLight args={['#3a4a8a', '#141828', 0.4]} />
					<ambientLight intensity={0.12} color="#8fa0d8" />
					<directionalLight position={[-20, 30, 10]} intensity={0.35} color="#9fb4ff" />
				</>
			) : (
				<>
					<fog attach="fog" args={['#cfe0ee', 40, 120]} />
					<hemisphereLight args={['#cfe2ff', '#6a7a4a', 1.1]} />
					<directionalLight position={[-20, 30, 18]} intensity={2.6} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} />
				</>
			)}
			<Street night={night} t={t} />
			{!night && ax < 59 && (
				<group position={[ax, 0, ROAD_HALF / 2 + 0.2]} rotation={[0, -PI / 2, 0]}>
					<G id="mh_ambulance" />
					<AmbWord p={[0, 1.12, 3.02]} w={1.5} />
					<pointLight position={[flash ? -0.6 : 0.6, 2.9, 2.0]} color={flash ? '#ff2020' : '#2050ff'} intensity={6} distance={8} />
				</group>
			)}
			<Cast pl="street" t={t} night={night} />
			<Post night={night} sat={night ? 0.05 : 0.2} />
		</>
	);
};

// ================================================================ classroom (scene 3 + 12)
ROOM_BOX.class = [[-CL.w / 2 + 0.3, 0.4, -CL.d / 2 + 0.5], [CL.w / 2 - 0.3, CL.h - 0.3, CL.d / 2 - 0.25]];
const SEAT = (i: number): V3 => [CDESK(i)[0], 0, CDESK(i)[2] + 0.55];
const S3: [number, number][] = [[N04 - 0.05, N07 - 0.05]];
const S12: [number, number][] = [[N17 - 0.05, N19 - 0.05]];
const BOY = 5;
const GIRL = 6;
const LEO_DESK = 13;
const ZARA_DESK = 14;
for (let i = 0; i < 16; i++) {
	if (i === LEO_DESK || i === ZARA_DESK) continue;
	const av = AV[(i * 7 + 3) % AV.length];
	const p = SEAT(i);
	const lookBoy = yawTo(p, SEAT(BOY));
	const lookGirl = yawTo(p, SEAT(GIRL));
	reg('class', `kid${i}`, {
		avatar: i === BOY ? 'remy' : i === GIRL ? 'tess' : av, fs: i === GIRL ? 'girl' : i === BOY ? 'crowd' : FS_OF(av), start: p, yaw0: PI,
		flip: i === BOY, vis: [...S3, ...S12],
		turns: i === BOY || i === GIRL ? [] : [tn(N05 + 0.4 + hash(i) * 0.4, Math.abs(lookBoy - PI) < 1.6 ? lookBoy : PI + (hash(i) - 0.5) * 0.6), tn(N06 + 0.4, Math.abs(lookGirl - PI) < 1.6 ? lookGirl : PI), tn(N07 - 0.4, PI), tn(N17, PI)],
		keys: [k(0, SIT({head: [d(-10), 0, 0]})), ...(i === GIRL ? [k(T_CHOC, PUSH_AWAY, 'pop'), k(N07 - 0.3, SIT({head: [d(-10), 0, 0]}))] : []), ...(i === BOY ? [k(N05 + 0.3, SIT({head: [d(4), d(14), 0]}))] : [])],
		faces: i === GIRL ? [f(0, 'neutral'), f(T_CHOC, 'sus'), f(T_CHOC + 0.6, 'angry')] : [f(0, 'neutral'), f(N05 + 0.5, 'sus')],
		ground: true,
	});
}
// a classmate offers the girl a chocolate bar
reg('class', 'offer', {avatar: 'ben', fs: 'crowd', start: [SEAT(GIRL)[0] + 0.9, 0, SEAT(GIRL)[2] - 0.1], yaw0: yawTo([SEAT(GIRL)[0] + 0.9, 0, 0], [SEAT(GIRL)[0], 0, 0]), vis: [[N06 - 0.05, N07 - 0.05]], keys: [k(0, CHOC_OFFER)], faces: [f(0, 'happy'), f(T_CHOC + 0.4, 'shock')], rHand: () => <B p={[0, -0.55, -0.35]} s={[0.55, 0.12, 1.0]} m={std('#5a3018', 0.5)} />});
reg('class', 'teacher', {avatar: 'gary', fs: 'crowd', start: [-2.0, 0, -CL.d / 2 + 1.6], yaw0: 0.2, vis: [...S3, ...S12], keys: [k(0, 'idle')], faces: [f(0, 'neutral')]}, 'stand');
reg('class', 'zara', {
	...ZARA, start: SEAT(ZARA_DESK), yaw0: PI, vis: S12,
	turns: [tn(Z02 - 0.2, yawTo(SEAT(ZARA_DESK), SEAT(LEO_DESK))), tn(N18 + 0.6, yawTo(SEAT(ZARA_DESK), SEAT(LEO_DESK)) + 0.2)],
	keys: [k(0, WRITE_L), ...alt(N17 + 0.2, Z02 - 0.3, WRITE_L, WRITE_L2, 0.35), k(Z02 - 0.2, P(SIT({...SHOW_CAST})), 'pop'), k(LE('z02'), SIT({head: [d(-4), 0, 0]})), k(T_LAUGH, P(SIT({head: [d(4), 0, 0]})))],
	faces: [f(0, 'neutral'), f(Z02, 'sus'), f(T_LAUGH, 'happy')],
	talk: ['z02'],
	lHand: (t) => (t < Z02 - 0.2 ? <Pen /> : null),
	rHand: () => (
		<mesh position={[0, 0.7, 0]} material={std('#f4f2ec', 0.9)}>
			<cylinderGeometry args={[0.62, 0.62, 1.8, 12]} />
		</mesh>
	),
	ground: true,
});
reg('class', 'leo', {
	...LEO, start: SEAT(LEO_DESK), yaw0: PI, vis: S12,
	turns: [tn(N17 + 0.3, yawTo(SEAT(LEO_DESK), SEAT(ZARA_DESK))), tn(T_LAUGH - 0.1, yawTo(SEAT(LEO_DESK), SEAT(ZARA_DESK)) - 0.2)],
	keys: [k(0, SIT({head: [d(-10), 0, 0]})), k(N17 + 0.3, SIT({head: [d(-20), 0, 0]})), k(Z02, SIT({head: [d(0), 0, 0]})), k(N18, SIT({head: [d(-6), d(-10), 0]})), k(T_LAUGH, P(SIT(LAUGH)), 'pop')],
	faces: [f(0, 'neutral'), f(N17 + 0.3, 'sus'), f(Z02, 'shock'), f(N18, 'think'), f(T_LAUGH, 'laugh')],
	rHand: watch,
	ground: true,
});
const ClassScene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lit bg="#cfe0ee" />
		<hemisphereLight args={['#ffffff', '#8a8070', 0.9]} />
		<pointLight position={[0, CL.h - 0.4, 0]} intensity={6} color="#fff4e0" distance={16} decay={1.2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
		<directionalLight position={[-10, 6, 2]} intensity={1.2} color="#fff2dc" />
		<Classroom />
		{/* the chocolate on the girl's desk */}
		{t >= N06 - 0.1 && t < N07 && <B p={[CDESK(GIRL)[0] + 0.25, 0.78, CDESK(GIRL)[2]]} s={[0.18, 0.03, 0.08]} m={std('#5a3018', 0.5)} />}
		<Cast pl="class" t={t} />
		<Post sat={0.18} />
	</>
);

// ================================================================ school corridor (scene 4b, 7-10)
ROOM_BOX.hall = [[-HL.w / 2 + 0.3, 0.4, -HL.d / 2 + 0.6], [HL.w / 2 - 0.3, HL.h - 0.3, HL.d / 2 - 0.6]];
const HTALK: [number, number][] = [[T01 - 0.05, N08 - 0.05]];
const HB: [number, number][] = [[N12 - 0.05, N15 - 0.05]];
const LZ = -HL.d / 2 + 0.75; // in front of the back lockers
reg('hall', 'leo', {
	...LEO, start: [0, 0, 0.5], yaw0: PI, vis: [...HTALK, ...HB],
	posFn: (t) => (t >= N12 - 0.1 && t < N13 ? (t < T_PUSHED + 0.1 ? [2.0, 0, LZ + 0.5] : [2.0, 0, LZ + 0.5 - 0.25 * ramp(t, T_PUSHED + 0.1, T_PUSHED + 0.3)]) : t >= N13 && t < N15 ? [2.0, 0, LZ + 0.45] : undefined),
	yawFn: (t) => (t >= N12 - 0.1 && t < N15 ? (t < T02 ? 0.9 : t < B01 ? yawTo([2.0, 0, LZ + 0.45], [1.1, 0, LZ + 1.3]) : t < T_LEAVE ? yawTo([2.0, 0, LZ + 0.45], [0.9, 0, 0.9]) : -1.4) : undefined),
	turns: [tn(T01 - 0.1, yawTo([0, 0, 0.5], [-0.9, 0, -0.4])), tn(Z01 - 0.1, yawTo([0, 0, 0.5], [0.9, 0, -0.4]))],
	keys: [k(0, 'idle'), k(T_PUSHED + 0.1, P({torso: [d(-14), 0, 0], head: [d(10), 0, 0], la: [d(40), 0, d(-30)], ra: [d(40), 0, d(30)]}), 'pop'), k(N13, 'idle', 'pop')],
	faces: [f(0, 'neutral'), f(T01, 'neutral'), f(Z01, 'think'), f(N12, 'worried'), f(T_PUSHED, 'terror'), f(N13, 'neutral'), f(T_SORRY, 'shock'), f(T02, 'sus'), f(N14, 'worried')],
	rHand: watch,
});
reg('hall', 'tobi', {
	...TOBI, start: [-0.9, 0, -0.4], yaw0: yawTo([-0.9, 0, -0.4], [0.1, 0, 0.2]), vis: [...HTALK, [T02 - 0.6, N15 - 0.05]],
	posFn: (t) => (t >= N12 ? [1.1, 0, LZ + 1.3] : undefined),
	yawFn: (t) => (t >= N12 ? (t < B01 ? yawTo([1.1, 0, LZ + 1.3], [2.0, 0, LZ + 0.45]) : t < T_LEAVE ? yawTo([1.1, 0, LZ + 1.3], [0.9, 0, 0.9]) : -1.4) : undefined),
	keys: [k(0, HANDS_HIPS), k(T01 + 0.6, P({...SCARED})), k(LE('t01'), 'idle'), k(T02, WHISPER, 'pop'), k(B01, 'idle')],
	faces: [f(0, 'neutral'), f(T01, 'worried'), f(Z01, 'think'), f(T02, 'sus'), f(B01, 'worried')],
	talk: ['t01', 't02'],
});
reg('hall', 'zara', {
	...ZARA, start: [0.9, 0, -0.4], yaw0: yawTo([0.9, 0, -0.4], [-0.1, 0, 0.2]), vis: [...HTALK, [T02 - 0.6, N15 - 0.05]],
	posFn: (t) => (t >= N12 ? [2.9, 0, LZ + 1.3] : undefined),
	yawFn: (t) => (t >= N12 ? (t < B01 ? yawTo([2.9, 0, LZ + 1.3], [2.0, 0, LZ + 0.45]) : t < T_LEAVE ? yawTo([2.9, 0, LZ + 1.3], [0.9, 0, 0.9]) : -1.4) : undefined),
	keys: [k(0, 'idle'), k(Z01 + 0.2, POINT, 'pop'), k(Z01 + 1.4, 'idle')],
	faces: [f(0, 'neutral'), f(Z01, 'think'), f(T02, 'sus'), f(B01, 'worried')],
	talk: ['z01'],
});
reg('hall', 'brick', {
	avatar: 'red', fs: 'crowd', size: 1.12, start: [3.0, 0, LZ + 0.9], yaw0: -PI / 2, vis: HB,
	posFn: (t) => {
		if (t < N13) return [3.0 - 0.3 * ramp(t, T_PUSHED - 0.25, T_PUSHED + 0.05), 0, LZ + 0.9];
		if (t < T02 - 0.3) return [2.9, 0, LZ + 0.9];
		return undefined;
	},
	moves: [mv(T02 - 0.3, T02 + 1.6, [-2.5, 0, 1.0]), mv(B01 - 0.4, B01 + 0.5, [0.9, 0, 0.9]), mv(T_LEAVE + 0.2, N14 + 0.9, [-7.0, 0, -HL.d / 2 + 0.75])],
	turns: [tn(T02 - 0.3, -PI / 2 - 0.3), tn(B01 - 0.4, yawTo([-2.5, 0, 1.0], [2.0, 0, LZ + 0.45])), tn(B01 + 0.5, yawTo([0.9, 0, 0.9], [2.0, 0, LZ + 0.9])), tn(T_LEAVE + 0.2, -PI / 2), tn(N14 + 0.9, 0)],
	keys: [k(0, 'idle'), k(T_PUSHED - 0.25, SHOVE, 'pop'), k(T_PUSHED + 0.4, 'idle'), k(N13, SORRY, 'pop'), k(T02 - 0.3, 'idle'), k(B01 + 0.5, P({...HANDS_HIPS, head: [d(-10), 0, 0]}), 'pop'), k(WT('b01', 'okay'), P({ra: [d(60), 0, d(-20)], la: [d(60), 0, d(20)], le: [d(40), 0, 0], re: [d(40), 0, 0], head: [d(-4), 0, 0]})), k(T_LEAVE + 0.2, 'idle'), k(N14 + 1.0, HUG_SELF, 'pop')],
	faces: [f(0, 'angry'), f(N13, 'sad'), f(B01, 'worried'), f(WT('b01', 'military'), 'teary'), f(T_LEAVE, 'angry'), f(N14 + 1.0, 'sad')],
	talk: ['b01'],
});
const HallScene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lit bg="#cfe0ee" />
		<hemisphereLight args={['#ffffff', '#8a8070', 0.85]} />
		{[-7, -1, 5].map((x) => <pointLight key={x} position={[x, HL.h - 0.4, 0]} intensity={4} color="#fff2e0" distance={11} decay={1.3} />)}
		<Corridor />
		<Cast pl="hall" t={t} />
		<Post sat={0.16} />
	</>
);

// ================================================================ kitchen (scene 5)
ROOM_BOX.kitchen = [[-KT.w / 2 + 0.3, 0.4, -KT.d / 2 + 0.5], [KT.w / 2 - 0.3, KT.h - 0.3, KT.d / 2 - 0.25]];
const KV: [number, number][] = [[N08 - 0.05, N10 - 0.05]];
const KSEAT: V3 = [KTABLE[0], 0, KTABLE[2] + 0.7];
const KMOM: V3 = [-1.4, 0, -KT.d / 2 + 1.2];
reg('kitchen', 'leo', {
	...LEO, start: KSEAT, yaw0: PI, vis: KV,
	turns: [tn(L01 - 0.2, yawTo(KSEAT, KMOM))],
	keys: [k(0, WRITE_L), ...alt(N08 + 0.2, M02 + 0.4, WRITE_L, WRITE_L2, 0.32), k(M02 + 0.5, SIT({head: [d(0), 0, 0], lh: [-0.3, 0.65, -1.5], hw: [1, 0, 0]})), k(WT('l01', 'this') - 0.2, SHOW_L, 'pop'), k(N09, WRITE_L), ...alt(N09 + 1.4, N10, WRITE_L, WRITE_L2, 0.4)],
	faces: [f(0, 'neutral'), f(M02, 'neutral'), f(L01, 'smile'), f(N09, 'neutral'), f(N09 + 1.2, 'worried')],
	talk: ['l01'],
	rHand: watch,
	lHand: () => <Pen />,
	ground: true,
});
reg('kitchen', 'mom', {
	...MOM, start: KMOM, yaw0: yawTo(KMOM, KSEAT), vis: KV,
	moves: [mv(N09 + 0.2, N09 + 1.4, [-0.6, 0, -0.9])],
	turns: [tn(N09 + 1.45, yawTo([-0.6, 0, -0.9], KSEAT))],
	keys: [k(0, P({...HANDS_HIPS})), k(M02, P({lh: [-0.2, 0.9, -0.7], rh: [0.2, 0.9, -0.7], hw: [1, 1, 0], head: [d(-8), 0, 0]})), k(N09, 'idle')],
	faces: [f(0, 'neutral'), f(M02, 'sus'), f(N09, 'worried')],
	talk: ['m02'],
});
const KitchenScene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lit bg="#1a1420" />
		<hemisphereLight args={['#ffe8cc', '#5a4a38', 0.55]} />
		<pointLight position={[KTABLE[0], KT.h - 0.4, KTABLE[2]]} intensity={7} color="#ffd8a8" distance={10} decay={1.3} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
		<pointLight position={[-2.2, 2.4, -2.4]} intensity={2.5} color="#ffe8c8" distance={6} decay={1.4} />
		<Kitchen />
		<Cast pl="kitchen" t={t} />
		<Post sat={0.14} />
	</>
);

// ================================================================ the Mayor's house (scene 11)
ROOM_BOX.mayor = [[-MY.w / 2 + 0.3, 0.4, -MY.d / 2 + 0.6], [MY.w / 2 - 0.3, MY.h - 0.3, MY.d / 2 - 0.25]];
const SMASH_X = [-2.6, 0, 2.6];
const SMASH_T = [T_SMASH, T_SMASH + 0.75, T_SMASH + 1.5];
const MAYOR_SIT: V3 = [2.0, 0.02, 1.55];
reg('mayor', 'mayor', {
	avatar: 'mayor', fs: 'crowd', start: [SMASH_X[0] - 0.4, 0, -MY.d / 2 + 1.3], yaw0: PI, vis: [[N15 - 0.05, N17 - 0.05]],
	posFn: (t) => (t >= N16 - 0.1 ? MAYOR_SIT : undefined),
	yawFn: (t) => (t >= N16 - 0.1 ? (t < T_STAND ? -PI * 0.75 : -PI * 0.75 + 0.8) : undefined),
	moves: [mv(SMASH_T[0] + 0.25, SMASH_T[1] - 0.3, [SMASH_X[1] - 0.4, 0, -MY.d / 2 + 1.3]), mv(SMASH_T[1] + 0.25, SMASH_T[2] - 0.3, [SMASH_X[2] - 0.4, 0, -MY.d / 2 + 1.3])],
	keys: [
		k(0, SWING_UP),
		...SMASH_T.flatMap((x) => [k(x - 0.3, SWING_UP, 'pop'), k(x, SWING_DOWN, 'pop'), k(x + 0.25, 'idle')]),
		k(SMASH_T[2] + 0.4, P({...SWING_DOWN, head: [d(-20), 0, 0]})),
		k(N16 - 0.1, HOLD_PHOTO, 'pop'),
		k(T_STAND, COVER_EYES, 'pop'),
	],
	faces: [f(0, 'angry'), f(N16, 'sad'), f(T_WIFE, 'teary')],
	rHand: (t) => (t < N16 - 0.1 ? <Hammer /> : t < T_STAND ? <Photo p={[0, -0.4, -0.5]} r={[0, PI, 0]} kind="wife" s={3.4} /> : null),
	ground: true,
});
// the kids in the doorway (scene 11b): they asked around
[['leo', LEO, 0.0], ['zara', ZARA, 0.8], ['tobi', TOBI, -0.8]].forEach(([id, c, dx]) => {
	const p: V3 = [-1.2 + (dx as number), 0, 2.3 + Math.abs(dx as number) * 0.3];
	reg('mayor', id as string, {...(c as {avatar: string; fs: string}), start: p, yaw0: yawTo(p, MAYOR_SIT), vis: [[N16 - 0.05, N17 - 0.05]], keys: [k(0, 'idle')], faces: [f(0, 'worried'), f(T_WIFE, 'sad')], rHand: id === 'leo' ? watch : undefined});
});
const MayorScene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lit bg="#0c0a10" />
		<hemisphereLight args={['#ffe0c0', '#3a2a20', 0.5]} />
		<pointLight position={[0, MY.h - 1.2, 0]} intensity={7} color="#ffcf98" distance={11} decay={1.3} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
		<MayorHouse t={t} smash={[...SMASH_T.map((x) => (t >= x ? 1 : 0)), t >= N16 - 0.1 ? 1 : 0]} />
		<Cast pl="mayor" t={t} />
		<Post night sat={0.1} />
	</>
);

// ================================================================ living room: the photos (scene 15-17)
ROOM_BOX.living = [[-LV.w / 2 + 0.3, 0.4, -LV.d / 2 + 0.6], [LV.w / 2 - 0.3, LV.h - 0.3, LV.d / 2 - 0.25]];
const LVSEAT: V3 = [0, 0.05, -1.25];
reg('living', 'leo', {
	...LEO, start: LVSEAT, yaw0: 0, vis: [[N21 - 0.05, N27 - 0.05]],
	keys: [
		k(0, REACH_TABLE), k(N21 + 1.2, HOLD_PHOTO, 'pop'), k(N22, SIT({head: [d(-30), 0, 0], la: [d(40), 0, d(6)], ra: [d(40), 0, d(-6)]})), k(N23, HOLD_PHOTO, 'pop'),
		k(N24, LOOK_WRIST_S, 'pop'), k(N25, SIT({head: [d(-34), 0, 0]}), 'pop'), k(T_FLIP - 0.1, REACH_TABLE, 'pop'), k(T_FLIP + 0.5, HOLD_PHOTO, 'pop'), k(T_SUMMER + 2.0, SIT({head: [d(-20), 0, 0], la: [d(40), 0, d(6)], ra: [d(40), 0, d(-6)]}), 'pop'),
	],
	faces: [f(0, 'neutral'), f(N22, 'think'), f(N23, 'sus'), f(T_RIGHT, 'shock'), f(N25, 'worried'), f(N26, 'worried'), f(T_SUMMER + 2, 'terror')],
	rHand: (t) => (
		<>
			<Watch />
			{false && <Photo p={[0, -0.9, -0.9]} r={[-PI / 2 + 0.4, PI, 0]} kind={t < N22 ? 'family' : t < N24 ? 'watch' : 'summer'} s={3.0} />}
		</>
	),
	ground: true,
});
const LivingScene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lit bg="#0a0810" />
		<hemisphereLight args={['#ffe0c0', '#3a2a20', 0.45]} />
		<pointLight position={[-3.3, 1.5, -LV.d / 2 + 0.6]} intensity={5} color="#ffcf98" distance={9} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
		<pointLight position={[0, LV.h - 0.4, 0.4]} intensity={3.5} color="#ffe0b8" distance={8} decay={1.4} />
		<Living />
		{/* photos all over the table; some face-down */}
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<Photo key={i} p={[LV_TABLE[0] - 0.35 + (i % 3) * 0.28, 0.465 + i * 0.002, LV_TABLE[2] + 0.05 + Math.floor(i / 3) * 0.24]} r={[-PI / 2, 0, (hash(i) - 0.5) * 0.6]} kind={i % 3 === 0 ? 'family' : 'watch'} i={i} />
		))}
		{[0, 1, 2].map((i) => {
			const flipped = t >= T_FLIP + 0.2 + i * 0.3;
			return <Photo key={`d${i}`} p={[LV_TABLE[0] - 0.2 + i * 0.25, 0.475, LV_TABLE[2] - 0.22]} r={[-PI / 2, 0, (hash(i + 9) - 0.5) * 0.5]} kind="summer" i={i} down={!flipped} />;
		})}
		<Cast pl="living" t={t} />
		<Post night sat={0.1} />
	</>
);

// ---------------------------------------------------------------- scene functions
const SOPEN = (t: number) => <OpenScene t={t} />;
const SLEO = (t: number) => <LeoScene t={t} />;
const SSTR = (t: number) => <StreetScene t={t} />;
const SCLS = (t: number) => <ClassScene t={t} />;
const SHAL = (t: number) => <HallScene t={t} />;
const SKIT = (t: number) => <KitchenScene t={t} />;
const SMAY = (t: number) => <MayorScene t={t} />;
const SLIV = (t: number) => <LivingScene t={t} />;
const hd = (pl: Place, id: string, t: number, up = 0) => headOf(ALL[pl][id], t, up);
const ring = (target: (t: number) => V3, t0: number, dur: number, o: {yaw0: number; dist: number; pitch: number; fov?: number; dir?: 1 | -1; turns?: number}) =>
	orbit({target, t0, dur, yaw0: o.yaw0, turns: o.turns ?? 1, dir: o.dir ?? 1, pitch: o.pitch, dist: o.dist, fov: o.fov ?? 50});
/** a flashback: replays the moment `src` (seconds) of a place, from `from` */
const replay = (from: number, src: number, cam: CamFn, pl: Place, scene: (t: number) => React.ReactNode) => S(from, (t) => cam(t - from + src), pl, (t) => scene(t - from + src));

// ================================================================ SHOTS (cuts only on a new place / time / flashback / black)
const MZ = LR_ZM;
const MIRC: V3 = [MX, 1.3, MZ];
// 1. the hallway mirror: the reflection smiles, wider and wider; the light flickers; it moves first
// 0. every video opens in the sky (book): high above the town at night, down to the house, in at its door
S(0, drone([st(0, [3, 2, -11], 0.7, 64, 60, {fov: 50}), st(LS('n01'), [3, 2, -11], 0.35, 40, 30, {fov: 50}), st(T_IN - 0.6, [3, 1.6, -10.4], 0.0, 10, 7, {fov: 50}), st(T_IN, [3, 1.4, -10.4], 0.0, 4, 2.2, {fov: 50})]), 'street', SSTR);
S(T_IN, drone([st(T_IN, [OP[0], 1.15, OZM + 0.4], 0.62, 8, 4.4, {fov: 50}), st(SMILE_T[0], [OP[0] - 0.1, 1.3, OZM + 0.2], 0.42, 5, 3.8, {fov: 50}), st(SMILE_T[8], [OP[0] - 0.1, 1.35, OZM], 0.5, 4, 3.6, {fov: 50}), st(LE('n02'), [OP[0], 1.3, OZM + 0.3], 0.6, 6, 4.2, {fov: 50})]), 'open', SOPEN);
// 2. the town at night: every mirror covered; then Mom covers Leo's (and says it to the mirror)
S(N03 - 0.05, drone([st(N03 - 0.05, [-20, 2, 0], -0.4, 26, 26, {fov: 52}), st(T_MYMOM - 0.1, [4, 2, -6], -0.1, 18, 22, {fov: 52})]), 'street', SSTR);
S(T_MYMOM - 0.05, drone([st(T_MYMOM - 0.05, [-0.7, 0.9, -1.8], -0.35, 14, 5.8, {fov: 58}), st(M01, [MX - 0.8, 1.0, MZ + 1.1], -0.3, 10, 5.6, {fov: 56}), st(T_GOODNIGHT, [-0.9, 0.9, -1.6], -0.4, 14, 5.8, {fov: 58})]), 'leoroom', SLEO);
// 3. class: little things: the boy's hair (a mirror-image boy), the girl and the chocolate
S(N04 - 0.05, drone([st(N04 - 0.05, [0, 1.0, -0.2], 0.0, 18, 8.5, {fov: 54}), st(N05 + 0.4, [SEAT(BOY)[0], 0.9, SEAT(BOY)[2]], 0.2, 12, 4.0, {fov: 50}), st(N06 + 0.3, [SEAT(GIRL)[0] + 0.4, 0.9, SEAT(GIRL)[2]], -0.25, 12, 4.0, {fov: 50})]), 'class', SCLS);
// 4. a reflection climbs out; the real one is stuck behind the glass
S(N07 - 0.05, drone([st(N07 - 0.05, [0, 1.2, OZM + 0.4], 0.5, 6, 4.2, {fov: 52}), st(T_REAL - 0.2, [0.4, 1.2, OZM + 0.6], 0.15, 5, 4.0, {fov: 52})]), 'open', SOPEN);
// 4b. the corridor: Tobi, Zara, Leo: turn between the speakers
S(T01 - 0.05, drone([st(T01 - 0.05, [-0.3, 0.9, 0.0], -0.9, 10, 6.2, {fov: 54}), st(Z01, [0.3, 0.9, 0.0], 0.9, 10, 6.2, {fov: 54}), st(LE('z01'), [0, 0.9, 0.0], 0.6, 12, 6.6, {fov: 54})]), 'hall', SHAL);
// 5. homework: the left hand; Mom stares
S(N08 - 0.05, drone([st(N08 - 0.05, [KTABLE[0] - 0.6, 0.9, KTABLE[2]], 0.9, 16, 5.0, {fov: 52}), st(M02, hd('kitchen', 'mom', M02, -0.5), yawTo(KMOM, KSEAT) + 0.5, 6, 4.0, {fov: 50}), st(L01, [KSEAT[0], 0.8, KSEAT[2]], 0.9, 16, 4.8, {fov: 56}), st(N09 + 1.5, [KTABLE[0] - 0.6, 0.9, KTABLE[2]], 0.9, 16, 5.0, {fov: 52})]), 'kitchen', SKIT);
// 6. knocking under the cloth; the window is shut
S(N10 - 0.05, drone([st(N10 - 0.05, [-0.6, 1.0, -1.8], 0.5, 12, 4.8, {fov: 52}), st(KNOCK_SOFT[2], [MX, 1.3, MZ + 0.4], 0.2, 6, 3.8, {fov: 50}), st(T_WINDOWS, [-LR.w / 2 + 0.4, 1.4, -1.1], 1.25, 6, 3.8, {fov: 52}), st(LE('n11'), [-1.6, 1.0, -1.4], 1.0, 12, 4.4, {fov: 52})]), 'leoroom', SLEO);
// 7-8. Brick pushed me into lockers... then Monday: sorry; the friends; Brick's dad; a scared kid
S(N12 - 0.05, drone([st(N12 - 0.05, [2.0, 1.0, LZ + 0.9], 0.95, 10, 6.0, {fov: 54}), st(T_PUSHED, [2.0, 0.9, LZ + 0.8], 0.8, 10, 5.6, {fov: 54})]), 'hall', SHAL);
S(N13 - 0.05, drone([st(N13 - 0.05, [2.0, 1.0, LZ + 0.9], 0.95, 10, 6.0, {fov: 54}), st(T02, [1.8, 0.9, LZ + 1.0], 0.3, 10, 6.2, {fov: 54}), st(B01 + 0.4, [1.3, 0.9, -0.4], 2.3, 20, 3.6, {fov: 62}), st(T_LEAVE + 0.4, [-2.5, 1.0, -0.5], 0.4, 10, 6.0, {fov: 54}), st(N14 + 1.0, [-6.5, 0.8, -HL.d / 2 + 0.8], 0.55, 10, 5.0, {fov: 52})]), 'hall', SHAL);
// 9-10. the Mayor smashing every mirror; later: his wife; he can't look at mirrors
S(N15 - 0.05, drone([st(N15 - 0.05, [-1.6, 1.0, -MY.d / 2 + 1.5], 0.7, 14, 6.0, {fov: 56}), st(SMASH_T[1], [0, 1.0, -MY.d / 2 + 1.5], 0.6, 14, 6.0, {fov: 56}), st(SMASH_T[2] + 0.3, [1.6, 1.0, -MY.d / 2 + 1.5], 0.4, 14, 6.0, {fov: 56})]), 'mayor', SMAY);
S(N16 - 0.05, drone([st(N16 - 0.05, [0.4, 0.9, 1.9], -2.3, 16, 5.6, {fov: 56}), st(T_WIFE, [MAYOR_SIT[0] - 0.4, 0.8, MAYOR_SIT[2]], -2.5, 16, 4.6, {fov: 54}), st(T_STAND, [MAYOR_SIT[0] - 0.4, 0.8, MAYOR_SIT[2]], -2.2, 16, 4.6, {fov: 54})]), 'mayor', SMAY);
// 12. Zara writes with her other hand; her arm in a cast; Leo laughs it off
S(N17 - 0.05, drone([st(N17 - 0.05, [(SEAT(LEO_DESK)[0] + SEAT(ZARA_DESK)[0]) / 2, 0.8, SEAT(LEO_DESK)[2]], PI - 1.2, 36, 4.4, {fov: 60}), st(Z02, [SEAT(ZARA_DESK)[0] - 0.3, 0.8, SEAT(ZARA_DESK)[2]], PI - 1.1, 34, 4.2, {fov: 60}), st(N18, [SEAT(LEO_DESK)[0] + 0.3, 0.8, SEAT(LEO_DESK)[2]], PI - 1.3, 34, 4.2, {fov: 60})]), 'class', SCLS);
// 14. walking home: the ambulance; its front; "looks normal to me"
S(N19 - 0.05, drone([st(N19 - 0.05, [-4.5, 1.0, SW], 0.9, 10, 7.0, {fov: 54}), st(T_WALK + 1.6, [2.0, 1.0, SW - 1.0], 0.6, 8, 7.5, {fov: 54}), st(T03, [2.5, 1.1, SW - 0.5], -0.75, 12, 6.5, {fov: 58}), st(T_FRONT + 0.6, [3.0, 1.1, SW - 0.6], -0.8, 20, 7.5, {fov: 58}), st(L02, [0.5, 0.9, SW + 0.45], PI - 0.3, 12, 4.6, {fov: 56}), st(T04, [0.5, 0.9, SW + 0.45], PI - 0.15, 12, 4.4, {fov: 56}), st(N20, [0.5, 0.9, SW + 0.45], PI - 0.35, 12, 4.6, {fov: 56})]), 'street', SSTR);
// 15-17. the photos; the watch on the left; now on the right; face-down photos: the summer he turned ten
S(N21 - 0.05, drone([st(N21 - 0.05, [0, 0.8, -0.4], 0.35, 16, 4.6, {fov: 52}), st(N23, [0, 0.9, -1.0], 0.15, 8, 3.8, {fov: 50}), st(N24, hd('living', 'leo', N24, -0.4), -0.35, 8, 3.4, {fov: 50}), st(N25, [LV_TABLE[0], 0.5, LV_TABLE[2] - 0.2], 0.3, 30, 3.2, {fov: 50}), st(T_SUMMER, [0, 0.8, -0.8], -0.2, 10, 4.0, {fov: 52})]), 'living', SLIV);
// 18. the knocking, louder; 19. he pulls the cover off; 20. the reflection doesn't copy him: it cries
S(N27 - 0.05, drone([st(N27 - 0.05, [-0.8, 1.0, -1.7], 0.55, 10, 5.0, {fov: 52}), st(KNOCK_LOUD[3], [MX - 0.2, 1.3, MZ + 0.6], 0.85, 10, 4.6, {fov: 52}), st(N28 + 0.4, [MX - 0.3, 1.2, MZ + 0.9], 0.9, 10, 4.6, {fov: 50}), st(N29, [MX, 1.25, MZ + 0.3], 0.8, 8, 4.4, {fov: 50}), st(T_CRY, [MX, 1.3, MZ + 0.1], 0.75, 8, 4.2, {fov: 50})]), 'leoroom', SLEO);
// 21-22. it breathes on the glass and writes (backward): GIVE IT BACK
S(N30 - 0.05, drone([st(N30 - 0.05, [MX, 1.35, MZ + 0.4], -0.85, 8, 4.4, {fov: 50}), st(T_WROTE + 0.6, [MX, 1.5, MZ + 0.2], -0.8, 8, 4.2, {fov: 48}), st(N31, [MX, 1.55, MZ + 0.2], -0.7, 8, 4.2, {fov: 48})]), 'leoroom', SLEO);
// 23. everything made sense: flashbacks (left hand / watch / ambulance / summer)
S(N32 - 0.05, drone([st(N32 - 0.05, [MX, 1.3, MZ + 0.6], 0.85, 8, 4.4, {fov: 50}), st(FB[0], [MX, 1.3, MZ + 0.6], 0.8, 8, 4.4, {fov: 50})]), 'leoroom', SLEO);
replay(FB[0], WT('l01', 'this'), drone([st(0, [KSEAT[0], 0.6, KSEAT[2]], PI - 0.6, 24, 5.0, {fov: 56})]), 'kitchen', SKIT);
replay(FB[1], T_RIGHT, drone([st(0, hd('living', 'leo', T_RIGHT, -0.4), -0.35, 8, 3.2, {fov: 50})]), 'living', SLIV);
replay(FB[2], T_FRONT + 0.8, drone([st(0, [6.5, 1.2, ROAD_HALF / 2 + 0.6], -1.35, 6, 6.6, {fov: 50})]), 'street', SSTR);
replay(FB[3], T_SUMMER + 0.6, drone([st(0, [0, 0.8, -0.8], -0.2, 10, 3.6, {fov: 50})]), 'living', SLIV);
// 24. I'm the reflection: a slow 360 round Leo, the real Leo crying behind the glass, knocking
S(FB_END, ring((t) => [MX, 1.2, MZ + 0.85 + Math.sin(t) * 0], FB_END, N35 - FB_END, {yaw0: 0.9, dist: 2.9, pitch: 8, fov: 56, turns: 0.5, dir: -1}), 'leoroom', SLEO);
// 25-27. the door; Mom; "Hi, baby"; she talks to him; Not tonight, baby (flashback); Please
S(N35 - 0.05, drone([st(N35 - 0.05, [1.6, 1.0, 0.6], -1.3, 12, 5.0, {fov: 60}), st(T_MOMTHERE, hd('leoroom', 'mom', T_MOMTHERE + 0.5, -0.5), -1.3, 12, 4.6, {fov: 60}), st(M03, hd('leoroom', 'mom', M03, -0.5), -1.2, 12, 4.6, {fov: 60}), st(N36, [MX, 1.1, MZ + 1.0], 0.4, 12, 3.4, {fov: 64}), st(M04 + 1.2, [MX, 1.1, MZ + 1.0], 0.4, 10, 3.4, {fov: 62})]), 'leoroom', SLEO);
replay(N37 - 0.05, M01 - 0.1, drone([st(0, [MX - 0.8, 1.0, MZ + 1.1], -0.3, 10, 5.6, {fov: 56})]), 'leoroom', SLEO);
S(T_SHED - 0.05, drone([st(T_SHED - 0.05, [MX, 1.1, MZ + 1.0], 0.4, 10, 3.4, {fov: 62}), st(M05, [MX, 1.1, MZ + 1.0], -0.6, 12, 4.6, {fov: 56})]), 'leoroom', SLEO);
// 28. he covers the mirror; "I like it out here" (the smile)
S(N38 - 0.05, drone([st(N38 - 0.05, hd('leoroom', 'leo', N38, -0.5), 0.9, 6, 4.0, {fov: 50}), st(T_PICKED, [MX, 0.9, MZ + 1.2], 0.9, 24, 5.0, {fov: 56}), st(T_COVERED, [MX, 1.0, MZ + 1.0], 0.8, 18, 5.0, {fov: 56}), st(L03 - 0.2, hd('leoroom', 'leo', L03, -0.45), 0.8, 12, 3.0, {fov: 62})]), 'leoroom', SLEO);
// 29-34. 3 a.m.: Mom pulls him; the water glass; Leo grabs her; the mirror pulls back; Mom falls in
S(N39 - 0.05, drone([st(N39 - 0.05, [-1.0, 1.0, -1.6], 0.6, 10, 5.0, {fov: 52}), st(T_WOKE, [-0.5, 1.0, -1.6], 0.6, 8, 5.0, {fov: 52}), st(N40, [MX - 0.1, 1.3, MZ + 0.6], 0.55, 6, 4.2, {fov: 50}), st(T_GRAB, [MX, 1.3, MZ + 0.5], 0.35, 4, 3.8, {fov: 50}), st(N41, [MX - 0.1, 1.2, MZ + 1.0], 0.75, 6, 4.4, {fov: 52}), st(N42, [MX, 1.3, MZ + 0.6], 0.45, 4, 4.2, {fov: 52})]), 'leoroom', SLEO);
S(N43 - 0.05, ring(() => [MX, 1.2, MZ + 0.7], N43 - 0.05, 1.6, {yaw0: 0.45, dist: 3.8, pitch: 4, fov: 52, turns: 0.06}), 'leoroom', SLEO);
// 35-36. on the other side she holds him; Leo's hands on the glass; she looks at him; they fade: an empty room
S(N44 - 0.05, drone([st(N44 - 0.05, [MX, 1.25, MZ - 0.6], 0.25, 4, 4.4, {fov: 50}), st(N45, [MX, 1.25, MZ + 0.2], 0.5, 6, 4.0, {fov: 50}), st(T_LOOKED, [MX, 1.3, MZ - 0.2], 0.35, 4, 3.8, {fov: 50}), st(N46 + 1.0, [MX, 1.3, MZ - 0.2], 0.25, 4, 4.2, {fov: 50})]), 'leoroom', SLEO);
// 37. the quiet house (day): nobody covers it; he writes left-handed; the knocking stopped; no reflection at all
S(N47 - 0.05, drone([st(N47 - 0.05, [0, 1.2, 0], 0.6, 14, 5.6, {fov: 54}), st(T_NOBODY, [MX, 1.3, MZ + 0.4], 0.3, 6, 4.4, {fov: 52}), st(T_ASKS, [-1.6, 0.9, LR.d / 2 - 1.2], 2.6, 14, 3.4, {fov: 50}), st(N48, [MX, 1.3, MZ + 0.3], 0.1, 4, 4.6, {fov: 52}), st(N49 + 0.3, [MX, 1.2, MZ + 0.6], 0.55, 4, 4.4, {fov: 50}), st(T_NOTEVEN, [MX, 1.25, MZ + 0.5], 0.4, 3, 3.9, {fov: 50})]), 'leoroom', SLEO);
void [MIRC, LOOK_DOWN, LOOK_WRIST, Cloth, Glass, MayorHouse, LIE];

// ---------------------------------------------------------------- blends inside a place (no jump cuts)
SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
const CUTS = [T_IN, N07 - 0.05, N13 - 0.05, N16 - 0.05, T_SHED - 0.05, N39 - 0.05, N47 - 0.05, N44 - 0.05, N43 - 0.05, FB_END, ...FB.map((x) => x - 0.05), N37 - 0.05];
{
	const info = [...SHOT_INFO].sort((a, b) => a.t - b.t);
	const sm = (u: number) => u * u * (3 - 2 * u);
	const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
	for (let i = 1; i < SHOTS.length; i++) {
		const t0 = SHOTS[i].at as number;
		if (info[i - 1].pl !== info[i].pl || CUTS.some((x) => Math.abs(t0 - x) < 0.1)) continue;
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
/** black (lights out after scene 1, the end), flashback tint, the photo insets */
const DBG = false;
const DebugCam: React.FC<{t: number}> = ({t}) => {
	let i = 0;
	while (i < SHOTS.length - 1 && (SHOTS[i + 1].at as number) <= t) i++;
	const c = SHOTS[i].pose!(t);
	return <div style={{position: 'absolute', top: 300, left: 20, color: '#0f0', fontSize: 40, background: '#000'}}>{`shot ${i} at ${(SHOTS[i].at as number).toFixed(2)} ${SHOT_INFO.slice().sort((a, b) => a.t - b.t)[i].pl} t=${t.toFixed(2)} pos ${c.pos.map((v) => v.toFixed(1)).join(',')} look ${c.look.map((v) => v.toFixed(1)).join(',')}`}</div>;
};
const Inset: React.FC<{src: string; circle?: boolean; o: number}> = ({src, circle, o}) => (
	<div style={{position: 'absolute', top: 170, left: 190, width: 700, height: 547, opacity: o, transform: `rotate(-3deg) scale(${0.9 + 0.1 * o})`, boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
		<img src={src} style={{width: '100%', height: '100%'}} />
		{circle && <div style={{position: 'absolute', left: 404, top: 196, width: 150, height: 120, border: '10px solid #e02020', borderRadius: '50%'}} />}
	</div>
);
const Overlay: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	if (DBG) return <DebugCam t={t} />;
	const black = (t >= LE('n02') + 0.1 && t < N03 - 0.05) || t >= T_END_BLACK;
	if (black) return <AbsoluteFill style={{backgroundColor: '#000'}} />;
	const dip = Math.max(0, 1 - Math.abs(t - T_IN) / 0.22); // through the door: a quick dip to black
	const fb = (t >= FB[0] - 0.05 && t < FB_END) || (t >= N37 - 0.05 && t < T_SHED - 0.05);
	const flash = [...FB, FB_END, N37, T_SHED].some((x) => t >= x - 0.05 && t < x + 0.08);
	const io = (a: number, b: number) => Math.min(ramp(t, a, a + 0.25), 1 - ramp(t, b - 0.25, b));
	return (
		<>
			{dip > 0 && <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${dip})`}} />}
			{fb && <AbsoluteFill style={{backgroundColor: 'rgba(120,90,50,0.28)', boxShadow: 'inset 0 0 260px 80px rgba(0,0,0,0.85)'}} />}
			{flash && <AbsoluteFill style={{backgroundColor: 'rgba(255,255,255,0.55)'}} />}
			{t >= T_WIFE - 0.1 && t < T_STAND && <Inset src={photoURL('wife', 0)} o={io(T_WIFE - 0.1, T_STAND)} />}
			{t >= T_WATCH23 - 0.6 && t < N24 && <Inset src={photoURL('watch', 0)} circle o={io(T_WATCH23 - 0.6, N24)} />}
			{t >= T_SUMMER - 0.1 && t < T_SUMMER + 2.0 && <Inset src={photoURL('summer', 0)} o={io(T_SUMMER - 0.1, T_SUMMER + 2.0)} />}
			{t >= FB[3] && t < FB_END && <Inset src={photoURL('summer', 1)} o={1} />}
		</>
	);
};
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const GLBS = [
	'mh_frame', 'mh_house1', 'mh_house2', 'mh_house3', 'mh_house4', 'mh_house5', 'mh_house6', 'mh_ambulance', 'mh_sedan', 'mh_hatchback', 'mh_van',
	'cross_pein_hammer', 'fancy_picture_frame_01', 'standing_picture_frame_02', 'GothicCabinet_01', 'painted_wooden_cabinet', 'modern_ceiling_lamp_01', 'WoodenChair_01', 'hanging_picture_frame_03',
	'potted_plant_01', 'potted_plant_02', 'vintage_oil_lamp', 'hi_Carpet_1', 'hi_Carpet_Round', 'GothicBed_01', 'ClassicNightstand_01', 'alarm_clock_01', 'hi_Bookshelf', 'drawer_cabinet', 'metal_office_desk', 'desk_lamp_arm_01', 'hi_Door_1',
	'hi_Kitchen_Fridge', 'hi_Kitchen_Cabinet1', 'hi_Kitchen_Sink', 'electric_stove', 'hi_Kitchen_2Drawers', 'vintage_microwave', 'vintage_electric_kettle', 'dining_table', 'dining_chair_02', 'binder_notebook', 'stationery_supplies', 'jug_01', 'wall_clock',
	'Sofa_01', 'coffee_table_round_01', 'ArmChair_01', 'hi_Light_Floor1', 'SchoolDesk_01', 'SchoolChair_01', 'painted_wooden_shelves', 'mounted_fluorescent_lights', 'korean_fire_extinguisher_01', 'WetFloorSign_01', 'fire_alarm',
	'vintage_grandfather_clock_01', 'vintage_cabinet_01', 'Chandelier_01', 'street_lamp_02', 'shrub_01', 'fire_hydrant',
];
export const MirrorShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<GlbLoader ids={GLBS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#03040a'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Overlay />
						<Captions timings={CAPT as never} size={76} stroke={14} top="80%" highlight={false} />
					</AbsoluteFill>
				</RbxLoader>
			</GlbLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO};
