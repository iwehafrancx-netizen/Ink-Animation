/**
 * Blocky avatars v2 (closer to the popular block-avatar look, our own designs), drawn in the ink style:
 * rounded-cylinder heads with a curved face sticker, sculpted hair (fringe strands, long hair, bun, curls),
 * hoodies with a real hood + strings, cuffs, visible hands, sneakers with white soles.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ICyl, ILathe, Ink, IRBox, ISphere, ITorus, ITube, V3} from '../../engine/ink/Ink';
import {Decal, Face, faceTex, NumberTag} from './InkStory';
import {tex} from '../../engine/real/tex';
import {INK} from '../../engine/ink/Ink';

export interface AvLook {
	skin: string;
	top: string;
	topStyle: 'hoodie' | 'tee' | 'shirt' | 'cardigan' | 'jacket' | 'coat';
	inner?: string;
	pants: string;
	jeans?: boolean;
	shoes: string;
	sole?: string;
	hair: 'fluffy' | 'long' | 'bun' | 'curly' | 'short' | 'bald' | 'cap' | 'ponytail';
	hairCol: string;
	hatCol?: string;
	glasses?: boolean;
	mustache?: boolean;
	blush?: boolean;
	/** face set id: picture faces (see numbers/faces.json); without it the drawn faces are used */
	fs?: string;
}
export type AvArms = 'down' | 'face' | 'hands' | 'up' | 'point' | 'scratch' | 'wave' | 'mug' | 'hold' | 'hip';
export interface AvatarP {
	look: AvLook;
	pos: V3;
	yaw?: number;
	walk?: number;
	walkAmp?: number;
	face?: Face | string;
	headYaw?: number;
	headPitch?: number;
	arms?: AvArms;
	sit?: boolean;
	lying?: boolean;
	t: number;
	num?: string;
	numCol?: string;
	numGlow?: number;
	numScale?: number;
	seed?: number;
	partyHat?: string;
	/** mouth moves (swap between the two talking faces) */
	talking?: boolean;
	/** 0..1 falls over backwards (1 = lying on the back) */
	fall?: number;
	/** overall size (kids ~0.75) */
	size?: number;
	children?: React.ReactNode;
}

const HR = 0.25; // head radius
const HH = 0.48; // head height
export const AV_HEAD_Y = 1.72;
const NP = {paint: false};

const headPts = (() => {
	const c = 0.08;
	const pts: [number, number][] = [[0.0001, -HH / 2]];
	for (let i = 0; i <= 8; i++) {
		const a = (i / 8) * (Math.PI / 2);
		pts.push([HR - c + c * Math.sin(a), -HH / 2 + c - c * Math.cos(a)]);
	}
	for (let i = 0; i <= 8; i++) {
		const a = (i / 8) * (Math.PI / 2);
		pts.push([HR - c + c * Math.cos(a), HH / 2 - c + c * Math.sin(a)]);
	}
	pts.push([0.0001, HH / 2]);
	return pts;
})();
/** the face sticker wraps around the front of the round head */
const faceGeo = new THREE.CylinderGeometry(HR + 0.003, HR + 0.003, 0.4, 24, 1, true, -0.95, 1.9);
const FaceSticker: React.FC<{face: Face; mustache?: boolean}> = ({face, mustache}) => (
	<mesh geometry={faceGeo} position={[0, -0.005, 0]}>
		<meshLambertMaterial map={faceTex(face, mustache)} transparent side={THREE.FrontSide} polygonOffset polygonOffsetFactor={-2} />
	</mesh>
);
/** picture faces: preloaded textures (see FaceBank) */
export const FACE_TEX = new Map<string, THREE.Texture>();
export const FACE_SETS: {sets: Record<string, Record<string, string>>; files: Record<string, {slug: string; aspect: number}>} = {sets: {}, files: {}};
const picGeo = new Map<number, THREE.BufferGeometry>();
const PicFace: React.FC<{name: string}> = ({name}) => {
	const t = FACE_TEX.get(name);
	const info = FACE_SETS.files[name];
	if (!t || !info) return null;
	const a = info.aspect;
	if (!picGeo.has(a)) picGeo.set(a, new THREE.CylinderGeometry(HR + 0.003, HR + 0.003, 0.4 * a, 24, 1, true, -0.8, 1.6));
	return (
		<mesh geometry={picGeo.get(a)} position={[0, 0.005 + (a - 1) * 0.05, 0]}>
			<meshLambertMaterial map={t} transparent alphaTest={0.02} polygonOffset polygonOffsetFactor={-2} />
		</mesh>
	);
};
const blushTex = () =>
	tex('av-blush', 256, 128, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.fillStyle = 'rgba(240,120,130,0.45)';
		for (const x of [50, 206]) {
			c.beginPath();
			c.ellipse(x, H / 2, 26, 12, 0, 0, Math.PI * 2);
			c.fill();
		}
	});
