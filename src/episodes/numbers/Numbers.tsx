/**
 * "Everyone Has a Number" (remake, Dec 2026): snowy village "Frostvale", voice A, bending rig (real Roblox R15 clips +
 * spring poses + arm IK), drone camera that flies between people (swings round to whoever is behind, cranes between
 * heights, pulls back to reveal) instead of cutting; hard cuts only between places and on punchlines.
 */
import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Actor, actorState, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {droneAt, Station} from '../../engine/roblox/Drone';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {NumberTag} from '../inkstory/InkStory';
import {B, Balloons, Banner, Cake, Car, Mug, std, TodLights} from '../town1/Sets';
import {Classroom, CRATE, DECK, DiningRoom, DoctorRoom, HALE_CHAIR, RockingChair, WinterStreet} from './Winter';
import TJ from '../../../public/numbers/timings.json';
import MOUTH from '../../../public/numbers/mouth.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
const END = TT.duration + 1.6;
export const NUMBERS_FRAMES = Math.ceil(END * FPS);
const S = (a: string) => tl.seconds(a);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const G = 0;
const d = (x: number) => (x * PI) / 180;
type TT_ = number | string;
const tt = (t: TT_) => (typeof t === 'string' ? S(t) : t);
const k = (t: TT_, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t: tt(t), pose, cls});
const f = (t: TT_, face: string) => ({t: tt(t), face});
const mv = (t0: TT_, t1: TT_, to: V3, run?: boolean) => ({t0: tt(t0), t1: tt(t1), to, run});
const tp = (t: TT_, to: V3) => mv(t, t, to);
const tn = (t: TT_, yaw: number) => ({t: tt(t), yaw});
const an = (t: TT_, clip: string, w = 1, speed = 1): AnimKey => ({t: tt(t), clip, w, speed});
const W = (a: TT_, b: TT_): [number, number] => [tt(a), tt(b)];
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const toRoadE = -PI / 2; // east side (Leo's) faces -x
const toRoadW = PI / 2;

interface Act extends Actor {
	anims?: AnimKey[];
	num?: (t: number) => [string, string] | null;
	tilt?: (t: number) => V3 | undefined;
	ground?: boolean;
	held?: (t: number) => React.ReactNode;
}

// ---------------------------------------------------------------- the numbers
const T5 = S('n16@5');
const TEND = S('n19@3');
const prog = (t: number) => Math.pow(Math.min(1, Math.max(0, (t - T5) / (TEND - T5))), 1.35);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const leoNum = (t: number): [string, string] => {
	if (t < S('n11@10')) return ['1', '#ff6a5a'];
	if (t < S('n15@9')) return ['0', '#ff3b30'];
	if (t < S('n16@1')) return ['1', '#5dff8a'];
	if (t < S('n16@2')) return ['2', '#5dff8a'];
	if (t < S('n16@3')) return ['3', '#5dff8a'];
	if (t < S('n16@5')) return ['10', '#5dff8a'];
	if (t >= TEND) return ['21,915', '#5dff8a'];
	return [fmt(100 * Math.pow(21915 / 100, prog(t))), '#5dff8a'];
};
// user (Dec 3): Mr. Hale counts down from his own 3, not from thousands: 3 -> 2 -> 1 -> 0
const haleNum = (t: number): [string, string] => {
	if (t < S('n17@9')) return ['3', '#ffd34a'];
	if (t < S('n18@10')) return ['2', '#ff9a4a'];
	if (t < TEND) return ['1', '#ff6a4a'];
	return ['0', '#ff3b30'];
};
const fixed = (n: string, c = '#ffffff') => () => [n, c] as [string, string];

// ---------------------------------------------------------------- street marks
const L_YARD: V3 = [6.7, G, 2.2];
const D_YARD: V3 = [7.3, G, -2.0];
const M_YARD: V3 = [7.0, G, -0.7];
const Z_YARD: V3 = [6.5, G, 0.6];
const L_DOOR: V3 = [9.2, 0.36, 0];
const L_OUT: V3 = [7.7, G, 0.1];
const L_STEP_SIT: V3 = [9.15, 0.36, 0.1];
const HALE_SIT: V3 = [HALE_CHAIR[0] - 0.05, DECK + 0.62, HALE_CHAIR[2]];
const CRATE_SIT: V3 = [CRATE[0], DECK + 0.45, CRATE[2]];
const L_PORCH: V3 = [-8.75, G, -0.1];
const L_RUN_A: V3 = [7.4, G, 0.3];
const STREET_A = W(0, 'n07');
const STREET_B = W('n09', 'n10');
const STREET_C = W('n11@4', END);

const handAt = (a: Act, t: number, fwd: number, side: number, y: number): V3 => {
	const st = actorState(a, t);
	const fx = Math.sin(st.yaw);
	const fz = Math.cos(st.yaw);
	return [st.pos[0] + fx * fwd - fz * side, st.pos[1] + y, st.pos[2] + fz * fwd + fx * side];
};

