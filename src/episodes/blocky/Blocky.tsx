/**
 * "Blocky story" test clip: ORIGINAL blocky characters (own designs) in a bright 3D suburb,
 * told like the viral first-person story Shorts: one narrator, fast cuts (~1 s), sticker faces
 * that swap emotions, two-line captions (small white lead words + one big coloured key word).
 * Everything is a function of the global time t (seconds), so every frame renders deterministically.
 */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hash} from '../../engine/draw/util';
import {InkFrame} from '../../engine/ink/InkCaption';
import {fbm, tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import T from '../../../public/blocky/timings.json';

const FPS = 30;
const tl = makeTimeline(T as Timings, FPS);
export const BLOCKY_FRAMES = Math.ceil(((T as Timings).duration + 0.5) * FPS);
type V3 = [number, number, number];
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const S = (a: string) => tl.seconds(a);

// ---------------------------------------------------------------- textures
const srgbTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, rep: [number, number] = [1, 1]) => tex(`blk-${key}`, w, h, draw, rep);
const noiseFill = (c: CanvasRenderingContext2D, W: number, H: number, cols: string[], seed: number, scale = 0.05) => {
	const img = c.createImageData(W, H);
	const pal = cols.map((h) => new THREE.Color(h));
	for (let y = 0; y < H; y++)
		for (let x = 0; x < W; x++) {
			const n = fbm(x * scale, y * scale, seed, 4);
			const j = hash(x * 13.1 + y * 7.7 + seed) * 0.12;
			const v = Math.min(0.999, Math.max(0, n * 1.15 - 0.08 + j));
			const p = v * (pal.length - 1);
			const i0 = Math.floor(p);
			const cc = pal[i0].clone().lerp(pal[Math.min(pal.length - 1, i0 + 1)], p - i0);
			const o = (y * W + x) * 4;
			img.data[o] = cc.r * 255;
			img.data[o + 1] = cc.g * 255;
			img.data[o + 2] = cc.b * 255;
			img.data[o + 3] = 255;
		}
	c.putImageData(img, 0, 0);
};
const grassTex = (rep: [number, number]) =>
	srgbTex('grass', 256, 256, (c, W, H) => {
		noiseFill(c, W, H, ['#3f7d2c', '#4f9636', '#5fa83f', '#76bd52'], 3, 0.06);
		for (let i = 0; i < 2600; i++) {
			const x = hash(i * 1.3) * W;
			const y = hash(i * 2.9 + 4) * H;
			c.strokeStyle = hash(i * 5.1) > 0.5 ? 'rgba(140,210,100,0.55)' : 'rgba(40,90,30,0.5)';
			c.lineWidth = 1;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x + (hash(i * 3.3) - 0.5) * 3, y - 3 - hash(i) * 4);
			c.stroke();
		}
	}, rep);
const asphaltTex = (rep: [number, number]) => srgbTex('asphalt', 256, 256, (c, W, H) => noiseFill(c, W, H, ['#5d636d', '#6b717b', '#767c86', '#81878f'], 9, 0.09), rep);
const walkTex = (rep: [number, number]) =>
	srgbTex('walk', 256, 256, (c, W, H) => {
		noiseFill(c, W, H, ['#b9bdc2', '#c6cacf', '#d2d5d9'], 5, 0.04);
		c.strokeStyle = 'rgba(90,95,100,0.55)';
		c.lineWidth = 3;
		c.strokeRect(0, 0, W, H);
	}, rep);
const sidingTex = (col: string) =>
	srgbTex(`siding-${col}`, 128, 128, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 16) {
			c.fillStyle = 'rgba(0,0,0,0.16)';
			c.fillRect(0, y + 13, W, 3);
			c.fillStyle = 'rgba(255,255,255,0.12)';
			c.fillRect(0, y, W, 3);
		}
	}, [3, 2]);
const roofTex = (col: string) =>
	srgbTex(`roof-${col}`, 128, 128, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 12) {
			c.fillStyle = 'rgba(0,0,0,0.22)';
			c.fillRect(0, y + 10, W, 2);
			for (let x = (y / 12) % 2 ? 0 : 10; x < W; x += 20) c.fillRect(x, y, 2, 10);
		}
	}, [4, 3]);
const leafTex = () => srgbTex('leaf', 128, 128, (c, W, H) => noiseFill(c, W, H, ['#2f6e25', '#3f8a2e', '#58a83b', '#7cc451'], 11, 0.12), [2, 2]);

// ---------------------------------------------------------------- materials (cached)
const mats = new Map<string, THREE.Material | THREE.Material[]>();
const M = (color: string, rough = 0.75) => {
	const k = `c${color}${rough}`;
	if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({color, roughness: rough}));
	return mats.get(k) as THREE.Material;
};
const MT = (key: string, t: THREE.Texture, rough = 0.85) => {
	if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({map: t, roughness: rough}));
	return mats.get(key) as THREE.Material;
};

