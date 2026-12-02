/**
 * Classic block avatars ("R6" proportions) in the bright 3D look of the viral "In this town" stories.
 * 1 stud = 0.3 m. Torso 2x2x1 studs, each arm 1x2x1 (touching the torso), each leg 1x2x1 (legs together = torso width),
 * no separate hands or shoes (they are painted on the blocks, like real catalog clothing), round classic head
 * with a picture face wrapped on the front, big sculpted hair. Smooth plastic shading, no outlines.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hash} from '../draw/util';

export type V3 = [number, number, number];
const ST = 0.3; // one stud
export const R6 = {
	legH: 2 * ST,
	torsoW: 2 * ST,
	torsoH: 2 * ST,
	depth: ST,
	headR: 0.215,
	headH: 0.4,
	get headY() {
		return this.legH + this.torsoH + 0.012 + this.headH / 2;
	},
};

// ---------------------------------------------------------------- picture faces (preloaded once)
export const RB_FACES = new Map<string, THREE.Texture>();
export const FaceLoader: React.FC<{files: Record<string, string>; dir: string; children: React.ReactNode}> = ({files, dir, children}) => {
	const [handle] = useState(() => delayRender('Loading faces', {timeoutInMilliseconds: 120000}));
	const [ready, setReady] = useState(false);
	useEffect(() => {
		const loader = new THREE.TextureLoader();
		Promise.all(
			Object.entries(files).map(
				([name, slug]) =>
					new Promise<void>((res) => {
						if (RB_FACES.has(name)) return res();
						loader.load(staticFile(`${dir}/${slug}.png`), (t) => {
							t.colorSpace = THREE.SRGBColorSpace;
							t.anisotropy = 8;
							RB_FACES.set(name, t);
							res();
						}, undefined, () => res());
					}),
			),
		).then(() => {
			setReady(true);
			continueRender(handle);
		});
	}, [handle, files, dir]);
	return ready ? <>{children}</> : null;
};

// ---------------------------------------------------------------- clothing textures (painted on the blocks)
export interface Outfit {
	skin: string;
	shirt: string;
	/** front design of the shirt */
	design?: 'hoodie' | 'tee' | 'star' | 'stripes' | 'cardigan' | 'dress' | 'collar' | 'overalls';
	accent?: string;
	sleeves?: 'long' | 'short';
	pants: string;
	shoes: string;
	sole?: string;
}
const texCache = new Map<string, THREE.Texture>();
const canvasTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
	const hit = texCache.get(key);
	if (hit) return hit;
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	texCache.set(key, t);
	return t;
};
const fabric = (c: CanvasRenderingContext2D, W: number, H: number, seed: number) => {
	for (let i = 0; i < 160; i++) {
		c.fillStyle = `rgba(0,0,0,${0.02 + hash(i * 3.1 + seed) * 0.03})`;
		c.fillRect(hash(i * 1.7 + seed) * W, hash(i * 5.3 + seed) * H, 2 + hash(i) * 3, 1 + hash(i * 2) * 2);
	}
	const g = c.createLinearGradient(0, 0, 0, H);
	g.addColorStop(0, 'rgba(255,255,255,0.06)');
	g.addColorStop(1, 'rgba(0,0,0,0.10)');
	c.fillStyle = g;
	c.fillRect(0, 0, W, H);
};
const torsoFront = (o: Outfit) =>
	canvasTex(`tf-${JSON.stringify(o)}`, 256, 256, (c, W, H) => {
		c.fillStyle = o.shirt;
		c.fillRect(0, 0, W, H);
		const acc = o.accent ?? '#ffffff';
		c.lineCap = 'round';
		switch (o.design) {
			case 'stripes':
				c.fillStyle = acc;
				for (let y = 12; y < H; y += 44) c.fillRect(0, y, W, 22);
				break;
			case 'star': {
				c.fillStyle = acc;
				c.beginPath();
				for (let i = 0; i < 10; i++) {
					const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
					const r = i % 2 ? 26 : 62;
					c.lineTo(128 + Math.cos(a) * r, 120 + Math.sin(a) * r);
				}
				c.fill();
				break;
			}
			case 'hoodie':
				c.fillStyle = 'rgba(0,0,0,0.18)';
				c.beginPath();
				c.moveTo(70, 0);
				c.quadraticCurveTo(128, 70, 186, 0);
				c.fill();
				c.strokeStyle = acc;
				c.lineWidth = 7;
				c.beginPath();
				c.moveTo(104, 34);
				c.lineTo(100, 110);
				c.moveTo(152, 34);
				c.lineTo(156, 110);
				c.stroke();
				c.fillStyle = 'rgba(0,0,0,0.14)';
				c.fillRect(52, 160, 152, 70);
				c.fillStyle = 'rgba(255,255,255,0.10)';
				c.fillRect(52, 160, 152, 6);
				break;
			case 'cardigan':
				c.fillStyle = acc;
				c.beginPath();
				c.moveTo(88, 0);
				c.lineTo(128, 110);
				c.lineTo(168, 0);
				c.fill();
				c.fillRect(112, 0, 32, H);
				c.fillStyle = 'rgba(0,0,0,0.25)';
				c.fillRect(110, 100, 3, H);
				c.fillRect(143, 100, 3, H);
				c.fillStyle = '#f2e6c8';
				for (let y = 130; y < H; y += 40) {
					c.beginPath();
					c.arc(100, y, 7, 0, Math.PI * 2);
					c.fill();
				}
				break;
			case 'dress':
				c.fillStyle = acc;
				for (let y = 0; y < H; y += 32) for (let x = (y / 32) % 2 ? 0 : 16; x < W; x += 32) c.fillRect(x, y, 16, 16);
				c.fillStyle = o.shirt;
				c.fillRect(0, 0, W, 70);
				break;
			case 'collar':
				c.fillStyle = acc;
				c.beginPath();
				c.moveTo(80, 0);
				c.lineTo(128, 48);
				c.lineTo(176, 0);
				c.fill();
				c.fillStyle = 'rgba(0,0,0,0.3)';
				for (let y = 70; y < H; y += 46) {
					c.beginPath();
					c.arc(128, y, 6, 0, Math.PI * 2);
					c.fill();
				}
				break;
			case 'overalls':
				c.fillStyle = acc;
				c.fillRect(60, 90, 136, H);
				c.fillRect(64, 0, 22, 100);
				c.fillRect(170, 0, 22, 100);
				break;
			case 'tee':
				c.strokeStyle = 'rgba(0,0,0,0.25)';
				c.lineWidth = 6;
				c.beginPath();
				c.arc(128, 0, 52, 0.1 * Math.PI, 0.9 * Math.PI);
				c.stroke();
				break;
		}
		fabric(c, W, H, 1);
	});
