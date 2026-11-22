/**
 * TECH KIT: graphics card, CRT game screen, neural network, 3D chart line, race kart + track.
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../draw/util';
import {tex} from '../real/tex';
import {B, Cy, Glow, Label, V3} from './Kit';

// ---------------- graphics card ----------------
const pcbTex = (c0: string) =>
	tex(`pcb-${c0}`, 256, 128, (c, w, h) => {
		c.fillStyle = c0;
		c.fillRect(0, 0, w, h);
		c.strokeStyle = 'rgba(255,220,120,0.55)';
		c.lineWidth = 1.2;
		for (let i = 0; i < 70; i++) {
			const x = hash(i) * w;
			const y = hash(i * 3) * h;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x + (hash(i * 5) - 0.5) * 60, y);
			c.lineTo(x + (hash(i * 5) - 0.5) * 60, y + (hash(i * 7) - 0.5) * 40);
			c.stroke();
		}
		for (let i = 0; i < 30; i++) {
			c.fillStyle = '#222';
			c.fillRect(hash(i * 11) * w, hash(i * 13) * h, 6, 3);
		}
	});
/** Graphics card ~0.3 x 0.11 x 0.04 m at s=1 (scale it up for hero shots). `glow` lights the logo. */
export const GPUCard: React.FC<{p?: V3; r?: V3; s?: number; label?: string; glow?: number; fan?: number; pcb?: string; shroud?: string}> = ({p, r, s = 1, label = 'NVIDIA', glow = 1, fan = 0, pcb = '#1d5a2e', shroud = '#2a2d33'}) => (
	<group position={p} rotation={r} scale={[s, s, s]}>
		<mesh castShadow receiveShadow>
			<boxGeometry args={[3, 0.06, 1.2]} />
			<meshStandardMaterial map={pcbTex(pcb)} roughness={0.5} />
		</mesh>
		<B p={[0, 0.25, 0]} s={[2.8, 0.42, 1.1]} c={shroud} metal={0.6} rough={0.35} />
		{Array.from({length: 18}, (_, i) => (
			<B key={i} p={[-1.25 + i * 0.15, 0.25, -0.56]} s={[0.04, 0.38, 0.02]} c="#9aa0a8" metal={0.8} rough={0.3} shadow={false} />
		))}
		<group position={[-0.55, 0.47, 0]}>
			<Cy rt={0.42} h={0.04} c="#111" />
			<group rotation={[0, fan, 0]}>
				{Array.from({length: 7}, (_, b) => (
					<B key={b} r={[0, (b * Math.PI * 2) / 7, 0.3]} p={[0, 0.01, 0]} s={[0.38, 0.01, 0.1]} c="#30333a" shadow={false} />
				))}
			</group>
		</group>
		<B p={[0.8, 0.47, 0]} s={[1.0, 0.02, 0.5]} c="#16181c" />
		<Label id={`gpu-${label}`} text={label} p={[0.8, 0.49, 0]} r={[-Math.PI / 2, 0, 0]} w={0.95} h={0.32} bg="transparent" fg="#76b900" size={0.75} glow />
		{glow > 0 && <Glow p={[0.8, 0.6, 0]} s={1.6} c="#76b900" o={0.35 * glow} />}
		{Array.from({length: 22}, (_, i) => (
			<B key={i} p={[-1.3 + i * 0.1, -0.06, 0.62]} s={[0.05, 0.08, 0.03]} c="#d4af37" metal={0.9} rough={0.2} shadow={false} />
		))}
		<B p={[1.52, 0.2, 0]} s={[0.04, 0.5, 1.2]} c="#b9bec6" metal={0.8} rough={0.3} />
	</group>
);

