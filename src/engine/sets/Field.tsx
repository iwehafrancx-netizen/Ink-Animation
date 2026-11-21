/**
 * Outdoor set: a farm field with wheat, a fence, a farmhouse, gum trees, hills and sky.
 * time = 'day' | 'sunset' changes the whole mood.
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../draw/util';
import {InkBlob, InkBox, InkCyl} from '../three/Ink';
import {getToonGradient, groundTexture, skyTexture} from '../three/materials';

export type TimeOfDay = 'day' | 'sunset';

const PALETTE = {
	day: {skyTop: '#4f9fe0', skyMid: '#a9d6f2', horizon: '#e9e2c6', sun: '#fff6d8', hemiSky: '#cfe6ff', hemiGround: '#8a7340', light: 1.6, wheat: '#e0b84f', ground: '#c9a45a', hill: '#9aa760', farHill: '#9db3b8'},
	sunset: {skyTop: '#3b4a8c', skyMid: '#f08a5d', horizon: '#ffcf8a', sun: '#ffb37a', hemiSky: '#ffc59a', hemiGround: '#6b4a3a', light: 1.4, wheat: '#e5a24a', ground: '#b98648', hill: '#8a7a55', farHill: '#9b7f8f'},
};

/** Thousands of wheat stalks that sway in the wind (one draw call). */
const Wheat: React.FC<{color: string; area: [number, number, number, number]; count: number; clear?: [number, number, number][]}> = ({color, area, count, clear = []}) => {
	const frame = useCurrentFrame();
	const stalks = useRef<THREE.InstancedMesh>(null);
	const heads = useRef<THREE.InstancedMesh>(null);
	const items = useMemo(() => {
		const out: {x: number; z: number; h: number; lean: number; ph: number}[] = [];
		const [x0, x1, z0, z1] = area;
		for (let i = 0; out.length < count && i < count * 3; i++) {
			const x = x0 + hash(i * 1.37) * (x1 - x0);
			const z = z0 + hash(i * 2.91) * (z1 - z0);
			if (clear.some(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 < r * r)) continue;
			out.push({x, z, h: 0.32 + hash(i * 4.1) * 0.26, lean: (hash(i * 5.3) - 0.5) * 0.25, ph: hash(i * 6.7) * 6.28});
		}
		return out;
	}, [area, count, clear]);
	const dummy = useMemo(() => new THREE.Object3D(), []);
	useLayoutEffect(() => {
		items.forEach((it, i) => {
			const sway = Math.sin(frame / 14 + it.ph + it.x * 0.3) * 0.08;
			dummy.position.set(it.x, 0, it.z);
			dummy.rotation.set(it.lean + sway, it.ph, sway * 0.5);
			dummy.scale.set(1, it.h, 1);
			dummy.updateMatrix();
			stalks.current!.setMatrixAt(i, dummy.matrix);
			const top = new THREE.Vector3(0, 1, 0).applyEuler(dummy.rotation).multiplyScalar(it.h);
			dummy.position.set(it.x + top.x, top.y, it.z + top.z);
			dummy.scale.set(1, 1, 1);
			dummy.updateMatrix();
			heads.current!.setMatrixAt(i, dummy.matrix);
		});
		stalks.current!.instanceMatrix.needsUpdate = true;
		heads.current!.instanceMatrix.needsUpdate = true;
	});
	const stalkGeo = useMemo(() => new THREE.ConeGeometry(0.075, 1, 5).translate(0, 0.5, 0), []);
	const headGeo = useMemo(() => new THREE.CapsuleGeometry(0.05, 0.2, 2, 6), []);
	return (
		<>
			<instancedMesh ref={stalks} args={[stalkGeo, undefined, items.length]}>
				<meshToonMaterial color={color} gradientMap={getToonGradient()} />
			</instancedMesh>
			<instancedMesh ref={heads} args={[headGeo, undefined, items.length]}>
				<meshToonMaterial color={new THREE.Color(color).multiplyScalar(0.92)} gradientMap={getToonGradient()} />
			</instancedMesh>
		</>
	);
};

const GumTree: React.FC<{position: [number, number, number]; s?: number; seed?: number}> = ({position, s = 1, seed = 1}) => (
	<group position={position} scale={[s, s, s]}>
		<InkCyl r={0.18} r2={0.1} h={3.2} position={[0, 1.6, 0]} color="#d9d2c2" outline={0.03} />
		<InkCyl r={0.07} r2={0.05} h={1.4} position={[0.45, 3.1, 0]} rotation={[0, 0, -0.6]} color="#d9d2c2" outline={0.025} />
		{[0, 1, 2, 3, 4].map((i) => (
			<InkBlob key={i} r={0.9 + hash(seed + i) * 0.4} position={[(hash(seed * 3 + i) - 0.5) * 2.2, 3.4 + hash(seed * 5 + i) * 1.2, (hash(seed * 7 + i) - 0.5) * 1.2]} scale={[1.2, 0.75, 1]} color={i % 2 ? '#6f8a4c' : '#7d9655'} />
		))}
	</group>
);

