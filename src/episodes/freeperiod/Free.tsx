/**
 * "How I feel when the teacher says 'free period'" (Dec 2026): Roblox meme Short with music.
 * Song: "Royalty Funk" (NCS), cut from 36.7 s: quiet build, a hit at 46.49 (HIT), a short gap, the drop at 47.69 (DROP).
 * Story (user picked idea 1, Dec 5): a silent class, everyone writing, he is bored to death. The teacher turns round:
 * "Okay, class... Free period." HIT: his eyes snap open. Slow-motion rise. DROP: shades on, he aura-walks down the
 * middle of the class in slow motion while everyone stares, stops at the door, turns round and salutes.
 * The music is mixed in after the render (tools: ffmpeg), the video itself is rendered muted.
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
import {CamFn, chase, drone, orbit, Station} from '../../engine/roblox/Drone';
import {CamPose} from '../../engine/three/Camera';
import {Shot, ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {Classroom} from '../numbers/Winter';
import SETS from './faces.json';
import FILES from './facefiles.json';

export const FREE_FPS = 60;
const FPS = FREE_FPS;
export const SONG_START = 36.7;
const BT = 60 / 135;
const HIT = 46.49 - SONG_START;
const DROP = 47.69 - SONG_START;
export const FREE_DROP = DROP;
const END = 58.5 - SONG_START;
export const FREE_FRAMES = Math.round(END * FPS);
/** the teacher's two lines (public/freeperiod/t0.wav, t1.wav) */
export const LINE0 = 7.55;
export const LINE1 = 8.75;
const LINE0_END = LINE0 + 1.0;
const LINE1_END = LINE1 + 0.92;
const tl = makeTimeline({duration: END, lines: []}, FPS);
const SET = SETS as Record<string, Record<string, string>>;
const PI = Math.PI;
const d = (x: number) => (x * PI) / 180;
const B = (i: number) => DROP + i * BT;
const k = (t: number, pose: PoseKey['pose'], cls?: PoseKey['cls']): PoseKey => ({t, pose, cls});
const f = (t: number, face: string) => ({t, face});
const mv = (t0: number, t1: number, to: V3) => ({t0, t1, to});
const tn = (t: number, yaw: number) => ({t, yaw});
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- the class
const SEAT_DZ = 0.3;
const SEAT_Y = 0.47;
const seat = (x: number, z: number): V3 => [x, SEAT_Y, z + SEAT_DZ];
const HERO_SEAT = seat(0, 0.6);
/** where he is standing after the slow rise (behind his chair), and where he stops (in front of the door, z = 5) */
const STAND: V3 = [0, 0, 1.65];
const DOOR: V3 = [0, 0, 3.9];
const FACE_BOARD = PI;
const T_UP = 10.2;
const WALK0 = B(2);
const WALK1 = B(16);
const T_TURN = B(17);
const T_SALUTE = B(18.5);

