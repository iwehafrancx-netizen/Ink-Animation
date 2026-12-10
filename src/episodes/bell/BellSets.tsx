/**
 * "The Midnight Bell" sets (user script, Dec 10 2026). Everything is a real model (Poly Haven CC0 via scarecrow/Glb SPEC 'bl_*'
 * and friends) or a real photo texture; only the people are Roblox. Places:
 *  - TOWN: a long night/day street of brick buildings, lamps, hydrants, parked cars; the cobbled square with the Sunday podium;
 *    the stone church TOWER at the far end (clock faces with real hands, open belfry with the bell).
 *  - SHOP: Kai's old clock shop (grandfather clocks, wall clocks, dusty books, counter, workbench, the photo of Samuel).
 *  - SCHOOL: a hallway with metal lockers, tiled floor, fluorescent lights, a classroom through an open door.
 *  - TOWER inside: a stone shaft, wooden stairs round the walls, dozens of dusty frozen people, the belfry with the huge bell.
 * The Bell Keeper is a REAL-looking creature (no Roblox parts): tall, thin, faceless, tattered, cracking like old stone.
 */
import React from 'react';
import * as THREE from 'three';
import {staticFile} from 'remotion';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {Sign} from '../cenat/Sets';
import {G, tex} from '../scarecrow/Glb';

const PI = Math.PI;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const hash = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** photo-textured material (cached per name + repeat + tint) */
export const tm = (name: string, rx: number, ry: number, c = '#ffffff', rough = 0.85) => mat(`bt${name}${rx}${ry}${c}${rough}`, () => new THREE.MeshStandardMaterial({map: tex(name, rx, ry), color: c, roughness: rough}));
const Plane: React.FC<{p: V3; s: [number, number]; m: THREE.Material; r?: V3}> = ({p, s, m, r = [-PI / 2, 0, 0]}) => (
	<mesh position={p} rotation={r} material={m} receiveShadow>
		<planeGeometry args={s} />
	</mesh>
);

// ================================================================ TOWN
export const TOWER: V3 = [0, 0, -84];
export const TW = 10; // tower base width
export const TOWER_DOOR: V3 = [0, 0, TOWER[2] + TW / 2];
export const PODIUM: V3 = [0, 0, -60];
export const BELFRY_Y = 26;
/** a brick building whose front is at p (centre of the front, ground), facing yaw; w along the street */
const Building: React.FC<{p: V3; yaw: number; w: number; h: number; d?: number; seed: number; night: number; texn?: string; tint?: string; shop?: string; shopC?: string}> = ({p, yaw, w, h, d = 9, seed, night, texn = 'brick', tint = '#ffffff', shop, shopC = '#2a4a3a'}) => {
	const floors = Math.floor((h - 0.6) / 3.2);
	const bays = Math.max(2, Math.floor(w / 2.4));
	const bw = w / bays;
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<mesh position={[0, h / 2, -d / 2]} material={tm(texn, w / 3, h / 3, tint)} castShadow receiveShadow>
				<boxGeometry args={[w, h, d]} />
			</mesh>
			{/* cornice + ground floor band */}
			<B p={[0, h + 0.12, 0.1]} s={[w + 0.3, 0.3, 0.5]} m={std('#c9c2b4', 0.8)} />
			<B p={[0, 3.35, 0.08]} s={[w + 0.1, 0.22, 0.3]} m={std('#bdb5a6', 0.8)} />
			{Array.from({length: floors - 1}, (_, f) =>
				Array.from({length: bays}, (_, b) => {
					const lit = night > 0.5 && hash(seed * 31 + f * 7 + b) > 0.55;
					const x = -w / 2 + bw * (b + 0.5);
					const y = 3.6 + f * 3.2 + 1.45;
					return (
						<group key={`${f}-${b}`} position={[x, y, 0.02]}>
							<B p={[0, 0, 0]} s={[1.15, 1.75, 0.1]} m={std('#e8e2d6', 0.6)} noShadow />
							<mesh position={[0, 0, 0.06]} material={lit ? glow([1.25, 0.82, 0.42]) : night > 0.5 ? std('#141a2c', 0.2, 0.3) : std('#7d93a8', 0.15, 0.5)}>
								<planeGeometry args={[0.95, 1.55]} />
							</mesh>
							<B p={[0, 0, 0.09]} s={[0.05, 1.55, 0.03]} m={std('#e8e2d6', 0.6)} noShadow />
							<B p={[0, -0.95, 0.12]} s={[1.3, 0.1, 0.25]} m={std('#c9c2b4', 0.8)} noShadow />
						</group>
					);
				}),
			)}
			{/* ground floor: shop window or front door */}
			{shop ? (
				<>
					<B p={[0, 1.6, 0.05]} s={[w - 0.6, 3.0, 0.12]} m={std(shopC, 0.6)} />
					<mesh position={[-0.9, 1.45, 0.13]} material={night > 0.5 ? glow([0.42, 0.27, 0.12]) : std('#8aa0b2', 0.1, 0.5)}>
						<planeGeometry args={[w - 3.4, 2.0]} />
					</mesh>
					<B p={[w / 2 - 1.3, 1.15, 0.13]} s={[1.0, 2.2, 0.06]} m={std('#3a2a1e', 0.6)} />
					<Sign p={[0, 2.95, 0.15]} w={w - 1.2} h={0.55} txt={shop} bg="#1d1a16" fg="#e8c878" font={46} glowing={night > 0.5} />
				</>
			) : (
				<>
					<B p={[0, 1.15, 0.06]} s={[1.3, 2.3, 0.12]} m={std(['#3a2418', '#1f3a5a', '#5a1f22', '#2c4a30'][seed % 4], 0.5)} />
					<B p={[0, 2.45, 0.1]} s={[1.6, 0.18, 0.4]} m={std('#c9c2b4', 0.8)} />
					<mesh position={[0, 2.75, 0.14]} material={night > 0.5 ? glow([1.4, 1.0, 0.55]) : std('#ddd', 0.4)}>
						<sphereGeometry args={[0.09, 10, 8]} />
					</mesh>
					{[-1, 1].map((sd) => (
						<group key={sd} position={[sd * (w / 4 + 0.4), 1.55, 0.02]}>
							<B p={[0, 0, 0]} s={[1.5, 1.7, 0.1]} m={std('#e8e2d6', 0.6)} noShadow />
							<mesh position={[0, 0, 0.06]} material={night > 0.5 && hash(seed + sd) > 0.4 ? glow([1.1, 0.72, 0.38]) : night > 0.5 ? std('#141a2c', 0.2, 0.3) : std('#7d93a8', 0.15, 0.5)}>
								<planeGeometry args={[1.3, 1.5]} />
							</mesh>
						</group>
					))}
				</>
			)}
		</group>
	);
};
const STREET_SIDE = 7.2;
/** buildings down both sides of the street from z = +34 to z = -50 */
export const BUILDINGS: {x: number; z: number; w: number; h: number; tex: string; tint: string; shop?: string}[] = (() => {
	const out: {x: number; z: number; w: number; h: number; tex: string; tint: string; shop?: string}[] = [];
	for (const side of [-1, 1]) {
		let z = 34;
		let i = side > 0 ? 0 : 5;
		while (z > -50) {
			const w = 8 + Math.round(hash(i * 3 + side) * 4);
			const zc = z - w / 2;
			const tx = ['brick', 'plaster', 'brick', 'paint'][i % 4];
			const tint = ['#ffffff', '#f2e4d0', '#d8c8c0', '#e0e8f0'][i % 4];
			const shop = side < 0 && Math.abs(zc + 20) < 5 ? "KAI'S CLOCKS & BOOKS" : side > 0 && Math.abs(zc + 4) < 5 ? 'BAKERY' : side > 0 && Math.abs(zc - 18) < 5 ? 'CORNER SHOP' : undefined;
			out.push({x: side * STREET_SIDE, z: zc, w: w - 0.15, h: 8 + Math.round(hash(i * 7 + side * 2) * 6), tex: tx, tint, shop});
			z -= w;
			i++;
		}
	}
	return out;
})();
export const KAI_SHOP = BUILDINGS.find((b) => b.shop?.startsWith('KAI'))!;
const Lamp: React.FC<{p: V3; yaw: number; night: number}> = ({p, yaw, night}) => (
	<group>
		<G id="bl_lamp" p={p} yaw={yaw} />
		{night > 0.5 && (
			<mesh position={[p[0] + Math.sin(yaw) * 0.0, 4.15, p[2]]} material={glow([1.6, 1.25, 0.8])}>
				<sphereGeometry args={[0.16, 10, 8]} />
			</mesh>
		)}
	</group>
);
export const LAMP_Z = [28, 16, 4, -8, -20, -32, -44];
const STARS = (() => {
	const g = new THREE.BufferGeometry();
	const n = 500;
	const a = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {
		const th = hash(i) * PI * 2;
		const el = 0.12 + hash(i + 900) * 1.2;
		a[i * 3] = Math.cos(th) * Math.cos(el) * 400;
		a[i * 3 + 1] = Math.sin(el) * 400;
		a[i * 3 + 2] = Math.sin(th) * Math.cos(el) * 400;
	}
	g.setAttribute('position', new THREE.BufferAttribute(a, 3));
	return g;
})();
export const Sky: React.FC<{night: number}> = ({night}) =>
	night > 0.5 ? (
		<>
			<points geometry={STARS} material={mat('stars', () => new THREE.PointsMaterial({color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false}))} />
			<mesh position={[-120, 210, -300]} material={mat('moon', () => new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.55, 1.4), toneMapped: false, fog: false}))}>
				<sphereGeometry args={[14, 24, 16]} />
			</mesh>
		</>
	) : null;

