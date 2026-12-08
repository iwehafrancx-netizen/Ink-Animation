/**
 * Part 4 (239 - 350 s): the big wind (washing, chickens, Doug's hat into the maze); Doug goes in for it at six o'clock;
 * Grandad and Leo wait at the gate while the sun goes; the empty pole; barking, a scream, a happier bark; the cap on
 * the chest. Next morning: ten scarecrows, Doug's eyes, the blink, the crow; IShowSpeed in Leo's trainers (root toes).
 */
import React from 'react';
import {d, drone, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, S, SH, st, tn, WT, H, Hat, headOf, ALL, POINT, SCARED, LOOK_UP} from './core';
import {ARMS} from './common';
import {farm, ramp} from './scenes';
import {FENCE_Z, LINE, POLE, VICTIM_POLES, COOP} from './World';
import {Crow, Flock} from './props';
import {FieldBits} from './P2Arrive';
import {G} from './Glb';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
// ---------------------------------------------------------------- times
const N034 = LS('n034');
const T_WASH = WT('n034', 'it');
const T_HENS = WT('n034', 'it', 12);
const T_DHAT = WT('n034', 'and', 16);
const T_OFF = WT('n034', 'off', 18) + 0.1;
const T_MAZE = WT('n034', 'into');
const D002 = LS('d002');
const N035 = LS('n035');
const T_SIX = WT('n035', 'six') - 0.2;
const T_ORANGE = WT('n035', 'and');
const G008 = LS('g008');
const D003 = LS('d003');
const N036 = LS('n036');
const N037 = LS('n037');
const T_NOWORD = WT('n037', 'he');
const T_SUN1 = WT('n037', 'he', 7);
const T_WATCH = WT('n037', 'then');
const T_SUN2 = WT('n037', 'then', 19);
const N038 = LS('n038');
const T_SLID = WT('n038', 'then', 5);
const T_BLUE = WT('n038', 'and');
const N039 = LS('n039');
const N040 = LS('n040');
const T_DEEP = WT('n040', 'deep');
const N041 = LS('n041');
const N042 = LS('n042');
const N043 = LS('n043');
const T_CAPOFF = WT('n043', 'took');
const T_CAPON = WT('n043', 'then');
const G009 = LS('g009');
const N044 = LS('n044');
const T_NEW = WT('n044', 'new') - 0.1;
const T_BOOTS = WT('n044', 'big');
const T_DHAT2 = WT('n044', "doug's");
const L005 = LS('l005');
const G010 = LS('g010');
const L006 = LS('l006');
const G011 = LS('g011');
const N045 = LS('n045');
const T_SACK = WT('n045', 'it');
const T_EYES = WT('n045', 'but');
const L007 = LS('l007');
const N046 = LS('n046');
const T_BLINK = WT('n046', 'blinked');
const N047 = LS('n047');
const T_LAND = WT('n047', 'landed');
const T_STARE = WT('n047', 'and');
const N048 = LS('n048');
const T_THEY = WT('n048', 'they', 6);
const T_POST = WT('n048', 'postman');
const T_FOOT = WT('n048', 'footballer');
const T_BRIDE = WT('n048', 'bride');
const T_GARY = WT('n048', 'gary');
const T_NOWD = WT('n048', 'and');
const T_ALL = WT('n048', 'all', 18);
const N049 = LS('n049');
const N050 = LS('n050');
const T_BOTH = WT('n050', 'both');
const T_LACES = WT('n050', 'laces');
const L008 = LS('l008');
const G012 = LS('g012');
const N051 = LS('n051');
const T_TOES = WT('n051', 'his');
const T_ROOTS = WT('n051', 'like');
const N052 = LS('n052');
const N053 = LS('n053');

// ---------------------------------------------------------------- places
const GATE_G: V3 = [-1.9, 0, FENCE_Z + 1.3];
const GATE_L: V3 = [-3.2, 0, FENCE_Z + 1.5];
const DOUG_YARD: V3 = [1.6, 0, FENCE_Z + 3.6];
const DOUG_GATE: V3 = [0.6, 0, FENCE_Z + 1.0];
const MAZE_IN: V3 = [0, 0, -34.5];
const SP: V3 = [POLE[0], 0.7, POLE[2]];
const DPOLE = VICTIM_POLES[9];