// ---------------------------------------------------------------- poses (seated: rootY -2; hand targets in studs)
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [d(90), 0, d(-4)], rl: [d(90), 0, d(4)], rootY: -2, la: [d(30), 0, d(4)], ra: [d(30), 0, d(-4)], ...o});
/** bored to death: cheek on the left fist (elbow on the desk), right hand lazily taps, head sinks */
const BORED_A = SIT({lh: [-0.3, 1.0, -0.85], rh: [0.55, 0.18, -1.35], hw: [1, 1, 0], head: [d(-6), d(8), d(16)], torso: [d(-12), d(4), d(4)]});
const BORED_B = SIT({lh: [-0.3, 0.92, -0.85], rh: [0.6, 0.4, -1.3], hw: [1, 1, 0], head: [d(-10), d(10), d(20)], torso: [d(-14), d(4), d(5)]});
/** the HIT: he sits up straight, hands flat on the desk */
const ALERT = SIT({lh: [-0.6, 0.2, -1.3], rh: [0.6, 0.2, -1.3], hw: [1, 1, 0], head: [d(6), 0, 0], torso: [d(2), 0, 0]});
/** slow-motion rise: deep crouch -> tall */
const CROUCH: Partial<Pose> = {ll: [d(60), 0, d(-6)], rl: [d(60), 0, d(6)], lk: [d(-95), 0, 0], rk: [d(-95), 0, 0], torso: [d(-22), 0, 0], head: [d(-10), 0, 0], la: [d(25), 0, d(-8)], ra: [d(25), 0, d(8)], rootY: -1.05};
const TALL: Partial<Pose> = {la: [d(6), 0, d(-10)], ra: [d(6), 0, d(10)], head: [d(12), 0, d(4)], torso: [d(3), 0, 0], rootY: 0.04};
/** the aura walk: chin up, slight lean back, head tilted */
const SWAG_A: Partial<Pose> = {head: [d(12), d(-6), d(7)], torso: [d(4), d(-4), 0]};
const SWAG_B: Partial<Pose> = {head: [d(12), d(6), d(-5)], torso: [d(4), d(4), 0]};
/** at the door: right hand salute off the forehead, left hand in the pocket (hip) */
const HIP_L = {lh: [-1.15, -0.72, -0.2] as V3};
const SALUTE: Partial<Pose> = {...HIP_L, rh: [0.95, 1.75, -0.45], hw: [1, 1, 0], head: [d(10), d(-8), d(8)], torso: [d(2), 0, 0]};
const SALUTE_OFF: Partial<Pose> = {...HIP_L, rh: [1.6, 1.9, -0.9], hw: [1, 1, 0], head: [d(12), d(-10), d(10)], torso: [d(2), 0, 0]};
/** classmates: writing, then frozen staring */
const WRITE_A = SIT({lh: [-0.45, 0.2, -1.3], rh: [0.35, 0.16, -1.45], hw: [1, 1, 0], head: [d(-26), 0, 0], torso: [d(-10), 0, 0]});
const WRITE_B = SIT({lh: [-0.45, 0.2, -1.3], rh: [0.5, 0.16, -1.35], hw: [1, 1, 0], head: [d(-24), d(4), 0], torso: [d(-10), 0, 0]});
const LOOK_UP = SIT({lh: [-0.45, 0.22, -1.3], rh: [0.45, 0.22, -1.3], hw: [1, 1, 0], head: [d(2), 0, 0], torso: [0, 0, 0]});
const STARE = (yaw: number, o: Partial<Pose> = {}) => SIT({lh: [-0.45, 0.22, -1.3], rh: [0.45, 0.22, -1.3], hw: [1, 1, 0], head: [d(6), yaw, 0], torso: [0, yaw * 0.3, 0], ...o});