/** a clock face texture (roman numerals) */
const clockTex = () =>
	ctex('clockface', 512, 512, (c, W) => {
		c.fillStyle = '#efe6cf';
		c.beginPath();
		c.arc(W / 2, W / 2, W / 2 - 4, 0, PI * 2);
		c.fill();
		c.lineWidth = 14;
		c.strokeStyle = '#2a2a2a';
		c.stroke();
		c.fillStyle = '#1d1d1d';
		c.font = 'bold 54px Georgia';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
		R.forEach((r, i) => {
			const a = (i / 12) * PI * 2;
			c.fillText(r, W / 2 + Math.sin(a) * 190, W / 2 - Math.cos(a) * 190);
		});
		for (let i = 0; i < 60; i++) {
			const a = (i / 60) * PI * 2;
			c.fillRect(W / 2 + Math.sin(a) * 232 - 2, W / 2 - Math.cos(a) * 232 - 2, 4, 4);
		}
	});
/** a clock face with hands; hours as a float (11.83 = 11:50) */
export const ClockFace: React.FC<{p: V3; yaw: number; r: number; hours: number; lit?: boolean}> = ({p, yaw, r, hours, lit}) => {
	const hA = ((hours % 12) / 12) * PI * 2;
	const mA = ((hours % 1) * PI * 2);
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<mesh material={mat(`cf${lit}`, () => (lit ? new THREE.MeshBasicMaterial({map: clockTex(), color: new THREE.Color(1.1, 1.0, 0.8)}) : new THREE.MeshStandardMaterial({map: clockTex(), roughness: 0.6})))}>
				<circleGeometry args={[r, 48]} />
			</mesh>
			<mesh position={[0, 0, -0.02]} material={std('#2a2622', 0.5, 0.6)}>
				<circleGeometry args={[r * 1.08, 48]} />
			</mesh>
			<group position={[0, 0, 0.03]} rotation={[0, 0, -hA]}>
				<B p={[0, r * 0.27, 0]} s={[r * 0.07, r * 0.55, 0.03]} m={std('#151515', 0.4, 0.6)} noShadow />
			</group>
			<group position={[0, 0, 0.05]} rotation={[0, 0, -mA]}>
				<B p={[0, r * 0.4, 0]} s={[r * 0.045, r * 0.8, 0.03]} m={std('#151515', 0.4, 0.6)} noShadow />
			</group>
		</group>
	);
};
/** the church tower (outside): stone shaft, clock faces, open belfry with the bell, slate spire */
export const TowerOutside: React.FC<{hours: number; swing: number; night: number}> = ({hours, swing, night}) => {
	const stone = tm('church', 3, 8, '#d8d2c8');
	const stoneS = tm('church', 1, 1.2, '#cfc8bc');
	return (
		<group position={TOWER}>
			<mesh position={[0, 13, 0]} material={stone} castShadow receiveShadow>
				<boxGeometry args={[TW, 26, TW]} />
			</mesh>
			{/* buttress corners */}
			{[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <B key={`${sx}${sz}`} p={[sx * (TW / 2 + 0.3), 9, sz * (TW / 2 + 0.3)]} s={[1.2, 18, 1.2]} m={stoneS} />))}
			{/* belfry: 4 corner piers + floor/roof slabs, big arched openings */}
			{[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <B key={`p${sx}${sz}`} p={[sx * (TW / 2 - 0.9), BELFRY_Y + 4, sz * (TW / 2 - 0.9)]} s={[1.8, 8, 1.8]} m={stoneS} />))}
			<B p={[0, BELFRY_Y + 8.3, 0]} s={[TW + 0.6, 0.6, TW + 0.6]} m={stoneS} />
			<B p={[0, BELFRY_Y + 0.15, 0]} s={[TW + 0.4, 0.3, TW + 0.4]} m={stoneS} />
			{[0, 1, 2, 3].map((i) => (
				<group key={i} rotation={[0, (i * PI) / 2, 0]}>
					<B p={[0, BELFRY_Y + 7.3, TW / 2 - 0.4]} s={[TW - 3.4, 1.4, 0.8]} m={stoneS} />
					<mesh position={[0, BELFRY_Y + 6.6, TW / 2 - 0.4]} rotation={[PI / 2, 0, 0]} material={stoneS}>
						<cylinderGeometry args={[(TW - 3.6) / 2, (TW - 3.6) / 2, 0.8, 24, 1, false, -PI / 2, PI]} />
					</mesh>
					<ClockFace p={[0, 21, TW / 2 + 0.05]} yaw={0} r={1.9} hours={hours} lit={night > 0.5} />
					{/* narrow windows down the shaft */}
					{[6, 12, 17].map((y) => (
						<mesh key={y} position={[0, y, TW / 2 + 0.02]} material={night > 0.5 ? glow([0.05, 0.05, 0.08]) : std('#202428', 0.4)}>
							<planeGeometry args={[0.7, 1.8]} />
						</mesh>
					))}
				</group>
			))}
			{/* spire */}
			<mesh position={[0, BELFRY_Y + 8.6 + 6, 0]} rotation={[0, PI / 4, 0]} material={tm('slate', 4, 4, '#8a8f98')} castShadow>
				<coneGeometry args={[TW * 0.72, 12, 4]} />
			</mesh>
			<B p={[0, BELFRY_Y + 21.2, 0]} s={[0.12, 1.6, 0.12]} m={std('#c8a040', 0.4, 0.8)} />
			<B p={[0, BELFRY_Y + 21.5, 0]} s={[0.8, 0.1, 0.1]} m={std('#c8a040', 0.4, 0.8)} />
			{/* the bell inside the belfry */}
			<Bell p={[0, BELFRY_Y + 3.3, 0]} swing={swing} scale={1.4} post={3.0 / 1.4} />
			{night > 0.5 && <pointLight position={[0, BELFRY_Y + 3, 0]} color="#ffb070" intensity={6} distance={16} />}
			{night > 0.5 && <pointLight position={[6, BELFRY_Y + 6, 8]} color="#a8bcff" intensity={8} distance={30} decay={1.2} />}
			{night > 0.5 && <pointLight position={[0, 4.2, TW / 2 + 1.6]} color="#ffc080" intensity={6} distance={12} decay={1.3} />}
			<mesh position={[0, 4.2, TW / 2 + 0.25]}><sphereGeometry args={[0.16, 12, 8]} /><meshBasicMaterial color="#ffd9a0" /></mesh>
			{/* the tower door */}
			<G id="large_castle_door" p={[0, 0, TW / 2 + 0.02]} yaw={0} />
			<B p={[0, 4.2, TW / 2 + 0.15]} s={[3.6, 0.4, 0.4]} m={stoneS} />
			{/* steps */}
			<B p={[0, 0.12, TW / 2 + 1.2]} s={[4.4, 0.24, 1.6]} m={stoneS} />
		</group>
	);
};
/** the Sunday podium: real table + lectern box, microphone, flags, rows of real chairs */
export const Podium: React.FC = () => (
	<group position={PODIUM}>
		<B p={[0, 0.25, 0]} s={[6, 0.5, 3.2]} m={tm('mwood', 3, 1.5, '#c8a888')} />
		<B p={[0, 1.05, 0.6]} s={[0.9, 1.1, 0.6]} m={tm('mwood', 1, 1, '#a07850')} />
		<B p={[0, 1.62, 0.7]} s={[1.0, 0.06, 0.7]} m={std('#6a4a30', 0.6)} r={[0.25, 0, 0]} />
		<B p={[0, 1.85, 0.75]} s={[0.03, 0.5, 0.03]} m={std('#202020', 0.4, 0.7)} r={[0.3, 0, 0]} />
		<mesh position={[0, 2.1, 0.85]} material={std('#1a1a1a', 0.5, 0.5)}>
			<sphereGeometry args={[0.05, 12, 10]} />
		</mesh>
		<Sign p={[0, 1.1, 0.91]} w={0.8} h={0.5} txt="TOWN" bg="#1a3a7a" fg="#f0d070" font={72} />
		<G id="painted_wooden_table" p={[-1.9, 0.5, -0.4]} yaw={0} />
		{[-2.6, 2.6].map((x) => (
			<group key={x}>
				<B p={[x, 2.0, -1.2]} s={[0.06, 3.0, 0.06]} m={std('#c8c8c8', 0.4, 0.8)} />
				<mesh position={[x + (x < 0 ? 0.45 : -0.45), 3.0, -1.2]} material={std(x < 0 ? '#1f3f8f' : '#b02a2a', 0.8)}>
					<planeGeometry args={[0.9, 0.6]} />
				</mesh>
			</group>
		))}
	</group>
);
export const CHAIRS: V3[] = (() => {
	const o: V3[] = [];
	for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) o.push([-6.3 + c * 1.8 + (c >= 4 ? 0.9 : 0), 0, PODIUM[2] + 5 + r * 1.5]);
	return o;
})();
/** the whole town: street, sidewalks, buildings, lamps, street furniture, square, tower */
export const Town: React.FC<{night: number; hours: number; swing: number; chairs?: boolean}> = ({night, hours, swing, chairs}) => (
	<>
		<Sky night={night} />
		{/* road + sidewalks + square */}
		<Plane p={[0, 0, -8]} s={[8.4, 88]} m={tm('asphalt', 3, 30, night > 0.5 ? '#a0a4b0' : '#ffffff')} />
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[s * 5.65, 0.07, -8]} s={[3.1, 0.14, 88]} m={tm('tiles', 2, 50, '#d0ccc4')} round={0.005} />
				<B p={[s * 4.15, 0.08, -8]} s={[0.15, 0.16, 88]} m={std('#a8a49c', 0.8)} round={0.01} />
			</group>
		))}
		{/* centre line dashes */}
		{Array.from({length: 22}, (_, i) => (
			<mesh key={i} position={[0, 0.012, 32 - i * 4]} rotation={[-PI / 2, 0, 0]} material={std('#e8e0c0', 0.6)}>
				<planeGeometry args={[0.14, 1.8]} />
			</mesh>
		))}
		<Plane p={[0, 0.01, -72]} s={[60, 48]} m={tm('cobble', 14, 12, night > 0.5 ? '#b0b0b8' : '#ffffff')} />
		<Plane p={[0, -0.02, -20]} s={[400, 400]} m={std(night > 0.5 ? '#1a1c22' : '#6a6a64', 0.95)} />
		{BUILDINGS.map((b, i) => (
			<Building key={i} p={[b.x, 0, b.z]} yaw={b.x < 0 ? PI / 2 : -PI / 2} w={b.w} h={b.h} seed={i} night={night} texn={b.tex} tint={b.tint} shop={b.shop} />
		))}
		{/* buildings round the square */}
		{[-1, 1].map((s) => (
			<group key={`sq${s}`}>
				<Building p={[s * 22, 0, -64]} yaw={-s * PI / 2} w={18} h={13} seed={40 + s} night={night} texn="plaster" tint="#efe2cc" />
				<Building p={[s * 22, 0, -84]} yaw={-s * PI / 2} w={18} h={11} seed={44 + s} night={night} texn="brick" />
				<Building p={[s * 15, 0, -98]} yaw={0} w={12} h={10} seed={48 + s} night={night} texn="brick" tint="#e0d0c8" />
			</group>
		))}
		{LAMP_Z.map((z, i) => (
			<group key={z}>
				<Lamp p={[4.6, 0.14, z]} yaw={-PI / 2} night={night} />
				<Lamp p={[-4.6, 0.14, z - 6]} yaw={PI / 2} night={night} />
				{i % 2 === 0 && <G id="fire_hydrant" p={[4.9, 0.14, z - 2.4]} yaw={hash(i) * 3} />}
				{i % 3 === 1 && <G id="metal_trash_can" p={[-4.9, 0.14, z + 1.5]} yaw={0} />}
				{i % 3 === 2 && <G id="modular_street_seating" p={[6.6, 0.14, z + 2]} yaw={-PI / 2} />}
				{i % 2 === 1 && <G id="utility_box_01" p={[6.8, 0.14, z - 3.5]} yaw={-PI / 2} />}
				<G id="water_manhole_cover" p={[1.6 * (i % 2 ? 1 : -1), 0.01, z + 3]} />
			</group>
		))}
		{[
			[-3.1, 22, 0],
			[3.1, -14, PI],
			[-3.1, -26, 0],
			[3.1, 30, PI],
		].map(([x, z, y], i) => (
			<G key={i} id="covered_car" p={[x, 0, z]} yaw={y} />
		))}
		{/* trees + shrubs at the square */}
		{[-14, 14].flatMap((x) => [-54, -66, -78].map((z) => <G key={`${x}${z}`} id="shrub_01" p={[x, 0.01, z]} yaw={hash(x * z) * 6} s={1.3} />))}
		{[-11, -7, 7, 11].map((x) => <G key={x} id="bl_shrub" p={[x, 0.01, TOWER[2] + 7]} />)}
		{[-1, 1].flatMap((s) => [-52, -60, -68, -76].map((z) => <Lamp key={`sl${s}${z}`} p={[s * 12, 0.01, z]} yaw={-s * PI / 2} night={night} />))}
		{[-6, 6].map((x) => <G key={x} id="bl_bench" p={[x, 0.01, -70]} yaw={0} />)}
		<TowerOutside hours={hours} swing={swing} night={night} />
		<Podium />
		{chairs && CHAIRS.map((c, i) => <G key={i} id="plastic_monobloc_chair_01" p={c} yaw={PI} />)}
	</>
);

