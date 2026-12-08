/**
 * Part 2 (46 - 148 s): Leo, Mum, no WiFi, GTA 6; the bus stop; Grandad's tractor everywhere (shops, doctor, church,
 * toilet); the ride past the field; the GTA 6 maze + the tiny mower; the plane; the fence; IShowSpeed by daylight;
 * the nine scarecrows (postman, footballer, bride, Gary's ringing phone); home.
 */
import React from 'react';
import {
	d, drone, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, run, S, st, tn, WT, LOOK_UP, POINT, SCARED, H, WAVE, ALL, headOf, circle,
} from './core';
import {ARMS} from './common';
import {farm, town} from './scenes';
import {FENCE_Z, MAZE_C, OUTHOUSE, POLE, ROAD_Z, TRACK_X, VICTIM_POLES} from './World';
import {BUS_STOP, CHURCH, DOCTOR, Sign} from './Town';
import {Crow, Plane} from './props';
import {G} from './Glb';
import {Car, Drive, driveAt, Mower, seat, Tractor} from './vehicles';
import {Pose} from '../../engine/roblox/Rbx';
import {CamFn} from '../../engine/roblox/Drone';

type V3 = [number, number, number];
type P = Partial<Pose>;
// ---------------------------------------------------------------- times
const N007 = LS('n007');
const T_MUM = WT('n007', 'mum');
const T_ONE = WT('n007', 'one');
const N008 = LS('n008');
const T_WIFI = WT('n008', 'no');
const T_GTA = WT('n008', 'gta');
const N009 = LS('n009');
const M001 = LS('m001');
const L001 = LS('l001');
const N010 = LS('n010');
const T_GRANDAD = WT('n010', 'grandad');
const N011 = LS('n011');
const T_SHOPS = WT('n011', 'the');
const T_DOCTOR = WT('n011', 'doctor');
const T_CHURCH = WT('n011', 'church');
const T_TOILET = WT('n011', 'even');
const T_PARKS = WT('n011', 'he');
const G001 = LS('g001');
const T_HOLD = WT('g001', 'hold');
const N012 = LS('n012');
const T_SAW = WT('n012', 'and');
const N013 = LS('n013');
const T_THIS = WT('n013', 'this');
const G002 = LS('g002');
const T_MARKET = WT('g002', "that's");
const N014 = LS('n014');
const T_PLANE = WT('n014', 'a');
const T_PILOT = WT('n014', "i'm");
const N015 = LS('n015');
const T_STOP = WT('n015', 'stopped');
const T_POINT = WT('n015', 'pointed');
const G003 = LS('g003');
const T_ISS = WT('g003', 'ishowspeed');
const T_DONT = WT('g003', "don't");
const T_SUN = WT('g003', 'and', 3);
const N016 = LS('n016');
const T_TALL = WT('n016', 'a', 6);
const T_HAT = WT('n016', 'his');
const T_CROW = WT('n016', 'and');
const L002 = LS('l002');
const N017 = LS('n017');
const T_POINT2 = WT('n017', 'he', 1);
const N018 = LS('n018');
const T_POST = WT('n018', 'one');
const T_BAG = WT('n018', 'with');
const T_FOOT = WT('n018', 'one', 7);
const T_BRIDE = WT('n018', 'one', 20);
const N019 = LS('n019');
const T_RANG = WT('n019', 'it', 10);
const T_NOBODY = WT('n019', 'nobody');
const G004 = LS('g004');
const N020 = LS('n020');
const N021 = LS('n021');

// ---------------------------------------------------------------- poses
const CROSS: P = {la: [d(55), 0, d(28)], le: [d(105), 0, 0], ra: [d(55), 0, d(-28)], re: [d(105), 0, 0], head: [d(-6), 0, d(4)]};
const CROSS2: P = {...CROSS, head: [d(4), d(-20), d(-6)]};
const PHONE_LOOK: P = {rh: [0.35, 0.45, -1.15], hw: [0, 1, 0], head: [d(-24), 0, 0], la: [d(10), 0, d(-6)]};
const SEAT: P = {ll: [d(80), 0, d(-6)], rl: [d(80), 0, d(6)], lk: [d(-80), 0, 0], rk: [d(-80), 0, 0], rootY: -1.6, la: [d(55), 0, d(-6)], le: [d(30), 0, 0], ra: [d(55), 0, d(6)], re: [d(30), 0, 0]};
const SEAT_TALK: P = {...SEAT, ra: [d(70), 0, d(25)], re: [d(50), 0, 0], head: [d(4), d(30), 0]};
const SEAT_UP: P = {...SEAT, ra: [d(165), 0, d(10)], re: [d(10), 0, 0], head: [d(22), d(10), 0]};
const SEAT_POINT_R: P = {...SEAT, ra: [d(40), 0, d(78)], re: [0, 0, 0], head: [d(2), d(-55), 0], torso: [0, d(-14), 0]};
const SEAT_WAVE: P = {...SEAT, ra: [d(160), 0, d(25)], re: [d(20), 0, 0], head: [d(6), d(25), d(-6)]};
const SEAT_STERN: P = {...SEAT, head: [d(-4), d(40), 0]};
const MOW: P = {ll: [d(70), 0, d(-14)], rl: [d(70), 0, d(14)], lk: [d(-120), 0, 0], rk: [d(-120), 0, 0], rootY: -1.6, la: [d(60), 0, d(-8)], le: [d(50), 0, 0], ra: [d(60), 0, d(8)], re: [d(50), 0, 0], head: [d(6), 0, 0]};
/** standing on the tractor's back step, one hand on the seat */
const STEP: P = {la: [d(70), 0, d(10)], le: [d(40), 0, 0], ra: [d(20), 0, d(10)], ll: [0, 0, d(-6)], rl: [0, 0, d(6)]};
const STEP_UP: P = {...STEP, head: [d(38), d(10), 0]};
const STEP_SCARED: P = {...STEP, ra: [d(70), 0, d(-10)], re: [d(40), 0, 0], head: [d(-4), d(-35), 0], torso: [d(-6), 0, 0]};