const blushGeo = new THREE.CylinderGeometry(HR + 0.004, HR + 0.004, 0.1, 24, 1, true, -0.95, 1.9);

/** a hair strand: a cone, wide at the root, pointing along (dx,dy,dz) from p */
const Strand: React.FC<{p: V3; dir: V3; len: number; w: number; c: string}> = ({p, dir, len, w, c}) => {
	const d = new THREE.Vector3(...dir).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
	const e = new THREE.Euler().setFromQuaternion(q);
	return (
		<group position={p} rotation={[e.x, e.y, e.z]}>
			<ICyl p={[0, -len / 2, 0]} rt={w} rb={0.002} h={len} seg={10} c={c} edges={false} ol={0.3} {...NP} />
		</group>
	);
};

/** hair shell that hugs the round head: covers the top, comes down to a hairline (high in front, low at the back) */
const shellCache = new Map<string, THREE.BufferGeometry>();
const hairShell = (yf: number, yb: number, off = 0.022) => {
	const key = `${yf}|${yb}|${off}`;
	if (shellCache.has(key)) return shellCache.get(key)!;
	const c = 0.08 + off;
	const R = HR + off;
	const top = HH / 2 + off;
	const NT = 48;
	const NU = 16;
	const pos: number[] = [];
	const idx: number[] = [];
	for (let i = 0; i <= NT; i++) {
		const th = (i / NT) * Math.PI * 2;
		const w = Math.pow(Math.max(0, Math.cos(th)), 1.4);
		const y0 = yb + (yf - yb) * w;
		// profile: up the side from y0 to the corner, round the corner, across the top to the centre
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
	shellCache.set(key, g);
	return g;
};
const Shell: React.FC<{yf: number; yb: number; c: string; off?: number}> = ({yf, yb, c, off}) => <Ink geo={hairShell(yf, yb, off)} c={c} paint={false} edges={false} ol={0.3} double />;

const Hair: React.FC<{L: AvLook}> = ({L}) => {
	const c = L.hairCol;
	const cap = <Shell yf={0.135} yb={-0.17} c={c} />;
	switch (L.hair) {
		case 'fluffy':
			return (
				<group>
					<Shell yf={0.135} yb={-0.2} c={c} />
					<Shell yf={0.2} yb={-0.12} c={c} off={0.05} />
					{[-0.19, -0.125, -0.06, 0.005, 0.07, 0.135, 0.2].map((x, i) => (
						<Strand key={i} p={[x, 0.17, 0.235]} dir={[x * 0.8 + (i % 2 ? 0.1 : -0.04), -1, 0.4]} len={0.06 + (i % 3) * 0.02} w={0.042} c={c} />
					))}
					{[-1, 1].map((sd) => (
						<Strand key={sd} p={[sd * 0.24, 0.08, 0.06]} dir={[sd * 0.15, -1, 0.05]} len={0.2} w={0.06} c={c} />
					))}
					{[-0.12, 0.0, 0.12].map((x, i) => (
						<Strand key={'t' + i} p={[x, 0.24, -0.02 - i * 0.02]} dir={[x * 1.6, 0.8, -0.8]} len={0.16} w={0.07} c={c} />
					))}
					{[-0.15, 0, 0.15].map((x, i) => (
						<Strand key={'b' + i} p={[x, -0.06, -0.2]} dir={[x, -1, -0.35]} len={0.16} w={0.07} c={c} />
					))}
				</group>
			);
		case 'short':
			return (
				<group>
					<Shell yf={0.14} yb={-0.08} c={c} />
					{[-0.12, 0, 0.12].map((x, i) => (
						<Strand key={i} p={[x, 0.17, 0.23]} dir={[0.5, -0.6, 0.5]} len={0.08} w={0.05} c={c} />
					))}
				</group>
			);
		case 'long':
		case 'ponytail':
			return (
				<group>
					{cap}
					<ISphere p={[-0.05, 0.17, 0.2]} r={[0, 0, 0.3]} sc={[1.5, 0.42, 0.45]} rad={0.15} c={c} {...NP} />
					{L.hair === 'long' ? (
						<>
							<IRBox p={[0, -0.2, -0.17]} s={[0.54, 0.66, 0.16]} rad={0.07} c={c} {...NP} />
							{[-1, 1].map((sd) => (
								<IRBox key={sd} p={[sd * 0.255, -0.12, -0.03]} s={[0.08, 0.5, 0.28]} rad={0.035} c={c} {...NP} />
							))}
							{[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
								<Strand key={i} p={[x, -0.5, -0.17]} dir={[x * 0.4, -1, -0.1]} len={0.12} w={0.07} c={c} />
							))}
						</>
					) : (
						<>
							<ISphere p={[0, 0.08, -0.25]} rad={0.07} c={L.hatCol ?? '#e05a7a'} {...NP} />
							<ITube pts={[[0, 0.08, -0.28], [0, -0.05, -0.38], [0, -0.3, -0.36], [0, -0.48, -0.3]]} rad={0.07} c={c} {...NP} />
						</>
					)}
				</group>
			);
		case 'bun':
			return (
				<group>
					{cap}
					<ISphere p={[0, 0.3, -0.12]} rad={0.12} c={c} {...NP} />
					<ISphere p={[0.05, 0.17, 0.2]} r={[0, 0, -0.3]} sc={[1.4, 0.4, 0.45]} rad={0.14} c={c} {...NP} />
				</group>
			);
		case 'curly':
			return (
				<group>
					<Shell yf={0.13} yb={-0.12} c={c} />
					{Array.from({length: 14}, (_, i) => {
						const a = (i / 14) * Math.PI * 2;
						const ring = i % 2;
						const y = ring ? 0.22 : 0.1;
						const r = ring ? 0.17 : 0.25;
						if (Math.cos(a) > 0.75 && !ring) return null; // keep the forehead free
						return <ISphere key={i} p={[Math.sin(a) * r, y, Math.cos(a) * r - 0.03]} rad={0.09} c={c} {...NP} />;
					})}
					<ISphere p={[0, 0.3, -0.03]} rad={0.1} c={c} {...NP} />
				</group>
			);
		case 'bald':
			return (
				<group>
					{[-1, 1].map((sd) => (
						<ISphere key={sd} p={[sd * 0.235, 0.0, -0.06]} sc={[0.35, 0.6, 1]} rad={0.12} c={c} {...NP} />
					))}
					<ISphere p={[0, -0.02, -0.21]} sc={[1.6, 0.6, 0.4]} rad={0.13} c={c} {...NP} />
				</group>
			);
		case 'cap':
			return (
				<group>
					<ISphere p={[0, 0.0, -0.08]} sc={[1.02, 0.9, 0.8]} rad={0.26} c={c} {...NP} />
					<ILathe p={[0, 0.07, 0]} pts={[[0.0001, 0.2], [0.14, 0.18], [0.24, 0.1], [0.275, 0.0], [0.275, -0.01]]} c={L.hatCol ?? '#d24a3a'} {...NP} />
					<ISphere p={[0, 0.07, 0.29]} sc={[1.05, 0.12, 0.85]} rad={0.17} c={L.hatCol ?? '#d24a3a'} {...NP} />
				</group>
			);
	}
	return null;
};

