/**
 * 7 Days - the lake (Willow Lake). Shared lake set + the family car, and Day 2 (Tony the lifeguard).
 * Beach: sand x -16.4..-11.6 (top y 0), a lower strip to x -17.5 (y -0.11), water y -0.215 beyond. Pier z 9 from x -14.5 to -26.5.
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {TodLights, B, ctex, glow, mat, std} from '../town1/Sets';
import {LakeStreet, Tree} from '../swap/Lake';
import {
	ALL, BARK_SIT, Cast, chase, CHEER, cl, d, drone, f, FLOOR, FOURS, GRAB, headOf, HUNCH, k, LS, MONSTER, mv, Notebook, onA, onP, onTwo, PI, POINT, Post, reg, run, S, SCARED, SH, SIT,
	st, tn, WT, Whistle, LOOK_DOWN, CARRIED, Place,
} from './core';
import {town} from './Home';
import {WELL} from '../speed/SpeedSets';

// ---------------------------------------------------------------- set pieces
export const CHAIR: V3 = [-12.6, 0, -1.6];
export const CHAIR_SEAT = 1.55;
const LifeguardChair: React.FC = () => {
	const w = std('#f4f1ea', 0.6);
	const r = std('#d8342a', 0.6);
	return (
		<group position={CHAIR}>
			{[-1, 1].map((a) => [-1, 1].map((b) => <B key={`${a}${b}`} p={[a * 0.42, 0.78, b * 0.42]} s={[0.1, 1.56, 0.1]} m={w} />))}
			{[0.5, 1.0].map((y) => <B key={y} p={[0.42, y, 0]} s={[0.06, 0.06, 0.9]} m={w} />)}
			<B p={[0, CHAIR_SEAT, 0]} s={[1.0, 0.08, 1.0]} m={w} />
			<B p={[0.48, CHAIR_SEAT + 0.45, 0]} s={[0.08, 0.8, 1.0]} m={r} />
			<mesh position={[0.53, CHAIR_SEAT + 0.45, 0]} rotation={[0, PI / 2, 0]} material={mat('d7lgm', () => new THREE.MeshBasicMaterial({transparent: true, map: lgTex()}))}>
				<planeGeometry args={[0.95, 0.5]} />
			</mesh>
			<mesh position={[0.43, CHAIR_SEAT + 0.45, 0]} rotation={[0, -PI / 2, 0]} material={mat('d7lgm', () => new THREE.MeshBasicMaterial({transparent: true, map: lgTex()}))}>
				<planeGeometry args={[0.95, 0.5]} />
			</mesh>
		</group>
	);
};
const lgTex = () => ctex('d7lg', 256, 128, (c, Wd) => {
	c.clearRect(0, 0, Wd, 128);
	c.fillStyle = '#ffffff';
	c.font = 'bold 44px Arial';
	c.textAlign = 'center';
	c.fillText('LIFEGUARD', Wd / 2, 80);
});
const rulesTex = () => ctex('d7rules', 400, 300, (c, Wd, Ht) => {
	c.fillStyle = '#f7f0d8';
	c.fillRect(0, 0, Wd, Ht);
	c.fillStyle = '#d8342a';
	c.fillRect(0, 0, Wd, 70);
	c.fillStyle = '#ffffff';
	c.font = 'bold 46px Arial';
	c.textAlign = 'center';
	c.fillText('BEACH RULES', Wd / 2, 52);
	c.fillStyle = '#2a2a2a';
	c.font = 'bold 28px Arial';
	['1. No running on the pier', '2. Stay inside the yellow ropes', '3. No food near the seagulls', 'Lifeguard: TONY'].forEach((s, i) => c.fillText(s, Wd / 2, 120 + i * 48));
});
const Umbrella: React.FC<{p: V3; c1: string; c2: string}> = ({p, c1, c2}) => (
	<group position={p}>
		<B p={[0, 1.0, 0]} s={[0.05, 2.0, 0.05]} m={std('#eeeeee', 0.5)} />
		{Array.from({length: 8}, (_, i) => (
			<mesh key={i} position={[0, 2.0, 0]} rotation={[0, (i * PI) / 4, 0]}>
				<coneGeometry args={[1.2, 0.45, 2, 1, true, 0, PI / 4]} />
				<meshStandardMaterial color={i % 2 ? c1 : c2} side={THREE.DoubleSide} roughness={0.8} />
			</mesh>
		))}
	</group>
);
const Towel: React.FC<{p: V3; c: string; yaw?: number}> = ({p, c, yaw = 0}) => <B p={[p[0], 0.012, p[2]]} s={[0.8, 0.02, 1.7]} m={std(c, 0.95)} r={[0, yaw, 0]} />;
export const Sandcastle: React.FC<{p: V3; grow?: number}> = ({p, grow = 1}) => {
	const s = std('#e2c48a', 0.95);
	return (
		<group position={p} scale={[1, Math.max(0.05, grow), 1]}>
			<B p={[0, 0.12, 0]} s={[0.7, 0.24, 0.7]} m={s} />
			{[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z]) => (
				<mesh key={`${x}${z}`} position={[x, 0.3, z]} material={s}>
					<cylinderGeometry args={[0.11, 0.13, 0.36, 10]} />
				</mesh>
			))}
			<mesh position={[0, 0.42, 0]} material={s}>
				<cylinderGeometry args={[0.15, 0.2, 0.36, 12]} />
			</mesh>
			<mesh position={[0, 0.66, 0]} material={s}>
				<coneGeometry args={[0.16, 0.18, 12]} />
			</mesh>
		</group>
	);
};
export const Bucket: React.FC<{p: V3; c?: string}> = ({p, c = '#e84a8a'}) => (
	<mesh position={[p[0], p[1] + 0.11, p[2]]}>
		<cylinderGeometry args={[0.13, 0.1, 0.22, 12]} />
		<meshStandardMaterial color={c} roughness={0.5} />
	</mesh>
);
/** yellow rope line with buoys */
const Ropes: React.FC = () => (
	<group>
		{Array.from({length: 16}, (_, i) => (
			<mesh key={i} position={[-24, -0.17, -6 + i * 1.6]}>
				<sphereGeometry args={[0.13, 10, 8]} />
				<meshStandardMaterial color="#ffd21e" roughness={0.4} />
			</mesh>
		))}
	</group>
);
/** a small wood north of the beach where Speed hides */
const WOOD: [number, number, number][] = [[-9.5, 40, 1.2], [-12.5, 42.5, 1.3], [-10.5, 46, 1.1], [-13.5, 47.5, 1.25], [-8.5, 44, 1.0], [-11.5, 50.5, 1.3], [-14.5, 52, 1.2], [-9, 53, 1.1]];
export type LakeExtra = (t: number, night: number) => React.ReactNode;
export const LAKE_EXTRAS: LakeExtra[] = [];
export const LakeSet: React.FC<{t: number; night: number; sign?: string[]}> = ({t, night, sign}) => (
	<LakeStreet t={t} night={night} sign={sign ?? ['WILLOW LAKE', 'swim safe!']}>
		<B p={[-14, -0.06, 12]} s={[4.8, 0.12, 52]} m={std('#e8d4a2', 0.95)} />
		<B p={[-16.95, -0.16, 12]} s={[1.1, 0.1, 52]} m={std('#d8bf86', 0.95)} />
		<LifeguardChair />
		<group position={[-11.9, 0, 1.5]} rotation={[0, -PI / 2, 0]}>
			{[-1, 1].map((s) => <B key={s} p={[s * 0.62, 0.7, 0]} s={[0.08, 1.4, 0.08]} m={std('#6a4a2a', 0.8)} />)}
			<mesh position={[0, 1.25, 0.05]} material={mat('d7rulesm', () => new THREE.MeshStandardMaterial({map: rulesTex()}))}>
				<planeGeometry args={[1.3, 0.98]} />
			</mesh>
		</group>
		<Umbrella p={[-10.4, 0, 21.5]} c1="#e84a3a" c2="#ffffff" />
		<Umbrella p={[-13.0, 0, 19]} c1="#2a8ad8" c2="#ffe14a" />
		<Towel p={[-14.2, 0, 14.2]} c="#2a9ad8" />
		<Towel p={[-13.6, 0, 18.4]} c="#f0c030" yaw={0.2} />
		<Towel p={[-13.2, 0, 4.6]} c="#e85a8a" />
		<Ropes />
		{WOOD.map(([x, z, s], i) => (
			<Tree key={`w${i}`} p={[x, 0, z]} s={s} tone={i + 3} />
		))}
		{LAKE_EXTRAS.map((fn, i) => (
			<React.Fragment key={i}>{fn(t, night)}</React.Fragment>
		))}
	</LakeStreet>
);
export const LakeScene: React.FC<{t: number; tod: number; focus: V3; hide?: string[]; children?: React.ReactNode}> = ({t, tod, focus, hide, children}) => {
	const night = tod > 1.5 ? 1 : 0;
	return (
		<>
			<TodLights tod={tod} focus={focus} area={16} />
			{night > 0 && <pointLight position={[focus[0] + 3, 5, focus[2] + 3]} intensity={8} color="#a8b8ff" distance={30} />}
			{night > 0 && <ambientLight intensity={0.35} color="#b4c2ff" />}
			{night > 0 && <hemisphereLight args={['#6a7ec8', '#2a2a3a', 0.45]} />}
			<LakeSet t={t} night={night} />
			<Cast pl="lake" t={t} night={night > 0} hide={hide} />
			{children}
			<Post night={night > 0} />
		</>
	);
};
export const lake = (tod: number, focus: V3, hide?: string[]) => (t: number) => <LakeScene t={t} tod={tod} focus={focus} hide={hide} />;