// ---------------------------------------------------------------- faces (sticker decals)
export type Face = 'neutral' | 'smile' | 'sad' | 'shock' | 'cry' | 'creepy' | 'worried' | 'blink';
const faceTex = (f: Face, mustache = false) =>
	srgbTex(`face-${f}-${mustache}`, 256, 256, (c, W) => {
		c.clearRect(0, 0, W, W);
		c.lineCap = 'round';
		c.lineJoin = 'round';
		const ink = '#151515';
		const eye = (x: number, y: number, w: number, h: number, white = false) => {
			if (white) {
				c.fillStyle = '#fff';
				c.beginPath();
				c.ellipse(x, y, w * 1.9, h * 1.35, 0, 0, Math.PI * 2);
				c.fill();
				c.lineWidth = 5;
				c.strokeStyle = ink;
				c.stroke();
			}
			c.fillStyle = ink;
			c.beginPath();
			c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
			c.fill();
			c.fillStyle = '#fff';
			c.beginPath();
			c.arc(x - w * 0.35, y - h * 0.4, w * 0.38, 0, Math.PI * 2);
			c.fill();
		};
		const brow = (x0: number, y0: number, x1: number, y1: number) => {
			c.strokeStyle = ink;
			c.lineWidth = 10;
			c.beginPath();
			c.moveTo(x0, y0);
			c.lineTo(x1, y1);
			c.stroke();
		};
		const arc = (cx: number, cy: number, r: number, a0: number, a1: number, lw = 9) => {
			c.strokeStyle = ink;
			c.lineWidth = lw;
			c.beginPath();
			c.arc(cx, cy, r, a0, a1);
			c.stroke();
		};
		const L = 92;
		const R = 164;
		const EY = 112;
		if (f === 'neutral' || f === 'smile') {
			eye(L, EY, 13, 21);
			eye(R, EY, 13, 21);
			if (f === 'smile') arc(128, 140, 36, 0.2 * Math.PI, 0.8 * Math.PI);
			else arc(128, 120, 40, 0.36 * Math.PI, 0.64 * Math.PI);
		}
		if (f === 'blink') {
			arc(L, EY - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI, 8);
			arc(R, EY - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI, 8);
			arc(128, 120, 40, 0.36 * Math.PI, 0.64 * Math.PI);
		}
		if (f === 'sad' || f === 'worried') {
			eye(L, EY + 4, 12, 18);
			eye(R, EY + 4, 12, 18);
			brow(L - 26, 84, L + 18, 70);
			brow(R + 26, 84, R - 18, 70);
			if (f === 'sad') arc(128, 196, 34, 1.2 * Math.PI, 1.8 * Math.PI);
			else {
				c.strokeStyle = ink;
				c.lineWidth = 8;
				c.beginPath();
				for (let i = 0; i <= 20; i++) {
					const x = 98 + i * 3;
					const y = 172 + Math.sin(i * 0.95) * 5;
					if (i) c.lineTo(x, y);
					else c.moveTo(x, y);
				}
				c.stroke();
			}
		}
		if (f === 'shock') {
			eye(L, EY, 7, 9, true);
			eye(R, EY, 7, 9, true);
			brow(L - 24, 66, L + 18, 60);
			brow(R + 24, 66, R - 18, 60);
			c.fillStyle = ink;
			c.beginPath();
			c.ellipse(128, 178, 15, 21, 0, 0, Math.PI * 2);
			c.fill();
		}
		if (f === 'cry') {
			arc(L, EY + 6, 17, 1.15 * Math.PI, 1.85 * Math.PI, 8);
			arc(R, EY + 6, 17, 1.15 * Math.PI, 1.85 * Math.PI, 8);
			brow(L - 26, 80, L + 18, 64);
			brow(R + 26, 80, R - 18, 64);
			c.fillStyle = ink;
			c.beginPath();
			c.ellipse(128, 182, 26, 16, 0, Math.PI, 0);
			c.fill();
			c.fillStyle = 'rgba(80,170,255,0.92)';
			for (const x of [L - 4, R + 4]) {
				c.beginPath();
				c.moveTo(x - 8, EY + 8);
				c.lineTo(x + 8, EY + 8);
				c.lineTo(x + 6, 230);
				c.lineTo(x - 6, 230);
				c.fill();
			}
		}
		if (f === 'creepy') {
			eye(L, EY, 6, 6, true);
			eye(R, EY, 6, 6, true);
			brow(L - 26, 70, L + 20, 88);
			brow(R + 26, 70, R - 20, 88);
			c.fillStyle = '#fff';
			c.strokeStyle = ink;
			c.lineWidth = 6;
			c.beginPath();
			c.moveTo(60, 150);
			c.quadraticCurveTo(128, 240, 196, 150);
			c.quadraticCurveTo(128, 182, 60, 150);
			c.fill();
			c.stroke();
			c.lineWidth = 3;
			for (let i = 1; i < 8; i++) {
				const x = 60 + i * 17;
				c.beginPath();
				c.moveTo(x, 150 + Math.sin((i / 8) * Math.PI) * 22);
				c.lineTo(x, 150 + Math.sin((i / 8) * Math.PI) * 52);
				c.stroke();
			}
		}
		if (mustache) {
			c.fillStyle = '#d9d9d9';
			c.strokeStyle = '#8a8a8a';
			c.lineWidth = 3;
			c.beginPath();
			c.ellipse(108, 156, 22, 10, 0.2, 0, Math.PI * 2);
			c.ellipse(148, 156, 22, 10, -0.2, 0, Math.PI * 2);
			c.fill();
			c.stroke();
		}
	});

// ---------------------------------------------------------------- clothes
export interface Look {
	skin: string;
	shirt: string;
	pants: string;
	shoes?: string;
	sleeves?: 'long' | 'short';
	stripes?: string;
	hoodie?: boolean;
	hair: 'spiky' | 'long' | 'short' | 'bald' | 'beanie' | 'cap' | 'bun';
	hairCol: string;
	mustache?: boolean;
}
const shirtFront = (L: Look) =>
	srgbTex(`shirt-${L.shirt}-${L.stripes}-${L.hoodie}`, 128, 128, (c, W, H) => {
		c.fillStyle = L.shirt;
		c.fillRect(0, 0, W, H);
		if (L.stripes) {
			c.fillStyle = L.stripes;
			for (let y = 8; y < H; y += 22) c.fillRect(0, y, W, 11);
		}
		// fabric shading
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, 'rgba(255,255,255,0.10)');
		g.addColorStop(1, 'rgba(0,0,0,0.16)');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		c.strokeStyle = 'rgba(0,0,0,0.28)';
		c.lineWidth = 3;
		if (L.hoodie) {
			c.beginPath();
			c.moveTo(40, 0);
			c.lineTo(64, 22);
			c.lineTo(88, 0);
			c.stroke();
			c.strokeStyle = '#f2f2f2';
			c.lineWidth = 3;
			c.beginPath();
			c.moveTo(54, 12);
			c.lineTo(52, 52);
			c.moveTo(74, 12);
			c.lineTo(76, 52);
			c.stroke();
			c.strokeStyle = 'rgba(0,0,0,0.3)';
			c.strokeRect(30, 78, 68, 32);
		} else {
			c.beginPath();
			c.arc(64, 0, 20, 0, Math.PI);
			c.stroke();
		}
		c.fillStyle = 'rgba(0,0,0,0.25)';
		c.fillRect(0, H - 8, W, 8);
	});