const shirtDetail = (style: AvLook['topStyle'], inner: string) =>
	tex(`av-top-${style}-${inner}`, 256, 256, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.strokeStyle = INK;
		c.lineWidth = 5;
		c.lineCap = 'round';
		if (style === 'hoodie') {
			c.strokeRect(62, 168, 132, 64); // kangaroo pocket
			c.beginPath();
			c.moveTo(62, 168);
			c.lineTo(62, 232);
			c.stroke();
		}
		if (style === 'shirt') {
			c.beginPath();
			c.moveTo(128, 30);
			c.lineTo(128, H);
			c.stroke();
			c.fillStyle = INK;
			for (let y = 60; y < H; y += 46) {
				c.beginPath();
				c.arc(140, y, 6, 0, Math.PI * 2);
				c.fill();
			}
			c.fillStyle = '#ffffff';
			c.beginPath();
			c.moveTo(80, 0);
			c.lineTo(128, 40);
			c.lineTo(176, 0);
			c.closePath();
			c.fill();
			c.stroke();
		}
		if (style === 'cardigan' || style === 'jacket' || style === 'coat') {
			c.fillStyle = inner;
			c.beginPath();
			c.moveTo(92, 0);
			c.lineTo(128, 90);
			c.lineTo(164, 0);
			c.closePath();
			c.fill();
			c.fillRect(106, 0, 44, H);
			c.beginPath();
			c.moveTo(106, 60);
			c.lineTo(106, H);
			c.moveTo(150, 60);
			c.lineTo(150, H);
			c.stroke();
			if (style === 'cardigan') {
				c.fillStyle = INK;
				for (let y = 110; y < H; y += 40) {
					c.beginPath();
					c.arc(96, y, 6, 0, Math.PI * 2);
					c.fill();
				}
			}
			if (style === 'jacket') {
				c.strokeRect(30, 150, 50, 10);
				c.strokeRect(176, 150, 50, 10);
			}
		}
		if (style === 'tee') {
			c.beginPath();
			c.arc(128, 0, 46, 0.1 * Math.PI, 0.9 * Math.PI);
			c.stroke();
		}
		// soft fold lines
		c.strokeStyle = 'rgba(42,38,34,0.35)';
		c.lineWidth = 3;
		c.beginPath();
		c.moveTo(40, 120);
		c.quadraticCurveTo(54, 140, 46, 160);
		c.moveTo(216, 110);
		c.quadraticCurveTo(204, 132, 212, 150);
		c.stroke();
	});
