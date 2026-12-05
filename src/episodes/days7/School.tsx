/**
 * 7 Days - Day 1: school. A classroom (board, desks, lockers, the air vent in the ceiling) + the park field outside.
 */
import React from 'react';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {TodLights, B, ctex, glow, mat, std} from '../town1/Sets';
import {Room, tm} from '../numbers/Winter';
import {
	ALL, an, BARK_SIT, Cast, CHEER, cl, d, drone, f, FOURS, GRAB, HeldBall, k, LS, mv, Notebook, onA, onP, onTwo, PhoneProp, PI, Post, reg, run, S, SCARED, SH, SIT, sm,
	st, tn, W, WRITE, WT, PHONE, CARRIED, LOOK_UP, BOARD, LE, FPS,
} from './core';
import {town, TOWN_EXTRAS} from './Home';

// ---------------------------------------------------------------- set
const VENT: V3 = [1.25, 3.82, -0.35];
const boardTex = () => ctex('d7board', 512, 192, (c, Wd) => {
	c.clearRect(0, 0, Wd, 192);
	c.fillStyle = 'rgba(245,245,235,0.92)';
	c.font = 'bold 50px Comic Sans MS, sans-serif';
	c.textAlign = 'center';
	c.fillText('MATH', Wd / 2, 60);
	c.font = '40px Comic Sans MS, sans-serif';
	c.fillText('7 x 6 = 42     81 / 9 = 9', Wd / 2, 118);
	c.fillText('12 + 19 = 31', Wd / 2, 170);
});
const lockerTex = () => ctex('d7locker', 128, 256, (c, Wd, Ht) => {
	c.fillStyle = '#3f6fc0';
	c.fillRect(0, 0, Wd, Ht);
	c.fillStyle = '#2f5aa0';
	for (let i = 0; i < 5; i++) c.fillRect(30, 20 + i * 10, 68, 5);
	c.fillStyle = '#c9ccd2';
	c.fillRect(96, 120, 10, 30);
	c.strokeStyle = '#24467e';
	c.lineWidth = 6;
	c.strokeRect(3, 3, Wd - 6, Ht - 6);
});
export const SchoolRoom: React.FC<{t: number; ventOpen: number; eyes: number; rattle: number}> = ({t, ventOpen, eyes, rattle}) => {
	const wall = std('#e9e4c8', 0.9);
	const floor = tm('d7floor', ctex('d7tile', 128, 128, (c, Wd, Ht) => {
		for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
			c.fillStyle = (x + y) % 2 ? '#d8d4c8' : '#bfc6cc';
			c.fillRect((x * Wd) / 2, (y * Ht) / 2, Wd / 2, Ht / 2);
		}
	}, [16, 16]), 0.5);
	const shake = rattle > 0 ? Math.sin(t * 70) * 0.012 * rattle : 0;
	// the vent cover: shakes, then falls to the floor (ventOpen 0..1 = falling)
	const fall = ventOpen;
	const coverP: V3 = fall <= 0 ? [VENT[0] + shake, VENT[1] - 0.02, VENT[2]] : [VENT[0] + 0.25 * fall, Math.max(0.03, VENT[1] - 0.02 - 3.8 * fall * fall), VENT[2] + 0.2 * fall];
	return (
		<Room w={10} d={10} h={3.9} wall={wall} floor={floor} closed>
			<B p={[0, 1.95, -4.86]} s={[4.6, 1.7, 0.08]} m={std('#2f4a3a', 0.9)} />
			<B p={[0, 1.07, -4.78]} s={[4.7, 0.08, 0.16]} m={std('#8a6a4a', 0.7)} />
			<mesh position={[0, 2.2, -4.81]} material={mat('d7boardm', () => new THREE.MeshBasicMaterial({transparent: true, map: boardTex()}))}>
				<planeGeometry args={[4.2, 1.6]} />
			</mesh>
			<RbModel id={MODEL.clock} pos={[3.2, 2.7, -4.85]} yaw={PI / 2} />
			<RbModel id={MODEL.bookshelf} pos={[-4.4, 0, -2.6]} yaw={PI / 2} />
			{/* window on the right wall: summer sky + the field */}
			<group position={[4.88, 1.9, -1.2]} rotation={[0, -PI / 2, 0]}>
				<B p={[0, 0, 0]} s={[2.1, 1.7, 0.1]} m={std('#f4f1ea', 0.6)} />
				<mesh position={[0, 0.2, 0.06]} material={glow([0.75, 0.9, 1.1])}>
					<planeGeometry args={[1.8, 1.0]} />
				</mesh>
				<mesh position={[0, -0.5, 0.06]} material={glow([0.35, 0.75, 0.3])}>
					<planeGeometry args={[1.8, 0.4]} />
				</mesh>
				<B p={[0, 0, 0.09]} s={[0.06, 1.5, 0.04]} m={std('#f4f1ea', 0.6)} />
			</group>
			{/* lockers along the left wall (front half) */}
			{Array.from({length: 6}, (_, i) => (
				<group key={i} position={[-4.78, 0, 1.0 + i * 0.6]}>
					<mesh position={[0.12, 1.0, 0]} rotation={[0, PI / 2, 0]} material={mat('d7lockm', () => new THREE.MeshStandardMaterial({map: lockerTex(), roughness: 0.4, metalness: 0.3}))}>
						<planeGeometry args={[0.58, 2.0]} />
					</mesh>
				</group>
			))}
			{/* posters */}
			{[['READ!', '#e85a3a', -2.4], ['SPORTS DAY', '#3a9ae8', 2.6]].map(([txt, col, x]) => (
				<mesh key={txt as string} position={[x as number, 2.3, 4.88]} rotation={[0, PI, 0]} material={std(col as string, 0.8)}>
					<planeGeometry args={[1.0, 0.7]} />
				</mesh>
			))}
			{[-2.4, 0, 2.4].map((x) => [-1.2, 0.6].filter((z) => !(z < 0 && x > -1)).map((z) => <RbModel key={`${x}${z}`} id={MODEL.desk} pos={[x, 0, z]} yaw={PI} />))}
			{/* ceiling lights + the vent */}
			{[-2.2, 2.2].map((x) => (
				<mesh key={x} position={[x, 3.8, 1.0]} material={glow([1.6, 1.6, 1.5])}>
					<boxGeometry args={[2.4, 0.06, 0.4]} />
				</mesh>
			))}
			<group position={[VENT[0], VENT[1] + 0.006, VENT[2]]}>
				<mesh rotation={[PI / 2, 0, 0]}>
					<planeGeometry args={[0.9, 0.6]} />
					<meshBasicMaterial color="#050506" side={THREE.DoubleSide} />
				</mesh>
				{eyes > 0 &&
					[-1, 1].map((s) => (
						<mesh key={s} position={[s * 0.13, -0.004, 0.05]} rotation={[PI / 2, 0, 0]}>
							<circleGeometry args={[0.055, 14]} />
							<meshBasicMaterial color={[2.2 * eyes, 0.12, 0.08]} toneMapped={false} side={THREE.DoubleSide} />
						</mesh>
					))}
			</group>
			{eyes > 0 && <pointLight position={[VENT[0], VENT[1] - 0.3, VENT[2]]} color="#ff2a1a" intensity={0.5 * eyes} distance={2} />}
			<group position={coverP} rotation={[fall > 0 ? 0.6 * fall : 0, 0, fall > 0 ? 0.3 * fall : 0]}>
				<B p={[0, 0, 0]} s={[0.95, 0.04, 0.65]} m={std('#c9ccd2', 0.35, 0.6)} />
				{Array.from({length: 7}, (_, i) => (
					<B key={i} p={[-0.36 + i * 0.12, -0.03, 0]} s={[0.04, 0.03, 0.55]} m={std('#9aa0a8', 0.4, 0.6)} />
				))}
			</group>
		</Room>
	);
};

