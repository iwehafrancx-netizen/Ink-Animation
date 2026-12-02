/**
 * Bright 3D suburb in the look of the viral block-avatar stories: golden-hour sun, soft shadows,
 * saturated colours, glowing windows (bloom), painted sky dome with a sun and soft clouds.
 */
import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hash} from '../draw/util';
import {V3} from './R6';

const cache = new Map<string, THREE.Texture>();
const ctex = (key: string, w: number, h: number, rep: [number, number], draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
	const k = key + rep.join('x');
	if (cache.has(k)) return cache.get(k)!;
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(rep[0], rep[1]);
	t.anisotropy = 8;
	cache.set(k, t);
	return t;
};
const speckle = (c: CanvasRenderingContext2D, W: number, H: number, base: string, cols: string[], n: number, sz = 3) => {
	c.fillStyle = base;
	c.fillRect(0, 0, W, H);
	for (let i = 0; i < n; i++) {
		c.fillStyle = cols[i % cols.length];
		const s = 1 + hash(i * 7.7) * sz;
		c.fillRect(hash(i * 1.3) * W, hash(i * 2.9) * H, s, s);
	}
};
export const grassTex = (rep: [number, number]) =>
	ctex('grass', 256, 256, rep, (c, W, H) => {
		speckle(c, W, H, '#5fb83a', ['#4fa52e', '#72c94a', '#58b034', '#86d65a'], 5000, 3);
		for (let i = 0; i < 1400; i++) {
			c.strokeStyle = hash(i) > 0.5 ? 'rgba(140,220,90,0.6)' : 'rgba(50,120,30,0.5)';
			const x = hash(i * 3.3) * W;
			const y = hash(i * 4.4) * H;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x + (hash(i * 5.5) - 0.5) * 3, y - 4);
			c.stroke();
		}
	});
const asphaltTex = (rep: [number, number]) => ctex('asphalt', 256, 256, rep, (c, W, H) => speckle(c, W, H, '#55585e', ['#4a4d52', '#62656b', '#6c6f75', '#45484c'], 9000, 2));
const concreteTex = (rep: [number, number]) =>
	ctex('concrete', 256, 256, rep, (c, W, H) => {
		speckle(c, W, H, '#c9c6bf', ['#bdbab3', '#d4d1ca', '#b6b3ac'], 4000, 2);
		c.fillStyle = 'rgba(0,0,0,0.25)';
		c.fillRect(0, 0, W, 3);
	});
const sidingTex = (col: string) =>
	ctex(`siding${col}`, 256, 256, [2, 2], (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 24) {
			c.fillStyle = 'rgba(0,0,0,0.16)';
			c.fillRect(0, y + 20, W, 4);
			c.fillStyle = 'rgba(255,255,255,0.12)';
			c.fillRect(0, y, W, 3);
		}
	});
const roofTex = (col: string) =>
	ctex(`roof${col}`, 256, 256, [3, 3], (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 20) {
			c.fillStyle = 'rgba(0,0,0,0.25)';
			c.fillRect(0, y + 17, W, 3);
			for (let x = (y / 20) % 2 ? 0 : 16; x < W; x += 32) c.fillRect(x, y, 3, 17);
		}
	});
const leafTex = () => ctex('leaf', 128, 128, [2, 2], (c, W, H) => speckle(c, W, H, '#3f9a2c', ['#2f8424', '#58b23a', '#6cc44a', '#357f26'], 2500, 5));
const skyTex = () =>
	ctex('sky', 16, 512, [1, 1], (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#2f4f96');
		g.addColorStop(0.25, '#5a73b8');
		g.addColorStop(0.4, '#c98fa6');
		g.addColorStop(0.47, '#f6b07a');
		g.addColorStop(0.5, '#ffd79a');
		g.addColorStop(1, '#ffd79a');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
	});

