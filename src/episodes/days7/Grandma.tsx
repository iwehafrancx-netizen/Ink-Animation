/**
 * 7 Days - Days 4 + 5: Grandma's village in the mountains (snow in July).
 * 'gma' = Grandma's living room (closed room 9 x 7, fire on the back wall, stairs on the right, kitchen corner front-left).
 * 'snow' = the snowy street; Grandma's house = the porch house on the west side (front x = -9.5, deck y 0.36).
 */
import React from 'react';
import * as THREE from 'three';
import {FACES, V3} from '../../engine/roblox/Rbx';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {B, ctex, glow, mat, std, TodLights} from '../town1/Sets';
import {DECK, Frame, plankTex, RockingChair, Room, SnowFall, tm, wallpaper, WinterStreet} from '../numbers/Winter';
import {Dog, RoomLights} from '../speed/SpeedSets';
import {
	ALL, ARGUE, ARGUE2, BARK, BARK_SIT, Cast, cl, d, drone, f, FLOOR, FOURS, GRAB, headOf, HUNCH, k, LS, MONSTER, Mug, mv, Notebook, onA, onP, onTwo, PI, Poker, POINT, Post, reg, run, S, SCARED,
	SH, SIT, st, tn, WT, CARRIED, LOOK_UP, WRITE, Place, chase, HUG_SELF, SIP, LIE, ROOM_BOX,
} from './core';
import {CarPath, FamilyCar, SEATS, seatFn} from './LakeDay';
import {town, TOWN_EXTRAS} from './Home';

const CHEER_POSE = {la: [d(165), 0, d(-20)], ra: [d(165), 0, d(20)], head: [d(14), 0, 0]} as Record<string, [number, number, number]>;
// ---------------------------------------------------------------- the living room
const HEARTH: V3 = [-1.4, 0, -3.15];
ROOM_BOX.gma = [[-4.25, 0.35, -3.25], [4.25, 3.3, 3.25]];
const GCHAIR: V3 = [1.3, 0, -1.3];
const GSEAT: V3 = [GCHAIR[0], 0.62, GCHAIR[2]];
const SOFA: V3 = [-1.6, 0, 0.9];
const STAIR_X = 3.7;
const TABLE: V3 = [0.9, 0, 1.6];
const KWIN: V3 = [-4.44, 1.6, 2.0];
const snowWin = (night: boolean) => ctex(`d7snowwin${night}`, 128, 160, (c, Wd, Ht) => {
	c.fillStyle = night ? '#1a2550' : '#c8d8ec';
	c.fillRect(0, 0, Wd, Ht);
	c.fillStyle = '#ffffff';
	c.beginPath();
	c.ellipse(Wd / 2, Ht + 10, Wd * 0.8, 50, 0, 0, PI * 2);
	c.fill();
	for (let i = 0; i < 60; i++) c.fillRect((i * 37) % Wd, (i * 53) % Ht, 3, 3);
});
const SnowWin: React.FC<{p: V3; r?: number; night: boolean}> = ({p, r = 0, night}) => (
	<group position={p} rotation={[0, r, 0]}>
		<B p={[0, 0, 0]} s={[1.3, 1.5, 0.08]} m={std('#f3f1ea', 0.6)} />
		<mesh position={[0, 0, 0.05]} material={mat(`d7sw${night}`, () => new THREE.MeshBasicMaterial({map: snowWin(night)}))}>
			<planeGeometry args={[1.1, 1.3]} />
		</mesh>
		<B p={[0, 0, 0.07]} s={[0.06, 1.3, 0.03]} m={std('#f3f1ea', 0.6)} />
		<B p={[0, 0, 0.07]} s={[1.1, 0.06, 0.03]} m={std('#f3f1ea', 0.6)} />
	</group>
);
const Hearth: React.FC<{t: number; lit: boolean; dust: number}> = ({t, lit, dust}) => (
	<group position={HEARTH}>
		<B p={[0, 1.7, -0.05]} s={[1.6, 3.4, 0.5]} m={std('#9a5a44', 0.9)} />
		<B p={[0, 0.75, 0.15]} s={[2.2, 1.5, 0.6]} m={std('#a85e44', 0.9)} />
		<B p={[0, 1.55, 0.2]} s={[2.5, 0.12, 0.75]} m={std('#6a4428', 0.6)} />
		<B p={[0, 0.58, 0.36]} s={[1.2, 0.95, 0.3]} m={std('#141010', 0.95)} />
		{lit && (
			<>
				<mesh position={[0, 0.42, 0.45]} scale={[1, 1 + 0.15 * Math.sin(t * 9), 1]} material={glow([2.2, 0.9, 0.2])}>
					<coneGeometry args={[0.28, 0.6, 8]} />
				</mesh>
				<mesh position={[0.2, 0.32, 0.45]} scale={[1, 1 + 0.2 * Math.sin(t * 11 + 1), 1]} material={glow([2.4, 1.4, 0.3])}>
					<coneGeometry args={[0.16, 0.4, 8]} />
				</mesh>
				<pointLight position={[0, 0.7, 1.2]} color="#ff9a4a" intensity={7 + Math.sin(t * 9) * 1.5} distance={8} />
			</>
		)}
		{[-0.3, 0.1, 0.4].map((x, i) => (
			<B key={i} p={[x, 0.14, 0.42]} s={[0.4, 0.09, 0.09]} r={[0, 0.3 * i, 0]} m={std(lit ? '#5a3a22' : '#1a1410', 0.9)} />
		))}
		{dust > 0 &&
			Array.from({length: 14}, (_, i) => {
				const a = (i / 14) * PI * 2;
				const r = 0.3 + dust * (1.2 + (i % 3) * 0.4);
				return (
					<mesh key={i} position={[Math.cos(a) * r, 0.6 + Math.sin(a * 2) * 0.3 + dust * 0.8 * ((i % 4) / 4), 0.7 + Math.abs(Math.sin(a)) * r]} scale={0.25 + dust * 0.5}>
						<sphereGeometry args={[1, 8, 6]} />
						<meshStandardMaterial color={i % 3 ? '#1c1a1c' : '#e8eef4'} transparent opacity={0.75 * (1 - dust * 0.6)} roughness={1} />
					</mesh>
				);
			})}
		{['LEO', 'ZOE', 'MAX'].map((n, i) => (
			<Frame key={n} p={[-0.6 + i * 0.6, 2.2, 0.21]} col={['#6f9ad0', '#e89ab8', '#9ad08a'][i]} w={0.45} h={0.5} />
		))}
	</group>
);
const Stairs: React.FC = () => (
	<group>
		{Array.from({length: 11}, (_, i) => (
			<B key={i} p={[STAIR_X + 0.4, 0.14 + i * 0.28, 2.6 - i * 0.42]} s={[1.3, 0.28 * (i + 1), 0.42]} m={tm('d7stair', plankTex('st', '#8b5e3c', [1, 1]), 0.6)} />
		))}
		<B p={[STAIR_X - 0.28, 1.9, 0.5]} s={[0.06, 0.06, 5]} r={[-0.58, 0, 0]} m={std('#6a4428', 0.6)} />
	</group>
);
export const GmaRoom: React.FC<{t: number; night: boolean; lit: boolean; dust: number; kitchen?: boolean}> = ({t, night, lit, dust}) => {
	const wall = tm('d7gwall', wallpaper('g', '#e8d6b8', '#dfc8a2', [6, 2]));
	const floor = tm('d7gfloor', plankTex('gf', '#7a5232', [8, 8]), 0.6);
	return (
		<Room w={9} d={7} h={3.5} wall={wall} floor={floor} closed>
			<Hearth t={t} lit={lit} dust={dust} />
			<SnowWin p={[1.4, 1.7, -3.44]} night={night} />
			<SnowWin p={KWIN} r={PI / 2} night={night} />
			<SnowWin p={[-4.44, 1.7, -1.4]} r={PI / 2} night={night} />
			{[[-3.2, 2.3, -3.44, '#c88a5a'], [2.9, 2.4, -3.44, '#7aa0c8'], [-3.4, 2.5, 3.44, '#b8c88a']].map(([x, y, z, c], i) => (
				<group key={i} rotation={[0, (z as number) > 0 ? PI : 0, 0]} position={[x as number, y as number, z as number]}>
					<Frame p={[0, 0, 0.03]} col={c as string} />
				</group>
			))}
			<RbModel id={MODEL.clock} pos={[4.42, 2.3, 2.9]} yaw={-PI / 2} />
			<RbModel id={MODEL.bookshelf} pos={[-4.3, 0, -2.9]} yaw={PI / 2} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[-0.4, 0.006, -0.6]} material={std('#7a2a30', 0.95)}>
				<planeGeometry args={[4.2, 3.0]} />
			</mesh>
			{/* sofa facing the fire */}
			<group position={SOFA}>
				<B p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} m={std('#5a7a9a', 0.9)} round={0.05} />
				<B p={[0, 0.75, 0.38]} s={[2.4, 0.6, 0.2]} m={std('#4a6a8a', 0.9)} round={0.05} />
			</group>
			<RockingChair p={GCHAIR} yaw={-0.9} rock={Math.sin(t * 1.4) * 0.06} />
			<Stairs />
			{/* kitchen corner: counter, stove, table */}
			<B p={[-3.9, 0.45, 2.9]} s={[1.2, 0.9, 1.0]} m={std('#e8e2d6', 0.6)} />
			<B p={[-2.7, 0.45, 3.0]} s={[1.0, 0.9, 0.8]} m={std('#3a3a40', 0.5, 0.4)} />
			<group position={TABLE}>
				<B p={[0, 0.78, 0]} s={[1.7, 0.08, 1.0]} m={tm('d7gtable', plankTex('gt', '#a3734d', [2, 1]), 0.5)} />
				{[[-0.75, -0.42], [0.75, -0.42], [-0.75, 0.42], [0.75, 0.42]].map(([x, z]) => (
					<B key={`${x}${z}`} p={[x, 0.37, z]} s={[0.08, 0.74, 0.08]} m={std('#7a4a2a', 0.6)} />
				))}
			</group>
			<RoomLights night={night} focus={[0, 1.4, 0]} h={3.5} lamp={lit ? 1.3 : 0.5} />
			{night && <ambientLight intensity={lit ? 0.4 : 0.28} color={lit ? '#ffd9b0' : '#9fb0e8'} />}
			{night && <pointLight position={[2.6, 2.9, 1.8]} color={lit ? '#ffdcae' : '#8fa4ff'} intensity={lit ? 4 : 2.5} distance={8} decay={1.4} />}
			{children0}
		</Room>
	);
};
const children0 = null;

