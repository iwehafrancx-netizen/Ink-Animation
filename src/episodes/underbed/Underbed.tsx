/**
 * "The Monster Under My Bed" (Dec 2026), the user's script. Vertical 1080x1920, 30 fps.
 * THE BOOK (Dec 18): voice from 0.0 s, fast narration, a new shot every ~1-1.5 s showing exactly what the words say,
 * slow push-ins, bright readable Roblox look, a cartoon monster, one-word captions, music under everything.
 */
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {GlbLoader, G} from '../scarecrow/Glb';
import {B, std, glow} from '../town1/Sets';
import TIM from '../../../public/underbed/timings.json';
import FILES from './facefiles.json';
import {ALL, Cast, d, drone, END, f, FPS, k, LE, LS, PI, Post, reg, S, SHOTS, st, WT, LIE, SIT, FLOOR, FOURS, HUNCH, LOOK_DOWN, SCARED, HUG_SELF, mouthAt, SH, ROOM_BOX, Place} from './core';
import {Corridor, HL, Lit, ROAD_HALF, SIDEWALK, Street} from '../mirror/Sets';
import {BED, BED_TOP, BedRoom, BR, DOOR, LIE_AT, MonArm, MonHead, MonO, Ring, UNDER, UnderMon} from './Sets';

export const UB_FPS = FPS;
export const UB_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const P = (o: Partial<Pose>) => o as Partial<Pose>;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const W = (id: string, w: string, from = 0) => WT(id, w, from);

// ---------------------------------------------------------------- times
const T = {
	n01: LS('n01'), monster: W('n01', 'monster'),
	n02: LS('n02'), growls: W('n02', 'growls'), pulls: W('n02', 'pulls'),
	n03: LS('n03'), never: W('n03', 'never'),
	n04: LS('n04'), looked4: W('n04', 'looked'),
	n05: LS('n05'), after: W('n05', 'night', 2),
	n06: LS('n06'), dad6: W('n06', 'dad'),
	n07: LS('n07'), hums: W('n07', 'hums'), know: W('n07', 'I', 2),
	n08: LS('n08'), but8: W('n08', 'but'), goes: W('n08', 'goes'), like8: W('n08', 'like'),
	n09: LS('n09'), something: W('n09', 'something'), cold: W('n09', 'it', 2), ring9: W('n09', 'and', 1),
	n10: LS('n10'),
	n11: LS('n11'), her: W('n11', 'her'), morning11: W('n11', 'morning'),
	n12: LS('n12'), brick12: W('n12', 'brick'),
	n13: LS('n13'), brick13: W('n13', 'brick'), hit: W('n13', 'i'), so13: W('n13', 'so'), and13: W('n13', 'and'),
	n14: LS('n14'),
	n15: LS('n15'), i15: W('n15', 'i'),
	n16: LS('n16'), growling: W('n16', 'growling'), scratching: W('n16', 'scratching'), something16: W('n16', 'something'),
	n17: LS('n17'), my17: W('n17', 'my'), like17: W('n17', 'like'),
	n18: LS('n18'), so18: W('n18', 'so'), i18: W('n18', 'looked'),
	n19: LS('n19'), scars: W('n19', 'scars'), and19: W('n19', 'and'),
	n20: LS('n20'), my20: W('n20', 'my'),
	n21: LS('n21'), d01: LS('d01'),
	n22: LS('n22'),
	n23: LS('n23'), he23: W('n23', 'he', 1), only23: W('n23', 'only'),
	n24: LS('n24'), every24: W('n24', 'every'),
	n25: LS('n25'),
	n26: LS('n26'), i26: W('n26', 'i', 1), but26: W('n26', 'but'),
	n27: LS('n27'), no27: W('n27', 'no'),
	n28: LS('n28'),
	n29: LS('n29'), she29: W('n29', 'she', 1),
	n30: LS('n30'), i30: W('n30', 'i', 1),
	n31: LS('n31'),
};
const FB0 = T.n23 - 0.05;
const FB1 = T.n24 - 0.05;
const NIGHT_GONE = T.n27 + 0.15; // the fighting stops: no more monster
const MORNING17: [number, number] = [T.n17 - 0.05, T.n18 - 0.05];
const MORNING28: [number, number] = [T.n28 - 0.05, T.n30 - 0.05];
const inW = (t: number, w: [number, number]) => t >= w[0] && t < w[1];
const FIGHT = (t: number) => (t >= T.n16 && t < T.n17 - 0.05) || (t >= T.n24 + 2.2 && t < T.n25) || (t >= T.n26 && t < T.n27);

// ---------------------------------------------------------------- cast
const LEO = {avatar: 'kai', fs: 'leo'};
const MOM = {avatar: 'mom', fs: 'mom'};
const BRICK = {avatar: 'red', fs: 'crowd', size: 1.12};
const TOBI = {avatar: 'milo', fs: 'max'};
const DAD = {avatar: 'dad', fs: 'crowd'};
const ALWAYS: [number, number][] = [[0, END + 1]];
const STAND_BY: V3 = [BED[0] + 1.25, 0, BED[2] + 0.55];
const KNEEL_AT: V3 = [BED[0] + 1.1, 0, BED[2] + 0.95];
const KY = Math.atan2(-0.75, -0.95);
const HANG = LIE({head: [d(10), d(40), 0], ra: [d(-20), 0, d(70)], re: [d(10), 0, 0]});
const LEO_DOOR: V3 = [BR.w / 2 - 1.3, 0, DOOR[2]];
const MOM_DOOR: V3 = [BR.w / 2 - 0.45, 0, DOOR[2]];
const CROSS: Partial<Pose> = {lh: [0.35, 0.95, -0.55], rh: [-0.35, 0.85, -0.6], hw: [1, 1, 0], head: [d(8), 0, 0]};
const GIVE: Partial<Pose> = {rh: [0.25, 0.6, -1.4], hw: [0, 1, 0], head: [d(-8), 0, 0]};

