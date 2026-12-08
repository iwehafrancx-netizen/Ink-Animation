/**
 * Part 3 (148 - 239 s): the old farmhouse and the attic with the round window; IShowSpeed's hat over the corn;
 * dinner with Doug (cowboy hat, peas); the first night: crickets stop, sniffing under the window, the climb, two
 * yellow lights and a grin at the glass; morning: handprints on the second floor, trainers gone; breakfast.
 */
import React from 'react';
import {d, drone, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, S, SH, st, tn, WT, FOURS, SIT, FLOOR, H, headOf, ALL} from './core';
import {ARMS, CLING} from './common';
import {farm} from './scenes';
import {HOUSE, POLE, ROAD_Z, ROUND_WIN} from './World';
import {G} from './Glb';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
const F = HOUSE.floor;
const A = HOUSE.attic;
// ---------------------------------------------------------------- times
const N021 = LS('n021');
const T_ROOM = WT('n021', 'my');
const T_ROUND = WT('n021', 'with');
const T_LOOKED = WT('n021', 'that');
const N022 = LS('n022');
const T_HAT = WT('n022', "ishowspeed's");
const T_TURN = WT('n022', 'turned') - 0.1;
const N023 = LS('n023');
const T_DOUG = WT('n023', 'doug', 5);
const T_COWBOY = WT('n023', 'he');
const T_SCARED = WT('n023', 'and');
const D001 = LS('d001');
const T_SACK = WT('d001', "that's");
const G005 = LS('g005');
const N024 = LS('n024');
const T_PUT = WT('n024', 'put');
const T_LOVED = WT('n024', 'he');
const T_TOLD = WT('n024', 'he', 12);
const N025 = LS('n025');
const T_QUIET = WT('n025', 'the');
const T_CARS = WT('n025', 'no');
const T_CRICK = WT('n025', 'just');
const N026 = LS('n026');
const N027 = LS('n027');
const T_SLOW = WT('n027', 'slow');
const T_DOG = WT('n027', 'like');
const N028 = LS('n028');
const T_FROMWIN = WT('n028', 'then');
const N029 = LS('n029');
const T_GAP = WT('n029', 'and');
const T_LIGHTS = WT('n029', 'two');
const T_ROUNDY = WT('n029', 'round');
const T_GRIN = WT('n029', 'and', 25);
const N030 = LS('n030');
const T_OPEN = WT('n030', 'when');
const N031 = LS('n031');
const T_LONG = WT('n031', 'long');
const T_SECOND = WT('n031', 'my');
const N032 = LS('n032');
const L003 = LS('l003');
const G006 = LS('g006');
const L004 = LS('l004');
const G007 = LS('g007');
const T_EGGS = WT('g007', 'eat');
const N033 = LS('n033');
const N034 = LS('n034');

// ---------------------------------------------------------------- places
const SEAT_LEO: V3 = [0.15, F, -3.12];
const SEAT_GD: V3 = [1.45, F, -3.12];
const SEAT_DOUG: V3 = [1.45, F, -1.48];
const TABLE_Y = F + 0.77;
const HAT_SPOT: V3 = [0.6, TABLE_Y, -2.15];
const BED_HIPS: V3 = [-2.4, A + 0.52, -3.3];
const BED_HEAD: V3 = [-2.4, A + 0.78, -3.95];
const WIN_OUT: V3 = [ROUND_WIN[0], ROUND_WIN[1], ROUND_WIN[2] - 1.0];