const jeansTex = () =>
	tex('av-jeans', 128, 256, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.strokeStyle = 'rgba(255,255,255,0.35)';
		c.lineWidth = 3;
		c.setLineDash([8, 6]);
		c.beginPath();
		c.moveTo(18, 0);
		c.lineTo(18, H);
		c.stroke();
		c.setLineDash([]);
		c.strokeStyle = 'rgba(42,38,34,0.35)';
		c.beginPath();
		c.moveTo(80, 90);
		c.quadraticCurveTo(96, 100, 84, 116);
		c.stroke();
	});

export const Avatar: React.FC<AvatarP> = (p) => {
	const L = p.look;
	const amp = p.walkAmp ?? 0;
	const sw = Math.sin(p.walk ?? 0) * 0.7 * amp;
	const bob = Math.abs(Math.cos(p.walk ?? 0)) * 0.035 * amp + Math.sin(p.t * 2.1 + (p.seed ?? 0)) * 0.004;
	const blink = (p.t + (p.seed ?? 0) * 1.7) % 3.4 < 0.11;
	let fc = String(p.face ?? 'neutral');
	const set = L.fs ? FACE_SETS.sets[L.fs] : undefined;
	if (set && fc === 'laugh' && Math.floor(p.t / 0.16) % 2) fc = 'laugh2';
	if (set && p.talking && fc === 'whisper' && Math.floor(p.t / 0.13) % 2) fc = 'whisper2';
	const pic = set ? set[fc] ?? set.neutral : undefined;
	const face = (blink && (fc === 'neutral' || fc === 'smile' || fc === 'worried') ? 'blink' : fc) as Face;
	let la: V3 = [sw, 0, -0.04];
	let ra: V3 = [-sw, 0, 0.04];
	const A = p.arms ?? 'down';
	if (A === 'face') [la, ra] = [[-2.5, 0, 0.4], [-2.5, 0, -0.4]];
	if (A === 'hands') [la, ra] = [[-1.25, 0, 0.3], [-1.25, 0, -0.3]];
	if (A === 'up') [la, ra] = [[-2.9, 0, -0.3], [-2.9, 0, 0.3]];
	if (A === 'point') ra = [-1.5, 0.15, 0.08];
	if (A === 'scratch') la = [-2.75, 0, 0.55];
	if (A === 'wave') ra = [-2.7, 0, 0.35 + Math.sin(p.t * 9) * 0.3];
	if (A === 'mug') ra = [-1.15, 0, -0.1];
	if (A === 'hold') la = [-0.9, 0, 0.1];
	if (A === 'hip') [la, ra] = [[0.15, 0, -0.5], [0.15, 0, 0.5]];
	const sitDrop = p.sit ? -0.54 : 0;
	const long = L.topStyle !== 'tee';
	const body = (
		<group position={[0, sitDrop, 0]}>
			{/* legs */}
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.18, 0.72, 0]} rotation={[p.sit ? -Math.PI / 2 : sd * sw, 0, 0]}>
					<IRBox p={[0, -0.29, 0]} s={[0.34, 0.6, 0.34]} rad={0.04} c={L.pants} {...NP} />
					{L.jeans && <Decal p={[0, -0.29, 0.172]} s={[0.34, 0.6]} t={jeansTex()} />}
					{L.jeans && <IRBox p={[0, -0.56, 0]} s={[0.36, 0.07, 0.36]} rad={0.03} c={L.pants} {...NP} />}
					<IRBox p={[0, -0.64, 0.035]} s={[0.36, 0.13, 0.44]} rad={0.055} c={L.shoes} {...NP} />
					<IRBox p={[0, -0.7, 0.035]} s={[0.37, 0.04, 0.45]} rad={0.015} c={L.sole ?? '#f4f2ec'} {...NP} />
				</group>
			))}
			{/* torso */}
			<IRBox p={[0, 1.08, 0]} s={[0.72, 0.72, 0.36]} rad={0.06} c={L.top} {...NP} />
			<IRBox p={[0, 0.76, 0]} s={[0.73, 0.1, 0.37]} rad={0.04} c={L.topStyle === 'hoodie' ? L.top : L.pants} {...NP} />
			<Decal p={[0, 1.08, 0.182]} s={[0.72, 0.72]} t={shirtDetail(L.topStyle, L.inner ?? '#f4f2ec')} />
			{L.topStyle === 'hoodie' && (
				<>
					<IRBox p={[0, 1.47, -0.15]} r={[0.35, 0, 0]} s={[0.5, 0.2, 0.2]} rad={0.08} c={L.top} {...NP} />
					{[-1, 1].map((sd) => (
						<ITube key={sd} pts={[[sd * 0.07, 1.43, 0.19], [sd * 0.075, 1.32, 0.19], [sd * 0.08, 1.22, 0.195]]} rad={0.011} c="#f4f2ec" {...NP} />
					))}
				</>
			)}
			{L.topStyle === 'coat' && <IRBox p={[0, 0.62, 0]} s={[0.74, 0.26, 0.38]} rad={0.04} c={L.top} {...NP} />}
			{/* neck */}
			<ICyl p={[0, 1.47, 0]} rt={0.1} h={0.08} c={L.skin} edges={false} {...NP} />
			{/* arms */}
			{[
				[-1, la],
				[1, ra],
			].map(([sd, rot]) => (
				<group key={sd as number} position={[(sd as number) * 0.545, 1.36, 0]} rotation={rot as V3}>
					{long ? (
						<>
							<IRBox p={[0, -0.24, 0]} s={[0.33, 0.56, 0.33]} rad={0.05} c={L.top} {...NP} />
							<IRBox p={[0, -0.5, 0]} s={[0.345, 0.07, 0.345]} rad={0.03} c={L.top} {...NP} />
						</>
					) : (
						<>
							<IRBox p={[0, -0.1, 0]} s={[0.345, 0.26, 0.345]} rad={0.05} c={L.top} {...NP} />
							<IRBox p={[0, -0.36, 0]} s={[0.3, 0.34, 0.3]} rad={0.05} c={L.skin} {...NP} />
						</>
					)}
					<IRBox p={[0, -0.6, 0]} s={[0.29, 0.17, 0.29]} rad={0.08} c={L.skin} {...NP} />
				</group>
			))}
			{/* head */}
			<group position={[0, AV_HEAD_Y, 0]} rotation={[p.headPitch ?? 0, p.headYaw ?? 0, 0]}>
				<ILathe pts={headPts} seg={40} c={L.skin} {...NP} />
				{pic ? <PicFace name={pic} /> : <FaceSticker face={face} mustache={L.mustache} />}
				{!pic && L.blush && face !== 'shock' && (
					<mesh geometry={blushGeo} position={[0, -0.06, 0]}>
						<meshLambertMaterial map={blushTex()} transparent polygonOffset polygonOffsetFactor={-1} />
					</mesh>
				)}
				{!pic && L.glasses && (
					<group position={[0, 0.025, 0]}>
						{[-1, 1].map((sd) => (
							<ITorus key={sd} p={[sd * 0.066, 0, 0.268]} r={[0, sd * 0.27, 0]} R={0.047} t={0.0055} c="#3a3330" ol={0} {...NP} />
						))}
						<ICyl p={[0, 0.01, 0.272]} r={[0, 0, Math.PI / 2]} rt={0.005} h={0.04} c="#3a3330" edges={false} ol={0} {...NP} />
					</group>
				)}
				<Hair L={L} />
				{p.partyHat && <ICyl p={[0.05, 0.38, 0]} r={[0, 0, -0.15]} rt={0.001} rb={0.13} h={0.34} c={p.partyHat} {...NP} />}
			</group>
			{p.children}
		</group>
	);
	return (
		<group position={[p.pos[0], p.pos[1] + bob, p.pos[2]]} rotation={[0, p.yaw ?? 0, 0]}>
			<group scale={p.size ?? 1}>
				{p.lying ? (
					<group position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
						{body}
					</group>
				) : p.fall ? (
					<group position={[0, 0.17 * p.fall, 0]} rotation={[(-Math.PI / 2) * p.fall, 0, 0]}>
						{body}
					</group>
				) : (
					body
				)}
			</group>
			{p.num && <NumberTag text={p.num} col={p.numCol ?? '#ffffff'} p={p.lying || (p.fall ?? 0) > 0.5 ? [0, 0.85, -AV_HEAD_Y] : [0, (AV_HEAD_Y + 0.62 + sitDrop) * (p.size ?? 1), 0]} glow={p.numGlow} scale={p.numScale} />}
		</group>
	);
};
void useMemo;
void Ink;