// ================================================================ THE BELL
const BELL_PROFILE = [
	[0.0, 2.0],
	[0.22, 2.0],
	[0.36, 1.95],
	[0.47, 1.82],
	[0.52, 1.6],
	[0.55, 1.2],
	[0.62, 0.8],
	[0.78, 0.42],
	[0.95, 0.16],
	[1.02, 0.04],
	[1.0, 0.0],
	[0.92, 0.02],
	[0.86, 0.14],
	[0.7, 0.42],
	[0.55, 0.8],
	[0.48, 1.2],
	[0.45, 1.6],
	[0.38, 1.82],
	[0.2, 1.9],
	[0.0, 1.9],
].map(([r, y]) => new THREE.Vector2(r, y));
const BELL_GEO = (() => {
	const g = new THREE.LatheGeometry(BELL_PROFILE, 64);
	g.computeVertexNormals();
	return g;
})();
const bronze = () => mat('bronze', () => new THREE.MeshStandardMaterial({color: '#a07a40', metalness: 0.88, roughness: 0.32, side: THREE.DoubleSide, envMapIntensity: 1}));
/** the huge bell on its yoke. p = pivot point (top of the bell, yoke axis); swing = angle (rad); clapper: 'in' | 'pulled' | 'gone';
 * cl = clapper lag angle; scale 1 = 2 m tall, 2 m across */
