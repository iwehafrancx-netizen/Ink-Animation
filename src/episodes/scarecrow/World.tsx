/**
 * The farm at the end of Mill Road (one world, everything outdoors AND the farmhouse rooms live here, so windows look out
 * on the real field): sky photos + light per time of day, grass / mud / road ground, the farmhouse (kitchen, front room,
 * attic with the round window), porch, barn, silo, coop, well, washing line, the scarecrow field with its poles, and the
 * GTA 6 corn maze (paths are the outlines of the letters, cut out of instanced corn).
 * Axes: +z = south (road, porch side), -z = north (field, maze). House centre at the origin.
 */
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Corn, G, RealShirt, hash, Plant, plantGrid, tex, CAM} from './Glb';

type V3 = [number, number, number];
const PI = Math.PI;
export type Tod = 'day' | 'gold' | 'pink' | 'dusk' | 'night' | 'dark' | 'dawn';

// ---------------------------------------------------------------- layout
export const HOUSE = {x0: -4, x1: 4, z0: -5, z1: 5, floor: 0.35, ceil: 3.05, attic: 3.25, knee: 4.2, ridge: 7.0};
export const ROUND_WIN: V3 = [0, 5.25, -5];
export const FENCE_Z = -12;
export const POLE: V3 = [0, 0, -22];
export const MAZE = {x0: -30, x1: 30, z0: -94, z1: -34};
export const MAZE_C: V3 = [0, 0, -64];
export const ROAD_Z = 22;
export const TRACK_X = 34;
export const LINE = {x0: -13.5, x1: -6, z: -8, h: 1.62};
export const COOP: V3 = [9, 0, -8];
export const PORCH_CHAIR: V3 = [2.3, HOUSE.floor, 6.3];
export const TRACTOR_HOME: V3 = [6.5, 0, 5];
export const BARN: V3 = [-21, 0, -1];
export const SILO: V3 = [-28, 0, 6];
export const OUTHOUSE: V3 = [11, 0, 9];
/** victims' poles in the field, in the order they were taken: postman, footballer, bride, Gary, 5 others, then Doug */
export const VICTIM_POLES: V3[] = [
	[-7.5, 0, -18], [7.2, 0, -19.5], [-5, 0, -27], [5.5, 0, -27.5], [-10.5, 0, -24], [10, 0, -24.5], [-2.8, 0, -31], [3.2, 0, -16], [-12.5, 0, -16.5],
	[-3.2, 0, -14.4],
];

// ---------------------------------------------------------------- sky + light
const SKY = {
	// sun direction inside each photo (azimuth from +x towards +z, elevation), measured from the brightest pixel
	day: {az: 0.6 * 2 * PI - PI, el: 0.96},
	sunset: {az: 0.5745 * 2 * PI - PI, el: 0.18},
};
/** where we want each sun in the world: day sun high in the south-east, the sunset low in the north-west over the field */
const WANT = {day: -0.35 * PI + PI / 2, sunset: -0.75 * PI};
const dirOf = (az: number, el: number): THREE.Vector3 => new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
export const SUN_DAY = dirOf(WANT.day, SKY.day.el);
export const SUN_SET = dirOf(WANT.sunset, 0.14);
const MOON = dirOf(-0.62 * PI, 0.62);
const MOON_X = MOON.x * 380;
const MOON_Y = MOON.y * 380;
const MOON_Z = MOON.z * 380;
/** stars as tiny quads facing the centre (points crashed the software renderer) */
const starsGeo = (() => {
	const parts: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 700; i++) {
		const a = hash(i * 1.7) * 2 * PI;
		const e = 0.06 + hash(i * 3.3) * 1.4;
		const s = 0.5 + hash(i * 5.1) * 0.9;
		const g = new THREE.PlaneGeometry(s, s);
		const pos = new THREE.Vector3(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420);
		g.lookAt(pos.clone().negate());
		g.translate(pos.x, pos.y, pos.z);
		parts.push(g);
	}
	return mergeGeometries(parts)!;
})();
const moonGeo = (() => {
	const g = new THREE.CircleGeometry(11, 32);
	const pos = new THREE.Vector3(MOON_X, MOON_Y, MOON_Z);
	g.lookAt(pos.clone().negate());
	g.translate(pos.x, pos.y, pos.z);
	return g;
})();
const moonMat = new THREE.MeshBasicMaterial({color: new THREE.Color(2.3, 2.3, 2.1), fog: false, toneMapped: false, side: THREE.DoubleSide});
const starMat = new THREE.MeshBasicMaterial({color: '#ffffff', fog: false, toneMapped: false, side: THREE.DoubleSide});
interface Light {
	sky: 'day' | 'sunset' | null;
	skyI: number;
	bg: string;
	fog: string;
	fogN: number;
	fogF: number;
	sun: THREE.Vector3;
	sunC: string;
	sunI: number;
	hemi: [string, string, number];
	amb: number;
	exp: number;
}
export const LIGHT: Record<Tod, Light> = {
	day: {sky: 'day', skyI: 1, bg: '#a9c6e0', fog: '#c9d9e6', fogN: 70, fogF: 330, sun: SUN_DAY, sunC: '#fff2de', sunI: 2.7, hemi: ['#cfe2ff', '#7d8a55', 1.0], amb: 0.25, exp: 1.0},
	dawn: {sky: 'day', skyI: 0.85, bg: '#b8c8d8', fog: '#d8d8d4', fogN: 50, fogF: 260, sun: dirOf(WANT.day, 0.35), sunC: '#ffe0b8', sunI: 2.2, hemi: ['#d8e2f2', '#7d8a55', 0.9], amb: 0.25, exp: 1.0},
	gold: {sky: 'sunset', skyI: 1, bg: '#e7a46e', fog: '#d9a47e', fogN: 55, fogF: 280, sun: SUN_SET, sunC: '#ffbf78', sunI: 2.6, hemi: ['#ffd2a8', '#6a5a3c', 0.75], amb: 0.2, exp: 1.0},
	pink: {sky: 'sunset', skyI: 0.8, bg: '#c88a86', fog: '#b98886', fogN: 45, fogF: 240, sun: dirOf(WANT.sunset, 0.05), sunC: '#ff9a80', sunI: 1.5, hemi: ['#e6b0b4', '#4a4058', 0.7], amb: 0.2, exp: 1.0},
	dusk: {sky: 'sunset', skyI: 0.36, bg: '#36406e', fog: '#2e3964', fogN: 30, fogF: 190, sun: MOON, sunC: '#9aaef0', sunI: 1.0, hemi: ['#7a8cd4', '#262a44', 0.75], amb: 0.2, exp: 1.0},
	night: {sky: null, skyI: 0, bg: '#0d1638', fog: '#101a3c', fogN: 30, fogF: 160, sun: MOON, sunC: '#b4c6ff', sunI: 1.45, hemi: ['#6276c4', '#1c2234', 0.8], amb: 0.22, exp: 1.2},
	dark: {sky: null, skyI: 0, bg: '#060a1c', fog: '#070c20', fogN: 18, fogF: 110, sun: MOON, sunC: '#98acf0', sunI: 0.7, hemi: ['#3e4e90', '#0e1020', 0.32], amb: 0.07, exp: 1.0},
};
export const isNight = (t: Tod) => t === 'night' || t === 'dark' || t === 'dusk';
const skyAz = (which: 'day' | 'sunset') => (which === 'day' ? SKY.day.az : SKY.sunset.az);
const skyWant = (which: 'day' | 'sunset') => (which === 'day' ? WANT.day : WANT.sunset);
/** sky photo / night sky + sun + hemisphere + fog; focus = middle of the shot (the sun's shadow box follows it) */
export const Env: React.FC<{tod: Tod; focus: V3; area?: number; inside?: boolean}> = ({tod, focus, area = 16}) => {
	const L = LIGHT[tod];
	const {gl, scene} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = L.exp;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = useMemo(() => {
		gl.domElement.addEventListener('webglcontextlost', () => console.error('CONTEXT LOST'));
		return new THREE.Object3D();
	}, [gl]);
	target.position.set(...focus);
	target.updateMatrixWorld();
	if (L.sky) {
		const t = tex(L.sky === 'day' ? 'skyDay' : 'skySunset');
		t.mapping = THREE.EquirectangularReflectionMapping;
		scene.background = t;
		scene.backgroundIntensity = L.skyI;
		// turn the photo so its sun sits where our sun light comes from
		scene.backgroundRotation.set(0, skyAz(L.sky) - skyWant(L.sky), 0);
	} else {
		scene.background = new THREE.Color(L.bg);
	}
	const s = L.sun;
	return (
		<>
			<fog attach="fog" args={[L.fog, L.fogN, L.fogF]} />
			<primitive object={target} />
			<hemisphereLight args={L.hemi} />
			<ambientLight intensity={L.amb} color={isNight(tod) ? '#8ea0e0' : '#ffffff'} />
			<directionalLight
				position={[focus[0] + s.x * 40, focus[1] + s.y * 40, focus[2] + s.z * 40]}
				target={target}
				intensity={L.sunI}
				color={L.sunC}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={110}
				shadow-bias={-0.0004}
				shadow-normalBias={0.03}
				shadow-radius={4}
			/>
			{!L.sky && (
				<>
					<mesh geometry={starsGeo} material={starMat} />
					<mesh geometry={moonGeo} material={moonMat} />
				</>
			)}
		</>
	);
};