reg('leoroom', 'leo', {
	...LEO, start: LIE_AT, yaw0: 0, vis: ALWAYS,
	posFn: (t) => {
		if (t >= T.so18 - 0.1 && t < T.i18 - 0.05) return [BED[0] + 0.62, BED_TOP - 0.05, BED[2] + 0.2];
		if (t >= T.i18 - 0.05 && t < T.n23) return KNEEL_AT;
		if (inW(t, MORNING17)) return [BED[0] + 0.62, BED_TOP - 0.05, BED[2] + 0.2];
		if (t >= T.n29 - 0.05 && t < T.n30 - 0.05) return LEO_DOOR;
		return LIE_AT;
	},
	yawFn: (t) => {
		if (t >= T.so18 - 0.1 && t < T.i18 - 0.05) return PI / 2;
		if (t >= T.i18 - 0.05 && t < T.n23) return KY;
		if (inW(t, MORNING17)) return PI / 2;
		if (t >= T.n29 - 0.05 && t < T.n30 - 0.05) return PI / 2;
		return 0;
	},
	keys: [
		k(0, LIE({head: [d(10), d(20), 0]})),
		k(T.n09 - 0.1, HANG),
		k(T.n10 - 0.1, LIE({head: [d(10), d(20), 0]})),
		k(T.n16 - 0.1, LIE({head: [d(10), d(40), 0], la: [d(60), 0, d(30)], ra: [d(60), 0, d(-30)]})),
		k(MORNING17[0], SIT({la: [d(55), 0, d(25)], le: [d(90), 0, 0], ra: [d(55), 0, d(-25)], re: [d(90), 0, 0], head: [d(-14), 0, 0]})),
		k(MORNING17[1], LIE({head: [d(10), d(40), 0]})),
		k(T.so18 - 0.1, SIT({la: [d(20), 0, d(-30)], ra: [d(20), 0, d(30)], head: [d(-30), 0, 0], torso: [d(-12), 0, 0]})),
		k(T.i18 - 0.05, FOURS),
		k(T.n22 - 0.05, P({head: [d(8), 0, 0]})),
		k(T.n23, LIE({head: [d(10), d(20), 0]})),
		k(T.n26 - 0.1, LIE({head: [d(14), d(50), 0]})),
		k(T.n29 - 0.05, P({...GIVE})),
		k(T.n30 - 0.05, LIE({head: [d(10), d(10), 0]})),
	],
	faces: [
		f(0, 'sleep'), f(T.n03, 'neutral'), f(T.n06, 'neutral'), f(T.dad6, 'sad'), f(T.n07, 'neutral'), f(T.know, 'sleep'),
		f(T.n09, 'neutral'), f(T.something, 'shock'), f(T.n10, 'neutral'),
		f(T.n16, 'terror'), f(T.n17, 'worried'), f(T.n18, 'worried'), f(T.i18, 'terror'), f(T.n19, 'shock'), f(T.n20, 'shock'),
		f(T.n22, 'teary'), f(T.n23, 'neutral'), f(T.n26, 'terror'), f(T.n27, 'worried'), f(T.n29, 'sad'), f(T.n30, 'teary'),
	],
});
reg('leoroom', 'mom', {
	...MOM, start: MOM_DOOR, yaw0: -PI / 2, vis: [[T.n08 - 0.05, T.n09 - 0.05], [T.n20 - 0.05, T.n21 - 0.05], [T.n29 - 0.05, T.n30 - 0.05]],
	keys: [k(0, P({ra: [d(40), 0, d(10)], head: [d(-4), 0, 0]})), k(T.n20 - 0.05, P({rh: [0.25, 0.75, -0.9], hw: [0, 1, 0], head: [d(-20), 0, 0]})), k(T.n29 - 0.05, P({lh: [-0.1, 0.65, -1.2], hw: [1, 0, 0], head: [d(-14), 0, 0]}))],
	faces: [f(0, 'smile'), f(T.n20, 'neutral'), f(T.n29, 'worried'), f(T.she29, 'teary')],
	rHand: (t) => (t >= T.n20 - 0.05 && t < T.n21 ? <Ring p={[0, -0.55, -0.1]} s={1.6} r={[0, 0, 0]} /> : undefined),
	lHand: (t) => (t >= T.n29 + 0.6 && t < T.n30 ? <Ring p={[0, -0.6, -0.2]} s={1.6} /> : undefined),
});
// little Leo + Dad (flashback, the night Dad left)
reg('fb', 'leo', {...LEO, size: 0.78, start: LIE_AT, yaw0: 0, vis: ALWAYS, keys: [k(0, LIE({head: [d(10), d(40), 0]}))], faces: [f(0, 'neutral'), f(T.only23, 'sad')]});
reg('fb', 'dad', {
	...DAD, start: [BED[0] + 1.05, 0, BED[2] + 0.1], yaw0: -PI / 2, vis: [[0, T.only23 - 0.05]],
	keys: [k(0, P({...HUNCH, waist: [d(-30), 0, 0], ra: [d(60), 0, d(10)], re: [d(40), 0, 0], head: [d(10), 0, 0]}))],
	faces: [f(0, 'sad'), f(T.he23, 'smile')],
});
// Brick's cousin (looks once)
reg('cousin', 'kid', {
	avatar: 'jax', fs: 'crowd', start: LIE_AT, yaw0: 0, vis: [[0, T.n05 - 0.05]],
	yawFn: (t) => (t >= T.n04 ? PI / 2 : 0),
	posFn: (t) => (t >= T.n04 ? [BED[0] + 0.62, BED_TOP - 0.05, BED[2] + 0.2] : LIE_AT),
	keys: [k(0, LIE({head: [d(10), d(20), 0]})), k(T.n04 - 0.05, SIT({waist: [d(-45), 0, 0], head: [d(-40), 0, 0], la: [d(20), 0, d(-30)], ra: [d(20), 0, d(30)]}))],
	faces: [f(0, 'sleep'), f(T.n04, 'sus'), f(T.looked4, 'shock')],
});
// Tobi's little sister
reg('sis', 'kid', {avatar: 'lily', fs: 'girl', size: 0.8, start: LIE_AT, yaw0: 0, vis: [[0, T.morning11 - 0.05]], keys: [k(0, LIE({head: [d(10), d(30), 0]}))], faces: [f(0, 'sleep')]});
// Brick at home: leans over and looks
reg('brick', 'brick', {
	...BRICK, start: [BED[0] + 0.62, BED_TOP - 0.05, BED[2] + 0.2], yaw0: PI / 2, vis: [[0, T.n15 - 0.05]],
	keys: [k(0, SIT({waist: [d(-50), 0, 0], head: [d(-45), 0, 0], la: [d(20), 0, d(-30)], ra: [d(20), 0, d(30)]}))],
	faces: [f(0, 'sus'), f(T.n14 + 0.5, 'shock')],
});
reg('brick', 'leo', {...LEO, start: [BR.w / 2 - 0.9, 0, DOOR[2]], yaw0: -PI / 2 - 0.4, vis: [[T.n15 - 0.05, END]], keys: [k(0, P({head: [d(-10), 0, 0]}))], faces: [f(0, 'worried'), f(T.i15, 'sad')]});
// school hall
const HZ = 0.6;
reg('hall', 'brick', {
	...BRICK, start: [0.9, 0, HZ], yaw0: -PI / 2, vis: ALWAYS,
	keys: [k(0, P(CROSS)), k(T.brick13 - 0.05, P({...HUNCH, waist: [d(-20), 0, 0], la: [d(95), 0, d(8)], le: [d(5), 0, 0], ra: [d(95), 0, d(-8)], re: [d(5), 0, 0]})), k(T.so13 - 0.05, P(CROSS)), k(T.and13 - 0.05, P({...CROSS, head: [d(-6), d(10), 0]}))],
	faces: [f(0, 'sus'), f(T.n12, 'sus'), f(T.brick12, 'laugh'), f(T.n13, 'sus'), f(T.so13, 'sus'), f(T.and13, 'worried')],
	yawFn: (t) => (t >= T.n04 - 0.05 && t < T.n05 ? 0.3 : undefined),
	talk: ['n12'],
});
reg('hall', 'leo', {
	...LEO, start: [-0.4, 0, HZ], yaw0: PI / 2, vis: [[T.n13 - 0.05, T.n14]],
	posFn: (t) => (t >= T.hit - 0.15 && t < T.so13 - 0.05 ? [-1.1, 0, HZ] : undefined),
	keys: [k(0, P({head: [d(4), 0, 0]})), k(T.brick13 + 0.25, P({torso: [d(-20), 0, 0], la: [d(-40), 0, d(-30)], ra: [d(-40), 0, d(30)]})), k(T.hit - 0.15, FLOOR({torso: [d(-30), 0, 0], la: [d(-30), 0, d(-20)], ra: [d(-30), 0, d(20)]})), k(T.so13 - 0.05, P({ra: [d(70), 0, 0], re: [d(20), 0, 0], head: [d(6), 0, 0]}))],
	faces: [f(0, 'neutral'), f(T.brick13, 'shock'), f(T.hit, 'teary'), f(T.so13, 'sus')],
});
reg('hall', 'tobi', {...TOBI, start: [-3.2, 0, -HL.d / 2 + 0.85], yaw0: 0.2, vis: [[T.n11 - 0.05, T.n12]], keys: [k(0, P({...SCARED, head: [d(-10), 0, 0]}))], faces: [f(0, 'worried'), f(T.her, 'teary')]});
const WHISP = [
	{id: 'a', av: 'theo', p: [-1.2, 0, -0.8], y: 0.9, h: 'L'}, {id: 'b', av: 'nora', p: [-0.5, 0, -0.6], y: -0.9, h: 'R'},
	{id: 'c', av: 'dex', p: [1.6, 0, -1.2], y: -1.0, h: 'L'}, {id: 'e', av: 'mia', p: [0.9, 0, -1.4], y: 1.0, h: 'R'},
	{id: 'g', av: 'ben', p: [-2.6, 0, 0.9], y: 0.6, h: 'L'}, {id: 'h', av: 'zoe', p: [-2.0, 0, 1.3], y: -2.4, h: 'R'},
] as const;
WHISP.forEach((w, i) =>
	reg('hall', w.id, {
		avatar: w.av, fs: w.av === 'nora' || w.av === 'mia' || w.av === 'zoe' ? 'girl' : 'crowd', start: w.p as unknown as V3, yaw0: w.y, vis: [[T.n10 - 0.05, T.n11 - 0.05]],
		keys: [k(0, P(w.h === 'L' ? {rh: [0.35, 1.2, -0.75], hw: [0, 1, 0], head: [d(-6), d(14), d(-8)], torso: [d(-10), d(6), 0]} : {head: [d(-4), d(-10), 0]}))],
		faces: [f(0, i % 2 ? 'worried' : 'sus')],
	}),
);
// town square: the Mayor at a podium, the town listening
reg('street', 'mayor', {avatar: 'mayor', fs: 'crowd', start: [2.5, 0.35, -ROAD_HALF - 0.2], yaw0: 0, vis: ALWAYS, keys: [k(0, P({ra: [d(80), 0, d(-10)], re: [d(30), 0, 0]})), k(T.n12 + 0.6, P({la: [d(80), 0, d(10)], le: [d(30), 0, 0]}))], faces: [f(0, 'worried')], talk: ['n12']});
const TOWN = ['theo', 'nora', 'dex', 'mia', 'ben', 'gary', 'rosa', 'doug', 'tess', 'remy', 'skye', 'grandma'];
TOWN.forEach((av, i) => reg('street', `c${i}`, {avatar: av, fs: ['nora', 'mia', 'tess', 'skye', 'rosa', 'grandma'].includes(av) ? 'girl' : 'crowd', start: [-3.3 + (i % 6) * 1.3 + (Math.floor(i / 6) % 2) * 0.6, 0, -ROAD_HALF + 2.4 + Math.floor(i / 6) * 1.2], yaw0: PI + (i % 3 - 1) * 0.15, vis: ALWAYS, keys: [k(0, P({head: [d(6), 0, 0]}))], faces: [f(0, i % 3 ? 'worried' : 'sus')]}));

