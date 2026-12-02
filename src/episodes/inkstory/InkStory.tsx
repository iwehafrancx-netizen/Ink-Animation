/**
 * "Everyone Has a Number (Part 1)" - a first-person story Short (like the viral blocky-avatar stories)
 * drawn in the channel's INK style: flat painted colours, thin pen outlines and edge lines,
 * hatched shadows, painted sky. ORIGINAL blocky characters (own designs), sticker faces drawn in ink.
 * Everything is a function of the global time t (seconds), so every frame renders deterministically.
 */
import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, IBox, ICyl, Ink, INK, InkLights, IRBox, ISphere, ITube, V3} from '../../engine/ink/Ink';
import {InkFrame} from '../../engine/ink/InkCaption';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import {CamKey} from '../../engine/three/Camera';
import TJ from '../../../public/inkstory/timings.json';

const FPS = 30;
const TT = TJ as Timings;
const tl = makeTimeline(TT, FPS);
export const INKSTORY_FRAMES = Math.ceil((TT.duration + 1.2) * FPS);
const S = (a: string) => tl.seconds(a);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US');

// ---------------------------------------------------------------- decals (flat pictures drawn with a pen)
const decal = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => tex(`ist-${key}`, w, h, draw);
export const Decal: React.FC<{p: V3; r?: V3; s: [number, number]; t: THREE.Texture; basic?: boolean}> = ({p, r, s, t, basic}) => (
	<mesh position={p} rotation={r} scale={[s[0], s[1], 1]}>
		<planeGeometry args={[1, 1]} />
		{basic ? <meshBasicMaterial map={t} transparent toneMapped={false} /> : <meshLambertMaterial map={t} transparent polygonOffset polygonOffsetFactor={-2} />}
	</mesh>
);

export type Face = 'neutral' | 'smile' | 'sad' | 'shock' | 'cry' | 'creepy' | 'worried' | 'blink' | 'laugh' | 'confused' | 'whisper' | 'sleep';
export const faceTex = (f: Face, mustache = false) =>
	decal(`face-${f}-${mustache}`, 256, 256, (c, W) => {
		c.clearRect(0, 0, W, W);
		c.lineCap = 'round';
		c.lineJoin = 'round';
		const ink = INK;
		const eye = (x: number, y: number, w: number, h: number, white = false) => {
			if (white) {
				c.fillStyle = '#fff';
				c.beginPath();
				c.ellipse(x, y, w * 2.0, h * 1.5, 0, 0, Math.PI * 2);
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
			c.arc(x - w * 0.3, y - h * 0.4, w * 0.36, 0, Math.PI * 2);
			c.fill();
		};
		const line = (pts: number[], lw = 9) => {
			c.strokeStyle = ink;
			c.lineWidth = lw;
			c.beginPath();
			c.moveTo(pts[0], pts[1]);
			for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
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
		const closed = () => {
			arc(L, EY - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI, 8);
			arc(R, EY - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI, 8);
		};
		switch (f) {
			case 'neutral':
			case 'smile':
				eye(L, EY, 12, 19);
				eye(R, EY, 12, 19);
				if (f === 'smile') arc(128, 142, 34, 0.2 * Math.PI, 0.8 * Math.PI);
				else line([108, 172, 148, 172], 8);
				break;
			case 'blink':
				closed();
				line([108, 172, 148, 172], 8);
				break;
			case 'sleep':
				closed();
				arc(128, 176, 10, 0, Math.PI * 2, 6);
				break;
			case 'sad':
			case 'worried':
				eye(L, EY + 4, 11, 17);
				eye(R, EY + 4, 11, 17);
				line([L - 26, 84, L + 18, 70]);
				line([R + 26, 84, R - 18, 70]);
				if (f === 'sad') arc(128, 200, 34, 1.22 * Math.PI, 1.78 * Math.PI);
				else {
					const pts: number[] = [];
					for (let i = 0; i <= 20; i++) pts.push(98 + i * 3, 176 + Math.sin(i * 0.95) * 5);
					line(pts, 7);
				}
				break;
			case 'shock':
				eye(L, EY, 6, 8, true);
				eye(R, EY, 6, 8, true);
				line([L - 24, 64, L + 18, 58]);
				line([R + 24, 64, R - 18, 58]);
				c.fillStyle = ink;
				c.beginPath();
				c.ellipse(128, 182, 15, 21, 0, 0, Math.PI * 2);
				c.fill();
				break;
			case 'cry':
				arc(L, EY + 6, 17, 1.15 * Math.PI, 1.85 * Math.PI, 8);
				arc(R, EY + 6, 17, 1.15 * Math.PI, 1.85 * Math.PI, 8);
				line([L - 26, 80, L + 18, 64]);
				line([R + 26, 80, R - 18, 64]);
				c.fillStyle = ink;
				c.beginPath();
				c.ellipse(128, 184, 26, 16, 0, Math.PI, 0);
				c.fill();
				c.fillStyle = 'rgba(90,170,240,0.95)';
				for (const x of [L - 4, R + 4]) c.fillRect(x - 7, EY + 8, 14, 110);
				break;
			case 'creepy':
				eye(L, EY, 5, 5, true);
				eye(R, EY, 5, 5, true);
				line([L - 26, 70, L + 20, 88]);
				line([R + 26, 70, R - 20, 88]);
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
					line([x, 150 + Math.sin((i / 8) * Math.PI) * 22, x, 150 + Math.sin((i / 8) * Math.PI) * 50], 3);
				}
				break;
			case 'laugh':
				arc(L, EY + 6, 16, 1.15 * Math.PI, 1.85 * Math.PI, 8);
				arc(R, EY + 6, 16, 1.15 * Math.PI, 1.85 * Math.PI, 8);
				c.fillStyle = ink;
				c.beginPath();
				c.moveTo(88, 150);
				c.quadraticCurveTo(128, 222, 168, 150);
				c.closePath();
				c.fill();
				c.fillStyle = '#e06a6a';
				c.beginPath();
				c.ellipse(128, 182, 16, 8, 0, 0, Math.PI * 2);
				c.fill();
				break;
			case 'confused':
				eye(L, EY + 2, 11, 17);
				eye(R, EY, 11, 19);
				line([L - 24, 86, L + 18, 86]);
				line([R - 20, 70, R + 24, 60]);
				line([104, 176, 124, 170, 140, 178, 154, 172], 7);
				break;
			case 'whisper':
				line([L - 18, EY, L + 18, EY], 8);
				line([R - 18, EY, R + 18, EY], 8);
				c.fillStyle = '#fff';
				c.fillRect(L - 14, EY - 12, 28, 10);
				c.fillRect(R - 14, EY - 12, 28, 10);
				eye(L, EY - 4, 5, 6);
				eye(R, EY - 4, 5, 6);
				c.fillStyle = ink;
				c.beginPath();
				c.ellipse(128, 176, 9, 11, 0, 0, Math.PI * 2);
				c.fill();
				break;
		}
		if (mustache) {
			c.fillStyle = '#e8e8e8';
			c.strokeStyle = ink;
			c.lineWidth = 4;
			c.beginPath();
			c.ellipse(108, 152, 22, 10, 0.2, 0, Math.PI * 2);
			c.fill();
			c.stroke();
			c.beginPath();
			c.ellipse(148, 152, 22, 10, -0.2, 0, Math.PI * 2);
			c.fill();
			c.stroke();
		}
	});

// clothing details drawn on the front of the torso
const shirtDecal = (kind: 'hoodie' | 'collar' | 'coat' | 'stripes' | 'tie' | 'cardigan', col: string) =>
	decal(`shirt-${kind}-${col}`, 128, 128, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.strokeStyle = INK;
		c.lineWidth = 3;
		c.lineCap = 'round';
		if (kind === 'hoodie') {
			c.beginPath();
			c.moveTo(38, 0);
			c.lineTo(64, 24);
			c.lineTo(90, 0);
			c.stroke();
			c.beginPath();
			c.moveTo(54, 14);
			c.lineTo(52, 54);
			c.moveTo(74, 14);
			c.lineTo(76, 54);
			c.stroke();
			c.strokeRect(30, 80, 68, 34);
		}
		if (kind === 'collar' || kind === 'tie') {
			c.fillStyle = '#ffffff';
			c.beginPath();
			c.moveTo(40, 0);
			c.lineTo(64, 22);
			c.lineTo(88, 0);
			c.closePath();
			c.fill();
			c.stroke();
			if (kind === 'tie') {
				c.fillStyle = col;
				c.beginPath();
				c.moveTo(58, 20);
				c.lineTo(70, 20);
				c.lineTo(74, 96);
				c.lineTo(64, 108);
				c.lineTo(54, 96);
				c.closePath();
				c.fill();
				c.stroke();
			}
		}
		if (kind === 'coat') {
			c.beginPath();
			c.moveTo(64, 0);
			c.lineTo(64, H);
			c.moveTo(40, 0);
			c.lineTo(56, 40);
			c.moveTo(88, 0);
			c.lineTo(72, 40);
			c.stroke();
			c.strokeRect(80, 70, 30, 24);
			c.strokeStyle = '#4a5a6a';
			c.lineWidth = 4;
			c.beginPath();
			c.arc(64, 30, 30, 0.1 * Math.PI, 0.9 * Math.PI);
			c.stroke();
		}
		if (kind === 'cardigan') {
			c.beginPath();
			c.moveTo(64, 0);
			c.lineTo(64, H);
			c.stroke();
			c.fillStyle = INK;
			for (let y = 30; y < H; y += 26) {
				c.beginPath();
				c.arc(70, y, 4, 0, Math.PI * 2);
				c.fill();
			}
		}
		if (kind === 'stripes') {
			c.fillStyle = col;
			for (let y = 10; y < H; y += 26) c.fillRect(0, y, W, 11);
		}
	});

