/**
 * "Everyone Has a Number" (2 min). Blocky avatars wearing the user's picture faces (face pack),
 * drawn in the ink world. Each feeling = one face picture per character (faces.json); faces swap on
 * the words, laughs and whispers animate by swapping two pictures. Wide shots keep the whole set visible.
 */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, IBox, ICyl, INK, IRBox, ISphere, ITube, V3} from '../../engine/ink/Ink';
import {InkFrame} from '../../engine/ink/InkCaption';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import {Avatar, AvatarP, AvLook, FACE_SETS, FACE_TEX} from '../inkstory/Avatar';
import {chartTex, Decal, Graveyard, lockerTex, Lights, posterTex, Room, Street, Tod, WallClock} from '../inkstory/InkStory';
import TJ from '../../../public/numbers/timings.json';
import FACESETS from './faces.json';
import FACEFILES from './facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
export const NUMBERS_FRAMES = Math.ceil((TT.duration + 1.6) * FPS);
const S = (a: string) => tl.seconds(a);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US');
const within = (t: number, a: string, b?: string) => t >= S(a) && (b === undefined || t < S(b));

// ---------------------------------------------------------------- face pictures: preload all of them once
FACE_SETS.sets = FACESETS as Record<string, Record<string, string>>;
FACE_SETS.files = FACEFILES as Record<string, {slug: string; aspect: number}>;
const FaceBank: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [handle] = useState(() => delayRender('Loading face pictures', {timeoutInMilliseconds: 120000}));
	const [ready, setReady] = useState(FACE_TEX.size > 0);
	useEffect(() => {
		const loader = new THREE.TextureLoader();
		const names = Object.keys(FACE_SETS.files);
		Promise.all(
			names.map(
				(n) =>
					new Promise<void>((res) => {
						if (FACE_TEX.has(n)) return res();
						loader.load(staticFile(`numbers/faces/${FACE_SETS.files[n].slug}.png`), (t) => {
							t.colorSpace = THREE.SRGBColorSpace;
							t.anisotropy = 8;
							FACE_TEX.set(n, t);
							res();
						}, undefined, () => res());
					}),
			),
		).then(() => {
			setReady(true);
			continueRender(handle);
		});
	}, [handle]);
	return ready ? <>{children}</> : null;
};

// ---------------------------------------------------------------- cast
const LEO: AvLook = {skin: '#f6d3b3', top: '#3fa070', topStyle: 'hoodie', pants: '#3d5a8a', jeans: true, shoes: '#2e2a28', sole: '#f4f2ec', hair: 'fluffy', hairCol: '#3a2618', fs: 'leo'};
const MOM: AvLook = {skin: '#f6d3b3', top: '#e8789e', topStyle: 'cardigan', inner: '#fbf3e6', pants: '#3f4450', shoes: '#7a4a30', sole: '#5a3a24', hair: 'long', hairCol: '#7a4428', fs: 'mom'};
const DAD: AvLook = {skin: '#f6d3b3', top: '#5a86c6', topStyle: 'shirt', pants: '#8a7a5e', shoes: '#4a3020', sole: '#2e2a28', hair: 'short', hairCol: '#3a2818', fs: 'dad'};
const HALE: AvLook = {skin: '#eec9a3', top: '#9a7f5a', topStyle: 'cardigan', inner: '#e8e2d2', pants: '#5e5850', shoes: '#3a2a20', sole: '#2e2a28', hair: 'bald', hairCol: '#e6e6e6', fs: 'hale'};
const DOC: AvLook = {skin: '#c99468', top: '#f7f7f4', topStyle: 'coat', inner: '#7aa6d0', pants: '#4a5566', shoes: '#2a2a2a', sole: '#2e2a28', hair: 'short', hairCol: '#1a1a1a', fs: 'doc'};
const CROWD: AvLook[] = [
	{skin: '#c99468', top: '#eeeeea', topStyle: 'tee', pants: '#2e2e2e', jeans: false, shoes: '#d24a3a', sole: '#f4f2ec', hair: 'cap', hairCol: '#1a1a1a', hatCol: '#c84a3a', fs: 'crowdA'},
	{skin: '#f6d3b3', top: '#4a78d0', topStyle: 'jacket', inner: '#f4f2ec', pants: '#d9cfb8', shoes: '#6a4430', sole: '#3a2a20', hair: 'short', hairCol: '#e0c060', fs: 'crowdB'},
	{skin: '#8f5e3e', top: '#f2b844', topStyle: 'hoodie', pants: '#3a4a6a', jeans: true, shoes: '#f4f2ec', sole: '#f4f2ec', hair: 'curly', hairCol: '#1a1a1a', fs: 'crowdC'},
	{skin: '#f6d3b3', top: '#8e6ad0', topStyle: 'cardigan', inner: '#f4f2ec', pants: '#2e2e3a', shoes: '#2e2a28', sole: '#f4f2ec', hair: 'bun', hairCol: '#2a1a12', fs: 'crowdE'},
	{skin: '#eec9a3', top: '#86ad62', topStyle: 'shirt', pants: '#4a3a2a', shoes: '#3a2a20', sole: '#2e2a28', hair: 'fluffy', hairCol: '#a0582a', fs: 'crowdD'},
	{skin: '#c99468', top: '#cf5a48', topStyle: 'hoodie', pants: '#34466b', jeans: true, shoes: '#2e2a28', sole: '#f4f2ec', hair: 'ponytail', hairCol: '#1a1a1a', hatCol: '#f2c040', fs: 'crowdE'},
	{skin: '#8f5e3e', top: '#f7f7f4', topStyle: 'jacket', inner: '#2e2e2e', pants: '#5a6a7a', shoes: '#2a2a2a', sole: '#f4f2ec', hair: 'short', hairCol: '#1a1a1a', fs: 'crowdF'},
	{skin: '#f6d3b3', top: '#2e8a9a', topStyle: 'tee', pants: '#2e2e2e', shoes: '#f4f2ec', sole: '#f4f2ec', hair: 'long', hairCol: '#e0b050', fs: 'crowdB'},
];
const KIDS: AvLook[] = [
	{...CROWD[5], fs: 'kidA'},
	{...CROWD[2], fs: 'kidB'},
	{...CROWD[0], fs: 'kidC'},
	{...CROWD[3], fs: 'kidD'},
];
const P: React.FC<AvatarP> = (p) => <Avatar {...p} />;

// ---------------------------------------------------------------- places on the street
const PORCH_Y = 0.3;
const LEO_DOOR: V3 = [9.7, PORCH_Y, 0];
const LEO_PORCH: V3 = [8.3, PORCH_Y, 0];
const LEO_SIT: V3 = [8.05, PORCH_Y, -0.5];
const DAD_P: V3 = [9.0, PORCH_Y, -1.3];
const MOM_P: V3 = [9.0, PORCH_Y, 1.3];
const HALE_P: V3 = [-8.4, PORCH_Y, 0.6];
const LEO_YAW = -Math.PI / 2 + 0.2;
const MOM_YAW = -Math.PI / 2 - 0.3;
const DAD_YAW = -Math.PI / 2 + 0.3;
const HALE_YAW = Math.PI / 2 - 0.1;
const TABLE: V3 = [6.4, 0, 0];
const BENCH: V3 = [-6.45, 0, 8];

