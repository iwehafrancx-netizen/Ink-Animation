/**
 * Tobi's bedroom for "Say Cheese" (remake), all real Poly Haven CC0 models except the people:
 * bed (GothicBed_01), desk (metal_office_desk) + laptop (classic_laptop, screen faces the desk chair), chair, bookshelf
 * (wooden_bookshelf_worn) filled with real book sets, a real security camera hidden between the books (red light), nightstand,
 * plant, clock. Soft things (sleeping bag, the torn blanket) are cloth meshes with folds.
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {B, std} from '../town1/Sets';
import {Room, tm, wallpaper} from '../numbers/Winter';
import {G} from '../scarecrow/Glb';
import {BED} from './Sets';

const PI = Math.PI;
export const T_BED: V3 = [-1.7, 0, -2.0];
export const T_DESK: V3 = [2.75, 0, 1.2];
export const T_CHAIR: V3 = [2.75, 0, 1.95];
export const T_LAPTOP: V3 = [2.75, 0.76, 1.15];
export const T_SHELF: V3 = [-BED.w / 2 + 0.3, 0, 0.6];
export const T_CAM: V3 = [-BED.w / 2 + 0.36, 1.27, 0.75];
export const T_BAG: V3 = [0.4, 0, 1.0];

// ---- the laptop screen: hallway CCTV grid, the night footage file, "deleted"
const screenTex = (mode: 'cctv' | 'file' | 'deleted', t: number) => {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 320;
	const g = c.getContext('2d')!;
	g.fillStyle = '#0c0f14';
	g.fillRect(0, 0, 512, 320);
	if (mode === 'cctv') {
		for (let i = 0; i < 4; i++) {
			const x = (i % 2) * 256 + 6;
			const y = Math.floor(i / 2) * 160 + 6;
			const gr = g.createLinearGradient(0, y, 0, y + 148);
			gr.addColorStop(0, '#5a6470');
			gr.addColorStop(1, '#2a2e34');
			g.fillStyle = gr;
			g.fillRect(x, y, 244, 148);
			// a hallway: floor, lockers, a kid walking
			g.fillStyle = '#3a4048';
			g.beginPath();
			g.moveTo(x, y + 148);
			g.lineTo(x + 90, y + 70);
			g.lineTo(x + 154, y + 70);
			g.lineTo(x + 244, y + 148);
			g.fill();
			g.fillStyle = ['#3a5a9a', '#9a3a3a', '#3a8a5a', '#8a7a3a'][i];
			g.fillRect(x + 6, y + 40, 60, 80);
			const kx = x + 120 + Math.sin(t * 0.8 + i * 2) * 40;
			g.fillStyle = '#c8a880';
			g.fillRect(kx - 6, y + 74, 12, 12);
			g.fillStyle = ['#c83a3a', '#e8c23a', '#3a6ac8', '#ffffff'][i];
			g.fillRect(kx - 8, y + 86, 16, 22);
			g.fillStyle = '#ff3030';
			g.fillText('● REC', x + 8, y + 14);
			g.fillStyle = '#ffffff';
			g.font = '12px monospace';
			g.fillText(`CAM ${String(i + 1).padStart(2, '0')}  ${['HALL A', 'HALL B', 'GYM', 'CLASS 5B'][i]}`, x + 60, y + 14);
		}
	} else if (mode === 'file') {
		g.fillStyle = '#123a18';
		g.fillRect(8, 8, 496, 250);
		g.fillStyle = '#7aff8a';
		g.font = 'bold 22px monospace';
		g.fillText('CAM 13  TOBI_ROOM', 20, 40);
		g.fillText('FRI 03:00:00', 20, 70);
		g.beginPath();
		g.moveTo(236, 110);
		g.lineTo(236, 190);
		g.lineTo(296, 150);
		g.fill();
		g.fillStyle = '#ffffff';
		g.fillRect(8, 272, 496, 6);
		g.fillStyle = '#ff3030';
		g.fillRect(8, 272, 120, 6);
	} else {
		g.fillStyle = '#ffffff';
		g.font = 'bold 40px sans-serif';
		g.textAlign = 'center';
		g.fillText('File deleted.', 256, 170);
	}
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	return tx;
};
const SCREENS = new Map<string, THREE.Material>();
const screenMat = (mode: 'cctv' | 'file' | 'deleted', t: number) => {
	const key = mode === 'cctv' ? `cctv${Math.floor(t * 6)}` : mode;
	let m = SCREENS.get(key);
	if (!m) {
		if (SCREENS.size > 200) SCREENS.clear();
		m = new THREE.MeshBasicMaterial({map: screenTex(mode, t), toneMapped: false});
		SCREENS.set(key, m);
	}
	return m;
};
/** the real laptop + its glowing screen (screen faces +z at yaw 0, towards whoever sits at the desk) */
export const RealLaptop: React.FC<{p: V3; yaw?: number; mode: 'cctv' | 'file' | 'deleted'; t: number}> = ({p, yaw = 0, mode, t}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<G id="classic_laptop" p={[0, 0, 0]} yaw={0} s={1.5} />
		<mesh position={[0, LAP.y, LAP.z]} rotation={[LAP.tilt, 0, 0]} material={screenMat(mode, t)}>
			<planeGeometry args={[LAP.w, LAP.h]} />
		</mesh>
		<pointLight position={[0, 0.3, 0.35]} color="#bcd4ff" intensity={0.8} distance={2.2} />
	</group>
);
export const LAP = {y: 0.285, z: -0.105, tilt: -0.16, w: 0.33, h: 0.24};