// ---------------------------------------------------------------- small helpers
const M = new Map<string, THREE.Material>();
export const mt = (key: string, make: () => THREE.Material) => {
	let m = M.get(key);
	if (!m) {
		m = make();
		M.set(key, m);
	}
	return m;
};
export const col = (c: string, r = 0.8, metal = 0) => mt(`c${c}${r}${metal}`, () => new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: metal}));
export const texM = (name: string, rx: number, ry: number, tint = '#ffffff', r = 0.9) => mt(`t${name}${rx}${ry}${tint}`, () => new THREE.MeshStandardMaterial({map: tex(name, rx, ry), color: tint, roughness: r}));
export const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
	<mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
		<boxGeometry args={s} />
	</mesh>
);
/** a flat ground patch (a few mm up to avoid flicker) */
const Patch: React.FC<{x0: number; x1: number; z0: number; z1: number; m: THREE.Material; y?: number}> = ({x0, x1, z0, z1, m, y = 0.01}) => (
	<mesh position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-PI / 2, 0, 0]} material={m} receiveShadow>
		<planeGeometry args={[x1 - x0, z1 - z0]} />
	</mesh>
);
interface Hole {
	c: number;
	w: number;
	y0: number;
	y1: number;
}
/** a straight wall from a to b (x,z), with rectangular holes (c = distance along the wall) */
export const Wall: React.FC<{a: [number, number]; b: [number, number]; y0: number; y1: number; th?: number; holes?: Hole[]; m: THREE.Material; mIn?: THREE.Material}> = ({a, b, y0, y1, th = 0.18, holes = [], m}) => {
	const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
	const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
	const parts: [number, number, number, number][] = []; // u0 u1 v0 v1 along the wall
	const hs = [...holes].sort((p, q) => p.c - q.c);
	let u = 0;
	for (const h of hs) {
		const h0 = h.c - h.w / 2;
		const h1 = h.c + h.w / 2;
		if (h0 > u) parts.push([u, h0, y0, y1]);
		if (h.y0 > y0) parts.push([h0, h1, y0, h.y0]);
		if (h.y1 < y1) parts.push([h0, h1, h.y1, y1]);
		u = h1;
	}
	if (u < L) parts.push([u, L, y0, y1]);
	return (
		<group position={[a[0], 0, a[1]]} rotation={[0, ang, 0]}>
			{parts.map(([u0, u1, v0, v1], i) => (
				<Box key={i} p={[(u0 + u1) / 2, (v0 + v1) / 2, 0]} s={[u1 - u0, v1 - v0, th]} m={m} />
			))}
		</group>
	);
};
/** a gable triangle (wall end above the knee) at z, from x0..x1, base y0 to the ridge y1, with an optional round hole */
const Gable: React.FC<{z: number; x0: number; x1: number; y0: number; y1: number; m: THREE.Material; hole?: [number, number, number]}> = ({z, x0, x1, y0, y1, m, hole}) => {
	const geo = useMemo(() => {
		const s = new THREE.Shape();
		s.moveTo(x0, y0);
		s.lineTo(x1, y0);
		s.lineTo((x0 + x1) / 2, y1);
		s.lineTo(x0, y0);
		if (hole) {
			const h = new THREE.Path();
			h.absarc(hole[0], hole[1], hole[2], 0, PI * 2, true);
			s.holes.push(h);
		}
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.18, bevelEnabled: false});
		g.translate(0, 0, -0.09);
		// planks run horizontally: map uv in metres
		const uv = g.attributes.uv;
		const pos = g.attributes.position;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2.4, pos.getY(i) / 2.4);
		return g;
	}, [x0, x1, y0, y1, hole?.[0], hole?.[1], hole?.[2]]);
	return <mesh geometry={geo} position={[0, 0, z]} material={m} castShadow receiveShadow />;
};

// ---------------------------------------------------------------- the farmhouse
const H = HOUSE;
/** white painted clapboard (drawn): boards with a shadow line under each */
const clapTex = () =>
	mt('clapTex', () => {
		const c = document.createElement('canvas');
		c.width = 512;
		c.height = 512;
		const g = c.getContext('2d')!;
		for (let i = 0; i < 8; i++) {
			const y = i * 64;
			const gr = g.createLinearGradient(0, y, 0, y + 64);
			gr.addColorStop(0, '#d9d3c6');
			gr.addColorStop(0.12, '#f4f1ea');
			gr.addColorStop(1, '#ebe6dc');
			g.fillStyle = gr;
			g.fillRect(0, y, 512, 64);
			g.fillStyle = 'rgba(90,80,64,0.55)';
			g.fillRect(0, y + 61, 512, 3);
			for (let k = 0; k < 40; k++) {
				g.fillStyle = `rgba(150,140,120,${0.05 + hash(i * 40 + k) * 0.08})`;
				g.fillRect(hash(k * 3 + i) * 512, y + 6 + hash(k * 7 + i) * 50, 30 + hash(k + i * 9) * 90, 1.5);
			}
		}
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		return new THREE.MeshStandardMaterial({map: t, roughness: 0.8});
	}) as THREE.MeshStandardMaterial;
