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
import {Arrow, HatchCatcher, ICyl, ILathe, InkLights, IRBox, ISphere, ITorus, ITube, V3} from '../../engine/ink/Ink';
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

// ---------------- the workshop ----------------
const BENCH = 0.9;
const BOX_C: V3 = [0, BENCH + 0.2, 0];
const HOLE: V3 = [0, BENCH + 0.2, 0.255];
const CACTUS: V3 = [0, BENCH, 0.78];
const MON: V3 = [0.72, BENCH, -0.1];
const pegTex = () =>
	tex('pc-peg', 512, 512, (c, W, H) => {
		c.fillStyle = '#d9b98a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#9a7a52';
		for (let x = 16; x < W; x += 32) for (let y = 16; y < H; y += 32) c.fillRect(x - 3, y - 3, 6, 6);
	});
const woodTex = () =>
	tex('pc-wood', 512, 256, (c, W, H) => {
		c.fillStyle = '#b8864f';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 40; i++) {
			c.strokeStyle = `rgba(90,55,25,${0.12 + hash(i) * 0.15})`;
			c.lineWidth = 1 + hash(i * 3) * 2;
			c.beginPath();
			const y = hash(i * 7.1) * H;
			c.moveTo(0, y);
			c.bezierCurveTo(W * 0.3, y + 6, W * 0.6, y - 6, W, y + 3);
			c.stroke();
		}
	});
const Workshop: React.FC<{t: number; small?: boolean}> = ({t, small}) => {
	const lampOn = t < T.vanish || t > T.vanish + 1.6 || Math.sin((t - T.vanish) * 18) > 0.3 ? 1 : 0;
	return (
		<group>
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#9a9488" rep={[4, 4]} />
			<HatchCatcher p={[0, 1.6, -1.0]} size={[6, 3.2]} c="#ffffff" map={pegTex()} />
			{/* bench */}
			<group>
				<mesh position={[0, BENCH - 0.025, 0]} receiveShadow>
					<boxGeometry args={[2.4, 0.05, 1.6]} />
					<meshLambertMaterial map={woodTex()} />
				</mesh>
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, BENCH + 0.0005, 0]} size={[2.4, 1.6]} c="#c8965f" map={woodTex()} />
				{[-1.1, 1.1].map((x) => [-0.7, 0.7].map((z) => <IRBox key={`${x}${z}`} p={[x, (BENCH - 0.05) / 2, z]} s={[0.07, BENCH - 0.05, 0.07]} rad={0.01} c="#8a5a34" />))}
			</group>
			{/* tools on the pegboard */}
			<group position={[-0.9, 1.7, -0.98]}>
				<IRBox s={[0.05, 0.3, 0.02]} rad={0.01} c="#e0262a" />
				<IRBox p={[0, -0.22, 0]} s={[0.02, 0.18, 0.015]} rad={0.004} c="#9aa2aa" />
			</group>
			<group position={[0.9, 1.8, -0.98]} rotation={[0, 0, 0.3]}>
				<IRBox s={[0.04, 0.34, 0.02]} rad={0.008} c="#4a7ae0" />
				<IRBox p={[0, 0.2, 0]} s={[0.12, 0.05, 0.02]} rad={0.008} c="#9aa2aa" />
			</group>
			<IRBox p={[-0.4, 2.0, -0.97]} s={[0.5, 0.35, 0.02]} rad={0.01} c="#2a3a5a" />
			<Label id="pc-poster" text="PINHOLE → PIXELS" p={[-0.4, 2.0, -0.955]} w={0.46} h={0.08} bg="transparent" fg="#ffd23f" size={0.6} />
			{/* desk lamp shining on the cactus */}
			<group position={[-0.55, BENCH, 0.85]}>
				<ICyl p={[0, 0.015, 0]} rt={0.09} h={0.03} c="#2a3a5a" />
				<ITube pts={[[0, 0.03, 0], [0.02, 0.35, -0.05], [0.18, 0.5, 0.0]]} rad={0.012} c="#2a3a5a" ol={0.2} />
				<group position={[0.22, 0.48, 0.0]} rotation={[0, 0, -2.2]}>
					<ILathe pts={[[0.0, 0], [0.04, 0], [0.09, 0.1], [0.085, 0.1]]} c="#2a3a5a" double />
				</group>
				{lampOn > 0 && <Glow p={[0.27, 0.42, 0]} s={0.6} c="#fff2c0" o={0.6} />}
				{lampOn > 0 && <pointLight position={[0.3, 0.38, 0]} intensity={1.6} distance={2.5} color="#fff0d0" />}
			</group>
			{/* the cactus (the scene) + far little house model */}
			{!small && (
				<group position={CACTUS}>
					<ILathe pts={[[0, 0], [0.06, 0], [0.075, 0.11], [0.08, 0.12], [0.07, 0.12]]} c="#c86a3a" double />
					<ICyl p={[0, 0.115, 0]} rt={0.068} h={0.01} c="#6a4a2a" ol={0} />
					<ISphere p={[0, 0.25, 0]} sc={[1, 2.2, 1]} rad={0.055} c="#3f9a4a" />
					<ISphere p={[-0.07, 0.25, 0]} sc={[0.8, 1.6, 0.8]} rad={0.03} c="#3f9a4a" />
					<ISphere p={[0.065, 0.22, 0]} sc={[0.8, 1.5, 0.8]} rad={0.028} c="#3f9a4a" />
					<ISphere p={[0, 0.38, 0]} rad={0.028} c={flash(RED, t, [T.bend + 0.4])} />
				</group>
			)}
			{!small && (
				<group position={[0.35, BENCH, 1.5]} scale={0.6}>
					<IRBox p={[0, 0.08, 0]} s={[0.2, 0.16, 0.16]} rad={0.01} c="#f3e6cf" />
					<ICyl p={[0, 0.2, 0]} rt={0.0} rb={0.15} h={0.1} seg={4} r={[0, Math.PI / 4, 0]} c="#c4553e" />
				</group>
			)}
		</group>
	);
};