// ---------------------------------------------------------------- vehicles
const LANE_E = 1.8;
const CAR_STOP: V3 = [BUS_STOP[0] - 6.5, 0, LANE_E];
/** Mum's car: comes along the road, stops at the bus stop, leaves east */
const CAR: Drive = {yaw0: PI / 2, keys: [[N009 - 0.4, -95, LANE_E], [M001 - 0.1, CAR_STOP[0], LANE_E], [N010 + 0.7, CAR_STOP[0], LANE_E], [T_GRANDAD - 0.2, 20, LANE_E]]};
/** the tractor in town: arrives from the west, stops beside Leo */
const TR_STOP_X = BUS_STOP[0] - 3.2;
const TRT: Drive = {yaw0: PI / 2, keys: [[T_GRANDAD - 0.9, -70, LANE_E], [N011 + 0.2, TR_STOP_X, LANE_E], [N012, TR_STOP_X, LANE_E]]};
/** the tractor on the farm: road -> track north -> along the fence west -> stop; then on west home */
const FZ = FENCE_Z + 1.25;
const STOP_X = 3;
const TRF: Drive = {
	yaw0: PI / 2,
	keys: [
		[N012 - 0.5, 8, ROAD_Z + 1.5],
		[N012 + 4.6, TRACK_X - 2, ROAD_Z + 1.5],
		[N012 + 5.6, TRACK_X, ROAD_Z - 0.5],
		[G002 - 1.0, TRACK_X, FZ + 2],
		[G002, TRACK_X - 2, FZ],
		[T_STOP + 0.4, STOP_X, FZ],
		[N020 + 0.1, STOP_X, FZ],
		[N021, -11, FZ],
	],
};
/** the tiny mower along the maze's cross path (the summer before) */
const MOWER: Drive = {yaw0: PI / 2, keys: [[N013 - 0.1, -22, MAZE_C[2]], [T_THIS + 0.1, -9, MAZE_C[2]]]};

