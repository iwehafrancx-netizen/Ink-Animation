/**
 * "Willow Lake" - the summer lake town of "The Sleep Swap" (remake). Roblox toy scale: kid 1.5 m, door 2.3 m.
 * Road along z (x -3.5..3.5). East: Sam's house (front wall x = 9.5, door at z = 6) + real Roblox neighbour houses.
 * West: a park lawn, a sand beach, the lake (water from x = -16) with a wooden pier, and the mayor's white mansion
 * (front x = -11, door z = -16, porch deck top MAYOR_DECK) on its own lawn.
 */
import React from 'react';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {Frame, noise, plankTex, Room, shingleTex, sidingTex, tm, wallpaper} from '../numbers/Winter';
import {AlarmClock, Bathtub, CoffeePot} from '../town2/Props';

const PI = Math.PI;
const ST = 0.3;
const hash = (x: number) => {
	const s = Math.sin(x * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const SAM_FRONT = 9.5;
export const SAM_Z = 6;
export const MAYOR_FRONT = -11;
export const MAYOR_Z = -16;
export const MAYOR_DECK = 0.45;

// ---------------------------------------------------------------- textures
const grassTex = (rep: [number, number]) =>
	ctex('lgrass', 512, 512, (c, W, H) => {
		c.fillStyle = '#6fae4a';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 50; i++) {
			const x = Math.random() * W;
			const y = Math.random() * H;
			const g = c.createRadialGradient(x, y, 0, x, y, 40 + Math.random() * 90);
			g.addColorStop(0, Math.random() > 0.5 ? 'rgba(140,200,90,0.35)' : 'rgba(70,130,50,0.3)');
			g.addColorStop(1, 'rgba(0,0,0,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, W, H);
		}
		noise(c, W, H, 9000, 0.35, '#4f8a35');
		noise(c, W, H, 5000, 0.3, '#9ad26a');
	}, rep);
const roadTex = (rep: [number, number]) =>
	ctex('lroad', 512, 512, (c, W, H) => {
		c.fillStyle = '#4d5157';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 9000, 0.35, '#34373c');
		noise(c, W, H, 3000, 0.25, '#7a7f87');
		c.fillStyle = '#f2f2ee';
		for (const x of [0.03, 0.97]) c.fillRect(x * W - 4, 0, 8, H);
		c.fillStyle = '#f0c93a';
		for (let y = 0; y < H; y += 128) c.fillRect(W / 2 - 5, y + 20, 10, 70);
	}, rep);
const sandTex = (rep: [number, number]) =>
	ctex('lsand', 256, 256, (c, W, H) => {
		c.fillStyle = '#e8d3a0';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 5000, 0.35, '#c9b07a');
		noise(c, W, H, 2000, 0.4, '#fff3d0');
	}, rep);
const waterTex = (t: number) => {
	const tx = ctex('lwater', 256, 256, (c, W, H) => {
		c.fillStyle = '#3f8fc4';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 260; i++) {
			c.fillStyle = `rgba(255,255,255,${0.08 + Math.random() * 0.22})`;
			c.fillRect(Math.random() * W, Math.random() * H, 6 + Math.random() * 22, 2);
		}
		noise(c, W, H, 2000, 0.15, '#2a6e9e');
	}, [40, 40]);
	tx.offset.set((t * 0.004) % 1, (t * 0.009) % 1);
	return tx;
};
const brickTex = () =>
	ctex('lbrick', 128, 128, (c, W, Hh) => {
		c.fillStyle = '#d9d2c8';
		c.fillRect(0, 0, W, Hh);
		for (let y = 0; y < Hh; y += 16)
			for (let x = (y / 16) % 2 ? -16 : 0; x < W; x += 32) {
				c.fillStyle = `hsl(10, 45%, ${34 + Math.random() * 10}%)`;
				c.fillRect(x + 2, y + 2, 28, 12);
			}
	}, [2, 2]);
const signTex = (key: string, lines: string[], bg: string, fg: string, w = 512, h = 256) =>
	ctex(key, w, h, (c, W, H) => {
		c.fillStyle = bg;
		c.fillRect(0, 0, W, H);
		c.strokeStyle = fg;
		c.lineWidth = 8;
		c.strokeRect(10, 10, W - 20, H - 20);
		c.fillStyle = fg;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		lines.forEach((l, i) => {
			c.font = `900 ${i === 0 ? 64 : 34}px Montserrat, sans-serif`;
			c.fillText(l, W / 2, H * ((i + 1) / (lines.length + 1)) + (i === 0 ? -8 : 6));
		});
	});