// ---------------------------------------------------------------- scenes
const ROOMS: Record<'leoroom' | 'cousin' | 'sis' | 'brick' | 'fb', {wall: string; wall2: string; floor: string; bed: string; blanket: string}> = {
	leoroom: {wall: '#6a86c8', wall2: '#6280c0', floor: '#9a6a40', bed: '#4a5a8a', blanket: '#3a8ad8'},
	fb: {wall: '#6a86c8', wall2: '#6280c0', floor: '#9a6a40', bed: '#4a5a8a', blanket: '#f2c040'},
	cousin: {wall: '#5aa06a', wall2: '#529862', floor: '#8a5a36', bed: '#6a4a2a', blanket: '#e05a3a'},
	sis: {wall: '#d88ab8', wall2: '#d082b0', floor: '#b08060', bed: '#f0f0f0', blanket: '#a060d0'},
	brick: {wall: '#c0503a', wall2: '#b84a34', floor: '#6a4228', bed: '#2a2a2a', blanket: '#3a3a3a'},
};
const monAt = (t: number): MonO | null => {
	if (t >= NIGHT_GONE) return null;
	if (inW(t, MORNING17)) return null;
	const fight = FIGHT(t);
	if (t >= T.goes && t < T.n09 - 0.1) return {eyes: 'red', dim: 0.15, fur: '#1c1424'};
	if (t >= T.my17 && t < T.n18) return {eyes: 'sad', dim: 0.45};
	if (t >= T.n19) return {eyes: fight ? 'glow' : 'sad', scars: true, mouth: t >= T.d01 && t < LE('d01') ? mouthAt(t) : 0, dim: 1};
	return {eyes: 'red', mouth: fight ? 0.9 : 0.45 + 0.2 * Math.sin(t * 2.2), fur: '#1c1424'};
};
/** extra monsters in the fight: red eyes in the dark */
const Fighters: React.FC<{t: number}> = ({t}) => (
	<>
		{[[0.4, 0.3, -0.9], [0.5, 0.18, 0.95], [-0.2, 0.25, 0.7]].map((q, i) => {
			const on = Math.sin(t * (9 + i * 3) + i) > -0.2;
			return on ? <MonHead key={i} p={[UNDER[0] + q[0], q[1], UNDER[2] + q[2]]} yaw={PI / 2 + (i - 1) * 0.6} s={0.3} o={{eyes: 'red', mouth: 0.9, fur: '#1a1420'}} /> : null;
		})}
	</>
);
const Room: React.FC<{pl: 'leoroom' | 'cousin' | 'sis' | 'brick' | 'fb'; t: number; night: boolean; mon?: MonO | null; empty?: boolean; door?: number; marks?: boolean; shake?: number; extra?: React.ReactNode; warm?: number}> = ({pl, t, night, mon, empty, door = 0, marks, shake = 0, extra, warm = 0}) => {
	const c = ROOMS[pl];
	return (
		<>
			<Lit bg="#05060c" />
			{night ? (
				<>
					<hemisphereLight args={['#8a9ae8', '#3a2a40', 0.95]} />
					<ambientLight intensity={0.3} color="#9aa8f0" />
					<pointLight position={[-BR.w / 2 + 0.6, 1.8, 1.0]} intensity={4} color="#8aa0ff" distance={8} decay={1.3} />
					<pointLight position={[BED[0] + 1.05, 1.0, -BR.d / 2 + 0.7]} intensity={2.2} color="#ffcf9a" distance={5} decay={1.5} />
					{door > 0 && <pointLight position={[BR.w / 2 + 0.5, 2.0, DOOR[2]]} intensity={14 * door} color="#ffd8a0" distance={8} decay={1.3} />}
					{mon && mon.eyes !== 'off' && <pointLight position={[UNDER[0] + 0.7, 0.25, UNDER[2]]} intensity={(mon.eyes === 'red' ? 1.1 : 1.6) * (mon.dim ?? 1) + warm * 2.5} color={warm ? '#ffc070' : mon.eyes === 'red' ? '#ff2418' : '#ffd84a'} distance={2.6} decay={1.5} />}
				</>
			) : (
				<>
					<hemisphereLight args={['#ffffff', '#9a8a70', 1.15]} />
					<directionalLight position={[-6, 5, 3]} intensity={2.2} color="#fff0d0" castShadow />
					<pointLight position={[0, BR.h - 0.5, 0]} intensity={3} color="#fff1dc" distance={10} decay={1.3} />
				</>
			)}
			<BedRoom id={pl} {...c} night={night} empty={empty} door={door} marks={marks} shake={shake} />
			{mon && <UnderMon p={UNDER} o={mon} arms={!!mon.scars} ring={!!mon.scars} />}
			<Cast pl={pl} t={t} night={night} />
			{extra}
			<Post night={night} sat={0.22} />
		</>
	);
};
const LeoScene = (t: number) => {
	const morning = inW(t, MORNING17) || inW(t, MORNING28);
	const night = !morning;
	const door = (t >= T.n08 - 0.05 && t < T.n09) || (t >= T.n20 - 0.05 && t < T.n21) || (t >= T.n29 - 0.05 && t < T.n30) ? 1 : 0;
	const fight = FIGHT(t) && t < T.n17;
	const fight2 = t >= T.n26 && t < T.n27;
	const shake = fight || fight2 ? 1 : 0;
	// the claw pulls the blanket up (scene 2), holds Leo's hand (scene 6)
	const pull = t >= T.pulls - 0.1 && t < T.n03 ? ramp(t, T.pulls, T.pulls + 1.0) : -1;
	const held = t >= T.something - 0.1 && t < T.n10 ? 1 : 0;
	const extra = (
		<>
			{pull >= 0 && (
				<group position={[BED[0] + 0.5, 0.15 + pull * 0.45, BED[2] + 0.2]} rotation={[-PI / 2 + 0.4 - pull * 0.3, PI / 2, 0]}>
					<MonArm p={[0, 0, 0]} len={0.55 + pull * 0.2} curl={0.5} />
				</group>
			)}
			{held > 0 && (
				<group position={[BED[0] + 0.52, 0.18, BED[2] - 0.05]} rotation={[-0.9, PI / 2, 0]}>
					<MonArm p={[0, 0, 0]} len={0.42} curl={0.9} ring />
				</group>
			)}
			{(fight || fight2) && <Fighters t={t} />}
			{inW(t, MORNING28) && <Ring p={[BED[0] + 0.75, 0.03, BED[2] + 0.45]} s={2.2} />}
			{t >= T.n26 - 0.1 && t < T.n27 + 0.5 && t < T.no27 && <B p={[LIE_AT[0], BED_TOP + 0.3, LIE_AT[2] - 0.55]} s={[0.9, 0.3, 0.5]} m={std('#3a8ad8', 0.9)} round={0.12} />}
		</>
	);
	return <Room pl="leoroom" t={t} night={night} mon={night ? monAt(t) : null} door={door} marks={inW(t, MORNING17)} shake={shake ? t : 0} extra={extra} warm={t >= T.n07 && t < T.n08 ? 1 : 0} />;
};
const FbScene = (t: number) => <Room pl="fb" t={t} night mon={t >= T.only23 ? {eyes: 'sad'} : null} />;
const CousinScene = (t: number) => <Room pl="cousin" t={t} night={t < T.after || t < T.n05 + 9} mon={t < T.n05 ? {eyes: 'red', mouth: 0.5, fur: '#1c1424'} : null} empty={t >= T.n05} />;
const SisScene = (t: number) => <Room pl="sis" t={t} night={t < T.morning11 - 0.05} mon={t < T.her ? {eyes: 'red', mouth: 0.5, fur: '#1c1424'} : null} empty={t >= T.morning11 - 0.05} />;
const BrickScene = (t: number) => <Room pl="brick" t={t} night mon={t < T.n15 ? {eyes: 'red', mouth: 0.8, fur: '#1c1424'} : null} empty={t >= T.n15} door={t >= T.n15 ? 1 : 0} />;
const HallScene = (t: number) => (
	<>
		<Lit bg="#d8e4f0" />
		<hemisphereLight args={['#ffffff', '#9a9080', 1.2]} />
		<pointLight position={[-4, HL.h - 0.4, 0]} intensity={8} color="#ffffff" distance={14} decay={1.2} />
		<pointLight position={[3, HL.h - 0.4, 0]} intensity={8} color="#ffffff" distance={14} decay={1.2} />
		<Corridor />
		<Cast pl="hall" t={t} />
		<Post sat={0.22} />
	</>
);
const StreetScene = (t: number) => {
	const night = t >= T.n24 - 0.1;
	return (
		<>
			<Lit bg={night ? '#0a1030' : '#8ac8f0'} />
			{night ? (
				<>
					<hemisphereLight args={['#6a7ad8', '#1a1a2a', 0.7]} />
					<directionalLight position={[10, 20, 5]} intensity={0.5} color="#8aa0ff" />
				</>
			) : (
				<>
					<hemisphereLight args={['#ffffff', '#7a8a5a', 1.2]} />
					<directionalLight position={[10, 20, 8]} intensity={2.6} color="#fff2dc" castShadow />
				</>
			)}
			<Street night={night} t={t} />
			{!night && (
				<>
					<B p={[2.5, 0.17, -ROAD_HALF - 0.2]} s={[2.4, 0.34, 1.6]} m={std('#8a6a4a', 0.8)} />
					<B p={[2.5, 0.85, -ROAD_HALF + 0.35]} s={[0.7, 1.0, 0.4]} m={std('#3a5a9a', 0.6)} />
					<Cast pl="street" t={t} />
				</>
			)}
			{night &&
				[-34, -21, -9, 3, 14, 25, -33, -21, -10, 3, 16, 28].map((x, i) => {
					const side = i < 6 ? -1 : 1;
					return [-0.12, 0.12].map((dx) => (
						<mesh key={`${i}${dx}`} position={[x + dx + 0.8, 1.0, side * (ROAD_HALF + SIDEWALK + 3.2)]} material={glow([3, 0.3, 0.2])}>
							<sphereGeometry args={[0.07, 10, 8]} />
						</mesh>
					));
				})}
			<Post night={night} sat={0.22} />
		</>
	);
};
const SC: Record<Place, (t: number) => React.ReactNode> = {leoroom: LeoScene, fb: FbScene, cousin: CousinScene, sis: SisScene, brick: BrickScene, hall: HallScene, street: StreetScene};