// ---- soft cloth: a plane with folds
const clothGeo = (w: number, h: number, seed: number, torn: boolean) => {
	const g = new THREE.PlaneGeometry(w, h, 24, 24);
	const pos = g.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i);
		const y = pos.getY(i);
		let z = Math.sin(x * 9 + seed) * 0.02 + Math.sin(y * 7 + seed * 2) * 0.025 + Math.sin((x + y) * 13 + seed) * 0.01;
		let yy = y;
		if (torn && y > h / 2 - 0.08) yy = h / 2 - 0.08 + Math.abs(Math.sin(x * 40 + seed)) * 0.07 - 0.03;
		pos.setXYZ(i, x, yy, z);
	}
	g.computeVertexNormals();
	return g;
};
const quilt = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d')!;
	g.fillStyle = '#3a5a8a';
	g.fillRect(0, 0, 256, 256);
	g.strokeStyle = 'rgba(255,255,255,0.35)';
	g.lineWidth = 3;
	for (let i = 0; i <= 256; i += 32) {
		g.beginPath();
		g.moveTo(i, 0);
		g.lineTo(i, 256);
		g.stroke();
		g.beginPath();
		g.moveTo(0, i);
		g.lineTo(256, i);
		g.stroke();
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(2, 2);
	return t;
};
let QUILT: THREE.Material | null = null;
const quiltMat = () => (QUILT ??= new THREE.MeshStandardMaterial({map: quilt(), roughness: 0.95, side: THREE.DoubleSide}));
let BAGM: THREE.Material | null = null;
const bagMat = () => (BAGM ??= new THREE.MeshStandardMaterial({color: '#2f6a3a', roughness: 0.7, side: THREE.DoubleSide}));
const G1 = clothGeo(1.5, 1.0, 1, true);
const G2 = clothGeo(1.4, 0.9, 4, true);
const G3 = clothGeo(1.5, 1.9, 7, false);
const GBAG = clothGeo(0.85, 2.0, 2, false);

/** Tobi's blanket: whole on the bed (night), torn in half in the morning (one half on the bed, one on the floor) */
export const Blanket: React.FC<{torn: boolean}> = ({torn}) =>
	torn ? (
		<group>
			<mesh geometry={G1} material={quiltMat()} position={[T_BED[0] + 0.1, 0.72, T_BED[2] + 0.15]} rotation={[-PI / 2, 0, 0.25]} />
			<mesh geometry={G2} material={quiltMat()} position={[T_BED[0] + 1.05, 0.03, T_BED[2] + 1.25]} rotation={[-PI / 2, 0, -0.6 + PI]} />
		</group>
	) : (
		<mesh geometry={G3} material={quiltMat()} position={[T_BED[0], 0.73, T_BED[2] + 0.35]} rotation={[-PI / 2, 0, 0]} />
	);
export const SleepingBag: React.FC = () => (
	<group position={[T_BAG[0], 0.06, T_BAG[2]]} rotation={[-PI / 2, 0, PI / 2]}>
		<mesh geometry={GBAG} material={bagMat()} />
		<mesh position={[0, 0.85, 0.05]} scale={[1, 0.6, 0.5]}>
			<sphereGeometry args={[0.22, 16, 10]} />
			<meshStandardMaterial color="#f2f2f2" roughness={0.9} />
		</mesh>
	</group>
);

