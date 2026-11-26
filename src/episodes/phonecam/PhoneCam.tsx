/**
 * "Build a Phone Camera" (build-it-from-scratch, user's ElevenLabs voice). One world: a workbench.
 * A cardboard pinhole box grows into a real camera (lens, sensor + pixel buckets, colour filters, processor,
 * voice-coil focus, gyro stabilisation, IR filter, lens stack, multi-frame shutter), then shrinks into a module
 * that clips onto a phone's main board. Every part arrives and is fitted on screen; named parts flash lime.
 * The phone is a generic modern "Pro" style phone (no brand logo).
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {Arrow, HatchCatcher, ICyl, ILathe, InkLights, IRBox, ISphere, ITorus, ITube, PaintedSky, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow, Label} from '../../engine/low/Kit';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/phonecam/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const PHONECAM_FRAMES = Math.ceil(timings.duration * 30) + 30;
const sec = (a: string) => tl.seconds(a);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const LIME = '#c8f03c';
const RED = '#e0262a';
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const fl = (t: number, at: number, dur = 1.1) => {
	const x = (t - at) / dur;
	if (x < 0 || x > 1) return 0;
	return Math.min(1, x / 0.12, (1 - x) / 0.3);
};
const flash = (base: string, t: number, ats: number[]) => mixC(base, LIME, Math.max(0, ...ats.map((a) => fl(t, a))));
const snap = (t: number, at: number, d = 0.3) => {
	const x = k01(t, at, at + d);
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	const c = 1.7;
	return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

// ---------------- story times ----------------
const T = {
	poke: sec('l1@5'),
	rays: sec('l2'),
	paint: sec('l2@8'),
	upside: sec('l2@15'),
	dim: sec('l3@9'),
	bigger: sec('l4@2'),
	lens: sec('l5@1'),
	lensIn: sec('l5@3'),
	bend: sec('l5@10'),
	sharp: sec('l5@19'),
	vanish: sec('l6@3'),
	film: sec('l7@1'),
	sensorWord: sec('l7@7'),
	wallOut: sec('l8@1'),
	sensorIn: sec('l8@4'),
	buckets: sec('l8@13'),
	pixels: sec('l8@16'),
	charge: sec('l9@13'),
	more: sec('l9@14'),
	monitor: sec('l10@2'),
	bw: sec('l10@9'),
	tiles: sec('l11@4'),
	red: sec('l11@5'),
	green: sec('l11@6'),
	blue: sec('l11@8'),
	twice: sec('l11@10'),
	cpu: sec('l12@3'),
	fill: sec('l12@4'),
	focus: sec('l13@1'),
	far: sec('l13@5'),
	coil: sec('l14@1'),
	magnets: sec('l14@11'),
	current: sec('l14@15'),
	slide: sec('l14@23'),
	shake: sec('l15@2'),
	gyro: sec('l15@7'),
	motors: sec('l15@13'),
	shiftLens: sec('l15@15'),
	shiftSensor: sec('l15@20'),
	ir: sec('l16@4'),
	irWrong: sec('l16@7'),
	irFilter: sec('l16@14'),
	fringe: sec('l17@3'),
	stack: sec('l17@7'),
	stackDone: sec('l17@15'),
	shutter: sec('l18@4'),
	several: sec('l18@9'),
	blend: sec('l18@17'),
	shrink: sec('l19@1'),
	thumb: sec('l20@7'),
	pixel: sec('l20@10'),
	hair: sec('l20@18'),
	clip: sec('l21'),
	ribbon: sec('l21@10'),
	tuck: sec('l21@13'),
	congrats: sec('l22'),
};

// ---------------- the picture (what the camera sees) ----------------
type PicOpts = {blurNear: number; blurFar: number; bright: number; gray?: boolean; tint?: string; fringe?: number; double?: number};
const picture = (key: string, o: PicOpts) =>
	tex(`pc-pic-${key}`, 320, 256, (c, W, H) => {
		const draw = (dx: number, alpha: number, ch?: 'r' | 'b') => {
			c.save();
			c.globalAlpha = alpha;
			if (ch) c.globalCompositeOperation = 'lighter';
			// far layer: sky + hills + little house
			c.filter = `blur(${o.blurFar}px)`;
			const g = c.createLinearGradient(0, 0, 0, H);
			g.addColorStop(0, ch === 'r' ? '#ff8080' : ch === 'b' ? '#8080ff' : '#9fd0f0');
			g.addColorStop(1, ch ? '#000' : '#f4e6c8');
			c.fillStyle = g;
			c.fillRect(dx, 0, W, H);
			c.fillStyle = '#7cb85a';
			c.beginPath();
			c.ellipse(W * 0.25 + dx, H * 0.75, W * 0.5, H * 0.25, 0, 0, Math.PI * 2);
			c.fill();
			c.fillStyle = '#f3e6cf';
			c.fillRect(W * 0.66 + dx, H * 0.5, 50, 36);
			c.fillStyle = '#c4553e';
			c.beginPath();
			c.moveTo(W * 0.66 - 6 + dx, H * 0.5);
			c.lineTo(W * 0.66 + 25 + dx, H * 0.5 - 24);
			c.lineTo(W * 0.66 + 56 + dx, H * 0.5);
			c.fill();
			// near layer: cactus in a pot with a red flower
			c.filter = `blur(${o.blurNear}px)`;
			c.fillStyle = '#c86a3a';
			c.fillRect(W * 0.38 + dx, H * 0.74, 70, 50);
			c.fillStyle = '#3f9a4a';
			c.fillRect(W * 0.43 + dx, H * 0.3, 34, 140);
			c.fillRect(W * 0.33 + dx, H * 0.45, 34, 18);
			c.fillRect(W * 0.33 + dx, H * 0.36, 14, 40);
			c.fillRect(W * 0.53 + dx, H * 0.52, 30, 16);
			c.fillRect(W * 0.6 + dx, H * 0.42, 14, 40);
			c.fillStyle = '#e0262a';
			c.beginPath();
			c.arc(W * 0.43 + 17 + dx, H * 0.29, 16, 0, Math.PI * 2);
			c.fill();
			c.restore();
		};
		c.fillStyle = '#000';
		c.fillRect(0, 0, W, H);
		if (o.fringe) {
			draw(-o.fringe, 1);
			draw(o.fringe, 0.5, 'r');
			draw(-o.fringe * 2, 0.4, 'b');
		} else {
			draw(0, 1);
			if (o.double) draw(o.double, 0.5);
		}
		c.filter = `brightness(${o.bright * 100}%)${o.gray ? ' grayscale(1)' : ''}`;
		c.drawImage(c.canvas, 0, 0);
		c.filter = 'none';
		if (o.tint) {
			c.globalCompositeOperation = 'multiply';
			c.fillStyle = o.tint;
			c.fillRect(0, 0, W, H);
			c.globalCompositeOperation = 'source-over';
		}
	});
const PICS = {
	dim: () => picture('dim', {blurNear: 7, blurFar: 7, bright: 0.38}),
	brightBlur: () => picture('bb', {blurNear: 14, blurFar: 14, bright: 0.85}),
	sharp: () => picture('sharp', {blurNear: 0, blurFar: 3, bright: 1}),
	gray: () => picture('gray', {blurNear: 0, blurFar: 3, bright: 1, gray: true}),
	farSharp: () => picture('far', {blurNear: 6, blurFar: 0, bright: 1}),
	shaky: () => picture('shaky', {blurNear: 2, blurFar: 3, bright: 1, double: 14}),
	ir: () => picture('ir', {blurNear: 0, blurFar: 3, bright: 1.1, tint: '#ff9ad0'}),
	fringe: () => picture('fringe', {blurNear: 1, blurFar: 3, bright: 1, fringe: 4}),
};
type PicKey = keyof typeof PICS;
/** which picture the monitor shows at time t */
const screenPic = (t: number): [PicKey, PicKey, number] => {
	if (t < T.fill) return ['gray', 'gray', 0];
	if (t < T.focus) return ['gray', 'sharp', ease(k01(t, T.fill, T.fill + 1.4))];
	if (t < T.far) return ['sharp', 'sharp', 0];
	if (t < T.slide) return ['sharp', 'farSharp', ease(k01(t, T.far + 0.3, T.far + 0.9))];
	if (t < T.shake) {
		const w = Math.sin((t - T.slide) * 6) > 0 ? 1 : 0;
		return ['farSharp', 'sharp', w];
	}
	if (t < T.shiftLens + 0.3) return ['shaky', 'shaky', 0];
	if (t < T.irWrong) return ['shaky', 'sharp', ease(k01(t, T.shiftLens + 0.3, T.shiftLens + 0.8))];
	if (t < T.irFilter + 0.5) return ['sharp', 'ir', ease(k01(t, T.irWrong, T.irWrong + 0.5))];
	if (t < T.fringe) return ['ir', 'sharp', ease(k01(t, T.irFilter + 0.5, T.irFilter + 1))];
	if (t < T.stackDone) return ['sharp', 'fringe', ease(k01(t, T.fringe, T.fringe + 0.5))];
	return ['fringe', 'sharp', ease(k01(t, T.stackDone, T.stackDone + 0.6))];
};
const Pic: React.FC<{a: PicKey; b: PicKey; k: number; w: number; h: number; flipY?: boolean; op?: number}> = ({a, b, k, w, h, flipY, op = 1}) => {
	const ta = PICS[a]();
	const tb = PICS[b]();
	return (
		<group scale={[1, flipY ? -1 : 1, 1]}>
			<mesh>
				<planeGeometry args={[w, h]} />
				<meshBasicMaterial map={ta} transparent opacity={op * (1 - k)} toneMapped={false} side={THREE.DoubleSide} />
			</mesh>
			{k > 0 && (
				<mesh position={[0, 0, 0.0005]}>
					<planeGeometry args={[w, h]} />
					<meshBasicMaterial map={tb} transparent opacity={op * k} toneMapped={false} side={THREE.DoubleSide} />
				</mesh>
			)}
		</group>
	);
};