const plainTex = (col: string, seed = 2) =>
	canvasTex(`pl-${col}-${seed}`, 128, 128, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		fabric(c, W, H, seed);
	});
const armTex = (o: Outfit) =>
	canvasTex(`arm-${o.shirt}-${o.skin}-${o.sleeves}-${o.design}-${o.accent}`, 128, 256, (c, W, H) => {
		c.fillStyle = o.skin;
		c.fillRect(0, 0, W, H);
		const end = o.sleeves === 'short' ? H * 0.36 : H * 0.84;
		c.fillStyle = o.shirt;
		c.fillRect(0, 0, W, end);
		if (o.design === 'stripes') {
			c.fillStyle = o.accent ?? '#fff';
			for (let y = 12; y < end - 10; y += 44) c.fillRect(0, y, W, 22);
		}
		c.fillStyle = 'rgba(0,0,0,0.16)';
		c.fillRect(0, end - 12, W, 12);
		fabric(c, W, H, 3);
	});
const legTex = (o: Outfit) =>
	canvasTex(`leg-${o.pants}-${o.shoes}-${o.sole}`, 128, 256, (c, W, H) => {
		c.fillStyle = o.pants;
		c.fillRect(0, 0, W, H);
		c.strokeStyle = 'rgba(255,255,255,0.22)';
		c.lineWidth = 3;
		c.setLineDash([8, 6]);
		c.beginPath();
		c.moveTo(14, 0);
		c.lineTo(14, H * 0.8);
		c.stroke();
		c.setLineDash([]);
		c.fillStyle = 'rgba(0,0,0,0.18)';
		c.fillRect(0, H * 0.76, W, 6);
		c.fillStyle = o.shoes;
		c.fillRect(0, H * 0.8, W, H * 0.2);
		c.fillStyle = o.sole ?? '#f4f2ec';
		c.fillRect(0, H * 0.94, W, H * 0.06);
		fabric(c, W, H, 4);
	});

