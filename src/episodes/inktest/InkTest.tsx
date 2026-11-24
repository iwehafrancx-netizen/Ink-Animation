/**
 * Style test for the new INK look: "how much water does one dripping tap waste?"
 * Objects are the actors; hand-drawn outlines, painted flat colours, hatched shadows, letter-wipe captions.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, IBox, ICyl, ISphere, ITorus, InkLights, PaintedSky, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline} from '../../engine/timeline';

export const INKTEST_SECONDS = 15;
export const INKTEST_FRAMES = INKTEST_SECONDS * 30;
const tl = makeTimeline({duration: INKTEST_SECONDS, lines: []}, 30);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const K = (pos: V3, look: V3, fov = 40, at?: number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

export const DRIPS = [0.7, 1.7, 2.7, 3.7, 12.15, 13.15];
const FALL = 0.42;

// ---------------- the kitchen ----------------
const TOP = 0.92; // counter top height
const NOZ: V3 = [0.02, TOP + 0.52, 0.2]; // nozzle tip
const GLASS: V3 = [0.02, TOP, 0.2];
const Tap: React.FC<{handleRot?: number}> = ({handleRot = 0}) => (
	<group>
		<ICyl p={[0, TOP + 0.03, -0.12]} rt={0.07} rb={0.08} h={0.06} c="#c8cfd6" />
		<ICyl p={[0, TOP + 0.3, -0.12]} rt={0.035} h={0.55} c="#c8cfd6" />
		<ITorus p={[0, TOP + 0.57, 0.04]} r={[0, Math.PI / 2, 0]} R={0.16} t={0.033} arc={Math.PI} c="#c8cfd6" />
		<ICyl p={[0.0, TOP + 0.55, 0.2]} rt={0.038} rb={0.03} h={0.06} c="#b4bcc4" />
		<group position={[0, TOP + 0.66, -0.12]} rotation={[0, handleRot, 0]}>
			<ICyl p={[0, 0, 0]} rt={0.045} h={0.05} c="#c8cfd6" />
			<IBox p={[0.09, 0.02, 0]} s={[0.18, 0.03, 0.04]} c="#e05a4a" />
		</group>
	</group>
);
const Glass: React.FC<{level: number}> = ({level}) => (
	<group position={GLASS}>
		<ICyl p={[0, 0.003 + (0.26 * level) / 2, 0]} rt={0.088} rb={0.075} h={Math.max(0.004, 0.26 * level)} c="#7dbbea" ol={0} edges={false} shadow={false} />
		<ICyl p={[0, 0.15, 0]} rt={0.095} rb={0.08} h={0.3} c="#dff1fb" opacity={0.28} open edge={20} />
	</group>
);
const Drop: React.FC<{t: number; t0: number; to: number}> = ({t, t0, to}) => {
	if (t < t0 - 0.35 || t > t0 + FALL + 0.35) return null;
	const grow = k01(t, t0 - 0.35, t0);
	const k = k01(t, t0, t0 + FALL);
	const y = NOZ[1] - 0.02 - (t >= t0 ? 4.9 * (k * FALL) ** 2 : 0);
	const landed = y <= to;
	const sp = k01(t, t0 + Math.sqrt((NOZ[1] - to) / 4.9), t0 + Math.sqrt((NOZ[1] - to) / 4.9) + 0.3);
	return (
		<group>
			{!landed && <ISphere p={[NOZ[0], Math.max(to, y), NOZ[2]]} sc={[1, 1.35, 1]} rad={0.022 * (0.5 + grow * 0.5)} c="#7dbbea" ol={0.3} />}
			{landed && sp < 1 && <ITorus p={[NOZ[0], to + 0.005, NOZ[2]]} r={[Math.PI / 2, 0, 0]} sc={0.4 + sp * 1.6} R={0.03} t={0.005} c="#bfe2fa" ol={0} />}
		</group>
	);
};
const Kitchen: React.FC<{t: number; level: number; handleRot?: number; children?: React.ReactNode}> = ({t, level, handleRot, children}) => (
	<group>
		<InkLights focus={[0, TOP, 0]} area={3} sun={[2.5, 6, 4]} bg="#e9eef0" />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[14, 14]} c="#e6d6b8" rep={[3, 3]} />
		<HatchCatcher p={[0, 2, -0.62]} size={[14, 4]} c="#bfe0d2" rep={[3, 1]} />
		{/* window in the wall with a painted view */}
		<group position={[-1.3, 1.75, -0.6]}>
			<IBox p={[0, 0, 0]} s={[1.1, 0.8, 0.04]} c="#ffffff" />
			<mesh position={[0, 0, 0.025]}>
				<planeGeometry args={[1.0, 0.7]} />
				<meshBasicMaterial color="#a9d0ef" />
			</mesh>
			<IBox p={[0, 0, 0.04]} s={[0.04, 0.72, 0.02]} c="#ffffff" />
			<IBox p={[0, -0.42, 0.06]} s={[1.2, 0.05, 0.14]} c="#ffffff" />
		</group>
		{/* counter: cabinet + wooden top that catches hatched shadows */}
		<IBox p={[0, TOP / 2 - 0.02, 0]} s={[3.2, TOP - 0.04, 1.1]} c="#8fc6b2" />
		{[-1.05, 0, 1.05].map((x) => (
			<group key={x}>
				<IBox p={[x, TOP / 2, 0.556]} s={[0.98, TOP - 0.18, 0.012]} c="#9dd0bd" />
				<IBox p={[x + 0.36, TOP - 0.25, 0.57]} s={[0.12, 0.025, 0.025]} c="#e6e0d0" />
			</group>
		))}
		<IBox p={[0, TOP - 0.02, 0]} s={[3.3, 0.04, 1.15]} c="#d9ad74" />
		<HatchCatcher p={[0, TOP + 0.001, 0]} r={[-Math.PI / 2, 0, 0]} size={[3.3, 1.15]} c="#d9ad74" rep={[2, 1]} />
		{/* props */}
		<Tap handleRot={handleRot} />
		<Glass level={level} />
		{DRIPS.map((d, i) => (
			<Drop key={i} t={t} t0={d} to={GLASS[1] + 0.006 + 0.26 * level} />
		))}
		<ICyl p={[0.85, TOP + 0.12, -0.15]} rt={0.12} rb={0.1} h={0.24} c="#e98b5a" />
		{[0, 1, 2, 3, 4].map((i) => (
			<ISphere key={i} p={[0.85 + Math.cos(i * 1.3) * 0.08, TOP + 0.34 + (i % 2) * 0.06, -0.15 + Math.sin(i * 1.3) * 0.08]} rad={0.08} c="#6fb05a" ol={0.4} />
		))}
		<IBox p={[-0.75, TOP + 0.015, 0.15]} r={[0, 0.25, 0]} s={[0.5, 0.03, 0.32]} c="#e8c48a" />
		<ICyl p={[-0.45, TOP + 0.07, -0.25]} rt={0.06} h={0.14} c="#f2f0ea" />
		<ITorus p={[-0.38, TOP + 0.08, -0.25]} r={[0, 0, Math.PI / 2]} R={0.035} t={0.01} arc={Math.PI} c="#f2f0ea" />
		{children}
	</group>
);