// people walking on the sidewalks (day), they stop and stare when the number hits zero
interface Walker {
	look: AvLook;
	x: number;
	z0: number;
	dir: number;
	v: number;
	seed: number;
	num: number;
}
const WALKERS: Walker[] = Array.from({length: 24}, (_, i) => {
	const side = i % 2 ? 1 : -1;
	const dir = hash(i * 9.1) > 0.5 ? 1 : -1;
	const x = side * (dir > 0 ? 4.05 + hash(i * 4.4) * 0.3 : 4.95 + hash(i * 4.4) * 0.3);
	return {look: CROWD[i % CROWD.length], x, z0: -46 + hash(i * 2.7) * 66, dir, v: 1.05 + hash(i * 1.9) * 0.3, seed: i + 10, num: 2000 + Math.floor(hash(i * 6.6) * 28000)};
});
const walkerState = (w: Walker, t: number) => {
	const ts = S('b18') - 0.1;
	const tw = t < ts ? t : ts + 0.25 * (1 - Math.exp(-(t - ts) / 0.25));
	const z = w.z0 + w.dir * w.v * tw;
	const stopK = ease(k01(t, ts, ts + 0.5));
	const toLeo = Math.atan2(LEO_PORCH[0] - w.x, LEO_PORCH[2] - z);
	const walkYaw = w.dir > 0 ? 0 : Math.PI;
	let dy = toLeo - walkYaw;
	while (dy > Math.PI) dy -= 2 * Math.PI;
	while (dy < -Math.PI) dy += 2 * Math.PI;
	return {pos: [w.x, 0.16, z] as V3, yaw: walkYaw + dy * stopK, phase: tw * w.v * 5.2, amp: 1 - stopK, stopped: stopK > 0.3};
};
// neighbours who come out of their houses (from the front door down to the lawn)
const NEIGHBORS: {look: AvLook; from: V3; to: V3; yaw: number; num: string}[] = [
	{look: CROWD[1], from: [9.7, PORCH_Y, 8], to: [6.9, 0, 8.3], yaw: -Math.PI / 2, num: '22,904'},
	{look: CROWD[3], from: [9.7, PORCH_Y, 19], to: [7.0, 0, 18.6], yaw: -Math.PI / 2, num: '9,317'},
	{look: CROWD[4], from: [-9.7, PORCH_Y, -7], to: [-6.9, 0, -6.6], yaw: Math.PI / 2, num: '17,050'},
	{look: CROWD[6], from: [-9.7, PORCH_Y, 15], to: [-7.0, 0, 14.6], yaw: Math.PI / 2, num: '5,288'},
];

// ---------------------------------------------------------------- the story's numbers
const RED = '#ff4a3a';
const leoNum = (t: number) => {
	const t0 = S('b28@4');
	const t1 = S('b32@7');
	if (t < S('b17@4')) return {s: '1', col: '#ffffff', glow: 0};
	if (t < S('b26@2')) return {s: '0', col: RED, glow: t > S('b25') ? 0.75 : 0.45};
	if (t < S('b27')) return {s: '1', col: RED, glow: 0.9};
	if (t < S('b27@3')) return {s: String(t < S('b27@1') ? 1 : t < S('b27@2') ? 2 : 3), col: RED, glow: 0.9};
	if (t < S('b28')) return {s: String(4 + Math.floor((t - S('b27@3')) / 0.18)), col: RED, glow: 0.9};
	if (t < S('b28@1')) return {s: '10', col: RED, glow: 1};
	if (t < S('b28@3')) return {s: '50', col: RED, glow: 1};
	if (t < t0) return {s: '100', col: RED, glow: 1};
	if (t < t1) return {s: fmt(Math.min(3649, 100 * Math.exp(Math.log(36.5) * ((t - t0) / (t1 - t0))))), col: RED, glow: 1};
	return {s: '3,650', col: '#ffffff', glow: 0.8};
};
const haleNum = (t: number) => {
	if (t < S('b31@5')) return {s: '3', col: '#ffffff', glow: 0};
	if (t < S('b31@6')) return {s: '2', col: '#ffffff', glow: 0};
	if (t < S('b31@7')) return {s: '1', col: RED, glow: 0.3};
	return {s: '0', col: RED, glow: 0.7};
};
const todAt = (t: number): Tod => (t < S('b24') ? 'day' : t < S('b25') ? 'evening' : 'night');
const clockAt = (t: number) => (t < S('b24') ? 250 + (t - S('b23')) * 3 : t < S('b25') ? 430 : Math.min(60, 59 + k01(t, S('b25'), S('b25@3'))));