export const Bell: React.FC<{p: V3; swing: number; scale?: number; clapper?: 'in' | 'gone'; clap?: number; glowHeart?: number; post?: number}> = ({p, swing, scale = 1, clapper = 'in', clap = 0, glowHeart = 0, post = 1}) => (
	<group position={p} scale={scale}>
		{/* frame: four heavy timber posts down to the floor + beams + bearings */}
		{[-1.35, 1.35].map((x) => (
			<group key={x}>
				{[-0.9, 0.9].map((z) => (
					<B key={z} p={[x, 0.2 - (post + 0.2) / 2, z]} s={[0.24, post + 0.4, 0.24]} m={tm('mwood', 0.3, 2, '#8a6a4a')} />
				))}
				<B p={[x, 0.22, 0]} s={[0.28, 0.24, 2.1]} m={tm('mwood', 1, 0.3, '#8a6a4a')} />
				<B p={[x, -post + 0.6, 0]} s={[0.24, 0.22, 2.0]} m={tm('mwood', 1, 0.3, '#8a6a4a')} />
				<B p={[x, 0.05, 0]} s={[0.3, 0.3, 0.4]} m={std('#2a2826', 0.5, 0.7)} />
			</group>
		))}
		<group rotation={[swing, 0, 0]}>
			{/* headstock + axle + wheel */}
			<B p={[0, 0.12, 0]} s={[2.6, 0.36, 0.5]} m={tm('mwood', 1, 0.3, '#6a4a30')} />
			<mesh rotation={[0, 0, PI / 2]} material={std('#2a2826', 0.4, 0.8)}>
				<cylinderGeometry args={[0.07, 0.07, 2.9, 12]} />
			</mesh>
			<mesh position={[1.2, 0.1, 0]} rotation={[0, PI / 2, 0]} material={tm('mwood', 1, 1, '#6a4a30')}>
				<torusGeometry args={[0.9, 0.05, 6, 32]} />
			</mesh>
			<mesh position={[0, -2.08, 0]} geometry={BELL_GEO} material={bronze()} castShadow receiveShadow />
			{/* decorative raised rings */}
			{[0.32, 1.62].map((y) => (
				<mesh key={y} position={[0, -2.08 + y, 0]} rotation={[PI / 2, 0, 0]} material={bronze()}>
					<torusGeometry args={[y < 1 ? 0.82 : 0.54, 0.025, 6, 48]} />
				</mesh>
			))}
			{/* the clapper (the heavy metal piece that hits the bell) */}
			{clapper === 'in' && (
				<group position={[0, -0.25, 0]} rotation={[clap, 0, 0]}>
					<mesh position={[0, -0.75, 0]} material={std('#3a3634', 0.45, 0.85)} castShadow>
						<cylinderGeometry args={[0.045, 0.06, 1.5, 10]} />
					</mesh>
					<mesh position={[0, -1.55, 0]} material={mat(`clap${glowHeart > 0.05}`, () => new THREE.MeshStandardMaterial({color: '#3a3634', roughness: 0.4, metalness: 0.85, emissive: '#ff5a1a', emissiveIntensity: 0}))} castShadow>
						<sphereGeometry args={[0.16, 18, 14]} />
					</mesh>
				</group>
			)}
			{glowHeart > 0.01 && <pointLight position={[0, -1.6, 0]} color="#ff6a2a" intensity={glowHeart * 4} distance={5} />}
		</group>
	</group>
);
/** a fallen clapper lying on the floor */
export const Clapper: React.FC<{p: V3; yaw?: number; tilt?: number}> = ({p, yaw = 0, tilt = PI / 2}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<group rotation={[0, 0, tilt]}>
			<mesh position={[0, 0.75, 0]} material={std('#3a3634', 0.45, 0.85)} castShadow>
				<cylinderGeometry args={[0.063, 0.084, 2.1, 10]} />
			</mesh>
			<mesh position={[0, -0.35, 0]} material={std('#3a3634', 0.4, 0.85)} castShadow>
				<sphereGeometry args={[0.22, 18, 14]} />
			</mesh>
		</group>
	</group>
);

// ================================================================ THE BELL KEEPER (a real creature, not Roblox)
const noiseTex = () =>
	ctex('keeperNoise', 512, 512, (c, W, H) => {
		const img = c.createImageData(W, H);
		for (let i = 0; i < W * H; i++) {
			const x = i % W;
			const y = Math.floor(i / W);
			const v = 110 + 60 * Math.sin(x * 0.09 + Math.sin(y * 0.05) * 3) * Math.sin(y * 0.11) + (hash(i) - 0.5) * 90;
			img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = Math.max(0, Math.min(255, v));
			img.data[i * 4 + 3] = 255;
		}
		c.putImageData(img, 0, 0);
	}, [2, 2]);
const crackTex = () =>
	ctex('keeperCracks', 512, 512, (c, W) => {
		c.fillStyle = '#000';
		c.fillRect(0, 0, W, W);
		c.strokeStyle = '#ffffff';
		c.lineCap = 'round';
		for (let k = 0; k < 26; k++) {
			let x = hash(k * 3) * W;
			let y = hash(k * 5 + 1) * W;
			c.lineWidth = 2 + hash(k) * 4;
			c.beginPath();
			c.moveTo(x, y);
			for (let s = 0; s < 14; s++) {
				x += (hash(k * 50 + s) - 0.5) * 70;
				y += (hash(k * 70 + s + 3) - 0.2) * 50;
				c.lineTo(x, y);
				if (hash(k * 9 + s) > 0.8) {
					c.moveTo(x, y);
				}
			}
			c.stroke();
		}
	}, [1, 1]);
