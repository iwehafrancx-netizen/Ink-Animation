/**
 * "Frostvale" - the snowy village of "Everyone Has a Number" (remake). Roblox toy scale: kid 1.5 m, door 2.3 m,
 * houses ~12 m wide. Real Roblox models (snowy pines, lamps, fences, mailboxes, snowman, bench, desks, bookshelf, clock)
 * + our own wooden houses with snowy roofs, warm windows, string lights, chimney smoke and falling snow.
 * Street: road along z (x -3.5..3.5). Leo's house on the east (front wall x = 9.5, faces -x), Mr. Hale's on the west
 * (front wall x = -9.5, faces +x) with a porch (deck top y = 0.36) and his rocking chair at HALE_CHAIR.
 */
import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';

const PI = Math.PI;
export const LEO_FRONT = 9.5;
export const HALE_FRONT = -9.5;
export const DECK = 0.36;
export const HALE_CHAIR: V3 = [-10.7, DECK, 1.7];
export const CRATE: V3 = [-10.5, DECK, 0.35];
export const LEO_DOOR: V3 = [LEO_FRONT - 0.3, 0.36, 0];
export const LEO_STEP: V3 = [LEO_FRONT - 1.05, 0.2, 0];

// ---------------------------------------------------------------- textures
export const noise = (c: CanvasRenderingContext2D, W: number, H: number, n: number, a: number, col: string) => {
	c.fillStyle = col;
	for (let i = 0; i < n; i++) {
		c.globalAlpha = Math.random() * a;
		c.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2);
	}
	c.globalAlpha = 1;
};
const snowTex = (rep: [number, number]) =>
	ctex('snow', 512, 512, (c, W, H) => {
		c.fillStyle = '#f4f8fc';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 60; i++) {
			const g = c.createRadialGradient(Math.random() * W, Math.random() * H, 0, Math.random() * W, Math.random() * H, 40 + Math.random() * 80);
			g.addColorStop(0, 'rgba(200,215,235,0.35)');
			g.addColorStop(1, 'rgba(200,215,235,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, W, H);
		}
		noise(c, W, H, 4000, 0.25, '#c9d6e8');
		noise(c, W, H, 1500, 0.6, '#ffffff');
	}, rep);
const roadTex = (rep: [number, number]) =>
	ctex('wroad', 512, 512, (c, W, H) => {
		c.fillStyle = '#5b5f66';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 9000, 0.35, '#3c4047');
		noise(c, W, H, 3000, 0.3, '#8a8f98');
		// slushy wheel tracks
		c.fillStyle = 'rgba(235,240,248,0.55)';
		for (const x of [0.06, 0.94]) c.fillRect(x * W - 30, 0, 60, H);
		c.fillStyle = 'rgba(220,228,240,0.25)';
		for (const x of [0.3, 0.7]) c.fillRect(x * W - 10, 0, 20, H);
		c.fillStyle = '#e8d36a';
		for (let y = 0; y < H; y += 128) c.fillRect(W / 2 - 5, y + 20, 10, 70);
	}, rep);
export const sidingTex = (col: string, rep: [number, number]) =>
	ctex(`siding${col}`, 256, 256, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 32) {
			const g = c.createLinearGradient(0, y, 0, y + 32);
			g.addColorStop(0, 'rgba(255,255,255,0.18)');
			g.addColorStop(0.85, 'rgba(0,0,0,0.05)');
			g.addColorStop(1, 'rgba(0,0,0,0.35)');
			c.fillStyle = g;
			c.fillRect(0, y, W, 32);
		}
		noise(c, W, H, 1500, 0.12, '#000');
	}, rep);
export const shingleTex = (rep: [number, number]) =>
	ctex('shingle', 256, 256, (c, W, H) => {
		c.fillStyle = '#6d3b33';
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 24)
			for (let x = (y / 24) % 2 ? -16 : 0; x < W; x += 32) {
				c.fillStyle = `hsl(8, 35%, ${24 + Math.random() * 10}%)`;
				c.fillRect(x + 1, y + 1, 30, 22);
			}
	}, rep);
export const plankTex = (key: string, base: string, rep: [number, number]) =>
	ctex(`plank${key}`, 256, 256, (c, W, H) => {
		c.fillStyle = base;
		c.fillRect(0, 0, W, H);
		for (let x = 0; x < W; x += 32) {
			c.fillStyle = 'rgba(0,0,0,0.25)';
			c.fillRect(x, 0, 2, H);
			for (let i = 0; i < 6; i++) {
				c.fillStyle = `rgba(60,30,10,${Math.random() * 0.15})`;
				c.fillRect(x + 4 + Math.random() * 24, Math.random() * H, 1, 30 + Math.random() * 60);
			}
		}
	}, rep);