// ---------------------------------------------------------------- props
const Cake: React.FC<{p: V3; t: number; lit: number; out: number}> = ({p, t, lit, out}) => (
	<group position={p}>
		<ICyl p={[0, 0.08, 0]} rt={0.24} h={0.16} c="#7a4a2a" />
		<ICyl p={[0, 0.2, 0]} rt={0.24} h={0.08} c="#f6efe4" />
		<ICyl p={[0, 0.3, 0]} rt={0.17} h={0.12} c="#7a4a2a" />
		<ICyl p={[0, 0.37, 0]} rt={0.17} h={0.03} c="#f6efe4" />
		{Array.from({length: 13}, (_, i) => {
			const a = (i / 13) * Math.PI * 2;
			const flame = i < lit && out < 0.5;
			return (
				<group key={i} position={[Math.sin(a) * 0.12, 0.44, Math.cos(a) * 0.12]}>
					<ICyl rt={0.009} h={0.1} c={['#4aa0e0', '#f2c040', '#e05a7a'][i % 3]} edges={false} />
					{flame && <ISphere p={[0, 0.07, 0]} sc={[1, 1.7, 1]} rad={0.017 + Math.sin(t * 22 + i) * 0.002} c="#ffcf4a" emissive="#ffb020" ei={1} paint={false} ol={0} />}
					{out > 0 && out < 1 && <ISphere p={[Math.sin(t * 3 + i) * 0.02, 0.1 + out * 0.35, 0]} rad={0.025 + out * 0.04} c="#d8d8d8" opacity={1 - out} paint={false} ol={0} edges={false} />}
				</group>
			);
		})}
	</group>
);
const Table: React.FC<{p: V3; s?: [number, number]; c?: string}> = ({p, s = [0.7, 1.2], c = '#f4f1ea'}) => (
	<group position={p}>
		<IBox p={[0, 0.74, 0]} s={[s[0], 0.05, s[1]]} c={c} />
		{[-1, 1].map((a) => [-1, 1].map((b) => <IBox key={`${a}${b}`} p={[a * (s[0] / 2 - 0.05), 0.36, b * (s[1] / 2 - 0.06)]} s={[0.05, 0.72, 0.05]} c="#b08a5a" />))}
	</group>
);
const Balloons: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		{[
			[-0.3, -0.5, '#e05a5a'],
			[0.25, -0.55, '#4a8ae0'],
			[-0.2, 0.55, '#f2c040'],
		].map(([bx, bz, c], i) => {
			const top: V3 = [(bx as number) * 1.5 + Math.sin(t * 1.3 + i) * 0.05, 2.2 + i * 0.12, (bz as number) * 1.3];
			return (
				<group key={i}>
					<ITube pts={[[bx as number, 0.77, bz as number], [((bx as number) + top[0]) / 2, 1.5, ((bz as number) + top[2]) / 2], [top[0], top[1] - 0.26, top[2]]]} rad={0.004} c={INK} />
					<ISphere p={top} sc={[1, 1.2, 1]} rad={0.22} c={c as string} />
				</group>
			);
		})}
	</group>
);
const bannerTex2 = (s: string) => {
	const cv = document.createElement('canvas');
	cv.width = 512;
	cv.height = 128;
	const c = cv.getContext('2d')!;
	const cols = ['#e05a5a', '#f2c040', '#4a8ae0', '#5ab870'];
	c.fillStyle = '#fbf6ea';
	c.fillRect(0, 0, 512, 128);
	c.strokeStyle = INK;
	c.lineWidth = 6;
	c.strokeRect(3, 3, 506, 122);
	c.font = '900 70px Montserrat';
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	let x = 256 - c.measureText(s).width / 2;
	for (let i = 0; i < s.length; i++) {
		const w = c.measureText(s[i]).width;
		c.fillStyle = cols[i % 4];
		c.fillText(s[i], x + w / 2, 68);
		c.lineWidth = 3;
		c.strokeText(s[i], x + w / 2, 68);
		x += w;
	}
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
const BANNERS = new Map<string, THREE.Texture>();
const banner = (s: string) => {
	if (!BANNERS.has(s)) BANNERS.set(s, bannerTex2(s));
	return BANNERS.get(s)!;
};
const Car: React.FC<{t: number}> = ({t}) => {
	const ts = S('b19@2');
	const zStop = -2.5;
	if (t < S('b19') - 0.2 || t > S('b22')) return null;
	const z = t < ts - 1 ? zStop - 6 - 12 * (ts - 1 - t) : t < ts ? zStop - 6 * (1 - (t - (ts - 1))) ** 2 : zStop;
	const pitch = t > ts - 0.15 && t < ts + 0.4 ? Math.sin(((t - ts + 0.15) / 0.55) * Math.PI) * 0.05 : 0;
	const wheelA = -(z - zStop) / 0.36;
	return (
		<group position={[-1.7, 0, z]} rotation={[pitch, 0, 0]}>
			<IRBox p={[0, 0.62, 0]} s={[1.85, 0.62, 4.2]} rad={0.12} c="#d8554a" />
			<IRBox p={[0, 1.18, -0.2]} s={[1.65, 0.55, 2.2]} rad={0.12} c="#f2efe8" />
			<IBox p={[0, 1.18, 0.92]} r={[-0.5, 0, 0]} s={[1.5, 0.5, 0.04]} c="#5f7f9c" />
			{[-1, 1].map((sd) => (
				<IBox key={sd} p={[sd * 0.83, 1.2, -0.2]} s={[0.02, 0.4, 1.9]} c="#5f7f9c" />
			))}
			{[-1, 1].map((a) =>
				[-1, 1].map((b) => (
					<group key={`${a}${b}`} position={[a * 0.9, 0.36, b * 1.35]} rotation={[wheelA, 0, Math.PI / 2]}>
						<ICyl rt={0.36} h={0.26} c="#2e2a28" />
						<ICyl rt={0.18} h={0.28} c="#cfcfcf" edges={false} />
					</group>
				)),
			)}
		</group>
	);
};
const Mug: React.FC<{t: number}> = ({t}) => {
	const td = S('b20@2');
	const hand: V3 = [MOM_P[0] - 0.72, MOM_P[1] + 1.12, MOM_P[2] + 0.35];
	if (t < td) return <ICyl p={hand} rt={0.07} h={0.15} c="#f4f1ea" />;
	const k = Math.min(1, (t - td) / 0.38);
	const y = lerp(hand[1], PORCH_Y + 0.07, k * k);
	const spill = k >= 1 ? Math.min(1, (t - td - 0.38) / 0.4) : 0;
	return (
		<group>
			<ICyl p={[hand[0], y, hand[2]]} r={[k >= 1 ? Math.PI / 2 : k * 2, 0, 0.3]} rt={0.07} h={0.15} c="#f4f1ea" />
			{spill > 0 && <ICyl p={[hand[0] - 0.15, PORCH_Y + 0.005, hand[2] + 0.1]} rt={0.1 + spill * 0.28} h={0.01} c="#7a4a2a" edges={false} />}
		</group>
	);
};
const BenchProp: React.FC = () => (
	<group position={BENCH}>
		<IBox p={[0, 0.42, 0]} s={[0.5, 0.06, 1.7]} c="#9a6a3a" />
		<IBox p={[-0.24, 0.72, 0]} s={[0.06, 0.5, 1.7]} c="#9a6a3a" />
		{[-0.7, 0.7].map((z) => (
			<IBox key={z} p={[0, 0.2, z]} s={[0.44, 0.4, 0.06]} c="#3a3330" />
		))}
	</group>
);

// ---------------------------------------------------------------- the street at time t
const World: React.FC<{t: number; focus: V3; area?: number; crowdNums?: boolean}> = ({t, focus, area = 9, crowdNums = true}) => {
	const tod = todAt(t);
	const day = t < S('b22');
	const party = within(t, 'b11', 'b12');
	const ln = leoNum(t);
	const hn = haleNum(t);
	const night = t >= S('b25');
	// ---- Leo
	let leo: AvatarP = {look: LEO, pos: LEO_PORCH, yaw: LEO_YAW, t, seed: 1, face: t < S('b7') ? 'smile' : 'worried'};
	if (within(t, 'b8', 'b8b')) {
		const k = k01(t, S('b8'), S('b8b'));
		leo = {...leo, pos: [4.55, 0.16, lerp(-15, -9.5, k)], yaw: 0, walk: k * 26, walkAmp: 1, face: 'sad'};
	}
	if (within(t, 'b8b', 'b9')) leo = {...leo, pos: [8.75, PORCH_Y, 0], yaw: -Math.PI / 2, face: 'sad'};
	if (party) leo = {...leo, pos: [TABLE[0] + 0.62, 0, 0], yaw: -Math.PI / 2, face: t < S('b11@9') ? 'smile' : 'worried', partyHat: '#4a8ae0'};
	if (t >= S('b16@5')) {
		const k = ease(k01(t, S('b16@5'), S('b17@1')));
		leo = {...leo, pos: lerp3(LEO_DOOR, LEO_PORCH, k), yaw: LEO_YAW, walk: k * 9, walkAmp: k < 1 ? 1 : 0, face: t < S('b17@4') ? 'smile' : t < S('b20@5') ? 'shock' : 'scared', partyHat: undefined};
	}
	if (t >= S('b22')) {
		const f = t < S('b23@4') ? 'worried' : t < S('b25@4') ? 'sad' : t < S('b26@2') ? 'worried' : t < S('b27') ? 'shock' : t < S('b28') ? 'scared' : t < S('b29') ? 'shock' : t < S('b30') ? 'scared' : t < S('b32') ? 'shock' : t < S('b34') ? 'stare' : 'creepy';
		leo = {...leo, pos: LEO_SIT, yaw: -Math.PI / 2, sit: true, walkAmp: 0, face: f, headYaw: within(t, 'b30', 'b32') ? 0.35 : 0};
	}
	// ---- Mom + Dad
	let mom: AvatarP = {look: MOM, pos: MOM_P, yaw: MOM_YAW, t, seed: 2, face: 'smile'};
	let dad: AvatarP = {look: DAD, pos: DAD_P, yaw: DAD_YAW, t, seed: 3, face: 'smile'};
	let showParents = !within(t, 'b8', 'b8b') && !within(t, 'b25', 'b29');
	if (within(t, 'b8b', 'b9')) {
		mom = {...mom, pos: [8.15, PORCH_Y, 0.05], yaw: Math.PI / 2, face: 'cry', arms: 'hands'};
		dad = {...dad, pos: [8.95, PORCH_Y, -0.75], yaw: -Math.PI / 2 - 0.6, face: 'sad', arms: 'hands'};
	}
	if (party) {
		mom = {...mom, pos: [TABLE[0] + 0.3, 0, 1.0], yaw: -Math.PI / 2 - 0.9, face: 'happy', partyHat: '#e05a5a', arms: t < S('b11@9') ? 'up' : 'down'};
		dad = {...dad, pos: [TABLE[0] + 0.3, 0, -1.0], yaw: -Math.PI / 2 + 0.9, face: 'laugh', partyHat: '#5ab870', arms: t < S('b11@9') ? 'up' : 'down'};
	}
	if (t >= S('b16@5')) {
		mom = {...mom, face: t < S('b17@4') ? 'smile' : t < S('b20@3') ? 'shock' : 'cry', arms: t < S('b20@2') ? 'mug' : t < S('b20@2') + 0.5 ? 'down' : 'face'};
		dad = {...dad, face: t < S('b17@4') ? 'smile' : 'shock', arms: t > S('b17@4') ? 'hands' : 'down'};
		if (t >= S('b20@5')) dad = {...dad, pos: [8.85, PORCH_Y, 0.05], yaw: LEO_YAW, face: 'cry', arms: 'hands'};
	}
	if (t >= S('b22')) {
		mom = {...mom, pos: [LEO_SIT[0], PORCH_Y, 0.95], yaw: -Math.PI / 2, sit: true, face: 'sad', arms: 'down'};
		dad = {...dad, pos: [9.2, PORCH_Y, -0.8], yaw: -Math.PI / 2 - 2.2, face: 'worried', arms: t > S('b23@8') ? 'hold' : 'down'};
	}
	if (t >= S('b29')) {
		const k = ease(k01(t, S('b29'), S('b29@4')));
		mom = {...mom, sit: false, pos: lerp3([9.7, PORCH_Y, 0.6], [7.35, 0.15, 0.3], k), yaw: k < 1 ? -Math.PI / 2 : 2.36, walk: k * 12, walkAmp: k < 1 ? 1 : 0, face: 'scared', arms: t > S('b29b') ? 'hands' : 'down'};
		if (t >= S('b30')) mom = {...mom, pos: [8.75, PORCH_Y, 0.75], yaw: -Math.PI / 2 - 0.2, walkAmp: 0, arms: 'face', face: t > S('b31@7') ? 'cry' : 'shock'};
		const shake = t > S('b29b@4') ? Math.sin(t * 40) * 0.015 : 0;
		dad = {...dad, pos: lerp3([9.7, PORCH_Y, -0.4], [8.9, PORCH_Y, -1.3 + shake], k), yaw: k < 1 ? -Math.PI / 2 : -Math.PI / 2 - 0.5, walk: k * 10, walkAmp: k < 1 ? 1 : 0, face: t > S('b30') ? 'shock' : 'scared', arms: t > S('b29b@4') ? 'face' : 'down'};
		showParents = true;
	}
	// ---- Mr. Hale
	const fall = ease(k01(t, S('b31@7') + 0.15, S('b31@7') + 0.6));
	const hale: AvatarP = {
		look: HALE,
		pos: fall > 0 ? lerp3(HALE_P, [HALE_P[0] + 0.55, PORCH_Y, HALE_P[2]], fall) : HALE_P,
		yaw: HALE_YAW,
		t,
		seed: 4,
		face: t < S('b17@4') ? 'neutral' : t < S('b21') ? 'shock' : t < S('b21@9') ? 'stare' : t < S('b22') ? 'whisper' : t < S('b30') ? 'worried' : t < S('b31@5') ? 'scream' : t < S('b31@7') ? 'scared' : 'dead',
		talking: within(t, 'b21@9', 'b22'),
		arms: within(t, 'b30', 'b31@7') ? 'face' : 'down',
		fall: fall > 0 ? fall : undefined,
		num: hn.s,
		numCol: hn.col,
		numGlow: hn.glow,
	};
	// ---- neighbours (out on their lawns from "Neighbors came out" on, again at night)
	const nk = ease(k01(t, S('b19@9'), S('b19@9') + 1.6));
	const showN = (t >= S('b19@9') && t < S('b22')) || t >= S('b29');
	return (
		<>
			<Lights tod={tod} focus={focus} area={area} />
			<Street tod={tod} t={t} clock={clockAt(t)} extra={<BenchProp />} />
			{day &&
				WALKERS.map((w, i) => {
					const s = walkerState(w, t);
					if (Math.hypot(s.pos[0] - focus[0], s.pos[2] - focus[2]) > 45) return null;
					if (within(t, 'b8', 'b8b') && Math.hypot(s.pos[0] - leo.pos[0], s.pos[2] - leo.pos[2]) < 2.2) return null;
					const look = within(t, 'b8', 'b8b') && Math.abs(s.pos[2] - leo.pos[2]) < 6 && Math.sign(s.pos[0]) > 0;
					return <P key={i} look={w.look} pos={s.pos} yaw={s.yaw} walk={s.phase} walkAmp={s.amp} face={s.stopped ? (i % 3 ? 'shock' : 'worried') : look ? 'worried' : i % 2 ? 'smile' : 'neutral'} headYaw={look ? (w.dir > 0 ? 0.6 : -0.6) : 0} t={t} seed={w.seed} num={crowdNums ? fmt(w.num) : undefined} />;
				})}
			{day && <P look={CROWD[1]} pos={[BENCH[0], 0.45, BENCH[2]]} yaw={Math.PI / 2} sit t={t} seed={7} face="worried" num="4" />}
			{within(t, 'b4b', 'b5') && (
				<>
					<P look={KIDS[2]} pos={[-6.4, 0.01, 3.6]} yaw={Math.PI / 2 - 0.4} size={0.72} t={t} seed={30} face="laugh" arms="point" num="25,610" />
					<P look={KIDS[3]} pos={[-6.6, 0.01, 2.6]} yaw={Math.PI / 2 - 0.2} size={0.7} t={t} seed={31} face="neutral" num="24,980" />
				</>
			)}
			{showN &&
				NEIGHBORS.map((n, i) => {
					const k = t >= S('b29') ? 1 : nk;
					const pos = lerp3(n.from, n.to, k);
					const yToLeo = Math.atan2(LEO_PORCH[0] - pos[0], LEO_PORCH[2] - pos[2]);
					return <P key={'n' + i} look={n.look} pos={[pos[0], k > 0.75 ? 0 : n.from[1], pos[2]]} yaw={k < 1 ? n.yaw : yToLeo} walk={k * 10} walkAmp={k < 1 ? 1 : 0} t={t} seed={40 + i} face={t > S('b31@7') ? 'shock' : 'worried'} num={n.num} />;
				})}
			{party && (
				<>
					<Table p={TABLE} />
					<Cake p={[TABLE[0], 0.765, 0]} t={t} lit={3} out={0} />
					<Balloons p={TABLE} t={t} />
					<Decal p={[7.93, 3.15, 0]} r={[0, -Math.PI / 2, 0]} s={[1.9, 0.48]} t={banner('ANOTHER DAY!')} />
				</>
			)}
			<Car t={t} />
			{within(t, 'b16@5', 'b22') && <Mug t={t} />}
			<P {...leo} num={ln.s} numCol={ln.col} numGlow={ln.glow} />
			{showParents && <P {...mom} num="16,204" />}
			{showParents && <P {...dad} num="12,410" />}
			<P {...hale} />
		</>
	);
};

// ---------------------------------------------------------------- other places
const BED_TOP = 0.55;
const calendarTex = () => {
	const cv = document.createElement('canvas');
	cv.width = 256;
	cv.height = 300;
	const c = cv.getContext('2d')!;
	c.fillStyle = '#fbf8ef';
	c.fillRect(0, 0, 256, 300);
	c.fillStyle = '#d24a3a';
	c.fillRect(0, 0, 256, 60);
	c.fillStyle = '#ffffff';
	c.font = '900 40px Montserrat';
	c.textAlign = 'center';
	c.fillText('DAY 4,745', 128, 44);
	c.strokeStyle = INK;
	c.lineWidth = 3;
	for (let r = 0; r < 5; r++)
		for (let k = 0; k < 7; k++) {
			const x = 12 + k * 33;
			const y = 72 + r * 44;
			c.strokeRect(x, y, 30, 40);
			c.strokeStyle = '#c0392b';
			c.beginPath();
			c.moveTo(x + 5, y + 6);
			c.lineTo(x + 25, y + 34);
			c.moveTo(x + 25, y + 6);
			c.lineTo(x + 5, y + 34);
			c.stroke();
			c.strokeStyle = INK;
		}
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
let CAL: THREE.Texture | null = null;
const Bedroom: React.FC<{t: number; tod: Tod; mode: 'sitting' | 'bye'}> = ({t, tod, mode}) => {
	if (!CAL) CAL = calendarTex();
	return (
		<Room tod={tod} wall={tod === 'night' ? '#8fa0c8' : '#b8d4e8'} floor="#c9a77c" focus={[0, 1, -1]} win>
			<IBox p={[0.3, 0.2, -1.35]} s={[2.2, 0.4, 1.15]} c="#8a6236" />
			<IBox p={[0.3, 0.47, -1.35]} s={[2.1, 0.16, 1.08]} c="#f4f1ea" />
			<IBox p={[-0.85, 0.65, -1.35]} s={[0.1, 1.3, 1.15]} c="#8a6236" />
			<IRBox p={[-0.55, BED_TOP + 0.08, -1.35]} s={[0.4, 0.14, 0.75]} rad={0.06} c="#ffffff" />
			<IRBox p={[0.55, BED_TOP + 0.06, -1.35]} s={[1.7, 0.1, 1.12]} rad={0.04} c="#4a7ac0" />
			<P look={LEO} pos={[0.1, BED_TOP + 0.1, -1.1]} yaw={0} sit t={t} seed={1} face={mode === 'bye' ? 'sad' : 'worried'} arms={mode === 'bye' ? 'wave' : 'down'} headYaw={mode === 'bye' ? 0.6 : 0} num="1" />
			<IBox p={[-1.45, 0.3, -1.7]} s={[0.5, 0.6, 0.45]} c="#a07a4a" />
			<ICyl p={[-1.45, 0.7, -1.7]} rt={0.05} h={0.2} c="#e0c060" />
			<ICyl p={[-1.45, 0.88, -1.7]} rt={0.1} rb={0.16} h={0.18} c={tod === 'night' ? '#ffe7a8' : '#f4f1ea'} emissive={tod === 'night' ? '#ffd37a' : undefined} ei={tod === 'night' ? 0.8 : 0} />
			<Decal p={[-1.55, 1.75, -2.19]} s={[0.6, 0.8]} t={posterTex()} />
			<Decal p={[2.0, 1.6, -2.19]} s={[0.62, 0.72]} t={CAL} />
			{mode === 'bye' && (
				<>
					<IBox p={[2.48, 1.1, 0.2]} s={[0.06, 2.2, 1.0]} c="#f4f2ec" />
					<P look={MOM} pos={[1.9, 0, -0.1]} yaw={-Math.PI / 2 - 0.5} t={t} seed={2} face="sad" arms="wave" num="16,204" />
					<P look={DAD} pos={[2.0, 0, 0.9]} yaw={-Math.PI / 2 - 0.6} t={t + 0.4} seed={3} face="sad" num="12,410" />
				</>
			)}
		</Room>
	);
};
const monitorTex = () => {
	const cv = document.createElement('canvas');
	cv.width = 256;
	cv.height = 160;
	const c = cv.getContext('2d')!;
	c.fillStyle = '#12261e';
	c.fillRect(0, 0, 256, 160);
	c.strokeStyle = '#5aff9a';
	c.lineWidth = 4;
	c.beginPath();
	for (let x = 0; x <= 256; x += 4) {
		const k = x % 64;
		const y = 90 - (k > 26 && k < 34 ? (k < 30 ? (k - 26) * 14 : (34 - k) * 14) : 0);
		if (x) c.lineTo(x, y);
		else c.moveTo(x, y);
	}
	c.stroke();
	c.fillStyle = '#5aff9a';
	c.font = '900 34px Montserrat';
	c.fillText('DAYS: 1', 12, 145);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
let MON: THREE.Texture | null = null;
const Clinic: React.FC<{t: number}> = ({t}) => {
	if (!MON) MON = monitorTex();
	return (
		<Room tod="day" wall="#cfe6da" floor="#d9d6cc" focus={[0, 1, -1]} win={false}>
			<IBox p={[-0.3, 0.35, -1.1]} s={[1.9, 0.7, 0.8]} c="#b8c4cc" />
			<IRBox p={[-0.3, 0.76, -1.1]} s={[1.9, 0.12, 0.8]} rad={0.05} c="#e8eef2" />
			<P look={LEO} pos={[-0.3, 0.82, -1.0]} yaw={0} sit t={t} seed={1} face="worried" num="1" />
			<P look={DOC} pos={[1.05, 0, -0.45]} yaw={-0.9} t={t} seed={6} face={t < S('b9@6') ? 'neutral' : 'confused'} arms="hold" headYaw={t < S('b9@6') ? 0 : 0.25} num="21,330" />
			<Decal p={[1.3, 1.7, -2.19]} s={[0.55, 0.82]} t={chartTex()} />
			<IBox p={[-1.85, 1.2, -2.0]} s={[0.7, 0.5, 0.3]} c="#d8dde0" />
			<Decal p={[-1.85, 1.2, -1.845]} s={[0.6, 0.4]} t={MON} basic />
			<ICyl p={[-1.85, 0.48, -2.0]} rt={0.04} h={0.95} c="#9aa4ad" edges={false} />
			<IBox p={[-1.85, 0.02, -2.0]} s={[0.5, 0.04, 0.5]} c="#9aa4ad" />
		</Room>
	);
};
const School: React.FC<{t: number}> = ({t}) => {
	const kids: [AvLook, V3, number, 'point' | 'hip' | 'hold'][] = [
		[KIDS[0], [-1.4, 0, 0.5], 1.0, 'point'],
		[KIDS[1], [1.4, 0, 0.6], -1.0, 'hold'],
		[KIDS[2], [-1.0, 0, -0.75], 0.7, 'hip'],
		[KIDS[3], [1.1, 0, -0.7], -0.75, 'point'],
	];
	return (
		<Room tod="day" wall="#efe3c6" floor="#cfd3d6" focus={[0, 1, 0]} w={6} win={false}>
			{Array.from({length: 9}, (_, i) => (
				<group key={i} position={[-2.6 + i * 0.65, 0, -2.0]}>
					<IBox p={[0, 1.0, 0]} s={[0.6, 1.9, 0.35]} c={i % 2 ? '#4a7ac0' : '#5a8ad0'} />
					<Decal p={[0, 1.2, 0.18]} s={[0.4, 0.8]} t={lockerTex()} />
				</group>
			))}
			<P look={LEO} pos={[0, 0, 0]} yaw={0} t={t} seed={1} face="sad" num="1" />
			{kids.map(([lk, p, yaw, arms], i) => (
				<P key={i} look={lk} pos={p} yaw={yaw} t={t + i * 0.07} seed={20 + i} face="laugh" arms={arms} num={fmt(15000 + hash(i * 7) * 15000)}>
					{arms === 'hold' && <IBox p={[-0.62, 0.92, 0.42]} s={[0.24, 0.02, 0.12]} c="#6fbf6a" />}
				</P>
			))}
		</Room>
	);
};
const Kitchen: React.FC<{t: number}> = ({t}) => {
	const lit = Math.floor(lerp(0, 13.99, k01(t, S('b15@6'), S('b15@8') + 0.3)));
	const out = k01(t, S('b16@3') - 0.1, S('b16@3') + 1.1);
	const blowing = within(t, 'b16@1', 'b16@4');
	return (
		<Room tod="day" wall="#f3e2c0" floor="#c9a77c" focus={[0, 1, -0.5]} win>
			{/* counter + cabinets on the back wall, fridge */}
			<IBox p={[-0.2, 0.45, -1.9]} s={[3.0, 0.9, 0.6]} c="#7fa6c9" />
			<IBox p={[-0.2, 0.93, -1.9]} s={[3.1, 0.06, 0.66]} c="#f4f1ea" />
			{[-1.2, -0.45, 0.3, 1.05].map((x) => (
				<IBox key={x} p={[x, 0.5, -1.595]} s={[0.04, 0.12, 0.03]} c="#d8d8d8" />
			))}
			<IRBox p={[-2.05, 1.0, -1.75]} s={[0.75, 2.0, 0.7]} rad={0.05} c="#f4f2ec" />
			<IBox p={[-1.74, 1.3, -1.39]} s={[0.04, 0.4, 0.04]} c="#9aa4ad" />
			<Decal p={[0.6, 2.55, -2.19]} s={[1.9, 0.48]} t={banner('HAPPY 13TH!')} />
			<Table p={[0, 0, -0.35]} s={[1.3, 0.8]} c="#f4f1ea" />
			<Cake p={[0, 0.765, -0.35]} t={t} lit={lit} out={out} />
			<Balloons p={[0.0, 0, -0.35]} t={t} />
			<P look={LEO} pos={[0, 0, -1.02]} yaw={0} t={t} seed={1} face={blowing ? 'blow' : t > S('b16@4') ? 'happy' : 'smile'} headPitch={blowing ? 0.25 : 0} num="1" partyHat="#4a8ae0" />
			<P look={MOM} pos={[-1.05, 0, -0.45]} yaw={0.95} t={t} seed={2} face={t < S('b15@5') ? 'happy' : 'smile'} arms={t > S('b16@4') ? 'up' : 'down'} num="16,204" partyHat="#e05a5a" />
			<P look={DAD} pos={[1.0, 0, -0.35]} yaw={-1.2} t={t} seed={3} face="smile" arms={within(t, 'b15@5', 'b16') ? 'mug' : t > S('b16@4') ? 'up' : 'down'} num="12,410" partyHat="#5ab870" />
		</Room>
	);
};

// ---------------------------------------------------------------- camera helpers
/** camera in front of a subject: angle off its facing direction, distance, push-in, height and look height above its feet */
const cam = (Pp: V3, yaw: number, off: number, dist: number, push = 0.35, h = 1.7, lookY = 1.75, fov = 48, sit = false): CamKey[] => {
	const a = yaw + off;
	const y0 = Pp[1] - (sit ? 0.54 : 0);
	const d2 = dist - push;
	return [
		{pos: [Pp[0] + Math.sin(a) * dist, y0 + h, Pp[2] + Math.cos(a) * dist], look: [Pp[0], y0 + lookY, Pp[2]], fov},
		{pos: [Pp[0] + Math.sin(a) * d2, y0 + h + 0.02, Pp[2] + Math.cos(a) * d2], look: [Pp[0], y0 + lookY + 0.03, Pp[2]], fov},
	];
};
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS;
const W = (c: ShotCtx, focus: V3, area = 9, crowdNums = true) => <World t={g(c)} focus={focus} area={area} crowdNums={crowdNums} />;
const L = LEO_PORCH;
const SI = LEO_SIT;
const Hx = HALE_P;
const SIT = -Math.PI / 2;
const shots: Shot[] = [
	{at: 0, cam: [{pos: [3, 7.5, 24], look: [1, 1.4, -6], fov: 55}, {pos: [1.8, 2.0, 15], look: [1, 1.7, -6], fov: 54}], scene: (c) => W(c, [1, 0, 6], 16)},
	{at: 'b1@8', trans: 'whip', cam: [{pos: [-2.2, 2.0, -4], look: [-4.6, 2.0, -12], fov: 50}, {pos: [-2.4, 2.0, -7], look: [-4.6, 2.0, -15], fov: 50}], scene: (c) => W(c, [-4, 0, -10])},
	{at: 'b2', fade: 0, cam: [{pos: [-2.6, 0.5, -3], look: [-4.6, 2.6, -10], fov: 55}, {pos: [-2.7, 0.6, -4], look: [-4.6, 2.7, -11], fov: 55}], scene: (c) => W(c, [-4, 0, -9])},
	{at: 'b3', trans: 'flash', cam: [{pos: [0.3, 0.95, 3.6], look: [0, 0.6, 0], fov: 48}, {pos: [0.2, 0.9, 2.6], look: [0, 0.6, 0], fov: 48}], scene: () => <Graveyard />},
	{at: 'b3@6', fade: 0, cam: [{pos: [0, 2.2, 4], look: [0, 0.4, -4], fov: 52}, {pos: [0, 6.5, 8], look: [0, 0, -4.5], fov: 52}], scene: () => <Graveyard />},
	{at: 'b4', trans: 'whip', cam: [{pos: [-1.2, 2.4, 9], look: [-4.6, 1.5, -3], fov: 54}, {pos: [-1.4, 2.3, 7.5], look: [-4.6, 1.5, -3], fov: 54}], scene: (c) => W(c, [-4, 0, 2], 12)},
	{at: 'b4@6', fade: 0, cam: cam([BENCH[0], 0.45, BENCH[2]], Math.PI / 2, 0.45, 3.4, 0.4, 1.4, 1.5, 50, true), scene: (c) => W(c, BENCH, 7)},
	{at: 'b4b', trans: 'zoom', cam: [{pos: [-3.2, 1.0, 6.6], look: [-6.3, 1.4, 3.0], fov: 50}, {pos: [-3.6, 1.0, 6.0], look: [-6.3, 1.5, 3.0], fov: 50}], scene: (c) => W(c, [-6, 0, 3], 8)},
	{at: 'b5', trans: 'whip', cam: cam(DAD_P, DAD_YAW, -0.35, 3.5, 0.4, 1.6, 1.8), scene: (c) => W(c, DAD_P, 7, false)},
	{at: 'b5@5', trans: 'whip', dir: -1, cam: cam(MOM_P, MOM_YAW, 0.35, 3.5, 0.4, 1.6, 1.8), scene: (c) => W(c, MOM_P, 7, false)},
	{at: 'b6', trans: 'whip', cam: cam(Hx, HALE_YAW, 0.3, 5.2, 0.6, 1.3, 2.0, 52), scene: (c) => W(c, Hx, 9, false)},
	{at: 'b7', trans: 'whip', dir: -1, cam: cam(L, LEO_YAW, 0.35, 4.4, 0.6, 1.2, 1.9, 52), scene: (c) => W(c, L, 9, false)},
	{at: 'b7@2', fade: 0, cam: cam(L, LEO_YAW, 0.3, 2.3, 0.3, 1.9, 2.1, 48), scene: (c) => W(c, L, 6, false)},
	{at: 'b8', trans: 'dissolve', cam: [{pos: [2.6, 1.7, -8.6], look: [4.55, 1.5, -14.5], fov: 50}, {pos: [2.6, 1.7, -3.6], look: [4.55, 1.5, -9.6], fov: 50}], scene: (c) => W(c, [4, 0, -12], 10)},
	{at: 'b8b', trans: 'dissolve', cam: [{pos: [8.4, 1.8, 3.8], look: [8.45, 1.5, 0], fov: 50}, {pos: [8.4, 1.75, 3.3], look: [8.45, 1.5, 0], fov: 50}], scene: (c) => W(c, [8.5, 0, 0], 6, false)},
	{at: 'b9', trans: 'zoom', cam: [{pos: [0.6, 1.8, 3.6], look: [0.2, 1.2, -1], fov: 54}, {pos: [0.6, 1.75, 3.0], look: [0.2, 1.25, -1], fov: 54}], scene: (c) => <Clinic t={g(c)} />},
	{at: 'b9@6', fade: 0, cam: cam([1.05, 0, -0.45], -0.9, -0.55, 2.6, 0.2, 1.7, 1.7, 48), scene: (c) => <Clinic t={g(c)} />},
	{at: 'b10', trans: 'whip', cam: [{pos: [0, 1.8, 5.4], look: [0, 1.3, 0], fov: 54}, {pos: [0, 1.75, 4.6], look: [0, 1.35, 0], fov: 54}], scene: (c) => <School t={g(c)} />},
	{at: 'b10@8', fade: 0, cam: [{pos: [-0.4, 1.6, 3.4], look: [1.0, 1.3, 0.1], fov: 50}, {pos: [-0.3, 1.6, 2.9], look: [1.0, 1.32, 0.1], fov: 50}], scene: (c) => <School t={g(c)} />},
	{at: 'b11', trans: 'zoom', cam: [{pos: [2.8, 2.7, 5.4], look: [7.2, 1.4, 0], fov: 52}, {pos: [3.4, 2.5, 4.6], look: [7.2, 1.45, 0], fov: 52}], scene: (c) => W(c, TABLE, 7, false)},
	{at: 'b11@7', fade: 0, cam: cam([TABLE[0] + 0.62, 0, 0], -Math.PI / 2, 0.3, 3.0, 0.3, 1.6, 1.6), scene: (c) => W(c, TABLE, 6, false)},
	{at: 'b12', trans: 'flash', cam: [{pos: [0.6, 1.8, 3.8], look: [0.5, 1.3, -0.6], fov: 56}, {pos: [0.6, 1.75, 3.3], look: [0.5, 1.32, -0.6], fov: 56}], scene: (c) => <Bedroom t={g(c)} tod="night" mode="bye" />},
	{at: 'b13', trans: 'flash', cam: [{pos: [1.9, 1.6, 1.8], look: [-0.3, 1.25, -1.35], fov: 52}, {pos: [1.7, 1.6, 1.4], look: [-0.3, 1.3, -1.35], fov: 52}], scene: (c) => <Bedroom t={g(c)} tod="day" mode="sitting" />},
	{at: 'b13b', fade: 0, cam: [{pos: [-0.4, 1.6, 2.4], look: [1.2, 1.5, -2.0], fov: 50}, {pos: [0.1, 1.6, 1.4], look: [1.6, 1.55, -2.0], fov: 46}], scene: (c) => <Bedroom t={g(c)} tod="day" mode="sitting" />},
	{at: 'b14', trans: 'zoom', cam: [{pos: [0, 1.9, 4.0], look: [-0.3, 1.2, -0.6], fov: 56}, {pos: [0, 1.85, 3.4], look: [-0.3, 1.22, -0.6], fov: 56}], scene: (c) => <Kitchen t={g(c)} />},
	{at: 'b15', fade: 0, cam: [{pos: [-0.1, 1.75, 2.3], look: [-0.5, 1.25, -0.4], fov: 52}, {pos: [-0.15, 1.7, 1.95], look: [-0.5, 1.25, -0.4], fov: 52}], scene: (c) => <Kitchen t={g(c)} />},
	{at: 'b15@5', trans: 'whip', cam: [{pos: [0.9, 1.45, 0.9], look: [0.15, 1.05, -0.35], fov: 48}, {pos: [0.8, 1.4, 0.75], look: [0.12, 1.05, -0.35], fov: 48}], scene: (c) => <Kitchen t={g(c)} />},
	{at: 'b16', fade: 0, cam: [{pos: [0, 1.6, 1.4], look: [0, 1.4, -1.0], fov: 50}, {pos: [0, 1.6, 1.15], look: [0, 1.42, -1.0], fov: 50}], scene: (c) => <Kitchen t={g(c)} />},
	{at: 'b16@5', trans: 'whip', cam: [{pos: [5.0, 1.7, 3.2], look: [9.0, 1.6, 0], fov: 52}, {pos: [5.4, 1.7, 2.7], look: [8.6, 1.6, 0], fov: 52}], scene: (c) => W(c, L, 8, false)},
	{at: 'b17', fade: 0, cam: cam(L, LEO_YAW, 0.3, 3.2, 0.5, 0.9, 2.0, 52), scene: (c) => W(c, L, 7, false)},
	{at: 'b17@4', trans: 'flash', shake: 0.02, cam: cam(L, LEO_YAW, 0.3, 2.0, 0.15, 1.85, 2.0, 46), scene: (c) => W(c, L, 6, false)},
	{at: 'b18', fade: 0, cam: [{pos: [-1, 8, 15], look: [5, 0.8, -1], fov: 54}, {pos: [-0.5, 10, 18], look: [5, 0.8, -1], fov: 54}], scene: (c) => W(c, [3, 0, 2], 16)},
	{at: 'b19', trans: 'whip', cam: [{pos: [1.6, 0.6, 5.5], look: [-1.7, 0.9, -6], fov: 52}, {pos: [1.5, 0.65, 4.8], look: [-1.7, 0.9, -4], fov: 52}], scene: (c) => W(c, [-1.5, 0, -3], 9)},
	{at: 'b19@9', trans: 'zoom', cam: [{pos: [0.5, 3.4, -11], look: [0, 1.0, 9], fov: 56}, {pos: [0.5, 3.1, -8.5], look: [0, 1.0, 9], fov: 56}], scene: (c) => W(c, [0, 0, 6], 16)},
	{at: 'b20', trans: 'whip', cam: cam(MOM_P, MOM_YAW, -0.5, 3.4, 0.2, 1.5, 1.5, 52), scene: (c) => W(c, MOM_P, 7, false)},
	{at: 'b20@5', fade: 0, cam: cam(L, LEO_YAW, 0.3, 3.4, 0.3, 1.6, 1.7), scene: (c) => W(c, L, 7, false)},
	{at: 'b20b', trans: 'dissolve', cam: [{pos: [9.6, 3.0, -2.6], look: [0, 0.8, 1.5], fov: 52}, {pos: [9.5, 3.0, -2.4], look: [0, 0.8, 0.5], fov: 52}], scene: (c) => W(c, [4, 0, 0], 14)},
	{at: 'b21', trans: 'whip', cam: cam(Hx, HALE_YAW, -0.3, 3.4), scene: (c) => W(c, Hx, 7, false)},
	{at: 'b21@9', fade: 0, cam: cam(Hx, HALE_YAW, -0.2, 1.9, 0.15, 1.8, 1.9), scene: (c) => W(c, Hx, 5, false)},
	{at: 'b22', trans: 'dissolve', cam: [{pos: [4.4, 1.9, 3.8], look: [8.05, 1.0, -0.3], fov: 52}, {pos: [4.8, 1.8, 3.2], look: [8.05, 1.0, -0.3], fov: 52}], scene: (c) => W(c, SI, 8)},
	{at: 'b23', fade: 0, cam: [{pos: [2.0, 2.6, 7.5], look: [8, 1.0, 0], fov: 52}, {pos: [2.4, 2.4, 6.8], look: [8, 1.0, 0], fov: 52}], scene: (c) => W(c, SI, 10)},
	{at: 'b23@4', fade: 0, cam: [{pos: [5.5, 1.5, 2.5], look: [8.05, 0.95, 0.2], fov: 50}, {pos: [5.8, 1.45, 2.2], look: [8.05, 0.95, 0.2], fov: 50}], scene: (c) => W(c, SI, 5)},
	{at: 'b23@8', trans: 'whip', cam: [{pos: [7.0, 2.0, -3.0], look: [9.5, 1.9, -1.0], fov: 48}, {pos: [7.3, 2.0, -2.8], look: [9.5, 1.95, -1.0], fov: 48}], scene: (c) => W(c, [9.3, 0, -0.8], 5)},
	{at: 'b24', trans: 'dissolve', fade: 10, cam: [{pos: [2.6, 2.2, 7.5], look: [8, 1.2, 0], fov: 52}, {pos: [2.2, 2.6, 8.4], look: [8, 1.2, 0], fov: 52}], scene: (c) => W(c, SI, 10)},
	{at: 'b24@4', fade: 0, cam: cam(SI, SIT, 0.4, 2.6, 0.2, 1.45, 1.55, 48, true), scene: (c) => W(c, SI, 5)},
	{at: 'b25', trans: 'dissolve', fade: 10, cam: [{pos: [8.7, 2.3, -0.7], look: [9.96, 2.25, -1.2], fov: 40}, {pos: [8.9, 2.28, -0.85], look: [9.96, 2.25, -1.2], fov: 40}], scene: (c) => W(c, [9.5, 0, -1], 5)},
	{at: 'b25@4', fade: 0, cam: cam(SI, SIT, 0.5, 3.3, 0.5, 1.4, 1.65, 52, true), scene: (c) => W(c, SI, 7)},
	{at: 'b26', trans: 'zoom', cam: cam(SI, SIT, 0.35, 2.0, 0.2, 1.75, 2.1, 46, true), scene: (c) => W(c, SI, 5)},
	{at: 'b27', fade: 0, cam: cam(SI, SIT, 0.3, 2.6, 0.4, 0.6, 1.9, 54, true), scene: (c) => W(c, SI, 5)},
	{at: 'b28', trans: 'flash', shake: 0.012, cam: cam(SI, SIT, 0.3, 1.8, 0.25, 1.75, 2.05, 48, true), scene: (c) => W(c, SI, 5)},
	{at: 'b29', trans: 'whip', cam: [{pos: [4.8, 1.9, 3.6], look: [8.6, 1.3, 0], fov: 54}, {pos: [5.1, 1.85, 3.2], look: [8.4, 1.3, 0], fov: 54}], scene: (c) => W(c, SI, 7)},
	{at: 'b29b', fade: 0, cam: [{pos: [6.2, 1.6, 2.0], look: [7.7, 1.3, -0.1], fov: 50}, {pos: [6.4, 1.6, 1.8], look: [7.7, 1.3, -0.1], fov: 50}], scene: (c) => W(c, SI, 5)},
	{at: 'b30', trans: 'whip', cam: [{pos: [9.4, 2.1, 1.3], look: [Hx[0], 1.8, Hx[2]], fov: 34}, {pos: [9.4, 2.1, 1.3], look: [Hx[0], 1.9, Hx[2]], fov: 28}], scene: (c) => W(c, [0, 0, 0], 14)},
	{at: 'b31', trans: 'zoom', cam: cam(Hx, HALE_YAW, 0.3, 2.8, 0.3, 1.7, 1.9), scene: (c) => W(c, Hx, 5)},
	{at: 'b31@7', fade: 0, shake: 0.01, cam: cam(Hx, HALE_YAW, 0.35, 4.0, 0.2, 1.8, 0.9, 52), scene: (c) => W(c, Hx, 6)},
	{at: 'b32', trans: 'whip', dir: -1, cam: cam(SI, SIT, 0.3, 2.1, 0.2, 1.75, 2.0, 48, true), scene: (c) => W(c, SI, 5)},
	{at: 'b32b', trans: 'dissolve', cam: [{pos: [-1, 7.5, 15], look: [5, 0.8, -1], fov: 54}, {pos: [-0.5, 9, 17], look: [5, 0.8, -1], fov: 54}], scene: (c) => W(c, [3, 0, 2], 16)},
	{at: 'b33', trans: 'zoom', cam: cam(SI, SIT, 0.3, 1.7, 0.2, 1.8, 2.1, 46, true), scene: (c) => W(c, SI, 5)},
	{at: 'b33@6', fade: 0, cam: cam(SI, SIT, 0.25, 1.6, 0.1, 1.72, 1.7, 44, true), scene: (c) => W(c, SI, 5)},
	{at: 'b34', trans: 'flash', cam: [...cam(SI, SIT, 0.3, 1.9, 0.1, 1.75, 1.8, 48, true).map((k, i) => ({...k, t: i * 0.4})), {pos: [0.5, 7.5, 11], look: [4, 0.8, 0], fov: 54}], scene: (c) => W(c, [3, 0, 1], 14)},
];

// ---------------------------------------------------------------- captions: small white lead words + one BIG coloured key word
const REDW = new Set(['zero', 'die', 'up', 'never', 'wrong', 'drop', 'scream', 'midnight', 'taking', 'next', 'stopped', 'dropping', 'shaking']);
const STOP = new Set(['in', 'this', 'is', 'has', 'a', 'the', 'their', 'it', 'my', 'me', 'you', 'have', 'i', 'to', 'at', 'of', 'and', 'her', 'on', 'for', 'just', 'am', 'whose', 'so', 'not', 'every', 'went', 'mr', 'kept', 'until', 'then', 'with', 'was', 'had', 'his', 'from', 'into', 'we', 'when', 'who', 'they', 'even', 'only', 'some', 'most', 'mine', 'old', 'almost']);
const COLS = ['#ffe14d', '#5ee8ff', '#ff6be6', '#7dff6a'];
const CHUNKS = (() => {
	const out: {t0: number; lead: string; key: string; col: string}[] = [];
	let ci = 0;
	for (const l of TT.lines) {
		let cur: typeof l.words = [];
		const flush = () => {
			if (!cur.length) return;
			const keyW = cur[cur.length - 1];
			const bare = keyW.text.replace(/[^a-zA-Z0-9']/g, '');
			out.push({t0: cur[0].start, lead: cur.slice(0, -1).map((w) => w.text.replace(/[.,?]/g, '')).join(' ').toLowerCase(), key: bare.toUpperCase(), col: REDW.has(bare.toLowerCase()) ? RED : COLS[ci++ % COLS.length]});
			cur = [];
		};
		for (const w of l.words) {
			cur.push(w);
			const bare = w.text.replace(/[^a-zA-Z0-9']/g, '').toLowerCase();
			if (/[.,?!]$/.test(w.text) || cur.length >= 4 || (cur.length >= 2 && !STOP.has(bare))) flush();
		}
		flush();
	}
	return out;
})();
const Captions: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = frame / FPS;
	let i = -1;
	CHUNKS.forEach((c, j) => {
		if (t >= c.t0 - 0.04) i = j;
	});
	if (i < 0 || t > TT.duration + 0.3) return null;
	const {lead, key, col, t0} = CHUNKS[i];
	const age = t - t0 + 0.04;
	const pop = age < 0.1 ? lerp(0.55, 1.12, age / 0.1) : age < 0.2 ? lerp(1.12, 1, (age - 0.1) / 0.1) : 1;
	const base: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, textAlign: 'center', lineHeight: 1.0, WebkitTextStroke: `${0.012 * width}px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(42,38,34,0.6)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, left: 30, right: 30, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				{lead && <div style={{...base, fontSize: 0.064 * width, color: '#ffffff', opacity: Math.min(1, age / 0.06)}}>{lead}</div>}
				<div style={{...base, fontSize: (key.length > 8 ? 0.1 : 0.116) * width, color: col, transform: `scale(${pop})`, marginTop: 6}}>{key}</div>
			</div>
		</AbsoluteFill>
	);
};

export const Numbers: React.FC = () => (
	<InkFrame>
		<FaceBank>
			<AbsoluteFill style={{backgroundColor: '#e9eef0'}}>
				<ShotStack shots={shots} tl={tl} real />
				<Captions />
				<Audio src={staticFile('numbers/mix.wav')} />
			</AbsoluteFill>
		</FaceBank>
	</InkFrame>
);
void HatchCatcher;
