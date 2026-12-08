/**
 * "IShowSpeed Crashes Your Birthday Party" (Dec 2026) - vertical Short 1080x1920, 60 fps, ~73 s.
 * Rule: at ten you may only blow out nine candles; the tenth belongs to IShowSpeed. Jax blows it out, the lights go
 * out, IShowSpeed crawls in through the door; Leo relights the candle and sings Happy Birthday to him; he blows out his
 * own candle, SIUUU, and takes Jax (the one who blew it) as his present. Ending: a slice of cake by the door every year.
 * One room (party living room); no burned-in captions (subtitles go to YouTube).
 */
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Pose, RbxLoader, STUD, V3} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader, RbModel} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {B, Balloons, Banner, Cake, glow, std} from '../town1/Sets';
import {Frame, plankTex, Room, tm, wallpaper} from '../numbers/Winter';
import {RoomLights} from '../speed/SpeedSets';
import {
	ALL, CARRIED, Cast, CHEER, cl, d, drone, END, f, FOURS, FPS, GRAB, headOf, k, LE, LOOK_UP, LS, MONSTER, mv, onA, onP, onTwo, PI, POINT, Post, reg, ROOM_BOX, run,
	S, SCARED, SH, SHOT_INFO, SHOTS, SIUUU, st, stateOf, tn, WT, circle, HANDS_HIPS, WAVE, yawTo,
} from './core';
import FILES from './facefiles.json';

export const PARTY_FPS = FPS;
export const PARTY_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);

// ---------------------------------------------------------------- times
const T_ONLY = WT('n01', 'only');
const N02 = LS('n02');
const T_ISP = WT('n02', 'ishowspeed');
const T_PRESENT = WT('n02', 'and', 10);
const N03 = LS('n03');
const T_TEN = WT('n03', 'ten', 4);
const T_NINE = WT('n03', 'nine');
const M01 = LS('m01');
const N04 = LS('n04');
const T_BREATH = WT('n04', 'deep');
const T_BLEW9 = WT('n04', 'blew');
const N05 = LS('n05');
const J01 = LS('j01');
const T_WATCH = WT('j01', 'watch');
const N06 = LS('n06');
const T_BLEW10 = WT('n06', 'blew');
const N07 = LS('n07');
const T_DARK = WT('n07', 'out') + 0.05;
const T_SOMEONE = WT('n07', 'then');
const T_KNOCK = WT('n07', 'knocked');
const N08 = LS('n08');
const T_OPEN = WT('n08', 'opened') - 0.25;
const T_THERE = WT('n08', 'there');
const N09 = LS('n09');
const T_TWICE = WT('n09', 'twice');
const T_CRAWL = WT('n09', 'crawling');
const T_MOUTH = WT('n09', 'his');
const T_EYES = WT('n09', 'and', 15);
const S01 = LS('s01');
const N10 = LS('n10');
const J02 = LS('j02');
const N11 = LS('n11');
const T_KNEES = WT('n11', "leo's");
const T_IDEA = WT('n11', 'but');
const N12 = LS('n12');
const T_LIT = WT('n12', 'lit');
const T_HELD = WT('n12', 'held');
const T_SING = WT('n12', 'and', 3);
const L01 = LS('l01');
const N13 = LS('n13');
const T_NOBODY = WT('n13', 'nobody');
const T_LEAN = WT('n13', 'he', 5);
const T_BLOWS = WT('n13', 'blew');
const S02 = LS('s02');
const N14 = LS('n14');
const T_RULE = WT('n14', 'because');
const T_WHOEVER = WT('n14', 'whoever');
const T_GRABJ = WT('n14', 'present');
const N15 = LS('n15');
const T_EVERY = WT('n15', 'and');
const N16 = LS('n16');

// ---------------------------------------------------------------- the room
const RW = 8;
const RD = 7.2;
const RH = 3.9;
ROOM_BOX.party = [[-RW / 2 + 0.25, 0.35, -RD / 2 + 0.25], [RW / 2 - 0.25, RH - 0.2, RD / 2 - 0.25]];
const DOOR_Z = 1.3;
const DOOR_W = 1.55;
const DOOR_H = 2.7;
const TABLE: V3 = [0, 0, -0.9];
const TOP = 0.8;
const CAKE_S = 1.55;
const CAKE_ON_TABLE: V3 = [0, TOP, -0.72];
const LEO_P: V3 = [0, 0, -1.78];
const CAKE_HELD: V3 = [0, 0.96, -1.18];

