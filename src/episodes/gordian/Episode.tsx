/**
 * "The Gordian Knot" (YouTube Short, 1080x1920). Detail standard + exact contact: hands rest ON the knot,
 * the fist closes AROUND the sword grip / the pin / the scissors, a fingertip touches the map.
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SPose, SState} from '../../engine/draw/stickman';
import {hash} from '../../engine/draw/util';
import {B, Cy, Glow, Label, LowLights, Sp, StickCrowd, V3} from '../../engine/low/Kit';
import {PB, PGround} from '../../engine/low/Space';
import {HdriEnv, PH, Preload} from '../../engine/real/assets';
import {Puppet3D, walkAlong} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/ep8/timings.json';
import {CHALK, Steam} from '../mpemba/Props';
import {Brazier, CableMess, Cloak, Gordium, KNOT_P, Knot, MapScroll, Office, PIN_P, Scroll, Shield, Sword} from './Props';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const GORDIAN_FRAMES = tl.totalFrames + 20;

// ---------------- helpers ----------------
const sec = (at: string) => tl.seconds(at);
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const K = (pos: V3, look: V3, fov = 50, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});
const faceTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const toLocal = (pos: V3, yaw: number, scale: number, w: V3): V3 => {
	const dx = w[0] - pos[0];
	const dy = w[1] - pos[1];
	const dz = w[2] - pos[2];
	return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / scale, dy / scale, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / scale];
};
const toWorld = (pos: V3, yaw: number, scale: number, l: V3): V3 => {
	const [x, y, z] = l.map((v) => v * scale) as V3;
	return [pos[0] + x * Math.cos(yaw) + z * Math.sin(yaw), pos[1] + y, pos[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
};
const HAND_R = 0.056;
const DOWN_L: V3 = [-0.25, 0.8, 0.04];
const DOWN_R: V3 = [0.25, 0.8, 0.04];
/** a hand resting ON a sphere-like object of radius r centred at c, coming from direction d (world) */
const onSurface = (c: V3, r: number, d: V3): V3 => {
	const n = norm(d);
	return [c[0] + n[0] * (r + HAND_R), c[1] + n[1] * (r + HAND_R), c[2] + n[2] * (r + HAND_R)];
};
const KNOT_SURF = 0.33;

// ---------------- cast ----------------
const ALEX: SLook = {shirt: '#efe6d0', outfit: 'tee', hair: 'mop', hairColor: '#d1a65a', hat: 'none', accent: '#d4af37'};
const SOLDIER: SLook = {shirt: '#8a1a1a', outfit: 'tee', hair: 'short', hairColor: '#2a1d14', hat: 'greek'};
const ELDER: SLook = {shirt: '#f0ead8', outfit: 'tee', hair: 'bald', hairColor: '#cfcfcf', hat: 'none', beard: true};
const STRONG: SLook[] = [
	{shirt: '#7a4a2a', outfit: 'tee', hair: 'bald', hairColor: '#222', hat: 'none', beard: true},
	{shirt: '#5a6a3a', outfit: 'tee', hair: 'short', hairColor: '#2a1d14', hat: 'none', mustache: true},
];
const SCHOLAR: SLook[] = [
	{shirt: '#4a5a8a', outfit: 'tee', hair: 'curly', hairColor: '#8a8a8a', hat: 'none', beard: true},
	{shirt: '#8a6a9a', outfit: 'tee', hair: 'bald', hairColor: '#555', hat: 'none', beard: true, glasses: false},
];
const CITIZENS: SLook[] = [
	{shirt: '#a8743a', outfit: 'tee', hair: 'curly', hairColor: '#1d1a16', hat: 'none'},
	{shirt: '#c9b48a', outfit: 'tee', hair: 'bun', hairColor: '#3a2412', hat: 'none'},
	{shirt: '#7a3a2a', outfit: 'tee', hair: 'short', hairColor: '#2a1d14', hat: 'none', beard: true},
	{shirt: '#5a7a8a', outfit: 'tee', hair: 'mop', hairColor: '#1d1a16', hat: 'none'},
];
const HISTORIANS: SLook[] = [
	{shirt: '#e6dcc8', outfit: 'tee', hair: 'bald', hairColor: '#ddd', hat: 'none', beard: true},
	{shirt: '#6a5a8a', outfit: 'tee', hair: 'curly', hairColor: '#bbb', hat: 'none', beard: true},
];
const WORKER: SLook = {shirt: '#3a6ea5', outfit: 'tee', hair: 'short', hairColor: '#1d1a16', hat: 'none', glasses: true};
const TUNICS = ['#a8743a', '#c9b48a', '#7a3a2a', '#5a7a8a', '#8a6a4a', '#e0d2b0'];

// ---------------- recurring rigs ----------------
const ALEX_AT: V3 = [0.78, 0, 1.7];
const ALEX_YAW = -Math.PI / 2; // facing the knot (-x)
/** Alexander with cloak; pose computed from world hand targets (null = down) */
const Alexander: React.FC<{c: ShotCtx; p?: V3; yaw?: number; L?: V3 | null; R?: V3 | null; state?: SState; pose?: SPose}> = ({c, p = ALEX_AT, yaw = ALEX_YAW, L, R, state, pose}) => {
	const ps: SPose = pose ?? {l3: L ? toLocal(p, yaw, 1, L) : DOWN_L, r3: R ? toLocal(p, yaw, 1, R) : DOWN_R};
	return (
		<>
			<Puppet3D look={ALEX} position={p} yaw={yaw} faceCam={0} seed={11} state={{eyes: 'dot', mouth: 'flat', brows: 0.5, ...state, pose: ps, still: true}} />
			<Cloak p={p} yaw={yaw} f={c.f} />
			{/* scabbard at the left hip */}
			<group position={toWorld(p, yaw, 1, [-0.2, 0.72, 0.02])} rotation={[0, yaw, 0.35]}>
				<Cy p={[0, 0, 0]} rt={0.03} rb={0.02} h={0.62} c="#3a2214" />
				<Cy p={[0, 0.3, 0]} rt={0.035} h={0.04} c="#c9a24a" metal={0.9} />
			</group>
		</>
	);
};
/** A soldier holding a spear upright (fist around the shaft) and a shield on the left arm. */
const Hoplite: React.FC<{p: V3; yaw?: number; seed: number; state?: SState}> = ({p, yaw = 0, seed, state}) => {
	const spear = toWorld(p, yaw, 1, [0.3, 1.0, 0.18]);
	const shield = toWorld(p, yaw, 1, [-0.3, 1.0, 0.2]);
	return (
		<>
			<Puppet3D look={SOLDIER} position={p} yaw={yaw} faceCam={0} seed={seed} state={{eyes: 'dot', mouth: 'flat', brows: 0.6, ...state, pose: {l3: toLocal(p, yaw, 1, add(shield, toWorld([0, 0, 0], yaw, 1, [0.03, 0, -0.06]))), r3: toLocal(p, yaw, 1, spear)}, still: true}} />
			<Cy p={[spear[0], 1.15, spear[2]]} rt={0.017} h={2.3} c="#6a4426" />
			<mesh position={[spear[0], 2.38, spear[2]]}>
				<coneGeometry args={[0.04, 0.22, 6]} />
				<meshStandardMaterial color="#b0843a" metalness={0.85} roughness={0.3} />
			</mesh>
			<Shield p={add(shield, toWorld([0, 0, 0], yaw, 1, [0, 0, 0.06]))} r={[0, yaw, 0]} />
		</>
	);
};
/** Many soldiers (instanced bodies) with real spears. */
const Army: React.FC<{pts: {x: number; z: number; ry?: number}[]}> = ({pts}) => (
	<>
		<StickCrowd pts={pts} cols={['#8a1a1a', '#7a1616', '#9a2020']} />
		{pts.map((q, i) => (
			<group key={i}>
				<Cy p={[q.x + Math.cos(q.ry ?? 0) * 0.27, 1.2, q.z - Math.sin(q.ry ?? 0) * 0.27]} rt={0.014} h={2.2} c="#6a4426" shadow={false} />
				<Sp p={[q.x, 1.62, q.z]} rad={0.21} sc={[1, 0.75, 1]} c="#b0843a" metal={0.8} rough={0.35} shadow={false} />
				<B p={[q.x, 1.82, q.z]} s={[0.04, 0.1, 0.32]} r={[0, q.ry ?? 0, 0]} c="#b3201a" shadow={false} />
			</group>
		))}
	</>
);
const ringPts = (n: number, r: number, c: V3, a0 = 0, a1 = Math.PI * 2) =>
	Array.from({length: n}, (_, i) => {
		const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
		const x = c[0] + Math.sin(a) * r * (0.92 + hash(i) * 0.16);
		const z = c[2] + Math.cos(a) * r * (0.92 + hash(i * 3) * 0.16);
		return {x, z, ry: Math.atan2(c[0] - x, c[2] - z)};
	});
