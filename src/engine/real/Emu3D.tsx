/**
 * 3D EMU: shaggy feather body, long blue-grey neck, small head with beak and eyes,
 * backward-bending legs with three toes. Peck, chew, run, smug eyelids, and an officer's cap.
 * Faces +x in its own space (side view), feet at y = 0, about 1.7 m tall.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EmuState} from '../draw/emu';
import {hash} from '../draw/util';
import {useCam} from '../three/Camera';
import {fbm, softDisc, tex} from './tex';

type V3 = [number, number, number];
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const featherTex = (tint: number) =>
	tex(`emu-feather-${tint.toFixed(2)}`, 512, 512, (c, w, h) => {
		const base = new THREE.Color('#5a4636').multiplyScalar(tint);
		c.fillStyle = `#${base.getHexString()}`;
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 2600; i++) {
			const x = hash(i * 1.3) * w;
			const y = hash(i * 2.7) * h;
			const l = 14 + hash(i * 3.1) * 26;
			const k = 0.55 + hash(i * 4.9) * 0.9;
			const col = base.clone().multiplyScalar(k);
			c.strokeStyle = `#${col.getHexString()}`;
			c.lineWidth = 2 + hash(i) * 2;
			c.beginPath();
			c.moveTo(x, y);
			c.quadraticCurveTo(x + (hash(i * 6) - 0.5) * 8, y + l * 0.5, x + (hash(i * 7) - 0.5) * 6, y + l);
			c.stroke();
		}
	});

const neckTex = () =>
	tex('emu-neck', 256, 256, (c, w, h) => {
		c.fillStyle = '#7f8ea3';
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 1500; i++) {
			c.fillStyle = `rgba(${hash(i) > 0.5 ? '40,45,60' : '200,210,225'},${0.12 + hash(i * 3) * 0.2})`;
			c.fillRect(hash(i * 5) * w, hash(i * 7) * h, 2, 3);
		}
	});

let shagGeo: THREE.BufferGeometry | null = null;
const bodyGeometry = () => {
	if (shagGeo) return shagGeo;
	const g0 = new THREE.IcosahedronGeometry(1, 5);
	g0.deleteAttribute('normal');
	const g = mergeVertices(g0);
	const p = g.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const q = v(p.getX(i), p.getY(i), p.getZ(i));
		// fluffy, droopy feather mass: shaggier underneath, tail at the back (-x)
		const n = fbm(q.x * 3 + 7, q.z * 3 + q.y * 2, 4, 3);
		let r = 1 + (n - 0.5) * 0.18;
		if (q.y < 0) r += -q.y * 0.12 * (0.6 + n);
		q.multiplyScalar(r);
		q.x *= 1.0;
		if (q.x < -0.4 && q.y < 0.2) q.y -= (-q.x - 0.4) * 0.35; // drooping tail
		p.setXYZ(i, q.x, q.y, q.z);
	}
	g.computeVertexNormals();
	shagGeo = g;
	return g;
};

const ik3 = (s: THREE.Vector3, target: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) => {
	const d0 = target.clone().sub(s);
	let d = Math.min(d0.length(), a + b - 0.002);
	const dir = d0.normalize();
	const end = s.clone().add(dir.clone().multiplyScalar(d));
	const along = (a * a - b * b + d * d) / (2 * d);
	const hh = Math.sqrt(Math.max(0, a * a - along * along));
	const pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
	return {joint: s.clone().add(dir.multiplyScalar(along)).add(pp.multiplyScalar(hh)), end};
};

const Tube: React.FC<{pts: THREE.Vector3[]; r: number; color?: string; map?: THREE.Texture}> = ({pts, r, color = '#8c8479', map}) => {
	const curve = new THREE.CatmullRomCurve3(pts);
	return (
		<mesh castShadow receiveShadow>
			<tubeGeometry args={[curve, 20, r, 8, false]} />
			<meshStandardMaterial color={map ? '#8a93a6' : color} map={map ?? null} roughness={0.85} envMapIntensity={0.6} />
		</mesh>
	);
};

export const Emu3D: React.FC<{
	state: EmuState | ((f: number) => EmuState);
	position: V3;
	/** yaw in radians; default turns the emu to show its side to the camera */
	yaw?: number;
	flip?: boolean;
	height?: number;
	seed?: number;
	tint?: string;
	shadow?: number;
}> = ({state, position, yaw, flip, height = 2.1, seed = 1}) => {
	const frame = useCurrentFrame();
	const cam = useCam();
	const s = typeof state === 'function' ? state(frame) : state;
	const sc = (height / 2.1) * 0.95;
	const tint = 0.85 + hash(seed) * 0.3;
	const fmap = useMemo(() => featherTex(Math.round(tint * 10) / 10), [tint]);

	const running = s.run !== undefined;
	const ph = s.run ?? 0;
	const bob = running ? Math.abs(Math.sin(ph)) * 0.06 : Math.sin(frame / 18 + seed) * 0.008;
	const lean = running ? -0.18 : 0;
	const peck = s.peck ?? 0;

	// face the camera side-on: perpendicular to the camera ray, pointing left or right
	const camYaw = Math.atan2(cam.pos[0] - position[0], cam.pos[2] - position[2]);
	const side = flip ? -1 : 1;
	// local +x (beak direction) ends up across the screen, turned a little toward the camera
	const ry = yaw ?? (side > 0 ? camYaw - 0.45 : camYaw + Math.PI + 0.45);

	const bodyC = v(0, 1.0 + bob, 0);
	// legs (knees bend backwards = toward -x)
	const legs = [-1, 1].map((sd, i) => {
		const hip = v(0.02, 0.92 + bob, sd * 0.11);
		let foot = v(0.06 + i * 0.04 - 0.02, 0.03, sd * 0.13);
		if (running) {
			const p = ph + i * Math.PI;
			foot = v(Math.sin(p) * 0.42, 0.03 + Math.max(0, Math.cos(p)) * 0.22, sd * 0.13);
		}
		const {joint, end} = ik3(hip, foot, 0.48, 0.5, v(-1, 0, 0));
		return {hip, joint, end, sd};
	});

	// neck from chest to head; peck lowers the head to the ground in front
	const base = v(0.42, 1.18 + bob, 0);
	const headUp = running ? v(0.85, 1.72 + bob, 0) : v(0.62, 1.86 + bob, 0);
	const headDown = v(0.95, 0.18, 0);
	const head = headUp.clone().lerp(headDown, peck);
	head.y += Math.sin(frame / 9 + seed) * (running ? 0.03 : 0.01);
	const mid = v(base.x + 0.18 - peck * 0.05, (base.y + head.y) / 2 + 0.12 - peck * 0.25, 0);
	const chew = s.chew ? Math.max(0, Math.sin(frame * 0.9 + seed)) * 0.12 : 0;
	const headPitch = -peck * 1.1;
	const eye = s.eye ?? 'dot';
	const blink = (frame + Math.floor(hash(seed) * 80)) % 95 < 3 && eye !== 'wide';
	const lid = eye === 'smug' ? 0.55 : eye === 'angry' ? 0.4 : blink ? 1 : 0;

	return (
		<group position={position} scale={[sc, sc, sc]}>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[1.2, 0.7, 1]}>
				<planeGeometry args={[1, 1]} />
				<meshBasicMaterial map={softDisc('rgba(0,0,0,0.7)', 'contact3d')} transparent opacity={0.4} depthWrite={false} />
			</mesh>
			<group rotation={[0, ry, 0]}>
			<group position={[-0.32, 0, 0]}>
				{legs.map((l) => (
					<group key={l.sd}>
						<Tube pts={[l.hip, l.joint, l.end]} r={0.035} color="#5b544a" />
						{[-0.35, 0, 0.35].map((a) => (
							<Tube key={a} pts={[l.end, v(l.end.x + Math.cos(a) * 0.13, 0.015, l.end.z + Math.sin(a) * 0.13)]} r={0.018} color="#4a443c" />
						))}
					</group>
				))}
				<group position={bodyC} rotation={[0, 0, lean - 0.12]}>
					<mesh geometry={bodyGeometry()} scale={[0.58, 0.4, 0.36]} castShadow receiveShadow>
						<meshStandardMaterial map={fmap} roughness={1} />
					</mesh>
				</group>
				<Tube pts={[base, mid, head]} r={0.06} map={neckTex()} />
				<mesh position={base} scale={[0.17, 0.15, 0.16]} castShadow>
					<sphereGeometry args={[1, 16, 12]} />
					<meshStandardMaterial map={fmap} roughness={1} />
				</mesh>
				<group position={head} rotation={[0, 0, headPitch]}>
					<mesh castShadow scale={[1.15, 1, 1]}>
						<sphereGeometry args={[0.1, 24, 16]} />
						<meshStandardMaterial map={neckTex()} roughness={0.8} />
					</mesh>
					{/* beak: upper + lower (lower opens when chewing) */}
					<mesh position={[0.13, 0.0, 0]} rotation={[0, 0, -Math.PI / 2 + 0.05]} scale={[1, 1, 0.75]} castShadow>
						<coneGeometry args={[0.045, 0.14, 12]} />
						<meshStandardMaterial color="#3d3a36" roughness={0.5} />
					</mesh>
					<mesh position={[0.11, -0.03, 0]} rotation={[0, 0, -Math.PI / 2 - 0.12 - chew]} scale={[0.8, 1, 0.65]} castShadow>
						<coneGeometry args={[0.035, 0.11, 12]} />
						<meshStandardMaterial color="#2e2b28" roughness={0.5} />
					</mesh>
					{/* tuft */}
					{[0, 1, 2].map((i) => (
						<mesh key={i} position={[-0.02 + i * 0.025, 0.1, 0]} rotation={[0, 0, 0.3 - i * 0.2]}>
							<cylinderGeometry args={[0.004, 0.006, 0.06, 4]} />
							<meshStandardMaterial color="#4a4a52" />
						</mesh>
					))}
					{/* eyes on both sides */}
					{[-1, 1].map((zs) => (
						<group key={zs} position={[0.03, 0.025, zs * 0.088]} rotation={[0, zs > 0 ? 0 : Math.PI, 0]}>
							<mesh scale={[1, 1, 0.55]}>
								<sphereGeometry args={[eye === 'wide' ? 0.04 : 0.03, 16, 12]} />
								<meshStandardMaterial color="#f2efe6" roughness={0.3} />
							</mesh>
							<mesh position={[0.008, 0, 0.012]} scale={[1, 1, 0.6]}>
								<sphereGeometry args={[eye === 'wide' ? 0.016 : 0.02, 12, 10]} />
								<meshStandardMaterial color="#120f0c" roughness={0.15} />
							</mesh>
							{lid > 0 && (
								<mesh rotation={[0, 0, Math.PI / 2 - (eye === 'angry' ? 0.5 : 0)]} scale={[1.08, 1.08, 0.62]}>
									<sphereGeometry args={[0.031, 16, 10, 0, Math.PI * 2, 0, Math.PI * lid * 0.95]} />
									<meshStandardMaterial map={neckTex()} roughness={0.8} side={THREE.DoubleSide} />
								</mesh>
							)}
						</group>
					))}
					{s.hat === 'peaked' && (
						<group position={[0, 0.1, 0]} rotation={[0, 0, -0.12]}>
							<mesh position={[0, 0.03, 0]} castShadow>
								<cylinderGeometry args={[0.12, 0.1, 0.06, 24]} />
								<meshStandardMaterial color="#6f6340" roughness={0.85} />
							</mesh>
							<mesh position={[0, 0.0, 0]}>
								<cylinderGeometry args={[0.102, 0.102, 0.03, 24]} />
								<meshStandardMaterial color="#9c1f1a" roughness={0.6} />
							</mesh>
							<mesh position={[0.09, -0.01, 0]} rotation={[0, 0, -0.25]} castShadow>
								<boxGeometry args={[0.1, 0.008, 0.14]} />
								<meshStandardMaterial color="#141210" roughness={0.25} />
							</mesh>
							<mesh position={[0.115, 0.04, 0]} scale={[0.4, 1, 1]}>
								<sphereGeometry args={[0.018, 10, 8]} />
								<meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
							</mesh>
						</group>
					)}
				</group>
			</group>
			</group>
		</group>
	);
};
