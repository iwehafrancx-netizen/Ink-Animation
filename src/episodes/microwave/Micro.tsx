/**
 * "How Does a Microwave Actually Heat Your Food?" - first full video in the INK style (own narration).
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, IBox, ICyl, ISphere, ITorus, InkLights, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow, Label} from '../../engine/low/Kit';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/microwave/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const MICRO_FRAMES = Math.ceil(timings.duration * 30) + 24;
const sec = (at: string) => tl.seconds(at);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

// ---------------- kitchen + microwave ----------------
const TOP = 0.92;
const MW: V3 = [0, TOP, 0]; // microwave base centre
const W = 1.5;
const H = 0.9;
const D = 0.95;
const doorTex = () =>
	tex('mw-door', 256, 160, (c, w, h) => {
		c.fillStyle = '#2b3138';
		c.fillRect(0, 0, w, h);
		c.fillStyle = 'rgba(120,140,150,0.35)';
		for (let y = 6; y < h; y += 8) for (let x = 6; x < w; x += 8) c.fillRect(x, y, 3, 3);
		c.fillStyle = 'rgba(255,255,255,0.12)';
		c.beginPath();
		c.moveTo(20, 0);
		c.lineTo(70, 0);
		c.lineTo(30, h);
		c.lineTo(0, h);
		c.fill();
	});
const Steam: React.FC<{p: V3; f: number; n?: number; h?: number}> = ({p, f, n = 4, h = 0.5}) => (
	<group position={p}>
		{Array.from({length: n}, (_, i) => {
			const pts: V3[] = Array.from({length: 10}, (_, k) => [Math.sin(k * 0.9 + f * 0.12 + i * 2) * 0.04 + (i - (n - 1) / 2) * 0.08, (k / 9) * h, 0]);
			const a = ((f * 0.01 + i / n) % 1 + 1) % 1;
			return <Squiggle key={i} pts={pts.map((q) => [q[0], q[1] + a * 0.15, q[2]] as V3)} c="#ffffff" r={0.012} o={0.8 * Math.sin(a * Math.PI)} />;
		})}
	</group>
);
const Squiggle: React.FC<{pts: V3[]; c: string; r?: number; o?: number; basic?: boolean}> = ({pts, c, r = 0.015, o = 1, basic = true}) => {
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), Math.max(20, pts.length * 6), r, 6, false), [JSON.stringify(pts), r]);
	return (
		<mesh geometry={geo}>
			{basic ? <meshBasicMaterial color={c} transparent={o < 1} opacity={o} toneMapped={false} /> : <meshLambertMaterial color={c} />}
		</mesh>
	);
};
/** Bowl of soup (base at 0). */
export const SoupBowl: React.FC<{p: V3; f: number; steam?: boolean; s?: number}> = ({p, f, steam = true, s = 1}) => (
	<group position={p} scale={s}>
		<ICyl p={[0, 0.11, 0]} rt={0.26} rb={0.16} h={0.22} c="#f4efe4" open />
		<ICyl p={[0, 0.02, 0]} rt={0.16} h={0.04} c="#f4efe4" />
		<ICyl p={[0, 0.18, 0]} rt={0.24} h={0.01} c="#e9a24a" ol={0} edges={false} />
		{[0, 1, 2, 3, 4].map((i) => (
			<ICyl key={i} p={[Math.cos(i * 1.4) * 0.12, 0.19, Math.sin(i * 1.4) * 0.12]} rt={0.025} h={0.012} c={i % 2 ? '#d9542a' : '#6fb05a'} ol={0.3} />
		))}
		{steam && <Steam p={[0, 0.2, 0]} f={f} />}
	</group>
);
const Turntable: React.FC<{p: V3; spin: number; children?: React.ReactNode}> = ({p, spin, children}) => (
	<group position={p}>
		<ITorus p={[0, 0.03, 0]} r={[Math.PI / 2, 0, 0]} R={0.25} t={0.015} c="#9aa2aa" ol={0.3} />
		<group rotation={[0, spin, 0]}>
			<ICyl p={[0, 0.06, 0]} rt={0.48} h={0.02} c="#dff1fb" opacity={0.55} edge={15} />
			<group position={[0, 0.07, 0]}>{children}</group>
		</group>
	</group>
);
const Magnetron: React.FC<{glow: number}> = ({glow}) => (
	<group>
		<IBox p={[0, 0, 0]} s={[0.22, 0.26, 0.26]} c="#b8c0c8" />
		{Array.from({length: 6}, (_, i) => (
			<IBox key={i} p={[0, -0.1 + i * 0.04, 0.15]} s={[0.26, 0.012, 0.08]} c="#cfd6dc" />
		))}
		<ICyl p={[0, 0.17, 0]} rt={0.04} h={0.08} c="#d4a63a" />
		<IBox p={[-0.22, 0.05, 0]} s={[0.22, 0.12, 0.14]} c="#9aa2aa" />
		{glow > 0 && <Glow p={[-0.33, 0.05, 0]} s={0.5} c="#ffd86a" o={0.7 * glow} />}
	</group>
);
/** Wave ribbons bouncing around the cavity (zig-zag path with a travelling sine). */
const Waves: React.FC<{f: number; o?: number; n?: number}> = ({f, o = 1, n = 3}) => {
	const paths: V3[][] = [
		[[0.48, 0.62, 0], [-0.55, 0.15, 0.25], [0.2, 0.05, -0.3], [0.55, 0.5, 0.2], [-0.3, 0.65, -0.25]],
		[[0.48, 0.58, 0.1], [-0.2, 0.08, -0.32], [-0.6, 0.55, 0.1], [0.3, 0.1, 0.3], [0.55, 0.62, -0.2]],
		[[0.48, 0.6, -0.1], [0.0, 0.66, 0.32], [-0.6, 0.3, -0.3], [0.1, 0.06, 0.1], [0.58, 0.35, -0.3]],
	];
	return (
		<group>
			{paths.slice(0, n).map((pth, pi) => {
				const curve = new THREE.CatmullRomCurve3(pth.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.1);
				const pts: V3[] = [];
				const N = 120;
				const grow = Math.min(1, (f * 0.025) % 1.6);
				for (let i = 0; i <= N * grow; i++) {
					const u = i / N;
					const p = curve.getPoint(u);
					const tg = curve.getTangent(u);
					const side = new THREE.Vector3(0, 1, 0).cross(tg).normalize();
					const a = Math.sin(u * 60 - f * 0.6 + pi) * 0.035;
					pts.push([p.x + side.x * a, p.y + a, p.z + side.z * a]);
				}
				if (pts.length < 4) return null;
				return <Squiggle key={pi} pts={pts} c={['#ffd23f', '#ff9a3a', '#7fe0ff'][pi]} r={0.012} o={o} />;
			})}
		</group>
	);
};
/** The microwave. cut = front wall + door removed (diorama view of the inside). */
const Microwave: React.FC<{f: number; cut?: boolean; timer?: string; on?: boolean; children?: React.ReactNode; inner?: React.ReactNode}> = ({f, cut, timer = '0:30', on = true, children, inner}) => (
	<group position={MW}>
		{/* shell */}
		<IBox p={[0, H / 2, -D / 2 + 0.02]} s={[W, H, 0.04]} c="#f2efe8" />
		<IBox p={[0, H - 0.02, 0]} s={[W, 0.04, D]} c="#f2efe8" opacity={cut ? 0.25 : undefined} />
		<IBox p={[0, 0.02, 0]} s={[W, 0.04, D]} c="#f2efe8" />
		<IBox p={[-W / 2 + 0.02, H / 2, 0]} s={[0.04, H, D]} c="#f2efe8" />
		<IBox p={[W / 2 - 0.02, H / 2, 0]} s={[0.04, H, D]} c="#f2efe8" />
		{/* cavity (metal) */}
		<IBox p={[-0.25, H / 2, -D / 2 + 0.05]} s={[1.0, H - 0.1, 0.02]} c="#d9dfe4" />
		<IBox p={[0.27, H / 2, 0]} s={[0.03, H - 0.1, D - 0.1]} c="#d9dfe4" />
		<HatchCatcher p={[-0.25, 0.045, 0]} r={[-Math.PI / 2, 0, 0]} size={[1.0, D - 0.1]} c="#d9dfe4" rep={[1, 1]} />
		{on && <pointLight position={[-0.25, H - 0.15, 0.1]} intensity={0.4} distance={2} color="#fff2c8" />}
		<group position={[-0.25, 0.05, 0]}>{inner}</group>
		{/* control panel */}
		<IBox p={[0.51, H / 2, D / 2 - 0.01]} s={[0.44, H - 0.06, 0.02]} c="#3a3f46" />
		<Label id={`mw-time-${timer}`} text={timer} p={[0.51, H - 0.17, D / 2 + 0.002]} w={0.32} h={0.12} bg="#0e1a12" fg="#7dff8a" size={0.8} glow />
		{Array.from({length: 9}, (_, i) => (
			<IBox key={i} p={[0.42 + (i % 3) * 0.09, H - 0.34 - Math.floor(i / 3) * 0.08, D / 2 + 0.005]} s={[0.07, 0.05, 0.015]} c="#dfe3e6" />
		))}
		<IBox p={[0.51, 0.15, D / 2 + 0.005]} s={[0.25, 0.08, 0.015]} c="#e05a4a" />
		{/* door */}
		{!cut && (
			<group position={[-0.24, H / 2, D / 2]}>
				<IBox p={[0, 0, 0]} s={[1.02, H - 0.06, 0.04]} c="#f2efe8" />
				<mesh position={[0, 0, 0.022]}>
					<planeGeometry args={[0.8, 0.6]} />
					<meshBasicMaterial map={doorTex()} transparent opacity={on ? 0.82 : 0.95} />
				</mesh>
				<IBox p={[0.44, 0, 0.05]} s={[0.04, 0.5, 0.05]} c="#cfd6dc" />
			</group>
		)}
		{children}
	</group>
);
const Kitchen: React.FC<{children?: React.ReactNode}> = ({children}) => (
	<group>
		<InkLights focus={[0, TOP, 0]} area={3.5} sun={[2.5, 6, 4]} bg="#e9eef0" />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[16, 16]} c="#e6d6b8" rep={[3, 3]} />
		<HatchCatcher p={[0, 2, -0.62]} size={[16, 4]} c="#f0d7a8" rep={[3, 1]} />
		{Array.from({length: 7}, (_, i) => (
			<IBox key={i} p={[-3 + i, 1.6, -0.6]} s={[0.012, 1.4, 0.01]} c="#e0c79a" edges={false} shadow={false} />
		))}
		<IBox p={[0, TOP / 2 - 0.02, 0.05]} s={[4, TOP - 0.04, 1.25]} c="#7fa9c9" />
		<IBox p={[0, TOP - 0.02, 0.05]} s={[4.1, 0.04, 1.3]} c="#efe8dc" />
		<HatchCatcher p={[0, TOP + 0.001, 0.05]} r={[-Math.PI / 2, 0, 0]} size={[4.1, 1.3]} c="#efe8dc" rep={[2, 1]} />
		{[-1.35, -0.45, 0.45, 1.35].map((x) => (
			<IBox key={x} p={[x, TOP / 2, 0.68]} s={[0.86, TOP - 0.18, 0.012]} c="#8db6d4" />
		))}
		<ICyl p={[1.35, TOP + 0.13, -0.2]} rt={0.1} h={0.26} c="#e05a4a" />
		<ICyl p={[1.6, TOP + 0.09, 0.1]} rt={0.07} h={0.18} c="#f4efe4" />
		<ITorus p={[1.68, TOP + 0.1, 0.1]} r={[0, 0, Math.PI / 2]} R={0.04} t={0.012} arc={Math.PI} c="#f4efe4" />
		{children}
	</group>
);