// ---------------------------------------------------------------- the floating number
const numTexCache = new Map<string, THREE.Texture>();
const numTex = (s: string, col: string) => {
	const k = s + col;
	const hit = numTexCache.get(k);
	if (hit) return hit;
	const cv = document.createElement('canvas');
	cv.width = 640;
	cv.height = 180;
	const c = cv.getContext('2d')!;
	c.font = '900 120px Montserrat';
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.lineJoin = 'round';
	c.lineWidth = 20;
	c.strokeStyle = INK;
	c.strokeText(s, 320, 94);
	c.fillStyle = col;
	c.fillText(s, 320, 94);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	numTexCache.set(k, t);
	return t;
};
const glowTex = () =>
	tex('ist-glow', 128, 128, (c, W) => {
		const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
		g.addColorStop(0, 'rgba(255,255,255,0.9)');
		g.addColorStop(0.4, 'rgba(255,255,255,0.3)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, W, W);
	});
export const NumberTag: React.FC<{text: string; col: string; p: V3; glow?: number; scale?: number}> = ({text, col, p, glow = 0, scale = 1}) => (
	<group position={p}>
		{glow > 0 && (
			<sprite scale={[1.5 * scale, 1.5 * scale, 1]}>
				<spriteMaterial map={glowTex()} color={col} transparent opacity={glow} depthWrite={false} blending={THREE.AdditiveBlending} />
			</sprite>
		)}
		<sprite scale={[1.2 * scale, 0.34 * scale, 1]} renderOrder={5}>
			<spriteMaterial map={numTex(text, col)} transparent depthWrite={false} toneMapped={false} />
		</sprite>
	</group>
);

// ---------------------------------------------------------------- blocky person, drawn in ink
export interface Look {
	skin: string;
	shirt: string;
	pants: string;
	shoes?: string;
	sleeves?: 'long' | 'short';
	detail?: 'hoodie' | 'collar' | 'coat' | 'stripes' | 'tie' | 'cardigan';
	detailCol?: string;
	hair: 'spiky' | 'long' | 'short' | 'bald' | 'beanie' | 'cap' | 'bun' | 'pony';
	hairCol: string;
	mustache?: boolean;
}
type Arms = 'down' | 'face' | 'hands' | 'up' | 'point' | 'scratch' | 'wave' | 'mug' | 'hold' | 'hip';
export interface PersonP {
	look: Look;
	pos: V3;
	yaw?: number;
	walk?: number;
	walkAmp?: number;
	face?: Face;
	headYaw?: number;
	headPitch?: number;
	arms?: Arms;
	sit?: boolean;
	lying?: boolean;
	t: number;
	num?: string;
	numCol?: string;
	numGlow?: number;
	numScale?: number;
	seed?: number;
	partyHat?: string;
	children?: React.ReactNode;
}
const U = 0.36;
const HEAD_Y = 4 * U + 0.33;

const Hair: React.FC<{L: Look}> = ({L}) => {
	const c = L.hairCol;
	const top = 0.3;
	switch (L.hair) {
		case 'spiky':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.04, -0.02]} s={[0.68, 0.16, 0.66]} rad={0.05} c={c} />
					{[-0.21, -0.07, 0.07, 0.21].map((x, i) => (
						<IBox paint={false} key={i} p={[x, top - 0.05, 0.27]} s={[0.15, 0.18, 0.09]} r={[0.3, 0, (i - 1.5) * 0.22]} c={c} />
					))}
					{[-0.18, 0, 0.18].map((x, i) => (
						<IBox paint={false} key={'s' + i} p={[x, top + 0.14, -0.05 + i * 0.03]} s={[0.15, 0.15, 0.2]} r={[0.5, 0, (i - 1) * 0.5]} c={c} />
					))}
					<IBox paint={false} p={[0, 0.05, -0.3]} s={[0.66, 0.4, 0.08]} c={c} />
				</group>
			);
		case 'long':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.04, -0.01]} s={[0.68, 0.14, 0.66]} rad={0.05} c={c} />
					<IRBox paint={false} p={[0, -0.12, -0.31]} s={[0.7, 0.82, 0.1]} rad={0.04} c={c} />
					<IBox paint={false} p={[-0.335, -0.08, -0.06]} s={[0.07, 0.7, 0.46]} c={c} />
					<IBox paint={false} p={[0.335, -0.08, -0.06]} s={[0.07, 0.7, 0.46]} c={c} />
					<IBox paint={false} p={[0, top - 0.04, 0.29]} s={[0.64, 0.1, 0.06]} c={c} />
				</group>
			);
		case 'pony':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.03, -0.01]} s={[0.66, 0.12, 0.64]} rad={0.05} c={c} />
					<IBox paint={false} p={[0, 0.05, -0.3]} s={[0.64, 0.44, 0.06]} c={c} />
					<IRBox paint={false} p={[0, -0.05, -0.42]} s={[0.16, 0.5, 0.14]} rad={0.05} c={c} />
				</group>
			);
		case 'bun':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.03, -0.01]} s={[0.66, 0.12, 0.64]} rad={0.05} c={c} />
					<ISphere paint={false} p={[0, top + 0.18, -0.12]} rad={0.15} c={c} />
					<IBox paint={false} p={[0, 0.04, -0.3]} s={[0.66, 0.46, 0.06]} c={c} />
				</group>
			);
		case 'short':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.03, -0.02]} s={[0.66, 0.12, 0.64]} rad={0.05} c={c} />
					<IBox paint={false} p={[0, 0.06, -0.3]} s={[0.64, 0.4, 0.06]} c={c} />
				</group>
			);
		case 'bald':
			return (
				<group>
					<IBox paint={false} p={[-0.315, 0.0, -0.05]} s={[0.04, 0.22, 0.42]} c={c} />
					<IBox paint={false} p={[0.315, 0.0, -0.05]} s={[0.04, 0.22, 0.42]} c={c} />
					<IBox paint={false} p={[0, 0.0, -0.305]} s={[0.6, 0.22, 0.04]} c={c} />
				</group>
			);
		case 'beanie':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.02, 0]} s={[0.7, 0.26, 0.68]} rad={0.08} c={c} />
					<IRBox paint={false} p={[0, top - 0.1, 0]} s={[0.72, 0.1, 0.7]} rad={0.04} c="#f4f1ea" />
				</group>
			);
		case 'cap':
			return (
				<group>
					<IRBox paint={false} p={[0, top + 0.03, 0]} s={[0.68, 0.16, 0.66]} rad={0.06} c={c} />
					<IBox paint={false} p={[0, top - 0.04, 0.42]} s={[0.56, 0.04, 0.3]} c={c} />
				</group>
			);
	}
	return null;
};