// ---------------------------------------------------------------- poses
const REACH: P = {la: [d(150), 0, d(-30)], le: [d(10), 0, 0], ra: [d(150), 0, d(30)], re: [d(10), 0, 0], head: [d(20), 0, 0], torso: [d(-8), 0, 0]};
const PLEAD: P = {la: [d(80), 0, d(-30)], le: [d(40), 0, 0], ra: [d(150), 0, d(20)], re: [d(20), 0, 0], head: [d(6), 0, d(10)]};
const WATCH: P = {la: [d(70), d(30), d(20)], le: [d(100), 0, 0], head: [d(-26), d(20), 0]};
const SKY: P = {head: [d(18), d(-15), 0]};
const CHEST: P = {rh: [0.2, 1.05, -0.75], hw: [0, 1, 0], head: [d(-20), 0, 0], la: [d(10), 0, d(-4)]};
const HUG_COLD: P = {la: [d(50), 0, d(30)], le: [d(100), 0, 0], ra: [d(50), 0, d(-30)], re: [d(100), 0, 0], head: [d(-4), 0, 0]};

// ---------------------------------------------------------------- the flying hat (from Doug's head over the field into the maze, then rolling)
const hatHead = (t: number) => headOf(ALL.farm.dougDay, Math.min(t, T_OFF), 0.55);
const HAT_LAND = T_OFF + 1.9;
const hatAt = (t: number): {p: V3; spin: number} => {
	const h0 = hatHead(T_OFF);
	if (t < HAT_LAND) {
		const u = (t - T_OFF) / (HAT_LAND - T_OFF);
		return {p: [h0[0] + (MAZE_IN[0] - h0[0]) * u + Math.sin(u * 9) * 0.6, h0[1] + Math.sin(u * PI) * 7 + (0.3 - h0[1]) * u, h0[2] + (MAZE_IN[2] - h0[2]) * u], spin: u * 14};
	}
	const r = Math.min(1, (t - HAT_LAND) / 2.4);
	return {p: [MAZE_IN[0] + Math.sin(r * 4) * 0.4, 0.3, MAZE_IN[2] - (1 - (1 - r) * (1 - r)) * 9], spin: 14 + r * 10};
};
const FlyingHat: React.FC<{t: number}> = ({t}) => {
	if (t < T_OFF || t > N036) return null;
	const {p, spin} = hatAt(t);
	return (
		<group position={p} rotation={[spin * 0.3, spin, t < HAT_LAND ? spin * 0.5 : PI / 2]}>
			<G id="cowboyhat" s={0.9 / 0.44} />
		</group>
	);
};
/** washing torn off the line, tumbling away over the yard */
const CLOTH_COL = ['#e8e4dc', '#c85050', '#5a88c8', '#f2f0e8', '#f4f4f0'];
const FlyingWashing: React.FC<{t: number}> = ({t}) => (
	<>
		{CLOTH_COL.map((c, i) => {
			const t0 = N034 + 1.5 + i * 0.6;
			const dt = t - t0;
			if (dt < 0 || dt > 4) return null;
			const u = [0.12, 0.28, 0.42, 0.6, 0.83][i];
			const x0 = LINE.x0 + (LINE.x1 - LINE.x0) * u;
			return (
				<mesh key={i} position={[x0 + dt * 5, LINE.h - 0.3 + dt * 2.2 - dt * dt * 0.25, LINE.z + dt * 3]} rotation={[dt * 4 + i, dt * 3, dt * 5]}>
					<planeGeometry args={[i === 4 ? 1.2 : 0.6, i === 4 ? 1.0 : 0.6]} />
					<meshStandardMaterial color={c} side={2} roughness={0.9} />
				</mesh>
			);
		})}
	</>
);
/** IShowSpeed's root toes poking out of Leo's trainers (on the pole) */
const Toes: React.FC = () => (
	<>
		{[-0.3, 0.3].map((x) =>
			[-0.07, 0, 0.07].map((dx, j) => (
				<mesh key={`${x}${j}`} position={[SP[0] + x + dx * 1.4, SP[1] + 0.06 - j * 0.03, SP[2] + 0.5]} rotation={[1.0 + j * 0.3, dx * 5, 0]} castShadow>
					<cylinderGeometry args={[0.03, 0.05, 0.5, 6]} />
					<meshStandardMaterial color="#6e4a2a" roughness={0.95} />
				</mesh>
			)),
		)}
	</>
);

