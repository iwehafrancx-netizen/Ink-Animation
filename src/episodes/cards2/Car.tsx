/**
 * The hero's car: the real Ferrari 458 Italia model (vicent091036, CC BY 4.0, via the three.js examples; Draco removed by
 * tools/fetch_car.sh). The model is one piece per material, so the driver's door is CUT out of it here (every triangle
 * whose centre lies inside the door area moves to a door group hinged at its front edge) so it can really swing open.
 * Model space: front = -z, driver (left-hand drive) = -x, wheels radius 0.36, length 4.54 m.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useThree} from '@react-three/fiber';
import {staticFile} from 'remotion';

type V3 = [number, number, number];
const PI = Math.PI;
/** hinge of the driver's door (front edge, model space) */
export const CAR_HINGE: V3 = [-0.93, 0, -0.76];
/** where the driver sits (hip, model space) and the wheel radius */
export const CAR_SEAT: V3 = [-0.36, 0.3, 0.08];
const WHEEL_R = 0.36;
const OUTER = new Set(['body', 'glass', 'chrome', 'plastic_gray', 'metal', 'carbon_fibre_trim', 'yellow_trim']);
const INNER = new Set(['interior_dark', 'interior_light', 'trim', 'leather', 'carpet']);
const inDoor = (x: number, y: number, z: number, name: string) => {
	if (z < -0.74 || z > 0.42 || y < 0.17 || y > 1.13) return false;
	if (OUTER.has(name)) return x < -0.5;
	if (INNER.has(name)) return x < -0.66;
	return false;
};

interface Built {
	still: THREE.Group;
	door: THREE.Group;
	wheels: THREE.Object3D[];
	lights: THREE.MeshStandardMaterial[];
	tail: THREE.MeshStandardMaterial[];
}
const build = (scene: THREE.Group): Built => {
	scene.updateMatrixWorld(true);
	const still = new THREE.Group();
	const door = new THREE.Group();
	const wheels: THREE.Object3D[] = [];
	const lights: THREE.MeshStandardMaterial[] = [];
	const tail: THREE.MeshStandardMaterial[] = [];
	const paint = new THREE.MeshPhysicalMaterial({color: '#1b1e25', metalness: 0.7, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05});
	const glass = new THREE.MeshPhysicalMaterial({color: '#0e1116', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.55});
	const matFor = (m: THREE.Material): THREE.Material => {
		const n = m.name;
		if (n === 'Body_Color') return paint;
		if (n === 'Glass_Gray') return glass;
		const s = (m as THREE.MeshStandardMaterial).clone();
		if (n === 'Projector_Glass' || n === 'Turn_Signal_LED') {
			s.emissive = new THREE.Color('#fff4dc');
			s.emissiveIntensity = 0;
			lights.push(s);
		}
		if (n === 'Taillight_Glass' || n === 'Leather_red') {
			if (n === 'Taillight_Glass') {
				s.emissive = new THREE.Color('#ff1a10');
				s.emissiveIntensity = 0;
				tail.push(s);
			}
		}
		// the white leather/plastic cabin glared at night: make it a dark, rich interior
		if (/^(Interior_light|Interior_dark|Leather|Carpet)$/.test(n)) s.color.multiplyScalar(n === 'Interior_light' ? 0.18 : 0.45);
		if (n === 'metal_chrome') {
			s.metalness = 1;
			s.roughness = 0.12;
		}
		return s;
	};
	const wheelRoots = new Set<THREE.Object3D>();
	scene.traverse((o) => {
		if (/^wheel_(fl|fr|rl|rr)$/.test(o.name)) wheelRoots.add(o);
	});
	for (const w of wheelRoots) {
		const holder = new THREE.Group();
		const wp = new THREE.Vector3();
		w.getWorldPosition(wp);
		holder.position.copy(wp);
		const spin = new THREE.Group();
		holder.add(spin);
		const inv = new THREE.Matrix4().makeTranslation(-wp.x, -wp.y, -wp.z);
		w.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh) return;
			const g = m.geometry.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv);
			const mesh = new THREE.Mesh(g, matFor(m.material as THREE.Material));
			mesh.castShadow = true;
			spin.add(mesh);
		});
		still.add(holder);
		wheels.push(spin);
	}
	const isWheel = (o: THREE.Object3D) => {
		let p: THREE.Object3D | null = o;
		while (p) {
			if (wheelRoots.has(p)) return true;
			p = p.parent;
		}
		return false;
	};
	const hinge = new THREE.Vector3(...CAR_HINGE);
	scene.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh || isWheel(m)) return;
		let g = m.geometry.clone().applyMatrix4(m.matrixWorld);
		if (g.index) g = g.toNonIndexed();
		const pos = g.attributes.position;
		const name = m.name.replace(/_\d+$/, '');
		const keepA: number[] = [];
		const doorA: number[] = [];
		for (let i = 0; i < pos.count; i += 3) {
			const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
			const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
			const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
			(inDoor(cx, cy, cz, name) ? doorA : keepA).push(i);
		}
		const pick = (tris: number[], shift?: THREE.Vector3) => {
			const out = new THREE.BufferGeometry();
			for (const [k, a] of Object.entries(g.attributes)) {
				const at = a as THREE.BufferAttribute;
				const arr = new Float32Array(tris.length * 3 * at.itemSize);
				let o2 = 0;
				for (const i of tris) for (let v = 0; v < 3; v++) for (let c = 0; c < at.itemSize; c++) arr[o2++] = at.array[(i + v) * at.itemSize + c] as number;
				out.setAttribute(k, new THREE.BufferAttribute(arr, at.itemSize));
			}
			if (shift) out.translate(-shift.x, -shift.y, -shift.z);
			return out;
		};
		const mat = matFor(m.material as THREE.Material);
		if (keepA.length) {
			const mesh = new THREE.Mesh(doorA.length ? pick(keepA) : g, mat);
			mesh.castShadow = true;
			mesh.receiveShadow = true;
			still.add(mesh);
		}
		if (doorA.length) {
			const mesh = new THREE.Mesh(pick(doorA, hinge), mat);
			mesh.castShadow = true;
			door.add(mesh);
		}
	});
	door.position.copy(hinge);
	return {still, door, wheels, lights, tail};
};
type Raw = {scene: THREE.Group; ao: THREE.Texture};
let RAW: Raw | null = null;
let LOADING: Promise<Raw> | null = null;
/** load the car once; the episode waits for this before rendering any frame (so the car is never missing) */
export const preloadCar = (): Promise<Raw> =>
	(LOADING ??= Promise.all([
		new GLTFLoader().loadAsync(staticFile('assets/car/ferrari.glb')),
		new THREE.TextureLoader().loadAsync(staticFile('assets/car/ferrari_ao.png')),
	]).then(([g, ao]) => (RAW = {scene: g.scene, ao})));