export const Person: React.FC<PersonP> = (p) => {
	const L = p.look;
	const amp = p.walkAmp ?? 0;
	const ph = p.walk ?? 0;
	const sw = Math.sin(ph) * 0.75 * amp;
	const bob = Math.abs(Math.cos(ph)) * 0.04 * amp + Math.sin(p.t * 2.1 + (p.seed ?? 0)) * 0.005;
	const blink = (p.t + (p.seed ?? 0) * 1.7) % 3.4 < 0.11;
	const fc = p.face ?? 'neutral';
	const face: Face = blink && (fc === 'neutral' || fc === 'smile' || fc === 'worried') ? 'blink' : fc;
	let la: V3 = [sw, 0, -0.03];
	let ra: V3 = [-sw, 0, 0.03];
	const A = p.arms ?? 'down';
	if (A === 'face') [la, ra] = [[-2.5, 0, 0.42], [-2.5, 0, -0.42]];
	if (A === 'hands') [la, ra] = [[-1.25, 0, 0.32], [-1.25, 0, -0.32]];
	if (A === 'up') [la, ra] = [[-2.9, 0, -0.3], [-2.9, 0, 0.3]];
	if (A === 'point') ra = [-1.5, 0.15, 0.08];
	if (A === 'scratch') la = [-2.75, 0, 0.55];
	if (A === 'wave') ra = [-2.7, 0, 0.35 + Math.sin(p.t * 9) * 0.3];
	if (A === 'mug') ra = [-1.15, 0, -0.1];
	if (A === 'hold') la = [-0.9, 0, 0.1];
	if (A === 'hip') [la, ra] = [[0, 0, -0.45], [0, 0, 0.45]];
	const legX = p.sit ? -Math.PI / 2 : 0;
	const sitDrop = p.sit ? -1.5 * U : 0;
	const legC = L.pants;
	const body = (
		<group position={[0, sitDrop, 0]}>
			{[-1, 1].map((sd) => (
				<group key={sd} position={[(sd * U) / 2, 2 * U, 0]} rotation={[legX + (p.sit ? 0 : sd * sw), 0, 0]}>
					<IBox paint={false} p={[0, -U * 0.86, 0]} s={[U * 0.98, 1.72 * U, U * 0.98]} c={legC} />
					<IBox paint={false} p={[0, -1.86 * U, 0.02]} s={[U * 0.99, 0.28 * U, U * 1.06]} c={L.shoes ?? '#3a3330'} />
				</group>
			))}
			<IBox paint={false} p={[0, 3 * U, 0]} s={[2 * U, 2 * U, U]} c={L.shirt} />
			{L.detail && <Decal p={[0, 3 * U, U / 2 + 0.003]} s={[2 * U, 2 * U]} t={shirtDecal(L.detail, L.detailCol ?? L.shirt)} />}
			{L.detail === 'hoodie' && <IRBox paint={false} p={[0, 4 * U - 0.02, -U / 2 - 0.05]} s={[1.4 * U, 0.2, 0.12]} rad={0.04} c={L.shirt} />}
			{L.detail === 'coat' && <IBox paint={false} p={[0, 2 * U - 0.15, 0]} s={[2 * U + 0.02, 0.3, U + 0.02]} c={L.shirt} />}
			{[
				[-1, la],
				[1, ra],
			].map(([sd, rot]) => (
				<group key={sd as number} position={[(sd as number) * 1.5 * U, 4 * U - 0.1, 0]} rotation={rot as V3}>
					<IBox paint={false} p={[0, -U + 0.1 + (L.sleeves === 'short' ? 0.2 : -0.1), 0]} s={[U * 0.98, L.sleeves === 'short' ? 0.8 * U : 1.8 * U, U * 0.98]} c={L.shirt} />
					<IBox paint={false} p={[0, -U + 0.1 + (L.sleeves === 'short' ? -0.29 : -0.6), 0]} s={[U * 0.96, L.sleeves === 'short' ? 1.2 * U : 0.3 * U, U * 0.96]} c={L.skin} />
				</group>
			))}
			<group position={[0, HEAD_Y, 0]} rotation={[p.headPitch ?? 0, p.headYaw ?? 0, 0]}>
				<IRBox paint={false} s={[0.62, 0.6, 0.6]} rad={0.09} c={L.skin} />
				<Decal p={[0, -0.01, 0.302]} s={[0.5, 0.5]} t={faceTex(face, L.mustache)} />
				<Hair L={L} />
				{p.partyHat && <ICyl paint={false} p={[0.06, 0.52, 0]} r={[0, 0, -0.15]} rt={0.001} rb={0.16} h={0.42} c={p.partyHat} />}
			</group>
			{p.children}
		</group>
	);
	const numY = HEAD_Y + 0.78 + sitDrop;
	return (
		<group position={[p.pos[0], p.pos[1] + bob, p.pos[2]]} rotation={[0, p.yaw ?? 0, 0]}>
			{p.lying ? (
				<group position={[0, U / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					{body}
				</group>
			) : (
				body
			)}
			{p.num && <NumberTag text={p.num} col={p.numCol ?? '#ffffff'} p={p.lying ? [0, 0.95, -HEAD_Y] : [0, numY, 0]} glow={p.numGlow} scale={p.numScale} />}
		</group>
	);
};

// ---------------------------------------------------------------- lights + sky for day / evening / night
export type Tod = 'day' | 'evening' | 'night';
const SKY = {
	day: ['#7fb2e6', '#cfe4f3', '#eef1ea'],
	evening: ['#5a6fb0', '#f0a070', '#f7d6a0'],
	night: ['#0c1430', '#1f2d58', '#2e3b66'],
};
export const skyTex = (tod: Tod) =>
	tex(`ist-sky-${tod}`, 1024, 512, (c, W, H) => {
		const [a, b, d] = SKY[tod];
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, a);
		g.addColorStop(0.42, b);
		g.addColorStop(0.5, d);
		g.addColorStop(1, d);
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		if (tod === 'night') {
			for (let i = 0; i < 260; i++) {
				c.fillStyle = `rgba(255,255,255,${0.4 + hash(i) * 0.6})`;
				const r = 0.8 + hash(i * 3) * 1.6;
				c.beginPath();
				c.arc(hash(i * 1.3) * W, hash(i * 2.7) * H * 0.45, r, 0, Math.PI * 2);
				c.fill();
			}
			c.fillStyle = '#f4f0d8';
			c.strokeStyle = INK;
			c.lineWidth = 3;
			c.beginPath();
			c.arc(W * 0.3, H * 0.18, 26, 0, Math.PI * 2);
			c.fill();
			c.stroke();
			return;
		}
		for (let i = 0; i < 16; i++) {
			const x = hash(i * 3.3) * W;
			const y = 40 + hash(i * 5.5) * H * 0.3;
			c.fillStyle = tod === 'evening' ? '#ffd9c0' : '#ffffff';
			c.strokeStyle = 'rgba(42,38,34,0.55)';
			c.lineWidth = 2;
			c.beginPath();
			for (let k = 0; k < 5; k++) c.ellipse(x + k * 20, y - Math.sin(k) * 9, 26 + hash(i + k) * 14, 14 + hash(i * k) * 7, 0, 0, Math.PI * 2);
			c.stroke();
			c.fill();
		}
	});
export const SkyDome: React.FC<{tod: Tod}> = ({tod}) => (
	<mesh scale={260} rotation={[0, 0.6, 0]}>
		<sphereGeometry args={[1, 32, 16]} />
		<meshBasicMaterial map={skyTex(tod)} side={THREE.BackSide} fog={false} toneMapped={false} />
	</mesh>
);
export const Lights: React.FC<{tod: Tod; focus: V3; area?: number}> = ({tod, focus, area = 9}) => {
	const {gl} = useThree();
	const target = useMemo(() => new THREE.Object3D(), []);
	useLayoutEffect(() => {
		gl.toneMapping = THREE.NoToneMapping;
		target.position.set(...focus);
		target.updateMatrixWorld();
	});
	if (tod === 'day') return <InkLights focus={focus} area={area} sun={[7, 14, 6]} bg={SKY.day[2]} sunI={1.1} />;
	const night = tod === 'night';
	const sun: V3 = night ? [-6, 12, 5] : [-12, 6, 8];
	return (
		<>
			<color attach="background" args={[SKY[tod][2]]} />
			<primitive object={target} />
			<hemisphereLight args={night ? ['#8094d0', '#2a2c40', 1.0] : ['#ffe0c0', '#8a6a6a', 1.05]} />
			<ambientLight intensity={night ? 0.35 : 0.3} />
			<directionalLight
				position={[focus[0] + sun[0], focus[1] + sun[1], focus[2] + sun[2]]}
				target={target}
				intensity={night ? 0.55 : 1.0}
				color={night ? '#b8c6ff' : '#ffb070'}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-bias={-0.0008}
			/>
		</>
	);
};

// ---------------------------------------------------------------- the street
const HOUSE_COLS = ['#efe6d6', '#a9c3d6', '#cfdcb8', '#efcf9f', '#c2b4d6', '#f4f2ec', '#e0b3a3'];
const ROOF_COLS = ['#8c4638', '#545a66', '#466a80', '#7a6048'];
const roofGeos = new Map<number, THREE.BufferGeometry>();
const roofGeo = (D: number) => {
	if (!roofGeos.has(D)) {
		const sh = new THREE.Shape();
		sh.moveTo(-D / 2 - 0.4, 0);
		sh.lineTo(D / 2 + 0.4, 0);
		sh.lineTo(0, 2.4);
		sh.closePath();
		roofGeos.set(D, new THREE.ExtrudeGeometry(sh, {depth: 8.1, bevelEnabled: false}));
	}
	return roofGeos.get(D)!;
};
const clockTex = () =>
	decal('clock', 256, 256, (c, W) => {
		c.fillStyle = '#fbf8ef';
		c.beginPath();
		c.arc(W / 2, W / 2, W / 2 - 4, 0, Math.PI * 2);
		c.fill();
		c.strokeStyle = INK;
		c.lineWidth = 8;
		c.stroke();
		c.lineWidth = 6;
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			c.beginPath();
			c.moveTo(W / 2 + Math.sin(a) * 96, W / 2 - Math.cos(a) * 96);
			c.lineTo(W / 2 + Math.sin(a) * 112, W / 2 - Math.cos(a) * 112);
			c.stroke();
		}
	});