// ---------------- molecules ----------------
const Eyes: React.FC<{p: V3; look?: number; s?: number}> = ({p, look = 0, s = 1}) => (
	<group position={p} scale={s}>
		{[-1, 1].map((sd) => (
			<group key={sd} position={[sd * 0.11, 0, 0]}>
				<ISphere p={[0, 0, 0]} rad={0.09} c="#ffffff" ol={0.5} paint={false} />
				<ISphere p={[look * 0.03, -0.02, 0.07]} rad={0.04} c="#141414" ol={0} paint={false} />
			</group>
		))}
	</group>
);
/** Water molecule: red O (with googly eyes), two white H at 104.5 degrees. Points its H side (+) along +x when rot=0. */
const Water: React.FC<{p: V3; rot?: number; s?: number; eyes?: boolean; warm?: number; signs?: boolean; id?: string}> = ({p, rot = 0, s = 1, eyes = true, warm = 0, signs, id = 'w'}) => {
	const a = (104.5 / 2) * (Math.PI / 180);
	const oc = '#' + new THREE.Color('#e8524a').lerp(new THREE.Color('#ff9a3a'), warm).getHexString();
	return (
		<group position={p} scale={s} rotation={[0, 0, rot]}>
			<ISphere p={[0, 0, 0]} rad={0.3} c={oc} ol={0.45} />
			{[-1, 1].map((sd) => (
				<ISphere key={sd} p={[Math.cos(a) * 0.36, sd * Math.sin(a) * 0.36, 0]} rad={0.18} c="#f6f6f2" ol={0.45} />
			))}
			{eyes && (
				<group rotation={[0, 0, -rot]}>
					<Eyes p={[-0.04, 0.06, 0.27]} look={Math.sin(rot * 2)} />
				</group>
			)}
			{signs && (
				<>
					<Label id={`${id}-plus`} text="+" p={[0.55, 0, 0.05]} w={0.3} h={0.3} bg="transparent" fg="#2a3ad8" size={0.95} />
					<Label id={`${id}-minus`} text="−" p={[-0.5, 0, 0.05]} w={0.3} h={0.3} bg="transparent" fg="#e0262a" size={0.95} />
				</>
			)}
		</group>
	);
};
const MOLS = Array.from({length: 26}, (_, i) => ({p: [(hash(i * 1.3) - 0.5) * 4.2, 0.4 + hash(i * 2.7) * 3.2, (hash(i * 4.1) - 0.5) * 1.6] as V3, ph: hash(i * 7.7) * 6}));
/** Inside the soup: a crowd of water molecules. mode: drift | align (all follow the wave) | jiggle (bump, warm up) */
const SoupInside: React.FC<{f: number; mode: 'drift' | 'align' | 'jiggle'; field?: number; warm?: number; children?: React.ReactNode}> = ({f, mode, field = 0, warm = 0, children}) => (
	<group>
		<InkLights focus={[0, 2, 0]} area={5} sun={[2, 6, 5]} bg="#f2c27a" />
		<mesh position={[0, 2, -2]}>
			<planeGeometry args={[30, 20]} />
			<meshBasicMaterial color="#f0b866" />
		</mesh>
		{MOLS.map((m, i) => {
			let rot = m.ph + Math.sin(f * 0.02 + m.ph) * 0.6;
			let p = m.p;
			if (mode === 'align') rot = field + Math.sin(f * 0.1 + i) * 0.08;
			if (mode === 'jiggle') {
				rot = m.ph + Math.sin(f * 0.9 + i) * 1.2;
				p = [m.p[0] + Math.sin(f * 1.3 + i) * 0.06, m.p[1] + Math.cos(f * 1.1 + i * 2) * 0.06, m.p[2]];
			}
			return <Water key={i} p={[p[0], p[1] + Math.sin(f * 0.03 + i) * 0.05, p[2]]} rot={rot} s={0.55} warm={warm} eyes={i % 3 === 0} />;
		})}
		{children}
	</group>
);