// ---------------------------------------------------------------- poses
const EAT: P = SIT({rh: [0.25, 0.85, -1.25], hw: [0, 1, 0], head: [d(-14), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]});
const EAT_UP: P = SIT({rh: [0.2, 1.3, -0.75], hw: [0, 1, 0], head: [d(-2), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]});
const SIT_TALK: P = SIT({ra: [d(70), 0, d(30)], re: [d(40), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0], head: [d(4), 0, d(-6)]});
const SIT_WIDE: P = SIT({la: [d(110), 0, d(-60)], le: [d(20), 0, 0], ra: [d(110), 0, d(60)], re: [d(20), 0, 0], torso: [d(-12), 0, 0], head: [d(14), 0, 0]});
const SIT_POINT: P = SIT({ra: [d(85), d(-10), d(-6)], re: [d(6), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0], head: [d(2), 0, 0], torso: [d(6), 0, 0]});
const SIT_LAUGH: P = SIT({torso: [d(-16), 0, 0], head: [d(20), 0, 0], la: [d(60), 0, d(-20)], le: [d(70), 0, 0], ra: [d(60), 0, d(20)], re: [d(70), 0, 0]});
const SIT_HAT_OFF: P = SIT({ra: [d(165), 0, d(10)], re: [d(30), 0, 0], head: [d(-4), 0, 0]});
const SIT_HAT_DOWN: P = SIT({rh: [-0.3, 0.85, -1.4], hw: [0, 1, 0], head: [d(-20), d(14), 0], torso: [d(8), 0, 0]});
const SIT_STROKE: P = SIT({rh: [-0.55, 0.9, -1.35], hw: [0, 1, 0], head: [d(-22), d(20), 0], torso: [d(10), d(8), 0]});
const SIT_STERN: P = SIT({la: [d(40), 0, d(4)], le: [d(50), 0, 0], ra: [d(40), 0, d(-4)], re: [d(50), 0, 0], head: [d(-4), d(30), 0]});
const SIT_FORK: P = SIT({ra: [d(70), d(-20), d(-10)], re: [d(30), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0], head: [d(-2), d(20), 0]});
const SIT_UPSET: P = SIT({la: [d(70), 0, d(-30)], le: [d(40), 0, 0], ra: [d(70), 0, d(30)], re: [d(40), 0, 0], head: [d(6), d(-20), 0], torso: [d(-6), 0, 0]});
const LIE = (o: P = {}): P => FLOOR({torso: [d(84), 0, 0], ll: [d(2), 0, d(-3)], rl: [d(2), 0, d(3)], lk: [0, 0, 0], rk: [0, 0, 0], head: [d(-4), 0, 0], la: [d(8), 0, d(-6)], ra: [d(8), 0, d(6)], ...o});
const LIE_UP: P = LIE({head: [d(-4), 0, 0]});
const LIE_WIN: P = LIE({head: [d(10), d(45), 0]});
const LIE_WALL: P = LIE({head: [d(-4), d(-70), 0], torso: [d(84), d(-30), 0]});
const LIE_HIDE: P = LIE({head: [d(-10), d(35), 0]});
const BAG: P = {la: [d(60), 0, d(-10)], le: [d(40), 0, 0], ra: [d(60), 0, d(10)], re: [d(40), 0, 0], head: [d(-14), 0, 0], waist: [d(-14), 0, 0]};
const LOOK_FLOOR: P = {head: [d(-35), 0, 0], la: [d(14), 0, d(-8)], ra: [d(14), 0, d(8)], waist: [d(-10), 0, 0]};
const SNIFF: P = {...FOURS, head: [d(50), d(25), 0]};
const SNIFF2: P = {...FOURS, head: [d(42), d(-25), d(8)], waist: [d(-76), 0, 0]};

