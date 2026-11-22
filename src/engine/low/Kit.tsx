/**
 * LOW-POLY KIT - the reference channel's look:
 * flat colours (almost no textures), soft long shadows, a few glowing parts,
 * simple shapes, gradient skies, crowds of pill-people. Cheap to render.
 */
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../draw/util';
import {tex} from '../real/tex';

export type V3 = [number, number, number];

// ---------------- lighting ----------------
export const LowLights: React.FC<{
	bg?: string;
	sky?: string;
	ground?: string;
	sun?: string;
	sunI?: number;
	sunDir?: V3;
	focus?: V3;
	area?: number;
	fog?: [string, number, number] | null;
	hemiI?: number;
	exposure?: number;
}> = ({bg = '#9cc8ec', sky = '#dfeeff', ground = '#8a7a6a', sun = '#fff2dc', sunI = 2.4, sunDir = [0.55, 0.75, 0.45], focus = [0, 0, 0], area = 14, fog = null, hemiI = 1.5, exposure = 1}) => {
	const {gl} = useThree();
	const light = useRef<THREE.DirectionalLight>(null);
	const target = useMemo(() => new THREE.Object3D(), []);
	useLayoutEffect(() => {
		gl.toneMapping = THREE.NeutralToneMapping;
		gl.toneMappingExposure = exposure;
		target.position.set(...focus);
		target.updateMatrixWorld();
		if (light.current) light.current.target = target;
	});
	const d = new THREE.Vector3(...sunDir).normalize().multiplyScalar(40);
	return (
		<>
			<color attach="background" args={[bg]} />
			{fog && <fog attach="fog" args={fog} />}
			<primitive object={target} />
			<hemisphereLight args={[sky, ground, hemiI]} />
			<ambientLight intensity={0.25} />
			<directionalLight
				ref={light}
				position={[focus[0] + d.x, focus[1] + d.y, focus[2] + d.z]}
				intensity={sunI}
				color={sun}
				castShadow
				shadow-mapSize={[1024, 1024]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={120}
				shadow-bias={-0.0006}
				shadow-normalBias={0.02}
			/>
		</>
	);
};

/** Big gradient sky dome (e.g. blue day, pink dusk). */
export const GradSky: React.FC<{top: string; mid: string; bottom: string}> = ({top, mid, bottom}) => {
	const t = tex(`grad-${top}-${mid}-${bottom}`, 8, 256, (c, w, h) => {
		const g = c.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, top);
		g.addColorStop(0.42, mid);
		g.addColorStop(0.5, bottom);
		g.addColorStop(1, bottom);
		c.fillStyle = g;
		c.fillRect(0, 0, w, h);
	});
	return (
		<mesh>
			<sphereGeometry args={[150, 24, 12]} />
			<meshBasicMaterial map={t} side={THREE.BackSide} fog={false} toneMapped={false} />
		</mesh>
	);
};

// ---------------- primitives ----------------
type Common = {p?: V3; r?: V3; c?: string; e?: string; ei?: number; rough?: number; metal?: number; shadow?: boolean; map?: THREE.Texture; opacity?: number};
const Mat: React.FC<Common> = ({c = '#ffffff', e, ei = 1, rough = 0.7, metal = 0, map, opacity}) => (
	<meshStandardMaterial color={c} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} roughness={rough} metalness={metal} map={map ?? null} transparent={opacity !== undefined} opacity={opacity ?? 1} />
);
export const B: React.FC<Common & {s: V3; children?: React.ReactNode}> = (pr) => (
	<mesh position={pr.p} rotation={pr.r} castShadow={pr.shadow !== false} receiveShadow>
		<boxGeometry args={pr.s} />
		<Mat {...pr} />
		{pr.children}
	</mesh>
);
export const Cy: React.FC<Common & {rt: number; rb?: number; h: number; seg?: number}> = (pr) => (
	<mesh position={pr.p} rotation={pr.r} castShadow={pr.shadow !== false} receiveShadow>
		<cylinderGeometry args={[pr.rt, pr.rb ?? pr.rt, pr.h, pr.seg ?? 20]} />
		<Mat {...pr} />
	</mesh>
);
export const Sp: React.FC<Common & {rad: number; sc?: V3}> = (pr) => (
	<mesh position={pr.p} rotation={pr.r} scale={pr.sc} castShadow={pr.shadow !== false} receiveShadow>
		<sphereGeometry args={[pr.rad, 20, 14]} />
		<Mat {...pr} />
	</mesh>
);