/** A wall clock; minutes = minutes after 11:00 */
export const WallClock: React.FC<{p: V3; r?: V3; minutes: number}> = ({p, r, minutes}) => {
	const ma = (minutes / 60) * Math.PI * 2;
	const ha = ((11 + minutes / 60) / 12) * Math.PI * 2;
	return (
		<group position={p} rotation={r}>
			<ICyl r={[Math.PI / 2, 0, 0]} rt={0.24} h={0.05} c="#6a4a30" />
			<Decal p={[0, 0, 0.027]} s={[0.44, 0.44]} t={clockTex()} />
			<IBox p={[Math.sin(ha) * 0.06, Math.cos(ha) * 0.06, 0.035]} r={[0, 0, -ha]} s={[0.02, 0.13, 0.01]} c={INK} />
			<IBox p={[Math.sin(ma) * 0.09, Math.cos(ma) * 0.09, 0.04]} r={[0, 0, -ma]} s={[0.014, 0.19, 0.01]} c={INK} />
		</group>
	);
};
export const House: React.FC<{x: number; z: number; i: number; tod: Tod; porchLight?: boolean; clock?: number}> = ({x, z, i, tod, porchLight, clock}) => {
	const side = Math.sign(x);
	const col = HOUSE_COLS[i % HOUSE_COLS.length];
	const roof = ROOF_COLS[i % 4];
	const W = 7.5;
	const D = 7;
	const H = 4.6;
	const white = '#f7f5ef';
	const winC = tod === 'night' ? (hash(i * 3.3) > 0.4 ? '#f3d58a' : '#2c3550') : '#5f7f9c';
	const winE = tod === 'night' && hash(i * 3.3) > 0.4;
	return (
		<group position={[x, 0, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
			<IBox p={[0, H / 2, 0]} s={[W, H, D]} c={col} rep={[3, 2]} />
			{/* siding lines */}
			{Array.from({length: 7}, (_, k) => (
				<IBox key={k} p={[0, 0.5 + k * 0.6, D / 2 + 0.006]} s={[W, 0.012, 0.004]} c={INK} paint={false} edges={false} shadow={false} />
			))}
			<group position={[-(W + 0.6) / 2, H, 0]} rotation={[0, Math.PI / 2, 0]}>
				<Ink geo={roofGeo(D)} c={roof} edge={20} ol={0} />
			</group>
			{/* porch */}
			<IBox p={[0, 0.15, D / 2 + 1.1]} s={[W - 1, 0.3, 2.2]} c="#d9cfbf" />
			<IBox p={[0, 0.075, D / 2 + 2.5]} s={[1.6, 0.15, 0.6]} c="#d9cfbf" />
			{[-3.4, -2.6, 2.6, 3.4].map((px) => (
				<IBox key={px} p={[px, 1.85, D / 2 + 2.05]} s={[0.16, 3.1, 0.16]} c={white} />
			))}
			<IBox p={[0, 3.48, D / 2 + 1.1]} s={[W - 0.6, 0.16, 2.4]} c={white} />
			{[-1, 1].map((sd) => (
				<group key={sd}>
					<IBox p={[sd * 2.42, 0.9, D / 2 + 2.05]} s={[1.55, 0.07, 0.07]} c={white} />
					{[0.3, 0.65, 1.0, 1.35].map((o) => (
						<IBox key={o} p={[sd * (1.65 + o), 0.6, D / 2 + 2.05]} s={[0.05, 0.6, 0.05]} c={white} />
					))}
				</group>
			))}
			{/* door + windows */}
			<IBox p={[0, 1.31, D / 2 + 0.03]} s={[1.36, 2.42, 0.06]} c={white} />
			<IBox p={[0, 1.3, D / 2 + 0.07]} s={[1.1, 2.2, 0.04]} c={i % 2 ? '#3a5a7a' : '#7a3a34'} />
			<ISphere p={[0.38, 1.3, D / 2 + 0.11]} rad={0.04} c="#e0c060" />
			{[-2.4, 2.4].map((wx) => (
				<group key={wx}>
					<IBox p={[wx, 2.2, D / 2 + 0.03]} s={[1.3, 1.5, 0.06]} c={white} />
					<IBox p={[wx, 2.2, D / 2 + 0.065]} s={[1.05, 1.25, 0.03]} c={winC} paint={!winE} emissive={winE ? '#f3c770' : undefined} ei={winE ? 0.9 : 0} />
					<IBox p={[wx, 2.2, D / 2 + 0.09]} s={[0.06, 1.25, 0.02]} c={white} />
				</group>
			))}
			{[-1.6, 1.6].map((wx) => (
				<group key={'u' + wx}>
					<IBox p={[wx, 3.95, D / 2 + 0.03]} s={[1.1, 0.95, 0.06]} c={white} />
					<IBox p={[wx, 3.95, D / 2 + 0.065]} s={[0.88, 0.75, 0.03]} c={winC} paint={!winE} emissive={winE ? '#f3c770' : undefined} ei={winE ? 0.9 : 0} />
				</group>
			))}
			{clock !== undefined && <WallClock p={[-1.2, 2.25, D / 2 + 0.04]} minutes={clock} />}
			{porchLight && tod !== 'day' && (
				<>
					<ISphere p={[0, 3.28, D / 2 + 1.1]} rad={0.12} c="#ffe7a8" emissive="#ffd37a" ei={1} paint={false} />
					<pointLight position={[0, 3.0, D / 2 + 1.3]} color="#ffe6c4" intensity={tod === 'night' ? 2.2 : 1.5} distance={8} decay={1.8} />
				</>
			)}
		</group>
	);
};
export const Tree: React.FC<{p: V3; s?: number; seed: number}> = ({p, s = 1, seed}) => (
	<group position={p} scale={s}>
		<ICyl p={[0, 1.1, 0]} rt={0.14} rb={0.22} h={2.2} c="#8a6236" />
		<ISphere p={[0, 2.7, 0]} rad={1.15} c={['#6fae4a', '#79b852', '#64a444'][seed % 3]} />
		<ISphere p={[0.6 * (hash(seed) - 0.5) * 2, 2.3, 0.5]} rad={0.75} c="#7dbb55" />
	</group>
);
export const Lamp: React.FC<{p: V3; side: number; tod: Tod}> = ({p, side, tod}) => (
	<group position={p}>
		<ICyl p={[0, 2.4, 0]} rt={0.06} h={4.8} c="#9aa4ad" edges={false} />
		<IBox p={[-side * 0.6, 4.78, 0]} s={[1.3, 0.08, 0.08]} c="#9aa4ad" />
		<IBox p={[-side * 1.2, 4.7, 0]} s={[0.5, 0.12, 0.26]} c={tod === 'day' ? '#f4f1e2' : '#ffe9a8'} emissive={tod === 'day' ? undefined : '#ffd37a'} ei={tod === 'day' ? 0 : 1} />
	</group>
);

const ZMIN = -70;
const ZMAX = 40;
export const Street: React.FC<{tod: Tod; t: number; clock?: number; extra?: React.ReactNode}> = ({tod, t, clock, extra}) => {
	const len = ZMAX - ZMIN;
	const zc = (ZMIN + ZMAX) / 2;
	return (
		<group>
			<SkyDome tod={tod} />
			<fog attach="fog" args={[SKY[tod][2], 40, 110]} />
			{/* road */}
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0, 0, zc]} size={[6.8, len]} c="#8b9099" rep={[2, 30]} />
			{Array.from({length: 28}, (_, i) => (
				<IBox key={i} p={[0, 0.005, ZMIN + 2 + i * 4]} s={[0.2, 0.01, 2]} c="#f1cf3a" edges={false} shadow={false} />
			))}
			{[-1, 1].map((sd) => (
				<group key={sd}>
					<IBox p={[sd * 3.47, 0.08, zc]} s={[0.14, 0.16, len]} c="#dcdcd6" />
					<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[sd * 4.6, 0.161, zc]} size={[2.2, len]} c="#d6d4cd" rep={[1, 40]} />
					{Array.from({length: 50}, (_, i) => (
						<IBox key={i} p={[sd * 4.6, 0.162, ZMIN + i * 2.2]} s={[2.2, 0.002, 0.02]} c="#9a978f" edges={false} shadow={false} paint={false} />
					))}
					<IBox p={[sd * 4.6, 0.075, zc]} s={[2.2, 0.15, len]} c="#cfcdc5" edges={false} />
					<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[sd * 20, 0.01, zc]} size={[29, len]} c="#8cc45e" rep={[8, 30]} />
					{Array.from({length: 9}, (_, i) => {
						const z = ZMIN + 8 + i * 11 + (sd > 0 ? 4 : 0);
						return Math.abs(z) < 6 ? null : <House key={i} x={sd * 13.5} z={z} i={i * 2 + (sd > 0 ? 1 : 0)} tod={tod} />;
					})}
					{Array.from({length: 14}, (_, i) => {
						const z = ZMIN + 5 + i * 7.6 + (sd > 0 ? 3.4 : 0);
						return Math.abs(z) < 5 ? null : <Tree key={'t' + i} p={[sd * (6.7 + hash(i + sd) * 0.5), 0, z]} s={0.95 + hash(i * 3 + sd) * 0.3} seed={i + (sd > 0 ? 5 : 0)} />;
					})}
					{Array.from({length: 9}, (_, i) => (
						<Lamp key={'l' + i} p={[sd * 5.55, 0.16, ZMIN + 9 + i * 12 + (sd > 0 ? 6 : 0)]} side={sd} tod={tod} />
					))}
				</group>
			))}
			{/* Leo's house (right) and Mr. Hale's house (left), facing each other */}
			<House x={13.5} z={0} i={3} tod={tod} porchLight clock={clock ?? (t > S('a14b') ? 52 + (t - S('a14b')) * 0.8 : 20)} />
			{extra}
			<House x={-13.5} z={0} i={4} tod={tod} porchLight />
			{/* Leo's mailbox + Hale's rocking chair */}
			<group position={[6.2, 0, 2.6]}>
				<ICyl p={[0, 0.5, 0]} rt={0.04} h={1.0} c="#6a4a30" edges={false} />
				<IRBox p={[0, 1.08, 0]} s={[0.26, 0.24, 0.45]} rad={0.08} c="#3a6a9a" />
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- cast
const LEO: Look = {skin: '#f3d2b0', shirt: '#3fa070', pants: '#34466b', shoes: '#f2f0ea', detail: 'hoodie', hair: 'spiky', hairCol: '#2e2118'};
const MOM: Look = {skin: '#f3d2b0', shirt: '#e8789e', pants: '#3f4450', shoes: '#6a4430', sleeves: 'long', hair: 'long', hairCol: '#734226'};
const DAD: Look = {skin: '#f3d2b0', shirt: '#4f7fc2', pants: '#4a4238', shoes: '#3a2a20', detail: 'collar', hair: 'short', hairCol: '#3a2818'};
const HALE: Look = {skin: '#ecc7a0', shirt: '#9a7f5a', pants: '#5e5850', shoes: '#3a2a20', detail: 'cardigan', hair: 'bald', hairCol: '#e0e0e0', mustache: true};
const DOC: Look = {skin: '#c99468', shirt: '#f7f7f4', pants: '#4a5566', shoes: '#2a2a2a', detail: 'coat', hair: 'short', hairCol: '#1a1a1a'};
const MAIL: Look = {skin: '#ad7650', shirt: '#6f8fb8', pants: '#3a4a6a', detail: 'collar', hair: 'cap', hairCol: '#2a4a8a', sleeves: 'short'};
const LOOKS: Look[] = [
	{skin: '#c99468', shirt: '#eeeeea', pants: '#2e2e2e', hair: 'cap', hairCol: '#c84a3a', sleeves: 'short'},
	{skin: '#f3d2b0', shirt: '#4a78d0', pants: '#d9cfb8', hair: 'short', hairCol: '#e0c060', sleeves: 'long'},
	{skin: '#8f5e3e', shirt: '#f2b844', pants: '#3a4a6a', hair: 'short', hairCol: '#1a1a1a', sleeves: 'short'},
	{skin: '#f3d2b0', shirt: '#f4f1ea', pants: '#bdbdbd', detail: 'stripes', detailCol: '#2e2e2e', hair: 'beanie', hairCol: '#d24a3a'},
	{skin: '#ecc7a0', shirt: '#9466c8', pants: '#2e2e2e', hair: 'bun', hairCol: '#2a1a12', sleeves: 'long'},
	{skin: '#c99468', shirt: '#86ad62', pants: '#4a3a2a', hair: 'pony', hairCol: '#1a1a1a', sleeves: 'long'},
	{skin: '#f3d2b0', shirt: '#cf5a48', pants: '#34466b', hair: 'spiky', hairCol: '#e3a33b', detail: 'hoodie'},
	{skin: '#8f5e3e', shirt: '#f7f7f4', pants: '#5a6a7a', detail: 'tie', detailCol: '#c84a3a', hair: 'short', hairCol: '#1a1a1a'},
];

// places on the street
const PORCH_Y = 0.3;
const LEO_DOOR: V3 = [9.7, PORCH_Y, 0];
const LEO_PORCH: V3 = [8.3, PORCH_Y, 0];
const LEO_SIT: V3 = [8.05, PORCH_Y, -0.5];
const DAD_P: V3 = [9.0, PORCH_Y, -1.3];
const MOM_P: V3 = [9.0, PORCH_Y, 1.3];
const LEO_YAW = -Math.PI / 2 + 0.2;
const MOM_YAW = -Math.PI / 2 - 0.3;
const DAD_YAW = -Math.PI / 2 + 0.3;
const HALE_YAW = Math.PI / 2 - 0.1;
const MAIL_YAW = Math.PI / 2 + 0.3;
const HALE_P: V3 = [-8.5, PORCH_Y, 0.6];
const MAIL_P: V3 = [-6.2, 0.01, 8];
const TABLE: V3 = [6.4, 0, 0];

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
	const x = side * (dir > 0 ? 4.0 + hash(i * 4.4) * 0.35 : 4.85 + hash(i * 4.4) * 0.35);
	return {look: LOOKS[i % LOOKS.length], x, z0: -48 + hash(i * 2.7) * 70, dir, v: 1.1 + hash(i * 1.9) * 0.35, seed: i + 10, num: 2000 + Math.floor(hash(i * 6.6) * 28000)};
});
const T_STOP = () => S('a11') - 0.1;
const walkerState = (w: Walker, t: number) => {
	const ts = T_STOP();
	const tw = t < ts ? t : ts + 0.25 * (1 - Math.exp(-(t - ts) / 0.25));
	const z = w.z0 + w.dir * w.v * tw;
	const stopK = ease(k01(t, ts, ts + 0.5));
	const toLeo = Math.atan2(LEO_PORCH[0] - w.x, LEO_PORCH[2] - z);
	const walkYaw = w.dir > 0 ? 0 : Math.PI;
	let dy = toLeo - walkYaw;
	while (dy > Math.PI) dy -= 2 * Math.PI;
	while (dy < -Math.PI) dy += 2 * Math.PI;
	return {pos: [w.x, 0.16, z] as V3, yaw: walkYaw + dy * stopK, phase: tw * w.v * 5.2, amp: 1 - stopK, stopped: stopK > 0.3};
};