// ---------------- the camera (box) ----------------
const WALL = '#c9a070';
const BoltIn: React.FC<{p: V3; at: number; t: number; r?: V3; s?: number}> = ({p, at, t, r, s = 1}) => {
	const k = ease(k01(t, at, at + 0.2));
	if (k <= 0) return null;
	return (
		<group position={p} rotation={r} scale={s}>
			<group position={[0, (1 - k) * 0.03, 0]} rotation={[0, (1 - k) * 6, 0]}>
				<ICyl p={[0, 0.004, 0]} rt={0.009} h={0.008} seg={6} c={flash('#8d949c', t, [at + 0.2])} edges={false} ol={0.3} />
			</group>
		</group>
	);
};
const Rays: React.FC<{t: number}> = ({t}) => {
	const grow = ease(k01(t, T.rays + 0.2, T.rays + 1.4));
	if (grow <= 0 || t > T.film) return null;
	const lensMode = t > T.bend;
	const pts: [V3, V3][] = [
		[[0, CACTUS[1] + 0.38, CACTUS[2]], [0, BOX_C[1] - 0.14, -0.243]],
		[[0, CACTUS[1] + 0.02, CACTUS[2]], [0, BOX_C[1] + 0.12, -0.243]],
	];
	const col = '#ffd23f';
	return (
		<group>
			{pts.map(([a, b], i) => {
				const mid = HOLE;
				const p1: V3 = [lerp(a[0], mid[0], Math.min(1, grow * 2)), lerp(a[1], mid[1], Math.min(1, grow * 2)), lerp(a[2], mid[2], Math.min(1, grow * 2))];
				const g2 = Math.max(0, grow * 2 - 1);
				return (
					<group key={i}>
						<ITube pts={[a, p1]} rad={0.004} c={col} ol={0} />
						{g2 > 0 && <ITube pts={[mid, [lerp(mid[0], b[0], g2), lerp(mid[1], b[1], g2), lerp(mid[2], b[2], g2)]]} rad={0.004} c={col} ol={0} />}
						{!lensMode && g2 >= 1 && <Arrow a={[0.02, lerp(mid[1], b[1], 0.6), lerp(mid[2], b[2], 0.6)]} b={[0.02, lerp(mid[1], b[1], 0.8), lerp(mid[2], b[2], 0.8)]} c={col} rad={0.004} />}
					</group>
				);
			})}
			{/* with the lens: three rays from the flower spread to the lens edge and meet again at one point */}
			{lensMode &&
				[-0.06, 0, 0.06].map((dy, i) => {
					const k = ease(k01(t, T.bend + i * 0.1, T.bend + 0.9));
					const a: V3 = [0, CACTUS[1] + 0.38, CACTUS[2]];
					const m: V3 = [0, HOLE[1] + dy, HOLE[2]];
					const b: V3 = [0, BOX_C[1] - 0.14, -0.243];
					return (
						<group key={i}>
							<ITube pts={[a, m]} rad={0.003} c={flash(col, t, [T.sharp])} ol={0} />
							{k > 0 && <ITube pts={[m, [lerp(m[0], b[0], k), lerp(m[1], b[1], k), lerp(m[2], b[2], k)]]} rad={0.003} c={flash(col, t, [T.sharp])} ol={0} />}
						</group>
					);
				})}
			{lensMode && t > T.sharp - 0.2 && <Glow p={[0.005, BOX_C[1] - 0.14, -0.24]} s={0.06} c="#fff2a0" o={0.9} />}
		</group>
	);
};
/** pixel grid on the sensor die (local coords, die centre at 0) */
const GX = 12;
const GY = 9;
const PIX = 0.021;
const cellBright = (i: number, j: number) => {
	// rough brightness of the (upside-down) cactus picture at that pixel
	const u = (i + 0.5) / GX;
	const v = 1 - (j + 0.5) / GY;
	const cactus = Math.abs(u - 0.5) < 0.08 && v > 0.25 && v < 0.75;
	const flower = Math.hypot(u - 0.5, v - 0.72) < 0.08;
	return flower ? 0.9 : cactus ? 0.35 : 0.65 + hash(i * 7 + j) * 0.3;
};
const BAYER = (i: number, j: number) => (j % 2 === 0 ? (i % 2 === 0 ? 'R' : 'G') : i % 2 === 0 ? 'G' : 'B');
const Sensor: React.FC<{t: number}> = ({t}) => {
	const fillK = ease(k01(t, T.buckets + 0.6, T.charge));
	const tilesK = (i: number, j: number) => snap(t, T.tiles + j * 0.16 + i * 0.015, 0.22);
	const col = (c: string) => (c === 'R' ? flash('#e0524a', t, [T.red]) : c === 'G' ? flash('#4ab85a', t, [T.green, T.twice]) : flash('#4a6ae0', t, [T.blue]));
	return (
		<group>
			{/* board + die + gold pads */}
			<IRBox s={[0.42, 0.34, 0.012]} rad={0.006} c="#2f6a3a" />
			<IRBox p={[0, 0, 0.008]} s={[0.3, 0.23, 0.006]} rad={0.003} c={flash('#3a3f46', t, [T.sensorIn + 0.3])} />
			{Array.from({length: 14}, (_, i) => (
				<IRBox key={i} p={[-0.18 + i * 0.0277, -0.155, 0.007]} s={[0.012, 0.018, 0.002]} rad={0.001} c="#e0b23a" edges={false} />
			))}
			{/* the processor chip */}
			<group position={[0.15, 0.12, 0.01]}>
				<IRBox s={[0.07, 0.07, 0.012]} rad={0.004} c={flash('#1d2126', t, [T.cpu])} />
				{fl(t, T.cpu) > 0 && <Glow p={[0, 0, 0.01]} s={0.2} c={LIME} o={0.6 * fl(t, T.cpu)} />}
			</group>
			{/* light buckets */}
			{Array.from({length: GX * GY}, (_, n) => {
				const i = n % GX;
				const j = Math.floor(n / GX);
				const x = (i - (GX - 1) / 2) * PIX;
				const y = (j - (GY - 1) / 2) * PIX;
				const b = cellBright(i, j);
				const lvl = fillK * b;
				const tk = tilesK(i, j);
				return (
					<group key={n} position={[x, y, 0.012]}>
						<IRBox p={[0, 0, 0.006]} s={[PIX * 0.86, PIX * 0.86, 0.012]} rad={0.002} c={flash('#6c737a', t, [T.buckets + (i + j) * 0.02])} edges={false} ol={0.15} />
						{lvl > 0.02 && <IRBox p={[0, 0, 0.0125 + 0.0005]} s={[PIX * 0.6 * lvl + 0.002, PIX * 0.6 * lvl + 0.002, 0.001]} rad={0.0008} c="#ffd23f" edges={false} ol={0} />}
						{t > T.charge && lvl > 0.3 && <ISphere p={[0, 0, 0.016]} rad={0.0035 * (0.5 + lvl) * snap(t, T.charge + n * 0.004, 0.2)} c="#4a7ae0" ol={0.2} />}
						{tk > 0 && <IRBox p={[0, 0, 0.014 + (1 - tk) * 0.06]} s={[PIX * 0.9, PIX * 0.9, 0.003]} rad={0.001} c={col(BAYER(i, j))} edges={false} ol={0.12} />}
					</group>
				);
			})}
			{/* more light, more charge: highlight a bright and a dark bucket */}
			{t > T.more && t < T.monitor && (
				<group>
					<ITorus p={[(2 - (GX - 1) / 2) * PIX, (6 - (GY - 1) / 2) * PIX, 0.03]} R={0.016} t={0.002} c={LIME} ol={0} />
				</group>
			)}
		</group>
	);
};
const lensStackK = (t: number, i: number) => snap(t, T.stack + i * 0.38, 0.3);
const LensStack: React.FC<{t: number}> = ({t}) => {
	const shapes: [number, number][][] = [
		[[0, -0.012], [0.055, -0.004], [0.06, 0], [0.055, 0.006], [0, 0.014]],
		[[0, 0.008], [0.05, -0.006], [0.058, 0], [0.05, 0.008], [0, -0.004]],
		[[0, -0.004], [0.04, 0.006], [0.056, -0.006], [0.058, 0], [0.04, 0.01], [0, 0.004]],
		[[0, 0.01], [0.03, 0.004], [0.054, 0.012], [0.058, 0], [0.04, -0.01], [0, -0.006]],
		[[0, -0.008], [0.045, 0.008], [0.06, -0.004], [0.06, 0.004], [0.045, 0.012], [0, 0.006]],
		[[0, 0.006], [0.05, 0.012], [0.062, 0], [0.05, -0.008], [0, -0.002]],
	];
	return (
		<group>
			{shapes.map((pts, i) => {
				const k = lensStackK(t, i);
				if (k <= 0) return null;
				const z = 0.04 - i * 0.022;
				return (
					<group key={i} position={[0, (1 - k) * 0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
						<ILathe pts={pts} c={flash('#d8f0fa', t, [T.stack + i * 0.38 + 0.25])} ghost={0.85} edge={80} />
					</group>
				);
			})}
		</group>
	);
};
/** the whole big camera; local origin = box centre */
const BigCamera: React.FC<{t: number}> = ({t}) => {
	const f = t * 30;
	const holeR = t < T.poke + 0.25 ? 0 : t < T.bigger ? 0.012 : t < T.lensIn ? lerp(0.012, 0.045, ease(k01(t, T.bigger, T.bigger + 0.4))) : 0.06;
	const shake = t > T.shake && t < T.shiftLens + 0.6 ? 0.012 : 0;
	const sx = Math.sin(f * 1.9) * shake;
	const sy = Math.cos(f * 2.3) * shake;
	const stab = ease(k01(t, T.shiftLens, T.shiftLens + 0.4));
	const lensK = snap(t, T.lens + 0.4, 0.35);
	const lensSlide = t > T.slide && t < T.shake ? Math.sin((t - T.slide) * 6) * 0.025 : 0;
	const wallOut = ease(k01(t, T.wallOut, T.wallOut + 0.5));
	const sensorK = snap(t, T.sensorIn, 0.35);
	const sensorShift = t > T.shiftSensor && t < T.ir ? -sx * 1.5 : 0;
	const irK = snap(t, T.irFilter, 0.3);
	const singleLens = t < T.stack + 0.2;
	return (
		<group position={[sx, sy, 0]}>
			{/* cardboard walls (near side cut away so we can see inside) */}
			<IRBox p={[0, -0.195, 0]} s={[0.5, 0.012, 0.5]} rad={0.003} c={WALL} />
			<IRBox p={[0, 0.195, 0]} s={[0.5, 0.012, 0.5]} rad={0.003} c={WALL} />
			<IRBox p={[-0.245, 0, 0]} s={[0.012, 0.4, 0.5]} rad={0.003} c={WALL} />
			<IRBox p={[0, 0, 0.247]} s={[0.5, 0.4, 0.012]} rad={0.003} c={WALL} />
			{/* the hole */}
			{holeR > 0 && <ICyl p={[0, 0, 0.2545]} r={[Math.PI / 2, 0, 0]} rt={holeR} h={0.002} c={flash('#141414', t, [T.poke + 0.25, T.bigger + 0.4])} ol={0} edges={false} />}
			{/* back wall (slides out for the sensor) + the projected picture */}
			{wallOut < 1 && (
				<group position={[0, 0, -0.247 - wallOut * 0.6]}>
					<IRBox s={[0.5, 0.4, 0.012]} rad={0.003} c={WALL} />
					{t > T.paint && (
						<group position={[0, 0, 0.0065]}>
							<Pic a={t < T.bigger + 0.4 ? 'dim' : t < T.sharp ? 'dim' : 'brightBlur'} b={t < T.bigger + 0.4 ? 'dim' : t < T.sharp ? 'brightBlur' : 'sharp'} k={t < T.bigger + 0.4 ? 0 : t < T.sharp ? ease(k01(t, T.bigger + 0.4, T.bigger + 0.9)) : ease(k01(t, T.sharp, T.sharp + 0.5))} w={0.3} h={0.24} flipY op={ease(k01(t, T.paint, T.paint + 0.6)) * (t > T.vanish && t < T.vanish + 1.6 && Math.sin((t - T.vanish) * 18) <= 0.3 ? 0.05 : 1)} />
						</group>
					)}
					{t > T.upside && t < T.dim && <Arrow a={[0.18, 0.08, 0.02]} b={[0.18, -0.08, 0.02]} c={RED} rad={0.006} />}
				</group>
			)}
			{/* sensor board replaces the back wall */}
			{sensorK > 0 && (
				<group position={[sensorShift, 0, -0.247 - (1 - sensorK) * 0.6]}>
					<Sensor t={t} />
					{[-1, 1].map((sx2) => [-1, 1].map((sy2) => <BoltIn key={`${sx2}${sy2}`} p={[sx2 * 0.19, sy2 * 0.15, 0.007]} r={[Math.PI / 2, 0, 0]} at={T.sensorIn + 0.35 + (sx2 + sy2 + 2) * 0.05} t={t} />))}
				</group>
			)}
			{/* IR-cut filter: thin bluish glass slid in front of the sensor */}
			{irK > 0 && (
				<group position={[0, (1 - irK) * 0.4, -0.2]}>
					<IRBox s={[0.34, 0.26, 0.004]} rad={0.003} c={flash('#7ad0f0', t, [T.irFilter + 0.3])} ghost={0.75} />
				</group>
			)}
			{/* lens barrel + lens(es) at the hole, slides for focus, shifts for stabilisation */}
			{lensK > 0 && (
				<group position={[-sx * stab, -sy * stab, 0.255 + (1 - lensK) * 0.4 + lensSlide]}>
					<ICyl r={[Math.PI / 2, 0, 0]} rt={0.072} h={0.09} c={flash('#3a3f46', t, [T.lensIn])} ghost={0.55} />
					{singleLens ? (
						<group rotation={[Math.PI / 2, 0, 0]}>
							<ILathe pts={[[0, -0.022], [0.055, -0.006], [0.06, 0], [0.055, 0.006], [0, 0.022]]} c={flash(t > T.fringe && t < T.stack ? '#f0b0b0' : '#d8f0fa', t, [T.lensIn, T.bend])} ghost={0.8} edge={80} />
						</group>
					) : (
						<LensStack t={t} />
					)}
					{/* voice coil wound round the barrel */}
					{t > T.coil && (
						<ITube
							pts={Array.from({length: Math.max(3, Math.floor(ease(k01(t, T.coil, T.coil + 1.1)) * 90))}, (_, i) => {
								const a = i * 0.45;
								return [Math.cos(a) * 0.076, Math.sin(a) * 0.076, 0.03 - i * 0.0007] as V3;
							})}
							rad={0.0025}
							c={flash('#d07a3a', t, [T.coil + 1.0])}
							ol={0}
						/>
					)}
					{/* current flowing in the coil */}
					{t > T.current && t < T.shake &&
						Array.from({length: 6}, (_, i) => {
							const a = f * 0.25 + i;
							return <ISphere key={i} p={[Math.cos(a) * 0.076, Math.sin(a) * 0.076, 0.0]} rad={0.006} c="#ffd23f" ol={0.2} />;
						})}
				</group>
			)}
			{/* magnets beside the coil */}
			{t > T.magnets - 0.2 &&
				[-1, 1].map((sd) => (
					<group key={sd} position={[0, sd * (0.115 + (1 - snap(t, T.magnets - 0.2 + (sd + 1) * 0.06, 0.3)) * 0.3), 0.255]}>
						<IRBox s={[0.12, 0.03, 0.06]} rad={0.005} c={flash(sd > 0 ? '#e0524a' : '#4a7ae0', t, [T.magnets + 0.2])} />
					</group>
				))}
			{/* stabilisation motors either side of the lens */}
			{t > T.motors - 0.2 &&
				[-1, 1].map((sd) => (
					<group key={sd} position={[sd * (0.16 + (1 - snap(t, T.motors - 0.2 + (sd + 1) * 0.06, 0.3)) * 0.3), 0, 0.27]}>
						<IRBox s={[0.05, 0.08, 0.05]} rad={0.008} c={flash('#5d646c', t, [T.motors + 0.2])} />
						<ICyl p={[0, 0, 0.03]} r={[Math.PI / 2, 0, 0]} rt={0.012} h={0.02} c="#9aa2aa" edges={false} />
					</group>
				))}
			{t > T.shiftLens && t < T.ir && <Arrow a={[0.16, 0.12, 0.33]} b={[0.06, 0.12, 0.33]} c={LIME} rad={0.006} />}
			{/* gyroscope on the roof */}
			{t > T.gyro - 0.2 && (
				<group position={[0.12, 0.25 + (1 - snap(t, T.gyro - 0.2, 0.3)) * 0.3, -0.1]}>
					<ICyl p={[0, -0.04, 0]} rt={0.03} h={0.01} c="#3a3f46" />
					<ITorus R={0.04} t={0.004} c={flash('#c9a24a', t, [T.gyro + 0.2])} ol={0.2} r={[0, f * 0.05, 0]} />
					<ITorus R={0.033} t={0.004} c={flash('#c9a24a', t, [T.gyro + 0.2])} ol={0.2} r={[Math.PI / 2, f * 0.08, 0]} />
					<group rotation={[0, f * 0.6, 0]}>
						<ICyl rt={0.022} h={0.008} c={flash('#9aa2aa', t, [T.gyro + 0.2])} />
					</group>
				</group>
			)}
			{/* shutter button on the roof */}
			{t > T.shutter - 1.2 && (
				<group position={[-0.12, 0.2 + (1 - snap(t, T.shutter - 1.2, 0.3)) * 0.3, 0.1]}>
					<ICyl p={[0, 0.008, 0]} rt={0.04} h={0.016} c="#3a3f46" />
					<ICyl p={[0, 0.025 - Math.sin(Math.PI * k01(t, T.shutter, T.shutter + 0.3)) * 0.012, 0]} rt={0.028} h={0.02} c={flash(RED, t, [T.shutter])} />
				</group>
			)}
			{/* infrared rays (dark red, dashed) */}
			{t > T.ir && t < T.fringe &&
				[0, 1, 2].map((i) => {
					const k = ease(k01(t, T.ir + i * 0.12, T.ir + 0.6));
					const a: V3 = [-0.3, 0.25 + i * 0.03, 0.7];
					const b: V3 = [0, 0.02 * i, t > T.irFilter + 0.3 ? -0.19 : -0.235];
					return Array.from({length: 8}, (_, s) => {
						const u0 = s / 8;
						const u1 = u0 + 0.06;
						if (u1 > k) return null;
						return <ITube key={`${i}-${s}`} pts={[[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0), lerp(a[2], b[2], u0)], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1), lerp(a[2], b[2], u1)]]} rad={0.003} c="#8a1a2a" ol={0} />;
					});
				})}
		</group>
	);
};
/** monitor showing what the sensor sees */
const Monitor: React.FC<{t: number}> = ({t}) => {
	const k = snap(t, T.monitor - 0.3, 0.35);
	if (k <= 0) return null;
	const [a, b, kk] = screenPic(t);
	const several = t > T.several && t < T.blend + 0.6;
	return (
		<group position={MON} rotation={[0, -0.55, 0]} scale={k}>
			<IRBox p={[0, 0.02, 0]} s={[0.16, 0.04, 0.1]} rad={0.01} c="#2a2f36" />
			<IRBox p={[0, 0.12, -0.02]} s={[0.03, 0.18, 0.02]} rad={0.006} c="#2a2f36" />
			<IRBox p={[0, 0.34, 0]} s={[0.42, 0.32, 0.03]} rad={0.012} c="#1d2126" />
			<group position={[0, 0.34, 0.016]}>
				<Pic a={a} b={b} k={kk} w={0.38} h={0.28} />
			</group>
			{/* several pictures in a split second, then blended into one */}
			{several &&
				[0, 1, 2, 3].map((i) => {
					const out = snap(t, T.several + i * 0.18, 0.25);
					const merge = ease(k01(t, T.blend, T.blend + 0.5));
					const x = lerp(0, (i - 1.5) * 0.11, out) * (1 - merge);
					return (
						<group key={i} position={[x, 0.62 - merge * 0.28, 0.03 + i * 0.002]} scale={out * (1 - merge * 0.4)}>
							<IRBox s={[0.1, 0.08, 0.004]} rad={0.004} c="#ffffff" />
							<group position={[0, 0, 0.003]}>
								<Pic a="sharp" b="sharp" k={0} w={0.088} h={0.068} op={1} />
							</group>
						</group>
					);
				})}
		</group>
	);
};