const clapM = (rx: number, ry: number) =>
	mt(`clap${rx}${ry}`, () => {
		const m = clapTex().clone();
		m.map = m.map!.clone();
		m.map.repeat.set(rx, ry);
		m.map.needsUpdate = true;
		return m;
	});
const sidingM = () => clapM(1.2, 1.6);
const innerM = () => texM('wall', 2, 1.2, '#e6d9c2', 0.9);
const floorM = () => texM('floor', 3, 3, '#d8c0a0', 0.75);
const roofM = () => texM('roof', 4, 3, '#a8705a', 0.9);
const trimM = () => col('#f8f6f0', 0.6);
const doorM = () => col('#7a3b2a', 0.6);
/** roof: two sloped slabs from the knee walls to the ridge, overhanging; plus the attic ceiling (inside) */
const Roof: React.FC = () => {
	const half = (H.x1 - H.x0) / 2 + 0.45;
	const rise = H.ridge - H.knee + 0.3;
	const len = Math.hypot(half, rise);
	const ang = Math.atan2(rise, half);
	const depth = H.z1 - H.z0 + 0.9;
	return (
		<group>
			{[-1, 1].map((sd) => (
				<group key={sd} position={[(sd * half) / 2, H.knee - 0.3 + rise / 2 + 0.12, 0]} rotation={[0, 0, -sd * ang]}>
					<Box p={[0, 0, 0]} s={[len, 0.16, depth]} m={roofM()} />
					<Box p={[0, -0.12, 0]} s={[len - 0.2, 0.06, depth - 0.6]} m={texM('planks', 2, 2, '#b89a78')} />
				</group>
			))}
			<Box p={[0, H.ridge + 0.13, 0]} s={[0.3, 0.12, depth]} m={col('#5b3a2c', 0.8)} />
		</group>
	);
};
const Window: React.FC<{p: V3; yaw: number; night: boolean; lit?: boolean; w?: number; h?: number}> = ({p, yaw, night, lit, w = 1.0, h = 1.25}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		{/* frame + cross bars (both sides), glass */}
		{[-1, 1].map((sd) => (
			<group key={sd} position={[0, 0, sd * 0.1]}>
				<Box p={[0, h / 2, 0]} s={[w + 0.14, 0.08, 0.05]} m={trimM()} />
				<Box p={[0, -h / 2, 0]} s={[w + 0.24, 0.1, 0.08]} m={trimM()} />
				<Box p={[-w / 2, 0, 0]} s={[0.08, h, 0.05]} m={trimM()} />
				<Box p={[w / 2, 0, 0]} s={[0.08, h, 0.05]} m={trimM()} />
				<Box p={[0, 0, 0]} s={[0.04, h, 0.03]} m={trimM()} />
				<Box p={[0, 0, 0]} s={[w, 0.04, 0.03]} m={trimM()} />
			</group>
		))}
		<mesh material={mt(`glass${night}${lit}`, () => new THREE.MeshStandardMaterial({color: lit ? '#ffd890' : '#9fb8cc', emissive: lit ? '#ffb860' : '#000000', emissiveIntensity: lit ? 0.9 : 0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: lit ? 0.75 : 0.22, depthWrite: false}))}>
			<planeGeometry args={[w, h]} />
		</mesh>
		{/* shutters outside */}
		{[-1, 1].map((sd) => (
			<Box key={`s${sd}`} p={[sd * (w / 2 + 0.3), 0, 0.14]} s={[0.42, h + 0.1, 0.04]} m={col('#3f5b4a', 0.75)} />
		))}
	</group>
);
/** a muddy handprint drawn on a canvas: palm, four long fingers, a thumb, smudged edges and drips */
let _hpm: THREE.Material | null = null;
const handPrintMat = (): THREE.Material => {
	if (_hpm) return _hpm;
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 320;
	const g = c.getContext('2d')!;
	let seed = 7;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	g.fillStyle = 'rgba(74,50,32,1)';
	g.strokeStyle = 'rgba(74,50,32,1)';
	g.lineCap = 'round';
	// palm
	g.beginPath();
	g.ellipse(128, 210, 62, 70, 0, 0, Math.PI * 2);
	g.fill();
	// fingers (long, a little bent)
	const fingers: [number, number, number, number][] = [[84, 160, 62, 30], [114, 150, 112, 10], [144, 150, 150, 12], [172, 162, 194, 44]];
	fingers.forEach(([x0, y0, x1, y1], i) => {
		g.lineWidth = i === 0 || i === 3 ? 22 : 26;
		g.beginPath();
		g.moveTo(x0, y0);
		g.quadraticCurveTo((x0 + x1) / 2 + (i - 1.5) * 4, (y0 + y1) / 2, x1, y1);
		g.stroke();
	});
	// thumb
	g.lineWidth = 26;
	g.beginPath();
	g.moveTo(80, 230);
	g.quadraticCurveTo(40, 210, 28, 168);
	g.stroke();
	// smudges + drips
	for (let i = 0; i < 40; i++) {
		g.globalAlpha = 0.25 + rnd() * 0.4;
		g.beginPath();
		g.arc(70 + rnd() * 120, 150 + rnd() * 130, 3 + rnd() * 9, 0, Math.PI * 2);
		g.fill();
	}
	g.globalAlpha = 0.8;
	[[110, 278, 34], [150, 276, 22]].forEach(([x, y, l]) => {
		g.lineWidth = 7;
		g.beginPath();
		g.moveTo(x, y);
		g.lineTo(x + 2, y + l);
		g.stroke();
	});
	// lighter dry patches inside the palm
	g.globalCompositeOperation = 'destination-out';
	g.globalAlpha = 0.35;
	for (let i = 0; i < 12; i++) {
		g.beginPath();
		g.arc(100 + rnd() * 60, 185 + rnd() * 60, 4 + rnd() * 8, 0, Math.PI * 2);
		g.fill();
	}
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	_hpm = new THREE.MeshStandardMaterial({map: tx, transparent: true, roughness: 1, depthWrite: false, side: THREE.DoubleSide});
	return _hpm;
};
/** the round attic window (the one IShowSpeed looks in through); prints = muddy handprints on the outside */
export const RoundWindow: React.FC<{night: boolean; prints?: boolean}> = ({night, prints}) => (
	<group position={[ROUND_WIN[0], ROUND_WIN[1], ROUND_WIN[2]]}>
		{[-1, 1].map((sd) => (
			<mesh key={sd} position={[0, 0, sd * 0.1]} material={trimM()}>
				<torusGeometry args={[0.5, 0.06, 8, 40]} />
			</mesh>
		))}
		<Box p={[0, 0, 0]} s={[0.04, 1.0, 0.03]} m={trimM()} />
		<Box p={[0, 0, 0]} s={[1.0, 0.04, 0.03]} m={trimM()} />
		<mesh material={mt(`rglass${night}`, () => new THREE.MeshStandardMaterial({color: '#a8c0d0', roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false}))}>
			<circleGeometry args={[0.5, 40]} />
		</mesh>
		{prints &&
			[[-0.22, 0.05, 0.3], [0.2, 0.12, -0.25], [0.02, -0.25, 0.1]].map(([x, y, r], i) => (
				<group key={i} position={[x, y, -0.03]} rotation={[0, PI, r]}>
					<mesh material={handPrintMat()}>
						<planeGeometry args={[0.34, 0.42]} />
					</mesh>
				</group>
			))}
	</group>
);
export interface HouseOpts {
	night: boolean;
	/** interior lights on */
	lamps?: number;
	prints?: boolean;
	/** extra things inside (props that change with the story) */
	kitchen?: React.ReactNode;
	attic?: React.ReactNode;
	front?: React.ReactNode;
	porch?: React.ReactNode;
	/** door open 0..1 */
	door?: number;
}
export const House: React.FC<HouseOpts> = ({night, lamps = night ? 1 : 0.3, prints, kitchen, attic, front, porch, door = 0}) => {
	const sm = sidingM();
	const im = innerM();
	const winY = 1.75;
	const lit = night && lamps > 0.5;
	return (
		<group>
			{/* foundation + floors */}
			<Box p={[0, H.floor / 2 - 0.02, 0]} s={[H.x1 - H.x0 + 0.3, H.floor, H.z1 - H.z0 + 0.3]} m={col('#8a8178', 0.95)} />
			<Box p={[0, H.floor + 0.01, 0]} s={[H.x1 - H.x0 - 0.1, 0.02, H.z1 - H.z0 - 0.1]} m={floorM()} shadow={false} />
			<Box p={[0, H.ceil + 0.1, 0]} s={[H.x1 - H.x0 - 0.1, 0.2, H.z1 - H.z0 - 0.1]} m={col('#efe7da', 0.9)} />
			<Box p={[0, H.attic - 0.02, 0]} s={[H.x1 - H.x0 - 0.1, 0.02, H.z1 - H.z0 - 0.1]} m={texM('floor', 3, 3, '#b8946c', 0.8)} shadow={false} />
			{/* outer walls: back (field side, kitchen windows), front (porch, door), sides */}
			<Wall a={[H.x1, H.z0]} b={[H.x0, H.z0]} y0={H.floor} y1={H.knee} m={sm} holes={[{c: 2.0, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}, {c: 6.0, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}]} />
			<Wall a={[H.x0, H.z1]} b={[H.x1, H.z1]} y0={H.floor} y1={H.knee} m={sm} holes={[{c: 4.0, w: 1.1, y0: H.floor, y1: H.floor + 2.15}, {c: 1.7, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}, {c: 6.3, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}]} />
			<Wall a={[H.x0, H.z0]} b={[H.x0, H.z1]} y0={H.floor} y1={H.knee} m={sm} holes={[{c: 3.0, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}, {c: 7.5, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}]} />
			<Wall a={[H.x1, H.z1]} b={[H.x1, H.z0]} y0={H.floor} y1={H.knee} m={sm} holes={[{c: 3.0, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}, {c: 7.0, w: 1.0, y0: winY - 0.62, y1: winY + 0.62}]} />
			{/* inner wall between kitchen (north half) and the front room, with a doorway */}
			<Wall a={[H.x0, 0]} b={[H.x1, 0]} y0={H.floor} y1={H.ceil} th={0.12} m={im} holes={[{c: 5.6, w: 1.1, y0: H.floor, y1: H.floor + 2.15}]} />
			{/* gables with the round attic window at the back */}
			<Gable z={H.z0} x0={H.x0} x1={H.x1} y0={H.knee} y1={H.ridge + 0.3} m={clapM(1 / 3.2, 1 / 3.2)} hole={[0, ROUND_WIN[1], 0.5]} />
			<Gable z={H.z1} x0={H.x0} x1={H.x1} y0={H.knee} y1={H.ridge + 0.3} m={clapM(1 / 3.2, 1 / 3.2)} />
			<RoundWindow night={night} prints={prints} />
			<Roof />
			{/* windows (frames, glass, shutters) */}
			{[[2.0], [-2.0]].map(([x], i) => (
				<Window key={`b${i}`} p={[x, winY, H.z0]} yaw={PI} night={night} lit={lit} />
			))}
			{[[-2.3], [2.3]].map(([x], i) => (
				<Window key={`f${i}`} p={[x, winY, H.z1]} yaw={0} night={night} lit={lit} />
			))}
			{[[-2.0], [2.5]].map(([z], i) => (
				<Window key={`w${i}`} p={[H.x0, winY, z]} yaw={-PI / 2} night={night} lit={lit} />
			))}
			{[[2.0], [-2.0]].map(([z], i) => (
				<Window key={`e${i}`} p={[H.x1, winY, z]} yaw={PI / 2} night={night} lit={lit} />
			))}
			{/* front door (hinged on its left) */}
			<group position={[-0.55, H.floor, H.z1]} rotation={[0, -door * 1.3, 0]}>
				<Box p={[0.55, 1.07, 0]} s={[1.08, 2.13, 0.07]} m={doorM()} />
				<mesh position={[0.95, 1.05, 0.06]} material={col('#c9a24a', 0.3, 0.8)}>
					<sphereGeometry args={[0.04, 10, 8]} />
				</mesh>
			</group>
			{/* porch: deck, steps, posts, roof */}
			<Box p={[0, H.floor - 0.05, H.z1 + 1.35]} s={[8.6, 0.12, 2.7]} m={texM('greyPlanks', 3, 1, '#c8b8a0', 0.85)} />
			{[0.12, 0.24].map((y, i) => (
				<Box key={i} p={[0, y - 0.06, H.z1 + 2.95 + i * -0.3 + 0.3]} s={[2.0, 0.12, 0.3]} m={texM('greyPlanks', 1, 1, '#c8b8a0', 0.85)} />
			))}
			{[-4.1, -1.3, 1.3, 4.1].map((x, i) => (
				<Box key={i} p={[x, H.floor + 1.3, H.z1 + 2.55]} s={[0.14, 2.6, 0.14]} m={trimM()} />
			))}
			<Box p={[0, H.floor + 2.66, H.z1 + 1.4]} s={[8.8, 0.12, 3.0]} m={roofM()} r={[0.12, 0, 0]} />
			{[-1, 1].map((sd) => (
				<Box key={sd} p={[sd * 2.9, H.floor + 0.55, H.z1 + 2.55]} s={[2.6, 0.06, 0.06]} m={trimM()} />
			))}
			{porch}
			{/* chimney */}
			<Box p={[2.4, H.ridge - 0.2, -2.4]} s={[0.7, 2.6, 0.7]} m={col('#8a4a3a', 0.95)} />
			{/* ---- inside: kitchen (north half) */}
			<group>
				<G id="hi_Kitchen_Fridge" p={[-3.35, H.floor, -4.3]} yaw={0} />
				<G id="hi_Kitchen_Oven" p={[-2.3, H.floor, -4.45]} yaw={0} />
				<G id="hi_Kitchen_Sink" p={[-1.3, H.floor, -4.45]} yaw={0} />
				<G id="hi_Kitchen_2Drawers" p={[-0.3, H.floor, -4.45]} yaw={0} />
				<G id="hi_Kitchen_Cabinet1" p={[3.4, H.floor, -1.6]} yaw={-PI / 2} />
				<G id="hi_Kitchen_2Drawers" p={[3.4, H.floor, -2.6]} yaw={-PI / 2} />
				<G id="dining_table" p={[0.8, H.floor, -2.3]} yaw={0} />
				<G id="dining_chair_02" p={[0.15, H.floor, -1.6]} yaw={PI} />
				<G id="dining_chair_02" p={[1.45, H.floor, -1.6]} yaw={PI} />
				<G id="dining_chair_02" p={[0.15, H.floor, -3.0]} yaw={0} />
				<G id="dining_chair_02" p={[1.45, H.floor, -3.0]} yaw={0} />
				<G id="wallphone" p={[-3.86, H.floor + 1.35, -1.4]} yaw={PI / 2} />
				<G id="vintage_oil_lamp" p={[1.0, H.floor + 0.76, -2.3]} />
				<G id="hi_Light_Ceiling1" p={[0.8, H.ceil - 0.5, -2.3]} />
				{lamps > 0.01 && <pointLight position={[0.8, H.ceil - 0.6, -2.3]} color="#ffd9a8" intensity={5 * lamps} distance={9} decay={1.5} castShadow={false} />}
				{kitchen}
			</group>
			{/* ---- inside: front room (TV, couch, fireplace) */}
			<group>
				<G id="hi_Couch_Medium1" p={[0.2, H.floor, 3.8]} yaw={PI} />
				<G id="hi_Drawer_1" p={[0.2, H.floor, 0.55]} yaw={0} />
				<G id="Television_01" p={[0.2, H.floor + 0.8, 0.6]} yaw={0} />
				<G id="hi_Fireplace" p={[-3.55, H.floor, 2.4]} yaw={PI / 2} />
				<G id="hi_Carpet_1" p={[0.2, H.floor + 0.01, 2.3]} yaw={PI / 2} />
				<G id="hi_Light_Floor1" p={[2.9, H.floor, 4.2]} />
				<G id="hanging_picture_frame_02" p={[-1.8, H.floor + 1.5, 0.08]} />
				{lamps > 0.01 && <pointLight position={[2.9, H.floor + 1.6, 4.0]} color="#ffd9a8" intensity={3 * lamps} distance={7} decay={1.5} />}
				{front}
			</group>
			{/* ---- inside: the attic (Leo's room) */}
			<group>
				<G id="hi_Bed_Single" p={[-2.4, H.attic, -3.0]} yaw={PI / 2} />
				<G id="hi_NightStand_1" p={[-3.2, H.attic, -4.3]} />
				<G id="old_bed_frame" p={[2.3, H.attic, 2.2]} yaw={-PI / 2} />
				<G id="wooden_crate_01" p={[3.0, H.attic, -1.0]} yaw={0.3} />
				<G id="wooden_crate_01" p={[3.1, H.attic + 0.5, -0.9]} yaw={-0.2} />
				<G id="Barrel_01" p={[3.2, H.attic, 4.2]} />
				<G id="hi_Carpet_Round" p={[-0.6, H.attic + 0.01, -2.2]} />
				<G id="Lantern_01" p={[-3.2, H.attic + 0.6, -4.3]} />
				{lamps > 0.01 && <pointLight position={[-1, H.ridge - 1.2, -1]} color="#ffd9a8" intensity={2.2 * lamps} distance={7} decay={1.6} />}
				{attic}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- yard things
/** a simple white hen (spheres): p, yaw, peck 0..1 */
export const Hen: React.FC<{p: V3; yaw?: number; peck?: number; tumble?: number}> = ({p, yaw = 0, peck = 0, tumble = 0}) => (
	<group position={p} rotation={[tumble, yaw, tumble * 0.6]}>
		<mesh position={[0, 0.22, 0]} scale={[0.16, 0.15, 0.22]} material={col('#f4f1ea', 0.9)} castShadow>
			<sphereGeometry args={[1, 12, 10]} />
		</mesh>
		<mesh position={[0, 0.25, -0.2]} rotation={[-0.6, 0, 0]} scale={[0.06, 0.12, 0.1]} material={col('#f4f1ea', 0.9)}>
			<sphereGeometry args={[1, 8, 6]} />
		</mesh>
		<group position={[0, 0.36, 0.17]} rotation={[peck * 0.9, 0, 0]}>
			<mesh scale={0.075} material={col('#f4f1ea', 0.9)} castShadow>
				<sphereGeometry args={[1, 10, 8]} />
			</mesh>
			<mesh position={[0, 0.07, 0]} scale={[0.02, 0.05, 0.05]} material={col('#d0281e', 0.7)}>
				<sphereGeometry args={[1, 6, 6]} />
			</mesh>
			<mesh position={[0, -0.01, 0.08]} rotation={[PI / 2, 0, 0]} material={col('#f0b030', 0.6)}>
				<coneGeometry args={[0.02, 0.05, 6]} />
			</mesh>
			{[-1, 1].map((sd) => (
				<mesh key={sd} position={[sd * 0.04, 0.02, 0.05]} material={col('#111111', 0.3)}>
					<sphereGeometry args={[0.012, 6, 6]} />
				</mesh>
			))}
		</group>
		{[-1, 1].map((sd) => (
			<mesh key={sd} position={[sd * 0.05, 0.05, 0]} material={col('#f0b030', 0.6)}>
				<cylinderGeometry args={[0.01, 0.01, 0.12, 4]} />
			</mesh>
		))}
	</group>
);
const HENS: [number, number][] = [[7.2, -6.4], [8.4, -5.6], [10.6, -6.1], [6.6, -7.5], [11.2, -7.2], [9.6, -5.3]];
export const Hens: React.FC<{t: number; blown?: number}> = ({t, blown = 0}) => (
	<>
		{HENS.map(([x, z], i) => {
			const w = Math.max(0, blown - i * 0.05);
			return <Hen key={i} p={[x + w * 9, w * Math.abs(Math.sin(t * 6 + i)) * 0.8, z + w * 4]} yaw={i * 1.3 + Math.sin(t * 0.7 + i) * 0.8} peck={Math.max(0, Math.sin(t * 3 + i * 2))} tumble={w * t * 4} />;
		})}
	</>
);
/** the outhouse ("the toilet at the bottom of the garden") */
const Outhouse: React.FC = () => (
	<group position={OUTHOUSE} rotation={[0, -PI / 2, 0]}>
		<Box p={[0, 1.15, 0]} s={[1.3, 2.3, 1.3]} m={texM('planks', 1, 1, '#9a7a58')} />
		<Box p={[0, 2.38, 0.1]} s={[1.6, 0.12, 1.7]} m={texM('planks', 1, 1, '#6a5038')} r={[0.15, 0, 0]} />
		<Box p={[0, 1.05, 0.66]} s={[0.8, 1.9, 0.04]} m={col('#7d5a3a', 0.85)} />
		<mesh position={[0, 1.75, 0.69]} material={col('#2a1a10', 1)}>
			<circleGeometry args={[0.1, 3]} />
		</mesh>
	</group>
);
/** the fence line between the yard and the field, with the gate in the middle (gate 0..1 open) */
const FenceLine: React.FC<{gate?: number}> = ({gate = 0}) => {
	const segs: React.ReactNode[] = [];
	for (let x = -36; x < 36; x += 3) {
		if (x + 3 > -1.6 && x < 1.6) continue;
		segs.push(<G key={x} id="fb_Fence" p={[x + 1.5, 0, FENCE_Z]} />);
	}
	return (
		<>
			{segs}
			<group position={[-1.6, 0, FENCE_Z]} rotation={[0, gate * 1.4, 0]}>
				<G id="fb_Fence2" p={[1.6, 0, 0]} s={1.07} />
			</group>
		</>
	);
};
/** fence round the cow paddock */
const Paddock: React.FC<{t: number}> = ({t}) => (
	<>
		{[0, 3, 6, 9].map((dx) => (
			<React.Fragment key={dx}>
				<G id="fb_Fence" p={[18.5 + dx, 0, 3]} />
				<G id="fb_Fence" p={[18.5 + dx, 0, 15]} />
			</React.Fragment>
		))}
		{[0, 3, 6, 9].map((dz) => (
			<React.Fragment key={dz}>
				<G id="fb_Fence" p={[17, 0, 4.5 + dz]} yaw={PI / 2} />
				<G id="fb_Fence" p={[29, 0, 4.5 + dz]} yaw={PI / 2} />
			</React.Fragment>
		))}
		<G id="an_Cow" p={[21, 0, 8]} yaw={0.6 + Math.sin(t * 0.2) * 0.1} />
		<G id="an_Cow" p={[25.5, 0, 11]} yaw={-2.2} />
		<G id="an_Cow" p={[23.5, 0, 6]} yaw={2.6} />
		<G id="an_Horse" p={[26.5, 0, 6.5]} yaw={-0.8} />
		<G id="an_Sheep" p={[19.5, 0, 12.5]} yaw={1.2} />
	</>
);

// ---------------------------------------------------------------- washing line
export type Cloth = 'shirt' | 'socks' | 'pants' | 'towel' | 'ronaldo' | 'vest' | 'vest7' | 'vestR' | 'sheet' | 'messi';
const clothTex = (kind: Cloth) =>
	mt(`cloth_${kind}`, () => {
		const c = document.createElement('canvas');
		c.width = 256;
		c.height = 256;
		const g = c.getContext('2d')!;
		const tee = () => {
			g.beginPath();
			g.moveTo(70, 14);
			g.lineTo(0, 60);
			g.lineTo(28, 110);
			g.lineTo(58, 92);
			g.lineTo(58, 250);
			g.lineTo(198, 250);
			g.lineTo(198, 92);
			g.lineTo(228, 110);
			g.lineTo(256, 60);
			g.lineTo(186, 14);
			g.quadraticCurveTo(128, 50, 70, 14);
			g.closePath();
		};
		const vest = () => {
			g.beginPath();
			g.moveTo(80, 10);
			g.lineTo(60, 80);
			g.lineTo(60, 250);
			g.lineTo(196, 250);
			g.lineTo(196, 80);
			g.lineTo(176, 10);
			g.lineTo(158, 10);
			g.quadraticCurveTo(128, 70, 98, 10);
			g.closePath();
		};
		if (kind === 'shirt') {
			tee();
			g.fillStyle = '#4a6fa8';
			g.fill();
			g.save();
			g.clip();
			g.fillStyle = 'rgba(230,232,240,0.55)';
			for (let i = 0; i < 256; i += 26) {
				g.fillRect(i, 0, 10, 256);
				g.fillRect(0, i, 256, 10);
			}
			g.restore();
		} else if (kind === 'ronaldo' || kind === 'messi') {
			tee();
			g.fillStyle = '#f6f6f2';
			g.fill();
			g.save();
			g.clip();
			if (kind === 'messi') {
				g.fillStyle = '#7cc0ea';
				for (let x = 58; x < 200; x += 36) g.fillRect(x, 0, 18, 256);
			}
			g.fillStyle = '#d8b04a';
			g.fillRect(58, 240, 140, 10);
			g.restore();
			g.fillStyle = '#1b1b22';
			g.font = 'bold 26px sans-serif';
			g.textAlign = 'center';
			g.fillText(kind === 'messi' ? 'MESSI' : 'RONALDO', 128, 80);
			g.font = 'bold 120px sans-serif';
			g.fillText(kind === 'messi' ? '10' : '7', 128, 200);
		} else if (kind === 'vest' || kind === 'vest7' || kind === 'vestR') {
			vest();
			g.fillStyle = '#f2f0ea';
			g.fill();
			g.strokeStyle = '#1c1c28';
			g.lineCap = 'round';
			g.lineWidth = 10;
			if (kind !== 'vest') {
				g.beginPath();
				g.moveTo(90, 110);
				g.lineTo(168, 106);
				g.lineTo(120, 220);
				g.stroke();
			}
			if (kind === 'vestR') {
				g.fillStyle = '#1c1c28';
				g.font = 'bold 22px "Comic Sans MS", sans-serif';
				g.textAlign = 'center';
				g.fillText('RONALDO', 128, 88);
			}
		} else if (kind === 'pants') {
			g.fillStyle = '#e8e2f0';
			g.beginPath();
			g.moveTo(10, 20);
			g.lineTo(246, 20);
			g.lineTo(240, 180);
			g.lineTo(150, 200);
			g.lineTo(128, 120);
			g.lineTo(106, 200);
			g.lineTo(16, 180);
			g.closePath();
			g.fill();
			g.fillStyle = '#d65a7a';
			for (let i = 0; i < 18; i++) {
				g.beginPath();
				g.arc(20 + ((i * 53) % 220), 40 + ((i * 37) % 130), 8, 0, PI * 2);
				g.fill();
			}
		} else if (kind === 'socks') {
			g.fillStyle = '#d63a2a';
			g.fillRect(40, 10, 60, 160);
			g.fillRect(40, 150, 100, 50);
			g.fillRect(150, 10, 60, 160);
			g.fillRect(150, 150, 100, 50);
		} else if (kind === 'towel') {
			g.fillStyle = '#e8c23a';
			g.fillRect(20, 0, 216, 240);
			g.fillStyle = '#ffffff';
			g.fillRect(20, 200, 216, 14);
		} else {
			g.fillStyle = '#f2f2f6';
			g.fillRect(0, 0, 256, 256);
		}
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: 0.4, side: THREE.FrontSide, roughness: 0.95});
	});