export const wallpaper = (key: string, a: string, b: string, rep: [number, number]) =>
	ctex(`wp${key}`, 128, 128, (c, W, H) => {
		c.fillStyle = a;
		c.fillRect(0, 0, W, H);
		c.fillStyle = b;
		for (let x = 0; x < W; x += 32) c.fillRect(x, 0, 12, H);
		noise(c, W, H, 400, 0.08, '#000');
	}, rep);
export const tm = (key: string, t: THREE.Texture, rough = 0.85) => mat(`tm${key}`, () => new THREE.MeshStandardMaterial({map: t, roughness: rough}));

// ---------------------------------------------------------------- pieces
export const Smoke: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		{Array.from({length: 7}, (_, i) => {
			const k = (t * 0.35 + i / 7) % 1;
			return (
				<mesh key={i} position={[Math.sin(i * 2.1 + t * 0.5) * 0.25 + k * 0.8, k * 3.2, k * 0.3]} scale={0.25 + k * 0.7}>
					<sphereGeometry args={[1, 10, 8]} />
					<meshStandardMaterial color="#e8edf3" transparent opacity={0.55 * (1 - k)} depthWrite={false} roughness={1} />
				</mesh>
			);
		})}
	</group>
);
const BULBS = ['#ff4a4a', '#ffd23f', '#3fd26b', '#3f8cff', '#ff7af0'];
export const Lights: React.FC<{from: V3; to: V3; n: number; t: number}> = ({from, to, n, t}) => (
	<>
		{Array.from({length: n}, (_, i) => {
			const k = i / (n - 1);
			const sag = Math.sin(((i % 6) / 5) * PI) * 0.12;
			const c = BULBS[i % BULBS.length];
			const on = 0.75 + 0.25 * Math.sin(t * 3 + i);
			return (
				<mesh key={i} position={[from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - sag, from[2] + (to[2] - from[2]) * k]} material={glow(new THREE.Color(c).multiplyScalar(on * 1.6).toArray() as [number, number, number])}>
					<sphereGeometry args={[0.055, 8, 6]} />
				</mesh>
			);
		})}
	</>
);
export const Window: React.FC<{p: V3; w?: number; h?: number; night: number}> = ({p, w = 1.3, h = 1.4, night}) => {
	const warm = new THREE.Color('#ffd28a').multiplyScalar(0.6 + night * 1.3).toArray() as [number, number, number];
	return (
		<group position={p}>
			<B p={[0, 0, 0]} s={[w + 0.2, h + 0.2, 0.08]} m={std('#f3f1ea', 0.6)} />
			<mesh position={[0, 0, 0.05]} material={night > 0.3 ? glow(warm) : std('#7d9fc4', 0.15, 0.2)}>
				<planeGeometry args={[w, h]} />
			</mesh>
			<B p={[0, 0, 0.07]} s={[0.07, h, 0.04]} m={std('#f3f1ea', 0.6)} />
			<B p={[0, 0, 0.07]} s={[w, 0.07, 0.04]} m={std('#f3f1ea', 0.6)} />
			{/* snow on the sill + shutters */}
			<B p={[0, -h / 2 - 0.12, 0.12]} s={[w + 0.35, 0.08, 0.22]} m={std('#ffffff', 0.9)} />
			<B p={[-w / 2 - 0.3, 0, 0.04]} s={[0.36, h + 0.1, 0.05]} m={std('#2f4a6b', 0.7)} />
			<B p={[w / 2 + 0.3, 0, 0.04]} s={[0.36, h + 0.1, 0.05]} m={std('#2f4a6b', 0.7)} />
		</group>
	);
};
/** a wooden house; local front = +z, door at x = 0 on the front wall (z = d/2) */
export const WinterHouse: React.FC<{pos: V3; yaw: number; col: string; t: number; night: number; w?: number; d?: number; porch?: boolean; wreath?: boolean; doorOpen?: number}> = ({pos, yaw, col, t, night, w = 12, d = 9, porch, wreath = true, doorOpen = 0}) => {
	const H = 4.4;
	const wall = tm(`wall${col}`, sidingTex(col, [w / 2, H / 2]));
	const roof = tm('roof', shingleTex([6, 3]));
	const snow = std('#fbfdff', 0.95);
	const trim = std('#f4f1ea', 0.6);
	const slope = Math.atan2(2.6, d / 2);
	const rl = Math.hypot(2.6, d / 2) + 0.5;
	return (
		<group position={pos} rotation={[0, yaw, 0]}>
			{/* foundation + walls (front wall split around the door) */}
			<B p={[0, 0.18, 0]} s={[w + 0.2, 0.36, d + 0.2]} m={std('#7c7f86', 0.9)} />
			<B p={[0, 0.36 + H / 2, -0.1]} s={[w, H, d - 0.2]} m={wall} round={0.02} />
			{/* gable ends */}
			{[1, -1].map((s) => (
				<mesh key={s} position={[(s * w) / 2, 0.36 + H, 0]} rotation={[0, (s * PI) / 2, 0]} material={wall}>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, 2.6)])]} />
				</mesh>
			))}
			{/* roof: shingles under a thick snow blanket, icicles */}
			{[1, -1].map((s) => (
				<group key={s} position={[0, 0.36 + H + 1.3, (s * d) / 4]} rotation={[s * slope, 0, 0]}>
					<B p={[0, 0, 0]} s={[w + 0.9, 0.22, rl]} m={roof} />
					<B p={[0, 0.2, 0]} s={[w + 1.0, 0.22, rl + 0.05]} m={snow} round={0.1} />
				</group>
			))}
			{Array.from({length: Math.floor(w / 0.6)}, (_, i) => (
				<mesh key={i} position={[-w / 2 + 0.3 + i * 0.6, 0.36 + H - 0.12, d / 2 + 0.42]} rotation={[PI, 0, 0]} material={mat('ice', () => new THREE.MeshStandardMaterial({color: '#dff3ff', roughness: 0.1, transparent: true, opacity: 0.85}))}>
					<coneGeometry args={[0.05, 0.25 + ((i * 7) % 5) * 0.08, 6]} />
				</mesh>
			))}
			{/* string lights along the front eave */}
			<Lights from={[-w / 2 + 0.2, 0.36 + H - 0.05, d / 2 + 0.36]} to={[w / 2 - 0.2, 0.36 + H - 0.05, d / 2 + 0.36]} n={Math.floor(w * 2.2)} t={t} />
			{/* chimney + smoke */}
			<B p={[w / 2 - 2.2, 0.36 + H + 2.6, -1.0]} s={[1.0, 2.4, 1.0]} m={tm('brick', ctex('brick', 128, 128, (c, W, Hh) => {
				c.fillStyle = '#d9d2c8';
				c.fillRect(0, 0, W, Hh);
				for (let y = 0; y < Hh; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < W; x += 32) {
					c.fillStyle = `hsl(10, 45%, ${32 + Math.random() * 10}%)`;
					c.fillRect(x + 2, y + 2, 28, 12);
				}
			}, [1, 2]))} />
			<B p={[w / 2 - 2.2, 0.36 + H + 3.85, -1.0]} s={[1.15, 0.15, 1.15]} m={snow} />
			<Smoke p={[w / 2 - 2.2, 0.36 + H + 4.0, -1.0]} t={t} />
			{/* door (+ wreath) */}
			<group position={[0, 0.36, d / 2 - 0.08]}>
				<B p={[0, 1.2, 0]} s={[1.5, 2.5, 0.12]} m={trim} />
				<group position={[-0.62, 0, 0.08]} rotation={[0, -doorOpen * 1.4, 0]}>
					<B p={[0.62, 1.15, 0]} s={[1.2, 2.3, 0.08]} m={std('#8a2b2b', 0.5)} />
					<mesh position={[1.05, 1.1, 0.07]} material={std('#e2c25a', 0.25, 0.8)}>
						<sphereGeometry args={[0.05, 10, 8]} />
					</mesh>
					{wreath && (
						<mesh position={[0.62, 1.75, 0.09]} material={std('#2f6b3a', 0.8)}>
							<torusGeometry args={[0.26, 0.08, 8, 18]} />
						</mesh>
					)}
					{wreath && <B p={[0.62, 1.52, 0.15]} s={[0.16, 0.12, 0.04]} m={std('#c8292f', 0.5)} />}
				</group>
				{doorOpen > 0 && <mesh position={[0, 1.15, -0.05]} material={glow(new THREE.Color('#ffcf88').multiplyScalar(0.9).toArray() as [number, number, number])}><planeGeometry args={[1.2, 2.3]} /></mesh>}
				{/* porch light */}
				<mesh position={[1.0, 2.0, 0.12]} material={glow([1.6, 1.3, 0.8])}>
					<sphereGeometry args={[0.09, 10, 8]} />
				</mesh>
			</group>
			{/* front windows */}
			<Window p={[-3.4, 0.36 + 2.2, d / 2 - 0.03]} night={night} />
			<Window p={[3.4, 0.36 + 2.2, d / 2 - 0.03]} night={night} />
			<Window p={[-(w / 2) - 0.03, 0.36 + 2.2, 0]} night={night} />
			{/* steps (+ porch) */}
			{porch ? (
				<group position={[0, 0, d / 2]}>
					<B p={[0, DECK / 2, 1.1]} s={[w - 2, DECK, 2.2]} m={tm('deck', plankTex('deck', '#9c7552', [3, 1]))} />
					{[-w / 2 + 1.2, -2, 2, w / 2 - 1.2].map((x) => (
						<B key={x} p={[x, DECK + 1.6, 2.1]} s={[0.18, 3.2, 0.18]} m={trim} />
					))}
					<B p={[0, DECK + 3.25, 1.1]} s={[w - 1.6, 0.18, 2.5]} m={trim} />
					<B p={[0, DECK + 3.4, 1.1]} s={[w - 1.5, 0.14, 2.55]} m={snow} round={0.06} />
					{[-1, 1].map((s) => (
						<group key={s}>
							<B p={[s * (w / 4 + 0.4), DECK + 0.55, 2.15]} s={[w / 2 - 2.6, 0.08, 0.08]} m={trim} />
							{Array.from({length: 8}, (_, i) => (
								<B key={i} p={[s * (1.4 + i * ((w / 2 - 2.6) / 8)), DECK + 0.3, 2.15]} s={[0.06, 0.5, 0.06]} m={trim} />
							))}
						</group>
					))}
					<B p={[0, 0.12, 2.45]} s={[1.6, 0.24, 0.5]} m={std('#8c6a4c', 0.8)} />
				</group>
			) : (
				<group position={[0, 0, d / 2]}>
					<B p={[0, 0.27, 0.35]} s={[2.0, 0.18, 0.7]} m={std('#9aa0a8', 0.8)} />
					<B p={[0, 0.1, 0.85]} s={[2.0, 0.2, 0.5]} m={std('#9aa0a8', 0.8)} />
				</group>
			)}
		</group>
	);
};
export const RockingChair: React.FC<{p: V3; yaw: number; rock: number}> = ({p, yaw, rock}) => {
	const wd = std('#7a4a2a', 0.7);
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<group rotation={[rock, 0, 0]}>
				{[-0.32, 0.32].map((x) => (
					<mesh key={x} position={[x, 0.32, 0]} rotation={[0, PI / 2, 0]} material={wd}>
						<torusGeometry args={[0.6, 0.035, 6, 24, 1.3]} />
					</mesh>
				))}
				<B p={[0, 0.5, 0]} s={[0.72, 0.08, 0.66]} m={wd} />
				<B p={[0, 0.58, 0.02]} s={[0.62, 0.08, 0.56]} m={std('#b0383a', 0.9)} round={0.03} />
				<group position={[0, 0.5, -0.3]} rotation={[-0.2, 0, 0]}>
					<B p={[0, 0.5, 0]} s={[0.72, 1.0, 0.07]} m={wd} />
					<B p={[0, 0.5, 0.05]} s={[0.55, 0.75, 0.05]} m={std('#6b8f5a', 0.9)} />
				</group>
				{[-0.36, 0.36].map((x) => (
					<B key={x} p={[x, 0.78, 0.05]} s={[0.06, 0.06, 0.6]} m={wd} />
				))}
			</group>
		</group>
	);
};
export const SnowFall: React.FC<{t: number; c: V3; r?: number; n?: number}> = ({t, c, r = 12, n = 420}) => {
	const geo = React.useMemo(() => {
		const g = new THREE.BufferGeometry();
		const a = new Float32Array(n * 3);
		g.setAttribute('position', new THREE.BufferAttribute(a, 3));
		return g;
	}, [n]);
	const a = geo.attributes.position.array as Float32Array;
	const cam = useThree((s) => s.camera);
	for (let i = 0; i < n; i++) {
		const sx = ((i * 7919) % 1000) / 1000;
		const sz = ((i * 104729) % 1000) / 1000;
		const sp = 0.5 + ((i * 31) % 10) / 20;
		const y = 9 - ((t * sp + ((i * 13) % 100) / 10) % 9);
		a[i * 3] = c[0] + (sx - 0.5) * 2 * r + Math.sin(t * 0.7 + i) * 0.3;
		a[i * 3 + 1] = y;
		a[i * 3 + 2] = c[2] + (sz - 0.5) * 2 * r;
		// a flake right in front of the lens would fill the screen: keep them 1.6 m+ from the camera
		const dx = a[i * 3] - cam.position.x;
		const dy = a[i * 3 + 1] - cam.position.y;
		const dz = a[i * 3 + 2] - cam.position.z;
		if (dx * dx + dy * dy + dz * dz < 2.6) a[i * 3 + 1] = -5;
	}
	geo.attributes.position.needsUpdate = true;
	return (
		<points geometry={geo}>
			<pointsMaterial color="#ffffff" size={0.07} transparent opacity={0.9} depthWrite={false} />
		</points>
	);
};
const SnowMound: React.FC<{p: V3; s: V3}> = ({p, s}) => (
	<mesh position={p} scale={s} material={std('#f7fafe', 0.95)} receiveShadow castShadow>
		<sphereGeometry args={[1, 16, 10, 0, PI * 2, 0, PI / 2]} />
	</mesh>
);
const ST = 0.3;
/** the whole street */
export const WinterStreet: React.FC<{t: number; night: number; leoDoor?: number; haleDoor?: number; noYardFence?: boolean; noSnowman?: boolean; children?: React.ReactNode}> = ({t, night, leoDoor = 0, haleDoor = 0, noYardFence, noSnowman, children}) => (
	<group>
		{/* snow ground, road, sidewalks */}
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={tm('snowg', snowTex([24, 24]), 0.95)}>
			<planeGeometry args={[220, 220]} />
		</mesh>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow material={tm('road', roadTex([1, 18]), 0.8)}>
			<planeGeometry args={[7, 160]} />
		</mesh>
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[s * 4.4, 0.06, 0]} s={[1.8, 0.12, 160]} m={std('#c3c8cf', 0.9)} round={0.01} />
				<B p={[s * 3.55, 0.09, 0]} s={[0.22, 0.18, 160]} m={std('#9da3ab', 0.9)} round={0.01} />
				{/* plowed snow banks */}
				{Array.from({length: 14}, (_, i) => (
					<SnowMound key={i} p={[s * 5.6, 0, -36 + i * 5.6 + (s > 0 ? 1.4 : 0)]} s={[0.7, 0.45 + ((i * 3) % 4) * 0.08, 2.2]} />
				))}
				{/* paths to the front doors */}
				<B p={[s * 7.4, 0.04, 0]} s={[3.8, 0.08, 1.6]} m={std('#b9bfc7', 0.9)} round={0.01} />
			</group>
		))}
		{/* the two houses + neighbours */}
		<WinterHouse pos={[LEO_FRONT + 4.5, 0, 0]} yaw={-PI / 2} col="#5f86b8" t={t} night={night} doorOpen={leoDoor} />
		<WinterHouse pos={[HALE_FRONT - 4.5 - 2.2, 0, 0]} yaw={PI / 2} col="#9b6a4a" t={t} night={night} porch doorOpen={haleDoor} />
		<WinterHouse pos={[LEO_FRONT + 4.5, 0, -17]} yaw={-PI / 2} col="#c9b25a" t={t} night={night} />
		<WinterHouse pos={[LEO_FRONT + 4.5, 0, 17]} yaw={-PI / 2} col="#7b9a6a" t={t} night={night} />
		<WinterHouse pos={[HALE_FRONT - 4.5, 0, -17]} yaw={PI / 2} col="#b35b5b" t={t} night={night} />
		<WinterHouse pos={[HALE_FRONT - 4.5, 0, 17]} yaw={PI / 2} col="#d8d2c4" t={t} night={night} />
		<WinterHouse pos={[LEO_FRONT + 4.5, 0, -34]} yaw={-PI / 2} col="#8a7bb0" t={t} night={night} />
		<WinterHouse pos={[HALE_FRONT - 4.5, 0, 34]} yaw={PI / 2} col="#5f9aa0" t={t} night={night} />
		{/* real Roblox props */}
		{[-26, -8.5, 8.5, 26].map((z, i) => (
			<RbModel key={`l${z}`} id={MODEL.lamp} pos={[i % 2 ? 5.4 : -5.4, 0, z]} yaw={i % 2 ? -PI / 2 : PI / 2} />
		))}
		{[
			[16, -8], [-17, 7.5], [17, 26], [-18, -25], [22, 9], [-23, -9], [24, -24], [-24, 24], [12, 44], [-12, -44],
		].map(([x, z], i) => (
			<RbModel key={`p${i}`} id={MODEL.pine} pos={[x, 0, z]} yaw={i} scale={ST * (0.45 + (i % 3) * 0.12)} />
		))}
		{/* fences along the front yards (gap at the paths) */}
		{[-1, 1].map((s) =>
			[-12.5, -6.6, 6.6, 12.5].filter((z) => !(noYardFence && s < 0 && z > 0 && z < 10)).map((z) => <RbModel key={`f${s}${z}`} id={MODEL.fence} pos={[s * 6.0, 0, z]} yaw={PI / 2} scale={ST * 0.92} />),
		)}
		<RbModel id={MODEL.mailbox} pos={[5.9, 0, -3.7]} yaw={-PI / 2} />
		<RbModel id={MODEL.mailbox} pos={[-5.9, 0, -4.2]} yaw={PI / 2} />
		{!noSnowman && <RbModel id={MODEL.snowman} pos={[7.8, 0, -4.2]} yaw={-PI / 2 - 0.5} scale={ST * 0.75} />}
		<RbModel id={MODEL.bench} pos={[-5.4, 0.12, 13]} yaw={PI / 2} />
		<RbModel id={MODEL.trash} pos={[-5.3, 0.12, 16]} />
		<RbModel id={MODEL.bush} pos={[8.2, 0, 4.0]} scale={ST * 0.6} />
		<RbModel id={MODEL.bush} pos={[-8.0, 0, -4.4]} scale={ST * 0.6} />
		<SnowMound p={[8.4, 0, 3.4]} s={[1.3, 0.5, 1.0]} />
		<SnowMound p={[-7.6, 0, 4.6]} s={[1.6, 0.6, 1.1]} />
		<SnowFall t={t} c={[0, 0, 0]} r={16} n={700} />
		{children}
	</group>
);