const Farmhouse: React.FC<{position: [number, number, number]; rotY?: number}> = ({position, rotY = 0}) => (
	<group position={position} rotation={[0, rotY, 0]}>
		<InkBox size={[6, 2.8, 4]} position={[0, 1.4, 0]} color="#efe3c8" outline={0.05} />
		{/* corrugated iron roof */}
		<mesh position={[0, 3.3, 0]} rotation={[0, 0, 0]}>
			<cylinderGeometry args={[0.01, 3.8, 1.4, 4, 1]} />
			<meshToonMaterial color="#a8432f" gradientMap={getToonGradient()} />
		</mesh>
		<InkBox size={[6.8, 0.18, 4.8]} position={[0, 3.0, 0]} color="#8c3a2a" outline={0.04} />
		<InkBox size={[1.0, 1.9, 0.08]} position={[0.8, 0.95, 2.02]} color="#6b4a2b" outline={0.04} />
		<InkBox size={[1.1, 0.9, 0.08]} position={[-1.6, 1.6, 2.02]} color="#9cc3d9" outline={0.05} />
		<InkBox size={[0.18, 0.9, 2.2]} position={[0, 4.0, 1.0]} color="#b5a99a" outline={0.03} />
		{/* verandah */}
		<InkBox size={[6.4, 0.1, 1.6]} position={[0, 2.5, 2.8]} color="#a8432f" outline={0.03} />
		{[-3, -1, 1, 3].map((x) => (
			<InkCyl key={x} r={0.06} h={2.5} position={[x, 1.25, 3.5]} color="#e9e0cf" outline={0.02} />
		))}
	</group>
);

const Fence: React.FC<{z: number; x0: number; x1: number}> = ({z, x0, x1}) => {
	const posts = [];
	for (let x = x0; x <= x1; x += 2.5) posts.push(x);
	return (
		<group>
			{posts.map((x) => (
				<InkCyl key={x} r={0.07} h={1.3} position={[x, 0.65, z]} color="#8a6a45" outline={0.02} seg={6} />
			))}
			{[0.55, 0.95, 1.2].map((y) => (
				<mesh key={y} position={[(x0 + x1) / 2, y, z]}>
					<boxGeometry args={[x1 - x0, 0.015, 0.015]} />
					<meshBasicMaterial color="#3a3a3a" />
				</mesh>
			))}
		</group>
	);
};

export const Field: React.FC<{
	time?: TimeOfDay;
	/** where to keep the wheat clear (x, z, radius) so characters' feet show */
	clear?: [number, number, number][];
	house?: boolean;
	children?: React.ReactNode;
}> = ({time = 'day', clear, house = true, children}) => {
	const c = PALETTE[time];
	const sky = skyTexture(c.skyTop, c.skyMid, c.horizon);
	const ground = groundTexture(c.ground, [40, 40]);
	const sunPos: [number, number, number] = time === 'sunset' ? [-60, 9, -150] : [40, 70, -120];
	return (
		<group>
			<fog attach="fog" args={[c.horizon, 40, 190]} />
			<hemisphereLight args={[c.hemiSky, c.hemiGround, 1.3]} />
			<directionalLight position={time === 'sunset' ? [-20, 8, -10] : [10, 20, 8]} intensity={c.light} color={c.sun} />
			<ambientLight intensity={0.25} />
			{/* sky dome */}
			<mesh>
				<sphereGeometry args={[250, 32, 16]} />
				<meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} toneMapped={false} />
			</mesh>
			{/* sun */}
			<mesh position={sunPos}>
				<circleGeometry args={[time === 'sunset' ? 9 : 6, 40]} />
				<meshBasicMaterial color={time === 'sunset' ? '#ffe0a0' : '#fffbe8'} fog={false} toneMapped={false} />
			</mesh>
			{/* ground */}
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[400, 400]} />
				<meshToonMaterial map={ground} gradientMap={getToonGradient()} />
			</mesh>
			{/* hills */}
			{[-90, -50, -10, 30, 70, 110].map((x, i) => (
				<mesh key={x} position={[x, -6, -120 - (i % 2) * 20]} scale={[38, 14 + (i % 3) * 4, 16]}>
					<sphereGeometry args={[1, 24, 12]} />
					<meshToonMaterial color={i % 2 ? c.farHill : c.hill} gradientMap={getToonGradient()} />
				</mesh>
			))}
			{/* golden bed under the wheat so gaps read as "more wheat", not bare dirt */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -3]}>
				<planeGeometry args={[28, 22]} />
				<meshToonMaterial map={groundTexture(c.wheat, [10, 8])} gradientMap={getToonGradient()} />
			</mesh>
			<Wheat color={c.wheat} area={[-14, 14, -14, 8]} count={7000} clear={clear} />
			<Fence z={-15} x0={-30} x1={30} />
			{house && <Farmhouse position={[14, 0, -30]} rotY={-0.4} />}
			<GumTree position={[-12, 0, -22]} s={1.4} seed={2} />
			<GumTree position={[-24, 0, -40]} s={1.8} seed={5} />
			<GumTree position={[26, 0, -45]} s={1.6} seed={9} />
			<GumTree position={[6, 0, -60]} s={1.5} seed={13} />
			{children}
		</group>
	);
};