// ---------------------------------------------------------------- timing
const N102 = LS('n102');
const T_LAUGH = WT('n102', 'he', 9);
const N102B = LS('n102b');
const T_SHOWED = WT('n102b', 'showed');
const J101 = LS('j101');
const N103 = LS('n103');
const T_MEDAL = WT('n103', 'medal');
const N103B = LS('n103b');
const T_LAP = WT('n103b', 'then');
const N104 = LS('n104');
const T_VENT = WT('n104', 'air');
const N105 = LS('n105');
const N106 = LS('n106');
const J102 = LS('j102');
const N107 = LS('n107');
const T_QUIET = WT('n107', 'everybody');
const T_BROOKS = WT('n107', 'even');
const N108 = LS('n108');
const T_FELL = WT('n108', 'fell');
const T_EYES = WT('n108', 'two');
const S101 = LS('s101');
const N109 = LS('n109');
const T_JRAN = WT('n109', 'then');
const N110 = LS('n110');
const T_SPOUT = WT('n110', 'and', 8);
const T_LAND = WT('n110', 'landed');
const T_AFTER = WT('n110', 'went');
const N111 = LS('n111');
const T_FIELD = WT('n111', 'jay');
const T_CAUGHT = WT('n111', 'caught');
const T_GRAB = WT('n111', 'grabbed');
const N112 = LS('n112');
const T_BELL = WT('n112', 'the', 4);
const N112B = LS('n112b');
const N112C = LS('n112c');
const N113 = LS('n113');
const T_SAT = WT('n113', 'sat');
const T_LOOKME = WT('n113', 'looked');
const X101 = LS('x101');
const N114 = LS('n114');
const N115 = LS('n115');
const DAY1 = [LS('n101') - 2.5, LS('n201') - 2.4] as [number, number];
const CLASS_A: [number, number] = [N103 - 0.3, N103B];
const CLASS_B: [number, number] = [N104 - 0.3, N111 + 1.8];
const CLASS_C: [number, number] = [N112 - 0.3, DAY1[1]];
const LOCKERS: [number, number] = [DAY1[0], N103];

