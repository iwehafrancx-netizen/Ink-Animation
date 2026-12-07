/**
 * Part 1 (0 - 46 s): the rule. The farm at the end of Mill Road, IShowSpeed on his pole all day, the sun touching the
 * hills, the scary close-up description at night, barking in the maze, the corn splitting, the new scarecrow next morning.
 */
import React from 'react';
import {
	circle, d, drone, WI, f, FOURS, k, LS, MONSTER, MONSTER2, mv, onA, onP, PI, reg, run, S, SH, st, tn, WT, LOOK_UP, POINT, SCARED,
} from './core';
import {ARMS, ARMS_TWITCH} from './common';
import {farm} from './scenes';
import {MAZE, POLE, ROAD_Z, TRACK_X, VICTIM_POLES, HOUSE} from './World';
import {Crow, Flock} from './props';
import {G} from './Glb';

type V3 = [number, number, number];
const N001 = LS('n001');
const T_FARM = WT('n001', 'farm');
const T_KID = WT('n001', 'every');
const T_IF = WT('n001', 'if');
const T_ISS1 = WT('n001', 'ishowspeed');
const N002 = LS('n002');
const T_STRAW = WT('n002', 'straw');
const T_RED = WT('n002', 'red');
const T_ARMS = WT('n002', 'arms');
const T_CROWS = WT('n002', 'crows');
const T_MOVE = WT('n002', "doesn't");
const N003 = LS('n003');
const T_HEAD = WT('n003', 'head');
const T_FING = WT('n003', 'fingers');
const T_DROP = WT('n003', 'drops');
const N004 = LS('n004');
const T_TALL = WT('n004', 'twice');
const T_MOUTH = WT('n004', 'mouth');
const T_STRAWT = WT('n004', 'straw');
const T_EYES = WT('n004', 'eyes');
const T_HEADL = WT('n004', 'headlights');
const T_FINGERS = WT('n004', 'fingers');
const N005 = LS('n005');
const T_HEAR = WT('n005', 'hear');
const T_BARK = WT('n005', 'barking');
const T_CL1 = WT('n005', 'closer');
const T_CL2 = WT('n005', 'closer', WT('n005', 'closer') === T_CL1 ? 0 : 0);
const N006 = LS('n006');
const T_SPLIT = WT('n006', 'splits');
const T_NEXT = WT('n006', 'next', WI('n006', 'and'));
const T_CLOTHES = WT('n006', 'clothes');
const N007 = LS('n007');
void T_CL2;