// ---------------- 75 bathtubs ----------------
const Tub: React.FC<{p: V3; fill: number}> = ({p, fill}) => (
	<group position={p}>
		{/* rounded tub: box middle + two half-round ends, rim, inner shadow, water, gold feet + tap */}
		<IBox p={[0, 0.33, 0]} s={[1.1, 0.5, 0.76]} c="#f6f5f0" lineW={2.6} />
		{[-0.55, 0.55].map((x) => (
			<ICyl key={x} p={[x, 0.33, 0]} rt={0.38} h={0.5} c="#f6f5f0" lineW={2.6} />
		))}
		<IBox p={[0, 0.585, 0]} s={[1.1, 0.012, 0.6]} c="#d9dcdc" edges={false} shadow={false} />
		{[-0.55, 0.55].map((x) => (
			<ICyl key={x} p={[x, 0.586, 0]} rt={0.3} h={0.012} c="#d9dcdc" edges={false} ol={0} shadow={false} />
		))}
		{fill > 0.02 && (
			<group position={[0, 0.592 + 0.001, 0]}>
				<IBox p={[0, 0, 0]} s={[1.1 * fill + 0.001, 0.008, 0.58]} c="#7dbbea" edges={false} shadow={false} />
				<ICyl p={[-0.55 * fill, 0, 0]} rt={0.29 * fill} h={0.008} c="#7dbbea" edges={false} ol={0} shadow={false} />
				<ICyl p={[0.55 * fill, 0, 0]} rt={0.29 * fill} h={0.008} c="#7dbbea" edges={false} ol={0} shadow={false} />
			</group>
		)}
		{[-0.62, 0.62].map((x) => [-0.24, 0.24].map((z) => <ISphere key={`${x}${z}`} p={[x, 0.06, z]} rad={0.07} c="#d4a63a" ol={0.4} />))}
		<ICyl p={[0.82, 0.7, 0]} rt={0.03} h={0.22} c="#d4a63a" />
		<ICyl p={[0.76, 0.8, 0]} r={[0, 0, Math.PI / 2]} rt={0.025} h={0.14} c="#d4a63a" />
	</group>
);
const TUBS: V3[] = Array.from({length: 75}, (_, i) => [((i % 15) - 7) * 2.0, 0, (Math.floor(i / 15) - 2) * 1.4]);
const Field: React.FC<{t: number}> = ({t}) => (
	<group>
		<InkLights focus={[0, 0, 0]} area={18} sun={[6, 12, 8]} bg="#cfe3f2" />
		<PaintedSky p={[0, 8, -40]} w={140} h={44} />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[120, 80]} c="#9fd178" rep={[12, 8]} spacing={10} />
		{TUBS.map((p, i) => (
			<Tub key={i} p={p} fill={ease(k01(t, 8.4 + hash(i) * 1.2, 10.6 + hash(i * 3) * 0.8))} />
		))}
	</group>
);