// ---------------------------------------------------------------- outside: snowman, Grandma's porch chair
const SNOWMAN: V3 = [-7.6, 0, 6.6];
const PORCH_CHAIR: V3 = [-10.6, DECK, 1.9];
const Snowman: React.FC<{t: number; build: number; burst: number; eyes: number}> = ({t, build, burst, eyes}) => {
	if (build <= 0) return null;
	const s = std('#fbfdff', 0.9);
	const parts: [number, number][] = [[0.42, 0.38], [0.3, 0.98], [0.22, 1.42]];
	return (
		<group position={SNOWMAN}>
			{parts.map(([r, y], i) => {
				const show = cl(build * 3 - i);
				if (show <= 0) return null;
				const off = burst * (1 + i);
				return (
					<mesh key={i} position={[Math.sin(i * 2.1) * off, Math.max(r * 0.6, y - burst * y * 0.8), Math.cos(i * 2.1) * off]} scale={show * (1 - burst * 0.4)} material={s}>
						<sphereGeometry args={[r, 18, 14]} />
					</mesh>
				);
			})}
			{build >= 1 && burst <= 0 && (
				<>
					<mesh position={[0.2, 1.42, 0]} rotation={[0, 0, -PI / 2]}>
						<coneGeometry args={[0.04, 0.22, 10]} />
						<meshStandardMaterial color="#f07820" roughness={0.7} />
					</mesh>
					{[-1, 1].map((sd) => (
						<mesh key={sd} position={[0.19, 1.5, sd * 0.08]}>
							<sphereGeometry args={[0.03, 8, 6]} />
							<meshBasicMaterial color={eyes > 0 ? [3, 0.1, 0.05] : [0.05, 0.05, 0.05]} toneMapped={eyes <= 0} />
						</mesh>
					))}
					<mesh position={[0, 1.24, 0]} rotation={[PI / 2, 0, 0]}>
						<torusGeometry args={[0.2, 0.05, 8, 16]} />
						<meshStandardMaterial color="#c8292f" roughness={0.9} />
					</mesh>
					<B p={[0.14, 1.05, 0.12]} s={[0.08, 0.35, 0.1]} r={[0, 0, 0.15]} m={std('#c8292f', 0.9)} />
				</>
			)}
			{eyes > 0 && burst <= 0 && <pointLight position={[0.6, 1.5, 0]} color="#ff2a1a" intensity={2} distance={3} />}
			{void t}
		</group>
	);
};

// ---------------------------------------------------------------- timing
const N401 = LS('n401');
const N402 = LS('n402');
const N402B = LS('n402b');
const T_ZSLEEP = WT('n402b', 'zoe');
const T_MOUNT = WT('n402b', 'i', 10);
const N403 = LS('n403');
const G401 = LS('g401');
const N404 = LS('n404');
const T_GIRL = WT('n404', 'she');
const N404B = LS('n404b');
const T_PICS = WT('n404b', 'there');
const T_CLOCK = WT('n404b', 'and', 12);
const G402 = LS('g402');
const N405 = LS('n405');
const N406 = LS('n406');
const T_STEPS = WT('n406', 'then');
const N407 = LS('n407');
const T_HIDE = WT('n407', 'she');
const N408 = LS('n408');
const T_FIREOUT = WT('n408', 'fire');
const N409 = LS('n409');
const T_MISSED = WT('n409', 'she');
const T_GRABARM = WT('n409', 'he');
const N410 = LS('n410');
const T_TEA = WT('n410', 'put');
const G403 = LS('g403');
const N411 = LS('n411');
const T_SPUN = WT('n411', 'he', 8);
const S401 = LS('s401');
const N412 = LS('n412');
const T_SIPPED = WT('n412', 'grandma');
const N413 = LS('n413');
const T_RANUP = WT('n413', 'mom');
const T_WRONG = WT('n413', 'i', 6);
const N414 = LS('n414');
const N415 = LS('n415');
const N415B = LS('n415b');
const N501 = LS('n501');
const N502 = LS('n502');
const T_SYRUP = WT('n502', 'mom');
const T_MAXBACK = WT('n502', 'max');
const T_HONEST = WT('n502', 'honestly');
const N503 = LS('n503');
const T_SCARF = WT('n503', 'she');
const N503B = LS('n503b');
const T_FORGOT = WT('n503b', 'forgot');
const N504 = LS('n504');
const N505 = LS('n505');
const T_MOMMAX = WT('n505', 'mom');
const N506 = LS('n506');
const T_COULD = WT('n506', 'they', 7);
const N507 = LS('n507');
const T_PULL = WT('n507', 'grabbed');
const N508 = LS('n508');
const T_CRACK = WT('n508', 'the', 5);
const T_STOODUP = WT('n508', 'speed');
const N509 = LS('n509');
const L501 = LS('l501');
const N510 = LS('n510');
const S501 = LS('s501');
const N511 = LS('n511');
const T_TREES = WT('n511', 'and', 7);
const N512 = LS('n512');
const N513 = LS('n513');
const T_LIFT = WT('n513', 'lifted');
const T_LOOKED = WT('n513', 'looked');
const S502 = LS('s502');
const N514 = LS('n514');
const T_ZPORCH = WT('n514', 'when');
const N515 = LS('n515');
const N515B = LS('n515b');
const END5 = LS('n601') - 2.4;