// ---------------------------------------------------------------- cast: town
const HOME: V3 = [-16, 0, -12];
const HOME_LEO: V3 = [HOME[0] + 0.6, 0, -6.4];
const HOME_MUM: V3 = [HOME[0] - 2.2, 0, -6.0];
const HOME_CAR: V3 = [HOME[0] - 4.4, 0, -LANE_E];
const W_HOME: [number, number] = [N007 - 0.1, N009 - 0.05];
reg('town', 'leoHome', {
	avatar: 'kai', fs: 'leo', start: HOME_LEO, yaw0: -0.3, vis: [W_HOME],
	keys: [k(0, CROSS), k(T_MUM, CROSS2), k(N008 - 0.1, {la: [d(150), 0, d(-10)], le: [d(20), 0, 0], head: [d(4), 0, d(-4)]}, 'pop'), k(T_WIFI - 0.1, PHONE_LOOK), k(T_GTA - 0.1, {...CROSS, head: [d(10), d(-30), 0]})],
	faces: [f(0, 'sus'), f(N008, 'shock'), f(T_WIFI, 'worried'), f(T_GTA, 'teary')],
	rHand: (t) => (t >= T_WIFI - 0.1 && t < T_GTA - 0.1 ? <PhoneIn /> : null),
});
reg('town', 'mumHome', {
	avatar: 'mom', fs: 'mom', start: HOME_MUM, yaw0: 0.9, vis: [W_HOME],
	keys: [k(0, {ra: [d(90), d(-10), d(-6)], re: [d(4), 0, 0], la: [d(30), 0, d(-10)]}), k(T_MUM + 0.6, {la: [d(150), 0, d(-30)], le: [d(30), 0, 0]}), k(N008, 'idle')],
	faces: [f(0, 'happy'), f(N008, 'smile')],
}, 'stand');
const STOP_LEO: V3 = [BUS_STOP[0] - 1.7, 0, 3.75];
const STOP_MUM: V3 = [CAR_STOP[0] + 1.4, 0, 3.55];
reg('town', 'leoStop', {
	avatar: 'kai', fs: 'leo', start: STOP_LEO, yaw0: -PI / 2 - 0.25, vis: [[M001 - 0.2, T_HOLD - 0.05]],
	turns: [tn(N010 + 0.6, PI / 2 + 0.4), tn(T_GRANDAD + 0.3, -PI / 2 + 0.2), tn(G001 - 0.2, -PI / 2 - 0.5)],
	moves: [mv(G001 + 0.4, T_HOLD - 0.15, [TR_STOP_X + 0.4, 0, 3.3])],
	keys: [k(0, CROSS), k(L001, {...CROSS, head: [d(6), 0, d(-8)]}), k(N010 + 0.6, {ra: [d(120), 0, d(20)], re: [d(30), 0, 0]}, 'pop'), k(N010 + 1.5, CROSS2), k(T_GRANDAD + 0.3, {...SCARED, head: [d(-4), 0, 0]}), k(G001 + 0.2, 'idle')],
	faces: [f(0, 'sus'), f(L001 - 0.05, 'sus'), f(N010 + 0.5, 'worried'), f(T_GRANDAD + 0.3, 'shock'), f(G001 + 0.3, 'sus')],
	talk: ['l001'],
});
reg('town', 'mumStop', {
	avatar: 'mom', fs: 'mom', start: STOP_MUM, yaw0: PI / 2 + 0.2, vis: [[M001 - 0.2, N010 + 0.6]],
	moves: [mv(N010 - 0.1, N010 + 0.5, [CAR_STOP[0] + 0.3, 0, 3.0])],
	keys: [k(0, {la: [d(70), 0, d(-30)], le: [d(40), 0, 0], ra: [d(70), 0, d(30)], re: [d(40), 0, 0], head: [d(6), 0, d(8)]}), k(WT('m001', 'cows') - 0.1, {la: [d(160), 0, d(-30)], ra: [d(160), 0, d(30)], head: [d(10), 0, 0]}, 'pop'), k(L001 + 0.2, {la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], head: [d(-4), 0, d(10)]})],
	faces: [f(0, 'joy'), f(L001, 'sus')],
	talk: ['m001'],
});
// Grandad on the tractor in town
reg('town', 'gTown', {
	avatar: 'grandad', fs: 'grandad', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: (t) => seat(TRT, t, 0, 1.1, -0.6), yawFn: (t) => driveAt(TRT, t).yaw,
	vis: [[T_GRANDAD - 0.9, N012]],
	keys: [k(0, SEAT), k(N011 + 0.3, SEAT_WAVE, 'pop'), k(N011 + 1.6, SEAT), k(G001 - 0.1, SEAT_TALK, 'pop'), k(T_HOLD, {...SEAT, ra: [d(70), 0, d(-10)], re: [d(60), 0, 0], head: [d(4), d(40), 0]}), k(WT('g001', 'mine') - 0.4, {...SEAT_TALK, head: [d(4), d(10), 0]})],
	faces: [f(0, 'smile'), f(G001, 'happy')],
	talk: ['g001'], hat: 'flat',
});
reg('town', 'leoTown', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: (t) => seat(TRT, t, -0.42, 0.52, -1.55), yawFn: (t) => driveAt(TRT, t).yaw,
	vis: [[T_HOLD - 0.05, N012]],
	keys: [k(0, STEP)], faces: [f(0, 'sus')],
});

