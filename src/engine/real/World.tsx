/**
 * Realistic-looking 3D building blocks (PBR materials, real shadows, sky lighting).
 * Characters stay flat cartoons on top of this, exactly like the reference channel.
 */
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash} from '../draw/util';
import {bark, cloudTex, corrugated, fbm, labelTex, planks, speckle, tex, weatherboard} from './tex';
import {usePbr} from './assets';

type V3 = [number, number, number];
export type TimeOfDay = 'day' | 'golden' | 'sunset';

export const TIMES: Record<TimeOfDay, {top: string; mid: string; horizon: string; ground: string; sun: string; sunI: number; elev: number; az: number; hemiSky: string; hemiGround: string; hemiI: number; fog: string; exposure: number; tint: string}> = {
	day: {top: '#2a6fc4', mid: '#6fa6df', horizon: '#d9e8f2', ground: '#7a6a45', sun: '#fff1d6', sunI: 3.2, elev: 0.8, az: 0.7, hemiSky: '#bcd7f5', hemiGround: '#6f5f3c', hemiI: 0.9, fog: '#cfdde6', exposure: 1.0, tint: '#ffffff'},
	golden: {top: '#3c74c4', mid: '#7ea9da', horizon: '#ffd9a8', ground: '#6e5434', sun: '#ffd09a', sunI: 3.2, elev: 0.42, az: 1.15, hemiSky: '#ffd9b5', hemiGround: '#5a4630', hemiI: 0.75, fog: '#ecd0a4', exposure: 1.0, tint: '#fff3e2'},
	sunset: {top: '#2a3a78', mid: '#b86f86', horizon: '#ffae68', ground: '#4a3428', sun: '#ffa060', sunI: 3.0, elev: 0.16, az: 1.75, hemiSky: '#ffc0a0', hemiGround: '#5a4038', hemiI: 1.05, fog: '#e39a74', exposure: 1.05, tint: '#ffe2c8'},
};

export const sunDir = (t: TimeOfDay): V3 => {
	const c = TIMES[t];
	// az 0 = sun behind the camera (+z), az PI = sun in front of the camera
	return [Math.sin(c.az) * Math.cos(c.elev), Math.sin(c.elev), Math.cos(c.az) * Math.cos(c.elev)];
};

/** Sky dome + sun + clouds + image-based light so every material picks up sky colour. */
export const Sky: React.FC<{time: TimeOfDay; clouds?: number}> = ({time, clouds = 14}) => {
	const c = TIMES[time];
	const {scene, gl} = useThree();
	const skyTex = useMemo(
		() =>
			tex(`sky-${time}`, 16, 512, (ctx, w, h) => {
				const g = ctx.createLinearGradient(0, 0, 0, h);
				g.addColorStop(0, c.top);
				g.addColorStop(0.28, c.mid);
				g.addColorStop(0.44, c.mid);
				g.addColorStop(0.495, c.horizon);
				g.addColorStop(0.52, c.ground);
				g.addColorStop(1, c.ground);
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, w, h);
			}, [1, 1]),
		[time],
	);
	useLayoutEffect(() => {
		const eq = skyTex.clone();
		eq.mapping = THREE.EquirectangularReflectionMapping;
		eq.wrapS = THREE.ClampToEdgeWrapping;
		eq.needsUpdate = true;
		const pm = new THREE.PMREMGenerator(gl);
		const env = pm.fromEquirectangular(eq).texture;
		scene.environment = env;
		scene.environmentIntensity = 0.55;
		gl.toneMappingExposure = c.exposure;
		return () => {
			scene.environment = null;
			env.dispose();
			pm.dispose();
		};
	}, [skyTex, scene, gl, c.exposure]);
	const d = sunDir(time);
	const sunPos: V3 = [d[0] * 300, d[1] * 300, d[2] * 300];
	return (
		<>
			<mesh>
				<sphereGeometry args={[380, 32, 16]} />
				<meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} toneMapped={false} />
			</mesh>
			<mesh position={sunPos}>
				<sphereGeometry args={[time === 'day' ? 8 : 13, 24, 12]} />
				<meshBasicMaterial color={time === 'day' ? '#fffbe9' : '#ffe1a8'} fog={false} toneMapped={false} />
			</mesh>
			<Glow position={sunPos} size={time === 'day' ? 90 : 160} color={c.sun} opacity={time === 'day' ? 0.35 : 0.6} />
			{Array.from({length: clouds}, (_, i) => {
				const a = -2.6 + (i / Math.max(1, clouds - 1)) * 5.2 + (hash(i) - 0.5) * 0.25;
				const r = 280;
				return (
					<mesh key={i} position={[Math.sin(a) * r, 26 + hash(i * 3) * 50, -Math.cos(a) * r]} rotation={[0, -a, 0]}>
						<planeGeometry args={[44 + hash(i * 5) * 34, 22 + hash(i * 7) * 10]} />
						<meshBasicMaterial map={cloudTex(i, time === 'day' ? '#ffffff' : time === 'golden' ? '#fff0dc' : '#ffd0b0')} transparent depthWrite={false} fog={false} opacity={0.95} color={time === 'sunset' ? '#ffc3a0' : '#ffffff'} />
					</mesh>
				);
			})}
		</>
	);
};