// ---------------------------------------------------------------- shots: one per beat, slow push-in
type Sh = [number, Place, V3, number, number, number, number?, number?];
/** [time, place, target, yaw, pitch, dist, fov, push] */
const LIEH: V3 = [LIE_AT[0], BED_TOP + 0.35, LIE_AT[2] - 0.6];
const GAP: V3 = [UNDER[0] + 0.5, 0.2, UNDER[2]];
const BEDW: V3 = [BED[0] + 0.3, 0.6, BED[2] + 0.2];
const KNEEH: V3 = [KNEEL_AT[0], 0.75, KNEEL_AT[2]];
const SHL: Sh[] = [
	// n01-n03: the world, the rule
	[0, 'leoroom', [BED[0] + 0.8, 0.7, BED[2] + 0.3], 1.0, 14, 4.6, 55, 0.8],
	[T.monster - 0.05, 'leoroom', GAP, PI / 2, 4, 1.6, 50],
	[T.n02 - 0.05, 'cousin', BEDW, 0.9, 16, 3.6, 52],
	[T.growls - 0.05, 'sis', GAP, PI / 2 - 0.2, 6, 1.4, 50],
	[T.pulls - 0.1, 'leoroom', [BED[0] + 0.35, 0.65, BED[2] + 0.1], 1.1, 18, 2.0, 50],
	[T.n03 - 0.05, 'leoroom', LIEH, 0.6, 22, 2.2, 50],
	[T.never - 0.05, 'leoroom', GAP, PI / 2 + 0.15, 3, 1.3, 50, 0.75],
	// n04-n05: Brick's cousin
	[T.n04 - 0.05, 'hall', [0.9, 1.2, HZ], 0.3, 6, 3.0, 50],
	[T.looked4 - 0.05, 'cousin', [BED[0] + 0.7, 0.7, BED[2] + 0.2], 1.2, 10, 2.6, 50],
	[T.n05 - 0.05, 'cousin', GAP, PI / 2, 5, 1.6, 50],
	[T.after - 0.05, 'cousin', BEDW, 0.8, 22, 3.4, 52],
	// n06-n08: Leo, the humming, Mom
	[T.n06 - 0.05, 'leoroom', LIEH, 0.3, 50, 1.9, 50],
	[T.dad6 - 0.1, 'leoroom', LIEH, 1.0, 20, 1.6, 45],
	[T.n07 - 0.05, 'leoroom', GAP, PI / 2 - 0.3, 6, 1.7, 50],
	[T.know - 0.05, 'leoroom', LIEH, 0.7, 24, 1.8, 48],
	[T.n08 - 0.05, 'leoroom', [MOM_DOOR[0], 1.4, MOM_DOOR[2]], -PI / 2 - 0.4, 6, 3.0, 50],
	[T.goes - 0.05, 'leoroom', GAP, PI / 2, 4, 1.4, 50],
	[T.like8 - 0.05, 'leoroom', [BED[0] + 0.6, 0.5, BED[2]], 1.3, 10, 2.4, 50],
	// n09: the hand, the ring
	[T.n09 - 0.05, 'leoroom', [BED[0] + 0.6, 0.45, BED[2] - 0.1], 1.4, 6, 1.6, 48],
	[T.something - 0.05, 'leoroom', [BED[0] + 0.6, 0.3, BED[2] - 0.05], PI / 2 - 0.1, 10, 1.1, 45],
	[T.ring9 - 0.05, 'leoroom', [BED[0] + 0.85, 0.32, BED[2] - 0.05], PI / 2 + 0.3, 12, 0.6, 40, 0.85],
	// n10-n12: kids disappear
	[T.n10 - 0.05, 'hall', [-0.6, 1.1, -0.3], 0.1, 10, 5.0, 55],
	[T.n11 - 0.05, 'hall', [-3.2, 1.2, -HL.d / 2 + 0.85], 0.25, 6, 2.4, 50],
	[T.her - 0.05, 'sis', GAP, PI / 2, 5, 1.5, 50],
	[T.morning11 - 0.05, 'sis', BEDW, 0.9, 20, 3.4, 52],
	[T.n12 - 0.05, 'street', [2.5, 1.4, -ROAD_HALF], 0.3, 22, 6.0, 50],
	[T.brick12 - 0.05, 'hall', [0.9, 1.2, HZ], -PI / 2 + 0.4, 6, 2.6, 50],
	// n13-n15: Brick shoves Leo; Brick looks
	[T.n13 - 0.05, 'hall', [0.25, 1.0, HZ], 0.05, 6, 3.8, 52],
	[T.hit - 0.05, 'hall', [-1.0, 0.5, HZ], 0.5, 25, 2.4, 50],
	[T.so13 - 0.05, 'hall', [-0.4, 1.3, HZ], PI / 2 - 0.5, 6, 2.0, 48],
	[T.and13 - 0.05, 'hall', [0.9, 1.35, HZ], -PI / 2 + 0.5, 6, 2.0, 48],
	[T.n14 - 0.05, 'brick', [BED[0] + 0.7, 0.75, BED[2] + 0.2], 1.25, 10, 2.8, 50],
	[T.n15 - 0.05, 'brick', [BED[0] + 1.6, 0.9, BED[2] + 0.8], -0.6, 12, 4.6, 55],
	[T.i15 - 0.05, 'brick', [BR.w / 2 - 0.9, 1.35, DOOR[2]], -PI / 2 + 0.2, 4, 1.9, 48],
	// n16-n17: the noises change; morning claw marks
	[T.n16 - 0.05, 'leoroom', [BED[0] + 0.4, 0.6, BED[2]], 0.9, 16, 3.4, 55],
	[T.growling - 0.05, 'leoroom', GAP, PI / 2, 4, 1.5, 52],
	[T.something16 - 0.05, 'leoroom', LIEH, 0.8, 22, 1.8, 50],
	[T.n17 - 0.05, 'leoroom', [BED[0] + 1.3, 0.05, BED[2] + 0.2], 0.4, 55, 1.6, 50],
	[T.my17 - 0.05, 'leoroom', [BED[0] + 0.62, 0.95, BED[2] + 0.2], PI / 2, 8, 2.2, 50],
	// n18-n20: Leo looks: the hurt monster, the ring
	[T.n18 - 0.05, 'leoroom', LIEH, 0.9, 18, 1.7, 48],
	[T.so18 - 0.1, 'leoroom', [BED[0] + 0.62, 0.9, BED[2] + 0.2], PI / 2 - 0.2, 6, 2.2, 50],
	[T.i18 - 0.05, 'leoroom', KNEEH, KY - 1.1, 12, 2.2, 50],
	[T.n19 - 0.05, 'leoroom', [UNDER[0] + 0.3, 0.25, UNDER[2]], PI / 2 + 0.3, 8, 2.3, 55],
	[T.scars - 0.05, 'leoroom', [UNDER[0] + 0.4, 0.22, UNDER[2]], PI / 2 - 0.2, 5, 1.5, 45],
	[T.and19 - 0.05, 'leoroom', [UNDER[0] + 0.7, 0.08, UNDER[2] - 0.28], PI / 2 - 0.3, 20, 0.9, 40, 0.85],
	[T.n20 - 0.05, 'leoroom', [MOM_DOOR[0] - 0.5, 1.05, MOM_DOOR[2]], -PI / 2 + 0.5, 10, 1.5, 45],
	// n21-n22: it speaks
	[T.n21 - 0.05, 'leoroom', [UNDER[0] + 0.45, 0.25, UNDER[2]], PI / 2, 4, 1.5, 45],
	[T.n22 - 0.05, 'leoroom', [KNEEL_AT[0], 1.45, KNEEL_AT[2]], KY, 4, 1.5, 45],
	// n23: flashback
	[FB0, 'fb', [BED[0] + 0.6, 0.8, BED[2]], 0.9, 12, 2.8, 50],
	[T.he23 - 0.05, 'fb', [BED[0] + 1.05, 1.3, BED[2] + 0.1], -PI / 2 + 0.9, 4, 1.8, 48],
	[T.only23 - 0.05, 'fb', [BED[0] + 0.75, 0.35, BED[2] + 0.1], 0.25, 12, 2.2, 50],
	// n24-n25: the town, the fight, he can't stay
	[FB1, 'street', [0, 2, 0], 0.15, 30, 26, 55, 0.85],
	[T.every24 - 0.05, 'leoroom', GAP, PI / 2 + 0.2, 5, 1.6, 52],
	[T.n25 - 0.05, 'leoroom', [UNDER[0] + 0.4, 0.4, UNDER[2] + 0.3], 0.75, 16, 2.6, 50],
	// n26-n27: the worst fight, then silence
	[T.n26 - 0.05, 'leoroom', [BED[0] + 0.3, 0.7, BED[2]], 0.8, 18, 3.0, 55],
	[T.but26 - 0.05, 'leoroom', LIEH, 0.7, 24, 1.6, 48],
	[T.n27 - 0.05, 'leoroom', [BED[0] + 0.2, 0.75, BED[2] - 0.3], 0.9, 20, 2.4, 50],
	[T.no27 - 0.05, 'leoroom', GAP, PI / 2, 3, 1.4, 50],
	// n28-n31: the ring, Mom, alone
	[T.n28 - 0.05, 'leoroom', [BED[0] + 0.75, 0.05, BED[2] + 0.45], 0.6, 45, 0.9, 45],
	[T.n29 - 0.05, 'leoroom', [(LEO_DOOR[0] + MOM_DOOR[0]) / 2, 1.1, DOOR[2]], 0.2, 6, 2.8, 50],
	[T.she29 - 0.05, 'leoroom', [MOM_DOOR[0], 1.45, MOM_DOOR[2]], -PI / 2 + 0.95, 4, 1.7, 45],
	[T.n30 - 0.05, 'leoroom', LIEH, 0.4, 45, 1.9, 50],
	[T.i30 - 0.05, 'leoroom', LIEH, 1.0, 18, 1.5, 45],
	[T.n31 - 0.05, 'leoroom', GAP, PI / 2, 3, 1.8, 50, 0.6],
];
SHL.sort((a, b) => a[0] - b[0]);
for (let i = SHL.length - 2; i >= 0; i--) if (SHL[i + 1][0] - SHL[i][0] < 0.25) SHL.splice(i, 1);
const SHAKE = (t0: number) => FIGHT(t0 + 0.05);
SHL.forEach((s, i) => {
	const [t0, pl, tg, yaw, pitch, dist, fov = 50, push = 0.88] = s;
	const t1 = (SHL[i + 1]?.[0] ?? END) + 0.5;
	const cam = drone([st(t0, tg, yaw, pitch, dist, {fov}), st(t1, tg, yaw + 0.05, pitch, dist * push, {fov})]);
	S(t0, SHAKE(t0) ? SH(cam, 0.035, t0, t1) : cam, pl, SC[pl]);
});
ROOM_BOX.leoroom = [[-BR.w / 2 + 0.15, 0.08, -BR.d / 2 + 0.15], [BR.w / 2 - 0.15, BR.h - 0.15, BR.d / 2 - 0.15]];
for (const pl of ['cousin', 'sis', 'brick', 'fb'] as Place[]) ROOM_BOX[pl] = ROOM_BOX.leoroom;
ROOM_BOX.hall = [[-HL.w / 2 + 0.2, 0.1, -HL.d / 2 + 0.6], [HL.w / 2 - 0.2, HL.h - 0.2, HL.d / 2 - 0.6]];
export const CUTS = SHL.map((s) => s[0]);

