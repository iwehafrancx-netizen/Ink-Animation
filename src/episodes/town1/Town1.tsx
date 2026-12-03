/**
 * "Everyone Has a Number" - full episode in the "In this town" Roblox look.
 * Real R6 avatars, bounce posing, per-character face sets with talking mouths, day -> sunset -> night -> morning.
 */
import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Actor, actorState, PoseKey, RbxAvatar, RbxLoader, simulate, V3} from '../../engine/roblox/Rbx';
import {Suburb} from '../../engine/roblox/RbWorld';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {NumberTag} from '../inkstory/InkStory';
import {Bedroom, Cake, Car, CHAIR, HalePorch, Kitchen, Mug, School, TodLights} from './Sets';
import TJ from '../../../public/town1/timings.json';
import MOUTH from '../../../public/town1/mouth.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
const END = TT.duration + 1.5;
export const TOWN1_FRAMES = Math.ceil(END * FPS);
const S = (a: string) => tl.seconds(a);
const SET = SETS as Record<string, Record<string, string>>;
const G = 0.02;
const SW = 0.12;
const RED = '#ff4a3a';
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const k = (t: number | string, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t: typeof t === 'string' ? S(t) : t, pose, cls});
const f = (t: number | string, face: string) => ({t: typeof t === 'string' ? S(t) : t, face});
const mv = (t0: number | string, t1: number | string, to: V3, run?: boolean) => ({t0: typeof t0 === 'string' ? S(t0) : t0, t1: typeof t1 === 'string' ? S(t1) : t1, to, run});
const tp = (t: number | string, to: V3) => mv(t, t, to);
const tn = (t: number | string, yaw: number) => ({t: typeof t === 'string' ? S(t) : t, yaw});

// ---------------------------------------------------------------- places on the street
const LEO_LAWN: V3 = [7.0, G, 6.9];
const LEO_YARD: V3 = [7.6, G, 6.3];
const DOOR: V3 = [9.75, G, 6.0];
const STEP_L: V3 = [9.55, 0.35, 5.45];
const STEP_M: V3 = [9.55, 0.35, 6.6];
const LEO_STAND: V3 = [8.55, G, 6.4];
const HALE_SEAT: V3 = [CHAIR[0] + 0.02, CHAIR[1] + 0.47, CHAIR[2]];
const LEO_AT_HALE: V3 = [-7.55, G, 0.7];
const LEO_PORCH_SIT: V3 = [-8.15, 0.47, -0.55];
const ZOE_LAWN: V3 = [6.1, G, 8.6];
const MOM_YARD: V3 = [8.9, G, 7.7];
const DAD_YARD: V3 = [9.0, G, 4.6];
const toRoad = -Math.PI / 2;

const day = (a: string, b: string): [number, number] => [S(a), S(b)];
const STREET_DAY1: [number, number] = [0, S('n07')];
const STREET_HALE = day('n09', 'n10');
const STREET_LATE: [number, number] = [S('n11@4'), END];