// ---------------------------------------------------------------- the cast, redesigned
export const AV = {
	leo: {skin: '#f6d3b3', top: '#3fa070', topStyle: 'hoodie', pants: '#3d5a8a', jeans: true, shoes: '#2e2a28', sole: '#f4f2ec', hair: 'fluffy', hairCol: '#3a2618'} as AvLook,
	mom: {skin: '#f6d3b3', top: '#e8789e', topStyle: 'cardigan', inner: '#fbf3e6', pants: '#3f4450', shoes: '#7a4a30', sole: '#5a3a24', hair: 'long', hairCol: '#7a4428', blush: true} as AvLook,
	dad: {skin: '#f6d3b3', top: '#5a86c6', topStyle: 'shirt', pants: '#8a7a5e', shoes: '#4a3020', sole: '#2e2a28', hair: 'short', hairCol: '#3a2818', glasses: true} as AvLook,
	hale: {skin: '#eec9a3', top: '#9a7f5a', topStyle: 'cardigan', inner: '#e8e2d2', pants: '#5e5850', shoes: '#3a2a20', sole: '#2e2a28', hair: 'bald', hairCol: '#e6e6e6', mustache: true, glasses: true} as AvLook,
	girl: {skin: '#c99468', top: '#8e6ad0', topStyle: 'jacket', inner: '#f4f2ec', pants: '#2e2e3a', shoes: '#f4f2ec', sole: '#d24a3a', hair: 'curly', hairCol: '#1e1612', blush: true} as AvLook,
	boy: {skin: '#8f5e3e', top: '#f4f2ec', topStyle: 'tee', pants: '#3d5a8a', jeans: true, shoes: '#d24a3a', sole: '#f4f2ec', hair: 'cap', hairCol: '#1a1a1a', hatCol: '#d24a3a'} as AvLook,
	pony: {skin: '#f6d3b3', top: '#f2b844', topStyle: 'hoodie', pants: '#2e2e2e', shoes: '#f4f2ec', sole: '#f4f2ec', hair: 'ponytail', hairCol: '#e0b050', hatCol: '#e05a7a', blush: true} as AvLook,
	doc: {skin: '#c99468', top: '#f7f7f4', topStyle: 'coat', inner: '#7aa6d0', pants: '#4a5566', shoes: '#2a2a2a', sole: '#2e2a28', hair: 'short', hairCol: '#1a1a1a', glasses: true} as AvLook,
};
