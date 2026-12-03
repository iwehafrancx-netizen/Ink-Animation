/** Test 2: real Roblox avatars (real hair + clothes), bounce posing (springs, lean, head last), face swaps + lip-sync. */
import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Actor, actorState, PoseKey, RbxAvatar, RbxLoader, simulate, V3} from '../../engine/roblox/Rbx';
import {Suburb, SunsetLights} from '../../engine/roblox/RbWorld';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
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
const END = TT.duration + 1.4;
export const RBTEST2_FRAMES = Math.ceil(END * FPS);
const S = (a: string) => tl.seconds(a);
const SETS_ = SETS as Record<string, Record<string, string>>;
const G = 0.02;
const LEO0: V3 = [7.0, G, 6.9];
const MOM_DOOR: V3 = [9.6, G, 6.0];
const MOM_STOP: V3 = [7.3, G, 5.3];
const SIS0: V3 = [6.1, G, 8.7];
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const ACTORS: Record<string, Actor> = {
	leo: {
		avatar: 'jax',
		start: LEO0,
		yaw0: -Math.PI / 2 + 0.3,
		turns: [{t: S('m1') + 0.25, yaw: yawTo(LEO0, MOM_STOP) + 0.6}],
		keys: [k(0, 'lookUp'), k(S('m1') + 0.2, 'idle'), k(S('l1'), 'talkR'), k(S('l1@2'), 'pointUp'), k(S('m2'), 'shock', 'pop'), k(S('m2') + 1.4, 'scared')],
		fs: 'leo',
		faces: [{t: 0, face: 'neutral'}, {t: S('m1') + 0.15, face: 'worried'}, {t: S('m2') - 0.03, face: 'shock'}, {t: S('m2') + 1.3, face: 'scared'}],
		lines: ['l1'],
	},
	mom: {
		avatar: 'mom',
		start: MOM_DOOR,
		yaw0: -Math.PI / 2,
		moves: [{t0: S('m1') - 0.45, t1: S('m1') + 0.9, to: MOM_STOP}],
		turns: [{t: S('m1') + 0.95, yaw: yawTo(MOM_STOP, LEO0) - 0.6}],
		keys: [k(0, 'idle'), k(S('m1') + 1.0, 'talkL'), k(S('m1@5'), 'shrug'), k(S('l1'), 'idle'), k(S('m2'), 'shock', 'pop'), k(S('m2') + 0.6, 'reach')],
		fs: 'mom',
		faces: [{t: 0, face: 'neutral'}, {t: S('l1@3'), face: 'worried'}, {t: S('m2') - 0.03, face: 'shock'}],
		lines: ['m1', 'm2'],
	},
	sis: {
		avatar: 'zoe',
		start: SIS0,
		yaw0: -Math.PI / 2 - 0.6,
		size: 0.82,
		keys: [k(0, 'wave'), k(1.6, 'idle'), k(S('m2') + 0.1, 'cheer', 'pop'), k(S('m2') + 0.5, 'shock')],
		fs: 'sis',
		faces: [{t: 0, face: 'smile'}, {t: S('m2') + 0.07, face: 'shock'}],
	},
	dad: {avatar: 'dad', start: [4.55, 0.12, -15], yaw0: 0, moves: [{t0: 0, t1: END, to: [4.55, 0.12, 0.5]}]},
	grandma: {avatar: 'grandma', start: [4.15, 0.12, 27], yaw0: Math.PI, moves: [{t0: 0, t1: END, to: [4.15, 0.12, 13]}]},
	kai: {avatar: 'kai', start: [-4.5, 0.12, 0], yaw0: 0, moves: [{t0: 0, t1: END, to: [-4.5, 0.12, 15]}]},
	mia: {avatar: 'mia', start: [-4.1, 0.12, 18], yaw0: Math.PI, moves: [{t0: 0, t1: END, to: [-4.1, 0.12, 3]}]},
};
const POSES = Object.fromEntries(Object.entries(ACTORS).map(([id, a]) => [id, simulate(a.keys ?? [{t: 0, pose: 'idle'}], END)]));
const FACEFILES = FILES as Record<string, string>;
const lineOf = (t: number) => TT.lines.find((l) => t >= l.start && t < l.end);
const faceFor = (a: Actor, face: string, t: number) => {
	if (!a.fs) return undefined;
	const set = SETS_[a.fs];
	const line = lineOf(t);
	if (line && a.lines?.includes(line.id) && set.talk) {
		const m = (MOUTH as number[])[Math.floor(t * FPS)] ?? 0;
		const step = Math.floor(t / 0.12) % 2; // mouth shapes switch about every 0.12 s
		const kk = m > 0.5 ? (step ? 2 : 1) : m > 0.18 ? 1 + step : m > 0.07 ? 3 : 0;
		return kk === 0 ? set.talk : `${set.talk} talk${kk}`;
	}
	return set[face] ?? set.neutral;
};
const leoNum = (t: number) => (t < S('l1@4') ? '1' : String(1 + Math.floor((t - S('l1@4')) / 0.1)));