export interface LineItem {
	kind: Cloth;
	/** position along the line 0..1 */
	u: number;
	/** blown off and gone */
	gone?: boolean;
}
const SIZE: Record<Cloth, number> = {shirt: 0.8, socks: 0.45, pants: 0.75, towel: 0.75, ronaldo: 0.82, vest: 0.75, vest7: 0.75, vestR: 0.75, sheet: 1.3, messi: 0.82};
/** washing line: two T posts, a rope, pegged clothes flapping in the wind (wind 0..1) */
export const Washing: React.FC<{t: number; items: LineItem[]; wind?: number; flip?: boolean}> = ({t, items, wind = 0.3}) => {
	const L = LINE;
	const len = L.x1 - L.x0;
	return (
		<group>
			{[L.x0, L.x1].map((x, i) => (
				<group key={i} position={[x, 0, L.z]}>
					<Box p={[0, L.h / 2 + 0.1, 0]} s={[0.1, L.h + 0.2, 0.1]} m={col('#6e5232', 0.9)} />
					<Box p={[0, L.h + 0.1, 0]} s={[0.1, 0.08, 0.8]} m={col('#6e5232', 0.9)} />
				</group>
			))}
			<mesh position={[(L.x0 + L.x1) / 2, L.h + 0.05, L.z]} rotation={[0, 0, PI / 2]} material={col('#e8e4da', 0.8)}>
				<cylinderGeometry args={[0.008, 0.008, len, 4]} />
			</mesh>
			{items
				.filter((it) => !it.gone)
				.map((it, i) => {
					const s = SIZE[it.kind];
					const x = L.x0 + it.u * len;
					const sag = Math.sin(it.u * PI) * 0.12;
					const flap = Math.sin(t * (2.5 + wind * 6) + i * 1.7) * (0.12 + wind * 0.9) + wind * 0.4;
					const twist = Math.sin(t * 1.7 + i) * (0.05 + wind * 0.25);
					return (
						<group key={i} position={[x, L.h + 0.05 - sag, L.z]} rotation={[flap, twist + (it.kind === 'ronaldo' ? PI : 0), 0]}>
							<ClothSheet kind={it.kind} s={s} />
							{[-0.3, 0.3].map((px) => (
								<Box key={px} p={[px * s, 0, 0]} s={[0.025, 0.07, 0.02]} m={col('#c9a678', 0.8)} shadow={false} />
							))}
						</group>
					);
				})}
		</group>
	);
};
export const LINE_X = (u: number) => LINE.x0 + u * (LINE.x1 - LINE.x0);
/** one piece of washing as a flat sheet (metres), hanging down from its top edge: held in a hand, a photo, ... */
export const ClothSheet: React.FC<{kind: Cloth; s?: number}> = ({kind, s = SIZE[kind]}) =>
	kind === 'ronaldo' || kind === 'messi' || kind === 'shirt' ? (
		<RealShirt kind={kind} s={s} />
	) : (
		<group position={[0, -s / 2, 0]}>
			{/* two one-sided sheets back to back: the print reads the right way round from both sides */}
			<mesh material={clothTex(kind)} geometry={wavyPlane(s)} castShadow />
			<mesh material={clothBack(kind)} geometry={wavyPlane(s)} />
		</group>
	);
