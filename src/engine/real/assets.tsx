/**
 * Loading real (Poly Haven, CC0) assets inside Remotion frames.
 *   <PH id=... />          one ready-made model (tree, crate, lantern...) with shadows
 *   <Scatter id=... />     many copies of a model in one draw call per material (grass, stones, shrubs)
 *   <HdriEnv time=... />   real photographed sky: background + image-based lighting + matching sun
 *   <WheatField ... />     realistic wheat made of alpha "cards" (stalks, ears and awns)
 * Every load holds the frame (delayRender) until it is ready, so nothing pops in.
 */
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash} from '../draw/util';
import {tex} from './tex';

type V3 = [number, number, number];

// ---------------- generic async cache + hook ----------------
const cache = new Map<string, Promise<unknown>>();
const done = new Map<string, unknown>();
const once = <T,>(key: string, make: () => Promise<T>): Promise<T> => {
	if (!cache.has(key)) cache.set(key, make().then((v) => (done.set(key, v), v)));
	return cache.get(key) as Promise<T>;
};
export function useAsset<T>(key: string, make: () => Promise<T>): T | null {
	const [val, setVal] = useState<T | null>(() => (done.get(key) as T) ?? null);
	const [handle] = useState(() => (done.has(key) ? null : delayRender(`asset ${key}`, {timeoutInMilliseconds: 240000})));
	useLayoutEffect(() => {
		if (val) return;
		once(key, make)
			.then((v) => {
				setVal(v as T);
				if (handle !== null) continueRender(handle);
			})
			.catch((e) => {
				console.error(e);
				if (handle !== null) continueRender(handle);
			});
	}, [key]);
	return val;
}

const gltfUrl = (id: string) => staticFile(`assets/ph/${id}/${id}.gltf`);
export const loadGLTF = (id: string) =>
	once(`gltf:${id}`, () => new GLTFLoader().loadAsync(gltfUrl(id)).then((g) => {
		g.scene.traverse((o) => {
			const m = o as THREE.Mesh;
			if (m.isMesh) {
				m.castShadow = true;
				m.receiveShadow = true;
				const mats = Array.isArray(m.material) ? m.material : [m.material];
				for (const mat of mats as THREE.MeshStandardMaterial[]) {
					if (mat.map) mat.map.anisotropy = 8;
					// foliage cards: cut out cleanly, render both sides
					if (mat.alphaTest > 0 || mat.transparent) {
						mat.transparent = false;
						mat.alphaTest = Math.max(mat.alphaTest, 0.45);
						mat.side = THREE.DoubleSide;
					}
				}
			}
		});
		return g.scene;
	}));

// ---------------- single model ----------------
export const PH: React.FC<{id: string; position?: V3; rotation?: V3; scale?: number | V3; shadow?: boolean; tint?: string}> = ({id, position = [0, 0, 0], rotation, scale = 1, shadow = true}) => {
	const src = useAsset(`gltf:${id}`, () => loadGLTF(id));
	const obj = useMemo(() => {
		if (!src) return null;
		const c = (src as THREE.Object3D).clone(true);
		c.traverse((o) => {
			if ((o as THREE.Mesh).isMesh) o.castShadow = shadow;
		});
		return c;
	}, [src, shadow]);
	if (!obj) return null;
	const s: V3 = typeof scale === 'number' ? [scale, scale, scale] : scale;
	return <primitive object={obj} position={position} rotation={rotation} scale={s} />;
};

// ---------------- instanced scatter ----------------
type Part = {geo: THREE.BufferGeometry; mat: THREE.Material};
const partsOf = (id: string) =>
	once(`parts:${id}`, async () => {
		const scene = (await loadGLTF(id)) as THREE.Object3D;
		scene.updateMatrixWorld(true);
		const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
		scene.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh) return;
			const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
			for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'tangent'].includes(k)) g.deleteAttribute(k);
			const mat = m.material as THREE.Material;
			byMat.set(mat, [...(byMat.get(mat) ?? []), g]);
		});
		const parts: Part[] = [];
		byMat.forEach((gs, mat) => {
			const merged = gs.length === 1 ? gs[0] : mergeGeometries(gs.map((g) => (g.index ? g : g)), false);
			if (merged) parts.push({geo: merged, mat});
		});
		return parts;
	});