/** Square chip on a board (for "RIVA 128", "GPU" hero shots). ~2 m wide at s=1. */
export const Chip: React.FC<{p?: V3; r?: V3; s?: number; title: string; sub?: string; glow?: number; color?: string}> = ({p, r, s = 1, title, sub, glow = 1, color = '#76b900'}) => (
	<group position={p} rotation={r} scale={[s, s, s]}>
		<mesh castShadow receiveShadow>
			<boxGeometry args={[2.2, 0.08, 2.2]} />
			<meshStandardMaterial map={pcbTex('#1d5a2e')} roughness={0.5} />
		</mesh>
		<B p={[0, 0.12, 0]} s={[1.3, 0.16, 1.3]} c="#d9dde3" metal={0.85} rough={0.25} />
		<B p={[0, 0.21, 0]} s={[1.0, 0.03, 1.0]} c="#16181c" />
		<Label id={`chip-${title}`} text={title} p={[0, 0.23, sub ? -0.12 : 0]} r={[-Math.PI / 2, 0, 0]} w={0.95} h={0.4} bg="transparent" fg={color} size={0.75} glow />
		{sub && <Label id={`chip-sub-${sub}`} text={sub} p={[0, 0.23, 0.25]} r={[-Math.PI / 2, 0, 0]} w={0.9} h={0.22} bg="transparent" fg="#cfd6df" size={0.7} glow />}
		{[-1, 1].flatMap((sx) =>
			Array.from({length: 10}, (_, i) => <B key={`${sx}-${i}`} p={[sx * 0.72, 0.06, -0.55 + i * 0.12]} s={[0.12, 0.03, 0.05]} c="#d4af37" metal={0.9} rough={0.2} shadow={false} />),
		)}
		{glow > 0 && <Glow p={[0, 0.5, 0]} s={3.2} c={color} o={0.35 * glow} />}
	</group>
);

// ---------------- CRT game screen ----------------
const gameCanvases = new Map<string, {cv: HTMLCanvasElement; t: THREE.CanvasTexture}>();
/** A screen showing a racing game. quality 0 = blocky early-90s, 1 = smooth shaded. */
export const GameScreen: React.FC<{id: string; p?: V3; r?: V3; w: number; h: number; quality: number; f: number}> = ({id, p, r, w, h, quality, f}) => {
	let e = gameCanvases.get(id);
	if (!e) {
		const cv = document.createElement('canvas');
		cv.width = 320;
		cv.height = 240;
		const t = new THREE.CanvasTexture(cv);
		t.colorSpace = THREE.SRGBColorSpace;
		e = {cv, t};
		gameCanvases.set(id, e);
	}
	const c = e.cv.getContext('2d')!;
	const W = 320;
	const H = 240;
	const q = Math.max(0, Math.min(1, quality));
	const sky = c.createLinearGradient(0, 0, 0, H / 2);
	sky.addColorStop(0, q > 0.5 ? '#3a7bd5' : '#2040a0');
	sky.addColorStop(1, q > 0.5 ? '#9fd3ff' : '#2040a0');
	c.fillStyle = sky;
	c.fillRect(0, 0, W, H / 2);
	c.fillStyle = q > 0.5 ? '#3f9b3f' : '#108010';
	c.fillRect(0, H / 2, W, H / 2);
	// road with moving stripes
	const steps = 24;
	for (let i = 0; i < steps; i++) {
		const y0 = H / 2 + (i / steps) * (H / 2);
		const y1 = H / 2 + ((i + 1) / steps) * (H / 2);
		const k0 = i / steps;
		const rw = 20 + k0 * 260;
		c.fillStyle = (Math.floor(i - f * 0.6) % 2 === 0) ? (q > 0.5 ? '#5c5f66' : '#606060') : q > 0.5 ? '#54575e' : '#505050';
		c.fillRect(W / 2 - rw / 2, y0, rw, y1 - y0 + 1);
		if (Math.floor(i - f * 0.6) % 2 === 0) {
			c.fillStyle = '#eeeeee';
			c.fillRect(W / 2 - 2 - k0 * 3, y0, 4 + k0 * 6, y1 - y0 + 1);
		}
	}
	// car
	const cx = W / 2 + Math.sin(f * 0.08) * 30;
	if (q < 0.5) {
		c.fillStyle = '#d00000';
		c.fillRect(cx - 30, 180, 60, 26);
		c.fillStyle = '#000';
		c.fillRect(cx - 32, 200, 14, 12);
		c.fillRect(cx + 18, 200, 14, 12);
	} else {
		const g = c.createLinearGradient(cx - 34, 170, cx + 34, 210);
		g.addColorStop(0, '#ff5252');
		g.addColorStop(1, '#8a0000');
		c.fillStyle = g;
		c.beginPath();
		c.roundRect(cx - 36, 176, 72, 30, 10);
		c.fill();
		c.fillStyle = '#9fd3ff';
		c.beginPath();
		c.roundRect(cx - 20, 168, 40, 14, 5);
		c.fill();
		c.fillStyle = '#111';
		c.beginPath();
		c.ellipse(cx - 26, 206, 9, 6, 0, 0, Math.PI * 2);
		c.ellipse(cx + 26, 206, 9, 6, 0, 0, Math.PI * 2);
		c.fill();
	}
	// pixelate when low quality
	if (q < 0.5) {
		const px = 8;
		const img = c.getImageData(0, 0, W, H);
		for (let y = 0; y < H; y += px)
			for (let x = 0; x < W; x += px) {
				const i = (y * W + x) * 4;
				c.fillStyle = `rgb(${img.data[i]},${img.data[i + 1]},${img.data[i + 2]})`;
				c.fillRect(x, y, px, px);
			}
	}
	// scanlines
	c.fillStyle = 'rgba(0,0,0,0.18)';
	for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
	e.t.needsUpdate = true;
	return (
		<mesh position={p} rotation={r}>
			<planeGeometry args={[w, h]} />
			<meshBasicMaterial map={e.t} toneMapped={false} />
		</mesh>
	);
};