// ---------------- the room: a bright desk by a big window ----------------
const DESK = 0.75;
const BOX_C: V3 = [0, DESK + 0.2, 0];
const HOLE: V3 = [0, DESK + 0.2, 0.255];
const CACTUS: V3 = [0, DESK, 0.78];
const MON: V3 = [0.82, DESK, -0.12];
const woodTex = () =>
	tex('pc2-wood', 512, 256, (c, W, H) => {
		c.fillStyle = '#d9b483';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 34; i++) {
			c.strokeStyle = `rgba(120,80,40,${0.08 + hash(i) * 0.1})`;
			c.lineWidth = 1 + hash(i * 3) * 2;
			c.beginPath();
			const y = hash(i * 7.1) * H;
			c.moveTo(0, y);
			c.bezierCurveTo(W * 0.3, y + 5, W * 0.6, y - 5, W, y + 2);
			c.stroke();
		}
	});
const plainTex = (key: string, col: string) =>
	tex(`pc2-plain-${key}`, 128, 128, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 60; i++) {
			c.fillStyle = `rgba(0,0,0,${0.015 + hash(i * 3.3) * 0.02})`;
			c.fillRect(hash(i) * W, hash(i * 7.7) * H, 2, 2);
		}
	});
const Room: React.FC<{t: number; small?: boolean}> = ({t, small}) => {
	const lampOn = t < T.vanish || t > T.vanish + 1.6 || Math.sin((t - T.vanish) * 18) > 0.3 ? 1 : 0;
	return (
		<group>
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#ffffff" map={plainTex('floor', '#c9b79a')} />
			{/* back wall with a big window */}
			{[
				[-2.1, 1.6, 2.2, 3.2],
				[2.1, 1.6, 2.2, 3.2],
			].map(([x, y, w, h], i) => (
				<HatchCatcher key={i} p={[x, y, -1.1]} size={[w, h]} c="#ffffff" rep={[1, 1]} map={plainTex('wall', '#eef2ea')} />
			))}
			<HatchCatcher p={[0, 0.45, -1.1]} size={[2.0, 0.9]} c="#ffffff" rep={[1, 1]} map={plainTex('wall', '#eef2ea')} />
			<HatchCatcher p={[0, 2.85, -1.1]} size={[2.0, 0.7]} c="#ffffff" rep={[1, 1]} map={plainTex('wall', '#eef2ea')} />
			<IRBox p={[0, 0.88, -1.08]} s={[2.1, 0.06, 0.12]} rad={0.01} c="#ffffff" paint={false} />
			{[-1.0, 0, 1.0].map((x) => (
				<IRBox key={x} p={[x, 1.7, -1.1]} s={[0.05, 1.7, 0.05]} rad={0.005} c="#ffffff" paint={false} />
			))}
			<IRBox p={[0, 2.52, -1.1]} s={[2.05, 0.05, 0.05]} rad={0.005} c="#ffffff" paint={false} />
			{/* the garden outside */}
			<PaintedSky p={[0, 6, -40]} w={120} h={40} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -20]}>
				<planeGeometry args={[80, 36]} />
				<meshLambertMaterial color="#8cc45e" />
			</mesh>
			{[[-3, -7], [2.5, -9], [6, -12], [-6, -14]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]} scale={1.2 + i * 0.2}>
					<ICyl p={[0, 0.9, 0]} rt={0.12} rb={0.18} h={1.8} c="#8a6236" />
					<ISphere p={[0, 2.4, 0]} rad={1.1} c="#6fae4a" />
					<ISphere p={[0.7, 2.0, 0.2]} rad={0.75} c="#79b852" />
				</group>
			))}
			<group position={[3.5, 0, -16]} scale={2.2}>
				<IRBox p={[0, 0.8, 0]} s={[2, 1.6, 1.6]} rad={0.02} c="#f3e6cf" />
				<ICyl p={[0, 2.0, 0]} rb={1.55} rt={0.001} h={0.8} seg={4} r={[0, Math.PI / 4, 0]} c="#c4553e" />
			</group>
			{/* desk */}
			<mesh position={[0, DESK - 0.02, 0.1]} receiveShadow>
				<boxGeometry args={[2.4, 0.04, 1.1]} />
				<meshLambertMaterial map={woodTex()} />
			</mesh>
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, DESK + 0.0005, 0.1]} size={[2.4, 1.1]} c="#e8c895" map={woodTex()} />
			{[-1.12, 1.12].map((x) => [-0.38, 0.58].map((z) => <IRBox key={`${x}${z}`} p={[x, (DESK - 0.04) / 2, z]} s={[0.05, DESK - 0.04, 0.05]} rad={0.01} c="#ffffff" paint={false} />))}
			{/* desk lamp */}
			<group position={[-0.62, DESK, 0.75]}>
				<ICyl p={[0, 0.012, 0]} rt={0.08} h={0.024} c="#ffffff" paint={false} />
				<ITube pts={[[0, 0.02, 0], [0.02, 0.32, -0.04], [0.18, 0.46, 0.0]]} rad={0.01} c="#ffffff" ol={0.25} />
				<group position={[0.22, 0.44, 0.0]} rotation={[0, 0, -2.2]}>
					<ILathe pts={[[0.0, 0], [0.035, 0], [0.08, 0.09], [0.075, 0.09]]} c="#ffffff" double paint={false} />
				</group>
				{lampOn > 0 && <Glow p={[0.27, 0.38, 0]} s={0.5} c="#fff2c0" o={0.6} />}
				{lampOn > 0 && <pointLight position={[0.3, 0.34, 0]} intensity={1.4} distance={2.2} color="#fff0d0" />}
			</group>
			{/* the cactus */}
			{!small && (
				<group position={CACTUS}>
					<ILathe pts={[[0, 0], [0.06, 0], [0.075, 0.11], [0.08, 0.12], [0.07, 0.12]]} c="#d07a4a" double paint={false} />
					<ICyl p={[0, 0.115, 0]} rt={0.068} h={0.01} c="#6a4a2a" ol={0} />
					<ISphere p={[0, 0.25, 0]} sc={[1, 2.2, 1]} rad={0.055} c="#4aa85a" paint={false} />
					<ISphere p={[-0.07, 0.25, 0]} sc={[0.8, 1.6, 0.8]} rad={0.03} c="#4aa85a" paint={false} />
					<ISphere p={[0.065, 0.22, 0]} sc={[0.8, 1.5, 0.8]} rad={0.028} c="#4aa85a" paint={false} />
					<ISphere p={[0, 0.38, 0]} rad={0.028} c={flash(RED, t, [T.bend + 0.4])} paint={false} />
				</group>
			)}
			{/* a mug + notebook: lived-in desk */}
			<group position={[-0.85, DESK, -0.1]}>
				<ILathe pts={[[0, 0], [0.04, 0], [0.042, 0.1], [0.038, 0.1]]} c="#4a7ae0" double paint={false} />
				<ITorus p={[0.048, 0.05, 0]} r={[0, 0, Math.PI / 2]} R={0.025} t={0.006} arc={Math.PI} c="#4a7ae0" />
			</group>
			<IRBox p={[-0.55, DESK + 0.008, 0.15]} r={[0, 0.3, 0]} s={[0.2, 0.016, 0.28]} rad={0.004} c="#e0524a" paint={false} />
		</group>
	);
};

