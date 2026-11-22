/**
 * "Beast Games: The Golden Ticket Challenge" (user voiceover, 5 parts joined + tightened). Long-form 16:9.
 * Every shot lands on the words; every person is a 3D stickman; MrBeast hosts.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SPoseName, SState} from '../../engine/draw/stickman';
import {hash} from '../../engine/draw/util';
import {B, Glow, Label, MoneyPile, Sp, StickCrowd, V3} from '../../engine/low/Kit';
import {Preload} from '../../engine/real/assets';
import {Puppet3D, walkAlong} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/beast/timings.json';
import {
	Arena,
	BigTicket,
	BLUE,
	C413,
	CircleSet,
	CitySet,
	CON,
	EXTRAS,
	FloorRing,
	GlassSet,
	GOLD,
	gridPts,
	Heli,
	HELIS,
	HelipadSet,
	HER,
	ISLAND_P,
	Mark,
	MRBEAST,
	OceanSet,
	PLAT_H,
	PlatformSet,
	ringPts,
	Searchers,
	STRONG,
	TEAL,
} from './Sets';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const BEAST_FRAMES = tl.totalFrames + 20;

// ---------------- helpers ----------------
const sec = (at: string) => tl.seconds(at);
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const K = (pos: V3, look: V3, fov = 45, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const faceTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

const BEAST_ON_STAGE: V3 = [0, 0.6, -6];
const MIC: SState = {eyes: 'happy', mouth: 'grin', brows: 0.2, pose: 'mic', held: 'mic', talk: true};
const Beast: React.FC<{p?: V3; state?: SState | ((f: number) => SState); faceCam?: number; yaw?: number}> = ({p = BEAST_ON_STAGE, state = MIC, faceCam = 0.6, yaw = 0}) => (
	<Puppet3D look={MRBEAST} position={p} seed={7} faceCam={faceCam} yaw={yaw} scale={1.05} state={state} />
);
const Elim: React.FC<{p: V3; id: string; k?: number}> = ({p, id, k = 1}) => (
	<group>
		<FloorRing p={p} c="#ff2a2a" r={0.6} o={k} />
		<pointLight position={[p[0], p[1] + 2.4, p[2] + 0.4]} intensity={6 * k} distance={4} color="#ff3030" />
		{k > 0.3 && <Label id={id} text="ELIMINATED" p={[p[0], p[1] + 2.25, p[2]]} w={1.6} h={0.32} bg="#c0141a" fg="#ffffff" size={0.7} />}
	</group>
);
const timerText = (abs: number) => {
	const a = sec('l50@5');
	const b = sec('l50@7');
	const e = sec('l52');
	let v = 60;
	if (abs >= a && abs < b) v = 60 - ((abs - a) / (b - a)) * 30;
	else if (abs >= b) v = Math.max(0, 30 - ((abs - b) / (e - b)) * 30);
	const n = Math.ceil(v);
	return n >= 60 ? '1:00' : `0:${String(n).padStart(2, '0')}`;
};

// ---------- glass ball team ----------
const GX = (i: number) => -1.9 + i * 0.76;
const TEAM: SLook[] = [EXTRAS[0], EXTRAS[1], EXTRAS[2], EXTRAS[3], EXTRAS[4], EXTRAS[5]];
const TEAM2: SLook[] = [EXTRAS[6], EXTRAS[7], EXTRAS[8], EXTRAS[9], CON('600', {hair: 'bun', hairColor: '#2a1d14'}), CON('619', {hair: 'mop'})];
const shards = Array.from({length: 18}, (_, i) => ({vx: (hash(i * 3.1) - 0.5) * 2.6, vz: (hash(i * 7.7) - 0.5) * 2.2, vy: 0.6 + hash(i * 1.3) * 1.6, r: hash(i * 9.9) * 6, s: 0.03 + hash(i * 4.4) * 0.04}));
const GlassTeam: React.FC<{f: number; bp: number; z?: number; dropAt?: number; looks?: SLook[]; mood?: 'stress' | 'happy' | 'angry' | 'sad'; seed?: number}> = ({f, bp, z = 0, dropAt, looks = TEAM, mood = 'stress', seed = 10}) => {
	const Y = 0.4;
	const h = Math.min(5, Math.floor(bp));
	const u = bp - h;
	const travel = h < 5 ? Math.max(0, (u - 0.55) / 0.45) : 0;
	const tk = ease(travel);
	const hc = (i: number, dx: number): V3 => [GX(i) + dx, Y + 1.12, z + 0.36];
	let ball: V3 = travel > 0 ? lerp3(hc(h, 0.21), hc(h + 1, -0.21), tk) : u < 0.2 && h > 0 ? hc(h, -0.21 * (1 - ease(u / 0.2))) : hc(h, 0);
	if (travel > 0) ball = add(ball, [0, Math.sin(tk * Math.PI) * 0.12, 0]);
	let brokenT = -1;
	if (dropAt !== undefined && f >= dropAt) {
		const t = (f - dropAt) / 30;
		const y = ball[1] - 4.9 * t * t;
		const floorY = Y + 0.1;
		if (y <= floorY) brokenT = t - Math.sqrt((ball[1] - floorY) / 4.9);
		ball = [ball[0] + t * 0.3, Math.max(floorY, y), ball[2] + t * 0.5];
	}
	return (
		<group>
			{looks.map((lk, i) => {
				let pose: SPoseName = 'down';
				let from: SPoseName | undefined;
				let pt = 1;
				if (brokenT < 0 && dropAt === undefined) {
					if (i === h && travel > 0) [pose, from, pt] = ['giveR', 'cup', travel * 2.5];
					else if (i === h + 1 && u > 0.35 && h < 5) [pose, from, pt] = ['takeL', 'down', (u - 0.35) / 0.2];
					else if (i === h && u < 0.2 && h > 0) [pose, from, pt] = ['cup', 'takeL', u / 0.2];
					else if (i === h) pose = 'cup';
					else if (i === h - 1 && u < 0.3) [pose, from, pt] = ['down', 'giveR', u / 0.3];
				} else if (dropAt !== undefined) pose = brokenT >= 0 ? 'head' : i === h ? 'giveR' : 'down';
				const near = Math.abs(i - (h + tk)) < 1.6;
				const st: SState =
					mood === 'happy'
						? {eyes: 'happy', mouth: 'grin', act: 'excited'}
						: mood === 'angry'
							? {eyes: 'dot', mouth: 'shout', brows: 1, act: 'explain', talk: true}
							: mood === 'sad'
								? {eyes: 'closed', mouth: 'frown', brows: -0.9, pose: 'head'}
								: brokenT >= 0
									? {eyes: 'wide', mouth: 'o', brows: -0.8, browUp: 1, pose, shake: 1}
									: {eyes: near ? 'squeeze' : 'dot', mouth: near ? 'teeth' : 'flat', brows: -0.6, pose, poseFrom: from, poseT: pt, sweat: near ? 1 : 0.3, face: Math.max(-1, Math.min(1, (ball[0] - GX(i)) * 0.9))};
				return <Puppet3D key={i} look={lk} position={[GX(i), Y, z]} faceCam={mood === 'stress' ? 0 : 0.5} seed={seed + i} state={st} />;
			})}
			{brokenT < 0 ? (
				<group position={ball}>
					<Sp p={[0, 0, 0]} rad={0.11} c="#cfefff" opacity={0.45} rough={0.04} metal={0.2} shadow={false} />
					<Sp p={[-0.035, 0.045, 0.08]} rad={0.022} c="#ffffff" e="#ffffff" ei={1} shadow={false} />
					<Glow p={[0, 0, 0]} s={0.6} c="#bff1ff" o={0.5} />
				</group>
			) : (
				shards.map((s, i) => {
					const t = Math.min(brokenT, 0.5);
					return <B key={i} p={[ball[0] + s.vx * t, Math.max(Y + 0.02, Y + 0.1 + s.vy * t - 4.9 * t * t), ball[2] + s.vz * t]} r={[s.r, s.r * 2, 0]} s={[s.s, 0.008, s.s * 0.7]} c="#dff6ff" opacity={0.7} shadow={false} />;
				})
			)}
		</group>
	);
};

// ---------- blindfold circle ring ----------
const RING_R = 4.3;
const ringSpot = (i: number): V3 => {
	const a = Math.PI + (i - 3.5) * 0.4;
	return [Math.sin(a) * RING_R, 0, Math.cos(a) * RING_R];
};
const FRONT_RING = Array.from({length: 13}, (_, i) => {
	const a = (i - 6) * 0.3;
	const x = Math.sin(a) * RING_R;
	const z = Math.cos(a) * RING_R;
	return {x, z, ry: Math.atan2(-x, -z)};
});
/** steps: index -> [startAt, endAt] in frames (relative to shot) to walk into the inner circle */
const RingPeople: React.FC<{c: ShotCtx; blind?: boolean | string; steps?: Record<number, [number, number]>; mood?: SState; moods?: Record<number, SState>; crowd?: boolean}> = ({c, blind = true, steps = {}, mood, moods = {}, crowd = true}) => (
	<group>
		{Array.from({length: 8}, (_, i) => {
			const home = ringSpot(i);
			const inner: V3 = [home[0] * 0.3, 0, home[2] * 0.3];
			const st = steps[i];
			const k = st ? k01(c.f, st[0], st[1]) : 0;
			const w = walkAlong([home, inner], k);
			const moving = st && k > 0 && k < 1;
			const isBlind = typeof blind === 'string' ? c.f < c.at(blind) : blind;
			const base: SState = moods[i] ?? mood ?? {eyes: 'dot', mouth: 'flat', brows: -0.4, act: i % 2 ? 'worried' : 'think'};
			return <Puppet3D key={i} look={i === 3 ? C413 : i === 6 ? HER : EXTRAS[i]} position={w.pos} yaw={faceTo(home, [0, 0, 0])} faceCam={0.25} seed={20 + i} state={{...base, blind: isBlind, ...(moving ? {walk: w.walk, act: undefined, pose: 'down'} : {})}} />;
		})}
		{crowd && <StickCrowd pts={FRONT_RING} cols={TEAL} />}
	</group>
);

// ---------- coin platform hero group ----------
const PLAT_LOOKS: SLook[] = [HER, EXTRAS[0], EXTRAS[2], EXTRAS[4], EXTRAS[7], EXTRAS[9]];
const PLAT_OFF = [0, -0.5, 0.5, -1.0, 1.0, -1.5];
const platSpot = (i: number): V3 => {
	const a = Math.PI + PLAT_OFF[i];
	return [Math.sin(a) * 1.0, PLAT_H, Math.cos(a) * 1.0];
};
/** gives: index -> frame it hands its coin to the collector. collector = 0 (HER) by default */
const PlatGroup: React.FC<{c: ShotCtx; gives?: Record<number, number>; collector?: number; mood?: SState; moods?: Record<number, SState>; off?: [number, number]}> = ({c, gives = {}, collector = 0, mood, moods = {}, off}) => {
	const given = Object.entries(gives).filter(([, fr]) => c.f >= fr + 8).length;
	return (
		<group>
			{PLAT_LOOKS.map((lk, i) => {
				let p = platSpot(i);
				const isCol = i === collector;
				const g = gives[i];
				const giving = g !== undefined && c.f >= g && c.f < g + 14;
				const gave = g !== undefined && c.f >= g + 8;
				const base: SState = moods[i] ?? mood ?? {eyes: 'dot', mouth: 'flat', brows: -0.3, act: i % 2 ? 'ask' : 'explain', talk: i % 3 === 0};
				let st: SState = {...base, held: gave || isCol ? 'none' : 'coin'};
				if (giving) st = {...st, act: undefined, pose: 'offer', poseFrom: 'down', poseT: (c.f - g) / 5};
				if (isCol) st = {...st, coins: 1 + given, act: given > 0 ? undefined : base.act, pose: given > 0 ? 'cup' : base.pose};
				let yaw = faceTo(p, [0, PLAT_H, 0.6]);
				let walk: number | undefined;
				if (isCol && off) {
					const k = k01(c.f, off[0], off[1]);
					const w = walkAlong([p, [p[0], 0, 0.8], [0.3, 0, 2.6], [0.6, 0, 4.2]], k);
					if (k > 0) {
						const z = w.pos[2];
						p = [w.pos[0], z < 1.2 ? PLAT_H : z < 1.8 ? PLAT_H * (1 - (z - 1.2) / 0.6) : 0, z];
						yaw = w.yaw;
						walk = k < 1 ? w.walk : undefined;
					}
				}
				return <Puppet3D key={i} look={lk} position={p} yaw={yaw} faceCam={0.35} seed={40 + i} state={{...st, walk}} />;
			})}
		</group>
	);
};