export interface ScatterItem {
	p: V3;
	r?: number; // yaw
	s?: number; // uniform scale
}
export const Scatter: React.FC<{id: string; items: ScatterItem[]; shadow?: boolean; color?: string}> = ({id, items, shadow = true, color}) => {
	const parts = useAsset<Part[]>(`parts:${id}`, () => partsOf(id));
	const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
	const mats = useMemo(() => {
		if (!parts) return [];
		return parts.map((p) => {
			if (!color) return p.mat;
			const m = (p.mat as THREE.MeshStandardMaterial).clone();
			m.color = new THREE.Color(color);
			return m;
		});
	}, [parts, color]);
	useLayoutEffect(() => {
		if (!parts) return;
		const d = new THREE.Object3D();
		refs.current.forEach((im) => {
			if (!im) return;
			items.forEach((it, i) => {
				d.position.set(it.p[0], it.p[1], it.p[2]);
				d.rotation.set(0, it.r ?? 0, 0);
				d.scale.setScalar(it.s ?? 1);
				d.updateMatrix();
				im.setMatrixAt(i, d.matrix);
			});
			im.instanceMatrix.needsUpdate = true;
			im.computeBoundingSphere();
		});
	}, [parts, items]);
	if (!parts) return null;
	return (
		<>
			{parts.map((p, i) => (
				<instancedMesh key={i} ref={(r) => void (refs.current[i] = r)} args={[p.geo, mats[i], items.length]} castShadow={shadow} receiveShadow frustumCulled={false} />
			))}
		</>
	);
};

/** Deterministic random placement in a ring/box, avoiding clear zones. */
export const scatterItems = (n: number, seed: number, area: [number, number, number, number], opts: {s?: [number, number]; clear?: [number, number, number][]; y?: number} = {}): ScatterItem[] => {
	const out: ScatterItem[] = [];
	const [x0, x1, z0, z1] = area;
	const [s0, s1] = opts.s ?? [0.8, 1.3];
	for (let i = 0; out.length < n && i < n * 6; i++) {
		const x = x0 + hash(i * 1.17 + seed * 7.3) * (x1 - x0);
		const z = z0 + hash(i * 2.31 + seed * 3.1) * (z1 - z0);
		if (opts.clear?.some(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 < r * r)) continue;
		out.push({p: [x, opts.y ?? 0, z], r: hash(i * 3.7 + seed) * Math.PI * 2, s: s0 + hash(i * 5.3 + seed) * (s1 - s0)});
	}
	return out;
};

// ---------------- HDRI sky ----------------
export type HdriTime = 'day' | 'golden' | 'sunset';
const HDRI: Record<HdriTime, {id: string; az: number; exposure: number; sun: string; sunI: number; envI: number; fog: string}> = {
	day: {id: 'kloofendal_48d_partly_cloudy_puresky', az: 0.75, exposure: 0.9, sun: '#fff4e0', sunI: 3.0, envI: 0.9, fog: '#c9d8e6'},
	golden: {id: 'qwantani_late_afternoon_puresky', az: 1.15, exposure: 0.95, sun: '#ffd9a8', sunI: 3.2, envI: 0.85, fog: '#e6d2b0'},
	sunset: {id: 'belfast_sunset_puresky', az: 1.75, exposure: 1.0, sun: '#ffb070', sunI: 3.0, envI: 0.9, fog: '#d9a888'},
};