/** candles lit (10 -> 1 -> 0 -> 1 -> 0) and the smoke puff after each blow */
const candles = (t: number) => {
	if (t < T_BLEW9 + 0.25) return {lit: 10, out: 0};
	if (t < T_BLEW10 + 0.2) return {lit: 1, out: t < T_BLEW9 + 1.2 ? 0 : 0};
	if (t < T_LIT + 0.35) return {lit: 0, out: 0};
	if (t < T_BLOWS + 0.2) return {lit: 1, out: 0};
	return {lit: 0, out: 0};
};
const puff = (t: number) => {
	for (const b of [T_BLEW9 + 0.25, T_BLEW10 + 0.2, T_BLOWS + 0.2]) if (t >= b && t < b + 1.1) return (t - b) / 1.1;
	return 0;
};
const cakePos = (t: number): V3 => {
	if (t < T_HELD) return CAKE_ON_TABLE;
	const u = cl((t - T_HELD) / 0.35);
	return [0, CAKE_ON_TABLE[1] + (CAKE_HELD[1] - CAKE_ON_TABLE[1]) * u, CAKE_ON_TABLE[2] + (CAKE_HELD[2] - CAKE_ON_TABLE[2]) * u];
};
const doorOpen = (t: number) => {
	if (t >= N15 && t < N16) return 0;
	if (t >= N16) return 0.95 * cl((t - (N16 + 0.1)) / 1.2);
	if (t < T_OPEN) return 0;
	return Math.min(1, cl((t - T_OPEN) / 1.6) * 1.0);
};
const knock = (t: number) => {
	for (let i = 0; i < 3; i++) {
		const kt = T_KNOCK + 0.05 + i * 0.36;
		if (t >= kt && t < kt + 0.16) return 1 - (t - kt) / 0.16;
	}
	return 0;
};
const KNOCKS = [0, 1, 2].map((i) => T_KNOCK + 0.05 + i * 0.36);
/** lights: party lamp on until "the lights went out"; on again for "every year" */
const lampAt = (t: number) => (t < T_DARK ? 1 : t >= T_EVERY - 0.05 && t < N16 ? 1 : 0);

const Door: React.FC<{open: number; shake: number; t: number}> = ({open, shake, t}) => {
	const sh = shake > 0 ? Math.sin(t * 90) * 0.03 * shake : 0;
	return (
		<group position={[-RW / 2 + 0.1, 0, DOOR_Z]}>
			{/* the dark night outside the doorway */}
			<mesh position={[0.012, DOOR_H / 2, 0]} rotation={[0, PI / 2, 0]} material={glow([0.012, 0.018, 0.05])}>
				<planeGeometry args={[DOOR_W, DOOR_H]} />
			</mesh>
			{/* frame */}
			<B p={[0.03, DOOR_H + 0.06, 0]} s={[0.1, 0.12, DOOR_W + 0.24]} m={std('#f6f3ee', 0.5)} />
			{[-1, 1].map((s) => (
				<B key={s} p={[0.03, DOOR_H / 2, s * (DOOR_W / 2 + 0.06)]} s={[0.1, DOOR_H + 0.12, 0.12]} m={std('#f6f3ee', 0.5)} />
			))}
			{/* the door: hinge at the -z side, swings into the room */}
			<group position={[0.05 + sh, 0, -DOOR_W / 2]} rotation={[0, open * 1.45, 0]}>
				<B p={[0, DOOR_H / 2, DOOR_W / 2]} s={[0.07, DOOR_H - 0.04, DOOR_W - 0.04]} m={std('#a0583a', 0.6)} />
				{[0.7, 1.9].map((y) => (
					<B key={y} p={[0.04, y, DOOR_W / 2]} s={[0.02, 0.7, DOOR_W - 0.5]} m={std('#6a2e20', 0.6)} />
				))}
				<mesh position={[0.08, 1.15, DOOR_W - 0.16]} material={std('#e2c25a', 0.25, 0.8)}>
					<sphereGeometry args={[0.06, 10, 8]} />
				</mesh>
			</group>
		</group>
	);
};
const Gift: React.FC<{p: V3; s: number; c: string; r: string; yaw?: number}> = ({p, s, c, r, yaw = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, s / 2, 0]} s={[s, s, s]} m={std(c, 0.6)} />
		<B p={[0, s / 2, 0]} s={[s + 0.01, s + 0.01, s * 0.18]} m={std(r, 0.4)} />
		<B p={[0, s / 2, 0]} s={[s * 0.18, s + 0.01, s + 0.01]} m={std(r, 0.4)} />
	</group>
);
/** a slice of cake on a plate (the ending) */
const Slice: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh position={[0, 0.015, 0]} material={std('#f4f4f0', 0.4)}>
			<cylinderGeometry args={[0.2, 0.17, 0.03, 24]} />
		</mesh>
		<mesh position={[0, 0.1, 0]} rotation={[0, 0.4, 0]} material={std('#6b3e26', 0.6)}>
			<cylinderGeometry args={[0.16, 0.16, 0.14, 3, 1, false, 0, 1.0]} />
		</mesh>
		<B p={[0.05, 0.18, 0.02]} s={[0.12, 0.02, 0.1]} m={std('#fbeff2', 0.4)} />
		<mesh position={[0.06, 0.27, 0.03]}>
			<cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
			<meshStandardMaterial color="#e05a7a" />
		</mesh>
	</group>
);
/** a lit match held in Leo's hand */
const Match: React.FC<{t: number}> = ({t}) => (
	<group position={[-0.3, 0.2, -0.25]} scale={1 / STUD}>
		<mesh rotation={[0.4, 0, 0]}>
			<cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
			<meshStandardMaterial color="#e8d2a0" />
		</mesh>
		<mesh position={[0, 0.1, 0.03]} scale={[1, 1.6 + Math.sin(t * 30) * 0.2, 1]}>
			<sphereGeometry args={[0.018, 10, 8]} />
			<meshBasicMaterial color={[3, 2.0, 0.6]} toneMapped={false} />
		</mesh>
	</group>
);