/** the back face of a cloth sheet: the same picture mirrored, so text reads right from behind too */
const BACKS = new Map<Cloth, THREE.Material>();
const clothBack = (kind: Cloth) => {
	let m = BACKS.get(kind);
	if (!m) {
		const f = clothTex(kind) as THREE.MeshStandardMaterial;
		const t = f.map!.clone();
		t.wrapS = THREE.RepeatWrapping;
		t.repeat.x = -1;
		t.offset.x = 1;
		t.needsUpdate = true;
		m = f.clone();
		(m as THREE.MeshStandardMaterial).map = t;
		m.side = THREE.BackSide;
		BACKS.set(kind, m);
	}
	return m;
};
/** a cloth sheet that is not perfectly flat: soft folds */
const WAVY = new Map<number, THREE.BufferGeometry>();
const wavyPlane = (s: number) => {
	let g = WAVY.get(s);
	if (g) return g;
	g = new THREE.PlaneGeometry(s, s, 12, 12);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i) / s, y = p.getY(i) / s;
		p.setZ(i, (Math.sin(x * 11 + y * 2) * 0.018 + Math.sin(x * 5.3) * 0.02) * s * (0.6 + (0.5 - y) * 0.8));
	}
	g.computeVertexNormals();
	WAVY.set(s, g);
	return g;
};