// ---------------------------------------------------------------- the story's numbers
const leoNum = (t: number) => {
	if (t < S('a10@6')) return {s: '1', col: '#ffffff', glow: 0};
	if (t < S('a17@2')) return {s: '0', col: '#ff4a3a', glow: t > S('a16') ? 0.75 : 0.45};
	if (t < S('a18')) return {s: '1', col: '#ff4a3a', glow: 0.9};
	if (t < S('a18@3')) return {s: String(t < S('a18@1') ? 1 : t < S('a18@2') ? 2 : 3), col: '#ff4a3a', glow: 0.9};
	if (t < S('a18b')) return {s: String(4 + Math.floor((t - S('a18@3')) / 0.2)), col: '#ff4a3a', glow: 0.9};
	if (t < S('a18b@1')) return {s: '10', col: '#ff4a3a', glow: 1};
	if (t < S('a18b@2')) return {s: '50', col: '#ff4a3a', glow: 1};
	if (t < S('a18b@4')) return {s: '100', col: '#ff4a3a', glow: 1};
	return {s: fmt(100 * Math.exp((t - S('a18b@4')) * 1.6)), col: '#ff4a3a', glow: 1};
};
const haleNum = (t: number) => {
	if (t < S('a19@7')) return {s: '3', col: '#ffffff', glow: 0};
	if (t < S('a19@8')) return {s: '2', col: '#ffffff', glow: 0};
	if (t < S('a19@9')) return {s: '1', col: '#ff4a3a', glow: 0.3};
	return {s: '0', col: '#ff4a3a', glow: 0.7};
};
const todAt = (t: number): Tod => (t < S('a14b@4') ? 'day' : t < S('a16') ? 'evening' : 'night');

// ---------------------------------------------------------------- the street world at time t
const Party: React.FC<{t: number; thirteen?: boolean}> = ({t, thirteen}) => (
	<group position={TABLE}>
		<IBox p={[0, 0.74, 0]} s={[0.7, 0.05, 1.2]} c="#f4f1ea" />
		{[-1, 1].map((a) => [-1, 1].map((b) => <IBox key={`${a}${b}`} p={[a * 0.3, 0.36, b * 0.54]} s={[0.05, 0.72, 0.05]} c="#b08a5a" />))}
		{/* cake */}
		<ICyl p={[0, 0.85, 0]} rt={0.22} h={0.16} c="#f2a8c0" />
		<ICyl p={[0, 0.98, 0]} rt={0.16} h={0.11} c="#fbeee6" />
		{(thirteen ? Array.from({length: 13}, (_, i) => i) : [0, 1, 2]).map((i, _, arr) => {
			const a = (i / arr.length) * Math.PI * 2;
			const r = arr.length > 3 ? 0.12 : 0.06;
			return (
				<group key={i} position={[Math.sin(a) * r, 1.08, Math.cos(a) * r]}>
					<ICyl rt={0.008} h={0.09} c={['#4aa0e0', '#f2c040', '#e05a7a'][i % 3]} edges={false} />
					<ISphere p={[0, 0.065, 0]} sc={[1, 1.6, 1]} rad={0.016 + Math.sin(t * 20 + i) * 0.002} c="#ffcf4a" emissive="#ffb020" ei={1} paint={false} ol={0} />
				</group>
			);
		})}
		{/* balloons tied to the table */}
		{[
			[-0.3, -0.55, '#e05a5a'],
			[0.25, -0.6, '#4a8ae0'],
			[-0.25, 0.58, '#f2c040'],
		].map(([bx, bz, c], i) => {
			const top: V3 = [(bx as number) * 1.6 + Math.sin(t * 1.3 + i) * 0.05, 2.25 + i * 0.12, (bz as number) * 1.3];
			return (
				<group key={i}>
					<ITube pts={[[bx as number, 0.77, bz as number], [((bx as number) + top[0]) / 2, 1.5, ((bz as number) + top[2]) / 2], [top[0], top[1] - 0.26, top[2]]]} rad={0.004} c={INK} />
					<ISphere p={top} sc={[1, 1.2, 1]} rad={0.22} c={c as string} />
				</group>
			);
		})}
		{thirteen && <Decal p={[-0.36, 0.86, 0]} r={[0, -Math.PI / 2, 0]} s={[0.4, 0.12]} t={bannerTex('13 TODAY')} />}
	</group>
);
export const bannerTex = (s: string) =>
	decal(`banner-${s}`, 512, 128, (c, W, H) => {
		const cols = ['#e05a5a', '#f2c040', '#4a8ae0', '#5ab870'];
		c.fillStyle = '#fbf6ea';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = INK;
		c.lineWidth = 6;
		c.strokeRect(3, 3, W - 6, H - 6);
		c.font = '900 72px Montserrat';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		let x = W / 2 - c.measureText(s).width / 2;
		for (let i = 0; i < s.length; i++) {
			const w = c.measureText(s[i]).width;
			c.fillStyle = cols[i % 4];
			c.fillText(s[i], x + w / 2, H / 2 + 4);
			c.lineWidth = 3;
			c.strokeText(s[i], x + w / 2, H / 2 + 4);
			x += w;
		}
	});
const Car: React.FC<{t: number}> = ({t}) => {
	const ts = S('a12@2');
	const zStop = -2.5;
	if (t < S('a12') - 0.2 || t > S('a14')) return null;
	const z = t < ts - 1 ? zStop - 6 - 12 * (ts - 1 - t) : t < ts ? zStop - 6 * (1 - (t - (ts - 1))) ** 2 : zStop;
	const pitch = t > ts - 0.15 && t < ts + 0.4 ? Math.sin(((t - ts + 0.15) / 0.55) * Math.PI) * 0.05 : 0;
	const wheelA = -(z - zStop) / 0.36;
	return (
		<group position={[-1.7, 0, z]} rotation={[pitch, 0, 0]}>
			<IRBox p={[0, 0.62, 0]} s={[1.85, 0.62, 4.2]} rad={0.12} c="#d8554a" />
			<IRBox p={[0, 1.18, -0.2]} s={[1.65, 0.55, 2.2]} rad={0.12} c="#f2efe8" />
			<IBox p={[0, 1.18, 0.92]} r={[-0.5, 0, 0]} s={[1.5, 0.5, 0.04]} c="#5f7f9c" />
			{[-1, 1].map((sd) => (
				<IBox key={sd} p={[sd * 0.83, 1.2, -0.2]} s={[0.02, 0.4, 1.9]} c="#5f7f9c" />
			))}
			{[-1, 1].map((a) =>
				[-1, 1].map((b) => (
					<group key={`${a}${b}`} position={[a * 0.9, 0.36, b * 1.35]} rotation={[wheelA, 0, Math.PI / 2]}>
						<ICyl rt={0.36} h={0.26} c="#2e2a28" />
						<ICyl rt={0.18} h={0.28} c="#cfcfcf" edges={false} />
					</group>
				)),
			)}
			<IBox p={[-0.6, 0.66, 2.11]} s={[0.3, 0.16, 0.02]} c="#fff3c0" emissive="#fff3c0" ei={0.6} />
			<IBox p={[0.6, 0.66, 2.11]} s={[0.3, 0.16, 0.02]} c="#fff3c0" emissive="#fff3c0" ei={0.6} />
		</group>
	);
};
const Mug: React.FC<{t: number}> = ({t}) => {
	const td = S('a12@11');
	// mug in mom's right hand (world), falls at "dropped", spills on the porch
	const hand: V3 = [MOM_P[0] - 0.72, MOM_P[1] + 1.12, MOM_P[2] + 0.35];
	if (t < td) return <ICyl p={hand} rt={0.07} h={0.15} c="#f4f1ea" />;
	const k = Math.min(1, (t - td) / 0.38);
	const y = lerp(hand[1], PORCH_Y + 0.07, k * k);
	const spill = k >= 1 ? Math.min(1, (t - td - 0.38) / 0.4) : 0;
	return (
		<group>
			<ICyl p={[hand[0], y, hand[2]]} r={[k >= 1 ? Math.PI / 2 : k * 2, 0, 0.3]} rt={0.07} h={0.15} c="#f4f1ea" />
			{spill > 0 && <ICyl p={[hand[0] - 0.15, PORCH_Y + 0.005, hand[2] + 0.1]} rt={0.1 + spill * 0.28} h={0.01} c="#7a4a2a" edges={false} />}
		</group>
	);
};

const World: React.FC<{t: number; focus: V3; area?: number; crowdNums?: boolean}> = ({t, focus, area, crowdNums = true}) => {
	const tod = todAt(t);
	const party = (t >= S('a7') && t < S('a8')) || (t >= S('a9') && t < S('a10'));
	const day = t < S('a14');
	const ln = leoNum(t);
	const hn = haleNum(t);
	// Leo: on the porch, at the party table, walking out of the door, sitting on the porch edge
	let leo: PersonP = {look: LEO, pos: LEO_PORCH, yaw: LEO_YAW, t, seed: 1, face: 'neutral'};
	if (party) leo = {...leo, pos: [TABLE[0] + 0.7, 0, 0], yaw: -Math.PI / 2, face: t > S('a9') ? 'worried' : 'smile', partyHat: '#4a8ae0'};
	if (t >= S('a10') && t < S('a14')) {
		const k = ease(k01(t, S('a10'), S('a10@3')));
		leo = {...leo, pos: [lerp(LEO_DOOR[0], LEO_PORCH[0], k), PORCH_Y, 0], walk: k * 9, walkAmp: k < 1 ? 1 : 0, face: t < S('a10@6') ? 'neutral' : 'shock'};
	}
	if (t >= S('a14')) leo = {...leo, pos: LEO_SIT, yaw: -Math.PI / 2, sit: true, face: t < S('a16') ? 'sad' : t < S('a17@2') ? 'worried' : t < S('a18@3') ? 'shock' : 'creepy'};
	if (t >= S('a19') && t < S('a20')) leo = {...leo, face: 'shock', headYaw: 0.15};
	if (t >= S('a20')) leo = {...leo, face: 'creepy', headYaw: 0};
	// Mom + Dad
	let mom: PersonP = {look: MOM, pos: MOM_P, yaw: MOM_YAW, t, seed: 2, face: 'smile'};
	let dad: PersonP = {look: DAD, pos: DAD_P, yaw: DAD_YAW, t, seed: 3, face: 'smile'};
	if (party) {
		mom = {...mom, pos: [TABLE[0] + 0.35, 0, 1.0], yaw: -Math.PI / 2 - 0.9, face: t > S('a9') ? 'worried' : 'smile', partyHat: '#e05a5a', arms: t > S('a9') ? 'down' : 'up'};
		dad = {...dad, pos: [TABLE[0] + 0.35, 0, -1.0], yaw: -Math.PI / 2 + 0.9, face: t > S('a9') ? 'worried' : 'smile', partyHat: '#5ab870', arms: t > S('a9') ? 'down' : 'up'};
	}
	if (t >= S('a10')) {
		mom = {...mom, face: t < S('a10@6') ? 'smile' : t < S('a12@9') ? 'shock' : 'cry', arms: t < S('a12@11') ? 'mug' : t < S('a12@11') + 0.6 ? 'down' : 'face'};
		dad = {...dad, face: t < S('a10@6') ? 'smile' : 'shock', arms: t > S('a10@6') ? 'hands' : 'down'};
	}
	if (t >= S('a14')) {
		mom = {...mom, pos: [LEO_SIT[0], PORCH_Y, 0.95], yaw: -Math.PI / 2, sit: true, face: 'sad', arms: 'down'};
		dad = {...dad, pos: [9.2, PORCH_Y, -0.8], yaw: -Math.PI / 2 - 2.2, face: 'worried', arms: t > S('a14b@4') ? 'hold' : 'down', headPitch: -0.1};
	}
	const atNight = t >= S('a16');
	// Mr. Hale on his porch across the street
	const hale: PersonP = {
		look: HALE,
		pos: HALE_P,
		yaw: HALE_YAW,
		t,
		seed: 4,
		face: t < S('a10@6') ? 'neutral' : t < S('a13@7') ? 'shock' : t < S('a16') ? 'whisper' : t < S('a19@7') ? 'worried' : 'shock',
		num: hn.s,
		numCol: hn.col,
		numGlow: hn.glow,
	};
	return (
		<>
			<Lights tod={tod} focus={focus} area={area} />
			<Street tod={tod} t={t} />
			{day &&
				WALKERS.map((w, i) => {
					const s = walkerState(w, t);
					if (Math.hypot(s.pos[0] - focus[0], s.pos[2] - focus[2]) > 45) return null;
					return <Person key={i} look={w.look} pos={s.pos} yaw={s.yaw} walk={s.phase} walkAmp={s.amp} face={s.stopped ? (i % 3 ? 'shock' : 'worried') : i % 2 ? 'smile' : 'neutral'} t={t} seed={w.seed} num={crowdNums ? fmt(w.num) : undefined} />;
				})}
			{day && <Person look={MAIL} pos={MAIL_P} yaw={MAIL_YAW} t={t} seed={5} face={t > S('a11') ? 'shock' : 'neutral'} arms="hold" num={t < S('a2@3') ? '3,041' : '3,040'} />}
			{party && <Party t={t} thirteen={t > S('a9')} />}
			{party && <Decal p={[7.93, 3.15, 0]} r={[0, -Math.PI / 2, 0]} s={[1.9, 0.48]} t={bannerTex(t > S('a9') ? 'HAPPY 13TH!' : 'ANOTHER DAY!')} />}
			<Car t={t} />
			{t >= S('a10') && t < S('a14') && <Mug t={t} />}
			<Person {...leo} num={ln.s} numCol={ln.col} numGlow={ln.glow} />
			{!atNight && <Person {...mom} num="16,204" />}
			{!atNight && <Person {...dad} num="12,410" />}
			<Person {...hale} />
		</>
	);
};