// ---------- helicopter flight ----------
const FLY_A: V3 = [-30, 16, 70];
const FLY_B: V3 = [ISLAND_P[0] - 4, 9, ISLAND_P[2] + 26];
const flyPos = (abs: number, t0: number, t1: number, a = FLY_A, b = FLY_B): V3 => lerp3(a, b, (abs - t0) / (t1 - t0));
const flyKeys = (t0: number, t1: number, off: V3, lookOff: V3, fov: number, a = FLY_A, b = FLY_B): CamKey[] => {
	const keys: CamKey[] = [];
	for (let s = t0; s <= t1 + 0.01; s += 0.5) {
		const p = flyPos(s, t0, t1, a, b);
		keys.push({pos: add(p, off), look: add(p, lookOff), fov, at: s});
	}
	return keys;
};
const HELI_YAW = faceTo(FLY_A, FLY_B);

// ---------- the 413 discovery ----------
const P413: V3 = [-0.4, 0, 1.15];
const SEARCH: SState[] = [{eyes: 'side', mouth: 'flat', brows: 0.4, act: 'think'}, {eyes: 'dot', mouth: 'o', brows: -0.3, act: 'ask'}, {eyes: 'dot', mouth: 'wavy', brows: -0.5, act: 'worried'}];
const searchState = (i: number): SState => SEARCH[i % 3];