// ---------------------------------------------------------------- outdoor pieces
export const Tree: React.FC<{p: V3; s?: number; tone?: number}> = ({p, s = 1, tone = 0}) => {
	const leaf = std(['#4f9a3a', '#5aa83f', '#3f8a35'][tone % 3], 0.85);
	return (
		<group position={p} scale={s}>
			<mesh position={[0, 1.3, 0]} material={std('#7a5232', 0.9)} castShadow>
				<cylinderGeometry args={[0.16, 0.24, 2.6, 8]} />
			</mesh>
			{[[0, 3.1, 0, 1.4], [0.8, 2.7, 0.3, 1.0], [-0.7, 2.8, -0.2, 1.05], [0.1, 2.6, -0.8, 0.95], [-0.2, 3.8, 0.3, 0.95]].map(([x, y, z, r], i) => (
				<mesh key={i} position={[x, y, z]} material={leaf} castShadow>
					<icosahedronGeometry args={[r, 1]} />
				</mesh>
			))}
		</group>
	);
};
const Boat: React.FC<{p: V3; yaw: number; col: string; t: number}> = ({p, yaw, col, t}) => (
	<group position={[p[0], p[1] + Math.sin(t * 1.3 + p[2]) * 0.04, p[2]]} rotation={[Math.sin(t * 1.1 + p[0]) * 0.04, yaw, Math.sin(t * 0.9) * 0.05]}>
		<B p={[0, 0.25, 0]} s={[1.2, 0.5, 3.0]} m={std(col, 0.5)} round={0.2} />
		<B p={[0, 0.42, 0]} s={[0.95, 0.2, 2.7]} m={std('#8a5a32', 0.7)} round={0.05} />
		<B p={[0, 0.48, 0.2]} s={[1.0, 0.08, 0.3]} m={std('#a06a3a', 0.7)} />
	</group>
);
const SailBoat: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={[p[0], p[1] + Math.sin(t * 1.2) * 0.05, p[2] + t * 0.15]} rotation={[0, 0.3, Math.sin(t) * 0.04]}>
		<B p={[0, 0.3, 0]} s={[1.4, 0.6, 4.0]} m={std('#ffffff', 0.4)} round={0.25} />
		<mesh position={[0, 3.0, 0]} material={std('#dddddd', 0.4, 0.5)}>
			<cylinderGeometry args={[0.05, 0.05, 5, 6]} />
		</mesh>
		<mesh position={[0.02, 2.9, -0.8]} rotation={[0, PI / 2, 0]} material={std('#e8534a', 0.8)}>
			<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(0, -2), new THREE.Vector2(1.6, -2), new THREE.Vector2(0, 2.2)])]} />
		</mesh>
	</group>
);
/** wooden pier from the beach into the lake along -x */
const Pier: React.FC<{z: number; x0: number; len: number}> = ({z, x0, len}) => {
	const wood = tm('pier', plankTex('pier', '#a07a52', [1, len / 2]), 0.8);
	return (
		<group>
			<B p={[x0 - len / 2, 0.22, z]} s={[len, 0.12, 2.2]} m={wood} />
			{Array.from({length: Math.floor(len / 2.4) + 1}, (_, i) => [-1, 1].map((s) => (
				<mesh key={`${i}${s}`} position={[x0 - i * 2.4, -0.4, z + s * 1.05]} material={std('#6a4a2a', 0.9)} castShadow>
					<cylinderGeometry args={[0.12, 0.12, 1.4, 8]} />
				</mesh>
			)))}
			{/* a fishing rod + bucket on the end */}
			<B p={[x0 - len + 0.6, 0.45, z + 0.6]} s={[0.35, 0.34, 0.35]} m={std('#3a7ac8', 0.5)} round={0.05} />
		</group>
	);
};
const Flag: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		<mesh position={[0, 3.5, 0]} material={std('#e8e8e8', 0.3, 0.6)}>
			<cylinderGeometry args={[0.05, 0.07, 7, 8]} />
		</mesh>
		{Array.from({length: 6}, (_, i) => (
			<B key={i} p={[0.0, 6.3, 0.2 + i * 0.2]} r={[0, Math.sin(t * 4 - i * 0.8) * 0.25, 0]} s={[0.04, 0.9, 0.21]} m={std(i % 2 ? '#2f6fd0' : '#ffffff', 0.8)} />
		))}
	</group>
);
const LWindow: React.FC<{p: V3; w?: number; h?: number; night: number; shutter?: string; box?: boolean}> = ({p, w = 1.3, h = 1.4, night, shutter = '#3a6a8a', box = true}) => {
	const warm = new THREE.Color('#ffd28a').multiplyScalar(0.6 + night * 1.3).toArray() as [number, number, number];
	return (
		<group position={p}>
			<B p={[0, 0, 0]} s={[w + 0.2, h + 0.2, 0.08]} m={std('#fbfaf5', 0.6)} />
			<mesh position={[0, 0, 0.05]} material={night > 0.3 ? glow(warm) : std('#8fb6d8', 0.12, 0.25)}>
				<planeGeometry args={[w, h]} />
			</mesh>
			<B p={[0, 0, 0.07]} s={[0.07, h, 0.04]} m={std('#fbfaf5', 0.6)} />
			<B p={[0, 0, 0.07]} s={[w, 0.07, 0.04]} m={std('#fbfaf5', 0.6)} />
			<B p={[-w / 2 - 0.3, 0, 0.04]} s={[0.36, h + 0.1, 0.05]} m={std(shutter, 0.7)} />
			<B p={[w / 2 + 0.3, 0, 0.04]} s={[0.36, h + 0.1, 0.05]} m={std(shutter, 0.7)} />
			{box && (
				<group position={[0, -h / 2 - 0.2, 0.2]}>
					<B p={[0, 0, 0]} s={[w + 0.2, 0.25, 0.3]} m={std('#8a5a32', 0.8)} />
					{Array.from({length: 7}, (_, i) => (
						<mesh key={i} position={[-w / 2 + 0.1 + i * ((w - 0.2) / 6), 0.2, 0]} material={std(['#e8534a', '#f0c93a', '#e070b0', '#ffffff'][i % 4], 0.8)}>
							<icosahedronGeometry args={[0.1, 0]} />
						</mesh>
					))}
				</group>
			)}
		</group>
	);
};
/** Sam's clapboard house; local front = +z, door at x = 0 */
export const LakeHouse: React.FC<{pos: V3; yaw: number; col: string; night: number; w?: number; d?: number; doorOpen?: number; name?: string}> = ({pos, yaw, col, night, w = 12, d = 9, doorOpen = 0, name}) => {
	const H = 4.4;
	const wall = tm(`lwall${col}`, sidingTex(col, [w / 2, H / 2]));
	const roof = tm('lroof', shingleTex([6, 3]));
	const trim = std('#fbfaf5', 0.6);
	const slope = Math.atan2(2.6, d / 2);
	const rl = Math.hypot(2.6, d / 2) + 0.5;
	return (
		<group position={pos} rotation={[0, yaw, 0]}>
			<B p={[0, 0.18, 0]} s={[w + 0.2, 0.36, d + 0.2]} m={std('#8a8d92', 0.9)} />
			<B p={[0, 0.36 + H / 2, -0.1]} s={[w, H, d - 0.2]} m={wall} round={0.02} />
			{[1, -1].map((s) => (
				<mesh key={s} position={[(s * w) / 2, 0.36 + H, 0]} rotation={[0, (s * PI) / 2, 0]} material={wall}>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, 2.6)])]} />
				</mesh>
			))}
			{[1, -1].map((s) => (
				<group key={s} position={[0, 0.36 + H + 1.3, (s * d) / 4]} rotation={[s * slope, 0, 0]}>
					<B p={[0, 0, 0]} s={[w + 0.9, 0.22, rl]} m={roof} />
				</group>
			))}
			<B p={[0, 0.36 + H - 0.1, d / 2 + 0.05]} s={[w + 0.4, 0.2, 0.12]} m={trim} />
			<B p={[w / 2 - 2.2, 0.36 + H + 2.2, -1.0]} s={[1.0, 2.4, 1.0]} m={tm('lbrick', brickTex())} />
			{/* door */}
			<group position={[0, 0.36, d / 2 - 0.08]}>
				<B p={[0, 1.2, 0]} s={[1.5, 2.5, 0.12]} m={trim} />
				<group position={[-0.62, 0, 0.08]} rotation={[0, -doorOpen * 1.4, 0]}>
					<B p={[0.62, 1.15, 0]} s={[1.2, 2.3, 0.08]} m={std('#2f6b8a', 0.5)} />
					<mesh position={[1.05, 1.1, 0.07]} material={std('#e2c25a', 0.25, 0.8)}>
						<sphereGeometry args={[0.05, 10, 8]} />
					</mesh>
				</group>
				{doorOpen > 0 && (
					<mesh position={[0, 1.15, -0.05]} material={glow(new THREE.Color('#ffe2b0').multiplyScalar(0.8).toArray() as [number, number, number])}>
						<planeGeometry args={[1.2, 2.3]} />
					</mesh>
				)}
				<mesh position={[1.0, 2.0, 0.12]} material={glow(night > 0.3 ? [1.8, 1.4, 0.8] : [1.1, 1.0, 0.85])}>
					<sphereGeometry args={[0.09, 10, 8]} />
				</mesh>
				{name && (
					<mesh position={[0, 2.62, 0.08]} material={mat(`nm${name}`, () => new THREE.MeshStandardMaterial({map: signTex(`nm${name}`, [name], '#fbfaf5', '#2a3a4a', 512, 128)}))}>
						<planeGeometry args={[1.4, 0.35]} />
					</mesh>
				)}
			</group>
			<LWindow p={[-3.4, 0.36 + 2.2, d / 2 - 0.03]} night={night} />
			<LWindow p={[3.4, 0.36 + 2.2, d / 2 - 0.03]} night={night} />
			<LWindow p={[-(w / 2) - 0.03, 0.36 + 2.2, 0]} night={night} box={false} />
			{/* small porch roof + steps */}
			<B p={[0, 0.36 + 2.75, d / 2 + 0.7]} s={[2.6, 0.12, 1.4]} m={trim} />
			{[-1.15, 1.15].map((x) => (
				<B key={x} p={[x, 0.36 + 1.35, d / 2 + 1.3]} s={[0.12, 2.7, 0.12]} m={trim} />
			))}
			<group position={[0, 0, d / 2]}>
				<B p={[0, 0.27, 0.35]} s={[2.0, 0.18, 0.7]} m={std('#b9bcc0', 0.8)} />
				<B p={[0, 0.1, 0.85]} s={[2.0, 0.2, 0.5]} m={std('#b9bcc0', 0.8)} />
			</group>
		</group>
	);
};
/** the mayor's white two-storey mansion; local front = +z, door at x = 0, columned porch (deck top MAYOR_DECK) */
export const Mansion: React.FC<{pos: V3; yaw: number; night: number; doorOpen?: number}> = ({pos, yaw, night, doorOpen = 0}) => {
	const w = 17;
	const d = 11;
	const H = 7.4;
	const wall = tm('mwall', sidingTex('#f2efe6', [w / 2, H / 2]));
	const roof = std('#3c4652', 0.7);
	const trim = std('#ffffff', 0.5);
	const slope = Math.atan2(3.0, d / 2);
	const rl = Math.hypot(3.0, d / 2) + 0.6;
	return (
		<group position={pos} rotation={[0, yaw, 0]}>
			<B p={[0, 0.22, 0]} s={[w + 0.4, 0.45, d + 0.4]} m={std('#9a9a96', 0.9)} />
			<B p={[0, 0.45 + H / 2, -0.1]} s={[w, H, d - 0.2]} m={wall} round={0.02} />
			{[1, -1].map((s) => (
				<mesh key={s} position={[(s * w) / 2, 0.45 + H, 0]} rotation={[0, (s * PI) / 2, 0]} material={wall}>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, 3.0)])]} />
				</mesh>
			))}
			{[1, -1].map((s) => (
				<B key={s} p={[0, 0.45 + H + 1.5, (s * d) / 4]} r={[s * slope, 0, 0]} s={[w + 1.0, 0.24, rl]} m={roof} />
			))}
			{/* floor line + windows on two storeys */}
			<B p={[0, 0.45 + 3.6, d / 2 + 0.02]} s={[w, 0.18, 0.1]} m={trim} />
			{[-6.2, -3.4, 3.4, 6.2].map((x) => (
				<group key={x}>
					<LWindow p={[x, 0.45 + 1.9, d / 2 - 0.03]} night={night * 0.15} shutter="#2d3d4f" box={false} h={1.8} w={1.1} />
					<LWindow p={[x, 0.45 + 5.5, d / 2 - 0.03]} night={night * (x === -3.4 ? 1 : 0.1)} shutter="#2d3d4f" box={false} h={1.6} w={1.1} />
				</group>
			))}
			<LWindow p={[0, 0.45 + 5.5, d / 2 - 0.03]} night={0} shutter="#2d3d4f" box={false} h={1.6} w={1.4} />
			{/* columned porch + pediment */}
			<group position={[0, 0, d / 2]}>
				<B p={[0, MAYOR_DECK / 2, 1.4]} s={[8, MAYOR_DECK, 2.8]} m={tm('mdeck', plankTex('md', '#b8a58a', [3, 1]))} />
				{[-3.6, -1.4, 1.4, 3.6].map((x) => (
					<mesh key={x} position={[x, MAYOR_DECK + 1.9, 2.5]} material={trim} castShadow>
						<cylinderGeometry args={[0.2, 0.24, 3.8, 14]} />
					</mesh>
				))}
				<B p={[0, MAYOR_DECK + 3.9, 1.4]} s={[8.4, 0.3, 3.0]} m={trim} />
				<mesh position={[0, MAYOR_DECK + 4.05, 2.92]} material={trim}>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-4.2, 0), new THREE.Vector2(4.2, 0), new THREE.Vector2(0, 1.3)])]} />
				</mesh>
				<mesh position={[0, MAYOR_DECK + 4.45, 2.95]} material={mat('mayorsign', () => new THREE.MeshStandardMaterial({map: signTex('mayorsign', ['MAYOR'], '#ffffff', '#24405e', 512, 128)}))}>
					<planeGeometry args={[1.8, 0.45]} />
				</mesh>
				{[0.15, 0.3].map((y, i) => (
					<B key={y} p={[0, y - 0.07, 3.0 + i * 0.35]} s={[2.6, 0.15, 0.35]} m={std('#c8c4bc', 0.8)} />
				))}
				{/* double door */}
				<B p={[0, MAYOR_DECK + 1.35, -0.06]} s={[2.2, 2.8, 0.12]} m={trim} />
				{[-1, 1].map((s) => (
					<group key={s} position={[s * 0.95, MAYOR_DECK, 0.02]} rotation={[0, s * doorOpen * 1.3, 0]}>
						<B p={[-s * 0.47, 1.3, 0]} s={[0.92, 2.6, 0.08]} m={std('#1f3550', 0.45)} />
						<mesh position={[-s * 0.82, 1.25, 0.06]} material={std('#e2c25a', 0.25, 0.8)}>
							<sphereGeometry args={[0.05, 10, 8]} />
						</mesh>
					</group>
				))}
				{doorOpen > 0 && (
					<mesh position={[0, MAYOR_DECK + 1.3, -0.08]} material={std('#2a2420', 0.9)}>
						<planeGeometry args={[1.9, 2.6]} />
					</mesh>
				)}
				{[-1.6, 1.6].map((x) => (
					<mesh key={x} position={[x, MAYOR_DECK + 2.3, 0.15]} material={glow(night > 0.3 ? [1.8, 1.4, 0.8] : [1.0, 0.95, 0.8])}>
						<sphereGeometry args={[0.13, 12, 8]} />
					</mesh>
				))}
				{/* potted topiaries */}
				{[-3.0, 3.0].map((x) => (
					<group key={x} position={[x, MAYOR_DECK, 2.0]}>
						<B p={[0, 0.25, 0]} s={[0.5, 0.5, 0.5]} m={std('#b0583a', 0.8)} />
						<mesh position={[0, 0.95, 0]} material={std('#3f8a35', 0.85)}>
							<sphereGeometry args={[0.45, 14, 10]} />
						</mesh>
					</group>
				))}
			</group>
		</group>
	);
};
const Duck: React.FC<{p: V3; t: number; ph: number}> = ({p, t, ph}) => (
	<group position={[p[0] + Math.sin(t * 0.3 + ph) * 1.5, p[1] + Math.sin(t * 2 + ph) * 0.02, p[2] + Math.cos(t * 0.3 + ph) * 1.5]} rotation={[0, t * 0.3 + ph + PI / 2, 0]}>
		<mesh scale={[0.18, 0.12, 0.26]} material={std('#f6f2e6', 0.7)}>
			<sphereGeometry args={[1, 12, 8]} />
		</mesh>
		<mesh position={[0, 0.16, 0.16]} material={std('#2f7a4a', 0.6)}>
			<sphereGeometry args={[0.09, 10, 8]} />
		</mesh>
		<B p={[0, 0.15, 0.27]} s={[0.06, 0.03, 0.08]} m={std('#f0a020', 0.6)} />
	</group>
);
/** the whole lake street */
export const LakeStreet: React.FC<{t: number; night: number; samDoor?: number; mayorDoor?: number; sign?: string[]; children?: React.ReactNode}> = ({t, night, samDoor = 0, mayorDoor = 0, sign = ['WILLOW LAKE', 'whose body are you today?'], children}) => (
	<group>
		{/* water, beach, grass, road, sidewalks */}
		<mesh rotation={[-PI / 2, 0, 0]} position={[-80, -0.22, 0]} material={mat(`water`, () => new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.15, metalness: 0.1}))} receiveShadow>
			<planeGeometry args={[160, 240]} />
		</mesh>
		<mesh rotation={[-PI / 2, 0, 0]} position={[-80, -0.215, 0]}>
			<planeGeometry args={[160, 240]} />
			<meshStandardMaterial map={waterTex(t)} roughness={0.12} metalness={0.15} transparent opacity={0.92} />
		</mesh>
		<mesh rotation={[-PI / 2, 0, 0]} position={[44, 0, 0]} receiveShadow material={tm('lgrassg', grassTex([30, 60]), 0.95)}>
			<planeGeometry args={[112, 240]} />
		</mesh>
		<mesh rotation={[-PI / 2 + 0.07, 0, 0]} position={[-14.0, -0.11, 0]} receiveShadow material={tm('lsandg', sandTex([3, 60]), 0.95)}>
			<planeGeometry args={[4.0, 240]} />
		</mesh>
		{/* the mayor's lawn on its own little peninsula */}
		<B p={[-22, -0.11, MAYOR_Z]} s={[20, 0.22, 26]} m={tm('lgrassm', grassTex([5, 6]), 0.95)} round={0.01} />
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow material={tm('lroadm', roadTex([1, 18]), 0.8)}>
			<planeGeometry args={[7, 240]} />
		</mesh>
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[s * 4.4, 0.06, 0]} s={[1.8, 0.12, 240]} m={std('#c9c6bf', 0.9)} round={0.01} />
				<B p={[s * 3.55, 0.09, 0]} s={[0.22, 0.18, 240]} m={std('#a3a39e', 0.9)} round={0.01} />
			</group>
		))}
		{/* path to Sam's door, path + gate to the mansion */}
		<B p={[7.4, 0.04, SAM_Z]} s={[3.8, 0.08, 1.6]} m={std('#c2b8a6', 0.9)} round={0.01} />
		<B p={[-7.7, 0.04, MAYOR_Z]} s={[5.0, 0.08, 2.4]} m={std('#c2b8a6', 0.9)} round={0.01} />
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[-5.8, 0.7, MAYOR_Z + s * 1.5]} s={[0.4, 1.4, 0.4]} m={std('#efe9dc', 0.7)} />
				{/* hedges along the mansion lawn */}
				<B p={[-5.8, 0.55, MAYOR_Z + s * 7.2]} s={[0.9, 1.1, 11]} m={std('#3a7a35', 0.95)} round={0.3} />
			</group>
		))}
		<LakeHouse pos={[SAM_FRONT + 4.5, 0, SAM_Z]} yaw={-PI / 2} col="#f2d27a" night={night} doorOpen={samDoor} name="THE PARKERS" />
		<LakeHouse pos={[SAM_FRONT + 4.5, 0, SAM_Z + 17]} yaw={-PI / 2} col="#8fc0d8" night={night} />
		<LakeHouse pos={[SAM_FRONT + 4.5, 0, SAM_Z - 17]} yaw={-PI / 2} col="#e89a8a" night={night} />
		<LakeHouse pos={[SAM_FRONT + 4.5, 0, SAM_Z - 34]} yaw={-PI / 2} col="#b8d89a" night={night} />
		<LakeHouse pos={[SAM_FRONT + 4.5, 0, SAM_Z + 34]} yaw={-PI / 2} col="#d8b8e8" night={night} />
		<Mansion pos={[MAYOR_FRONT - 5.5, 0, MAYOR_Z]} yaw={PI / 2} night={night} doorOpen={mayorDoor} />
		<Flag p={[-8.6, 0, MAYOR_Z - 5.5]} t={t} />
		{/* fences in front of the east houses (gaps at the paths) */}
		{[-11.5, 0.5, 11.5, 23.5, -22.5].map((z) => (
			<RbModel key={`f${z}`} id={MODEL.fence} pos={[6.0, 0, z]} yaw={PI / 2} scale={ST * 0.9} />
		))}
		<RbModel id={MODEL.mailbox} pos={[5.9, 0, SAM_Z - 2.6]} yaw={-PI / 2} />
		<RbModel id={MODEL.mailbox} pos={[-5.6, 0, MAYOR_Z - 2.6]} yaw={PI / 2} />
		<RbModel id={MODEL.flowerBed} pos={[8.6, 0, SAM_Z + 3.2]} yaw={PI / 2} scale={ST * 0.45} />
		<RbModel id={MODEL.flowerBed} pos={[8.6, 0, SAM_Z - 3.4]} yaw={PI / 2} scale={ST * 0.45} />
		{[-28, -9, 10, 29].map((z, i) => (
			<RbModel key={`l${z}`} id={MODEL.lamp} pos={[i % 2 ? 5.4 : -5.4, 0, z]} yaw={i % 2 ? -PI / 2 : PI / 2} />
		))}
		{/* the park strip by the lake: benches, picnic tables, trees, flowers */}
		<RbModel id={MODEL.bench} pos={[-6.4, 0, 3]} yaw={PI / 2} />
		<RbModel id={MODEL.bench} pos={[-6.4, 0, 15]} yaw={PI / 2} />
		<RbModel id={MODEL.picnic} pos={[-9.5, 0, 9]} yaw={0} />
		<RbModel id={MODEL.trash} pos={[-6.2, 0, 6.2]} />
		<RbModel id={MODEL.flowerBush} pos={[-8.2, 0, 19]} scale={ST * 0.3} />
		<RbModel id={MODEL.bush} pos={[-7.0, 0, -2.6]} scale={ST * 0.5} />
		{[
			[-10, -1, 1], [-11, 13, 1.1], [-9, 22, 0.9], [-10, 30, 1.2], [17, -6, 1.1], [18, 13, 1.0], [16, 30, 1.2], [-16, MAYOR_Z - 11, 1.3], [-14, MAYOR_Z + 10.5, 1.1],
			[24, 0, 1.3], [24, 20, 1.2], [-9, 40, 1.1], [8, 46, 1.2],
		].map(([x, z, s], i) => (
			<Tree key={`t${i}`} p={[x, 0, z]} s={s} tone={i} />
		))}
		{/* welcome sign: the rule of the town, in the world */}
		<group position={[-6.3, 0, -3.8]} rotation={[0, PI / 2, 0]}>
			{[-1, 1].map((s) => (
				<B key={s} p={[s * 1.1, 0.8, 0]} s={[0.12, 1.6, 0.12]} m={std('#6a4a2a', 0.8)} />
			))}
			<mesh position={[0, 1.55, 0.08]} material={mat(`wsign${sign.join()}`, () => new THREE.MeshStandardMaterial({map: signTex(`wsign${sign.join()}`, sign, '#2f6b4a', '#fff6d8')}))}>
				<planeGeometry args={[2.6, 1.3]} />
			</mesh>
			<B p={[0, 1.55, 0]} s={[2.7, 1.4, 0.1]} m={std('#2f6b4a', 0.8)} />
		</group>
		<Pier z={9} x0={-14.5} len={12} />
		<Boat p={[-19, -0.22, 12.5]} yaw={0.4} col="#d8483a" t={t} />
		<Boat p={[-20.5, -0.22, 5.5]} yaw={-0.3} col="#3a7ac8" t={t + 2} />
		<SailBoat p={[-42, -0.22, 2]} t={t} />
		<SailBoat p={[-60, -0.22, 26]} t={t + 3} />
		<Duck p={[-22, -0.2, 18]} t={t} ph={0} />
		<Duck p={[-23, -0.2, 19]} t={t} ph={0.5} />
		<Duck p={[-21.5, -0.2, 19.5]} t={t} ph={1.1} />
		{/* far shore: hills + trees so the lake has an end */}
		{Array.from({length: 12}, (_, i) => (
			<mesh key={`h${i}`} position={[-110, -6, -90 + i * 18]} scale={[16, 14 + (i % 3) * 4, 14]} material={std(i % 2 ? '#5f9a4a' : '#6aa652', 0.95)}>
				<sphereGeometry args={[1, 14, 10]} />
			</mesh>
		))}
		{children}
	</group>
);