const STREET: Record<string, Act> = {
	leo: {
		avatar: 'jax', fs: 'leo', start: L_YARD, yaw0: toRoadE - 0.25, num: leoNum, lines: ['l01'],
		vis: [STREET_A, STREET_B, STREET_C],
		moves: [
			tp('n09', CRATE_SIT), tp('n11@4', L_DOOR), mv('n11@4', 'n11@8', L_OUT), mv('n14', 'n14@2', [8.6, G, 0.1]), tp('n14@4', L_STEP_SIT),
			tp('n15@6', [8.2, G, 0.1]), mv('n18', 'n18@13', L_PORCH, true), tp('n21', [4.6, 0.12, 3.5]), mv('n21', 'n21@12', [4.6, 0.12, -6.9]),
		],
		turns: [tn('n05', toRoadE - 0.5), tn('n09', toRoadW + 0.45), tn('n11@4', toRoadE), tn('n12@2', toRoadE + 0.6), tn('n12@10', toRoadE - 0.6), tn('n13@4', toRoadE + 0.9), tn('n14@4', toRoadE), tn('n17', toRoadE), tn('n18@13', yawTo(L_PORCH, HALE_SIT)), tn('n21', PI)],
		keys: [
			k(0, 'idle'), k('n05@2', 'idle'), k('n06@3', 'sad'), k('n09', 'sit'), k('h02', 'sitSad'), k('h02@5', 'sit'),
			k('n11@4', 'idle'), k('n11@10', 'shock', 'pop'), k('n12', 'scared'), k('n13@5', 'hug'), k('n14', 'idle'), k('n14@4', 'sitSad'),
			k('n15@6', 'idle'), k('n15@9', 'lookUp'), k('n16@5', 'handsOnHead', 'pop'), k('m02', 'lookUp'), k('n17@4', 'idle'),
			k('l01', 'talkR'), k('l01@4', 'handsOut', 'pop'), k('h03', 'idle'), k('h04', 'sad'), k('n19@3', 'mouthCover', 'pop'), k('n20', 'sad'),
			k('n21', 'idle'), k('n21@16', 'wave'),
		],
		anims: [an(0, 'idle'), an('n09', 'sit', 0.0)],
		faces: [
			f(0, 'neutral'), f('n05', 'sad'), f('n09', 'neutral'), f('h02@5', 'happy'), f('n11@4', 'happy'), f('n11@9', 'shock'), f('n12', 'scared'), f('n13@5', 'teary'),
			f('n14@4', 'sad'), f('n14@17', 'blank'), f('n15@6', 'shock'), f('n16@5', 'joy'), f('n17@4', 'worried'), f('n18', 'scared'), f('h03', 'sad'), f('n19@3', 'cry'), f('n20@9', 'teary'), f('n21', 'happy'),
		],
	},
	dad: {
		avatar: 'dad', fs: 'dad', start: D_YARD, yaw0: toRoadE + 0.3, num: fixed('12,045'),
		vis: [STREET_A, W('n13@4', 'n14')],
		moves: [tp('n13@4', [8.9, G, -0.6]), mv('n13@4', 'n13@6', [8.15, G, 0.45])], turns: [tn('n03@4', toRoadE + 0.6), tn('n04@3', toRoadW), tn('n13@6', yawTo([8.15, G, 0.45], L_OUT))],
		keys: [k(0, 'idle'), k('n03@4', 'talkL'), k('n03@6', 'idle'), k('n13@6', 'hug')],
		faces: [f(0, 'smile'), f('n04', 'neutral'), f('n13@4', 'sad')],
	},
	mom: {
		avatar: 'mom', fs: 'mom', start: M_YARD, yaw0: toRoadE + 0.1, num: fixed('16,212'), lines: ['m01', 'm02'],
		vis: [STREET_A, W('m01', 'n14'), W('m02', 'n17')],
		moves: [tp('m01', L_DOOR), mv('m01', 'm01@4', [8.4, G, -0.5], true), tp('m02', [8.75, 0.36, -0.5])],
		turns: [tn('n03@9', toRoadE + 0.5), tn('n04@3', toRoadW), tn('m01@4', yawTo([8.4, G, -0.5], L_OUT)), tn('m02', toRoadE + 0.3)],
		keys: [k(0, 'idle'), k('n03@9', 'hipsIK'), k('n03@12', 'idle'), k('m01', 'holdOne'), k('m01@4', 'reach'), k('n13@1', 'shock', 'pop'), k('n13@4', 'cheeks'), k('m02', 'mouthCover', 'pop'), k('m02@1', 'point', 'pop')],
		faces: [f(0, 'smile'), f('n04', 'neutral'), f('m01', 'scared'), f('n13', 'cry'), f('m02', 'shock')],
	},
	zoe: {
		avatar: 'zoe', fs: 'zoe', start: Z_YARD, yaw0: toRoadE - 0.1, size: 0.82, num: fixed('25,480'), lines: ['z01'],
		vis: [STREET_A], turns: [tn('n04@3', toRoadW - 0.3)],
		keys: [k(0, 'idle'), k('n03@13', 'hipsIK'), k('n03@22', 'point'), k('z01', 'cheer', 'pop'), k('z01@3', 'cheer'), k('n04', 'hipsIK')],
		anims: [an('z01', 'cheer', 0.6)],
		faces: [f(0, 'smile'), f('n03@13', 'smug'), f('n04', 'neutral')],
	},
	hale: {
		avatar: 'principal', fs: 'hale', start: HALE_SIT, yaw0: toRoadW - 0.15, num: haleNum, lines: ['h01', 'h02', 'h03', 'h04'], ground: false,
		turns: [tn('n09', toRoadW - 0.55), tn('n10', toRoadW - 0.15), tn('l01', yawTo(HALE_SIT, L_PORCH))],
		keys: [k(0, 'sit'), k('h01', 'sitTalk'), k('h01@4', 'sit'), k('h02', 'sitTalk'), k('h02@5', 'sitHand'), k('n10', 'sit'), k('h03', 'sitTalk'), k('h03@8', 'sitHand'), k('h04', 'sitTalk'), k('n19@4', 'sit'), k('n19@6', 'sitAsleep', 'heavy')],
		anims: [an(0, 'sit', 0.0)],
		faces: [f(0, 'smile'), f('n17', 'smile'), f('n19@6', 'sleep')],
	},
	// neighbours: walkers with their numbers + people coming out to look
	gary: {avatar: 'gary', fs: 'crowd', start: [-4.5, 0.12, -8], yaw0: 0, num: fixed('9,401'), vis: [STREET_A], moves: [mv(0, 'n05', [-4.5, 0.12, 7])], keys: [k(0, 'idle')], faces: [f(0, 'worried')]},
	rosa: {avatar: 'rosa', fs: 'crowd', start: [4.3, 0.12, 9], yaw0: PI, num: fixed('2'), vis: [STREET_A], moves: [mv(0, 'n02@12', [4.3, 0.12, 3.4]), mv('n02@14', 'n07', [4.3, 0.12, 16])], turns: [tn('n02@14', 0)], keys: [k(0, 'idle'), k('n02@7', 'sad')], faces: [f(0, 'sad')]},
	tess: {avatar: 'tess', fs: 'crowd', start: [-4.4, 0.12, 14], yaw0: PI, num: fixed('31,870'), vis: [STREET_A], moves: [mv(0, 'n07', [-4.4, 0.12, -6])], keys: [k(0, 'idle')], faces: [f(0, 'neutral')]},
	nb1: {avatar: 'fogg', fs: 'crowd', start: [-9.5, 0.36, -17], yaw0: PI / 2, num: fixed('7,233'), vis: [W('n12@14', 'n14')], moves: [mv('n12@14', 'n12@18', [-6.8, G, -15])], turns: [tn('n12@19', yawTo([-6.8, G, -15], L_OUT))], keys: [k(0, 'idle'), k('n12@20', 'shock', 'pop')], faces: [f(0, 'shock')]},
	nb2: {avatar: 'grandma', fs: 'crowd', start: [9.5, 0.36, -17], yaw0: -PI / 2, num: fixed('1,402'), vis: [W('n12@14', 'n14'), W('n21', END)], moves: [mv('n12@15', 'n12@19', [7.0, G, -14.5]), tp('n21', [-4.4, 0.12, -9.0])], turns: [tn('n12@19', yawTo([7.0, G, -14.5], L_OUT)), tn('n21', 1.1)], keys: [k(0, 'idle'), k('n12@21', 'mouthCover', 'pop'), k('n21', 'idle'), k('n21@17', 'wave')], faces: [f(0, 'shock'), f('n21', 'sad')]},
	nb3: {avatar: 'pizza_guy', fs: 'crowd', start: [-9.5, 0.36, 17], yaw0: PI / 2, num: fixed('14,950'), vis: [W('n12@14', 'n14')], moves: [mv('n12@14', 'n12@18', [-7.0, G, 14.5])], turns: [tn('n12@19', yawTo([-7.0, G, 14.5], L_OUT))], keys: [k(0, 'idle'), k('n12@20', 'sad')], faces: [f(0, 'sad')]},
};

