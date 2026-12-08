/**
 * Part 6 (480 - 558 s): Thursday: the tractor into town for chicken feed; the shop lady stares, then warns Leo
 * (her brother went into the corn after a frisbee in 1998 - he's the scarecrow with the shin pads). On the way home at
 * sunset the tractor coughs and dies beside the maze; Grandad turns the key: click, click. The sun touches the hills.
 * One line of corn moves towards them, a bark; Leo pushes, the corn shakes by his arm; the tractor rolls, the engine
 * catches, Leo jumps on the back. Something long and thin stands at the edge of the corn and watches them go.
 * That night Grandad checks the locks twice.
 */
import React from 'react';
import {d, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, S, SH, st, drone, tn, WT, H, ALL, headOf, SCARED, POINT, LOOK_UP} from './core';
import {DRIVE, PUSH, VICTIMS} from './common';
import {farm, town} from './scenes';
import {HOUSE, MAZE_C, TRACK_X} from './World';
import {COUNTER_Z, SHOP} from './Town';
import {Drive, driveAt, seat, Tractor} from './vehicles';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
const F = HOUSE.floor;
// ---------------------------------------------------------------- times
const N074 = LS('n074');
const T_TOWN = WT('n074', 'town');
const T_CHICKEN = WT('n074', 'chicken');
const N075 = LS('n075');
const T_LOOKED = WT('n075', 'looked');
const W001 = LS('w001');
const L010 = LS('l010');
const W002 = LS('w002');
const T_MY = WT('w002', 'my');
const T_FRISBEE = WT('w002', 'frisbee');
const L011 = LS('l011');
const W003 = LS('w003');
const T_HES = WT('w003', "he's");
const N076 = LS('n076');
const T_SKY = WT('n076', 'sky');
const T_NOISE = WT('n076', 'tractor');
const N077 = LS('n077');
const T_BIGGER = WT('n077', 'then');
const T_NOTHING = WT('n077', 'nothing');
const T_ENGINE = WT('n077', 'engine');
const G015 = LS('g015');
const N078 = LS('n078');
const T_CLICK1 = WT('n078', 'click');
const T_CLICK2 = WT('n078', 'click', 5);
const T_NOPE = WT('n078', 'nothing');
const N079 = LS('n079');
const T_SEE = WT('n079', 'i');
const T_COIN = WT('n079', 'like');
const N080 = LS('n080');
const T_NOTWIND = WT('n080', 'not');
const T_THIS = WT('n080', 'this');
const T_COMING = WT('n080', 'coming');
const N081 = LS('n081');
const T_BARK = WT('n081', 'bark');
const G016 = LS('g016');
const N082 = LS('n082');
const T_STEER = WT('n082', 'grandad');
const T_BARKING = WT('n082', 'barking');
const T_ARM = WT('n082', 'corn');
const N083 = LS('n083');
const T_CLUTCH = WT('n083', 'grandad');
const T_ROAR = WT('n083', 'engine');
const T_JUMP = WT('n083', 'jumped');
const N084 = LS('n084');
const T_SOMETHING = WT('n084', 'something');
const T_RIGHT = WT('n084', 'right');
const T_WATCHED = WT('n084', 'it');
const N085 = LS('n085');
const T_LOCKS = WT('n085', 'grandad');
const T_HE = WT('n085', 'he');
const T_TWICE = WT('n085', 'twice');
const END6 = LS('n086');