// ---------------- hot / cold spots ----------------
const spotTex = () =>
	tex('hot-cold', 256, 256, (c, w, h) => {
		const img = c.createImageData(w, h);
		for (let y = 0; y < h; y++)
			for (let x = 0; x < w; x++) {
				const v = Math.sin((x / w) * Math.PI * 4) * Math.sin((y / h) * Math.PI * 4);
				const k = (v + 1) / 2;
				const i = (y * w + x) * 4;
				img.data[i] = 120 + k * 135;
				img.data[i + 1] = 150 - Math.abs(v) * 40;
				img.data[i + 2] = 255 - k * 175;
				img.data[i + 3] = 255;
			}
		c.putImageData(img, 0, 0);
	});

// ---------------- chocolate, ruler, fork ----------------
const Chocolate: React.FC<{p: V3; melt: number}> = ({p, melt}) => (
	<group position={p}>
		<IBox p={[0, 0.03, 0]} s={[1.6, 0.06, 0.42]} c="#5a3420" />
		{Array.from({length: 8}, (_, i) => (
			<IBox key={i} p={[-0.7 + i * 0.2, 0.07, 0]} s={[0.17, 0.02, 0.36]} c="#6b3d24" />
		))}
		{[-0.6, 0, 0.6].map((x, i) =>
			melt > i * 0.15 ? <ISphere key={x} p={[x, 0.08, 0]} sc={[1.4 * Math.min(1, (melt - i * 0.15) * 2), 0.25, 1.1]} rad={0.13} c="#3a1f12" ol={0.3} /> : null,
		)}
	</group>
);
const Ruler: React.FC<{p: V3; show: number}> = ({p, show}) => (
	<group position={p} scale={[1, 1, show]}>
		<IBox p={[0, 0.01, 0]} s={[1.7, 0.02, 0.18]} c="#f2d45a" />
		{Array.from({length: 18}, (_, i) => (
			<IBox key={i} p={[-0.8 + i * 0.1, 0.022, -0.06 + (i % 5 === 0 ? 0.02 : 0)]} s={[0.008, 0.004, i % 5 === 0 ? 0.07 : 0.04]} c="#2a2622" edges={false} shadow={false} />
		))}
	</group>
);
const Fork: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
	<group position={p} rotation={r}>
		<IBox p={[0.3, 0, 0]} s={[0.5, 0.02, 0.07]} c="#c8cfd6" />
		<IBox p={[0.0, 0, 0]} s={[0.12, 0.02, 0.12]} c="#c8cfd6" />
		{[-0.045, -0.015, 0.015, 0.045].map((z) => (
			<IBox key={z} p={[-0.13, 0, z]} s={[0.16, 0.018, 0.016]} c="#c8cfd6" />
		))}
	</group>
);
const Sparks: React.FC<{p: V3; f: number; on: boolean}> = ({p, f, on}) => {
	if (!on) return null;
	const k = Math.floor(f / 2);
	return (
		<group position={p}>
			{Array.from({length: 5}, (_, i) => {
				const pts: V3[] = Array.from({length: 5}, (_, j) => [(hash(k * 7 + i * 3 + j) - 0.5) * 0.04 * j, j * 0.022, (hash(k * 5 + i + j * 9) - 0.5) * 0.04 * j]);
				return hash(k + i) > 0.35 ? <Squiggle key={i} pts={pts} c={i % 2 ? '#ffffff' : '#9fd8ff'} r={0.006} /> : null;
			})}
			<Glow p={[0, 0.04, 0]} s={0.3} c="#9fd8ff" o={0.4 + hash(k) * 0.5} />
		</group>
	);
};