// ---------------------------------------------------------------- the drive (night town -> snowy road)
const driveN: CarPath = (t) => ({p: [-1.75, 0, 30 - 7 * (t - N402)], yaw: PI});
const driveS: CarPath = (t) => ({p: [1.75, 0, -30 + 6.5 * (t - (N402B - 0.6))], yaw: 0});
const parkS: CarPath = () => ({p: [-1.75, 0, -2.5], yaw: PI});
const inCar = (path: CarPath, seat: V3, extra?: V3) => ({posFn: seatFn(path, seat, extra), yawFn: (t: number) => path(t).yaw, ground: false});
const D402: [number, number] = [N402 - 0.05, N402B - 0.05];
const D402B: [number, number] = [N402B - 0.6, N403 - 0.05];
reg('town', 'momPack', {avatar: 'mom', fs: 'mom', start: [6.6, 0, -1.2], yaw0: -PI / 2, vis: [[N401 - 0.1, N402 + 2.2]], moves: [mv(N401 + 0.4, N402 + 2.0, [-0.7, 0, 2.2])], keys: [k(0, {la: [d(60), 0, d(-10)], le: [d(70), 0, 0], ra: [d(60), 0, d(10)], re: [d(70), 0, 0]})], faces: [f(0, 'worried')], lHand: () => <B p={[0, -0.5, -0.2]} s={[0.5, 0.35, 0.25]} m={std('#2f5a8a', 0.8)} />});
reg('town', 'barkN0', {avatar: 'tess', fs: 'crowd', start: [6.5, 0, 12], yaw0: -PI / 2, vis: [[N401 - 0.1, N402]], keys: [k(0, BARK)], faces: [f(0, 'neutral')], barks: [[N401 + 1.5, N401 + 3], [N401 + 3.6, N401 + 5]]});
reg('town', 'barkN1', {avatar: 'ben', fs: 'crowd', start: [-6.4, 0, 8], yaw0: PI / 2, vis: [[N401 - 0.1, N402]], keys: [k(0, BARK)], faces: [f(0, 'neutral')], barks: [[N401 + 2, N401 + 3.4], [N401 + 4, N401 + 5.6]]});
reg('town', 'barkN2', {avatar: 'pizza_guy', fs: 'crowd', start: [6.4, 0, -10], yaw0: -PI / 2, vis: [[N401 - 0.1, N402]], keys: [k(0, BARK)], faces: [f(0, 'neutral')], barks: [[N401 + 1.0, N401 + 2.6], [N401 + 3.4, N401 + 5.4]]});
reg('snow', 'momDrv', {avatar: 'mom', fs: 'mom', start: [0, 0, 0], yaw0: 0, vis: [D402B], ...inCar(driveS, SEATS.drv), keys: [k(0, SIT({la: [d(70), 0, d(-8)], ra: [d(70), 0, d(8)], le: [d(20), 0, 0], re: [d(20), 0, 0]}))], faces: [f(0, 'worried')]});
reg('snow', 'maxFront', {avatar: 'jax', fs: 'max', start: [0, 0, 0], yaw0: 0, vis: [D402B], ...inCar(driveS, SEATS.fp), keys: [k(0, SIT({head: [d(10), d(-20), 0]}))], faces: [f(0, 'neutral')], barks: [[N402B + 0.4, N402B + 1.8], [N402B + 2.4, N402B + 3.4]]});
reg('snow', 'leoBack', {avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: 0, vis: [D402B], ...inCar(driveS, SEATS.br), keys: [k(0, SIT({head: [d(4), d(-50), 0]}))], faces: [f(0, 'worried')]});
reg('snow', 'zoeBack', {avatar: 'zoe', fs: 'zoe', start: [0, 0, 0], yaw0: 0, vis: [D402B], ...inCar(driveS, SEATS.bl, [0.15, 0, 0]), keys: [k(0, SIT({head: [d(-6), 0, d(-30)], torso: [0, 0, d(-12)]}))], faces: [f(0, 'sleep')]});