const Cast: React.FC<{t: number}> = ({t}) => (
	<>
		{Object.entries(ACTORS).map(([id, a]) => {
			const st = actorState(a, t);
			const pose = POSES[id][Math.min(POSES[id].length - 1, Math.round(t * FPS))];
			const num = id === 'leo' ? leoNum(t) : id === 'mom' ? '16,204' : id === 'sis' ? '25,870' : String(4000 + ((id.length * 7919) % 20000));
			const red = id === 'leo' && t > S('l1@4');
			return (
				<RbxAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={pose}
					face={faceFor(a, st.face, t)}
					walking={st.walking}
					walkT={st.walkT}
					size={a.size}
					label={<NumberTag text={num} col={red ? '#ff4a3a' : '#ffffff'} p={[0, 0, 0]} glow={red ? 0.6 : 0} scale={0.55} />}
				/>
			);
		})}
	</>
);
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS;
const Scene: React.FC<{t: number; focus: V3; dof?: V3}> = ({t, focus, dof}) => {
	const target = useMemo(() => (dof ? new THREE.Vector3(...dof) : undefined), [dof?.join(',')]);
	return (
		<>
			<SunsetLights focus={focus} area={10} />
			<Suburb />
			<Cast t={t} />
			<EffectComposer multisampling={4}>
				{target ? <DepthOfField target={target} focalLength={0.03} bokehScale={4} /> : <></>}
				<Bloom intensity={0.45} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
				<HueSaturation saturation={0.1} />
				<Vignette offset={0.35} darkness={0.35} />
				<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
			</EffectComposer>
		</>
	);
};
const headOf = (p: V3, h = 1.65): V3 => [p[0], p[1] + h, p[2]];
const shots: Shot[] = [
	{at: 0, cam: [{pos: [4.0, 1.35, 7.7], look: [7.0, 1.55, 6.9], fov: 50}, {pos: [4.5, 1.3, 7.5], look: [7.0, 1.55, 6.9], fov: 48}], scene: (c) => <Scene t={g(c)} focus={[6.8, 0, 6.6]} />},
	{at: 'n1@3', fade: 0, cam: [{pos: [3.3, 3.4, 10.8], look: [6.6, 0.9, 6.4], fov: 52}, {pos: [3.6, 3.15, 10.0], look: [6.6, 0.9, 6.4], fov: 52}], scene: (c) => <Scene t={g(c)} focus={[6, 0, 6.5]} />},
	{at: 'n1@7', fade: 0, cam: [{pos: [5.55, 0.7, 6.35], look: [7.0, 1.95, 6.9], fov: 55}, {pos: [5.7, 0.72, 6.42], look: [7.0, 1.98, 6.9], fov: 54}], scene: (c) => <Scene t={g(c)} focus={LEO0} dof={headOf(LEO0)} />},
	{at: 'm1', fade: 0, cam: [{pos: [5.0, 1.55, 6.9], look: [7.9, 1.3, 5.6], fov: 50}, {pos: [5.25, 1.52, 6.75], look: [7.5, 1.32, 5.45], fov: 50}], scene: (c) => <Scene t={g(c)} focus={[7.8, 0, 5.6]} />},
	{at: 'l1', fade: 0, cam: [{pos: [5.6, 1.5, 5.1], look: [7.0, 1.5, 6.9], fov: 50}, {pos: [5.75, 1.48, 5.25], look: [7.0, 1.52, 6.9], fov: 50}], scene: (c) => <Scene t={g(c)} focus={LEO0} />},
	{at: 'l1@4', fade: 0, cam: [{pos: [6.0, 1.15, 7.15], look: [7.0, 2.1, 6.9], fov: 56}, {pos: [6.1, 1.18, 7.1], look: [7.0, 2.12, 6.9], fov: 52}], scene: (c) => <Scene t={g(c)} focus={LEO0} dof={headOf(LEO0, 2.0)} />},
	{at: 'm2', fade: 0, shake: 0.008, cam: [{pos: [3.9, 1.5, 6.4], look: [7.1, 1.15, 6.6], fov: 54}, {pos: [4.2, 1.46, 6.35], look: [7.1, 1.17, 6.6], fov: 52}], scene: (c) => <Scene t={g(c)} focus={[7, 0, 6.6]} />},
];

// captions: small bold, lower third, 1-3 words, stressed word yellow
const YELLOW = new Set(['town', 'number', 'head', 'moved', 'see', 'leo', 'everyone', 'standing']);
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
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = f / FPS;
	const c = [...CHUNKS].reverse().find((x) => t >= x.t0 - 0.03);
	if (!c || t > c.t1 + 0.3) return null;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.7, width: '100%', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.072 * width, WebkitTextStroke: `${0.011 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)'}}>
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

export const RbTest2: React.FC = () => (
	<InkFrame>
		<RbxLoader avatars={[...new Set(Object.values(ACTORS).map((a) => a.avatar))]} dir="rb/avatars" faces={FACEFILES} faceDir="rb/faces2">
			<AbsoluteFill style={{backgroundColor: '#f6c08a'}}>
				<ShotStack shots={shots} tl={tl} real />
				<Captions />
				<Audio src={staticFile('rbtest/voice.wav')} />
			</AbsoluteFill>
		</RbxLoader>
	</InkFrame>
);