/** Soft additive glow sprite. */
export const Glow: React.FC<{p: V3; s: number; c: string; o?: number}> = ({p, s, c, o = 0.6}) => {
	const t = tex('lowglow', 64, 64, (ctx, w, h) => {
		const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
		g.addColorStop(0, 'rgba(255,255,255,1)');
		g.addColorStop(0.3, 'rgba(255,255,255,0.4)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
	});
	return (
		<sprite position={p} scale={[s, s, 1]}>
			<spriteMaterial map={t} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
		</sprite>
	);
};

// ---------------- text / signs / counters ----------------
const signCanvases = new Map<string, {cv: HTMLCanvasElement; t: THREE.CanvasTexture; last: string}>();
/** A flat sign with text. Re-draws only when the text changes (cheap counters). */
export const Label: React.FC<{id: string; text: string; p?: V3; r?: V3; w: number; h: number; bg?: string; fg?: string; size?: number; glow?: boolean; font?: string; border?: string}> = ({id, text, p, r, w, h, bg = '#ffffff', fg = '#111111', size = 0.6, glow, font = 'Montserrat', border}) => {
	const px = 256;
	let entry = signCanvases.get(id);
	if (!entry) {
		const cv = document.createElement('canvas');
		cv.width = Math.round(w * px);
		cv.height = Math.round(h * px);
		const t = new THREE.CanvasTexture(cv);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		entry = {cv, t, last: ''};
		signCanvases.set(id, entry);
	}
	const key = `${text}|${bg}|${fg}`;
	if (entry.last !== key) {
		const c = entry.cv.getContext('2d')!;
		const W = entry.cv.width;
		const H = entry.cv.height;
		c.clearRect(0, 0, W, H);
		if (bg !== 'transparent') {
			c.fillStyle = bg;
			c.fillRect(0, 0, W, H);
		}
		if (border) {
			c.strokeStyle = border;
			c.lineWidth = H * 0.08;
			c.strokeRect(0, 0, W, H);
		}
		const lines = text.split('\n');
		const fs = H * size / lines.length;
		c.font = `900 ${fs}px ${font}`;
		c.fillStyle = fg;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		lines.forEach((l, i) => {
			let s = fs;
			while (c.measureText(l).width > W * 0.92 && s > 8) {
				s *= 0.92;
				c.font = `900 ${s}px ${font}`;
			}
			c.fillText(l, W / 2, H * ((i + 0.5) / lines.length));
			c.font = `900 ${fs}px ${font}`;
		});
		entry.t.needsUpdate = true;
		entry.last = key;
	}
	return (
		<mesh position={p} rotation={r} receiveShadow>
			<planeGeometry args={[w, h]} />
			{glow ? <meshBasicMaterial map={entry.t} transparent toneMapped={false} /> : <meshStandardMaterial map={entry.t} transparent={bg === 'transparent'} roughness={0.6} />}
		</mesh>
	);
};

/** Count from a to b over [f0, f1] frames, formatted with commas. */
export const countUp = (f: number, f0: number, f1: number, a: number, b: number) => {
	const k = Math.min(1, Math.max(0, (f - f0) / Math.max(1, f1 - f0)));
	const e = 1 - Math.pow(1 - k, 3);
	return Math.round(a + (b - a) * e).toLocaleString('en-US');
};

// ---------------- nature ----------------
/** Instanced low-poly trees (cone/blob crowns), optional lemons on them. */
export const Trees: React.FC<{items: {x: number; z: number; s: number}[]; crown?: string; lemons?: boolean; blob?: boolean}> = ({items, crown = '#4f9a3e', lemons, blob = true}) => {
	const trunks = useRef<THREE.InstancedMesh>(null);
	const crowns = useRef<THREE.InstancedMesh>(null);
	const fruit = useRef<THREE.InstancedMesh>(null);
	const crownGeo = useMemo(() => (blob ? new THREE.IcosahedronGeometry(1, 1) : new THREE.ConeGeometry(0.9, 2.2, 7)), [blob]);
	const fruitPts = useMemo(() => {
		const out: THREE.Vector3[] = [];
		items.forEach((it, i) => {
			for (let k = 0; k < 9; k++) {
				const a = hash(i * 13 + k) * Math.PI * 2;
				const el = (hash(i * 7 + k * 3) - 0.3) * 1.2;
				out.push(new THREE.Vector3(it.x + Math.cos(a) * Math.cos(el) * 1.02 * it.s, (1.9 + Math.sin(el) * 0.85) * it.s, it.z + Math.sin(a) * Math.cos(el) * 1.02 * it.s));
			}
		});
		return out;
	}, [items]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		items.forEach((it, i) => {
			d.position.set(it.x, 0.6 * it.s, it.z);
			d.rotation.set(0, 0, 0);
			d.scale.set(it.s, it.s, it.s);
			d.updateMatrix();
			trunks.current!.setMatrixAt(i, d.matrix);
			d.position.set(it.x, (blob ? 1.9 : 2.2) * it.s, it.z);
			d.rotation.set(0, hash(i) * 6, 0);
			d.scale.set(it.s * (blob ? 1.05 : 1), it.s * (blob ? 0.9 : 1), it.s * (blob ? 1.05 : 1));
			d.updateMatrix();
			crowns.current!.setMatrixAt(i, d.matrix);
		});
		trunks.current!.instanceMatrix.needsUpdate = true;
		crowns.current!.instanceMatrix.needsUpdate = true;
		if (fruit.current) {
			fruitPts.forEach((pt, i) => {
				d.position.copy(pt);
				d.rotation.set(0, 0, 0);
				d.scale.setScalar(1);
				d.updateMatrix();
				fruit.current!.setMatrixAt(i, d.matrix);
			});
			fruit.current.instanceMatrix.needsUpdate = true;
		}
	}, [items, fruitPts, blob]);
	return (
		<>
			<instancedMesh ref={trunks} args={[undefined, undefined, items.length]} castShadow receiveShadow>
				<cylinderGeometry args={[0.1, 0.14, 1.2, 6]} />
				<meshStandardMaterial color="#7a5434" roughness={0.9} />
			</instancedMesh>
			<instancedMesh ref={crowns} args={[crownGeo, undefined, items.length]} castShadow receiveShadow>
				<meshStandardMaterial color={crown} roughness={0.85} flatShading />
			</instancedMesh>
			{lemons && (
				<instancedMesh ref={fruit} args={[undefined, undefined, fruitPts.length]} castShadow>
					<sphereGeometry args={[0.13, 8, 6]} />
					<meshStandardMaterial color="#ffd21f" roughness={0.5} emissive="#5a4400" emissiveIntensity={0.3} />
				</instancedMesh>
			)}
		</>
	);
};