// ---------------- the wrench fixes it ----------------
const Wrench: React.FC<{p: V3; rot: number}> = ({p, rot}) => (
	<group position={p} rotation={[0, rot, 0]}>
		<IBox p={[0.26, 0, 0]} s={[0.42, 0.035, 0.06]} c="#9aa4ae" />
		<ITorus p={[0.0, 0, 0]} r={[Math.PI / 2, 0, 0]} R={0.06} t={0.022} arc={Math.PI * 1.4} c="#9aa4ae" />
		<IBox p={[0.4, 0, 0]} s={[0.14, 0.045, 0.075]} c="#e05a4a" />
	</group>
);

const Scene: React.FC<{c: ShotCtx; t0: number; kind: 'kitchen' | 'field' | 'fix'}> = ({c, t0, kind}) => {
	const t = t0 + c.f / 30;
	if (kind === 'field') return <Field t={t} />;
	const level = kind === 'fix' ? 0.82 : t < 4.2 ? 0.08 + t * 0.01 : 0.12 + ease(k01(t, 4.4, 8.0)) * 0.72;
	const wr = kind === 'fix' ? ease(k01(t, 12.4, 13.6)) : 0;
	return (
		<Kitchen t={t} level={level} handleRot={-wr * 1.4}>
			{kind === 'fix' && <Wrench p={[0, TOP + 0.66 + (1 - ease(k01(t, 12.0, 12.4))) * 0.6, -0.12]} rot={-wr * 1.4} />}
		</Kitchen>
	);
};
const S = (at: number, kind: 'kitchen' | 'field' | 'fix', cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={at} kind={kind} />});
const SHOTS: Shot[] = [
	// one drip, every second: slow push in on the tap
	S(0, 'kitchen', [K([1.3, 1.9, 2.2], [0, 1.25, 0.1], 36), K([0.8, 1.6, 1.4], [0.02, 1.2, 0.15], 32)]),
	// time-lapse: the glass fills (camera drifts lower)
	S(4.2, 'kitchen', [K([-1.4, 2.0, 2.4], [0, 1.1, 0.1], 38), K([-0.9, 1.5, 1.6], [0.02, 1.1, 0.15], 34)], 'dissolve'),
	// fly-through: a field of 75 bathtubs, pull back to reveal
	S(8.2, 'field', [K([0.9, 1.5, 3.4], [0, 0.5, 1.4], 40), K([0, 15, 24], [0, 0, -1], 44)], 'zoom'),
	// fix it: the wrench turns the handle, the drips stop
	S(12.0, 'fix', [K([1.0, 1.8, 1.9], [0, 1.35, 0], 36), K([0.7, 1.7, 1.5], [0, 1.4, 0], 32)], 'zoom'),
];

const CAPS: Cap[] = [
	{t0: 0.5, t1: 2.0, text: 'one drip'},
	{t0: 2.1, t1: 4.1, text: 'every second'},
	{t0: 4.4, t1: 6.0, text: 'for one year'},
	{t0: 6.0, t1: 8.1, text: '11,000 liters', color: 'blue', big: true},
	{t0: 8.5, t1: 11.9, text: "that's 75 bathtubs"},
	{t0: 10.0, t1: 11.9, text: 'wasted', color: 'red', row: 1},
	{t0: 12.3, t1: 14.8, text: 'just fix the drip'},
];

export const InkTest: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('inktest/sound.wav')} />
	</InkFrame>
);