// ---------------- neural network ----------------
/** Layers of glowing nodes + links. `act` 0..1 sweeps activation through the layers; `boom` 0..1 explodes it outward. */
export const NeuralNet: React.FC<{p?: V3; s?: number; act: number; boom?: number}> = ({p, s = 1, act, boom = 0}) => {
	const layers = [5, 8, 8, 6, 3];
	const nodes = useMemo(() => {
		const out: {v: THREE.Vector3; l: number}[] = [];
		layers.forEach((n, l) => {
			for (let i = 0; i < n; i++) out.push({v: new THREE.Vector3((l - 2) * 1.4, (i - (n - 1) / 2) * 0.55, (hash(l * 9 + i) - 0.5) * 0.6), l});
		});
		return out;
	}, []);
	const links = useMemo(() => {
		const pos: number[] = [];
		nodes.forEach((a) =>
			nodes.forEach((b) => {
				if (b.l === a.l + 1 && hash(a.v.y * 13 + b.v.y * 7 + a.l) > 0.35) pos.push(a.v.x, a.v.y, a.v.z, b.v.x, b.v.y, b.v.z);
			}),
		);
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		return g;
	}, [nodes]);
	const ref = useRef<THREE.InstancedMesh>(null);
	const colors = useMemo(() => new Float32Array(nodes.length * 3), [nodes]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		const c = new THREE.Color();
		nodes.forEach((n, i) => {
			const push = 1 + boom * (1.5 + hash(i) * 2.5);
			d.position.copy(n.v).multiplyScalar(push);
			const on = Math.max(0, 1 - Math.abs(act * 5 - n.l - 0.5));
			d.scale.setScalar(1 + on * 0.6 + boom * 0.6);
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
			c.set('#2b6cff').lerp(new THREE.Color('#9dff4a'), Math.min(1, on + boom));
			ref.current!.setColorAt(i, c);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
		if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
	});
	return (
		<group position={p} scale={[s, s, s]}>
			<instancedMesh ref={ref} args={[undefined, undefined, nodes.length]}>
				<sphereGeometry args={[0.13, 16, 12]} />
				<meshBasicMaterial toneMapped={false} />
				<instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
			</instancedMesh>
			<lineSegments geometry={links} scale={[1 + boom * 2, 1 + boom * 2, 1 + boom * 2]}>
				<lineBasicMaterial color="#58a6ff" transparent opacity={0.35 + act * 0.3} toneMapped={false} />
			</lineSegments>
			<Glow p={[0, 0, 0]} s={6 + boom * 10} c="#76b900" o={0.15 + act * 0.25 + boom * 0.4} />
		</group>
	);
};

// ---------------- 3D chart line ----------------
/** A glowing chart line drawn over time. pts in local units; `k` 0..1 how much is drawn. */
export const ChartLine: React.FC<{pts: [number, number][]; k: number; color?: string; p?: V3; s?: number}> = ({pts, k, color = '#76b900', p, s = 1}) => {
	const n = Math.max(2, Math.ceil(pts.length * Math.min(1, Math.max(0.02, k))));
	const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.slice(0, n).map(([x, y]) => new THREE.Vector3(x, y, 0))), [pts, n]);
	const last = pts[Math.min(pts.length - 1, n - 1)];
	return (
		<group position={p} scale={[s, s, s]}>
			<mesh>
				<tubeGeometry args={[curve, 64, 0.06, 8, false]} />
				<meshBasicMaterial color={color} toneMapped={false} />
			</mesh>
			<Glow p={[last[0], last[1], 0]} s={1.4} c={color} o={0.9} />
		</group>
	);
};