// ---------------------------------------------------------------- cast: farm
const G_SEAT = (t: number) => seat(TRF, t, 0, 1.1, -0.6);
reg('farm', 'gRide', {
	avatar: 'grandad', fs: 'grandad', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: G_SEAT, yawFn: (t) => driveAt(TRF, t).yaw, vis: [[N012 - 0.5, N021]],
	keys: [
		k(0, SEAT), k(G002 - 0.1, SEAT_UP, 'pop'), k(T_MARKET, SEAT_TALK), k(N014, SEAT),
		k(T_POINT - 0.05, SEAT_POINT_R, 'pop'), k(G003 + 0.3, {...SEAT, head: [d(0), d(-30), 0]}), k(T_DONT, SEAT_STERN, 'pop'), k(T_SUN, {...SEAT_STERN, ra: [d(70), 0, d(25)], re: [d(40), 0, 0]}),
		k(L002 + 0.3, {...SEAT, head: [d(-6), d(-20), 0]}), k(T_POINT2 - 0.05, SEAT_POINT_R, 'pop'), k(N018 + 1.0, SEAT), k(G004, SEAT_STERN), k(N020, SEAT),
	],
	faces: [f(0, 'smile'), f(G002, 'happy'), f(N015, 'neutral'), f(G003, 'sus'), f(L002 + 0.5, 'neutral'), f(G004, 'sus'), f(N020, 'neutral')],
	talk: ['g002', 'g003', 'g004'], hat: 'flat',
});
reg('farm', 'leoRide', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: (t) => seat(TRF, t, -0.42, 0.52, -1.55), yawFn: (t) => driveAt(TRF, t).yaw, vis: [[N012 - 0.5, N021]],
	keys: [
		k(0, STEP), k(T_SAW, {...STEP, head: [d(14), d(-50), 0]}), k(N013, STEP), k(G002 + 0.4, {...STEP, head: [d(4), d(-20), 0]}),
		k(N014 - 0.05, STEP_UP, 'pop'), k(N015, STEP), k(T_POINT + 0.1, {...STEP, head: [d(4), d(-60), 0]}), k(T_DONT, STEP_SCARED),
		k(L002 - 0.1, {...STEP, head: [d(2), d(30), 0], ra: [d(60), 0, d(-20)], re: [d(40), 0, 0]}), k(N017, {...STEP, head: [d(4), d(-60), 0]}), k(N020, STEP),
	],
	faces: [f(0, 'sus'), f(T_SAW, 'shock'), f(G002, 'sus'), f(N014, 'shock'), f(T_PILOT, 'smile'), f(N015, 'sus'), f(T_DONT, 'worried'), f(L002, 'worried'), f(N018, 'terror'), f(G004, 'worried'), f(N020, 'worried')],
	talk: ['l002'],
});
reg('farm', 'gMow', {
	avatar: 'grandad', fs: 'grandad', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: (t) => seat(MOWER, t, 0, 0.42, -0.22), yawFn: (t) => driveAt(MOWER, t).yaw, vis: [[N013 - 0.1, T_THIS]],
	keys: [k(0, MOW)], faces: [f(0, 'happy')], hat: 'flat',
});
// IShowSpeed by daylight: still on his pole, hat low
const SP: V3 = [POLE[0], 0.7, POLE[2]];
reg('farm', 'spdD', {
	avatar: 'speed_crow', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[N007, N021 - 0.05]],
	keys: [k(0, ARMS(8)), k(T_HAT - 0.05, {...ARMS(4), head: [d(-16), 0, d(4)]}), k(N017, ARMS(8))],
	faces: [f(0, 'neutral')], hat: 'straw', straw: true, fingers: true, pole: true,
});
// ---------------------------------------------------------------- props
const PhoneIn: React.FC = () => (
	<group position={[0, -0.25, -0.2]} rotation={[0.3, 0, 0]}>
		<mesh>
			<boxGeometry args={[0.28, 0.55, 0.05]} />
			<meshStandardMaterial color="#1a1c22" roughness={0.3} />
		</mesh>
		<mesh position={[0, 0, -0.03]} rotation={[0, PI, 0]}>
			<planeGeometry args={[0.24, 0.48]} />
			<meshBasicMaterial color={[0.9, 1.1, 1.5]} toneMapped={false} />
		</mesh>
	</group>
);
/** the GTA VI billboard on the town's main road + the Mill Road sign */
const TownSigns: React.FC = () => (
	<>
		<group position={[-27, 0, -7.6]}>
			{[-2.6, 2.6].map((x) => (
				<mesh key={x} position={[x, 2.2, 0]} castShadow>
					<boxGeometry args={[0.18, 4.4, 0.18]} />
					<meshStandardMaterial color="#5a5048" />
				</mesh>
			))}
			<Sign p={[0, 4.95, 0.12]} w={6.4} h={2.5} k="gta6" text="GTA VI" bg="#e8458f" fg="#fff4c8" />
			<Sign p={[0, 3.35, 0.12]} w={6.4} h={0.7} k="gta6b" text="OUT THIS SUMMER" bg="#2a1a3a" fg="#ffffff" />
		</group>
		<group position={[BUS_STOP[0] + 3.4, 0, 3.7]}>
			<mesh position={[0, 1.2, 0]}>
				<cylinderGeometry args={[0.04, 0.04, 2.4, 8]} />
				<meshStandardMaterial color="#6a6a6a" metalness={0.4} />
			</mesh>
			<Sign p={[0, 2.25, 0.05]} w={1.5} h={0.34} k="mill" text="MILL ROAD →" bg="#1f5a32" fg="#ffffff" />
		</group>
	</>
);
const HomeCar: React.FC = () => <G id="car_NormalCar1" p={HOME_CAR} yaw={-PI / 2} />;
/** the postman's bag full of letters + Gary's phone glowing in his pocket (ringing) */
export const FieldBits: React.FC<{t: number; ring?: boolean}> = ({t, ring}) => {
	const pp = headOf(ALL.farm.vPost, t, 0);
	const gp = headOf(ALL.farm.vGary, t, 0);
	const on = ring && Math.floor(t * 2.4) % 3 !== 2;
	return (
		<>
			<group position={[pp[0] + 0.5, pp[1] - 1.15, pp[2] + 0.26]} rotation={[0, 0.1, 0.12]}>
				<mesh castShadow>
					<boxGeometry args={[0.42, 0.34, 0.14]} />
					<meshStandardMaterial color="#5a3a22" roughness={0.8} />
				</mesh>
				{[-0.12, -0.03, 0.06, 0.14].map((x, i) => (
					<mesh key={i} position={[x, 0.2 + (i % 2) * 0.04, 0]} rotation={[0, 0, (i - 1.5) * 0.12]}>
						<boxGeometry args={[0.13, 0.11, 0.005]} />
						<meshStandardMaterial color={i % 2 ? '#f3eee0' : '#e8dcc0'} />
					</mesh>
				))}
				<mesh position={[-0.2, 0.25, 0]} rotation={[0, 0, -0.9]}>
					<boxGeometry args={[0.6, 0.025, 0.02]} />
					<meshStandardMaterial color="#3a2614" />
				</mesh>
			</group>
			<group position={[gp[0] + 0.2, gp[1] - 0.66, gp[2] + 0.25]}>
				<mesh>
					<planeGeometry args={[0.13, 0.22]} />
					<meshBasicMaterial color={on ? [1.8, 2.4, 3.2] : [0.08, 0.1, 0.12]} toneMapped={false} />
				</mesh>
				{on && <pointLight color="#9fd0ff" intensity={1.2} distance={1.6} decay={1.6} />}
			</group>
		</>
	);
};
/** the crow on IShowSpeed's shoulder, pecking straw out of his neck (bits of straw fall) */
const ShoulderCrow: React.FC<{t: number}> = ({t}) => {
	const h = headOf(ALL.farm.spdD, t, 0);
	const peck = Math.max(0, Math.sin(t * 5)) ** 4;
	return (
		<>
			<group position={[h[0] + 1.25, h[1] - 0.2, h[2] + 0.02]} rotation={[0, -1.3, peck * 0.7]} scale={1.4}>
				<Crow p={[0, 0, 0]} t={t} seed={7} yaw={0} />
			</group>
			{[0, 1, 2].map((i) => {
				const u = (t * 0.9 + i / 3) % 1;
				return (
					<mesh key={i} position={[h[0] + 0.4 + i * 0.05, h[1] - 0.55 - u * 2.2, h[2] + 0.2]} rotation={[u * 6, i, u * 4]}>
						<cylinderGeometry args={[0.008, 0.008, 0.14, 3]} />
						<meshStandardMaterial color="#e2bd5a" />
					</mesh>
				);
			})}
		</>
	);
};
// ---------------------------------------------------------------- scenes
const TOWN = (tr: 'stop' | 'shop' | 'doctor' | 'church' | 'none' = 'stop') => (t: number) => {
	const parked: Record<string, [V3, number]> = {shop: [[1.8, 0, -3.7], -PI / 2], doctor: [[DOCTOR[0] + 1.5, 0, -3.7], -PI / 2], church: [[CHURCH[0] + 2, 0, -3.7], -PI / 2]};
	return town('day', tr === 'stop' ? BUS_STOP : parked[tr]?.[0] ?? BUS_STOP, {
		area: 22,
		hide: tr === 'stop' ? undefined : ['gTown', 'leoTown', 'leoStop'],
		extra: (tt) => (
			<>
				<TownSigns />
				<Car dv={CAR} t={tt} />
				{tr === 'stop' ? <Tractor dv={TRT} t={tt} /> : parked[tr] && <Tractor p={parked[tr][0]} yaw={parked[tr][1]} t={tt} />}
			</>
		),
	})(t);
};
const RIDE = (tod: 'day' | 'gold' = 'day', o: {ring?: boolean; crow?: boolean} = {}) => (t: number) =>
	farm(tod, driveAt(TRF, t).p, {
		area: 20,
		tractor: false,
		extra: (tt) => (
			<>
				<Tractor dv={TRF} t={tt} />
				<FieldBits t={tt} ring={o.ring} />
				{o.crow && <ShoulderCrow t={tt} />}
			</>
		),
	})(t);