const PartyRoom: React.FC<{t: number; year11?: boolean}> = ({t, year11}) => {
	const wall = tm('ptwall', wallpaper('pt', '#cfe0f0', '#bed2e6', [6, 2]));
	const floor = tm('ptfloor', plankTex('ptf', '#9a6a44', [8, 8]), 0.6);
	const c = candles(t);
	const cp = cakePos(t);
	const pf = puff(t);
	const sofa = std('#c0504a', 0.9);
	const end = t >= T_EVERY - 0.05;
	return (
		<Room w={RW} d={RD} h={RH} wall={wall} floor={floor} closed>
			{/* back wall: banner, window, frames, balloons */}
			<Banner p={[0, 3.05, -RD / 2 + 0.12]} text={year11 ? 'HAPPY 11TH BIRTHDAY LEO!' : 'HAPPY 10TH BIRTHDAY LEO!'} w={3.6} />
			<mesh position={[2.6, 1.85, -RD / 2 + 0.12]} material={glow([0.04, 0.07, 0.2])}>
				<planeGeometry args={[1.3, 1.3]} />
			</mesh>
			<B p={[2.6, 1.85, -RD / 2 + 0.14]} s={[0.05, 1.3, 0.03]} m={std('#f6f3ee', 0.5)} />
			<B p={[2.6, 1.85, -RD / 2 + 0.14]} s={[1.3, 0.05, 0.03]} m={std('#f6f3ee', 0.5)} />
			<mesh position={[2.9, 2.2, -RD / 2 + 0.13]} material={glow([1.6, 1.6, 1.4])}>
				<circleGeometry args={[0.07, 14]} />
			</mesh>
			<Frame p={[-2.6, 2.0, -RD / 2 + 0.13]} col="#6f9ad0" />
			<Frame p={[-1.7, 2.25, -RD / 2 + 0.13]} col="#e0b04a" w={0.5} h={0.6} />
			{!end && (
				<>
					<Balloons p={[-3.3, 0, -3.0]} t={t} />
					<Balloons p={[3.3, 0, -3.0]} t={t + 1.7} />
					<Balloons p={[3.4, 0, 2.6]} t={t + 0.6} />
				</>
			)}
			{/* paper chains across the ceiling */}
			{!end &&
				Array.from({length: 16}, (_, i) => {
					const x = -3.6 + i * 0.48;
					const y = RH - 0.35 - Math.sin((i / 15) * PI) * 0.35;
					return (
						<mesh key={i} position={[x, y, -1.2]} rotation={[0, 0, (i % 2) * 0.5]} material={std(['#e8453c', '#3c7be8', '#f2c040', '#3cc070'][i % 4], 0.6)}>
							<torusGeometry args={[0.1, 0.025, 6, 12]} />
						</mesh>
					);
				})}
			{/* sofa (right wall) + gifts */}
			<group position={[RW / 2 - 0.6, 0, 0.9]} rotation={[0, -PI / 2, 0]}>
				<B p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} m={sofa} round={0.08} />
				<B p={[0, 0.75, -0.36]} s={[2.4, 0.6, 0.22]} m={sofa} round={0.08} />
				{[-1, 1].map((s) => (
					<B key={s} p={[s * 1.28, 0.45, 0]} s={[0.22, 0.6, 0.9]} m={sofa} round={0.08} />
				))}
			</group>
			{!end && (
				<>
					<Gift p={[2.2, 0, -2.9]} s={0.45} c="#3c7be8" r="#f2c040" yaw={0.3} />
					<Gift p={[1.7, 0, -3.0]} s={0.32} c="#e8453c" r="#ffffff" />
					<Gift p={[2.0, 0.45, -2.9]} s={0.25} c="#3cc070" r="#e8453c" yaw={0.7} />
					<Gift p={[-2.3, 0, -2.95]} s={0.38} c="#c060d0" r="#f2c040" yaw={-0.4} />
				</>
			)}
			<RbModel id={MODEL.bookshelf} pos={[-RW / 2 + 0.35, 0, -2.0]} yaw={PI / 2} />
			{/* rug + party table */}
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, -0.6]} material={std('#2f5a7a', 0.95)}>
				<planeGeometry args={[4.6, 3.4]} />
			</mesh>
			{!end && (
				<group position={TABLE}>
					<B p={[0, TOP - 0.05, 0]} s={[2.4, 0.08, 1.15]} m={std('#a3734d', 0.5)} />
					<B p={[0, TOP, 0]} s={[2.5, 0.02, 1.25]} m={std('#f6d9e6', 0.9)} round={0.005} />
					{[[-1.1, -0.48], [1.1, -0.48], [-1.1, 0.48], [1.1, 0.48]].map(([x, z]) => (
						<B key={`${x}${z}`} p={[x, (TOP - 0.09) / 2, z]} s={[0.09, TOP - 0.09, 0.09]} m={std('#7a4a2a', 0.6)} />
					))}
					{/* paper plates, cups, party hats */}
					{[[-0.85, 0.2], [0.85, 0.2], [-0.6, -0.35], [0.6, -0.35]].map(([x, z], i) => (
						<group key={i}>
							<mesh position={[x, TOP + 0.015, z]} material={std(['#f2c040', '#3c7be8', '#e8453c', '#3cc070'][i], 0.7)}>
								<cylinderGeometry args={[0.15, 0.13, 0.02, 20]} />
							</mesh>
							<mesh position={[x + 0.22, TOP + 0.07, z - 0.05]} material={std(['#e8453c', '#f2c040', '#3c7be8', '#c060d0'][i], 0.6)}>
								<cylinderGeometry args={[0.05, 0.04, 0.13, 12]} />
							</mesh>
						</group>
					))}
					{[[-1.0, -0.1], [1.0, -0.15]].map(([x, z], i) => (
						<mesh key={i} position={[x, TOP + 0.12, z]} rotation={[0.25, 0, 0.3]} material={std(i ? '#3cc070' : '#c060d0', 0.6)}>
							<coneGeometry args={[0.09, 0.22, 14]} />
						</mesh>
					))}
				</group>
			)}
			{!end && (
				<group position={cp} scale={CAKE_S}>
					<Cake p={[0, 0, 0]} t={t} lit={c.lit} out={pf} candles={10} />
				</group>
			)}
			{!end && c.lit > 0 && t >= T_DARK && <pointLight position={[cp[0], cp[1] + 0.6, cp[2] + 0.1]} color="#ffb060" intensity={2.6} distance={5} decay={1.3} />}
			{end && <Slice p={[-RW / 2 + 0.75, 0, DOOR_Z - 0.2]} />}
			<Door open={doorOpen(t)} shake={knock(t)} t={t} />
			{/* moonlight through the window when dark */}
			{lampAt(t) < 0.5 && <pointLight position={[-2.9, 2.6, DOOR_Z + 0.4]} color="#9fb4ff" intensity={1.3} distance={5} decay={1.3} />}
			{lampAt(t) < 0.5 && <pointLight position={[2.6, 2.4, -2.6]} color="#7f9cff" intensity={1.4} distance={8} decay={1.2} />}
		</Room>
	);
};