const CROWD_BACK = ringPts(20, 3.4, KNOT_P, Math.PI * 0.55, Math.PI * 1.45);
const Crown: React.FC<{p: V3; s?: number; f: number}> = ({p, s = 1, f}) => (
	<group position={p} scale={s} rotation={[0.3, f * 0.03, 0]}>
		<mesh>
			<cylinderGeometry args={[0.2, 0.2, 0.08, 32, 1, true]} />
			<meshStandardMaterial color="#e6c25a" metalness={0.95} roughness={0.2} side={THREE.DoubleSide} />
		</mesh>
		{Array.from({length: 8}, (_, i) => {
			const a = (i / 8) * Math.PI * 2;
			return (
				<group key={i}>
					<mesh position={[Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2]}>
						<coneGeometry args={[0.035, 0.14, 4]} />
						<meshStandardMaterial color="#e6c25a" metalness={0.95} roughness={0.2} />
					</mesh>
					<Sp p={[Math.cos(a) * 0.205, 0, Math.sin(a) * 0.205]} rad={0.015} c={i % 2 ? '#c0141a' : '#1f6fe8'} e={i % 2 ? '#c0141a' : '#1f6fe8'} ei={0.5} />
				</group>
			);
		})}
		<Glow p={[0, 0, 0]} s={1.2} c="#ffd86a" o={0.5} />
	</group>
);
/** The city gate on the road into Gordium. */
const Gate: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
	<group>
		<HdriEnv time="golden" focus={[0, 0, 0]} area={14} fog={false} />
		<PGround id="brown_mud_dry" size={[160, 160]} rep={[40, 40]} />
		<PGround id="cobblestone_floor_04" p={[0, 0.006, 4]} size={[3, 24]} rep={[1, 8]} />
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<PB id="medieval_wall_01" p={[sd * 2.4, 2.6, -2]} s={[2.2, 5.2, 2.2]} rep={[1, 2]} c="#e2d2b2" />
				<PB id="medieval_wall_01" p={[sd * 8, 1.8, -2]} s={[9, 3.6, 1]} rep={[4, 1]} c="#e2d2b2" />
				{[-0.6, 0, 0.6].map((x) => (
					<B key={x} p={[sd * 2.4 + x, 5.35, -1.0]} s={[0.4, 0.4, 0.3]} c="#d8c8a8" />
				))}
			</group>
		))}
		<PB id="medieval_wall_01" p={[0, 4.3, -2]} s={[2.6, 1.8, 2.2]} rep={[1, 1]} c="#e2d2b2" />
		<Label id="gate-sign" text="ΓΟΡΔΙΟΝ" p={[0, 4.4, -0.88]} w={2} h={0.4} bg="transparent" fg="#5a3a14" size={0.8} font={'Georgia, serif'} />
		{[['island_tree_02', -6, 6, 1.8], ['searsia_burchellii', 5, 8, 1.5], ['shrub_02', -2.5, 9, 1.2], ['namaqualand_boulder_02', 4, 3, 0.6]].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i, 0]} scale={s as number} />
		))}
		<Steam p={[0, 0.1, 5]} f={f} n={10} h={0.6} s={0.8} o={0.08} spread={1.2} rate={0.5} />
		{children}
	</group>
);
/** Alexander's command tent. */
const Tent: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
	<group>
		<LowLights bg="#2a1a10" sky="#ffd9a8" ground="#4a3020" sun="#ffd0a0" sunI={1.2} sunDir={[0.3, 1, 0.4]} focus={[0, 0, 0]} area={5} hemiI={0.7} />
		<PGround id="old_planks_02" size={[10, 10]} rep={[4, 4]} c="#c9a27a" />
		<mesh position={[0, 2, 0]}>
			<cylinderGeometry args={[3.2, 3.6, 4, 12, 1, true]} />
			<meshStandardMaterial color="#d9c59a" roughness={0.95} side={THREE.DoubleSide} />
		</mesh>
		<mesh position={[0, 4.6, 0]}>
			<coneGeometry args={[3.25, 1.4, 12, 1, true]} />
			<meshStandardMaterial color="#cdb68a" roughness={0.95} side={THREE.DoubleSide} />
		</mesh>
		<Cy p={[0, 2.6, -2.9]} rt={0.06} h={5.2} c="#6a4426" />
		<PH id="round_wooden_table_01" scale={1} />
		<PH id="brass_diya_lantern" position={[0.55, 1.01, -0.35]} />
		<pointLight position={[0.55, 1.4, -0.35]} intensity={4 + Math.sin(f * 0.6) * 0.5} distance={5} color="#ffb060" />
		<Glow p={[0.55, 1.3, -0.35]} s={0.5} c="#ffb060" o={0.6} />
		<PH id="brass_goblets" position={[-0.45, 1.01, -0.4]} scale={0.8} />
		<Shield p={[-2.6, 1.0, -1.6]} r={[0, 0.9, 0]} />
		<Brazier p={[2.2, 0, -1.4]} f={f} />
		{children}
	</group>
);

// map geometry on the tent table (map lying flat, centre at (0, top, 0))
const MAP_S = 0.8;
const TABLE_TOP = 1.01;
const mapPt = (lon: number, lat: number): V3 => [(((lon - 17) / 63) * 1.6 - 0.8) * MAP_S, TABLE_TOP + 0.006, (((46 - lat) / 37) * 1.0 - 0.5) * MAP_S];