export const Glow: React.FC<{position: V3; size: number; color: string; opacity?: number}> = ({position, size, color, opacity = 0.5}) => {
	const t = useMemo(
		() =>
			tex(`glow`, 128, 128, (c, w, h) => {
				const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
				g.addColorStop(0, 'rgba(255,255,255,1)');
				g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
				g.addColorStop(1, 'rgba(255,255,255,0)');
				c.fillStyle = g;
				c.fillRect(0, 0, w, h);
			}),
		[],
	);
	return (
		<sprite position={position} scale={[size, size, 1]}>
			<spriteMaterial map={t} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} />
		</sprite>
	);
};

/** Sun + sky fill lights, with soft real-time shadows around `focus`. */
export const SunLight: React.FC<{time: TimeOfDay; focus?: V3; area?: number}> = ({time, focus = [0, 0, 0], area = 22}) => {
	const c = TIMES[time];
	const d = sunDir(time);
	const light = useRef<THREE.DirectionalLight>(null);
	const target = useMemo(() => new THREE.Object3D(), []);
	useLayoutEffect(() => {
		target.position.set(focus[0], focus[1], focus[2]);
		target.updateMatrixWorld();
		if (light.current) light.current.target = target;
	});
	return (
		<>
			<primitive object={target} />
			<directionalLight
				ref={light}
				position={[focus[0] + d[0] * 60, focus[1] + Math.max(6, d[1] * 60), focus[2] + d[2] * 60]}
				intensity={c.sunI}
				color={c.sun}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={200}
				shadow-bias={-0.0004}
				shadow-normalBias={0.03}
				shadow-radius={4}
			/>
			<hemisphereLight args={[c.hemiSky, c.hemiGround, c.hemiI]} />
			<fog attach="fog" args={[c.fog, 45, 300]} />
		</>
	);
};