// ---------------------------------------------------------------- outside cast (Day 4 arrival, Day 5 snowman)
const DAY4OUT: [number, number] = [N403 - 0.05, N404B - 0.05];
const GDOOR: V3 = [-9.3, DECK, 0.6];
reg('snow', 'gmaPorch', {avatar: 'grandma', fs: 'gma', start: GDOOR, yaw0: PI / 2, ground: false, vis: [DAY4OUT], moves: [mv(N403 + 0.6, N403 + 2.4, [-8.4, 0, 0.8])], turns: [tn(N403 + 2.6, PI / 2 + 0.4), tn(N404, PI / 2 + 0.9)], keys: [k(0, {ra: [d(160), 0, d(25)], re: [d(20), 0, 0]}), k(N403 + 2.4, {la: [d(60), 0, d(10)], le: [d(80), 0, 0], ra: [d(60), 0, d(-10)], re: [d(80), 0, 0]}), k(G401, {ra: [d(90), 0, d(10)], re: [d(40), 0, 0], head: [d(14), 0, 0]}, 'pop'), k(N404, {la: [d(30), 0, d(10)], ra: [d(30), 0, d(-10)]})], faces: [f(0, 'smile'), f(G401, 'sus'), f(N404, 'neutral')], talk: ['g401']}, 'stand');
reg('snow', 'leoArr', {avatar: 'kai', fs: 'leo', start: [-3.6, 0, -1.4], yaw0: -PI / 2, vis: [DAY4OUT], moves: [mv(N403 + 0.4, N403 + 2.2, [-6.8, 0, 0.0])], turns: [tn(N403 + 2.4, -PI / 2 - 0.2), tn(G401, -PI / 2 - 0.5)], keys: [k(0, 'idle'), k(N403 + 0.8, {...LOOK_UP, la: [d(30), 0, d(-20)], ra: [d(30), 0, d(20)]}), k(N403 + 3, 'idle')], faces: [f(0, 'shock'), f(G401, 'worried')]}, 'stand');
reg('snow', 'zoeArr', {avatar: 'zoe', fs: 'zoe', start: [-3.6, 0, -3.0], yaw0: -PI / 2, vis: [DAY4OUT], moves: [mv(N403 + 0.6, N403 + 2.4, [-6.8, 0, -1.4])], keys: [k(0, 'idle'), k(N403 + 1.0, {la: [d(150), 0, d(-20)], ra: [d(150), 0, d(20)], ...LOOK_UP})], faces: [f(0, 'joy')]}, 'stand');
reg('snow', 'momArr', {avatar: 'mom', fs: 'mom', start: [-3.6, 0, -4.4], yaw0: -PI / 2, vis: [DAY4OUT], moves: [mv(N403 + 0.8, N403 + 2.6, [-6.6, 0, -2.6])], keys: [k(0, HUG_SELF)], faces: [f(0, 'worried')]}, 'stand');
// Day 5 outside
const D5OUT: [number, number] = [N503 - 0.05, N515B + 6.5];
reg('snow', 'leoSnow', {
	avatar: 'kai', fs: 'leo', start: [SNOWMAN[0] + 0.9, 0, SNOWMAN[2] - 0.8], yaw0: -PI / 2 + 0.6, vis: [[N503 - 0.05, T_LIFT - 0.05], [T_ZPORCH, D5OUT[1]]],
	moves: [mv(T_PULL, T_PULL + 0.8, [SNOWMAN[0] + 2.4, 0, SNOWMAN[2] - 1.6]), mv(N511 + 0.3, N511 + 5.4, [-12, 0, 20], true), mv(N511 + 5.4, N513 + 2.0, [-19.5, 0, 25.5], true), mv(T_ZPORCH, T_ZPORCH + 0.1, [-6.0, 0, 3.4]), mv(T_ZPORCH + 0.2, T_ZPORCH + 2.6, [-7.0, 0, 2.6])],
	turns: [tn(N503B + 3, -PI / 2), tn(N504, PI - 0.3), tn(N505 + 2, -PI / 2 - 0.4), tn(N507, -PI / 2 + 0.4), tn(N510, -PI / 2 + 0.2), tn(T_ZPORCH + 2.7, PI / 2 - 0.3)],
	keys: [k(0, {la: [d(70), 0, d(-10)], le: [d(60), 0, 0], ra: [d(70), 0, d(10)], re: [d(60), 0, 0], waist: [d(-20), 0, 0]}), ...Array.from({length: 6}, (_, b) => k(N503 + b * 0.9, {la: [d(60 + (b % 2) * 30), 0, d(-10)], le: [d(60), 0, 0], ra: [d(90 - (b % 2) * 30), 0, d(10)], re: [d(60), 0, 0], waist: [d(-20 + (b % 2) * 10), 0, 0]})), k(N503B, {torso: [d(-12), 0, 0], head: [d(18), 0, 0], la: [d(40), 0, d(-30)], le: [d(80), 0, 0], ra: [d(40), 0, d(30)], re: [d(80), 0, 0]}), k(N503B + 2.5, 'idle'), k(N504, {head: [d(6), d(20), 0]}), k(T_PULL, {la: [d(80), 0, d(20)], le: [d(10), 0, 0]}, 'pop'), k(N508, SCARED), k(L501, {ra: [d(90), 0, d(-10)], re: [d(10), 0, 0], head: [d(14), 0, 0], torso: [d(-8), 0, 0]}, 'pop'), k(N510, SCARED), k(T_ZPORCH + 2.7, FLOOR({la: [d(40), 0, d(10)], le: [d(100), 0, 0], ra: [d(40), 0, d(-10)], re: [d(100), 0, 0], head: [d(-14), 0, 0]}))],
	faces: [f(0, 'happy'), f(N503B, 'laugh'), f(T_FORGOT, 'smile'), f(N504, 'sus'), f(N505, 'think'), f(N507, 'shock'), f(N508, 'terror'), f(L501, 'sus'), f(N510, 'terror'), f(T_ZPORCH, 'teary'), f(N515, 'teary')],
	talk: ['l501'], runMul: 1.25,
}, 'stand');
reg('snow', 'leoHeld', {avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: 0, ground: false, vis: [[T_LIFT - 0.05, N514 + 0.8]], posFn: (t) => {
	const s = headOf(ALL.snow.spdSnow, t, 0);
	return [s[0], s[1] - 0.9, s[2] + 0.75] as V3;
}, yawFn: () => PI, keys: [k(0, {...CARRIED, la: [d(30), 0, d(-40)], ra: [d(30), 0, d(40)]}), k(N514, FLOOR())], faces: [f(0, 'terror'), f(S502, 'shock')]});
reg('snow', 'zoeSnow', {
	avatar: 'zoe', fs: 'zoe', start: [SNOWMAN[0] + 1.0, 0, SNOWMAN[2] + 0.8], yaw0: -PI / 2 - 0.5, vis: [[N503 - 0.05, N511 + 2]],
	moves: [mv(T_PULL, T_PULL + 0.8, [SNOWMAN[0] + 2.6, 0, SNOWMAN[2] - 0.6])],
	keys: [k(0, {la: [d(80), 0, d(-10)], le: [d(40), 0, 0], ra: [d(80), 0, d(10)], re: [d(40), 0, 0]}), k(T_SCARF, {ra: [d(100), 0, d(10)], re: [d(20), 0, 0], la: [d(60), 0, d(-10)]}, 'pop'), k(N503B, CHEER_POSE), k(N503B + 2.5, 'idle'), k(N508, SCARED, 'pop')],
	faces: [f(0, 'happy'), f(N503B, 'laugh'), f(N504, 'smile'), f(N508, 'terror')],
}, 'stand');
reg('snow', 'zoePorch', {avatar: 'zoe', fs: 'zoe', start: [-9.2, DECK, 1.2], yaw0: PI / 2 + 0.4, ground: false, vis: [[T_ZPORCH - 0.05, N515 + 0.2]], keys: [k(0, BARK_SIT)], faces: [f(0, 'neutral')], barks: [[T_ZPORCH + 1.5, T_ZPORCH + 2.2], [T_ZPORCH + 3.0, T_ZPORCH + 3.6]]});
reg('snow', 'maxYard', {avatar: 'jax', fs: 'max', start: [-8.4, 0, 3.6], yaw0: PI / 2 + 0.6, vis: [[N503 - 0.05, N511 + 2]], moves: [mv(N503 + 1, N503 + 3, [-6.8, 0, 3.8], true)], turns: [tn(N507 - 0.2, PI)], keys: [k(0, 'idle'), k(N505, BARK, 'pop'), k(N506, 'idle'), k(N507, BARK, 'pop')], faces: [f(0, 'smile')], barks: [[T_MOMMAX - 0.6, T_MOMMAX + 1.4], [N507 + 0.2, N508 + 1.0]]}, 'stand');
reg('snow', 'momWin', {avatar: 'mom', fs: 'mom', start: [-9.0, DECK, -1.4], yaw0: PI / 2 + 0.3, ground: false, vis: [[N505 - 0.05, N507]], keys: [k(0, BARK)], faces: [f(0, 'neutral')], barks: [[N505 + 0.5, N505 + 2.4], [T_MOMMAX + 0.1, T_MOMMAX + 1.2]]});
reg('snow', 'gmaBlanket', {avatar: 'grandma', fs: 'gma', start: [-9.4, DECK, 1.0], yaw0: PI / 2, ground: false, vis: [[N515B - 0.05, D5OUT[1]]], moves: [mv(N515B + 0.3, N515B + 2.4, [-6.6, 0, 2.0])], turns: [tn(N515B + 2.5, PI / 2 - 0.3)], keys: [k(0, {la: [d(70), 0, d(-10)], le: [d(60), 0, 0], ra: [d(70), 0, d(10)], re: [d(60), 0, 0]}), k(N515B + 3, FLOOR({la: [d(30), 0, d(-10)], ra: [d(60), 0, d(-30)], re: [d(60), 0, 0]}))], faces: [f(0, 'worried')], lHand: (t) => (t < N515B + 2.6 ? <B p={[0, -0.3, -0.3]} s={[0.4, 0.5, 0.15]} m={std('#c8292f', 0.95)} /> : null)}, 'stand');
// Speed out of the snowman -> chase -> lift -> back to Zoe
const SPD_SNOW0: V3 = [SNOWMAN[0], 0, SNOWMAN[2]];
reg('snow', 'spdSnow', {
	avatar: 'speed_mon', fs: 'speed', start: SPD_SNOW0, yaw0: PI / 2, vis: [[T_STOODUP - 0.1, T_ZPORCH - 0.05]],
	moves: [mv(N511 + 1.2, N511 + 6.0, [-12.5, 0, 19.2], true), mv(N511 + 6.0, T_LIFT - 0.1, [-19.4, 0, 24.6], true), mv(N514 + 0.6, N514 + 3.5, [-8.5, 0, 4.0], true)],
	turns: [tn(N510, PI / 2 + 0.25), tn(T_LIFT, PI / 2 + 0.3), tn(S502, 0.4)],
	keys: [k(0, {...MONSTER, waist: [d(-10), 0, 0], rootY: -0.1}), k(T_STOODUP + 0.6, MONSTER), k(N510, {...MONSTER, head: [d(20), d(70), 0]}, 'pop'), k(S501, {...MONSTER, head: [d(20), d(40), 0]}), k(N511 + 1.2, FOURS, 'pop'), k(T_LIFT - 0.1, {la: [d(110), 0, d(10)], le: [d(10), 0, 0], ra: [d(110), 0, d(-10)], re: [d(10), 0, 0], head: [d(0), 0, 0]}, 'pop'), k(N514 + 0.6, FOURS, 'pop')],
	faces: [f(0, 'glow'), f(S501, 'sus'), f(N511, 'wide'), f(T_LOOKED, 'neutral'), f(S502, 'sus')], talk: ['s501', 's502'], runMul: 1.3,
});