// ---------------- the camera (a dark box) ----------------
const BOX = '#33373d';
const INSIDE = '#d9dde2';
const BoltIn: React.FC<{p: V3; at: number; t: number; r?: V3; s?: number}> = ({p, at, t, r, s = 1}) => {
	const k = ease(k01(t, at, at + 0.2));
	if (k <= 0) return null;
	return (
		<group position={p} rotation={r} scale={s}>
			<group position={[0, (1 - k) * 0.03, 0]} rotation={[0, (1 - k) * 6, 0]}>
				<ICyl p={[0, 0.004, 0]} rt={0.009} h={0.008} seg={6} c={flash('#b9bfc6', t, [at + 0.2])} edges={false} ol={0.3} />
			</group>
		</group>
	);
};
const Rays: React.FC<{t: number}> = ({t}) => {
	const grow = ease(k01(t, T.rays + 0.2, T.rays + 1.4));
	if (grow <= 0 || t > T.film) return null;
	const lensMode = t > T.bend;
	const top: V3 = [0, CACTUS[1] + 0.38, CACTUS[2]];
	const bot: V3 = [0, CACTUS[1] + 0.02, CACTUS[2]];
	const col = '#ffc21f';
	const seg = (a: V3, b: V3, k: number) => <ITube pts={[a, [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]]} rad={0.004} c={col} ol={0} />;
	if (!lensMode) {
		const k1 = Math.min(1, grow * 2);
		const k2 = Math.max(0, grow * 2 - 1);
		return (
			<group>
				{seg(top, HOLE, k1)}
				{seg(bot, HOLE, k1)}
				{k2 > 0 && seg(HOLE, [0, BOX_C[1] - 0.11, -0.24], k2)}
				{k2 > 0 && seg(HOLE, [0, BOX_C[1] + 0.12, -0.24], k2)}
			</group>
		);
	}
	return (
		<group>
			{[-0.05, 0, 0.05].map((dy, i) => {
				const k = ease(k01(t, T.bend + i * 0.1, T.bend + 0.9));
				const m: V3 = [0, HOLE[1] + dy, HOLE[2]];
				return (
					<group key={i}>
						<ITube pts={[top, m]} rad={0.0035} c={flash(col, t, [T.sharp])} ol={0} />
						{k > 0 && seg(m, [0, BOX_C[1] - 0.11, -0.24], k)}
					</group>
				);
			})}
			{t > T.sharp - 0.2 && <Glow p={[0.005, BOX_C[1] - 0.11, -0.238]} s={0.07} c="#fff2a0" o={0.9} />}
		</group>
	);
};
const GX = 16;
const GY = 12;
const PIX = 0.016;
const cellBright = (i: number, j: number) => {
	const u = (i + 0.5) / GX;
	const v = 1 - (j + 0.5) / GY;
	const cactus = Math.abs(u - 0.5) < 0.08 && v > 0.25 && v < 0.75;
	const flower = Math.hypot(u - 0.5, v - 0.72) < 0.08;
	return flower ? 0.9 : cactus ? 0.35 : 0.6 + hash(i * 7 + j) * 0.35;
};
const BAYER = (i: number, j: number) => (j % 2 === 0 ? (i % 2 === 0 ? 'R' : 'G') : i % 2 === 0 ? 'G' : 'B');
const Sensor: React.FC<{t: number}> = ({t}) => {
	const fillK = ease(k01(t, T.buckets + 0.6, T.charge));
	const col = (c: string) => (c === 'R' ? flash('#e0524a', t, [T.red]) : c === 'G' ? flash('#4ab85a', t, [T.green, T.twice]) : flash('#4a6ae0', t, [T.blue]));
	return (
		<group>
			<IRBox s={[0.42, 0.34, 0.012]} rad={0.006} c="#2f6a3a" paint={false} />
			<IRBox p={[0, 0, 0.008]} s={[0.29, 0.22, 0.006]} rad={0.003} c={flash('#2a2e33', t, [T.sensorIn + 0.3])} paint={false} />
			{Array.from({length: 14}, (_, i) => (
				<IRBox key={i} p={[-0.18 + i * 0.0277, -0.155, 0.007]} s={[0.012, 0.018, 0.002]} rad={0.001} c="#e0b23a" edges={false} paint={false} />
			))}
			<group position={[0.17, 0.13, 0.01]}>
				<IRBox s={[0.06, 0.06, 0.012]} rad={0.004} c={flash('#1d2126', t, [T.cpu])} paint={false} />
				<Label id="pc2-cpu" text="CPU" p={[0, 0, 0.007]} w={0.05} h={0.02} bg="transparent" fg="#c9ced4" size={0.8} />
				{fl(t, T.cpu) > 0 && <Glow p={[0, 0, 0.01]} s={0.18} c={LIME} o={0.6 * fl(t, T.cpu)} />}
			</group>
			{Array.from({length: GX * GY}, (_, n) => {
				const i = n % GX;
				const j = Math.floor(n / GX);
				const x = (i - (GX - 1) / 2) * PIX;
				const y = (j - (GY - 1) / 2) * PIX;
				const lvl = fillK * cellBright(i, j);
				const tk = snap(t, T.tiles + j * 0.13 + i * 0.012, 0.22);
				return (
					<group key={n} position={[x, y, 0.012]}>
						<IRBox p={[0, 0, 0.004]} s={[PIX * 0.82, PIX * 0.82, 0.008]} rad={0.0015} c={flash('#8d949c', t, [T.buckets + (i + j) * 0.015])} edges={false} ol={0.1} paint={false} />
						{lvl > 0.02 && <IRBox p={[0, 0, 0.0085]} s={[PIX * 0.6 * lvl + 0.001, PIX * 0.6 * lvl + 0.001, 0.0008]} rad={0.0003} c="#ffd23f" edges={false} ol={0} paint={false} />}
						{t > T.charge && lvl > 0.3 && <ISphere p={[0, 0, 0.0105]} rad={0.0022 * (0.6 + lvl) * snap(t, T.charge + n * 0.002, 0.2)} c="#2a5ad8" ol={0.15} paint={false} />}
						{tk > 0 && <IRBox p={[0, 0, 0.011 + (1 - tk) * 0.05]} s={[PIX * 0.88, PIX * 0.88, 0.002]} rad={0.0008} c={col(BAYER(i, j))} edges={false} ol={0.08} paint={false} />}
					</group>
				);
			})}
		</group>
	);
};
const LENS_SHAPES: [number, number][][] = [
	[[0, -0.012], [0.05, -0.004], [0.055, 0], [0.05, 0.006], [0, 0.014]],
	[[0, 0.008], [0.046, -0.006], [0.053, 0], [0.046, 0.008], [0, -0.004]],
	[[0, -0.004], [0.036, 0.006], [0.05, -0.006], [0.053, 0], [0.036, 0.01], [0, 0.004]],
	[[0, 0.01], [0.028, 0.004], [0.05, 0.012], [0.053, 0], [0.036, -0.01], [0, -0.006]],
	[[0, -0.008], [0.04, 0.008], [0.054, -0.004], [0.054, 0.004], [0.04, 0.012], [0, 0.006]],
	[[0, 0.006], [0.045, 0.012], [0.055, 0], [0.045, -0.008], [0, -0.002]],
];
/** everything bolted to the front wall around the lens: frame, coil, magnets, motors */
const FrontModule: React.FC<{t: number; sx: number; sy: number; stab: number}> = ({t, sx, sy, stab}) => {
	const f = t * 30;
	const lensK = snap(t, T.lens + 0.4, 0.35);
	const lensSlide = t > T.slide && t < T.shake ? Math.sin((t - T.slide) * 6) * 0.02 : 0;
	const single = t < T.stack + 0.2;
	const frameK = snap(t, T.magnets - 0.5, 0.3);
	return (
		<group position={[0, 0, 0.255]}>
			{/* mounting frame (square plate screwed to the wall) */}
			{frameK > 0 && (
				<group position={[0, 0, 0.012 + (1 - frameK) * 0.25]}>
					<IRBox s={[0.3, 0.3, 0.012]} rad={0.01} c="#5d646c" paint={false} />
					{[-1, 1].map((a) => [-1, 1].map((b) => <BoltIn key={`${a}${b}`} p={[a * 0.13, b * 0.13, 0.007]} r={[Math.PI / 2, 0, 0]} at={T.magnets - 0.2 + (a + b + 2) * 0.04} t={t} />))}
				</group>
			)}
			{/* magnets clamped to the frame, either side of the lens */}
			{t > T.magnets - 0.2 &&
				[-1, 1].map((sd) => (
					<group key={sd} position={[sd * 0.105, 0, 0.045 + (1 - snap(t, T.magnets - 0.2 + (sd + 1) * 0.06, 0.3)) * 0.25]}>
						<IRBox s={[0.04, 0.12, 0.05]} rad={0.006} c={flash(sd > 0 ? '#e0524a' : '#4a7ae0', t, [T.magnets + 0.2])} paint={false} />
						<Label id={`pc2-mag${sd}`} text={sd > 0 ? 'N' : 'S'} p={[0, 0, 0.026]} w={0.03} h={0.03} bg="transparent" fg="#ffffff" size={0.9} />
					</group>
				))}
			{/* stabilisation motors on the frame, above and below */}
			{t > T.motors - 0.2 &&
				[-1, 1].map((sd) => (
					<group key={sd} position={[0, sd * 0.11, 0.04 + (1 - snap(t, T.motors - 0.2 + (sd + 1) * 0.06, 0.3)) * 0.25]}>
						<IRBox s={[0.08, 0.04, 0.04]} rad={0.006} c={flash('#8d949c', t, [T.motors + 0.2])} paint={false} />
						<ICyl p={[0, -sd * 0.024, 0]} rt={0.008} h={0.01} c="#c9ced4" edges={false} />
					</group>
				))}
			{/* lens barrel through the hole (lenses inside), moves for focus + stabilisation */}
			{lensK > 0 && (
				<group position={[-sx * stab, -sy * stab, (1 - lensK) * 0.35 + lensSlide]}>
					<ICyl r={[Math.PI / 2, 0, 0]} p={[0, 0, 0.0]} rt={0.062} h={0.13} c={flash('#2a2e33', t, [T.lensIn])} ghost={0.6} />
					{single ? (
						<group rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}>
							<ILathe pts={[[0, -0.022], [0.05, -0.006], [0.055, 0], [0.05, 0.006], [0, 0.022]]} c={flash(t > T.fringe && t < T.stack ? '#f0b0b0' : '#d8f0fa', t, [T.lensIn, T.bend])} ghost={0.8} edge={80} />
						</group>
					) : (
						LENS_SHAPES.map((pts, i) => {
							const k = snap(t, T.stack + i * 0.38, 0.3);
							if (k <= 0) return null;
							return (
								<group key={i} position={[0, 0, 0.05 - i * 0.02 + (1 - k) * 0.3]} rotation={[Math.PI / 2, 0, 0]}>
									<ILathe pts={pts} c={flash('#d8f0fa', t, [T.stack + i * 0.38 + 0.25])} ghost={0.85} edge={80} />
								</group>
							);
						})
					)}
					{/* voice coil wound round the barrel */}
					{t > T.coil && (
						<ITube
							pts={Array.from({length: Math.max(3, Math.floor(ease(k01(t, T.coil, T.coil + 1.1)) * 80))}, (_, i) => {
								const a = i * 0.45;
								return [Math.cos(a) * 0.066, Math.sin(a) * 0.066, 0.055 - i * 0.0006] as V3;
							})}
							rad={0.0022}
							c={flash('#d07a3a', t, [T.coil + 1.0])}
							ol={0}
						/>
					)}
					{t > T.current && t < T.shake &&
						Array.from({length: 6}, (_, i) => {
							const a = f * 0.25 + i;
							return <ISphere key={i} p={[Math.cos(a) * 0.066, Math.sin(a) * 0.066, 0.03]} rad={0.005} c="#ffd23f" ol={0.2} />;
						})}
				</group>
			)}
		</group>
	);
};
const BigCamera: React.FC<{t: number}> = ({t}) => {
	const f = t * 30;
	const holeR = t < T.poke + 0.25 ? 0 : t < T.bigger ? 0.012 : t < T.lensIn ? lerp(0.012, 0.045, ease(k01(t, T.bigger, T.bigger + 0.4))) : 0.062;
	const shake = t > T.shake && t < T.shiftLens + 0.6 ? 0.012 : 0;
	const sx = Math.sin(f * 1.9) * shake;
	const sy = Math.cos(f * 2.3) * shake;
	const stab = ease(k01(t, T.shiftLens, T.shiftLens + 0.4));
	const wallOut = ease(k01(t, T.wallOut, T.wallOut + 0.5));
	const sensorK = snap(t, T.sensorIn, 0.35);
	const sensorShift = t > T.shiftSensor && t < T.ir ? -sx * 1.5 : 0;
	const irK = ease(k01(t, T.irFilter, T.irFilter + 0.35));
	return (
		<group position={[sx, sy, 0]}>
			{/* the dark box: walls with a light inside, near side cut away */}
			<IRBox p={[0, -0.195, 0]} s={[0.5, 0.012, 0.5]} rad={0.003} c={BOX} paint={false} />
			<IRBox p={[0, 0.195, 0]} s={[0.5, 0.012, 0.5]} rad={0.003} c={BOX} paint={false} />
			<IRBox p={[0, 0.188, 0]} s={[0.48, 0.002, 0.48]} rad={0.001} c={INSIDE} paint={false} edges={false} ol={0} />
			<IRBox p={[-0.245, 0, 0]} s={[0.012, 0.4, 0.5]} rad={0.003} c={BOX} paint={false} />
			<IRBox p={[-0.238, 0, 0]} s={[0.002, 0.38, 0.48]} rad={0.001} c={INSIDE} paint={false} edges={false} ol={0} />
			<IRBox p={[0, -0.188, 0]} s={[0.48, 0.002, 0.48]} rad={0.001} c={INSIDE} paint={false} edges={false} ol={0} />
			<IRBox p={[0, 0, 0.247]} s={[0.5, 0.4, 0.012]} rad={0.003} c={BOX} paint={false} />
			{/* the hole */}
			{holeR > 0 && <ICyl p={[0, 0, 0.2545]} r={[Math.PI / 2, 0, 0]} rt={holeR} h={0.002} c={flash('#0a0a0a', t, [T.poke + 0.25, T.bigger + 0.4])} ol={0} edges={false} />}
			{/* back wall + the picture painted on it */}
			{wallOut < 1 && (
				<group position={[0, 0, -0.247 - wallOut * 0.6]}>
					<IRBox s={[0.5, 0.4, 0.012]} rad={0.003} c={BOX} paint={false} />
					<IRBox p={[0, 0, 0.0065]} s={[0.48, 0.38, 0.001]} rad={0.001} c={INSIDE} paint={false} edges={false} ol={0} />
					{t > T.paint && (
						<group position={[0, 0, 0.0075]}>
							<Pic a={t < T.bigger + 0.4 ? 'dim' : t < T.sharp ? 'dim' : 'brightBlur'} b={t < T.bigger + 0.4 ? 'dim' : t < T.sharp ? 'brightBlur' : 'sharp'} k={t < T.bigger + 0.4 ? 0 : t < T.sharp ? ease(k01(t, T.bigger + 0.4, T.bigger + 0.9)) : ease(k01(t, T.sharp, T.sharp + 0.5))} w={0.32} h={0.25} flipY op={ease(k01(t, T.paint, T.paint + 0.6)) * (t > T.vanish && t < T.vanish + 1.6 && Math.sin((t - T.vanish) * 18) <= 0.3 ? 0.05 : 1)} />
						</group>
					)}
					{t > T.upside && t < T.dim && <Arrow a={[0.2, 0.09, 0.02]} b={[0.2, -0.09, 0.02]} c={RED} rad={0.006} />}
				</group>
			)}
			{/* sensor board replaces the back wall, screwed in */}
			{sensorK > 0 && (
				<group position={[sensorShift, 0, -0.247 - (1 - sensorK) * 0.6]}>
					<Sensor t={t} />
					{[-1, 1].map((a) => [-1, 1].map((b) => <BoltIn key={`${a}${b}`} p={[a * 0.19, b * 0.15, 0.007]} r={[Math.PI / 2, 0, 0]} at={T.sensorIn + 0.35 + (a + b + 2) * 0.05} t={t} />))}
				</group>
			)}
			{/* IR-cut filter drops through a slit in the roof into rails */}
			{t > T.irFilter - 0.6 && (
				<group>
					{[-1, 1].map((sd) => (
						<IRBox key={sd} p={[sd * 0.2, -0.17, -0.19]} s={[0.04, 0.03, 0.02]} rad={0.003} c="#5d646c" paint={false} />
					))}
					<IRBox p={[0, 0.2, -0.19]} s={[0.36, 0.004, 0.012]} rad={0.001} c="#141414" paint={false} edges={false} ol={0} />
					{irK > 0 && (
						<group position={[0, 0.03 + (1 - irK) * 0.36, -0.19]}>
							<IRBox s={[0.36, 0.34, 0.004]} rad={0.003} c={flash('#7ad0f0', t, [T.irFilter + 0.35])} ghost={0.75} />
						</group>
					)}
				</group>
			)}
			<FrontModule t={t} sx={sx} sy={sy} stab={stab} />
			{t > T.shiftLens && t < T.ir && <Arrow a={[0.24, 0.0, 0.33]} b={[0.12, 0.0, 0.33]} c={LIME} rad={0.006} />}
			{/* gyroscope standing on the roof */}
			{t > T.gyro - 0.2 && (
				<group position={[0.12, 0.2 + (1 - snap(t, T.gyro - 0.2, 0.3)) * 0.3, -0.1]}>
					<ICyl p={[0, 0.006, 0]} rt={0.03} h={0.012} c="#3a3f46" paint={false} />
					<ICyl p={[0, 0.03, 0]} rt={0.004} h={0.04} c="#9aa2aa" edges={false} />
					<group position={[0, 0.07, 0]}>
						<ITorus R={0.04} t={0.004} c={flash('#c9a24a', t, [T.gyro + 0.2])} ol={0.2} r={[0, f * 0.05, 0]} />
						<ITorus R={0.033} t={0.004} c={flash('#c9a24a', t, [T.gyro + 0.2])} ol={0.2} r={[Math.PI / 2, f * 0.08, 0]} />
						<group rotation={[0, f * 0.6, 0]}>
							<ICyl rt={0.022} h={0.008} c={flash('#c9ced4', t, [T.gyro + 0.2])} />
						</group>
					</group>
				</group>
			)}
			{/* shutter button on the roof */}
			{t > T.shutter - 1.2 && (
				<group position={[-0.12, 0.2 + (1 - snap(t, T.shutter - 1.2, 0.3)) * 0.3, 0.12]}>
					<ICyl p={[0, 0.008, 0]} rt={0.04} h={0.016} c="#5d646c" paint={false} />
					<ICyl p={[0, 0.025 - Math.sin(Math.PI * k01(t, T.shutter, T.shutter + 0.3)) * 0.012, 0]} rt={0.028} h={0.02} c={flash(RED, t, [T.shutter])} paint={false} />
				</group>
			)}
			{/* infrared rays (dark red dashes) */}
			{t > T.ir && t < T.fringe &&
				[0, 1, 2].map((i) => {
					const k = ease(k01(t, T.ir + i * 0.12, T.ir + 0.6));
					const a: V3 = [-0.25, 0.22 + i * 0.03, 0.75];
					const b: V3 = [0, 0.02 * i, t > T.irFilter + 0.3 ? -0.185 : -0.235];
					return Array.from({length: 8}, (_, s) => {
						const u0 = s / 8;
						const u1 = u0 + 0.06;
						if (u1 > k) return null;
						return <ITube key={`${i}-${s}`} pts={[[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0), lerp(a[2], b[2], u0)], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1), lerp(a[2], b[2], u1)]]} rad={0.003} c="#a01a3a" ol={0} />;
					});
				})}
		</group>
	);
};
const Monitor: React.FC<{t: number}> = ({t}) => {
	const k = snap(t, T.monitor - 0.3, 0.35);
	if (k <= 0) return null;
	const [a, b, kk] = screenPic(t);
	const several = t > T.several && t < T.blend + 0.6;
	return (
		<group position={MON} rotation={[0, -0.6, 0]} scale={k}>
			<IRBox p={[0, 0.008, 0]} s={[0.18, 0.016, 0.12]} rad={0.006} c="#d9dde2" paint={false} />
			<IRBox p={[0, 0.14, -0.03]} s={[0.035, 0.26, 0.02]} rad={0.008} c="#d9dde2" paint={false} />
			<IRBox p={[0, 0.38, 0]} s={[0.5, 0.32, 0.02]} rad={0.01} c="#1d2126" paint={false} />
			<group position={[0, 0.38, 0.011]}>
				<Pic a={a} b={b} k={kk} w={0.47} h={0.29} />
			</group>
			{several &&
				[0, 1, 2, 3].map((i) => {
					const out = snap(t, T.several + i * 0.18, 0.25);
					const merge = ease(k01(t, T.blend, T.blend + 0.5));
					const x = lerp(0, (i - 1.5) * 0.12, out) * (1 - merge);
					return (
						<group key={i} position={[x, 0.62 - merge * 0.24, 0.03 + i * 0.002]} scale={out * (1 - merge * 0.4)}>
							<IRBox s={[0.11, 0.085, 0.004]} rad={0.004} c="#ffffff" paint={false} />
							<group position={[0, 0, 0.003]}>
								<Pic a="sharp" b="sharp" k={0} w={0.097} h={0.072} op={1} />
							</group>
						</group>
					);
				})}
		</group>
	);
};