// ---------------------------------------------------------------- cast
const PARTY: [number, number] = [0, T_EVERY - 0.05];
const NEXT: [number, number] = [T_EVERY - 0.05, END + 0.5];
const TEASE: [number, number] = [T_ISP - 0.05, T_PRESENT - 0.05];
const notTease = (v: [number, number]): [number, number][] => [[v[0], TEASE[0]], [TEASE[1], v[1]]];
const HOLD_CAKE = {la: [d(62), 0, d(10)], le: [d(38), 0, 0], ra: [d(62), 0, d(-10)], re: [d(38), 0, 0]} as Partial<Pose>;
const BLOW = {torso: [d(-22), 0, 0], head: [d(-10), 0, 0], la: [d(20), 0, d(-14)], ra: [d(20), 0, d(14)]} as Partial<Pose>;
const BREATH = {torso: [d(10), 0, 0], head: [d(14), 0, 0], la: [d(10), 0, d(-20)], ra: [d(10), 0, d(20)]} as Partial<Pose>;
const ARMS_X = {la: [d(60), d(40), d(30)], le: [d(100), 0, 0], ra: [d(60), d(-40), d(-30)], re: [d(100), 0, 0], head: [d(8), 0, d(6)]} as Partial<Pose>;
const SHAKE_A: Partial<Pose> = {...SCARED, lk: [d(-12), 0, 0], rk: [d(-4), 0, 0]};
const SHAKE_B: Partial<Pose> = {...SCARED, lk: [d(-4), 0, 0], rk: [d(-12), 0, 0]};
const shakes = (t0: number, t1: number) => Array.from({length: Math.floor((t1 - t0) / 0.12)}, (_, i) => k(t0 + i * 0.12, i % 2 ? SHAKE_A : SHAKE_B));