export const gridItems = (nx: number, nz: number, dx: number, dz: number, x0: number, z0: number, jitter = 0.2, s = 1) =>
	Array.from({length: nx * nz}, (_, i) => ({x: x0 + (i % nx) * dx + (hash(i * 3.3) - 0.5) * jitter, z: z0 + Math.floor(i / nx) * dz + (hash(i * 5.1) - 0.5) * jitter, s: s * (0.85 + hash(i * 7.7) * 0.3)}));
export const randItems = (n: number, seed: number, x0: number, x1: number, z0: number, z1: number, s0 = 0.8, s1 = 1.4, clear: [number, number, number][] = []) => {
	const out: {x: number; z: number; s: number}[] = [];
	for (let i = 0; out.length < n && i < n * 5; i++) {
		const x = x0 + hash(i * 1.31 + seed) * (x1 - x0);
		const z = z0 + hash(i * 2.71 + seed * 3) * (z1 - z0);
		if (clear.some(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 < r * r)) continue;
		out.push({x, z, s: s0 + hash(i * 4.4 + seed) * (s1 - s0)});
	}
	return out;
};

// ---------------- crowd of pill people ----------------
const PILL_COLS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c', '#ff6b9a', '#34495e'];
export const Crowd: React.FC<{pts: {x: number; z: number; ry?: number}[]; bounce?: number; scale?: number}> = ({pts, bounce = 0.04, scale = 1}) => {
	const f = useCurrentFrame();
	const bodies = useRef<THREE.InstancedMesh>(null);
	const heads = useRef<THREE.InstancedMesh>(null);
	const colors = useMemo(() => {
		const a = new Float32Array(pts.length * 3);
		pts.forEach((_, i) => {
			const c = new THREE.Color(PILL_COLS[Math.floor(hash(i * 9.1) * PILL_COLS.length)]);
			a.set([c.r, c.g, c.b], i * 3);
		});
		return a;
	}, [pts]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		pts.forEach((p, i) => {
			const b = Math.abs(Math.sin(f * 0.25 + i * 1.7)) * bounce;
			d.position.set(p.x, (0.45 + b) * scale, p.z);
			d.rotation.set(0, p.ry ?? 0, 0);
			d.scale.setScalar(scale);
			d.updateMatrix();
			bodies.current!.setMatrixAt(i, d.matrix);
			d.position.set(p.x, (1.08 + b) * scale, p.z);
			d.updateMatrix();
			heads.current!.setMatrixAt(i, d.matrix);
		});
		bodies.current!.instanceMatrix.needsUpdate = true;
		heads.current!.instanceMatrix.needsUpdate = true;
	});
	return (
		<>
			<instancedMesh ref={bodies} args={[undefined, undefined, pts.length]} castShadow receiveShadow>
				<capsuleGeometry args={[0.22, 0.45, 4, 10]} />
				<instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
				<meshStandardMaterial roughness={0.6} />
			</instancedMesh>
			<instancedMesh ref={heads} args={[undefined, undefined, pts.length]} castShadow>
				<sphereGeometry args={[0.2, 14, 10]} />
				<meshStandardMaterial color="#f4f1ea" roughness={0.5} />
			</instancedMesh>
		</>
	);
};

