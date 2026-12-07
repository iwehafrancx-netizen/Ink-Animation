/**
 * The town at the other end of Mill Road: one street (along x, z = 0), the bus stop, the shop (with a real interior:
 * counter, shelves, sacks of chicken feed, the till), the doctor's, the little church, houses (Roblox Creator Store models),
 * and Mum's house. Same sky / light system as the farm.
 */
import React from 'react';
import * as THREE from 'three';
import {G} from './Glb';
import {Box, col, Env, isNight, mt, texM, Tod, Tree, Wall} from './World';
import {MODEL, RbModel} from '../../engine/roblox/Models';

type V3 = [number, number, number];
const PI = Math.PI;
export const BUS_STOP: V3 = [-34, 0, 4.2];
export const SHOP = {x0: -5, x1: 5, z0: -15, z1: -6, h: 3.4};
export const SHOP_DOOR: V3 = [0, 0, -6];
export const COUNTER_Z = -12.4;
export const DOCTOR: V3 = [17, 0, -11];
export const CHURCH: V3 = [36, 0, -12];
export const MUM_HOUSE: V3 = [-18, 0, 13];

const signTex = (key: string, text: string, bg: string, fg: string, w = 512, h = 128) =>
	mt(`sign${key}`, () => {
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		const g = c.getContext('2d')!;
		g.fillStyle = bg;
		g.fillRect(0, 0, w, h);
		g.strokeStyle = fg;
		g.lineWidth = 8;
		g.strokeRect(8, 8, w - 16, h - 16);
		g.fillStyle = fg;
		g.font = `bold ${Math.round(h * 0.42)}px "DejaVu Sans", sans-serif`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(text, w / 2, h / 2 + 4);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({map: t, roughness: 0.7});
	});