// ---------------------------------------------------------------- cast
// arrival at the house at sunset: Grandad + Leo walk up the steps
reg('farm', 'gHome', {avatar: 'grandad', fs: 'grandad', start: [1.4, 0, HOUSE.z1 + 7], yaw0: PI, vis: [[N021 - 0.1, T_ROOM]], moves: [mv(N021, T_ROOM - 0.1, [0.5, F, HOUSE.z1 + 0.8])], keys: [k(0, 'idle')], faces: [f(0, 'neutral')], hat: 'flat'});
reg('farm', 'leoHome', {avatar: 'kai', fs: 'leo', start: [-0.4, 0, HOUSE.z1 + 8.2], yaw0: PI, vis: [[N021 - 0.1, T_ROOM]], moves: [mv(N021 + 0.4, T_ROOM - 0.1, [-0.5, F, HOUSE.z1 + 1.6])], keys: [k(0, {la: [d(20), 0, d(-6)], ra: [d(40), 0, d(10)], re: [d(60), 0, 0], head: [d(14), 0, 0]})], faces: [f(0, 'sus')]});
// in the attic: puts his bag down, then in bed
reg('farm', 'leoAttic', {avatar: 'kai', fs: 'leo', start: [-1.2, A, -1.7], yaw0: -PI / 2 - 0.6, ground: false, vis: [[T_ROOM - 0.1, N022]], turns: [tn(T_ROUND, PI)], keys: [k(0, BAG), k(T_ROUND, {head: [d(26), 0, 0]})], faces: [f(0, 'sus'), f(T_ROUND, 'worried')]});
const W_BED1: [number, number] = [N022 - 0.1, N023];
const W_BED2: [number, number] = [N025 - 0.1, N031];
reg('farm', 'leoBed', {
	avatar: 'kai', fs: 'leo', start: BED_HIPS, yaw0: 0, ground: false, vis: [W_BED1, W_BED2],
	keys: [
		k(0, LIE_WIN), k(T_TURN, LIE_WALL), k(N025, LIE_UP), k(N026, LIE_WIN, 'pop'), k(N028, LIE_WIN),
		k(N029, LIE_HIDE), k(N030, LIE_HIDE), k(T_OPEN, LIE_WIN),
	],
	faces: [f(0, 'worried'), f(T_TURN, 'sus'), f(N025, 'worried'), f(N026, 'shock'), f(N027, 'terror'), f(T_GAP, 'terror'), f(N030 + 0.1, 'sleep'), f(T_OPEN, 'shock')],
});
// dinner (dusk) and breakfast (morning): same chairs
const W_DIN: [number, number] = [N023 - 0.1, N025];
const W_BRK: [number, number] = [L003 - 0.1, N034];
const W_DOUG: [number, number] = W_DIN;
reg('farm', 'leoTable', {
	avatar: 'kai', fs: 'leo', start: SEAT_LEO, yaw0: 0, ground: false, vis: [W_DIN, W_BRK],
	keys: [k(0, EAT), k(D001, SIT({head: [d(4), d(-30), 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]})), k(T_SACK, SIT_UPSET), k(N024, EAT), k(T_PUT, SIT({head: [d(-10), d(-20), 0]})), k(N025 - 0.5, EAT),
		k(L003, SIT_TALK, 'pop'), k(G006, SIT({head: [d(4), d(-40), 0]})), k(L004 - 0.05, SIT_WIDE, 'pop'), k(G007, SIT_UPSET), k(N033, EAT)],
	faces: [f(0, 'sus'), f(D001, 'worried'), f(T_SACK, 'sus'), f(N024, 'smile'), f(T_LOVED, 'neutral'), f(L003, 'worried'), f(L004, 'shock'), f(G007, 'worried'), f(N033, 'sus')],
	talk: ['l003', 'l004'],
});
reg('farm', 'gTable', {
	avatar: 'grandad', fs: 'grandad', start: SEAT_GD, yaw0: 0, ground: false, vis: [W_DIN, W_BRK],
	keys: [k(0, EAT), k(N023 + 0.6, EAT_UP), k(N023 + 1.2, EAT), k(D001 + 0.4, SIT({head: [d(-14), d(-10), 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]})), k(G005, SIT_STERN, 'pop'), k(N024, EAT), k(N024 + 2.5, EAT_UP), k(N024 + 3.1, EAT),
		k(L003, EAT_UP), k(G006, SIT({head: [d(-2), d(30), 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]})), k(G007, EAT), k(T_EGGS - 0.05, SIT_FORK, 'pop'), k(N033, EAT), k(N033 + 0.9, EAT_UP), k(N033 + 1.5, EAT)],
	faces: [f(0, 'neutral'), f(D001, 'sus'), f(G005, 'sus'), f(N024, 'neutral'), f(L003, 'neutral'), f(G007, 'smile'), f(N033, 'neutral')],
	talk: ['g005', 'g006', 'g007'], hat: 'flat',
});
reg('farm', 'dougTable', {
	avatar: 'doug', fs: 'doug', start: SEAT_DOUG, yaw0: PI, ground: false, vis: [W_DOUG],
	keys: [k(0, EAT), k(T_DOUG - 0.05, SIT({ra: [d(150), 0, d(30)], re: [d(20), 0, 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0], head: [d(6), d(-14), 0]}), 'pop'), k(T_COWBOY, SIT({ra: [d(150), 0, d(-20)], re: [d(60), 0, 0], head: [d(-4), 0, 0]}), 'pop'), k(T_SCARED, SIT_LAUGH, 'pop'),
		k(D001, SIT_WIDE, 'pop'), k(D001 + 1.4, SIT_LAUGH), k(T_SACK, SIT_POINT, 'pop'), k(G005 + 0.3, EAT), k(T_PUT - 0.35, SIT_HAT_OFF, 'pop'), k(T_PUT + 0.25, SIT_HAT_DOWN), k(T_LOVED, SIT_STROKE), k(N025 - 0.5, EAT),
		k(L003, EAT), k(L004, SIT({head: [d(4), d(30), 0], la: [d(40), 0, d(4)], le: [d(50), 0, 0]})), k(N033, EAT)],
	faces: [f(0, 'smile'), f(T_SCARED, 'laugh'), f(D001, 'joy'), f(D001 + 1.4, 'laugh'), f(T_SACK, 'smile'), f(G005 + 0.2, 'sus'), f(N024, 'happy'), f(T_LOVED, 'smile'), f(L003, 'neutral'), f(L004, 'sus')],
	talk: ['d001'],
	hat: (t) => (t >= T_PUT && t < L003 - 1 ? undefined : 'cowboy'),
});
// IShowSpeed: on his pole at sunset (hat over the corn), then by the house at night: sniffing, climbing, at the window
const SP: V3 = [POLE[0], 0.7, POLE[2]];
reg('farm', 'spdEve', {avatar: 'speed_crow', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[N021 - 0.1, N023]], keys: [k(0, ARMS(6)), k(T_HAT, ARMS(2, -20))], faces: [f(0, 'neutral'), f(T_HAT, 'l')], hat: 'straw', straw: true, fingers: true, pole: true});
const SNIFF_P: V3 = [1.6, 0, HOUSE.z0 - 1.5];
reg('farm', 'spdNight', {
	avatar: 'speed_crow', fs: 'crowN', start: SNIFF_P, yaw0: -PI / 2 - 0.3, ground: false, vis: [[N027 - 0.1, T_OPEN - 0.1]],
	moves: [mv(N027 + 0.2, T_SLOW, [0.9, 0, HOUSE.z0 - 1.3]), mv(T_SLOW + 0.3, T_DOG + 0.3, [0.2, 0, HOUSE.z0 - 1.1]), mv(T_FROMWIN, N029 - 0.1, [WIN_OUT[0], 2.15, HOUSE.z0 - 1.05])],
	turns: [tn(T_FROMWIN - 0.2, 0)],
	keys: [k(0, SNIFF), k(T_SLOW, SNIFF2), k(T_SLOW + 0.9, SNIFF), k(T_DOG, SNIFF2), k(T_DOG + 1.0, SNIFF), k(T_FROMWIN - 0.1, CLING, 'pop'), k(T_FROMWIN + 0.5, {...CLING, la: [d(120), 0, d(20)], ra: [d(150), 0, d(-30)]}), k(T_FROMWIN + 1.0, CLING),
		k(N029 - 0.1, {la: [d(150), 0, d(-40)], le: [d(30), 0, 0], ra: [d(150), 0, d(40)], re: [d(30), 0, 0], head: [d(-4), 0, d(8)], ll: [d(20), 0, 0], lk: [d(-30), 0, 0]}), k(T_GRIN, {la: [d(150), 0, d(-40)], le: [d(30), 0, 0], ra: [d(150), 0, d(40)], re: [d(30), 0, 0], head: [d(-2), 0, d(-12)]})],
	faces: [f(0, 'sniff'), f(T_FROMWIN, 'glow'), f(T_GRIN - 0.1, 'glow')],
	hat: 'straw', straw: true, fingers: true, eyes: (t) => (t > T_FROMWIN ? 0.45 : 0.3),
});
// morning on the porch: Leo looks at the empty spot where his trainers were
reg('farm', 'leoPorch', {avatar: 'kai', fs: 'leo', start: [-1.5, F, HOUSE.z1 + 1.5], yaw0: PI + 0.2, ground: false, vis: [[N032 - 0.1, L003]], keys: [k(0, LOOK_FLOOR), k(N032 + 1.2, {...LOOK_FLOOR, head: [d(-20), d(40), 0]})], faces: [f(0, 'shock'), f(N032 + 1.2, 'worried')]});

