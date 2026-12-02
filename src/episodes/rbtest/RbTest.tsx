/** Character test in the "In this town" look: block avatars, picture faces + our talking mouths, sunset suburb. */
import React from 'react';
import {Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Avatar, AvatarProps, FACE_SETS, FaceLoader, Look, R6, V3} from '../../engine/roblox/R6';
import {Suburb, SunsetLights} from '../../engine/roblox/RbWorld';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {NumberTag} from '../inkstory/InkStory';
import TJ from '../../../public/rbtest/timings.json';
import MOUTH from '../../../public/rbtest/mouth.json';
import SETS from './faces.json';
import FILES from './facefiles.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
export const RBTEST_FRAMES = Math.ceil((TT.duration + 1.4) * FPS);
const S = (a: string) => tl.seconds(a);
Object.assign(FACE_SETS, SETS);

const LEO: Look = {skin: '#f5d1ad', shirt: '#3aa36a', design: 'hoodie', accent: '#f4f2ec', pants: '#34507e', shoes: '#2a2a2e', sole: '#f4f2ec', hair: 'anime', hairCol: '#ef7a2a', fs: 'leo'};
const MOM: Look = {skin: '#f5d1ad', shirt: '#e2708f', design: 'cardigan', accent: '#fbf3e6', sleeves: 'long', pants: '#3b3f4c', shoes: '#6a4430', sole: '#3a2a20', hair: 'long', hairCol: '#6e3b22', fs: 'mom'};
const SIS: Look = {skin: '#f5d1ad', shirt: '#f2c94c', design: 'star', accent: '#ffffff', sleeves: 'short', pants: '#6c8fd8', shoes: '#f06a8a', sole: '#ffffff', hair: 'pigtails', hairCol: '#f2d16b', hat: '#ff6b9a', fs: 'sis'};

const LEO_P: V3 = [7.0, 0.12, 6.6];
const MOM_P: V3 = [8.3, 0.12, 5.3];
const SIS_P: V3 = [6.5, 0.12, 8.0];

// who is talking and how open the mouth is (from the loudness of the voice)
const mouthAt = (t: number, who: string) => {
	const line = TT.lines.find((l) => t >= l.start && t < l.end);
	if (!line || line.id[0] !== who[0]) return 0;
	const v = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
	return v;
};
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS;
const Num: React.FC<{s: string; red?: boolean}> = ({s, red}) => <NumberTag text={s} col={red ? '#ff4a3a' : '#ffffff'} p={[0, 0, 0]} glow={red ? 0.6 : 0} scale={0.6} />;

