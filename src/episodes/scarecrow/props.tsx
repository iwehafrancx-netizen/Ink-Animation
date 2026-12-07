/** small story props: crows (sitting / flying flocks), the GTA 6 box, the drone, the plane, an egg, a phone, a torch beam */
import React from 'react';
import * as THREE from 'three';
import {G, hash} from './Glb';
import {col, mt} from './World';

type V3 = [number, number, number];
const PI = Math.PI;
/** a crow sitting somewhere, pecking now and then */
export const Crow: React.FC<{p: V3; yaw?: number; t: number; seed?: number}> = ({p, yaw = 0, t, seed = 0}) => {
	const peck = Math.max(0, Math.sin(t * 2.3 + seed * 3)) ** 6;
	return <G id="crow" p={p} yaw={yaw + Math.sin(t * 0.9 + seed) * 0.4} tilt={[peck * 0.6, 0]} />;
};
/** a flying crow: moving along a path, wings flapping (the wing model squashes) */
export const FlyCrow: React.FC<{p: V3; yaw: number; t: number; seed?: number; s?: number}> = ({p, yaw, t, seed = 0, s = 1}) => {
	const fl = Math.sin(t * 14 + seed * 5);
	return (
		<group position={[p[0], p[1] + fl * 0.05, p[2]]} rotation={[0, yaw, fl * 0.15]} scale={[s, s * (0.75 + fl * 0.35), s]}>
			<G id="crow_fly" />
		</group>
	);
};
/** a flock flying up out of the field from (c) between t0 and t0 + 4 s (or circling when circle = true) */
export const Flock: React.FC<{c: V3; t: number; t0: number; n?: number; up?: boolean; land?: V3}> = ({c, t, t0, n = 14, up = true, land}) => {
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const a = hash(i * 3.1) * PI * 2;
		const r0 = 1 + hash(i * 1.7) * 6;
		const dt = Math.max(0, t - t0 - hash(i * 5.3) * 0.4);
		let p: V3;
		let yaw = a + PI / 2;
		if (land) {
			// fly in from far away and land on the target
			const k = Math.min(1, dt / 2.2);
			const e = 1 - (1 - k) ** 3;
			const far: V3 = [land[0] + Math.cos(a) * 30, land[1] + 12 + hash(i) * 8, land[2] + Math.sin(a) * 30];
			const to: V3 = [land[0] + Math.cos(a) * (0.3 + hash(i * 2) * 1.3), land[1] + hash(i * 4) * 1.6, land[2] + Math.sin(a) * (0.3 + hash(i * 2) * 0.6)];
			p = [far[0] + (to[0] - far[0]) * e, far[1] + (to[1] - far[1]) * e, far[2] + (to[2] - far[2]) * e];
			yaw = Math.atan2(to[0] - far[0], to[2] - far[2]);
			if (k >= 1) {
				out.push(<Crow key={i} p={to} yaw={yaw} t={t} seed={i} />);
				continue;
			}
		} else if (up) {
			p = [c[0] + Math.cos(a) * (r0 + dt * 3), c[1] + dt * (3 + hash(i * 7) * 3), c[2] + Math.sin(a) * (r0 + dt * 3)];
		} else {
			const w = t * 0.6 + a;
			p = [c[0] + Math.cos(w) * (6 + r0), c[1] + 8 + Math.sin(t + i) * 1.5, c[2] + Math.sin(w) * (6 + r0)];
			yaw = -w;
		}
		out.push(<FlyCrow key={i} p={p} yaw={yaw} t={t} seed={i} s={0.9 + hash(i * 9) * 0.3} />);
	}
	return <>{out}</>;
};
/** the GTA 6 box (cardboard, with the logo on the side) */
const gtaTex = () =>
	mt('gtaLabel', () => {
		const c = document.createElement('canvas');
		c.width = 256;
		c.height = 256;
		const g = c.getContext('2d')!;
		const gr = g.createLinearGradient(0, 0, 256, 256);
		gr.addColorStop(0, '#ff5fa8');
		gr.addColorStop(1, '#ffb24a');
		g.fillStyle = gr;
		g.fillRect(0, 0, 256, 256);
		g.fillStyle = '#ffffff';
		g.font = 'bold 72px "DejaVu Sans", sans-serif';
		g.textAlign = 'center';
		g.fillText('GTA', 128, 110);
		g.font = 'bold 110px "DejaVu Serif", serif';
		g.fillText('VI', 128, 215);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({map: t, roughness: 0.6});
	});