// ---------------------------------------------------------------- cast
reg('farm', 'dougDay', {
	avatar: 'doug', fs: 'doug', start: DOUG_YARD, yaw0: PI - 0.4, vis: [[N034 - 0.1, N037]],
	moves: [mv(D002 - 0.2, D002 + 0.9, DOUG_GATE, true), mv(N036 + 0.2, N036 + 1.6, [1.4, 0, -22], true), mv(N036 + 1.6, N037 - 0.1, [0.2, 0, -36.5], true)],
	turns: [tn(T_HENS, PI + 0.6), tn(T_DHAT, PI)],
	keys: [k(0, {la: [d(30), 0, d(-10)], ra: [d(30), 0, d(10)], head: [d(-6), d(20), 0]}), k(T_HENS, {...SCARED, head: [d(4), d(-20), 0]}), k(T_DHAT, {head: [d(10), 0, 0]}), k(T_OFF, {...REACH, head: [d(30), 0, 0]}, 'pop'),
		k(D002, REACH, 'pop'), k(N035, {la: [d(20), 0, d(-6)], ra: [d(20), 0, d(6)], head: [d(-6), 0, 0]}), k(D003, PLEAD, 'pop'), k(WT('d003', 'texas') - 0.1, {ra: [d(160), 0, d(25)], re: [d(10), 0, 0], la: [d(40), 0, d(-20)]}), k(N036, 'idle')],
	faces: [f(0, 'happy'), f(T_HENS, 'laugh'), f(T_OFF, 'shock'), f(N035, 'worried'), f(D003, 'happy'), f(N036, 'smile')],
	hat: (t) => (t < T_OFF ? 'cowboy' : undefined), talk: ['d002', 'd003'], runMul: 1.2,
});
reg('farm', 'gGate', {
	avatar: 'grandad', fs: 'grandad', start: GATE_G, yaw0: PI + 0.15, vis: [[N034 - 0.1, N044 - 0.1]],
	keys: [k(0, 'idle'), k(T_SIX - 0.1, WATCH, 'pop'), k(T_SIX + 1.4, 'idle'), k(G008, POINT, 'pop'), k(D003, 'idle'),
		k(T_SUN1, SKY), k(T_WATCH, WATCH), k(T_SUN2, SKY), k(N038, 'idle'), k(T_SLID, SKY), k(N040, {head: [d(4), d(-12), 0]}),
		k(T_CAPOFF + 0.2, CHEST), k(T_CAPON + 0.3, {ra: [d(160), 0, d(10)], re: [d(40), 0, 0]}), k(T_CAPON + 0.8, 'idle'), k(G009, {head: [d(-14), d(30), 0], la: [d(14), 0, d(-6)]})],
	faces: [f(0, 'neutral'), f(G008, 'sus'), f(N037, 'neutral'), f(N041, 'sus'), f(N043, 'neutral'), f(G009, 'sus')],
	talk: ['g008', 'g009'],
	hat: (t) => (t > T_CAPOFF + 0.15 && t < T_CAPON + 0.4 ? undefined : 'flat'),
	rHand: (t) => (t > T_CAPOFF + 0.15 && t < T_CAPON + 0.4 ? <group position={[0, -0.6, -0.4]} rotation={[PI / 2, 0, 0]} scale={0.8}><Hat kind="flat" /></group> : null),
});
reg('farm', 'leoGate', {
	avatar: 'kai', fs: 'leo', start: GATE_L, yaw0: PI - 0.2, vis: [[N034 - 0.1, N044 - 0.1]],
	turns: [tn(G008, PI - 0.9), tn(N036 + 0.5, PI - 0.1)],
	keys: [k(0, {head: [d(10), 0, 0]}), k(N035, 'idle'), k(N038, HUG_COLD), k(N040, SCARED), k(N041 + 0.3, {...SCARED, torso: [d(-12), 0, 0], head: [d(14), 0, 0]}, 'pop'), k(N042, {...SCARED, head: [d(6), d(20), d(10)]}), k(N043, HUG_COLD)],
	faces: [f(0, 'shock'), f(N035, 'worried'), f(N036, 'worried'), f(N040, 'terror'), f(N042, 'sus'), f(N043, 'worried')],
}, 'stand');
// the morning after: Leo + Grandad at the fence
const MORN_L: V3 = [-4.6, 0, FENCE_Z + 1.7];
const AT_FENCE_L: V3 = [-3.2, 0, FENCE_Z + 0.55];
reg('farm', 'leoMorn', {
	avatar: 'kai', fs: 'leo', start: MORN_L, yaw0: PI, vis: [[N044 - 0.1, N053 - 0.05]],
	moves: [mv(N045, N045 + 1.2, AT_FENCE_L)], turns: [tn(L008 - 0.2, PI + 0.5), tn(L008 + 1.0, PI + 0.9), tn(N051, PI + 0.5)],
	keys: [k(0, 'idle'), k(L005, POINT, 'pop'), k(L005 + 1.2, SCARED), k(L006, {la: [d(60), 0, d(-30)], le: [d(40), 0, 0], ra: [d(60), 0, d(30)], re: [d(40), 0, 0]}),
		k(N045 + 1.2, {la: [d(40), 0, d(-6)], le: [d(70), 0, 0], ra: [d(40), 0, d(6)], re: [d(70), 0, 0], head: [d(4), 0, 0]}), k(L007, {head: [d(10), 0, d(8)]}), k(N048, 'idle'),
		k(L008, POINT, 'pop'), k(L008 + 1.0, {...POINT, ra: [d(90), 0, d(40)], head: [d(4), d(-40), 0]}), k(N051, SCARED), k(N052, {la: [d(10), 0, d(-6)], ra: [d(30), 0, d(10)], re: [d(70), 0, 0], head: [d(6), 0, 0]})],
	faces: [f(0, 'shock'), f(G010, 'sus'), f(L006, 'worried'), f(N045, 'worried'), f(L007, 'sus'), f(N046 + 0.3, 'shock'), f(N048, 'worried'), f(N049, 'shock'), f(L008, 'shock'), f(G012, 'sus'), f(N051, 'worried'), f(N052, 'think')],
	talk: ['l005', 'l006', 'l007', 'l008'],
}, 'stand');
reg('farm', 'gMorn', {
	avatar: 'grandad', fs: 'grandad', start: [-1.2, 0, FENCE_Z + 1.6], yaw0: PI, vis: [[N044 - 0.1, N053 - 0.05]],
	turns: [tn(G010, -PI / 2 - 0.4), tn(N045, PI)],
	keys: [k(0, {la: [d(30), 0, d(-10)], le: [d(80), 0, 0], ra: [d(30), 0, d(10)], re: [d(80), 0, 0]}), k(G010, {head: [d(4), 0, d(-6)], ra: [d(50), 0, d(20)], re: [d(40), 0, 0]}), k(G011, {ra: [d(70), 0, d(25)], re: [d(30), 0, 0]}), k(N045, 'idle'), k(G012, {ra: [d(50), 0, d(20)], re: [d(40), 0, 0], head: [d(4), 0, d(8)]})],
	faces: [f(0, 'neutral'), f(G010, 'smile'), f(G012, 'smile'), f(WT('g012', 'probably'), 'sus')],
	talk: ['g010', 'g011', 'g012'], hat: 'flat',
}, 'stand');
// IShowSpeed on his pole: the afternoon (until the sun slides), then from the morning in Leo's trainers
reg('farm', 'spdAft', {avatar: 'speed_crow', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[N034 - 0.1, T_SLID]], keys: [k(0, ARMS(6)), k(N036 + 0.4, ARMS(0, 30)), k(N036 + 2.2, ARMS(6))], faces: [f(0, 'neutral'), f(N036 + 0.4, 'r'), f(N036 + 2.2, 'neutral')], hat: 'straw', straw: true, fingers: true, pole: true});
reg('farm', 'spdTr', {avatar: 'speed_crow_tr', fs: 'crow', start: SP, yaw0: 0, ground: false, vis: [[N044 - 0.1, N053 - 0.05]], keys: [k(0, ARMS(6)), k(L008 + 0.5, ARMS(0, -10))], faces: [f(0, 'neutral'), f(L008 + 0.5, 'l'), f(G012 + 0.5, 'neutral')], hat: 'straw', straw: true, fingers: true, pole: true});