// ---------------------------------------------------------------- the cast on the street
const STREET: Record<string, Actor> = {
	leo: {
		avatar: 'jax',
		start: LEO_LAWN,
		yaw0: toRoad + 0.3,
		vis: [STREET_DAY1, STREET_HALE, STREET_LATE],
		moves: [
			tp('n06', [4.62, SW, -7.5]),
			mv('n06@0', 'n07', [4.62, SW, -2.0]),
			tp('n09', LEO_PORCH_SIT),
			tp('n11@4', DOOR),
			mv('n11@4', 'n11@7', LEO_YARD),
			tp('n14', STEP_L),
			tp('n15@9', LEO_STAND),
			mv('n18@1', 'n18@11', LEO_AT_HALE, true),
			tp('n21', LEO_LAWN),
		],
		turns: [tn('n03@11', toRoad + 1.0), tn('n05', toRoad + 0.3), tn('n09', Math.PI / 2 - 0.75), tn('n11@7', toRoad + 0.35), tn('n14', toRoad), tn('n15@9', toRoad + 0.2), tn('n17', toRoad - 0.4), tn('n18@11', yawTo(LEO_AT_HALE, HALE_SEAT)), tn('n20', 0.71), tn('n21', toRoad + 0.4), tn('n21@9', toRoad + 1.1)],
		keys: [
			k(0, 'idle'),
			k('n01@8', 'lookUp'),
			k('n02', 'idle'),
			k('n03@11', 'idle'),
			k('z01', 'hips'),
			k('n05', 'idle'),
			k('n05@2', 'pointUp'),
			k('n06', 'sad'),
			k('n09', 'sit'),
			k('h02', 'sit'),
			k('n11@4', 'idle'),
			k('n11@9', 'lookUp'),
			k('n11@10', 'shock', 'pop'),
			k('n12', 'scared'),
			k('n13@4', 'idle'),
			k('n14', 'sitSad'),
			k('n15@4', 'sit'),
			k('n15@9', 'shock', 'pop'),
			k('n16@3', 'handsOut'),
			k('n16@6', 'shock'),
			k('n17', 'idle'),
			k('n18@11', 'reach'),
			k('l01@2', 'handsOut'),
			k('h03', 'idle'),
			k('h04@3', 'kneel'),
			k('n19@6', 'kneel'),
			k('n20', 'idle'),
			k('n20@3', 'lookUp'),
			k('n20@9', 'sad'),
			k('n21', 'lookUp'),
			k('n21@9', 'idle'),
			k('n21@16', 'wave', 'pop'),
		],
		fs: 'leo',
		faces: [f(0, 'neutral'), f('n05@2', 'blank'), f('n06', 'sad'), f('n09', 'neutral'), f('h02@5', 'happy'), f('n11@4', 'happy'), f('n11@10', 'shock'), f('n12', 'scared'), f('n13@4', 'teary'), f('n14', 'sad'), f('n15@4', 'worried'), f('n15@9', 'shock'), f('n16@3', 'joy'), f('n16@6', 'shock'), f('n17', 'worried'), f('n18', 'scared'), f('h03', 'worried'), f('h04', 'teary'), f('n19@6', 'cry'), f('n20@3', 'teary'), f('n21', 'neutral'), f('n21@16', 'happy')],
		lines: ['l01'],
	},
	mom: {
		avatar: 'mom',
		start: MOM_YARD,
		yaw0: toRoad - 0.4,
		vis: [STREET_DAY1, [S('n12@14'), S('n14@13')], [S('m02') - 0.6, END]],
		moves: [tp('n12@14', DOOR), mv('m01', 'm01@4', [8.35, G, 6.95]), tp('n14', STEP_M), tp('m02', DOOR), mv('m02', 'm02@2', [9.0, G, 7.3]), mv('n20@4', 'n20@10', [-6.9, G, 2.1], true), tp('n21', MOM_YARD)],
		turns: [tn('m01@4', yawTo([8.35, G, 6.95], LEO_YARD)), tn('n14', toRoad), tn('m02@2', yawTo([9.0, G, 7.3], LEO_STAND)), tn('n17@4', toRoad - 0.3), tn('n20@10', yawTo([-6.9, G, 2.1], LEO_AT_HALE)), tn('n21', toRoad - 0.4)],
		keys: [k(0, 'holdOne'), k('n03@6', 'wave'), k('n03@11', 'idle'), k('n12@14', 'holdOne'), k('m01', 'reach'), k('m01@4', 'holdOne'), k('n13@1', 'shock', 'pop'), k('n13@4', 'scared'), k('n14', 'sit'), k('m02@2', 'shock', 'pop'), k('n17', 'scared'), k('n20@10', 'hug'), k('n21', 'holdOne')],
		fs: 'mom',
		faces: [f(0, 'neutral'), f('n03@6', 'smile'), f('n12@14', 'worried'), f('m01', 'cry'), f('n13@1', 'shock'), f('n13@4', 'cry'), f('n14', 'sad'), f('m02', 'shock'), f('n20@10', 'cry'), f('n21', 'smile')],
		lines: ['m01', 'm02'],
	},
	dad: {
		avatar: 'dad',
		start: DAD_YARD,
		yaw0: toRoad + 0.4,
		vis: [STREET_DAY1, [S('n12@14'), S('n14@13')], [S('m02'), END]],
		moves: [tp('n12@14', [9.75, G, 5.2]), mv('n12@15', 'n12@19', [8.7, G, 5.0]), mv('n13@4', 'n13@6', [8.05, G, 6.3]), mv('n14', 'n14@3', [8.4, G, 7.6]), tp('m02', [9.75, G, 5.4]), mv('m02', 'm02@2', [9.2, G, 4.8]), mv('n20@4', 'n20@10', [-6.7, G, -0.4], true), tp('n21', DAD_YARD)],
		turns: [tn('n12@19', toRoad + 0.5), tn('n13@6', toRoad + 0.35), tn('n14@3', toRoad - 0.8), tn('m02@2', toRoad + 0.4), tn('n20@10', yawTo([-6.7, G, -0.4], LEO_AT_HALE)), tn('n21', toRoad + 0.4)],
		keys: [k(0, 'hold'), k('n03', 'wave'), k('n03@6', 'idle'), k('n12@14', 'shock', 'pop'), k('n13@4', 'hug'), k('n14', 'cross'), k('m02', 'shock', 'pop'), k('n17', 'scared'), k('n20@10', 'sad'), k('n21', 'hold')],
		fs: 'dad',
		faces: [f(0, 'smile'), f('n12@14', 'shock'), f('n13@4', 'cry'), f('n14', 'worried'), f('m02', 'shock'), f('n20@10', 'sad'), f('n21', 'smile')],
	},
	zoe: {
		avatar: 'zoe',
		start: ZOE_LAWN,
		yaw0: toRoad - 0.5,
		size: 0.82,
		vis: [STREET_DAY1, [S('n20'), END]],
		moves: [tp('n20', DOOR), mv('n20@4', 'n20@10', [-6.75, G, -1.5], true), tp('n21', [6.3, G, 5.5])],
		turns: [tn('n20@10', yawTo([-6.75, G, -1.5], LEO_AT_HALE)), tn('n21', toRoad + 0.6)],
		keys: [k(0, 'idle'), k('n03@11', 'cheer', 'pop'), k('z01', 'cheer', 'pop'), k('z01@3', 'hips'), k('n04', 'idle'), k('n20@10', 'sad'), k('n21', 'idle'), k('n21@16', 'wave', 'pop')],
		fs: 'zoe',
		faces: [f(0, 'neutral'), f('n03@11', 'smile'), f('n04', 'neutral'), f('n20', 'cry'), f('n21', 'neutral'), f('n21@16', 'smile')],
		lines: ['z01'],
	},
	hale: {
		avatar: 'principal',
		start: HALE_SEAT,
		yaw0: Math.PI / 2,
		vis: [[0, S('n21')]],
		keys: [k(0, 'sit'), k('h01', 'sitWave'), k('h01@4', 'sitTalk'), k('n05', 'sit'), k('n09@12', 'sitTalk'), k('h02@5', 'sitTalk'), k('n10', 'sit'), k('h03', 'sitTalk'), k('h03@14', 'sitWave'), k('h04', 'sitHand'), k('n19@9', 'sitAsleep', 'heavy')],
		fs: 'hale',
		faces: [f(0, 'neutral'), f('h01', 'smile'), f('n11@10', 'shock'), f('n12', 'worried'), f('n17', 'smile'), f('n19@5', 'smile'), f('n19@6', 'sleep')],
		lines: ['h01', 'h02', 'h03', 'h04'],
	},
};
// walkers on the sidewalks (day) - they stop and stare when the number hits zero
const WALK = ['gary', 'grandma', 'lily', 'tess', 'red', 'nora', 'skye', 'pizza_guy'];
const tStop = S('n12') + 0.1;
WALK.forEach((name, i) => {
	const side = i % 2 ? 1 : -1;
	const dir = i % 4 < 2 ? 1 : -1;
	const x = side * (dir > 0 ? 4.25 : 4.95);
	const z0 = -26 + ((i * 13) % 30);
	const speed = 1.25 + (i % 3) * 0.12;
	const zAt = (t: number) => z0 + dir * speed * Math.min(t, tStop);
	STREET[`w${i}`] = {
		avatar: name,
		start: [x, SW, z0],
		yaw0: dir > 0 ? 0 : Math.PI,
		vis: [STREET_DAY1, [S('n11@4'), S('n14@13')]],
		moves: [mv(0, tStop, [x, SW, zAt(tStop)])],
		turns: [tn(tStop + 0.05 * (i % 4), yawTo([x, SW, zAt(tStop)], LEO_YARD))],
		keys: [k(0, 'idle'), k(tStop + 0.1 * (i % 3), i % 2 ? 'shock' : 'scared', 'pop'), k(tStop + 1.2, 'idle')],
		fs: 'crowd',
		faces: [f(0, 'neutral'), f(tStop + 0.05 * (i % 4), i % 2 ? 'shock' : 'worried')],
	};
});
// neighbours who come out of their houses
const NB: [string, V3, V3][] = [
	['tess', [9.75, G, -6], [6.9, G, -5.6]],
	['ben', [9.75, G, 18], [7.0, G, 17.4]],
	['theo', [-9.75, G, -12], [-6.9, G, -11.4]],
	['rosa', [-9.75, G, 12], [-6.9, G, 11.5]],
];
NB.forEach(([name, from, to], i) => {
	STREET[`nb${i}`] = {
		avatar: name,
		start: from,
		yaw0: from[0] > 0 ? toRoad : -toRoad,
		vis: [[S('n12@14'), S('n14@13')]],
		moves: [mv(S('n12@14') + i * 0.2, S('n12@14') + 2.2 + i * 0.2, to)],
		turns: [tn(S('n12@14') + 2.3 + i * 0.2, yawTo(to, LEO_YARD))],
		keys: [k(0, 'idle'), k(S('n12@14') + 2.4 + i * 0.2, i % 2 ? 'hold' : 'scared')],
		fs: 'crowd',
		faces: [f(0, 'worried')],
	};
});