// ---------------------------------------------------------------- the cast
interface Act extends Actor {
	anims?: AnimKey[];
	ground?: boolean;
}
const heroKeys = (): PoseKey[] => {
	const ks: PoseKey[] = [k(0, BORED_A)];
	// slow lazy taps, the head sinking lower and lower
	for (let i = 0; i * 0.9 < HIT - 0.2; i++) ks.push(k(i * 0.9, i % 2 ? BORED_B : BORED_A));
	ks.push(k(HIT, ALERT, 'pop'));
	ks.push(k(T_UP, CROUCH, 'pop'));
	ks.push(k(T_UP + 0.05, CROUCH));
	ks.push(k(DROP - 0.02, TALL));
	for (let i = 2; i < 16; i++) ks.push(k(B(i), i % 2 ? SWAG_B : SWAG_A));
	ks.push(k(B(16), {...TALL, head: [d(10), 0, 0]}));
	ks.push(k(T_TURN + 0.25, {...HIP_L, hw: [1, 0, 0], head: [d(14), d(-6), d(8)], torso: [d(2), 0, 0]}));
	ks.push(k(T_SALUTE, SALUTE, 'pop'));
	ks.push(k(T_SALUTE + BT * 1.5, SALUTE_OFF));
	ks.push(k(T_SALUTE + BT * 3, {...HIP_L, hw: [1, 0, 0], head: [d(14), d(-8), d(9)], torso: [d(2), 0, 0]}));
	return ks;
};
const hero: Act = {
	avatar: 'jax', fs: 'hero', start: HERO_SEAT, yaw0: FACE_BOARD,
	moves: [mv(T_UP - 0.01, T_UP, STAND), mv(WALK0, WALK1, DOOR)],
	turns: [tn(T_UP, 0), tn(T_TURN, PI)],
	keys: heroKeys(),
	faces: [f(0, 'bored'), f(HIT - 0.02, 'shock'), f(T_UP, 'neutral'), f(DROP - 0.02, 'shades'), f(B(8), 'shadesB'), f(B(12), 'shades'), f(T_SALUTE - 0.02, 'grin')],
};
const KIDS: [string, string, number, number, string][] = [
	['k1', 'kai', -2.4, 0.6, 'kidA'],
	['k2', 'mia', 2.4, 0.6, 'kidB'],
	['k3', 'dex', -2.4, -1.2, 'kidA'],
	['k4', 'milo', 0, -1.2, 'kidA'],
	['k5', 'lily', 2.4, -1.2, 'kidB'],
];
const heroAt = (t: number) => actorState(hero, t).pos;
/** angle (relative to a body facing the board) from a seat to the hero at time t */
const lookAt = (x: number, z: number, t: number) => {
	const p = heroAt(t);
	return wrap(Math.atan2(p[0] - x, p[2] - (z + SEAT_DZ)) - FACE_BOARD);
};
const kid = (avatar: string, x: number, z: number, fs: string, i: number): Act => {
	const ks: PoseKey[] = [k(0, WRITE_A)];
	for (let b = 0; b * 0.45 < LINE0; b++) ks.push(k(b * 0.45 + i * 0.13, b % 2 ? WRITE_B : WRITE_A));
	// the teacher speaks: they look up
	ks.push(k(LINE0 + 0.25 + i * 0.1, LOOK_UP));
	const react = DROP + 0.15 + i * 0.18;
	const turns: {t: number; yaw: number}[] = [];
	// head (and a bit of the body) follows him while he walks to the door
	for (let t = react; t < END; t += 0.5) {
		const a = lookAt(x, z, t + 0.3);
		const body = Math.max(-1.2, Math.min(1.2, a * 0.5));
		const head = Math.max(-1.1, Math.min(1.1, a - body));
		ks.push(k(t, STARE(head, {head: [d(t < react + 1 ? 10 : 4), head, d(i % 2 ? 6 : -5)]}), t === react ? 'pop' : undefined));
		if (t === react || Math.abs(body - turns[turns.length - 1].yaw + FACE_BOARD) > 0.25) turns.push(tn(t, FACE_BOARD + body));
	}
	return {avatar, fs, start: seat(x, z), yaw0: FACE_BOARD, turns, ground: false, keys: ks, faces: [f(0, 'neutral'), f(react, i % 2 ? 'wow' : 'shock'), f(react + 3.2, 'sus')]};
};
const T_TEACH_TURN = 6.9;
const talkFaces = (t0: number, t1: number) => {
	const out: {t: number; face: string}[] = [];
	let n = 0;
	for (let t = t0; t < t1; t += 0.09) out.push(f(t, ['t1', 't2', 't3', 't2'][n++ % 4]));
	out.push(f(t1, 'neutral'));
	return out;
};
const CLASS: Record<string, Act> = {
	hero,
	...Object.fromEntries(KIDS.map(([id, av, x, z, fs], i) => [id, kid(av, x, z, fs, i)])),
	teacher: {
		avatar: 'nora', fs: 'teacher', start: [-0.6, 0, -4.15], yaw0: FACE_BOARD,
		turns: [tn(T_TEACH_TURN, 0.1)],
		keys: [
			k(0, {rh: [0.6, 1.0, -1.5], hw: [0, 1, 0], head: [d(10), 0, 0]}),
			...Array.from({length: 15}, (_, b) => k(b * 0.45, {rh: [0.6 + (b % 3) * 0.25, 1.0 - (b % 2) * 0.2, -1.5], hw: [0, 1, 0], head: [d(10), d(4), 0]})),
			k(T_TEACH_TURN, {la: [d(10), 0, d(-8)], ra: [d(35), 0, d(10)], re: [d(60), 0, 0], head: [d(2), 0, 0]}, 'pop'),
			// "Okay, class..." (open hand) - "Free period." (both hands out)
			k(LINE0 + 0.05, {la: [d(10), 0, d(-8)], ra: [d(50), d(-10), d(14)], re: [d(45), 0, 0], head: [d(4), d(4), d(-3)]}),
			k(LINE1 + 0.05, {la: [d(45), d(10), d(-20)], le: [d(30), 0, 0], ra: [d(45), d(-10), d(20)], re: [d(30), 0, 0], head: [d(6), 0, d(4)]}, 'pop'),
			k(LINE1_END + 0.2, {la: [d(12), 0, d(-8)], ra: [d(12), 0, d(8)], head: [d(2), 0, 0]}),
			k(DROP + 1.2, 'shock', 'pop'),
			k(B(10), 'handsOnHead'),
		],
		faces: [f(0, 'neutral'), ...talkFaces(LINE0, LINE0_END), ...talkFaces(LINE1, LINE1_END), f(DROP + 1.2, 'shock')],
	},
};
const POSES: Record<string, ReturnType<typeof simulate>> = {};
for (const [id, a] of Object.entries(CLASS)) POSES[id] = simulate(a.keys ?? [{t: 0, pose: 'idle'}], END + 0.2, FPS);
const AVATAR_LIST = [...new Set(Object.values(CLASS).map((a) => a.avatar))];
const NF = FREE_FRAMES + 2;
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