// ---------------------------------------------------------------- inside cast (Day 4 night + Day 5 pancakes)
const IN4: [number, number] = [N404B - 0.05, N501 - 2.5];
reg('gma', 'gmaIn', {
	avatar: 'grandma', fs: 'gma', start: GSEAT, yaw0: -0.9, ground: false, vis: [IN4],
	keys: [k(0, SIT({rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]})), k(N404B + 1.5, SIT({ra: [d(70), 0, d(10)], re: [d(40), 0, 0]})), k(G402, SIT({ra: [d(90), 0, d(-10)], re: [d(30), 0, 0], head: [d(10), 0, 0]}), 'pop'), k(N405, SIT({rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]})), k(T_STEPS, SIT({...LOOK_UP, rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]})), k(N408, SIT({rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]})), k(T_TEA, SIT({rh: [0.5, 0.2, -0.8], hw: [0, 1, 0], head: [d(-10), 0, 0]})), k(G403, SIT({head: [d(8), d(-10), 0], la: [d(30), 0, d(-6)]})), k(N412, SIT({rh: [0.12, 1.25, -0.75], hw: [0, 1, 0], head: [d(6), 0, 0]})), k(N412 + 1.5, SIT({rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]})), k(T_SIPPED, SIT({rh: [0.12, 1.25, -0.75], hw: [0, 1, 0], head: [d(10), 0, 0]})), k(N413, SIT({rh: [0.3, 0.55, -1.0], hw: [0, 1, 0]}))],
	faces: [f(0, 'smile'), f(G402, 'sus'), f(N406, 'neutral'), f(T_STEPS, 'worried'), f(N410, 'neutral'), f(N412, 'smile')], talk: ['g402', 'g403'],
	rHand: (t) => (t < T_TEA || t > N412 - 0.1 ? <Mug /> : null),
});
const SOFA_SEAT = (dx: number): V3 => [SOFA[0] + dx, 0.5, SOFA[2] - 0.05];
const UNDER: V3 = [STAIR_X + 0.3, 0, -1.6];
reg('gma', 'momIn', {
	avatar: 'mom', fs: 'mom', start: SOFA_SEAT(-0.8), yaw0: PI, ground: false, vis: [[N406 - 0.05, T_RANUP + 1.8]],
	posFn: (t) => (t >= N407 + 0.3 ? undefined : SOFA_SEAT(-0.8)), yawFn: (t) => (t < N407 + 0.3 ? PI : undefined),
	moves: [mv(N407 + 0.3, N407 + 0.31, [SOFA[0] - 0.8, 0, SOFA[2] - 0.7]), mv(N407 + 1.0, N407 + 2.4, [HEARTH[0] + 0.9, 0, HEARTH[2] + 1.9]), mv(T_RANUP, T_RANUP + 1.6, [STAIR_X + 0.4, 1.4, -1.0], true)],
	turns: [tn(N407 + 2.5, PI - 0.5), tn(T_HIDE, 0.6), tn(N408 + 1, PI - 0.3), tn(T_GRABARM + 0.3, PI - 0.5)],
	keys: [k(0, SIT()), k(N407 + 0.3, 'idle', 'pop'), k(N407 + 2.4, {ra: [d(80), 0, d(10)], re: [d(30), 0, 0], la: [d(60), 0, d(-10)], le: [d(50), 0, 0]}), k(T_HIDE, {...POINT, ra: [d(90), d(40), d(-6)]}, 'pop'), k(N408 + 0.5, {ra: [d(150), 0, d(10)], re: [d(10), 0, 0]}), k(N409 + 0.2, {ra: [d(60), d(-60), d(-40)], re: [d(10), 0, 0], torso: [0, d(-30), 0]}, 'pop'), k(T_GRABARM, {...SCARED, ra: [d(100), 0, d(10)], re: [d(0), 0, 0]}, 'pop'), k(G403 + 0.5, SCARED)],
	faces: [f(0, 'neutral'), f(T_STEPS, 'shock'), f(N407, 'worried'), f(N409, 'sus'), f(T_GRABARM, 'terror')],
	rHand: (t) => (t > N407 + 2.2 && t < N413 ? <Poker /> : null),
});
reg('gma', 'leoIn', {
	avatar: 'kai', fs: 'leo', start: SOFA_SEAT(0), yaw0: PI, ground: false, vis: [[N405 - 0.05, N415B + 9]],
	posFn: (t) => (t >= N407 + 0.4 ? undefined : SOFA_SEAT(0)), yawFn: (t) => (t < N407 + 0.4 ? PI : undefined),
	moves: [mv(N407 + 0.4, N407 + 0.41, [SOFA[0], 0, SOFA[2] - 0.7]), mv(T_HIDE + 0.2, T_HIDE + 2.0, UNDER, true), mv(T_WRONG, T_WRONG + 1.4, [-2.2, 0, -0.6], true), mv(N415B - 0.3, N415B - 0.29, [STAIR_X + 0.4, 0.84, 1.75])],
	turns: [tn(T_HIDE + 2.05, -PI / 2 - 0.3), tn(T_WRONG + 1.45, -0.49), tn(N415B - 0.28, -PI / 2)],
	keys: [k(0, SIT()), k(N407 + 0.4, 'idle', 'pop'), k(T_HIDE + 2.0, {...SCARED, waist: [d(-20), 0, 0], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], rootY: -0.3}), k(T_WRONG, 'idle'), k(N414, SCARED), k(N415, {la: [d(30), 0, d(-10)], ra: [d(30), 0, d(10)], head: [d(-10), 0, 0]}), k(N415B - 0.3, WRITE, 'pop')],
	faces: [f(0, 'sus'), f(T_STEPS, 'terror'), f(N410, 'shock'), f(N412, 'worried'), f(N414, 'teary'), f(N415, 'think')],
	rHand: (t) => (t > N415B - 0.3 ? <Notebook /> : null),
});
reg('gma', 'zoeIn', {
	avatar: 'zoe', fs: 'zoe', start: SOFA_SEAT(0.8), yaw0: PI, ground: false, vis: [[N406 - 0.05, T_RANUP + 1.8]],
	posFn: (t) => (t >= N407 + 0.4 ? undefined : SOFA_SEAT(0.8)), yawFn: (t) => (t < N407 + 0.4 ? PI : undefined),
	moves: [mv(N407 + 0.4, N407 + 0.41, [SOFA[0] + 0.8, 0, SOFA[2] - 0.7]), mv(T_HIDE + 0.2, T_HIDE + 2.0, [UNDER[0] - 0.1, 0, UNDER[2] + 0.7], true), mv(T_RANUP + 0.1, T_RANUP + 1.7, [STAIR_X + 0.5, 1.4, -0.8], true)],
	turns: [tn(T_HIDE + 2.05, -PI / 2 - 0.5)],
	keys: [k(0, SIT()), k(N407 + 0.4, 'idle', 'pop'), k(T_HIDE + 2.0, {...SCARED, waist: [d(-20), 0, 0], lk: [d(-40), 0, 0], rk: [d(-40), 0, 0], rootY: -0.3})],
	faces: [f(0, 'neutral'), f(T_STEPS, 'terror')],
});
reg('gma', 'maxIn', {avatar: 'jax', fs: 'max', start: [SOFA[0] + 1.9, 0, SOFA[2] - 0.6], yaw0: PI + 0.6, vis: [[N406 - 0.05, N407 + 0.3]], keys: [k(0, FLOOR({head: [d(10), 0, 0]})), k(T_STEPS, FLOOR({...LOOK_UP}))], faces: [f(0, 'neutral')], barks: [[T_STEPS + 0.5, T_STEPS + 1.6]]});
reg('gma', 'momKitchen', {avatar: 'mom', fs: 'mom', start: [KWIN[0] + 0.85, 0, KWIN[2]], yaw0: PI / 2 - 0.4, vis: [[N414 - 0.05, N415]], keys: [k(0, FLOOR({...BARK_SIT, rootY: -2.05}))], faces: [f(0, 'neutral')], barks: [[N414 + 1.0, N414 + 2.2], [N414 + 3.0, N414 + 4.2]]});
// Speed down the chimney
const SP_IN: V3 = [HEARTH[0], 0, HEARTH[2] + 1.0];
reg('gma', 'spdIn', {
	avatar: 'speed_mon', fs: 'speed', start: [HEARTH[0], 0, HEARTH[2] + 0.4], yaw0: 0, vis: [[N408 - 0.05, T_RANUP + 0.6], [N413 + 2, N414 - 0.1]],
	moves: [mv(N408 + 0.6, N408 + 1.4, SP_IN), mv(N409 + 0.2, N409 + 0.9, [SP_IN[0] + 1.2, 0, SP_IN[2] + 0.8]), mv(N413 + 2.0, N413 + 4.6, [STAIR_X + 0.5, 1.6, -1.0], true)],
	turns: [tn(N409 + 1, 0.4), tn(T_SPUN, 0.9), tn(T_SPUN + 0.2, PI / 2 - 0.4 + 0.2), tn(N413 + 2, PI / 2)],
	keys: [k(0, {...FOURS, rootY: -0.8}), k(N408 + 1.2, MONSTER, 'pop'), k(T_GRABARM, GRAB, 'pop'), k(N411, {...MONSTER, la: [d(-10), 0, d(-20)], ra: [d(-10), 0, d(20)]}, 'pop'), k(S401, {...HUNCH, ra: [d(100), 0, d(-10)], re: [d(10), 0, 0], head: [d(20), 0, 0]}, 'pop'), ...Array.from({length: 8}, (_, b) => k(N412 + b * 0.9, b % 2 ? ARGUE2 : ARGUE, 'pop')), k(N413 + 2, FOURS)],
	faces: [f(0, 'glow'), f(N408 + 1, 'wide'), f(N411, 'sus'), f(S401, 'wide'), f(N412, 'sus')], talk: ['s401'], eyes: true,
});
// Day 5 breakfast
const IN5: [number, number] = [N502 - 0.05, N503 - 0.05];
const TS = (dx: number, dz: number): V3 => [TABLE[0] + dx, 0.47, TABLE[2] + dz];
reg('gma', 'momTable', {avatar: 'mom', fs: 'mom', start: TS(-1.15, 0), yaw0: PI / 2, ground: false, vis: [IN5], keys: [k(0, BARK_SIT)], faces: [f(0, 'neutral')], barks: [[T_SYRUP + 0.4, T_SYRUP + 1.4], [T_MAXBACK + 0.6, T_MAXBACK + 1.3], [T_HONEST + 0.4, T_HONEST + 1.2]]});
reg('gma', 'maxTable', {avatar: 'jax', fs: 'max', start: TS(1.15, 0), yaw0: -PI / 2, ground: false, vis: [IN5], keys: [k(0, BARK_SIT)], faces: [f(0, 'smile')], barks: [[T_MAXBACK, T_MAXBACK + 0.8], [T_HONEST, T_HONEST + 0.6], [T_HONEST + 1.3, T_HONEST + 2.0]]});
reg('gma', 'leoTable', {avatar: 'kai', fs: 'leo', start: TS(0, -0.75), yaw0: 0, ground: false, vis: [IN5], keys: [k(0, SIT({rh: [0.3, 0.85, -1.3], hw: [0, 1, 0], head: [d(-10), 0, 0]})), k(T_SYRUP, SIT({head: [d(0), d(-50), 0]})), k(T_MAXBACK + 0.4, SIT({head: [d(0), d(50), 0]})), k(T_HONEST, SIT({head: [d(4), 0, 0], la: [d(30), 0, d(-20)], ra: [d(30), 0, d(20)]}))], faces: [f(0, 'neutral'), f(T_HONEST, 'smile')]});
reg('gma', 'zoeTable', {avatar: 'zoe', fs: 'zoe', start: TS(0.5, -0.75), yaw0: 0, ground: false, vis: [IN5], keys: [k(0, SIT({rh: [0.3, 0.85, -1.3], hw: [0, 1, 0]})), ...Array.from({length: 6}, (_, b) => k(N502 + b * 1.4, SIT({rh: [0.2, 0.85 + (b % 2) * 0.4, -1.1], hw: [0, 1, 0], head: [d(-4), 0, 0]})))], faces: [f(0, 'happy'), f(T_HONEST, 'laugh')]});
reg('gma', 'gmaCook', {avatar: 'grandma', fs: 'gma', start: [-2.7, 0, 2.4], yaw0: PI, vis: [IN5], moves: [mv(N502 + 2.5, N502 + 4.5, [TABLE[0] - 0.3, 0, TABLE[2] - 1.0])], turns: [tn(N502 + 4.6, PI / 2 - 0.4)], keys: [k(0, {rh: [0.2, 0.9, -1.4], hw: [0, 1, 0], head: [d(-20), 0, 0]}), k(N502 + 2.5, {la: [d(60), 0, d(-10)], le: [d(60), 0, 0], ra: [d(60), 0, d(10)], re: [d(60), 0, 0]}), k(N502 + 4.8, {ra: [d(70), 0, d(-10)], re: [d(30), 0, 0]})], faces: [f(0, 'smile')]}, 'stand');