/** the books: real encyclopedia sets along every shelf (shelf runs along z; the shelf faces +x) */
const SHELF_Y = [0.06, 0.45, 0.84, 1.22, 1.6];
export const TobiRoomSet: React.FC<{t: number; night: boolean; torn: boolean; screen: 'cctv' | 'file' | 'deleted'; mud: boolean; camOn: boolean}> = ({t, night, torn, screen, mud, camOn}) => {
	const wall = tm('tobiw', wallpaper('tobiw', '#c9d8e8', '#bccbdc', [6, 2]));
	const floor = tm('tobif', wallpaper('tobif', '#9a6a44', '#8a5c3a', [10, 10]));
	return (
		<Room w={BED.w} d={BED.d} h={BED.h} wall={wall} floor={floor} closed>
			<G id="GothicBed_01" p={T_BED} yaw={0} />
			<Blanket torn={torn} />
			<G id="throw_pillows_01" p={[T_BED[0], 0.72, T_BED[2] - 0.75]} yaw={0} s={0.8} />
			<G id="ClassicNightstand_01" p={[T_BED[0] + 1.4, 0, T_BED[2] - 0.6]} yaw={0} />
			<G id="desk_lamp_arm_01" p={[T_BED[0] + 1.4, 0.6, T_BED[2] - 0.6]} yaw={-0.6} />
			<G id="alarm_clock_01" p={[T_BED[0] + 1.25, 0.6, T_BED[2] - 0.5]} yaw={0.4} />
			{/* desk, chair, laptop (screen faces the chair), notepads */}
			<G id="metal_office_desk" p={T_DESK} yaw={0} />
			<G id="dining_chair_02" p={T_CHAIR} yaw={PI} />
			<RealLaptop p={T_LAPTOP} yaw={0} mode={screen} t={t} />
			<G id="office_notepads" p={[T_DESK[0] - 0.45, 0.76, T_DESK[2]]} yaw={0.3} />
			{/* bookshelf full of real books + the hidden camera */}
			<G id="wooden_bookshelf_worn" p={T_SHELF} yaw={PI / 2} />
			{SHELF_Y.map((y, i) =>
				[-0.27, 0.27].map((dz, j) =>
					i === 3 && j === 1 ? null : <G key={`${i}${j}`} id="book_encyclopedia_set_01" p={[T_SHELF[0] + 0.02, y, T_SHELF[2] + dz]} yaw={PI / 2} s={0.95} />,
				),
			)}
			<group position={T_CAM} rotation={[0, PI / 2 + 0.25, 0]}>
				<G id="security_camera_02" p={[0, 0, 0]} yaw={0} />
				{camOn && Math.floor(t * 1.4) % 2 === 0 && (
					<mesh position={[0.04, 0.07, 0.1]}>
						<sphereGeometry args={[0.014, 10, 8]} />
						<meshBasicMaterial color="#ff1a1a" toneMapped={false} />
					</mesh>
				)}
			</group>
			{camOn && <pointLight position={[T_CAM[0] + 0.25, T_CAM[1] + 0.07, T_CAM[2]]} color="#ff2020" intensity={0.5} distance={1.2} />}
			<G id="potted_plant_02" p={[BED.w / 2 - 0.5, 0, -BED.d / 2 + 0.5]} yaw={0} />
			<G id="wall_clock" p={[0.6, 2.4, -BED.d / 2 + 0.12]} yaw={0} />
			{/* window (night: dark blue) */}
			<B p={[1.4, 1.9, -BED.d / 2 + 0.11]} s={[1.5, 1.2, 0.02]} m={std(night ? '#0d1a3a' : '#bfe3ff', 0.1)} />
			<B p={[1.4, 1.9, -BED.d / 2 + 0.13]} s={[1.6, 0.06, 0.03]} m={std('#ffffff', 0.5)} />
			<SleepingBag />
			{mud &&
				Array.from({length: 7}, (_, i) => (
					<mesh key={i} position={[T_BAG[0] + 0.5 + i * 0.32 + (i % 2) * 0.1, 0.012, T_BAG[2] + 1.0 + i * 0.25]} rotation={[-PI / 2, 0, 0.9]} scale={[0.75, 1.5, 1]}>
						<circleGeometry args={[0.065, 14]} />
						<meshStandardMaterial color="#3b2614" roughness={1} transparent opacity={0.85} />
					</mesh>
				))}
		</Room>
	);
};