// ---------------------------------------------------------------- geometry + materials
const geo = new Map<string, THREE.BufferGeometry>();
const G = (k: string, make: () => THREE.BufferGeometry) => {
	if (!geo.has(k)) geo.set(k, make());
	return geo.get(k)!;
};
const box = (w: number, h: number, d: number, r = 0.012) => G(`b${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r));
const mats = new Map<string, THREE.Material>();
const M = (k: string, make: () => THREE.Material) => {
	if (!mats.has(k)) mats.set(k, make());
	return mats.get(k)!;
};
const plastic = (map: THREE.Texture, k: string, rough = 0.55) => M(`p-${k}`, () => new THREE.MeshStandardMaterial({map, roughness: rough, metalness: 0}));
const colorMat = (c: string, rough = 0.5) => M(`c-${c}-${rough}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rough}));
const headGeo = () =>
	G('head', () => {
		const r = R6.headR;
		const h = R6.headH;
		const cr = 0.085;
		const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, -h / 2)];
		for (let i = 0; i <= 10; i++) {
			const a = (i / 10) * (Math.PI / 2);
			pts.push(new THREE.Vector2(r - cr + cr * Math.sin(a), -h / 2 + cr - cr * Math.cos(a)));
		}
		for (let i = 0; i <= 10; i++) {
			const a = (i / 10) * (Math.PI / 2);
			pts.push(new THREE.Vector2(r - cr + cr * Math.cos(a), h / 2 - cr + cr * Math.sin(a)));
		}
		pts.push(new THREE.Vector2(0.0001, h / 2));
		return new THREE.LatheGeometry(pts, 48);
	});
const faceGeo = () => G('face', () => new THREE.CylinderGeometry(R6.headR + 0.002, R6.headR + 0.002, 0.34, 32, 1, true, -0.78, 1.56));

// ---------------------------------------------------------------- hair (sculpted accessories)
export type HairStyle = 'anime' | 'long' | 'pigtails' | 'short' | 'curly' | 'bald' | 'cap' | 'bob';
const shellGeo = (yf: number, yb: number, off: number) =>
	G(`shell${yf}|${yb}|${off}`, () => {
		const c = 0.085 + off;
		const R = R6.headR + off;
		const top = R6.headH / 2 + off;
		const NT = 56;
		const NU = 16;
		const pos: number[] = [];
		const idx: number[] = [];
		for (let i = 0; i <= NT; i++) {
			const th = (i / NT) * Math.PI * 2;
			const w = Math.pow(Math.max(0, Math.cos(th)), 1.3);
			const y0 = yb + (yf - yb) * w;
			const side = Math.max(0, top - c - y0);
			const arc = (Math.PI / 2) * c;
			const flat = R - c;
			const total = side + arc + flat;
			for (let j = 0; j <= NU; j++) {
				const d = (j / NU) * total;
				let r: number;
				let y: number;
				if (d <= side) {
					r = R;
					y = y0 + d;
				} else if (d <= side + arc) {
					const a = (d - side) / c;
					r = R - c + c * Math.cos(a);
					y = top - c + c * Math.sin(a);
				} else {
					r = Math.max(0.0001, flat - (d - side - arc));
					y = top;
				}
				pos.push(Math.sin(th) * r, y, Math.cos(th) * r);
			}
		}
		for (let i = 0; i < NT; i++)
			for (let j = 0; j < NU; j++) {
				const a = i * (NU + 1) + j;
				const b = (i + 1) * (NU + 1) + j;
				idx.push(a, a + 1, b, b, a + 1, b + 1);
			}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setIndex(idx);
		g.computeVertexNormals();
		return g;
	});