// ---------------------------------------------------------------- other places
export const Room: React.FC<{tod: Tod; wall: string; floor: string; w?: number; d?: number; win?: boolean; children?: React.ReactNode; focus: V3}> = ({tod, wall, floor, w = 5, d = 4.4, win = true, children, focus}) => (
	<>
		<Lights tod={tod === 'night' ? 'night' : 'day'} focus={focus} area={4} />
		{tod === 'night' && <pointLight position={[0.4, 2.4, 0.4]} color="#ffcf8a" intensity={4} distance={7} decay={1.5} />}
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[w, d + 2]} p={[0, 0, 0]} c={floor} rep={[2, 2]} />
		<HatchCatcher p={[0, 1.45, -d / 2]} size={[w, 2.9]} c={wall} rep={[2, 1]} />
		<HatchCatcher p={[-w / 2, 1.45, 0]} r={[0, Math.PI / 2, 0]} size={[d + 2, 2.9]} c={wall} rep={[2, 1]} />
		<HatchCatcher p={[w / 2, 1.45, 0]} r={[0, -Math.PI / 2, 0]} size={[d + 2, 2.9]} c={wall} rep={[2, 1]} />
		<mesh position={[0, 2.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
			<planeGeometry args={[w, d + 2]} />
			<meshLambertMaterial color="#f4f2ec" />
		</mesh>
		<IBox p={[0, 0.05, -d / 2 + 0.02]} s={[w, 0.1, 0.04]} c="#f4f2ec" />
		{win && (
			<group position={[0.6, 1.75, -d / 2 + 0.01]}>
				<mesh position={[0, 0, 0.005]}>
					<planeGeometry args={[1.3, 1.1]} />
					<meshBasicMaterial map={skyTex(tod)} toneMapped={false} />
				</mesh>
				<IBox p={[0, 0.58, 0.03]} s={[1.46, 0.08, 0.06]} c="#f7f5ef" />
				<IBox p={[0, -0.58, 0.03]} s={[1.46, 0.08, 0.06]} c="#f7f5ef" />
				<IBox p={[-0.69, 0, 0.03]} s={[0.08, 1.2, 0.06]} c="#f7f5ef" />
				<IBox p={[0.69, 0, 0.03]} s={[0.08, 1.2, 0.06]} c="#f7f5ef" />
				<IBox p={[0, 0, 0.03]} s={[0.05, 1.1, 0.04]} c="#f7f5ef" />
				<IBox p={[0, -0.66, 0.08]} s={[1.6, 0.05, 0.18]} c="#f7f5ef" />
			</group>
		)}
		{children}
	</>
);
// bedroom: bed along x, head at -x
const BED_TOP = 0.55;
const Bedroom: React.FC<{t: number; tod: Tod; mode: 'lying' | 'sitting' | 'bye'}> = ({t, tod, mode}) => (
	<Room tod={tod} wall={tod === 'night' ? '#8fa0c8' : '#b8d4e8'} floor="#c9a77c" focus={[0, 1, -1]} win>
		{/* bed */}
		<IBox p={[0.3, 0.2, -1.35]} s={[2.2, 0.4, 1.15]} c="#8a6236" />
		<IBox p={[0.3, 0.47, -1.35]} s={[2.1, 0.16, 1.08]} c="#f4f1ea" />
		<IBox p={[-0.85, 0.65, -1.35]} s={[0.1, 1.3, 1.15]} c="#8a6236" />
		<IRBox p={[-0.55, BED_TOP + 0.08, -1.35]} s={[0.4, 0.14, 0.75]} rad={0.06} c="#ffffff" />
		{mode === 'lying' ? (
			<>
				<Person look={LEO} pos={[1.22, BED_TOP, -1.35]} yaw={Math.PI / 2} lying t={t} seed={1} face="worried" num="1" />
				<IRBox p={[0.55, BED_TOP + 0.3, -1.35]} s={[1.5, 0.1, 1.12]} rad={0.04} c="#4a7ac0" />
			</>
		) : (
			<>
				<Person look={LEO} pos={[-0.45, BED_TOP, -1.35]} yaw={Math.PI / 2} sit t={t} seed={1} face={mode === 'bye' ? 'sad' : 'worried'} arms={mode === 'bye' ? 'wave' : 'down'} headYaw={mode === 'bye' ? 0.5 : 0.25} num="1" />
				<IRBox p={[0.65, BED_TOP + 0.2, -1.35]} s={[1.3, 0.1, 1.12]} rad={0.04} c="#4a7ac0" />
			</>
		)}
		{/* nightstand + lamp */}
		<IBox p={[-1.4, 0.3, -1.7]} s={[0.5, 0.6, 0.45]} c="#a07a4a" />
		<ICyl p={[-1.4, 0.7, -1.7]} rt={0.05} h={0.2} c="#e0c060" />
		<ICyl p={[-1.4, 0.88, -1.7]} rt={0.1} rb={0.16} h={0.18} c={tod === 'night' ? '#ffe7a8' : '#f4f1ea'} emissive={tod === 'night' ? '#ffd37a' : undefined} ei={tod === 'night' ? 0.8 : 0} />
		{/* poster */}
		<Decal p={[-1.5, 1.7, -2.19]} s={[0.6, 0.8]} t={posterTex()} />
		{mode === 'bye' && (
			<>
				<IBox p={[2.48, 1.1, 0.2]} s={[0.06, 2.2, 1.0]} c="#f4f2ec" />
				<Person look={MOM} pos={[1.9, 0, -0.2]} yaw={-Math.PI / 2 - 0.5} t={t} seed={2} face="sad" arms="wave" num="16,204" />
				<Person look={DAD} pos={[1.9, 0, 0.9]} yaw={-Math.PI / 2 - 0.6} t={t + 0.4} seed={3} face="sad" arms="down" num="12,410" />
			</>
		)}
	</Room>
);
export const posterTex = () =>
	decal('poster', 256, 340, (c, W, H) => {
		c.fillStyle = '#20304e';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#f2c040';
		c.beginPath();
		c.arc(W / 2, H * 0.4, 60, 0, Math.PI * 2);
		c.fill();
		c.fillStyle = '#ffffff';
		for (let i = 0; i < 30; i++) c.fillRect(hash(i) * W, hash(i * 3) * H, 3, 3);
		c.font = '900 40px Montserrat';
		c.textAlign = 'center';
		c.fillText('SPACE', W / 2, H * 0.82);
		c.strokeStyle = INK;
		c.lineWidth = 8;
		c.strokeRect(4, 4, W - 8, H - 8);
	});
export const chartTex = () =>
	decal('chart', 200, 300, (c, W, H) => {
		c.fillStyle = '#fbfaf4';
		c.fillRect(0, 0, W, H);
		c.fillStyle = INK;
		c.textAlign = 'center';
		const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'];
		rows.forEach((r, i) => {
			c.font = `900 ${60 - i * 10}px Montserrat`;
			c.fillText(r, W / 2, 60 + i * 52);
		});
		c.strokeStyle = INK;
		c.lineWidth = 6;
		c.strokeRect(3, 3, W - 6, H - 6);
	});
const Clinic: React.FC<{t: number}> = ({t}) => (
	<Room tod="day" wall="#cfe6da" floor="#d9d6cc" focus={[0, 1, -1]} win={false}>
		<IBox p={[-0.3, 0.35, -1.1]} s={[1.9, 0.7, 0.8]} c="#b8c4cc" />
		<IRBox p={[-0.3, 0.76, -1.1]} s={[1.9, 0.12, 0.8]} rad={0.05} c="#e8eef2" />
		<Person look={LEO} pos={[-0.3, 0.82, -1.0]} yaw={0} sit t={t} seed={1} face="worried" num="1" />
		<Person look={DOC} pos={[1.05, 0, -0.55]} yaw={-0.9} t={t} seed={6} face="confused" arms="scratch" num="21,330" />
		<Decal p={[1.2, 1.7, -2.19]} s={[0.55, 0.82]} t={chartTex()} />
		<IBox p={[-1.9, 0.5, -1.9]} s={[0.9, 1.0, 0.5]} c="#f4f2ec" />
		<ILatheJar />
	</Room>
);
const ILatheJar: React.FC = () => <ICyl p={[-1.8, 1.12, -1.9]} rt={0.09} h={0.22} c="#bfe2f0" />;
export const lockerTex = () =>
	decal('locker', 128, 256, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.strokeStyle = INK;
		c.lineWidth = 4;
		for (let y = 20; y < 70; y += 12) {
			c.beginPath();
			c.moveTo(30, y);
			c.lineTo(98, y);
			c.stroke();
		}
		c.fillStyle = '#d0d0d0';
		c.fillRect(90, 120, 14, 30);
		c.strokeRect(90, 120, 14, 30);
	});