let KMAT: THREE.MeshPhysicalMaterial | null = null;
let CLOTH: THREE.MeshStandardMaterial | null = null;
const keeperMat = () => {
	if (!KMAT) {
		KMAT = new THREE.MeshPhysicalMaterial({color: '#1e1c24', roughness: 0.42, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.28, sheen: 0.4, sheenColor: new THREE.Color('#4a5a80'), bumpMap: noiseTex(), bumpScale: 3.0, emissiveMap: crackTex(), emissive: new THREE.Color('#ff8a2a'), emissiveIntensity: 0, transparent: true, opacity: 1});
	}
	return KMAT;
};
const clothMat = () => {
	if (!CLOTH) CLOTH = new THREE.MeshStandardMaterial({color: '#0d0c10', roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 1});
	return CLOTH;
};
const limbGeo = new Map<string, THREE.BufferGeometry>();
const taper = (len: number, r0: number, r1: number) => {
	const k = `${len}|${r0}|${r1}`;
	if (!limbGeo.has(k)) {
		const g = new THREE.CylinderGeometry(r1, r0, len, 12, 4);
		g.translate(0, -len / 2, 0);
		limbGeo.set(k, g);
	}
	return limbGeo.get(k)!;
};
const TORSO_GEO = (() => {
	const pts = [
		[0.0, -0.05],
		[0.13, -0.02],
		[0.11, 0.12],
		[0.1, 0.25],
		[0.15, 0.42],
		[0.2, 0.6],
		[0.22, 0.75],
		[0.19, 0.86],
		[0.08, 0.93],
		[0.0, 0.94],
	].map(([r, y]) => new THREE.Vector2(r, y));
	const g = new THREE.LatheGeometry(pts, 24);
	g.scale(1, 1, 0.62);
	g.computeVertexNormals();
	return g;
})();
const HEAD_GEO = (() => {
	const g = new THREE.SphereGeometry(1, 48, 36);
	const p = g.attributes.position;
	const v = new THREE.Vector3();
	for (let i = 0; i < p.count; i++) {
		v.set(p.getX(i), p.getY(i), p.getZ(i));
		const {x, y, z} = v;
		// long skull: narrow jaw, high cranium
		let sx = 0.13 * (1 - 0.32 * Math.max(0, -y) ** 1.3);
		let sy = 0.25;
		let sz = 0.16 * (1 - 0.3 * Math.max(0, -y));
		// sunken eye sockets (skin stretched over them, no eyes)
		for (const ex of [-0.38, 0.38]) {
			const dd = Math.hypot(x - ex, (y - 0.12) * 1.3) ;
			if (z > 0.4) sz -= 0.022 * Math.exp(-(dd * dd) / 0.05) * z;
		}
		// cheekbones + a faint long mouth crease (closed, no lips)
		if (z > 0.3) {
			sx += 0.012 * Math.exp(-((y + 0.12) ** 2) / 0.01) * Math.abs(x);
			sz -= 0.008 * Math.exp(-((y + 0.45) ** 2) / 0.0015) * Math.exp(-(x * x) / 0.12);
		}
		// brow ridge
		if (z > 0.5 && y > 0.25 && y < 0.42) sz += 0.01;
		p.setXYZ(i, x * sx, y * sy, z * sz);
	}
	g.computeVertexNormals();
	return g;
})();
export interface KeeperPose {
	/** walk phase (rad) and amount 0..1 */
	ph?: number;
	walk?: number;
	/** head: yaw (left/right), pitch (down +), tilt (sideways) */
	hy?: number;
	hp?: number;
	ht?: number;
	/** bend forward at the waist (rad) */
	lean?: number;
	/** arms reach forward 0..1 */
	reach?: number;
	/** knees bent 0..1 (crouch) */
	crouch?: number;
	/** glowing cracks 0..1, shell falling away 0..1 */
	crack?: number;
	fall?: number;
}
const Limb: React.FC<{p: V3; r: V3; len1: number; len2: number; a1: number; r0: number; r1: number; bend: number; foot?: boolean; hand?: boolean; m: THREE.Material; spread?: number}> = ({p, r, len1, len2, r0, r1, bend, foot, hand, m, spread = 0}) => (
	<group position={p} rotation={r}>
		<mesh geometry={taper(len1, r0, r0 * 0.75)} material={m} castShadow />
		<mesh position={[0, -len1, 0]} material={m}>
			<sphereGeometry args={[r0 * 0.82, 10, 8]} />
		</mesh>
		<group position={[0, -len1, 0]} rotation={[bend, 0, 0]}>
			<mesh geometry={taper(len2, r0 * 0.72, r1)} material={m} castShadow />
			{foot && (
				<group position={[0, -len2, 0]} rotation={[-bend * 0.5, 0, 0]}>
					<mesh position={[0, -0.03, 0.1]} rotation={[PI / 2 - 0.15, 0, 0]} geometry={taper(0.3, 0.05, 0.022)} material={m} castShadow />
				</group>
			)}
			{hand && (
				<group position={[0, -len2, 0]}>
					<mesh position={[0, -0.05, 0]} material={m} scale={[1, 1.4, 0.6]}>
						<sphereGeometry args={[0.05, 10, 8]} />
					</mesh>
					{[-1.5, -0.5, 0.5, 1.5].map((f) => (
						<group key={f} position={[f * 0.022, -0.1, 0]} rotation={[0.25 + spread * 0.5, 0, f * 0.08 * (1 + spread * 2)]}>
							<mesh geometry={taper(0.15, 0.013, 0.009)} material={m} />
							<group position={[0, -0.15, 0]} rotation={[0.45 + spread * 0.3, 0, 0]}>
								<mesh geometry={taper(0.13, 0.009, 0.003)} material={m} />
							</group>
						</group>
					))}
					<group position={[0.045, -0.04, 0.02]} rotation={[0.4, 0, -0.6]}>
						<mesh geometry={taper(0.12, 0.012, 0.005)} material={m} />
					</group>
				</group>
			)}
		</group>
	</group>
);
/** the Bell Keeper: ~3.3 m tall. p = feet on the ground, yaw = facing (0 = +z). t only drives the cloak flutter. */
export const Keeper: React.FC<{p: V3; yaw: number; t: number; pose?: KeeperPose; scale?: number}> = ({p, yaw, t, pose = {}, scale = 1}) => {
	const {ph = 0, walk = 0, hy = 0, hp = 0, ht = 0, lean = 0.12, reach = 0, crouch = 0, crack = 0, fall = 0} = pose;
	const m = keeperMat();
	m.emissiveIntensity = crack * 3.2;
	m.opacity = 1 - cl((fall - 0.35) / 0.55);
	m.depthWrite = m.opacity > 0.95;
	const cm = clothMat();
	cm.opacity = 1 - cl(fall / 0.6);
	cm.depthWrite = cm.opacity > 0.95;
	if (m.opacity <= 0.01) return null;
	const s = Math.sin(ph);
	const hipL = s * 0.42 * walk - crouch * 0.5;
	const hipR = -s * 0.42 * walk - crouch * 0.5;
	const kneeL = (Math.max(0, Math.sin(ph + 1.2)) * 0.9 * walk + 0.08) + crouch * 1.0;
	const kneeR = (Math.max(0, Math.sin(ph + 1.2 + PI)) * 0.9 * walk + 0.08) + crouch * 1.0;
	const bob = Math.abs(Math.cos(ph)) * 0.05 * walk - crouch * 0.45;
	const hipY = 1.82 + bob;
	const armSw = s * 0.3 * walk;
	const shake = crack > 0.2 ? Math.sin(t * 61) * 0.012 * crack : 0;
	// the shell dropping: whole body sinks + shards fall when fall > 0
	const sink = fall * 0.25;
	return (
		<group position={[p[0] + shake, p[1] - sink, p[2]]} rotation={[0, yaw, 0]} scale={scale}>
			{/* legs */}
			<Limb p={[-0.1, hipY, 0]} r={[-hipL, 0, 0.03]} len1={0.95} len2={0.92} a1={0} r0={0.07} r1={0.035} bend={kneeL} foot m={m} />
			<Limb p={[0.1, hipY, 0]} r={[-hipR, 0, -0.03]} len1={0.95} len2={0.92} a1={0} r0={0.07} r1={0.035} bend={kneeR} foot m={m} />
			{/* pelvis + torso (bends forward at the waist) */}
			<mesh position={[0, hipY, 0]} scale={[1, 0.6, 0.7]} material={m}>
				<sphereGeometry args={[0.15, 14, 10]} />
			</mesh>
			<group position={[0, hipY + 0.02, 0]} rotation={[lean + reach * 0.15, 0, Math.sin(ph) * 0.04 * walk]}>
				<mesh geometry={TORSO_GEO} material={m} castShadow />
				{/* ribs under the skin */}
				{[0.45, 0.53, 0.61, 0.69].map((y, i) => (
					<mesh key={y} position={[0, y, 0.035]} rotation={[PI / 2, 0, 0]} scale={[1, 0.62, 1]} material={m}>
						<torusGeometry args={[0.19 - i * 0.005, 0.012, 5, 18, PI]} />
					</mesh>
				))}
				{/* shoulders + arms */}
				{[-1, 1].map((sd) => (
					<group key={sd}>
						<mesh position={[sd * 0.24, 0.84, 0]} material={m}>
							<sphereGeometry args={[0.075, 10, 8]} />
						</mesh>
						<Limb
							p={[sd * 0.27, 0.84, 0]}
							r={[-(reach * 1.25) - (sd > 0 ? armSw : -armSw) * (1 - reach), 0, sd * (0.12 - reach * 0.05)]}
							len1={0.82}
							len2={0.8}
							a1={0}
							r0={0.048}
							r1={0.03}
							bend={-(0.2 + reach * 0.15)}
							hand
							m={m}
							spread={reach}
						/>
					</group>
				))}
				{/* neck + head */}
				<group position={[0, 0.92, 0.02]} rotation={[0.1 + hp * 0.5, hy * 0.5, ht * 0.5]}>
					<mesh geometry={taper(0.24, 0.035, 0.045)} position={[0, 0.24, 0]} material={m} />
					<group position={[0, 0.24, 0]} rotation={[hp * 0.5, hy * 0.5, ht * 0.5]}>
						<mesh position={[0, 0.2, 0.02]} geometry={HEAD_GEO} material={m} castShadow />
					</group>
				</group>
				{/* tattered cloak: a ragged mantle + long strips hanging from the shoulders, swaying */}
				<mesh position={[0, 0.82, -0.03]} rotation={[0.05, 0, 0]} material={cm}>
					<cylinderGeometry args={[0.17, 0.31, 0.22, 18, 1, true, PI * 0.35, PI * 1.3]} />
				</mesh>
				{Array.from({length: 11}, (_, i) => {
					const a = -PI * 0.6 + (i / 10) * PI * 1.2 + PI;
					const len = 0.7 + hash(i + 3) * 1.3;
					const sw = Math.sin(t * 2.2 + i * 1.7) * 0.06 + walk * Math.sin(ph + i) * 0.1;
					return (
						<group key={i} position={[Math.sin(a) * 0.3, 0.72, Math.cos(a) * 0.22]} rotation={[sw + (Math.cos(a) < 0 ? -0.08 : 0.05) - lean * 0.6, a, 0]}>
							<mesh position={[0, -len / 2, 0]} material={cm}>
								<planeGeometry args={[0.05 + hash(i) * 0.06, len, 1, 4]} />
							</mesh>
						</group>
					);
				})}
			</group>
			{/* the dark shell breaking off in shards */}
			{fall > 0.02 &&
				Array.from({length: 40}, (_, i) => {
					const y0 = 0.3 + hash(i) * 2.9;
					const a = hash(i + 7) * PI * 2;
					const r = 0.12 + hash(i + 3) * 0.15;
					const u = cl(fall * 1.6 - hash(i + 11) * 0.5);
					const y = Math.max(0.03, y0 - u * u * 3.2);
					return (
						<mesh key={i} position={[Math.sin(a) * (r + u * 0.6), y, Math.cos(a) * (r + u * 0.6)]} rotation={[u * 4 + i, u * 3, i]} material={m}>
							<tetrahedronGeometry args={[0.05 + hash(i + 2) * 0.07, 0]} />
						</mesh>
					);
				})}
			{crack > 0.05 && <pointLight position={[0, 2.4, 0.5]} color="#ff9a40" intensity={crack * 5} distance={6} />}
			{/* rim light so the dark body reads against the night */}
			<pointLight position={[0.5, 3.9, -1.1]} color="#8fb0ff" intensity={6} distance={4.5} decay={1.5} />
			<pointLight position={[-0.4, 2.2, 1.4]} color="#ffd0a0" intensity={1.2} distance={3.5} decay={1.5} />
		</group>
	);
};
/** the photo of Samuel (old, sepia): a framed print */
export const PhotoSamuel: React.FC<{p: V3; yaw?: number; s?: number; tiltBack?: number}> = ({p, yaw = 0, s = 1, tiltBack = 0}) => (
	<group position={p} rotation={[tiltBack, yaw, 0]} scale={s}>
		<B p={[0, 0, 0]} s={[0.36, 0.44, 0.03]} m={std('#5a3a1e', 0.5)} />
		<mesh position={[0, 0, 0.017]} material={mat('samPhoto', () => new THREE.MeshStandardMaterial({map: PHOTO.tex ?? undefined, roughness: 0.6}))}>
			<planeGeometry args={[0.3, 0.38]} />
		</mesh>
	</group>
);
export const PHOTO: {tex: THREE.Texture | null} = {tex: null};
export const loadPhoto = async () => {
	if (PHOTO.tex) return;
	const t = await new THREE.TextureLoader().loadAsync(staticFile('bell/samuel_photo.png'));
	t.colorSpace = THREE.SRGBColorSpace;
	PHOTO.tex = t;
};