// Leo behind the table, facing the room (+z)
reg('party', 'leo', {
	avatar: 'kai', fs: 'leo', start: LEO_P, yaw0: 0, vis: notTease(PARTY),
	turns: [tn(T_DARK + 0.4, -0.9), tn(T_THERE, -0.7), tn(N11, -0.4), tn(T_HELD - 0.2, -0.25), tn(T_RULE, 0.4)],
	keys: [
		k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(T_BREATH, BREATH, 'pop'), k(T_BLEW9 - 0.05, BLOW, 'pop'), k(T_BLEW9 + 0.9, {la: [d(30), 0, d(-30)], ra: [d(30), 0, d(30)], head: [d(6), 0, 0]}),
		k(T_WATCH, {head: [d(0), d(-50), 0]}), k(T_DARK, SCARED, 'pop'), k(T_THERE, {...SCARED, head: [d(6), 0, 0]}), k(S01, {...SCARED, torso: [d(14), 0, 0]}, 'pop'), k(N10 + 0.4, {...SCARED, head: [d(0), d(-40), 0]}),
		k(N11, SCARED), ...shakes(T_KNEES, T_IDEA), k(T_IDEA, {ra: [d(120), 0, d(-10)], re: [d(60), 0, 0], head: [d(10), 0, 0]}, 'pop'),
		k(T_LIT - 0.5, {ra: [d(75), 0, d(-6)], re: [d(30), 0, 0], la: [d(20), 0, d(-8)], torso: [d(-12), 0, 0], head: [d(-20), 0, 0]}, 'pop'),
		k(T_HELD - 0.05, HOLD_CAKE, 'pop'), k(L01, {...HOLD_CAKE, head: [d(14), 0, d(8)], torso: [d(4), 0, 0]}), k(L01 + 0.7, {...HOLD_CAKE, head: [d(14), 0, d(-8)]}),
		k(N13, {...HOLD_CAKE, head: [d(10), 0, 0]}), k(S02 + 0.1, {...HOLD_CAKE, torso: [d(14), 0, 0], head: [d(20), 0, 0]}, 'pop'), k(N14, HOLD_CAKE), k(T_GRABJ, {...HOLD_CAKE, head: [d(4), d(40), 0]}),
	],
	faces: [f(0, 'happy'), f(N03, 'joy'), f(T_BREATH, 'neutral'), f(T_BLEW9 + 0.4, 'happy'), f(T_WATCH, 'shock'), f(T_BLEW10, 'terror'), f(S01, 'terror'), f(J02, 'shock'), f(N11, 'terror'), f(T_IDEA, 'idea'), f(T_LIT, 'worried'), f(L01, 'happy'), f(N13, 'worried'), f(S02, 'joy'), f(N14, 'shock')],
	talk: ['l01'],
	rHand: (t) => (t > T_LIT - 0.5 && t < T_HELD - 0.05 ? <Match t={t} /> : null),
}, 'stand');
reg('party', 'mom', {
	avatar: 'mom', fs: 'mom', start: [-1.5, 0, -1.65], yaw0: 0.35, vis: notTease([0, T_DARK + 1.2]), talk: ['m01'],
	keys: [k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(M01, {ra: [d(110), 0, d(-20)], re: [d(40), 0, 0], head: [d(6), 0, d(6)]}, 'pop'), k(M01 + 1.1, {la: [d(50), 0, d(-10)], le: [d(80), 0, 0], ra: [d(50), 0, d(10)], re: [d(80), 0, 0]}), k(T_BLEW10, SCARED, 'pop')],
	faces: [f(0, 'smile'), f(N03, 'joy'), f(M01, 'happy'), f(T_BLEW10, 'shock')],
}, 'stand');
reg('party', 'dad', {
	avatar: 'dad', fs: 'crowd', start: [1.45, 0, -1.7], yaw0: -0.35, vis: notTease([0, T_DARK + 1.2]),
	keys: [k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(T_BLEW9, {la: [d(40), 0, d(-30)], ra: [d(40), 0, d(30)], le: [d(60), 0, 0], re: [d(60), 0, 0]}, 'pop'), k(T_BLEW10, SCARED, 'pop')],
	faces: [f(0, 'smile'), f(N03, 'joy'), f(T_BLEW9, 'happy'), f(T_BLEW10, 'shock')],
}, 'stand');
// guests at the ends of the table
reg('party', 'tess', {avatar: 'tess', fs: 'crowd', start: [-2.15, 0, -0.55], yaw0: PI / 2 - 0.2, vis: notTease([0, T_DARK + 1.2]), keys: [k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(T_BLEW9 + 0.1, {la: [d(60), 0, d(30)], le: [d(70), 0, 0], ra: [d(60), 0, d(-30)], re: [d(70), 0, 0]}, 'pop'), k(T_BLEW10, SCARED, 'pop')], faces: [f(0, 'happy'), f(T_BLEW10, 'shock')]}, 'stand');
reg('party', 'theo', {avatar: 'theo', fs: 'crowd', start: [-1.0, 0, -1.95], yaw0: 0.15, vis: notTease([0, T_DARK + 1.2]), keys: [k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(T_BLEW10, SCARED, 'pop')], faces: [f(0, 'happy'), f(T_BLEW10, 'shock')]}, 'stand');
reg('party', 'lily', {avatar: 'lily', fs: 'girl', start: [0.95, 0, -2.0], yaw0: -0.15, vis: notTease([0, T_DARK + 1.2]), keys: [k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, 'idle'), k(T_BLEW10, SCARED, 'pop')], faces: [f(0, 'happy'), f(T_BLEW10, 'shock')]}, 'stand');
// Jax: the cousin at the right end of the table
const JAX_P: V3 = [1.75, 0, -0.75];
const JAX_LEAN: V3 = [0.75, 0, -0.55];
reg('party', 'jax', {
	avatar: 'milo', fs: 'crowd', start: JAX_P, yaw0: -PI / 2 + 0.25, vis: [...notTease([0, T_GRABJ])], talk: ['j01', 'j02'],
	moves: [mv(T_WATCH + 0.1, N06 + 0.1, JAX_LEAN), mv(T_DARK + 0.2, T_DARK + 1.1, JAX_P)],
	turns: [tn(N06 + 0.15, -PI / 2), tn(T_DARK + 1.15, -1.14), tn(N10, -2.0), tn(N11, -0.8), tn(T_RULE, -0.7)],
	keys: [
		k(0, 'idle'), k(N03, CHEER, 'pop'), k(N03 + 0.9, ARMS_X), k(J01, {...HANDS_HIPS, head: [d(10), 0, d(8)]}, 'pop'), k(J01 + 1.2, {ra: [d(90), d(-20), d(-10)], re: [d(20), 0, 0], head: [d(4), 0, d(-6)]}),
		k(T_BLEW10 - 0.05, {...BLOW, torso: [d(-30), 0, 0]}, 'pop'), k(T_BLEW10 + 0.7, {la: [d(165), 0, d(-20)], ra: [d(30), 0, d(20)], head: [d(10), 0, 0]}, 'pop'), k(T_DARK, SCARED, 'pop'),
		k(N10, {...POINT, ra: [d(95), d(-10), d(-6)]}, 'pop'), k(J02, {...POINT, ra: [d(100), d(-10), d(-6)], head: [d(10), 0, 0]}), k(N11, SCARED), k(T_RULE, {...SCARED, torso: [d(-12), 0, 0]}, 'pop'), ...shakes(T_WHOEVER, T_GRABJ),
	],
	faces: [f(0, 'smile'), f(N05, 'sus'), f(J01, 'laugh'), f(T_BLEW10 + 0.6, 'laugh'), f(T_DARK, 'shock'), f(T_THERE, 'terror'), f(N10, 'terror'), f(T_RULE, 'terror')],
}, 'stand');
// IShowSpeed: crawls in through the door, rises, crawls to the table, blows, SIUUU, takes Jax out the door
const SPD_IN: V3 = [-5.3, 0, DOOR_Z];
const SPD_ROOM: V3 = [-2.55, 0, DOOR_Z - 0.1];
const SPD_TABLE: V3 = [-0.15, 0, 1.15];
const SPD_JAX: V3 = [0.25, 0, 0.75];
const T_LEAVE = T_GRABJ + 0.5;
const yLeo = yawTo(SPD_ROOM, LEO_P);
reg('party', 'spd', {
	avatar: 'speed_mon', fs: 'speed', start: SPD_IN, yaw0: PI / 2, vis: [[T_OPEN + 0.3, T_EVERY - 0.05]], talk: ['s01'],
	moves: [mv(T_THERE - 0.5, N09 + 1.6, SPD_ROOM), mv(T_KNEES - 1.4, T_KNEES + 0.2, SPD_TABLE), mv(T_RULE + 0.3, T_WHOEVER + 0.3, SPD_JAX), mv(T_LEAVE, T_LEAVE + 1.0, SPD_ROOM, true), mv(T_LEAVE + 1.0, T_LEAVE + 1.7, [-5.6, 0, DOOR_Z], true)],
	turns: [tn(N09 + 1.65, PI / 2 + 0.5), tn(T_MOUTH, yLeo), tn(T_KNEES + 0.25, PI), tn(T_RULE + 0.25, yawTo(SPD_TABLE, JAX_P)), tn(T_WHOEVER + 0.35, yawTo(SPD_JAX, JAX_P) + 0.15)],
	keys: [
		k(0, FOURS), k(T_TWICE - 0.1, MONSTER, 'pop'), k(T_CRAWL, FOURS, 'pop'), k(S01 - 0.05, {...GRAB, head: [d(20), 0, 0]}, 'pop'), k(LE('s01') + 0.1, FOURS),
		k(L01 + 0.3, {...FOURS, head: [d(50), 0, d(14)]}), k(T_NOBODY, {...FOURS, head: [d(56), 0, d(-10)]}), k(T_LEAN, {...FOURS, waist: [d(-80), 0, 0], rootY: -0.95, head: [d(60), 0, 0]}),
		k(S02 - 0.05, {...SIUUU, rootY: -0.2}, 'pop'), k(N14 - 0.2, FOURS), k(T_GRABJ - 0.15, GRAB, 'pop'), k(T_LEAVE - 0.05, FOURS),
	],
	faces: [f(0, 'glow'), f(S01 - 0.05, 'wide'), f(LE('s01'), 'glow'), f(T_NOBODY, 'neutral'), f(S02 - 0.05, 'siuuu'), f(N14, 'glow'), f(T_GRABJ, 'wide')],
	runMul: 1.3,
});
// Jax carried in the monster's mouth/claws
const jaxCarry = (t: number): V3 => {
	const a = ALL.party.spd;
	const h = headOf(a, t, 0);
	const y = stateOf(a, t).yaw;
	return [h[0] + Math.sin(y) * 0.55, Math.max(0.05, h[1] - 1.25), h[2] + Math.cos(y) * 0.55];
};
reg('party', 'jaxGone', {avatar: 'milo', fs: 'crowd', start: JAX_P, yaw0: 0, vis: [[T_GRABJ, T_LEAVE + 1.7]], posFn: jaxCarry, yawFn: (t) => stateOf(ALL.party.spd, t).yaw + PI, keys: [k(0, CARRIED)], faces: [f(0, 'terror')]});
// the flash-forward (n02): IShowSpeed in the dark party room, then gone
reg('party', 'spdTease', {avatar: 'speed_mon', fs: 'speed', start: [-1.6, 0, 1.4], yaw0: 0.9, vis: [TEASE], keys: [k(0, FOURS), k(T_ISP + 0.6, {...FOURS, head: [d(60), 0, d(16)]})], faces: [f(0, 'glow')]});
// the next year: Leo puts the slice by the door; then IShowSpeed's head comes through the door
reg('party', 'leoNext', {
	avatar: 'kai', fs: 'leo', start: [-1.4, 0, 0.2], yaw0: -PI / 2 - 0.4, vis: [[T_EVERY - 0.05, N16 + 0.2]],
	moves: [mv(T_EVERY + 0.1, T_EVERY + 1.4, [-2.9, 0, DOOR_Z - 0.2])],
	keys: [k(0, 'idle'), k(T_EVERY + 1.5, {waist: [d(-50), 0, 0], la: [d(70), 0, d(-8)], le: [d(20), 0, 0], ra: [d(70), 0, d(8)], re: [d(20), 0, 0], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], ll: [d(30), 0, 0], rl: [d(30), 0, 0], rootY: -0.4}, 'pop'), k(T_EVERY + 2.6, {...WAVE, head: [d(8), 0, 0]}, 'pop')],
	faces: [f(0, 'neutral'), f(T_EVERY + 2.6, 'happy')],
}, 'stand');
reg('party', 'spdEnd', {avatar: 'speed_mon', fs: 'speed', start: [-4.75, 0, DOOR_Z + 0.2], yaw0: PI / 2 + 0.15, vis: [[N16 + 0.3, END + 0.5]], moves: [mv(N16 + 0.5, N16 + 1.6, [-4.35, 0, DOOR_Z + 0.2])], keys: [k(0, {...FOURS, head: [d(64), 0, d(14)]})], faces: [f(0, 'glow'), f(LE('n16') - 0.3, 'wide')]});