// ---------------------------------------------------------------- cast
const SEAT_Y = 0.47;
const seat = (x: number, z: number): V3 => [x, SEAT_Y, z + 0.3];
const LEO_SEAT = seat(0, 0.6);
const JAY_SEAT = seat(2.4, 0.6);
const sitK = (o = {}) => SIT({la: [d(60), 0, d(4)], le: [d(30), 0, 0], ra: [d(60), 0, d(-4)], re: [d(30), 0, 0], ...o});
// lockers
reg('school', 'leoLock', {avatar: 'kai', fs: 'leo', start: [-3.9, 0, 3.3], yaw0: PI - 0.5, vis: [LOCKERS], keys: [k(0, 'idle'), k(N102 + 0.3, {la: [d(40), 0, d(-10)], ra: [d(40), 0, d(10)], head: [d(-4), 0, 0]}), k(T_SHOWED - 0.1, PHONE, 'pop'), k(T_SHOWED + 0.3, {rh: [0.5, 1.0, -1.6], hw: [0, 1, 0], head: [d(-6), d(-10), 0]})], faces: [f(0, 'worried'), f(J101, 'sus')], rHand: (t) => (t > T_SHOWED - 0.2 ? <PhoneProp /> : null)}, 'stand');
reg('school', 'jayLock', {avatar: 'milo', fs: 'crowd', start: [-3.7, 0, 1.9], yaw0: 0.3, vis: [LOCKERS], keys: [k(0, 'idle'), k(T_LAUGH, {torso: [d(-24), 0, 0], la: [d(40), 0, d(30)], le: [d(90), 0, 0], ra: [d(40), 0, d(-30)], re: [d(90), 0, 0], head: [d(10), 0, 0]}, 'pop'), k(T_LAUGH + 0.5, {torso: [d(10), 0, 0], la: [d(40), 0, d(30)], le: [d(90), 0, 0], ra: [d(40), 0, d(-30)], re: [d(90), 0, 0], head: [d(24), 0, 0]}), k(T_LAUGH + 1.0, {torso: [d(-20), 0, 0], la: [d(40), 0, d(30)], le: [d(90), 0, 0], ra: [d(40), 0, d(-30)], re: [d(90), 0, 0], head: [d(10), 0, 0]}), k(N102B, 'idle'), k(J101, {ra: [d(50), d(-20), d(10)], re: [d(40), 0, 0], head: [d(6), 0, d(6)]}, 'pop'), k(J101 + 1.6, {la: [d(50), d(20), d(-10)], le: [d(40), 0, 0], head: [d(6), 0, d(-6)]})], faces: [f(0, 'smile'), f(T_LAUGH, 'laugh'), f(N102B, 'smile'), f(J101, 'sus')], talk: ['j101']}, 'stand');
// class
const KIDS: [string, string, V3][] = [['tess', 'crowd', seat(-2.4, 0.6)], ['lily', 'girl', seat(-2.4, -1.2)]];
KIDS.forEach(([av, fs, p], i) => {
	reg('school', `kid${i}`, {avatar: av, fs, start: p, yaw0: PI, ground: false, vis: [CLASS_A, CLASS_B, CLASS_C], keys: [k(0, sitK()), k(N104, WRITE), k(T_QUIET, sitK({head: [d(20), 0, 0]}), 'pop'), k(T_EYES + 0.3, sitK({...LOOK_UP, la: [d(70), 0, d(10)], le: [d(90), 0, 0]})), k(T_JRAN + 0.4, sitK({head: [d(4), d(-40 + i * 25), 0], torso: [0, d(-15), 0]})), k(N112 - 0.1, WRITE), k(N113, sitK({head: [d(0), d(-20 + i * 20), 0]}))], faces: [f(0, 'neutral'), f(T_QUIET, 'worried'), f(T_EYES, 'terror'), f(N112, 'worried'), f(N113, 'neutral')]}, 'sit');
});
reg('school', 'leoSit', {
	avatar: 'kai', fs: 'leo', start: LEO_SEAT, yaw0: PI, ground: false, vis: [CLASS_A, [N104 - 0.3, N111 + 0.25], [N112 - 0.3, DAY1[1]]],
	keys: [k(0, sitK()), k(N103, sitK({head: [d(2), d(30), 0]})), k(N104, WRITE), k(T_VENT + 0.3, sitK({...LOOK_UP})), k(N106, sitK({head: [d(0), d(40), 0]})), k(T_QUIET, sitK({head: [d(20), d(10), 0]})), k(T_EYES, sitK({...LOOK_UP, ...SCARED})), k(N112, WRITE), k(N112B, sitK({rh: [0.2, 0.95, -1.2], hw: [0, 1, 0], head: [d(-14), 0, 0]})), k(N113, sitK({head: [d(0), d(40), 0]})), k(X101 + 0.1, sitK({...SCARED, head: [d(0), d(40), 0]}), 'pop'), k(N115, WRITE)],
	faces: [f(0, 'neutral'), f(N103, 'sus'), f(T_VENT, 'worried'), f(J102, 'shock'), f(T_EYES, 'terror'), f(N112, 'teary'), f(N113, 'worried'), f(X101, 'shock'), f(N114, 'think'), f(N115, 'idea')],
	rHand: (t) => (t > N115 - 0.1 ? <Notebook /> : null),
});
reg('school', 'leoWin', {avatar: 'kai', fs: 'leo', start: [0.3, 0, 1.4], yaw0: PI / 2, vis: [[N111 + 0.25, N111 + 1.8]], moves: [mv(N111 + 0.25, N111 + 1.3, [3.9, 0, -0.9], true)], keys: [k(0, 'idle'), k(N111 + 1.3, {la: [d(70), 0, d(-10)], ra: [d(70), 0, d(10)], le: [d(40), 0, 0], re: [d(40), 0, 0]})], faces: [f(0, 'terror')]});
reg('school', 'jaySit', {
	avatar: 'milo', fs: 'crowd', start: JAY_SEAT, yaw0: PI, ground: false, vis: [CLASS_A, [N104 - 0.3, T_JRAN + 0.05]],
	keys: [k(0, sitK()), k(N103 + 0.2, sitK({torso: [d(8), 0, 0], la: [d(120), 0, d(-30)], le: [d(100), 0, 0], head: [d(10), d(-20), 0]}), 'pop'), k(T_MEDAL, sitK({rh: [0.1, 0.6, -0.9], hw: [0, 1, 0], head: [d(-20), 0, 0]})), k(N104, WRITE), k(N106 + 0.2, sitK({torso: [d(-10), 0, d(-22)], head: [d(0), d(-50), d(-10)], rh: [-0.2, 1.2, -0.7], hw: [0, 1, 0]}), 'pop'), k(N107, sitK({head: [d(20), 0, 0]})), k(T_EYES, sitK({...LOOK_UP, ...SCARED}))],
	faces: [f(0, 'smile'), f(N103, 'happy'), f(N106, 'sus'), f(N107, 'worried'), f(T_EYES, 'terror')], talk: ['j102'],
});
const DOOR: V3 = [0, 0, 4.7];
reg('school', 'jayRun', {avatar: 'milo', fs: 'crowd', start: [2.4, 0, 1.6], yaw0: PI, vis: [[T_JRAN + 0.05, T_JRAN + 1.2]], moves: [mv(T_JRAN + 0.1, T_JRAN + 1.15, [0.4, 0, 4.6], true)], faces: [f(0, 'terror')], runMul: 1.6});
reg('school', 'brooks', {
	avatar: 'principal', fs: 'crowd', start: [-0.9, 0, -4.15], yaw0: PI, vis: [CLASS_A, CLASS_B, CLASS_C],
	turns: [tn(N103, 0.2), tn(N104, PI), tn(T_BROOKS + 0.2, 0.4), tn(T_EYES, 0.9), tn(N112 + 0.2, PI)],
	keys: [k(0, 'idle'), ...Array.from({length: 7}, (_, b) => k(N104 + b * 0.5, {rh: [0.6 + (b % 3) * 0.25, 1.0 - (b % 2) * 0.2, -1.5], hw: [0, 1, 0], head: [d(10), d(4), 0]})), k(T_BROOKS + 0.2, {...SCARED, head: [d(14), 0, 0]}, 'pop'), k(T_EYES, {...LOOK_UP, ...SCARED}), ...Array.from({length: 10}, (_, b) => k(N112 + 0.2 + b * 0.55, {rh: [0.6 + (b % 3) * 0.25, 1.0 - (b % 2) * 0.2, -1.5], hw: [0, 1, 0], head: [d(10), d(4), 0]}))],
	faces: [f(0, 'neutral'), f(T_BROOKS, 'shock'), f(T_EYES, 'terror'), f(N112, 'neutral')],
});
// Speed pours out of the vent, lands on all fours, runs out the door
const spillPos = (t: number): V3 | undefined => {
	if (t < T_SPOUT) return undefined;
	const u = cl((t - T_SPOUT) / (T_LAND - T_SPOUT));
	return [VENT[0], lerpY(u), VENT[2]];
};
const lerpY = (u: number) => 2.6 * (1 - u * u);
reg('school', 'spdVent', {
	avatar: 'speed_mon', fs: 'speed', start: [VENT[0], 0, VENT[2]], yaw0: PI * 0.75, vis: [[T_SPOUT, N111 + 0.3]],
	posFn: (t) => (t < T_LAND ? spillPos(t) : undefined),
	moves: [mv(T_AFTER, T_AFTER + 0.9, [0.3, 0, 4.6], true)],
	keys: [k(0, {la: [d(170), 0, d(-10)], ra: [d(170), 0, d(10)], head: [d(-30), 0, 0]}), k(T_LAND - 0.05, FOURS, 'pop')],
	faces: [f(0, 'glow')], runMul: 1.3,
});
reg('school', 'jayBack', {avatar: 'milo', fs: 'crowd', start: [0.2, 0, 4.4], yaw0: PI, vis: [[N113 - 0.3, DAY1[1]]], moves: [mv(N113 + 0.2, T_SAT, [2.4, 0, 1.6])], turns: [tn(T_SAT + 0.05, PI)], keys: [k(0, 'idle')], faces: [f(0, 'neutral')]});
reg('school', 'jaySit2', {avatar: 'milo', fs: 'crowd', start: JAY_SEAT, yaw0: PI, ground: false, vis: [[T_SAT + 0.3, DAY1[1]]], keys: [k(0, sitK()), k(T_LOOKME, sitK({head: [d(0), d(-50), 0], torso: [0, d(-12), 0]}), 'pop'), k(X101 - 0.05, BARK_SIT, 'pop'), k(X101 + 0.5, sitK({head: [d(10), d(-45), 0]}))], faces: [f(0, 'neutral')], barks: [[X101 - 0.05, X101 + 0.5]]});
// hide Jay's seat-actor while he walks in
ALL.school.jayBack.vis = [[N113 - 0.3, T_SAT + 0.3]];