// ---------------------------------------------------------------- vehicles
const LANE_E = 1.8;
/** into town along the main street, parks outside the shop */
const TR_TOWN: Drive = {yaw0: PI / 2, keys: [[N074 - 0.3, -62, LANE_E], [T_CHICKEN + 0.6, -6.5, LANE_E]]};
/** home along the track beside the maze: dies at the middle of the maze, pushed, rolls, roars away */
const DIE_Z = MAZE_C[2] + 2;
const TR_HOME: Drive = {
	yaw0: 0,
	keys: [
		[N076 - 0.3, TRACK_X, -104],
		[T_NOTHING + 0.4, TRACK_X, DIE_Z],
		[N082 + 1.2, TRACK_X, DIE_Z],
		[N083 + 0.3, TRACK_X, DIE_Z + 4.5],
		[T_ROAR + 0.2, TRACK_X, DIE_Z + 12],
		[END6, TRACK_X, DIE_Z + 62],
	],
};
const running = (t: number) => t < T_NOTHING || t >= T_ROAR;
/** the coughs: two jolts before it dies */
const cough = (t: number) => {
	const c1 = Math.max(0, 1 - Math.abs(t - N077 - 0.15) / 0.25);
	const c2 = Math.max(0, 1 - Math.abs(t - T_BIGGER - 0.45) / 0.3) * 1.8;
	return c1 + c2;
};
const HomeTractor: React.FC<{t: number}> = ({t}) => {
	const c = cough(t);
	return (
		<group position={[0, c * 0.05, 0]} rotation={[c * 0.03, 0, Math.sin(t * 40) * c * 0.02]}>
			<Tractor dv={TR_HOME} t={t} running={running(t) || c > 0.05} />
			{c > 0.2 && (
				<mesh position={(() => { const p = driveAt(TR_HOME, t); return [p.p[0] + Math.sin(p.yaw) * 0.95, 2.9 + c * 0.3, p.p[2] + Math.cos(p.yaw) * 0.95] as V3; })()} scale={0.25 + c * 0.25}>
					<icosahedronGeometry args={[1, 1]} />
					<meshStandardMaterial color="#3a3836" transparent opacity={0.55} depthWrite={false} roughness={1} />
				</mesh>
			)}
		</group>
	);
};

// ---------------------------------------------------------------- poses
const SEAT: P = {...DRIVE};
const SEAT_PAT: P = {...DRIVE, ra: [d(60), 0, d(10)], re: [d(60), 0, 0], head: [d(-16), 0, 0]};
const SEAT_KEY: P = {...DRIVE, ra: [d(45), 0, d(-14)], re: [d(70), 0, 0], head: [d(-24), d(-10), 0]};
const SEAT_BACK: P = {...DRIVE, head: [d(-4), d(70), 0], torso: [0, d(22), 0], la: [d(60), 0, d(-30)], le: [d(40), 0, 0]};
const SEAT_UP: P = {...DRIVE, head: [d(12), 0, 0]};
const STEP: P = {la: [d(70), 0, d(10)], le: [d(40), 0, 0], ra: [d(20), 0, d(10)], ll: [0, 0, d(-6)], rl: [0, 0, d(6)]};
const STEP_BACK: P = {...STEP, head: [d(-4), d(-70), 0], torso: [0, d(-25), 0]};
const STEP_SCARED: P = {...STEP, ra: [d(70), 0, d(-10)], re: [d(40), 0, 0], head: [d(-4), d(-45), 0], torso: [d(-6), 0, 0]};
const LEAN: P = {waist: [d(-16), 0, 0], la: [d(50), 0, d(10)], le: [d(70), 0, 0], ra: [d(50), 0, d(-10)], re: [d(70), 0, 0], head: [d(10), 0, 0]};
const LEAN_TALK: P = {...LEAN, ra: [d(80), 0, d(20)], re: [d(40), 0, 0]};
const LIFT_SACK: P = {waist: [d(-50), 0, 0], la: [d(80), 0, d(10)], le: [d(20), 0, 0], ra: [d(80), 0, d(-10)], re: [d(20), 0, 0], ll: [d(20), 0, 0], rl: [d(20), 0, 0], lk: [d(-30), 0, 0], rk: [d(-30), 0, 0], head: [d(20), 0, 0]};
const LOCK: P = {ra: [d(80), d(-10), d(-6)], re: [d(40), 0, 0], la: [d(20), 0, d(-6)], head: [d(-6), 0, 0]};
const MON: P = {la: [d(4), 0, d(-4)], ra: [d(4), 0, d(4)], le: [d(10), 0, 0], re: [d(10), 0, 0], head: [d(-8), 0, d(10)]};