const geoC = new Map<string, THREE.BufferGeometry>();
const G = (k: string, make: () => THREE.BufferGeometry) => {
	if (!geoC.has(k)) geoC.set(k, make());
	return geoC.get(k)!;
};
const matC = new Map<string, THREE.Material>();
const Mt = (k: string, make: () => THREE.Material) => {
	if (!matC.has(k)) matC.set(k, make());
	return matC.get(k)!;
};
const std = (c: string, rough = 0.7, emissive?: string, ei = 0) => Mt(`s${c}${rough}${emissive}${ei}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rough, emissive: emissive ?? '#000000', emissiveIntensity: ei}));
const tmat = (k: string, t: THREE.Texture, rough = 0.85) => Mt(`t${k}`, () => new THREE.MeshStandardMaterial({map: t, roughness: rough}));
const B: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; round?: number}> = ({p, s, m, r, round = 0.02}) => (
	<mesh position={p} rotation={r} geometry={G(`rb${s}${round}`, () => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(round, Math.min(...s) / 2 - 0.001)))} material={m} castShadow receiveShadow />
);

/** golden-hour lights + sky. sunDir points from the scene TOWARD the sun. */
export const SunsetLights: React.FC<{focus: V3; area?: number; sunDir?: V3}> = ({focus, area = 10, sunDir = [-0.8, 0.32, 0.5]}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.05;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = React.useMemo(() => new THREE.Object3D(), []);
	target.position.set(...focus);
	target.updateMatrixWorld();
	const d = new THREE.Vector3(...sunDir).normalize();
	return (
		<>
			<color attach="background" args={['#f6c08a']} />
			<fog attach="fog" args={['#e9b98f', 35, 120]} />
			<primitive object={target} />
			<hemisphereLight args={['#9fb8ff', '#6a5a3a', 0.9]} />
			<ambientLight intensity={0.25} color="#ffe2c4" />
			<directionalLight
				position={[focus[0] + d.x * 30, focus[1] + d.y * 30, focus[2] + d.z * 30]}
				target={target}
				intensity={3.2}
				color="#ffc98a"
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={80}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-radius={6}
			/>
			{/* sky dome + sun + clouds */}
			<mesh scale={300}>
				<sphereGeometry args={[1, 32, 16]} />
				<meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} toneMapped={false} />
			</mesh>
			<mesh position={[d.x * 250, d.y * 250, d.z * 250]}>
				<sphereGeometry args={[9, 24, 16]} />
				<meshBasicMaterial color={[3, 2.4, 1.4]} fog={false} toneMapped={false} />
			</mesh>
			{Array.from({length: 14}, (_, i) => {
				const a = hash(i * 3.1) * Math.PI * 2;
				const r = 180 + hash(i) * 60;
				return (
					<group key={i} position={[Math.cos(a) * r, 50 + hash(i * 5) * 50, Math.sin(a) * r]}>
						{[0, 1, 2].map((k) => (
							<mesh key={k} position={[k * 12 - 12, Math.sin(k * 2) * 3, 0]} scale={[14, 6, 10]}>
								<sphereGeometry args={[1, 16, 10]} />
								<meshBasicMaterial color="#ffd9c4" fog={false} transparent opacity={0.9} />
							</mesh>
						))}
					</group>
				);
			})}
		</>
	);
};

const HOUSE = ['#f2e6d2', '#9fc3e0', '#e8b4a0', '#c9dca8', '#f0d48a', '#d8c4e8'];
const ROOF = ['#5a3a30', '#3a4654', '#6a3a3a', '#44543c'];
export const House: React.FC<{p: V3; face: number; i: number; door?: string}> = ({p, face, i, door}) => {
	const W = 7;
	const D = 6;
	const H = 3.6;
	const wall = tmat(`wall${i}`, sidingTex(HOUSE[i % HOUSE.length]));
	const trim = std('#f8f6f0', 0.5);
	const roof = tmat(`roof${i}`, roofTex(ROOF[i % ROOF.length]));
	const glass = std('#ffd9a0', 0.3, '#ffb85a', 1.6);
	const roofGeo = G(`roofgeo${W}${D}`, () => {
		const s = new THREE.Shape();
		s.moveTo(-D / 2 - 0.5, 0);
		s.lineTo(D / 2 + 0.5, 0);
		s.lineTo(0, 2.3);
		s.closePath();
		const g = new THREE.ExtrudeGeometry(s, {depth: W + 0.6, bevelEnabled: false});
		g.translate(0, 0, -(W + 0.6) / 2);
		return g;
	});
	return (
		<group position={p} rotation={[0, face, 0]}>
			<B p={[0, H / 2, 0]} s={[W, H, D]} m={wall} round={0.01} />
			<mesh geometry={roofGeo} material={roof} position={[0, H, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
			<B p={[2.2, H + 1.5, -0.8]} s={[0.7, 1.8, 0.7]} m={std('#8a4a3a', 0.9)} />
			{/* front (+z) */}
			<B p={[0, 1.15, D / 2 + 0.02]} s={[1.3, 2.3, 0.08]} m={trim} />
			<B p={[0, 1.1, D / 2 + 0.06]} s={[1.05, 2.15, 0.06]} m={std(door ?? '#3a5a8a', 0.5)} />
			<mesh position={[0.36, 1.1, D / 2 + 0.11]}>
				<sphereGeometry args={[0.05, 12, 8]} />
				<meshStandardMaterial color="#e8c050" metalness={0.8} roughness={0.3} />
			</mesh>
			{[-2.3, 2.3].map((x) => (
				<group key={x}>
					<B p={[x, 1.9, D / 2 + 0.02]} s={[1.4, 1.4, 0.08]} m={trim} />
					<B p={[x, 1.9, D / 2 + 0.05]} s={[1.15, 1.15, 0.04]} m={glass} />
					<B p={[x, 1.9, D / 2 + 0.08]} s={[0.06, 1.15, 0.03]} m={trim} />
					<B p={[x, 1.9, D / 2 + 0.08]} s={[1.15, 0.06, 0.03]} m={trim} />
					<B p={[x, 1.12, D / 2 + 0.15]} s={[1.5, 0.08, 0.3]} m={trim} />
				</group>
			))}
			{/* steps + little porch light */}
			<B p={[0, 0.1, D / 2 + 0.5]} s={[1.8, 0.2, 1.0]} m={std('#b9b4aa', 0.9)} />
			<mesh position={[0.95, 2.45, D / 2 + 0.12]}>
				<sphereGeometry args={[0.09, 12, 8]} />
				<meshBasicMaterial color={[2.6, 2.0, 1.2]} toneMapped={false} />
			</mesh>
		</group>
	);
};
export const Tree: React.FC<{p: V3; s?: number; seed: number}> = ({p, s = 1, seed}) => {
	const leaf = tmat('leaf', leafTex(), 0.9);
	return (
		<group position={p} scale={s}>
			<mesh position={[0, 1.2, 0]} castShadow>
				<cylinderGeometry args={[0.16, 0.24, 2.4, 10]} />
				<meshStandardMaterial color="#6a4a32" roughness={0.9} />
			</mesh>
			{[0, 1, 2, 3, 4].map((k) => (
				<mesh key={k} material={leaf} position={[(hash(seed + k) - 0.5) * 1.6, 2.7 + hash(seed * 3 + k) * 1.2, (hash(seed * 7 + k) - 0.5) * 1.6]} scale={1.05 - k * 0.08} castShadow receiveShadow>
					<icosahedronGeometry args={[1, 2]} />
				</mesh>
			))}
		</group>
	);
};
const Lamp: React.FC<{p: V3; side: number}> = ({p, side}) => (
	<group position={p}>
		<mesh position={[0, 2.2, 0]} castShadow>
			<cylinderGeometry args={[0.06, 0.08, 4.4, 10]} />
			<meshStandardMaterial color="#3a3e44" metalness={0.4} roughness={0.5} />
		</mesh>
		<B p={[-side * 0.5, 4.35, 0]} s={[1.0, 0.08, 0.08]} m={std('#3a3e44', 0.5)} />
		<mesh position={[-side * 0.95, 4.25, 0]}>
			<sphereGeometry args={[0.14, 12, 8]} />
			<meshBasicMaterial color={[2.4, 2.0, 1.3]} toneMapped={false} />
		</mesh>
	</group>
);
const Fence: React.FC<{x: number; z0: number; z1: number}> = ({x, z0, z1}) => {
	const m = std('#f8f6f0', 0.5);
	const n = Math.round((z1 - z0) / 0.32);
	return (
		<group>
			{Array.from({length: n}, (_, i) => (
				<B key={i} p={[x, 0.45, z0 + i * 0.32]} s={[0.06, 0.9, 0.14]} m={m} round={0.01} />
			))}
			<B p={[x, 0.65, (z0 + z1) / 2]} s={[0.05, 0.08, z1 - z0]} m={m} round={0.01} />
			<B p={[x, 0.3, (z0 + z1) / 2]} s={[0.05, 0.08, z1 - z0]} m={m} round={0.01} />
		</group>
	);
};

/** a street along z (centre x = 0); front yards on both sides; our family's house at x=+10, z=0. */
export const Suburb: React.FC = () => {
	const len = 160;
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={tmat('asphalt', asphaltTex([3, 60]))}>
				<planeGeometry args={[7, len]} />
			</mesh>
			{Array.from({length: 40}, (_, i) => (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -80 + i * 4]} material={std('#f2c53a', 0.6)}>
					<planeGeometry args={[0.18, 2]} />
				</mesh>
			))}
			{[-1, 1].map((sd) => (
				<group key={sd}>
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 3.35, 0.005, 0]} material={std('#f4f2ec', 0.6)}>
						<planeGeometry args={[0.12, len]} />
					</mesh>
					<B p={[sd * 3.55, 0.07, 0]} s={[0.15, 0.14, len]} m={std('#d8d5ce', 0.8)} round={0.02} />
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 4.6, 0.12, 0]} receiveShadow material={tmat('concrete', concreteTex([1, len / 2]))}>
						<planeGeometry args={[2.0, len]} />
					</mesh>
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 20, 0.02, 0]} receiveShadow material={tmat('grass', grassTex([16, 64]))}>
						<planeGeometry args={[30, len]} />
					</mesh>
					{Array.from({length: 11}, (_, i) => {
						const z = -60 + i * 12 + (sd > 0 ? 6 : 0);
						return <House key={i} p={[sd * 13, 0, z]} face={sd > 0 ? -Math.PI / 2 : Math.PI / 2} i={i * 2 + (sd > 0 ? 1 : 0)} />;
					})}
					{Array.from({length: 11}, (_, i) => {
						const z = -60 + i * 12 + (sd > 0 ? 6 : 0) + 4.6;
						return <Tree key={'t' + i} p={[sd * (7.2 + hash(i + sd) * 1.2), 0, z]} s={0.9 + hash(i * 3 + sd) * 0.3} seed={i * 5 + (sd > 0 ? 3 : 0)} />;
					})}
					{Array.from({length: 7}, (_, i) => (
						<Lamp key={'l' + i} p={[sd * 5.45, 0, -54 + i * 18 + (sd > 0 ? 9 : 0)]} side={sd} />
					))}
					{Array.from({length: 11}, (_, i) => {
						const z = -60 + i * 12 + (sd > 0 ? 6 : 0);
						return <Fence key={'f' + i} x={sd * 5.75} z0={z - 4.6} z1={z - 1.0} />;
					})}
				</group>
			))}
		</group>
	);
};