// ---------------- the phone (generic modern "Pro" phone, no logo) ----------------
const PHONE_C: V3 = [0.42, DESK + 0.0045, 0.45];
const PW = 0.0755;
const PH = 0.155;
const PT = 0.0085;
const SLOT: V3 = [-0.022, 0.0, -0.058];
const REST: V3 = [-0.085, -PT / 2 + 0.0025, -0.04];
const STAND: V3 = [0.42, DESK, 0.32];
const Phone: React.FC<{t: number}> = ({t}) => {
	const arrive = ease(k01(t, T.shrink - 0.6, T.shrink + 0.2));
	if (arrive <= 0) return null;
	const lidOpen = 1 - ease(k01(t, T.tuck, T.tuck + 0.7));
	const ribbon = ease(k01(t, T.ribbon - 0.1, T.ribbon + 0.25));
	const modIn = ease(k01(t, T.clip, T.clip + 0.8));
	// at the end the phone is lifted onto its stand, back to us, then turns to show the photo
	const up = ease(k01(t, T.congrats - 0.1, T.congrats + 0.8));
	const turn = ease(k01(t, T.congrats + 1.2, T.congrats + 2.0));
	const slotP: V3 = [SLOT[0], PT / 2 - 0.0005, SLOT[2]];
	const hop = Math.sin(Math.PI * modIn) * 0.02;
	const modP: V3 = [lerp(REST[0], slotP[0], modIn), lerp(REST[1], slotP[1], modIn) + hop, lerp(REST[2], slotP[2], modIn)];
	const glass = '#e6874a';
	const pos: V3 = [lerp(PHONE_C[0] + (1 - arrive) * 0.6, STAND[0], up), lerp(PHONE_C[1], STAND[1] + 0.09, up), lerp(PHONE_C[2], STAND[2] + 0.01, up)];
	return (
		<group position={pos} rotation={[lerp(0, Math.PI / 2 - 0.25, up), 0, turn * Math.PI]}>
			{/* aluminium frame + screen (screen faces down until it turns) */}
			<IRBox p={[0, -0.0015, 0]} s={[PW, PT - 0.003, PH]} rad={0.009} c="#c86a34" paint={false} />
			{[-1, 1].map((sd) => (
				<IRBox key={`x${sd}`} p={[sd * (PW / 2 - 0.0012), PT / 2 - 0.0015, 0]} s={[0.0024, 0.003, PH - 0.012]} rad={0.0008} c="#c86a34" paint={false} edges={false} />
			))}
			{[-1, 1].map((sd) => (
				<IRBox key={`z${sd}`} p={[0, PT / 2 - 0.0015, sd * (PH / 2 - 0.0012)]} s={[PW - 0.012, 0.003, 0.0024]} rad={0.0008} c="#c86a34" paint={false} edges={false} />
			))}
			<IRBox p={[0, -PT / 2 + 0.0004, 0]} s={[PW - 0.002, 0.001, PH - 0.002]} rad={0.008} c="#141820" paint={false} edges={false} ol={0.2} />
			<group position={[0, -PT / 2 - 0.0003, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
				{turn > 0.5 ? <Pic a="sharp" b="sharp" k={0} w={PW - 0.008} h={PH - 0.012} /> : null}
			</group>
			{/* inside: main board + chips + battery */}
			<IRBox p={[0.006, PT / 2 - 0.0025, -0.045]} s={[0.056, 0.0008, 0.058]} rad={0.002} c="#2f6a3a" edges={false} paint={false} />
			{[[0.014, -0.05], [0.024, -0.032], [0.002, -0.03]].map(([x, z], i) => (
				<IRBox key={i} p={[x, PT / 2 - 0.0017, z]} s={[0.012, 0.0008, 0.01]} rad={0.001} c="#1d2126" edges={false} paint={false} />
			))}
			<IRBox p={[0, PT / 2 - 0.0018, 0.03]} s={[0.064, 0.0016, 0.084]} rad={0.004} c="#2a2e33" edges={false} paint={false} />
			<IRBox p={[0.006, PT / 2 - 0.0017, -0.052]} s={[0.007, 0.0008, 0.004]} rad={0.0005} c={flash('#e0b23a', t, [T.ribbon + 0.2])} edges={false} ol={0.2} paint={false} />
			{/* a little ruler next to the module */}
			{t > T.shrink + 0.9 && t < T.clip + 0.4 && (
				<group position={[REST[0] - 0.012, -PT / 2 + 0.0006, REST[2] + 0.035]}>
					<IRBox s={[0.01, 0.001, 0.05]} rad={0.0005} c="#f6f4ee" edges={false} ol={0.2} paint={false} />
					{Array.from({length: 6}, (_, i) => (
						<IRBox key={i} p={[0.003, 0.0006, -0.025 + i * 0.01]} s={[0.004, 0.0003, 0.0006]} rad={0.0001} c="#2a2622" edges={false} ol={0} paint={false} />
					))}
				</group>
			)}
			{/* the shrunk camera module */}
			<group position={modP}>
				{t > T.shrink + 1.0 && (
					<group>
						<IRBox s={[0.011, 0.005, 0.011]} rad={0.001} c={flash('#33373d', t, [T.thumb])} edges={false} ol={0.3} paint={false} />
						<ICyl p={[0, 0.0035, 0]} rt={0.0042} h={0.002} c="#1d2126" edges={false} ol={0.3} />
						<ICyl p={[0, 0.0047, 0]} rt={0.0032} h={0.0005} c="#7ad0f0" edges={false} ol={0} />
						<IRBox p={[0.009 + ribbon * 0.005, -0.0015 - ribbon * 0.0005, 0.0045]} s={[0.012 + ribbon * 0.006, 0.0004, 0.003]} rad={0.0002} c="#c88a2a" edges={false} ol={0} paint={false} />
					</group>
				)}
			</group>
			{/* back glass on a hinge, with the full-width camera bar */}
			<group position={[0, PT / 2, -PH / 2]} rotation={[-lidOpen * 1.9, 0, 0]}>
				<group position={[0, 0.0008, PH / 2]}>
					<IRBox s={[PW - 0.001, 0.0016, PH - 0.001]} rad={0.008} c={glass} paint={false} />
					<IRBox p={[0, 0.0026, -0.0585]} s={[PW - 0.002, 0.0036, 0.034]} rad={0.004} c="#dd7d42" paint={false} />
					{[[-0.022, -0.068], [-0.022, -0.05], [-0.007, -0.059]].map(([x, z], i) => (
						<group key={i} position={[x, 0.0052, z]}>
							<ICyl rt={0.0068} h={0.0024} c="#3a3f46" edges={false} ol={0.3} />
							<ICyl p={[0, 0.0013, 0]} rt={0.0052} h={0.0006} c="#141820" edges={false} ol={0} />
							<ISphere p={[0.0015, 0.0016, -0.0015]} rad={0.0012} c="#9ad0f0" ol={0} paint={false} />
						</group>
					))}
					<ICyl p={[0.022, 0.0048, -0.067]} rt={0.003} h={0.001} c="#fff6dc" edges={false} ol={0.3} />
					<ICyl p={[0.022, 0.0048, -0.052]} rt={0.0028} h={0.001} c="#1d2126" edges={false} ol={0.3} />
					{t > T.congrats + 0.8 && t < T.congrats + 1.3 && <Glow p={[0.022, 0.008, -0.067]} s={0.06} c="#ffffff" o={0.9} />}
				</group>
			</group>
		</group>
	);
};
/** phone stand on the desk (appears for the finale) */
const PhoneStand: React.FC<{t: number}> = ({t}) => {
	const k = snap(t, T.tuck + 0.6, 0.3);
	if (k <= 0) return null;
	return (
		<group position={STAND} scale={k}>
			<IRBox p={[0, 0.006, 0]} s={[0.1, 0.012, 0.08]} rad={0.004} c="#d9dde2" paint={false} />
			<IRBox p={[0, 0.06, -0.015]} r={[-0.25, 0, 0]} s={[0.09, 0.11, 0.008]} rad={0.003} c="#d9dde2" paint={false} />
			<IRBox p={[0, 0.016, 0.022]} s={[0.09, 0.01, 0.01]} rad={0.002} c="#d9dde2" paint={false} />
		</group>
	);
};
/** magnifying glass over the tiny module: a pixel grid with a giant hair inside the lens */
const Magnifier: React.FC<{t: number}> = ({t}) => {
	const k = snap(t, T.pixel - 0.3, 0.35);
	if (k <= 0 || t > T.clip) return null;
	const c: V3 = [PHONE_C[0] + REST[0], DESK + 0.11, PHONE_C[2] + REST[2]];
	return (
		<group position={c} scale={k}>
			{/* stand */}
			<ICyl p={[0.0, -0.105, -0.11]} rt={0.03} h={0.01} c="#3a3f46" paint={false} />
			<ITube pts={[[0, -0.1, -0.11], [0, -0.02, -0.11], [0, 0.0, -0.09]]} rad={0.004} c="#3a3f46" ol={0.2} />
			<group rotation={[-1.2, 0, 0]}>
				<ITorus R={0.085} t={0.006} c="#2a2622" />
				{/* the magnified view: colour pixels + a hair ~50 pixels wide */}
				<group position={[0, 0, 0.002]}>
					{Array.from({length: 22 * 22}, (_, n) => {
						const i = n % 22;
						const j = Math.floor(n / 22);
						const x = (i - 10.5) * 0.0075;
						const y = (j - 10.5) * 0.0075;
						if (Math.hypot(x, y) > 0.08) return null;
						return <IRBox key={n} p={[x, y, 0]} s={[0.0066, 0.0066, 0.001]} rad={0.0006} c={BAYER(i, j) === 'R' ? '#e0524a' : BAYER(i, j) === 'G' ? '#4ab85a' : '#4a6ae0'} edges={false} ol={0} paint={false} />;
					})}
					{t > T.hair - 0.4 && (
						<group position={[0, 0, 0.003 + (1 - snap(t, T.hair - 0.4, 0.3)) * 0.05]}>
							<mesh rotation={[0, 0, 0.5]}>
								<planeGeometry args={[0.16, 0.06]} />
								<meshBasicMaterial color={flash('#6b4423', t, [T.hair])} transparent opacity={0.92} />
							</mesh>
						</group>
					)}
				</group>
			</group>
		</group>
	);
};

// ---------------- scene ----------------
interface Look {
	focus?: V3;
	area?: number;
}
const Scene: React.FC<{c: ShotCtx; t0: number; L: Look}> = ({c, t0, L}) => {
	const t = t0 + c.f / 30;
	const sh = ease(k01(t, T.shrink, T.shrink + 1.0));
	const s = lerp(1, 0.022, sh);
	const target: V3 = [PHONE_C[0] + REST[0], DESK + 0.006, PHONE_C[2] + REST[2]];
	const pos: V3 = [lerp(BOX_C[0], target[0], sh), lerp(BOX_C[1], target[1], sh), lerp(BOX_C[2], target[2], sh)];
	const awl = k01(t, T.poke - 0.3, T.poke + 0.4);
	return (
		<group>
			<InkLights focus={L.focus ?? [0, 0.9, 0]} area={L.area ?? 1.6} sun={[1.4, 3, 2.6]} bg="#eef2ea" sunI={1.0} />
			<Room t={t} small={t > T.shrink + 0.5} />
			{t < T.shrink + 1.05 && (
				<group position={pos} scale={s}>
					<BigCamera t={t} />
				</group>
			)}
			{t < T.shrink && <Rays t={t} />}
			{awl > 0 && awl < 1 && (
				<group position={[0.0, HOLE[1], HOLE[2] + 0.2 - Math.sin(awl * Math.PI) * 0.16]} rotation={[Math.PI / 2, 0, 0]}>
					<ICyl p={[0, -0.1, 0]} rt={0.016} h={0.12} c="#e0262a" paint={false} />
					<ICyl p={[0, 0.0, 0]} rt={0.0001} rb={0.005} h={0.09} c="#9aa2aa" edges={false} />
				</group>
			)}
			{t > T.film - 0.1 && t < T.sensorWord + 0.6 && (
				<group position={[0.38, DESK, 0.25]} scale={snap(t, T.film - 0.1, 0.3)}>
					<ICyl p={[0, 0.05, 0]} rt={0.035} h={0.1} c="#ffd23f" paint={false} />
					<ICyl p={[0, 0.105, 0]} rt={0.012} h={0.012} c="#2a2622" />
					<IRBox p={[0.08, 0.035, 0]} s={[0.1, 0.07, 0.002]} rad={0.002} c="#4a3a2a" paint={false} />
				</group>
			)}
			{t > T.monitor - 0.1 && t < T.shrink && <ITube pts={[[0.05, DESK + 0.15, -0.26], [0.3, DESK + 0.01, -0.35], [0.6, DESK + 0.01, -0.25], [MON[0], DESK + 0.02, MON[2] - 0.03]]} rad={0.006} c="#2a2622" ol={0} />}
			<Monitor t={t} />
			<PhoneStand t={t} />
			<Phone t={t} />
			<Magnifier t={t} />
			{t > T.shrink + 0.2 && t < T.shrink + 1.4 && <Glow p={target} s={0.3} c="#ffffff" o={0.8 * (1 - k01(t, T.shrink + 0.6, T.shrink + 1.4))} />}
		</group>
	);
};
const S = (at: string, L: Look, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, fade: 5, scene: (c) => <Scene c={c} t0={sec(at)} L={L} />});
// framing rule: always show the whole object + some of the room (no wall filling the frame)
const SH: Shot[] = [
	S('l1', {}, [K([1.5, 1.35, 1.9], [0, 0.95, 0.2], 42), K([1.1, 1.15, 1.35], [0, 0.95, 0.25], 40, 'l1@8')]),
	S('l2', {}, [K([1.6, 1.2, 0.9], [0, 0.93, 0.15], 42), K([1.45, 1.1, 0.35], [-0.05, 0.95, -0.12], 42, 'l2@14')], 'zoom'),
	S('l3', {}, [K([1.4, 0.85, 1.75], [0, 1.0, 0.1], 44), K([1.2, 1.05, 0.45], [-0.05, 0.95, -0.15], 40, 'l3@9')], 'whip'),
	S('l4', {}, [K([1.3, 1.1, 0.7], [0, 0.95, 0.0], 42), K([1.15, 1.05, 0.4], [-0.05, 0.95, -0.15], 40, 'l4@6')], 'zoom'),
	S('l5', {}, [K([1.0, 1.15, 1.15], [0, 0.95, 0.2], 40), K([1.5, 1.05, 0.5], [0, 0.97, 0.15], 42, 'l5@8'), K([1.25, 1.05, 0.45], [-0.05, 0.95, -0.15], 40)], 'zoom'),
	S('l6', {}, [K([1.7, 1.4, 1.8], [-0.2, 0.95, 0.3], 42), K([1.5, 1.3, 1.6], [-0.2, 0.95, 0.3], 42)], 'whip'),
	S('l7', {}, [K([1.2, 1.15, 1.25], [0.25, 0.9, 0.2], 42), K([1.1, 1.1, 1.1], [0.2, 0.9, 0.1], 42)], 'whip'),
	S('l8', {}, [K([1.4, 1.3, -1.0], [0, 0.95, -0.25], 42), K([0.75, 1.02, 0.45], [-0.03, 0.95, -0.24], 42, 'l8@11'), K([0.62, 1.0, 0.35], [-0.03, 0.95, -0.24], 40)], 'zoom'),
	S('l9', {}, [K([0.6, 1.0, 0.33], [-0.03, 0.95, -0.24], 40), K([0.55, 0.99, 0.28], [-0.03, 0.95, -0.24], 38)], 'zoom'),
	S('l10', {}, [K([1.25, 1.2, 0.95], [0.6, 1.05, -0.12], 42), K([1.15, 1.18, 0.8], [0.7, 1.08, -0.12], 40)], 'whip'),
	S('l11', {}, [K([0.6, 1.0, 0.33], [-0.03, 0.95, -0.24], 40), K([0.55, 0.99, 0.28], [-0.03, 0.95, -0.24], 38)], 'zoom'),
	S('l12', {}, [K([1.05, 1.05, 0.25], [0.15, 0.97, -0.2], 42), K([1.3, 1.2, 0.95], [0.7, 1.08, -0.12], 40, 'l12@5')], 'whip'),
	S('l13', {}, [K([1.0, 1.15, 2.3], [0, 0.95, -0.4], 44), K([1.25, 1.2, 0.85], [0.7, 1.08, -0.12], 40, 'l13@6')], 'dissolve'),
	S('l14', {}, [K([0.75, 1.05, 1.15], [0, 0.95, 0.27], 40), K([0.65, 1.02, 1.0], [0, 0.95, 0.27], 38)], 'zoom'),
	S('l15', {}, [K([1.3, 1.3, 1.35], [0, 1.0, 0.1], 42), K([1.0, 1.35, 0.9], [0.05, 1.08, -0.05], 40, 'l15@12'), K([0.8, 1.05, 1.1], [0, 0.95, 0.27], 40)], 'whip'),
	S('l16', {}, [K([1.5, 1.2, 0.85], [-0.1, 0.93, 0.05], 42), K([0.75, 1.02, 0.45], [-0.03, 0.95, -0.2], 42, 'l16@12')], 'zoom'),
	S('l17', {}, [K([0.8, 1.05, 1.15], [0, 0.95, 0.25], 40), K([0.7, 1.03, 1.0], [0, 0.95, 0.25], 38)], 'zoom'),
	S('l18', {}, [K([0.9, 1.45, 1.1], [0, 1.05, 0.05], 42), K([1.35, 1.25, 0.95], [0.7, 1.12, -0.12], 40, 'l18@9')], 'whip'),
	S('l19', {focus: [0.3, 0.8, 0.3], area: 0.8}, [K([1.5, 1.4, 1.7], [0.1, 0.9, 0.1], 42), K([0.55, 0.92, 0.66], [0.335, 0.76, 0.41], 36)], 'dissolve'),
	S('l20', {focus: [0.34, 0.76, 0.41], area: 0.3}, [K([0.43, 0.85, 0.55], [0.335, 0.758, 0.41], 34), K([0.42, 0.84, 0.52], [0.335, 0.758, 0.41], 32)], 'zoom'),
	S('l20@9', {focus: [0.34, 0.8, 0.41], area: 0.4}, [K([0.52, 1.0, 0.8], [0.34, 0.83, 0.38], 40), K([0.5, 0.98, 0.76], [0.34, 0.83, 0.38], 40)], 'whip'),
	S('l21', {focus: [0.42, 0.76, 0.45], area: 0.4}, [K([0.6, 0.98, 0.7], [0.4, 0.755, 0.42], 38), K([0.56, 0.95, 0.66], [0.4, 0.755, 0.42], 36, 'l21@11'), K([0.62, 1.0, 0.75], [0.42, 0.76, 0.43], 38)], 'zoom'),
	S('l22', {focus: [0.42, 0.85, 0.33], area: 0.4}, [K([0.62, 0.95, 0.75], [0.42, 0.85, 0.33], 40), K([0.55, 0.92, 0.66], [0.42, 0.86, 0.33], 38)], 'dissolve'),
];
const CAPS: Cap[] = [
	{t0: sec('l1'), t1: sec('l1@5'), text: 'a dark box'},
	{t0: sec('l1@5'), t1: sec('l2'), text: 'poke a tiny hole'},
	{t0: sec('l2'), t1: sec('l2@8'), text: 'light squeezes through'},
	{t0: sec('l2@8'), t1: sec('l2@15'), text: 'paints a picture'},
	{t0: sec('l2@15'), t1: sec('l3'), text: 'upside down!', color: 'red'},
	{t0: sec('l3'), t1: sec('l3@5'), text: 'a camera!'},
	{t0: sec('l3@5'), t1: sec('l4'), text: 'dim + blurry', color: 'red'},
	{t0: sec('l4'), t1: sec('l4@7'), text: 'bigger hole: brighter'},
	{t0: sec('l4@8'), t1: sec('l5'), text: 'but blurrier', color: 'red'},
	{t0: sec('l5'), t1: sec('l5@7'), text: 'a lens'},
	{t0: sec('l5@7'), t1: sec('l5@19'), text: 'curved glass bends light'},
	{t0: sec('l5@19'), t1: sec('l6'), text: 'one sharp point'},
	{t0: sec('l6'), t1: sec('l6@9'), text: 'the picture vanishes', color: 'red'},
	{t0: sec('l6@9'), t1: sec('l7'), text: 'catch it'},
	{t0: sec('l7'), t1: sec('l7@4'), text: 'old cameras: film'},
	{t0: sec('l7@4'), t1: sec('l8'), text: 'yours: a sensor'},
	{t0: sec('l8'), t1: sec('l8@7'), text: 'replace the back wall'},
	{t0: sec('l8@7'), t1: sec('l8@15'), text: 'millions of light buckets'},
	{t0: sec('l8@15'), t1: sec('l9'), text: 'pixels', big: true},
	{t0: sec('l9'), t1: sec('l9@14'), text: 'light → electricity'},
	{t0: sec('l9@14'), t1: sec('l10'), text: 'more light, more charge', color: 'blue'},
	{t0: sec('l10'), t1: sec('l10@6'), text: 'only brightness', color: 'red'},
	{t0: sec('l10@6'), t1: sec('l11'), text: 'black and white', color: 'red'},
	{t0: sec('l11'), t1: sec('l11@10'), text: 'red, green, blue filters'},
	{t0: sec('l11@10'), t1: sec('l12'), text: '2x green', color: 'blue', big: true},
	{t0: sec('l12'), t1: sec('l13'), text: 'the processor fills in colour'},
	{t0: sec('l13'), t1: sec('l13@2'), text: 'focus'},
	{t0: sec('l13@2'), t1: sec('l14'), text: 'near vs far', color: 'red'},
	{t0: sec('l14'), t1: sec('l14@9'), text: 'a coil of wire'},
	{t0: sec('l14@9'), t1: sec('l14@15'), text: '+ magnets'},
	{t0: sec('l14@15'), t1: sec('l15'), text: 'the lens slides'},
	{t0: sec('l15'), t1: sec('l15@4'), text: 'hands shake', color: 'red'},
	{t0: sec('l15@4'), t1: sec('l15@12'), text: 'a gyroscope'},
	{t0: sec('l15@12'), t1: sec('l16'), text: 'motors move it back'},
	{t0: sec('l16'), t1: sec('l16@11'), text: 'infrared: wrong colours', color: 'red'},
	{t0: sec('l16@11'), t1: sec('l17'), text: 'an infrared filter'},
	{t0: sec('l17'), t1: sec('l17@6'), text: 'colours bend unevenly', color: 'red'},
	{t0: sec('l17@6'), t1: sec('l18'), text: '6-7 lenses stacked', color: 'blue'},
	{t0: sec('l18'), t1: sec('l18@9'), text: 'press the shutter'},
	{t0: sec('l18@9'), t1: sec('l19'), text: 'many shots → one photo'},
	{t0: sec('l19'), t1: sec('l20'), text: 'shrink it down', big: true},
	{t0: sec('l20'), t1: sec('l20@8'), text: 'smaller than a thumbnail'},
	{t0: sec('l20@8'), t1: sec('l21'), text: 'pixel: 50x thinner than a hair', color: 'blue'},
	{t0: sec('l21'), t1: sec('l21@12'), text: 'clip onto the main board'},
	{t0: sec('l21@12'), t1: sec('l22'), text: 'behind the glass'},
	{t0: sec('l22'), t1: sec('l22$') + 1.0, text: 'congratulations!', big: true},
	{t0: sec('l22@1'), t1: sec('l22$') + 1.0, text: 'you built a phone camera', row: 1},
];
export const PhoneCamera: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SH} tl={tl} real />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('phonecam/mix.wav')} />
	</InkFrame>
);
// keep useMemo import used by tooling
void useMemo;