const pantsTex = (L: Look) =>
	srgbTex(`pants-${L.pants}-${L.shoes}`, 64, 128, (c, W, H) => {
		c.fillStyle = L.pants;
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(255,255,255,0.08)';
		c.fillRect(6, 10, 4, 80);
		c.fillStyle = 'rgba(0,0,0,0.18)';
		c.fillRect(W - 8, 0, 8, H);
		c.fillStyle = L.shoes ?? '#222';
		c.fillRect(0, H - 22, W, 22);
		c.fillStyle = 'rgba(255,255,255,0.85)';
		c.fillRect(0, H - 7, W, 4);
	});
const armTex = (L: Look) =>
	srgbTex(`arm-${L.shirt}-${L.skin}-${L.sleeves}-${L.stripes}`, 64, 128, (c, W, H) => {
		c.fillStyle = L.skin;
		c.fillRect(0, 0, W, H);
		const end = L.sleeves === 'short' ? 46 : 104;
		c.fillStyle = L.shirt;
		c.fillRect(0, 0, W, end);
		if (L.stripes) {
			c.fillStyle = L.stripes;
			for (let y = 8; y < end; y += 22) c.fillRect(0, y, W, 11);
		}
		c.fillStyle = 'rgba(0,0,0,0.22)';
		c.fillRect(0, end - 5, W, 5);
	});

// ---------------------------------------------------------------- geometry
const G = {
	box: new THREE.BoxGeometry(1, 1, 1),
	rbox: new RoundedBoxGeometry(1, 1, 1, 3, 0.06),
	head: new RoundedBoxGeometry(0.62, 0.6, 0.6, 4, 0.09),
	sphere: new THREE.IcosahedronGeometry(1, 1),
	cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
	plane: new THREE.PlaneGeometry(1, 1),
};

// ---------------------------------------------------------------- the blocky character
export interface PersonP {
	look: Look;
	pos: V3;
	yaw?: number;
	/** walk cycle phase (radians); amp 0 = standing */
	walk?: number;
	walkAmp?: number;
	face?: Face;
	headYaw?: number;
	headPitch?: number;
	/** arm poses */
	arms?: 'down' | 'face' | 'hands' | 'up';
	t: number;
	num?: string;
	numCol?: string;
	numGlow?: number;
	numScale?: number;
	seed?: number;
}
const U = 0.36;
const Box: React.FC<{p: V3; s: V3; m: THREE.Material | THREE.Material[]; r?: V3; round?: boolean}> = ({p, s, m, r, round}) => (
	<mesh position={p} scale={s} rotation={r} geometry={round ? G.rbox : G.box} material={m} castShadow receiveShadow />
);

const Hair: React.FC<{L: Look}> = ({L}) => {
	const m = M(L.hairCol, 0.65);
	const top = 0.6 / 2;
	switch (L.hair) {
		case 'spiky':
			return (
				<group>
					<Box p={[0, top + 0.04, -0.02]} s={[0.68, 0.16, 0.66]} m={m} round />
					{[-0.22, -0.08, 0.07, 0.21].map((x, i) => (
						<Box key={i} p={[x, top - 0.06, 0.28]} s={[0.17, 0.2, 0.1]} r={[0.3, 0, (i - 1.5) * 0.25]} m={m} />
					))}
					{[-0.2, 0, 0.2].map((x, i) => (
						<Box key={'s' + i} p={[x, top + 0.14, -0.05 + i * 0.03]} s={[0.16, 0.16, 0.22]} r={[0.5, 0, (i - 1) * 0.5]} m={m} />
					))}
					<Box p={[0, 0.04, -0.3]} s={[0.66, 0.42, 0.08]} m={m} />
				</group>
			);
		case 'long':
			return (
				<group>
					<Box p={[0, top + 0.04, -0.01]} s={[0.68, 0.14, 0.66]} m={m} round />
					<Box p={[0, -0.12, -0.31]} s={[0.7, 0.82, 0.1]} m={m} round />
					<Box p={[-0.33, -0.08, -0.06]} s={[0.07, 0.72, 0.46]} m={m} />
					<Box p={[0.33, -0.08, -0.06]} s={[0.07, 0.72, 0.46]} m={m} />
					<Box p={[0, top - 0.04, 0.29]} s={[0.64, 0.1, 0.06]} m={m} />
				</group>
			);
		case 'bun':
			return (
				<group>
					<Box p={[0, top + 0.03, -0.01]} s={[0.66, 0.12, 0.64]} m={m} round />
					<mesh position={[0, top + 0.2, -0.12]} scale={0.15} geometry={G.sphere} material={m} castShadow />
					<Box p={[0, 0.02, -0.3]} s={[0.66, 0.5, 0.06]} m={m} />
				</group>
			);
		case 'short':
			return (
				<group>
					<Box p={[0, top + 0.03, -0.02]} s={[0.66, 0.12, 0.64]} m={m} round />
					<Box p={[0, 0.06, -0.3]} s={[0.64, 0.4, 0.06]} m={m} />
				</group>
			);
		case 'bald':
			return (
				<group>
					<Box p={[-0.31, 0.0, -0.05]} s={[0.04, 0.22, 0.42]} m={m} />
					<Box p={[0.31, 0.0, -0.05]} s={[0.04, 0.22, 0.42]} m={m} />
					<Box p={[0, 0.0, -0.3]} s={[0.6, 0.22, 0.04]} m={m} />
				</group>
			);
		case 'beanie':
			return (
				<group>
					<Box p={[0, top + 0.02, 0]} s={[0.7, 0.26, 0.68]} m={m} round />
					<Box p={[0, top - 0.1, 0]} s={[0.72, 0.1, 0.7]} m={M('#ffffff', 0.9)} round />
				</group>
			);
		case 'cap':
			return (
				<group>
					<Box p={[0, top + 0.03, 0]} s={[0.68, 0.16, 0.66]} m={m} round />
					<Box p={[0, top - 0.04, 0.42]} s={[0.56, 0.04, 0.3]} m={m} />
				</group>
			);
	}
};