// ---------------------------------------------------------------- scenes
const WINDY = (t: number) =>
	farm('day', [0, 0, -8], {area: 20, wind: 1, hens: ramp(t, T_HENS, T_HENS + 1.4) * 1.3, extra: (tt) => <><FlyingWashing t={tt} /><FlyingHat t={tt} /></>})(t);
const GATE = (tod: 'gold' | 'pink' | 'dusk') => (t: number) =>
	farm(tod, [-1, 0, FENCE_Z], {area: 16, wind: 0.4, gate: ramp(t, N036, N036 + 0.6) * (t < N037 + 2 ? 1 : 1 - ramp(t, N037 + 2, N037 + 3)), extra: (tt) => <FlyingHat t={tt} />})(t);
const mazeRustle = (t: number) => {
	const u = Math.min(1, Math.max(0, (t - T_DEEP) / (N041 - T_DEEP)));
	return {x: -16 + u * 26, z: -47 - u * 14, r: 4.5, a: t > N040 && t < N042 + 0.5 ? 2.2 : 0};
};
const MAZE_DUSK = (t: number) => farm('pink', [0, 0, -55], {area: 26, rustle: mazeRustle(t), extra: (tt) => <>{tt > N041 && <Flock c={[10, 1, -61]} t={tt} t0={N041 + 0.3} n={16} />}</>})(t);
const crowOnDoug = (t: number) => {
	if (t < T_LAND - 0.2) return null;
	const h = headOf(ALL.farm.dougCrow, t, 0);
	const k2 = Math.min(1, (t - T_LAND + 0.2) / 0.5);
	const p: V3 = [h[0] + (1 - k2) * 3, h[1] + 0.62 + (1 - k2) * 3, h[2] + (1 - k2) * 1];
	return <Crow p={p} t={t} seed={3} yaw={0.4} />;
};
const MORNING = (o: {toes?: boolean} = {}) => (t: number) =>
	farm('day', [-2, 0, -16], {area: 20, extra: (tt) => <><FieldBits t={tt} />{crowOnDoug(tt)}{o.toes && <Toes />}</>})(t);