// ---------------------------------------------------------------- maze + corn
let MAZE_MASK: {w: number; h: number; d: Uint8ClampedArray} | null = null;
/** the maze paths: outlines of the letters G T A 6 (10 px per metre), plus the entrance, the cross path and the middle */
export const mazeMask = () => {
	if (MAZE_MASK) return MAZE_MASK;
	const W = 600;
	const c = document.createElement('canvas');
	c.width = W;
	c.height = W;
	const g = c.getContext('2d')!;
	g.fillStyle = '#000';
	g.fillRect(0, 0, W, W);
	g.strokeStyle = '#fff';
	g.lineJoin = 'round';
	g.lineCap = 'round';
	g.lineWidth = 24;
	g.font = 'bold 230px "DejaVu Sans", Arial, sans-serif';
	g.textBaseline = 'middle';
	g.textAlign = 'center';
	g.strokeText('G', 92, 300);
	g.strokeText('T', 232, 300);
	g.strokeText('A', 372, 300);
	g.strokeText('6', 512, 300);
	g.beginPath();
	// entrance from the field (south edge, x = 0 m) up to the letters
	g.moveTo(300, 600);
	g.lineTo(300, 418);
	// the cross path through the middle of the letters
	g.moveTo(20, 300);
	g.lineTo(150, 300);
	g.moveTo(232, 300);
	g.lineTo(440, 300);
	// an outer ring path along the edges
	g.moveTo(16, 470);
	g.lineTo(584, 470);
	g.moveTo(16, 130);
	g.lineTo(584, 130);
	g.moveTo(16, 130);
	g.lineTo(16, 470);
	g.moveTo(584, 130);
	g.lineTo(584, 470);
	// spurs (dead ends) inside the 6
	g.moveTo(512, 300);
	g.lineTo(470, 250);
	g.moveTo(512, 330);
	g.lineTo(550, 360);
	g.stroke();
	// the clearing in the very middle (where the drone drops the box)
	g.fillStyle = '#fff';
	g.beginPath();
	g.arc(300, 300, 34, 0, PI * 2);
	g.fill();
	MAZE_MASK = {w: W, h: W, d: g.getImageData(0, 0, W, W).data};
	return MAZE_MASK;
};
/** true where (x,z) is a maze path */
export const isPath = (x: number, z: number) => {
	const m = mazeMask();
	const px = Math.round((x - MAZE.x0) * 10);
	const pz = Math.round((z - MAZE.z0) * 10);
	if (px < 0 || pz < 0 || px >= m.w || pz >= m.h) return false;
	return m.d[(pz * m.w + px) * 4] > 100;
};
let PLANTS: Plant[] | null = null;
/** flattened spots inside the maze corn (where Leo hides under the corn in the chase) */
export const CORN_CLEAR: [number, number, number][] = [[-6.85, -61.0, 1.05]];
/** every corn plant on the farm: the maze, the corn round the scarecrow field, and the big fields at the sides */
export const allCorn = () => {
	if (PLANTS) return PLANTS;
	const out: Plant[] = [];
	out.push(...plantGrid(MAZE.x0, MAZE.x1, MAZE.z0, MAZE.z1, 0.85, (x, z) => !isPath(x, z) && !CORN_CLEAR.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r), 3));
	// corn either side of the scarecrow field (the field itself is open stubble)
	out.push(...plantGrid(-40, -15.5, -32.5, -13, 0.9, () => true, 5));
	out.push(...plantGrid(15.5, TRACK_X - 3, -32.5, -13, 0.9, () => true, 7));
	// big fields beyond (mostly seen far away)
	out.push(...plantGrid(-75, -32, -110, -34, 1.1, () => true, 9));
	out.push(...plantGrid(TRACK_X + 3, 80, -110, -14, 1.1, () => true, 11));
	out.push(...plantGrid(-30, 30, -125, -97, 1.1, () => true, 13));
	PLANTS = out;
	return out;
};