/** Floating "days left" number: a camera-facing sprite above the head. */
const numTexCache = new Map<string, THREE.Texture>();
const numTex = (s: string, col: string) => {
	const k = s + col;
	const hit = numTexCache.get(k);
	if (hit) return hit;
	const cv = document.createElement('canvas');
	cv.width = 512;
	cv.height = 160;
	const c = cv.getContext('2d')!;
	c.font = '900 118px Montserrat';
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.lineJoin = 'round';
	c.lineWidth = 22;
	c.strokeStyle = '#111';
	c.strokeText(s, 256, 84);
	c.fillStyle = col;
	c.fillText(s, 256, 84);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	numTexCache.set(k, t);
	return t;
};
const NumberTag: React.FC<{text: string; col: string; y: number; glow?: number; scale?: number}> = ({text, col, y, glow = 0, scale = 1}) => {
	const map = numTex(text, col);
	return (
		<group position={[0, y, 0]}>
			{glow > 0 && (
				<sprite scale={[1.6 * scale, 1.6 * scale, 1]}>
					<spriteMaterial map={glowTex()} color={col} transparent opacity={glow} depthWrite={false} blending={THREE.AdditiveBlending} />
				</sprite>
			)}
			<sprite scale={[1.15 * scale, 0.36 * scale, 1]}>
				<spriteMaterial map={map} transparent depthWrite={false} toneMapped={false} />
			</sprite>
		</group>
	);
};
const glowTex = () =>
	tex('blk-glow', 128, 128, (c, W) => {
		const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
		g.addColorStop(0, 'rgba(255,255,255,0.9)');
		g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, W, W);
	});

export const Person: React.FC<PersonP> = (p) => {
	const L = p.look;
	const amp = p.walkAmp ?? 0;
	const ph = p.walk ?? 0;
	const sw = Math.sin(ph) * 0.75 * amp;
	const bob = Math.abs(Math.cos(ph)) * 0.04 * amp + Math.sin(p.t * 2.1 + (p.seed ?? 0)) * 0.006;
	const blink = ((p.t + (p.seed ?? 0) * 1.7) % 3.4) < 0.11;
	const fc = p.face ?? 'neutral';
	const face = blink && (fc === 'neutral' || fc === 'smile') ? 'blink' : fc;
	const skin = M(L.skin, 0.6);
	const shirtSide = M(L.shirt, 0.8);
	const torsoMats = [shirtSide, shirtSide, shirtSide, shirtSide, MT(`front-${L.shirt}-${L.stripes}-${L.hoodie}`, shirtFront(L), 0.8), shirtSide];
	const legM = MT(`pants-${L.pants}-${L.shoes}`, pantsTex(L), 0.8);
	const armM = MT(`arm-${L.shirt}-${L.skin}-${L.sleeves}-${L.stripes}`, armTex(L), 0.8);
	// arm angles (x = forward swing, z = outward)
	let la: V3 = [sw, 0, -0.03];
	let ra: V3 = [-sw, 0, 0.03];
	if (p.arms === 'face') {
		la = [-2.5, 0, 0.42];
		ra = [-2.5, 0, -0.42];
	}
	if (p.arms === 'hands') {
		la = [-1.25, 0, 0.32];
		ra = [-1.25, 0, -0.32];
	}
	if (p.arms === 'up') {
		la = [-2.9, 0, -0.3];
		ra = [-2.9, 0, 0.3];
	}
	const hipY = 2 * U;
	const shY = 4 * U;
	const headY = 4 * U + 0.33;
	return (
		<group position={[p.pos[0], p.pos[1] + bob, p.pos[2]]} rotation={[0, p.yaw ?? 0, 0]}>
			{/* legs pivot at the hip */}
			<group position={[-U / 2, hipY, 0]} rotation={[-sw, 0, 0]}>
				<Box p={[0, -U, 0]} s={[U, 2 * U, U]} m={legM} />
			</group>
			<group position={[U / 2, hipY, 0]} rotation={[sw, 0, 0]}>
				<Box p={[0, -U, 0]} s={[U, 2 * U, U]} m={legM} />
			</group>
			<Box p={[0, 3 * U, 0]} s={[2 * U, 2 * U, U]} m={torsoMats} />
			{L.hoodie && <Box p={[0, 4 * U - 0.02, -U / 2 - 0.04]} s={[1.4 * U, 0.2, 0.12]} m={shirtSide} round />}
			{/* arms pivot at the shoulder */}
			<group position={[-1.5 * U, shY - 0.1, 0]} rotation={la}>
				<Box p={[0, -U + 0.1, 0]} s={[U * 0.98, 2 * U, U * 0.98]} m={armM} />
			</group>
			<group position={[1.5 * U, shY - 0.1, 0]} rotation={ra}>
				<Box p={[0, -U + 0.1, 0]} s={[U * 0.98, 2 * U, U * 0.98]} m={armM} />
			</group>
			{/* head */}
			<group position={[0, headY, 0]} rotation={[p.headPitch ?? 0, p.headYaw ?? 0, 0]}>
				<mesh geometry={G.head} material={skin} castShadow receiveShadow />
				<mesh position={[0, -0.01, 0.302]} scale={[0.5, 0.5, 1]} geometry={G.plane}>
					<meshStandardMaterial map={faceTex(face, L.mustache)} transparent roughness={0.6} polygonOffset polygonOffsetFactor={-2} />
				</mesh>
				<Hair L={L} />
			</group>
			{p.num && <NumberTag text={p.num} col={p.numCol ?? '#ffffff'} y={headY + 0.78} glow={p.numGlow} scale={p.numScale} />}
		</group>
	);
};