// ---------------------------------------------------------------- interiors
const DOCTOR: Record<string, Act> = {
	leo: {avatar: 'jax', fs: 'leo', start: [-1.5, 0.67, -2.0], yaw0: 0.25, num: leoNum, ground: false, keys: [k(0, 'sit')], anims: [an(0, 'sit', 0)], faces: [f(0, 'worried')]},
	doc: {avatar: 'doctor', fs: 'doc', start: [0.5, G, -1.3], yaw0: -1.0, num: fixed('18,334'), keys: [k(0, 'chinScratch'), k('n07@2', 'shrug', 'pop')], faces: [f(0, 'confused'), f('n07@2', 'worried')]},
};
const CLASS: Record<string, Act> = {
	leo: {avatar: 'jax', fs: 'leo', start: [0.8, G, -3.1], yaw0: 0.15, num: leoNum, keys: [k(0, 'sad'), k('k01', 'sad')], faces: [f(0, 'sad')]},
	bully: {avatar: 'remy', fs: 'bully', start: [-0.6, G, 0.9], yaw0: PI - 0.35, num: fixed('22,507'), lines: ['k01'], keys: [k(0, 'cross'), k('k01', 'point', 'pop'), k('k01@3', 'wave2'), k('k01@6', 'point')], anims: [an('k01', 'laugh', 0.5)], faces: [f(0, 'laugh')]},
	k1: {avatar: 'kai', fs: 'kidA', start: [2.6, G, 0.0], yaw0: -2.4, num: fixed('24,010'), keys: [k(0, 'idle'), k('k01@2', 'laugh', 'pop')], anims: [an('k01@2', 'laugh', 0.7)], faces: [f(0, 'laugh')]},
	k2: {avatar: 'mia', fs: 'kidB', start: [-2.4, G, -0.2], yaw0: 2.3, num: fixed('23,388'), keys: [k(0, 'mouthCover')], faces: [f(0, 'laugh')]},
	k3: {avatar: 'dex', fs: 'kidA', start: [1.5, G, 1.5], yaw0: PI + 0.4, num: fixed('25,102'), keys: [k(0, 'idle'), k('k01@3', 'pointLaugh', 'pop')], faces: [f(0, 'laugh')]},
	k4: {avatar: 'milo', fs: 'kidB', start: [-1.9, G, -1.9], yaw0: 1.0, num: fixed('22,941'), keys: [k(0, 'laugh')], anims: [an(0, 'laugh', 0.6)], faces: [f(0, 'laugh')]},
};
const SEATS = {leo: [0, G, -1.0] as V3, mom: [-1.55, G, -0.35] as V3, dad: [1.55, G, -0.3] as V3, zoe: [1.0, G, 1.0] as V3};
const DINING: Record<string, Act> = {
	leo: {
		avatar: 'jax', fs: 'leo', start: SEATS.leo, yaw0: 0, num: leoNum,
		vis: [W('n08', 'n09'), W('n10', 'n11@4')],
		moves: [tp('n08@12', [-0.42, G, 1.35]), tp('n10', SEATS.leo)], turns: [tn('n08@12', PI / 2), tn('n10', 0)],
		keys: [k(0, 'cheer', 'pop'), k('n08@4', 'explain'), k('n08@12', 'hug'), k('n10', 'idle'), k('n10@5', 'explain'), k('d01', 'idle'), k('n11', 'blow', 'pop'), k('n11@3', 'cheer', 'pop')],
		faces: [f(0, 'joy'), f('n08@6', 'happy'), f('n08@12', 'teary'), f('n10', 'happy'), f('n11', 'neutral'), f('n11@3', 'joy')],
	},
	mom: {
		avatar: 'mom', fs: 'mom', start: SEATS.mom, yaw0: 1.0, num: fixed('16,212'),
		vis: [W('n08', 'n09'), W('n10', 'n11@4')],
		moves: [tp('n08@12', [0.36, G, 1.35]), tp('n10', SEATS.mom)], turns: [tn('n08@12', -PI / 2), tn('n10', 1.0)],
		keys: [k(0, 'cheer', 'pop'), k('n08@3', 'wave'), k('n08@12', 'hug'), k('n10', 'holdFront'), k('n10@10', 'cheeks'), k('n11@3', 'cheer', 'pop')],
		faces: [f(0, 'happy'), f('n08@12', 'cry'), f('n10', 'smile'), f('n11@3', 'happy')],
	},
	dad: {
		avatar: 'dad', fs: 'dad', start: SEATS.dad, yaw0: -1.0, num: fixed('12,045'), lines: ['d01'],
		vis: [W('n08', 'n09'), W('n10', 'n11@4')],
		moves: [tp('n08@12', [1.35, G, 0.75]), tp('n10', SEATS.dad)], turns: [tn('n08@12', -2.2), tn('n10', -1.0)],
		keys: [k(0, 'cheer', 'pop'), k('n08@4', 'explain'), k('n08@12', 'sad'), k('n10', 'idle'), k('n10@10', 'holdOne'), k('d01', 'talkR'), k('n11', 'idle'), k('n11@3', 'cheer', 'pop')],
		faces: [f(0, 'happy'), f('n08@12', 'sad'), f('n10', 'smile'), f('n11@3', 'happy')],
	},
	zoe: {
		avatar: 'zoe', fs: 'zoe', start: SEATS.zoe, yaw0: -2.5, size: 0.82, num: fixed('25,480'),
		vis: [W('n08', 'n09'), W('n10', 'n11@4')],
		moves: [tp('n08@12', [-1.35, G, 0.95]), tp('n10', SEATS.zoe)], turns: [tn('n08@12', 1.4), tn('n10', -2.5)],
		keys: [k(0, 'cheer', 'pop'), k('n08@5', 'idle'), k('n08@12', 'sad'), k('n10', 'idle'), k('n11@3', 'cheer', 'pop')],
		anims: [an(0, 'clap', 0.7), an('n08@5', 'idle'), an('n11@3', 'clap', 0.7)],
		faces: [f(0, 'smile'), f('n08@12', 'sad'), f('n10', 'smile')],
	},
};