const FIELD = (o: {ring?: boolean; crow?: boolean} = {}) => (t: number) =>
	farm('day', POLE, {area: 18, tractor: false, extra: (tt) => <><Tractor dv={TRF} t={tt} /><FieldBits t={tt} ring={o.ring} />{o.crow && <ShoulderCrow t={tt} />}</>})(t);
const MOW_SC = (t: number) => farm('day', [-14, 0, MAZE_C[2]], {area: 14, extra: (tt) => <Mower dv={MOWER} t={tt} />})(t);
const TOILET = (t: number) =>
	farm('day', OUTHOUSE, {area: 12, tractor: false, extra: (tt) => <Tractor p={[OUTHOUSE[0] - 2.3, 0, OUTHOUSE[2] + 1.6]} yaw={PI} t={tt} />})(t);
/** the plane crossing high over the field, wiggling its wings when the pilot "waves" */
const PLANE_Y = 75;
const planeAt = (t: number): V3 => [-160 + (t - (T_PLANE - 0.9)) * 70, PLANE_Y, -30];
const PLANE_SC = (t: number) =>
	farm('day', driveAt(TRF, t).p, {
		area: 20,
		tractor: false,
		extra: (tt) => {
			const w = tt > T_PILOT && tt < T_PILOT + 1.6 ? Math.sin((tt - T_PILOT) * 9) * 0.35 * (1 - (tt - T_PILOT) / 1.6) : 0;
			return (
				<>
					<Tractor dv={TRF} t={tt} />
					<group position={planeAt(tt)} rotation={[w, 0, 0]}>
						<Plane p={[0, 0, 0]} yaw={-PI / 2} />
					</group>
				</>
			);
		},
	})(t);