// =====================================================================
const SHOTS: Shot[] = [
	// l1 "Long ago, in a city called Gordium," - crane down into the temple courtyard
	{
		at: 'l1',
		cam: [K([3, 18, 18], [0, 2, -4], 56), K([2.2, 2.4, 7.5], [0, 2.2, -3], 54)],
		scene: (c) => (
			<Gordium f={c.f}>
				<StickCrowd pts={ringPts(10, 5, [0, 0, -1], Math.PI * 0.3, Math.PI * 1.7)} cols={TUNICS} />
				{after(c, 'l1@5') && <Label id="t-gordium" text="GORDIUM" p={[0, 7.8, -6]} w={5} h={1.1} bg="transparent" fg="#fff4d8" size={0.85} glow />}
			</Gordium>
		),
	},
	// l1@7 "there was an old ox cart tied to a post with a knot." - glide along the cart: wheel -> pole -> the knot
	{
		at: 'l1@7',
		trans: 'dissolve',
		cam: [K([2.2, 1.0, -1.8], [0.8, 0.6, -1.8], 50), K([1.9, 1.2, 0.6], [0, 1.0, 0.9], 50, 'l1@14'), K([1.1, 1.25, 2.9], [0, 1.0, 1.65], 44)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} />
			</Gordium>
		),
	},
	// l2 "The rope was thick. Its ends were hidden inside the knot." - macro orbit, then the knot turns see-through: two hidden ends glow
	{
		at: 'l2',
		trans: 'zoom',
		cam: orbitKeys(KNOT_P, 1.55, 1.2, -0.3, 0.7, sec('l2'), sec('l3'), 4, 42, 1.0),
		scene: (c) => {
			const xr = k01(c.f, c.at('l2@5'), c.at('l2@5') + 10);
			return (
				<Gordium f={c.f}>
					<Knot p={KNOT_P} o={1 - xr * 0.65} />
					{xr > 0 &&
						[[0.08, 0.05, 0.04], [-0.06, -0.06, -0.05]].map((d, i) => (
							<group key={i}>
								<Sp p={add(KNOT_P, d as V3)} rad={0.05} c="#ff3a2a" e="#ff3a2a" ei={1.5 * xr} shadow={false} />
								<Glow p={add(KNOT_P, d as V3)} s={0.3} c="#ff5a3a" o={0.8 * xr} />
							</group>
						))}
					{xr > 0.5 && <Label id="l2-ends" text="ENDS HIDDEN INSIDE" p={add(KNOT_P, [0, 0.55, 0])} w={0.9} h={0.12} bg="#111" fg="#ffd23f" size={0.7} />}
				</Gordium>
			);
		},
	},
	// l3 "Nobody could tell where it started, or where it finished."
	{
		at: 'l3',
		trans: 'dissolve',
		cam: [K([-0.6, 1.35, 2.8], [-0.12, 1.05, 1.6], 44), K([0.9, 1.3, 2.7], [-0.12, 1.05, 1.6], 44)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} />
				{after(c, 'l3@3') && <Label id="l3-s" text="START?" p={add(KNOT_P, [-0.45, 0.45, 0])} w={0.5} h={0.12} bg="#ffffff" fg="#111" size={0.7} border="#111" />}
				{after(c, 'l3@8') && <Label id="l3-e" text="END?" p={add(KNOT_P, [0.45, 0.38, 0])} w={0.4} h={0.12} bg="#ffffff" fg="#111" size={0.7} border="#111" />}
			</Gordium>
		),
	},
	// l4 "The people of the city believed a story about it:" - an elder tells the crowd, pointing at the knot
	{
		at: 'l4',
		trans: 'whip',
		cam: [K([0.9, 1.6, 4.4], [-1.0, 1.35, 2.0], 52), K([0.5, 1.55, 3.7], [-1.0, 1.4, 2.1], 48)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} />
				<Puppet3D look={ELDER} position={[-1.1, 0, 2.2]} yaw={0.9} faceCam={0} seed={30} state={{eyes: 'dot', mouth: 'open', brows: 0.5, pose: 'point', talk: true}} />
				{CITIZENS.map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-2.6 + (i % 2) * 0.7, 0, 1.2 + i * 0.55]} yaw={faceTo([-2.6 + (i % 2) * 0.7, 0, 1.2 + i * 0.55], [-1.1, 0, 2.2])} faceCam={0} seed={40 + i} state={{eyes: i % 2 ? 'wide' : 'dot', mouth: i % 2 ? 'o' : 'flat', brows: 0.2, browUp: i % 2, pose: 'down'}} />
				))}
			</Gordium>
		),
	},
	// l4@10 "whoever untied the knot would one day rule all of Asia." - the map of Asia + a crown
	{
		at: 'l4@10',
		trans: 'zoom',
		cam: [K([0, 1.6, 2.3], [0, 1.5, 0], 46), K([0, 1.5, 1.5], [0, 1.45, 0], 44)],
		scene: (c) => (
			<Tent f={c.f}>
				<MapScroll p={[0, 1.45, 0]} k={0} asia />
				{after(c, 'l4@17') && <Crown p={[0.28, 1.72, 0.15]} s={0.8 * ease(k01(c.f, c.at('l4@17'), c.at('l4@17') + 10))} f={c.f} />}
				{after(c, 'l4@17') && <Label id="l4-rule" text="RULE ALL OF ASIA" p={[0, 1.02, 0.05]} w={1.0} h={0.13} bg="#111" fg="#ffd23f" size={0.7} />}
			</Tent>
		),
	},
	// l5 "So people tried." - a queue of challengers waits at the knot
	{
		at: 'l5',
		trans: 'whip',
		cam: [K([3.2, 1.9, 5.4], [0.6, 1.2, 2.2], 52), K([2.6, 1.7, 4.4], [0.4, 1.2, 2.0], 50)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} />
				<StickCrowd pts={Array.from({length: 9}, (_, i) => ({x: 1.0 + i * 0.12, z: 2.4 + i * 0.6, ry: Math.PI + 0.2}))} cols={TUNICS} />
				<Puppet3D look={CITIZENS[0]} position={[0.75, 0, 1.6]} yaw={-Math.PI / 2} faceCam={0} seed={50} state={{eyes: 'squeeze', mouth: 'teeth', brows: -0.4, pose: {l3: toLocal([0.75, 0, 1.6], -Math.PI / 2, 1, onSurface(KNOT_P, KNOT_SURF, [1, 0.1, 0.6])), r3: toLocal([0.75, 0, 1.6], -Math.PI / 2, 1, onSurface(KNOT_P, KNOT_SURF, [1, 0.1, -0.6]))}, still: true, shake: 0.6}} />
			</Gordium>
		),
	},
	// l6 "Strong men pulled at it." - two big men grip the knot from both sides and strain
	{
		at: 'l6',
		trans: 'whip',
		shake: 0.01,
		cam: [K([-0.1, 1.5, 5.4], [-0.12, 1.1, 1.6], 52), K([-0.1, 1.35, 4.6], [-0.12, 1.1, 1.6], 50)],
		scene: (c) => {
			const tug = Math.sin(c.f * 0.5) * 0.02;
			const men: {p: V3; yaw: number; side: number}[] = [
				{p: [-1.05, 0, 1.6], yaw: Math.PI / 2, side: -1},
				{p: [0.9, 0, 1.6], yaw: -Math.PI / 2, side: 1},
			];
			return (
				<Gordium f={c.f}>
					<Knot p={add(KNOT_P, [tug, 0, 0])} />
					{men.map((m, i) => (
						<Puppet3D
							key={i}
							look={STRONG[i]}
							position={m.p}
							yaw={m.yaw}
							faceCam={0}
							scale={1.12}
							seed={60 + i}
							state={{eyes: 'squeeze', mouth: 'teeth', brows: 1, sweat: 1, still: true, shake: 0.8, pose: {l3: toLocal(m.p, m.yaw, 1.12, onSurface(add(KNOT_P, [tug, 0, 0]), KNOT_SURF, [m.side, 0.15, -0.55])), r3: toLocal(m.p, m.yaw, 1.12, onSurface(add(KNOT_P, [tug, 0, 0]), KNOT_SURF, [m.side, 0.15, 0.55]))}}}
						/>
					))}
				</Gordium>
			);
		},
	},
	// l7 "Clever men studied it for days." - a scholar with a magnifying glass, another reading notes; the sun goes down
	{
		at: 'l7',
		trans: 'dissolve',
		cam: [K([2.3, 1.7, 4.4], [0.1, 1.2, 1.7], 50), K([1.9, 1.6, 3.8], [0.1, 1.2, 1.7], 48)],
		scene: (c) => {
			const sp: V3 = [0.78, 0, 1.0];
			const sy = faceTo(sp, KNOT_P);
			const mag = onSurface(KNOT_P, 0.62, [0.75, 0.15, 0.65]);
			const grip = add(mag, [0.02, -0.17, 0.02]);
			return (
				<Gordium f={c.f} time={c.f > c.at('l7@3') ? 'sunset' : 'golden'}>
					<Knot p={KNOT_P} />
					<Puppet3D look={SCHOLAR[0]} position={sp} yaw={sy} faceCam={0} seed={70} state={{eyes: 'lidded', mouth: 'flat', brows: 0.7, browCock: 1, pose: {l3: DOWN_L, r3: toLocal(sp, sy, 1, grip)}, still: true}} />
					<PH id="magnifying_glass_01" position={add(grip, [0, -0.02, 0])} rotation={[0.3, sy + Math.PI, 0.5]} scale={1.2} />
					<Puppet3D look={SCHOLAR[1]} position={[-0.85, 0, 2.2]} faceCam={0.6} seed={71} state={{eyes: 'dot', mouth: 'flat', brows: 0.5, pose: 'hold', held: 'paper'}} />
					{after(c, 'l7@4') && <Label id="l7-days" text={'DAY  I  II  III ...'} p={[0, 2.25, 1.6]} w={1.4} h={0.2} bg="transparent" fg="#ffe6b0" size={0.8} font={CHALK} />}
				</Gordium>
			);
		},
	},
	// l7@6 "Some of them traveled a long way just to have a go." - travellers on the road into the city gate
	{
		at: 'l7@6',
		trans: 'whip',
		cam: [K([1.4, 1.5, 11], [0, 1.4, 5], 50), K([1.2, 1.6, 8.5], [0, 1.5, 2], 50)],
		scene: (c) => (
			<Gate f={c.f}>
			{[0, 1, 2].map((i) => {
				const w = walkAlong([[-0.6 + i * 0.6, 0, 7.5 + i * 1.2], [-0.4 + i * 0.5, 0, 1.5 + i * 0.6]], k01(c.f, 0, c.dur));
				const stick = toWorld(w.pos, w.yaw, 1, [0.3, 0.95, 0.15]);
				return (
					<group key={i}>
						<Puppet3D look={CITIZENS[i + 1]} position={w.pos} yaw={w.yaw} faceCam={0} seed={80 + i} state={{eyes: 'lidded', mouth: 'flat', brows: -0.2, sweat: 0.7, walk: w.walk, pose: {l3: DOWN_L, r3: toLocal(w.pos, w.yaw, 1, stick)}}} />
						<Cy p={[stick[0], 0.75, stick[2]]} rt={0.016} h={1.5} c="#6a4426" />
						<Sp p={toWorld(w.pos, w.yaw, 1, [0, 1.1, -0.28])} rad={0.18} sc={[1, 1.2, 0.7]} c="#b89a6a" rough={0.95} />
					</group>
				);
			})}
			</Gate>
		),
	},
	// l8 "Every one of them gave up." - sad challengers walk away, one sits with his head in his hands
	{
		at: 'l8',
		trans: 'dissolve',
		cam: [K([1.8, 1.3, 4.2], [0, 1.1, 1.6], 50), K([2.4, 3.2, 5.6], [0, 0.9, 1.6], 54)],
		scene: (c) => (
			<Gordium f={c.f} time="sunset">
				<Knot p={KNOT_P} />
				{[0, 1].map((i) => {
					const w = walkAlong([[0.9 - i * 1.8, 0, 2.2], [2.2 - i * 4.4, 0, 4.4]], k01(c.f, 0, c.dur));
					return <Puppet3D key={i} look={STRONG[i]} position={w.pos} yaw={w.yaw} faceCam={0} scale={1.12} seed={60 + i} state={{eyes: 'closed', mouth: 'frown', brows: -0.9, walk: w.walk, tilt: 0.15}} />;
				})}
				<PH id="folding_wooden_stool" position={[-1.2, 0, 2.8]} />
				<Puppet3D look={SCHOLAR[0]} position={[-1.2, -0.1, 2.75]} faceCam={0.5} seed={70} state={{eyes: 'closed', mouth: 'wavy', brows: -1, pose: 'head', crouch: 0.9}} />
			</Gordium>
		),
	},
	// l9 "Then, around the year 333 BC," - the army marches up the road under a huge date
	{
		at: 'l9',
		trans: 'flash',
		cam: [K([0.6, 0.6, 15], [0, 2.6, 2], 56), K([0.8, 1.2, 14], [0, 2.2, 2], 52)],
		scene: (c) => {
			const k = k01(c.f, 0, c.dur) * 2.5;
			return (
				<Gate f={c.f}>
					<Army pts={Array.from({length: 18}, (_, i) => ({x: -0.9 + (i % 3) * 0.9, z: 6.5 + Math.floor(i / 3) * 1.1 - k, ry: Math.PI}))} />
					<Label id="t-333" text="333 BC" p={[0, 5.2, 0]} w={3.2} h={0.9} bg="transparent" fg="#ffe6b0" size={0.9} glow />
				</Gate>
			);
		},
	},
	// l9@6 "a young king named Alexander came through the city." - Alexander leads the army through the gate
	{
		at: 'l9@6',
		trans: 'whip',
		cam: [K([0.9, 1.65, 1.2], [0, 1.45, 3.6], 50), K([0.7, 1.65, -2.9], [0, 1.45, -0.6], 50)],
		scene: (c) => {
			const w = walkAlong([[0, 0, 3.6], [0, 0, -0.6]], k01(c.f, 0, c.dur));
			return (
				<Gate f={c.f}>
					<Alexander c={c} p={w.pos} yaw={w.yaw} pose="down" state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, walk: w.walk}} />
					<Army pts={Array.from({length: 9}, (_, i) => ({x: -0.9 + (i % 3) * 0.9, z: w.pos[2] + 1.4 + Math.floor(i / 3) * 1.1, ry: Math.PI}))} />
					{after(c, 'l9@10') && <Label id="n-alex" text="ALEXANDER THE GREAT" p={[w.pos[0], 2.05, w.pos[2]]} w={1.3} h={0.16} bg="#111" fg="#ffd23f" size={0.7} />}
				</Gate>
			);
		},
	},
	// l10 "He was already famous for winning battles, and people gathered to watch." - crowd forms a ring, soldiers guard
	{
		at: 'l10',
		trans: 'dissolve',
		cam: [K([0, 6.5, 8], [0, 0.8, 1.2], 54), K([2.6, 2.4, 5.4], [0, 1.2, 1.6], 50)],
		scene: (c) => {
			const k = ease(k01(c.f, c.at('l10@7'), c.dur));
			const ring = ringPts(22, 3.3 + (1 - k) * 2.5, KNOT_P, Math.PI * 0.45, Math.PI * 1.55);
			return (
				<Gordium f={c.f}>
					<Knot p={KNOT_P} />
					<StickCrowd pts={ring} cols={TUNICS} />
					<Hoplite p={[-1.4, 0, 2.6]} yaw={0.4} seed={90} />
					<Hoplite p={[1.6, 0, 2.9]} yaw={-0.5} seed={91} />
					<Alexander c={c} p={[0.4, 0, 3.4]} yaw={Math.PI} pose="hips" state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6}} />
					{after(c, 'l10@3') && <Label id="l10-win" text="UNDEFEATED" p={[0.4, 2.05, 3.4]} w={0.9} h={0.14} bg="#8a1a1a" fg="#fff" size={0.7} />}
				</Gordium>
			);
		},
	},
	// l11 "Alexander looked at the knot for a while." - push in on his thinking face
	{
		at: 'l11',
		trans: 'zoom',
		cam: [K([-0.7, 1.55, 3.6], [0.5, 1.35, 1.7], 48), K([-0.35, 1.55, 3.1], [0.6, 1.42, 1.7], 42)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} />
				<StickCrowd pts={CROWD_BACK} cols={TUNICS} />
				<Alexander c={c} pose="think" state={{eyes: 'lidded', mouth: 'flat', brows: 0.8, browCock: 1}} />
			</Gordium>
		),
	},
	// l12 "He searched for the ends, just like everyone before him." - his hands move over the knot's surface
	{
		at: 'l12',
		trans: 'dissolve',
		cam: orbitKeys(add(KNOT_P, [0.4, 0.15, 0]), 1.9, 1.45, -0.95, -0.25, sec('l12'), sec('l13'), 3, 48, 1.15),
		scene: (c) => {
			const a = c.f * 0.09;
			const L = onSurface(KNOT_P, KNOT_SURF, [1, 0.3 * Math.sin(a), -0.6 + 0.3 * Math.cos(a)]);
			const R = onSurface(KNOT_P, KNOT_SURF, [1, 0.35 * Math.cos(a * 1.3), 0.6 + 0.25 * Math.sin(a)]);
			return (
				<Gordium f={c.f}>
					<Knot p={KNOT_P} />
					<StickCrowd pts={CROWD_BACK} cols={TUNICS} />
					<Alexander c={c} L={L} R={R} state={{eyes: 'dot', mouth: 'flat', brows: 0.6, look: Math.sin(a) * 0.6}} />
				</Gordium>
			);
		},
	},
	// l13 "He pulled. He turned it over. It wouldn't open. So he stopped."
	{
		at: 'l13',
		trans: 'whip',
		shake: 0.004,
		cam: [K([-0.9, 1.45, 3.4], [0.35, 1.2, 1.65], 48), K([-0.3, 1.4, 3.2], [0.35, 1.22, 1.65], 46)],
		scene: (c) => {
			const turn = ease(k01(c.f, c.at('l13@2'), c.at('l13@5'))) * 1.2;
			const stop = after(c, 'l13@9');
			const pull = !after(c, 'l13@2') ? Math.sin(c.f * 0.6) * 0.02 : 0;
			const kp = add(KNOT_P, [pull, 0, 0]);
			const L = onSurface(kp, KNOT_SURF, [1, 0.1 + Math.sin(turn) * 0.4, -0.6 * Math.cos(turn)]);
			const R = onSurface(kp, KNOT_SURF, [1, 0.1 - Math.sin(turn) * 0.4, 0.6 * Math.cos(turn)]);
			return (
				<Gordium f={c.f}>
					<group position={kp} rotation={[turn * 0.5, 0, 0]}>
						<Knot p={[0, 0, 0]} />
					</group>
					<StickCrowd pts={CROWD_BACK} cols={TUNICS} />
					{stop ? <Alexander c={c} pose="hips" state={{eyes: 'lidded', mouth: 'flat', brows: 0.9, browCock: 1}} /> : <Alexander c={c} L={L} R={R} state={{eyes: 'squeeze', mouth: 'teeth', brows: 0.9, shake: after(c, 'l13@2') ? 0 : 0.5}} />}
				</Gordium>
			);
		},
	},
	// l14 "Then he took out his sword and cut straight through it." - draw, raise, ONE slash through the knot
	{
		at: 'l14',
		trans: 'dissolve',
		cam: [K([-0.6, 1.55, 4.1], [0.3, 1.3, 1.6], 50), K([-0.8, 1.3, 3.7], [0.2, 1.15, 1.6], 48, 'l14@7'), K([-0.9, 1.15, 3.5], [0.1, 1.0, 1.6], 48)],
		scene: (c) => {
			const p = ALEX_AT;
			const y = ALEX_YAW;
			const f0 = c.at('l14@2');
			const f1 = c.at('l14@6');
			const fc = c.at('l14@7');
			// grip positions (world) + blade directions
			const hip = toWorld(p, y, 1, [-0.18, 0.82, 0.12]);
			const high = toWorld(p, y, 1, [0.25, 1.75, 0.05]);
			const low = toWorld(p, y, 1, [-0.25, 0.72, 0.45]);
			const dHip: V3 = norm(toWorld([0, 0, 0], y, 1, [0.6, -0.2, -0.3]));
			const dHigh: V3 = norm(toWorld([0, 0, 0], y, 1, [0.2, 1, -0.35]));
			const dLow: V3 = norm(toWorld([0, 0, 0], y, 1, [-0.5, -0.6, 0.6]));
			let g: V3 = hip;
			let d: V3 = dHip;
			if (c.f >= f0 && c.f < f1) {
				const k = ease(k01(c.f, f0, f1));
				g = lerp3(hip, high, k);
				d = norm(lerp3(dHip, dHigh, k));
			} else if (c.f >= f1) {
				const k = ease(k01(c.f, fc - 3, fc + 3));
				g = lerp3(high, low, k);
				d = norm(lerp3(dHigh, dLow, k));
			}
			const drawn = c.f >= f0;
			const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d));
			const cutT = c.f >= fc ? (c.f - fc) / 30 : -1;
			const flash = k01(c.f, fc - 1, fc + 1) * (1 - k01(c.f, fc + 1, fc + 8));
			return (
				<Gordium f={c.f}>
					<Knot p={KNOT_P} cutT={cutT * 0.35} />
					<StickCrowd pts={CROWD_BACK} cols={TUNICS} />
					<Alexander c={c} L={null} R={drawn ? g : null} state={{eyes: c.f >= f1 ? 'squeeze' : 'lidded', mouth: c.f >= fc ? 'shout' : 'smirk', brows: 1}} />
					{drawn && <Sword p={g} q={q} glint={after(c, 'l14@5') && c.f < fc ? 1 : 0} />}
					{flash > 0 && (
						<group>
							<Glow p={KNOT_P} s={2.2} c="#ffffff" o={flash} />
							{Array.from({length: 14}, (_, i) => (
								<Sp key={i} p={add(KNOT_P, [(hash(i) - 0.5) * 0.6 * (c.f - fc + 2) * 0.2, (hash(i * 3) - 0.3) * 0.5 * (c.f - fc + 2) * 0.2, (hash(i * 7) - 0.5) * 0.6 * (c.f - fc + 2) * 0.2])} rad={0.012} c="#fff2a8" e="#ffd86a" ei={2} shadow={false} />
							))}
						</group>
					)}
				</Gordium>
			);
		},
	},
	// l15 "The knot fell apart." - slow motion: the loops fall to the ground; the crowd gasps
	{
		at: 'l15',
		trans: 'dissolve',
		fade: 0,
		cam: [K([-1.1, 0.55, 3.6], [0.1, 0.6, 1.6], 52), K([0.4, 0.6, 3.7], [0.1, 0.6, 1.6], 52)],
		scene: (c) => (
			<Gordium f={c.f}>
				<Knot p={KNOT_P} cutT={0.25 + (c.f / 30) * 0.55} />
				<StickCrowd pts={CROWD_BACK} cols={TUNICS} bounce={0.12} />
				<Alexander c={c} pose="down" state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6}} />
				<Sword p={toWorld(ALEX_AT, ALEX_YAW, 1, DOWN_R)} q={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...norm(toWorld([0, 0, 0], ALEX_YAW, 1, [0.1, -1, 0.25]))))} />
			</Gordium>
		),
	},
	// l16 "And Alexander went on to build one of the biggest empires the world had ever seen." - the red empire spreads across the map
	{
		at: 'l16',
		trans: 'flash',
		cam: [K([0.1, 2.25, 1.5], [0, 1.05, -0.2], 52), K([0.0, 2.0, 1.15], [0, 1.1, -0.3], 50)],
		scene: (c) => {
			const k = ease(k01(c.f, c.at('l16@4'), c.at('l16@12')));
			const lon = 20 + k * 56;
			const touch = add(mapPt(lon, 36), [0, HAND_R, 0]);
			const ap: V3 = [Math.max(-0.35, Math.min(0.45, touch[0] + 0.2)), 0, -0.85];
			return (
				<Tent f={c.f}>
					<MapScroll p={[0, TABLE_TOP + 0.006, 0]} r={[-Math.PI / 2, 0, 0]} s={MAP_S} k={k} asia={false} />
					<Alexander c={c} p={ap} yaw={0} L={null} R={touch} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6}} />
					{after(c, 'l16@9') && <Label id="l16-emp" text="ALEXANDER'S EMPIRE" p={[0, 1.12, 0.45]} r={[-0.9, 0, 0]} w={1.1} h={0.14} bg="#8a1a1a" fg="#fff" size={0.7} />}
				</Tent>
			);
		},
	},
	// l17 "Now, even the old writers don't agree on what really happened." - two ancient historians argue over scrolls
	{
		at: 'l17',
		trans: 'whip',
		cam: [K([0, 1.6, 2.4], [0, 1.25, 0], 50), K([0.3, 1.55, 1.8], [0, 1.3, -0.1], 46)],
		scene: (c) => (
			<Tent f={c.f}>
				<Scroll p={[-0.3, TABLE_TOP + 0.003, 0.1]} r={[0, 0.2, 0]} name="ARRIAN" id="a" />
				<Scroll p={[0.32, TABLE_TOP + 0.003, 0.15]} r={[0, -0.3, 0]} name="PLUTARCH" id="p" />
				<Cy p={[0.05, TABLE_TOP + 0.03, -0.25]} rt={0.03} h={0.06} c="#111" />
				<mesh position={[0.07, TABLE_TOP + 0.14, -0.25]} rotation={[0, 0, 0.35]}>
					<coneGeometry args={[0.02, 0.22, 6]} />
					<meshStandardMaterial color="#f4f4f0" roughness={0.9} />
				</mesh>
				<Puppet3D look={HISTORIANS[0]} position={[-0.55, 0, -0.85]} faceCam={0.5} seed={100} state={{eyes: 'dot', mouth: 'shout', brows: 1, act: 'explain', talk: true}} />
				<Puppet3D look={HISTORIANS[1]} position={[0.6, 0, -0.85]} faceCam={0.5} seed={101} state={{eyes: 'lidded', mouth: 'open', brows: 0.8, browCock: 1, act: 'ask', talk: true}} />
			</Tent>
		),
	},
	// l18 "Some say he cut it with his sword." - version 1 replay
	{
		at: 'l18',
		trans: 'flash',
		cam: [K([-0.6, 1.5, 4.0], [0.3, 1.25, 1.6], 50), K([-0.85, 1.3, 3.6], [0.2, 1.1, 1.6], 48)],
		scene: (c) => {
			const k = ease(k01(c.f, c.at('l18@3') - 4, c.at('l18@3') + 2));
			const g = lerp3(toWorld(ALEX_AT, ALEX_YAW, 1, [0.25, 1.75, 0.05]), toWorld(ALEX_AT, ALEX_YAW, 1, [-0.25, 0.72, 0.45]), k);
			const d = norm(lerp3(norm(toWorld([0, 0, 0], ALEX_YAW, 1, [0.2, 1, -0.35])), norm(toWorld([0, 0, 0], ALEX_YAW, 1, [-0.5, -0.6, 0.6])), k));
			const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d));
			const fc = c.at('l18@3');
			return (
				<Gordium f={c.f} time="sunset">
					<Knot p={KNOT_P} cutT={c.f >= fc ? ((c.f - fc) / 30) * 0.5 : -1} />
					<Alexander c={c} L={null} R={g} state={{eyes: 'squeeze', mouth: 'shout', brows: 1}} />
					<Sword p={g} q={q} />
					<Label id="v1" text="VERSION 1: THE SWORD" p={[0.3, 2.2, 1.6]} w={1.4} h={0.18} bg="#111" fg="#ffd23f" size={0.7} />
				</Gordium>
			);
		},
	},
	// l19 "Others say he pulled out a small pin that held it together." - version 2: the pin comes out, the knot slips off
	{
		at: 'l19',
		trans: 'whip',
		cam: [K([1.0, 1.55, 3.4], [0.2, 1.1, 1.15], 50), K([0.8, 1.4, 2.9], [0.2, 1.1, 1.2], 46)],
		scene: (c) => {
			const out = ease(k01(c.f, c.at('l19@3'), c.at('l19@8')));
			const loose = ease(k01(c.f, c.at('l19@8'), c.dur));
			const ap: V3 = [0.55, 0, 1.0];
			const ay = -Math.PI / 2 + 0.25;
			const pinTop: V3 = [PIN_P[0], PIN_P[1] + 0.17 + out * 0.45 + HAND_R * 0.6, PIN_P[2]];
			const pole: V3 = [0.06 + HAND_R, 0.96, 0.75];
			return (
				<Gordium f={c.f} time="sunset">
					<Knot p={KNOT_P} loose={loose} />
					<Alexander c={c} p={ap} yaw={ay} L={pole} R={pinTop} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.7, browCock: 1}} />
					<Label id="v2" text="VERSION 2: THE PIN" p={[0.2, 2.1, 1.2]} w={1.2} h={0.18} bg="#111" fg="#ffd23f" size={0.7} />
					{after(c, 'l19@6') && <Glow p={[PIN_P[0], PIN_P[1] + 0.17 + out * 0.45, PIN_P[2]]} s={0.35} c="#ffd86a" o={0.7} />}
				</Gordium>
			);
		},
	},
	// l20 "Nobody knows for sure. But the story stuck." - the two scrolls side by side, then crane up over Gordium at sunset
	{
		at: 'l20',
		trans: 'dissolve',
		cam: [K([0, 1.55, 1.0], [0, 1.05, 0.1], 46), K([0, 2.6, 2.0], [0, 1.4, -0.4], 52, 'l20@4'), K([0, 3.6, 2.6], [0, 2.0, -1.5], 56)],
		scene: (c) => (
			<Tent f={c.f}>
				<Scroll p={[-0.3, TABLE_TOP + 0.003, 0.1]} r={[0, 0.2, 0]} name="ARRIAN" id="a" />
				<Scroll p={[0.32, TABLE_TOP + 0.003, 0.15]} r={[0, -0.3, 0]} name="PLUTARCH" id="p" />
				<Label id="l20-q" text="?" p={[0, 1.55, 0]} w={0.5} h={0.5} bg="transparent" fg="#ffd23f" size={0.95} glow />
				{after(c, 'l20@4') && <MapScroll p={[0, 2.1, -1.2]} s={1.2} k={1} asia={false} />}
			</Tent>
		),
	},
	// l21 "Today, when someone solves a hard problem in a bold, simple way," - a tangled mess of cables... snip!
	{
		at: 'l21',
		trans: 'zoom',
		cam: [K([0.5, 1.6, 0.8], [-0.3, 1.1, -2.0], 50), K([0.15, 1.45, 0.2], [-0.3, 1.1, -2.0], 46)],
		scene: (c) => {
			const wp: V3 = [-0.3, 0, -2.45];
			const mess: V3 = [-0.3, 0.92, -1.85];
			const fcut = c.at('l21@9');
			const snip = c.f >= fcut - 8;
			const cutT = c.f >= fcut ? (c.f - fcut) / 30 : -1;
			const L = onSurface(mess, 0.11, [-1, 0.2, -0.4]);
			const scis: V3 = snip ? lerp3(add(mess, [0.3, 0.1, -0.25]), add(mess, [0.05, 0.02, -0.06]), ease(k01(c.f, fcut - 8, fcut))) : onSurface(mess, 0.11, [1, 0.2, -0.4]);
			const blade = 0.35 * (1 - k01(c.f, fcut - 2, fcut + 1));
			return (
				<Office f={c.f}>
					<LowLights bg="#dfe8f0" sky="#ffffff" ground="#8a8a8a" sun="#ffffff" sunI={1.8} sunDir={[0.6, 1, 0.8]} focus={[0, 0, -1]} area={6} hemiI={1.2} />
					<CableMess p={mess} cutT={cutT} />
					<Puppet3D look={WORKER} position={wp} yaw={0} faceCam={0} seed={110} state={{eyes: snip ? 'lidded' : 'squeeze', mouth: snip ? 'smirk' : 'teeth', brows: snip ? 0.7 : -0.6, sweat: snip ? 0 : 1, still: true, pose: {l3: toLocal(wp, 0, 1, cutT >= 0 ? add(L, [0, -0.1, -0.1]) : L), r3: toLocal(wp, 0, 1, scis)}}} />
					{snip && (
						<group position={add(scis, [0, 0.01, 0.02])} rotation={[0, -Math.PI * 0.25, 0]}>
							{[-1, 1].map((sd) => (
								<group key={sd} rotation={[0, sd * blade, 0]}>
									<B p={[0, 0, -0.09]} s={[0.012, 0.004, 0.16]} c="#c9ced6" metal={0.9} rough={0.2} />
									<mesh position={[sd * 0.025, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
										<torusGeometry args={[0.022, 0.006, 6, 16]} />
										<meshStandardMaterial color="#d6261c" roughness={0.4} />
									</mesh>
								</group>
							))}
						</group>
					)}
				</Office>
			);
		},
	},
	// l21@12 "people call it cutting the Gordian knot." - written large on the whiteboard
	{
		at: 'l21@12',
		trans: 'whip',
		cam: [K([0.2, 1.9, 1.0], [0.2, 1.9, -2.9], 50), K([0.2, 1.9, 0.5], [0.2, 1.9, -2.9], 48)],
		scene: (c) => {
			const k = ease(k01(c.f, 0, c.at('l21@18') + 4));
			const x0 = -0.78;
			const x1 = 0.78;
			const edge = x0 + (x1 - x0) * k;
			return (
				<Office
					f={c.f}
					board={
						<>
							<Label id="wb-cut" text={'CUTTING THE\nGORDIAN KNOT'} p={[0, 0.05, 0.01]} w={1.6} h={0.62} bg="transparent" fg="#1f4fa8" size={0.85} font={CHALK} />
							{k < 1 && <B p={[(edge + x1 + 0.2) / 2, 0.05, 0.02]} s={[Math.max(0.001, x1 + 0.2 - edge), 0.9, 0.004]} c="#fbfbfb" rough={0.2} shadow={false} />}
							<Cy p={[edge, -0.05, 0.05]} r={[0, 0, 0.6]} rt={0.012} h={0.14} c="#1f4fa8" />
						</>
					}
				>
					<LowLights bg="#dfe8f0" sky="#ffffff" ground="#8a8a8a" sun="#ffffff" sunI={1.8} sunDir={[0.6, 1, 0.8]} focus={[0, 0, -1]} area={6} hemiI={1.2} />
				</Office>
			);
		},
	},
	// l22 "The point is a simple one." - a tangled scribble, crossed out by one straight line
	{
		at: 'l22',
		trans: 'dissolve',
		cam: [K([0.2, 1.9, 0.4], [0.2, 1.9, -2.9], 48), K([0.2, 1.9, 0.0], [0.2, 1.9, -2.9], 46)],
		scene: (c) => {
			const k = ease(k01(c.f, 4, c.dur - 4));
			const pts: V3[] = Array.from({length: 40}, (_, i) => [Math.sin(i * 1.7) * 0.35 + Math.sin(i * 0.4) * 0.2, Math.cos(i * 2.3) * 0.25, 0.012]);
			return (
				<Office
					f={c.f}
					board={
						<>
							<mesh position={[-0.6, 0.1, 0]}>
								<tubeGeometry args={[new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 300, 0.008, 6, false]} />
								<meshBasicMaterial color="#c0281a" />
							</mesh>
							<B p={[0.25 - (1 - k) * 0.45, 0.1, 0.015]} s={[0.9 * k + 0.001, 0.025, 0.004]} c="#1f4fa8" shadow={false} />
							{k > 0.95 && <Label id="wb-simple" text="SIMPLE" p={[0.25, -0.15, 0.015]} w={0.7} h={0.18} bg="transparent" fg="#1f4fa8" size={0.85} font={CHALK} />}
						</>
					}
				>
					<LowLights bg="#dfe8f0" sky="#ffffff" ground="#8a8a8a" sun="#ffffff" sunI={1.8} sunDir={[0.6, 1, 0.8]} focus={[0, 0, -1]} area={6} hemiI={1.2} />
				</Office>
			);
		},
	},
	// l23 "Sometimes a problem feels impossible because you're following rules that nobody ever wrote down." - stuck inside a chalk circle
	{
		at: 'l23',
		trans: 'whip',
		cam: [K([1.6, 4.2, 4.2], [1.6, 0.4, 0.8], 52), K([1.6, 2.2, 3.6], [1.6, 1.0, 0.8], 50)],
		scene: (c) => {
			const a = c.f * 0.045;
			const pos: V3 = [1.6 + Math.sin(a) * 0.55, 0, 0.8 + Math.cos(a) * 0.55];
			const ghost = after(c, 'l23@10') ? 0.35 : 0.9;
			return (
				<Office f={c.f}>
					<LowLights bg="#dfe8f0" sky="#ffffff" ground="#8a8a8a" sun="#ffffff" sunI={1.8} sunDir={[0.6, 1, 0.8]} focus={[1.6, 0, 0.8]} area={6} hemiI={1.2} />
					<mesh position={[1.6, 0.012, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
						<ringGeometry args={[0.92, 0.97, 64]} />
						<meshBasicMaterial color="#ffffff" />
					</mesh>
					<Puppet3D look={WORKER} position={pos} yaw={a + Math.PI / 2} faceCam={0} seed={110} state={{eyes: 'dot', mouth: 'wavy', brows: -0.6, walk: c.f * 0.25, pose: 'think'}} />
					{["DON'T CUT IT", 'FIND THE ENDS', 'UNTIE ONLY'].map((t, i) => (
						<group key={t} position={[1.6 + Math.cos(i * 2.1) * 1.3, 1.7 + i * 0.22, 0.8 + Math.sin(i * 2.1) * 0.6]}>
							<Label id={`rule-${i}`} text={t} w={1.0} h={0.16} bg="transparent" fg={`rgba(40,40,40,${ghost})`} size={0.75} font={CHALK} />
						</group>
					))}
					{after(c, 'l23@10') && <Label id="l23-who" text="WHO WROTE THESE?" p={[1.6, 2.45, 0.8]} w={1.3} h={0.18} bg="#111" fg="#ffd23f" size={0.7} />}
				</Office>
			);
		},
	},
	// l24 "Ask yourself whether you've been playing by them." - he steps OUT over the line
	{
		at: 'l24',
		trans: 'dissolve',
		cam: [K([1.6, 1.7, 3.6], [1.6, 1.2, 0.8], 50), K([1.6, 1.6, 2.9], [1.6, 1.35, 1.2], 46)],
		scene: (c) => {
			const w = walkAlong([[1.6, 0, 0.6], [1.6, 0, 2.1]], ease(k01(c.f, 6, 40)));
			const out = w.pos[2] > 1.78;
			return (
				<Office f={c.f}>
					<LowLights bg="#dfe8f0" sky="#ffffff" ground="#8a8a8a" sun="#ffffff" sunI={1.8} sunDir={[0.6, 1, 0.8]} focus={[1.6, 0, 0.8]} area={6} hemiI={1.2} />
					<mesh position={[1.6, 0.012, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
						<ringGeometry args={[0.92, 0.97, 64]} />
						<meshBasicMaterial color="#ffffff" />
					</mesh>
					<Puppet3D look={WORKER} position={w.pos} yaw={0} faceCam={0} seed={110} state={out ? {eyes: 'happy', mouth: 'grin', brows: 0.3, pose: 'fist'} : {eyes: 'dot', mouth: 'flat', brows: 0.5, walk: w.walk}} />
					{out && <Glow p={[1.6, 1.4, 2.1]} s={2} c="#ffd86a" o={0.3} />}
				</Office>
			);
		},
	},
];
void useMemo;
void Brazier;
void swap;
void sec;
void PB;

export const GordianKnot: React.FC = () => (
	<EpisodeFrame>
		<Preload
			hdri={['golden', 'sunset']}
			pbr={[
				['brown_mud_dry', [40, 40]],
				['cobblestone_floor_04', [6, 6]],
				['cobblestone_floor_04', [1, 8]],
				['medieval_wall_01', [4, 2]],
				['medieval_wall_01', [5, 1]],
				['medieval_wall_01', [1, 2]],
				['medieval_wall_01', [4, 1]],
				['medieval_wall_01', [1, 1]],
				['old_planks_02', [1, 2]],
				['old_planks_02', [2, 1]],
				['old_planks_02', [4, 4]],
				['laminate_floor_02', [5, 4]],
				['painted_plaster_wall', [5, 2]],
				['painted_plaster_wall', [4, 2]],
			]}
			models={[
				'horse_statue_01', 'marble_bust_01', 'antique_ceramic_vase_01', 'ceramic_vase_02', 'ceramic_vase_03', 'brass_goblets', 'bull_head', 'lion_head', 'brass_diya_lantern',
				'folding_wooden_stool', 'round_wooden_table_01', 'brass_pot_02', 'island_tree_01', 'island_tree_02', 'searsia_burchellii', 'shrub_02', 'namaqualand_boulder_02', 'namaqualand_boulder_05',
				'magnifying_glass_01', 'metal_office_desk', 'classic_laptop', 'desk_lamp_arm_01', 'office_notepads', 'stationery_supplies', 'potted_plant_02', 'modern_arm_chair_01',
			]}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={84} stroke={15} top="70%" highlight />
		<Audio src={staticFile('ep8/voice.wav')} />
	</EpisodeFrame>
);