// ---------------------------------------------------------------- scenery: hills, trees, roads
const hillGeo = (() => {
	const g = new THREE.CylinderGeometry(330, 330, 1, 96, 6, true);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i);
		const z = p.getZ(i);
		const y = p.getY(i);
		const a = Math.atan2(z, x);
		const hgt = 14 + Math.sin(a * 3) * 9 + Math.sin(a * 7 + 1) * 5 + Math.sin(a * 13 + 2) * 2.5;
		const k = y + 0.5;
		const r = 330 - k * 60;
		p.setXYZ(i, Math.cos(a) * r, -2 + k * hgt, Math.sin(a) * r);
	}
	g.computeVertexNormals();
	return g;
})();
const Hills: React.FC<{night: boolean}> = ({night}) => (
	<mesh geometry={hillGeo} material={mt(`hills${night}`, () => new THREE.MeshStandardMaterial({map: tex('grass', 60, 2), color: night ? '#3a4a3a' : '#a9bf86', emissive: night ? '#000000' : '#4f6338', roughness: 1, side: THREE.DoubleSide, fog: night}))} receiveShadow />
);
const trunkM = () => col('#5a4130', 0.95);
const leafM = (i: number) => mt(`leaf${i % 3}`, () => new THREE.MeshStandardMaterial({color: ['#4f7a34', '#5d8a3a', '#466e2e'][i % 3], roughness: 0.95, flatShading: true}));
const blobGeo = new THREE.IcosahedronGeometry(1, 1);
/** a summer tree: trunk + three leafy blobs */
export const Tree: React.FC<{p: V3; s?: number; i?: number; shadow?: boolean}> = ({p, s = 1, i = 0, shadow = true}) => (
	<group position={p} scale={s} rotation={[0, i, 0]}>
		<mesh position={[0, 1.6, 0]} material={trunkM()} castShadow={shadow}>
			<cylinderGeometry args={[0.18, 0.3, 3.2, 7]} />
		</mesh>
		{[[0, 4.2, 0, 2.0], [0.9, 3.5, 0.4, 1.4], [-0.8, 3.6, -0.3, 1.5]].map(([x, y, z, r], k) => (
			<mesh key={k} geometry={blobGeo} position={[x, y, z]} scale={[r, r * 0.85, r]} material={leafM(i + k)} castShadow={shadow} />
		))}
	</group>
);
const PINES: [number, number, number][] = (() => {
	const o: [number, number, number][] = [];
	for (let i = 0; i < 46; i++) {
		const a = hash(i * 4.1) * PI * 2;
		const r = 140 + hash(i * 2.3) * 60;
		o.push([Math.cos(a) * r, Math.sin(a) * r, 0.9 + hash(i) * 0.7]);
	}
	// a little row behind the barn and along the road
	for (let i = 0; i < 9; i++) o.push([-40 + i * 4.2, -4 + hash(i * 9) * 3, 0.8 + hash(i * 3) * 0.4]);
	for (let i = 0; i < 8; i++) o.push([40 + i * 7, ROAD_Z + 8 + hash(i * 7) * 4, 0.8 + hash(i * 5) * 0.4]);
	return o;
})();