const ALL = {STREET, DOCTOR, CLASS, DINING};
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END);
}
const AVATARS = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end);
const faceFor = (a: Act, face: string, t: number) => {
	const set = SET[a.fs ?? 'crowd'];
	const line = lineAt(t);
	if (line && a.lines?.includes(line.id) && set.talk) {
		const m = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
		const step = Math.floor(t / 0.12) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? set.talk : `${set.talk} talk${kk}`;
	}
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	const blink = (t + ((a.start[0] * 3.7) % 3)) % 3.6 < 0.1 && (face === 'neutral' || face === 'smile' || face === 'happy');
	if (blink && set.sleep) return set.sleep;
	return set[face] ?? set.neutral;
};
const posOf = (a: Act, t: number) => actorState(a, t).pos;
/** where a character's head is (m), for camera targets */
const headOf = (place: keyof typeof ALL, id: string, t: number, up = 0): V3 => {
	const a = ALL[place][id];
	const p = posOf(a, t);
	const P = POSES[place][id][Math.min(POSES[place][id].length - 1, Math.round(t * FPS))];
	const h = STUD * (a.size ?? 1) * 1.0;
	const H = (a.avatar === 'dad' ? 1.2 : a.avatar === 'mom' ? 1.16 : a.avatar === 'principal' ? 1.25 : a.avatar === 'doctor' ? 1.2 : 1) * h;
	return [p[0], p[1] + H * (4.5 + P.rootY) + up, p[2]];
};
const Cast: React.FC<{place: keyof typeof ALL; t: number; hide?: string[]}> = ({place, t, hide = []}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			if (hide.includes(id)) return null;
			const st = actorState(a, t);
			if (!st.visible) return null;
			const P = POSES[place][id];
			const n = a.num?.(t);
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={P[Math.min(P.length - 1, Math.round(t * FPS))]}
					anim={animAt(a.anims, t, st.walking, st.walkT, st.run, st.walkT)}
					face={faceFor(a, st.face, t)}
					size={a.size}
					tilt={a.tilt?.(t)}
					ground={a.ground}
					label={n ? <NumberTag text={n[0]} col={n[1]} p={[0, 0, 0]} glow={n[1] === '#5dff8a' || n[1] === '#ff3b30' ? 0.8 : 0.35} scale={0.5} /> : undefined}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- places
const Post: React.FC<{dof?: V3; night?: boolean}> = ({dof, night}) => {
	const target = useMemo(() => (dof ? new THREE.Vector3(...dof) : undefined), [dof?.join(',')]);
	return (
		<EffectComposer multisampling={4}>
			{target ? <DepthOfField target={target} focalLength={0.03} bokehScale={3.5} /> : <></>}
			<Bloom intensity={night ? 0.8 : 0.45} luminanceThreshold={0.85} luminanceSmoothing={0.15} mipmapBlur />
			<HueSaturation saturation={night ? 0.2 : 0.14} />
			<Vignette offset={0.35} darkness={night ? 0.5 : 0.3} />
			<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
		</EffectComposer>
	);
};
/** time of day on the street: 0 day, 1 golden, 2 night */
const todAt = (t: number) => {
	if (t < S('n09')) return 0;
	if (t < S('n10')) return 1;
	if (t < S('n14@9')) return 0.85;
	if (t < S('n14@13')) return 0.85 + 0.15 * ((t - S('n14@9')) / (S('n14@13') - S('n14@9')));
	if (t < S('n14@16')) return 1 + (t - S('n14@13')) / (S('n14@16') - S('n14@13'));
	if (t < S('n21')) return 2;
	return 0;
};
const mugFall = (h: V3, dt: number): V3 => [h[0], Math.max(0.07, h[1] - 4.9 * dt * dt), h[2]];
const Street: React.FC<{t: number; focus: V3; dof?: V3}> = ({t, focus, dof}) => {
	const tod = todAt(t);
	const night = Math.max(0, tod - 1);
	const carZ = t < S('n12@5') ? 60 : t < S('n12@8') ? 30 - 25.4 * Math.sin(((t - S('n12@5')) / (S('n12@8') - S('n12@5'))) * (PI / 2)) : 4.6;
	const brake = t > S('n12@8') && t < S('n12@8') + 0.5 ? Math.sin(((t - S('n12@8')) / 0.5) * PI) * 0.05 : 0;
	const mugDrop = S('n13@1');
	const leoDoor = (t > S('n11@3') && t < S('n11@9')) || (t > S('m01') - 0.3 && t < S('n13')) || (t > S('n13@3') && t < S('n13@7')) || (t > S('m02') - 0.4 && t < S('n17@4')) ? 1 : 0;
	const rock = t < S('n19@6') ? Math.sin(t * 2.2) * 0.07 : Math.sin(t * 2.2) * 0.07 * Math.exp(-(t - S('n19@6')) * 1.5);
	return (
		<>
			<TodLights tod={tod} focus={focus} area={14} />
			{night > 0.3 && <pointLight position={[focus[0], 3.2, focus[2] + 2]} intensity={2.5 * night} color="#a8b8ff" distance={12} />}
			<WinterStreet t={t} night={night} leoDoor={leoDoor} />
			<RockingChair p={HALE_CHAIR} yaw={PI / 2 - 0.15} rock={rock} />
			<B p={[CRATE[0], CRATE[1] + 0.22, CRATE[2]]} s={[0.55, 0.44, 0.55]} m={std('#8a6a44', 0.8)} />
			{/* the car that stops in the middle of the road */}
			{t > S('n12@4') && t < S('n14') && (
				<group>
					<Car z={carZ} pitch={brake} />
				</group>
			)}
			{/* mom's coffee */}
			{t >= S('m01') && t < S('n14') && (
				<Mug
					p={t < mugDrop ? handAt(STREET.mom, t, 0.42, 0.28, 0.82) : mugFall(handAt(STREET.mom, mugDrop, 0.42, 0.28, 0.82), t - mugDrop)}
					r={t < mugDrop ? [0, 0, 0] : [Math.min(1.5, (t - mugDrop) * 5), 0, 0.4]}
				/>
			)}
			<Cast place="STREET" t={t} />
			<Post dof={dof} night={night > 0.5} />
		</>
	);
};
const Dining: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const night = t >= S('n08@12') && t < S('n09') ? 1 : t >= S('n10') ? 0.6 : 0;
	const lit = t < S('n10@11') ? 0 : Math.min(13, Math.floor((t - S('n10@11')) * 14));
	const out = t < S('n11@2') ? 0 : Math.min(1, (t - S('n11@2')) / 1.2);
	return (
		<>
			<TodLights tod={night > 0.5 ? 2 : 0} focus={[0, 1, 0]} area={6} />
			<DiningRoom t={t} night={night}>
				<Banner p={[0, 2.95, -3.36]} text={t < S('n10') ? 'YOU MADE IT ANOTHER DAY!' : 'HAPPY 13TH LEO!'} w={3.4} />
				<Balloons p={[-2.6, 0, -2.6]} t={t} />
				<Balloons p={[2.4, 0, -1.6]} t={t + 3} />
				{t >= S('n10') && <Cake p={[0, 0.85, -0.3]} t={t} lit={lit} out={out} candles={13} />}
				{t < S('n09') && <Cake p={[0, 0.85, -0.3]} t={t} lit={1} out={0} candles={1} />}
				{[[-0.75, 0.25], [0.75, 0.2], [0.5, -0.35]].map(([x, z], i) => (
					<group key={i} position={[x, 0.86, z]}>
						<mesh material={std('#ffffff', 0.4)}>
							<cylinderGeometry args={[0.17, 0.14, 0.03, 20]} />
						</mesh>
					</group>
				))}
			</DiningRoom>
			<Cast place="DINING" t={t} />
			<Post dof={dof} night={night > 0.5} />
		</>
	);
};
const Doctor: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, 0]} area={6} />
		<DoctorRoom />
		<Cast place="DOCTOR" t={t} />
		<Post dof={[-0.5, 1.3, -1.6]} />
	</>
);
const School: React.FC<{t: number}> = ({t}) => (
	<>
		<TodLights tod={0} focus={[0, 1, 0]} area={7} />
		<Classroom />
		<Cast place="CLASS" t={t} />
		<Post />
	</>
);