export const GtaBox: React.FC<{p: V3; yaw?: number; s?: number}> = ({p, yaw = 0, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<G id="cardboard_box_01" />
		{[-1, 1].map((sd) => (
			<mesh key={sd} position={[0, 0.16, sd * 0.245]} rotation={[0, sd > 0 ? 0 : PI, 0]} material={gtaTex()}>
				<planeGeometry args={[0.24, 0.24]} />
			</mesh>
		))}
	</group>
);
/** the delivery drone (rotors spinning = blur discs), box hanging underneath */
export const Drone: React.FC<{p: V3; yaw?: number; t: number; box?: boolean}> = ({p, yaw = 0, t, box}) => (
	<group position={p} rotation={[Math.sin(t * 1.3) * 0.05, yaw, Math.cos(t * 1.1) * 0.05]}>
		<G id="drone" s={1.9} />
		{[[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].map(([x, z], i) => (
			<mesh key={i} position={[x, 0.2, z]} rotation={[-PI / 2, 0, t * 40]} material={mt('rotor', () => new THREE.MeshBasicMaterial({color: '#202020', transparent: true, opacity: 0.25, depthWrite: false}))}>
				<circleGeometry args={[0.3, 16]} />
			</mesh>
		))}
		{box && (
			<>
				<mesh position={[0, -0.35, 0]} material={col('#222222', 0.6)}>
					<cylinderGeometry args={[0.006, 0.006, 0.6, 4]} />
				</mesh>
				<GtaBox p={[0, -0.95, 0]} s={1.2} />
			</>
		)}
	</group>
);
/** an egg (hand-local studs) */
export const Egg: React.FC = () => (
	<mesh position={[0, -0.25, -0.15]} scale={[0.17, 0.22, 0.17]} material={col('#f2e6d0', 0.6)}>
		<sphereGeometry args={[1, 12, 10]} />
	</mesh>
);
/** a phone held (hand-local studs), screen lit */
export const Phone: React.FC<{lit?: boolean; ring?: number}> = ({lit = true, ring = 0}) => (
	<group position={[0, -0.2, -0.25]} rotation={[0.2, 0, 0]}>
		<mesh material={col('#1a1c22', 0.3, 0.3)}>
			<boxGeometry args={[0.28, 0.55, 0.05]} />
		</mesh>
		<mesh position={[0, 0, -0.03]} rotation={[0, PI, 0]}>
			<planeGeometry args={[0.24, 0.48]} />
			<meshBasicMaterial color={lit ? [0.9 + ring, 1.1 + ring, 1.5 + ring] : [0.05, 0.05, 0.06]} toneMapped={false} />
		</mesh>
	</group>
);
/** a torch beam from a phone or torch (world space) */
export const Beam: React.FC<{from: V3; to: V3; k?: number}> = ({from, to, k = 1}) => {
	const tg = React.useMemo(() => new THREE.Object3D(), []);
	tg.position.set(...to);
	tg.updateMatrixWorld();
	return (
		<>
			<primitive object={tg} />
			<spotLight position={from} target={tg} angle={0.42} penumbra={0.5} intensity={18 * k} distance={18} decay={1.4} color="#fff2d8" />
		</>
	);
};
/** the plane going over (CC-BY airliner), flying along +x at 'h' metres */
export const Plane: React.FC<{p: V3; yaw?: number}> = ({p, yaw = PI / 2}) => <G id="plane" p={p} yaw={yaw} />;
/** a scarecrow's ringing phone glow in a pocket */
export const RingGlow: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const on = Math.floor(t * 2.4) % 3 !== 2;
	return on ? <pointLight position={p} color="#9fd0ff" intensity={1.6} distance={2.2} decay={1.6} /> : null;
};