// ---------------------------------------------------------------- overlay: whip, flashback tint, fight flashes, end
const WORDS = (TIM as {lines: {words: {text: string; start: number; end: number}[]}[]}).lines.flatMap((l) => l.words);
const OneWord: React.FC<{t: number}> = ({t}) => {
	let w = null as null | {text: string; start: number};
	for (const x of WORDS) if (t >= x.start - 0.02) w = x;
	const last = WORDS[WORDS.length - 1];
	if (!w || t > last.end + 0.4) return null;
	const age = t - w.start;
	const sc = 0.86 + 0.14 * Math.min(1, age / 0.08);
	const txt = w.text.replace(/[.,!?;:"]+/g, '');
	return (
		<div style={{position: 'absolute', top: '76%', left: 0, right: 0, textAlign: 'center', transform: `translateY(-50%) scale(${sc})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 92, color: '#fff', WebkitTextStroke: '16px #111', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.4)'}}>
			{txt}
		</div>
	);
};
const Overlay: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const lastCut = CUTS.filter((c) => c <= t + 1e-6).pop() ?? 0;
	const sinceCut = t - lastCut;
	const whip = sinceCut < 0.1 && [0, T.n04, T.n10, T.n12, T.n16, FB0, FB1, T.n28].some((c) => Math.abs(c - lastCut) < 0.2) ? 1 - sinceCut / 0.1 : 0;
	const fb = t >= FB0 && t < FB1;
	const flash = FIGHT(t) && Math.sin(t * 23) > 0.86;
	const endFade = ramp(t, END - 1.1, END - 0.3);
	return (
		<>
			{whip > 0 && <AbsoluteFill style={{backdropFilter: `blur(${18 * whip}px)`, backgroundColor: `rgba(255,255,255,${0.12 * whip})`}} />}
			{fb && <AbsoluteFill style={{backgroundColor: 'rgba(140,100,50,0.3)', boxShadow: 'inset 0 0 260px 80px rgba(40,20,0,0.75)'}} />}
			{flash && <AbsoluteFill style={{backgroundColor: 'rgba(220,30,30,0.22)'}} />}
			<OneWord t={t} />
			{endFade > 0 && <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${endFade})`}} />}
		</>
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
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const GLBS = [
	'GothicBed_01', 'ClassicNightstand_01', 'alarm_clock_01', 'hi_Carpet_1', 'hi_Bookshelf', 'drawer_cabinet', 'fancy_picture_frame_01', 'hi_Door_1', 'modern_ceiling_lamp_01',
	'mounted_fluorescent_lights', 'korean_fire_extinguisher_01', 'WetFloorSign_01', 'fire_alarm',
	'mh_house1', 'mh_house2', 'mh_house3', 'mh_house4', 'mh_house5', 'mh_house6', 'mh_sedan', 'mh_hatchback', 'mh_van', 'street_lamp_02', 'shrub_01', 'fire_hydrant',
];
export const UnderbedShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<GlbLoader ids={GLBS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#03040a'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Overlay />
					</AbsoluteFill>
				</RbxLoader>
			</GlbLoader>
		</ClipGate>
	</InkFrame>
);
void G;
void HUG_SELF;
void LOOK_DOWN;
