/**
 * Props for "Never bet against the quiet guy" (Dec 2026): playing cards (drawn on canvas: rank + suit shapes),
 * cash bundles, chips, a briefcase, the card room (closed room with a hanging lamp over a round poker table, a bar).
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {signTex} from '../gcf/Props';

const PI = Math.PI;
export const CARD_W = 0.24;
export const CARD_H = 0.34;
export type Suit = 'S' | 'H' | 'D' | 'C';
export interface CardId {
	r: string;
	s: Suit;
}
export const cid = (x: string): CardId => ({r: x.slice(0, -1), s: x.slice(-1) as Suit});

const suitPath = (c: CanvasRenderingContext2D, s: Suit, x: number, y: number, z: number) => {
	c.beginPath();
	if (s === 'D') {
		c.moveTo(x, y - z);
		c.lineTo(x + z * 0.72, y);
		c.lineTo(x, y + z);
		c.lineTo(x - z * 0.72, y);
		c.closePath();
		c.fill();
		return;
	}
	if (s === 'H') {
		c.arc(x - z * 0.42, y - z * 0.25, z * 0.47, PI, 0);
		c.arc(x + z * 0.42, y - z * 0.25, z * 0.47, PI, 0);
		c.lineTo(x, y + z * 0.9);
		c.closePath();
		c.fill();
		return;
	}
	if (s === 'S') {
		c.moveTo(x, y - z * 0.95);
		c.bezierCurveTo(x + z * 0.35, y - z * 0.5, x + z * 0.95, y - z * 0.15, x + z * 0.85, y + z * 0.25);
		c.bezierCurveTo(x + z * 0.75, y + z * 0.6, x + z * 0.25, y + z * 0.6, x + z * 0.08, y + z * 0.35);
		c.lineTo(x - z * 0.08, y + z * 0.35);
		c.bezierCurveTo(x - z * 0.25, y + z * 0.6, x - z * 0.75, y + z * 0.6, x - z * 0.85, y + z * 0.25);
		c.bezierCurveTo(x - z * 0.95, y - z * 0.15, x - z * 0.35, y - z * 0.5, x, y - z * 0.95);
		c.fill();
	} else {
		for (const [dx, dy] of [[0, -0.45], [-0.47, 0.1], [0.47, 0.1]]) {
			c.beginPath();
			c.arc(x + dx * z, y + dy * z, z * 0.36, 0, 2 * PI);
			c.fill();
		}
		c.fillRect(x - z * 0.15, y - z * 0.1, z * 0.3, z * 0.4);
	}
	// stem
	c.beginPath();
	c.moveTo(x, y + z * 0.2);
	c.lineTo(x + z * 0.32, y + z * 0.95);
	c.lineTo(x - z * 0.32, y + z * 0.95);
	c.closePath();
	c.fill();
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
	c.beginPath();
	c.moveTo(x + r, y);
	c.arcTo(x + w, y, x + w, y + h, r);
	c.arcTo(x + w, y + h, x, y + h, r);
	c.arcTo(x, y + h, x, y, r);
	c.arcTo(x, y, x + w, y, r);
	c.closePath();
};
const faceTex = (id: CardId) =>
	ctex(`card${id.r}${id.s}`, 256, 362, (c, W, H) => {
		c.fillStyle = '#1b1b1b';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#fbfaf4';
		rr(c, 4, 4, W - 8, H - 8, 22);
		c.fill();
		const col = id.s === 'H' || id.s === 'D' ? '#d01c28' : '#151515';
		c.fillStyle = col;
		c.font = `900 ${id.r.length > 1 ? 72 : 88}px Montserrat, Arial, sans-serif`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText(id.r, 52, 58);
		suitPath(c, id.s, 52, 128, 30);
		// big suit in the middle (+ the face cards get a gold frame)
		if (['K', 'Q', 'J'].includes(id.r)) {
			c.strokeStyle = '#d8a828';
			c.lineWidth = 8;
			rr(c, 70, 70, W - 120, H - 130, 12);
			c.stroke();
			c.fillStyle = col;
			c.font = `900 120px Montserrat, Arial, sans-serif`;
			c.fillText(id.r, W / 2 + 22, H / 2 - 10);
			suitPath(c, id.s, W / 2 + 22, H / 2 + 92, 34);
		} else suitPath(c, id.s, W / 2 + 14, H / 2 + 18, id.r === 'A' ? 82 : 60);
		c.save();
		c.translate(W - 46, H - 52);
		c.rotate(PI);
		c.font = `900 60px Montserrat, Arial, sans-serif`;
		c.fillText(id.r, 0, 0);
		c.restore();
	});
const backTex = () =>
	ctex('cardback', 256, 362, (c, W, H) => {
		c.fillStyle = '#fbfaf4';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#b81d2a';
		rr(c, 16, 16, W - 32, H - 32, 14);
		c.fill();
		c.strokeStyle = 'rgba(255,255,255,0.55)';
		c.lineWidth = 5;
		for (let i = -12; i < 20; i++) {
			c.beginPath();
			c.moveTo(16 + i * 26, 16);
			c.lineTo(16 + i * 26 + 330, 346);
			c.stroke();
			c.beginPath();
			c.moveTo(16 + i * 26, 346);
			c.lineTo(16 + i * 26 + 330, 16);
			c.stroke();
		}
		c.fillStyle = '#fbfaf4';
		c.beginPath();
		c.arc(W / 2, H / 2, 42, 0, 2 * PI);
		c.fill();
		c.fillStyle = '#b81d2a';
		suitPath(c, 'S', W / 2, H / 2 + 2, 26);
	});
const faceMat = (id: CardId) => mat(`cf${id.r}${id.s}`, () => new THREE.MeshStandardMaterial({map: faceTex(id), roughness: 0.45}));
const backMat = () => mat('cb', () => new THREE.MeshStandardMaterial({map: backTex(), roughness: 0.45}));
const planeG = new THREE.PlaneGeometry(CARD_W, CARD_H);
/** a card lying flat in XZ, face on +y, the top of the face pointing to -z */
export const Card: React.FC<{id: CardId; p?: V3; r?: V3; s?: number}> = ({id, p = [0, 0, 0], r, s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<mesh geometry={planeG} material={faceMat(id)} position={[0, 0.0022, 0]} rotation={[-PI / 2, 0, 0]} castShadow receiveShadow />
		<mesh geometry={planeG} material={backMat()} position={[0, -0.0022, 0]} rotation={[PI / 2, 0, 0]} castShadow receiveShadow />
		<mesh material={std('#f4f2ea', 0.5)}>
			<boxGeometry args={[CARD_W * 0.995, 0.004, CARD_H * 0.995]} />
		</mesh>
	</group>
);
/** a hand of cards fanned, standing up (faces +z, tops +y), pivot at the bottom centre; cards[last] is in front */
export const Fan: React.FC<{cards: CardId[]; spread?: number; p?: V3; r?: V3; s?: number}> = ({cards, spread = 1, p, r, s = 1}) => {
	const n = cards.length;
	return (
		<group position={p} rotation={r} scale={s}>
			{cards.map((c, i) => {
				const a = ((n - 1) / 2 - i) * 0.24 * spread;
				return (
					<group key={i} rotation={[0, 0, a]} position={[(i - (n - 1) / 2) * 0.012 * spread, 0, i * 0.005]}>
						<Card id={c} p={[0, CARD_H * 0.42, 0]} r={[PI / 2, 0, 0]} />
					</group>
				);
			})}
		</group>
	);
};
// ---------------------------------------------------------------- money
export const BUNDLE: V3 = [0.3, 0.07, 0.14];
const billTex = () =>
	ctex('bill100', 512, 240, (c, W, H) => {
		c.fillStyle = '#9fcf9a';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = '#3e7a45';
		c.lineWidth = 10;
		c.strokeRect(10, 10, W - 20, H - 20);
		c.fillStyle = '#cfe8c8';
		c.beginPath();
		c.ellipse(W / 2, H / 2, 70, 88, 0, 0, 2 * PI);
		c.fill();
		c.fillStyle = '#2f6a38';
		c.font = '900 92px Montserrat, Arial, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('$', W / 2, H / 2 + 4);
		c.font = '900 58px Montserrat, Arial, sans-serif';
		c.fillText('100', 78, 52);
		c.fillText('100', W - 78, H - 52);
	});
const billMat = () => mat('bill', () => new THREE.MeshStandardMaterial({map: billTex(), roughness: 0.7, side: THREE.DoubleSide}));
/** a bundle of $100 bills with a paper band (long axis x) */
export const Bundle: React.FC<{p: V3; yaw?: number; s?: number}> = ({p, yaw = 0, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<B p={[0, 0, 0]} s={BUNDLE} m={std('#7fb67c', 0.8)} round={0.008} />
		<mesh position={[0, BUNDLE[1] / 2 + 0.0015, 0]} rotation={[-PI / 2, 0, 0]} material={billMat()}>
			<planeGeometry args={[BUNDLE[0] * 0.97, BUNDLE[2] * 0.95]} />
		</mesh>
		<B p={[0, 0, 0]} s={[0.07, BUNDLE[1] + 0.006, BUNDLE[2] + 0.006]} m={std('#f3eedd', 0.6)} round={0.003} noShadow />
	</group>
);
const billG = new THREE.PlaneGeometry(0.26, 0.12);
export const Bill: React.FC<{p: V3; r: V3}> = ({p, r}) => <mesh geometry={billG} material={billMat()} position={p} rotation={r} castShadow />;
export const Chips: React.FC<{p: V3; n: number; col: string}> = ({p, n, col}) => (
	<group position={p}>
		{Array.from({length: n}, (_, j) => (
			<mesh key={j} position={[Math.sin(j * 2.1) * 0.004, 0.009 + j * 0.017, Math.cos(j * 1.7) * 0.004]} material={std(j % 4 === 3 ? '#f4f0e6' : col, 0.45)} castShadow>
				<cylinderGeometry args={[0.055, 0.055, 0.016, 18]} />
			</mesh>
		))}
	</group>
);
/** briefcase lying on its back (lid opens up around the back edge at -z); the handle is on the +z side */
export const CASE: V3 = [0.62, 0.15, 0.44];
export const Briefcase: React.FC<{p: V3; yaw?: number; lid?: number; r?: V3}> = ({p, yaw = 0, lid = 0, r}) => {
	const [w, h, dd] = CASE;
	const shell = std('#1c1c1e', 0.35, 0.35);
	const metal = std('#d9d9de', 0.25, 0.9);
	return (
		<group position={p} rotation={r ?? [0, yaw, 0]}>
			{/* bottom tray: floor + four walls, lined red inside */}
			<B p={[0, -h / 2 + 0.01, 0]} s={[w, 0.02, dd]} m={shell} round={0.006} />
			<B p={[0, -h / 2 + 0.022, 0]} s={[w - 0.04, 0.005, dd - 0.04]} m={std('#8a1622', 0.9)} noShadow round={0.002} />
			{[-1, 1].map((sx) => (
				<B key={`x${sx}`} p={[sx * (w / 2 - 0.01), -h / 4, 0]} s={[0.02, h / 2, dd]} m={shell} round={0.005} />
			))}
			{[-1, 1].map((sz) => (
				<B key={`z${sz}`} p={[0, -h / 4, sz * (dd / 2 - 0.01)]} s={[w, h / 2, 0.02]} m={shell} round={0.005} />
			))}
			{/* lid, hinged at the back edge */}
			<group position={[0, 0, -dd / 2]} rotation={[-lid * 1.85, 0, 0]}>
				<B p={[0, h / 4, dd / 2]} s={[w, h / 2, dd]} m={shell} round={0.01} />
				<B p={[0, 0.002, dd / 2]} s={[w - 0.04, 0.004, dd - 0.04]} m={std('#8a1622', 0.9)} noShadow round={0.002} />
				{[-1, 1].map((sx) => (
					<B key={sx} p={[sx * 0.2, h * 0.25, dd + 0.004]} s={[0.06, 0.04, 0.012]} m={metal} noShadow round={0.004} />
				))}
			</group>
			{/* handle on the front */}
			<B p={[0, 0, dd / 2 + 0.045]} s={[0.2, 0.035, 0.03]} m={shell} round={0.012} />
			{[-1, 1].map((sx) => (
				<B key={sx} p={[sx * 0.09, 0, dd / 2 + 0.02]} s={[0.025, 0.03, 0.04]} m={metal} round={0.006} noShadow />
			))}
		</group>
	);
};

// ---------------------------------------------------------------- the card room
export const ROOM = {w: 9, d: 9, h: 3.4, doorX: 0.5, doorW: 1.15, doorH: 2.35};
export const TABLE_R = 1.0;
export const FELT_Y = 0.79;
const wood = () => std('#3c2516', 0.55);
const plankTex = () =>
	ctex('cplank', 512, 512, (c, W, H) => {
		for (let i = 0; i < 8; i++) {
			const l = 22 + ((i * 37) % 9);
			c.fillStyle = `hsl(24, 42%, ${l}%)`;
			c.fillRect(0, (i * H) / 8, W, H / 8);
			c.fillStyle = 'rgba(0,0,0,0.35)';
			c.fillRect(0, (i * H) / 8, W, 3);
			c.fillRect(((i * 173) % W), (i * H) / 8, 3, H / 8);
		}
	}, [5, 5]);
const wallTex = () =>
	ctex('cwall', 256, 256, (c, W, H) => {
		c.fillStyle = '#1d3a2e';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(255,220,150,0.06)';
		for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 28, 0, 8, H);
	}, [8, 2]);
const feltTex = () =>
	ctex('cfelt', 512, 512, (c, W, H) => {
		const g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2);
		g.addColorStop(0, '#2f8a4e');
		g.addColorStop(1, '#1d5a33');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		c.strokeStyle = 'rgba(255,230,160,0.35)';
		c.lineWidth = 6;
		c.beginPath();
		c.arc(W / 2, H / 2, W * 0.36, 0, 2 * PI);
		c.stroke();
	});