// ---------------------------------------------------------------- cast: town
const W_RIDE: [number, number] = [N074 - 0.3, N075 - 0.1];
reg('town', 'gRide6', {
	avatar: 'grandad', fs: 'grandad', start: [0, 0, 0], yaw0: PI / 2, ground: false, hat: 'flat',
	posFn: (t) => seat(TR_TOWN, t, 0, 1.1, -0.6), yawFn: (t) => driveAt(TR_TOWN, t).yaw, vis: [W_RIDE],
	keys: [k(0, SEAT), k(T_CHICKEN, {...SEAT, head: [d(0), d(-30), 0]})], faces: [f(0, 'neutral')],
});
reg('town', 'leoRide6', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: PI / 2, ground: false,
	posFn: (t) => seat(TR_TOWN, t, -0.42, 0.52, -1.55), yawFn: (t) => driveAt(TR_TOWN, t).yaw, vis: [W_RIDE],
	keys: [k(0, STEP), k(T_TOWN, {...STEP, head: [d(6), d(-40), 0]})], faces: [f(0, 'sus'), f(T_TOWN, 'smile')],
});
// the shop: the lady behind the counter, Leo in front of it, Grandad lifting a sack of feed
const SHOP_FLOOR = 0.12;
const LADY: V3 = [0.3, SHOP_FLOOR, COUNTER_Z - 0.7];
const LEO_SHOP: V3 = [1.3, SHOP_FLOOR, COUNTER_Z + 1.15];
const G_SHOP: V3 = [-3.0, SHOP_FLOOR, -7.9];
const W_SHOP: [number, number] = [N075 - 0.15, N076 - 0.1];
reg('town', 'lady', {
	avatar: 'rosa', fs: 'lady', start: LADY, yaw0: 0, ground: false, vis: [W_SHOP],
	keys: [k(0, {la: [d(40), 0, d(-10)], le: [d(60), 0, 0], ra: [d(40), 0, d(10)], re: [d(60), 0, 0], head: [d(-6), 0, 0]}), k(T_LOOKED, {la: [d(40), 0, d(-10)], le: [d(60), 0, 0], ra: [d(40), 0, d(10)], re: [d(60), 0, 0], head: [d(-10), d(6), d(8)]}),
		k(W001, LEAN), k(W002, LEAN_TALK, 'pop'), k(T_MY, {...LEAN, head: [d(-14), d(20), 0]}), k(W003, LEAN), k(T_HES, {...LEAN_TALK, head: [d(4), 0, d(-8)]})],
	faces: [f(0, 'neutral'), f(T_LOOKED, 'sus'), f(W001, 'neutral'), f(W002, 'worried'), f(T_MY, 'worried'), f(W003, 'worried'), f(T_HES, 'smile')],
	talk: ['w001', 'w002', 'w003'],
});
reg('town', 'leoShop', {
	avatar: 'kai', fs: 'leo', start: LEO_SHOP, yaw0: PI, ground: false, vis: [W_SHOP],
	keys: [k(0, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)], head: [d(4), d(-30), 0]}), k(T_LOOKED, {head: [d(4), 0, 0]}), k(L010, {head: [d(0), 0, d(6)]}), k(W002, {la: [d(20), 0, d(-8)], ra: [d(20), 0, d(8)]}), k(L011, {ra: [d(60), 0, d(-20)], re: [d(60), 0, 0], head: [d(6), 0, 0]}), k(W003, SCARED)],
	faces: [f(0, 'neutral'), f(T_LOOKED, 'sus'), f(L010, 'neutral'), f(W002, 'worried'), f(L011, 'worried'), f(T_HES, 'terror')],
	talk: ['l010', 'l011'],
});
reg('town', 'gShop', {
	avatar: 'grandad', fs: 'grandad', start: G_SHOP, yaw0: -PI / 2 - 0.3, ground: false, hat: 'flat', vis: [W_SHOP],
	keys: [k(0, LIFT_SACK), k(N075 + 1.4, {la: [d(70), 0, d(10)], le: [d(70), 0, 0], ra: [d(70), 0, d(-10)], re: [d(70), 0, 0], head: [d(-6), 0, 0]}), k(W003 + 0.5, {la: [d(70), 0, d(10)], le: [d(70), 0, 0], ra: [d(70), 0, d(-10)], re: [d(70), 0, 0], head: [d(-6), d(30), 0]})],
	turns: [tn(N075 + 1.6, PI - 0.5)],
	faces: [f(0, 'neutral'), f(W003, 'sus')],
});
// 1998: her brother runs into the corn after a frisbee (faded memory)
const FRIS0: V3 = [4.5, 1.4, -27];
const FRIS1: V3 = [-1.0, 1.6, -41];
reg('farm', 'bro98', {
	avatar: 'footy', fs: 'crowd', start: [3.2, 0, -26.5], yaw0: PI, vis: [[T_MY - 0.1, L011 - 0.05]],
	moves: [mv(T_MY + 0.2, L011, [0, 0, -39], true)],
	keys: [k(0, {ra: [d(150), 0, d(30)], re: [d(20), 0, 0], head: [d(20), 0, 0]})], faces: [f(0, 'happy')],
});
const frisAt = (t: number): V3 => {
	const u = Math.min(1, Math.max(0, (t - T_MY + 0.1) / 2.2));
	return [FRIS0[0] + (FRIS1[0] - FRIS0[0]) * u, FRIS0[1] + Math.sin(u * PI) * 1.6 + (FRIS1[1] - FRIS0[1]) * u, FRIS0[2] + (FRIS1[2] - FRIS0[2]) * u];
};
const Frisbee: React.FC<{t: number}> = ({t}) => (
	<mesh position={frisAt(t)} rotation={[0.25, t * 14, 0]} castShadow>
		<cylinderGeometry args={[0.14, 0.12, 0.03, 16]} />
		<meshStandardMaterial color="#e8463a" roughness={0.5} />
	</mesh>
);