// ---------------------------------------------------------------- interiors (film sets, open towards +z)
export const Room: React.FC<{w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; closed?: boolean; children?: React.ReactNode}> = ({w, d, h, wall, floor, closed, children}) => (
	<group>
		<B p={[0, -0.05, 0]} s={[w + 6, 0.1, d + 6]} m={floor} round={0.005} />
		<B p={[0, h / 2, -d / 2]} s={[w, h, 0.2]} m={wall} round={0.005} />
		<B p={[-w / 2, h / 2, 0]} s={[0.2, h, d]} m={wall} round={0.005} />
		<B p={[w / 2, h / 2, 0]} s={[0.2, h, d]} m={wall} round={0.005} />
		<B p={[0, h, 0]} s={[w, 0.15, d]} m={std('#f2eee6', 0.9)} round={0.005} />
		<B p={[0, 0.08, -d / 2 + 0.12]} s={[w, 0.16, 0.05]} m={std('#f4f1ea', 0.6)} />
		{closed && (
			<group>
				<B p={[-w / 4 - 0.6, h / 2, d / 2]} s={[w / 2 - 1.2, h, 0.2]} m={wall} round={0.005} />
				<B p={[w / 4 + 0.6, h / 2, d / 2]} s={[w / 2 - 1.2, h, 0.2]} m={wall} round={0.005} />
				<B p={[0, h - 0.6, d / 2]} s={[2.4, 1.2, 0.2]} m={wall} round={0.005} />
				<B p={[0, 1.15, d / 2 + 0.05]} s={[1.3, 2.3, 0.1]} m={std('#8a5a3a', 0.6)} />
				<mesh position={[0.45, 1.15, d / 2 - 0.08]} material={std('#e2c25a', 0.25, 0.8)}>
					<sphereGeometry args={[0.05, 10, 8]} />
				</mesh>
				{[-2.6, 2.6].map((x, i) => (
					<mesh key={x} position={[x, 2.0, d / 2 - 0.11]} rotation={[0, PI, 0]} material={std(i ? '#e7a64a' : '#5a9ad8', 0.9)}>
						<planeGeometry args={[1.0, 1.3]} />
					</mesh>
				))}
			</group>
		)}
		{children}
	</group>
);
export const NightWindow: React.FC<{p: V3; night: number; w?: number; h?: number}> = ({p, night, w = 1.5, h = 1.6}) => (
	<group position={p}>
		<B p={[0, 0, 0]} s={[w + 0.24, h + 0.24, 0.12]} m={std('#f4f1ea', 0.6)} />
		<mesh position={[0, 0, 0.07]} material={glow(night > 0.5 ? [0.05, 0.09, 0.22] : [0.75, 0.85, 1.0])}>
			<planeGeometry args={[w, h]} />
		</mesh>
		{/* snowy view: drifts + falling flakes painted in */}
		<mesh position={[0, -h / 2 + 0.25, 0.075]} material={glow(night > 0.5 ? [0.35, 0.42, 0.6] : [1, 1, 1])}>
			<planeGeometry args={[w, 0.5]} />
		</mesh>
		<B p={[0, 0, 0.1]} s={[0.07, h, 0.05]} m={std('#f4f1ea', 0.6)} />
		<B p={[0, 0, 0.1]} s={[w, 0.07, 0.05]} m={std('#f4f1ea', 0.6)} />
		<B p={[0, -h / 2 - 0.1, 0.16]} s={[w + 0.4, 0.07, 0.25]} m={std('#f4f1ea', 0.6)} />
		{/* curtains */}
		<B p={[-w / 2 - 0.25, 0.05, 0.16]} s={[0.4, h + 0.4, 0.06]} m={std('#a8323a', 0.95)} round={0.02} />
		<B p={[w / 2 + 0.25, 0.05, 0.16]} s={[0.4, h + 0.4, 0.06]} m={std('#a8323a', 0.95)} round={0.02} />
	</group>
);
export const Fireplace: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		<B p={[0, 0.75, 0]} s={[2.2, 1.5, 0.6]} m={std('#a85e44', 0.9)} />
		<B p={[0, 1.55, 0.05]} s={[2.5, 0.12, 0.75]} m={std('#f4f1ea', 0.6)} />
		<B p={[0, 0.55, 0.2]} s={[1.2, 0.9, 0.3]} m={std('#1b1310', 0.9)} />
		<mesh position={[0, 0.45, 0.3]} scale={[1, 1 + 0.15 * Math.sin(t * 9), 1]} material={glow([2.2, 0.9, 0.2])}>
			<coneGeometry args={[0.28, 0.6, 8]} />
		</mesh>
		<mesh position={[0.2, 0.35, 0.3]} scale={[1, 1 + 0.2 * Math.sin(t * 11 + 1), 1]} material={glow([2.4, 1.4, 0.3])}>
			<coneGeometry args={[0.16, 0.4, 8]} />
		</mesh>
		<pointLight position={[0, 0.6, 0.9]} color="#ff9a4a" intensity={6 + Math.sin(t * 9) * 1.5} distance={6} />
		{/* stockings with names */}
		{['#c8292f', '#2f7a3f', '#c8292f', '#2f5ea8'].map((c, i) => (
			<group key={i} position={[-0.9 + i * 0.6, 1.25, 0.42]}>
				<B p={[0, 0, 0]} s={[0.2, 0.42, 0.06]} m={std(c, 0.95)} round={0.04} />
				<B p={[0.07, -0.2, 0]} s={[0.3, 0.14, 0.06]} m={std(c, 0.95)} round={0.04} />
				<B p={[0, 0.2, 0.01]} s={[0.24, 0.09, 0.07]} m={std('#ffffff', 0.95)} round={0.03} />
			</group>
		))}
		{/* garland */}
		<mesh position={[0, 1.66, 0.3]} rotation={[0, 0, PI / 2]} material={std('#2f6b3a', 0.9)}>
			<cylinderGeometry args={[0.09, 0.09, 2.4, 8]} />
		</mesh>
	</group>
);
export const Frame: React.FC<{p: V3; col: string; w?: number; h?: number}> = ({p, col, w = 0.7, h = 0.55}) => (
	<group position={p}>
		<B p={[0, 0, 0]} s={[w, h, 0.05]} m={std('#6a4428', 0.6)} />
		<mesh position={[0, 0, 0.03]} material={std(col, 0.8)}>
			<planeGeometry args={[w - 0.12, h - 0.12]} />
		</mesh>
	</group>
);
/** Leo's dining room: table at the origin, fireplace on the left wall, window at the back. */
export const DiningRoom: React.FC<{t: number; night: number; children?: React.ReactNode}> = ({t, night, children}) => {
	const wall = tm('dwall', wallpaper('d', '#e9d9b8', '#e2cfa8', [6, 2]));
	const floor = tm('dfloor', plankTex('df', '#8b5e3c', [8, 8]), 0.6);
	return (
		<Room w={9} d={7} h={3.9} wall={wall} floor={floor}>
			<NightWindow p={[1.6, 1.9, -3.38]} night={night} />
			<Frame p={[-1.6, 2.2, -3.37]} col="#6f9ad0" />
			<Frame p={[-0.7, 2.5, -3.37]} col="#d89a6a" w={0.5} h={0.6} />
			<Fireplace p={[-4.2, 0, -0.6]} t={t} />
			<group rotation={[0, PI / 2, 0]} position={[-4.2, 0, -0.6]} />
			{/* rug, table, chairs */}
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]} material={std('#7a2a30', 0.95)}>
				<planeGeometry args={[4.6, 3.4]} />
			</mesh>
			<B p={[0, 0.78, 0]} s={[2.4, 0.1, 1.3]} m={tm('dtable', plankTex('tb', '#a3734d', [2, 1]), 0.5)} />
			<B p={[0, 0.84, 0]} s={[2.5, 0.02, 1.4]} m={std('#f6f2ea', 0.9)} round={0.005} />
			{[[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]].map(([x, z]) => (
				<B key={`${x}${z}`} p={[x, 0.37, z]} s={[0.1, 0.74, 0.1]} m={std('#7a4a2a', 0.6)} />
			))}
			{/* small christmas tree corner */}
			<group position={[3.6, 0, -2.6]}>
				{[0, 1, 2].map((i) => (
					<mesh key={i} position={[0, 0.7 + i * 0.55, 0]} material={std('#2e6b3c', 0.9)} castShadow>
						<coneGeometry args={[0.9 - i * 0.22, 1.0, 10]} />
					</mesh>
				))}
				<Lights from={[-0.7, 0.8, 0.4]} to={[0.6, 1.9, 0.3]} n={12} t={t} />
				<mesh position={[0, 2.35, 0]} material={glow([2, 1.7, 0.4])}>
					<octahedronGeometry args={[0.14]} />
				</mesh>
			</group>
			{/* warm lamp over the table */}
			<mesh position={[0, 3.2, 0]} material={glow([1.8, 1.4, 0.9])}>
				<sphereGeometry args={[0.22, 14, 10]} />
			</mesh>
			<B p={[0, 3.55, 0]} s={[0.03, 0.6, 0.03]} m={std('#333')} />
			<pointLight position={[0, 2.9, 0.3]} color="#ffd8a0" intensity={8} distance={9} />
			{children}
		</Room>
	);
};
/** classroom: real Roblox desks in rows facing the board (board on the back wall, z = -4) */
export const Classroom: React.FC<{children?: React.ReactNode}> = ({children}) => {
	const wall = std('#d9e4d2', 0.9);
	const floor = tm('cfloor', ctex('ctile', 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
			c.fillStyle = (x + y) % 2 ? '#d8d4c8' : '#c4bfb0';
			c.fillRect((x * W) / 2, (y * H) / 2, W / 2, H / 2);
		}
	}, [16, 16]), 0.5);
	return (
		<Room w={10} d={10} h={3.9} wall={wall} floor={floor} closed>
			<B p={[0, 1.95, -4.86]} s={[4.6, 1.7, 0.08]} m={std('#2f4a3a', 0.9)} />
			<B p={[0, 1.07, -4.78]} s={[4.7, 0.08, 0.16]} m={std('#8a6a4a', 0.7)} />
			<mesh position={[0, 2.2, -4.81]} material={mat('chalk', () => new THREE.MeshBasicMaterial({transparent: true, map: ctex('chalk', 512, 192, (c, W, H) => {
				c.clearRect(0, 0, W, H);
				c.fillStyle = 'rgba(245,245,235,0.92)';
				c.font = 'bold 54px Comic Sans MS, sans-serif';
				c.textAlign = 'center';
				c.fillText('WINTER TERM', W / 2, 70);
				c.font = '40px Comic Sans MS, sans-serif';
				c.fillText('Days left until break: 12', W / 2, 140);
			})}))}>
				<planeGeometry args={[4.2, 1.6]} />
			</mesh>
			<RbModel id={MODEL.clock} pos={[3.2, 2.7, -4.85]} yaw={PI / 2} />
			<RbModel id={MODEL.bookshelf} pos={[-4.4, 0, -2.0]} yaw={PI / 2} />
			<NightWindow p={[4.85, 1.9, -1.2]} night={0} w={1.8} />
			{[-2.4, 0, 2.4].map((x) => [-1.2, 0.6].map((z) => <RbModel key={`${x}${z}`} id={MODEL.desk} pos={[x, 0, z]} yaw={PI} />))}
			<mesh position={[0, 3.7, 0]} material={glow([1.6, 1.6, 1.5])}>
				<boxGeometry args={[3, 0.06, 0.4]} />
			</mesh>
			{children}
		</Room>
	);
};
export const DoctorRoom: React.FC<{children?: React.ReactNode}> = ({children}) => {
	const wall = std('#dfeef0', 0.9);
	const floor = std('#bfc9cc', 0.4);
	return (
		<Room w={8} d={7} h={3.8} wall={wall} floor={floor} closed>
			{/* exam bed */}
			<B p={[-1.5, 0.45, -2.2]} s={[2.4, 0.18, 1.0]} m={std('#e9eef0', 0.5)} />
			<B p={[-1.5, 0.6, -2.2]} s={[2.3, 0.14, 0.9]} m={std('#6aa7c9', 0.8)} round={0.05} />
			{[-2.5, -0.5].map((x) => (
				<B key={x} p={[x, 0.2, -2.2]} s={[0.1, 0.4, 0.8]} m={std('#999', 0.3, 0.6)} />
			))}
			{/* chart on the wall: a number "1" circled */}
			<mesh position={[1.4, 2.1, -3.38]} material={mat('chart', () => new THREE.MeshBasicMaterial({map: ctex('chart', 256, 320, (c, W, H) => {
				c.fillStyle = '#fbfbf6';
				c.fillRect(0, 0, W, H);
				c.fillStyle = '#334';
				c.font = 'bold 26px sans-serif';
				c.fillText('PATIENT: LEO', 20, 40);
				c.fillText('DAYS LEFT:', 20, 90);
				c.fillStyle = '#d22';
				c.font = 'bold 110px sans-serif';
				c.fillText('1', 105, 220);
				c.strokeStyle = '#d22';
				c.lineWidth = 6;
				c.beginPath();
				c.arc(133, 182, 62, 0, PI * 2);
				c.stroke();
				c.fillStyle = '#334';
				c.font = 'bold 30px sans-serif';
				c.fillText('???', 100, 290);
			})}))}>
				<planeGeometry args={[0.8, 1.0]} />
			</mesh>
			{/* heart monitor */}
			<B p={[-3.3, 1.3, -2.6]} s={[0.7, 0.55, 0.4]} m={std('#2b2f36', 0.5)} />
			<mesh position={[-3.3, 1.3, -2.39]} material={glow([0.2, 1.4, 0.5])}>
				<planeGeometry args={[0.55, 0.38]} />
			</mesh>
			<NightWindow p={[3.85, 1.9, -1]} night={0} />
			<mesh position={[0, 3.65, 0]} material={glow([1.6, 1.6, 1.6])}>
				<boxGeometry args={[2.5, 0.06, 0.5]} />
			</mesh>
			{children}
		</Room>
	);
};