// ---------------------------------------------------------------- scenes
const Pancakes: React.FC = () => (
	<group>
		{[[-0.55, 0], [0.55, 0], [0, -0.32], [0.5, -0.32]].map(([x, z], i) => (
			<group key={i} position={[TABLE[0] + x, 0.83, TABLE[2] + z]}>
				<mesh>
					<cylinderGeometry args={[0.17, 0.17, 0.015, 16]} />
					<meshStandardMaterial color="#f6f4ee" roughness={0.4} />
				</mesh>
				{[0, 1, 2].map((j) => (
					<mesh key={j} position={[0, 0.02 + j * 0.025, 0]}>
						<cylinderGeometry args={[0.11, 0.11, 0.022, 14]} />
						<meshStandardMaterial color="#d49a50" roughness={0.7} />
					</mesh>
				))}
			</group>
		))}
		<mesh position={[TABLE[0] - 0.2, 0.92, TABLE[2] + 0.2]}>
			<cylinderGeometry args={[0.05, 0.06, 0.18, 10]} />
			<meshStandardMaterial color="#8a4a1a" transparent opacity={0.85} roughness={0.2} />
		</mesh>
	</group>
);
const GmaScene: React.FC<{t: number}> = ({t}) => {
	const night = t < N501;
	const lit = !(t >= T_FIREOUT && t < N501);
	const dust = t >= N408 && t < N408 + 2.2 ? cl((t - N408) / 2.2) : 0;
	return (
		<>
			<GmaRoom t={t} night={night} lit={lit} dust={dust} />
			{t >= N502 - 0.1 && t < N503 && <Pancakes />}
			<Cast pl="gma" t={t} night={night && !lit} />
			<Post night={night && !lit} />
		</>
	);
};
const GM = (t: number) => <GmaScene t={t} />;
const SnowScene: React.FC<{t: number; tod: number; focus: V3}> = ({t, tod, focus}) => {
	const build = t < N503 ? (t > N503B + 30 ? 1 : 0) : cl((t - N503) / 4.5);
	const burst = t >= T_CRACK ? cl((t - T_CRACK) / 0.6) : 0;
	const eyes = t >= N508 - 0.05 && t < T_CRACK + 0.1 ? 1 : 0;
	const car = t < N403 ? driveS(t) : parkS(t);
	return (
		<>
			<TodLights tod={tod} focus={focus} area={16} />
			<WinterStreet t={t} night={tod > 1.5 ? 1 : 0} noYardFence>
				<RockingChair p={PORCH_CHAIR} yaw={PI / 2 - 0.2} rock={Math.sin(t * 1.3) * 0.05} />
				{t >= N503 - 0.1 && t < END5 && <Snowman t={t} build={t >= N503 ? build : 0} burst={burst} eyes={eyes} />}
				{t < N404B && <FamilyCar p={car.p} yaw={car.yaw} wheel={t < N403 ? -t * 12 : 0} lights={tod > 0.5} />}
				{t > N505 && t < N507 && <Dog p={[-6.6, 0, 14]} yaw={-PI / 2 + 0.6} headTilt={0.1} faceTex={FACES.get('dog_face')} tail={0} />}
				<Cast pl="snow" t={t} night={tod > 1.5} />
				{SNOW_EXTRAS.map((fn, i) => (
					<React.Fragment key={i}>{fn(t)}</React.Fragment>
				))}
			</WinterStreet>
			<SnowFall t={t} c={[focus[0], 0, focus[2]]} r={10} n={300} />
			<Post night={tod > 1.5} />
		</>
	);
};
export const SNOW_EXTRAS: ((t: number) => React.ReactNode)[] = [];
const SN = (tod: number, focus: V3) => (t: number) => <SnowScene t={t} tod={tod} focus={focus} />;
const TownNight = (t: number) => (
	<>
		{town(false, [2, 1, 4])(t)}
	</>
);
TOWN_EXTRAS.push((t) => (t >= N401 - 2.5 && t < N402B - 0.05 ? <FamilyCar p={(t < N402 + 2.2 ? [-1.75, 0, 2.6] : driveN(t + 0).p) as V3} yaw={PI} wheel={-t * 12} lights /> : null));