// ---------------------------------------------------------------- interiors (film sets, open towards +z unless closed)
const LakeView: React.FC<{p: V3; night: number; w?: number; h?: number; curtain?: string}> = ({p, night, w = 1.5, h = 1.6, curtain = '#3a6aa8'}) => (
	<group position={p}>
		<B p={[0, 0, 0]} s={[w + 0.24, h + 0.24, 0.12]} m={std('#f4f1ea', 0.6)} />
		<mesh position={[0, 0.1, 0.07]} material={glow(night > 0.5 ? [0.05, 0.09, 0.22] : [0.72, 0.88, 1.05])}>
			<planeGeometry args={[w, h - 0.2]} />
		</mesh>
		{/* the lake + far trees painted in */}
		<mesh position={[0, -h / 2 + 0.35, 0.072]} material={glow(night > 0.5 ? [0.08, 0.14, 0.3] : [0.3, 0.62, 0.9])}>
			<planeGeometry args={[w, 0.4]} />
		</mesh>
		<mesh position={[0, -h / 2 + 0.6, 0.073]} material={glow(night > 0.5 ? [0.05, 0.1, 0.08] : [0.35, 0.62, 0.3])}>
			<planeGeometry args={[w, 0.12]} />
		</mesh>
		<B p={[0, 0, 0.1]} s={[0.07, h, 0.05]} m={std('#f4f1ea', 0.6)} />
		<B p={[0, -h / 2 - 0.1, 0.16]} s={[w + 0.4, 0.07, 0.25]} m={std('#f4f1ea', 0.6)} />
		<B p={[-w / 2 - 0.25, 0.05, 0.16]} s={[0.4, h + 0.4, 0.06]} m={std(curtain, 0.95)} round={0.02} />
		<B p={[w / 2 + 0.25, 0.05, 0.16]} s={[0.4, h + 0.4, 0.06]} m={std(curtain, 0.95)} round={0.02} />
	</group>
);
const Poster: React.FC<{p: V3; text: string[]; bg: string; fg: string; w?: number; h?: number; r?: number}> = ({p, text, bg, fg, w = 0.8, h = 1.0, r = 0}) => (
	<mesh position={p} rotation={[0, r, 0]} material={mat(`pst${text.join()}`, () => new THREE.MeshStandardMaterial({map: signTex(`pst${text.join()}`, text, bg, fg, 400, 500)}))}>
		<planeGeometry args={[w, h]} />
	</mesh>
);
/** Sam's room: bedroom on the left (bed head against the left wall at x = -4.4), bathroom through a wide doorway on the right (x > 1.2) */
export const SAM_BED = {x0: -4.3, x1: -2.0, z: -1.9, top: 0.62};
export const TUB: V3 = [3.2, 0, -2.1];
export const SamRoom: React.FC<{night: number; children?: React.ReactNode}> = ({night, children}) => {
	const wall = tm('srwall', wallpaper('sr', '#cfe2ef', '#c2d8e8', [6, 2]));
	const floor = tm('srfloor', plankTex('srf', '#b08458', [8, 8]), 0.6);
	const tile = tm('srtile', ctex('srtile', 128, 128, (c, W, H) => {
		c.fillStyle = '#f4f6f6';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = '#b8c8cc';
		c.lineWidth = 3;
		for (let i = 0; i <= 4; i++) {
			c.beginPath();
			c.moveTo((i * W) / 4, 0);
			c.lineTo((i * W) / 4, H);
			c.moveTo(0, (i * H) / 4);
			c.lineTo(W, (i * H) / 4);
			c.stroke();
		}
	}, [6, 3]), 0.3);
	return (
		<Room w={9.2} d={6} h={3.6} wall={wall} floor={floor}>
			{/* dividing wall with a wide doorway between bedroom and bathroom */}
			<B p={[1.2, 1.8, -2.25]} s={[0.16, 3.6, 1.5]} m={wall} />
			<B p={[1.2, 3.1, 0]} s={[0.16, 1.0, 3.0]} m={wall} />
			<B p={[2.9, 1.8, -2.98]} s={[3.3, 3.6, 0.05]} m={tile} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[2.9, 0.006, -0.5]} material={tile}>
				<planeGeometry args={[3.3, 5]} />
			</mesh>
			<Bathtub p={TUB} />
			<B p={[4.3, 0.45, 0.3]} s={[0.5, 0.9, 0.9]} m={std('#ffffff', 0.3)} round={0.06} />
			<B p={[4.45, 1.65, 0.3]} s={[0.05, 0.9, 0.7]} m={std('#cfe8f6', 0.05, 0.6)} />
			<B p={[2.0, 0.02, -1.0]} s={[0.9, 0.02, 0.6]} m={std('#6ab0d8', 0.95)} />
			{/* bed: head against the left wall */}
			<B p={[(SAM_BED.x0 + SAM_BED.x1) / 2 + 0.1, 0.25, SAM_BED.z]} s={[2.4, 0.5, 1.3]} m={std('#7a5232', 0.6)} />
			<B p={[(SAM_BED.x0 + SAM_BED.x1) / 2 + 0.1, 0.55, SAM_BED.z]} s={[2.3, 0.14, 1.22]} m={std('#ffffff', 0.8)} round={0.05} />
			<B p={[SAM_BED.x0 - 0.05, 0.75, SAM_BED.z]} s={[0.1, 1.5, 1.35]} m={std('#7a5232', 0.6)} />
			<B p={[SAM_BED.x0 + 0.35, 0.68, SAM_BED.z]} s={[0.45, 0.14, 0.9]} m={std('#ffffff', 0.85)} round={0.06} />
			{/* nightstand, lamp, desk, posters, rug, toys */}
			<B p={[-3.9, 0.3, -0.75]} s={[0.5, 0.6, 0.5]} m={std('#8a5a32', 0.6)} />
			<mesh position={[-3.9, 0.85, -0.75]} material={glow(night > 0.5 ? [1.8, 1.4, 0.8] : [1.2, 1.1, 0.9])}>
				<sphereGeometry args={[0.12, 12, 8]} />
			</mesh>
			<B p={[-0.6, 0.75, -2.7]} s={[1.4, 0.08, 0.6]} m={std('#8a5a32', 0.6)} />
			{[-1.2, 0.0].map((x) => (
				<B key={x} p={[x, 0.37, -2.7]} s={[0.08, 0.74, 0.5]} m={std('#8a5a32', 0.6)} />
			))}
			<LakeView p={[-1.4, 1.95, -2.9]} night={night} />
			<Poster p={[-3.0, 2.1, -2.93]} text={['ROCKET', 'LEAGUE']} bg="#2a3a6a" fg="#ffd83a" />
			<Poster p={[0.4, 2.2, -2.93]} text={['SHARKS', 'WEEK']} bg="#1f6a8a" fg="#ffffff" w={0.6} h={0.8} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[-2.0, 0.008, 0.3]} material={std('#e8a23a', 0.95)}>
				<circleGeometry args={[1.2, 32]} />
			</mesh>
			<B p={[-0.2, 0.15, 0.6]} s={[0.4, 0.3, 0.3]} m={std('#d8483a', 0.6)} round={0.05} />
			<mesh position={[0.3, 0.12, 1.0]} material={std('#3a8ad8', 0.5)}>
				<sphereGeometry args={[0.12, 14, 10]} />
			</mesh>
			<mesh position={[-1.5, 3.3, -0.5]} material={glow(night > 0.5 ? [0.6, 0.55, 0.45] : [1.5, 1.45, 1.35])}>
				<sphereGeometry args={[0.2, 14, 10]} />
			</mesh>
			<pointLight position={[-1.5, 2.9, 0.5]} color={night > 0.5 ? '#9fb0ff' : '#fff2dc'} intensity={night > 0.5 ? 3 : 7} distance={10} />
			{children}
		</Room>
	);
};
/** school hallway: lockers along the back wall, trophy case, bulletin board */
export const Hallway: React.FC<{children?: React.ReactNode}> = ({children}) => {
	const wall = std('#e8e1c8', 0.9);
	const floor = tm('hfloor', ctex('htile', 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++)
			for (let x = 0; x < 2; x++) {
				c.fillStyle = (x + y) % 2 ? '#e4e0d4' : '#3a6aa8';
				c.fillRect((x * W) / 2, (y * H) / 2, W / 2, H / 2);
			}
	}, [14, 10]), 0.35);
	return (
		<Room w={12} d={7} h={3.8} wall={wall} floor={floor}>
			{Array.from({length: 16}, (_, i) => (
				<group key={i} position={[-5.2 + i * 0.62, 0, -3.25]}>
					<B p={[0, 1.0, 0]} s={[0.58, 2.0, 0.45]} m={std(i % 5 === 3 ? '#d8483a' : '#2f6fb0', 0.45, 0.3)} round={0.01} />
					{[1.6, 1.68, 1.76].map((y) => (
						<B key={y} p={[0, y, 0.23]} s={[0.3, 0.02, 0.01]} m={std('#1a2a3a', 0.6)} />
					))}
					<B p={[0.2, 1.0, 0.235]} s={[0.04, 0.12, 0.02]} m={std('#c8c8c8', 0.3, 0.8)} />
				</group>
			))}
			<B p={[0, 2.85, -3.4]} s={[4, 0.9, 0.04]} m={std('#b07a4a', 0.9)} />
			<Poster p={[-1.2, 2.85, -3.37]} text={['SCIENCE', 'FAIR FRI']} bg="#fff3b0" fg="#2a3a6a" w={0.9} h={0.7} />
			<Poster p={[0.0, 2.85, -3.37]} text={['SWAP', 'SAFETY!']} bg="#ffffff" fg="#d8483a" w={0.9} h={0.7} />
			<Poster p={[1.2, 2.85, -3.37]} text={['GO', 'LAKERS']} bg="#2f6b4a" fg="#ffffff" w={0.9} h={0.7} />
			<RbModel id={MODEL.trophy} pos={[5.3, 1.0, -2.6]} yaw={0} scale={ST * 0.5} />
			<B p={[5.3, 0.5, -2.6]} s={[0.9, 1.0, 0.7]} m={std('#8a5a32', 0.6)} />
			<RbModel id={MODEL.clock} pos={[-5.9, 2.6, -1.0]} yaw={PI / 2} />
			<RbModel id={MODEL.vending} pos={[-5.3, 0, 0.6]} yaw={PI / 2} scale={ST * 0.85} />
			{[-3, 0, 3].map((x) => (
				<mesh key={x} position={[x, 3.7, -0.5]} material={glow([1.6, 1.6, 1.5])}>
					<boxGeometry args={[1.8, 0.06, 0.4]} />
				</mesh>
			))}
			<pointLight position={[0, 3.2, 1]} color="#fff6e8" intensity={6} distance={12} />
			{children}
		</Room>
	);
};
const calTex = () =>
	ctex('awake-cal2', 512, 600, (c, W) => {
		c.fillStyle = '#fbf8ef';
		c.fillRect(0, 0, W, 600);
		c.fillStyle = '#c0392b';
		c.fillRect(0, 0, W, 96);
		c.fillStyle = '#fff';
		c.font = '900 64px Montserrat';
		c.textAlign = 'center';
		c.fillText('JULY', W / 2, 72);
		c.textBaseline = 'middle';
		for (let r = 0; r < 5; r++)
			for (let k = 0; k < 7; k++) {
				const x = 10 + k * 70;
				const y = 110 + r * 96;
				c.strokeStyle = '#2a2a2a';
				c.lineWidth = 3;
				c.strokeRect(x, y, 68, 92);
				c.strokeStyle = '#d02a2a';
				c.lineWidth = 6;
				c.beginPath();
				c.moveTo(x + 8, y + 10);
				c.lineTo(x + 60, y + 82);
				c.moveTo(x + 60, y + 10);
				c.lineTo(x + 8, y + 82);
				c.stroke();
				c.fillStyle = '#1a1a1a';
				c.font = '900 15px Montserrat';
				c.fillText('AWAKE', x + 34, y + 46);
			}
	});