// ---------------------------------------------------------------- props
const Plate: React.FC<{p: V3; food: 'peas' | 'eggs'}> = ({p, food}) => (
	<group position={p}>
		<mesh position={[0, 0.01, 0]} receiveShadow>
			<cylinderGeometry args={[0.13, 0.11, 0.02, 20]} />
			<meshStandardMaterial color="#f4f1ea" roughness={0.4} />
		</mesh>
		{food === 'peas'
			? Array.from({length: 14}, (_, i) => (
					<mesh key={i} position={[Math.cos(i * 2.4) * 0.05 * ((i % 4) / 3 + 0.3), 0.032, Math.sin(i * 2.4) * 0.05 * ((i % 4) / 3 + 0.3)]}>
						<sphereGeometry args={[0.012, 6, 5]} />
						<meshStandardMaterial color="#5c9a32" roughness={0.6} />
					</mesh>
				))
			: [-0.04, 0.045].map((x, i) => (
					<group key={i} position={[x, 0.024, i * 0.02]}>
						<mesh rotation={[-PI / 2, 0, 0]}>
							<circleGeometry args={[0.05, 14]} />
							<meshStandardMaterial color="#fbfaf4" roughness={0.5} />
						</mesh>
						<mesh position={[0, 0.006, 0]} scale={[1, 0.5, 1]}>
							<sphereGeometry args={[0.02, 10, 8]} />
							<meshStandardMaterial color="#f2a81c" roughness={0.3} />
						</mesh>
					</group>
				))}
		{/* potatoes / toast on the side */}
		<mesh position={[0.06, 0.035, -0.05]} scale={[1, 0.6, 0.8]}>
			<sphereGeometry args={[0.03, 8, 6]} />
			<meshStandardMaterial color={food === 'peas' ? '#d9b46a' : '#c8894a'} roughness={0.8} />
		</mesh>
	</group>
);
const plates = (food: 'peas' | 'eggs') => (
	<>
		<Plate p={[SEAT_LEO[0], TABLE_Y, -2.68]} food={food} />
		<Plate p={[SEAT_GD[0], TABLE_Y, -2.68]} food={food} />
		<Plate p={[SEAT_DOUG[0], TABLE_Y, -1.92]} food={food} />
		<Plate p={[SEAT_LEO[0], TABLE_Y, -1.92]} food={food} />
	</>
);
/** Leo's backpack on the bed */
const Backpack: React.FC = () => (
	<group position={[-1.9, A + 0.62, -2.6]} rotation={[0.2, 0.6, 0]}>
		<mesh castShadow>
			<boxGeometry args={[0.32, 0.4, 0.18]} />
			<meshStandardMaterial color="#2f6fb0" roughness={0.7} />
		</mesh>
		<mesh position={[0, -0.06, 0.1]}>
			<boxGeometry args={[0.24, 0.18, 0.05]} />
			<meshStandardMaterial color="#235a92" roughness={0.7} />
		</mesh>
	</group>
);
/** the quilt on Leo's bed: k = 0 over his legs and body, 1 pulled over his head (a gap for one eye) */
const Quilt: React.FC<{k: number}> = ({k: q}) => {
	const z0 = -3.15 - q * 0.3;
	const z1 = -2.05;
	return (
		<mesh position={[-2.4, A + 0.9 + q * 0.1, (z0 + z1) / 2]} castShadow>
			<boxGeometry args={[0.98, 0.18 + q * 0.1, z1 - z0]} />
			<meshStandardMaterial color="#6d7fbf" roughness={0.9} />
		</mesh>
	);
};
const quiltAt = (t: number) => (t >= N029 + 0.3 && t < T_OPEN ? Math.min(1, (t - N029 - 0.3) / 0.6) : 0);
/** the hat on the dinner table */
const TableHat: React.FC = () => <G id="cowboyhat" p={HAT_SPOT} yaw={0.6} s={0.9 / 0.44} />;