// ================================================================ KAI'S SHOP (inside)
export const SHOP = {w: 11, d: 9, h: 3.6};
export const COUNTER: V3 = [1.6, 0, -1.4];
export const SHOP_DOOR: V3 = [-3.6, 0, SHOP.d / 2];
/** a dusty book row (instanced-free: a few boxes with spine colours) */
const Books: React.FC<{p: V3; w: number; seed: number}> = ({p, w, seed}) => {
	const n = Math.floor(w / 0.06);
	let x = -w / 2;
	return (
		<group position={p}>
			{Array.from({length: n}, (_, i) => {
				const bw = 0.035 + hash(seed + i) * 0.04;
				const bh = 0.2 + hash(seed * 3 + i) * 0.1;
				const cx = x + bw / 2;
				x += bw + 0.004;
				if (x > w / 2) return null;
				const c = ['#6a2a22', '#22364a', '#3a4a22', '#5a4628', '#2a2a2a', '#7a5a2a', '#4a2242'][Math.floor(hash(seed + i * 5) * 7)];
				return <B key={i} p={[cx, bh / 2, 0]} s={[bw, bh, 0.2]} m={std(c, 0.85)} noShadow round={0.004} />;
			})}
		</group>
	);
};
export const Shop: React.FC<{t: number; hours: number}> = ({t, hours}) => {
	const {w, d, h} = SHOP;
	const tick = Math.floor(t);
	return (
		<>
			<Plane p={[0, 0, 0]} s={[w, d]} m={tm('oldFloor', 3, 3, '#c8b8a8')} />
			<Plane p={[0, h, 0]} s={[w, d]} m={std('#5a4a3a', 0.9)} r={[PI / 2, 0, 0]} />
			{/* walls */}
			<Plane p={[0, h / 2, -d / 2]} s={[w, h]} m={tm('paint', 3, 1, '#b8a888')} r={[0, 0, 0]} />
			<Plane p={[-w / 2, h / 2, 0]} s={[d, h]} m={tm('paint', 3, 1, '#b8a888')} r={[0, PI / 2, 0]} />
			<Plane p={[w / 2, h / 2, 0]} s={[d, h]} m={tm('paint', 3, 1, '#b8a888')} r={[0, -PI / 2, 0]} />
			<Plane p={[0, h / 2, d / 2]} s={[w, h]} m={tm('paint', 3, 1, '#b8a888')} r={[0, PI, 0]} />
			{/* wooden wainscot + ceiling beams */}
			<B p={[0, 0.5, -d / 2 + 0.03]} s={[w, 1.0, 0.04]} m={tm('mwood', 4, 0.5, '#8a6a4a')} />
			{[-3, 0, 3].map((x) => (
				<B key={x} p={[x, h - 0.12, 0]} s={[0.22, 0.24, d]} m={tm('mwood', 0.3, 3, '#6a4a30')} />
			))}
			{/* the street window + door (front wall) with daylight */}
			<mesh position={[1.2, 1.6, d / 2 - 0.02]} rotation={[0, PI, 0]} material={glow([1.5, 1.5, 1.4])}>
				<planeGeometry args={[4.4, 2.0]} />
			</mesh>
			<B p={[1.2, 1.6, d / 2 - 0.06]} s={[4.6, 0.08, 0.08]} m={std('#3a2a1e', 0.6)} />
			<B p={[1.2, 0.58, d / 2 - 0.1]} s={[4.6, 0.12, 0.25]} m={std('#3a2a1e', 0.6)} />
			<B p={[SHOP_DOOR[0], 1.15, d / 2 - 0.05]} s={[1.1, 2.3, 0.08]} m={std('#3a2a1e', 0.6)} />
			<mesh position={[SHOP_DOOR[0], 1.55, d / 2 - 0.1]} rotation={[0, PI, 0]} material={glow([1.4, 1.4, 1.3])}>
				<planeGeometry args={[0.7, 1.0]} />
			</mesh>
			{/* back wall: grandfather clocks + wall clocks of every kind */}
			{[-4.4, -3.3, 3.6, 4.6].map((x, i) => (
				<G key={x} id="vintage_grandfather_clock_01" p={[x, 0, -d / 2 + 0.35]} yaw={0} s={0.96 + (i % 2) * 0.06} />
			))}
			{[
				[-1.9, 2.4],
				[-0.8, 2.75],
				[0.4, 2.35],
				[1.5, 2.8],
				[-1.4, 1.75],
				[1.0, 1.7],
				[2.4, 2.2],
			].map(([x, y], i) => (
				<G key={i} id={i % 3 === 2 ? 'vintage_telephone_wall_clock' : 'wall_clock'} p={[x, y - (i % 3 === 2 ? 0.35 : 0.2), -d / 2 + 0.06]} yaw={0} s={0.8 + hash(i) * 0.6} />
			))}
			{/* left wall: dusty bookshelves */}
			{[-2.6, -0.6, 1.4].map((z) => (
				<G key={z} id="wooden_bookshelf_worn" p={[-w / 2 + 0.3, 0, z]} yaw={PI / 2} />
			))}
			{/* right wall: display shelves with mantel clocks, alarm clocks, pocket watches */}
			{[-2.4, 0.2].map((z, i) => (
				<group key={z}>
					<G id="wooden_display_shelves_01" p={[w / 2 - 0.35, 0, z]} yaw={-PI / 2} />
					{[0.62, 1.12, 1.6].map((y, j) => (
						<G key={y} id={j === 1 ? 'alarm_clock_01' : 'mantel_clock_01'} p={[w / 2 - 0.35, y, z + (j - 1) * 0.35]} yaw={-PI / 2 + (hash(i + j) - 0.5)} />
					))}
				</group>
			))}
			<G id="vintage_cabinet_01" p={[w / 2 - 0.4, 0, 2.6]} yaw={-PI / 2} />
			{/* the counter: cash register, ledger, magnifier, desk lamp, pocket watches */}
			<B p={[COUNTER[0], 0.5, COUNTER[2]]} s={[3.2, 1.0, 0.8]} m={tm('mwood', 2, 0.6, '#7a5a3a')} />
			<B p={[COUNTER[0], 1.02, COUNTER[2]]} s={[3.35, 0.05, 0.9]} m={std('#4a3020', 0.4)} />
			<G id="bl_register" p={[COUNTER[0] + 1.1, 1.045, COUNTER[2]]} yaw={0} />
			<G id="magnifying_glass_01" p={[COUNTER[0] - 0.5, 1.05, COUNTER[2] + 0.1]} yaw={0.6} />
			<G id="desk_lamp_arm_01" p={[COUNTER[0] - 1.25, 1.045, COUNTER[2] - 0.15]} yaw={0.4} />
			{[0, 1, 2].map((i) => (
				<G key={i} id="pocket_watch" p={[COUNTER[0] - 0.1 + i * 0.12, 1.05, COUNTER[2] + 0.25]} yaw={i} />
			))}
			<G id="book_encyclopedia_set_01" p={[COUNTER[0] + 0.3, 1.045, COUNTER[2] - 0.25]} yaw={0} />
			<pointLight position={[COUNTER[0] - 1.2, 1.5, COUNTER[2]]} color="#ffcc88" intensity={1.6} distance={4} />
			{/* armchair + table + oil lamp + crate of old clocks */}
			<G id="ArmChair_01" p={[-3.4, 0, -1.0]} yaw={0.6} />
			<G id="WoodenTable_02" p={[-2.0, 0, 0.4]} yaw={0.2} />
			<G id="bl_oil_lamp" p={[-2.0, 0.8, 0.4]} />
			<G id="mantel_clock_01" p={[-1.7, 0.8, 0.2]} yaw={0.5} />
			{/* pendulums swinging in the grandfather clocks (tiny gleam) */}
			<group>
				{[-4.4, -3.3, 3.6, 4.6].map((x, i) => (
					<mesh key={x} position={[x + Math.sin(t * PI + i) * 0.06, 0.9, -d / 2 + 0.62]} material={glow([1.0, 0.82, 0.4])}>
						<circleGeometry args={[0.05, 12]} />
					</mesh>
				))}
			</group>
			{/* a big wall clock face right over the counter showing the time */}
			<ClockFace p={[COUNTER[0], 2.6, -d / 2 + 0.04]} yaw={0} r={0.42} hours={hours} />
			{/* dust motes in the window light */}
			{Array.from({length: 40}, (_, i) => (
				<mesh key={i} position={[1.2 + (hash(i) - 0.5) * 4, 0.6 + ((hash(i + 40) * 2.4 + t * 0.05 * (0.5 + hash(i))) % 2.4), d / 2 - 0.6 - hash(i + 80) * 3]} material={glow([1.2, 1.1, 0.9])}>
					<sphereGeometry args={[0.008, 4, 3]} />
				</mesh>
			))}
			<group visible={tick >= 0} />
		</>
	);
};