/** the mayor's grand bedroom: giant four-poster bed (head at the left wall x = -4.3), alarm clocks everywhere, a long
 * sideboard with twenty coffee pots on the right, the AWAKE calendar on the back wall, his portrait, a chandelier */
export const MBED = {x0: -4.3, x1: -1.4, z: -1.6, top: 0.78};
export const MayorRoom: React.FC<{t: number; ring?: boolean; night?: number; children?: React.ReactNode}> = ({t, ring, night = 0, children}) => {
	const wall = tm('mrwall', wallpaper('mr', '#7a2f3a', '#6e2833', [6, 2]));
	const floor = tm('mrfloor', plankTex('mrf', '#6a4428', [8, 8]), 0.45);
	const wood = std('#4a2a18', 0.45);
	const cols = ['#d23a2a', '#2f6fd0', '#e8b82a', '#3aa36a', '#8a4ad0', '#e06a9a'];
	const clocks: [V3, number][] = [];
	for (let i = 0; i < 34; i++) {
		const spots: [V3, number][] = [
			[[-4.0 + hash(i * 3.1) * 0.45, 0.72, -3.0 + hash(i * 1.7) * 0.25], 0.3],
			[[-0.7 + hash(i * 2.3) * 0.5, 0.72, -3.0 + hash(i * 5.9) * 0.25], -0.2],
			[[-3.5 + hash(i * 7.7) * 6.0, 0.0, 0.2 + hash(i * 4.2) * 1.8], (hash(i) - 0.5) * 1.2],
			[[-1.8 + hash(i * 6.1) * 2.6, MBED.top + 0.05, -0.75], (hash(i * 9) - 0.5) * 0.6],
			[[-4.4 + hash(i * 8.3) * 1.2, 2.32, -3.15], 0],
		];
		clocks.push(spots[i % 5]);
	}
	return (
		<Room w={10} d={6.6} h={4.2} wall={wall} floor={floor}>
			{/* four-poster bed */}
			<B p={[(MBED.x0 + MBED.x1) / 2, 0.3, MBED.z]} s={[3.0, 0.6, 2.2]} m={wood} />
			<B p={[(MBED.x0 + MBED.x1) / 2, MBED.top - 0.1, MBED.z]} s={[2.9, 0.2, 2.1]} m={std('#f4efe4', 0.7)} round={0.06} />
			<B p={[MBED.x0 - 0.1, 1.2, MBED.z]} s={[0.14, 2.4, 2.3]} m={wood} />
			{[[MBED.x0 - 0.05, -1], [MBED.x0 - 0.05, 1], [MBED.x1 + 0.15, -1], [MBED.x1 + 0.15, 1]].map(([x, s], i) => (
				<mesh key={i} position={[x, 1.5, MBED.z + s * 1.08]} material={wood} castShadow>
					<cylinderGeometry args={[0.07, 0.07, 3.0, 10]} />
				</mesh>
			))}
			<B p={[(MBED.x0 + MBED.x1) / 2, 3.0, MBED.z]} s={[3.1, 0.12, 2.3]} m={std('#c8a24a', 0.5, 0.3)} />
			<B p={[MBED.x0 + 0.4, MBED.top + 0.08, MBED.z]} s={[0.45, 0.16, 1.5]} m={std('#ffffff', 0.85)} round={0.06} />
			{/* nightstands piled with clocks */}
			<B p={[-3.8, 0.35, -3.0]} s={[0.9, 0.7, 0.5]} m={wood} />
			<B p={[-0.45, 0.35, -3.0]} s={[0.9, 0.7, 0.5]} m={wood} />
			<B p={[-3.85, 2.25, -3.2]} s={[1.5, 0.05, 0.3]} m={wood} />
			{clocks.map(([c, yaw], i) => (
				<AlarmClock key={i} p={[c[0], c[1] + 0.11, c[2]]} yaw={yaw} col={cols[i % cols.length]} t={t + i} ring={ring} />
			))}
			{/* the long sideboard with twenty coffee pots */}
			<B p={[3.6, 0.45, -2.85]} s={[2.6, 0.9, 0.6]} m={wood} />
			{Array.from({length: 20}, (_, i) => (
				<CoffeePot key={i} p={[2.45 + (i % 10) * 0.25, 1.0, -2.95 + Math.floor(i / 10) * 0.25]} />
			))}
			<mesh position={[3.6, 1.65, -3.17]}>
				<planeGeometry args={[2.4, 0.5]} />
				<meshStandardMaterial map={signTex('beans', ['COFFEE', 'never stop'], '#3b2416', '#f4d9a0', 512, 128)} />
			</mesh>
			{/* the calendar */}
			<mesh position={[1.2, 2.1, -3.17]}>
				<planeGeometry args={[1.0, 1.18]} />
				<meshStandardMaterial map={calTex()} roughness={0.8} />
			</mesh>
			{/* portrait of the mayor + window */}
			<Frame p={[-2.2, 2.35, -3.17]} col="#2a2a3a" w={0.9} h={1.1} />
			<LakeView p={[4.9, 2.0, 0.0]} night={night} curtain="#c8a24a" />
			<group rotation={[0, -PI / 2, 0]} position={[4.9, 0, 0]} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.008, 0.2]} material={std('#2a3a6a', 0.95)}>
				<planeGeometry args={[5.5, 3.4]} />
			</mesh>
			{/* chandelier */}
			<group position={[0, 3.6, -0.6]}>
				<B p={[0, 0.3, 0]} s={[0.04, 0.6, 0.04]} m={std('#c8a24a', 0.3, 0.8)} />
				<mesh material={std('#c8a24a', 0.3, 0.8)}>
					<torusGeometry args={[0.45, 0.03, 8, 24]} />
				</mesh>
				{Array.from({length: 6}, (_, i) => (
					<mesh key={i} position={[Math.cos((i / 6) * PI * 2) * 0.45, 0.1, Math.sin((i / 6) * PI * 2) * 0.45]} material={glow([2, 1.6, 1.0])}>
						<sphereGeometry args={[0.06, 8, 6]} />
					</mesh>
				))}
			</group>
			<pointLight position={[0, 3.0, 0.2]} color="#ffd8a0" intensity={night > 0.5 ? 5 : 8} distance={11} />
			{children}
		</Room>
	);
};
/** Sam's kitchen: table at the origin, counters + stove + fridge along the back wall, lake window */
export const KitchenL: React.FC<{banner: string; children?: React.ReactNode}> = ({banner, children}) => {
	const wall = tm('kwall', wallpaper('kw', '#fbefd2', '#f6e6c0', [6, 2]));
	const floor = tm('kfloor', ctex('ktile', 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++)
			for (let x = 0; x < 2; x++) {
				c.fillStyle = (x + y) % 2 ? '#f4f1ea' : '#c8463a';
				c.fillRect((x * W) / 2, (y * H) / 2, W / 2, H / 2);
			}
	}, [12, 10]), 0.35);
	return (
		<Room w={9} d={6.6} h={3.6} wall={wall} floor={floor}>
			{/* counters, stove with a pan of pancakes, fridge with drawings */}
			<B p={[1.9, 0.45, -2.95]} s={[4.6, 0.9, 0.7]} m={std('#6aa0c8', 0.5)} />
			<B p={[1.9, 0.93, -2.95]} s={[4.7, 0.06, 0.75]} m={std('#efece6', 0.25)} />
			<B p={[2.6, 0.97, -2.95]} s={[0.8, 0.04, 0.6]} m={std('#2a2a2a', 0.4)} />
			<mesh position={[2.6, 1.02, -2.9]} material={std('#2a2a2a', 0.4, 0.5)}>
				<cylinderGeometry args={[0.2, 0.2, 0.05, 20]} />
			</mesh>
			<mesh position={[2.6, 1.05, -2.9]} material={std('#e0a050', 0.6)}>
				<cylinderGeometry args={[0.15, 0.15, 0.03, 20]} />
			</mesh>
			<B p={[1.9, 2.3, -3.1]} s={[4.6, 0.8, 0.4]} m={std('#6aa0c8', 0.5)} />
			<B p={[-3.4, 1.0, -2.9]} s={[1.0, 2.0, 0.8]} m={std('#f4f4f4', 0.25, 0.1)} round={0.05} />
			<B p={[-3.0, 1.2, -2.49]} s={[0.04, 0.5, 0.04]} m={std('#c8c8c8', 0.3, 0.8)} />
			<Poster p={[-3.4, 1.4, -2.48]} text={['LILY', 'drew this']} bg="#ffffff" fg="#e070b0" w={0.45} h={0.55} />
			<LakeView p={[-1.1, 1.95, -3.25]} night={0} curtain="#e8a23a" />
			<mesh position={[0.0, 3.1, -3.17]}>
				<planeGeometry args={[3.0, 0.5]} />
				<meshStandardMaterial map={signTex(`kb${banner}`, [banner], '#ffe08a', '#c8463a', 768, 128)} />
			</mesh>
			{/* table + 4 chairs */}
			<B p={[0, 0.76, 0]} s={[2.2, 0.08, 1.3]} m={tm('ktable', plankTex('kt', '#c49a6a', [2, 1]), 0.5)} />
			{[[-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5]].map(([x, z]) => (
				<B key={`${x}${z}`} p={[x, 0.36, z]} s={[0.08, 0.72, 0.08]} m={std('#8a5a32', 0.6)} />
			))}
			<mesh position={[0, 3.2, 0]} material={glow([1.8, 1.5, 1.0])}>
				<sphereGeometry args={[0.2, 14, 10]} />
			</mesh>
			<pointLight position={[0, 2.8, 0.4]} color="#ffe8c8" intensity={7} distance={10} />
			{children}
		</Room>
	);
};