/** slow motion walk: the stride plays at 40 % (he covers ~0.45 m/s) */
const SLOWMO = 0.4;
const Cast: React.FC<{t: number}> = ({t}) => (
	<>
		{Object.entries(CLASS).map(([id, a]) => {
			const st = actorState(a, t);
			if (!st.visible) return null;
			const wt = id === 'hero' ? st.walkT * SLOWMO : st.walkT;
			return (
				<RigAvatar
					key={id}
					name={a.avatar}
					pos={st.pos}
					yaw={st.yaw}
					pose={POSES[id][fr(t)]}
					anim={animAt(a.anims, t, st.walking, wt, st.run, st.walkT)}
					face={faceFor(a, st.face)}
					size={a.size}
					ground={a.ground ?? (id === 'hero' ? t >= T_UP : undefined)}
				/>
			);
		})}
	</>
);

// ---------------------------------------------------------------- lights + post
const Lights: React.FC<{t: number}> = ({t}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = React.useMemo(() => new THREE.Object3D(), []);
	let dim = 0;
	let pulse = 0;
	if (t >= DROP) {
		dim = 1;
		const b = (t - DROP) / BT;
		pulse = Math.max(0, 1 - (b - Math.floor(b)) * 2.5);
	}
	const flash = t >= DROP && t < DROP + 0.35 ? 1 - (t - DROP) / 0.35 : 0;
	const hp = heroAt(t);
	return (
		<>
			<color attach="background" args={['#cfd8e0']} />
			<primitive object={target} />
			<hemisphereLight args={['#f4f7ff', '#8a7e6a', 1.0 - dim * 0.35]} />
			<ambientLight intensity={0.35 - dim * 0.1} color="#ffffff" />
			<directionalLight position={[3, 3.6, 3]} target={target} intensity={1.6 - dim * 0.6 + flash * 3} color="#fff6e6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
			<pointLight position={[0, 3.4, 0]} intensity={4 - dim * 1.5} distance={10} decay={1.6} color="#fffaf0" />
			<pointLight position={[0, 3.2, -3]} intensity={3} distance={8} decay={1.6} color="#fffaf0" />
			{dim > 0 && <pointLight position={[hp[0] + 1.0, 2.6, hp[2] + 0.6]} intensity={3 + pulse * 9} distance={6} decay={1.5} color="#ff3c8a" />}
			{dim > 0 && <pointLight position={[hp[0] - 1.3, 2.4, hp[2] - 0.8]} intensity={2 + pulse * 6} distance={6} decay={1.5} color="#4a8cff" />}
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

// ---------------------------------------------------------------- cameras
const st = (t: number, target: V3, yaw: number, pitch: number, dist: number, o: Partial<Station> = {}): Station => ({t, target, yaw, pitch, dist, fov: 50, ...o});
const HH = (t: number, up = 0) => headOf('hero', t, up);
const shake = (t: number) => {
	if (t >= HIT && t < HIT + 0.3) return 0.05 * (1 - (t - HIT) / 0.3);
	if (t < DROP - 0.02) return 0;
	const b = (t - DROP) / BT;
	const ph = b - Math.floor(b);
	const big = t < DROP + 0.6 ? 0.09 * (1 - (t - DROP) / 0.6) : 0;
	return Math.max(big, 0.03 * Math.max(0, 1 - ph * 3.2));
};
const SH = (cam: CamFn) => (t: number): CamPose => {
	const p = cam(t);
	const s = shake(t);
	if (!s) return p;
	const ox = Math.sin(t * 97) * s;
	const oy = Math.cos(t * 83) * s;
	return {...p, pos: [p.pos[0] + ox, p.pos[1] + oy, p.pos[2]], look: [p.look[0] + ox * 0.5, p.look[1] + oy * 0.5, p.look[2]]};
};
// 1. the silent class, wide from the board side
const CAM_1 = drone([st(0, [0.4, 0.85, -0.2], PI - 0.85, 20, 3.9, {fov: 50, creep: 0.25, drift: 2.0})]);
// 2. him, bored to death (cheek on fist)
const CAM_2 = drone([st(2.7, HH(2.7, -0.3), PI + 0.55, 14, 2.6, {fov: 46, creep: 0.3, drift: -2})]);
// 3. from the other side: his head sinking, the girl next to him writing
const CAM_3 = drone([st(4.8, HH(4.8, -0.3), PI - 0.6, 12, 3.0, {fov: 48, creep: 0.3, drift: 2})]);
// 4. the teacher stops writing and turns round: "Okay, class..."
const CAM_4 = drone([st(6.7, [-0.6, 1.25, -4.15], 0.75, 2, 2.8, {fov: 50, creep: 0.3, drift: -1.5})]);
// 5. "Free period." - slow push on his face (still half asleep)
const CAM_5 = drone([st(LINE1 - 0.15, HH(LINE1, -0.2), PI + 0.3, 6, 2.7, {fov: 42}), st(HIT, HH(HIT, -0.15), PI + 0.28, 5, 2.2, {fov: 42})]);
// 6. HIT: eyes snap open (punch in)
const CAM_6 = drone([st(HIT, HH(HIT + 0.1, -0.1), PI + 0.28, 4, 2.0, {fov: 36, creep: 0.2})]);
// 7. slow-motion rise, low angle from the back of the class (his face + the class behind him)
const CAM_7 = drone([st(T_UP, [0, 0.85, STAND[2]], 0.3, -4, 2.8, {fov: 50}), st(DROP, [0, 1.25, STAND[2]], 0.34, 2, 2.6, {fov: 50})]);
// 8. DROP: shades on, low angle
const CAM_8 = drone([st(DROP, HH(DROP + 0.2, -0.45), 0.35, -2, 2.6, {fov: 50, creep: 0.3, drift: 3})]);
// 9. the aura walk, chase from the front side
const CAM_9 = chase({target: (t) => HH(t, -0.45), yaw: 0.85, pitch: 4, dist: 2.7, fov: 50});
// 10. two kids on the left staring as he passes
const CAM_10 = drone([st(B(7), [-2.4, 1.0, 0.0], 0.38, 6, 3.4, {fov: 48, creep: 0.3, drift: -2})]);
// 11. the teacher frozen
const CAM_11 = drone([st(B(9), [-0.6, 1.25, -4.15], 0.75, 2, 2.8, {fov: 50, creep: 0.3, drift: 2})]);
// 12. side tracking: slow motion profile walk, the class behind
const CAM_12 = orbit({target: (t) => HH(t, -0.45), t0: B(11), dur: B(16) - B(11), yaw0: 1.45, turns: -0.04, dir: 1, pitch: 5, dist: 2.3, fov: 50, ease: 0.2});
// 13. the door: he stops, turns round, salutes (from the class side)
const CAM_13 = drone([st(B(16), HH(B(17), -0.35), PI - 0.3, 6, 3.1, {fov: 48}), st(END, HH(END, -0.3), PI - 0.22, 5, 2.5, {fov: 48})]);

const SC = (from: number, fn: (t: number) => React.ReactNode) => (c: {f: number}) => fn(from + c.f / FPS);
const shot = (from: number, cam: CamFn, o: Partial<Shot> = {}): Shot => ({at: from, fade: 0, cam: [], pose: SH(cam), scene: SC(from, (t) => <Scene t={t} />), ...o});
const shots: Shot[] = [
	shot(0, CAM_1, {fade: 12}),
	shot(2.7, CAM_2),
	shot(4.8, CAM_3),
	shot(6.7, CAM_4),
	shot(LINE1 - 0.15, CAM_5),
	shot(HIT, CAM_6),
	shot(T_UP, CAM_7),
	shot(DROP, CAM_8, {trans: 'flash', fade: 10}),
	shot(B(2), CAM_9),
	shot(B(7), CAM_10),
	shot(B(9), CAM_11),
	shot(B(11), CAM_12),
	shot(B(16), CAM_13),
];

// ---------------------------------------------------------------- overlays: meme title + the teacher's words
const Title: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const {width, height} = useVideoConfig();
	let pulse = 0;
	if (t >= DROP) {
		const b = (t - DROP) / BT;
		pulse = Math.max(0, 1 - ((b - Math.floor(b)) * BT) / 0.2);
	}
	const style: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontSize: 0.062 * width, lineHeight: 1.15, WebkitTextStroke: `${0.012 * width}px #111`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.35)'};
	const cap: React.CSSProperties = {...style, fontSize: 0.07 * width};
	const line = t >= LINE0 && t < LINE0_END + 0.1 ? 0 : t >= LINE1 && t < HIT + 0.25 ? 1 : -1;
	const pop = line === 0 ? t - LINE0 : t - LINE1;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: height * 0.085, left: 30, right: 30, textAlign: 'center', transform: `scale(${1 + pulse * 0.06})`, ...style}}>
				<span style={{color: '#ffffff'}}>How I feel when the teacher says </span>
				<span style={{color: '#ffd21f'}}>"free period"</span>
			</div>
			{line >= 0 && (
				<div style={{position: 'absolute', top: height * 0.7, left: 40, right: 40, textAlign: 'center', transform: `scale(${pop < 0.08 ? 0.8 + pop * 2.5 : 1})`, ...cap}}>
					{line === 0 ? <span style={{color: '#fff'}}>Okay, class...</span> : <span style={{color: '#ffd21f'}}>FREE PERIOD.</span>}
				</div>
			)}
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
export const FreePeriod: React.FC = () => (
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
export const __DBG = {CLASS, headOf, shots, heroAt};
