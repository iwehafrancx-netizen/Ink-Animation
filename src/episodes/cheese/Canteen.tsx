/** the school canteen for "Say Cheese" (remake): real Poly Haven tables, school chairs, plates, food, counter, plants. */
import React from 'react';
import {V3} from '../../engine/roblox/Rbx';
import {B, std} from '../town1/Sets';
import {Room, tm, wallpaper} from '../numbers/Winter';
import {G} from '../scarecrow/Glb';
import {LIB, Sign, tileFloor} from './Sets';

export type Seat = {p: V3; yaw: number; food?: boolean};
const PI = Math.PI;
/** long tables made from two real wooden tables end to end */
export const TABLES: V3[] = [[-3.5, 0, 2.6], [3.0, 0, 2.6], [-3.5, 0, -1.6], [3.0, 0, -1.6]];
export const Canteen: React.FC<{seats: Seat[]}> = ({seats}) => {
	const wall = tm('cantw', wallpaper('cantw', '#e9efe4', '#dde6d8', [8, 2]));
	const floor = tileFloor('cantfl', '#d9d4c6', '#bfb8a8', 22);
	return (
		<Room w={LIB.w} d={LIB.d} h={LIB.h} wall={wall} floor={floor} closed>
			{TABLES.map((p, i) => (
				<group key={i}>
					<G id="dining_table" p={p} yaw={0} />
				</group>
			))}
			{/* a chair under every seated person, facing the way they face; a plate of food in front of them */}
			{seats.map((s, i) => (
				<group key={i}>
					<G id="SchoolChair_01" p={s.p} yaw={s.yaw} />
					{s.food !== false && (
						<group position={[s.p[0] + Math.sin(s.yaw) * 0.5, 0.765, s.p[2] + Math.cos(s.yaw) * 0.5]}>
							<G id="carved_wooden_plate" p={[0, 0, 0]} yaw={0} />
							<G id={i % 2 ? 'croissant' : 'food_apple_01'} p={[0, 0.02, 0]} yaw={i} />
						</group>
					)}
				</group>
			))}
			{/* serving counter on the back wall */}
			<G id="modern_wooden_cabinet" p={[0, 0, -LIB.d / 2 + 0.35]} yaw={0} s={1.3} />
			<G id="modern_wooden_cabinet" p={[3.6, 0, -LIB.d / 2 + 0.35]} yaw={0} s={1.3} />
			<G id="jug_01" p={[-0.6, 1.05, -LIB.d / 2 + 0.4]} yaw={0} />
			<G id="wooden_bowl_01" p={[0.4, 1.05, -LIB.d / 2 + 0.4]} yaw={0} />
			<G id="vintage_microwave" p={[3.4, 1.05, -LIB.d / 2 + 0.4]} yaw={0} />
			<Sign p={[1.8, 3.0, -LIB.d / 2 + 0.12]} w={3.6} h={0.7} txt="CANTEEN" bg="#2a6a4a" />
			<G id="wall_clock" p={[-3.0, 3.0, -LIB.d / 2 + 0.12]} yaw={0} />
			{[-LIB.w / 2 + 0.6, LIB.w / 2 - 0.6].map((x) => <G key={x} id="potted_plant_01" p={[x, 0, -LIB.d / 2 + 0.6]} yaw={0} />)}
			<G id="potted_plant_02" p={[-LIB.w / 2 + 0.6, 0, LIB.d / 2 - 0.8]} yaw={0} />
			{/* windows on the side walls */}
			{[-3, 1, 5].map((z) => (
				<group key={z}>
					<B p={[-LIB.w / 2 + 0.11, 2.1, z]} s={[0.02, 1.4, 1.8]} m={std('#bfe3ff', 0.1)} />
					<B p={[LIB.w / 2 - 0.11, 2.1, z]} s={[0.02, 1.4, 1.8]} m={std('#bfe3ff', 0.1)} />
				</group>
			))}
		</Room>
	);
};
void PI;