// ---------------------------------------------------------------- shots: Day 4
const SD = SN(0, [-7, 0, 1]);
S(N401 - 2.4, drone([st(N401 - 2.4, [0, 1.4, 6], 0.4, 14, 13, {fov: 52, drift: 1})]), 'town', TownNight);
S(N401 + 2.2, onA('town', 'barkN0', N401 + 2.2, {dist: 3.0, yaw: -PI / 2 + 0.3, pitch: 4}), 'town', TownNight);
S(N401 + 3.8, onA('town', 'barkN2', N401 + 3.8, {dist: 3.0, yaw: -PI / 2 - 0.3, pitch: 4}), 'town', TownNight);
S(N402 - 0.05, onA('town', 'momPack', N402, {dist: 3.4, yaw: 0.6, pitch: 8}), 'town', TownNight);
S(N402 + 2.3, chase({target: (t) => [driveN(t).p[0], 1.2, driveN(t).p[2]], yaw: -PI / 2 - 0.9, pitch: 10, dist: 8, fov: 50, smooth: 0.2}), 'town', TownNight);
S(N402B - 0.05, chase({target: (t) => headOf(ALL.snow.maxFront, t, -0.1), yaw: PI - 0.4, pitch: 4, dist: 2.6, fov: 44, smooth: 0.2}), 'snow', SN(1, [1.75, 0, -20]));
S(T_ZSLEEP - 0.05, chase({target: (t) => headOf(ALL.snow.zoeBack, t, -0.1), yaw: PI / 2 + 0.5, pitch: 2, dist: 2.6, fov: 42, smooth: 0.2}), 'snow', SN(1, [1.75, 0, -10]));
S(T_MOUNT - 0.05, chase({target: (t) => [driveS(t).p[0], 1.6, driveS(t).p[2]], yaw: PI + 0.5, pitch: 12, dist: 10, fov: 50, smooth: 0.2}), 'snow', SN(1, [1.75, 0, 0]));
S(N403 - 0.05, drone([st(N403 - 0.05, [-7, 1.6, -0.6], PI / 2 + 0.5, 10, 9, {fov: 52, drift: 1.2})]), 'snow', SD);
S(N403 + 2.6, onTwo('snow', 'leoArr', 'gmaPorch', N403 + 2.6, {dist: 4.2, pitch: 8}), 'snow', SD);
S(G401 - 0.05, onA('snow', 'gmaPorch', G401, {dist: 2.6, pitch: 2, fov: 40}), 'snow', SD);
S(N404 - 0.05, onA('snow', 'leoArr', N404, {dist: 2.8, off: 0.3, pitch: 4}), 'snow', SD);
S(T_GIRL - 0.05, onA('snow', 'gmaPorch', T_GIRL, {dist: 2.8, off: -0.3, pitch: 4}), 'snow', SD);
S(N404B - 0.05, drone([st(N404B - 0.05, [0, 1.3, -0.5], 0.3, 14, 3.6, {fov: 54, drift: 2})]), 'gma', GM);
S(T_PICS - 0.05, onP([HEARTH[0], 2.2, HEARTH[2] + 0.3], 0, 4, 2.6, T_PICS, {fov: 46}), 'gma', GM);
S(T_CLOCK - 0.05, onP([4.3, 2.4, 2.9], -PI / 2 - 0.3, 2, 2.4, T_CLOCK, {fov: 46}), 'gma', GM);
S(G402 - 0.05, onA('gma', 'gmaIn', G402, {dist: 2.6, off: 0, pitch: 4, fov: 40}), 'gma', GM);
S(N405 - 0.05, onA('gma', 'leoIn', N405, {dist: 2.4, yaw: PI + 0.3, pitch: 4, fov: 40}), 'gma', GM);
S(N406 - 0.05, drone([st(N406 - 0.05, [-1.6, 0.9, 0.9], PI - 0.35, 12, 3.0, {fov: 54, drift: 1.2})]), 'gma', GM);
S(T_STEPS - 0.05, SH(drone([st(T_STEPS - 0.05, [-1.6, 1.1, 0.9], PI - 0.6, 18, 3.2, {fov: 52})]), 0.012, T_STEPS + 0.4, T_STEPS + 2.4), 'gma', GM);
S(N407 - 0.05, onA('gma', 'momIn', N407 + 0.5, {dist: 3.0, yaw: PI - 1.2, pitch: 6}), 'gma', GM);
S(T_HIDE - 0.05, onP([UNDER[0] - 0.2, 0.8, UNDER[2] + 0.2], -PI / 2 - 0.5, 6, 2.8, T_HIDE, {fov: 50}), 'gma', GM);
S(N408 - 0.05, SH(onP([HEARTH[0], 0.9, HEARTH[2] + 0.6], 0.25, 6, 3.6, N408, {fov: 52}), 0.02, N408, N408 + 1.2), 'gma', GM);
S(T_FIREOUT - 0.05, onA('gma', 'spdIn', T_FIREOUT + 0.2, {dist: 3.0, yaw: 0.3, pitch: -4, fov: 44}), 'gma', GM);
S(N409 - 0.05, onTwo('gma', 'momIn', 'spdIn', N409 + 0.3, {dist: 3.4, pitch: 10, yaw: 0.1}), 'gma', GM);
S(N410 - 0.05, onA('gma', 'gmaIn', N410, {dist: 2.6, yaw: -0.2, pitch: 6}), 'gma', GM);
S(T_TEA - 0.05, onA('gma', 'gmaIn', T_TEA, {dist: 2.3, yaw: -0.05, pitch: 10, fov: 40}), 'gma', GM);
S(G403 - 0.05, onA('gma', 'gmaIn', G403, {dist: 2.2, yaw: -0.35, pitch: 2, fov: 38}), 'gma', GM);
S(N411 - 0.05, onA('gma', 'spdIn', N411, {dist: 3.2, yaw: 0.5, pitch: -4, fov: 44}), 'gma', GM);
S(S401 - 0.05, SH(onA('gma', 'spdIn', S401, {dist: 2.8, yaw: PI / 2 + 0.7, pitch: -6, fov: 40}), 0.035, S401, S401 + 1.4), 'gma', GM);
S(N412 - 0.05, onTwo('gma', 'gmaIn', 'spdIn', N412, {dist: 4.4, pitch: 8, yaw: 0.4}), 'gma', GM);
S(N412 + 3.0, onA('gma', 'spdIn', N412 + 3.0, {dist: 3.2, yaw: PI / 2 + 0.5, pitch: -2, fov: 44}), 'gma', GM);
S(T_SIPPED - 0.05, onA('gma', 'gmaIn', T_SIPPED, {dist: 2.4, off: 0.2, pitch: 4, fov: 40}), 'gma', GM);
S(N413 - 0.05, onP([3.2, 1.2, -0.4], -PI / 2 + 0.3, 8, 4.2, N413, {fov: 54}), 'gma', GM);
S(T_WRONG - 0.05, run('gma', 'leoIn', {off: 0.4, dist: 2.8, pitch: 6}), 'gma', GM);
S(N414 - 0.05, onA('gma', 'momKitchen', N414, {dist: 2.4, yaw: PI / 2 - 0.2, pitch: 6}), 'gma', GM);
S(N414 + 3.2, onA('gma', 'leoIn', N414 + 3.2, {dist: 2.3, yaw: -1.1, pitch: 4}), 'gma', GM);
S(N415 - 0.05, onA('gma', 'leoIn', N415, {dist: 2.2, yaw: -0.8, pitch: 6, fov: 40}), 'gma', GM);
S(N415B - 0.05, drone([st(N415B - 0.05, [STAIR_X + 0.4, 1.4, 1.7], -PI / 2 + 0.5, 8, 3.2, {fov: 48, drift: 1})]), 'gma', GM);