const School: React.FC<{t: number}> = ({t}) => {
	const kids: [Look, V3, number][] = [
		[LOOKS[6], [-1.35, 0, 0.5], 1.0],
		[LOOKS[4], [1.35, 0, 0.6], -1.0],
		[LOOKS[2], [-0.95, 0, -0.75], 0.7],
		[LOOKS[0], [1.05, 0, -0.7], -0.75],
	];
	return (
		<Room tod="day" wall="#efe3c6" floor="#cfd3d6" focus={[0, 1, 0]} w={6} win={false}>
			{Array.from({length: 9}, (_, i) => (
				<group key={i} position={[-2.6 + i * 0.65, 0, -2.0]}>
					<IBox p={[0, 1.0, 0]} s={[0.6, 1.9, 0.35]} c={i % 2 ? '#4a7ac0' : '#5a8ad0'} />
					<Decal p={[0, 1.2, 0.18]} s={[0.4, 0.8]} t={lockerTex()} />
				</group>
			))}
			<Person look={LEO} pos={[0, 0, 0]} yaw={0} t={t} seed={1} face="sad" num="1" />
			{kids.map(([lk, p, yaw], i) => (
				<Person key={i} look={lk} pos={p} yaw={yaw} t={t + i} seed={20 + i} face="laugh" arms={i % 2 ? 'point' : 'hip'} num={fmt(15000 + hash(i * 7) * 15000)} />
			))}
		</Room>
	);
};
export const ripTex = () =>
	decal('rip', 128, 192, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.fillStyle = INK;
		c.textAlign = 'center';
		c.font = '900 34px Montserrat';
		c.fillText('R.I.P.', W / 2, 54);
		c.fillRect(30, 72, W - 60, 4);
		c.font = '900 70px Montserrat';
		c.fillStyle = '#b03a2e';
		c.fillText('0', W / 2, 150);
	});
export const Graveyard: React.FC = () => (
	<>
		<Lights tod="day" focus={[0, 0, -3]} area={10} />
		<SkyDome tod="day" />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[60, 60]} p={[0, 0, -10]} c="#86ba5c" rep={[10, 10]} />
		{Array.from({length: 5}, (_, row) =>
			Array.from({length: 5}, (_, col) => {
				const x = (col - 2) * 1.8 + (row % 2) * 0.4;
				const z = -row * 2.2;
				return (
					<group key={`${row}${col}`} position={[x, 0, z]} rotation={[0, (hash(row * 5 + col) - 0.5) * 0.15, 0]}>
						<IRBox p={[0, 0.5, 0]} s={[0.7, 1.0, 0.16]} rad={0.07} c="#b6b8b4" />
						<IBox p={[0, 0.05, 0.25]} s={[0.8, 0.1, 0.4]} c="#a0a29e" />
						<Decal p={[0, 0.55, 0.082]} s={[0.5, 0.75]} t={ripTex()} />
						{hash(row * 3 + col) > 0.6 && (
							<group position={[0.2, 0.12, 0.3]}>
								<ISphere rad={0.06} c="#e05a7a" />
								<ISphere p={[0.1, 0, 0.04]} rad={0.05} c="#f2c040" />
							</group>
						)}
					</group>
				);
			}),
		)}
		<Tree p={[-5, 0, -6]} seed={2} s={1.3} />
		<Tree p={[5.5, 0, -9]} seed={1} s={1.2} />
		{Array.from({length: 16}, (_, i) => (
			<IBox key={i} p={[-7.5 + i, 0.55, -12]} s={[0.08, 1.1, 0.08]} c="#3a3330" />
		))}
		<IBox p={[0, 0.9, -12]} s={[16, 0.06, 0.06]} c="#3a3330" />
	</>
);