/** a camera standing at `pos` looking at a moving point */
const lookAtFn = (pos: V3, tg: (t: number) => V3, fov = 50): CamFn => (t) => ({pos, look: tg(t), fov});

// ---------------------------------------------------------------- shots
// n007: Leo outside Mum's house, arms crossed; Mum pointing at the car; the farm at the end of Mill Road
S(N007 - 0.05, onA('town', 'leoHome', N007, {dist: 3.0, off: 0.2, pitch: 4, fov: 42, push: -0.06}), 'town', town('day', HOME_LEO, {area: 14, mumCar: false, extra: () => <><TownSigns /><HomeCar /></>}));
S(T_MUM - 0.05, onTwo('town', 'mumHome', 'leoHome', T_MUM, {dist: 4.8, fov: 46, yaw: 0.2}), 'town', town('day', HOME_LEO, {area: 14, mumCar: false, extra: () => <><TownSigns /><HomeCar /></>}));
S(T_ONE - 0.05, drone([st(T_ONE - 0.05, [0, 2, ROAD_Z], -0.5, 18, 60, {fov: 46}), st(N008 - 0.1, [0, 2, 0], -0.35, 22, 48, {fov: 46, fly: 0.5})]), 'farm', FIELD());
// n008: three whole weeks; no WiFi (phone); GTA 6 billboard
S(N008 - 0.05, onA('town', 'leoHome', N008, {dist: 2.6, off: -0.15, pitch: 2, fov: 40, push: -0.05}), 'town', town('day', HOME_LEO, {area: 14, mumCar: false, extra: () => <><TownSigns /><HomeCar /></>}));
S(T_WIFI - 0.05, onA('town', 'leoHome', T_WIFI, {dist: 2.2, off: 0.5, pitch: 18, up: -0.35, fov: 36, push: -0.05}), 'town', town('day', HOME_LEO, {area: 14, mumCar: false, extra: () => <><TownSigns /><HomeCar /></>}));
S(T_GTA - 0.05, onP([-27, 4.2, -7.6], 0.1, -6, 11, T_GTA, {fov: 44, push: -0.9}), 'town', TOWN('none'));
// n009: the car on the road (argued all the way)
S(N009 - 0.05, (t) => {
	const p = driveAt(CAR, t).p;
	return lookFrom([p[0] + 0.5, 1.0, p[2]], 0.7 - (t - N009) * 0.25, 6, 7.5, 46);
}, 'town', TOWN('none'));
// m001 / l001: at the bus stop
S(M001 - 0.05, onA('town', 'mumStop', M001, {dist: 3.0, off: -0.5, fov: 42}), 'town', TOWN());
S(L001 - 0.05, onA('town', 'leoStop', L001, {dist: 2.8, off: 0.35, fov: 42}), 'town', TOWN());
// n010: Mum drives off, Leo alone; the tractor arrives
S(N010 - 0.05, onP([BUS_STOP[0] - 3, 1.2, 2.5], -0.55, 6, 9.5, N010, {fov: 48, drift: -0.03}), 'town', TOWN());
S(T_GRANDAD - 0.05, (t) => {
	const p = driveAt(TRT, t).p;
	return lookFrom([p[0] + 1.4, 1.5, p[2]], 0.55 - (t - T_GRANDAD) * 0.12, 6, 7.0, 46);
}, 'town', TOWN());
// n011: everywhere on his tractor: waving at the bus stop, the shop, the doctor, the church, the toilet
S(N011 - 0.05, onA('town', 'gTown', N011, {dist: 4.2, off: 0.5, pitch: 6, fov: 44}), 'town', TOWN());
S(T_SHOPS - 0.05, onP([0.5, 1.8, -5], 0.45, 6, 11, T_SHOPS, {fov: 48, drift: 0.05}), 'town', TOWN('shop'));
S(T_DOCTOR - 0.05, onP([DOCTOR[0] + 0.5, 1.8, -5.5], -0.4, 6, 12, T_DOCTOR, {fov: 48, drift: -0.05}), 'town', TOWN('doctor'));
S(T_CHURCH - 0.05, onP([CHURCH[0] + 1, 3.0, -7], 0.35, 4, 16, T_CHURCH, {fov: 50, drift: 0.05}), 'town', TOWN('church'));
S(T_TOILET - 0.05, onP([OUTHOUSE[0] - 1.2, 1.4, OUTHOUSE[2] + 1.0], 1.15, 8, 10, T_TOILET, {fov: 48, push: -0.6}), 'farm', TOILET);
S(T_PARKS - 0.05, onP([OUTHOUSE[0] - 3.2, 1.5, OUTHOUSE[2] + 1.4], 1.6, 8, 8.5, T_PARKS, {fov: 44, drift: 0.06}), 'farm', TOILET);
// g001: hop on, Leo
S(G001 - 0.05, onA('town', 'gTown', G001, {dist: 3.4, off: 0.9, pitch: 0, fov: 42}), 'town', TOWN());
S(T_HOLD - 0.05, onTwo('town', 'gTown', 'leoTown', T_HOLD, {dist: 4.4, fov: 46, side: -1}), 'town', TOWN());
// n012: the drive in past the field; the maze appears (drone rises)
S(N012 - 0.05, run('farm', 'gRide', {off: 1.1, dist: 7.5, pitch: 6, fov: 48, up: -0.6}), 'farm', RIDE());
S(T_SAW - 0.05, drone([st(T_SAW - 0.05, [16, 1.5, -30], 0.6, 16, 42, {fov: 48}), st(N013 - 0.1, [6, 2, -56], 0.45, 40, 78, {fov: 48, fly: 2.2})]), 'farm', RIDE());
// n013: the tiny mower (last summer), then the logo from the sky
S(N013 - 0.05, (t) => {
	const p = driveAt(MOWER, t).p;
	return lookFrom([p[0] + 0.3, 0.7, p[2]], 2.4 + (t - N013) * 0.12, 42, 5.2, 46);
}, 'farm', MOW_SC);
S(T_THIS - 0.05, drone([st(T_THIS - 0.05, [MAZE_C[0], 0, MAZE_C[2]], 0.0, 70, 70, {fov: 54}), st(G002 - 0.1, [MAZE_C[0], 0, MAZE_C[2] + 2], 0.05, 80, 82, {fov: 54, fly: 0.6})]), 'farm', RIDE());
// g002: planes to Vice City (front of the tractor, moving)
S(G002 - 0.05, run('farm', 'gRide', {off: 0.45, dist: 5.2, pitch: 4, fov: 46, up: -0.5}), 'farm', RIDE());
// n014: Leo looks up; the plane; the pilot waves (wings rock)
S(N014 - 0.05, onA('farm', 'leoRide', N014, {dist: 2.8, off: -1.0, pitch: -8, fov: 44, up: 0.1}), 'farm', PLANE_SC);
S(T_PLANE - 0.05, lookAtFn([TRACK_X - 6, 1.6, FZ + 0.5], (t) => planeAt(t), 30), 'farm', PLANE_SC);
// n015: stop at the fence, point into the corn
S(N015 - 0.05, onP([STOP_X + 6, 1.4, FZ], 1.25, 6, 9, N015, {fov: 48, drift: 0.04}), 'farm', RIDE());
S(T_POINT - 0.05, drone([st(T_POINT - 0.05, [STOP_X - 0.6, 2.0, FZ - 1.6], 0.55, 18, 5.0, {fov: 50}), st(G003 - 0.1, [STOP_X - 1.2, 2.2, FZ - 5], 0.4, 6, 7, {fov: 50, fly: 0.4})]), 'farm', RIDE());
// g003: "and that's IShowSpeed" -> him on the pole; the rules
S(G003 - 0.05, onA('farm', 'gRide', G003, {dist: 3.2, off: -0.2, pitch: 10, fov: 42}), 'farm', RIDE());
S(T_ISS - 0.05, onP([SP[0], 3.0, SP[2]], 0.05, -2, 8.5, T_ISS, {fov: 40, push: -0.8}), 'farm', FIELD());
S(T_DONT - 0.05, onA('farm', 'gRide', T_DONT, {dist: 3.0, off: -0.2, pitch: 9, fov: 40, push: -0.05}), 'farm', RIDE());
S(T_SUN - 0.05, onA('farm', 'leoRide', T_SUN, {dist: 2.8, off: -1.0, pitch: 2, fov: 42}), 'farm', RIDE());
// n016: by daylight: normal scarecrow, a bit too tall, hat low, crow on the shoulder pecking straw
S(N016 - 0.05, onP([SP[0], 2.6, SP[2]], -0.2, 4, 7.5, N016, {fov: 44, drift: 0.05}), 'farm', FIELD({crow: true}));
S(T_TALL - 0.05, onP([SP[0], 1.8, SP[2]], 0.35, -22, 5.2, T_TALL, {fov: 48, drift: -0.04}), 'farm', FIELD({crow: true}));
S(T_HAT - 0.05, onA('farm', 'spdD', T_HAT, {dist: 3.2, off: 0.15, pitch: -8, up: 0.05, fov: 36, push: -0.1}), 'farm', FIELD({crow: true}));
S(T_CROW - 0.05, (t) => lookFrom(H('farm', 'spdD', -0.3)(t).map((v, i) => v + (i === 0 ? 0.8 : 0)) as V3, 0.5 + (t - T_CROW) * 0.04, 4, 2.6, 38), 'farm', FIELD({crow: true}));
// l002 / n017: Leo asks; Grandad doesn't answer, points at the field
S(L002 - 0.05, onA('farm', 'leoRide', L002, {dist: 2.8, off: -1.0, pitch: 4, fov: 42}), 'farm', RIDE());
S(N017 - 0.05, onA('farm', 'leoRide', N017, {dist: 2.9, off: -1.0, pitch: 4, fov: 42, up: 0.1}), 'farm', RIDE());
S(T_POINT2 - 0.05, drone([st(T_POINT2 - 0.05, [STOP_X - 0.8, 2.0, FZ - 2.5], 0.45, 20, 5.6, {fov: 52}), st(N018 - 0.1, [0, 2.0, -22], 0.15, 14, 13, {fov: 52, fly: 1.2})]), 'farm', FIELD());
// n018: nine scarecrows; postman + bag; footballer; bride
S(N018 - 0.05, drone([st(N018 - 0.05, [0, 1.6, -23], -0.4, 22, 22, {fov: 50}), st(T_POST - 0.1, [0, 1.6, -23], 0.3, 18, 20, {fov: 50, fly: 0.3})]), 'farm', FIELD());
S(T_POST - 0.05, onA('farm', 'vPost', T_POST, {dist: 3.2, off: 0.3, pitch: 2, fov: 42}), 'farm', FIELD());
S(T_BAG - 0.05, onP([VICTIM_POLES[0][0] + 0.4, 1.35, VICTIM_POLES[0][2] + 0.2], 0.5, 8, 2.6, T_BAG, {fov: 38, push: -0.06}), 'farm', FIELD());
S(T_FOOT - 0.05, circle0('vFoot', T_FOOT, T_BRIDE - T_FOOT), 'farm', FIELD());
S(T_BRIDE - 0.05, onA('farm', 'vBride', T_BRIDE, {dist: 3.0, off: -0.35, pitch: 0, fov: 42}), 'farm', FIELD());
// n019: Gary's phone ringing in the pocket; it rang the whole time; nobody picked up
S(N019 - 0.05, onP([VICTIM_POLES[3][0] + 0.2, 1.45, VICTIM_POLES[3][2] + 0.2], -0.3, 6, 2.6, N019, {fov: 38, push: -0.08}), 'farm', FIELD({ring: true}));
S(T_RANG - 0.05, onA('farm', 'vGary', T_RANG, {dist: 3.4, off: 0.4, pitch: 2, fov: 42}), 'farm', FIELD({ring: true}));
S(T_NOBODY - 0.05, onP([2, 1.6, -24], -0.3, 6, 16, T_NOBODY, {fov: 46, push: -0.3}), 'farm', FIELD({ring: true}));
// g004: That's Gary.
S(G004 - 0.05, onA('farm', 'leoRide', G004, {dist: 2.9, off: -1.0, pitch: 4, fov: 42, up: 0.1}), 'farm', RIDE('day', {ring: true}));
// n020: drives home like nothing happened
S(N020 - 0.05, onP([STOP_X - 4, 1.4, FZ], -1.0, 10, 12, N020, {fov: 48, drift: 0.05}), 'farm', RIDE('gold'));

function circle0(id: string, t0: number, dur: number): CamFn {
	const a = ALL.farm[id];
	return (t) => {
		const h = headOf(a, t, -0.35);
		const u = (t - t0) / dur;
		return lookFrom(h, -0.5 + u * 0.9, 2, 3.0, 42);
	};
}
void [LOOK_UP, POINT, WAVE, mv, tn, FENCE_Z];