const Scene: React.FC<{t: number; focus: V3; dof?: V3; area?: number}> = ({t, focus, dof, area = 8}) => {
	const momWalk = Math.min(1, Math.max(0, (t - S('m2')) / 1.0));
	const momPos: V3 = [MOM_P[0] - momWalk * 0.6, MOM_P[1], MOM_P[2] + momWalk * 0.6];
	const toLeo = (p: V3) => Math.atan2(LEO_P[0] - p[0], LEO_P[2] - p[2]);
	const leoNum = t < S('l1@3') ? '1' : String(1 + Math.floor((t - S('l1@3')) / 0.12));
	const leo: AvatarProps = {
		look: LEO,
		pos: LEO_P,
		yaw: t < S('m1') ? -Math.PI / 2 : t < S('m2') ? toLeo(MOM_P) + Math.PI : -Math.PI / 2 + 0.25,
		t,
		seed: 1,
		face: t < S('m1') ? 'neutral' : t < S('l1') ? 'worried' : t < S('m2') ? 'worried' : 'shock',
		mouth: mouthAt(t, 'l'),
		headPitch: t < S('m1') ? -0.25 : 0,
		arms: t > S('l1') && t < S('m2') ? 'point' : 'down',
		label: <Num s={leoNum} red={t > S('l1@3')} />,
	};
	return (
		<>
			<SunsetLights focus={focus} area={area} />
			<Suburb />
			<Avatar {...leo} />
			<Avatar look={MOM} pos={momPos} yaw={momWalk > 0 && momWalk < 1 ? toLeo(momPos) : momWalk >= 1 ? -Math.PI / 2 - 0.35 : toLeo(MOM_P)} t={t} seed={2} walk={momWalk * 10} walkAmp={momWalk > 0 && momWalk < 1 ? 1 : 0} face={t < S('m2') ? 'worried' : 'shock'} mouth={mouthAt(t, 'm')} arms={t > S('m2') ? 'hands' : 'down'} label={<Num s="16,204" />} />
			<Avatar look={SIS} pos={SIS_P} yaw={toLeo(SIS_P) + 0.3} t={t} seed={3} face={t < S('l1@3') ? 'smile' : 'shock'} arms={t < S('m1') ? 'wave' : 'down'} size={0.82} label={<Num s="25,870" />} />
			<EffectComposer multisampling={4}>
				{dof ? <DepthOfField target={new THREE.Vector3(...dof)} focalLength={0.035} bokehScale={5} /> : <></>}
				<Bloom intensity={0.7} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
				<Vignette offset={0.3} darkness={0.45} />
				<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
			</EffectComposer>
		</>
	);
};
const head = (p: V3, sz = 1): V3 => [p[0], p[1] + R6.headY * sz, p[2]];
const front = (p: V3, yaw: number, off: number, dist: number, h: number, look: number, fov = 42, push = 0.25): CamKey[] => {
	const a = yaw + off;
	return [
		{pos: [p[0] + Math.sin(a) * dist, p[1] + h, p[2] + Math.cos(a) * dist], look: [p[0], p[1] + look, p[2]], fov},
		{pos: [p[0] + Math.sin(a) * (dist - push), p[1] + h, p[2] + Math.cos(a) * (dist - push)], look: [p[0], p[1] + look + 0.02, p[2]], fov},
	];
};
const momYaw = Math.atan2(LEO_P[0] - MOM_P[0], LEO_P[2] - MOM_P[2]);
const leoYawToMom = momYaw + Math.PI;
const shots: Shot[] = [
	{at: 0, cam: [{pos: [1.2, 1.1, 10.5], look: [7.4, 1.0, 6.2], fov: 50}, {pos: [2.2, 1.0, 9.6], look: [7.4, 1.05, 6.2], fov: 48}], scene: (c) => <Scene t={g(c)} focus={[7, 0, 6]} area={12} />},
	{at: 'n1@6', trans: 'whip', cam: front(LEO_P, -Math.PI / 2, 0.35, 2.6, 0.8, 1.6, 46), scene: (c) => <Scene t={g(c)} focus={LEO_P} dof={head(LEO_P)} />},
	{at: 'm1', trans: 'whip', cam: front(MOM_P, momYaw, 0.45, 2.4, 1.55, 1.55, 42), scene: (c) => <Scene t={g(c)} focus={MOM_P} dof={head(MOM_P)} />},
	{at: 'l1', fade: 0, cam: front(LEO_P, leoYawToMom, -0.5, 2.4, 1.5, 1.55, 42), scene: (c) => <Scene t={g(c)} focus={LEO_P} dof={head(LEO_P)} />},
	{at: 'm2', trans: 'zoom', cam: [{pos: [3.3, 1.45, 7.4], look: [7.3, 1.2, 6.3], fov: 46}, {pos: [3.8, 1.42, 7.2], look: [7.3, 1.22, 6.3], fov: 46}], scene: (c) => <Scene t={g(c)} focus={[7.3, 0, 6.4]} />},
];

// one word at a time, white with a black outline (like the reference videos)
const Words: React.FC = () => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = f / FPS;
	const ws = TT.lines.flatMap((l) => l.words);
	const w = [...ws].reverse().find((x) => t >= x.start - 0.03);
	if (!w || t > w.end + 0.35) return null;
	const age = t - w.start;
	const pop = age < 0.08 ? 0.7 + (age / 0.08) * 0.38 : age < 0.16 ? 1.08 - ((age - 0.08) / 0.08) * 0.08 : 1;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.64, width: '100%', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.1 * width, color: '#ffffff', WebkitTextStroke: `${0.014 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)', transform: `scale(${pop})`}}>{w.text.replace(/[.,?!]/g, '')}</div>
		</AbsoluteFill>
	);
};

export const RbTest: React.FC = () => (
	<InkFrame>
		<FaceLoader files={FILES as Record<string, string>} dir="rb/faces">
			<AbsoluteFill style={{backgroundColor: '#f6c08a'}}>
				<ShotStack shots={shots} tl={tl} real />
				<Words />
				<Audio src={staticFile('rbtest/voice.wav')} />
			</AbsoluteFill>
		</FaceLoader>
	</InkFrame>
);