// ---------------------------------------------------------------- the family car (hollow, see-through glass, people inside)
export const FamilyCar: React.FC<{p: V3; yaw?: number; wheel?: number; lights?: boolean}> = ({p, yaw = PI, wheel = 0, lights}) => {
	const body = std('#2e6fd6', 0.25, 0.1);
	const glass = mat('d7glass', () => new THREE.MeshStandardMaterial({color: '#bfd8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2}));
	// local: front = -z (yaw PI turns the car to face +z... we keep yaw 0 = front at -z)
	return (
		<group position={p} rotation={[0, yaw - PI, 0]}>
			<B p={[0, 0.58, 0]} s={[1.9, 0.56, 4.3]} m={body} round={0.12} />
			<B p={[0, 1.78, 0.35]} s={[1.78, 0.07, 2.5]} m={body} round={0.03} />
			{[-1, 1].map((sx) => [-0.9, 1.58].map((z) => <B key={`${sx}${z}`} p={[sx * 0.86, 1.32, z]} s={[0.07, 0.9, 0.08]} m={body} />))}
			{[-1, 1].map((sx) => <B key={`m${sx}`} p={[sx * 0.86, 1.32, 0.35]} s={[0.07, 0.9, 0.08]} m={body} />)}
			<mesh position={[0, 1.32, -0.95]} rotation={[-0.35, 0, 0]} material={glass}>
				<planeGeometry args={[1.66, 0.95]} />
			</mesh>
			{/* side glass: right front/back, left front (left back stays open for Max) */}
			{[[0.87, -0.28], [0.87, 0.97], [-0.87, -0.28]].map(([x, z]) => (
				<mesh key={`${x}${z}`} position={[x, 1.3, z]} rotation={[0, PI / 2, 0]} material={glass}>
					<planeGeometry args={[1.15, 0.85]} />
				</mesh>
			))}
			<mesh position={[0, 1.32, 1.6]} material={glass}>
				<planeGeometry args={[1.66, 0.9]} />
			</mesh>
			{[-1, 1].map((a) =>
				[-1, 1].map((b) => (
					<group key={`${a}${b}`} position={[a * 0.93, 0.36, b * 1.38]} rotation={[wheel, 0, PI / 2]}>
						<mesh>
							<cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
							<meshStandardMaterial color="#1e1e22" roughness={0.9} />
						</mesh>
					</group>
				)),
			)}
			{[-1, 1].map((s) => (
				<mesh key={s} position={[s * 0.62, 0.68, -2.16]} material={glow(lights ? [3, 2.8, 2.2] : [1.2, 1.15, 1.0])}>
					<boxGeometry args={[0.36, 0.16, 0.04]} />
				</mesh>
			))}
			{lights && <pointLight position={[0, 0.9, -4.0]} intensity={8} distance={10} decay={1.5} color="#fff4dc" />}
		</group>
	);
};
/** seat offsets in car-local space (front = -z): driver, front passenger, back left, back right */
export const SEATS = {drv: [-0.45, 0.62, -0.2], fp: [0.45, 0.62, -0.2], bl: [-0.45, 0.62, 1.0], br: [0.45, 0.62, 1.0]} as Record<string, V3>;
/** a car path: returns position + yaw (yaw PI = driving towards -z) */
export type CarPath = (t: number) => {p: V3; yaw: number};
export const seatFn = (path: CarPath, seat: V3, extra: V3 = [0, 0, 0]) => (t: number): V3 => {
	const {p, yaw} = path(t);
	const r = yaw - PI;
	const x = seat[0] + extra[0];
	const z = seat[2] + extra[2];
	return [p[0] + x * Math.cos(r) + z * Math.sin(r), p[1] + seat[1] + extra[1], p[2] - x * Math.sin(r) + z * Math.cos(r)];
};

// ---------------------------------------------------------------- Day 2 timing
const N201 = LS('n201');
const N202 = LS('n202');
const T_DUCK = WT('n202', 'barked');
const N202B = LS('n202b');
const T_HEADOUT = WT('n202b', 'max');
const T_MOMSAY = WT('n202b', 'mom');
const N203 = LS('n203');
const T_ZOECASTLE = WT('n203', 'but');
const N204 = LS('n204');
const T_WHISTLE = WT('n204', 'whistle');
const T_NOTHING = WT('n204', 'nothing');
const N204B = LS('n204b');
const T_PIER = WT('n204b', 'running');
const T_ROPES = WT('n204b', 'swimming');
const T_GULLS = WT('n204b', 'and', 10);
const T201 = LS('t201');
const N205 = LS('n205');
const T_SAW = WT('n205', 'something');
const T_TALL = WT('n205', 'hunched');
const N206 = LS('n206');
const T_PEOPLE = WT('n206', 'people');
const N207 = LS('n207');
const T_WALKIN = WT('n207', 'he', 3);
const N208 = LS('n208');
const T_PACE = WT('n208', 'he', 4);
const N208B = LS('n208b');
const S201 = LS('s201');
const N209 = LS('n209');
const T_MISTAKE = WT('n209', 'that');
const N210 = LS('n210');
const T_WFELL = WT('n210', 'fell');
const T_STEP = WT('n210', 'stepped');
const T_ONE = WT('n210', 'just');
const T_TOOK = WT('n210', "that's");
const N211 = LS('n211');
const N212 = LS('n212');
const T_DRYWELL = WT('n212', "that's");
const T_FULL = WT('n212', 'a', 12);
const N212B = LS('n212b');
const T_BACKWIN = WT('n212b', 'i', 8);
const DAY2_END = LS('n301') - 2.4;

// ---------------------------------------------------------------- car paths
const drive1: CarPath = (t) => ({p: [-1.75, 0, 88 - 6.2 * (t - (N202 - 0.6))], yaw: PI});
const drive2: CarPath = (t) => ({p: [1.75, 0, -40 + 6.2 * (t - (N212 - 0.6))], yaw: 0});
const CAR1: [number, number] = [N202 - 0.6, N203 - 0.1];
const CAR2: [number, number] = [N212 - 0.6, T_DRYWELL - 0.1];
const CAR2B: [number, number] = [N212B - 0.6, DAY2_END];
const inCar = (path: CarPath, seat: V3, extra?: V3) => ({posFn: seatFn(path, seat, extra), yawFn: (t: number) => path(t).yaw, ground: false});
reg('lake', 'momCar', {avatar: 'mom', fs: 'mom', start: [0, 0, 0], yaw0: PI, vis: [CAR1, CAR2, CAR2B], ...inCar((t) => (t < N212 - 1 ? drive1(t) : t < N212B - 1 ? drive2(t) : drive2b(t)), SEATS.drv), keys: [k(0, SIT({la: [d(70), 0, d(-8)], ra: [d(70), 0, d(8)], le: [d(20), 0, 0], re: [d(20), 0, 0]}))], faces: [f(0, 'neutral'), f(T_MOMSAY, 'sus')]});
reg('lake', 'leoCar', {avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: PI, vis: [CAR1], ...inCar(drive1, SEATS.fp), keys: [k(0, SIT({head: [d(0), d(-30), 0]})), k(T_DUCK + 0.4, SIT({head: [d(0), d(40), 0]}))], faces: [f(0, 'worried')]});
reg('lake', 'zoeCar', {avatar: 'zoe', fs: 'zoe', start: [0, 0, 0], yaw0: PI, vis: [CAR1], ...inCar(drive1, SEATS.br), keys: [k(0, SIT()), ...Array.from({length: 14}, (_, b) => k(N202B + b * 0.5, SIT({head: [d(8), d(b % 2 ? 14 : -14), d(b % 2 ? 10 : -10)], la: [d(40 + (b % 2) * 30), 0, d(-20)], ra: [d(40 + ((b + 1) % 2) * 30), 0, d(20)]})))], faces: [f(0, 'happy')], talk: ['n202b']});
reg('lake', 'maxCar', {avatar: 'jax', fs: 'max', start: [0, 0, 0], yaw0: PI, vis: [CAR1], ...inCar(drive1, SEATS.bl, [-0.25, 0, 0]), keys: [k(0, SIT({torso: [0, 0, d(28)], head: [d(10), d(40), d(10)]})), k(T_HEADOUT, SIT({torso: [0, 0, d(38)], head: [d(20), d(60), d(16)], la: [d(80), 0, d(-40)]}), 'pop')], faces: [f(0, 'smile')], barks: [[T_DUCK, T_DUCK + 1.6], [T_HEADOUT + 0.2, T_HEADOUT + 1.6]]});
const drive2b: CarPath = (t) => ({p: [1.75, 0, 20 + 6.2 * (t - (N212B - 0.6))], yaw: 0});
reg('lake', 'leoCar2', {avatar: 'kai', fs: 'leo', start: [0, 0, 0], yaw0: 0, vis: [CAR2, CAR2B], ...inCar((t) => (t < N212B - 1 ? drive2(t) : drive2b(t)), SEATS.br), keys: [k(0, SIT({rh: [0.2, 0.6, -1.3], hw: [0, 1, 0], head: [d(-24), 0, 0]})), k(T_BACKWIN - 0.3, SIT({torso: [0, d(150), 0], head: [d(4), d(20), 0], la: [d(60), 0, d(-10)]}))], faces: [f(0, 'think'), f(T_BACKWIN, 'worried')], rHand: (t) => (t < T_BACKWIN - 0.3 ? <Notebook /> : null)});
reg('lake', 'zoeCar2', {avatar: 'zoe', fs: 'zoe', start: [0, 0, 0], yaw0: 0, vis: [CAR2, CAR2B], ...inCar((t) => (t < N212B - 1 ? drive2(t) : drive2b(t)), SEATS.bl), keys: [k(0, SIT({head: [d(-10), 0, d(28)], la: [d(50), 0, d(20)], ra: [d(50), 0, d(-20)], le: [d(60), 0, 0], re: [d(60), 0, 0]}))], faces: [f(0, 'sleep')], lHand: () => <Bucket p={[0, -0.25, -0.3]} />});
reg('lake', 'maxCar2', {avatar: 'jax', fs: 'max', start: [0, 0, 0], yaw0: 0, vis: [CAR2, CAR2B], ...inCar((t) => (t < N212B - 1 ? drive2(t) : drive2b(t)), SEATS.fp), keys: [k(0, SIT({head: [d(10), d(30), 0]}))], faces: [f(0, 'smile')], barks: [[N212B + 3, N212B + 3.8]]});

// ---------------------------------------------------------------- beach cast
const BEACH: [number, number] = [N203 - 0.1, N211 - 0.05];
const ESCAPE = T_WALKIN + 0.3;
reg('lake', 'zoeSand', {avatar: 'zoe', fs: 'zoe', start: [-14.4, 0, 3.0], yaw0: PI / 2 + 0.4, vis: [BEACH], moves: [mv(T_PEOPLE + 0.4, ESCAPE + 2.2, [-18.6, -0.36, 5.6], true)], turns: [tn(N208, -PI / 2 + 0.3)], keys: [k(0, FLOOR({la: [d(70), 0, d(-10)], ra: [d(70), 0, d(10)], torso: [d(30), 0, 0], head: [d(-16), 0, 0]})), ...Array.from({length: 10}, (_, b) => k(N203 + 0.5 + b * 0.6, FLOOR({la: [d(60 + (b % 2) * 20), 0, d(-10)], ra: [d(80 - (b % 2) * 20), 0, d(10)], torso: [d(30), 0, 0], head: [d(-18), d(b % 2 ? 10 : -10), 0]}))), k(N204, FLOOR({head: [d(6), d(-30), 0], la: [d(40), 0, d(-10)]})), k(T_PEOPLE + 0.3, 'idle', 'pop'), k(N208, SCARED)], faces: [f(0, 'happy'), f(T_PEOPLE, 'terror'), f(N208B, 'worried')]});
reg('lake', 'leoSand', {avatar: 'kai', fs: 'leo', start: [-13.1, 0, 4.4], yaw0: PI - 0.3, vis: [BEACH], moves: [mv(T_PEOPLE + 0.5, ESCAPE + 2.3, [-18.8, -0.36, 4.2], true)], turns: [tn(N204B - 0.2, -PI / 2 - 0.4), tn(N205, PI - 0.1), tn(N208, -PI / 2 + 0.6)], keys: [k(0, FLOOR({la: [d(50), 0, d(-20)], le: [d(60), 0, 0], ra: [d(50), 0, d(20)], re: [d(60), 0, 0]})), k(T_SAW, FLOOR({...SCARED, head: [d(8), 0, 0]}), 'pop'), k(T_PEOPLE + 0.3, 'idle', 'pop'), k(N208, SCARED)], faces: [f(0, 'neutral'), f(N205, 'sus'), f(T_SAW, 'shock'), f(N206, 'terror'), f(N209, 'worried'), f(T_ONE, 'terror')]});
reg('lake', 'momSand', {avatar: 'mom', fs: 'mom', start: [-13.0, 0, 6.6], yaw0: PI + 0.3, vis: [BEACH], moves: [mv(T_PEOPLE + 0.3, ESCAPE + 2.0, [-18.9, -0.4, 6.7], true)], turns: [tn(N208, -PI / 2 + 0.2)], keys: [k(0, FLOOR({la: [d(-20), 0, d(-30)], ra: [d(-20), 0, d(30)], torso: [d(-14), 0, 0]})), k(T_PEOPLE + 0.2, 'idle', 'pop'), k(N208, {la: [d(60), 0, d(-30)], ra: [d(60), 0, d(30)], le: [d(40), 0, 0], re: [d(40), 0, 0]})], faces: [f(0, 'smile'), f(T_PEOPLE, 'terror'), f(N208B, 'worried')]});
reg('lake', 'maxSand', {avatar: 'jax', fs: 'max', start: [-12.4, 0, 8.0], yaw0: -PI / 2, vis: [BEACH], moves: [mv(N203, N203 + 3, [-15.6, 0, 9.5], true), mv(N204, N204 + 3, [-12.4, 0, 7.4], true), mv(T_PEOPLE + 0.3, ESCAPE + 2.0, [-19.2, -0.36, 5.0], true)], keys: [k(0, 'idle')], faces: [f(0, 'smile')], barks: [[N203 + 0.5, N203 + 2.5], [T_PEOPLE, T_PEOPLE + 1.2], [N208B + 1.5, N208B + 3.2]], runMul: 1.2});
const TONY0: V3 = [-14.6, 0, 0.0];
const TONY_W: V3 = [-18.5, -0.45, 3.4];
const TONY_S: V3 = [-16.9, -0.11, 3.4];
const ARMS_X = {la: [d(70), d(-50), d(-30)], le: [d(100), 0, 0], ra: [d(75), d(50), d(30)], re: [d(100), 0, 0], torso: [d(-4), 0, 0], head: [d(4), 0, 0]} as const;
reg('lake', 'tony', {
	avatar: 'gary', fs: 'crowd', start: TONY0, yaw0: -PI / 2 + 0.5, vis: [[N204 - 0.1, N211 - 0.05]],
	moves: [mv(N204B - 0.4, N204B + 0.6, [-13.8, 0, 2.3]), mv(T_WALKIN, T_WALKIN + 2.4, TONY_W), mv(T_STEP, T_STEP + 0.6, TONY_S)],
	turns: [tn(N204B + 0.7, PI / 2 + 0.6), tn(T_PIER, PI * 0.95), tn(T_ROPES, -PI / 2), tn(T_GULLS, PI / 2 + 0.6), tn(T_WALKIN + 2.45, PI / 2 + 0.05), tn(T_STEP + 0.65, PI / 2 + 0.1)],
	keys: [
		k(0, ARMS_X as never), k(T_WHISTLE, {rh: [0.0, 1.55, -0.6], hw: [0, 1, 0], head: [d(4), 0, 0]}, 'pop'), k(T_WHISTLE + 0.9, ARMS_X as never), k(N204B + 0.7, {la: [d(40), 0, d(-30)], le: [d(70), 0, 0], ra: [d(40), 0, d(30)], re: [d(70), 0, 0]}),
		k(T_PIER, POINT, 'pop'), k(T_ROPES, POINT), k(T_GULLS, {ra: [d(60), 0, d(30)], re: [d(60), 0, 0], la: [d(60), 0, d(-30)], le: [d(60), 0, 0]}), k(T201, {ra: [d(90), d(20), 0], re: [d(30), 0, 0], head: [d(8), 0, 0]}, 'pop'),
		k(N205, ARMS_X as never), k(T_WALKIN, {rh: [0.0, 1.55, -0.6], hw: [0, 1, 0], head: [d(4), 0, 0]}, 'pop'), k(T_WALKIN + 2.5, ARMS_X as never),
		k(N209, {torso: [d(-20), 0, 0], head: [d(24), 0, 0], la: [d(40), 0, d(-30)], le: [d(100), 0, 0], ra: [d(40), 0, d(30)], re: [d(100), 0, 0]}, 'pop'), k(N209 + 0.5, {torso: [d(-8), 0, 0], head: [d(10), 0, 0], la: [d(40), 0, d(-30)], le: [d(100), 0, 0], ra: [d(40), 0, d(30)], re: [d(100), 0, 0]}), k(N209 + 1.0, {torso: [d(-20), 0, 0], head: [d(24), 0, 0], la: [d(40), 0, d(-30)], le: [d(100), 0, 0], ra: [d(40), 0, d(30)], re: [d(100), 0, 0]}),
		k(T_WFELL - 0.1, {la: [d(30), 0, d(-20)], ra: [d(30), 0, d(20)], head: [d(-30), 0, 0]}), k(T_STEP + 0.5, {waist: [d(-50), 0, 0], ra: [d(80), 0, d(10)], head: [d(-20), 0, 0], rk: [d(-30), 0, 0], lk: [d(-30), 0, 0], rootY: -0.3}), k(T_ONE + 0.1, {...SCARED, head: [d(12), 0, 0]}, 'pop'),
	],
	faces: [f(0, 'smile'), f(T201, 'neutral'), f(N205, 'neutral'), f(T_WALKIN, 'sus'), f(N209, 'laugh'), f(T_WFELL, 'neutral'), f(T_ONE, 'terror')],
	talk: ['t201'], rHand: (t) => (t < T_WFELL ? <Whistle /> : null),
}, 'stand');
// the whistle falls onto the sand
LAKE_EXTRAS.push((t) => {
	if (t < T_WFELL || t > N211) return null;
	const u = cl((t - T_WFELL) / 0.4);
	const p: V3 = [TONY_W[0] + (TONY_S[0] + 0.5 - TONY_W[0]) * u, 1.0 * (1 - u * u) - 0.09 * u, TONY_W[2] + 0.3 * u];
	return (
		<B p={p} s={[0.2, 0.09, 0.09]} m={std('#e8c030', 0.3, 0.6)} r={[0, u * 3, u * 2]} />
	);
});
reg('lake', 'tonyNight', {avatar: 'gary', fs: 'crowd', start: [CHAIR[0] - 0.05, CHAIR_SEAT + 0.04, CHAIR[2]], yaw0: -PI / 2, ground: false, vis: [[N211 - 0.05, N212 - 0.6]], keys: [k(0, BARK_SIT)], faces: [f(0, 'neutral')], barks: [[N211 + 0.3, N211 + 1.6], [N211 + 2.2, N211 + 3.5]]});
// Speed: the trees -> the beach -> pacing the edge -> grab
const SPD_EDGE: V3 = [-16.7, -0.11, 4.6];
const paces = Array.from({length: 6}, (_, i) => mv(T_PACE + i * 2.1, T_PACE + i * 2.1 + 1.6, [-16.6, -0.11, i % 2 ? 6.4 : 2.2]));
reg('lake', 'spdLake', {
	avatar: 'speed_mon', fs: 'speed', start: [-11.3, 0, 45.5], yaw0: PI, vis: [[N205 - 0.1, N211 - 0.05]],
	moves: [mv(N206 + 0.2, N207 + 1.0, [-14.6, 0, 9.0], true), mv(N207 + 1.0, N208 + 0.3, SPD_EDGE), ...paces, mv(T_ONE - 0.05, T_ONE + 0.25, [-16.4, -0.11, 3.5], true), mv(T_TOOK + 0.3, T_TOOK + 2.2, [-11.5, 0, 12], true)],
	turns: [tn(N208 + 0.35, -PI / 2), tn(S201 - 0.1, -PI / 2), tn(T_WFELL, -PI / 2 - 0.3)],
	keys: [k(0, MONSTER), k(N206, FOURS, 'pop'), k(N208 + 0.3, MONSTER, 'pop'), k(S201, {...HUNCH, la: [d(100), 0, d(-30)], ra: [d(100), 0, d(30)], le: [d(20), 0, 0], re: [d(20), 0, 0], head: [d(30), 0, 0]}, 'pop'), k(N209, MONSTER), k(T_ONE - 0.05, GRAB, 'pop'), k(T_TOOK + 0.3, MONSTER)],
	faces: [f(0, 'glow'), f(N206, 'wide')], talk: ['s201'], runMul: 1.3,
});
reg('lake', 'tonyTaken', {avatar: 'gary', fs: 'crowd', start: [0, 0, 0], yaw0: 0, vis: [[T_TOOK + 0.3, N211 - 0.05]], posFn: (t) => {
	const s = headOf(ALL.lake.spdLake, t, 0);
	return [s[0] + 0.5, s[1] - 1.4, s[2]];
}, yawFn: (t) => (t > 0 ? PI / 2 : 0), ground: false, keys: [k(0, CARRIED)], faces: [f(0, 'terror')]});
ALL.lake.tony.vis = [[N204 - 0.1, T_TOOK + 0.3]];
// beach extras: lie in the sun, then grab towels and run up the grass
const EXTRAS: [string, string, V3, number][] = [['nora', 'girl', [-14.2, 0, 14.4], 0], ['ben', 'crowd', [-13.6, 0, 18.6], 0.2], ['rosa', 'girl', [-12.6, 0, 16.2], -PI / 2], ['dex', 'crowd', [-12.2, 0, 21], PI]];
EXTRAS.forEach(([av, fs, p, y], i) => {
	const lie = i < 2;
	reg('lake', `beach${i}`, {avatar: av, fs, start: p, yaw0: y, vis: [BEACH], moves: [mv(T_PEOPLE + 0.1 * i, T_PEOPLE + 3.5, [6 + i * 1.5, 0, p[2] + 6], true)], keys: [k(0, lie ? FLOOR({torso: [d(-60), 0, 0], la: [d(-30), 0, d(-30)], ra: [d(-30), 0, d(30)]}) : 'idle'), k(T_PEOPLE - 0.05 + 0.1 * i, {...SCARED, la: [d(160), 0, d(-20)], ra: [d(160), 0, d(20)]}, 'pop')], faces: [f(0, 'smile'), f(T_PEOPLE, 'terror')], runMul: 1.3}, lie ? undefined : 'stand');
});

// ---------------------------------------------------------------- Day 2 shots
const LK = lake(0, [-14, 0, 6]);
const LKd = lake(1, [0, 0, 20]);
const LKn = lake(2, [-12.6, 1, -1.6]);
const carCam = (path: CarPath, yaw: number, dist: number, pitch = 6, fov = 48, up = 1.25) => chase({target: (t) => {
	const {p} = path(t);
	return [p[0], p[1] + up, p[2]];
}, yaw, pitch, dist, fov, smooth: 0.2});
const seatCam = (pl: Place, id: string, yaw: number, dist: number, pitch = 4, fov = 42) => chase({target: (t) => headOf(ALL[pl][id], t, -0.15), yaw, pitch, dist, fov, smooth: 0.2});
S(N201 - 2.4, drone([st(N201 - 2.4, [-16, 0.5, 8], -PI / 2 - 0.9, 14, 22, {fov: 52, drift: 1})]), 'lake', LK);
S(N202 - 0.05, carCam(drive1, -PI / 2 - 0.75, 6.5, 8), 'lake', LK);
S(T_DUCK - 0.05, seatCam('lake', 'maxCar', -PI / 2 - 0.55, 2.4, 4, 44), 'lake', LK);
S(T_DUCK + 0.9, onP([-22, -0.1, 18.8], PI / 2 + 0.3, 10, 4.5, T_DUCK + 0.9, {fov: 44}), 'lake', LK);
S(N202B - 0.05, seatCam('lake', 'zoeCar', PI / 2 + 0.5, 2.3, 4, 42), 'lake', LK);
S(T_HEADOUT - 0.05, seatCam('lake', 'maxCar', -PI / 2 - 0.25, 2.2, 6, 44), 'lake', LK);
S(T_MOMSAY - 0.05, seatCam('lake', 'momCar', PI + 0.3, 2.9, 4, 44), 'lake', LK);
S(N203 - 0.05, drone([st(N203 - 0.05, [-13.6, 0.6, 4.6], PI / 2 + 0.25, 16, 6.5, {fov: 50, drift: 1})]), 'lake', LK);
S(T_ZOECASTLE - 0.05, onTwo('lake', 'zoeSand', 'leoSand', T_ZOECASTLE, {dist: 3.4, pitch: 14, yaw: PI / 2 + 0.6}), 'lake', LK);
S(N204 - 0.05, onA('lake', 'tony', N204, {dist: 3.4, yaw: -PI / 2 + 0.4, pitch: 2, up: -0.1}), 'lake', LK);
S(T_WHISTLE - 0.05, onA('lake', 'tony', T_WHISTLE, {dist: 2.6, yaw: -PI / 2 + 0.1, pitch: 4, fov: 40}), 'lake', LK);
S(T_NOTHING - 0.05, drone([st(T_NOTHING - 0.05, [-14.2, 1.2, -0.6], -PI / 2 - 0.6, -10, 4.4, {fov: 50})]), 'lake', LK);
S(N204B - 0.05, onTwo('lake', 'tony', 'leoSand', N204B + 0.7, {dist: 4.2, pitch: 10, yaw: PI / 2 + 1.3}), 'lake', LK);
S(T_PIER - 0.05, onP([-20, 0.4, 9], PI / 2 + 0.5, 12, 7.0, T_PIER, {fov: 50}), 'lake', LK);
S(T_ROPES - 0.05, onP([-23, -0.1, 3], PI / 2 + 0.3, 14, 9.0, T_ROPES, {fov: 50}), 'lake', LK);
S(T_GULLS - 0.05, onA('lake', 'tony', T_GULLS, {dist: 3.0, pitch: 6}), 'lake', LK);
S(T201 - 0.05, onA('lake', 'tony', T201, {dist: 2.6, pitch: 4, fov: 40}), 'lake', LK);
S(N205 - 0.05, onA('lake', 'leoSand', N205 + 0.3, {dist: 2.6, yaw: PI - 0.6, pitch: 6, up: -0.1}), 'lake', LK);
S(T_SAW - 0.05, onP([-11.3, 1.3, 45.5], PI - 0.05, 2, 30, T_SAW, {fov: 16, push: -1.2}), 'lake', LK);
S(N206 - 0.05, run('lake', 'spdLake', {off: 0.6, dist: 5.5, pitch: 6}), 'lake', LK);
S(T_PEOPLE - 0.05, drone([st(T_PEOPLE - 0.05, [-13.2, 0.8, 15], PI / 2 + 0.7, 14, 8.0, {fov: 52})]), 'lake', LK);
S(N207 - 0.05, onA('lake', 'tony', N207, {dist: 3.2, yaw: PI / 2 + 0.6, pitch: 4}), 'lake', LK);
S(T_WALKIN - 0.05, drone([st(T_WALKIN - 0.05, [-17.2, 0.6, 3.8], PI / 2 + 1.25, 8, 7.0, {fov: 50, drift: 1.5})]), 'lake', LK);
S(N208 - 0.05, onA('lake', 'spdLake', N208 + 0.4, {dist: 5.0, yaw: -PI / 2 - 0.3, pitch: 6, at: N208 + 0.5}), 'lake', LK);
S(T_PACE - 0.05, onP([-16.6, 1.2, 4.4], -PI / 2 + 0.6, 6, 6.5, T_PACE, {fov: 50, drift: -0.03}), 'lake', LK);
S(N208B - 0.05, onA('lake', 'tony', N208B, {dist: 3.2, yaw: PI / 2 + 0.35, pitch: 6}), 'lake', LK);
S(N208B + 3.6, onTwo('lake', 'tony', 'spdLake', N208B + 3.6, {dist: 6.0, pitch: 8, yaw: -PI / 2 - 0.5}), 'lake', LK);
S(S201 - 0.05, SH(onA('lake', 'spdLake', S201, {dist: 2.6, yaw: -PI / 2 + 0.2, pitch: -4, fov: 38}), 0.03, S201, S201 + 0.6), 'lake', LK);
S(N209 - 0.05, onA('lake', 'tony', N209, {dist: 2.8, yaw: PI / 2 + 0.9, pitch: 4}), 'lake', LK);
S(T_MISTAKE - 0.05, onA('lake', 'spdLake', T_MISTAKE, {dist: 2.6, yaw: -PI / 2 - 0.3, pitch: -6, fov: 36}), 'lake', LK);
S(N210 - 0.05, onTwo('lake', 'tony', 'spdLake', N210, {dist: 5.0, pitch: 10, yaw: PI + 0.2}), 'lake', LK);
S(T_WFELL - 0.05, onP([-16.4, -0.05, 3.7], -PI / 2 - 0.3, 28, 1.7, T_WFELL, {fov: 40}), 'lake', LK);
S(T_STEP - 0.05, onP([-17.0, 0.4, 3.4], PI + 0.2, 8, 4.0, T_STEP, {fov: 48}), 'lake', LK);
S(T_ONE - 0.05, SH(onP([-16.8, 1.0, 3.4], PI + 0.6, 6, 4.2, T_ONE, {fov: 50}), 0.025, T_ONE, T_ONE + 0.5), 'lake', LK);
S(T_TOOK - 0.05, run('lake', 'spdLake', {off: 2.6, dist: 6.5, pitch: 10}), 'lake', LK);
S(N211 - 0.05, drone([st(N211 - 0.05, [CHAIR[0], CHAIR_SEAT + 0.9, CHAIR[2]], -PI / 2 - 0.5, 4, 4.6, {fov: 46, drift: 1})]), 'lake', LKn);
S(N211 + 1.9, onA('lake', 'tonyNight', N211 + 1.9, {dist: 2.7, yaw: -PI / 2 - 0.3, pitch: -2}), 'lake', LKn);
S(N212 - 0.05, seatCam('lake', 'leoCar2', -PI / 2 + 0.4, 2.3, 2, 42), 'lake', LKd);
S(T_DRYWELL - 0.05, drone([st(T_DRYWELL - 0.05, [WELL[0], 0.6, WELL[2]], -0.4, 38, 4.2, {fov: 48, creep: 0.3})]), 'town', town(true, WELL));
S(T_FULL - 0.05, drone([st(T_FULL - 0.05, [WELL[0], 0.6, WELL[2]], 0.5, 30, 4.6, {fov: 48})]), 'town', town(true, WELL));
S(N212B - 0.05, carCam(drive2b, PI / 2 + 0.6, 6.5, 8), 'lake', LKd);
S(N212B + 2.0, seatCam('lake', 'zoeCar2', -PI / 2 + 0.5, 2.3, 6, 42), 'lake', LKd);
S(T_BACKWIN - 0.05, seatCam('lake', 'leoCar2', PI + 0.15, 3.2, 6, 40), 'lake', LKd);
LAKE_EXTRAS.push((t) => {
	const inA = t >= CAR1[0] && t < CAR1[1];
	const inB = t >= CAR2[0] && t < DAY2_END && !(t >= T_DRYWELL - 0.1 && t < N212B - 0.6);
	if (!inA && !inB) return null;
	const pa = inA ? drive1(t) : t < N212B - 1 ? drive2(t) : drive2b(t);
	return <FamilyCar p={pa.p} yaw={pa.yaw} wheel={-t * 12} lights={!inA} />;
});
void [CHEER, glow, onTwo, ctex, LOOK_DOWN, Sandcastle, ALL];
LAKE_EXTRAS.push((t) => (t > N203 - 0.2 && t < N211 ? (
	<>
		<Sandcastle p={[-14.6, 0, 2.2]} grow={cl((t - N203) / 6)} />
		<Bucket p={[-14.0, 0, 2.0]} />
	</>
) : null));