// ---------------------------------------------------------------- scenes
const ATTIC = (tod: 'pink' | 'night' | 'dawn', lamps = 0.55) => (t: number) =>
	farm(tod, [-1.5, A, -2.5], {area: 10, house: {lamps, attic: <><Backpack /><Quilt k={quiltAt(t)} /></>}})(t);
const KITCHEN = (tod: 'dusk' | 'day') => (t: number) =>
	farm(tod, [0.8, F, -2.3], {area: 10, house: {lamps: tod === 'dusk' ? 1 : 0.4, kitchen: <>{plates(tod === 'dusk' ? 'peas' : 'eggs')}{tod === 'dusk' && t >= T_PUT + 0.1 && <TableHat />}</>}})(t);
const NIGHT_OUT = (focus: V3, wind = 0.25) => (t: number) => farm('night', focus, {area: 14, wind, house: {lamps: 0.3}})(t);
/** clamp a camera into a box (inside rooms) */
const inBox = (cam: CamFn, lo: V3, hi: V3): CamFn => (t) => {
	const p = cam(t);
	return {...p, pos: [Math.min(hi[0], Math.max(lo[0], p.pos[0])), Math.min(hi[1], Math.max(lo[1], p.pos[1])), Math.min(hi[2], Math.max(lo[2], p.pos[2]))]};
};
const KBOX: [V3, V3] = [[-3.6, F + 0.8, -4.2], [3.6, HOUSE.ceil - 0.25, -0.3]];
const ABOX: [V3, V3] = [[-1.9, A + 0.7, -4.6], [1.9, A + 2.1, 4.6]];
const K = (cam: CamFn) => inBox(cam, KBOX[0], KBOX[1]);
const AT = (cam: CamFn) => inBox(cam, ABOX[0], ABOX[1]);
const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};