// ---------------------------------------------------------------- shots (about one cut per second, like the reference)
/** a camera in front of a person: angle off their facing direction, distance, push-in, camera height + look height above their feet */
const cam = (P: V3, yaw: number, off: number, dist: number, push = 0.35, h = 1.75, lookY = 2.0, fov = 46, sit = false): CamKey[] => {
	const a = yaw + off;
	const y0 = P[1] - (sit ? 0.54 : 0);
	const d2 = dist - push;
	return [
		{pos: [P[0] + Math.sin(a) * dist, y0 + h, P[2] + Math.cos(a) * dist], look: [P[0], y0 + lookY, P[2]], fov},
		{pos: [P[0] + Math.sin(a) * d2, y0 + h + 0.02, P[2] + Math.cos(a) * d2], look: [P[0], y0 + lookY + 0.03, P[2]], fov},
	];
};
const g = (c: ShotCtx) => (c.f - c.at(0)) / FPS; // global seconds
const L = LEO_PORCH;
const SI = LEO_SIT;
const Hx = HALE_P;
const shots: Shot[] = [
	// "In this world," wide street, people walking toward us
	{at: 0, cam: [{pos: [1.6, 1.4, 16], look: [1.6, 2.0, -10], fov: 55}, {pos: [1.5, 1.5, 12], look: [1.6, 2.1, -10], fov: 54}], scene: (c) => <World t={g(c)} focus={[1, 0, 4]} area={14} />},
	// "everyone has a number" tracking along the sidewalk
	{at: 'a1@3', trans: 'whip', cam: [{pos: [-2.2, 2.0, -4], look: [-4.6, 2.2, -12], fov: 50}, {pos: [-2.4, 2.0, -7], look: [-4.6, 2.2, -15], fov: 50}], scene: (c) => <World t={g(c)} focus={[-4, 0, -10]} />},
	// "above their head" low angle up at heads + numbers
	{at: 'a1@7', fade: 0, cam: [{pos: [-2.6, 0.5, -3], look: [-4.6, 2.8, -10], fov: 55}, {pos: [-2.7, 0.6, -4], look: [-4.6, 2.9, -11], fov: 55}], scene: (c) => <World t={g(c)} focus={[-4, 0, -9]} />},
	// "It counts the days you have left" the mailman's number ticks down
	{at: 'a2', trans: 'zoom', cam: cam(MAIL_P, MAIL_YAW, -0.35, 2.6), scene: (c) => <World t={g(c)} focus={MAIL_P} area={6} crowdNums={false} />},
	// "When it hits zero, you die."
	{at: 'a2b', trans: 'flash', cam: [{pos: [0.3, 0.9, 3.4], look: [0, 0.6, 0], fov: 46}, {pos: [0.2, 0.85, 2.4], look: [0, 0.6, 0], fov: 46}], scene: () => <Graveyard />},
	// "Nobody has ever beaten it." crane up over all the zeros
	{at: 'a2b@6', fade: 0, cam: [{pos: [0, 2.2, 4], look: [0, 0.4, -4], fov: 50}, {pos: [0, 6.5, 8], look: [0, 0, -4.5], fov: 50}], scene: () => <Graveyard />},
	// "My dad's says twelve thousand."
	{at: 'a3', trans: 'whip', cam: cam(DAD_P, DAD_YAW, -0.35, 2.6), scene: (c) => <World t={g(c)} focus={DAD_P} area={6} crowdNums={false} />},
	// "My mom's says sixteen thousand."
	{at: 'a3@5', trans: 'whip', dir: -1, cam: cam(MOM_P, MOM_YAW, 0.35, 2.6), scene: (c) => <World t={g(c)} focus={MOM_P} area={6} crowdNums={false} />},
	// "Old Mr. Hale next door has three."
	{at: 'a4', trans: 'whip', cam: cam(Hx, HALE_YAW, 0.3, 2.9, 0.4, 1.2, 2.1, 50), scene: (c) => <World t={g(c)} focus={Hx} area={6} crowdNums={false} />},
	// "Mine has always said one."
	{at: 'a5', trans: 'whip', dir: -1, cam: cam(L, LEO_YAW, 0.35, 2.7, 0.4, 1.0, 2.2, 50), scene: (c) => <World t={g(c)} focus={L} area={6} crowdNums={false} />},
	// "Doctors couldn't explain it."
	{at: 'a6', trans: 'zoom', cam: [{pos: [0.7, 1.7, 3.0], look: [0.3, 1.4, -1], fov: 50}, {pos: [0.6, 1.7, 2.4], look: [0.3, 1.45, -1], fov: 50}], scene: (c) => <Clinic t={g(c)} />},
	// "Kids at school called me One Day Leo."
	{at: 'a6@4', trans: 'whip', cam: [{pos: [0, 1.75, 5.0], look: [0, 1.5, 0], fov: 52}, {pos: [0, 1.7, 4.3], look: [0, 1.55, 0], fov: 52}], scene: (c) => <School t={g(c)} />},
	// "My parents threw me a party"
	{at: 'a7', trans: 'zoom', cam: [{pos: [3.4, 2.6, 4.2], look: [7.0, 1.4, 0], fov: 50}, {pos: [4.0, 2.4, 3.4], look: [7.0, 1.5, 0], fov: 50}], scene: (c) => <World t={g(c)} focus={TABLE} area={6} crowdNums={false} />},
	// "every single day, just in case."
	{at: 'a7@6', fade: 0, cam: cam([7.0, 0, 0], -Math.PI / 2, 0.3, 2.8, 0.3, 1.6, 1.8), scene: (c) => <World t={g(c)} focus={TABLE} area={6} crowdNums={false} />},
	// "Every night I went to sleep scared."
	{at: 'a8', trans: 'flash', cam: [{pos: [1.6, 2.4, 0.8], look: [0.0, 0.8, -1.35], fov: 50}, {pos: [1.2, 2.2, 0.3], look: [0.0, 0.8, -1.35], fov: 50}], scene: (c) => <Bedroom t={g(c)} tod="night" mode="lying" />},
	// "Every morning, it still said one."
	{at: 'a8@7', trans: 'flash', cam: [{pos: [1.9, 1.6, 1.5], look: [-0.3, 1.3, -1.35], fov: 50}, {pos: [1.7, 1.6, 1.2], look: [-0.3, 1.35, -1.35], fov: 50}], scene: (c) => <Bedroom t={g(c)} tod="day" mode="sitting" />},
	// "I said goodbye to my family every single night."
	{at: 'a8b', trans: 'dissolve', cam: [{pos: [0.6, 1.75, 3.7], look: [0.5, 1.3, -0.6], fov: 56}, {pos: [0.6, 1.72, 3.3], look: [0.5, 1.32, -0.6], fov: 56}], scene: (c) => <Bedroom t={g(c)} tod="night" mode="bye" />},
	// "Until my thirteenth birthday."
	{at: 'a9', trans: 'zoom', cam: [{pos: [5.5, 1.5, 0.9], look: [TABLE[0], 1.05, 0], fov: 46}, {pos: [5.9, 1.4, 0.6], look: [TABLE[0], 1.05, 0], fov: 44}], scene: (c) => <World t={g(c)} focus={TABLE} area={5} crowdNums={false} />},
	// "I walked outside,"
	{at: 'a10', trans: 'whip', cam: [{pos: [5.4, 1.6, 2.6], look: [9.0, 1.8, 0], fov: 50}, {pos: [5.7, 1.6, 2.3], look: [8.6, 1.8, 0], fov: 50}], scene: (c) => <World t={g(c)} focus={L} area={7} crowdNums={false} />},
	// "and it hit"
	{at: 'a10@3', fade: 0, cam: cam(L, LEO_YAW, 0.3, 2.5, 0.4, 1.0, 2.2, 50), scene: (c) => <World t={g(c)} focus={L} area={6} crowdNums={false} />},
	// "ZERO." flash + shake
	{at: 'a10@6', trans: 'flash', shake: 0.02, cam: cam(L, LEO_YAW, 0.3, 1.8, 0.15, 1.95, 2.1, 46), scene: (c) => <World t={g(c)} focus={L} area={6} crowdNums={false} />},
	// "The whole street went quiet." high wide
	{at: 'a11', fade: 0, cam: [{pos: [-1, 8, 15], look: [5, 0.8, -1], fov: 52}, {pos: [-0.5, 10, 18], look: [5, 0.8, -1], fov: 52}], scene: (c) => <World t={g(c)} focus={[3, 0, 2]} area={14} />},
	// "A car stopped in the middle of the road."
	{at: 'a12', trans: 'whip', cam: [{pos: [1.6, 0.6, 5.5], look: [-1.7, 0.9, -6], fov: 50}, {pos: [1.5, 0.65, 4.8], look: [-1.7, 0.9, -4], fov: 50}], scene: (c) => <World t={g(c)} focus={[-1.5, 0, -3]} area={8} crowdNums={false} />},
	// "My mom dropped her coffee."
	{at: 'a12@9', trans: 'whip', dir: -1, cam: cam(MOM_P, MOM_YAW, -0.5, 2.9, 0.2, 1.5, 1.55, 50), scene: (c) => <World t={g(c)} focus={MOM_P} area={6} crowdNums={false} />},
	// "Mr. Hale just stared at me"
	{at: 'a13', trans: 'whip', cam: cam(Hx, HALE_YAW, -0.3, 2.6), scene: (c) => <World t={g(c)} focus={Hx} area={6} crowdNums={false} />},
	// "and whispered, it's never wrong." extreme close-up
	{at: 'a13@6', fade: 0, cam: cam(Hx, HALE_YAW, -0.2, 1.7, 0.15, 1.95, 2.15), scene: (c) => <World t={g(c)} focus={Hx} area={5} crowdNums={false} />},
	// "I sat on the porch all day, waiting"
	{at: 'a14', trans: 'dissolve', cam: [{pos: [4.8, 1.7, 3.4], look: [SI[0], 1.2, SI[2]], fov: 50}, {pos: [5.3, 1.6, 2.7], look: [SI[0], 1.25, SI[2]], fov: 50}], scene: (c) => <World t={g(c)} focus={SI} area={6} />},
	// "Mom held my hand."
	{at: 'a14b', fade: 0, cam: [{pos: [6.0, 1.3, 1.8], look: [SI[0], 0.95, 0.4], fov: 48}, {pos: [6.3, 1.25, 1.5], look: [SI[0], 0.95, 0.4], fov: 48}], scene: (c) => <World t={g(c)} focus={SI} area={5} />},
	// "Dad kept checking the clock."
	{at: 'a14b@4', trans: 'whip', cam: [{pos: [7.0, 2.0, -3.0], look: [9.5, 1.9, -1.0], fov: 46}, {pos: [7.3, 2.0, -2.8], look: [9.5, 1.95, -1.0], fov: 46}], scene: (c) => <World t={g(c)} focus={[9.3, 0, -0.8]} area={5} />},
	// "Nothing did." evening wide
	{at: 'a15', trans: 'dissolve', fade: 8, cam: [{pos: [2.6, 2.2, 7], look: [8, 1.2, 0], fov: 50}, {pos: [2.2, 2.6, 8], look: [8, 1.2, 0], fov: 50}], scene: (c) => <World t={g(c)} focus={SI} area={9} />},
	// "Then, at midnight, my number moved."
	{at: 'a16', trans: 'dissolve', fade: 8, cam: cam(SI, -Math.PI / 2, 0.5, 3.0, 0.5, 1.4, 1.65, 50, true), scene: (c) => <World t={g(c)} focus={SI} area={6} />},
	// "Not down. UP."
	{at: 'a17', trans: 'zoom', cam: cam(SI, -Math.PI / 2, 0.35, 1.9, 0.2, 1.75, 2.1, 46, true), scene: (c) => <World t={g(c)} focus={SI} area={5} />},
	// "One. Two. Three. And it kept going."
	{at: 'a18', fade: 0, cam: cam(SI, -Math.PI / 2, 0.3, 2.4, 0.4, 0.6, 1.9, 52, true), scene: (c) => <World t={g(c)} focus={SI} area={5} />},
	// "Ten. Fifty. A hundred. Faster and faster."
	{at: 'a18b', trans: 'flash', shake: 0.012, cam: cam(SI, -Math.PI / 2, 0.3, 1.7, 0.25, 1.75, 2.05, 48, true), scene: (c) => <World t={g(c)} focus={SI} area={5} />},
	// "And across the street," over Leo's shoulder at Hale's porch
	{at: 'a19', trans: 'whip', cam: [{pos: [9.0, 2.0, 1.1], look: [Hx[0], 1.9, Hx[2]], fov: 32}, {pos: [9.0, 2.0, 1.1], look: [Hx[0], 2.0, Hx[2]], fov: 26}], scene: (c) => <World t={g(c)} focus={[0, 0, 0]} area={12} />},
	// "Mr. Hale's number dropped to zero."
	{at: 'a19@4', trans: 'zoom', shake: 0.006, cam: cam(Hx, HALE_YAW, 0.3, 2.3, 0.3, 1.75, 2.05), scene: (c) => <World t={g(c)} focus={Hx} area={5} />},
	// "So whose days am I taking?" close on Leo, then pull back over the dark street
	{at: 'a20', trans: 'flash', cam: [...cam(SI, -Math.PI / 2, 0.3, 1.9, 0.1, 1.75, 2.0, 48, true).map((k, i) => ({...k, t: i * 0.35})), {pos: [1.0, 6.5, 9], look: [4, 0.8, 0], fov: 52}], scene: (c) => <World t={g(c)} focus={[3, 0, 1]} area={12} />},
];

// ---------------------------------------------------------------- captions: small white lead words + one BIG coloured key word
const RED = new Set(['zero', 'die', 'up', 'never', 'wrong', 'scared', 'midnight', 'taking']);
const STOP = new Set(['in', 'this', 'has', 'a', 'the', 'their', 'it', 'my', 'me', 'you', 'have', 'i', 'to', 'at', 'of', 'and', 'her', 'on', 'for', 'just', 'am', 'whose', 'so', 'not', 'every', 'went', 'mr', 'kept', 'until', 'then', 'nobody']);
const COLS = ['#ffe14d', '#5ee8ff', '#ff6be6', '#7dff6a'];
interface Chunk {
	t0: number;
	lead: string;
	key: string;
	col: string;
}
const CHUNKS: Chunk[] = (() => {
	const out: Chunk[] = [];
	let ci = 0;
	for (const l of TT.lines) {
		let cur: typeof l.words = [];
		const flush = () => {
			if (!cur.length) return;
			const keyW = cur[cur.length - 1];
			const bare = keyW.text.replace(/[^a-zA-Z0-9']/g, '');
			const red = RED.has(bare.toLowerCase());
			out.push({t0: cur[0].start, lead: cur.slice(0, -1).map((w) => w.text.replace(/[.,]/g, '')).join(' ').toLowerCase(), key: bare.toUpperCase(), col: red ? '#ff4a3a' : COLS[ci++ % COLS.length]});
			cur = [];
		};
		for (const w of l.words) {
			cur.push(w);
			const bare = w.text.replace(/[^a-zA-Z0-9']/g, '').toLowerCase();
			if (/[.,?!]$/.test(w.text) || cur.length >= 4 || (cur.length >= 2 && !STOP.has(bare))) flush();
		}
		flush();
	}
	return out;
})();
const Captions: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = frame / FPS;
	let i = -1;
	CHUNKS.forEach((c, j) => {
		if (t >= c.t0 - 0.04) i = j;
	});
	if (i < 0 || t > TT.duration + 0.3) return null;
	const {lead, key, col, t0} = CHUNKS[i];
	const age = t - t0 + 0.04;
	const pop = age < 0.1 ? lerp(0.55, 1.12, age / 0.1) : age < 0.2 ? lerp(1.12, 1, (age - 0.1) / 0.1) : 1;
	const base: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, textAlign: 'center', lineHeight: 1.0, WebkitTextStroke: `${0.012 * width}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 6px 0 rgba(42,38,34,0.6)`};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.68, left: 30, right: 30, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				{lead && <div style={{...base, fontSize: 0.066 * width, color: '#ffffff', opacity: Math.min(1, age / 0.06)}}>{lead}</div>}
				<div style={{...base, fontSize: (key.length > 8 ? 0.1 : 0.118) * width, color: col, transform: `scale(${pop})`, marginTop: 6}}>{key}</div>
			</div>
		</AbsoluteFill>
	);
};

export const InkStory: React.FC = () => (
	<InkFrame>
		<AbsoluteFill style={{backgroundColor: '#e9eef0'}}>
			<ShotStack shots={shots} tl={tl} real />
			<Captions />
			<Audio src={staticFile('inkstory/mix.wav')} />
		</AbsoluteFill>
	</InkFrame>
);