// ---------------------------------------------------------------- the drone camera, place by place
const st = (t: TT_, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t: tt(t), target, yaw, pitch, dist, fov: 50, ...o});
const H = (id: string, t: TT_, up = 0, place: keyof typeof ALL = 'STREET') => headOf(place, id, tt(t), up);
const yE = toRoadE; // camera on the road side of Leo's family
const yW = toRoadW; // camera on the road side of Mr. Hale
const DR = (stations: Station[]) => (t: number) => droneAt(stations, t);
const STREET_1 = [
	st(0, [0, 1.0, 2], 0.35, 34, 21, {fov: 55, drift: 2}),
	st('n01@4', [-2.0, 1.4, 1.5], 0.55, 12, 9, {fly: 1.5}),
	st('n02', H('rosa', 'n02@4', 0.25), PI - 0.5, 6, 2.6, {fly: 1.0}),
	st('n02@13', [0, 1.5, -2], -0.6, 24, 14, {fly: 1.1}),
	st('n03', H('dad', 'n03@2', 0.2), yE + 0.55, 6, 2.9, {fly: 1.1}),
	st('n03@6', H('mom', 'n03@7', 0.15), yE + 0.3, 5, 2.8, {fly: 0.8}),
	st('n03@11', H('zoe', 'n03@12', 0.1), yE + 0.05, -2, 2.4, {fly: 0.9}),
	st('z01', H('zoe', 'z01', 0.05), yE - 0.1, -4, 1.9, {fly: 0.35}),
	st('n04', H('hale', 'n04@3', 0.2), yW + 0.35, 10, 4.6, {fly: 1.4, lift: 1.5, dir: -1}),
	st('n04@7', H('hale', 'n04@7', 0.55), yW + 0.2, 4, 2.4, {fly: 0.6}),
	st('h01', H('hale', 'h01', 0.05), yW + 0.45, 6, 3.0, {fly: 0.8}),
	st('n05', H('leo', 'n05@2', 0.1), yE - 0.35, 8, 3.2, {fly: 1.3, lift: 1.2, dir: 1}),
	st('n05@6', H('leo', 'n05@6', 0.48), yE - 0.3, 2, 1.7, {fly: 0.45}),
	st('n06@3', H('leo', 'n06@3', -0.2), yE - 0.6, 28, 4.6, {fly: 1.2}),
];
const STREET_2 = [
	st('n09', [-1.5, 1.4, 1.0], yW + 0.4, 18, 9.5, {fov: 52}),
	st('n09@6', H('hale', 'n09@8', 0), yW + 0.75, 8, 4.0, {fly: 1.6}),
	st('h02', H('hale', 'h02', 0), yW + 0.35, 6, 3.0, {fly: 0.9}),
	st('h02@3', H('leo', 'h02@5', 0.05), yW + 1.15, 2, 2.6, {fly: 1.2, dir: 1}),
];
const STREET_3 = [
	st('n11@4', H('leo', 'n11@6', -0.1), yE + 0.55, 10, 4.5, {fov: 52}),
	st('n11@9', H('leo', 'n11@10', 0.45), yE + 0.15, 2, 1.8, {fly: 0.3}),
	st('n12', [3.0, 1.5, 0.5], yE + 0.35, 26, 15, {fly: 1.6, drift: 2}),
	st('n12@5', [0, 1.0, 5.5], 0.2, 12, 9, {fly: 1.0}),
	st('n12@14', [1, 1.5, -6], yE + 1.2, 18, 15, {fly: 1.3}),
	st('m01', H('mom', 'm01@2', 0), yE + 0.75, 10, 4.2, {fly: 0.9}),
	st('n13', [8.2, 0.9, -0.2], yE + 0.45, 18, 2.8, {fly: 0.5}),
	st('n13@4', H('leo', 'n13@6', 0.1), yE + 0.55, 6, 3.0, {fly: 0.9}),
	st('n14', H('leo', 'n14@4', -0.1), yE + 0.3, 12, 5.0, {fly: 1.2, drift: 5}),
	st('n14@9', H('leo', 'n14@9', -0.1), yE - 0.6, 18, 6.5, {fly: 2.6, drift: 3}),
	st('n15', H('leo', 'n15@3', 0.1), yE - 0.15, 6, 3.4, {fly: 1.2}),
	st('n15@8', H('leo', 'n15@9', 0.5), yE - 0.05, -4, 2.1, {fly: 0.5}),
	st('n16@5', H('leo', 'n16@5', 0.1), yE + 0.35, 6, 3.6, {fly: 0.9}),
	st('m02', H('mom', 'm02', 0), yE - 0.6, 6, 3.2, {fly: 0.7}),
	st('n17', H('hale', 'n17@6', 0.4), yW + 0.3, 8, 4.2, {fly: 1.5, lift: 2.0, dir: 1}),
];
// chase: ride beside Leo as he runs across the street
const CHASE: Station[] = Array.from({length: 7}, (_, i) => {
	const t = S('n18') + i * 0.42;
	const p = posOf(STREET.leo, t + 0.3);
	return st(t, [p[0], 1.0, p[2]], -PI / 2 - 0.55, 10, 4.4, {fly: 0.42, creep: 0, drift: 0});
});
const STREET_4 = [
	st('n18', H('leo', 'n18', 0), -PI / 2 - 0.4, 8, 3.8, {fov: 52}),
	...CHASE.slice(1),
	st('l01', H('leo', 'l01@1', 0), -1.44, 6, 2.5, {fly: 0.8}),
	st('h03', H('hale', 'h03', 0), yW - 0.5, 4, 3.0, {fly: 1.0, lift: 0.5}),
	st('h03@8', H('hale', 'h03@8', 0), yW + 0.2, 10, 3.4, {fly: 3.0, drift: 2}),
	st('h04', H('leo', 'h04@2', -0.1), -0.75, -8, 2.3, {cut: true}),
	st('n19', H('hale', 'n19', 0.55), yW + 0.9, 2, 2.2, {cut: true}),
	st('n19@6', H('hale', 'n19@6', 0), yW + 0.15, 6, 1.7, {fly: 1.4, creep: 0.12}),
	st('n20', H('leo', 'n20', -0.05), -0.55, 1, 2.6, {cut: true, fov: 48}),
	st('n20@9', [-9.6, 1.2, 0.6], 0.9, 30, 7.5, {fly: 1.8}),
];
const WALK_END: Station[] = Array.from({length: 8}, (_, i) => {
	const t = S('n21') + i * 0.42;
	const p = posOf(STREET.leo, t + 0.4);
	return st(t, [p[0], 1.05, p[2]], PI + 0.55 - i * 0.04, 10, 3.6, {fly: i ? 0.42 : 0, creep: 0, drift: 0, fov: 52});
});
const STREET_5 = [...WALK_END, st('n21@16', [3.5, 1.5, -8], PI + 0.6, 30, 15, {fly: 2.4, drift: 3})];
const DINING_1 = [
	st('n08', [0, 1.3, -0.3], 0.1, 22, 5.2, {fov: 52, drift: 4}),
	st('n08@5', [0, 1.2, -0.6], -0.5, 12, 3.6, {fly: 1.4}),
	st('n08@12', [-0.42, 1.4, 1.35], 1.05, 6, 2.7, {cut: true, drift: 2}),
	st('n08@19', [0.1, 1.35, 1.2], 0.5, 12, 3.6, {fly: 1.4}),
];
const DINING_2 = [
	st('n10', [0, 1.2, -0.3], 0.3, 26, 4.2, {fov: 50, drift: 3}),
	st('n10@5', H('mom', 'n10@6', 0, 'DINING'), 0.75, 8, 2.7, {fly: 0.9}),
	st('n10@10', H('dad', 'n10@11', 0, 'DINING'), -0.6, 6, 2.6, {fly: 0.9}),
	st('n10@12', [0, 0.98, -0.3], -0.2, 38, 1.4, {fly: 0.7}),
	st('d01', H('dad', 'd01', 0, 'DINING'), -0.75, 4, 2.4, {fly: 0.8}),
	st('d01@3', H('leo', 'n11', -0.25, 'DINING'), 0.05, 8, 1.7, {fly: 0.6, lift: -0.3}),
];
const DOCTOR_1 = [st('n07', [-0.5, 1.25, -1.7], 0.35, 12, 4.4, {fov: 50, drift: 4}), st('n07@2', [0.2, 1.45, -1.5], 0.1, 8, 3.4, {fly: 0.6})];
const CLASS_1 = [
	st('n07@4', H('leo', 'n07@4', 0, 'CLASS'), 0.15, 8, 3.0, {fov: 52}),
	st('n07@9', H('leo', 'n07@9', 0.15, 'CLASS'), 0.1, 4, 2.7, {fly: 0.5}),
	st('k01', H('bully', 'k01', 0, 'CLASS'), PI - 0.6, 6, 2.4, {fly: 0.75, dir: 1}),
	st('k01@4', [0, 1.2, -1.2], 0.25, 18, 5.4, {fly: 1.0}),
];
const shots: Shot[] = [
	{at: 0, fade: 0, cam: [], pose: DR(STREET_1), scene: (c) => <Street t={c.f / FPS} focus={[3, 0, 0]} />},
	{at: 'n07', fade: 5, cam: [], pose: DR(DOCTOR_1), scene: (c) => <Doctor t={S('n07') + c.f / FPS} />},
	{at: 'n07@4', fade: 0, cam: [], pose: DR(CLASS_1), scene: (c) => <School t={S('n07@4') + c.f / FPS} />},
	{at: 'n08', fade: 6, cam: [], pose: DR(DINING_1), scene: (c) => <Dining t={S('n08') + c.f / FPS} />},
	{at: 'n09', fade: 8, cam: [], pose: DR(STREET_2), scene: (c) => <Street t={S('n09') + c.f / FPS} focus={[-7, 0, 1]} dof={H('hale', S('n09') + c.f / FPS)} />},
	{at: 'n10', fade: 8, cam: [], pose: DR(DINING_2), scene: (c) => <Dining t={S('n10') + c.f / FPS} />},
	{at: 'n11@4', fade: 0, cam: [], pose: DR(STREET_3), scene: (c) => <Street t={S('n11@4') + c.f / FPS} focus={[5, 0, 0]} />},
	{at: 'n18', fade: 0, cam: [], pose: DR(STREET_4), scene: (c) => <Street t={S('n18') + c.f / FPS} focus={[-4, 0, 1]} />},
	{at: 'n21', fade: 10, cam: [], pose: DR(STREET_5), scene: (c) => <Street t={S('n21') + c.f / FPS} focus={[4, 0, -6]} />},
];