/** Rolling terrain: flat where the action is, hills in the distance, a dirt road and an optional dam. */
export const Terrain: React.FC<{time: TimeOfDay; road?: boolean; dam?: V3 | null}> = ({time, road = true, dam = null}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(560, 560, 220, 220);
		g.rotateX(-Math.PI / 2);
		const pos = g.attributes.position as THREE.BufferAttribute;
		const col = new Float32Array(pos.count * 3);
		const dry = new THREE.Color('#a89c64');
		const green = new THREE.Color('#7b8c4c');
		const dirt = new THREE.Color('#9b7650');
		const tmp = new THREE.Color();
		for (let i = 0; i < pos.count; i++) {
			const x = pos.getX(i);
			const z = pos.getZ(i);
			const d = Math.hypot(x, z);
			const far = THREE.MathUtils.smoothstep(d, 60, 170);
			let y = far * (fbm(x / 70, z / 70, 2) - 0.3) * 46 + fbm(x / 9, z / 9, 5) * 0.35 * (1 - far * 0.5);
			let roadK = 0;
			if (road) {
				const rz = 7 + Math.sin(x / 25) * 2.5;
				roadK = 1 - THREE.MathUtils.smoothstep(Math.abs(z - rz), 1.6, 2.8);
				if (d < 90) y = y * (1 - roadK) - roadK * 0.04;
			}
			let damK = 0;
			if (dam) {
				const dd = Math.hypot(x - dam[0], z - dam[2]);
				damK = 1 - THREE.MathUtils.smoothstep(dd, 7.5, 10.5);
				y -= damK * 0.9;
			}
			pos.setY(i, y);
			const n = fbm(x / 14, z / 14, 9);
			tmp.copy(dry).lerp(green, THREE.MathUtils.smoothstep(n, 0.45, 0.75));
			tmp.lerp(dirt, Math.max(roadK * 0.9, damK));
			col[i * 3] = Math.min(1, tmp.r * 1.55);
			col[i * 3 + 1] = Math.min(1, tmp.g * 1.55);
			col[i * 3 + 2] = Math.min(1, tmp.b * 1.55);
		}
		g.setAttribute('color', new THREE.BufferAttribute(col, 3));
		g.computeVertexNormals();
		return g;
	}, [road, dam?.[0], dam?.[2]]);
	const detail = speckle('ground', '#ffffff', 0.55, [120, 120], true);
	const pbr = usePbr('brown_mud_dry', [110, 110]);
	if (!pbr) return null;
	return (
		<mesh geometry={geo} receiveShadow>
			<meshStandardMaterial map={pbr.map} normalMap={pbr.normalMap} normalScale={new THREE.Vector2(1.4, 1.4)} roughnessMap={pbr.roughnessMap} vertexColors roughness={1} metalness={0} />
		</mesh>
	);
	void detail;
};

/** Thousands of wheat stalks swaying in the wind (2 instanced draw calls). */
export const Wheat: React.FC<{area: [number, number, number, number]; count?: number; clear?: [number, number, number][]; color?: string; height?: number}> = ({area, count = 12000, clear = [], color = '#d8b25a', height = 1}) => {
	const frame = useCurrentFrame();
	const stalks = useRef<THREE.InstancedMesh>(null);
	const heads = useRef<THREE.InstancedMesh>(null);
	const items = useMemo(() => {
		const out: {x: number; z: number; h: number; lean: number; ph: number; c: number}[] = [];
		const [x0, x1, z0, z1] = area;
		for (let i = 0; out.length < count && i < count * 3; i++) {
			const x = x0 + hash(i * 1.37 + 0.1) * (x1 - x0);
			const z = z0 + hash(i * 2.91 + 0.2) * (z1 - z0);
			if (clear.some(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 < r * r)) continue;
			out.push({x, z, h: (0.75 + hash(i * 4.1) * 0.4) * height, lean: (hash(i * 5.3) - 0.5) * 0.3, ph: hash(i * 6.7) * 6.28, c: hash(i * 8.3)});
		}
		return out;
	}, [area, count, clear, height]);
	const dummy = useMemo(() => new THREE.Object3D(), []);
	const up = useMemo(() => new THREE.Vector3(), []);
	// per-stalk colours are fixed (attached before the first render so the shader includes them)
	const colors = useMemo(() => {
		const base = new THREE.Color(color);
		const st = new Float32Array(items.length * 3);
		const hd = new Float32Array(items.length * 3);
		const c = new THREE.Color();
		items.forEach((it, i) => {
			c.copy(base).multiplyScalar(0.8 + it.c * 0.35);
			hd.set([c.r, c.g, c.b], i * 3);
			c.multiplyScalar(0.82);
			st.set([c.r, c.g, c.b], i * 3);
		});
		return {st, hd};
	}, [items, color]);
	useLayoutEffect(() => {
		items.forEach((it, i) => {
			const sway = Math.sin(frame / 16 + it.ph + it.x * 0.25) * 0.1 + Math.sin(frame / 7 + it.z) * 0.02;
			dummy.position.set(it.x, 0, it.z);
			dummy.rotation.set(it.lean * 0.5 + sway, it.ph, it.lean * 0.5);
			dummy.scale.set(1, it.h, 1);
			dummy.updateMatrix();
			stalks.current!.setMatrixAt(i, dummy.matrix);
			up.set(0, it.h, 0).applyEuler(dummy.rotation);
			dummy.position.set(it.x + up.x, up.y, it.z + up.z);
			dummy.scale.set(1, 1, 1);
			dummy.updateMatrix();
			heads.current!.setMatrixAt(i, dummy.matrix);
		});
		stalks.current!.instanceMatrix.needsUpdate = true;
		heads.current!.instanceMatrix.needsUpdate = true;
	});
	const stalkGeo = useMemo(() => new THREE.CylinderGeometry(0.01, 0.018, 1, 4).translate(0, 0.5, 0), []);
	const headGeo = useMemo(() => new THREE.CapsuleGeometry(0.045, 0.2, 3, 6).translate(0, 0.1, 0), []);
	return (
		<>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[(area[0] + area[1]) / 2, 0.03, (area[2] + area[3]) / 2]} receiveShadow>
				<planeGeometry args={[area[1] - area[0] + 1, area[3] - area[2] + 1]} />
				<meshStandardMaterial map={speckle('wheatbed', '#a98f5c', 0.6, [12, 12], true)} roughness={1} />
			</mesh>
			<instancedMesh ref={stalks} args={[stalkGeo, undefined, items.length]} receiveShadow>
				<instancedBufferAttribute attach="instanceColor" args={[colors.st, 3]} />
				<meshStandardMaterial color="#ffffff" roughness={0.9} />
			</instancedMesh>
			<instancedMesh ref={heads} args={[headGeo, undefined, items.length]} receiveShadow>
				<instancedBufferAttribute attach="instanceColor" args={[colors.hd, 3]} />
				<meshStandardMaterial color="#ffffff" roughness={0.8} />
			</instancedMesh>
		</>
	);
};