// ---------------------------------------------------------------- cast
const SP: V3 = [POLE[0], 0.7, POLE[2]];
// IShowSpeed on the pole all day; at sunset his head turns, fingers twitch, he drops onto all fours
reg('farm', 'spd1', {
	avatar: 'speed_crow', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[0, N004 - 0.05]],
	moves: [mv(T_DROP + 0.05, T_DROP + 0.35, [POLE[0], 0.0, POLE[2] + 0.6])],
	keys: [
		k(0, ARMS(8)), k(T_HEAD - 0.05, ARMS(0, -55), 'pop'), k(T_HEAD + 0.6, ARMS(-4, -40)),
		k(T_FING - 0.05, ARMS_TWITCH(-40), 'pop'), k(T_FING + 0.25, ARMS(-4, -40), 'pop'), k(T_FING + 0.45, ARMS_TWITCH(-40), 'pop'), k(T_FING + 0.7, ARMS(-4, -40), 'pop'),
		k(T_DROP + 0.05, FOURS, 'heavy'), k(T_DROP + 0.9, {...FOURS, head: [d(80), 0, d(10)]}),
	],
	faces: [f(0, 'neutral'), f(T_HEAD - 0.05, 'glow_l'), f(T_DROP, 'glow')],
	hat: 'straw', straw: true, fingers: true, pole: true,
	eyes: (t) => (t > T_HEAD ? 1 : 0),
});
// the night monster standing beside the porch (twice as tall as the door), then close-ups
const PORCH_SPOT: V3 = [-3.0, 0, HOUSE.z1 + 3.4];
reg('farm', 'spd2', {
	avatar: 'speed_crow', fs: 'crowN', start: PORCH_SPOT, yaw0: 0.2, vis: [[N004 - 0.1, N005 - 0.05]],
	keys: [k(0, MONSTER), k(T_MOUTH - 0.1, {...MONSTER2, head: [d(26), 0, d(-8)]}), k(T_EYES - 0.1, {...MONSTER, head: [d(38), 0, d(6)]}, 'pop'),
		k(T_FINGERS - 0.15, {...MONSTER, la: [d(85), 0, d(-30)], le: [d(15), 0, 0], ra: [d(85), 0, d(30)], re: [d(15), 0, 0], head: [d(24), 0, 0]}, 'pop')],
	faces: [f(0, 'glow')], hat: 'straw', straw: true, fingers: true, eyes: 1,
});
// in the maze (south ring path, z = -47): he gallops on all fours towards the camera
const RING_Z = -47;
reg('farm', 'spd3', {
	avatar: 'speed_crow', fs: 'crowN', start: [-24, 0, RING_Z], yaw0: PI / 2, vis: [[T_BARK - 0.3, N006 - 0.05]],
	moves: [mv(T_BARK - 0.2, N006 - 0.1, [6, 0, RING_Z], true)],
	keys: [k(0, FOURS), k(T_CL1, {...FOURS, head: [d(75), 0, d(-10)]})],
	faces: [f(0, 'glow')], hat: 'straw', straw: true, fingers: true, eyes: 1, runMul: 0.8,
	barks: [[T_BARK, T_BARK + 0.6], [T_CL1, T_CL1 + 0.4]],
});
// the corn splits: he bursts out sideways at the kid's spot (camera)
const BURST: V3 = [11.5, 0, RING_Z - 2.3];
reg('farm', 'spd4', {
	avatar: 'speed_crow', fs: 'crowN', start: [11.5, 0, RING_Z - 3.2], yaw0: 0, vis: [[N006 - 0.05, T_NEXT - 0.05]],
	moves: [mv(T_SPLIT - 0.1, T_SPLIT + 0.25, BURST)],
	keys: [k(0, FOURS), k(T_SPLIT + 0.2, {...MONSTER, la: [d(110), 0, d(-30)], le: [d(10), 0, 0], ra: [d(110), 0, d(30)], re: [d(10), 0, 0], head: [d(20), 0, 0]}, 'pop')],
	faces: [f(0, 'glow')], hat: 'straw', straw: true, fingers: true, eyes: 1,
});
// two kids on bikes at the road: "every kid knows the rule"
reg('farm', 'kidA', {avatar: 'jax', fs: 'crowd', start: [-2.4, 0, ROAD_Z - 3.2], yaw0: PI - 0.3, vis: [[T_KID - 0.3, T_IF]], keys: [k(0, LOOK_UP), k(T_KID + 0.3, POINT, 'pop')], faces: [f(0, 'worried')]});
reg('farm', 'kidB', {avatar: 'mia', fs: 'girl', start: [-1.2, 0, ROAD_Z - 3.5], yaw0: PI + 0.2, vis: [[T_KID - 0.3, T_IF]], keys: [k(0, SCARED), k(T_KID + 0.6, {...SCARED, head: [d(-6), d(-30), 0]})], faces: [f(0, 'terror')]});

// ---------------------------------------------------------------- scenes
/** the tractor's two headlights (front of the tractor parked at home faces -z) */
const Headlights: React.FC<{p: V3}> = ({p}) => (
	<>
		{[-0.34, 0.34].map((x) => (
			<mesh key={x} position={[p[0] + x, p[1], p[2]]}>
				<sphereGeometry args={[0.09, 12, 10]} />
				<meshBasicMaterial color={[4, 3.6, 2.6]} toneMapped={false} />
			</mesh>
		))}
		<pointLight position={[p[0], p[1], p[2] - 0.6]} intensity={10} distance={9} color="#fff0c8" />
	</>
);
const crowsOn = (t: number, from: number) => (t >= from ? <Crow p={[POLE[0] + 0.05, 4.95, POLE[2]]} yaw={1.2} t={t} seed={1} /> : null);
const D1 = farm('day', POLE, {area: 18, extra: (t) => <>{crowsOn(t, T_CROWS + 1.2)}{t >= T_CROWS - 0.2 && t < T_CROWS + 3 && <Flock c={POLE} t={t} t0={T_CROWS - 0.2} n={6} land={[POLE[0], 4.95, POLE[2]]} />}</>});
const GOLD = farm('gold', POLE, {area: 18, extra: (t) => crowsOn(t, 0)});
const PINK = farm('pink', POLE, {area: 18});
const NIGHT_PORCH = farm('night', PORCH_SPOT, {area: 14});
const MAZE_N = farm('dusk', [0, 0, RING_Z], {area: 18, rustle: undefined});
const mazeRustle = (t: number) => {
	const a = sm2((t - T_BARK + 0.3) / 0.5);
	const x = -24 + ((t - (T_BARK - 0.2)) / (N006 - 0.1 - (T_BARK - 0.2))) * 30;
	return {x, z: RING_Z, r: 4.5, a};
};
const sm2 = (x: number) => Math.max(0, Math.min(1, x));
const MAZE_RUN = (t: number) => farm('dusk', [0, 0, RING_Z], {area: 18, rustle: mazeRustle(t)})(t);
const SPLIT = (t: number) => farm('dusk', [11, 0, RING_Z], {area: 12, rustle: {x: 11.5, z: RING_Z - 1.6, r: 2.6, a: t > T_SPLIT - 0.6 ? 2.5 : 0}})(t);
const MORNING = farm('dawn', VICTIM_POLES[8], {area: 18, extra: (t) => <Crow p={[VICTIM_POLES[8][0] + 0.6, 2.5, VICTIM_POLES[8][2]]} t={t} seed={4} yaw={-0.6} />});

