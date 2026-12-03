/** Props + the mayor's bedroom for "The Sleep Swap". */
import React from 'react';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, mat, Room, std} from '../town1/Sets';

export const PizzaBox: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
	<group position={p} rotation={r}>
		<B p={[0, 0, 0]} s={[0.36, 0.05, 0.36]} m={std('#e7d2a8', 0.8)} round={0.005} />
		<mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
			<circleGeometry args={[0.1, 20]} />
			<meshStandardMaterial color="#d8402e" />
		</mesh>
	</group>
);
export const Letter: React.FC<{p: V3; r?: V3}> = ({p, r}) => <B p={p} r={r} s={[0.2, 0.13, 0.01]} m={std('#f6f2e6', 0.8)} round={0.002} />;
export const Plate: React.FC<{p: V3; items: 'cookies' | 'pancakes'; n?: number}> = ({p, items, n = 6}) => (
	<group position={p}>
		<mesh castShadow receiveShadow>
			<cylinderGeometry args={[0.17, 0.15, 0.025, 24]} />
			<meshStandardMaterial color="#f7f5f0" roughness={0.3} />
		</mesh>
		{items === 'cookies' &&
			Array.from({length: n}, (_, i) => (
				<mesh key={i} position={[Math.cos(i * 1.1) * 0.08 * (i % 3 ? 1 : 0.2), 0.022 + Math.floor(i / 3) * 0.018, Math.sin(i * 1.1) * 0.08 * (i % 3 ? 1 : 0.2)]} castShadow>
					<cylinderGeometry args={[0.045, 0.045, 0.014, 16]} />
					<meshStandardMaterial color="#c58a4a" roughness={0.8} />
				</mesh>
			))}
		{items === 'pancakes' && (
			<>
				{Array.from({length: n}, (_, i) => (
					<mesh key={i} position={[0, 0.025 + i * 0.022, 0]} castShadow>
						<cylinderGeometry args={[0.11, 0.11, 0.02, 24]} />
						<meshStandardMaterial color="#d79a4e" roughness={0.6} />
					</mesh>
				))}
				<B p={[0, 0.03 + n * 0.022, 0]} s={[0.05, 0.02, 0.05]} m={std('#f7e48a', 0.3)} round={0.008} />
			</>
		)}
	</group>
);
export const Glass: React.FC<{p: V3; fill?: number}> = ({p, fill = 0.8}) => (
	<group position={p}>
		<mesh>
			<cylinderGeometry args={[0.035, 0.03, 0.12, 16, 1, true]} />
			<meshStandardMaterial color="#dfefff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} />
		</mesh>
		<mesh position={[0, -0.06 + 0.06 * fill, 0]}>
			<cylinderGeometry args={[0.031, 0.029, 0.12 * fill, 16]} />
			<meshStandardMaterial color="#ff9c1a" roughness={0.3} />
		</mesh>
	</group>
);
export const Jug: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
	<group position={p} rotation={r}>
		<mesh castShadow>
			<cylinderGeometry args={[0.06, 0.07, 0.2, 16]} />
			<meshStandardMaterial color="#ff9c1a" roughness={0.2} transparent opacity={0.85} />
		</mesh>
	</group>
);
export const Sheep: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		{[-0.07, 0, 0.07].map((x, i) => (
			<mesh key={i} position={[x, 0.02 * (i % 2), 0]}>
				<sphereGeometry args={[0.09, 14, 10]} />
				<meshStandardMaterial color="#ffffff" roughness={0.9} />
			</mesh>
		))}
		<B p={[0.15, 0.03, 0]} s={[0.07, 0.08, 0.07]} m={std('#2a2a2a', 0.6)} round={0.02} />
		{[-0.06, 0.06].map((x) => [-0.04, 0.04].map((z) => <B key={`${x}${z}`} p={[x, -0.1, z]} s={[0.025, 0.08, 0.025]} m={std('#2a2a2a', 0.6)} round={0.008} />))}
	</group>
);
export const Bathtub: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<B p={[0, 0.28, 0]} s={[1.6, 0.56, 0.8]} m={std('#f8f8f6', 0.2)} round={0.1} />
		<mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
			<planeGeometry args={[1.4, 0.6]} />
			<meshStandardMaterial color="#9fd4f2" roughness={0.05} transparent opacity={0.85} />
		</mesh>
		<B p={[-0.82, 0.8, 0]} s={[0.04, 0.5, 0.04]} m={std('#cfd3d8', 0.2, 0.8)} />
	</group>
);
// ---------------------------------------------------------------- the mayor's bedroom
const calTex = () =>
	ctex('awake-cal', 512, 600, (c, W, H) => {
		c.fillStyle = '#fbf8ef';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#c0392b';
		c.fillRect(0, 0, W, 96);
		c.fillStyle = '#fff';
		c.font = '900 64px Montserrat';
		c.textAlign = 'center';
		c.fillText('DECEMBER', W / 2, 72);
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
const clockFace = () =>
	ctex('alarmface', 128, 128, (c, W) => {
		c.fillStyle = '#ffffff';
		c.beginPath();
		c.arc(W / 2, W / 2, W / 2 - 2, 0, Math.PI * 2);
		c.fill();
		c.strokeStyle = '#222';
		c.lineWidth = 4;
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			c.beginPath();
			c.moveTo(W / 2 + Math.sin(a) * 48, W / 2 - Math.cos(a) * 48);
			c.lineTo(W / 2 + Math.sin(a) * 56, W / 2 - Math.cos(a) * 56);
			c.stroke();
		}
		c.lineWidth = 6;
		c.beginPath();
		c.moveTo(W / 2, W / 2);
		c.lineTo(W / 2, W / 2 - 40);
		c.moveTo(W / 2, W / 2);
		c.lineTo(W / 2 + 26, W / 2 + 10);
		c.stroke();
	});
export const AlarmClock: React.FC<{p: V3; yaw?: number; col: string; t: number; ring?: boolean}> = ({p, yaw = 0, col, t, ring}) => {
	const sh = ring ? Math.sin(t * 60) * 0.06 : 0;
	return (
		<group position={p} rotation={[0, yaw, sh]}>
			<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[0.1, 0.1, 0.07, 20]} />
				<meshStandardMaterial color={col} roughness={0.3} metalness={0.3} />
			</mesh>
			<mesh position={[0, 0, 0.037]}>
				<circleGeometry args={[0.085, 20]} />
				<meshStandardMaterial map={clockFace()} />
			</mesh>
			{[-1, 1].map((sd) => (
				<mesh key={sd} position={[sd * 0.065, 0.1, 0]}>
					<sphereGeometry args={[0.035, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
					<meshStandardMaterial color={col} metalness={0.5} roughness={0.3} />
				</mesh>
			))}
			{[-1, 1].map((sd) => (
				<B key={'l' + sd} p={[sd * 0.06, -0.11, 0]} s={[0.02, 0.04, 0.02]} m={std('#333', 0.4)} />
			))}
		</group>
	);
};
export const CoffeePot: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh castShadow>
			<cylinderGeometry args={[0.06, 0.08, 0.18, 16]} />
			<meshStandardMaterial color="#dfefff" transparent opacity={0.5} roughness={0.05} />
		</mesh>
		<mesh position={[0, -0.03, 0]}>
			<cylinderGeometry args={[0.055, 0.075, 0.1, 16]} />
			<meshStandardMaterial color="#3b2416" roughness={0.3} />
		</mesh>
		<B p={[0, 0.1, 0]} s={[0.13, 0.03, 0.13]} m={std('#1e1e1e', 0.5)} round={0.01} />
		<B p={[0.09, 0.0, 0]} s={[0.02, 0.12, 0.03]} m={std('#1e1e1e', 0.5)} round={0.008} />
	</group>
);
/** mayor's bedroom: big bed along x (head at -x), nightstands with alarm clocks, a dresser with coffee pots, calendar on the wall */
export const MayorRoom: React.FC<{t: number; ring?: boolean; children?: React.ReactNode}> = ({t, ring, children}) => {
	const cols = ['#d23a2a', '#2f6fd0', '#e8b82a', '#3aa36a', '#8a4ad0', '#e06a9a'];
	const clocks: V3[] = [];
	for (let i = 0; i < 26; i++) {
		const spots: V3[] = [
			[-2.2 + hash(i * 3.1) * 0.5, 0.71, -2.0 + hash(i * 1.7) * 0.4],
			[1.8 + hash(i * 2.3) * 0.6, 0.71, -2.05 + hash(i * 5.9) * 0.3],
			[-2.5 + hash(i * 7.7) * 4.8, 0.1, 0.4 + hash(i * 4.2) * 1.3],
			[2.75, 0.4 + Math.floor(hash(i * 6.1) * 4) * 0.4, -1.2 + hash(i * 8.3) * 2.0],
		];
		clocks.push(spots[i % 4]);
	}
	return (
		<Room w={6} d={5.4} wall="#c8b48a" floor="wood" night focus={[0, 0, -0.5]}>
			{/* giant bed */}
			<B p={[-0.2, 0.25, -1.55]} s={[2.6, 0.5, 1.9]} m={std('#5a2e1e', 0.5)} />
			<B p={[-0.2, 0.56, -1.55]} s={[2.5, 0.16, 1.82]} m={std('#f4efe4', 0.7)} round={0.06} />
			<B p={[-1.5, 1.0, -1.55]} s={[0.12, 2.0, 1.95]} m={std('#5a2e1e', 0.5)} />
			<B p={[-1.15, 0.7, -1.55]} s={[0.4, 0.14, 1.3]} m={std('#ffffff', 0.8)} round={0.06} />
			<B p={[0.25, 0.65, -1.55]} s={[1.7, 0.08, 1.86]} m={std('#7a1e2e', 0.7)} round={0.04} />
			{/* nightstands */}
			<B p={[-2.2, 0.32, -2.1]} s={[0.6, 0.64, 0.5]} m={std('#5a2e1e', 0.5)} />
			<B p={[2.0, 0.32, -2.1]} s={[0.9, 0.64, 0.5]} m={std('#5a2e1e', 0.5)} />
			{/* shelf on the right wall full of clocks */}
			{[0.3, 0.7, 1.1, 1.5].map((y) => (
				<B key={y} p={[2.8, y, -0.2]} s={[0.3, 0.04, 2.4]} m={std('#6a3a22', 0.6)} />
			))}
			{clocks.map((c, i) => (
				<AlarmClock key={i} p={[c[0], c[1] + 0.11, c[2]]} yaw={c[0] > 2.6 ? -Math.PI / 2 : (hash(i) - 0.5) * 0.8} col={cols[i % cols.length]} t={t + i} ring={ring} />
			))}
			{/* dresser with twenty coffee pots */}
			<B p={[-2.65, 0.45, 0.4]} s={[0.6, 0.9, 2.4]} m={std('#6a3a22', 0.6)} />
			{Array.from({length: 20}, (_, i) => (
				<CoffeePot key={i} p={[-2.75 + (i % 2) * 0.22, 1.0 + (i % 2 ? 0 : 0), -0.6 + Math.floor(i / 2) * 0.22]} />
			))}
			{/* the calendar */}
			<mesh position={[-0.35, 1.95, -2.64]}>
				<planeGeometry args={[0.85, 1.0]} />
				<meshStandardMaterial map={calTex()} roughness={0.8} />
			</mesh>
			<pointLight position={[0.6, 2.2, -1.6]} color="#ffe2b8" intensity={2.5} distance={4} decay={1.5} />
			{children}
		</Room>
	);
};
void mat;