// ---------------------------------------------------------------- the street (one world for the whole video)
// road along z, centre x = 0. Road |x| < 3.4, sidewalk 3.4..5.6, lawns beyond, houses at |x| ~ 12
const HOUSE_COLS = ['#e9e4da', '#9fb7c9', '#c9d6b3', '#e8c99a', '#b7a9c9', '#f0f0f0', '#d7a99a'];
const ROOF_COLS = ['#7a3b34', '#4a4f58', '#3d5a6e', '#6b5440'];
const House: React.FC<{x: number; z: number; i: number}> = ({x, z, i}) => {
	const side = Math.sign(x);
	const col = HOUSE_COLS[i % HOUSE_COLS.length];
	const roofM = MT(`roof${i % 4}`, roofTex(ROOF_COLS[i % 4]), 0.8);
	const wall = MT(`wall${col}`, sidingTex(col), 0.85);
	const W = 7.5;
	const D = 7;
	const H = 4.6;
	const white = M('#f7f7f4', 0.7);
	const win = M('#33475e', 0.15);
	return (
		<group position={[x, 0, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
			<Box p={[0, H / 2, 0]} s={[W, H, D]} m={wall} />
			{/* gable roof */}
			<group position={[-(W + 0.6) / 2, H, 0]} rotation={[0, Math.PI / 2, 0]}>
				<mesh geometry={roofGeo(D)} material={roofM} castShadow receiveShadow />
			</group>
			{/* porch + door + windows on the street side (+z in local space) */}
			<Box p={[0, 0.15, D / 2 + 1.1]} s={[W - 1, 0.3, 2.2]} m={white} />
			{[-3, -1, 1, 3].map((px) => (
				<Box key={px} p={[px, 1.55, D / 2 + 2.05]} s={[0.18, 2.6, 0.18]} m={white} />
			))}
			<Box p={[0, 2.9, D / 2 + 1.1]} s={[W - 0.6, 0.18, 2.4]} m={white} />
			<Box p={[0, 0.85, D / 2 + 2.05]} s={[W - 1, 0.08, 0.08]} m={white} />
			<Box p={[0, 1.25, D / 2 + 0.02]} s={[1.1, 2.2, 0.08]} m={M('#1d2a44', 0.5)} />
			<Box p={[0, 1.25, D / 2 + 0.01]} s={[1.35, 2.42, 0.06]} m={white} />
			{[-2.4, 2.4].map((wx) => (
				<group key={wx}>
					<Box p={[wx, 2.2, D / 2 + 0.03]} s={[1.3, 1.5, 0.06]} m={white} />
					<Box p={[wx, 2.2, D / 2 + 0.05]} s={[1.05, 1.25, 0.06]} m={win} />
					<Box p={[wx, 2.2, D / 2 + 0.08]} s={[0.07, 1.25, 0.04]} m={white} />
				</group>
			))}
			{[-1.6, 1.6].map((wx) => (
				<group key={'u' + wx}>
					<Box p={[wx, 3.95, D / 2 + 0.03]} s={[1.1, 0.95, 0.06]} m={white} />
					<Box p={[wx, 3.95, D / 2 + 0.05]} s={[0.88, 0.75, 0.06]} m={win} />
				</group>
			))}
		</group>
	);
};
const roofGeos = new Map<number, THREE.BufferGeometry>();
const roofGeo = (D: number) => {
	if (!roofGeos.has(D)) {
		const sh = new THREE.Shape();
		sh.moveTo(-D / 2 - 0.4, 0);
		sh.lineTo(D / 2 + 0.4, 0);
		sh.lineTo(0, 2.4);
		sh.closePath();
		const g = new THREE.ExtrudeGeometry(sh, {depth: 8.1, bevelEnabled: false});
		g.scale(1, 1, 1);
		roofGeos.set(D, g);
	}
	return roofGeos.get(D)!;
};
const Tree: React.FC<{p: V3; s?: number; seed: number}> = ({p, s = 1, seed}) => {
	const leaf = MT('leaf', leafTex(), 0.9);
	return (
		<group position={p} scale={s}>
			<mesh position={[0, 1.1, 0]} scale={[0.22, 2.2, 0.22]} geometry={G.cyl} material={M('#6a4a30', 0.9)} castShadow />
			{[0, 1, 2, 3].map((i) => (
				<mesh
					key={i}
					position={[(hash(seed + i) - 0.5) * 1.1, 2.6 + i * 0.45 + hash(seed * 3 + i) * 0.3, (hash(seed * 7 + i) - 0.5) * 1.1]}
					scale={1.25 - i * 0.18}
					geometry={G.sphere}
					material={leaf}
					castShadow
					receiveShadow
				/>
			))}
		</group>
	);
};
const Lamp: React.FC<{p: V3; side: number}> = ({p, side}) => {
	const m = M('#cfd6dc', 0.4);
	return (
		<group position={p}>
			<mesh position={[0, 2.4, 0]} scale={[0.07, 4.8, 0.07]} geometry={G.cyl} material={m} castShadow />
			<Box p={[-side * 0.6, 4.75, 0]} s={[1.3, 0.08, 0.08]} m={m} />
			<Box p={[-side * 1.2, 4.68, 0]} s={[0.5, 0.12, 0.25]} m={M('#f4f4ea', 0.3)} />
		</group>
	);
};

const Street: React.FC<{c?: V3}> = ({c = [0, 0, 0]}) => {
	const ZMIN = -70;
	const ZMAX = 40;
	const len = ZMAX - ZMIN;
	const zc = (ZMIN + ZMAX) / 2;
	const yellow = M('#f3cf2a', 0.6);
	return (
		<group>
			<color attach="background" args={['#bcd7ee']} />
			<fog attach="fog" args={['#cfe0ee', 30, 95]} />
			<hemisphereLight args={['#e6f2ff', '#6f7f5f', 1.15]} />
			<ambientLight intensity={0.25} />
			<directionalLight
				position={[c[0] + 14, 22, c[2] + 10]}
				intensity={2.6}
				color="#fff4e2"
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-camera-left={-16}
				shadow-camera-right={16}
				shadow-camera-top={16}
				shadow-camera-bottom={-16}
				shadow-camera-near={1}
				shadow-camera-far={70}
				shadow-radius={4}
			>
				<object3D attach="target" position={[-14, -22, -10]} />
			</directionalLight>
			{/* sky dome with a soft gradient */}
			<mesh scale={300}>
				<sphereGeometry args={[1, 24, 12]} />
				<meshBasicMaterial side={THREE.BackSide} fog={false} map={tex('blk-sky', 8, 256, (cx, W, H) => {
					const g = cx.createLinearGradient(0, 0, 0, H);
					g.addColorStop(0, '#5c9de0');
					g.addColorStop(0.42, '#a9cdf0');
					g.addColorStop(0.5, '#dfeaf2');
					g.addColorStop(1, '#dfeaf2');
					cx.fillStyle = g;
					cx.fillRect(0, 0, W, H);
				})} />
			</mesh>
			{/* road */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} receiveShadow>
				<planeGeometry args={[6.8, len]} />
				<meshStandardMaterial map={asphaltTex([3, 50])} roughness={0.95} />
			</mesh>
			{Array.from({length: 28}, (_, i) => (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, ZMIN + 2 + i * 4]} material={yellow} receiveShadow>
					<planeGeometry args={[0.22, 2]} />
				</mesh>
			))}
			{[-1, 1].map((sd) => (
				<group key={sd}>
					{/* curb + sidewalk */}
					<Box p={[sd * 3.47, 0.08, zc]} s={[0.14, 0.16, len]} m={M('#d9dcdf', 0.8)} />
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 4.6, 0.16, zc]} receiveShadow>
						<planeGeometry args={[2.2, len]} />
						<meshStandardMaterial map={walkTex([1, len / 2.2])} roughness={0.9} />
					</mesh>
					<Box p={[sd * 4.6, 0.07, zc]} s={[2.2, 0.14, len]} m={M('#b9bdc2')} />
					{/* lawns */}
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 20, 0.02, zc]} receiveShadow>
						<planeGeometry args={[29, len]} />
						<meshStandardMaterial map={grassTex([10, 36])} roughness={1} />
					</mesh>
					{Array.from({length: 9}, (_, i) => (
						<House key={i} x={sd * 13.5} z={ZMIN + 8 + i * 11 + (sd > 0 ? 4 : 0)} i={i * 2 + (sd > 0 ? 1 : 0)} />
					))}
					{Array.from({length: 14}, (_, i) => (
						<Tree key={'t' + i} p={[sd * (6.6 + hash(i + sd) * 0.6), 0, ZMIN + 5 + i * 7.6 + (sd > 0 ? 3.4 : 0)]} s={0.95 + hash(i * 3 + sd) * 0.3} seed={i * 11 + (sd > 0 ? 5 : 0)} />
					))}
					{Array.from({length: 9}, (_, i) => (
						<Lamp key={'l' + i} p={[sd * 5.55, 0.16, ZMIN + 9 + i * 12 + (sd > 0 ? 6 : 0)]} side={sd} />
					))}
				</group>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- cast
const HERO: Look = {skin: '#f2c9a0', shirt: '#2fa36b', pants: '#2f3f63', shoes: '#f2f2f2', hoodie: true, hair: 'spiky', hairCol: '#2a1d16'};
const MOM: Look = {skin: '#f2c9a0', shirt: '#e86f9a', pants: '#3a3f4a', shoes: '#5a3a2a', sleeves: 'long', hair: 'long', hairCol: '#6b3e22'};
const OLD: Look = {skin: '#e7bf95', shirt: '#8a7a5c', stripes: '#6f6148', pants: '#59544c', shoes: '#3a2a20', hair: 'bald', hairCol: '#d6d6d6', mustache: true};
const LOOKS: Look[] = [
	{skin: '#c98d5b', shirt: '#e2e2e2', pants: '#2b2b2b', hair: 'cap', hairCol: '#c23b3b', sleeves: 'short'},
	{skin: '#f2c9a0', shirt: '#3b6fd1', pants: '#d9cfb8', hair: 'short', hairCol: '#e0c060', sleeves: 'long'},
	{skin: '#8a5a3a', shirt: '#f2b134', pants: '#3a4a6a', hair: 'short', hairCol: '#1a1a1a', sleeves: 'short'},
	{skin: '#f2c9a0', shirt: '#222222', stripes: '#f2f2f2', pants: '#cfcfcf', hair: 'beanie', hairCol: '#d23a3a'},
	{skin: '#e7bf95', shirt: '#8e5bc7', pants: '#2b2b2b', hair: 'bun', hairCol: '#2a1a12', sleeves: 'long'},
	{skin: '#c98d5b', shirt: '#7aa35a', pants: '#4a3a2a', hair: 'long', hairCol: '#1a1a1a', sleeves: 'long'},
	{skin: '#f2c9a0', shirt: '#c8463a', pants: '#2f3f63', hair: 'spiky', hairCol: '#e3a33b', hoodie: true},
	{skin: '#8a5a3a', shirt: '#f4f4f4', pants: '#5a6a7a', hair: 'cap', hairCol: '#2a4a8a', sleeves: 'short'},
];
// hero stands on the right sidewalk at the origin, facing the road (-x); mom beside him
const HERO_POS: V3 = [4.3, 0.16, 0];
const MOM_POS: V3 = [4.75, 0.16, 1.25];
const OLD_POS: V3 = [-6.0, 0.02, 0.4];

// the moment the street stops (they all stop walking and turn to look at the hero)
const T_STOP = () => S('b4');
const fmt = (n: number) => n.toLocaleString('en-US');

interface Walker {
	look: Look;
	x: number;
	z0: number;
	dir: number;
	v: number;
	seed: number;
	num: number;
}
const WALKERS: Walker[] = Array.from({length: 26}, (_, i) => {
	const side = i % 2 ? 1 : -1;
	const dir = hash(i * 9.1) > 0.5 ? 1 : -1;
	const x = side * (dir > 0 ? 4.0 + hash(i * 4.4) * 0.4 : 4.8 + hash(i * 4.4) * 0.4);
	let z0 = -48 + hash(i * 2.7) * 70;
	if (side > 0 && Math.abs(z0) < 3) z0 += 6; // keep the hero's spot clear
	return {look: LOOKS[i % LOOKS.length], x, z0, dir, v: 1.1 + hash(i * 1.9) * 0.35, seed: i, num: 2000 + Math.floor(hash(i * 6.6) * 28000)};
});
const walkerState = (w: Walker, t: number) => {
	const ts = T_STOP();
	const tw = t < ts ? t : ts + 0.25 * (1 - Math.exp(-(t - ts) / 0.25));
	let z = w.z0 + w.dir * w.v * tw;
	// stay clear of the hero + mom (step past them)
	const blocked = w.x > 0 && Math.abs(z - 0.6) < 1.6;
	const x = blocked ? w.x + 1.2 * Math.cos(((z - 0.6) / 1.6) * Math.PI * 0.5) : w.x;
	const stopK = ease(k01(t, ts, ts + 0.5));
	const toHero = Math.atan2(HERO_POS[0] - x, HERO_POS[2] - z);
	const walkYaw = w.dir > 0 ? 0 : Math.PI;
	let dy = toHero - walkYaw;
	while (dy > Math.PI) dy -= 2 * Math.PI;
	while (dy < -Math.PI) dy += 2 * Math.PI;
	return {pos: [x, 0.16, z] as V3, yaw: walkYaw + dy * stopK, phase: tw * w.v * 5.2, amp: 1 - stopK, shocked: stopK > 0.3};
};
const Crowd: React.FC<{t: number; near?: V3; r?: number; nums?: boolean}> = ({t, near, r = 40, nums = true}) => (
	<>
		{WALKERS.map((w, i) => {
			const s = walkerState(w, t);
			if (near && Math.hypot(s.pos[0] - near[0], s.pos[2] - near[2]) > r) return null;
			return <Person key={i} look={w.look} pos={s.pos} yaw={s.yaw} walk={s.phase} walkAmp={s.amp} face={s.shocked ? (i % 3 ? 'shock' : 'worried') : i % 2 ? 'smile' : 'neutral'} t={t} seed={w.seed} num={nums ? fmt(w.num) : undefined} />;
		})}
	</>
);

// hero's number: 1 -> 0 on "ZERO" -> counts UP from "number"
const heroNum = (t: number) => {
	const tz = S('b3@3');
	const tu = S('b6@6');
	if (t < tz) return {s: '1', col: '#ffffff', glow: 0};
	if (t < tu) return {s: '0', col: '#ff3b3b', glow: 0.55 + 0.25 * Math.sin(t * 9)};
	const n = Math.floor((t - tu) / 0.16) + 1;
	return {s: fmt(n), col: '#ff3b3b', glow: 0.9};
};
const heroFace = (t: number): Face => (t < S('b3@3') ? 'neutral' : t < S('b6') ? 'shock' : t < S('b6@9') ? 'worried' : 'creepy');

const World: React.FC<{t: number; c?: V3; crowd?: boolean; nums?: boolean; crowdNums?: boolean}> = ({t, c, crowd = true, nums = true, crowdNums = true}) => {
	const hn = heroNum(t);
	const momCry = t > S('b5') - 0.1;
	return (
		<>
			<Street c={c} />
			{crowd && <Crowd t={t} near={c} nums={nums && crowdNums} />}
			<Person look={HERO} pos={HERO_POS} yaw={-Math.PI / 2 + 0.35} face={heroFace(t)} t={t} seed={1} num={nums ? hn.s : undefined} numCol={hn.col} numGlow={hn.glow} arms={t > S('b6') && t < S('b6@5') ? 'hands' : 'down'} headPitch={t > S('b6') && t < S('b6@5') ? 0.35 : 0} />
			<Person look={MOM} pos={MOM_POS} yaw={-Math.PI / 2 - 0.3} face={momCry ? 'cry' : t > S('b3@3') ? 'shock' : 'smile'} t={t} seed={2} arms={momCry ? 'face' : 'down'} num={nums ? '16,204' : undefined} />
			<Person look={OLD} pos={OLD_POS} yaw={t > T_STOP() ? 1.2 : 0.4} face={t > T_STOP() ? 'shock' : 'sad'} t={t} seed={3} num={nums ? (t < S('b2@3') ? '3' : '2') : undefined} />
		</>
	);
};

// ---------------------------------------------------------------- shots (cut about every second, like the reference)
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS; // global time in seconds
const H = HERO_POS;
const O = OLD_POS;
const Mo = MOM_POS;
const W = (c: ShotCtx, at: V3, crowdNums = false) => <World t={g(c)} c={at} crowdNums={crowdNums} />;
const shots: Shot[] = [
	// "In this world," - low on the street, people walking toward us, push in
	{at: 0, cam: [{pos: [2.2, 1.4, 10], look: [2.0, 1.9, -8], fov: 55}, {pos: [2.1, 1.5, 7.6], look: [2.0, 2.0, -8], fov: 54}], scene: (c) => W(c, [0, 0, 0], true)},
	// "everyone has a number" - tracking along the sidewalk past heads
	{at: 'b1@3', trans: 'whip', dir: 1, cam: [{pos: [-2.2, 2.0, -4], look: [-4.6, 2.2, -12], fov: 50}, {pos: [-2.4, 2.0, -7], look: [-4.6, 2.2, -15], fov: 50}], scene: (c) => W(c, [-4, 0, -10], true)},
	// "above their head" - low angle up at the old man's head + number
	{at: 'b1@7', fade: 0, cam: [{pos: [O[0] + 1.7, 0.9, O[2] + 3.1], look: [O[0], 2.0, O[2]], fov: 50}, {pos: [O[0] + 1.4, 1.0, O[2] + 2.6], look: [O[0], 2.1, O[2]], fov: 50}], scene: (c) => W(c, O)},
	// "It counts the days you have left." - his number drops 3 -> 2, his sad face
	{at: 'b2', trans: 'zoom', cam: [{pos: [O[0] + 1.0, 1.9, O[2] + 2.6], look: [O[0], 2.0, O[2]], fov: 46}, {pos: [O[0] + 0.8, 1.9, O[2] + 2.1], look: [O[0], 2.05, O[2]], fov: 46}], scene: (c) => W(c, O)},
	// "Mine just hit" - the hero, low angle, push in
	{at: 'b3', trans: 'whip', dir: -1, cam: [{pos: [H[0] - 3.1, 0.9, H[2] + 1.8], look: [H[0], 2.0, H[2]], fov: 50}, {pos: [H[0] - 2.5, 1.0, H[2] + 1.4], look: [H[0], 2.1, H[2]], fov: 50}], scene: (c) => W(c, H)},
	// "ZERO." - flash, close on the red 0 over his shocked face, shake
	{at: 'b3@3', trans: 'flash', shake: 0.02, cam: [{pos: [H[0] - 1.9, 2.05, H[2] + 0.9], look: [H[0], 2.25, H[2]], fov: 46}, {pos: [H[0] - 1.6, 2.05, H[2] + 0.75], look: [H[0], 2.25, H[2]], fov: 46}], scene: (c) => W(c, H)},
	// "The whole street went quiet." - high wide, everyone stops and turns to him
	{at: 'b4', fade: 0, cam: [{pos: [-3, 7.5, 14], look: [2.5, 0.8, -1], fov: 50}, {pos: [-2.5, 9.5, 17], look: [2.5, 0.8, -1], fov: 50}], scene: (c) => W(c, [1, 0, 2], true)},
	// "My mom started crying." - mom close-up
	{at: 'b5', trans: 'whip', dir: 1, cam: [{pos: [Mo[0] - 2.4, 1.9, Mo[2] - 0.5], look: [Mo[0], 2.05, Mo[2]], fov: 46}, {pos: [Mo[0] - 2.0, 1.9, Mo[2] - 0.4], look: [Mo[0], 2.1, Mo[2]], fov: 46}], scene: (c) => W(c, Mo)},
	// "But I'm still here..." - looking down at his hands, worried face
	{at: 'b6', fade: 0, cam: [{pos: [H[0] - 2.3, 2.2, H[2] + 1.3], look: [H[0], 1.7, H[2]], fov: 48}, {pos: [H[0] - 2.0, 2.2, H[2] + 1.1], look: [H[0], 1.75, H[2]], fov: 48}], scene: (c) => W(c, H)},
	// "and my number started going UP." - low angle up at the counting number, push in, creepy smile
	{at: 'b6@5', trans: 'zoom', shake: 0.006, cam: [{pos: [H[0] - 2.7, 1.1, H[2] + 1.5], look: [H[0], 2.2, H[2]], fov: 50}, {pos: [H[0] - 2.0, 1.35, H[2] + 1.1], look: [H[0], 2.25, H[2]], fov: 48}], scene: (c) => W(c, H)},
];

// ---------------------------------------------------------------- captions: small white lead words + one BIG coloured key word
type Chunk = [string, string, string, string]; // at, lead, key, colour
const CHUNKS: Chunk[] = [
	['b1', 'in this', 'WORLD', '#ffe14d'],
	['b1@3', 'everyone has', 'A NUMBER', '#5ee8ff'],
	['b1@7', 'above', 'THEIR HEAD', '#ff5ce1'],
	['b2', 'it counts the', 'DAYS', '#7dff6a'],
	['b2@4', 'you have', 'LEFT', '#ffe14d'],
	['b3', 'mine just hit', 'ZERO', '#ff3b3b'],
	['b4', 'the whole', 'STREET', '#5ee8ff'],
	['b4@3', 'went', 'QUIET', '#ff5ce1'],
	['b5', 'my mom started', 'CRYING', '#5ee8ff'],
	['b6', "but I'm", 'STILL HERE', '#7dff6a'],
	['b6@4', 'and my number', 'STARTED', '#ffe14d'],
	['b6@8', 'going', 'UP', '#ff3b3b'],
];
const Captions: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = frame / FPS;
	const starts = CHUNKS.map((c) => S(c[0]) - 0.05);
	let i = -1;
	starts.forEach((s, j) => {
		if (t >= s) i = j;
	});
	if (i < 0) return null;
	const [, lead, key, col] = CHUNKS[i];
	const age = t - starts[i];
	// key word pops: 0.55 -> 1.12 -> 1 in ~6 frames
	const pop = age < 0.1 ? lerp(0.55, 1.12, age / 0.1) : age < 0.2 ? lerp(1.12, 1, (age - 0.1) / 0.1) : 1;
	const stroke = (w: number) => `${w}px #000`;
	const base: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, textAlign: 'center', lineHeight: 1.0, WebkitTextStroke: stroke(0.012 * width), paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.55)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.68, left: 30, right: 30, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{...base, fontSize: 0.068 * width, color: '#ffffff', opacity: Math.min(1, age / 0.06)}}>{lead}</div>
				<div style={{...base, fontSize: (key.length > 8 ? 0.1 : 0.118) * width, color: col, transform: `scale(${pop})`, marginTop: 6}}>{key}</div>
			</div>
		</AbsoluteFill>
	);
};

export const BlockyTest: React.FC = () => (
	<InkFrame>
		<AbsoluteFill style={{backgroundColor: '#bcd7ee'}}>
			<ShotStack shots={shots} tl={tl} real />
			<Captions />
			<Audio src={staticFile('blocky/voice.wav')} />
		</AbsoluteFill>
	</InkFrame>
);