// ================================================================ SCHOOL HALLWAY
export const HALL = {w: 5.0, l: 30, h: 3.3};
const Locker: React.FC<{p: V3; yaw: number; c: string; open?: number}> = ({p, yaw, c, open = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.95, -0.25]} s={[0.46, 1.9, 0.5]} m={std(c, 0.45, 0.6)} />
		<group position={[-0.22, 0.95, 0.005]} rotation={[0, -open * 1.6, 0]}>
			<B p={[0.22, 0, 0]} s={[0.44, 1.86, 0.025]} m={std(c, 0.4, 0.6)} />
			{[0.55, 0.62, 0.69].map((y) => (
				<B key={y} p={[0.22, y, 0.015]} s={[0.3, 0.025, 0.01]} m={std('#1a1a1a', 0.6)} noShadow />
			))}
			<B p={[0.38, 0.05, 0.03]} s={[0.04, 0.16, 0.03]} m={std('#c8c8c8', 0.3, 0.8)} noShadow />
		</group>
	</group>
);
export const School: React.FC<{t: number}> = () => {
	const {w, l, h} = HALL;
	return (
		<>
			<Plane p={[0, 0, 0]} s={[w, l]} m={tm('tiles', 3, 18, '#e8e4dc')} />
			<Plane p={[0, h, 0]} s={[w, l]} m={std('#f0eee8', 0.9)} r={[PI / 2, 0, 0]} />
			{[-1, 1].map((s) => (
				<group key={s}>
					<Plane p={[s * w / 2, h / 2, 0]} s={[l, h]} m={tm('paint', 8, 1, '#e8dcc0')} r={[0, -s * PI / 2, 0]} />
					{/* lockers rows */}
					{Array.from({length: 40}, (_, i) => {
						const z = -l / 2 + 1.5 + i * 0.47;
						if (Math.abs(z - 4) < 1.2 && s > 0) return null; // classroom door gap
						if (Math.abs(z + 7) < 1.0 && s < 0) return null;
						return <Locker key={i} p={[s * (w / 2 - 0.02), 0, z]} yaw={-s * PI / 2} c={s > 0 ? '#2a5aa8' : '#c8502a'} open={s > 0 && i === 12 ? 1 : 0} />;
					})}
					<B p={[s * (w / 2 - 0.01), 2.05, 0]} s={[0.04, 0.12, l]} m={std('#8a2a2a', 0.7)} noShadow />
				</group>
			))}
			{/* the classroom door (open) with desks + chalkboard visible */}
			<group position={[w / 2, 0, 4]}>
				<B p={[0.02, 1.15, 0.85]} s={[0.06, 2.3, 0.1]} m={std('#6a4a30', 0.6)} />
				<B p={[0.02, 1.15, -0.85]} s={[0.06, 2.3, 0.1]} m={std('#6a4a30', 0.6)} />
				<B p={[0.5, 1.15, 1.25]} s={[0.9, 2.2, 0.05]} m={std('#8a6a4a', 0.6)} r={[0, 0.9, 0]} />
				<Plane p={[3.2, 0, 0]} s={[6, 7]} m={tm('oldFloor', 2, 2, '#c8b8a8')} />
				<Plane p={[3.2, h, 0]} s={[6, 7]} m={std('#f0eee8', 0.9)} r={[PI / 2, 0, 0]} />
				<Plane p={[6.2, h / 2, 0]} s={[7, h]} m={tm('paint', 2, 1, '#d8e4d0')} r={[0, -PI / 2, 0]} />
				<Plane p={[3.2, h / 2, -3.5]} s={[6, h]} m={tm('paint', 2, 1, '#d8e4d0')} r={[0, 0, 0]} />
				<Plane p={[3.2, h / 2, 3.5]} s={[6, h]} m={tm('paint', 2, 1, '#d8e4d0')} r={[0, PI, 0]} />
				<G id="standing_chalkboard_01" p={[5.6, 0, 0]} yaw={-PI / 2} />
				{[1.6, 3.0, 4.4].flatMap((x) => [-1.6, 0, 1.6].map((z) => <G key={`${x}${z}`} id="SchoolDesk_01" p={[x, 0, z]} yaw={PI / 2} />))}
				{[1.2, 2.6, 4.0].flatMap((x) => [-1.6, 0, 1.6].map((z) => <G key={`c${x}${z}`} id="SchoolChair_01" p={[x, 0, z]} yaw={PI / 2} />))}
				<pointLight position={[3.2, 2.8, 0]} intensity={2.5} distance={8} color="#fff6e8" />
			</group>
			{/* ceiling lights, fire alarm, extinguisher, wet floor sign, a wall clock, notice board */}
			{[-12, -6, 0, 6, 12].map((z) => (
				<group key={z}>
					<G id="mounted_fluorescent_lights" p={[0, h - 0.12, z]} yaw={PI / 2} />
					<mesh position={[0, h - 0.13, z]} rotation={[PI / 2, 0, 0]} material={glow([1.6, 1.6, 1.55])}>
						<planeGeometry args={[0.25, 1.1]} />
					</mesh>
				</group>
			))}
			<G id="fire_alarm" p={[-w / 2 + 0.05, 1.5, -2.2]} yaw={PI / 2} />
			<G id="korean_fire_extinguisher_01" p={[-w / 2 + 0.2, 0, 1.3]} yaw={PI / 2} />
			<G id="WetFloorSign_01" p={[0.9, 0, -5.5]} yaw={0.4} />
			<G id="wall_clock" p={[w / 2 - 0.05, 2.5, 8]} yaw={-PI / 2} />
			<group position={[-w / 2 + 0.03, 1.65, 6]} rotation={[0, PI / 2, 0]}>
				<B p={[0, 0, 0]} s={[2.4, 1.2, 0.04]} m={std('#b88a5a', 0.9)} />
				{[-0.8, -0.2, 0.5].map((x, i) => (
					<mesh key={x} position={[x, 0.05 * i, 0.03]} rotation={[0, 0, (hash(i) - 0.5) * 0.2]} material={std(['#fff6c0', '#d0ecff', '#ffd6e0'][i], 0.8)}>
						<planeGeometry args={[0.5, 0.65]} />
					</mesh>
				))}
				<Sign p={[0, 0.48, 0.04]} w={1.4} h={0.2} txt="WINTER FAIR" bg="#2a6a3a" fg="#ffffff" font={60} />
			</group>
			<mesh position={[0, h / 2, -l / 2 + 0.01]} material={glow([1.4, 1.45, 1.5])}>
				<planeGeometry args={[w * 0.6, h * 0.7]} />
			</mesh>
		</>
	);
};