const Lamp: React.FC<{t: number}> = ({t}) => {
	const sw = Math.sin(t * 1.3) * 0.02;
	return (
		<group position={[0, ROOM.h, 0]} rotation={[sw, 0, sw * 0.6]}>
			<B p={[0, -0.45, 0]} s={[0.025, 0.9, 0.025]} m={std('#111111', 0.5)} noShadow />
			<mesh position={[0, -1.05, 0]} material={mat('shade', () => new THREE.MeshStandardMaterial({color: '#1f5a36', roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide}))}>
				<cylinderGeometry args={[0.12, 0.55, 0.32, 28, 1, true]} />
			</mesh>
			<mesh position={[0, -1.2, 0]} rotation={[PI / 2, 0, 0]} material={std('#c9a24a', 0.3, 0.8)}>
				<torusGeometry args={[0.55, 0.015, 8, 40]} />
			</mesh>
			<mesh position={[0, -1.14, 0]} material={glow([3.2, 2.6, 1.7])}>
				<sphereGeometry args={[0.08, 16, 12]} />
			</mesh>
		</group>
	);
};
export const LAMP_Y = ROOM.h - 1.14;
export const PokerTable: React.FC = () => (
	<group>
		<mesh position={[0, FELT_Y - 0.03, 0]} material={mat('felt', () => new THREE.MeshStandardMaterial({map: feltTex(), roughness: 0.95}))} receiveShadow castShadow>
			<cylinderGeometry args={[TABLE_R, TABLE_R, 0.06, 48]} />
		</mesh>
		<mesh position={[0, FELT_Y - 0.01, 0]} rotation={[PI / 2, 0, 0]} material={std('#5a3018', 0.4)} castShadow>
			<torusGeometry args={[TABLE_R + 0.02, 0.055, 10, 56]} />
		</mesh>
		<mesh position={[0, 0.38, 0]} material={wood()} castShadow>
			<cylinderGeometry args={[0.12, 0.16, 0.76, 14]} />
		</mesh>
		<mesh position={[0, 0.03, 0]} material={wood()} receiveShadow castShadow>
			<cylinderGeometry args={[0.55, 0.6, 0.06, 24]} />
		</mesh>
	</group>
);
export const SeatChair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.45, 0]} s={[0.5, 0.07, 0.48]} m={std('#6a1820', 0.8)} round={0.03} />
		<B p={[0, 0.85, -0.23]} s={[0.5, 0.7, 0.07]} m={std('#6a1820', 0.8)} round={0.03} />
		{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([a, b]) => (
			<B key={`${a}${b}`} p={[a, 0.21, b]} s={[0.045, 0.42, 0.045]} m={std('#2a1a10', 0.5)} />
		))}
	</group>
);
const Bottle: React.FC<{p: V3; c: string; h?: number}> = ({p, c, h = 0.3}) => (
	<group position={p}>
		<mesh position={[0, h * 0.35, 0]} material={mat(`bt${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85}))}>
			<cylinderGeometry args={[0.045, 0.045, h * 0.7, 12]} />
		</mesh>
		<mesh position={[0, h * 0.82, 0]} material={std(c, 0.2)}>
			<cylinderGeometry args={[0.015, 0.035, h * 0.3, 10]} />
		</mesh>
	</group>
);
const Frame: React.FC<{p: V3; yaw: number; w: number; h: number; c: string}> = ({p, yaw, w, h, c}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0, 0]} s={[w, h, 0.04]} m={std('#c9a24a', 0.35, 0.7)} noShadow />
		<B p={[0, 0, 0.022]} s={[w - 0.1, h - 0.1, 0.01]} m={std(c, 0.8)} noShadow />
	</group>
);
const Clock: React.FC<{p: V3; yaw: number; t: number}> = ({p, yaw, t}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<mesh rotation={[PI / 2, 0, 0]} material={std('#f2ead6', 0.5)}>
			<cylinderGeometry args={[0.24, 0.24, 0.04, 28]} />
		</mesh>
		<mesh rotation={[PI / 2, 0, 0]} position={[0, 0, -0.005]} material={std('#3a2414', 0.5)}>
			<cylinderGeometry args={[0.27, 0.27, 0.035, 28]} />
		</mesh>
		<group position={[0, 0, 0.025]} rotation={[0, 0, -t * 0.6]}>
			<B p={[0, 0.09, 0]} s={[0.012, 0.18, 0.005]} m={std('#111111', 0.5)} noShadow />
		</group>
		<group position={[0, 0, 0.03]} rotation={[0, 0, -2.2 - t * 0.05]}>
			<B p={[0, 0.06, 0]} s={[0.02, 0.12, 0.005]} m={std('#111111', 0.5)} noShadow />
		</group>
	</group>
);
const Plant: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh position={[0, 0.25, 0]} material={std('#7a3a1a', 0.7)}>
			<cylinderGeometry args={[0.22, 0.17, 0.5, 14]} />
		</mesh>
		{Array.from({length: 9}, (_, i) => (
			<mesh key={i} position={[Math.cos(i * 2.4) * 0.15, 0.75 + (i % 3) * 0.18, Math.sin(i * 2.4) * 0.15]} rotation={[Math.cos(i) * 0.6, i, Math.sin(i) * 0.6]} material={std(i % 2 ? '#2f6a2a' : '#3f8a35', 0.8)}>
				<sphereGeometry args={[0.2, 10, 8]} />
			</mesh>
		))}
	</group>
);
/** the closed card room: walls, ceiling, door (opens inward on the -z wall), bar on the -x wall, lamp over the table */
export const CardRoom: React.FC<{t: number; door?: number}> = ({t, door = 0}) => {
	const {w, d, h, doorX, doorW, doorH} = ROOM;
	const wm = mat('cwallm', () => new THREE.MeshStandardMaterial({map: wallTex(), roughness: 0.9}));
	const trim = std('#4a2c1a', 0.6);
	const dl = doorX - doorW / 2;
	const dr = doorX + doorW / 2;
	return (
		<group>
			<mesh rotation={[-PI / 2, 0, 0]} receiveShadow material={mat('cfloor', () => new THREE.MeshStandardMaterial({map: plankTex(), roughness: 0.7}))}>
				<planeGeometry args={[w, d]} />
			</mesh>
			<mesh position={[0, 0.006, 0]} rotation={[-PI / 2, 0, 0]} receiveShadow material={std('#5a171d', 0.95)}>
				<circleGeometry args={[2.5, 48]} />
			</mesh>
			<mesh position={[0, 0.007, 0]} rotation={[-PI / 2, 0, 0]} receiveShadow material={std('#c9a24a', 0.8)}>
				<ringGeometry args={[2.3, 2.38, 48]} />
			</mesh>
			{/* walls (+ wainscot) */}
			<B p={[0, h / 2, d / 2 + 0.1]} s={[w + 0.4, h, 0.2]} m={wm} round={0.002} />
			<B p={[-w / 2 - 0.1, h / 2, 0]} s={[0.2, h, d + 0.4]} m={wm} round={0.002} />
			<B p={[w / 2 + 0.1, h / 2, 0]} s={[0.2, h, d + 0.4]} m={wm} round={0.002} />
			<B p={[(-w / 2 + dl) / 2, h / 2, -d / 2 - 0.1]} s={[dl + w / 2, h, 0.2]} m={wm} round={0.002} />
			<B p={[(w / 2 + dr) / 2, h / 2, -d / 2 - 0.1]} s={[w / 2 - dr, h, 0.2]} m={wm} round={0.002} />
			<B p={[doorX, (h + doorH) / 2, -d / 2 - 0.1]} s={[doorW, h - doorH, 0.2]} m={wm} round={0.002} />
			<B p={[0, 0.5, d / 2 - 0.02]} s={[w, 1.0, 0.04]} m={trim} noShadow />
			<B p={[-w / 2 + 0.02, 0.5, 0]} s={[0.04, 1.0, d]} m={trim} noShadow />
			<B p={[w / 2 - 0.02, 0.5, 0]} s={[0.04, 1.0, d]} m={trim} noShadow />
			<B p={[(-w / 2 + dl) / 2, 0.5, -d / 2 + 0.02]} s={[dl + w / 2, 1.0, 0.04]} m={trim} noShadow />
			<B p={[(w / 2 + dr) / 2, 0.5, -d / 2 + 0.02]} s={[w / 2 - dr, 1.0, 0.04]} m={trim} noShadow />
			<B p={[0, h + 0.05, 0]} s={[w + 0.4, 0.1, d + 0.4]} m={std('#24170f', 0.8)} round={0.002} />
			{/* door frame + door + dark night outside */}
			{[dl - 0.05, dr + 0.05].map((x) => (
				<B key={x} p={[x, doorH / 2, -d / 2 + 0.02]} s={[0.1, doorH, 0.08]} m={std('#c9a24a', 0.4, 0.6)} noShadow />
			))}
			<B p={[doorX, doorH + 0.05, -d / 2 + 0.02]} s={[doorW + 0.2, 0.1, 0.08]} m={std('#c9a24a', 0.4, 0.6)} noShadow />
			<group position={[dl, 0, -d / 2 - 0.02]} rotation={[0, -door * 1.6, 0]}>
				<B p={[doorW / 2, doorH / 2, 0]} s={[doorW - 0.02, doorH - 0.02, 0.06]} m={std('#4a1c14', 0.5)} />
				<B p={[doorW - 0.15, 1.05, 0.05]} s={[0.05, 0.05, 0.06]} m={std('#d8b040', 0.3, 0.9)} noShadow />
				<mesh position={[doorW / 2, 1.7, 0.032]} material={mat('doorsign', () => new THREE.MeshStandardMaterial({map: signTex('doorsign', ['PRIVATE'], '#c9a24a', '#2a1408'), roughness: 0.5}))}>
					<planeGeometry args={[0.6, 0.2]} />
				</mesh>
			</group>
			<mesh position={[doorX, doorH / 2, -d / 2 - 0.4]} material={glow([0.03, 0.04, 0.09])}>
				<planeGeometry args={[doorW + 0.4, doorH + 0.2]} />
			</mesh>
			{/* the bar on the -x wall */}
			<group>
				<B p={[-3.65, 0.55, 1.3]} s={[0.6, 1.1, 3.0]} m={std('#4a2a16', 0.5)} />
				<B p={[-3.65, 1.12, 1.3]} s={[0.75, 0.05, 3.1]} m={std('#2a1a10', 0.25, 0.2)} />
				<B p={[-4.38, 1.4, 1.3]} s={[0.22, 0.04, 3.0]} m={wood()} noShadow />
				<B p={[-4.38, 1.95, 1.3]} s={[0.22, 0.04, 3.0]} m={wood()} noShadow />
				{Array.from({length: 22}, (_, i) => (
					<Bottle key={i} p={[-4.36, i % 2 ? 1.97 : 1.42, -0.1 + (i >> 1) * 0.27]} c={['#6a2a10', '#2a6a3a', '#c8b060', '#3a1a5a', '#8a1a1a', '#c0d8e0'][i % 6]} h={0.26 + (i % 3) * 0.05} />
				))}
				<mesh position={[-4.38, 2.6, 1.3]} rotation={[0, PI / 2, 0]} material={mat('barsign', () => new THREE.MeshBasicMaterial({map: signTex('barsign', ['LUCKY 7'], '#1a0a0a', '#ff4a5a', 512, 160, 'Montserrat', '#ffe0a0'), toneMapped: false}))}>
					<planeGeometry args={[1.6, 0.5]} />
				</mesh>
				{[0.2, 0.9, 1.6, 2.3].map((z) => (
					<group key={z} position={[-3.05, 0, z]}>
						<mesh position={[0, 0.38, 0]} material={std('#222222', 0.3, 0.8)}>
							<cylinderGeometry args={[0.03, 0.12, 0.76, 10]} />
						</mesh>
						<mesh position={[0, 0.78, 0]} material={std('#6a1820', 0.7)}>
							<cylinderGeometry args={[0.18, 0.18, 0.07, 18]} />
						</mesh>
					</group>
				))}
			</group>
			{/* walls: pictures, a clock, sconces, plants, a couch */}
			<Frame p={[4.47, 1.9, 1.6]} yaw={-PI / 2} w={1.1} h={0.8} c="#2a4a6a" />
			<Frame p={[4.47, 1.8, -1.8]} yaw={-PI / 2} w={0.8} h={1.0} c="#6a3a2a" />
			<Frame p={[-1.8, 1.9, 4.47]} yaw={PI} w={1.2} h={0.8} c="#3a5a3a" />
			<Clock p={[1.9, 2.35, 4.46]} yaw={PI} t={t} />
			{([[4.45, 2.3, 0, -PI / 2], [-1.0, 2.3, -4.45, 0], [2.6, 2.3, -4.45, 0], [0.4, 2.3, 4.45, PI]] as [number, number, number, number][]).map(([x, y, z, yw], i) => (
				<group key={i} position={[x, y, z]} rotation={[0, yw, 0]}>
					<B p={[0, 0, 0.05]} s={[0.12, 0.2, 0.1]} m={std('#c9a24a', 0.3, 0.8)} noShadow />
					<mesh position={[0, 0.12, 0.08]} material={glow([2.4, 1.7, 0.9])}>
						<sphereGeometry args={[0.06, 12, 10]} />
					</mesh>
				</group>
			))}
			<Plant p={[3.8, 0, 3.8]} />
			<Plant p={[-3.9, 0, -3.8]} />
			<Plant p={[3.8, 0, -3.8]} />
			<group position={[2.9, 0, 3.6]} rotation={[0, PI, 0]}>
				<B p={[0, 0.25, 0]} s={[1.8, 0.5, 0.8]} m={std('#5a1a1a', 0.8)} round={0.06} />
				<B p={[0, 0.65, -0.32]} s={[1.8, 0.6, 0.18]} m={std('#5a1a1a', 0.8)} round={0.06} />
			</group>
			<Lamp t={t} />
		</group>
	);
};