// ---------------------------------------------------------------- the farm
export interface FarmOpts {
	t: number;
	tod: Tod;
	focus: V3;
	/** shadow box half size */
	area?: number;
	house?: Omit<HouseOpts, 'night'>;
	washing?: LineItem[];
	wind?: number;
	gate?: number;
	hens?: number;
	/** corn shaking around a point */
	rustle?: {x: number; z: number; r: number; a: number};
	/** tractor at home (default) or not */
	tractor?: boolean;
	children?: React.ReactNode;
}
export const Farm: React.FC<FarmOpts> = ({t, tod, focus, area, house, washing, wind = 0.25, gate = 0, hens = 0, rustle, tractor = true, children}) => {
	const night = isNight(tod);
	const corn = useMemo(() => allCorn(), []);
	void CAM;
	return (
		<>
			<Env tod={tod} focus={focus} area={area} />
			{/* ground: grass everywhere, mud yard, stubble field, dirt maze floor, gravel road + track */}
			<mesh rotation={[-PI / 2, 0, 0]} material={texM('grass', 160, 160, night ? '#8a9a8a' : '#c8d8a8', 1)} receiveShadow>
				<planeGeometry args={[800, 800]} />
			</mesh>
			<Patch x0={-14} x1={13} z0={-11.5} z1={12} m={texM('ground', 7, 6, '#d8cbb0', 1)} y={0.008} />
			<Patch x0={-15.5} x1={15.5} z0={-33.5} z1={-12.5} m={texM('ground', 8, 6, '#d6bf80', 1)} y={0.008} />
			<Patch x0={MAZE.x0} x1={MAZE.x1} z0={MAZE.z0} z1={MAZE.z1} m={texM('ground', 14, 14, '#c8b896', 1)} y={0.008} />
			<Patch x0={-400} x1={400} z0={ROAD_Z - 3} z1={ROAD_Z + 3} m={texM('mud', 160, 1.2, '#a09080', 1)} y={0.012} />
			<Patch x0={TRACK_X - 2.2} x1={TRACK_X + 2.2} z0={-130} z1={ROAD_Z - 2.9} m={texM('mud', 1, 36, '#a89880', 1)} y={0.011} />
			<Patch x0={-1.6} x1={1.6} z0={7.5} z1={ROAD_Z - 3} m={texM('mud', 1, 4, '#a09080', 1)} y={0.011} />
			<Patch x0={14.8} x1={TRACK_X} z0={3} z1={6.2} m={texM('mud', 5, 1, '#a09080', 1)} y={0.011} />
			<Hills night={night} />
			{PINES.map(([x, z, s], i) => (
				<Tree key={i} p={[x, 0, z]} i={i} s={1.4 * s} shadow={Math.hypot(x - focus[0], z - focus[2]) < 40} />
			))}
			<House night={night} {...house} />
			<G id="fb_BigBarn" p={BARN} yaw={PI / 2} />
			<G id="fb_Silo" p={SILO} />
			<G id="fb_Silo" p={[SILO[0] - 4.2, 0, SILO[2] + 1]} s={0.85} />
			<G id="fb_TowerWindmill" p={[26, 0, -4]} yaw={-0.6} />
			<G id="fb_WaterTower" p={[-30, 0, -6]} />
			<G id="fb_ChickenCoop" p={COOP} yaw={PI} s={1.4} />
			<G id="fb_Well" p={[-8.5, 0, 9]} />
			<Outhouse />
			<Paddock t={t} />
			<FenceLine gate={gate} />
			<Hens t={t} blown={hens} />
			<G id="wooden_barrels_01" p={[-15.5, 0, 3]} yaw={0.4} />
			<G id="wooden_ladder" p={[-16.8, 0, -3.5]} yaw={PI / 2} tilt={[0, -0.25]} />
			<G id="wooden_bucket_01" p={[-8.0, 0, 8.0]} />
			<G id="Pumpkin_4" p={[5.5, 0, 9.5]} />
			<G id="Pumpkin_4" p={[6.4, 0, 10.2]} yaw={1} s={0.8} />
			<G id="tree_stump_01" p={[-11.5, 0, 6]} />
			{tractor && <G id="tractor" p={TRACTOR_HOME} yaw={PI} />}
			{washing && <Washing t={t} items={washing} wind={wind} />}
			{/* mailbox at the road */}
			<G id="pt_TrafficSign1" p={[3.2, 0, ROAD_Z - 3.4]} yaw={PI} s={0.7} />
			<Corn plants={corn} t={t} sway={0.025 + wind * 0.05} rustle={rustle} />
			{children}
		</>
	);
};
