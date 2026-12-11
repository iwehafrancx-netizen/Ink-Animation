/**
 * Leo's home for "Say Cheese" (remake): a real kitchen + living corner built from Poly Haven CC0 models.
 * Back wall (-z): stove, counters, microwave, kettle, shelves. Middle: the dining table with Leo's untouched breakfast.
 * Left (-x): sofa + TV (Leo sick that week). Front wall (+z): the door the mud prints come from.
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, std} from '../town1/Sets';
import {Room, tm, wallpaper} from '../numbers/Winter';
import {G} from '../scarecrow/Glb';
import {PAR, tileFloor} from './Sets';

const PI = Math.PI;
export const STOVE: V3 = [2.6, 0, -PAR.d / 2 + 0.45];
export const TABLE: V3 = [0.6, 0, -1.3];
export const LEO_CHAIR: V3 = [0.6, 0, -0.55];
export const PLATE: V3 = [0.6, 0.775, -0.95];
export const SOFA: V3 = [-3.3, 0, 1.6];
export const DOOR: V3 = [0, 0, PAR.d / 2 - 0.3];
/** mud prints from the door to Leo's chair */
export const PRINTS: V3[] = Array.from({length: 9}, (_, i) => {
	const k = i / 8;
	return [DOOR[0] + (LEO_CHAIR[0] + 0.1 - DOOR[0]) * k + (i % 2 ? 0.12 : -0.12), 0.012, DOOR[2] - 0.4 + (LEO_CHAIR[2] + 0.5 - DOOR[2] + 0.4) * k];
});
const mud = new THREE.MeshStandardMaterial({color: '#3b2614', roughness: 1, transparent: true, opacity: 0.85});
export const Kitchen: React.FC<{t: number}> = () => {
	const wall = tm('kitw', wallpaper('kitw', '#f1e6d2', '#e8dac0', [8, 2]));
	const floor = tileFloor('kitfl', '#e9e4da', '#cfc8ba', 14);
	return (
		<Room w={PAR.w} d={PAR.d} h={PAR.h} wall={wall} floor={floor} closed>
			{/* kitchen run on the back wall */}
			<G id="modern_wooden_cabinet" p={[0.2, 0, -PAR.d / 2 + 0.3]} yaw={0} s={1.25} />
			<G id="electric_stove" p={STOVE} yaw={0} />
			<G id="drawer_cabinet" p={[4.0, 0, -PAR.d / 2 + 0.3]} yaw={0} />
			<G id="vintage_microwave" p={[-0.6, 0.9 * 1.25 * 0.9, -PAR.d / 2 + 0.35]} yaw={0} />
			<G id="vintage_electric_kettle" p={[0.6, 0.9 * 1.25 * 0.9, -PAR.d / 2 + 0.35]} yaw={-0.4} />
			<G id="jug_01" p={[1.0, 0.9 * 1.25 * 0.9, -PAR.d / 2 + 0.3]} yaw={0.3} />
			<G id="wooden_bowl_01" p={[STOVE[0] + 0.2, 0.93, STOVE[2] + 0.1]} yaw={0} />
			<G id="painted_wooden_shelves" p={[-1.9, 0, -PAR.d / 2 + 0.25]} yaw={0} />
			<G id="wall_clock" p={[1.6, 2.3, -PAR.d / 2 + 0.12]} yaw={0} />
			{/* window over the counter */}
			<B p={[0.2, 1.9, -PAR.d / 2 + 0.11]} s={[1.6, 1.0, 0.02]} m={std('#bfe3ff', 0.1)} />
			<B p={[0.2, 1.9, -PAR.d / 2 + 0.13]} s={[1.7, 0.06, 0.03]} m={std('#ffffff', 0.5)} />
			{/* dining table, 2 chairs, Leo's breakfast (plate, croissant, apple, spoon) */}
			<G id="dining_table" p={TABLE} yaw={0} />
			<G id="dining_chair_02" p={LEO_CHAIR} yaw={PI} />
			<G id="dining_chair_02" p={[TABLE[0], 0, TABLE[2] - 0.8]} yaw={0} />
			<G id="carved_wooden_plate" p={PLATE} yaw={0} />
			<G id="croissant" p={[PLATE[0] - 0.03, PLATE[1] + 0.02, PLATE[2]]} yaw={0.6} />
			<G id="food_apple_01" p={[PLATE[0] + 0.07, PLATE[1] + 0.02, PLATE[2] - 0.04]} yaw={0} />
			<G id="wooden_spoon" p={[PLATE[0] + 0.2, PLATE[1], PLATE[2] + 0.02]} yaw={PI / 2} />
			<G id="jug_01" p={[TABLE[0] - 0.4, PLATE[1], TABLE[2] - 0.1]} yaw={0} />
			{/* living corner: sofa + TV + plant */}
			<G id="Sofa_01" p={SOFA} yaw={PI / 2} />
			<G id="throw_pillows_01" p={[SOFA[0] + 0.05, 0.45, SOFA[2]]} yaw={PI / 2} s={0.8} />
			<G id="coffee_table_round_01" p={[SOFA[0] + 1.3, 0, SOFA[2]]} yaw={0} />
			<G id="potted_plant_01" p={[-PAR.w / 2 + 0.5, 0, -PAR.d / 2 + 0.5]} yaw={0} />
			<G id="potted_plant_02" p={[PAR.w / 2 - 0.5, 0, PAR.d / 2 - 0.6]} yaw={0} />
			{/* mud prints from the door */}
			{PRINTS.map((p, i) => (
				<mesh key={i} position={p} rotation={[-PI / 2, 0, (i % 2 ? 0.1 : -0.1) + Math.atan2(LEO_CHAIR[0] - DOOR[0], -(LEO_CHAIR[2] - DOOR[2]))]} material={mud} scale={[0.75, 1.5, 1]}>
					<circleGeometry args={[0.065, 14]} />
				</mesh>
			))}
		</Room>
	);
};
void ctex;