// ---------------- scenes ----------------
type Kind = 'outside' | 'inside' | 'soup' | 'flip' | 'jiggle' | 'one' | 'plate' | 'spots' | 'spin' | 'choc' | 'wave' | 'fork' | 'end';
const Scene: React.FC<{c: ShotCtx; t0: number; kind: Kind}> = ({c, t0, kind}) => {
	const t = t0 + c.f / 30;
	const f = t * 30;
	const secs = Math.max(0, 30 - Math.floor(t * 0.5));
	const timer = `0:${String(secs).padStart(2, '0')}`;
	if (kind === 'outside' || kind === 'end')
		return (
			<Kitchen>
				<Microwave f={f} timer={kind === 'end' ? '0:00' : timer} on inner={<Turntable p={[0, 0, 0]} spin={f * 0.03}><SoupBowl p={[0, 0, 0]} f={f} /></Turntable>} />
				{kind === 'end' && t > sec('m14') + 1.6 && <Label id="ding" text="DING!" p={[-0.2, TOP + 1.25, 0.6]} w={0.8} h={0.25} bg="transparent" fg="#e0262a" size={0.9} />}
			</Kitchen>
		);
	if (kind === 'inside' || kind === 'spin' || kind === 'fork')
		return (
			<Kitchen>
				<Microwave
					f={f}
					cut
					timer={timer}
					inner={
						<>
							<Turntable p={[0, 0, 0]} spin={kind === 'spin' ? f * 0.06 : f * 0.01}>
								{kind === 'fork' ? <Fork p={[0, 0.02, 0]} r={[0, 0.6, 0]} /> : <SoupBowl p={[0.12, 0, 0.05]} f={f} />}
							</Turntable>
							{kind === 'inside' && <Waves f={f - sec('m2@4') * 30 + 30} n={t > sec('m3') ? 3 : 1} />}
							{kind === 'spin' && (
								<mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
									<planeGeometry args={[0.98, 0.84]} />
									<meshBasicMaterial map={spotTex()} transparent opacity={0.55} />
								</mesh>
							)}
							{kind === 'fork' && <Sparks p={[-0.18, 0.1, 0.05]} f={f} on={t > sec('m13@6')} />}
							{kind === 'fork' && <Sparks p={[0.12, 0.1, -0.1]} f={f + 7} on={t > sec('m13@9')} />}
						</>
					}
				>
					<group position={[0.5, H - 0.25, -0.1]}>
						<Magnetron glow={kind === 'inside' ? k01(t, sec('m2@6'), sec('m2@6') + 0.4) : 0.6} />
					</group>
				</Microwave>
			</Kitchen>
		);
	if (kind === 'soup') return <SoupInside f={f} mode="drift" />;
	if (kind === 'flip') return <SoupInside f={f} mode="align" field={(Math.floor(f / 6) % 2) * Math.PI} />;
	if (kind === 'jiggle') {
		const w = ease(k01(t, sec('m7'), sec('m7@7')));
		return (
			<SoupInside f={f} mode="jiggle" warm={w}>
				{w > 0.2 &&
					Array.from({length: 7}, (_, i) => {
						const a = ((f * 0.015 + i / 7) % 1 + 1) % 1;
						return <Squiggle key={i} pts={Array.from({length: 12}, (_, k) => [-1.8 + i * 0.6 + Math.sin(k * 0.8 + f * 0.15 + i) * 0.08, 3.6 + k * 0.12 + a * 0.6, 0.8] as V3)} c="#ff7a2a" r={0.025} o={Math.sin(a * Math.PI) * w} />;
					})}
			</SoupInside>
		);
	}
	if (kind === 'one') {
		const field = Math.sign(Math.sin((t - sec('m5@12')) * 2.2)) * Math.PI * 0.5 + Math.PI * 0.5;
		const k = ease(k01(t, sec('m5@12'), sec('m5@12') + 0.4));
		return (
			<SoupInside f={f} mode="drift">
				<group position={[0, 2, 1.5]}>
					<Water p={[0, 0, 0]} rot={k > 0 ? field * k + 0.9 * (1 - k) : 0.9} s={1.4} signs id="one" />
					{t > sec('m5@12') && <Squiggle pts={Array.from({length: 40}, (_, i) => [-1.5 + i * 0.075, Math.sin(i * 0.5 - f * 0.4) * 0.15 - 0.9, 0.3] as V3)} c="#ffd23f" r={0.02} />}
				</group>
			</SoupInside>
		);
	}
	if (kind === 'plate')
		return (
			<Kitchen>
				<Microwave f={f} cut timer={timer} inner={<Turntable p={[0, 0, 0]} spin={f * 0.01}><SoupBowl p={[0.05, 0, 0.05]} f={f} /></Turntable>} />
				<Label id="plate-cool" text="PLATE: COOL" p={[-0.15, TOP + 0.25, 0.55]} w={0.55} h={0.1} bg="#2a3ad8" fg="#fff" size={0.7} />
				<Label id="soup-hot" text="SOUP: HOT" p={[0.0, TOP + 0.62, 0.3]} w={0.5} h={0.1} bg="#e0262a" fg="#fff" size={0.7} />
			</Kitchen>
		);
	if (kind === 'spots')
		return (
			<Kitchen>
				<Microwave
					f={f}
					cut
					timer={timer}
					inner={
						<>
							<mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
								<planeGeometry args={[0.98, 0.84]} />
								<meshBasicMaterial map={spotTex()} transparent opacity={0.75 * k01(t, sec('m9@8'), sec('m9@8') + 0.5)} />
							</mesh>
							<SoupBowl p={[0.28, 0.05, 0.22]} f={f} steam={false} s={0.6} />
						</>
					}
				/>
			</Kitchen>
		);
	if (kind === 'choc' || kind === 'wave') {
		const melt = kind === 'wave' ? 1 : ease(k01(t, sec('m11@8'), sec('m11@14')));
		return (
			<group>
				<InkLights focus={[0, 0, 0]} area={2} sun={[1.5, 4, 3]} bg="#e9eef0" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#d9dfe4" rep={[2, 2]} />
				<Chocolate p={[0, 0, 0]} melt={melt} />
				<Ruler p={[0, 0, 0.42]} show={k01(t, sec('m11@15'), sec('m11@15') + 0.3) || (kind === 'wave' ? 1 : 0)} />
				{(kind === 'wave' || t > sec('m11@15')) && <Label id="six-cm" text="6 cm" p={[0.3, 0.18, 0.42]} r={[-0.9, 0, 0]} w={0.4} h={0.12} bg="transparent" fg="#2a3ad8" size={0.85} />}
				{kind === 'wave' && <Squiggle pts={Array.from({length: 80}, (_, i) => [-0.9 + i * 0.0225, 0.35 + Math.sin(((-0.9 + i * 0.0225 + 0.6) / 0.6) * Math.PI - Math.PI / 2) * 0.15 * ease(k01(t, sec('m12'), sec('m12') + 0.6)), 0] as V3)} c="#ffd23f" r={0.012} />}
				{kind === 'wave' && t > sec('m12@11') && (
					<Label id="formula" text={'2 × 6 cm × 2.45 GHz\n≈ 300,000 km/s'} p={[0, 0.82, -0.2]} w={1.1} h={0.32} bg="#ffffff" fg="#2a3ad8" size={0.8} border="#2a2622" />
				)}
			</group>
		);
	}
	return null;
};
const S = (at: string, kind: Kind, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={sec(at)} kind={kind} />});
const SHOTS: Shot[] = [
	S('m1', 'outside', [K([1.6, 2.2, 3.4], [0, 1.35, 0], 38), K([0.6, 1.6, 2.3], [-0.2, 1.35, 0.3], 34)]),
	S('m2', 'inside', [K([0.2, 2.2, 2.4], [0.0, 1.35, 0], 40), K([0.75, 2.5, 1.2], [0.5, 1.6, -0.1], 38)], 'zoom'),
	S('m3', 'inside', [K([-0.9, 1.9, 2.0], [-0.25, 1.25, 0], 38), K([0.5, 1.7, 1.9], [-0.25, 1.3, 0], 38)], 'dissolve'),
	S('m4', 'soup', [K([0, 2.2, 7], [0, 2, 0], 44), K([0, 2.1, 5.4], [0, 2, 0], 40)], 'zoom'),
	S('m5', 'one', [K([0.2, 2.1, 6.4], [0, 1.9, 1.5], 38), K([0, 2.0, 5.6], [0, 1.85, 1.5], 36)], 'dissolve'),
	S('m6', 'flip', [K([0, 2.2, 6.2], [0, 2, 0], 42), K([0, 2.2, 5.6], [0, 2, 0], 42)], 'whip'),
	S('m7', 'jiggle', [K([0, 2.1, 5.2], [0, 2, 0], 40), K([0.4, 2.4, 7.2], [0, 2.2, 0], 46)], 'dissolve'),
	S('m8', 'plate', [K([0.9, 1.8, 2.3], [-0.1, 1.2, 0], 38), K([0.5, 1.6, 1.9], [-0.15, 1.15, 0], 34)], 'zoom'),
	S('m9', 'spots', [K([-0.25, 3.6, 0.9], [-0.25, 0.95, 0], 40), K([-0.25, 3.3, 0.7], [-0.25, 0.95, 0], 38)], 'dissolve'),
	S('m10', 'spin', [K([-0.25, 3.3, 0.8], [-0.25, 0.95, 0], 40), K([0.6, 2.2, 2.2], [-0.25, 1.05, 0], 40)], 'dissolve'),
	S('m11', 'choc', [K([0.7, 1.7, 2.4], [0, 0.05, 0.15], 42), K([0.2, 1.9, 2.0], [0, 0.05, 0.2], 40)], 'zoom'),
	S('m12', 'wave', [K([0, 1.3, 3.2], [0, 0.4, 0], 42), K([0, 1.2, 2.9], [0, 0.45, 0], 42)], 'dissolve'),
	S('m13', 'fork', [K([0.5, 2.0, 2.4], [-0.25, 1.05, 0], 38), K([0.2, 1.8, 1.9], [-0.25, 1.05, 0], 36)], 'zoom'),
	S('m14', 'end', [K([0.5, 1.6, 1.9], [-0.2, 1.35, 0.3], 34), K([1.8, 2.3, 3.8], [0, 1.4, 0], 40)], 'dissolve'),
];