// ---------------------------------------------------------------- scene + shots
const Scene: React.FC<{t: number; hide?: string[]}> = ({t, hide}) => {
	const tease = t >= TEASE[0] && t < TEASE[1];
	const lamp = tease ? 0 : lampAt(t);
	const night = lamp < 0.5;
	return (
		<>
			<RoomLights night={night} focus={[0, 1, -0.6]} lamp={lamp ? 0.9 : 0.0} h={RH} />
			{night && <ambientLight intensity={0.55} color="#5a6cc8" />}
			{night && <pointLight position={[-1.0, 2.8, 2.4]} color="#8aa0ff" intensity={1.6} distance={9} decay={1.2} />}
			{lamp > 0.5 && <pointLight position={[-2, 2.6, 2]} color="#ffe6c0" intensity={2.2} distance={9} decay={1.4} />}
			<PartyRoom t={t} year11={t >= T_EVERY - 0.05} />
			<Cast pl="party" t={t} hide={hide} night={night} />
			<Post night={night} sat={night ? 0.05 : 0.22} />
		</>
	);
};
const SC = (t: number) => <Scene t={t} />;
const H = (id: string, up = -0.2) => headOf(ALL.party[id], LS(id === 'spd' ? 'n09' : 'n01') + 0.1, up);
void H;
const CAKE_T: V3 = [CAKE_ON_TABLE[0], CAKE_ON_TABLE[1] + 0.3, CAKE_ON_TABLE[2]];