// ---------------------------------------------------------------- cast: the way home
const W_HOME6: [number, number] = [N076 - 0.3, N085 - 0.1];
reg('farm', 'gHome6', {
	avatar: 'grandad', fs: 'grandad', start: [0, 0, 0], yaw0: 0, ground: false, hat: 'flat',
	posFn: (t) => seat(TR_HOME, t, 0, 1.1, -0.6), yawFn: (t) => driveAt(TR_HOME, t).yaw, vis: [W_HOME6],
	keys: [
		k(0, SEAT), k(T_SKY, SEAT_UP), k(T_NOISE, {...SEAT, head: [d(-10), 0, 0]}), k(N077, SEAT), k(T_ENGINE, {...SEAT, head: [d(-14), d(10), 0]}),
		k(G015, SEAT_PAT, 'pop'), k(G015 + 0.6, {...SEAT_PAT, ra: [d(70), 0, d(10)]}), k(G015 + 1.1, SEAT_PAT), k(N078, SEAT_KEY, 'pop'), k(T_NOPE, {...SEAT, head: [d(-6), 0, 0]}),
		k(N079, SEAT_UP), k(N080, {...SEAT, head: [d(0), d(50), 0]}), k(T_BARK, {...SEAT, head: [d(4), d(60), 0]}), k(G016, SEAT_BACK, 'pop'), k(N082, SEAT), k(T_CLUTCH, {...SEAT, la: [d(60), 0, d(-6)], le: [d(20), 0, 0]}, 'pop'),
		k(T_ROAR, SEAT), k(N084, {...SEAT, head: [d(-4), d(-40), 0]}),
	],
	faces: [f(0, 'neutral'), f(N077, 'sus'), f(T_NOTHING, 'worried'), f(G015, 'worried'), f(T_NOPE, 'shock'), f(N080, 'sus'), f(T_BARK, 'terror'), f(G016, 'terror'), f(T_ROAR, 'joy'), f(N084, 'worried')],
	talk: ['g015', 'g016'],
});
const LEO_OFF = G016 + 0.9;
reg('farm', 'leoStep6', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: 0, ground: false,
	posFn: (t) => seat(TR_HOME, t, -0.42, 0.52, -1.55), yawFn: (t) => driveAt(TR_HOME, t).yaw + (t > N084 - 0.3 ? PI - 0.3 : 0), vis: [[N076 - 0.3, LEO_OFF], [T_JUMP + 0.2, N085 - 0.1]],
	keys: [k(0, STEP), k(N077, {...STEP, head: [d(-4), d(20), 0]}), k(T_NOPE, STEP_SCARED), k(N079, {...STEP, head: [d(10), d(-50), 0]}), k(N080, STEP_SCARED), k(T_BARK, {...STEP_SCARED, head: [d(-4), d(-70), 0]}), k(T_JUMP, STEP_BACK), k(N084 - 0.3, {...STEP_SCARED, head: [d(4), d(10), 0]}, 'pop')],
	faces: [f(0, 'sus'), f(N077, 'worried'), f(T_NOPE, 'shock'), f(N079, 'worried'), f(N080, 'shock'), f(T_BARK, 'terror'), f(T_JUMP, 'shock'), f(T_SOMETHING, 'terror')],
});
// pushing from behind; then running after it and jumping on
const pushPos = (t: number): V3 => {
	const p = seat(TR_HOME, t, 0, 0, -2.25);
	if (t < N082 + 0.6) {
		const s = seat(TR_HOME, t, -0.42, 0, -1.55);
		const u = Math.min(1, Math.max(0, (t - LEO_OFF) / (N082 + 0.6 - LEO_OFF)));
		return [s[0] + (p[0] - s[0]) * u - Math.sin(u * PI) * 0.4, 0, s[2] + (p[2] - s[2]) * u];
	}
	if (t > N083 + 0.6) {
		// falls behind as it rolls away, then catches up and jumps
		const lag = Math.sin(Math.min(1, (t - N083 - 0.6) / (T_JUMP - N083 - 0.6)) * PI) * 2.5;
		return [p[0], 0, p[2] - lag];
	}
	return p;
};
reg('farm', 'leoPush', {
	avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: 0, posFn: pushPos, yawFn: () => 0, vis: [[LEO_OFF, T_JUMP + 0.2]],
	keys: [k(0, 'idle'), k(N082 + 0.5, PUSH, 'pop'), k(T_ARM, {...PUSH, head: [d(16), d(-45), 0]}), k(N083 + 0.6, 'idle')],
	faces: [f(0, 'terror'), f(N082, 'worried'), f(T_ARM, 'terror'), f(N083, 'shock')],
});
// the thing at the edge of the corn
const THING: V3 = [30.6, 0, DIE_Z - 0.5];
reg('farm', 'thing', {
	avatar: 'speed_mon', fs: 'crowN', start: THING, yaw0: PI / 2 + 0.25, vis: [[T_SOMETHING - 0.6, N085 - 0.1]],
	turns: [tn(T_WATCHED, PI / 2 + 0.7)],
	keys: [k(0, MON), k(T_WATCHED, {...MON, head: [d(-4), d(20), d(6)]})], faces: [f(0, 'glow')],
});
// that night: Grandad checks the locks twice
const G_LOCK: V3 = [1.05, F, HOUSE.z1 - 0.45];
reg('farm', 'gLock', {
	avatar: 'grandad', fs: 'grandad', start: G_LOCK, yaw0: -PI / 2, ground: false, vis: [[N085 - 0.1, END6 + 0.1]],
	turns: [tn(T_HE - 0.2, PI - 0.3), tn(T_TWICE - 0.4, -PI / 2)],
	keys: [k(0, LOCK), k(N085 + 0.6, {...LOCK, ra: [d(80), d(-10), d(-20)]}), k(T_HE - 0.2, {head: [d(-6), 0, 0]}), k(T_TWICE - 0.3, LOCK, 'pop'), k(T_TWICE + 0.4, {...LOCK, ra: [d(80), d(-10), d(-20)]})],
	faces: [f(0, 'worried'), f(T_HE, 'sus'), f(T_TWICE, 'worried')],
});