const hairMat = (c: string) => M(`hair-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.45, side: THREE.DoubleSide}));
const coneGeo = () => G('cone', () => new THREE.ConeGeometry(1, 1, 12, 1));
/** a hair spike/strand: a cone from root p, pointing along dir */
const Spike: React.FC<{p: V3; dir: V3; len: number; w: number; m: THREE.Material}> = ({p, dir, len, w, m}) => {
	const q = useMemo(() => {
		const d = new THREE.Vector3(...dir).normalize();
		return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
	}, [dir[0], dir[1], dir[2]]);
	const d = new THREE.Vector3(...dir).normalize();
	return <mesh geometry={coneGeo()} material={m} position={[p[0] + (d.x * len) / 2, p[1] + (d.y * len) / 2, p[2] + (d.z * len) / 2]} quaternion={q} scale={[w, len, w]} castShadow />;
};
const sphere = () => G('sph', () => new THREE.SphereGeometry(1, 24, 16));
const Hair: React.FC<{style: HairStyle; c: string; hat?: string}> = ({style, c, hat}) => {
	const m = hairMat(c);
	const Shell = ({yf, yb, off = 0.02}: {yf: number; yb: number; off?: number}) => <mesh geometry={shellGeo(yf, yb, off)} material={m} castShadow />;
	switch (style) {
		case 'anime':
			return (
				<group>
					<Shell yf={0.11} yb={-0.17} />
					<Shell yf={0.17} yb={-0.1} off={0.05} />
					{/* fringe */}
					{[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((x, i) => (
						<Spike key={i} p={[x, 0.2, 0.2]} dir={[x * 1.2 + (i % 2 ? 0.25 : -0.15), -1, 0.75]} len={0.065 + (i % 3) * 0.018} w={0.045} m={m} />
					))}
					{/* big top + back spikes */}
					{Array.from({length: 9}, (_, i) => {
						const a = -1.1 + (i / 8) * 2.2;
						return <Spike key={'t' + i} p={[Math.sin(a) * 0.12, 0.26, -0.02 + Math.cos(a) * 0.05]} dir={[Math.sin(a) * 1.1, 0.75, -0.7 + Math.cos(a) * 0.3]} len={0.16 + hash(i) * 0.06} w={0.07} m={m} />;
					})}
					{Array.from({length: 7}, (_, i) => {
						const a = -1.3 + (i / 6) * 2.6;
						return <Spike key={'b' + i} p={[Math.sin(a) * 0.2, 0.02, -Math.cos(a) * 0.17]} dir={[Math.sin(a) * 0.5, -1, -Math.cos(a) * 0.6]} len={0.15} w={0.07} m={m} />;
					})}
					{[-1, 1].map((sd) => (
						<Spike key={'s' + sd} p={[sd * 0.22, 0.08, 0.06]} dir={[sd * 0.25, -1, 0.1]} len={0.17} w={0.05} m={m} />
					))}
				</group>
			);
		case 'short':
			return (
				<group>
					<Shell yf={0.12} yb={-0.08} />
					{[-0.1, 0, 0.1].map((x, i) => (
						<Spike key={i} p={[x, 0.2, 0.16]} dir={[0.5, 0.2, 0.6]} len={0.08} w={0.05} m={m} />
					))}
				</group>
			);
		case 'long':
		case 'bob':
			return (
				<group>
					<Shell yf={0.12} yb={style === 'long' ? -0.2 : -0.16} off={0.024} />
					<mesh geometry={sphere()} material={m} position={[-0.05, 0.15, 0.17]} rotation={[0, 0, 0.35]} scale={[0.2, 0.07, 0.07]} castShadow />
					{style === 'long' && (
						<>
							<mesh geometry={box(0.46, 0.62, 0.1, 0.045)} material={m} position={[0, -0.22, -0.18]} castShadow />
							{[-1, 1].map((sd) => (
								<mesh key={sd} geometry={box(0.07, 0.5, 0.24, 0.03)} material={m} position={[sd * 0.235, -0.14, -0.04]} castShadow />
							))}
						</>
					)}
					{style === 'bob' &&
						[-1, 1].map((sd) => <mesh key={sd} geometry={sphere()} material={m} position={[sd * 0.2, -0.08, -0.03]} scale={[0.07, 0.14, 0.16]} castShadow />)}
				</group>
			);
		case 'pigtails':
			return (
				<group>
					<Shell yf={0.12} yb={-0.12} />
					<mesh geometry={sphere()} material={m} position={[0.04, 0.16, 0.18]} rotation={[0, 0, -0.3]} scale={[0.18, 0.06, 0.07]} castShadow />
					{[-1, 1].map((sd) => (
						<group key={sd}>
							<mesh geometry={sphere()} material={hairMat(hat ?? '#e05a7a')} position={[sd * 0.24, 0.12, -0.05]} scale={0.04} />
							<mesh geometry={sphere()} material={m} position={[sd * 0.3, 0.0, -0.06]} scale={[0.08, 0.15, 0.08]} castShadow />
							<mesh geometry={sphere()} material={m} position={[sd * 0.33, -0.15, -0.06]} scale={[0.06, 0.1, 0.06]} castShadow />
						</group>
					))}
				</group>
			);
		case 'curly':
			return (
				<group>
					<Shell yf={0.12} yb={-0.12} />
					{Array.from({length: 16}, (_, i) => {
						const a = (i / 16) * Math.PI * 2;
						const ring = i % 2;
						if (!ring && Math.cos(a) > 0.7) return null;
						const r = ring ? 0.14 : 0.21;
						return <mesh key={i} geometry={sphere()} material={m} position={[Math.sin(a) * r, ring ? 0.22 : 0.1, Math.cos(a) * r - 0.03]} scale={0.085} castShadow />;
					})}
					<mesh geometry={sphere()} material={m} position={[0, 0.27, -0.03]} scale={0.1} castShadow />
				</group>
			);
		case 'bald':
			return (
				<group>
					{[-1, 1].map((sd) => (
						<mesh key={sd} geometry={sphere()} material={m} position={[sd * 0.205, 0.0, -0.06]} scale={[0.03, 0.07, 0.11]} />
					))}
				</group>
			);
		case 'cap':
			return (
				<group>
					<Shell yf={0.0} yb={-0.12} />
					<mesh geometry={sphere()} material={hairMat(hat ?? '#d24a3a')} position={[0, 0.08, 0]} scale={[0.245, 0.2, 0.245]} castShadow />
					<mesh geometry={box(0.34, 0.025, 0.2, 0.01)} material={hairMat(hat ?? '#d24a3a')} position={[0, 0.1, 0.28]} castShadow />
				</group>
			);
	}
	return null;
};

// ---------------------------------------------------------------- the avatar
export interface Look extends Outfit {
	hair: HairStyle;
	hairCol: string;
	hat?: string;
	/** face set id -> faces.json */
	fs: string;
}
export type Arms = 'down' | 'wave' | 'point' | 'hands' | 'face' | 'up' | 'hip' | 'cross';
export interface AvatarProps {
	look: Look;
	pos: V3;
	yaw?: number;
	t: number;
	seed?: number;
	/** feeling: key in the face set */
	face?: string;
	/** 0..1 mouth open (talking); uses the talk faces */
	mouth?: number;
	walk?: number;
	walkAmp?: number;
	arms?: Arms;
	headYaw?: number;
	headPitch?: number;
	sit?: boolean;
	size?: number;
	children?: React.ReactNode;
	/** floating label above the head (e.g. the number) */
	label?: React.ReactNode;
}
export const FACE_SETS: Record<string, Record<string, string>> = {};
const pickFace = (fs: string, face: string, mouth: number) => {
	const set = FACE_SETS[fs] ?? {};
	if (mouth > 0.08 && set.talk) {
		const k = mouth > 0.55 ? 2 : mouth > 0.25 ? 1 : 0;
		return k === 0 ? set.talk : `${set.talk} talk${k}`;
	}
	return set[face] ?? set.neutral;
};

export const Avatar: React.FC<AvatarProps> = (p) => {
	const L = p.look;
	const amp = p.walkAmp ?? 0;
	const sw = Math.sin(p.walk ?? 0) * 0.85 * amp;
	const breathe = Math.sin(p.t * 2.2 + (p.seed ?? 0)) * 0.006;
	const bob = Math.abs(Math.cos(p.walk ?? 0)) * 0.03 * amp;
	let la: V3 = [sw, 0, 0];
	let ra: V3 = [-sw, 0, 0];
	switch (p.arms) {
		case 'wave':
			ra = [-2.75, 0, 0.3 + Math.sin(p.t * 9) * 0.3];
			break;
		case 'point':
			ra = [-1.55, 0.1, 0];
			break;
		case 'hands':
			la = [-1.3, 0, 0.12];
			ra = [-1.3, 0, -0.12];
			break;
		case 'face':
			la = [-2.6, 0, 0.45];
			ra = [-2.6, 0, -0.45];
			break;
		case 'up':
			la = [-3.0, 0, -0.25];
			ra = [-3.0, 0, 0.25];
			break;
		case 'hip':
			la = [0.1, 0, -0.35];
			ra = [0.1, 0, 0.35];
			break;
		case 'cross':
			la = [-1.2, 0.5, 0.6];
			ra = [-1.2, -0.5, -0.6];
			break;
	}
	const faceName = pickFace(L.fs, p.face ?? 'neutral', p.mouth ?? 0);
	const faceTex = RB_FACES.get(faceName);
	const torsoMats = useMemo(() => {
		const side = plastic(plainTex(L.shirt), `ts-${L.shirt}`);
		return [side, side, side, side, plastic(torsoFront(L), `tf-${JSON.stringify(L)}`), plastic(plainTex(L.shirt, 7), `tb-${L.shirt}`)];
	}, [JSON.stringify(L)]);
	const armM = plastic(armTex(L), `arm-${L.shirt}-${L.skin}-${L.sleeves}-${L.design}-${L.accent}`);
	const legM = plastic(legTex(L), `leg-${L.pants}-${L.shoes}-${L.sole}`);
	const skinM = colorMat(L.skin, 0.5);
	const sitDrop = p.sit ? -R6.legH + ST / 2 : 0;
	const s = ST;
	return (
		<group position={[p.pos[0], p.pos[1] + bob, p.pos[2]]} rotation={[0, p.yaw ?? 0, 0]} scale={p.size ?? 1}>
			<group position={[0, sitDrop + breathe, 0]}>
				{/* legs: pivot at the hip */}
				{[-1, 1].map((sd) => (
					<group key={sd} position={[sd * (s / 2), 2 * s, 0]} rotation={[p.sit ? -Math.PI / 2 : sd * sw, 0, 0]}>
						<mesh geometry={box(s - 0.002, 2 * s, s)} material={legM} position={[0, -s, 0]} castShadow receiveShadow />
					</group>
				))}
				{/* torso */}
				<mesh geometry={box(2 * s, 2 * s, s)} material={torsoMats} position={[0, 3 * s, 0]} castShadow receiveShadow />
				{/* arms: pivot at the shoulder, touching the torso */}
				{[
					[-1, la],
					[1, ra],
				].map(([sd, rot]) => (
					<group key={sd as number} position={[(sd as number) * 1.5 * s, 4 * s - s / 2, 0]} rotation={rot as V3}>
						<mesh geometry={box(s - 0.004, 2 * s, s - 0.004)} material={armM} position={[0, -s / 2, 0]} castShadow receiveShadow />
					</group>
				))}
				{/* head */}
				<group position={[0, R6.headY, 0]} rotation={[p.headPitch ?? 0, p.headYaw ?? 0, 0]}>
					<mesh geometry={headGeo()} material={skinM} castShadow receiveShadow />
					<mesh geometry={G('neck', () => new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16))} material={skinM} position={[0, -R6.headH / 2 - 0.005, 0]} />
					{faceTex && (
						<mesh geometry={faceGeo()} position={[0, -0.015, 0]}>
							<meshStandardMaterial map={faceTex} transparent alphaTest={0.05} roughness={0.6} polygonOffset polygonOffsetFactor={-2} />
						</mesh>
					)}
					<Hair style={L.hair} c={L.hairCol} hat={L.hat} />
				</group>
				{p.children}
			</group>
			{p.label && <group position={[0, R6.headY + R6.headH / 2 + 0.38 + sitDrop, 0]}>{p.label}</group>}
		</group>
	);
};