// ---------------------------------------------------------------- shots: Day 5
const SD5 = SN(0, [SNOWMAN[0], 0, SNOWMAN[2]]);
const SDusk = SN(1, [-7, 0, 3]);
S(N501 - 2.4, drone([st(N501 - 2.4, [-8, 2, 1], PI / 2 + 0.4, 16, 14, {fov: 52, drift: 1})]), 'snow', SD);
S(N502 - 0.05, drone([st(N502 - 0.05, [TABLE[0], 1.0, TABLE[2]], -0.6, 22, 3.2, {fov: 52, drift: 1.2})]), 'gma', GM);
S(T_SYRUP - 0.05, onA('gma', 'momTable', T_SYRUP, {dist: 2.4, yaw: PI / 2 - 0.7, pitch: 6, fov: 42}), 'gma', GM);
S(T_MAXBACK - 0.05, onA('gma', 'maxTable', T_MAXBACK, {dist: 2.4, yaw: -PI / 2 + 0.7, pitch: 6, fov: 42}), 'gma', GM);
S(T_HONEST - 0.05, onTwo('gma', 'momTable', 'maxTable', T_HONEST, {dist: 3.0, pitch: 25, yaw: 0.9}), 'gma', GM);
S(N503 - 0.05, drone([st(N503 - 0.05, [SNOWMAN[0], 1.0, SNOWMAN[2]], PI / 2 + 0.5, 12, 5.2, {fov: 50, drift: 1})]), 'snow', SD5);
S(T_SCARF - 0.05, onTwo('snow', 'zoeSnow', 'leoSnow', T_SCARF, {dist: 3.6, pitch: 8, yaw: PI / 2 + 0.2}), 'snow', SD5);
S(N503B - 0.05, onA('snow', 'zoeSnow', N503B, {dist: 2.6, pitch: 6}), 'snow', SD5);
S(T_FORGOT - 0.05, onA('snow', 'leoSnow', T_FORGOT, {dist: 2.6, pitch: 4}), 'snow', SD5);
S(N504 - 0.05, onA('snow', 'leoSnow', N504 + 0.3, {dist: 2.4, pitch: 2, fov: 40}), 'snow', SD5);
S(N505 - 0.05, onA('snow', 'momWin', N505 + 0.2, {dist: 3.0, yaw: PI / 2 + 0.2, pitch: 4}), 'snow', SD5);
S(T_MOMMAX - 0.05, onA('snow', 'maxYard', T_MOMMAX, {dist: 2.6, off: 0.2, pitch: 6}), 'snow', SD5);
S(T_MOMMAX + 2.0, onP([-6.6, 0.5, 14], -PI / 2 + 0.6 + 0.2, 6, 2.4, T_MOMMAX + 2.0, {fov: 44}), 'snow', SD5);
S(N506 - 0.05, onA('snow', 'leoSnow', N506, {dist: 2.6, pitch: 4}), 'snow', SD5);
S(T_COULD - 0.05, onA('snow', 'maxYard', T_COULD, {dist: 2.4, pitch: 4, fov: 42}), 'snow', SD5);
S(N507 - 0.05, onTwo('snow', 'maxYard', 'leoSnow', N507, {dist: 4.0, pitch: 10, yaw: PI / 2 - 0.3}), 'snow', SD5);
S(T_PULL - 0.05, onTwo('snow', 'leoSnow', 'zoeSnow', T_PULL + 0.3, {dist: 3.4, pitch: 6, yaw: PI / 2 + 0.2}), 'snow', SD5);
S(N508 - 0.05, onP([SNOWMAN[0], 1.4, SNOWMAN[2]], PI / 2, 2, 2.6, N508, {fov: 40, push: -0.2}), 'snow', SD5);
S(T_CRACK - 0.05, SH(onP([SNOWMAN[0], 1.4, SNOWMAN[2]], PI / 2 + 0.3, 2, 5.0, T_CRACK, {fov: 50, rise: 0.25}), 0.03, T_CRACK, T_CRACK + 1.0), 'snow', SD5);
S(T_STOODUP - 0.05, onA('snow', 'spdSnow', T_STOODUP, {dist: 3.6, yaw: PI / 2 + 0.2, pitch: -10, fov: 44}), 'snow', SD5);
S(N509 - 0.05, onA('snow', 'leoSnow', N509, {dist: 2.6, yaw: -1.5, pitch: 4}), 'snow', SD5);
S(L501 - 0.05, onA('snow', 'leoSnow', L501, {dist: 2.4, yaw: -1.5, pitch: 2, fov: 40}), 'snow', SD5);
S(N510 - 0.05, onA('snow', 'spdSnow', N510, {dist: 2.8, yaw: PI / 2 + 0.9, pitch: -4, fov: 40}), 'snow', SD5);
S(S501 - 0.05, onA('snow', 'spdSnow', S501, {dist: 2.4, yaw: PI / 2 + 0.4, pitch: -4, fov: 38}), 'snow', SD5);
S(N511 - 0.05, drone([st(N511 - 0.05, [-9.5, 1.0, 13], 0.4, 10, 9.0, {fov: 50, drift: 1})]), 'snow', SN(0, [-12, 0, 18]));
S(N511 + 2.6, run('snow', 'spdSnow', {off: 0.0, dist: 4.6, pitch: 12}), 'snow', SN(0, [-12, 0, 18]));
S(T_TREES - 0.05, run('snow', 'leoSnow', {off: 0.5, dist: 3.6, pitch: 6}), 'snow', SN(0, [-18, 0, 24]));
S(N512 - 0.05, drone([st(N512 - 0.05, [-9.5, 1.0, 13], 0.4, 10, 9.0, {fov: 50, drift: 1})]), 'snow', SN(0, [-12, 0, 18]));
S(N512 + 1.9, onP([-15.5, 1.2, 21.8], 0.8, 12, 7.5, N512, {fov: 50}), 'snow', SN(0, [-18, 0, 24]));
S(N513 - 0.05, onA('snow', 'leoSnow', N513 + 0.4, {dist: 3.0, yaw: PI + 0.6, pitch: 4}), 'snow', SN(0, [-19, 0, 25]));
S(T_LIFT - 0.05, onTwo('snow', 'spdSnow', 'leoHeld', T_LIFT + 0.3, {dist: 4.6, pitch: 2, yaw: PI / 2 + 0.9}), 'snow', SN(0, [-19, 0, 25]));
S(T_LOOKED - 0.05, onTwo('snow', 'spdSnow', 'leoHeld', T_LOOKED, {dist: 3.8, pitch: 2, yaw: 1.6}), 'snow', SN(0, [-19, 0, 25]));
S(S502 - 0.05, onTwo('snow', 'spdSnow', 'leoHeld', S502, {dist: 4.6, pitch: 4}), 'snow', SN(0, [-19, 0, 25]));
S(N514 - 0.05, onP([-19.4, 0.6, 25.4], PI / 2 + 0.7, 14, 4.6, N514, {fov: 50}), 'snow', SN(0, [-19, 0, 25]));
S(T_ZPORCH - 0.05, onA('snow', 'zoePorch', T_ZPORCH + 0.3, {dist: 2.8, yaw: PI / 2 + 0.5, pitch: 6}), 'snow', SDusk);
S(T_ZPORCH + 3.0, onP([SNOWMAN[0], 0.6, SNOWMAN[2]], PI / 2 - 0.4, 10, 3.6, T_ZPORCH + 3.0, {fov: 46}), 'snow', SDusk);
S(N515 - 0.05, onA('snow', 'leoSnow', N515, {dist: 2.8, yaw: PI / 2 - 0.1, pitch: 8}), 'snow', SDusk);
S(N515B - 0.05, drone([st(N515B - 0.05, [-6.8, 0.6, 2.4], PI / 2 + 0.3, 12, 5.0, {fov: 50, drift: 1.5}), st(N515B + 4.0, [-6.8, 0.8, 2.4], PI / 2 - 0.3, 22, 9.0, {fov: 50})]), 'snow', SDusk);
void [LIE, SIP, ctex, glow, onTwo, TownNight, GDOOR, WRITE, Notebook];

export const SNOWSCENE = SN;