// ---------------- the phone (generic modern "Pro" phone, no logo) ----------------
const PHONE_C: V3 = [0.28, BENCH + 0.0045, 0.32];
const PW = 0.0755;
const PH = 0.155;
const PT = 0.0085;
const SLOT: V3 = [-0.024, 0.0, -0.055]; // module slot in phone-local coords (x across, z along length)
const Phone: React.FC<{t: number}> = ({t}) => {
	const lidOpen = 1 - ease(k01(t, T.tuck, T.tuck + 0.7));
	const lift = ease(k01(t, T.congrats - 0.1, T.congrats + 0.9));
	const ribbon = ease(k01(t, T.ribbon - 0.1, T.ribbon + 0.25));
	const modIn = ease(k01(t, T.clip, T.clip + 0.8));
	const orange = '#e07a3a';
	const arrive = ease(k01(t, T.shrink - 0.6, T.shrink + 0.2));
	if (arrive <= 0) return null;
	// the shrunk module rests on the bench beside the phone, then clips into its slot
	const rest: V3 = [-0.075, -PT / 2 + 0.0035, -0.03];
	const slotP: V3 = [SLOT[0], PT / 2 + 0.0045, SLOT[2]];
	const hop = Math.sin(Math.PI * modIn) * 0.02;
	const modP: V3 = [lerp(rest[0], slotP[0], modIn), lerp(rest[1], slotP[1], modIn) + hop, lerp(rest[2], slotP[2], modIn)];
	return (
		<group position={[PHONE_C[0] + (1 - arrive) * 0.6, PHONE_C[1] + lift * 0.09, PHONE_C[2]]} rotation={[lift * (Math.PI / 2 - 0.25), lift * 0.5, 0]}>
			{/* frame + screen side down */}
			<IRBox s={[PW, PT, PH]} rad={0.008} c="#d07038" paint={false} />
			{/* inside: main board, battery, chips */}
			<IRBox p={[0.008, PT / 2 + 0.0004, -0.045]} s={[0.052, 0.0012, 0.055]} rad={0.002} c="#2f6a3a" edges={false} />
			{[[0.012, -0.05], [0.022, -0.032], [0.0, -0.03]].map(([x, z], i) => (
				<IRBox key={i} p={[x, PT / 2 + 0.0014, z]} s={[0.012, 0.0012, 0.01]} rad={0.001} c="#1d2126" edges={false} />
			))}
			<IRBox p={[0, PT / 2 + 0.0012, 0.03]} s={[0.06, 0.003, 0.08]} rad={0.003} c="#9aa2aa" edges={false} />
			{/* the board connector the ribbon clips onto */}
			<IRBox p={[0.006, PT / 2 + 0.0018, -0.05]} s={[0.007, 0.0012, 0.004]} rad={0.0005} c={flash('#e0b23a', t, [T.ribbon + 0.2])} edges={false} ol={0.2} />
			{/* the camera module (shrunk camera) lands in its slot */}
			{/* a small ruler next to the module (1 cm marks) */}
			{t > T.shrink + 0.9 && t < T.clip + 0.4 && (
				<group position={[-0.075, -PT / 2 + 0.0006, 0.0]}>
					<IRBox s={[0.012, 0.001, 0.05]} rad={0.0005} c="#f6f4ee" edges={false} ol={0.2} />
					{Array.from({length: 6}, (_, i) => (
						<IRBox key={i} p={[0.0035, 0.0006, -0.025 + i * 0.01]} s={[0.005, 0.0003, 0.0006]} rad={0.0001} c="#2a2622" edges={false} ol={0} />
					))}
				</group>
			)}
			<group position={modP}>
				{t > T.shrink + 1.0 && (
					<group>
						<IRBox s={[0.011, 0.007, 0.011]} rad={0.001} c={flash('#3a3f46', t, [T.thumb])} edges={false} ol={0.3} />
						<ICyl p={[0, 0.0045, 0]} rt={0.0045} h={0.003} c="#1d2126" edges={false} ol={0.3} />
						<ICyl p={[0, 0.0062, 0]} rt={0.0035} h={0.0008} c="#7ad0f0" edges={false} ol={0} />
						{/* ribbon cable to the connector */}
						<group>
							<IRBox p={[0.009 + ribbon * 0.006, -0.0015 - ribbon * 0.0005, 0.0045]} s={[0.012 + ribbon * 0.006, 0.0004, 0.003]} rad={0.0002} c="#c88a2a" edges={false} ol={0} />
						</group>
					</group>
				)}
			</group>
			{/* back glass, hinged at the top, with the full-width camera bar */}
			<group position={[0, PT / 2, -PH / 2]} rotation={[-lidOpen * 1.9, 0, 0]}>
				<group position={[0, 0.0008, PH / 2]}>
					<IRBox s={[PW - 0.001, 0.0016, PH - 0.001]} rad={0.007} c={orange} paint={false} />
					{/* camera bar */}
					<IRBox p={[0, 0.0026, -0.0585]} s={[PW - 0.002, 0.0036, 0.033]} rad={0.004} c="#d8743a" paint={false} />
					{[[-0.022, -0.067], [-0.022, -0.05], [-0.007, -0.0585]].map(([x, z], i) => (
						<group key={i} position={[x, 0.0052, z]}>
							<ICyl rt={0.0068} h={0.0024} c="#3a3f46" edges={false} ol={0.3} />
							<ICyl p={[0, 0.0013, 0]} rt={0.0052} h={0.0006} c="#141820" edges={false} ol={0} />
							<ISphere p={[0.0015, 0.0016, -0.0015]} rad={0.0012} c="#9ad0f0" ol={0} paint={false} />
						</group>
					))}
					<ICyl p={[0.022, 0.0048, -0.066]} rt={0.003} h={0.001} c="#fff6dc" edges={false} ol={0.3} />
					<ICyl p={[0.022, 0.0048, -0.052]} rt={0.0028} h={0.001} c="#1d2126" edges={false} ol={0.3} />
					{t > T.congrats + 1.2 && Math.sin(t * 9) > 0.6 && <Glow p={[0.022, 0.008, -0.066]} s={0.05} c="#ffffff" o={0.9} />}
				</group>
			</group>
		</group>
	);
};
/** ruler + giant hair vs pixel grid (the 'magnified' comparison laid on the bench) */
const Compare: React.FC<{t: number}> = ({t}) => {
	const k = snap(t, T.pixel - 0.3, 0.35);
	if (k <= 0 || t > T.clip) return null;
	return (
		<group position={[-0.55, BENCH + 0.002, 0.25]} scale={k}>
			{/* magnifier ring */}
			<ITorus r={[Math.PI / 2, 0, 0]} R={0.24} t={0.012} c="#2a2622" />
			<ICyl p={[0.3, 0.006, 0.18]} r={[0, 0.6, Math.PI / 2]} rt={0.02} h={0.22} c="#8a5a34" />
			{/* pixel grid */}
			{Array.from({length: 18 * 18}, (_, n) => {
				const i = n % 18;
				const j = Math.floor(n / 18);
				const x = (i - 8.5) * 0.024;
				const z = (j - 8.5) * 0.024;
				if (Math.hypot(x, z) > 0.22) return null;
				return <IRBox key={n} p={[x, 0.002, z]} s={[0.021, 0.003, 0.021]} rad={0.002} c={BAYER(i, j) === 'R' ? '#e0524a' : BAYER(i, j) === 'G' ? '#4ab85a' : '#4a6ae0'} edges={false} ol={0} />;
			})}
			{/* a single human hair is ~50 pixels wide: a giant brown log here (only part of it fits) */}
			{t > T.hair - 0.4 && <ICyl p={[0, 0.14 + (1 - snap(t, T.hair - 0.4, 0.3)) * 0.3, 0]} r={[0, 0.3, Math.PI / 2]} rt={0.14} h={0.6} c={flash('#6b4423', t, [T.hair])} />}
			<Label id="pc-1px" text="1 pixel" p={[0.12, 0.03, 0.2]} r={[-Math.PI / 2, 0, 0]} w={0.12} h={0.035} bg="#ffffff" fg="#2a3ad8" size={0.7} border="#2a3ad8" />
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
	// the camera shrinks onto the phone's module slot
	const target: V3 = [PHONE_C[0] - 0.075, BENCH + 0.006, PHONE_C[2] - 0.03];
	const pos: V3 = [lerp(BOX_C[0], target[0], sh), lerp(BOX_C[1], target[1], sh), lerp(BOX_C[2], target[2], sh)];
	const awl = k01(t, T.poke - 0.3, T.poke + 0.4);
	return (
		<group>
			<InkLights focus={L.focus ?? [0, 1, 0]} area={L.area ?? 1.5} sun={[1.2, 3, 2.2]} bg="#e9e4da" sunI={1.0} />
			<Workshop t={t} small={t > T.shrink + 0.5} />
			{t < T.shrink + 1.05 && (
				<group position={pos} scale={s}>
					<BigCamera t={t} />
				</group>
			)}
			{t < T.shrink && <Rays t={t} />}
			{/* the awl that pokes the hole */}
			{awl > 0 && awl < 1 && (
				<group position={[0.0, HOLE[1], HOLE[2] + 0.2 - Math.sin(awl * Math.PI) * 0.16]} rotation={[Math.PI / 2, 0, 0]}>
					<ICyl p={[0, -0.1, 0]} rt={0.018} h={0.12} c="#c4553e" />
					<ICyl p={[0, 0.0, 0]} rt={0.0001} rb={0.005} h={0.09} c="#9aa2aa" edges={false} />
				</group>
			)}
			{/* film roll (old cameras) */}
			{t > T.film - 0.1 && t < T.sensorWord + 0.6 && (
				<group position={[-0.42, BENCH, 0.2]} scale={snap(t, T.film - 0.1, 0.3)}>
					<ICyl p={[0, 0.05, 0]} rt={0.035} h={0.1} c="#ffd23f" />
					<ICyl p={[0, 0.105, 0]} rt={0.012} h={0.012} c="#2a2622" />
					<IRBox p={[0.08, 0.05, 0]} s={[0.1, 0.07, 0.002]} rad={0.002} c="#4a3a2a" />
				</group>
			)}
			{/* cable from the sensor to the monitor */}
			{t > T.monitor - 0.1 && t < T.shrink && <ITube pts={[[0.05, BENCH + 0.15, -0.26], [0.3, BENCH + 0.01, -0.35], [0.55, BENCH + 0.01, -0.2], [MON[0], BENCH + 0.02, MON[2] - 0.02]]} rad={0.007} c="#2a2622" ol={0} />}
			<Monitor t={t} />
			<Phone t={t} />
			<Compare t={t} />
			{t > T.shrink + 0.2 && t < T.shrink + 1.4 && <Glow p={target} s={0.3} c="#ffffff" o={0.8 * (1 - k01(t, T.shrink + 0.6, T.shrink + 1.4))} />}
		</group>
	);
};
const S = (at: string, L: Look, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, fade: 5, scene: (c) => <Scene c={c} t0={sec(at)} L={L} />});
const SIDE = (z = 0, d = 1.25, y = 1.3, look: V3 = [0, 1.1, 0]): CamKey => K([d, y, z], look, 40);
const SH: Shot[] = [
	// a dark box... poke a hole
	S('l1', {}, [K([0.9, 1.35, 1.4], [0, 1.1, 0.1], 40), K([0.45, 1.15, 0.75], [0, 1.1, 0.25], 38, 'l1@8')]),
	// light squeezes through, paints a picture inside, upside down
	S('l2', {}, [K([1.25, 1.35, 0.85], [0, 1.08, 0.25], 40), K([0.85, 1.2, -0.05], [-0.1, 1.1, -0.2], 40, 'l2@12')], 'zoom'),
	// congratulations: hero angle; dim + blurry
	S('l3', {}, [K([0.85, 1.0, 1.25], [0, 1.15, 0.2], 44), K([0.55, 1.15, 0.0], [-0.1, 1.1, -0.24], 38, 'l3@9')], 'whip'),
	// bigger hole: brighter, blurrier
	S('l4', {}, [K([0.55, 1.15, 0.85], [0, 1.1, 0.25], 38), K([0.55, 1.12, -0.02], [-0.1, 1.1, -0.24], 38, 'l4@6')], 'zoom'),
	// a lens: rays bend to one sharp point
	S('l5', {}, [K([0.6, 1.25, 1.0], [0, 1.1, 0.25], 40), K([1.3, 1.25, 0.45], [0, 1.15, 0.2], 44, 'l5@8'), K([0.6, 1.15, -0.05], [-0.1, 1.1, -0.24], 38)], 'zoom'),
	// it vanishes when the light changes
	S('l6', {}, [K([0.9, 1.4, 1.3], [-0.2, 1.1, 0.4], 42), K([0.8, 1.3, 1.1], [-0.2, 1.1, 0.4], 42)], 'whip'),
	// old cameras: film. yours: a sensor
	S('l7', {}, [K([-0.1, 1.15, 0.75], [-0.4, 0.98, 0.2], 40), K([0.2, 1.2, 0.8], [-0.3, 1.0, 0.1], 40)], 'whip'),
	// back wall out, sensor in, bolted
	S('l8', {}, [K([0.9, 1.3, -0.7], [0, 1.1, -0.25], 40), K([0.7, 1.2, -0.05], [-0.05, 1.1, -0.24], 38, 'l8@11'), K([0.42, 1.12, -0.12], [-0.05, 1.1, -0.24], 34)], 'zoom'),
	// light -> electricity in each bucket
	S('l9', {}, [K([0.38, 1.12, -0.13], [-0.02, 1.1, -0.235], 34), K([0.3, 1.11, -0.15], [-0.03, 1.12, -0.235], 32)], 'zoom'),
	// black and white on the monitor
	S('l10', {}, [K([0.6, 1.3, 0.75], [0.6, 1.2, -0.1], 40), K([0.55, 1.28, 0.6], [0.66, 1.22, -0.12], 38)], 'whip'),
	// red, green, blue filters
	S('l11', {}, [K([0.4, 1.12, -0.11], [-0.03, 1.1, -0.235], 34), K([0.34, 1.13, -0.13], [-0.03, 1.1, -0.235], 32)], 'zoom'),
	// processor fills in the colours
	S('l12', {}, [K([0.55, 1.25, 0.1], [0.3, 1.15, -0.15], 42), K([0.85, 1.3, 0.7], [0.65, 1.22, -0.1], 40, 'l12@5')], 'whip'),
	// focus: near and far
	S('l13', {}, [K([0.8, 1.1, 2.1], [0.1, 1.0, 0.8], 44), K([0.75, 1.3, 0.7], [0.65, 1.22, -0.1], 40, 'l13@6')], 'dissolve'),
	// coil + magnets + lens slides
	S('l14', {}, [K([0.45, 1.25, 0.65], [0, 1.1, 0.26], 38), K([0.38, 1.2, 0.55], [0, 1.1, 0.26], 36)], 'zoom'),
	// hands shake: gyro + motors
	S('l15', {}, [K([0.9, 1.4, 1.0], [0, 1.15, 0.1], 42), K([0.6, 1.45, 0.6], [0.05, 1.2, 0.1], 40, 'l15@12'), K([0.5, 1.2, 0.75], [0, 1.1, 0.26], 38)], 'whip'),
	// infrared + IR filter
	S('l16', {}, [K([0.9, 1.25, 0.5], [-0.1, 1.1, 0.0], 42), K([0.6, 1.15, -0.1], [-0.05, 1.1, -0.2], 38, 'l16@12')], 'zoom'),
	// lens stack
	S('l17', {}, [K([0.55, 1.2, 0.75], [0, 1.1, 0.22], 38), K([0.48, 1.18, 0.6], [0, 1.1, 0.2], 36)], 'zoom'),
	// shutter: several pictures blend into one
	S('l18', {}, [K([0.4, 1.55, 0.55], [-0.1, 1.3, 0.1], 40), K([0.7, 1.4, 0.75], [0.66, 1.3, -0.1], 40, 'l18@9')], 'whip'),
	// shrink it all down
	S('l19', {focus: [0.2, 0.95, 0.2], area: 0.6}, [K([0.9, 1.5, 1.2], [0, 1.1, 0], 42), K([0.33, 1.0, 0.45], [0.21, 0.91, 0.29], 36)], 'dissolve'),
	// smaller than a thumbnail; pixel vs hair
	S('l20', {focus: [0.2, 0.91, 0.29], area: 0.3}, [K([0.25, 0.96, 0.36], [0.205, 0.905, 0.29], 34), K([0.24, 0.95, 0.34], [0.205, 0.905, 0.29], 32)], 'zoom'),
	S('l20@9', {focus: [-0.55, 0.9, 0.25], area: 0.6}, [K([-0.3, 1.35, 0.75], [-0.55, 0.9, 0.25], 40), K([-0.35, 1.25, 0.65], [-0.55, 0.92, 0.25], 40)], 'whip'),
	// clip onto the main board, tuck behind the glass
	S('l21', {focus: [0.28, 0.91, 0.32], area: 0.4}, [K([0.4, 1.05, 0.42], [0.27, 0.905, 0.29], 36), K([0.37, 1.02, 0.4], [0.26, 0.905, 0.27], 34, 'l21@11'), K([0.42, 1.08, 0.5], [0.28, 0.91, 0.32], 38)], 'zoom'),
	// congratulations: the phone stands up and shows its camera bar
	S('l22', {focus: [0.28, 0.95, 0.32], area: 0.4}, [K([0.42, 1.06, 0.78], [0.28, 0.99, 0.3], 40), K([0.38, 1.05, 0.68], [0.28, 0.99, 0.3], 38)], 'dissolve'),
];
void SIDE;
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