// ---------------------------------------------------------------- scenes
const TOWN6 = (t: number) => town('day', driveAt(TR_TOWN, t).p, {area: 18, mumCar: false, extra: (tt) => <Tractor dv={TR_TOWN} t={tt} running={tt < T_CHICKEN + 0.8} />})(t);
const SHOP6 = town('day', [0, 0, -10], {area: 12, mumCar: false, extra: () => <><Tractor p={[-6.5, 0, LANE_E]} yaw={PI / 2} t={0} running={false} /><pointLight position={[1.5, 2.6, -10.2]} color="#fff0d8" intensity={9} distance={9} decay={1.4} /><pointLight position={[-1.5, 2.6, -8]} color="#fff0d8" intensity={6} distance={9} decay={1.4} /></>});
const MEMORY98 = (t: number) => farm('gold', [1, 0, -32], {area: 16, sat: -0.62, hide: [...VICTIMS.map((v) => v.id), 'dougCrow'], extra: (tt) => <Frisbee t={tt} />})(t);
const SHINS = (t: number) => farm('day', [0, 0, -15], {area: 16})(t);
/** one line of corn moving through the maze towards the track (and following the tractor while Leo pushes) */
const rustleAt = (t: number) => {
	const t0 = N080 + 0.4;
	if (t < t0) return undefined;
	const x = t < N082 ? 4 + (29 - 4) * Math.min(1, (t - t0) / (N082 - t0)) : 29.2;
	const z = t < N082 ? DIE_Z - 1 : Math.min(driveAt(TR_HOME, t).p[2] - 2.5, DIE_Z + 6);
	const a = t > T_SOMETHING - 0.6 ? 0 : 1.1;
	return {x, z, r: 2.4, a};
};
const ROAD6 = (tod: 'pink' | 'dusk') => (t: number) =>
	farm(tod, driveAt(TR_HOME, t).p, {area: 22, rustle: rustleAt(t), extra: (tt) => <HomeTractor t={tt} />})(t);