// outside: gym class (n103b) + the chase across the field (n111)
reg('town', 'jayGym', {avatar: 'milo', fs: 'crowd', start: [-6, 0, 50], yaw0: 0, vis: [[N103B - 0.1, N104]], moves: [mv(N103B, T_LAP, [-6, 0, 66], true), mv(T_LAP, N104 - 0.1, [5, 0, 74], true)], faces: [f(0, 'happy')], runMul: 1.5});
[['tess', [-3.2, 0, 66]], ['theo', [-2.2, 0, 67.5]], ['lily', [-4.2, 0, 68.3]]].forEach(([av, p], i) => reg('town', `gymKid${i}`, {avatar: av as string, fs: 'crowd', start: p as V3, yaw0: -PI / 2 - 0.3, vis: [[N103B - 0.1, N104]], keys: [k(0, 'idle'), k(N103B + 1.0 + i * 0.1, CHEER)], faces: [f(0, 'shock')]}, 'stand'));
reg('town', 'jayField', {avatar: 'milo', fs: 'crowd', start: [-7, 0, 49], yaw0: 0.5, vis: [[T_FIELD - 0.1, N112]], moves: [mv(T_FIELD - 0.1, T_GRAB, [4.5, 0, 66], true)], keys: [k(T_GRAB, CARRIED, 'pop')], faces: [f(0, 'terror')], runMul: 1.4, posFn: (t) => (t > T_GRAB ? [lerp3(4.5, 7.5, cl((t - T_GRAB - 0.6) / 1.5)), 0.7, lerp3(66, 72, cl((t - T_GRAB - 0.6) / 1.5))] : undefined)});
const lerp3 = (a: number, b: number, x: number) => a + (b - a) * x;
reg('town', 'spdField', {avatar: 'speed_mon', fs: 'speed', start: [-11, 0, 40], yaw0: 0.5, vis: [[T_FIELD - 0.1, N112]], moves: [mv(T_FIELD - 0.1, T_GRAB, [3.8, 0, 65.0], true), mv(T_GRAB + 0.6, T_GRAB + 2.1, [6.8, 0, 71], true)], keys: [k(0, FOURS), k(T_GRAB - 0.15, GRAB, 'pop'), k(T_GRAB + 0.6, FOURS)], faces: [f(0, 'wide')], runMul: 1.3});