const blobGeo = (seed: number) => {
	const g0 = new THREE.IcosahedronGeometry(1, 4);
	g0.deleteAttribute('normal');
	g0.deleteAttribute('uv');
	const g = mergeVertices(g0);
	const p = g.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
		const n = fbm(v.x * 1.6 + seed, v.y * 1.6 + seed * 2, seed, 3);
		v.multiplyScalar(0.8 + n * 0.45);
		p.setXYZ(i, v.x, v.y, v.z);
	}
	g.computeVertexNormals();
	return g;
};

/** Eucalyptus (gum) tree: pale peeling trunk, clumpy olive foliage. */
export const GumTree: React.FC<{position: V3; s?: number; seed?: number}> = ({position, s = 1, seed = 1}) => {
	const clumps = useMemo(
		() =>
			Array.from({length: 22}, (_, i) => ({
				g: blobGeo(seed * 10 + i),
				p: [(hash(seed * 9 + i) - 0.5) * 5.0, 5.2 + hash(seed * 5 + i) * 3.2, (hash(seed * 7 + i) - 0.5) * 3.8] as V3,
				r: 0.6 + hash(seed * 3 + i) * 0.6,
				c: ['#7a9455', '#89a063', '#6c8649', '#9aab6c'][i % 4],
			})),
		[seed],
	);
	return (
		<group position={position} scale={[s, s, s]}>
			<mesh position={[0, 3, 0]} castShadow receiveShadow>
				<cylinderGeometry args={[0.18, 0.34, 6, 10]} />
				<meshStandardMaterial map={bark()} roughness={0.85} />
			</mesh>
			{[
				[0.8, 5.2, 0.2, -0.7],
				[-0.9, 5.6, -0.3, 0.8],
				[0.2, 6.2, 0.6, 0.3],
			].map(([x, y, z, r], i) => (
				<mesh key={i} position={[x * 0.6, y - 0.6, z]} rotation={[0, 0, r]} castShadow>
					<cylinderGeometry args={[0.06, 0.12, 2.2, 6]} />
					<meshStandardMaterial map={bark()} roughness={0.85} />
				</mesh>
			))}
			{clumps.map((c, i) => (
				<mesh key={i} geometry={c.g} position={c.p} scale={[c.r * 1.25, c.r * 0.75, c.r]} castShadow receiveShadow>
					<meshStandardMaterial color={c.c} roughness={0.95} />
				</mesh>
			))}
		</group>
	);
};

const Mat: React.FC<{color?: string; map?: THREE.Texture; rough?: number; metal?: number}> = ({color = '#ffffff', map, rough = 0.85, metal = 0}) => <meshStandardMaterial color={color} map={map ?? null} roughness={rough} metalness={metal} />;