// ---------------- race kart + track ----------------
export const Kart: React.FC<{p: V3; ry?: number; c: string; label: string; roll?: number; children?: React.ReactNode}> = ({p, ry = 0, c, label, roll = 0, children}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<B p={[0, 0.35, 0]} s={[1.4, 0.3, 2.6]} c={c} metal={0.3} rough={0.4} />
		<B p={[0, 0.6, -0.9]} s={[1.2, 0.5, 0.6]} c={c} metal={0.3} rough={0.4} />
		<B p={[0, 0.62, 1.25]} s={[1.5, 0.08, 0.45]} c="#16181c" />
		<B p={[0, 0.9, -1.25]} s={[1.6, 0.08, 0.4]} c="#16181c" />
		<Label id={`kart-${label}-${c}`} text={label} p={[0.71, 0.45, 0]} r={[0, Math.PI / 2, 0]} w={1.9} h={0.3} bg="transparent" fg="#ffffff" size={0.8} />
		<Label id={`kartb-${label}-${c}`} text={label} p={[-0.71, 0.45, 0]} r={[0, -Math.PI / 2, 0]} w={1.9} h={0.3} bg="transparent" fg="#ffffff" size={0.8} />
		{[
			[0.8, 0.9],
			[-0.8, 0.9],
			[0.8, -0.95],
			[-0.8, -0.95],
		].map(([x, z], i) => (
			<group key={i} position={[x, 0.3, z]} rotation={[roll, 0, Math.PI / 2]}>
				<Cy rt={0.3} h={0.28} c="#141414" rough={0.9} />
				<Cy rt={0.14} h={0.3} c="#c9ced6" metal={0.7} />
			</group>
		))}
		{/* steering wheel + column (the driver's hands rest on it) */}
		<Cy p={[0, 0.72, 0.45]} r={[-0.9, 0, 0]} rt={0.025} h={0.6} c="#222" />
		<mesh position={[0, 0.9, 0.22]} rotation={[-0.75, 0, 0]} castShadow>
			<torusGeometry args={[0.15, 0.025, 8, 24]} />
			<meshStandardMaterial color="#1a1a1a" roughness={0.5} />
		</mesh>
		{children}
	</group>
);

/** Oval race track centred at origin (long axis along x), with stands and a crowd slot. */
export const OvalTrack: React.FC<{rx?: number; rz?: number; width?: number}> = ({rx = 26, rz = 14, width = 7}) => {
	const geo = useMemo(() => {
		const outer = new THREE.Shape();
		const inner = new THREE.Path();
		const N = 96;
		for (let i = 0; i <= N; i++) {
			const a = (i / N) * Math.PI * 2;
			const ox = Math.cos(a) * (rx + width / 2);
			const oz = Math.sin(a) * (rz + width / 2);
			if (i === 0) outer.moveTo(ox, oz);
			else outer.lineTo(ox, oz);
			const ix = Math.cos(a) * (rx - width / 2);
			const iz = Math.sin(a) * (rz - width / 2);
			if (i === 0) inner.moveTo(ix, iz);
			else inner.lineTo(ix, iz);
		}
		outer.holes.push(inner);
		return new THREE.ShapeGeometry(outer, 1);
	}, [rx, rz, width]);
	const lines = useMemo(() => {
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 120; i++) {
			const a = (i / 120) * Math.PI * 2;
			pts.push(new THREE.Vector3(Math.cos(a) * rx, 0.03, Math.sin(a) * rz));
		}
		return new THREE.BufferGeometry().setFromPoints(pts);
	}, [rx, rz]);
	return (
		<group>
			<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
				<primitive object={geo} attach="geometry" />
				<meshStandardMaterial color="#c4552f" roughness={0.9} side={THREE.DoubleSide} />
			</mesh>
			<line>
				<primitive object={lines} attach="geometry" />
				<lineDashedMaterial color="#ffffff" dashSize={1} gapSize={1} />
			</line>
		</group>
	);
};
/** Position on the oval for parameter t (radians). Returns [x, z, heading]. */
export const ovalAt = (t: number, rx = 26, rz = 14): [number, number, number] => {
	const x = Math.cos(t) * rx;
	const z = Math.sin(t) * rz;
	const dx = -Math.sin(t) * rx;
	const dz = Math.cos(t) * rz;
	return [x, z, Math.atan2(dx, dz)];
};