// ================================================================ THE TOWER (inside)
export const TI = {half: 5, top: 12, roof: 21};
/** the stairs: 4 flights round the walls, each 3 m up; returns the walking path (centre of the stairs) */
const FL = 4.15; // stair centre line distance from the middle
export const STAIR_PATH: V3[] = [
	[FL, 0, 3.6],
	[FL, 3, -3.6],
	[FL - 0.1, 3, -FL],
	[3.6, 3, -FL],
	[-3.6, 6, -FL],
	[-FL, 6, -FL + 0.1],
	[-FL, 6, -3.6],
	[-FL, 9, 3.6],
	[-FL, 9, FL],
	[-3.6, 9, FL],
	[3.6, 12, FL],
	[FL - 0.6, 12, FL - 0.6],
];
export const pathAt = (path: V3[], u: number): {p: V3; yaw: number} => {
	const seg: number[] = [];
	let tot = 0;
	for (let i = 1; i < path.length; i++) {
		const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]) + 0.001;
		seg.push(l);
		tot += l;
	}
	let d = cl(u) * tot;
	for (let i = 0; i < seg.length; i++) {
		if (d <= seg[i] || i === seg.length - 1) {
			const k = cl(d / seg[i]);
			const a = path[i];
			const b = path[i + 1];
			return {p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], yaw: Math.atan2(b[0] - a[0], b[2] - a[2])};
		}
		d -= seg[i];
	}
	return {p: path[path.length - 1], yaw: 0};
};
const Flight: React.FC<{a: V3; b: V3}> = ({a, b}) => {
	const n = 16;
	const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
	const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
	const wood = tm('mwood', 0.6, 0.2, '#8a6a4a');
	return (
		<group position={a} rotation={[0, yaw, 0]}>
			{Array.from({length: n}, (_, i) => (
				<B key={i} p={[0, (i + 1) * (3 / n) - 0.06, (i + 0.5) * (len / n)]} s={[1.15, 0.08, len / n + 0.04]} m={wood} round={0.01} />
			))}
			{/* stringer + rail on the open side */}
			<B p={[-0.6, 1.45, len / 2]} s={[0.08, 0.3, Math.hypot(len, 3)]} m={tm('mwood', 0.2, 3, '#6a4a30')} r={[-Math.atan2(3, len), 0, 0]} />
			<B p={[-0.62, 2.45, len / 2]} s={[0.06, 0.06, Math.hypot(len, 3)]} m={tm('mwood', 0.2, 3, '#5a3a20')} r={[-Math.atan2(3, len), 0, 0]} />
			{[0.15, 0.5, 0.85].map((k) => (
				<B key={k} p={[-0.62, 3 * k + 0.5, len * k]} s={[0.05, 1.0, 0.05]} m={std('#5a3a20', 0.7)} />
			))}
		</group>
	);
};
const Landing: React.FC<{p: V3}> = ({p}) => <B p={[p[0], p[1] - 0.06, p[2]]} s={[1.3, 0.12, 1.3]} m={tm('mwood', 0.4, 0.4, '#7a5a3a')} />;
export const BELL_P: V3 = [0, TI.top + 5.0, 0];
export const LADDER_BASE: V3 = [0, TI.top, 0.55];
/** the tower inside: stone shaft, stairs, belfry floor + bell + louvred openings, moonlight */
export const TowerInside: React.FC<{t: number; swing: number; clap: number; clapper: 'in' | 'gone'; ladder: 'up' | 'down' | 'none'; heart?: number; phone?: boolean}> = ({t, swing, clap, clapper, ladder, heart = 0, phone}) => {
	const {half, top, roof} = TI;
	const wall = tm('church', 2.5, 5, '#a8a49c');
	return (
		<>
			<Plane p={[0, 0, 0]} s={[2 * half, 2 * half]} m={tm('cobble', 3, 3, '#9a968e')} />
			{[0, 1, 2, 3].map((i) => (
				<Plane key={i} p={[Math.sin((i * PI) / 2) * -half, roof / 2, Math.cos((i * PI) / 2) * -half]} s={[2 * half, roof]} m={wall} r={[0, (i * PI) / 2, 0]} />
			))}
			<Plane p={[0, roof, 0]} s={[2 * half, 2 * half]} m={tm('mwood', 3, 3, '#4a3a2a')} r={[PI / 2, 0, 0]} />
			{/* the tower door (ground floor, south) */}
			<group position={[0, 0, half - 0.05]} rotation={[0, PI, 0]}>
				<G id="large_castle_door" p={[0, 0, 0]} s={0.8} />
			</group>
			{/* stairs */}
			<Flight a={[FL, 0, 3.6]} b={[FL, 3, -3.6]} />
			<Landing p={[FL, 3, -FL]} />
			<Flight a={[3.6, 3, -FL]} b={[-3.6, 6, -FL]} />
			<Landing p={[-FL, 6, -FL]} />
			<Flight a={[-FL, 6, -3.6]} b={[-FL, 9, 3.6]} />
			<Landing p={[-FL, 9, FL]} />
			<Flight a={[-3.6, 9, FL]} b={[3.6, 12, FL]} />
			{/* belfry floor (heavy planks) with the stair opening along the south wall */}
			<B p={[0, top - 0.12, -0.75]} s={[2 * half, 0.24, 2 * half - 1.5]} m={tm('mwood', 3, 3, '#7a5a3a')} />
			<B p={[FL, top - 0.12, FL]} s={[1.7, 0.24, 1.5]} m={tm('mwood', 1, 1, '#7a5a3a')} />
			{/* safety rail along the opening */}
			<B p={[-0.4, top + 0.95, half - 1.55]} s={[8.2, 0.07, 0.07]} m={std('#5a3a20', 0.7)} />
			{[-4.3, -2.2, 0, 2.2].map((x) => (
				<B key={x} p={[x, top + 0.5, half - 1.55]} s={[0.07, 1.0, 0.07]} m={std('#5a3a20', 0.7)} />
			))}
			{/* big louvred arches in the belfry walls (moonlit sky) */}
			{[0, 1, 2, 3].map((i) => (
				<group key={i} rotation={[0, (i * PI) / 2, 0]}>
					<mesh position={[0, top + 5.0, -half + 0.03]} material={glow([0.05, 0.09, 0.24])}>
						<planeGeometry args={[3.0, 5.0]} />
					</mesh>
					{[0, 1, 2, 3, 4, 5].map((k) => (
						<B key={k} p={[0, top + 3.0 + k * 0.75, -half + 0.12]} s={[3.0, 0.08, 0.25]} m={tm('mwood', 1, 0.1, '#5a4a3a')} r={[0.6, 0, 0]} />
					))}
					{/* narrow slit windows lower down: moonlight shafts */}
					{[2.4, 6.5].map((y) => (
						<mesh key={y} position={[i % 2 ? 1.5 : -1.5, y, -half + 0.03]} material={glow([0.35, 0.45, 0.8])}>
							<planeGeometry args={[0.35, 1.3]} />
						</mesh>
					))}
				</group>
			))}
			{/* hanging lanterns + crates + barrels + an old rack (it's been a storeroom for years) */}
			<G id="lantern_chandelier_01" p={[0, roof - 1.0, 0]} s={0.9} />
			<G id="bl_crate" p={[-3.6, 0, -3.4]} yaw={0.3} />
			<G id="wooden_crate_02" p={[-3.5, 0.6, -3.3]} yaw={0.9} />
			<G id="bl_barrels" p={[-3.2, 0, 2.9]} />
			<G id="worn_metal_rack" p={[-0.6, 0, -half + 0.45]} />
			<G id="wooden_ladder_02" p={[-3.0, top, -3.8]} yaw={0.2} tilt={[0.0, 0.25]} />
			<G id="bl_crate" p={[3.6, top, -3.2]} yaw={0.6} />
			{/* the bell */}
			<Bell p={BELL_P} swing={swing} clap={clap} clapper={clapper} glowHeart={heart} post={5.0} />
			{/* the ladder up into the bell, or lying on the floor */}
			{ladder === 'up' && <G id="bl_ladder" p={LADDER_BASE} yaw={0} tilt={[-0.2, 0]} />}
			{ladder === 'down' && <G id="bl_ladder" p={[2.6, top + 0.05, 1.8]} yaw={1.2} tilt={[PI / 2 - 0.05, 0]} />}
			{/* Tobi's phone on the landing below, screen lit, playing */}
			{phone && (
				<group position={[-FL + 0.1, 9.02, FL - 0.2]} rotation={[0, 0.7, 0]}>
					<B p={[0, 0.01, 0]} s={[0.08, 0.012, 0.16]} m={std('#151515', 0.3, 0.4)} />
					<mesh position={[0, 0.018, 0]} rotation={[-PI / 2, 0, 0]} material={glow([0.8, 1.1, 1.6])}>
						<planeGeometry args={[0.07, 0.145]} />
					</mesh>
					<pointLight position={[0, 0.3, 0]} intensity={1.2 + 0.5 * Math.sin(t * 18)} color="#9ac0ff" distance={3} />
				</group>
			)}
			{/* moonlight + lantern glow */}
			<pointLight position={[0, roof - 1.6, 0]} color="#ffb870" intensity={2.2} distance={14} decay={1.4} />
			<pointLight position={[0, 3.2, 0]} color="#9aa8e0" intensity={5} distance={12} decay={1.3} />
			<pointLight position={[2.5, TI.top + 3.5, 2.5]} color="#9ab4ff" intensity={6} distance={10} decay={1.3} />
			<pointLight position={[-3.3, 10.6, 3.3]} color="#ffc890" intensity={9} distance={7} decay={1.4} />
			<pointLight position={[-2.6, TI.top + 2.4, 2.6]} color="#ffc890" intensity={3} distance={7} decay={1.4} />
			<pointLight position={[-2.5, TI.top + 2.2, -2]} color="#ffc890" intensity={2.5} distance={8} decay={1.4} />
			<pointLight position={[-2, 2.2, 3]} color="#ffcf9a" intensity={3} distance={9} decay={1.4} />
			{/* cobwebs in corners */}
			{[0, 1, 2, 3].map((i) => (
				<mesh key={`cw${i}`} position={[Math.sin(i * PI / 2 + PI / 4) * 6.3 * 0.7, top - 0.6, Math.cos(i * PI / 2 + PI / 4) * 6.3 * 0.7]} rotation={[0, i * PI / 2 + PI / 4 + PI, 0]} material={mat('web', () => new THREE.MeshBasicMaterial({color: '#cfd4e0', transparent: true, opacity: 0.18, side: THREE.DoubleSide}))}>
					<circleGeometry args={[0.9, 9, 0, PI]} />
				</mesh>
			))}
			{/* dust in the air */}
			{Array.from({length: 70}, (_, i) => (
				<mesh key={i} position={[(hash(i) - 0.5) * 8, (hash(i + 70) * 11 + t * 0.04 * (0.4 + hash(i))) % 11 + 0.5, (hash(i + 140) - 0.5) * 8]} material={glow([0.9, 0.85, 0.8])}>
					<sphereGeometry args={[0.01, 4, 3]} />
				</mesh>
			))}
		</>
	);
};