export const Box: React.FC<{p: V3; s: V3; r?: V3; color?: string; map?: THREE.Texture; rough?: number; metal?: number; cast?: boolean}> = ({p, s, r, color, map, rough, metal, cast = true}) => (
	<mesh position={p} rotation={r} castShadow={cast} receiveShadow>
		<boxGeometry args={s} />
		<Mat color={color} map={map} rough={rough} metal={metal} />
	</mesh>
);

export const Cyl: React.FC<{p: V3; r: number; r2?: number; h: number; rot?: V3; color?: string; map?: THREE.Texture; rough?: number; metal?: number; seg?: number}> = ({p, r, r2, h, rot, color, map, rough, metal, seg = 20}) => (
	<mesh position={p} rotation={rot} castShadow receiveShadow>
		<cylinderGeometry args={[r2 ?? r, r, h, seg]} />
		<Mat color={color} map={map} rough={rough} metal={metal} />
	</mesh>
);

/** Classic Australian homestead: weatherboard, corrugated iron roof, verandah, chimney. */
export const Farmhouse: React.FC<{position: V3; rotY?: number}> = ({position, rotY = 0}) => {
	const wall = weatherboard('#ece3cf', [3, 1]);
	const roof = corrugated('#a8b0b3', [6, 2], 0.5);
	const W = 10;
	const D = 7;
	const H = 3.2;
	return (
		<group position={position} rotation={[0, rotY, 0]}>
			<Box p={[0, H / 2, 0]} s={[W, H, D]} map={wall} rough={0.8} />
			<Box p={[0, 0.25, 0]} s={[W + 0.3, 0.5, D + 0.3]} color="#7d6a55" />
			{/* gable roof */}
			<Box p={[0, H + 1.05, D / 4]} s={[W + 0.8, 0.12, D / 2 + 1.1]} r={[0.52, 0, 0]} map={roof} rough={0.45} metal={0.55} />
			<Box p={[0, H + 1.05, -D / 4]} s={[W + 0.8, 0.12, D / 2 + 1.1]} r={[-0.52, 0, 0]} map={roof} rough={0.45} metal={0.55} />
			{[-1, 1].map((sx) => (
				<mesh key={sx} position={[(sx * W) / 2, H, 0]} rotation={[0, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} castShadow>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, 2.0)])]} />
					<meshStandardMaterial map={wall} side={THREE.DoubleSide} roughness={0.8} />
				</mesh>
			))}
			{/* verandah */}
			<Box p={[0, H - 0.1, D / 2 + 1.4]} s={[W + 0.6, 0.08, 2.9]} r={[0.12, 0, 0]} map={corrugated('#9e4b35', [6, 1], 0.6)} rough={0.5} metal={0.4} />
			{[-4.6, -1.5, 1.5, 4.6].map((x) => (
				<Cyl key={x} p={[x, (H - 0.3) / 2, D / 2 + 2.7]} r={0.09} h={H - 0.3} color="#efe9dc" />
			))}
			<Box p={[0, 0.35, D / 2 + 1.4]} s={[W, 0.2, 2.8]} map={planks('#9c7b55', [3, 1])} />
			{/* windows + door */}
			{[-3.2, 3.2].map((x) => (
				<group key={x} position={[x, 1.8, D / 2 + 0.03]}>
					<Box p={[0, 0, 0]} s={[1.5, 1.4, 0.08]} color="#20303d" rough={0.08} metal={0.4} />
					<Box p={[0, 0, 0.05]} s={[1.65, 0.1, 0.06]} color="#f4f0e6" />
					<Box p={[0, 0, 0.05]} s={[0.1, 1.5, 0.06]} color="#f4f0e6" />
					<Box p={[0, -0.75, 0.08]} s={[1.8, 0.1, 0.18]} color="#f4f0e6" />
				</group>
			))}
			<Box p={[0, 1.15, D / 2 + 0.05]} s={[1.1, 2.2, 0.1]} color="#3f6b4a" rough={0.6} />
			<Box p={[3.5, H + 2.0, -0.8]} s={[0.8, 2.2, 0.8]} color="#9a4a35" />
		</group>
	);
};