const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};

// ---------------------------------------------------------------- shots
// n034: the wind over the hills; washing; chickens; Doug's hat off and away into the maze
S(N034 - 0.05, drone([st(N034 - 0.05, [-4, 3, -30], PI + 0.3, 16, 30, {fov: 52}), st(T_WASH - 0.1, [-6, 2, -20], PI + 0.5, 12, 24, {fov: 52, fly: 1.0})]), 'farm', WINDY);
S(T_WASH - 0.05, onP([(LINE.x0 + LINE.x1) / 2, 1.5, LINE.z], 0.6, 6, 8.5, T_WASH, {fov: 50, drift: 0.04}), 'farm', WINDY);
S(T_HENS - 0.05, onP([COOP[0] + 2, 0.8, COOP[2] + 1], -0.5, 10, 9, T_HENS, {fov: 50, drift: -0.05}), 'farm', WINDY);
S(T_DHAT - 0.05, onA('farm', 'dougDay', T_DHAT, {dist: 3.2, off: 0.3, pitch: 2, fov: 44, up: 0.1}), 'farm', WINDY);
S(T_MAZE - 0.05, (t) => lookFrom(hatAt(t).p, 0.25, 12, 6 + (t - T_MAZE) * 0.6, 50), 'farm', WINDY);
// d002 / n035: my hat! it rolls away; six o'clock; the sky orange
S(D002 - 0.05, onA('farm', 'dougDay', D002 + 0.9, {dist: 3.2, off: 0.2, pitch: 4, fov: 44}), 'farm', GATE('gold'));
S(N035 - 0.05, (t) => lookFrom([hatAt(t).p[0], 0.5, hatAt(t).p[2]], 0.15, 12, 3.6, 46), 'farm', GATE('gold'));
S(T_SIX - 0.05, onA('farm', 'gGate', T_SIX, {dist: 2.6, off: -0.4, pitch: 6, fov: 40}), 'farm', GATE('gold'));
S(T_ORANGE - 0.05, onP([0, 6, -30], 0.0, -6, 20, T_ORANGE, {fov: 54, drift: 0.02}), 'farm', GATE('gold'));
// g008 / d003: leave it, Doug; two minutes, boss
S(G008 - 0.05, onTwo('farm', 'gGate', 'dougDay', G008, {dist: 4.4, fov: 46, yaw: PI - 0.4}), 'farm', GATE('gold'));
S(D003 - 0.05, onA('farm', 'dougDay', D003, {dist: 3.0, off: 0.1, pitch: 4, fov: 44}), 'farm', GATE('gold'));
// n036: he jogs off into the maze, whistling (past IShowSpeed's pole)
S(N036 - 0.05, SH(onP([0.8, 1.3, -14], PI - 0.05, 4, 6.5, N036, {fov: 48, push: 0.8}), 0, 0, 0), 'farm', GATE('gold'));
S(N036 + 1.1, onP([1.2, 2.6, -24], 0.6, 6, 7.5, N036 + 1.1, {fov: 48, drift: 0.05}), 'farm', GATE('gold'));
// n037: Grandad and Leo at the gate; not a word; sun, watch, sun
S(N037 - 0.05, onTwo('farm', 'gGate', 'leoGate', N037, {dist: 4.2, fov: 46, yaw: PI}), 'farm', GATE('pink'));
S(T_NOWORD - 0.05, onA('farm', 'gGate', T_NOWORD, {dist: 2.6, off: -0.3, pitch: 2, fov: 40}), 'farm', GATE('pink'));
S(T_WATCH - 0.05, onA('farm', 'gGate', T_WATCH, {dist: 2.4, off: -0.7, pitch: 10, fov: 36, up: -0.4}), 'farm', GATE('pink'));
S(T_SUN2 - 0.05, onA('farm', 'gGate', T_SUN2, {dist: 5.5, off: PI - 0.6, pitch: 6, fov: 52, up: -0.6}), 'farm', GATE('pink'));
// n038: two minutes, five; the sun slides; the field goes blue
S(N038 - 0.05, onP([0, 1.2, -34], -0.25, 2, 8, N038, {fov: 44, push: -0.3}), 'farm', GATE('pink'));
S(T_SLID - 0.05, onP([-2, 1.6, FENCE_Z + 1.4], PI + 0.1, 6, 6, T_SLID, {fov: 52, push: 0.4}), 'farm', GATE('pink'));
S(T_BLUE - 0.05, drone([st(T_BLUE - 0.05, [0, 2, -24], 0.2, 14, 22, {fov: 52}), st(N039 - 0.1, [0, 2, -24], 0.05, 16, 20, {fov: 52, fly: 0.3})]), 'farm', GATE('dusk'));
// n039: the empty pole
S(N039 - 0.05, onP([SP[0], 3.0, SP[2]], 0.1, 0, 9, N039, {fov: 42, push: -1.2}), 'farm', GATE('dusk'));
// n040: barking; deep loud barking moving fast through the corn (from above)
S(N040 - 0.05, onTwo('farm', 'gGate', 'leoGate', N040, {dist: 3.8, fov: 46, yaw: PI - 0.2}), 'farm', GATE('dusk'));
S(T_DEEP - 0.05, (t) => { const r = mazeRustle(t); return lookFrom([r.x, 1.2, r.z], 0.5, 32, 16, 50); }, 'farm', MAZE_DUSK);
// n041: a scream (crows burst out of the maze); Leo
S(N041 - 0.05, SH(onP([10, 3, -61], 0.5, 16, 15, N041, {fov: 52}), 0.08, N041 + 0.4, N041 + 1.2), 'farm', MAZE_DUSK);
S(WT('n041', "doug's"), onA('farm', 'leoGate', WT('n041', "doug's"), {dist: 2.6, off: 0.2, pitch: 2, fov: 40}), 'farm', GATE('dusk'));
// n042: a much happier bark (the maze settles)
S(N042 - 0.05, onP([4, 1.6, -36], PI + 0.1, 4, 10, N042, {fov: 48, push: -0.6}), 'farm', MAZE_DUSK);
// n043: cap to the chest; g009
S(N043 - 0.05, onA('farm', 'gGate', N043, {dist: 2.8, off: -0.2, pitch: 2, fov: 42}), 'farm', GATE('dusk'));
S(G009 - 0.05, onTwo('farm', 'gGate', 'leoGate', G009, {dist: 4.0, fov: 46, yaw: PI + 0.3}), 'farm', GATE('dusk'));
// n044: next morning: ten scarecrows; the new one: shirt, boots, Doug's hat
S(N044 - 0.05, drone([st(N044 - 0.05, [0, 1.5, -21], 0.6, 24, 26, {fov: 52}), st(T_NEW - 0.1, [-2, 1.5, -18], 0.7, 18, 18, {fov: 52, fly: 0.3})]), 'farm', MORNING());
S(T_NEW - 0.05, onA('farm', 'dougCrow', T_NEW, {dist: 3.0, off: 0.3, pitch: 0, up: -0.5, fov: 44}), 'farm', MORNING());
S(T_BOOTS - 0.05, fixed([DPOLE[0] + 0.8, 0.6, DPOLE[2] + 2.2], [DPOLE[0], 0.9, DPOLE[2]], 40, [0.05, 0.02, 0], T_BOOTS), 'farm', MORNING());
S(T_DHAT2 - 0.05, onA('farm', 'dougCrow', T_DHAT2, {dist: 2.6, off: -0.3, pitch: 0, up: 0.35, fov: 40, push: -0.1}), 'farm', MORNING());
// l005 / g010 / l006 / g011 at the fence
S(L005 - 0.05, onA('farm', 'leoMorn', L005, {dist: 2.8, off: 0.5, pitch: 2, fov: 42}), 'farm', MORNING());
S(G010 - 0.05, onA('farm', 'gMorn', G010, {dist: 2.8, off: 0.0, pitch: 2, fov: 42}), 'farm', MORNING());
S(L006 - 0.05, onA('farm', 'leoMorn', L006, {dist: 2.6, off: 0.6, pitch: 2, fov: 42}), 'farm', MORNING());
S(G011 - 0.05, onA('farm', 'gMorn', G011, {dist: 2.6, off: 0.2, pitch: 2, fov: 40}), 'farm', MORNING());
// n045: up to the fence; Doug's face: sack + straw, stitched mouth; the eyes were his
S(N045 - 0.05, onP([AT_FENCE_L[0], 1.3, FENCE_Z - 0.6], PI + 0.3, 6, 5.0, N045, {fov: 48, push: -0.2}), 'farm', MORNING());
S(T_SACK - 0.05, onA('farm', 'dougCrow', T_SACK, {dist: 2.4, off: 0.1, pitch: 0, fov: 34, push: -0.05}), 'farm', MORNING());
S(T_EYES - 0.05, onA('farm', 'dougCrow', T_EYES, {dist: 2.2, off: 0.05, pitch: 0, up: 0.05, fov: 26, push: -0.04}), 'farm', MORNING());
// l007: blink; n046 Doug blinked; n047 the crow lands, staring at nothing
S(L007 - 0.05, onA('farm', 'leoMorn', L007, {dist: 2.4, off: 0.4, pitch: 2, fov: 40}), 'farm', MORNING());
S(N046 - 0.05, onA('farm', 'dougCrow', N046, {dist: 2.2, off: 0.0, pitch: 0, up: 0.05, fov: 26}), 'farm', MORNING());
S(N047 - 0.05, onA('farm', 'dougCrow', N047, {dist: 3.0, off: 0.3, pitch: -4, up: 0.2, fov: 40}), 'farm', MORNING());
// n048: they're all still in there: Leo; postman, footballer, bride, Gary + phone, Doug; all of them waiting
S(N048 - 0.05, onA('farm', 'leoMorn', N048, {dist: 2.6, off: -0.3, pitch: 2, fov: 40}), 'farm', MORNING());
S(T_THEY - 0.05, onP([-2, 2, -20], 0.1, 6, 12, T_THEY, {fov: 50, push: -0.5}), 'farm', MORNING());
S(T_POST - 0.05, onA('farm', 'vPost', T_POST, {dist: 2.6, off: 0.2, fov: 40}), 'farm', MORNING());
S(T_FOOT - 0.05, onA('farm', 'vFoot', T_FOOT, {dist: 2.6, off: -0.2, fov: 40}), 'farm', MORNING());
S(T_BRIDE - 0.05, onA('farm', 'vBride', T_BRIDE, {dist: 2.6, off: 0.2, fov: 40}), 'farm', MORNING());
S(T_GARY - 0.05, onA('farm', 'vGary', T_GARY, {dist: 2.8, off: -0.2, fov: 40}), 'farm', MORNING());
S(T_NOWD - 0.05, onA('farm', 'dougCrow', T_NOWD, {dist: 2.8, off: 0.2, fov: 40}), 'farm', MORNING());
S(T_ALL - 0.05, drone([st(T_ALL - 0.05, [0, 1.4, -20], -0.6, 18, 14, {fov: 54}), st(N049 - 0.1, [0, 1.4, -20], -0.45, 22, 16, {fov: 54, fly: 0.3})]), 'farm', MORNING());
// n049/n050: the trainers, on IShowSpeed's feet; both; double knot
S(N049 - 0.05, onA('farm', 'leoMorn', N049, {dist: 2.6, off: 0.6, pitch: 2, fov: 40}), 'farm', MORNING({toes: true}));
S(N050 - 0.05, drone([st(N050 - 0.05, [SP[0], 3.0, SP[2]], 0.15, -4, 6, {fov: 44}), st(T_BOTH - 0.1, [SP[0], 0.8, SP[2] + 0.2], 0.15, 2, 3.0, {fov: 42, fly: 0.2})]), 'farm', MORNING({toes: true}));
S(T_LACES - 0.05, fixed([SP[0] + 0.9, 1.55, SP[2] + 3.0], [SP[0] + 0.1, 1.0, SP[2] + 0.2], 40, [0.04, 0, 0], T_LACES), 'farm', MORNING({toes: true}));
// l008 / g012
S(L008 - 0.05, onA('farm', 'leoMorn', L008, {dist: 2.8, off: 0.3, pitch: 2, fov: 42}), 'farm', MORNING({toes: true}));
S(G012 - 0.05, onA('farm', 'gMorn', G012, {dist: 2.6, off: 0.3, pitch: 2, fov: 42}), 'farm', MORNING({toes: true}));
// n051: the toes, like tree roots
S(N051 - 0.05, onP([SP[0], 1.1, SP[2]], 0.2, 10, 3.6, N051, {fov: 46, push: -0.1}), 'farm', MORNING({toes: true}));
S(T_TOES - 0.05, fixed([SP[0] - 0.9, 1.4, SP[2] + 2.7], [SP[0], 0.9, SP[2] + 0.3], 40, [0.08, 0, 0], T_TOES), 'farm', MORNING({toes: true}));
S(T_ROOTS - 0.05, fixed([SP[0] + 0.8, 1.35, SP[2] + 2.6], [SP[0], 0.85, SP[2] + 0.35], 36, [-0.05, 0, 0], T_ROOTS), 'farm', MORNING({toes: true}));
// n052: I had to get them back
S(N052 - 0.05, onA('farm', 'leoMorn', N052, {dist: 2.4, off: 0.1, pitch: 0, fov: 38, push: -0.1}), 'farm', MORNING({toes: true}));
void [d, H, LOOK_UP, tn];