// ---------------------------------------------------------------- shots
// n001: high over Mill Road, flying north to the farm, the field and the maze beyond
S(0, drone([st(0, [0, 2, ROAD_Z + 4], 0.15, 32, 46, {fov: 50}), st(T_FARM + 0.2, [0, 3, -6], 0.05, 26, 34, {fov: 50, fly: 2.6, creep: 0.4})]), 'farm', farm('day', [0, 0, 0], {area: 30}));
S(T_KID - 0.05, onP([-1.8, 1.2, ROAD_Z - 3.3], PI - 0.4, 6, 3.6, T_KID, {fov: 46, drift: 0.05}), 'farm', farm('day', [-1.8, 0, ROAD_Z - 3], {extra: () => <><G id="pt_Bicycle" p={[-3.4, 0, ROAD_Z - 2.2]} yaw={PI / 2} /><G id="pt_Bicycle" p={[0.3, 0, ROAD_Z - 2.4]} yaw={PI / 2 + 0.2} /></>}));
// "if you're still in the corn": low between the corn walls of the maze at golden hour, creeping forward
S(T_IF - 0.05, drone([st(T_IF - 0.05, [0, 1.3, -44], 0, 2, 3.0, {fov: 52, creep: 1.6, drift: 0})]), 'farm', farm('gold', [0, 0, -44], {area: 16}));
S(T_ISS1 - 0.05, onA('farm', 'spd1', T_ISS1, {dist: 7.5, yaw: 0.15, pitch: -8, up: -0.6, fov: 44, push: -0.9}), 'farm', GOLD);
// n002: all day on the pole: orbit, hat, shirt, arms, crows
S(N002 - 0.05, circle('farm', 'spd1', N002, T_STRAW - N002 + 0.1, {yaw0: -0.9, turns: 0.14, dist: 9, pitch: 8, up: -1.2, fov: 46}), 'farm', D1);
S(T_STRAW - 0.05, onA('farm', 'spd1', T_STRAW, {dist: 2.6, yaw: 0.25, pitch: -12, up: 0.35, fov: 40, push: -0.1}), 'farm', D1);
S(T_RED - 0.05, drone([st(T_RED - 0.05, [POLE[0], 3.0, POLE[2]], -0.3, 2, 3.2, {fov: 42, creep: 0.4, drift: 4})]), 'farm', D1);
S(T_ARMS - 0.05, drone([st(T_ARMS - 0.05, [POLE[0], 3.2, POLE[2]], 0.05, 4, 6.5, {fov: 48}), st(T_CROWS - 0.1, [POLE[0], 3.3, POLE[2]], 0.15, 4, 8.5, {fov: 48, fly: 0.8})]), 'farm', D1);
S(T_CROWS - 0.05, onA('farm', 'spd1', T_CROWS, {dist: 4.2, yaw: 0.6, pitch: -4, up: 0.5, fov: 44}), 'farm', D1);
S(T_MOVE - 0.05, onP([POLE[0], 2.4, POLE[2]], -0.25, 6, 14, T_MOVE, {fov: 46, push: -0.4}), 'farm', D1);
// n003: the sun touches the hills -> head turns -> fingers -> drop
S(N003 - 0.05, onP([POLE[0], 3.2, POLE[2]], 0.65 * PI + 0.1, 2, 13, N003, {fov: 44, drift: 0.02}), 'farm', PINK);
S(T_HEAD - 0.08, onA('farm', 'spd1', T_HEAD, {dist: 2.4, yaw: -0.2, pitch: -10, up: 0.25, fov: 38}), 'farm', PINK);
S(T_FING - 0.05, drone([st(T_FING - 0.05, [POLE[0] - 1.6, 3.35, POLE[2]], 0.1, -4, 2.2, {fov: 40, creep: 0.3})]), 'farm', PINK);
S(T_DROP - 0.05, SH(onP([POLE[0], 1.4, POLE[2]], 0.35, 6, 7.5, T_DROP, {fov: 48}), 0.05, T_DROP + 0.3, T_DROP + 0.8), 'farm', PINK);
// n004: night, beside the porch: twice as tall as the door; the mouth, the straw, the eyes, the fingers
S(N004 - 0.05, onP([PORCH_SPOT[0] + 0.6, 2.2, PORCH_SPOT[2]], 0.75, 4, 8.5, N004, {fov: 48, push: -0.3}), 'farm', NIGHT_PORCH);
S(T_TALL - 0.05, onA('farm', 'spd2', T_TALL, {dist: 4.2, off: 0.3, pitch: -22, up: -0.4, fov: 46, push: -0.15}), 'farm', NIGHT_PORCH);
S(T_MOUTH - 0.05, onA('farm', 'spd2', T_MOUTH, {dist: 2.4, off: -0.15, pitch: -6, up: -0.05, fov: 36, push: -0.12}), 'farm', NIGHT_PORCH);
S(T_STRAWT - 0.05, onA('farm', 'spd2', T_STRAWT, {dist: 2.2, off: 0.25, pitch: -2, up: -0.1, fov: 34}), 'farm', NIGHT_PORCH);
S(T_EYES - 0.05, onA('farm', 'spd2', T_EYES, {dist: 2.2, off: 0.05, pitch: -4, up: 0.05, fov: 30, push: -0.2}), 'farm', NIGHT_PORCH);
S(T_HEADL - 0.05, onP([6.5, 1.15, 3.2], PI + 0.3, 4, 3.6, T_HEADL, {fov: 40, push: -0.25}), 'farm', farm('night', [6.5, 0, 4], {area: 10, extra: () => <Headlights p={[6.5, 1.15, 3.15]} />}));
S(T_FINGERS - 0.05, onA('farm', 'spd2', T_FINGERS, {dist: 3.4, off: 0.7, pitch: 2, up: -1.3, fov: 44}), 'farm', NIGHT_PORCH);
// n005: in the maze at dusk: listening -> barking -> closer, closer
S(N005 - 0.05, drone([st(N005 - 0.05, [10, 1.2, RING_Z], PI / 2, 2, 3.4, {fov: 52, creep: 0.4})]), 'farm', MAZE_N);
S(T_HEAR - 0.05, onP([4, 1.0, RING_Z], PI / 2, 4, 2.8, T_HEAR, {fov: 50, push: 0.2}), 'farm', MAZE_RUN);
S(T_BARK - 0.05, run('farm', 'spd3', {yaw: PI / 2, dist: 6.5, pitch: 5, fov: 50, up: -1.2}), 'farm', MAZE_RUN);
S(T_CL1 - 0.05, SH(onP([10, 1.1, RING_Z], PI / 2, 2, 2.6, T_CL1, {fov: 54, push: 0}), 0.02, T_CL1, T_CL1 + 1.5), 'farm', MAZE_RUN);
S(WT('n005', 'closer') + 0.65, SH(run('farm', 'spd3', {yaw: PI / 2 - 0.15, dist: 4.5, pitch: 4, fov: 54}), 0.03, 0, 99), 'farm', MAZE_RUN);
// n006: the corn next to you splits -> next morning, the new scarecrow
S(N006 - 0.05, SH(drone([st(N006 - 0.05, [11.5, 1.0, RING_Z - 2.6], -0.1, 2, 3.2, {fov: 50, creep: 0.2}), st(T_SPLIT + 0.05, [11.5, 2.05, RING_Z - 2.3], -0.1, -12, 3.3, {fov: 64, fly: 0.3})]), 0.05, T_SPLIT, T_SPLIT + 0.7), 'farm', SPLIT);
S(T_NEXT - 0.05, drone([st(T_NEXT - 0.05, [VICTIM_POLES[8][0], 2.0, VICTIM_POLES[8][2]], 0.4, 6, 9, {fov: 46}), st(T_CLOTHES - 0.1, [VICTIM_POLES[8][0], 2.0, VICTIM_POLES[8][2]], 0.2, 2, 3.2, {fov: 42, fly: 1.4})]), 'farm', MORNING);
void [N007, MAZE, TRACK_X, tn, VICTIM_POLES];