/** Southern-Cross style farm windmill with a turning fan. */
export const Windmill: React.FC<{position: V3; spin?: number}> = ({position, spin = 0.03}) => {
	const frame = useCurrentFrame();
	const steel = '#9aa0a3';
	const legs: [number, number][] = [
		[1, 1],
		[1, -1],
		[-1, 1],
		[-1, -1],
	];
	return (
		<group position={position}>
			{legs.map(([x, z], i) => {
				const base = new THREE.Vector3(x * 1.3, 0, z * 1.3);
				const top = new THREE.Vector3(x * 0.25, 10, z * 0.25);
				const mid = base.clone().add(top).multiplyScalar(0.5);
				const len = base.distanceTo(top);
				const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(base).normalize());
				return (
					<mesh key={i} position={mid} quaternion={q} castShadow>
						<cylinderGeometry args={[0.06, 0.06, len, 6]} />
						<meshStandardMaterial color={steel} roughness={0.5} metalness={0.7} />
					</mesh>
				);
			})}
			{[2.5, 5, 7.5].map((y) => (
				<mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
					<torusGeometry args={[(1.3 - (y / 10) * 1.05) * 1.41, 0.035, 4, 4]} />
					<meshStandardMaterial color={steel} roughness={0.5} metalness={0.7} />
				</mesh>
			))}
			<group position={[0, 10.3, 0.4]} rotation={[0, 0, frame * spin]}>
				{Array.from({length: 18}, (_, i) => (
					<mesh key={i} rotation={[0, 0, (i / 18) * Math.PI * 2]} position={[0, 0, 0]} castShadow>
						<boxGeometry args={[0.32, 3.2, 0.03]} />
						<meshStandardMaterial color="#d8dadb" roughness={0.4} metalness={0.6} />
					</mesh>
				))}
				<mesh>
					<cylinderGeometry args={[0.3, 0.3, 0.3, 12]} />
					<meshStandardMaterial color={steel} roughness={0.4} metalness={0.7} />
				</mesh>
			</group>
			<Box p={[0, 10.3, -1.4]} s={[0.05, 1.2, 2.2]} color="#c9cccd" metal={0.6} rough={0.4} />
		</group>
	);
};

export const WaterTank: React.FC<{position: V3}> = ({position}) => (
	<group position={position}>
		<Box p={[0, 0.6, 0]} s={[3.6, 1.2, 3.6]} map={planks('#8a6a48', [2, 1])} />
		<mesh position={[0, 2.5, 0]} castShadow receiveShadow>
			<cylinderGeometry args={[1.6, 1.6, 2.6, 28]} />
			<meshStandardMaterial map={corrugated('#b4babd', [10, 1], 0.4)} roughness={0.45} metalness={0.6} />
		</mesh>
		<mesh position={[0, 3.95, 0]} castShadow>
			<coneGeometry args={[1.7, 0.5, 28]} />
			<meshStandardMaterial color="#a9afb2" roughness={0.5} metalness={0.6} />
		</mesh>
	</group>
);

export const Fence: React.FC<{z: number; x0: number; x1: number; y?: number}> = ({z, x0, x1}) => {
	const posts: number[] = [];
	for (let x = x0; x <= x1; x += 3) posts.push(x);
	return (
		<group>
			{posts.map((x, i) => (
				<Cyl key={x} p={[x, 0.6, z]} r={0.07} r2={0.06} h={1.2 + (hash(i) - 0.5) * 0.1} rot={[0, 0, (hash(i * 3) - 0.5) * 0.06]} color="#7a6048" rough={1} seg={7} />
			))}
			{[0.45, 0.8, 1.1].map((y) => (
				<mesh key={y} position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.008, 0.008, x1 - x0, 3]} />
					<meshStandardMaterial color="#5a5a5a" metalness={0.8} roughness={0.4} />
				</mesh>
			))}
		</group>
	);
};

/** Farm dam: still water reflecting the sky, with a muddy bank. */
export const Dam: React.FC<{position: V3; r?: number}> = ({position, r = 9}) => (
	<group position={position}>
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]} receiveShadow>
			<circleGeometry args={[r, 64]} />
			<meshStandardMaterial color="#5d7f86" roughness={0.06} metalness={0.25} envMapIntensity={1.4} />
		</mesh>
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]}>
			<ringGeometry args={[r * 0.96, r * 1.06, 64]} />
			<meshStandardMaterial color="#6b5236" roughness={0.6} transparent opacity={0.85} />
		</mesh>
	</group>
);