// the jiggle scenes: soup mode changes inside one 'soup' kind by line
const SoupModes: Record<string, 'drift' | 'align' | 'jiggle'> = {m4: 'drift', m6: 'align', m7: 'jiggle'};
void SoupModes;

const CAPS: Cap[] = [
	{t0: sec('m1@3'), t1: sec('m2'), text: 'not outside in', color: 'red'},
	{t0: sec('m2@5'), t1: sec('m2@7'), text: 'magnetron'},
	{t0: sec('m2@7'), t1: sec('m3'), text: 'invisible waves'},
	{t0: sec('m3@8'), t1: sec('m4'), text: '2.5 billion flips/s', color: 'blue', big: true},
	{t0: sec('m4@5'), t1: sec('m5'), text: 'water molecules'},
	{t0: sec('m5@3'), t1: sec('m5@12'), text: '+ end and − end'},
	{t0: sec('m5@12'), t1: sec('m6'), text: 'line up with the wave'},
	{t0: sec('m6'), t1: sec('m7'), text: 'flip flip flip', color: 'blue'},
	{t0: sec('m7@2'), t1: sec('m7@7'), text: 'jiggling'},
	{t0: sec('m7@7'), t1: sec('m8'), text: '= heat', color: 'red', big: true},
	{t0: sec('m8@2'), t1: sec('m9'), text: 'almost no water'},
	{t0: sec('m9@8'), t1: sec('m10'), text: 'hot spots', color: 'red'},
	{t0: sec('m9@11'), t1: sec('m10'), text: 'cold spots', color: 'blue', row: 1},
	{t0: sec('m10@3'), t1: sec('m11'), text: 'the spinning plate'},
	{t0: sec('m11@7'), t1: sec('m11@13'), text: 'chocolate test'},
	{t0: sec('m11@13'), t1: sec('m12'), text: '6 cm apart', color: 'blue', big: true},
	{t0: sec('m12@3'), t1: sec('m12@10'), text: 'half a wave'},
	{t0: sec('m12@11'), t1: sec('m13'), text: 'the speed of light', color: 'blue'},
	{t0: sec('m13@1'), t1: sec('m14'), text: 'metal = sparks', color: 'red'},
	{t0: sec('m14@1'), t1: sec('m14$') + 0.6, text: 'stir your soup'},
];

export const Microwave60: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('microwave/mix.wav')} />
	</InkFrame>
);
void ITorus;