const loadHdri = (id: string) =>
	once(`hdr:${id}`, async () => {
		const ldr = new RGBELoader();
		// half floats: software WebGL can render to these (full float targets give black/NaN lighting)
		ldr.setDataType(THREE.HalfFloatType);
		const hdr = await ldr.loadAsync(staticFile(`assets/ph/${id}/${id}_2k.hdr`));
		hdr.mapping = THREE.EquirectangularReflectionMapping;
		// find the sun = brightest pixel
		const {data, width, height} = hdr.image as {data: Uint16Array; width: number; height: number};
		const h = THREE.DataUtils.fromHalfFloat;
		let best = -1;
		let bi = 0;
		for (let i = 0; i < width * height; i++) {
			const l = h(data[i * 4]) * 0.2126 + h(data[i * 4 + 1]) * 0.7152 + h(data[i * 4 + 2]) * 0.0722;
			if (l > best) {
				best = l;
				bi = i;
			}
		}
		const px = bi % width;
		const py = Math.floor(bi / width);
		// three.js equirect: u = atan(z,x)/2pi + 0.5 ; v = asin(y)/pi + 0.5 (v=1 is the top row)
		const u = (px + 0.5) / width;
		const vv = 1 - (py + 0.5) / height;
		const el = (vv - 0.5) * Math.PI;
		const a = (u - 0.5) * Math.PI * 2;
		const sun = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
		const bg = await new THREE.TextureLoader().loadAsync(staticFile(`assets/ph/${id}/${id}_6k.jpg`));
		bg.mapping = THREE.EquirectangularReflectionMapping;
		bg.colorSpace = THREE.SRGBColorSpace;
		bg.anisotropy = 8;
		return {hdr, bg, sun};
	});

/** Real sky background + sky lighting + a sun light lined up with the sun in the photo. */
export const HdriEnv: React.FC<{time: HdriTime; focus?: V3; area?: number; fog?: boolean; bgIntensity?: number}> = ({time, focus = [0, 0, 0], area = 22, fog = true, bgIntensity = 1}) => {
	const cfg = HDRI[time];
	const res = useAsset(`hdr:${cfg.id}`, () => loadHdri(cfg.id));
	const {scene, gl} = useThree();
	const light = useRef<THREE.DirectionalLight>(null);
	const target = useMemo(() => new THREE.Object3D(), []);
	// rotate the sky so its sun sits at our chosen azimuth (atan2(x,z))
	const rot = res ? cfg.az - Math.atan2(res.sun.x, res.sun.z) : 0;
	useLayoutEffect(() => {
		if (!res) return;
		const pm = new THREE.PMREMGenerator(gl);
		const env = pm.fromEquirectangular(res.hdr).texture;
		scene.environment = env;
		scene.environmentIntensity = cfg.envI;
		scene.environmentRotation.set(0, rot, 0);
		scene.background = res.bg;
		scene.backgroundRotation.set(0, rot, 0);
		scene.backgroundIntensity = 1;
		gl.toneMappingExposure = cfg.exposure;
		return () => {
			scene.environment = null;
			scene.background = null;
			env.dispose();
			pm.dispose();
		};
	}, [res, scene, gl, rot]);
	useLayoutEffect(() => {
		target.position.set(focus[0], focus[1], focus[2]);
		target.updateMatrixWorld();
		if (light.current) light.current.target = target;
	});
	if (!res) return null;
	const d = res.sun.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).normalize();
	const el = Math.max(0.12, d.y);
	const dir = new THREE.Vector3(d.x, el, d.z).normalize();
	return (
		<>
			<primitive object={target} />
			<directionalLight
				ref={light}
				position={[focus[0] + dir.x * 60, focus[1] + dir.y * 60, focus[2] + dir.z * 60]}
				intensity={cfg.sunI}
				color={cfg.sun}
				castShadow
				shadow-mapSize={[1024, 1024]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={200}
				shadow-bias={-0.0004}
				shadow-normalBias={0.03}
			/>
			{fog && <fog attach="fog" args={[cfg.fog, 60, 320]} />}
			<BgIntensity v={bgIntensity} />
		</>
	);
};

const BgIntensity: React.FC<{v: number}> = ({v}) => {
	const {scene} = useThree();
	scene.backgroundIntensity = v;
	return null;
};