/** 1930s army truck. `bump` 0..1 shakes it; wheels roll with `roll` (radians). */
export const Truck: React.FC<{position: V3; rotY?: number; roll?: number; bump?: number; children?: React.ReactNode}> = ({position, rotY = 0, roll = 0, bump = 0, children}) => {
	const frame = useCurrentFrame();
	const by = bump ? Math.abs(Math.sin(frame * 0.9)) * 0.18 * bump : 0;
	const tilt = bump ? Math.sin(frame * 0.7) * 0.05 * bump : 0;
	const green = '#66744a';
	return (
		<group position={position} rotation={[0, rotY, 0]}>
			<group position={[0, by, 0]} rotation={[tilt, 0, tilt * 0.6]}>
				{/* chassis + bed */}
				<Box p={[0, 0.85, 0]} s={[5.4, 0.25, 1.9]} color="#2b2b2b" />
				<Box p={[-1.05, 1.05, 0]} s={[3.2, 0.12, 2.1]} map={planks('#8a6a48', [2, 1])} />
				{[-1, 1].map((sz) => (
					<Box key={sz} p={[-1.05, 1.4, sz * 1.02]} s={[3.2, 0.6, 0.08]} map={planks('#7d5f40', [2, 1], 3)} />
				))}
				<Box p={[-2.62, 1.4, 0]} s={[0.08, 0.6, 2.1]} map={planks('#7d5f40', [1, 1], 3)} />
				{/* cab */}
				<Box p={[1.15, 1.75, 0]} s={[1.3, 1.6, 1.9]} color={green} rough={0.55} metal={0.2} />
				<Box p={[1.15, 2.6, 0]} s={[1.45, 0.12, 2.0]} color={green} rough={0.55} metal={0.2} />
				<Box p={[1.82, 2.0, 0]} s={[0.04, 0.6, 1.5]} color="#1e2a33" rough={0.05} metal={0.5} />
				{/* bonnet + grille */}
				<Box p={[2.35, 1.35, 0]} s={[1.3, 0.85, 1.3]} color={green} rough={0.55} metal={0.2} />
				<Box p={[3.02, 1.35, 0]} s={[0.06, 0.8, 1.2]} color="#9a9a96" metal={0.8} rough={0.3} />
				{[-0.5, 0.5].map((z) => (
					<mesh key={z} position={[3.05, 1.65, z]} rotation={[0, 0, Math.PI / 2]}>
						<cylinderGeometry args={[0.16, 0.16, 0.14, 16]} />
						<meshStandardMaterial color="#fff6d8" emissive="#fff0c0" emissiveIntensity={0.4} metalness={0.6} roughness={0.2} />
					</mesh>
				))}
				{/* mudguards */}
				{[
					[2.2, 1],
					[2.2, -1],
					[-1.9, 1],
					[-1.9, -1],
				].map(([x, z], i) => (
					<mesh key={i} position={[x, 0.75, z * 0.98]} rotation={[Math.PI / 2, 0, 0]} castShadow>
						<cylinderGeometry args={[0.62, 0.62, 0.42, 16, 1, true, 0, Math.PI]} />
						<meshStandardMaterial color={green} side={THREE.DoubleSide} roughness={0.6} />
					</mesh>
				))}
				{children}
			</group>
			{[
				[2.2, 1],
				[2.2, -1],
				[-1.9, 1],
				[-1.9, -1],
			].map(([x, z], i) => (
				<group key={i} position={[x, 0.52, z * 0.95]} rotation={[Math.PI / 2, roll, 0]}>
					<mesh castShadow>
						<cylinderGeometry args={[0.52, 0.52, 0.32, 20]} />
						<meshStandardMaterial color="#1b1b1b" roughness={0.9} />
					</mesh>
					<mesh position={[0, 0.17 * z, 0]}>
						<cylinderGeometry args={[0.26, 0.26, 0.02, 12]} />
						<meshStandardMaterial color="#6b6b6b" metalness={0.7} roughness={0.4} />
					</mesh>
				</group>
			))}
		</group>
	);
};

