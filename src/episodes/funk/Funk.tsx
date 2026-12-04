/**
 * "How I feel when listening to funk" (Dec 2026): Roblox meme Short, no narrator, NO music in the file.
 * The user adds a trending funk song in the YouTube app ("Add sound") and lines its bass drop up with DROP (8.31 s).
 * Everything moves on a 130 bpm grid (the usual Brazilian funk tempo), so most funk songs sit on the moves.
 * Story (user, Dec 4): a kid in class with big headphones. Soft part: only his hand taps the desk and his leg bounces.
 * The drop: he goes full "aura farming" (shades, calm face, slow rolling arm waves), the camera shakes on the bass,
 * and the rest of the class just stares at him.
 */
import React from 'react';
import {Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor, actorState, AVATARS, Pose, PoseKey, RbxLoader, simulate, STUD, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {CamFn, drone, orbit, seq, Station} from '../../engine/roblox/Drone';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {mat} from '../town1/Sets';
import {Classroom} from '../numbers/Winter';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const FUNK_FPS = 60;
const FPS = FUNK_FPS;
const BT = 60 / 130;
export const FUNK_DROP = 18 * BT;
const DROP = FUNK_DROP;
const END = DROP + 26 * BT;
export const FUNK_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const d = (x: number) => (x * PI) / 180;
const beat = (i: number) => i * BT;
const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const f = (t: number, face: string) => ({t, face});
const mv = (t0: number, t1: number, to: V3) => ({t0, t1, to});
const tn = (t: number, yaw: number) => ({t, yaw});
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => {
	const u = cl(x);
	return u * u * (3 - 2 * u);
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- the class (desks from the Winter classroom)
// desks (chair + desk in one model) at x -2.4/0/2.4, z -1.2/0.6, facing the board (-z). The seat is behind the desk.
const SEAT_DZ = 0.3;
const SEAT_Y = 0.47;
const seat = (x: number, z: number): V3 => [x, SEAT_Y, z + SEAT_DZ];
const HERO_SEAT = seat(0, 0.6);
const HERO_AISLE: V3 = [0.3, 0, 3.0];
const FACE_BOARD = PI;

// ---------------------------------------------------------------- poses (seated: rootY -2; hand targets in studs)
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
/** soft part: hands on the desk, right hand taps on the beat, right knee bounces, head nods */
const TAP_DN = SIT({lh: [-0.55, 0.25, -1.35], rh: [0.5, 0.18, -1.4], hw: [1, 1, 0], head: [d(-8), 0, d(-3)], rl: [d(88), 0, d(4)], torso: [d(-3), 0, 0]});
const TAP_UP = SIT({lh: [-0.55, 0.25, -1.35], rh: [0.55, 0.62, -1.3], hw: [1, 1, 0], head: [d(3), 0, d(2)], rl: [d(104), 0, d(4)], rk: [d(-8), 0, 0], torso: [d(-1), 0, 0]});
/** build-up (last bars before the drop): both hands drum, head bobs hard */
const DRUM_A = SIT({lh: [-0.5, 0.65, -1.3], rh: [0.5, 0.15, -1.4], hw: [1, 1, 0], head: [d(-12), d(-6), d(-4)], rl: [d(106), 0, d(4)], ll: [d(88), 0, d(-4)], torso: [d(-6), d(-4), 0]});
const DRUM_B = SIT({lh: [-0.5, 0.15, -1.4], rh: [0.5, 0.65, -1.3], hw: [1, 1, 0], head: [d(6), d(6), d(4)], ll: [d(106), 0, d(-4)], rl: [d(88), 0, d(4)], torso: [d(-1), d(4), 0]});
/** aura farming (standing): calm slow arm rolls, the other hand on the hip, head tilted, chin up */
const HIP_L = {lh: [-1.15, -0.72, -0.2] as V3};
const HIP_R = {rh: [1.15, -0.72, -0.2] as V3};
const ROLL_R1: Partial<Pose> = {...HIP_L, hw: [1, 0, 0], ra: [d(62), d(-10), d(12)], re: [d(55), 0, 0], head: [d(10), d(-12), d(10)], torso: [0, d(-8), d(-3)], waist: [0, d(-6), 0], lk: [d(-10), 0, 0], rk: [d(-10), 0, 0], ll: [d(8), 0, 0], rl: [d(8), 0, 0], rootY: -0.12};
const ROLL_R2: Partial<Pose> = {...HIP_L, hw: [1, 0, 0], ra: [d(105), d(-20), d(18)], re: [d(15), 0, 0], head: [d(14), d(-6), d(12)], torso: [0, d(-4), d(-2)], waist: [0, d(-3), 0], rootY: 0.02};
const ROLL_L1: Partial<Pose> = {...HIP_R, hw: [0, 1, 0], la: [d(62), d(10), d(-12)], le: [d(55), 0, 0], head: [d(10), d(12), d(-10)], torso: [0, d(8), d(3)], waist: [0, d(6), 0], lk: [d(-10), 0, 0], rk: [d(-10), 0, 0], ll: [d(8), 0, 0], rl: [d(8), 0, 0], rootY: -0.12};
const ROLL_L2: Partial<Pose> = {...HIP_R, hw: [0, 1, 0], la: [d(105), d(20), d(-18)], le: [d(15), 0, 0], head: [d(14), d(6), d(-12)], torso: [0, d(4), d(2)], waist: [0, d(3), 0], rootY: 0.02};
const STAND_UP: Partial<Pose> = {la: [d(10), 0, d(-14)], ra: [d(10), 0, d(14)], head: [d(8), 0, 0], rootY: 0.06};
const COOL_CROSS: Partial<Pose> = {...HIP_L, ...HIP_R, hw: [1, 1, 0], head: [d(14), d(-10), d(9)], torso: [d(-3), 0, 0], rootY: 0};
/** classmates: writing, then frozen staring */
const WRITE_A = SIT({lh: [-0.45, 0.2, -1.3], rh: [0.35, 0.16, -1.45], hw: [1, 1, 0], head: [d(-26), 0, 0], torso: [d(-10), 0, 0]});
const WRITE_B = SIT({lh: [-0.45, 0.2, -1.3], rh: [0.5, 0.16, -1.35], hw: [1, 1, 0], head: [d(-24), d(4), 0], torso: [d(-10), 0, 0]});
const STARE = (yaw: number, o: Partial<Pose> = {}) => SIT({lh: [-0.45, 0.22, -1.3], rh: [0.45, 0.22, -1.3], hw: [1, 1, 0], head: [d(4), yaw, 0], torso: [0, yaw * 0.35, 0], ...o});

// ---------------------------------------------------------------- the cast
interface Act extends Actor {
	anims?: AnimKey[];
	ground?: boolean;
	headset?: boolean;
}
const heroKeys = (): PoseKey[] => {
	const ks: PoseKey[] = [k(0, TAP_UP)];
	// beats 0..13: tap on the beat (down) and lift on the off-beat
	for (let i = 0; i < 14; i++) {
		ks.push(k(beat(i), TAP_DN, 'pop'));
		ks.push(k(beat(i + 0.5), TAP_UP, 'pop'));
	}
	// beats 14..17.5: double-time drumming (the build)
	for (let i = 28; i < 36; i++) ks.push(k(beat(i / 2), i % 2 ? DRUM_B : DRUM_A, 'pop'));
	// the drop: he is up in the aisle, then the slow aura rolls (2 beats each side), bounce on every beat
	ks.push(k(DROP, STAND_UP, 'pop'));
	for (let i = 2; i < 22; i += 2) {
		const right = (i / 2) % 2 === 1;
		ks.push(k(DROP + beat(i), right ? ROLL_R1 : ROLL_L1));
		ks.push(k(DROP + beat(i + 1), right ? ROLL_R2 : ROLL_L2));
	}
	ks.push(k(DROP + beat(22), COOL_CROSS, 'pop'));
	return ks;
};
const heroYaw = (t: number) => (t < DROP ? FACE_BOARD : FACE_BOARD + 0.5);
const KIDS: [string, string, number, number, string][] = [
	['k1', 'kai', -2.4, 0.6, 'kidA'],
	['k2', 'mia', 2.4, 0.6, 'kidB'],
	['k3', 'dex', -2.4, -1.2, 'kidA'],
	['k4', 'milo', 0, -1.2, 'kidA'],
	['k5', 'lily', 2.4, -1.2, 'kidB'],
];
/** head yaw (relative to a body facing the board) to look at the hero in the aisle */
const lookAll = (x: number, z: number) => wrap(Math.atan2(HERO_AISLE[0] - x, HERO_AISLE[2] - z) - FACE_BOARD);
const bodyTurn = (x: number, z: number) => Math.max(-0.95, Math.min(0.95, lookAll(x, z) * 0.5));
const lookYaw = (x: number, z: number) => Math.max(-1.1, Math.min(1.1, lookAll(x, z) - bodyTurn(x, z)));
const kid = (id: string, avatar: string, x: number, z: number, fs: string, i: number): Act => {
	const ks: PoseKey[] = [k(0, WRITE_A)];
	for (let b = 0; b < 17; b++) ks.push(k(beat(b) + i * 0.13, b % 2 ? WRITE_B : WRITE_A));
	const react = DROP + 0.35 + i * 0.22;
	const y = lookYaw(x, z);
	ks.push(k(react, STARE(y, {head: [d(10), y, 0]}), 'pop'));
	ks.push(k(react + 2.4, STARE(y * 0.9, {head: [d(2), y * 0.9, d(6)]})));
	ks.push(k(react + 5.5, STARE(y, {head: [d(8), y, d(-4)]})));
	return {avatar, fs, start: seat(x, z), yaw0: FACE_BOARD, turns: [tn(react, FACE_BOARD + bodyTurn(x, z))], ground: false, keys: ks, faces: [f(0, 'neutral'), f(react, i % 2 ? 'wow' : 'shock'), f(react + 3, 'sus')]};
};
const tTeach = DROP + 1.1;
const CLASS: Record<string, Act> = {
	hero: {
		avatar: 'jax', fs: 'hero', start: HERO_SEAT, yaw0: FACE_BOARD, ground: false, headset: true,
		moves: [mv(DROP - 0.01, DROP, HERO_AISLE)],
		turns: [tn(DROP, FACE_BOARD)],
		keys: heroKeys(),
		faces: [f(0, 'vibe'), f(beat(10), 'smug'), f(beat(14), 'vibe'), f(DROP, 'shades'), f(DROP + beat(12), 'shadesB'), f(DROP + beat(16), 'shades')],
	},
	...Object.fromEntries(KIDS.map(([id, av, x, z, fs], i) => [id, kid(id, av, x, z, fs, i)])),
	teacher: {
		avatar: 'nora', fs: 'teacher', start: [-0.6, 0, -4.15], yaw0: FACE_BOARD,
		turns: [tn(tTeach, 0.25)],
		keys: [
			k(0, {rh: [0.6, 1.0, -1.5], hw: [0, 1, 0], head: [d(10), 0, 0]}),
			...Array.from({length: 18}, (_, b) => k(beat(b), {rh: [0.6 + (b % 3) * 0.25, 1.0 - (b % 2) * 0.2, -1.5], hw: [0, 1, 0], head: [d(10), d(4), 0]})),
			k(tTeach, {la: [d(20), 0, d(-10)], ra: [d(40), 0, d(10)], re: [d(50), 0, 0], head: [d(6), 0, 0], torso: [d(-4), 0, 0]}, 'pop'),
			k(tTeach + 0.5, 'shock', 'pop'),
			k(tTeach + 2.5, 'handsOnHead'),
		],
		faces: [f(0, 'neutral'), f(tTeach, 'shock')],
	},
};
const POSES: Record<string, ReturnType<typeof simulate>> = {};
for (const [id, a] of Object.entries(CLASS)) POSES[id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
const AVATAR_LIST = [...new Set(Object.values(CLASS).map((a) => a.avatar))];
const NF = FUNK_FRAMES + 2;
const fr = (t: number) => Math.max(0, Math.min(NF - 1, Math.round(t * FPS)));
const faceFor = (a: Act, face: string) => {
	const set = SET[a.fs ?? 'kidA'];
	return set[face] ?? set.neutral;
};
const hOf = (a: Act) => (AVATARS.get(a.avatar)?.data.height ?? 1.2) * (a.size ?? 1);
const headOf = (id: string, t: number, up = 0): V3 => {
	const a = CLASS[id];
	const s = actorState(a, t);
	const P = POSES[id][fr(t)];
	return [s.pos[0], s.pos[1] + STUD * hOf(a) * (4.5 + P.rootY) + up, s.pos[2]];
};

/** big over-ear headphones (head-local studs); the ring on each cup pulses on the beat after the drop */
const Headset: React.FC<{t: number}> = ({t}) => {
	let glowK = 0.25;
	if (t >= DROP) {
		const b = (t - DROP) / BT;
		glowK = 0.6 + 2.4 * Math.max(0, 1 - (b - Math.floor(b)) * 3);
	}
	const shell = mat('hs_shell', () => new THREE.MeshStandardMaterial({color: '#15161a', roughness: 0.35, metalness: 0.3}));
	const pad = mat('hs_pad', () => new THREE.MeshStandardMaterial({color: '#2a2b30', roughness: 0.9}));
	const ring = mat('hs_ring', () => new THREE.MeshStandardMaterial({color: '#ff2b6a', emissive: '#ff2b6a', emissiveIntensity: 1, toneMapped: false}));
	(ring as THREE.MeshStandardMaterial).emissiveIntensity = glowK;
	return (
		<group position={[0, 0.02, 0.02]}>
			{/* headband over the top of the head (and hair) */}
			<mesh material={shell} rotation={[0, PI / 2, 0]} castShadow>
				<torusGeometry args={[0.8, 0.08, 10, 40, PI]} />
			</mesh>
			<mesh material={pad} position={[0, 0.79, 0]} rotation={[0, 0, PI / 2]}>
				<cylinderGeometry args={[0.07, 0.07, 0.5, 12]} />
			</mesh>
			{[-1, 1].map((s) => (
				<group key={s} position={[s * 0.8, -0.05, 0]} rotation={[0, 0, (s * PI) / 2]}>
					<mesh material={shell} castShadow>
						<cylinderGeometry args={[0.27, 0.29, 0.24, 28]} />
					</mesh>
					<mesh material={pad} position={[0, -s * 0.0 - 0.15 * 0, 0]}>
						<cylinderGeometry args={[0.24, 0.24, 0.28, 24]} />
					</mesh>
					<mesh material={ring} position={[0, s * -0.135, 0]} rotation={[PI / 2, 0, 0]}>
						<torusGeometry args={[0.2, 0.03, 8, 32]} />
					</mesh>
				</group>
			))}
		</group>
	);
};

const Cast: React.FC<{t: number; hide?: string[]}> = ({t, hide}) => (
	<>
		{Object.entries(CLASS).map(([id, a]) => {
			const st = actorState(a, t);
			if (!st.visible || hide?.includes(id)) return null;
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={POSES[id][fr(t)]}
					anim={animAt(a.anims, t, st.walking && id !== 'hero', st.walkT, st.run, st.walkT)}
					face={faceFor(a, st.face)}
					size={a.size}
					ground={a.ground ?? (id === 'hero' ? t >= DROP : undefined)}
					headProp={a.headset ? <Headset t={t} /> : undefined}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- the room, lights, post
const Lights: React.FC<{t: number}> = ({t}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = React.useMemo(() => new THREE.Object3D(), []);
	// after the drop the room light dips and a coloured "club" light swings on the beat (only the camera feels the bass)
	let dim = 0;
	let pulse = 0;
	if (t >= DROP) {
		dim = 1;
		const b = (t - DROP) / BT;
		pulse = Math.max(0, 1 - (b - Math.floor(b)) * 2.5);
	}
	const flash = t >= DROP && t < DROP + 0.35 ? 1 - (t - DROP) / 0.35 : 0;
	return (
		<>
			<color attach="background" args={['#cfd8e0']} />
			<primitive object={target} />
			<hemisphereLight args={['#f4f7ff', '#8a7e6a', 1.0 - dim * 0.35]} />
			<ambientLight intensity={0.35 - dim * 0.1} color="#ffffff" />
			<directionalLight position={[3, 3.6, 3]} target={target} intensity={1.6 - dim * 0.6 + flash * 3} color="#fff6e6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
			<pointLight position={[0, 3.4, 0]} intensity={4 - dim * 1.5} distance={10} decay={1.6} color="#fffaf0" />
			<pointLight position={[0, 3.2, -3]} intensity={3} distance={8} decay={1.6} color="#fffaf0" />
			{dim > 0 && <pointLight position={[HERO_AISLE[0] + 0.8, 2.6, HERO_AISLE[2] - 1.6]} intensity={3 + pulse * 9} distance={6} decay={1.5} color="#ff3c8a" />}
			{dim > 0 && <pointLight position={[HERO_AISLE[0] - 1.4, 2.4, HERO_AISLE[2] + 1.0]} intensity={2 + pulse * 6} distance={6} decay={1.5} color="#4a8cff" />}
		</>
	);
};
const Post: React.FC = () => (
	<EffectComposer multisampling={4}>
		<Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.15} mipmapBlur />
		<HueSaturation saturation={0.12} />
		<Vignette offset={0.32} darkness={0.42} />
		<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
	</EffectComposer>
);
const Scene: React.FC<{t: number}> = ({t}) => (
	<>
		<Lights t={t} />
		<Classroom />
		<Cast t={t} />
		<Post />
	</>
);

// ---------------------------------------------------------------- cameras (bass shake only after the drop)
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const HH = (t: number, up = 0) => headOf('hero', t, up);
const shake = (t: number) => {
	if (t < DROP - 0.02) return 0;
	const b = (t - DROP) / BT;
	const ph = b - Math.floor(b);
	const big = t < DROP + 0.6 ? 0.09 * (1 - (t - DROP) / 0.6) : 0;
	return Math.max(big, 0.035 * Math.max(0, 1 - ph * 3.2));
};
const SH = (cam: CamFn) => (t: number): CamPose => {
	const p = cam(t);
	const s = shake(t);
	if (!s) return p;
	const ox = Math.sin(t * 97) * s;
	const oy = Math.cos(t * 83) * s;
	return {...p, pos: [p.pos[0] + ox, p.pos[1] + oy, p.pos[2]], look: [p.look[0] + ox * 0.5, p.look[1] + oy * 0.5, p.look[2]]};
};
const B = (i: number) => beat(i);
// 1. the class, quiet: wide from the board side (faces), slow drift
const CAM_1 = drone([st(0, [0.4, 0.85, -0.2], PI - 0.85, 20, 3.9, {fov: 50, creep: 0.25, drift: 2.0})]);
// 2. his hand tapping the desk + his closed-eye vibe
const CAM_2 = drone([st(B(5), [0.15, 0.95, 0.45], PI + 0.55, 18, 2.7, {fov: 40, creep: 0.3, drift: -2.5})]);
// 3. the leg bouncing (low, from the aisle side)
const CAM_3 = drone([st(B(9), [0.1, 0.72, 0.75], PI / 2 + 0.35, 10, 1.45, {fov: 60, creep: 0.25, drift: 2})]);
// 4. the girl next to him glances over (did she hear that?)
const CAM_4 = drone([st(B(12), HH(B(12), -0.25), PI + 0.55, 14, 2.4, {fov: 44, creep: 0.2, drift: -1.5})]);
// 5. the build: push in on his face while he drums
const CAM_5 = drone([st(B(14), HH(B(14), -0.15), PI + 0.3, 8, 3.2, {fov: 42}), st(DROP - 0.05, HH(DROP - 0.1, -0.1), PI + 0.22, 6, 2.2, {fov: 42})]);
// 6. THE DROP: low angle, he is up in the aisle, shades on
const CAM_6 = drone([st(DROP, HH(DROP + 0.4, -0.3), PI + 0.3, 4, 2.4, {fov: 48, creep: 0.35, drift: 4})]);
// 7. 360 orbit around him while he rolls his arms
const CAM_7 = orbit({target: (t) => HH(t, -0.35), t0: DROP + B(2), dur: B(8), yaw0: PI - 1.2, turns: 0.38, dir: 1, pitch: 12, dist: 1.95, fov: 52, ease: 0.25});
// 8. the teacher turns round
const CAM_8 = drone([st(DROP + B(10), [-0.6, 1.55, -4.15], 0.25 + 0.2, 6, 2.8, {fov: 40, creep: 0.3, drift: -2})]);
// 9. the whole class staring at him (from the front: their faces + him in the aisle)
const CAM_9 = drone([st(DROP + B(12), [-0.5, 0.9, -0.3], 1.0, 10, 5.0, {fov: 52, creep: 0.3, drift: -2})]);
// 10. aura farming: half orbit, crane from low to eye level
const CAM_10 = orbit({target: (t) => HH(t, -0.4), t0: DROP + B(14), dur: B(8), yaw0: PI + 1.2, turns: 0.38, dir: -1, pitch: (u) => 8 + u * 8, dist: 1.95, fov: 52, ease: 0.2});
// 11. the end: arms crossed, slow push-in on the shades
const CAM_11 = drone([st(DROP + B(22), HH(DROP + B(23), -0.15), PI + 0.3, 6, 2.6, {fov: 44}), st(END, HH(END, -0.1), PI + 0.22, 6, 2.0, {fov: 44})]);
void seq;

const SC = (from: number, fn: (t: number) => React.ReactNode) => (c: {f: number}) => fn(from + c.f / FPS);
const shot = (from: number, cam: CamFn, o: Partial<Shot> = {}): Shot => ({at: from, fade: 0, cam: [], pose: SH(cam), scene: SC(from, (t) => <Scene t={t} />), ...o});
const shots: Shot[] = [
	shot(0, CAM_1, {fade: 12}),
	shot(B(5), CAM_2),
	shot(B(9), CAM_3),
	shot(B(12), CAM_4),
	shot(B(14), CAM_5),
	shot(DROP, CAM_6, {trans: 'flash', fade: 10}),
	shot(DROP + B(2), CAM_7),
	shot(DROP + B(10), CAM_8),
	shot(DROP + B(12), CAM_9),
	shot(DROP + B(14), CAM_10),
	shot(DROP + B(22), CAM_11),
];

// ---------------------------------------------------------------- overlay: the meme title (pulses on the beat after the drop)
const Title: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	let pulse = 0;
	if (t >= DROP) {
		const b = (t - DROP) / BT;
		pulse = Math.max(0, 1 - ((b - Math.floor(b)) * BT) / 0.2);
	}
	const style: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.064 * width, lineHeight: 1.15, WebkitTextStroke: `${0.012 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.35)'};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.085, left: 30, right: 30, textAlign: 'center', transform: `scale(${1 + pulse * 0.06})`, ...style}}>
				<span style={{color: '#ffffff'}}>How I feel when listening to </span>
				<span style={{color: '#ffd21f'}}>funk</span>
				<span style={{color: '#ffffff'}}> 🎧</span>
			</div>
		</AbsoluteFill>
	);
};

const ClipGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = React.useState(() => delayRender('clips'));
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		loadClips().then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
const MODELS = [MODEL.desk, MODEL.clock, MODEL.bookshelf];
export const Funk: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#cfd8e0'}}>
						<ShotStack shots={shots} tl={tl} real />
						<Title />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {CLASS, headOf, shots, HERO_SEAT, HERO_AISLE};