const LOCKS = (t: number) => farm('night', [0, F, 4], {area: 10, house: {lamps: 1}})(t);

const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};
const inBox = (cam: CamFn, lo: V3, hi: V3): CamFn => (t) => {
	const p = cam(t);
	return {...p, pos: [Math.min(hi[0], Math.max(lo[0], p.pos[0])), Math.min(hi[1], Math.max(lo[1], p.pos[1])), Math.min(hi[2], Math.max(lo[2], p.pos[2]))]};
};
const IN_SHOP = (cam: CamFn) => inBox(cam, [SHOP.x0 + 0.4, 0.9, SHOP.z0 + 0.4], [SHOP.x1 - 0.4, SHOP.h - 0.3, SHOP.z1 - 0.3]);
const IN_ROOM = (cam: CamFn) => inBox(cam, [-3.6, F + 0.8, 0.35], [3.6, HOUSE.ceil - 0.25, 4.7]);
/** a camera riding along beside the tractor (side 1 = its right / east when heading south) */
const tracTo = (dv: Drive, yawOff: number, pitch: number, dist: number, fov = 48, up = 1.6): CamFn => (t) => {
	const s = driveAt(dv, t);
	return lookFrom([s.p[0], up, s.p[2]], s.yaw + yawOff, pitch, dist, fov);
};
const tr = (t: number): V3 => driveAt(TR_HOME, t).p;