/** the car. door 0..1 (open), drive = metres rolled (for the wheels), lights 0..1 */
export const Car: React.FC<{p: V3; yaw: number; door?: number; drive?: number; lights?: number; s?: number; children?: React.ReactNode}> = ({p, yaw, door = 0, drive = 0, lights = 0, s = 1, children}) => {
	const raw = RAW;
	const B = useMemo(() => (raw ? build(raw.scene.clone(true)) : null), [raw]);
	const tg = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
	const {gl} = useThree();
	useMemo(() => {
		if (!B) return;
		// reflections (a soft studio environment) so the black paint, chrome and glass read at night
		const env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
		for (const g of [B.still, B.door])
			g.traverse((o) => {
				const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
				if (m && 'envMap' in m) {
					m.envMap = env;
					m.envMapIntensity = 0.9;
				}
			});
	}, [B, gl]);
	if (!raw || !B) return null;
	B.door.rotation.y = -door * 1.15;
	for (const w of B.wheels) w.rotation.x = -drive / WHEEL_R;
	for (const m of B.lights) m.emissiveIntensity = lights * 3;
	for (const m of B.tail) m.emissiveIntensity = lights * 2.2;
	return (
		<group position={p} rotation={[0, yaw, 0]} scale={s}>
			<primitive object={B.still} />
			<primitive object={B.door} />
			<mesh position={[0, 0.004, 0]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
				<planeGeometry args={[0.655 * 4, 1.3 * 4]} />
				<meshBasicMaterial map={raw.ao} blending={THREE.MultiplyBlending} toneMapped={false} transparent premultipliedAlpha />
			</mesh>
			{lights > 0 && (
				<>
					<primitive object={tg[0]} position={[-0.7, 0, -9]} />
					<primitive object={tg[1]} position={[0.7, 0, -9]} />
					<spotLight position={[-0.6, 0.65, -2.1]} target={tg[0]} angle={0.5} penumbra={0.6} intensity={lights * 40} distance={22} decay={1.5} color="#fff2d8" />
					<spotLight position={[0.6, 0.65, -2.1]} target={tg[1]} angle={0.5} penumbra={0.6} intensity={lights * 40} distance={22} decay={1.5} color="#fff2d8" />
					<pointLight position={[0, 0.8, 2.5]} intensity={lights * 2.5} distance={3} decay={2} color="#ff2010" />
				</>
			)}
			{children}
		</group>
	);
};