// ---------------- realistic wheat (alpha cards) ----------------
const wheatCardTex = (sunset: boolean) =>
	tex(`wheat-card-${sunset}`, 512, 512, (c, w, h) => {
		c.clearRect(0, 0, w, h);
		const golds = sunset ? ['#d9944a', '#c7823e', '#e6a95c', '#b97436'] : ['#d8b35e', '#c9a24c', '#e5c776', '#b8913f', '#a88a46'];
		for (let i = 0; i < 46; i++) {
			const x0 = 20 + hash(i * 3.1) * (w - 40);
			const top = 40 + hash(i * 5.7) * 150;
			const bend = (hash(i * 7.3) - 0.5) * 70;
			const col = golds[i % golds.length];
			// stalk
			c.strokeStyle = col;
			c.lineWidth = 2.2;
			c.beginPath();
			c.moveTo(x0, h);
			c.quadraticCurveTo(x0 + bend * 0.3, (h + top) / 2, x0 + bend, top + 70);
			c.stroke();
			// ear: stacked spikelets + awns
			const ex = x0 + bend;
			const ang = Math.atan2(bend, h - top) * 0.6;
			c.save();
			c.translate(ex, top + 70);
			c.rotate(ang);
			for (let k = 0; k < 9; k++) {
				const y = -k * 8;
				for (const sd of [-1, 1]) {
					c.fillStyle = k % 2 ? col : golds[(i + 1) % golds.length];
					c.beginPath();
					c.ellipse(sd * 3.2, y, 3.4, 6, sd * 0.35, 0, Math.PI * 2);
					c.fill();
					c.strokeStyle = 'rgba(235,215,160,0.75)';
					c.lineWidth = 0.9;
					c.beginPath();
					c.moveTo(sd * 4, y - 3);
					c.lineTo(sd * 12, y - 34);
					c.stroke();
				}
			}
			c.restore();
		}
	});

export const WheatField: React.FC<{area: [number, number, number, number]; count?: number; clear?: [number, number, number][]; sunset?: boolean; height?: number}> = ({area, count = 3200, clear = [], sunset = false, height = 1.0}) => {
	const frame = useCurrentFrame();
	const ref = useRef<THREE.InstancedMesh>(null);
	const items = useMemo(() => scatterItems(count, 11, area, {clear, s: [0.8, 1.15]}), [area, count, clear]);
	const geo = useMemo(() => {
		const a = new THREE.PlaneGeometry(0.9, 1, 1, 2).translate(0, 0.5, 0);
		const b = a.clone().rotateY(Math.PI / 2);
		const c = a.clone().rotateY(Math.PI / 4);
		const g = mergeGeometries([a, b, c])!;
		// bend the upper vertices in the wind via instance rotation; keep normals pointing up-ish for soft field lighting
		const n = g.attributes.normal as THREE.BufferAttribute;
		for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.8, 0.45, n.getZ(i) * 0.8);
		return g;
	}, []);
	const mat = useMemo(
		() => new THREE.MeshStandardMaterial({map: wheatCardTex(sunset), color: '#b89a6a', alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.6}),
		[sunset],
	);
	const colors = useMemo(() => {
		const arr = new Float32Array(items.length * 3);
		items.forEach((_, i) => {
			const k = 0.82 + hash(i * 9.1) * 0.3;
			arr.set([k, k * (0.97 + hash(i) * 0.05), k * 0.95], i * 3);
		});
		return arr;
	}, [items]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		items.forEach((it, i) => {
			const sway = Math.sin(frame / 17 + it.p[0] * 0.3 + it.p[2] * 0.2) * 0.07 + Math.sin(frame / 7 + i) * 0.015;
			d.position.set(it.p[0], 0, it.p[2]);
			d.rotation.set(sway, it.r ?? 0, sway * 0.4);
			d.scale.set(it.s ?? 1, (it.s ?? 1) * height, it.s ?? 1);
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
	});
	return (
		<>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[(area[0] + area[1]) / 2, 0.02, (area[2] + area[3]) / 2]} receiveShadow>
				<planeGeometry args={[area[1] - area[0] + 0.6, area[3] - area[2] + 0.6]} />
				<meshStandardMaterial color={sunset ? '#7a5634' : '#8a7046'} roughness={1} />
			</mesh>
			<instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow receiveShadow frustumCulled={false}>
				<instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
			</instancedMesh>
		</>
	);
};