// ---------------------------------------------------------------- scene + shots
const School: React.FC<{t: number}> = ({t}) => {
	const rattle = t >= T_VENT && t < N107 ? (t < N105 ? 0.5 : 1) : 0;
	const vo = t >= T_FELL ? cl((t - T_FELL) / 0.42) : 0;
	const eyes = t >= T_EYES - 0.05 && t < T_SPOUT ? 1 : 0;
	return (
		<>
			<TodLights tod={0} focus={[0, 1, 0]} area={7} />
			<SchoolRoom t={t} ventOpen={vo} eyes={eyes} rattle={rattle} />
			<Cast pl="school" t={t} />
			<Post />
		</>
	);
};
const SC = (t: number) => <School t={t} />;
const TP = town(true, [0, 1, 60]);
S(N102 - 0.05, onTwo('school', 'leoLock', 'jayLock', N102, {dist: 3.4, pitch: 6}), 'school', SC);
S(T_LAUGH - 0.05, onA('school', 'jayLock', T_LAUGH, {dist: 2.7, off: 0.75}), 'school', SC);
S(N102B - 0.05, onA('school', 'leoLock', N102B, {dist: 2.8, off: -0.7}), 'school', SC);
S(T_SHOWED - 0.05, onTwo('school', 'leoLock', 'jayLock', T_SHOWED, {dist: 2.9, pitch: 10}), 'school', SC);
S(J101 - 0.05, onA('school', 'jayLock', J101, {dist: 2.6, off: 0.2, fov: 40}), 'school', SC);
S(N103 - 0.05, drone([st(N103 - 0.05, [0.6, 1.0, 0.4], PI + 0.3, 12, 3.9, {fov: 52, drift: 1.5})]), 'school', SC);
S(N103 + 1.4, onA('school', 'jaySit', N103 + 1.4, {dist: 2.6, off: 0.35, pitch: 8}), 'school', SC);
S(N103B - 0.05, run('town', 'jayGym', {off: 0.9, dist: 5.0, pitch: 6}), 'town', TP);
S(T_LAP, onP([-3, 1.0, 67], -PI / 2 - 0.6, 8, 7.5, T_LAP), 'town', TP);
S(N104 - 0.05, drone([st(N104 - 0.05, [-0.6, 1.8, -4.3], PI / 2 + 0.6, 4, 3.6, {fov: 48})]), 'school', SC);
S(T_VENT - 0.05, drone([st(T_VENT - 0.05, VENT, PI - 0.5, -50, 3.0, {fov: 46, creep: 0.5})]), 'school', SC);
S(N105 - 0.05, onP([0.6, 1.4, 0.9], PI + 0.4, 6, 3.6, N105, {fov: 46}), 'school', SC);
S(N106 - 0.05, onTwo('school', 'leoSit', 'jaySit', N106, {yaw: PI, dist: 4.0, pitch: 8}), 'school', SC);
S(J102 - 0.05, onA('school', 'jaySit', J102, {dist: 2.6, off: -0.3, fov: 40}), 'school', SC);
S(N107 - 0.05, drone([st(N107 - 0.05, VENT, PI - 0.5, -55, 2.6, {fov: 44, creep: 0.3})]), 'school', SC);
S(T_QUIET - 0.05, drone([st(T_QUIET - 0.05, [0.4, 1.0, 0.4], PI + 0.15, 12, 3.9, {fov: 54})]), 'school', SC);
S(T_BROOKS - 0.05, onA('school', 'brooks', T_BROOKS + 0.3, {dist: 2.9, off: 0.0, at: T_BROOKS + 0.4}), 'school', SC);
S(N108 - 0.05, drone([st(N108 - 0.05, [VENT[0], 2.0, VENT[2]], PI - 0.3, -10, 4.2, {fov: 50})]), 'school', SC);
S(T_EYES - 0.05, drone([st(T_EYES - 0.05, VENT, PI - 0.5, -32, 3.2, {fov: 46, creep: 0.5})]), 'school', SC);
S(S101 - 0.05, SH(drone([st(S101 - 0.05, [0.6, 1.1, 0.3], PI + 0.1, 16, 4.6, {fov: 48})]), 0.03, S101, S101 + 0.7), 'school', SC);
S(N109 - 0.05, drone([st(N109 - 0.05, [0.8, 1.0, 0.4], PI - 0.3, 10, 3.9, {fov: 54})]), 'school', SC);
S(T_JRAN - 0.05, onP([1.5, 1.0, 2.5], 0.9, 8, 3.0, T_JRAN, {fov: 54}), 'school', SC);
S(T_SPOUT - 0.05, drone([st(T_SPOUT - 0.05, [VENT[0], 1.6, VENT[2]], PI - 0.6, 4, 5.2, {fov: 52, creep: 0.2})]), 'school', SC);
S(T_AFTER - 0.05, onP([0.8, 0.6, 2.2], -1.5, 6, 4.3, T_AFTER, {fov: 52}), 'school', SC);
S(N111 - 0.05, drone([st(N111 - 0.05, [3.2, 1.2, -0.6], PI / 2 + 1.2, 6, 3.6, {fov: 48})]), 'school', SC);
S(T_FIELD - 0.05, onP([-1, 0.8, 57], -PI / 2 - 0.5, 10, 13, T_FIELD, {fov: 52, drift: 0.02}), 'town', TP);
S(T_CAUGHT - 0.05, run('town', 'spdField', {off: 1.2, dist: 6.0, pitch: 4, up: -0.6}), 'town', TP);
S(T_GRAB - 0.05, onP([4.2, 1.0, 65.5], -1.0, 6, 5.2, T_GRAB, {fov: 48}), 'town', TP);
S(N112 - 0.05, drone([st(N112 - 0.05, [2.4, 1.0, 0.9], PI + 0.2, 14, 4.0, {fov: 48})]), 'school', SC);
S(T_BELL - 0.05, onA('school', 'brooks', T_BELL, {yaw: PI / 2, dist: 2.8, pitch: 6}), 'school', SC);
S(N112B - 0.05, drone([st(N112B - 0.05, [2.4, 0.8, 0.9], PI / 2, 30, 2.2, {fov: 50, creep: 0.4})]), 'school', SC);
S(N112C - 0.05, onA('school', 'leoSit', N112C, {dist: 2.6, off: 0.2, pitch: 8, fov: 40}), 'school', SC);
S(N113 - 0.05, onA('school', 'jayBack', N113 + 0.4, {dist: 3.4, yaw: PI - 0.5, pitch: 6}), 'school', SC);
S(T_LOOKME - 0.05, onA('school', 'jaySit2', T_LOOKME, {dist: 2.6, yaw: PI - 0.3, pitch: 6, fov: 40}), 'school', SC);
S(X101 - 0.05, SH(onA('school', 'jaySit2', X101, {dist: 2.3, yaw: PI - 0.55, pitch: 4, fov: 38}), 0.02, X101, X101 + 0.4), 'school', SC);
S(N114 - 0.05, onA('school', 'leoSit', N114, {dist: 2.7, off: -0.15, pitch: 6}), 'school', SC);
S(N115 - 0.05, onA('school', 'leoSit', N115, {dist: 2.4, off: 0.4, pitch: 22, up: -0.5, fov: 42}), 'school', SC);

void [an, CHEER, HeldBall, mv, sm, W, BOARD, LE, FPS, TOWN_EXTRAS, glow];