// ---------------------------------------------------------------- the cast in the rooms
const KITCHEN: Record<string, Actor> = {
	leo: {avatar: 'jax', start: [0, G, -0.95], yaw0: 0, keys: [k(0, 'idle'), k('n08@6', 'hips'), k('n10', 'idle'), k('n11@1', 'blow'), k('n11@3', 'cheer', 'pop')], fs: 'leo', faces: [f(0, 'happy'), f('n08@6', 'neutral'), f('n10', 'happy'), f('n11@1', 'blow'), f('n11@3', 'joy')]},
	mom: {avatar: 'mom', start: [-1.3, G, -0.3], yaw0: 1.0, moves: [tp('n10', [-1.6, G, -2.0]), mv('n10@5', 'n10@9', [-0.95, G, -0.1])], turns: [tn('n10@9', 0.95)], keys: [k(0, 'cheer', 'pop'), k('n08@6', 'wave'), k('n10', 'hold'), k('n10@10', 'idle'), k('n11@3', 'cheer', 'pop')], fs: 'mom', faces: [f(0, 'happy'), f('n10', 'smile')]},
	dad: {avatar: 'dad', start: [1.3, G, -0.25], yaw0: -1.0, keys: [k(0, 'cheer', 'pop'), k('n08@6', 'hips'), k('n10', 'idle'), k('n10@10', 'holdOne'), k('d01', 'hips'), k('n11@3', 'cheer', 'pop')], fs: 'dad', faces: [f(0, 'happy'), f('n10', 'smile'), f('n11@3', 'happy')]},
	zoe: {avatar: 'zoe', start: [0.95, G, 0.85], yaw0: -2.2, size: 0.82, keys: [k(0, 'cheer', 'pop'), k('n08@6', 'idle'), k('n11@3', 'cheer', 'pop')], fs: 'zoe', faces: [f(0, 'smile')]},
};
KITCHEN.dad.lines = ['d01'];
const BEDROOM: Record<string, Actor> = {
	leo: {avatar: 'jax', start: [0.3, 0.73, -1.05], yaw0: 0, keys: [k(0, 'sitSad'), k('n08@12', 'sitWave')], fs: 'leo', faces: [f(0, 'worried'), f('n08@12', 'sad')]},
	doc: {avatar: 'doctor', start: [1.55, G, -0.35], yaw0: -2.0, vis: [[S('n07'), S('n07@4')]], keys: [k(0, 'holdOne'), k('n07@2', 'shrug')], fs: 'doc', faces: [f(0, 'confused'), f('n07@2', 'worried')]},
	mom: {avatar: 'mom', start: [1.75, G, 0.6], yaw0: -2.3, vis: [[S('n08@12'), S('n09')]], keys: [k(0, 'wave')], fs: 'mom', faces: [f(0, 'sad')]},
	dad: {avatar: 'dad', start: [2.25, G, -0.2], yaw0: -2.0, vis: [[S('n08@12'), S('n09')]], keys: [k(0, 'idle'), k('n08@20', 'holdOne')], fs: 'dad', faces: [f(0, 'sad')]},
};
const SCHOOL: Record<string, Actor> = {
	leo: {avatar: 'jax', start: [0.2, G, 0.4], yaw0: 0.3, keys: [k(0, 'sad')], fs: 'leo', faces: [f(0, 'sad')]},
	bully: {avatar: 'remy', start: [-1.35, G, 1.05], yaw0: 2.2, keys: [k(0, 'laugh'), k('k01', 'pointLaugh', 'pop'), k('k01@3', 'laugh')], fs: 'bully', faces: [f(0, 'laugh')], lines: ['k01']},
	k1: {avatar: 'kai', start: [1.5, G, 1.2], yaw0: -2.0, keys: [k(0, 'laugh'), k('k01@3', 'pointLaugh')], fs: 'kidA', faces: [f(0, 'laugh')]},
	k2: {avatar: 'mia', start: [-1.1, G, -0.9], yaw0: 1.2, keys: [k(0, 'pointLaugh')], fs: 'kidB', faces: [f(0, 'laugh')]},
	k3: {avatar: 'dex', start: [1.6, G, -0.7], yaw0: -1.3, keys: [k(0, 'cross')], fs: 'kidA', faces: [f(0, 'laugh')]},
	k4: {avatar: 'milo', start: [-2.6, G, 0.2], yaw0: 1.6, keys: [k(0, 'laugh')], fs: 'kidB', faces: [f(0, 'laugh')]},
};
const ALL = {STREET, KITCHEN, BEDROOM, SCHOOL};
const POSES: Record<string, Record<string, ReturnType<typeof simulate>>> = {};
for (const [place, cast] of Object.entries(ALL)) {
	POSES[place] = {};
	for (const [id, a] of Object.entries(cast)) POSES[place][id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END);
}
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];