// ---------------- PBR texture sets ----------------
export interface PbrSet {
	map: THREE.Texture;
	normalMap: THREE.Texture;
	roughnessMap: THREE.Texture;
}
const loadSet = (id: string, repeat: [number, number]) =>
	once(`pbr:${id}:${repeat}`, async () => {
		const ld = new THREE.TextureLoader();
		const [map, normalMap, roughnessMap] = await Promise.all((['Diffuse', 'nor_gl', 'Rough'] as const).map((m) => ld.loadAsync(staticFile(`assets/ph/${id}/${id}_${m}_1k.jpg`))));
		for (const t of [map, normalMap, roughnessMap]) {
			t.wrapS = t.wrapT = THREE.RepeatWrapping;
			t.repeat.set(repeat[0], repeat[1]);
			t.anisotropy = 8;
		}
		map.colorSpace = THREE.SRGBColorSpace;
		return {map, normalMap, roughnessMap} as PbrSet;
	});
/** Real PBR texture set (colour + surface bumps + roughness), ready before the frame is captured. */
export const usePbr = (id: string, repeat: [number, number]) => useAsset<PbrSet>(`pbr:${id}:${repeat}`, () => loadSet(id, repeat));

// ---------------- preload gate ----------------
const PRELOAD_MODELS = ['dead_tree_trunk_02', 'Lantern_01', 'old_military_crate', 'ammo_box', 'metal_jerrycan_green', 'Barrel_01', 'binoculars'];
const PRELOAD_SCATTER = ['namaqualand_stones_01', 'wild_rooibos_bush', 'namaqualand_boulder_05'];
const preloadAll = () =>
	Promise.all([
		...(['day', 'golden', 'sunset'] as HdriTime[]).map((t) => loadHdri(HDRI[t].id)),
		...PRELOAD_MODELS.map((id) => loadGLTF(id)),
		...PRELOAD_SCATTER.map((id) => partsOf(id)),
		loadSet('brown_mud_dry', [110, 110]),
		loadSet('brown_planks_09', [3, 4]),
	]);

/**
 * Wrap an episode with this: it holds the very first frame until every real asset is
 * downloaded and decoded, so 3D canvases always find them ready (no pop-in, no dark frames).
 */
export const AssetGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [ready, setReady] = useState(false);
	const [handle] = useState(() => delayRender('Loading Poly Haven assets', {timeoutInMilliseconds: 300000}));
	useLayoutEffect(() => {
		preloadAll()
			.then(() => {
				setReady(true);
				continueRender(handle);
			})
			.catch((e) => {
				console.error('asset preload failed', e);
				setReady(true);
				continueRender(handle);
			});
	}, [handle]);
	return ready ? <>{children}</> : null;
};

/** Any image from public/ as a texture, ready before the frame is captured. */
export const useTex = (url: string, srgb = true) => useAsset<THREE.Texture>(`tex:${url}`, () => loadTex(url, srgb));

const loadTex = (url: string, srgb = true) =>
	once(`tex:${url}`, () =>
		new THREE.TextureLoader().loadAsync(staticFile(url)).then((t) => {
			if (srgb) t.colorSpace = THREE.SRGBColorSpace;
			t.anisotropy = 8;
			return t;
		}),
	);

/**
 * Holds the first frame until the listed assets are loaded, so the 3D canvases find them
 * ready (inside a 3D canvas a late-loading asset can be captured as a black/empty frame).
 */
export const Preload: React.FC<{hdri?: HdriTime[]; pbr?: [string, [number, number]][]; tex?: [string, boolean?][]; models?: string[]; children: React.ReactNode}> = ({hdri = [], pbr = [], tex: texs = [], models = [], children}) => {
	const [ready, setReady] = useState(false);
	const [handle] = useState(() => delayRender('Preloading episode assets', {timeoutInMilliseconds: 300000}));
	useLayoutEffect(() => {
		Promise.all([...hdri.map((t) => loadHdri(HDRI[t].id)), ...pbr.map(([id, r]) => loadSet(id, r)), ...texs.map(([u, s]) => loadTex(u, s ?? true)), ...models.map((m) => loadGLTF(m))])
			.catch((e) => console.error('preload failed', e))
			.finally(() => {
				setReady(true);
				continueRender(handle);
			});
	}, [handle]);
	return ready ? <>{children}</> : null;
};