// n01: the cake with ten candles, then Leo
S(0, drone([st(0, CAKE_T, 0.35, 24, 1.55, {fov: 44, creep: 0.6, drift: 6})]), 'party', SC);
S(T_ONLY - 0.05, onA('party', 'leo', T_ONLY, {dist: 2.7, off: 0.25, pitch: 10, fov: 42}), 'party', SC);
// n02: the tenth candle... IShowSpeed (flash-forward) ... "the present is you"
S(N02 - 0.05, drone([st(N02 - 0.05, [CAKE_T[0] + 0.15, CAKE_T[1], CAKE_T[2] + 0.2], -0.5, 12, 1.15, {fov: 40, creep: 0.4, drift: -4})]), 'party', SC);
S(T_ISP - 0.05, SH(onA('party', 'spdTease', T_ISP, {dist: 3.3, off: 0.1, pitch: 4, up: -0.1, fov: 44, push: -0.25}), 0.015, T_ISP, T_ISP + 0.5), 'party', SC);
S(T_PRESENT - 0.05, onA('party', 'leo', T_PRESENT, {dist: 2.4, off: -0.2, pitch: 8, fov: 40, push: -0.2}), 'party', SC);
// n03: the party, the cake, Leo
S(N03 - 0.05, drone([st(N03 - 0.05, [0, 1.1, -1.2], 0.5, 18, 5.2, {fov: 52, drift: -7})]), 'party', SC);
S(T_TEN - 0.05, drone([st(T_TEN - 0.05, CAKE_T, -0.25, 34, 1.4, {fov: 44, drift: 8})]), 'party', SC);
S(T_NINE - 0.05, onA('party', 'leo', T_NINE, {dist: 2.6, off: 0.3, pitch: 10, fov: 42}), 'party', SC);
// m01: Mum
S(M01 - 0.05, onA('party', 'mom', M01, {dist: 2.8, off: 0.2, pitch: 6, fov: 42}), 'party', SC);
// n04: deep breath, blows out nine (side view: Leo + cake)
S(N04 - 0.05, onP([0, 1.05, -1.3], 0.6, 10, 2.6, N04, {fov: 44, drift: -0.04}), 'party', SC);
S(T_BLEW9 + 0.45, drone([st(T_BLEW9 + 0.45, CAKE_T, 0.1, 30, 1.3, {fov: 42, creep: 0.3})]), 'party', SC);
// n05 + j01: Jax
S(N05 - 0.05, onA('party', 'jax', N05, {dist: 2.8, off: 0.3, pitch: 8, fov: 42}), 'party', SC);
S(J01 - 0.05, onA('party', 'jax', J01, {dist: 2.6, off: -0.3, pitch: 14, fov: 40, push: -0.08}), 'party', SC);
S(T_WATCH - 0.05, run('party', 'jax', {yaw: 0.55, dist: 3.0, pitch: 12, fov: 46, up: -0.3}), 'party', SC);
// n06: Jax blows out the tenth
S(N06 - 0.05, onP([0.6, 1.05, -0.6], -1.3, 12, 2.3, N06, {fov: 46, drift: 0.04}), 'party', SC);
// n07: lights out, the knocks on the door
S(T_DARK - 0.05, drone([st(T_DARK - 0.05, [0, 1.1, -1.0], 0.35, 14, 4.9, {fov: 52, drift: -4})]), 'party', SC);
S(T_SOMEONE - 0.05, drone([st(T_SOMEONE - 0.05, [-RW / 2 + 0.2, 1.4, DOOR_Z], PI / 2 + 0.45, 4, 4.3, {fov: 54, creep: 0.5})]), 'party', SC);
// n08: the door opens... there he is
S(N08 - 0.05, onP([-RW / 2 + 0.6, 1.3, DOOR_Z], PI / 2 + 0.5, 6, 4.2, N08, {fov: 54, push: -0.35}), 'party', SC);
S(T_THERE - 0.05, onTwo('party', 'leo', 'jax', T_THERE, {yaw: -0.15, dist: 4.4, pitch: 8, fov: 48}), 'party', SC);
// n09: the description (orbit around him as he comes in; low angle when he rises)
S(N09 - 0.05, run('party', 'spd', {yaw: 0.9, dist: 3.6, pitch: 8, fov: 50, up: -0.5}), 'party', SC);
S(T_TWICE - 0.05, drone([st(T_TWICE - 0.05, [SPD_ROOM[0] + 0.6, 2.2, SPD_ROOM[2] - 0.1], PI / 2 - 0.3, -18, 3.4, {fov: 52, drift: 5})]), 'party', SC);
S(T_CRAWL - 0.05, circle('party', 'spd', T_CRAWL, T_MOUTH - T_CRAWL, {yaw0: PI / 2 - 0.4, turns: 0.12, pitch: 10, dist: 3.4, fov: 48, up: -0.6}), 'party', SC);
S(T_MOUTH - 0.05, onA('party', 'spd', T_MOUTH + 0.3, {dist: 2.9, off: 0.15, pitch: 2, up: -0.15, fov: 42, push: -0.1, at: T_MOUTH + 0.4}), 'party', SC);
S(T_EYES - 0.05, onA('party', 'spd', T_EYES, {dist: 2.6, off: -0.12, pitch: 4, up: 0.0, fov: 38, push: -0.12, at: T_EYES + 0.1}), 'party', SC);
// s01: the scream
S(S01 - 0.05, SH(onA('party', 'spd', S01, {dist: 3.1, off: 0.05, pitch: -4, up: -0.2, fov: 44, at: S01 + 0.1}), 0.05, S01, LE('s01') + 0.3), 'party', SC);
// n10 + j02: Jax points at Leo
S(N10 - 0.05, onA('party', 'jax', N10 + 0.2, {dist: 2.7, off: 0.35, pitch: 6, fov: 44, at: N10 + 0.3}), 'party', SC);
S(J02 - 0.05, onA('party', 'leo', J02, {dist: 2.8, yaw: -0.9, pitch: 8, fov: 44}), 'party', SC);
// n11: he crawls closer, Leo's knees, the idea
S(N11 - 0.05, run('party', 'spd', {yaw: 1.7, dist: 3.8, pitch: 10, fov: 52, up: -0.5}), 'party', SC);
S(T_KNEES - 0.05, onA('party', 'leo', T_KNEES, {dist: 2.6, yaw: -0.75, pitch: 14, up: -0.55, fov: 46}), 'party', SC);
S(T_IDEA - 0.05, onA('party', 'leo', T_IDEA, {dist: 2.4, yaw: -1.0, pitch: 6, fov: 38, push: -0.12}), 'party', SC);
// n12: the match, the candle, holding up the cake
S(N12 - 0.05, onP([0.1, 1.0, -1.25], 0.55, 16, 1.9, N12, {fov: 44, drift: -0.05}), 'party', SC);
S(T_HELD - 0.05, onTwo('party', 'leo', 'spd', T_HELD, {dist: 4.6, pitch: 10, fov: 50, side: -1}), 'party', SC);
// l01: Leo sings
S(L01 - 0.05, onA('party', 'leo', L01, {dist: 2.7, yaw: -0.9, pitch: 8, fov: 42}), 'party', SC);
// n13: he froze; nobody ever sang for him; he leans down and blows
S(N13 - 0.05, onA('party', 'spd', N13, {dist: 2.4, off: 0.25, pitch: 4, up: -0.05, fov: 40, push: -0.06}), 'party', SC);
S(T_LEAN - 0.05, onP([0, 1.25, -0.6], -1.45, 8, 3.3, T_LEAN, {fov: 46, drift: -0.03}), 'party', SC);
// s02: SIUUU
S(S02 - 0.05, SH(drone([st(S02 - 0.05, [SPD_TABLE[0], 2.0, SPD_TABLE[2]], PI - 0.5, -16, 3.8, {fov: 56, drift: 8})]), 0.05, S02, S02 + 1.0), 'party', SC);
// n14: he turns to Jax; the rule; takes him
S(N14 - 0.05, onA('party', 'spd', N14, {yaw: PI - 0.6, dist: 3.0, pitch: 10, up: -0.3, fov: 50}), 'party', SC);
S(T_RULE - 0.05, onA('party', 'jax', T_RULE, {dist: 2.4, off: 1.0, pitch: 6, fov: 42}), 'party', SC);
S(T_WHOEVER - 0.05, onP([0.9, 1.2, -0.1], -2.36, 18, 3.0, T_WHOEVER, {fov: 52, drift: -0.05}), 'party', SC);
// n15: the empty door; the next year, the slice
S(N15 - 0.05, onP([-RW / 2 + 0.3, 1.3, DOOR_Z], PI / 2 + 0.3, 6, 3.4, N15, {fov: 50, push: -0.2}), 'party', SC);
S(T_EVERY - 0.05, run('party', 'leoNext', {yaw: -1.0, dist: 3.0, pitch: 12, fov: 48, up: -0.4}), 'party', SC);
// n16: night; the door opens, his head comes in
S(N16 - 0.05, onP([-RW / 2 + 0.9, 0.9, DOOR_Z], PI / 2 + 0.2, 8, 2.9, N16, {fov: 50, push: -0.35}), 'party', SC);

SHOTS.sort((a, b) => (a.at as number) - (b.at as number));
void [LOOK_UP, CHEER, onTwo, WAVE, KNOCKS];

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
const MODELS = [MODEL.bookshelf];
export const PartyShort: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Fade />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO, KNOCKS, T: {T_DARK, T_OPEN, T_THERE, T_BLEW9, T_BLEW10, T_LIT, T_BLOWS, S02, T_GRABJ, T_EVERY, N16}};
void THREE;