// ---------------------------------------------------------------- captions
const YELLOW = new Set(['town', 'number', 'zero', 'die', 'dad', 'mom', 'zoe', 'forever', 'hale', 'three', 'one', 'doctors', 'party', 'goodbye', 'giving', 'thirteenth', 'candles', 'wish', 'quiet', 'midnight', 'up', 'hundred', 'faster', 'down', 'ran', 'sixty', 'days', 'give', 'twelve', 'sixteen', 'twentyfive']);
const CHUNKS = (() => {
	const out: {t0: number; t1: number; words: string[]}[] = [];
	for (const l of TT.lines) {
		let cur: typeof l.words = [];
		const flush = () => {
			if (cur.length) out.push({t0: cur[0].start, t1: cur[cur.length - 1].end, words: cur.map((w) => w.text)});
			cur = [];
		};
		for (const w of l.words) {
			cur.push(w);
			if (/[.,?!]$/.test(w.text) || cur.length >= 3) flush();
		}
		flush();
	}
	return out;
})();
const Captions: React.FC = () => {
	const fr = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = fr / FPS;
	const c = [...CHUNKS].reverse().find((x) => t >= x.t0 - 0.03);
	if (!c || t > c.t1 + 0.3) return null;
	const pop = Math.min(1, (t - c.t0 + 0.03) / 0.08);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.07 * width, lineHeight: 1.1, WebkitTextStroke: `${0.011 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)', transform: `scale(${0.85 + 0.15 * pop})`}}>
				{c.words.map((w, i) => {
					const bare = w.replace(/[^a-zA-Z]/g, '').toLowerCase();
					return (
						<span key={i} style={{color: YELLOW.has(bare) ? '#ffd83a' : '#ffffff'}}>
							{w.replace(/[.,]/g, '')}
							{i < c.words.length - 1 ? ' ' : ''}
						</span>
					);
				})}
			</div>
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
const MODELS = [MODEL.lamp, MODEL.pine, MODEL.fence, MODEL.mailbox, MODEL.snowman, MODEL.bench, MODEL.trash, MODEL.bush, MODEL.clock, MODEL.bookshelf, MODEL.desk];
export const DEBUG_CAMS = {STREET_1, CLASS_1, DINING_1};
export const Numbers: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATARS} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces3">
					<AbsoluteFill style={{backgroundColor: '#dfe9f2'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Captions />
						<Audio src={staticFile('numbers/mix.wav')} />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