export const Sign: React.FC<{p: V3; yaw?: number; w: number; h: number; k: string; text: string; bg?: string; fg?: string}> = ({p, yaw = 0, w, h, k, text, bg = '#f4ecd8', fg = '#3a2a1a'}) => (
	<mesh position={p} rotation={[0, yaw, 0]} material={signTex(k, text, bg, fg)}>
		<boxGeometry args={[w, h, 0.06]} />
	</mesh>
);
/** a sack of chicken feed */
const Sack: React.FC<{p: V3; yaw?: number}> = ({p, yaw = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<mesh position={[0, 0.3, 0]} scale={[0.32, 0.3, 0.2]} material={col('#d8c8a0', 0.95)} castShadow>
			<sphereGeometry args={[1, 10, 8]} />
		</mesh>
		<mesh position={[0, 0.32, 0.19]} material={col('#b0402a', 0.9)}>
			<planeGeometry args={[0.3, 0.16]} />
		</mesh>
	</group>
);
const Shop: React.FC<{night: boolean}> = ({night}) => {
	const S = SHOP;
	const wm = texM('wall', 2, 1.2, '#c8b8a0', 0.9);
	const W = S.x1 - S.x0;
	return (
		<group>
			<Box p={[0, 0.06, (S.z0 + S.z1) / 2]} s={[W, 0.12, S.z1 - S.z0]} m={texM('floor', 3, 3, '#c8a888', 0.8)} />
			<Box p={[0, S.h + 0.1, (S.z0 + S.z1) / 2]} s={[W + 0.6, 0.2, S.z1 - S.z0 + 0.6]} m={col('#6a4a3a', 0.9)} />
			<Wall a={[S.x0, S.z1]} b={[S.x1, S.z1]} y0={0} y1={S.h} m={wm} holes={[{c: 5, w: 1.3, y0: 0, y1: 2.3}, {c: 2.2, w: 2.4, y0: 0.9, y1: 2.4}, {c: 7.8, w: 2.4, y0: 0.9, y1: 2.4}]} />
			<Wall a={[S.x1, S.z0]} b={[S.x0, S.z0]} y0={0} y1={S.h} m={wm} />
			<Wall a={[S.x0, S.z0]} b={[S.x0, S.z1]} y0={0} y1={S.h} m={wm} />
			<Wall a={[S.x1, S.z1]} b={[S.x1, S.z0]} y0={0} y1={S.h} m={wm} />
			{/* windows (glass) */}
			{[-2.8, 2.8].map((x) => (
				<mesh key={x} position={[x, 1.65, S.z1]} material={mt('shopglass', () => new THREE.MeshStandardMaterial({color: '#bcd2e0', roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false}))}>
					<planeGeometry args={[2.4, 1.5]} />
				</mesh>
			))}
			<Sign p={[0, S.h - 0.35, S.z1 + 0.13]} w={5.2} h={0.75} k="shop" text="MILL ROAD STORE" bg="#2f5a3a" fg="#f4e8c0" />
			<Box p={[0, S.h - 0.75, S.z1 + 0.9]} s={[W + 0.4, 0.08, 1.8]} m={col('#b8402a', 0.8)} r={[0.15, 0, 0]} />
			{/* counter + till */}
			<Box p={[0, 0.5, COUNTER_Z]} s={[3.6, 1.0, 0.7]} m={texM('planks', 2, 1, '#9a7050', 0.8)} />
			<Box p={[0, 1.02, COUNTER_Z]} s={[3.7, 0.05, 0.8]} m={col('#5a3a28', 0.5)} />
			<G id="CashRegister_01" p={[-0.9, 1.045, COUNTER_Z]} yaw={0} />
			<G id="wicker_basket_01" p={[1.1, 1.045, COUNTER_Z]} />
			{/* shelves */}
			{[-1, 1].map((sd) => (
				<React.Fragment key={sd}>
					<G id="steel_frame_shelves_01" p={[sd * 4.5, 0.12, -9]} yaw={-sd * PI / 2} />
					<G id="steel_frame_shelves_01" p={[sd * 4.5, 0.12, -11.2]} yaw={-sd * PI / 2} />
				</React.Fragment>
			))}
			<G id="steel_frame_shelves_01" p={[-2.2, 0.12, S.z0 + 0.4]} />
			<G id="steel_frame_shelves_01" p={[2.2, 0.12, S.z0 + 0.4]} />
			{[[-3.6, -7.2], [-3.1, -7.4], [-3.35, -7.0], [3.4, -7.3], [3.0, -7.0]].map(([x, z], i) => (
				<Sack key={i} p={[x, 0.12 + (i === 2 ? 0.45 : 0), z]} yaw={i} />
			))}
			<G id="wooden_crate_01" p={[3.6, 0.12, -13.8]} />
			<G id="Barrel_01" p={[-3.8, 0.12, -13.9]} />
			<pointLight position={[0, S.h - 0.5, -9]} color="#ffe2b0" intensity={night ? 6 : 4} distance={11} decay={1.5} />
			<pointLight position={[0, S.h - 0.5, -12.8]} color="#ffe2b0" intensity={3} distance={7} decay={1.5} />
		</group>
	);
};
/** the little white church */
const Church: React.FC = () => (
	<group position={CHURCH} rotation={[0, 0, 0]}>
		<Box p={[0, 2.2, 0]} s={[6, 4.4, 9]} m={texM('wall', 2, 1, '#f4f0e6', 0.85)} />
		<Box p={[0, 4.9, 0]} s={[6.6, 0.2, 9.6]} m={col('#4a3a3a', 0.8)} r={[0, 0, 0]} />
		<Box p={[0, 6.4, 3.8]} s={[1.8, 5, 1.8]} m={texM('wall', 1, 1, '#f4f0e6', 0.85)} />
		<mesh position={[0, 9.9, 3.8]} material={col('#4a3a3a', 0.8)} castShadow>
			<coneGeometry args={[1.4, 2.4, 4]} />
		</mesh>
		<Box p={[0, 11.5, 3.8]} s={[0.12, 0.9, 0.12]} m={col('#d8c070', 0.4, 0.6)} />
		<Box p={[0, 11.6, 3.8]} s={[0.5, 0.12, 0.12]} m={col('#d8c070', 0.4, 0.6)} />
		<Box p={[0, 1.2, 4.72]} s={[1.6, 2.4, 0.1]} m={col('#7a3b2a', 0.6)} />
	</group>
);
export interface TownOpts {
	t: number;
	tod: Tod;
	focus: V3;
	area?: number;
	/** Mum's car parked at the bus stop */
	mumCar?: boolean | V3;
	/** the tractor parked somewhere */
	tractor?: V3 | null;
	tractorYaw?: number;
	children?: React.ReactNode;
}
export const Town: React.FC<TownOpts> = ({tod, focus, area, mumCar, tractor, tractorYaw = 0, children}) => {
	const night = isNight(tod);
	return (
		<>
			<Env tod={tod} focus={focus} area={area} />
			<mesh rotation={[-PI / 2, 0, 0]} material={texM('grass', 120, 120, night ? '#8a9a8a' : '#c8d8a8', 1)} receiveShadow>
				<planeGeometry args={[600, 600]} />
			</mesh>
			{/* road + pavements */}
			<mesh position={[0, 0.012, 0]} rotation={[-PI / 2, 0, 0]} material={texM('mud', 80, 2, '#6a6660', 0.95)} receiveShadow>
				<planeGeometry args={[400, 7]} />
			</mesh>
			{[-1, 1].map((sd) => (
				<Box key={sd} p={[0, 0.06, sd * 4.6]} s={[400, 0.12, 2.2]} m={texM('greyPlanks', 120, 1, '#b8b4ac', 0.9)} shadow={false} />
			))}
			{Array.from({length: 30}, (_, i) => (
				<Box key={i} p={[-140 + i * 10, 0.02, 0]} s={[3, 0.01, 0.15]} m={col('#e8e0c0', 0.8)} shadow={false} />
			))}
			<Shop night={night} />
			{/* bus stop */}
			<group position={BUS_STOP}>
				<G id="pt_TrafficSign1" p={[1.6, 0, 0.4]} s={1.1} />
				<Sign p={[1.6, 2.45, 0.45]} w={0.6} h={0.4} k="bus" text="BUS" bg="#ffd23a" fg="#1a1a1a" />
				<G id="painted_wooden_bench" p={[-0.6, 0.12, 0.8]} yaw={PI} />
				<Box p={[-0.6, 1.25, 1.35]} s={[2.6, 2.5, 0.06]} m={mt('busglass', () => new THREE.MeshStandardMaterial({color: '#c0d4e0', transparent: true, opacity: 0.3, roughness: 0.1}))} />
				<Box p={[-0.6, 2.55, 0.85]} s={[2.8, 0.08, 1.2]} m={col('#3a4a5a', 0.6, 0.4)} />
			</group>
			{/* doctor, church, houses */}
			<RbModel id={MODEL.smallHouse} pos={DOCTOR} yaw={0} />
			<Sign p={[DOCTOR[0], 3.4, DOCTOR[2] + 4.9]} w={2.6} h={0.6} k="doc" text="DOCTOR" bg="#ffffff" fg="#c0262a" />
			<Church />
			<RbModel id={MODEL.mainHouse} pos={MUM_HOUSE} yaw={PI} />
			<RbModel id={MODEL.smallHouse} pos={[2, 0, 14]} yaw={PI} />
			<RbModel id={MODEL.mainHouse} pos={[22, 0, 14]} yaw={PI} />
			<RbModel id={MODEL.smallHouse} pos={[-16, 0, -12]} yaw={0} />
			<RbModel id={MODEL.mainHouse} pos={[-50, 0, -13]} yaw={0} />
			{[-26, -8, 9, 27, 44].map((x, i) => (
				<RbModel key={i} id={MODEL.lamp} pos={[x, 0.12, -4.6]} yaw={0} />
			))}
			{[[-26, -20], [8, -20], [28, -24], [-40, 18], [12, 22], [34, 20], [-60, 6], [55, 5]].map(([x, z], i) => (
				<Tree key={i} p={[x, 0, z]} i={i} s={1.3} />
			))}
			{mumCar && <G id="car_NormalCar1" p={Array.isArray(mumCar) ? mumCar : [BUS_STOP[0] - 6, 0, 1.8]} yaw={PI / 2} />}
			<G id="car_SUV" p={[12, 0, -2]} yaw={-PI / 2} />
			<G id="car_Taxi" p={[-12, 0, 2]} yaw={PI / 2} />
			{tractor && <G id="tractor" p={tractor} yaw={tractorYaw} />}
			{children}
		</>
	);
};