/** Wooden ammo crate with a stencilled label on the front. */
export const Crate: React.FC<{position: V3; rotY?: number; label?: string; sub?: string; s?: number}> = ({position, rotY = 0, label, sub, s = 1}) => (
	<group position={position} rotation={[0, rotY, 0]} scale={[s, s, s]}>
		<Box p={[0, 0.35, 0]} s={[1.2, 0.7, 0.7]} map={planks('#9a7448', [1, 1], 4)} rough={0.9} />
		{[-0.55, 0.55].map((x) => (
			<Box key={x} p={[x, 0.35, 0]} s={[0.08, 0.72, 0.72]} color="#6b4f30" />
		))}
		{label && (
			<mesh position={[0, 0.36, 0.355]}>
				<planeGeometry args={[1.0, 0.5]} />
				<meshStandardMaterial map={labelTex(`crate-${label}-${sub}`, [{t: label, size: 120, y: 125}, ...(sub ? [{t: sub, size: 56, y: 205}] : [])], '#b38b55')} roughness={0.9} transparent />
			</mesh>
		)}
	</group>
);

/** Scattered dry grass tufts + rocks around the action area (instanced, cheap). */
export const GroundDetail: React.FC<{center?: V3; radius?: number; count?: number; clear?: [number, number, number][]}> = ({center = [0, 0, 0], radius = 14, count = 2200, clear = []}) => {
	const tufts = useRef<THREE.InstancedMesh>(null);
	const items = useMemo(() => {
		const out: {x: number; z: number; s: number; r: number; c: number}[] = [];
		for (let i = 0; out.length < count && i < count * 3; i++) {
			const a = hash(i * 1.71) * Math.PI * 2;
			const d = Math.sqrt(hash(i * 2.39)) * radius;
			const x = center[0] + Math.cos(a) * d;
			const z = center[2] + Math.sin(a) * d;
			if (clear.some(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 < r * r)) continue;
			out.push({x, z, s: 0.5 + hash(i * 3.3) * 0.9, r: hash(i * 4.4) * 6.28, c: hash(i * 5.5)});
		}
		return out;
	}, [center[0], center[2], radius, count, clear]);
	const geo = useMemo(() => {
		// a tuft = 5 thin blades fanning out
		const blades: THREE.BufferGeometry[] = [];
		for (let b = 0; b < 5; b++) {
			const g = new THREE.ConeGeometry(0.012, 0.32, 3).translate(0, 0.16, 0);
			g.rotateZ((b - 2) * 0.22);
			g.rotateY(b * 1.3);
			blades.push(g);
		}
		return mergeGeometries(blades);
	}, []);
	const colors = useMemo(() => {
		const arr = new Float32Array(items.length * 3);
		const a = new THREE.Color('#b8a25e');
		const b = new THREE.Color('#7d8a46');
		items.forEach((it, i) => {
			const c = a.clone().lerp(b, it.c * 0.7);
			arr.set([c.r, c.g, c.b], i * 3);
		});
		return arr;
	}, [items]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		items.forEach((it, i) => {
			d.position.set(it.x, 0, it.z);
			d.rotation.set(0, it.r, 0);
			d.scale.setScalar(it.s);
			d.updateMatrix();
			tufts.current!.setMatrixAt(i, d.matrix);
		});
		tufts.current!.instanceMatrix.needsUpdate = true;
	}, [items]);
	const rocks = useMemo(() => Array.from({length: 14}, (_, i) => ({g: blobGeo(40 + i), a: hash(i * 7.7) * Math.PI * 2, d: 3 + hash(i * 8.8) * radius, s: 0.08 + hash(i * 9.9) * 0.2})), [radius]);
	return (
		<group>
			<instancedMesh ref={tufts} args={[geo, undefined, items.length]} castShadow receiveShadow>
				<instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
				<meshStandardMaterial color="#ffffff" roughness={1} />
			</instancedMesh>
			{rocks.map((r, i) => (
				<mesh key={i} geometry={r.g} position={[center[0] + Math.cos(r.a) * r.d, r.s * 0.3, center[2] + Math.sin(r.a) * r.d]} scale={[r.s * 1.4, r.s, r.s * 1.1]} castShadow receiveShadow>
					<meshStandardMaterial color={['#8a7f70', '#9c8f7c', '#766b5d'][i % 3]} roughness={0.95} />
				</mesh>
			))}
		</group>
	);
};