// ---------------------------------------------------------------- shots
// n074: Thursday, into town on the tractor for chicken feed
S(N074 - 0.05, tracTo(TR_TOWN, 0.9, 8, 7.5, 48), 'town', TOWN6);
S(T_TOWN - 0.05, onP([-8, 2.2, -2], 0.35, 8, 15, T_TOWN, {fov: 50, push: -0.5}), 'town', TOWN6);
S(T_CHICKEN - 0.05, onA('town', 'gRide6', T_CHICKEN, {dist: 3.0, off: 0.5, pitch: 6, fov: 44}), 'town', TOWN6);
// n075: the shop; the lady behind the counter looks at Leo for a long time
S(N075 - 0.05, IN_SHOP(fixed([3.4, 2.2, -7.0], [0.3, 1.25, COUNTER_Z], 52, [-0.1, 0, 0], N075)), 'town', SHOP6);
S(T_LOOKED - 0.05, IN_SHOP(onA('town', 'lady', T_LOOKED, {dist: 2.6, off: -0.45, pitch: 2, fov: 36, push: -0.12})), 'town', SHOP6);
// w001 / l010 / w002 (the brother, 1998) / l011 / w003 (the shin pads)
S(W001 - 0.05, IN_SHOP(onA('town', 'lady', W001, {dist: 2.7, off: -0.55, pitch: 4, fov: 40})), 'town', SHOP6);
S(L010 - 0.05, IN_SHOP(onA('town', 'leoShop', L010, {dist: 2.4, yaw: PI - 1.1, pitch: 2, fov: 40})), 'town', SHOP6);
S(W002 - 0.05, IN_SHOP(onTwo('town', 'lady', 'leoShop', W002, {dist: 3.4, fov: 46, yaw: -PI / 2 + 0.2})), 'town', SHOP6);
S(T_MY - 0.05, fixed([-4.0, 1.4, -27.5], (t) => { const h = headOf(ALL.farm.bro98, t, -0.2); const fz = frisAt(t); return [(h[0] + fz[0]) / 2, (h[1] + fz[1]) / 2, (h[2] + fz[2]) / 2] as V3; }, 50, [0, 0, -0.4], T_MY), 'farm', MEMORY98);
S(L011 - 0.05, IN_SHOP(onA('town', 'leoShop', L011, {dist: 2.4, yaw: PI - 1.2, pitch: 2, fov: 38})), 'town', SHOP6);
S(W003 - 0.05, IN_SHOP(onA('town', 'lady', W003, {dist: 2.6, off: -0.5, pitch: 2, fov: 38, push: -0.08})), 'town', SHOP6);
S(T_HES - 0.05, onA('farm', 'vFoot', T_HES, {dist: 2.6, off: 0.15, pitch: 6, up: -0.75, fov: 42, push: -0.1}), 'farm', SHINS);
// n076: the way home: pink sky; the tractor starts making a noise
S(N076 - 0.05, tracTo(TR_HOME, 0.8, 10, 9, 50), 'farm', ROAD6('pink'));
S(T_SKY - 0.05, (t) => lookFrom([tr(t)[0] - 6, 6, tr(t)[2]], PI / 2 + 0.3, 8, 34, 54), 'farm', ROAD6('pink'));
S(T_NOISE - 0.05, tracTo(TR_HOME, 0.55, 4, 4.2, 42, 2.0), 'farm', ROAD6('pink'));
// n077: a cough, a bigger cough, nothing; died right next to the maze
S(N077 - 0.05, SH(tracTo(TR_HOME, -0.6, 6, 5.0, 44, 1.8), 0.012, N077, T_NOTHING), 'farm', ROAD6('pink'));
S(T_NOTHING - 0.05, onA('farm', 'gHome6', T_NOTHING, {dist: 2.8, off: -1.1, pitch: 4, fov: 42}), 'farm', ROAD6('pink'));
S(T_ENGINE - 0.05, onP([TRACK_X - 2, 1.4, DIE_Z], PI / 2 + 0.25, 14, 16, T_ENGINE, {fov: 50, push: -0.6}), 'farm', ROAD6('pink'));
// g015: come on, old girl (pats the tractor); n078: the key: click, click, nothing
S(G015 - 0.05, onA('farm', 'gHome6', G015, {dist: 2.7, off: -1.2, pitch: 6, fov: 40, push: -0.05}), 'farm', ROAD6('pink'));
S(N078 - 0.05, onA('farm', 'gHome6', N078, {dist: 2.5, off: -1.0, pitch: 14, up: -0.35, fov: 38}), 'farm', ROAD6('pink'));
S(T_CLICK2 - 0.05, onA('farm', 'gHome6', T_CLICK2, {dist: 2.4, off: -1.3, pitch: 4, fov: 34}), 'farm', ROAD6('pink'));
S(T_NOPE + 0.2, onA('farm', 'leoStep6', T_NOPE + 0.2, {dist: 2.6, yaw: PI / 2 + 0.6, pitch: 4, fov: 40}), 'farm', ROAD6('pink'));
// n079: the sun touching the hills, going down like a coin into a slot
S(N079 - 0.05, fixed([TRACK_X + 1.5, 3.2, DIE_Z + 5], [TRACK_X - 100, 7, DIE_Z - 100], 50, [0, 0.06, 0], N079), 'farm', ROAD6('pink'));
S(T_SEE - 0.05, onA('farm', 'leoStep6', T_SEE, {dist: 2.6, yaw: PI / 2 + 0.3, pitch: 4, fov: 40}), 'farm', ROAD6('pink'));
S(T_COIN - 0.05, fixed([TRACK_X, 2.6, DIE_Z], [TRACK_X - 200, 13, DIE_Z - 200], 16, [0, 0, 0], T_COIN), 'farm', ROAD6('pink'));
// n080: the corn by the road starts to rustle: not like wind; one line of corn moving, coming towards us
S(N080 - 0.05, (t) => { const r = rustleAt(t); return lookFrom([r ? r.x : 6, 1.5, DIE_Z - 1], PI / 2 + 0.15, 10, 9, 48); }, 'farm', ROAD6('pink'));
S(T_NOTWIND - 0.05, onTwo('farm', 'gHome6', 'leoStep6', T_NOTWIND, {dist: 4.0, yaw: PI / 2 - 0.1, pitch: 6, fov: 46}), 'farm', ROAD6('pink'));
S(WT('n080', 'wind', 13) - 0.05, onP([10, 2, DIE_Z], PI / 2 + 0.05, 24, 34, WT('n080', 'wind', 13), {fov: 54}), 'farm', ROAD6('pink'));
S(T_THIS - 0.05, (t) => { const r = rustleAt(t); return lookFrom([r ? r.x : 20, 1.2, DIE_Z - 1], PI / 2 + 0.05, 42, 13, 50); }, 'farm', ROAD6('pink'));
S(T_COMING - 0.05, fixed([TRACK_X - 1.8, 1.3, DIE_Z + 1.5], (t) => { const r = rustleAt(t); return [r ? r.x : 25, 1.2, DIE_Z - 1]; }, 44), 'farm', ROAD6('pink'));
// n081: from the middle of the field, a bark
S(N081 - 0.05, onP([MAZE_C[0] + 6, 2, MAZE_C[2]], PI / 2 + 0.6, 28, 40, N081, {fov: 52, push: -1.2}), 'farm', ROAD6('dusk'));
S(T_BARK - 0.05, onTwo('farm', 'gHome6', 'leoStep6', T_BARK, {dist: 3.8, yaw: PI / 2 - 0.2, pitch: 6, fov: 44}), 'farm', ROAD6('dusk'));
// g016: Leo. Get off and push.
S(G016 - 0.05, onA('farm', 'gHome6', G016 + 0.3, {dist: 2.8, yaw: 2.0, pitch: 16, fov: 42}), 'farm', ROAD6('dusk'));
// n082: pushing; Grandad steers; the barking closer; the corn shaking by Leo's arm
S(N082 - 0.05, tracTo(TR_HOME, PI / 2 + 0.9, 26, 7.5, 48, 1.2), 'farm', ROAD6('dusk'));
S(N082 + 1.5, onA('farm', 'leoPush', N082 + 1.5, {dist: 3.0, yaw: PI / 2 + 0.35, pitch: 30, fov: 42}), 'farm', ROAD6('dusk'));
S(T_STEER - 0.05, onA('farm', 'gHome6', T_STEER, {dist: 2.8, off: -1.2, pitch: 6, fov: 42}), 'farm', ROAD6('dusk'));
S(T_BARKING - 0.05, (t) => lookFrom([tr(t)[0] - 3, 1.2, tr(t)[2] - 2.5], PI / 2 + 0.1, 30, 9, 50), 'farm', ROAD6('dusk'));
S(T_ARM - 0.05, (t) => { const p = pushPos(t); return lookFrom([p[0] - 0.8, 1.0, p[2]], -0.35, 6, 2.8, 42); }, 'farm', ROAD6('dusk'));
// n083: it rolls down the little hill; the clutch; the engine roars; Leo jumps on the back
S(N083 - 0.05, tracTo(TR_HOME, PI / 2 + 0.2, 8, 9, 50, 1.4), 'farm', ROAD6('dusk'));
S(T_CLUTCH - 0.05, (t) => { const h = headOf(ALL.farm.gHome6, t); return lookFrom([h[0], h[1] - 0.2, h[2]], driveAt(TR_HOME, t).yaw + 0.5, 4, 2.8, 42); }, 'farm', ROAD6('dusk'));
S(T_ROAR - 0.05, tracTo(TR_HOME, -0.4, 6, 5.5, 46, 2.2), 'farm', ROAD6('dusk'));
S(T_JUMP - 0.3, tracTo(TR_HOME, PI / 2 + 0.8, 24, 7.5, 48, 1.2), 'farm', ROAD6('dusk'));
// n084: looking back: something long and thin at the edge of the corn, right where we'd been; it watched us go
S(N084 - 0.05, (t) => { const h = headOf(ALL.farm.leoStep6, t); return lookFrom([h[0], h[1] - 0.2, h[2]], driveAt(TR_HOME, t).yaw + PI - 0.25, 6, 2.6, 40); }, 'farm', ROAD6('dusk'));
S(T_SOMETHING - 0.05, (t) => { const h = headOf(ALL.farm.leoStep6, t); return {pos: [h[0] + 0.4, h[1] + 0.1, h[2] - 0.3], look: [THING[0], 2.1, THING[2]], fov: 14}; }, 'farm', ROAD6('dusk'));
S(T_RIGHT - 0.05, onA('farm', 'thing', T_RIGHT, {dist: 5.0, off: 0.15, pitch: 4, up: -0.4, fov: 40, push: -0.2}), 'farm', ROAD6('dusk'));
S(T_WATCHED - 0.05, (t) => { const p = tr(t); return {pos: [p[0] + 0.6, 3.2, p[2] + 2.5], look: [THING[0], 1.8, THING[2]], fov: 26}; }, 'farm', ROAD6('dusk'));
// n085: that night: Grandad checks all the locks, twice
S(N085 - 0.05, onP([0, 2, HOUSE.z1], 0.3, 6, 13, N085, {fov: 48, push: -0.6}), 'farm', LOCKS);
S(T_LOCKS - 0.05, IN_ROOM(fixed([-1.3, F + 1.6, 3.0], H('farm', 'gLock', -0.2), 44, [0, 0, 0.05], T_LOCKS)), 'farm', LOCKS);
S(T_TWICE - 0.35, IN_ROOM(fixed([-1.5, F + 1.45, 3.4], [0.6, F + 1.2, HOUSE.z1 - 0.3], 40, [0, 0, 0.04], T_TWICE)), 'farm', LOCKS);
void [st, drone, POINT, LOOK_UP];