// ---------------------------------------------------------------- numbers + faces
const NUMS: Record<string, string> = {mom: '16,204', dad: '12,410', zoe: '25,870', doc: '19,442', bully: '24,118', k1: '26,003', k2: '25,512', k3: '23,877', k4: '26,640'};
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US');
const leoNum = (t: number): [string, string, number] => {
	if (t < S('n11@10')) return ['1', '#ffffff', 0];
	if (t < S('n15@9')) return ['0', RED, t > S('n15') ? 0.8 : 0.5];
	const w = (i: number) => S(`n16@${i}`);
	if (t < w(1)) return ['1', RED, 0.9];
	if (t < w(2)) return ['2', RED, 0.9];
	if (t < w(3)) return ['3', RED, 0.9];
	if (t < w(5)) return ['10', RED, 0.9];
	const t0 = w(5);
	const t1 = S('n20@1');
	if (t < t1) return [fmt(Math.min(21914, 100 * Math.exp(Math.log(219.15) * ((t - t0) / (t1 - t0))))), RED, 1];
	if (t < S('n21')) return ['21,915', '#ffffff', 0.9];
	return ['21,914', '#ffffff', 0.4];
};
const haleNum = (t: number): [string, string, number] => {
	if (t < S('n17@6')) return ['3', '#ffffff', 0];
	if (t < S('n18@8')) return ['3', '#ffffff', 0.3];
	if (t < S('h04')) return ['2', '#ffffff', 0.3];
	if (t < S('n19@3')) return ['1', RED, 0.5];
	return ['0', RED, 0.7];
};
const numFor = (place: string, id: string, a: Actor, t: number): [string, string, number] => {
	if (id === 'leo') return leoNum(t);
	if (id === 'hale') return haleNum(t);
	if (NUMS[id]) return [NUMS[id], '#ffffff', 0];
	return [fmt(3000 + ((a.avatar.length * 7919 + place.length * 104729) % 24000)), '#ffffff', 0];
};
const lineAt = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end);
const faceFor = (a: Actor, face: string, t: number) => {
	if (!a.fs) return undefined;
	const set = SET[a.fs];
	const line = lineAt(t);
	if (line && a.lines?.includes(line.id) && set.talk) {
		const m = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
		const step = Math.floor(t / 0.12) % 2;
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? set.talk : `${set.talk} talk${kk}`;
	}
	if (face === 'blow' && set.talk) return `${set.talk} talk3`;
	if (face === 'laugh' && set.laugh2 && Math.floor(t / 0.16) % 2) return set.laugh2;
	return set[face] ?? set.neutral;
};
const Cast: React.FC<{place: keyof typeof ALL; t: number; hide?: string[]}> = ({place, t, hide = []}) => (
	<>
		{Object.entries(ALL[place]).map(([id, a]) => {
			if (hide.includes(id)) return null;
			const st = actorState(a, t);
			if (!st.visible) return null;
			const P = POSES[place][id];
			const pose = P[Math.min(P.length - 1, Math.round(t * FPS))];
			const [num, col, gl] = numFor(place, id, a, t);
			// Mr. Hale's chair rocks
			const rock = id === 'hale' && t < S('n19@9') ? Math.sin(t * 1.8) * 0.03 : 0;
			return (
				<RbxAvatar
					key={id}
					name={a.avatar}
					pos={[st.pos[0], st.pos[1] + rock * 0.5, st.pos[2]]}
					yaw={st.yaw}
					pose={pose}
					face={faceFor(a, st.face, t)}
					walking={st.walking}
					walkT={st.walkT}
					run={st.run}
					size={a.size}
					label={<NumberTag text={num} col={col} p={[0, 0, 0]} glow={gl} scale={0.5} />}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- scenes
const todAt = (t: number) => {
	if (t >= S('n21') - 0.2) return 0;
	const a = S('n14@9');
	const b = S('n14@13');
	const c = S('n14@16') + 0.5;
	if (t < a) return 0;
	if (t < b) return (t - a) / (b - a);
	if (t < c) return 1 + (t - b) / (c - b);
	return 2;
};
const Post: React.FC<{dof?: V3; night?: boolean}> = ({dof, night}) => {
	const target = useMemo(() => (dof ? new THREE.Vector3(...dof) : undefined), [dof?.join(',')]);
	return (
		<EffectComposer multisampling={4}>
			{target ? <DepthOfField target={target} focalLength={0.03} bokehScale={4} /> : <></>}
			<Bloom intensity={night ? 0.7 : 0.4} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
			<HueSaturation saturation={night ? 0.25 : 0.1} />
			<Vignette offset={0.35} darkness={night ? 0.5 : 0.35} />
			<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
		</EffectComposer>
	);
};
const carState = (t: number) => {
	const ts = S('n12@7');
	const zStop = 2.5;
	if (t < S('n12@5') - 1.2 || t > S('n14@9')) return null;
	const z = t < ts - 1 ? zStop - 7 - 13 * (ts - 1 - t) : t < ts ? zStop - 7 * (1 - (t - (ts - 1))) ** 2 : zStop;
	const pitch = t > ts - 0.15 && t < ts + 0.4 ? Math.sin(((t - ts + 0.15) / 0.55) * Math.PI) * 0.05 : 0;
	return {z, pitch, wheel: -(z - zStop) / 0.36};
};
const momHand = (t: number): V3 => {
	const st = actorState(STREET.mom, t);
	const fx = Math.sin(st.yaw);
	const fz = Math.cos(st.yaw);
	return [st.pos[0] + fx * 0.42 - fz * 0.3, 0.9, st.pos[2] + fz * 0.42 + fx * 0.3];
};
const StreetScene: React.FC<{t: number; focus: V3; dof?: V3; hide?: string[]}> = ({t, focus, dof, hide}) => {
	const tod = todAt(t);
	const car = carState(t);
	const td = S('n13@1');
	const mugK = Math.min(1, Math.max(0, (t - td) / 0.35));
	const showMug = t >= S('n12@14') && t < S('n14@13');
	const mp = momHand(Math.min(t, td));
	return (
		<>
			<TodLights tod={tod} focus={focus} area={11} />
			<Suburb />
			<HalePorch t={t} rock={t > S('n19@9') ? Math.sin(t * 1.5) * 0.5 : t * 1.8} />
			{car && <Car z={car.z} pitch={car.pitch} wheel={car.wheel} />}
			{showMug && <Mug p={t < td ? mp : [mp[0], mp[1] * (1 - mugK * mugK) + 0.07 * mugK * mugK, mp[2]]} r={t < td ? undefined : [mugK * 1.6, 0, 0.4]} />}
			{showMug && mugK >= 1 && (
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[mp[0] - 0.1, 0.025, mp[2] + 0.1]}>
					<circleGeometry args={[0.32, 24]} />
					<meshStandardMaterial color="#5a3420" roughness={0.2} />
				</mesh>
			)}
			<Cast place="STREET" t={t} hide={hide} />
			<Post dof={dof} night={tod > 1.5} />
		</>
	);
};
const KitchenScene: React.FC<{t: number; dof?: V3}> = ({t, dof}) => {
	const birthday = t >= S('n10');
	const momSt = actorState(KITCHEN.mom, t);
	const carrying = birthday && t < S('n10@9');
	const lit = !birthday ? 13 : Math.floor(Math.min(13, Math.max(0, (t - S('n10@11')) / (S('n10@13') + 0.5 - S('n10@11'))) * 13.99));
	const out = Math.min(1, Math.max(0, (t - S('n11@3')) / 1.2));
	const cakeP: V3 = carrying ? [momSt.pos[0] + Math.sin(momSt.yaw) * 0.45, 0.92, momSt.pos[2] + Math.cos(momSt.yaw) * 0.45] : [0, 0.8, 0];
	return (
		<>
			<Kitchen t={t} banner={birthday ? 'HAPPY 13TH LEO!' : 'ANOTHER DAY!'}>
				{(birthday || t < S('n08@12')) && <Cake p={cakeP} t={t} lit={lit} out={birthday ? out : 0} candles={birthday ? 13 : 3} />}
				<Cast place="KITCHEN" t={t} />
			</Kitchen>
			<Post dof={dof} />
		</>
	);
};
const BedroomScene: React.FC<{t: number; night?: boolean}> = ({t, night}) => (
	<>
		<Bedroom night={night}>
			<Cast place="BEDROOM" t={t} />
		</Bedroom>
		<Post night={night} />
	</>
);
const SchoolScene: React.FC<{t: number; dof?: V3}> = ({t, dof}) => (
	<>
		<School>
			<Cast place="SCHOOL" t={t} />
		</School>
		<Post dof={dof} />
	</>
);

// ---------------------------------------------------------------- shots
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS;
/** a drifting camera: from pos a to pos b, looking at l (and optionally l2) */
const C = (a: V3, b: V3, l: V3, fov = 50, l2?: V3, fov2?: number): CamKey[] => [
	{pos: a, look: l, fov},
	{pos: b, look: l2 ?? l, fov: fov2 ?? fov},
];
const head = (p: V3, up = 1.6): V3 => [p[0], p[1] + up, p[2]];
const LH = head(LEO_LAWN);
const LY = head(LEO_YARD);
const LS = head(STEP_L, 1.05);
const LST = head(LEO_STAND);
const HH = head(HALE_SEAT, 1.15);
const SH = (at: string, cam: CamKey[], scene: (c: ShotCtx) => React.ReactNode, shake?: number): Shot => ({at, fade: 0, cam, scene, shake});
const St = (focus: V3, dof?: V3, hide?: string[]) => (c: ShotCtx) => <StreetScene t={g(c)} focus={focus} dof={dof} hide={hide} />;
const shots: Shot[] = [
	// --- day street: the rule
	{at: 0, cam: C([4.2, 1.4, 8.2], [4.75, 1.35, 7.85], LH, 50, [7.0, 1.7, 6.9]), scene: St(LEO_LAWN)},
	SH('n01@3', C([2.0, 3.6, 13.5], [2.3, 3.3, 12.3], [5.0, 0.9, 4.5], 54), St([4, 0, 4])),
	SH('n01@8', C([5.0, 1.6, 6.6], [5.15, 1.62, 6.65], [7.0, 1.85, 6.9], 52), St(LEO_LAWN, LH)),
	SH('n02', C([2.4, 1.6, -3.0], [2.6, 1.55, -2.0], [4.6, 1.5, 1.0], 48), St([4.5, 0, 0])),
	SH('n02@7', C([1.6, 1.3, 5.6], [1.9, 1.3, 5.1], [-4.6, 1.55, 3.5], 44, [-4.6, 1.6, 4.5]), St([-4, 0, 3])),
	SH('n02@13', C([0.5, 5.5, 16], [0.6, 6.5, 18.5], [3.0, 0.5, 0], 52), St([2, 0, 3])),
	SH('n03', C([6.6, 1.5, 3.2], [6.85, 1.48, 3.5], head(DAD_YARD, 1.5), 48), St(DAD_YARD)),
	SH('n03@6', C([6.3, 1.5, 9.4], [6.55, 1.48, 9.15], head(MOM_YARD, 1.5), 48), St(MOM_YARD)),
	SH('n03@11', C([4.5, 1.0, 7.8], [4.75, 1.0, 7.95], head(ZOE_LAWN, 1.1), 50), St(ZOE_LAWN)),
	SH('z01', C([4.9, 1.1, 8.2], [5.05, 1.1, 8.25], head(ZOE_LAWN, 1.15), 46, head(ZOE_LAWN, 1.2)), St(ZOE_LAWN, head(ZOE_LAWN, 1.2))),
	SH('n04', C([-2.0, 2.4, -2.5], [-2.6, 2.2, -2.0], [-8.6, 1.0, 0.6], 50), St([-8, 0, 0])),
	SH('n04@8', C([-6.6, 1.3, 2.0], [-6.85, 1.32, 1.8], HH, 48, [HH[0], HH[1] + 0.25, HH[2]]), St([-8.5, 0, 0.8], HH)),
	SH('h01', C([-6.4, 1.45, 0.3], [-6.6, 1.45, 0.45], HH, 46), St([-8.5, 0, 0.8])),
	SH('n05', C([4.6, 1.5, 7.9], [4.9, 1.48, 7.75], LH, 46), St(LEO_LAWN)),
	SH('n05@2', C([5.0, 1.6, 6.5], [5.15, 1.62, 6.55], [7.0, 1.85, 6.9], 52), St(LEO_LAWN, LH)),
	SH('n06', C([3.2, 1.6, -3.2], [3.2, 1.6, 0.2], [4.62, 1.3, -7.0], 50, [4.62, 1.3, -2.6]), St([4.6, 0, -4])),
	SH('n06@3', C([7.5, 3.2, -0.5], [7.3, 3.4, 0.0], [4.6, 0.9, -3.5], 50), St([4.6, 0, -3])),
	// --- doctor, school, parties, goodbyes
	SH('n07', C([0.4, 1.7, 3.0], [0.5, 1.65, 2.6], [0.6, 1.1, -0.9], 52), (c) => <BedroomScene t={g(c)} />),
	SH('n07@4', C([0, 1.8, 4.6], [0, 1.7, 4.0], [0, 1.2, 0], 56), (c) => <SchoolScene t={g(c)} />),
	SH('k01', C([-0.2, 1.45, 3.3], [-0.3, 1.45, 3.1], [-1.35, 1.4, 1.05], 46), (c) => <SchoolScene t={g(c)} dof={[-1.35, 1.5, 1.05]} />),
	SH('k01@3', C([0.9, 1.5, 3.2], [0.8, 1.48, 3.0], [0.2, 1.35, 0.4], 46), (c) => <SchoolScene t={g(c)} />),
	SH('n08', C([0, 1.9, 4.6], [0, 1.85, 4.0], [0, 1.0, -0.5], 54), (c) => <KitchenScene t={g(c)} />),
	SH('n08@6', C([0.2, 1.45, 1.6], [0.15, 1.45, 1.4], [0, 1.45, -0.95], 46), (c) => <KitchenScene t={g(c)} dof={[0, 1.55, -0.95]} />),
	SH('n08@12', C([0.4, 1.8, 3.6], [0.5, 1.75, 3.2], [0.9, 1.0, -0.6], 54), (c) => <BedroomScene t={g(c)} night />),
	SH('n09', C([-3.0, 1.8, 3.6], [-3.4, 1.7, 3.2], [-8.5, 1.0, 0.2], 50), St([-8.3, 0, 0.2])),
	SH('n09@12', C([-6.9, 1.35, 2.3], [-7.0, 1.35, 2.1], HH, 46), St([-8.5, 0, 0.6], HH, ['w0', 'w1', 'w2', 'w3'])),
	SH('h02', C([-6.5, 1.25, -1.4], [-6.6, 1.25, -1.3], [-8.4, 1.15, 0.1], 46, [-8.5, 1.2, 0.3]), St([-8.5, 0, 0.3])),
	SH('h02@5', C([-6.85, 1.2, 0.6], [-6.95, 1.2, 0.5], head(LEO_PORCH_SIT, 1.0), 44), St([-8.2, 0, -0.5], head(LEO_PORCH_SIT, 1.0))),
	// --- birthday
	SH('n10', C([0, 2.0, 4.6], [0, 1.9, 4.1], [-0.5, 1.1, -0.6], 54), (c) => <KitchenScene t={g(c)} />),
	SH('n10@5', C([-0.1, 1.5, 2.3], [-0.2, 1.5, 2.0], [-1.0, 1.2, -0.6], 48), (c) => <KitchenScene t={g(c)} />),
	SH('n10@10', C([0.75, 1.3, 1.1], [0.7, 1.28, 1.0], [0.05, 1.0, 0], 46), (c) => <KitchenScene t={g(c)} dof={[0, 1.0, 0]} />),
	SH('d01', C([-0.7, 1.55, 1.5], [-0.75, 1.55, 1.35], [1.3, 1.6, -0.25], 44), (c) => <KitchenScene t={g(c)} dof={[1.3, 1.7, -0.25]} />),
	SH('n11', C([0, 1.4, 1.35], [0, 1.4, 1.2], [0, 1.3, -0.8], 50), (c) => <KitchenScene t={g(c)} />),
	SH('n11@4', C([5.6, 1.6, 4.0], [5.9, 1.58, 4.3], [8.8, 1.3, 6.2], 52), St([8, 0, 6])),
	SH('n11@7', C([5.6, 1.6, 5.9], [5.75, 1.62, 5.95], [7.6, 1.85, 6.3], 52), St(LEO_YARD, LY)),
	SH('n11@10', C([6.0, 1.65, 6.75], [6.15, 1.65, 6.7], [7.6, 1.8, 6.3], 50), St(LEO_YARD, LY), 0.02),
	// --- the street reacts
	SH('n12', C([0.0, 7.5, 15], [0.4, 9.0, 17.5], [5.5, 0.6, 3.0], 54), St([4, 0, 4])),
	SH('n12@5', C([1.0, 0.6, 7.5], [0.9, 0.62, 6.8], [-1.7, 0.9, -4.0], 52, [-1.7, 0.9, -1.0]), St([-1.5, 0, 0])),
	SH('n12@14', C([0.4, 3.4, -13.5], [0.5, 3.1, -11.5], [0, 1.0, 6.0], 56), St([0, 0, -2])),
	SH('m01', C([6.2, 1.55, 8.9], [6.4, 1.52, 8.6], head([8.35, G, 6.95], 1.6), 48), St([8.4, 0, 6.9])),
	SH('n13', C([6.8, 1.3, 5.4], [6.9, 1.28, 5.55], [8.2, 1.0, 7.0], 50), St([8.4, 0, 6.9])),
	SH('n13@4', C([5.6, 1.6, 5.2], [5.8, 1.58, 5.35], [7.85, 1.5, 6.3], 48), St(LEO_YARD)),
	SH('n13@8', C([9.4, 3.6, 0.4], [9.3, 3.7, 0.9], [0, 1.0, 4.0], 52), St([5, 0, 4], undefined, ['dad'])),
	// --- waiting all day
	SH('n14', C([6.0, 1.6, 4.0], [6.3, 1.55, 4.3], [9.5, 0.9, 6.0], 52), St([9, 0, 6])),
	SH('n14@9', C([2.0, 4.5, 12], [2.1, 4.6, 12.3], [8.0, 0.8, 5.0], 52), St([7, 0, 5])),
	SH('n14@17', C([7.6, 1.25, 4.6], [7.75, 1.25, 4.75], LS, 46), St([9.5, 0, 5.5], LS)),
	// --- midnight
	SH('n15', C([6.6, 1.0, 4.2], [6.8, 1.05, 4.4], [9.5, 1.55, 5.45], 54), St([9.5, 0, 5.5], LS)),
	SH('n15@9', C([6.4, 1.5, 6.95], [6.55, 1.52, 6.9], [LST[0], LST[1] + 0.45, LST[2]], 50), St(LEO_STAND), 0.012),
	SH('n16', C([6.6, 0.85, 6.85], [6.75, 0.87, 6.8], [LST[0], LST[1] + 0.4, LST[2]], 60), St(LEO_STAND, LST)),
	SH('n16@6', C([6.85, 1.7, 6.8], [6.95, 1.72, 6.75], [LST[0], LST[1] + 0.5, LST[2]], 46), St(LEO_STAND, LST), 0.02),
	SH('m02', C([7.5, 1.35, 7.9], [7.6, 1.35, 7.85], [9.2, 1.3, 7.0], 50), St([8.8, 0, 6])),
	SH('n17', C([9.0, 2.4, 4.0], [9.0, 2.4, 4.0], HH, 34, HH, 26), St([0, 0, 2])),
	SH('n17@6', C([-6.6, 1.35, 1.7], [-6.8, 1.37, 1.55], [HH[0], HH[1] + 0.45, HH[2]], 48), St([-8.5, 0, 0.8], HH)),
	SH('n18', [{pos: [10.6, 1.7, 8.2], look: [8.55, 1.2, 6.4], fov: 54}, {pos: [10.6, 1.7, 8.2], look: [8.55, 1.2, 6.4], fov: 54, at: 'n18@1'}, {pos: [-5.2, 1.7, 3.0], look: [-7.8, 1.1, 0.6], fov: 54, at: 'n18@11'}], St([0, 0, 4])),
	SH('l01', C([-5.6, 1.5, -0.6], [-5.8, 1.5, -0.45], head(LEO_AT_HALE, 1.55), 46), St([-7.5, 0, 0.6])),
	SH('h03', C([-6.5, 1.35, 2.2], [-6.65, 1.35, 2.05], HH, 46), St([-8.5, 0, 0.8], HH)),
	SH('h03@8', C([-8.2, 2.2, -0.6], [-8.0, 2.2, -0.5], [9.5, 1.6, 6.0], 46, [9.5, 1.8, 6.0]), St([0, 0, 3])),
	SH('h04', C([-6.2, 1.15, -0.2], [-6.35, 1.15, -0.05], [-8.1, 1.0, 0.75], 48), St([-8, 0, 0.7])),
	SH('n19', C([-6.9, 1.4, 2.0], [-7.0, 1.42, 1.9], [HH[0], HH[1] + 0.4, HH[2]], 46, HH), St([-8.5, 0, 0.8], HH)),
	SH('n19@9', C([-4.6, 1.8, 3.2], [-4.9, 1.75, 2.9], [-8.3, 0.8, 0.6], 50), St([-8, 0, 0.8])),
	SH('n20', C([-6.3, 1.45, 2.0], [-6.4, 1.47, 1.9], [LEO_AT_HALE[0], 1.85, LEO_AT_HALE[2]], 52), St([-7.5, 0, 0.6], head(LEO_AT_HALE, 1.5))),
	SH('n20@9', C([-1.5, 3.8, 6.0], [-1.0, 4.6, 7.5], [-7.4, 0.8, 0.6], 52), St([-6, 0, 1])),
	// --- morning: the days to give
	SH('n21', C([4.3, 1.4, 8.4], [4.8, 1.38, 8.1], LH, 48, [7.0, 1.75, 6.9]), St(LEO_LAWN)),
	SH('n21@8', C([7.6, 1.7, 8.6], [7.5, 1.7, 8.4], [-8.7, 0.8, 0.9], 40, [-8.7, 0.8, 0.9], 30), St([0, 0, 4])),
	SH('n21@16', C([6.0, 1.4, 9.6], [5.4, 2.3, 11.2], [7.0, 1.4, 6.9], 50, [6.8, 1.1, 6.6]), St(LEO_LAWN)),
];

// ---------------------------------------------------------------- captions: small bold, lower third, key word yellow
const YELLOW = new Set(['town', 'number', 'head', 'zero', 'die', 'one', 'leo', 'forever', 'three', 'giving', 'thirteenth', 'wish', 'quiet', 'midnight', 'up', 'hale', 'ran', 'days', 'sixty', 'give', 'years', 'birthday', 'party', 'goodbye', 'asleep']);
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
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.07 * width, lineHeight: 1.1, WebkitTextStroke: `${0.011 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)'}}>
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

export const Town1: React.FC = () => (
	<InkFrame>
		<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces3">
			<AbsoluteFill style={{backgroundColor: '#cfe3f2'}}>
				<ShotStack shots={shots} tl={tl} real />
				<Captions />
				<Audio src={staticFile('town1/mix.wav')} />
			</AbsoluteFill>
		</RbxLoader>
	</InkFrame>
);