// ---------------------------------------------------------------- shots
// n021: the old house at sunset, Grandad + Leo walk up; the attic; the round window; out over the field
S(N021 - 0.05, onP([0, 2.2, HOUSE.z1 + 2], 0.45, 8, 15, N021, {fov: 48, push: -0.6}), 'farm', farm('pink', [0, 0, HOUSE.z1], {area: 16, house: {door: 0.7}}));
S(T_ROOM - 0.05, AT(fixed([-0.9, A + 1.6, -3.3], H('farm', 'leoAttic', -0.3), 52, [0.06, 0, 0.06], T_ROOM)), 'farm', ATTIC('pink', 0.6));
S(T_ROUND - 0.05, AT(fixed([0.2, A + 1.8, -2.2], [0, ROUND_WIN[1], ROUND_WIN[2]], 48, [0, 0, -0.28], T_ROUND)), 'farm', ATTIC('pink', 0.6));
S(T_LOOKED - 0.05, fixed([0, ROUND_WIN[1] - 0.05, ROUND_WIN[2] + 0.35], [0, 2.4, -24], 44, [0, 0, 0], T_LOOKED), 'farm', ATTIC('pink', 0.6));
// n022: from the bed: the hat sticking out of the corn; turns to the wall
S(N022 - 0.05, AT(fixed([0.6, A + 2.0, -1.2], BED_HEAD, 50, [0.05, 0, 0], N022)), 'farm', ATTIC('pink', 0.5));
S(T_HAT - 0.05, fixed([0.22, ROUND_WIN[1] + 0.2, ROUND_WIN[2] + 0.4], H('farm', 'spdEve', 0.35), 7.5, [0, 0, 0], T_HAT), 'farm', ATTIC('pink', 0.5));
S(T_TURN - 0.05, AT(fixed([0.4, A + 2.15, -1.6], BED_HEAD, 46, [0, 0, 0.03], T_TURN)), 'farm', ATTIC('pink', 0.5));
// n023: dinner with Doug: wide; Doug; the hat; scared of nothing
S(N023 - 0.05, K(fixed([3.3, 2.75, -0.45], [0.8, 1.0, -2.3], 54, [0, 0, 0], N023)), 'farm', KITCHEN('dusk'));
S(T_DOUG - 0.05, K(fixed([-1.5, 1.75, -2.85], H('farm', 'dougTable', -0.15), 46, [0, 0, 0.04], T_DOUG)), 'farm', KITCHEN('dusk'));
S(T_COWBOY - 0.05, K(fixed([-1.6, 1.75, -2.5], H('farm', 'dougTable', 0.2), 24, [0, 0.02, 0], T_COWBOY)), 'farm', KITCHEN('dusk'));
S(T_SCARED - 0.05, K(fixed([-1.7, 2.3, -2.2], H('farm', 'dougTable', -0.2), 40, [0, 0, 0.05], T_SCARED)), 'farm', KITCHEN('dusk'));
// d001 / g005
S(D001 - 0.05, K(fixed([-0.6, 2.1, -3.95], H('farm', 'dougTable', -0.2), 40, [0.03, 0, 0], D001)), 'farm', KITCHEN('dusk'));
S(T_SACK - 0.05, K(fixed([-2.6, 1.9, -1.0], [0.6, 1.25, -2.4], 50, [0, 0, -0.05], T_SACK)), 'farm', KITCHEN('dusk'));
S(G005 - 0.05, K(fixed([2.9, 1.65, -1.0], H('farm', 'gTable', -0.15), 42, [0, 0, 0], G005)), 'farm', KITCHEN('dusk'));
// n024: the wink, the hat on the table, the hat close-up (orbit)
S(N024 - 0.05, K(fixed([-1.5, 1.75, -2.85], H('farm', 'dougTable', -0.15), 44, [0, 0, 0.03], N024)), 'farm', KITCHEN('dusk'));
S(T_LOVED - 0.05, K(fixed([-0.9, F + 1.45, -1.0], [HAT_SPOT[0], HAT_SPOT[1] + 0.18, HAT_SPOT[2]], 40, [0.06, 0, -0.04], T_LOVED)), 'farm', KITCHEN('dusk'));
S(T_TOLD - 0.05, K((t) => lookFrom([HAT_SPOT[0], HAT_SPOT[1] + 0.15, HAT_SPOT[2]], 2.4 + (t - T_TOLD) * 0.22, 20, 2.1, 42)), 'farm', KITCHEN('dusk'));
// n025: can't sleep; quiet farm; empty road; crickets + wind in the corn
S(N025 - 0.05, AT(fixed([-0.5, A + 1.7, -2.6], BED_HEAD, 46, [0, -0.02, 0], N025)), 'farm', ATTIC('night'));
S(T_QUIET - 0.05, drone([st(T_QUIET - 0.05, [0, 2, -6], 0.6, 28, 40, {fov: 50}), st(T_CARS - 0.1, [0, 2, -6], 0.45, 26, 36, {fov: 50, fly: 0.3})]), 'farm', NIGHT_OUT([0, 0, 0]));
S(T_CARS - 0.05, onP([-6, 1.2, ROAD_Z + 1], -PI / 2 + 0.2, 4, 14, T_CARS, {fov: 44, push: -0.4}), 'farm', NIGHT_OUT([0, 0, ROAD_Z]));
S(T_CRICK - 0.05, drone([st(T_CRICK - 0.05, [-12, 1.6, -36], 0.3, 4, 4.5, {fov: 50, creep: 0.4, drift: 3})]), 'farm', NIGHT_OUT([-12, 0, -36], 0.9));
// n026: the crickets stop (Leo's eyes open wide)
S(N026 - 0.05, AT(fixed([-1.25, A + 1.45, -3.45], BED_HEAD, 38, [0, 0, 0], N026)), 'farm', ATTIC('night'));
// n027: sniffing under the window
S(N027 - 0.05, onP([1.2, 0.6, HOUSE.z0 - 1.4], PI - 0.7, 2, 5.5, N027, {fov: 44, push: -0.3}), 'farm', NIGHT_OUT([1, 0, HOUSE.z0 - 1]));
S(T_SLOW - 0.05, onP([1.0, 1.3, HOUSE.z0 - 1.0], PI - 1.0, 6, 4.0, T_SLOW, {fov: 44, drift: 0.04}), 'farm', NIGHT_OUT([1, 0, HOUSE.z0 - 1]));
S(T_DOG - 0.05, onP([0.4, 0.7, HOUSE.z0 - 1.2], 2.4, 4, 4.2, T_DOG, {fov: 44, drift: 0.05}), 'farm', NIGHT_OUT([1, 0, HOUSE.z0 - 1]));
// n028: Leo listens; it comes from the window (he climbs)
S(N028 - 0.05, AT(fixed([-0.4, A + 1.7, -1.6], [-1.2, A + 1.3, -4.0], 50, [0, 0, 0], N028)), 'farm', ATTIC('night'));
S(T_FROMWIN - 0.05, onP([0, 3.2, HOUSE.z0], PI + 0.25, -12, 10, T_FROMWIN, {fov: 50, push: -0.3}), 'farm', NIGHT_OUT([0, 0, HOUSE.z0]));
// n029: under the blanket, one eye; two lights; round + yellow; the grin
S(N029 - 0.05, AT(fixed([-0.7, A + 1.5, -2.8], BED_HEAD, 46, [0, 0, 0], N029)), 'farm', ATTIC('night'));
S(T_GAP - 0.05, AT(fixed([-1.0, A + 1.5, -3.2], BED_HEAD, 28, [0, 0, 0], T_GAP)), 'farm', ATTIC('night'));
S(T_LIGHTS - 0.05, AT(fixed([-2.3, A + 1.35, -3.5], [0, ROUND_WIN[1], ROUND_WIN[2]], 40, [0, 0, 0], T_LIGHTS)), 'farm', ATTIC('night'));
S(T_ROUNDY - 0.05, AT(fixed([-0.6, A + 1.6, -3.2], [0, ROUND_WIN[1], ROUND_WIN[2]], 36, [0.12, 0.02, -0.12], T_ROUNDY)), 'farm', ATTIC('night'));
S(T_GRIN - 0.05, SH(fixed([0, ROUND_WIN[1] - 0.05, ROUND_WIN[2] + 1.4], [0, ROUND_WIN[1] - 0.12, ROUND_WIN[2] - 0.3], 40, [0, 0, -0.12], T_GRIN), 0.006, T_GRIN, T_GRIN + 2), 'farm', ATTIC('night'));
// n030: eyes shut; counting; the window is empty
S(N030 - 0.05, AT(fixed([-1.0, A + 1.5, -3.2], BED_HEAD, 28, [0, 0, 0], N030)), 'farm', ATTIC('night'));
S(T_OPEN - 0.05, AT(fixed([-1.0, A + 1.5, -3.0], [0, ROUND_WIN[1], ROUND_WIN[2]], 40, [0.1, 0, -0.08], T_OPEN)), 'farm', ATTIC('night'));
// n031: morning: handprints on the outside of the glass; straw in the mud; second floor
S(N031 - 0.05, fixed([0.6, ROUND_WIN[1] + 0.2, ROUND_WIN[2] - 2.6], [0, ROUND_WIN[1], ROUND_WIN[2]], 40, [-0.05, 0, 0.12], N031), 'farm', farm('dawn', [0, 3, HOUSE.z0], {area: 14}));
S(T_LONG - 0.05, fixed([0.25, ROUND_WIN[1] + 0.05, ROUND_WIN[2] - 1.1], [-0.02, ROUND_WIN[1] + 0.02, ROUND_WIN[2]], 36, [0, 0, 0.05], T_LONG), 'farm', farm('dawn', [0, 3, HOUSE.z0], {area: 14}));
S(T_SECOND - 0.05, drone([st(T_SECOND - 0.05, [0, ROUND_WIN[1], HOUSE.z0], PI + 0.1, 2, 4, {fov: 46}), st(N032 - 0.1, [0, 3.2, HOUSE.z0], PI + 0.25, -10, 13, {fov: 50, fly: 0.2})]), 'farm', farm('dawn', [0, 3, HOUSE.z0], {area: 14}));
// n032: trainers gone from the porch
S(N032 - 0.05, onP([-1.5, F + 0.8, HOUSE.z1 + 1.1], 0.55, 16, 4.4, N032, {fov: 46, push: -0.1}), 'farm', farm('day', [-1.2, 0, HOUSE.z1 + 1], {area: 12}));
// breakfast: l003 / g006 / l004 / g007 / n033
S(L003 - 0.05, K(fixed([-1.4, 1.65, -1.0], H('farm', 'leoTable', -0.15), 44, [0, 0, 0], L003)), 'farm', KITCHEN('day'));
S(G006 - 0.05, K(fixed([2.9, 1.65, -1.0], H('farm', 'gTable', -0.15), 42, [0, 0, 0], G006)), 'farm', KITCHEN('day'));
S(L004 - 0.05, K(fixed([-1.1, 1.5, -1.3], H('farm', 'leoTable', -0.05), 36, [0, 0, 0], L004)), 'farm', KITCHEN('day'));
S(G007 - 0.05, K(fixed([0.8, 1.9, -0.45], [0.8, 1.15, -3.1], 50, [0.05, 0, 0], G007)), 'farm', KITCHEN('day'));
S(T_EGGS - 0.05, K(fixed([2.7, 1.6, -0.9], H('farm', 'gTable', -0.1), 38, [0, 0, 0], T_EGGS)), 'farm', KITCHEN('day'));
S(N033 - 0.05, K(fixed([3.3, 2.5, -0.5], [0.8, 1.15, -2.3], 54, [-0.12, 0, 0], N033)), 'farm', KITCHEN('day'));
void [headOf, ALL, mv, onA, onTwo];
