/**
 * Moving vehicles: a drive path over time (points with times; eases in/out at stops, heading from the direction of
 * travel), the tractor (engine shake + exhaust puffs while running), Mum's car, the tiny mower, and seat helpers so
 * riders sit exactly on the vehicle at every frame.
 */
import React from 'react';
import {G, hash} from './Glb';
import {col} from './World';

type V3 = [number, number, number];
const PI = Math.PI;
/** a path key: at time t the vehicle is at (x, z); hold = it waits there until the next key starts */
export type PK = [number, number, number];
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const posRaw = (keys: PK[], t: number): [number, number] => {
	if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
	for (let i = 0; i < keys.length - 1; i++) {
		const a = keys[i];
		const b = keys[i + 1];
		if (t <= b[0]) {
			// ease only at the ends of the whole run segment chain (keys flagged by equal positions = stops)
			const u = (t - a[0]) / (b[0] - a[0]);
			const stopA = i === 0 || (keys[i - 1][1] === a[1] && keys[i - 1][2] === a[2]);
			const stopB = i + 2 >= keys.length || (keys[i + 2][1] === b[1] && keys[i + 2][2] === b[2]);
			let e = u;
			if (stopA && stopB) e = ease(u);
			else if (stopA) e = u * u * (2 - u); // starts from standing
			else if (stopB) e = 1 - (1 - u) * (1 - u) * (1 + u); // comes to a stop
			return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
		}
	}
	const l = keys[keys.length - 1];
	return [l[1], l[2]];
};
export interface Drive {
	keys: PK[];
	/** heading when standing still before the first move / after the last */
	yaw0: number;
}
/** position + heading (sampled from the direction of travel, smoothed round corners) */
export const driveAt = (dv: Drive, t: number): {p: V3; yaw: number; moving: boolean} => {
	const [x, z] = posRaw(dv.keys, t);
	let yaw = dv.yaw0;
	let moving = false;
	let sx = 0;
	let sz = 0;
	for (let i = -3; i <= 3; i++) {
		const [x0, z0] = posRaw(dv.keys, t + i * 0.12 - 0.04);
		const [x1, z1] = posRaw(dv.keys, t + i * 0.12 + 0.04);
		const w = 4 - Math.abs(i);
		sx += (x1 - x0) * w;
		sz += (z1 - z0) * w;
	}
	if (Math.hypot(sx, sz) > 1e-3) {
		yaw = Math.atan2(sx, sz);
		const [m0, n0] = posRaw(dv.keys, t - 0.04);
		const [m1, n1] = posRaw(dv.keys, t + 0.04);
		moving = Math.hypot(m1 - m0, n1 - n0) > 1e-3;
	} else {
		// standing: keep the heading of the closest movement before (or after) now
		for (let dt = 0.2; dt < 30; dt += 0.2) {
			const [a0, b0] = posRaw(dv.keys, t - dt - 0.05);
			const [a1, b1] = posRaw(dv.keys, t - dt + 0.05);
			if (Math.hypot(a1 - a0, b1 - b0) > 1e-4) {
				yaw = Math.atan2(a1 - a0, b1 - b0);
				break;
			}
			if (t - dt < dv.keys[0][0]) break;
		}
	}
	return {p: [x, 0, z], yaw, moving};
};
/** a point in the vehicle's frame: side (+ = the driver's left), up (world y), forward */
export const seat = (dv: Drive, t: number, side: number, up: number, fwd: number): V3 => {
	const {p, yaw} = driveAt(dv, t);
	const fx = Math.sin(yaw);
	const fz = Math.cos(yaw);
	return [p[0] + fx * fwd + fz * side, up, p[2] + fz * fwd - fx * side];
};
/** puffs of grey smoke rising from a point while the engine runs */
const Puffs: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<>
		{Array.from({length: 6}, (_, i) => {
			const u = (t * 1.4 + i / 6) % 1;
			const s = 0.05 + u * 0.22;
			return (
				<mesh key={i} position={[p[0] + Math.sin(i * 2.1 + t) * 0.12 * u, p[1] + u * 1.1, p[2] - u * 0.5]} scale={s}>
					<icosahedronGeometry args={[1, 1]} />
					<meshStandardMaterial color="#a8a29c" transparent opacity={0.55 * (1 - u)} depthWrite={false} roughness={1} />
				</mesh>
			);
		})}
	</>
);
/** the red tractor: model faces its heading; engine shake + exhaust when running */
export const Tractor: React.FC<{dv?: Drive; p?: V3; yaw?: number; t: number; running?: boolean}> = ({dv, p, yaw, t, running = true}) => {
	const st = dv ? driveAt(dv, t) : {p: p ?? [0, 0, 0], yaw: yaw ?? 0, moving: false};
	const shake = running ? Math.sin(t * 61) * 0.012 + (st.moving ? Math.sin(t * 9) * 0.02 : 0) : 0;
	return (
		<group position={[st.p[0], st.p[1] + Math.abs(shake), st.p[2]]} rotation={[shake * 0.4, st.yaw, shake * 0.6]}>
			<G id="tractor" />
			{running && <Puffs p={[0.0, 2.55, 0.95]} t={t} />}
		</group>
	);
};
/** Mum's little car (same model as the town car) */
export const Car: React.FC<{dv: Drive; t: number; id?: string}> = ({dv, t, id = 'car_NormalCar1'}) => {
	const st = driveAt(dv, t);
	return <G id={id} p={st.p} yaw={st.yaw} />;
};
/** the tiny red ride-on mower (Grandad's knees stick up) */
export const Mower: React.FC<{dv?: Drive; p?: V3; yaw?: number; t: number}> = ({dv, p, yaw, t}) => {
	const st = dv ? driveAt(dv, t) : {p: p ?? [0, 0, 0], yaw: yaw ?? 0};
	const b = Math.sin(t * 40) * 0.01;
	return (
		<group position={[st.p[0], st.p[1] + b, st.p[2]]} rotation={[0, st.yaw, 0]}>
			<mesh position={[0, 0.3, 0.1]} material={col('#c8302a', 0.45, 0.2)} castShadow>
				<boxGeometry args={[0.62, 0.22, 1.1]} />
			</mesh>
			<mesh position={[0, 0.45, 0.42]} material={col('#c8302a', 0.45, 0.2)} castShadow>
				<boxGeometry args={[0.5, 0.18, 0.4]} />
			</mesh>
			<mesh position={[0, 0.48, -0.22]} material={col('#1c1c1c', 0.7)} castShadow>
				<boxGeometry args={[0.44, 0.1, 0.36]} />
			</mesh>
			<mesh position={[0, 0.66, -0.4]} material={col('#1c1c1c', 0.7)}>
				<boxGeometry args={[0.42, 0.34, 0.06]} />
			</mesh>
			{/* steering column + wheel */}
			<mesh position={[0, 0.62, 0.22]} rotation={[-0.5, 0, 0]} material={col('#2a2a2a', 0.5)}>
				<cylinderGeometry args={[0.02, 0.02, 0.42, 6]} />
			</mesh>
			<mesh position={[0, 0.8, 0.12]} rotation={[-PI / 2 + 0.5, 0, 0]} material={col('#2a2a2a', 0.5)}>
				<torusGeometry args={[0.13, 0.02, 6, 16]} />
			</mesh>
			{[[-0.34, 0.45, 0.17], [0.34, 0.45, 0.17], [-0.36, -0.28, 0.22], [0.36, -0.28, 0.22]].map(([x, z, r], i) => (
				<mesh key={i} position={[x, r, z]} rotation={[t * 12, 0, PI / 2]} material={col('#161616', 0.8)} castShadow>
					<cylinderGeometry args={[r, r, 0.14, 12]} />
				</mesh>
			))}
			{/* cut grass flying out of the side chute */}
			{Array.from({length: 8}, (_, i) => {
				const u = (t * 2.5 + hash(i * 3.3)) % 1;
				return (
					<mesh key={i} position={[0.4 + u * 1.2, 0.2 + Math.sin(u * PI) * 0.5, 0.1 - u * 0.3 + hash(i) * 0.3]} material={col('#5f9a3a', 0.9)}>
						<boxGeometry args={[0.05, 0.015, 0.05]} />
					</mesh>
				);
			})}
		</group>
	);
};