// =====================================================================
const SHOTS: Shot[] = [
	// l1 "148 contestants." - crane down over the crowd toward the stage
	{
		at: 'l1',
		cam: [K([0, 14, 16], [0, 0, 1], 50), K([0, 2.4, -2.2], [0, 1.4, 6], 50)],
		scene: (c) => (
			<Arena f={c.f} sid="l1" screen={'148\nCONTESTANTS'}>
				<StickCrowd pts={gridPts(4, 1, 1.0, 1.0, -1.5, 8.5, Math.PI)} cols={TEAL} />
			</Arena>
		),
	},
	// l2 "One hidden golden ticket." - zoom under the ping pong table, the ticket glows
	{
		at: 'l2',
		trans: 'zoom',
		cam: [K([1.6, 0.5, 2.6], [-0.35, 0.6, 0.1], 40), K([0.3, 0.38, 1.1], [-0.35, 0.68, 0.1], 34)],
		scene: (c) => <CitySet f={c.f} />,
	},
	// l3 "Three helicopters, and a private island..." - slide along the helicopters, then rise to the island
	{
		at: 'l3',
		trans: 'whip',
		cam: [K([-14, 3, 12], [-9, 2, 0], 46), K([0, 3.2, 13], [0, 2, -1], 46, 'l3@1'), K([12, 6, 12], [6, 3, -40], 46, 'l3@5'), K([10, 9, 12], [ISLAND_P[0], 2, ISLAND_P[2]], 30, 'l3@9')],
		scene: (c) => <HelipadSet f={c.f} spin={0.8} />,
	},
	// l3@10 "...closer to five million dollars." - flash: the money pile
	{
		at: 'l3@10',
		trans: 'flash',
		cam: [K([0, 3.2, 1.5], [0, 1.4, -6.6], 44), K([0, 2.2, -2.4], [0, 1.3, -6.6], 44)],
		scene: (c) => (
			<Arena f={c.f} sid="l3m" screen="$5,000,000" screenFg={GOLD} screenBg="#1f1400" tint={GOLD} money={0.5 + c.f / 60} crowd={false}>
				<Glow p={[0, 2, -6.6]} s={8} c={GOLD} o={0.3} />
			</Arena>
		),
	},
	// l4 "MrBeast has turned the game into a giant treasure hunt." - push in to MrBeast on stage
	{
		at: 'l4',
		trans: 'whip',
		dir: -1,
		cam: [K([3, 3.2, 6], [0, 2.4, -6], 48), K([0.8, 2.1, -2.4], [0, 2.0, -6], 40)],
		scene: (c) => (
			<Arena f={c.f} sid="l4" screen={after(c, 'l4@7') ? 'TREASURE\nHUNT' : 'BEAST\nGAMES'} crowd="small">
				<Beast state={swap(c, 'l4@7', MIC, {eyes: 'happy', mouth: 'grin', brows: 0.3, pose: 'cheer', held: 'mic'})} />
			</Arena>
		),
	},
	// l5 "But finding the golden ticket is only the beginning," - City: the ticket glows under the table
	{
		at: 'l5',
		trans: 'zoom',
		cam: [K([5, 1.6, 6], [0, 0.7, 0], 46), K([2.4, 0.6, 2.6], [-0.35, 0.65, 0.1], 40)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Searchers f={c.f} />
			</CitySet>
		),
	},
	// l5@9 "because getting onto that helicopter is where things get crazy." - low orbit, contestants run to it
	{
		at: 'l5@9',
		trans: 'whip',
		cam: orbitKeys([0, 1.5, -1], 9, 1.2, 0.9, -0.3, sec('l5@9'), sec('l6'), 4, 50, 2),
		scene: (c) => (
			<HelipadSet f={c.f} spin={1}>
				{[0, 1, 2, 3].map((i) => {
					const w = walkAlong([[-6 + i * 1.2, 0, 10], [-1 + i * 0.6, 0, 3]], k01(c.f, 0, c.dur));
					return <Puppet3D key={i} look={EXTRAS[i]} position={[w.pos[0], 0.6, w.pos[2]]} yaw={w.yaw} faceCam={0.2} seed={60 + i} state={{eyes: 'wide', mouth: 'open', brows: 0.6, walk: w.walk * 1.4, run: true}} />;
				})}
			</HelipadSet>
		),
	},
	// l6 "Welcome to the golden ticket challenge, where one lucky discovery could change everything,"
	{
		at: 'l6',
		trans: 'flash',
		cam: [K([-3.5, 2.6, 2.5], [0, 2.4, -3], 44), K([3.5, 2.2, 2.5], [0, 2.4, -3], 44)],
		scene: (c) => (
			<Arena f={c.f} sid="l6" screen={'GOLDEN TICKET\nCHALLENGE'} screenFg={GOLD} tint={GOLD} crowd="small">
				<BigTicket p={[0, 2.4 + Math.sin(c.f * 0.06) * 0.08, -3]} r={[0.1, Math.sin(c.f * 0.03) * 0.5, 0.05]} s={1.3} id="bt6" />
			</Arena>
		),
	},
	// l6@13 "and one bad decision could send a contestant straight home." - one walks out under a red light
	{
		at: 'l6@13',
		trans: 'whip',
		cam: [K([2, 1.8, 4.5], [0, 1.2, 0], 44), K([3.5, 2.2, 6.5], [0.5, 1.2, -3], 46)],
		scene: (c) => {
			const w = walkAlong([[0, 0, 0], [0.6, 0, -4.5]], k01(c.f, c.at('l6@17'), c.dur));
			return (
				<Arena f={c.f} sid="l6b" screen="ELIMINATED" screenBg="#3a0006" tint="#ff2a2a" crowd={false}>
					<Puppet3D look={EXTRAS[8]} position={w.pos} yaw={c.f > c.at('l6@17') ? w.yaw : 0} faceCam={c.f > c.at('l6@17') ? 0 : 0.7} seed={61} state={c.f > c.at('l6@17') ? {eyes: 'closed', mouth: 'frown', brows: -1, walk: w.walk} : {eyes: 'wide', mouth: 'o', brows: -0.9, browUp: 1, pose: 'head'}} />
					<Elim p={[0, 0, 0]} id="el6" k={k01(c.f, 0, 10)} />
				</Arena>
			);
		},
	},
	// l7 "The contestants have already survived several brutal stages of the competition." - slide past tired contestants
	{
		at: 'l7',
		trans: 'dissolve',
		cam: [K([-5, 1.7, 3.4], [-4, 1.3, 0], 44), K([4, 1.7, 3.4], [5, 1.3, 0], 44)],
		scene: (c) => (
			<Arena f={c.f} sid="l7" screen={'STAGE 1 ✓   STAGE 2 ✓\nSTAGE 3 ✓   STAGE 4 ✓'} crowd={false}>
				{EXTRAS.slice(0, 8).map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-4.5 + i * 1.35, 0, (i % 2) * 0.5]} seed={70 + i} faceCam={0.7} state={{eyes: 'lidded', mouth: i % 2 ? 'wavy' : 'open', brows: -0.7, sweat: 1, pose: i % 3 === 0 ? 'hips' : 'down', tilt: 0.1}} />
				))}
			</Arena>
		),
	},
	// l8 "They've made alliances, taken risks, and watched other players get eliminated."
	{
		at: 'l8',
		trans: 'whip',
		cam: orbitKeys([0, 1.3, 0], 4.5, 1.9, -0.6, 0.6, sec('l8'), sec('l9'), 4, 46, 1.2),
		scene: (c) => (
			<Arena f={c.f} sid="l8" screen={after(c, 'l8@5') ? 'ELIMINATED' : 'ALLIANCES'} screenBg={after(c, 'l8@5') ? '#3a0006' : '#071a3d'} crowd={false}>
				<Puppet3D look={C413} position={[-0.9, 0, 0]} yaw={1.2} faceCam={0.3} seed={1} state={{eyes: 'happy', mouth: 'grin', pose: 'offer'}} />
				<Puppet3D look={EXTRAS[2]} position={[-0.15, 0, 0.1]} yaw={-1.2} faceCam={0.3} seed={2} state={{eyes: 'happy', mouth: 'smile', pose: 'offer'}} />
				<Puppet3D look={EXTRAS[1]} position={[-0.5, 0, -0.7]} faceCam={0.5} seed={3} state={{eyes: 'happy', mouth: 'grin', act: 'excited'}} />
				<Puppet3D look={EXTRAS[9]} position={[2.2, 0, -0.4]} faceCam={0.6} seed={4} state={after(c, 'l8@8') ? {eyes: 'closed', mouth: 'frown', brows: -1, pose: 'head'} : {eyes: 'dot', mouth: 'flat', act: 'think'}} />
				{after(c, 'l8@8') && <Elim p={[2.2, 0, -0.4]} id="el8" k={k01(c.f, c.at('l8@8'), c.at('l8@8') + 8)} />}
			</Arena>
		),
	},
	// l9 "But now MrBeast announces that the next stage will take place on the island."
	{
		at: 'l9',
		trans: 'dissolve',
		cam: [K([-2.5, 1.9, -1.5], [0, 2.0, -6], 42), K([0, 3.4, 4.5], [0, 4.2, -11], 48, 'l9@11')],
		scene: (c) => (
			<Arena f={c.f} sid="l9" screen={after(c, 'l9@10') ? 'NEXT STAGE:\nTHE ISLAND' : 'BEAST\nGAMES'} crowd="small" tint={after(c, 'l9@10') ? '#3fe0c8' : BLUE}>
				<Beast state={swap(c, 'l9@3', MIC, {eyes: 'happy', mouth: 'grin', brows: 0.3, pose: 'point', held: 'mic', talk: true})} />
			</Arena>
		),
	},
	// l10 "There's just one problem: not everybody is getting a seat." - crowd vs one helicopter
	{
		at: 'l10',
		trans: 'whip',
		cam: [K([-2, 1.5, 9], [0, 1.6, -1], 46), K([1.5, 2.2, 7.5], [0, 2.4, -1], 42)],
		scene: (c) => (
			<HelipadSet f={c.f} spin={0}>
				<group position={[0, 0.6, 0]}>
					<StickCrowd pts={gridPts(8, 3, 0.9, 0.9, -3.2, 4.5, Math.PI)} cols={TEAL} />
				</group>
				{after(c, 'l10@4') && <Label id="l10-s" text="NOT ENOUGH SEATS" p={[0, 5.2, -1]} w={5} h={0.7} bg="#c0141a" fg="#fff" size={0.7} />}
				{[0, 1, 2].map((i) => (
					<Puppet3D key={i} look={EXTRAS[i + 3]} position={[-1.2 + i * 1.2, 0.6, 6.4]} faceCam={0.5} seed={80 + i} state={{eyes: 'wide', mouth: 'wavy', brows: -0.8, act: 'worried'}} />
				))}
			</HelipadSet>
		),
	},
	// l11 "A golden ticket has been hidden somewhere inside the city." - fly over Beast City
	{
		at: 'l11',
		trans: 'zoom',
		cam: [K([-26, 22, 26], [0, 0, -4], 50), K([6, 9, 14], [0, 0.8, 0], 46)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Searchers f={c.f} n={26} />
				<Mark p={[-0.35, 2.4, 0.1]} text="?" id="m11" s={1.4} pop={k01(c.f, c.at('l11@6'), c.at('l11@6') + 10)} />
			</CitySet>
		),
	},
	// l12 "Whoever finds it first wins a helicopter ride to the island," - chase the helicopter over the ocean
	{
		at: 'l12',
		trans: 'whip',
		cam: flyKeys(sec('l12'), sec('l12@11') + 0.4, [9, 1.5, 9], [0, 0, -4], 44),
		scene: (c) => (
			<OceanSet time="day">
				<Heli f={c.f} id="fly12" p={flyPos(sec('l12') + c.f / 30, sec('l12'), sec('l12@11') + 0.4)} ry={HELI_YAW} bank={0.08} pitch={0.1} />
			</OceanSet>
		),
	},
	// l12@11 "and gets to bring five other contestants." - the finder + five pop in front of the helicopter
	{
		at: 'l12@11',
		trans: 'flash',
		cam: [K([0, 1.9, 9.5], [0, 1.5, 0], 46), K([0, 2.3, 7.5], [0, 1.6, 0], 46)],
		scene: (c) => (
			<HelipadSet f={c.f} spin={0.6}>
				{[C413, EXTRAS[0], EXTRAS[1], EXTRAS[2], EXTRAS[3], EXTRAS[4]].map((lk, i) => {
					const pop = i === 0 ? 1 : k01(c.f, c.at('l12@15') + (i - 1) * 4, c.at('l12@15') + (i - 1) * 4 + 6);
					if (pop <= 0) return null;
					const x = -2.5 + i * 1.0;
					return (
						<group key={i}>
							<Puppet3D look={lk} position={[x, 0.6, 3.5]} scale={0.6 + 0.4 * pop} faceCam={0.9} seed={90 + i} state={i === 0 ? {eyes: 'happy', mouth: 'grin', pose: 'up', held: 'ticket'} : {eyes: 'happy', mouth: 'grin', act: 'excited'}} />
							{i > 0 && <FloorRing p={[x, 0.6, 3.5]} c={GOLD} o={pop} />}
						</group>
					);
				})}
				<Label id="l12-6" text="6 SEATS" p={[0, 4.8, -1]} w={3} h={0.7} bg={GOLD} fg="#111" size={0.75} />
			</HelipadSet>
		),
	},
	// l13 "So, six people, one ticket, and hundreds of places to search." - crane up, ? marks pop everywhere
	{
		at: 'l13',
		trans: 'whip',
		cam: [K([3, 2, 9], [0, 1, 0], 48), K([0, 16, 15], [0, 0, -3], 52)],
		scene: (c) => {
			const spots: V3[] = [[-6.5, 1.6, -3.5], [6.4, 1.2, -4.3], [-9, 1.6, 2.5], [8.5, 2.0, 2.5], [-3.5, 2.2, -6.5], [3.5, 2.2, -6.5], [10.5, 1.0, -2], [-15, 4, -11.8], [-6, 4, -12.8], [3, 4, -12.3], [12, 4, -11.8], [-0.35, 1.6, 0.1], [-12, 4.6, -5], [12, 4.6, 5]];
			return (
				<CitySet f={c.f}>
					<Searchers f={c.f} n={20} />
					{spots.map((p, i) => (
						<Mark key={i} p={p} text="?" id={`m13-${i}`} s={1.2} pop={k01(c.f, c.at('l13@6') + i * 3, c.at('l13@6') + i * 3 + 8)} />
					))}
				</CitySet>
			);
		},
	},
	// l14 "Suddenly, everybody becomes a detective." - push in on three detectives (fedoras!)
	{
		at: 'l14',
		trans: 'zoom',
		cam: [K([0, 1.8, 7], [0, 1.4, 2], 44), K([0, 1.6, 4.6], [0, 1.45, 2], 38)],
		scene: (c) => (
			<CitySet f={c.f}>
				{[0, 1, 2].map((i) => (
					<Puppet3D key={i} look={{...EXTRAS[i + 4], hat: 'slouch', hairColor: EXTRAS[i + 4].hairColor}} position={[-1.1 + i * 1.1, 0, 2]} faceCam={0.85} seed={100 + i} state={{eyes: i === 1 ? 'lidded' : 'side', mouth: 'smirk', brows: 0.5, browCock: 1, act: 'think'}} />
				))}
			</CitySet>
		),
	},
	// l15 "searching buildings, checking corners, inspecting objects, and looking in places..." - one sideways slide
	{
		at: 'l15',
		trans: 'whip',
		cam: [K([-9, 2.0, -5.5], [-6, 1.6, -12], 46), K([-3.0, 2.0, 0.6], [-6.4, 0.8, -3.4], 46, 'l15@5'), K([3.2, 2.0, 0.4], [6.4, 0.7, -3.8], 46, 'l15@7'), K([8, 1.8, 6.5], [8.5, 0.9, 2.5], 46, 'l15@11')],
		scene: (c) => (
			<CitySet f={c.f}>
				<Puppet3D look={EXTRAS[0]} position={[-6.2, 0, -10.6]} yaw={Math.PI} faceCam={0.2} seed={110} state={{eyes: 'side', mouth: 'flat', pose: 'think'}} />
				<Puppet3D look={EXTRAS[1]} position={[-6.0, 0, -2.6]} yaw={-2.2} faceCam={0.3} seed={111} state={{eyes: 'dot', mouth: 'o', crouch: 0.6, pose: 'reach'}} />
				<Puppet3D look={EXTRAS[2]} position={[6.0, 0, -3.3]} yaw={2.6} faceCam={0.3} seed={112} state={{eyes: 'dot', mouth: 'flat', brows: 0.4, crouch: 0.4, pose: 'reach'}} />
				<Puppet3D look={EXTRAS[3]} position={[7.6, 0, 3.5]} yaw={3.0} faceCam={0.3} seed={113} state={{eyes: 'side', mouth: 'wavy', act: 'think'}} />
				<Searchers f={c.f} n={14} r={7} />
			</CitySet>
		),
	},
	// l16 "Some run around like they're searching for a missing phone." - chase cam behind a runner
	{
		at: 'l16',
		trans: 'whip',
		dir: -1,
		cam: [K([-8, 1.6, 7], [-4, 1.2, 4], 50), K([4, 1.6, 7.5], [8, 1.2, 4], 50)],
		scene: (c) => {
			const k = k01(c.f, 0, c.dur);
			return (
				<CitySet f={c.f}>
					{[0, 1].map((i) => {
						const w = walkAlong([[-7 + i * 1.5, 0, 4.5 - i], [9 + i * 1.5, 0, 4.5 - i]], k);
						return <Puppet3D key={i} look={EXTRAS[5 + i]} position={w.pos} yaw={w.yaw} faceCam={0.15} seed={120 + i} state={{eyes: 'wide', mouth: 'open', brows: -0.6, walk: w.walk * 1.5, run: true, sweat: 1, pose: i ? 'head' : 'down'}} />;
					})}
					<Searchers f={c.f} n={18} speed={2} />
				</CitySet>
			);
		},
	},
	// l17 "Others carefully inspect every suspicious object." - slow push to a crouched inspector
	{
		at: 'l17',
		trans: 'dissolve',
		cam: [K([-3.9, 1.8, -0.6], [-6.3, 0.8, -3.6], 44), K([-4.7, 1.2, -1.6], [-6.3, 0.75, -3.6], 38)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Puppet3D look={EXTRAS[7]} position={[-5.6, 0, -3.5]} yaw={-1.7} faceCam={0.45} seed={130} state={{eyes: 'lidded', mouth: 'flat', brows: 0.6, browCock: 1, crouch: 0.7, pose: 'reach'}} />
				<Mark p={[-6.6, 2.0, -3.6]} text="?" id="m17" s={0.7} pop={k01(c.f, 10, 18)} />
			</CitySet>
		),
	},
	// l18 "And every time someone bends down, nearby contestants probably think they found it."
	{
		at: 'l18',
		trans: 'whip',
		cam: orbitKeys([5.5, 0.9, 2.5], 5, 1.8, 0.4, -0.5, sec('l18'), sec('l19'), 4, 46, 0.9),
		scene: (c) => {
			const bend = k01(c.f, c.at('l18@4'), c.at('l18@4') + 8);
			const look = after(c, 'l18@6');
			return (
				<CitySet f={c.f}>
					<Puppet3D look={EXTRAS[8]} position={[5.5, 0, 2.5]} faceCam={0.4} seed={140} state={{eyes: 'dot', mouth: 'flat', crouch: bend * 0.8, pose: bend > 0 ? 'reach' : 'down', poseFrom: 'down', poseT: bend}} />
					{[[3.2, 3.6], [7.6, 3.8], [4.2, 0.2], [7.2, 0.6]].map(([x, z], i) => (
						<group key={i}>
							<Puppet3D look={EXTRAS[i]} position={[x, 0, z]} yaw={look ? faceTo([x, 0, z], [5.5, 0, 2.5]) : 0} faceCam={look ? 0.2 : 0.6} seed={141 + i} state={look ? {eyes: 'wide', mouth: 'o', brows: 0.5, browUp: 1, pose: 'head'} : searchState(i)} />
							{look && <Mark p={[x, 2.25, z]} text="!" id={`m18-${i}`} s={0.6} pop={k01(c.f, c.at('l18@6') + i * 2, c.at('l18@6') + i * 2 + 6)} />}
						</group>
					))}
				</CitySet>
			);
		},
	},
	// l19 "Then comes the big discovery." - slow dramatic push to the ping pong table
	{
		at: 'l19',
		trans: 'flash',
		cam: [K([0, 4.5, 8], [0, 0.7, 0], 44), K([0, 1.8, 4.2], [0, 0.7, 0], 40)],
		scene: (c) => (
			<CitySet f={c.f} time="golden">
				<Puppet3D look={C413} position={P413} yaw={Math.PI} faceCam={0.3} seed={1} state={{eyes: 'dot', mouth: 'flat', act: 'think'}} />
			</CitySet>
		),
	},
	// l20 "Contestant 413 finds the golden ticket underneath the ping pong table." - low camera under the table
	{
		at: 'l20',
		trans: 'dissolve',
		cam: [K([-3.6, 1.7, 3.4], [-0.4, 0.9, 0.9], 44), K([-2.7, 0.9, 0.6], [-0.4, 0.8, 0.85], 40, 'l20@6'), K([-2.1, 0.82, 0.5], [-0.4, 0.78, 0.8], 36)],
		scene: (c) => {
			const down = k01(c.f, c.at('l20@2'), c.at('l20@5'));
			const lbl = after(c, 'l20@1');
			return (
				<CitySet f={c.f} time="golden" ticket={1 + (after(c, 'l20@6') ? 0.6 : 0)}>
					<Puppet3D look={C413} position={P413} yaw={-2.8} faceCam={0} seed={1} state={after(c, 'l20@6') ? {eyes: 'wide', mouth: 'open', brows: 0.3, browUp: 1, crouch: 1.4, pose: 'reach'} : {eyes: 'dot', mouth: 'flat', brows: 0.3, crouch: down * 1.4, pose: down > 0.3 ? 'reach' : 'down'}} />
					{lbl && <Label id="l20-n" text="#413" p={[P413[0], 2.2 - down * 0.35, P413[2] + 0.3]} r={[0, Math.PI, 0]} w={0.8} h={0.3} bg="#111" fg={GOLD} size={0.75} />}
				</CitySet>
			);
		},
	},
	// l21 "Yes, under a ping pong table." - he jumps up with the ticket, camera cranes around
	{
		at: 'l21',
		trans: 'flash',
		cam: orbitKeys([P413[0], 1.4, P413[2]], 3.2, 1.3, -0.7, 0.5, sec('l21'), sec('l22'), 3, 46, 1.4),
		scene: (c) => (
			<CitySet f={c.f} time="golden" ticket={0}>
				<Puppet3D look={C413} position={P413} faceCam={0.8} seed={1} state={{eyes: 'happy', mouth: 'grin', brows: 0.3, pose: 'up', held: 'ticket', bounce: Math.abs(Math.sin(c.f * 0.3)) * 0.4}} />
			</CitySet>
		),
	},
	// l22 "While everybody else is searching everywhere, the winning ticket is hiding in a place people could easily walk past."
	{
		at: 'l22',
		trans: 'dissolve',
		cam: [K([0.6, 0.35, -1.4], [-0.3, 0.6, 3], 50), K([-0.9, 0.35, -1.2], [-0.2, 0.7, 3], 50)],
		scene: (c) => (
			<CitySet f={c.f}>
				{[0, 1, 2, 3].map((i) => {
					const k = k01(c.f, i * 25, c.dur - 10 + i * 10);
					const w = walkAlong([[-6 + (i % 2) * 12, 0, 1.6 + i * 0.9], [6 - (i % 2) * 12, 0, 1.6 + i * 0.9]], k);
					return <Puppet3D key={i} look={EXTRAS[i + 2]} position={w.pos} yaw={w.yaw} faceCam={0.1} seed={150 + i} state={{eyes: 'side', mouth: 'flat', brows: 0.3, walk: w.walk}} />;
				})}
				<Searchers f={c.f} n={14} r={10} />
			</CitySet>
		),
	},
	// l23 "That's the kind of moment that makes you question your entire search strategy." - confused searcher
	{
		at: 'l23',
		trans: 'whip',
		cam: [K([-3, 1.8, 5.5], [-3, 1.4, 1], 44), K([-3, 1.6, 3.6], [-3, 1.5, 1], 38)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Puppet3D look={EXTRAS[4]} position={[-3, 0, 1]} faceCam={0.9} seed={160} state={swap(c, 'l23@8', {eyes: 'dot', mouth: 'flat', brows: -0.3, act: 'think'}, {eyes: 'wide', mouth: 'wavy', brows: -0.8, browUp: 1, pose: 'shrug'})} />
				<Mark p={[-2.6, 2.3, 1]} text="?!" id="m23" s={0.7} pop={k01(c.f, c.at('l23@8'), c.at('l23@8') + 6)} />
			</CitySet>
		),
	},
	// l24 "But finding the ticket comes with another responsibility." - crane up over 413 surrounded by the crowd
	{
		at: 'l24',
		trans: 'dissolve',
		cam: [K([0, 1.5, 3.2], [-0.4, 1.6, 1.2], 44), K([0, 6, 7], [-0.4, 1, 1.2], 48)],
		scene: (c) => (
			<CitySet f={c.f} time="golden" ticket={0}>
				<Puppet3D look={C413} position={P413} faceCam={0.9} seed={1} state={{eyes: 'dot', mouth: 'smirk', brows: 0.3, pose: 'offer', held: 'ticket'}} />
				<StickCrowd pts={ringPts(16, 3.4, P413[0], P413[2])} cols={TEAL} />
			</CitySet>
		),
	},
	// l25 "Contestant 413 gets to choose five people to join him on the helicopter." - he points, five light up
	{
		at: 'l25',
		trans: 'whip',
		cam: [K([-4.5, 1.8, 5], [-2, 1.3, 0], 46), K([4.5, 1.8, 5], [2, 1.3, 0], 46)],
		scene: (c) => (
			<Arena f={c.f} sid="l25" screen={'CHOOSE\n5'} screenFg={GOLD} tint={GOLD} crowd={false}>
				<Puppet3D look={C413} position={[-3.4, 0, 2.2]} yaw={0.9} faceCam={0.4} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.4, pose: 'point', held: 'ticket'}} />
				{EXTRAS.slice(0, 7).map((lk, i) => {
					const x = -1.8 + i * 1.0;
					const chosen = i < 5 && after(c, 'l25@4') && c.f >= c.at('l25@4') + i * 8;
					return (
						<group key={i}>
							<Puppet3D look={lk} position={[x, 0, -0.4]} faceCam={0.7} seed={170 + i} state={chosen ? {eyes: 'happy', mouth: 'grin', act: 'excited'} : {eyes: 'dot', mouth: 'flat', brows: -0.4, act: 'ask'}} />
							{chosen && <FloorRing p={[x, 0, -0.4]} c={GOLD} />}
						</group>
					);
				})}
			</Arena>
		),
	},
	// l26 "And suddenly, the golden ticket isn't just a reward. It's power."
	{
		at: 'l26',
		trans: 'zoom',
		cam: [K([0.9, 1.7, 1.5], [0, 1.7, 0], 40), K([0.5, 0.55, 2.6], [0, 1.5, 0], 46, 'l26@9'), K([0.2, 0.5, 2.2], [0, 1.5, 0], 50)],
		scene: (c) => (
			<Arena f={c.f} sid="l26" screen={after(c, 'l26@9') ? 'POWER' : 'REWARD'} screenFg={GOLD} tint={GOLD} crowd={false}>
				<Puppet3D look={C413} position={[0, 0, 0]} faceCam={0.9} seed={1} state={after(c, 'l26@9') ? {eyes: 'lidded', mouth: 'smirk', brows: 0.8, pose: 'up', held: 'ticket'} : {eyes: 'happy', mouth: 'smile', pose: 'offer', held: 'ticket'}} />
				{after(c, 'l26@9') && <Glow p={[0.3, 1.9, 0]} s={6} c={GOLD} o={0.35} />}
			</Arena>
		),
	},
	// l27 "Does he choose friends, people he trusts, or contestants who might help him later?" - slide across three groups
	{
		at: 'l27',
		trans: 'whip',
		cam: [K([-5, 1.9, 4.5], [-4, 1.4, 0], 46), K([0, 1.9, 4.5], [0, 1.4, 0], 46, 'l27@5'), K([4.5, 1.9, 4.5], [4, 1.4, 0], 46, 'l27@8'), K([0, 4.5, 9], [0, 1.2, 0], 52)],
		scene: (c) => (
			<Arena f={c.f} sid="l27" screen="?" crowd={false}>
				{[
					['FRIENDS', -4, '#ff6b9a', 'l27@3'],
					['TRUST', 0, '#3fe0c8', 'l27@5'],
					['USEFUL', 4, '#ffd23f', 'l27@8'],
				].map(([t, x, col, at], g) => (
					<group key={g}>
						{[0, 1].map((j) => (
							<Puppet3D key={j} look={EXTRAS[g * 2 + j + 1]} position={[(x as number) - 0.5 + j, 0, 0]} faceCam={0.7} seed={180 + g * 2 + j} state={{eyes: g === 2 ? 'lidded' : 'happy', mouth: g === 2 ? 'smirk' : 'smile', act: g === 0 ? 'excited' : g === 1 ? 'explain' : 'proud'}} />
						))}
						{after(c, at as string) && <Label id={`l27-${g}`} text={t as string} p={[x as number, 2.35, 0]} w={2} h={0.42} bg={col as string} fg="#111" size={0.72} />}
					</group>
				))}
				<Puppet3D look={C413} position={[0, 0, 3]} yaw={Math.PI} faceCam={0} seed={1} state={{eyes: 'dot', mouth: 'flat', act: 'think', held: 'ticket'}} />
			</Arena>
		),
	},
	// l28 "While everyone waits for his decision, the next challenge begins."
	{
		at: 'l28',
		trans: 'dissolve',
		cam: [K([0, 1.6, 6.5], [0, 1.4, 0], 44), K([0, 2.6, 9], [0, 2.4, -6], 50)],
		scene: (c) => (
			<Arena f={c.f} sid="l28" screen={after(c, 'l28@6') ? 'NEXT\nCHALLENGE' : 'BEAST\nGAMES'} crowd="small">
				{EXTRAS.slice(2, 7).map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-2 + i, 0, 3.5]} faceCam={0.6} seed={190 + i} state={{eyes: 'dot', mouth: 'flat', brows: -0.5, act: 'worried'}} />
				))}
			</Arena>
		),
	},
	// l29 "MrBeast introduces a competition involving..."
	{
		at: 'l29',
		trans: 'whip',
		cam: [K([1.6, 2.1, -2.4], [0, 2.0, -6], 42), K([-1, 2.2, -2.8], [0, 2.0, -6], 40)],
		scene: (c) => (
			<Arena f={c.f} sid="l29" screen={'3 HELICOPTERS\n18 SEATS'} crowd="small">
				<Beast state={{...MIC, pose: 'mic'}} />
			</Arena>
		),
	},
	// l29@5 "...three helicopters and eighteen available seats." - orbit the helipad, 18 seats pop up
	{
		at: 'l29@5',
		trans: 'zoom',
		cam: orbitKeys([0, 2.5, 0], 22, 7, -0.5, 0.35, sec('l29@5'), sec('l30'), 4, 46, 3),
		scene: (c) => (
			<HelipadSet f={c.f} spin={0.5} seats={k01(c.f, c.at('l29@8'), c.at('l29@8') + 30)}>
				{after(c, 'l29@8') && <Label id="l29-18" text="18 SEATS" p={[0, 8.6, 0]} w={5} h={1} bg={GOLD} fg="#111" size={0.75} />}
			</HelipadSet>
		),
	},
	// l30 "Contestants are divided into teams of six." - crane over the three runways
	{
		at: 'l30',
		trans: 'flash',
		cam: [K([0, 9, 10], [0, 0.5, 0], 50), K([0, 2.4, 6], [0, 1.2, 0], 46)],
		scene: (c) => (
			<GlassSet f={c.f}>
				<GlassTeam f={c.f} bp={0} />
			</GlassSet>
		),
	},
	// l31 "Their task sounds simple: pass a fragile glass ball down the line without breaking it." - follow the ball
	{
		at: 'l31',
		trans: 'dissolve',
		cam: [K([-2.2, 1.8, 3.4], [-1.9, 1.4, 0], 40), K([2.2, 1.8, 3.4], [1.9, 1.4, 0], 40)],
		scene: (c) => (
			<GlassSet f={c.f}>
				<GlassTeam f={c.f} bp={Math.max(0, ((c.f - c.at('l31@4')) / (c.dur - c.at('l31@4'))) * 5)} />
			</GlassSet>
		),
	},
	// l32 "But remember, this is Beast Games."
	{
		at: 'l32',
		trans: 'whip',
		cam: [K([0, 2.3, -1.5], [0, 2.1, -6], 44), K([0, 2.0, -3], [0, 2.0, -6], 40)],
		scene: (c) => (
			<Arena f={c.f} sid="l32" crowd="small">
				<Beast state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'mic', held: 'mic', talk: true}} />
			</Arena>
		),
	},
	// l32@6 "Even the simplest activity can become stressful when millions of dollars are involved."
	{
		at: 'l32@6',
		trans: 'zoom',
		cam: [K([0.5, 1.6, 2.6], [0.4, 1.4, 0], 40), K([0.2, 1.5, 1.7], [0.4, 1.45, 0], 36)],
		scene: (c) => (
			<GlassSet f={c.f} others={false}>
				<GlassTeam f={c.f} bp={2.1 + Math.sin(c.f * 0.04) * 0.08} />
				{after(c, 'l32@13') && <Label id="l32-m" text="$5,000,000" p={[0, 4.5, -9.8]} w={15} h={3} bg="#1f1400" fg={GOLD} size={0.8} glow />}
			</GlassSet>
		),
	},
	// l33 "The contestants must balance the ball and carefully pass it from one teammate to another." - close tracking on hands
	{
		at: 'l33',
		trans: 'dissolve',
		cam: [K([-1.4, 1.65, 1.6], [-1.2, 1.45, 0.3], 38), K([1.6, 1.65, 1.6], [1.4, 1.45, 0.3], 38)],
		scene: (c) => (
			<GlassSet f={c.f} others={false}>
				<GlassTeam f={c.f} bp={0.4 + (c.f / c.dur) * 4.4} />
			</GlassSet>
		),
	},
	// l34 "Move too quickly, and disaster could happen." - the red team drops it: crash!
	{
		at: 'l34',
		trans: 'whip',
		shake: 0.0,
		cam: [K([0.4, 2.0, -1.6], [0, 1.3, -5.5], 46), K([0.6, 1.5, -2.4], [0.2, 1.0, -5.4], 44)],
		scene: (c) => (
			<GlassSet f={c.f} others={false} tint="#ff4a4a">
				<group>
					<GlassTeam f={c.f} bp={2.7 + Math.min(c.f, c.at('l34@4')) * 0.03} z={-5.5} dropAt={c.at('l34@4')} looks={TEAM2} seed={30} />
				</group>
				{after(c, 'l34@5') && <Label id="l34-x" text="CRASH!" p={[0, 2.8, -5.5]} w={2.6} h={0.8} bg="transparent" fg="#ff3b30" size={0.9} glow />}
			</GlassSet>
		),
	},
	// l35 "Move too slowly, and another team might beat you." - slide from the slow team to the fast one
	{
		at: 'l35',
		trans: 'whip',
		dir: -1,
		cam: [K([0, 1.8, 3.6], [0, 1.3, 0], 44), K([0, 2.0, 9.8], [0, 1.3, 5.5], 44, 'l35@5'), K([1.5, 2.0, 9.3], [1.5, 1.3, 5.5], 44)],
		scene: (c) => (
			<GlassSet f={c.f} others={false} tint="#ffd23f">
				<GlassTeam f={c.f} bp={1 + c.f * 0.005} />
				<GlassTeam f={c.f} bp={Math.min(5, 1.5 + c.f * 0.06)} z={5.5} looks={TEAM2} seed={30} />
				{c.f > (5 - 1.5) / 0.06 && <Label id="l35-w" text="DONE!" p={[1.9, 2.5, 5.5]} w={1.6} h={0.5} bg="#2ecc71" fg="#fff" size={0.75} />}
			</GlassSet>
		),
	},
	// l36 "It's teamwork under pressure." - quick orbit around the team
	{
		at: 'l36',
		trans: 'dissolve',
		cam: orbitKeys([0, 1.3, 0], 4, 1.6, -0.8, 0.6, sec('l36'), sec('l37'), 3, 46, 1.3),
		scene: (c) => (
			<GlassSet f={c.f}>
				<GlassTeam f={c.f} bp={3 + (c.f / c.dur) * 1.2} />
			</GlassSet>
		),
	},
	// l37 "Some teams manage to complete the challenge and secure their helicopter seats." - team walks to the helicopter
	{
		at: 'l37',
		trans: 'flash',
		cam: [K([5, 2, 12], [0, 1.6, 2], 46), K([3, 2.6, 7], [0, 2, -1], 46)],
		scene: (c) => (
			<HelipadSet f={c.f} spin={0.7}>
				{TEAM.map((lk, i) => {
					const w = walkAlong([[-2.5 + i, 0, 9], [-2.5 + i * 0.9, 0, 4]], k01(c.f, 0, c.at('l37@7')));
					const there = after(c, 'l37@7');
					return <Puppet3D key={i} look={lk} position={[w.pos[0], 0.6, w.pos[2]]} yaw={there ? 0 : w.yaw} faceCam={there ? 0.7 : 0.1} seed={10 + i} state={there ? {eyes: 'happy', mouth: 'grin', act: 'excited'} : {eyes: 'happy', mouth: 'smile', walk: w.walk}} />;
				})}
				{after(c, 'l37@7') && <Label id="l37-s" text="SEATS SECURED" p={[0, 4.8, -1]} w={4.6} h={0.7} bg="#2ecc71" fg="#fff" size={0.7} />}
			</HelipadSet>
		),
	},
	// l38 "Others discover that keeping a glass ball balanced is apparently harder than keeping a friendship together..."
	{
		at: 'l38',
		trans: 'whip',
		cam: orbitKeys([0, 1.2, -5.5], 4, 1.7, 0.7, -0.6, sec('l38'), sec('l39'), 4, 44, 1.1),
		scene: (c) => (
			<GlassSet f={c.f} others={false} tint="#ff4a4a">
				<GlassTeam f={c.f + 200} bp={2.7} z={-5.5} dropAt={0} looks={TEAM2} seed={30} mood={after(c, 'l38@13') ? 'angry' : 'sad'} />
			</GlassSet>
		),
	},
	// l39 "But the remaining contestants aren't finished." - crane over the determined crowd
	{
		at: 'l39',
		trans: 'dissolve',
		cam: [K([0, 1.5, 9], [0, 1.4, 3], 44), K([0, 5, 12], [0, 1.2, 2], 50)],
		scene: (c) => (
			<Arena f={c.f} sid="l39" crowd="small">
				{EXTRAS.slice(3, 8).map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-2 + i, 0, 5]} faceCam={0.8} seed={200 + i} state={{eyes: 'lidded', mouth: 'flat', brows: 0.9, pose: i % 2 ? 'fist' : 'hips'}} />
				))}
			</Arena>
		),
	},
	// l40 "MrBeast introduces a completely different challenge."
	{
		at: 'l40',
		trans: 'whip',
		cam: [K([-1.6, 1.9, -1.8], [0, 2.0, -6], 42), K([1.6, 2.6, 0.5], [0, 2.6, -8], 48)],
		scene: (c) => (
			<Arena f={c.f} sid="l40" screen={'NEW\nCHALLENGE'} tint="#b44bff" crowd="small">
				<Beast state={swap(c, 'l40@3', MIC, {eyes: 'happy', mouth: 'grin', brows: 0.4, pose: 'cheer', held: 'mic'})} />
			</Arena>
		),
	},
	// l41 "This time, the players are blindfolded." - close on a blindfold, pull back
	{
		at: 'l41',
		trans: 'flash',
		cam: [K([0.3, 1.5, -2.9], [ringSpot(3)[0], 1.45, ringSpot(3)[2]], 34), K([1.5, 2.6, 1.5], [0, 1, -3], 48)],
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} />
			</CircleSet>
		),
	},
	// l42 "Each contestant has one minute to decide whether to step forward into an inner circle." - top-down crane
	{
		at: 'l42',
		trans: 'dissolve',
		cam: [K([0, 6, 8], [0, 0.5, -1], 50), K([0, 13, 3], [0, 0, -0.5], 50)],
		scene: (c) => (
			<CircleSet f={c.f} inner={after(c, 'l42@11') ? '#ffd23f' : '#ffffff'}>
				<RingPeople c={c} />
				{after(c, 'l42@11') && <Glow p={[0, 0.3, 0]} s={5} c="#ffd23f" o={0.4} />}
			</CircleSet>
		),
	},
	// l43 "If exactly one person steps forward, that contestant wins a ticket..." - one walks in: green
	{
		at: 'l43',
		trans: 'whip',
		cam: [K([-3, 2.2, 3.5], [-0.6, 1, -2], 46), K([1.5, 2.6, 3.8], [0, 1.0, -1], 46)],
		scene: (c) => {
			const inside = c.f > c.at('l43@5') + 40;
			return (
				<CircleSet f={c.f} inner={inside ? '#2ecc71' : '#ffffff'}>
					<RingPeople c={c} steps={{2: [c.at('l43@3'), c.at('l43@5') + 40]}} moods={{2: inside ? {eyes: 'happy', mouth: 'grin', pose: 'up', held: 'ticket'} : {eyes: 'dot', mouth: 'flat', act: 'think'}}} />
					{inside && <Label id="l43-w" text="WINS A TICKET" p={[0, 2.9, -0.7]} w={3} h={0.55} bg="#2ecc71" fg="#fff" size={0.7} />}
				</CircleSet>
			);
		},
	},
	// l44 "But if more than one person steps forward, everyone who entered is eliminated." - two walk in: red
	{
		at: 'l44',
		trans: 'dissolve',
		cam: [K([2.5, 2.4, 3.5], [0, 1, -1], 46), K([-2, 2.0, 2.4], [0, 1.1, -0.8], 44)],
		scene: (c) => {
			const both = c.f > c.at('l44@7');
			return (
				<CircleSet f={c.f} inner={both ? '#ff2a2a' : '#ffffff'} red={both ? 1 : 0}>
					<RingPeople c={c} steps={{1: [0, c.at('l44@7')], 5: [6, c.at('l44@7')]}} moods={both ? {1: {eyes: 'wide', mouth: 'o', brows: -1, browUp: 1, pose: 'head'}, 5: {eyes: 'wide', mouth: 'o', brows: -1, browUp: 1, pose: 'head'}} : {}} />
					{after(c, 'l44@11') && <Label id="l44-e" text="BOTH ELIMINATED" p={[0, 2.9, -0.8]} w={3.4} h={0.55} bg="#c0141a" fg="#fff" size={0.7} />}
				</CircleSet>
			);
		},
	},
	// l45 "And here's the twist: they can lie to one another." - two smirking contestants, close
	{
		at: 'l45',
		trans: 'zoom',
		cam: [K([1.8, 1.7, -0.4], [ringSpot(4)[0] - 0.5, 1.5, ringSpot(4)[2]], 40), K([1.2, 1.6, -1.6], [ringSpot(4)[0] - 0.5, 1.5, ringSpot(4)[2]], 36)],
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} moods={{3: {eyes: 'lidded', mouth: 'smirk', brows: 0.7, browCock: 1, act: 'think'}, 4: {eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, act: 'explain', talk: true}}} />
				{after(c, 'l45@6') && <Mark p={[ringSpot(4)[0], 2.3, ringSpot(4)[2]]} text="LIE?" id="m45" s={0.8} c="#ff6b9a" />}
			</CircleSet>
		),
	},
	// l46 "So contestants begin shouting that they're moving forward, hoping to trick everybody else into staying still."
	{
		at: 'l46',
		trans: 'whip',
		cam: orbitKeys([0, 1.4, -2], 4.5, 2.2, -0.7, 0.7, sec('l46'), sec('l47'), 4, 50, 1.2),
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} mood={{eyes: 'dot', mouth: 'shout', brows: 0.8, act: 'explain', talk: true}} />
				{[0, 2, 5, 7].map((i, j) => (
					<Mark key={i} p={[ringSpot(i)[0], 2.35, ringSpot(i)[2]]} text={j % 2 ? "I'M IN!" : 'GOING IN!'} id={`m46-${i}`} s={0.65} c="#ffffff" pop={k01(c.f, c.at('l46@3') + j * 8, c.at('l46@3') + j * 8 + 6)} />
				))}
			</CircleSet>
		),
	},
	// l47 "But how do you know who's telling the truth when you can't even see them?" - close, head turning blind
	{
		at: 'l47',
		trans: 'dissolve',
		cam: [K([0.8, 1.55, -2.3], [ringSpot(3)[0], 1.5, ringSpot(3)[2]], 36), K([-0.3, 1.5, -2.6], [ringSpot(3)[0], 1.5, ringSpot(3)[2]], 32)],
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} moods={{3: {eyes: 'dot', mouth: 'wavy', brows: -0.8, face: Math.sin(c.f * 0.09), sweat: 1, pose: 'shrug'}}} />
			</CircleSet>
		),
	},
	// l48 "One person might be standing still while confidently claiming to have stepped forward."
	{
		at: 'l48',
		trans: 'whip',
		cam: [K([-3.5, 1.7, -1.2], [ringSpot(1)[0], 1.4, ringSpot(1)[2]], 40), K([-2.3, 1.6, -2.2], [ringSpot(1)[0], 1.5, ringSpot(1)[2]], 36)],
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} moods={{1: {eyes: 'lidded', mouth: 'grin', brows: 0.6, browCock: 1, pose: 'hips', talk: true}}} />
				{after(c, 'l48@7') && <Mark p={[ringSpot(1)[0], 2.35, ringSpot(1)[2]]} text="I STEPPED IN!" id="m48" s={0.7} c="#ffffff" />}
				{after(c, 'l48@4') && <FloorRing p={ringSpot(1)} c="#ffd23f" r={0.5} />}
			</CircleSet>
		),
	},
	// l49 "Another might quietly move while everybody thinks they're staying behind." - low tracking on a sneaky step
	{
		at: 'l49',
		trans: 'dissolve',
		cam: [K([2.6, 0.7, -1.0], [ringSpot(6)[0], 0.8, ringSpot(6)[2]], 44), K([1.4, 0.8, 0.6], [ringSpot(6)[0] * 0.45, 0.9, ringSpot(6)[2] * 0.45], 44)],
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} steps={{6: [10, c.dur + 60]}} moods={{6: {eyes: 'side', mouth: 'smirk', brows: 0.5}}} />
			</CircleSet>
		),
	},
	// l50 "The timer starts counting down. Sixty seconds. Thirty seconds." - push in on the timer wall
	{
		at: 'l50',
		trans: 'flash',
		cam: [K([0, 1.6, 4.5], [0, 3.2, -9], 48), K([0, 3.8, -3], [0, 4.5, -9], 44)],
		scene: (c) => (
			<CircleSet f={c.f} timer={timerText(sec('l50') + c.f / 30)}>
				<RingPeople c={c} mood={{eyes: 'dot', mouth: 'wavy', brows: -0.7, act: 'worried', sweat: 0.7}} />
			</CircleSet>
		),
	},
	// l51 "The contestants must make their decisions." - tense orbit over the ring
	{
		at: 'l51',
		trans: 'dissolve',
		cam: orbitKeys([0, 0.8, 0], 7.5, 5.5, 0.5, -0.4, sec('l51'), sec('l52'), 3, 48, 0.5),
		scene: (c) => (
			<CircleSet f={c.f} timer={timerText(sec('l51') + c.f / 30)}>
				<RingPeople c={c} steps={{3: [0, 50], 4: [10, 56]}} mood={{eyes: 'dot', mouth: 'wavy', brows: -0.7, act: 'worried', sweat: 0.7}} />
			</CircleSet>
		),
	},
	// l52 "When the blindfolds come off, the result is revealed." - blindfolds off on 'off'
	{
		at: 'l52',
		trans: 'flash',
		cam: [K([0, 2.2, 4.5], [0, 1.2, -0.6], 44), K([0, 1.7, 2.6], [0, 1.3, -0.6], 40)],
		scene: (c) => (
			<CircleSet f={c.f} timer="0:00" inner={after(c, 'l52@6') ? '#ff2a2a' : '#ffffff'}>
				<RingPeople c={c} blind="l52@4" steps={{3: [-60, -10], 4: [-60, -10]}} moods={after(c, 'l52@4') ? {3: {eyes: 'wide', mouth: 'o', brows: -0.5, browUp: 1, pose: 'shrug'}, 4: {eyes: 'wide', mouth: 'o', brows: -0.5, browUp: 1, pose: 'shrug'}} : {}} mood={{eyes: 'wide', mouth: 'o', brows: 0, browUp: 1, pose: 'down'}} />
			</CircleSet>
		),
	},
	// l53 "Two people stepped forward, and because the rules required exactly one person, both are eliminated."
	{
		at: 'l53',
		trans: 'dissolve',
		cam: [K([1.6, 1.7, 2.2], [0, 1.3, -0.8], 42), K([-1.6, 1.7, 2.0], [0, 1.3, -0.8], 42)],
		scene: (c) => {
			const out = after(c, 'l53@14');
			return (
				<CircleSet f={c.f} timer="0:00" inner="#ff2a2a" red={out ? 1 : 0.4}>
					<RingPeople c={c} blind={false} steps={{3: [-60, -10], 4: [-60, -10]}} moods={{3: out ? {eyes: 'closed', mouth: 'frown', brows: -1, pose: 'head'} : {eyes: 'wide', mouth: 'o', brows: -0.6, pose: 'shrug'}, 4: out ? {eyes: 'closed', mouth: 'frown', brows: -1, pose: 'head'} : {eyes: 'wide', mouth: 'o', brows: -0.6, pose: 'shrug'}}} />
					{after(c, 'l53@1') && <Mark p={[0, 2.8, -0.85]} text="2" id="m53" s={1.0} c="#ff3b30" />}
					{out && <Label id="l53-e" text="BOTH ELIMINATED" p={[0, 3.5, -0.85]} w={3.4} h={0.55} bg="#c0141a" fg="#fff" size={0.7} />}
				</CircleSet>
			);
		},
	},
	// l54 "Imagine losing your chance at five million dollars because you and another person had the same idea."
	{
		at: 'l54',
		trans: 'whip',
		cam: [K([3.5, 1.8, 3.5], [0, 1.4, -2], 46), K([3.8, 2.2, 1.8], [0, 1.6, -6], 46)],
		scene: (c) => {
			const k = k01(c.f, 10, c.dur);
			return (
				<Arena f={c.f} sid="l54" screen="$5,000,000" screenFg={GOLD} screenBg="#1f1400" tint={GOLD} money={1} crowd={false}>
					{[0, 1].map((i) => {
						const w = walkAlong([[-0.6 + i * 1.2, 0, -1.5], [-4 + i * 8, 0, 4]], k);
						return <Puppet3D key={i} look={i ? EXTRAS[4] : C413} position={w.pos} yaw={w.yaw} faceCam={0.15} seed={210 + i} state={{eyes: 'closed', mouth: 'frown', brows: -1, walk: w.walk, tilt: 0.15}} />;
					})}
					{after(c, 'l54@15') && <Mark p={[0, 3.6, -3]} text="SAME IDEA" id="m54" s={1.0} c="#ffffff" />}
				</Arena>
			);
		},
	},
	// l55 "The remaining contestants now understand just how dangerous this game is." - worried faces
	{
		at: 'l55',
		trans: 'dissolve',
		cam: [K([0, 1.6, -1.5], [0, 1.4, -4.3], 40), K([0, 2.8, 1.5], [0, 1.2, -4.3], 46)],
		scene: (c) => (
			<CircleSet f={c.f} timer="1:00">
				<RingPeople c={c} blind={false} mood={{eyes: 'wide', mouth: 'wavy', brows: -0.9, act: 'worried', sweat: 1}} />
			</CircleSet>
		),
	},
	// l56 "Nobody wants to be the second person to move, but nobody wants to miss the opportunity either."
	{
		at: 'l56',
		trans: 'whip',
		cam: [K([-3, 1.6, -0.3], [-1.8, 1.4, -4], 42), K([3, 1.6, -0.3], [1.8, 1.4, -4], 42)],
		scene: (c) => (
			<CircleSet f={c.f} timer="1:00">
				<RingPeople c={c} steps={{2: [c.at('l56@3'), c.at('l56@3') + 20], 5: [c.at('l56@10'), c.at('l56@10') + 20]}} mood={{eyes: 'side', mouth: 'wavy', brows: -0.6, act: 'think'}} />
			</CircleSet>
		),
	},
	// l57 "It's a battle of nerves, trust, and mind games." - dramatic orbit, red light
	{
		at: 'l57',
		trans: 'dissolve',
		cam: orbitKeys([0, 1.0, 0], 6.5, 3.5, -0.9, 0.9, sec('l57'), sec('l58'), 4, 50, 1),
		scene: (c) => (
			<CircleSet f={c.f} timer="0:10" red={0.6} inner="#ff2a2a">
				<RingPeople c={c} mood={{eyes: 'dot', mouth: 'flat', brows: 0.8, act: 'think'}} />
			</CircleSet>
		),
	},
	// l58 "And there's still another challenge waiting." - back to MrBeast
	{
		at: 'l58',
		trans: 'whip',
		cam: [K([0, 2.4, 1], [0, 2.4, -6], 46), K([0.8, 2.0, -2.6], [0, 2.0, -6], 40)],
		scene: (c) => (
			<Arena f={c.f} sid="l58" screen={'FINAL\nCHALLENGE'} screenFg={GOLD} tint={GOLD} crowd="small">
				<Beast state={{eyes: 'lidded', mouth: 'grin', brows: 0.6, pose: 'mic', held: 'mic', talk: true}} />
			</Arena>
		),
	},
	// l59 "This time, contestants form groups of six and stand together on platforms." - crane reveal of the platforms
	{
		at: 'l59',
		trans: 'zoom',
		cam: [K([0, 12.35, 12], [0, 0.35, -4], 50), K([0, 2.95, 5.5], [0, 1.55, 0], 46)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} gives={{}} />
			</PlatformSet>
		),
	},
	// l60 "Each person receives a coin." - close on the coins
	{
		at: 'l60',
		trans: 'flash',
		cam: [K([1.5, 2.05, 2.4], [0, 1.55, 0], 40), K([-1.5, 1.95, 2.4], [0, 1.55, 0], 40)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={{eyes: 'happy', mouth: 'smile', pose: 'offer'}} collector={-1} />
				<Glow p={[0, 1.6, 0]} s={3} c={GOLD} o={0.2} />
			</PlatformSet>
		),
	},
	// l61 "The goal is for one contestant in each group to collect all six coins." - coins stack up in her hand
	{
		at: 'l61',
		trans: 'dissolve',
		cam: [K([0, 2.35, 3.2], [0, 1.75, -0.4], 42), K([0, 2.10, 1.6], [0, 1.75, -0.85], 36)],
		scene: (c) => {
			const g0 = c.at('l61@8');
			return (
				<PlatformSet f={c.f}>
					<PlatGroup c={c} gives={{1: g0, 2: g0 + 8, 3: g0 + 16, 4: g0 + 24, 5: g0 + 32}} />
					{after(c, 'l61@10') && <Label id="l61-6" text="ALL 6 COINS" p={[0, 2.7, -0.85]} w={2.4} h={0.45} bg={GOLD} fg="#111" size={0.75} />}
				</PlatformSet>
			);
		},
	},
	// l62 "The first six people to complete the task and step off their platforms with all the coins win the helicopter tickets. Everyone else is eliminated."
	{
		at: 'l62',
		trans: 'whip',
		cam: [K([3, 2.35, 4.5], [0, 1.55, 0], 46), K([2.5, 2.35, 7.5], [0.4, 1.35, 3], 46, 'l62@17'), K([0, 6.85, 10], [0, 0.85, -3], 50)],
		scene: (c) => {
			const elim = after(c, 'l62@21');
			return (
				<PlatformSet f={c.f} red={elim ? 1 : 0}>
					<PlatGroup c={c} gives={{1: -200, 2: -200, 3: -200, 4: -200, 5: -200}} off={[c.at('l62@8'), c.at('l62@13')]} moods={{0: {eyes: 'happy', mouth: 'grin', act: 'proud'}}} mood={elim ? {eyes: 'closed', mouth: 'frown', brows: -1, pose: 'head'} : {eyes: 'happy', mouth: 'smile', act: 'excited'}} />
					{after(c, 'l62@17') && <Label id="l62-t" text="HELICOPTER TICKET" p={[0.6, 2.6, 4.2]} w={3.2} h={0.5} bg={GOLD} fg="#111" size={0.7} />}
					{elim && <Label id="l62-e" text="EVERYONE ELSE: ELIMINATED" p={[0, 3.4, -6]} w={8} h={0.8} bg="#c0141a" fg="#fff" size={0.7} />}
				</PlatformSet>
			);
		},
	},
	// l63 "So, six people in each group, but only one person gets the opportunity to continue." - spotlight on one per group
	{
		at: 'l63',
		trans: 'dissolve',
		cam: [K([-9, 4.85, 9], [-2, 1.15, -4], 48), K([9, 4.85, 9], [2, 1.15, -4], 48)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} />
				{after(c, 'l63@7') &&
					[[0, 0, -0.85], [-5.5, 0, -1.65], [5.5, 0, -1.65], [-9, 0, -7.15], [0, 0, -8.15], [9, 0, -7.15]].map((p, i) => <Glow key={i} p={[p[0], 2.2, p[2]]} s={2.4} c={GOLD} o={0.55} />)}
			</PlatformSet>
		),
	},
	// l64 "And now, all the contestants have a difficult decision to make." - push in on worried faces
	{
		at: 'l64',
		trans: 'whip',
		cam: [K([0, 2.15, 3.4], [0, 1.75, 0], 42), K([0, 1.95, 2.0], [0, 1.85, -0.5], 36)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={{eyes: 'dot', mouth: 'wavy', brows: -0.8, act: 'worried'}} />
			</PlatformSet>
		),
	},
	// l65 "Some groups negotiate. Others discuss who deserves the opportunity most." - slide group to group
	{
		at: 'l65',
		trans: 'dissolve',
		cam: [K([1.8, 2.25, 3.0], [0, 1.75, 0], 42), K([-3.8, 2.75, 2.0], [-5.5, 1.65, -2.5], 44, 'l65@3'), K([-4.5, 2.75, 2.6], [-5.5, 1.65, -2.5], 44)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={{eyes: 'dot', mouth: 'open', brows: 0.3, act: 'explain', talk: true}} />
			</PlatformSet>
		),
	},
	// l66 "Some players even consider sacrificing their own chances to help somebody else." - a coin offered
	{
		at: 'l66',
		trans: 'whip',
		cam: [K([1.6, 1.95, 1.8], [0, 1.65, -0.3], 38), K([-1.2, 1.95, 1.9], [0, 1.65, -0.3], 38)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} gives={{3: c.at('l66@5')}} moods={{3: {eyes: 'happy', mouth: 'smile', brows: -0.5}}} />
			</PlatformSet>
		),
	},
	// l67 "There's one problem: a promise is only a promise." - shady smirk, darker
	{
		at: 'l67',
		trans: 'zoom',
		cam: [K([1.6, 1.85, 1.8], [platSpot(2)[0], 1.85, platSpot(2)[2]], 36), K([1.2, 1.9, 1.3], [platSpot(2)[0], 1.9, platSpot(2)[2]], 30)],
		scene: (c) => (
			<PlatformSet f={c.f} tint="#b44bff">
				<PlatGroup c={c} moods={{2: {eyes: 'lidded', mouth: 'smirk', brows: 0.9, browCock: 1, face: 0.5}}} />
			</PlatformSet>
		),
	},
	// l68 "And so the competition begins." - flash, the timer starts
	{
		at: 'l68',
		trans: 'flash',
		cam: [K([0, 3.35, 7], [0, 2.85, -10], 48), K([0, 5.35, 2], [0, 4.85, -15], 46)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} />
				<Label id="l68-go" text="GO!" p={[0, 5, -14.8]} w={17} h={6} bg="#2a1a00" fg="#ffffff" size={0.8} glow />
			</PlatformSet>
		),
	},
	// l69 "As the timer starts, everybody has to decide whether they can trust the people standing beside them." - orbit
	{
		at: 'l69',
		trans: 'dissolve',
		cam: orbitKeys([0, 1.2, 0], 3.6, 2.2, -0.8, 0.8, sec('l69'), sec('l70'), 4, 46, 1.4),
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={{eyes: 'side', mouth: 'flat', brows: 0.5, browCock: 1, act: 'think'}} />
			</PlatformSet>
		),
	},
	// l70 "The pressure builds as contestants race to collect coins." - coins fly, push in
	{
		at: 'l70',
		trans: 'whip',
		cam: [K([-2.4, 2.55, 3.2], [0, 1.65, 0], 44), K([-0.9, 2.05, 1.6], [0, 1.75, -0.6], 38)],
		scene: (c) => (
			<PlatformSet f={c.f} tint="#ff7a1e">
				<PlatGroup c={c} gives={{1: 10, 2: 26, 4: 44}} mood={{eyes: 'squeeze', mouth: 'teeth', brows: -0.6, sweat: 1, act: 'ask'}} />
			</PlatformSet>
		),
	},
	// l71 "Some groups make decisions quickly. Others struggle to agree." - fast group, then an arguing group
	{
		at: 'l71',
		trans: 'dissolve',
		cam: [K([7.5, 2.75, 1.5], [5.5, 1.65, -2.5], 42), K([3.5, 2.65, 3], [0, 1.65, 0], 42, 'l71@5'), K([2.5, 2.35, 2.8], [0, 1.65, 0], 40)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={after(c, 'l71@5') ? {eyes: 'dot', mouth: 'shout', brows: 1, act: 'explain', talk: true} : {eyes: 'dot', mouth: 'flat', act: 'ask'}} />
				{!after(c, 'l71@5') && <Label id="l71-q" text="DONE!" p={[5.5, 2.6, -2.5]} w={1.6} h={0.5} bg="#2ecc71" fg="#fff" size={0.75} />}
			</PlatformSet>
		),
	},
	// l72 "And then comes the emotional moment." - slow push to her, warm light
	{
		at: 'l72',
		trans: 'dissolve',
		fade: 14,
		cam: [K([0, 2.25, 3.4], [0, 1.85, -0.85], 42), K([0, 2.05, 1.6], [0, 1.95, -0.85], 36)],
		scene: (c) => (
			<PlatformSet f={c.f} tint="#ff9ec4">
				<PlatGroup c={c} moods={{0: {eyes: 'closed', mouth: 'frown', brows: -0.7, pose: 'pockets'}}} mood={{eyes: 'dot', mouth: 'smile', brows: -0.3, face: 0}} />
				<pointLight position={[0, 3, 0.5]} intensity={6} distance={6} color="#ffd0b0" />
			</PlatformSet>
		),
	},
	// l73 "One contestant discovers that her teammates have chosen to give her the opportunity to continue." - coins to her
	{
		at: 'l73',
		trans: 'dissolve',
		cam: [K([1.6, 2.15, 1.8], [0, 1.75, -0.6], 40), K([-1.4, 2.15, 1.8], [0, 1.75, -0.6], 40)],
		scene: (c) => {
			const g0 = c.at('l73@8');
			return (
				<PlatformSet f={c.f} tint="#ff9ec4">
					<PlatGroup c={c} gives={{1: g0, 2: g0 + 7, 3: g0 + 14, 4: g0 + 21, 5: g0 + 28}} moods={{0: c.f > g0 ? {eyes: 'wide', mouth: 'o', brows: -0.4, browUp: 1, blush: 0.6} : {eyes: 'dot', mouth: 'flat', brows: -0.5, pose: 'pockets'}}} mood={{eyes: 'happy', mouth: 'smile', brows: -0.2}} />
				</PlatformSet>
			);
		},
	},
	// l74 "She had been prepared to sacrifice her own place, but her teammates decide to help her instead."
	{
		at: 'l74',
		trans: 'dissolve',
		cam: orbitKeys([0, 1.4, -0.85], 2.6, 1.8, -0.5, 0.5, sec('l74'), sec('l75'), 3, 40, 1.5),
		scene: (c) => (
			<PlatformSet f={c.f} tint="#ff9ec4">
				<PlatGroup c={c} gives={{1: -200, 2: -200, 3: -200, 4: -200, 5: -200}} moods={{0: after(c, 'l74@9') ? {eyes: 'happy', mouth: 'grin', brows: -0.6, blush: 1} : {eyes: 'closed', mouth: 'wavy', brows: -0.8, blush: 0.6}}} mood={after(c, 'l74@9') ? {eyes: 'happy', mouth: 'grin', act: 'excited'} : {eyes: 'happy', mouth: 'smile', act: 'proud'}} />
			</PlatformSet>
		),
	},
	// l75 "It's a reminder that not every decision in Beast Games is about selfishness. Sometimes people genuinely choose to help each other."
	{
		at: 'l75',
		trans: 'dissolve',
		cam: [K([0, 2.35, 5], [0, 1.65, 1.5], 44), K([0, 6.35, 9.5], [0, 1.35, 0], 50)],
		scene: (c) => (
			<PlatformSet f={c.f} tint="#ff9ec4">
				<PlatGroup c={c} gives={{1: -200, 2: -200, 3: -200, 4: -200, 5: -200}} off={[10, c.at('l75@10')]} moods={{0: {eyes: 'happy', mouth: 'grin', blush: 1}}} mood={{eyes: 'happy', mouth: 'grin', pose: 'cheer'}} />
				{after(c, 'l75@13') && <Label id="l75-h" text="TEAMWORK" p={[0, 3.6, -0.5]} w={3.4} h={0.7} bg="#ff6b9a" fg="#fff" size={0.75} />}
			</PlatformSet>
		),
	},
	// l76 "But the helicopters are waiting, and available seats are disappearing." - seats vanish one by one
	{
		at: 'l76',
		trans: 'whip',
		cam: [K([-16, 4, 18], [0, 3, 0], 48), K([10, 5, 17], [0, 3.5, 0], 48)],
		scene: (c) => {
			const left = Math.max(2, Math.round(18 - k01(c.f, c.at('l76@6'), c.dur) * 16));
			return (
				<HelipadSet f={c.f} spin={1} seats={1} seatsShown={left}>
					<Label id={`l76-${left}`} text={`${left} SEATS LEFT`} p={[0, 8.6, 0]} w={5.4} h={1} bg={left < 6 ? '#c0141a' : GOLD} fg={left < 6 ? '#fff' : '#111'} size={0.72} />
				</HelipadSet>
			);
		},
	},
	// l77 "Every contestant still standing knows that reaching the island is only another step toward the ultimate prize."
	{
		at: 'l77',
		trans: 'dissolve',
		cam: [K([-8, 2, 10], [0, 3, 0], 46), K([-3, 6, 14], [0, 6, -4], 46, 'l77@8'), K([8, 14, 22], [ISLAND_P[0], 4, ISLAND_P[2]], 34)],
		scene: (c) => {
			const lift = k01(c.f, c.at('l77@4'), c.dur) ** 2 * 60;
			return (
				<HelipadSet f={c.f} spin={1} lift={lift}>
					{after(c, 'l77@15') && (
						<group position={[ISLAND_P[0], 30, ISLAND_P[2]]}>
							<Label id="l77-p" text="$5,000,000" w={60} h={14} bg="transparent" fg={GOLD} size={0.8} glow />
							<Glow p={[0, 0, -2]} s={90} c={GOLD} o={0.25} />
						</group>
					)}
				</HelipadSet>
			);
		},
	},
	// l78 "The contestants searched an entire city for one hidden ticket." - recap: city from above
	{
		at: 'l78',
		trans: 'zoom',
		cam: [K([22, 18, 22], [0, 0, -2], 48), K([8, 6, 9], [0, 0.6, 0], 46)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Searchers f={c.f} n={26} />
			</CitySet>
		),
	},
	// l79 "They tried to keep fragile glass from breaking."
	{
		at: 'l79',
		trans: 'whip',
		cam: [K([-1.6, 1.7, 2.2], [-1, 1.4, 0], 40), K([1.4, 1.7, 2.2], [1, 1.4, 0], 40)],
		scene: (c) => (
			<GlassSet f={c.f}>
				<GlassTeam f={c.f} bp={1 + (c.f / c.dur) * 2} />
			</GlassSet>
		),
	},
	// l80 "They faced blindfolded mind games."
	{
		at: 'l80',
		trans: 'whip',
		cam: orbitKeys([0, 1.2, 0], 6, 2.8, -0.4, 0.4, sec('l80'), sec('l81'), 3, 48, 1),
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} />
			</CircleSet>
		),
	},
	// l81 "And they had to negotiate with people they were competing against."
	{
		at: 'l81',
		trans: 'whip',
		cam: [K([2.2, 2.35, 3], [0, 1.65, 0], 42), K([-2.2, 2.35, 3], [0, 1.65, 0], 42)],
		scene: (c) => (
			<PlatformSet f={c.f}>
				<PlatGroup c={c} mood={{eyes: 'dot', mouth: 'open', brows: 0.4, act: 'explain', talk: true}} />
			</PlatformSet>
		),
	},
	// l82 "This wasn't just one challenge. It was a series of tests designed to reveal who could stay calm, work with others, and make difficult decisions under pressure."
	{
		at: 'l82',
		trans: 'flash',
		cam: [K([0, 9, 14], [0, 3, -6], 50), K([-6, 3, 7], [0, 3, -8], 46, 'l82@16'), K([6, 3, 7], [0, 3, -8], 46, 'l82@25'), K([0, 2.5, 3], [0, 3.5, -10], 46)],
		scene: (c) => {
			const t = after(c, 'l82@25') ? 'MAKE\nDECISIONS' : after(c, 'l82@19') ? 'WORK\nTOGETHER' : after(c, 'l82@16') ? 'STAY\nCALM' : after(c, 'l82@8') ? 'A SERIES\nOF TESTS' : 'BEAST\nGAMES';
			return (
				<Arena f={c.f} sid={`l82-${t}`} screen={t}>
					<Beast state={{eyes: 'happy', mouth: 'grin', act: 'explain', talk: true}} />
				</Arena>
			);
		},
	},
	// l83 "And that's what makes Beast Games so entertaining." - crane up, the crowd jumps
	{
		at: 'l83',
		trans: 'dissolve',
		cam: [K([0, 1.8, 10], [0, 2.5, -4], 50), K([0, 10, 16], [0, 3, -6], 52)],
		scene: (c) => (
			<Arena f={c.f} sid="l83" tint="#ff3fa4">
				<StickCrowd pts={gridPts(16, 9, 1.0, 1.0, -7.5, -0.5, Math.PI)} cols={TEAL} bounce={0.3} />
				<Beast state={{eyes: 'happy', mouth: 'grin', pose: 'cheer', bounce: Math.abs(Math.sin(c.f * 0.25)) * 0.4}} />
			</Arena>
		),
	},
	// l84 "You can be the strongest person in the room and still lose because of one mistake."
	{
		at: 'l84',
		trans: 'whip',
		cam: [K([0.4, 0.8, 3.2], [0, 1.5, 0], 46), K([0.6, 1.6, 2.6], [0, 1.4, 0], 42)],
		scene: (c) => {
			const lose = after(c, 'l84@9');
			return (
				<Arena f={c.f} sid="l84" screen={lose ? 'ELIMINATED' : 'STRONGEST'} screenBg={lose ? '#3a0006' : '#071a3d'} tint={lose ? '#ff2a2a' : BLUE} crowd={false}>
					<Puppet3D look={STRONG} position={[0, 0, 0]} scale={1.15} faceCam={0.9} seed={230} state={lose ? {eyes: 'wide', mouth: 'o', brows: -1, browUp: 1, pose: 'head'} : {eyes: 'lidded', mouth: 'grin', brows: 0.8, pose: 'cheer'}} />
					{lose && <Elim p={[0, 0, 0]} id="el84" k={k01(c.f, c.at('l84@9'), c.at('l84@9') + 8)} />}
				</Arena>
			);
		},
	},
	// l85 "You can be incredibly lucky and find the golden ticket." - under the table again
	{
		at: 'l85',
		trans: 'whip',
		cam: [K([-2.8, 0.95, 0.7], [-0.4, 0.8, 0.85], 40), K([-2.1, 0.82, 0.5], [-0.4, 0.78, 0.8], 36)],
		scene: (c) => (
			<CitySet f={c.f} time="golden" ticket={1.4}>
				<Puppet3D look={C413} position={P413} yaw={-2.8} faceCam={0} seed={1} state={{eyes: 'happy', mouth: 'grin', brows: 0.3, browUp: 1, crouch: 1.4, pose: 'reach'}} />
			</CitySet>
		),
	},
	// l86 "Or you can survive every challenge, only to discover that the final decision is in somebody else's hands." - from her face to their hands
	{
		at: 'l86',
		trans: 'dissolve',
		cam: [K([0.8, 1.9, 1.4], [platSpot(3)[0], 1.7, platSpot(3)[2]], 38), K([0.5, 1.3, 1.6], [platSpot(1)[0] * 0.6, 1.1, platSpot(1)[2] * 0.6], 34, 'l86@14')],
		scene: (c) => (
			<PlatformSet f={c.f} tint="#b44bff">
				<PlatGroup c={c} collector={1} moods={{3: {eyes: 'dot', mouth: 'wavy', brows: -0.8, sweat: 1, pose: 'pockets'}, 1: {eyes: 'lidded', mouth: 'flat', brows: 0.5, pose: 'cup'}}} gives={{0: -200, 2: -200, 4: -200, 5: -200}} />
			</PlatformSet>
		),
	},
	// l87 "And here's the question: if you were one of those contestants, which challenge would worry you the most?" - MrBeast points at YOU
	{
		at: 'l87',
		trans: 'flash',
		cam: [K([0, 2.6, 2], [0, 2.1, -6], 44), K([0, 2.1, -3.2], [0, 2.0, -6], 40)],
		scene: (c) => (
			<Arena f={c.f} sid="l87" screen={'WHICH ONE\nWOULD YOU FEAR?'} crowd={false}>
				<Beast faceCam={1} state={swap(c, 'l87@9', {eyes: 'dot', mouth: 'smile', brows: 0.3, act: 'ask', talk: true}, {eyes: 'lidded', mouth: 'grin', brows: 0.5, pose: 'point', talk: true})} />
			</Arena>
		),
	},
	// l88 "Searching an entire city for a hidden ticket?"
	{
		at: 'l88',
		trans: 'whip',
		cam: [K([-10, 7, 12], [0, 0.6, 0], 48), K([10, 7, 12], [0, 0.6, 0], 48)],
		scene: (c) => (
			<CitySet f={c.f}>
				<Searchers f={c.f} n={22} />
				<Label id="l88-1" text="1" p={[0, 4, 0]} w={1.4} h={1.4} bg={GOLD} fg="#111" size={0.85} />
			</CitySet>
		),
	},
	// l89 "Trying to keep a fragile glass ball from breaking?"
	{
		at: 'l89',
		trans: 'whip',
		cam: [K([-2.2, 1.8, 3.2], [-1, 1.4, 0], 42), K([2.2, 1.8, 3.2], [1, 1.4, 0], 42)],
		scene: (c) => (
			<GlassSet f={c.f}>
				<GlassTeam f={c.f} bp={2 + (c.f / c.dur) * 2} />
				<Label id="l89-2" text="2" p={[0, 3.2, 0]} w={1.2} h={1.2} bg={GOLD} fg="#111" size={0.85} />
			</GlassSet>
		),
	},
	// l90 "Or standing blindfolded while everybody around you might be lying?"
	{
		at: 'l90',
		trans: 'whip',
		cam: orbitKeys([0, 1.2, 0], 6, 3, 0.4, -0.4, sec('l90'), sec('l91'), 3, 48, 1),
		scene: (c) => (
			<CircleSet f={c.f}>
				<RingPeople c={c} mood={{eyes: 'dot', mouth: 'shout', brows: 0.7, act: 'explain', talk: true}} />
				<Label id="l90-3" text="3" p={[0, 3.2, 0]} w={1.2} h={1.2} bg={GOLD} fg="#111" size={0.85} />
			</CircleSet>
		),
	},
	// l91 "Because in Beast Games, the biggest challenge isn't always the one that looks the hardest."
	{
		at: 'l91',
		trans: 'flash',
		cam: [K([0, 12, 14], [0, 1, -3], 50), K([0, 2, 6], [0, 3.5, -10], 48)],
		scene: (c) => (
			<Arena f={c.f} sid="l91" screen={'BIGGEST\nCHALLENGE?'}>
				<Beast state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'mic', held: 'mic', talk: true}} />
			</Arena>
		),
	},
	// l92 "Sometimes it's the one where you have absolutely no idea what the person beside you is planning." - side-by-side, one plotting
	{
		at: 'l92',
		trans: 'dissolve',
		cam: [K([-1.4, 1.7, 2.6], [0, 1.5, 0], 40), K([1.4, 1.65, 2.0], [0, 1.5, 0], 36)],
		scene: (c) => (
			<CircleSet f={c.f} red={0.5} inner="#b44bff">
				<Puppet3D look={HER} position={[-0.45, 0, 0]} faceCam={0.8} seed={240} state={{eyes: 'dot', mouth: 'smile', brows: -0.2, pose: 'pockets'}} />
				<Puppet3D look={EXTRAS[7]} position={[0.45, 0, 0]} faceCam={0.6} seed={241} state={{eyes: 'side', look: -1, mouth: 'smirk', brows: 0.9, browCock: 1, act: 'think'}} />
				{after(c, 'l92@11') && <Mark p={[0.6, 2.3, 0]} text="?" id="m92" s={0.6} c="#b44bff" />}
			</CircleSet>
		),
	},
	// l93 "And with the island finally within reach, the competition is about to get even more intense." - flight at sunset
	{
		at: 'l93',
		trans: 'zoom',
		cam: flyKeys(sec('l93'), sec('l94') + 1.2, [-7, 2.5, 10], [2, -1, -10], 46),
		scene: (c) => (
			<OceanSet time="sunset">
				<Heli f={c.f} id="fly93" p={flyPos(sec('l93') + c.f / 30, sec('l93'), sec('l94') + 1.2)} ry={HELI_YAW} bank={-0.06} pitch={0.1} />
				{[-1, 1].map((sd) => (
					<Heli key={sd} f={c.f + 9} id={`fly93${sd}`} p={add(flyPos(sec('l93') + c.f / 30, sec('l93'), sec('l94') + 1.2), [sd * 14, sd * 2, 16])} ry={HELI_YAW} pitch={0.1} />
				))}
			</OceanSet>
		),
	},
	// l94 "Subscribe for part two." - end card on the island
	{
		at: 'l94',
		trans: 'flash',
		cam: [K([ISLAND_P[0] + 8, 3.6, ISLAND_P[2] + 23], [ISLAND_P[0] + 4, 3.6, ISLAND_P[2] + 12], 46), K([ISLAND_P[0] + 5, 3.3, ISLAND_P[2] + 20], [ISLAND_P[0] + 4, 3.8, ISLAND_P[2] + 12], 46)],
		scene: (c) => (
			<OceanSet time="sunset" focus={ISLAND_P}>
				<group position={[ISLAND_P[0] + 4, 0.55, ISLAND_P[2] + 12]}>
					<Puppet3D look={MRBEAST} position={[-1.2, 0.5, 0]} scale={1.6} faceCam={1} seed={7} state={{eyes: 'happy', mouth: 'grin', pose: 'wave'}} />
					<Label id="l94-s" text={'SUBSCRIBE\nFOR PART 2'} p={[2.6, 3.4, 0]} w={4.4} h={2.2} bg="transparent" fg="#ffffff" size={0.75} glow />
					<B p={[2.6, 2.2, -0.1]} s={[4, 0.1, 0.05]} c="#ff0033" e="#ff0033" ei={1} shadow={false} />
				</group>
			</OceanSet>
		),
	},
];
void MoneyPile;
void HELIS;

export const BeastGames: React.FC = () => (
	<EpisodeFrame>
		<Preload
			hdri={['day', 'golden', 'sunset']}
			pbr={[
				['clean_asphalt', [34, 34]],
				['brushed_concrete', [8, 6]],
				['concrete_floor_02', [8, 5]],
			]}
			models={['Barrel_01', 'cardboard_box_01', 'old_military_crate', 'WoodenTable_01', 'WoodenChair_01', 'potted_plant_02', 'metal_jerrycan_green', 'Lantern_01', 'ammo_box', 'island_tree_01', 'island_tree_02']}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={66} stroke={12} top="86%" highlight />
		<Audio src={staticFile('beast/voice.wav')} />
	</EpisodeFrame>
);