// ---------------- city ----------------
const windowsTex = (base: string, lit: string) =>
	tex(`win-${base}-${lit}`, 128, 256, (c, w, h) => {
		c.fillStyle = base;
		c.fillRect(0, 0, w, h);
		for (let y = 12; y < h - 10; y += 26)
			for (let x = 10; x < w - 10; x += 28) {
				c.fillStyle = hash(x * 7 + y) > 0.35 ? lit : '#2b3550';
				c.fillRect(x, y, 18, 16);
			}
	});
export const Building: React.FC<{p: V3; s: V3; c: string; lit?: string}> = ({p, s, c, lit = '#bfe3ff'}) => {
	const t = useMemo(() => {
		const b = windowsTex(c, lit).clone();
		b.wrapS = b.wrapT = THREE.RepeatWrapping;
		b.repeat.set(Math.max(1, Math.round(s[0] / 3)), Math.max(1, Math.round(s[1] / 6)));
		b.needsUpdate = true;
		return b;
	}, [c, lit, s[0], s[1]]);
	return (
		<group position={p}>
			<mesh position={[0, s[1] / 2, 0]} castShadow receiveShadow>
				<boxGeometry args={s} />
				<meshStandardMaterial map={t} roughness={0.7} />
			</mesh>
			<B p={[0, s[1] + 0.1, 0]} s={[s[0] + 0.2, 0.2, s[2] + 0.2]} c="#e9e6df" />
		</group>
	);
};

// ---------------- vehicles ----------------
export const Truck: React.FC<{p: V3; ry?: number; c?: string; logo?: string; roll?: number}> = ({p, ry = 0, c = '#ffd21f', logo = 'SQUEEZE', roll = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<B p={[-0.4, 1.25, 0]} s={[3.2, 1.7, 1.6]} c="#f7f5ef" />
		<Label id={`truck-${logo}-${c}`} text={logo} p={[-0.4, 1.3, 0.81]} w={2.8} h={0.7} bg={c} fg="#1c1c1c" size={0.7} />
		<B p={[1.75, 0.95, 0]} s={[1.1, 1.1, 1.5]} c={c} />
		<B p={[2.28, 1.15, 0]} s={[0.04, 0.5, 1.2]} c="#2b3a4a" rough={0.1} />
		<B p={[0.3, 0.38, 0]} s={[4.6, 0.25, 1.4]} c="#333" />
		{[
			[1.75, 0.8],
			[1.75, -0.8],
			[-1.2, 0.8],
			[-1.2, -0.8],
		].map(([x, z], i) => (
			<group key={i} position={[x, 0.34, z]} rotation={[Math.PI / 2, roll, 0]}>
				<Cy rt={0.34} h={0.25} c="#1b1b1b" />
				<Cy p={[0, 0.13 * Math.sign(z), 0]} rt={0.16} h={0.02} c="#bdbdbd" metal={0.6} />
			</group>
		))}
	</group>
);

// ---------------- money ----------------
/** Pyramid of cash bundles that grows (0..1). */
export const MoneyPile: React.FC<{p?: V3; grow: number; size?: number}> = ({p = [0, 0, 0], grow, size = 7}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const slots = useMemo(() => {
		const out: V3[] = [];
		for (let layer = 0; layer < size; layer++) {
			const n = size - layer;
			for (let i = 0; i < n; i++)
				for (let j = 0; j < n; j++) out.push([(i - (n - 1) / 2) * 0.62, 0.13 + layer * 0.26, (j - (n - 1) / 2) * 0.32]);
		}
		return out;
	}, [size]);
	const count = Math.max(1, Math.floor(slots.length * Math.min(1, grow)));
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		slots.forEach((s, i) => {
			d.position.set(s[0], s[1], s[2]);
			d.rotation.set(0, (hash(i) - 0.5) * 0.06, 0);
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
	}, [slots]);
	const t = tex('cash-bundle', 128, 64, (c, w, h) => {
		c.fillStyle = '#7fcf83';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#5fae66';
		c.fillRect(0, h * 0.42, w, h * 0.16);
		c.fillStyle = '#f2f0d0';
		c.fillRect(w * 0.44, 0, w * 0.12, h);
		c.strokeStyle = '#3f8a48';
		c.lineWidth = 3;
		c.strokeRect(2, 2, w - 4, h - 4);
	});
	return (
		<group position={p}>
			<instancedMesh ref={ref} args={[undefined, undefined, slots.length]} count={count} castShadow receiveShadow>
				<boxGeometry args={[0.6, 0.25, 0.3]} />
				<meshStandardMaterial map={t} roughness={0.7} />
			</instancedMesh>
		</group>
	);
};

// ---------------- lemonade props ----------------
export const Cup: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={[s, s, s]}>
		<Cy p={[0, 0.09, 0]} rt={0.07} rb={0.055} h={0.18} c="#fff7c2" opacity={0.9} />
		<Cy p={[0, 0.08, 0]} rt={0.062} rb={0.05} h={0.14} c="#ffe23a" e="#ffd000" ei={0.25} />
		<Cy p={[0.03, 0.2, 0]} rt={0.008} h={0.2} r={[0, 0, -0.25]} c="#ff4f6d" />
	</group>
);
export const Bottle: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={[s, s, s]}>
		<Cy p={[0, 0.16, 0]} rt={0.07} h={0.32} c="#ffe23a" e="#ffcc00" ei={0.2} rough={0.25} />
		<Cy p={[0, 0.36, 0]} rt={0.03} rb={0.07} h={0.08} c="#ffe23a" rough={0.25} />
		<Cy p={[0, 0.42, 0]} rt={0.032} h={0.04} c="#2e7d32" />
		<Cy p={[0, 0.17, 0]} rt={0.072} h={0.1} c="#ffffff" />
	</group>
);
export const Stand: React.FC<{p?: V3; ry?: number}> = ({p = [0, 0, 0], ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<B p={[0, 0.5, 0]} s={[1.8, 1.0, 0.7]} c="#f3d36b" />
		<Label id="stand-front" text={'LEMONADE\n$1'} p={[0, 0.55, 0.36]} w={1.6} h={0.75} bg="#fffaf0" fg="#e6a100" size={0.8} border="#e6a100" />
		<B p={[0, 1.02, 0]} s={[1.95, 0.06, 0.8]} c="#c99a4a" />
		{[-0.85, 0.85].map((x) => (
			<Cy key={x} p={[x, 1.6, -0.25]} rt={0.04} h={1.2} c="#a87a3a" />
		))}
		{Array.from({length: 8}, (_, i) => (
			<B key={i} p={[-0.84 + i * 0.24, 2.2, 0]} r={[0.35, 0, 0]} s={[0.24, 0.05, 1.0]} c={i % 2 ? '#ffffff' : '#ffcf1f'} shadow={false} />
		))}
		{/* jug */}
		<Cy p={[-0.45, 1.25, 0.05]} rt={0.14} rb={0.16} h={0.4} c="#fff4a8" opacity={0.75} rough={0.15} />
		<Cy p={[-0.45, 1.2, 0.05]} rt={0.13} rb={0.15} h={0.3} c="#ffe23a" e="#ffd000" ei={0.2} />
		<Sp p={[0.15, 1.13, 0.1]} rad={0.08} c="#ffd21f" sc={[1.25, 1, 1]} />
		<Sp p={[0.32, 1.13, 0.0]} rad={0.08} c="#ffd21f" sc={[1.25, 1, 1]} />
		<Cup p={[0.6, 1.05, 0.12]} />
	</group>
);

// ---------------- crowd of REAL stickmen (instanced: cheap even for hundreds) ----------------
const crowdFaceTex = () =>
	tex('crowd-face', 256, 128, (c, w, h) => {
		c.fillStyle = '#f6f4ee';
		c.fillRect(0, 0, w, h);
		// sphere u=0.25 is the front (+z): draw the face there
		const fx = w * 0.25;
		const fy = h * 0.5;
		c.fillStyle = '#111';
		for (const dx of [-11, 11]) {
			c.beginPath();
			c.ellipse(fx + dx, fy - 4, 3.2, 4.6, 0, 0, Math.PI * 2);
			c.fill();
		}
		c.strokeStyle = '#111';
		c.lineWidth = 3;
		for (const dx of [-11, 11]) {
			c.beginPath();
			c.moveTo(fx + dx - 6, fy - 14);
			c.lineTo(fx + dx + 6, fy - 15);
			c.stroke();
		}
		c.beginPath();
		c.arc(fx, fy + 4, 8, 0.2 * Math.PI, 0.8 * Math.PI);
		c.stroke();
	});

export const StickCrowd: React.FC<{pts: {x: number; z: number; ry?: number}[]; bounce?: number; scale?: number; cols?: string[]}> = ({pts, bounce = 0.03, scale = 1, cols = PILL_COLS}) => {
	const f = useCurrentFrame();
	const refs = {
		body: useRef<THREE.InstancedMesh>(null),
		head: useRef<THREE.InstancedMesh>(null),
		limbs: useRef<THREE.InstancedMesh>(null),
		shoes: useRef<THREE.InstancedMesh>(null),
		hands: useRef<THREE.InstancedMesh>(null),
		hair: useRef<THREE.InstancedMesh>(null),
	};
	const colors = useMemo(() => {
		const a = new Float32Array(pts.length * 3);
		const hc = new Float32Array(pts.length * 3);
		const HAIR = ['#2a1d14', '#4a2c1a', '#7a4a24', '#1d1a16', '#c9a15a'];
		pts.forEach((_, i) => {
			const c = new THREE.Color(cols[Math.floor(hash(i * 9.1) * cols.length)]);
			a.set([c.r, c.g, c.b], i * 3);
			const h = new THREE.Color(HAIR[Math.floor(hash(i * 4.3) * HAIR.length)]);
			hc.set([h.r, h.g, h.b], i * 3);
		});
		return {a, hc};
	}, [pts, cols]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		const parent = new THREE.Object3D();
		const set = (m: THREE.InstancedMesh | null, idx: number, x: number, y: number, z: number, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
			if (!m) return;
			d.position.set(x, y, z);
			d.rotation.set(rx, 0, rz);
			d.scale.set(sx, sy, sz);
			d.updateMatrix();
			d.matrix.premultiply(parent.matrix);
			m.setMatrixAt(idx, d.matrix);
		};
		pts.forEach((p, i) => {
			const b = Math.abs(Math.sin(f * 0.22 + i * 1.7)) * bounce;
			const sway = Math.sin(f * 0.07 + i) * 0.04;
			parent.position.set(p.x, 0, p.z);
			parent.rotation.set(0, (p.ry ?? 0) + sway, 0);
			parent.scale.setScalar(scale);
			parent.updateMatrix();
			// legs (2) + arms (2) share one instanced black cylinder
			set(refs.limbs.current, i * 4, -0.07, 0.4 + b * 0.5, 0, 0, 0.03, 1, 1, 1);
			set(refs.limbs.current, i * 4 + 1, 0.07, 0.4 + b * 0.5, 0, 0, -0.03, 1, 1, 1);
			const arm = Math.sin(f * 0.1 + i * 2.3) * 0.15;
			set(refs.limbs.current, i * 4 + 2, -0.2, 0.95 + b, 0.02, arm, 0.28, 0.85, 0.85, 0.85);
			set(refs.limbs.current, i * 4 + 3, 0.2, 0.95 + b, 0.02, -arm, -0.28, 0.85, 0.85, 0.85);
			set(refs.shoes.current, i * 2, -0.08, 0.04, 0.05, 0, 0, 1, 0.65, 1.6);
			set(refs.shoes.current, i * 2 + 1, 0.08, 0.04, 0.05, 0, 0, 1, 0.65, 1.6);
			set(refs.hands.current, i * 2, -0.27, 0.72 + b, 0.03);
			set(refs.hands.current, i * 2 + 1, 0.27, 0.72 + b, 0.03);
			set(refs.body.current, i, 0, 1.0 + b, 0, 0, 0, 1, 1, 0.82);
			set(refs.head.current, i, 0, 1.5 + b, 0);
			set(refs.hair.current, i, 0, 1.56 + b, -0.02, -0.35, 0, 1, 0.75, 1);
		});
		Object.values(refs).forEach((r) => r.current && (r.current.instanceMatrix.needsUpdate = true));
	});
	const n = pts.length;
	return (
		<>
			<instancedMesh ref={refs.limbs} args={[undefined, undefined, n * 4]} castShadow>
				<cylinderGeometry args={[0.022, 0.022, 0.62, 6]} />
				<meshStandardMaterial color="#111" roughness={0.5} />
			</instancedMesh>
			<instancedMesh ref={refs.shoes} args={[undefined, undefined, n * 2]} castShadow>
				<sphereGeometry args={[0.055, 10, 8]} />
				<meshStandardMaterial color="#111" roughness={0.4} />
			</instancedMesh>
			<instancedMesh ref={refs.hands} args={[undefined, undefined, n * 2]} castShadow>
				<sphereGeometry args={[0.035, 8, 6]} />
				<meshStandardMaterial color="#111" roughness={0.4} />
			</instancedMesh>
			<instancedMesh ref={refs.body} args={[undefined, undefined, n]} castShadow receiveShadow>
				<capsuleGeometry args={[0.17, 0.32, 4, 12]} />
				<instancedBufferAttribute attach="instanceColor" args={[colors.a, 3]} />
				<meshStandardMaterial roughness={0.75} />
			</instancedMesh>
			<instancedMesh ref={refs.head} args={[undefined, undefined, n]} castShadow>
				<sphereGeometry args={[0.2, 20, 14]} />
				<meshStandardMaterial map={crowdFaceTex()} roughness={0.55} />
			</instancedMesh>
			<instancedMesh ref={refs.hair} args={[undefined, undefined, n]} castShadow>
				<sphereGeometry args={[0.205, 16, 8, 0, Math.PI * 2, 0, 1.15]} />
				<instancedBufferAttribute attach="instanceColor" args={[colors.hc, 3]} />
				<meshStandardMaterial roughness={0.8} />
			</instancedMesh>
		</>
	);
};
