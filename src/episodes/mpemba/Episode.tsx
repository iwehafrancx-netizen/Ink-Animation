/**
 * "The Mpemba Effect" (YouTube Short, 1080x1920). User voiceover, tightened.
 * Detail pass: real models everywhere, frost crystals, steam, dust in sunbeams, Swahili labels, chalk writing.
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SPose, SState} from '../../engine/draw/stickman';
import {hash} from '../../engine/draw/util';
import {B, Cy, Glow, Label, LowLights, Sp, StickCrowd, V3} from '../../engine/low/Kit';
import {PB, PGround} from '../../engine/low/Space';
import {ChartLine} from '../../engine/low/Tech';
import {HdriEnv, PH, Preload} from '../../engine/real/assets';
import {Puppet3D, walkAlong} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/ep7/timings.json';
import {Beaker, Bowl, CHALK, Cup, FRIDGE_P, Fridge, FZ_SLOTS, Kitchen, Lab, LAB_BENCH, Paper, SKY_JPG, Specks, Steam, TABLE_H, WallClock, WorkTable, boxPts, spoonTip, spoonTop} from './Props';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const MPEMBA_FRAMES = tl.totalFrames + 20;

// ---------------- helpers ----------------
const sec = (at: string) => tl.seconds(at);
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const K = (pos: V3, look: V3, fov = 50, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});
const faceTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** world position of a puppet's hand target (pose-local point), body yaw = yaw, faceCam = 0 */
const hand = (pos: V3, yaw: number, scale: number, local: V3): V3 => {
	const [x, y, z] = local.map((v) => v * scale) as V3;
	return [pos[0] + x * Math.cos(yaw) + z * Math.sin(yaw), pos[1] + y, pos[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
};
/** world point -> puppet-local hand target (inverse of hand()) */
const toLocal = (pos: V3, yaw: number, scale: number, w: V3): V3 => {
	const dx = w[0] - pos[0];
	const dy = w[1] - pos[1];
	const dz = w[2] - pos[2];
	return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / scale, dy / scale, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / scale];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const HAND_R = 0.056;
const CUP_R = 0.062; // aluminium cup radius at mid height
/** Both hands grip the OUTSIDE of the cup (surfaces touching, never inside). base = world bottom-centre of the cup. */
const grip = (pos: V3, yaw: number, scale: number, base: V3, crouch = 0): SPose => {
	const off = CUP_R + HAND_R * scale;
	const sx = Math.cos(yaw);
	const sz = -Math.sin(yaw);
	const mid: V3 = [base[0], base[1] + 0.045, base[2]];
	const L = toLocal(pos, yaw, scale, [mid[0] - sx * off, mid[1], mid[2] - sz * off]);
	const R = toLocal(pos, yaw, scale, [mid[0] + sx * off, mid[1], mid[2] + sz * off]);
	L[1] += crouch * 0.34;
	R[1] += crouch * 0.34;
	return {l3: L, r3: R};
};
/** cup held in front of the chest */
const chestCup = (pos: V3, yaw: number, scale: number, up = 0.98, fwd = 0.36): V3 => {
	const h = hand(pos, yaw, scale, [0, up, fwd]);
	return [h[0], h[1] - 0.045, h[2]];
};

// ---------------- cast ----------------
const KID = 0.85;
const ERASTO: SLook = {shirt: '#f4f4ee', outfit: 'tee', hair: 'short', hairColor: '#141414', hat: 'none', accent: '#2a4f8a', logo: 'MSS'};
const ERASTO_OLD: SLook = {...ERASTO, shirt: '#e8e2d0', logo: undefined};
const KIDS: SLook[] = [
	{shirt: '#f4f4ee', outfit: 'tee', hair: 'bun', hairColor: '#1a1a1a', hat: 'none', accent: '#2a4f8a', logo: 'MSS'},
	{shirt: '#c9b48a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'none'},
	{shirt: '#f4f4ee', outfit: 'tee', hair: 'curly', hairColor: '#1a1a1a', hat: 'none', accent: '#2a4f8a', logo: 'MSS'},
	{shirt: '#3a6ea5', outfit: 'tee', hair: 'bun', hairColor: '#2a1d14', hat: 'none'},
	{shirt: '#c9b48a', outfit: 'tee', hair: 'mop', hairColor: '#1a1a1a', hat: 'none'},
];
const TEACHER: SLook = {shirt: '#5a4a3a', outfit: 'vest', hair: 'short', hairColor: '#2a2a2a', hat: 'none', glasses: true, mustache: true};
const OSBORNE: SLook = {shirt: '#f6f6f2', outfit: 'tee', hair: 'short', hairColor: '#b89a5a', hat: 'none', glasses: true, mustache: true, accent: '#2a4f8a', logo: 'LAB'};
const SCI: SLook[] = [
	{shirt: '#f6f6f2', outfit: 'tee', hair: 'curly', hairColor: '#5a3a22', hat: 'none', glasses: true},
	{shirt: '#f6f6f2', outfit: 'tee', hair: 'bun', hairColor: '#c9a15a', hat: 'none'},
	{shirt: '#f6f6f2', outfit: 'tee', hair: 'bald', hairColor: '#333', hat: 'none', beard: true, glasses: true},
];

// ---------------- kitchen layout ----------------
const TA: V3 = [-0.3, 0, -1.2]; // table A (Erasto's)
const TB: V3 = [-0.3, 0, 1.2];
const E_AT: V3 = [-0.3, 0, -1.95];
const KID_A_POS: V3[] = [E_AT, [-1.25, 0, -1.95], [0.65, 0, -1.95]];
const BOWL_X = [0, -0.95, 0.95];
const BOWL_Z = -0.42;
const bowlW = (i: number): V3 => [TA[0] + BOWL_X[i], TABLE_H, TA[2] + BOWL_Z];
const STIR_PH = [0, 2.1, 4.2];
const stirA = (i: number, f: number) => f * 0.11 + STIR_PH[i];
/** right fist around the spoon handle, left hand resting on the bowl rim */
const stirPose = (i: number, f: number): SPose => {
	const b = bowlW(i);
	const a = stirA(i, f);
	const t = spoonTip(a);
	const u = spoonTop(a);
	const R: V3 = [b[0] + t[0] + (u[0] - t[0]) * 0.82, b[1] + t[1] + (u[1] - t[1]) * 0.82, b[2] + t[2] + (u[2] - t[2]) * 0.82];
	const L: V3 = [b[0] - 0.205, b[1] + 0.15, b[2] + 0.02];
	return {l3: toLocal(KID_A_POS[i], 0, KID, L), r3: toLocal(KID_A_POS[i], 0, KID, R)};
};
const CUP_ON_TABLE: V3 = [TA[0] + 0.3, TABLE_H, TA[2] + BOWL_Z];
const NAMES = ['AMINA', 'JUMA', 'NEEMA', 'BAKARI', 'ZUBERI', 'MOSI', 'IMANI', 'HALIMA', '', 'TUMAINI', 'ASHA', 'KITO'];
const ERASTO_SLOT = 8;
const slotW = (i: number): V3 => add(FRIDGE_P, FZ_SLOTS[i]);

/** Table A with all its detail (bowls, cups, fruit, jug, recipe card). */
const TableA: React.FC<{f: number; stirF?: number; cupHere?: boolean}> = ({f, stirF, cupHere = true}) => (
	<WorkTable p={TA}>
		{[0, 1, 2].map((i) => (
			<Bowl key={i} p={[BOWL_X[i], 0, BOWL_Z]} f={f + i * 30} a={stirA(i, stirF ?? f)} hot={i === 0} />
		))}
		{cupHere && <Cup p={[0.3, 0, BOWL_Z]} f={f} hot name="ERASTO" id="ta" />}
		<Cup p={[-0.62, 0, 0.0]} f={f} name="AMINA" id="ta" />
		<Cup p={[0.66, 0, 0.05]} f={f} name="JUMA" id="ta" />
		<PH id="metal_jug" position={[0.45, 0, 0.25]} />
		<PH id="carved_wooden_plate" position={[-0.35, 0, 0.25]} />
		<PH id="lemon" position={[-0.38, 0.05, 0.25]} />
		<PH id="lemon" position={[-0.31, 0.05, 0.28]} rotation={[0, 1, 0.3]} />
		<PH id="food_apple_01" position={[-0.32, 0.02, 0.2]} />
		<PH id="bananas" position={[-1.0, 0.04, 0.25]} rotation={[0, 0.4, 0]} />
		<B p={[0.95, 0.002, 0.24]} r={[0, -0.2, 0]} s={[0.2, 0.004, 0.14]} c="#f6efd8" shadow={false} />
		<Label id="recipe-card" text={'ICE CREAM\nmilk · sugar · cocoa'} p={[0.95, 0.006, 0.24]} r={[-Math.PI / 2, 0, 0.2]} w={0.19} h={0.12} bg="transparent" fg="#3a2a1a" size={0.4} font={CHALK} />
	</WorkTable>
);
const TableB: React.FC<{f: number}> = ({f}) => (
	<WorkTable p={TB}>
		<Bowl p={[-0.6, 0, -0.2]} f={f + 90} />
		<Bowl p={[0.6, 0, -0.2]} f={f + 120} />
		<PH id="brass_pan_01" position={[0.1, 0, 0.1]} rotation={[0, 1.2, 0]} />
		<PH id="ceramic_pot" position={[1.0, 0, 0.15]} scale={0.6} />
		<Cup p={[-0.2, 0, 0.1]} f={f} name="NEEMA" id="tb" />
	</WorkTable>
);
/** The three kids at table A, each stirring their own bowl (hands on spoon + rim). */
const KidsA: React.FC<{f: number; erasto?: SState; erastoPose?: SPose; erastoFrom?: SPose; erastoT?: number}> = ({f, erasto, erastoPose, erastoFrom, erastoT}) => (
	<>
		<Puppet3D look={ERASTO} position={E_AT} scale={KID} faceCam={0} seed={1} state={{eyes: 'dot', mouth: 'smile', brows: 0.2, ...erasto, pose: erastoPose ?? stirPose(0, f), poseFrom: erastoFrom, poseT: erastoT, still: true}} />
		<Puppet3D look={KIDS[0]} position={KID_A_POS[1]} scale={KID} faceCam={0} seed={2} state={{eyes: 'dot', mouth: 'open', pose: stirPose(1, f), talk: true, still: true}} />
		<Puppet3D look={KIDS[1]} position={KID_A_POS[2]} scale={KID} faceCam={0} seed={3} state={{eyes: 'happy', mouth: 'smile', pose: stirPose(2, f), still: true}} />
	</>
);
const KidsB: React.FC<{state?: SState}> = ({state}) => (
	<>
		<Puppet3D look={KIDS[2]} position={[-0.9, 0, 0.45]} scale={KID} faceCam={0.3} seed={4} state={state ?? {eyes: 'dot', mouth: 'smile', pose: 'type'}} />
		<Puppet3D look={KIDS[3]} position={[0.3, 0, 0.45]} scale={KID} faceCam={0.3} seed={5} state={state ?? {eyes: 'happy', mouth: 'open', pose: 'type', talk: true}} />
		<Puppet3D look={KIDS[4]} position={[1.3, 0, 0.45]} scale={KID} faceCam={0.3} seed={6} state={state ?? {eyes: 'dot', mouth: 'flat', act: 'think'}} />
	</>
);
/** Freezer filled with everyone's cups. erastoFrozen: 0..1 */
const FreezerFull: React.FC<{f: number; open: number; erasto?: 'none' | 'hot' | 'frozen'; erastoCup?: V3; frozenK?: number; empty?: number[]}> = ({f, open, erasto = 'none', erastoCup, frozenK = 1, empty = []}) => (
	<Fridge open={open} f={f}>
		{FZ_SLOTS.map((s, i) => {
			if (i === ERASTO_SLOT || empty.includes(i)) return null;
			return <Cup key={i} p={s} f={f + i * 7} name={NAMES[i]} id="fz" />;
		})}
		{erasto !== 'none' && <Cup p={erastoCup ? [erastoCup[0] - FRIDGE_P[0], erastoCup[1] - FRIDGE_P[1], erastoCup[2] - FRIDGE_P[2]] : FZ_SLOTS[ERASTO_SLOT]} f={f} hot={erasto === 'hot'} frozen={erasto === 'frozen' ? frozenK : 0} name="ERASTO" id="fz" />}
	</Fridge>
);
const KITCHEN_LIGHT = <LowLights bg="#cfe6ff" sky="#fff6e6" ground="#9a7a62" sun="#fff0d2" sunI={2.6} sunDir={[1, 0.85, 0.3]} focus={[0, 0, -1]} area={9} hemiI={1.15} />;
const GOLD_LIGHT = <LowLights bg="#ffcf9a" sky="#ffe2c0" ground="#8a5a42" sun="#ffb070" sunI={2.8} sunDir={[1, 0.45, 0.15]} focus={[2, 0, -1]} area={9} hemiI={0.9} />;
const BOARD_RECIPE = ['ICE CREAM  (Form 3)', '1. Boil milk + sugar', '2. LET IT COOL DOWN!', '3. Then put in freezer'];

// ---------------- outside: the school ----------------
const SchoolYard: React.FC<{f: number; time?: 'day' | 'golden' | 'sunset'; children?: React.ReactNode}> = ({f, time = 'day', children}) => (
	<group>
		<HdriEnv time={time} focus={[0, 0, -2]} area={18} fog={false} />
		<PGround id="brown_mud_dry" size={[160, 160]} rep={[40, 40]} />
		{/* building: blue dado, cream plaster, clay tile roof, veranda */}
		<group position={[0, 0, -6]}>
			<PB id="blue_plaster_weathered" p={[0, 0.6, 3.5]} s={[14, 1.2, 0.2]} rep={[7, 1]} />
			<PB id="painted_plaster_wall" p={[0, 2.1, 3.5]} s={[14, 1.8, 0.2]} rep={[7, 1]} c="#f3e7cc" />
			<B p={[0, 1.5, 0]} s={[14, 3, 7]} c="#efe3c6" />
			{[-1, 1].map((sd) => (
				<mesh key={sd} position={[0, 3.6, sd * 2.1 + 0.9 * sd]} rotation={[sd * 0.42, 0, 0]} castShadow receiveShadow>
					<boxGeometry args={[15, 0.12, 4.8]} />
					<meshStandardMaterial color="#b0583a" roughness={0.9} />
				</mesh>
			))}
			<PB id="clay_roof_tiles" p={[0, 3.62, 3.0]} r={[0.42, 0, 0]} s={[15, 0.13, 4.8]} rep={[8, 3]} />
			{/* veranda posts + door + windows */}
			{[-6, -3, 0, 3, 6].map((x) => (
				<Cy key={x} p={[x, 1.4, 4.6]} rt={0.09} h={2.8} c="#e8e0cc" />
			))}
			<B p={[0, 0.06, 4.1]} s={[14.4, 0.12, 1.6]} c="#a86a52" />
			<B p={[0, 2.9, 4.6]} s={[14.4, 0.16, 0.25]} c="#e8e0cc" />
			<B p={[0.8, 1.05, 3.62]} s={[1.1, 2.1, 0.06]} c="#6b4423" />
			<Sp p={[1.2, 1.05, 3.66]} rad={0.035} c="#c9a24a" metal={0.9} />
			{[-4.5, -2.2, 3.2, 5.4].map((x) => (
				<group key={x} position={[x, 1.7, 3.62]}>
					<B s={[1.3, 1.2, 0.05]} c="#2a3a44" rough={0.1} metal={0.4} />
					<B p={[0, 0, 0.03]} s={[1.4, 0.06, 0.04]} c="#6b4423" />
					<B p={[0, 0, 0.03]} s={[0.06, 1.3, 0.04]} c="#6b4423" />
				</group>
			))}
			<B p={[0, 3.25, 4.75]} s={[6.2, 0.5, 0.06]} c="#2a4f8a" />
			<Label id="school-sign" text="MAGAMBA SECONDARY SCHOOL" p={[0, 3.25, 4.79]} w={6} h={0.44} bg="#2a4f8a" fg="#ffffff" size={0.6} />
		</group>
		{/* flag of Tanganyika on a pole */}
		<group position={[-5.5, 0, 1.5]}>
			<Cy p={[0, 3, 0]} rt={0.04} h={6} c="#c9ccd2" metal={0.8} />
			<group position={[0.6, 5.5, 0]} rotation={[0, Math.sin(f * 0.07) * 0.15, Math.sin(f * 0.09) * 0.03]}>
				<B s={[1.2, 0.8, 0.01]} c="#1eb53a" />
				<B p={[0, 0, 0.006]} s={[1.2, 0.3, 0.012]} c="#fcd116" />
				<B p={[0, 0, 0.012]} s={[1.2, 0.22, 0.012]} c="#000000" />
			</group>
		</group>
		{/* trees, bushes, rocks */}
		{[
			['island_tree_01', -9, -4, 1.6],
			['island_tree_02', 9, -3, 1.8],
			['searsia_burchellii', -7, 3, 1.3],
			['searsia_burchellii', 7.5, 2.5, 1.1],
			['island_tree_02', 14, -12, 2],
			['island_tree_01', -15, -10, 2],
			['shrub_02', -3.5, 2.6, 1],
			['shrub_04', 6.8, 0.8, 1],
			['wild_rooibos_bush', -3.0, 5.0, 1],
			['namaqualand_boulder_02', -6, 5, 0.5],
			['namaqualand_stones_01', 3, 5.5, 1],
		].map(([id, x, z, s], i) => (
			<PH key={i} id={id as string} position={[x as number, 0, z as number]} rotation={[0, i * 1.3, 0]} scale={s as number} />
		))}
		{/* white-washed stones lining the path */}
		{Array.from({length: 16}, (_, i) => (
			<Sp key={i} p={[i % 2 ? 1.1 : -0.5, 0.06, -1.4 + Math.floor(i / 2) * 1.1]} rad={0.12} sc={[1, 0.6, 0.9]} c="#f4f2ec" rough={0.9} />
		))}
		{children}
	</group>
);

/** Dark studio with falling snow for the title / quantum shots. */
const Studio: React.FC<{f: number; tint?: string; children?: React.ReactNode}> = ({f, tint = '#8fd0ff', children}) => {
	const snow = useMemo(() => boxPts(160, [8, 1, 6], 21), []);
	return (
		<group>
			<LowLights bg="#05070d" sky={tint} ground="#111" sun="#ffffff" sunI={2.2} sunDir={[0.3, 1, 0.6]} hemiI={0.6} area={5} />
			<B p={[0, -0.05, 0]} s={[40, 0.1, 40]} c="#0d1018" rough={0.25} metal={0.4} />
			<Cy p={[0, 0.45, 0]} rt={0.6} rb={0.7} h={0.9} c="#1a1f2a" metal={0.6} rough={0.3} />
			<Glow p={[0, 3, -2]} s={10} c={tint} o={0.15} />
			{snow.map((q, i) => (
				<Sp key={i} p={[q[0], 4 - ((f * (0.01 + hash(i) * 0.01) + hash(i * 3) * 4) % 4), q[2] - 1]} rad={0.012} c="#ffffff" e="#ffffff" ei={0.6} shadow={false} />
			))}
			{children}
		</group>
	);
};

const Q: React.FC<{p: V3; s?: number; c?: string; id: string; text?: string}> = ({p, s = 1, c = '#ffd23f', id, text = '?'}) => (
	<group position={p} scale={s}>
		<Label id={id} text={text} w={Math.max(1, text.length * 0.55)} h={1} bg="transparent" fg={c} size={0.95} glow />
		<Glow p={[0, 0, -0.05]} s={2} c={c} o={0.35} />
	</group>
);

// =====================================================================
const SHOTS: Shot[] = [
	// l1 "In 1963," - crane down onto the school in Tanganyika
	{
		at: 'l1',
		cam: [K([2, 16, 16], [0, 2, -5], 55), K([1.2, 1.8, 6], [0, 2.4, -4], 52)],
		scene: (c) => (
			<SchoolYard f={c.f}>
				<StickCrowd pts={[{x: -1.5, z: 1.5, ry: 2.6}, {x: -1.0, z: 1.9, ry: 3.0}, {x: 2.8, z: 2.2, ry: -2.6}]} cols={['#f4f4ee', '#c9b48a']} />
				<Label id="yr-1963" text="1963" p={[0, 5.8, -2]} w={3} h={1.1} bg="transparent" fg="#ffffff" size={0.9} glow />
			</SchoolYard>
		),
	},
	// l1@3 "a boy named Erasto Mpemba was making ice cream" - push in on Erasto stirring
	{
		at: 'l1@3',
		trans: 'zoom',
		cam: [K([0.4, 1.5, 0.4], [-0.3, 1.1, -1.6], 48), K([0.1, 1.42, -0.15], [-0.3, 1.18, -1.65], 44)],
		scene: (c) => (
			<Kitchen f={c.f} board={BOARD_RECIPE}>
				{KITCHEN_LIGHT}
				<TableA f={c.f} />
				<KidsA f={c.f} erasto={{eyes: 'dot', mouth: 'smile', brows: 0.2, face: 0.1}} />
				{after(c, 'l1@5') && <Label id="n-erasto" text="ERASTO MPEMBA" p={[-0.3, 1.58, -1.75]} w={0.8} h={0.13} bg="#111" fg="#ffd23f" size={0.7} />}
			</Kitchen>
		),
	},
	// l1@11 "...in his school cooking class in Tanzania." - wide glide over the busy class
	{
		at: 'l1@11',
		trans: 'dissolve',
		cam: [K([3.6, 2.9, 3.6], [-0.3, 1.0, -1.2], 58), K([-3.4, 2.5, 3.4], [0.2, 1.1, -1.4], 58)],
		scene: (c) => (
			<Kitchen f={c.f} board={BOARD_RECIPE}>
				{KITCHEN_LIGHT}
				<TableA f={c.f} />
				<TableB f={c.f} />
				<KidsA f={c.f} />
				<KidsB />
				<Puppet3D look={TEACHER} position={[-2.4, 0, -3.2]} faceCam={0.7} seed={9} state={{eyes: 'dot', mouth: 'smile', act: 'explain', talk: true}} />
				<FreezerFull f={c.f} open={0} />
			</Kitchen>
		),
	},
	// l2 "The recipe said to let the milk mixture cool down before putting it in the freezer." - slide along the chalk recipe to the freezer
	{
		at: 'l2',
		trans: 'whip',
		cam: [K([-1.3, 1.9, 0.6], [-0.9, 1.95, -4], 50), K([-0.1, 1.85, 0.4], [-0.2, 1.8, -4], 50, 'l2@9'), K([2.4, 1.9, -0.6], [3.0, 0.7, -3.25], 54)],
		scene: (c) => (
			<Kitchen f={c.f} board={BOARD_RECIPE} boardHi={after(c, 'l2@7') ? 2 : -1}>
				{KITCHEN_LIGHT}
				<Puppet3D look={TEACHER} position={[-2.6, 0, -3.25]} yaw={0.5} faceCam={0.3} seed={9} state={{eyes: 'dot', mouth: 'open', brows: 0.4, pose: 'point', talk: true}} />
				{after(c, 'l2@8') && <Glow p={[-0.6, 1.83, -3.9]} s={2.4} c="#ffe36a" o={0.25} />}
				<FreezerFull f={c.f} open={0} />
				<WallClock p={[3.0, 2.3, -3.98]} t={600 + c.f * 0.05} />
			</Kitchen>
		),
	},
	// l3 "But the freezer was almost full, and other students were grabbing the space." - lid open, crowded basket
	{
		at: 'l3',
		trans: 'zoom',
		cam: [K([3.0, 3.1, -0.3], [3.0, 0.7, -3.2], 52), K([3.0, 2.4, -1.2], [3.0, 0.65, -3.2], 48)],
		scene: (c) => {
			const push = k01(c.f, c.at('l3@8'), c.at('l3@11'));
			return (
				<Kitchen f={c.f}>
					{KITCHEN_LIGHT}
					<FreezerFull f={c.f} open={1} empty={after(c, 'l3@11') ? [] : [6, 11]} />
					{[0, 1].map((i) => {
						const pos: V3 = i ? [3.9, 0, -3.12] : [2.1, 0, -3.12];
						const yaw = i ? -Math.PI / 2 : Math.PI / 2;
						const crouch = 0.45 * ease(push);
						const cup = lerp3(chestCup(pos, yaw, KID), slotW(i ? 11 : 6), ease(push));
						const rel = k01(c.f, c.at('l3@11'), c.at('l3@11') + 8);
						const g = grip(pos, yaw, KID, cup, crouch);
						return (
							<group key={i}>
								<Puppet3D look={KIDS[i + 1]} position={pos} yaw={yaw} faceCam={0} scale={KID} seed={20 + i} state={{eyes: 'dot', mouth: 'teeth', brows: 0.6, pose: rel > 0 ? 'down' : g, poseFrom: rel > 0 ? grip(pos, yaw, KID, slotW(i ? 11 : 6), 0.45) : undefined, poseT: rel, crouch: crouch * (1 - rel), still: true}} />
								{push < 1 && <Cup p={cup} f={c.f} name={NAMES[i ? 11 : 6]} id="l3" />}
							</group>
						);
					})}
					<Puppet3D look={KIDS[3]} position={[1.6, 0, -2.2]} faceCam={0.5} seed={22} state={{eyes: 'wide', mouth: 'open', brows: -0.4, act: 'ask', talk: true}} />
				</Kitchen>
			);
		},
	},
	// l4 "So Erasto did something he wasn't supposed to." - sneaky look, takes his hot cup
	{
		at: 'l4',
		trans: 'whip',
		dir: -1,
		cam: [K([-0.3, 1.1, 0.5], [-0.3, 1.1, -1.7], 46), K([-0.3, 1.15, -0.45], [-0.3, 1.15, -1.7], 38)],
		scene: (c) => {
			const f0 = c.at('l4@5');
			const take = c.f >= f0;
			const lift = ease(k01(c.f, f0 + 8, f0 + 22));
			const cup = lerp3(CUP_ON_TABLE, chestCup(E_AT, 0, KID, 1.05, 0.38), lift);
			return (
				<Kitchen f={c.f} board={BOARD_RECIPE}>
					{KITCHEN_LIGHT}
					<TableA f={c.f} stirF={take ? f0 : c.f} cupHere={!take} />
					<KidsA
						f={c.f}
						erasto={take ? {eyes: 'side', look: -1, mouth: 'smirk', brows: 0.7, browCock: 1} : {eyes: 'side', look: Math.sin(c.f * 0.12), mouth: 'flat', brows: 0.5, face: Math.sin(c.f * 0.1) * 0.8}}
						erastoPose={take ? grip(E_AT, 0, KID, cup) : undefined}
						erastoFrom={take ? stirPose(0, f0) : undefined}
						erastoT={take ? (c.f - f0) / 8 : undefined}
					/>
					{take && <Cup p={cup} f={c.f} hot name="ERASTO" id="l4" />}
				</Kitchen>
			);
		},
	},
	// l4@8 "He put his mixture in while it was still hot." - steaming cup goes into the last gap
	{
		at: 'l4@8',
		trans: 'whip',
		cam: [K([4.1, 1.55, -2.9], [2.9, 0.72, -3.12], 46), K([3.65, 1.25, -3.0], [2.88, 0.66, -3.12], 40)],
		scene: (c) => {
			const down = ease(k01(c.f, c.at('l4@9'), c.at('l4@13')));
			const back = k01(c.f, c.at('l4@13') + 6, c.at('l4@13') + 16);
			const slot = slotW(ERASTO_SLOT);
			const pos: V3 = [slot[0], 0, -2.72];
			const crouch = 0.5 * down * (1 - back);
			const start = chestCup(pos, Math.PI, KID, 1.05, 0.36);
			const over: V3 = [slot[0], slot[1] + 0.22, (start[2] + slot[2]) / 2];
			const cup: V3 = down < 0.5 ? lerp3(start, over, down * 2) : lerp3(over, slot, (down - 0.5) * 2);
			const g = grip(pos, Math.PI, KID, cup, 0.5 * down);
			return (
				<Kitchen f={c.f}>
					{KITCHEN_LIGHT}
					<FreezerFull f={c.f} open={1 - k01(c.f, c.dur - 16, c.dur - 4)} erasto="hot" erastoCup={cup} />
					<Puppet3D look={ERASTO} position={pos} yaw={Math.PI} faceCam={0} scale={KID} seed={1} state={{eyes: 'side', mouth: 'smirk', brows: 0.5, pose: back > 0 ? 'down' : g, poseFrom: back > 0 ? grip(pos, Math.PI, KID, slot, 0.5) : undefined, poseT: back, crouch, still: true}} />
				</Kitchen>
			);
		},
	},
	// l5 "Then something strange happened." - time-lapse: the clock spins, tilt down to the freezer
	{
		at: 'l5',
		trans: 'flash',
		cam: [K([3.0, 1.9, -1.4], [3.0, 2.25, -4], 46), K([3.0, 1.25, -1.6], [3.0, 0.75, -3.3], 46)],
		scene: (c) => (
			<Kitchen f={c.f} fan={false}>
				<LowLights bg="#cfe6ff" sky="#fff6e6" ground="#9a7a62" sun="#fff0d2" sunI={2.6 - c.f * 0.012} sunDir={[1, 0.85 - c.f * 0.004, 0.3 - c.f * 0.006]} focus={[0, 0, -1]} area={9} hemiI={1.1} />
				<FreezerFull f={c.f} open={0} />
				<WallClock p={[3.0, 2.3, -3.98]} t={600 + c.f * 1.6} />
				{c.f > 12 && <Label id="l5-later" text="1 HOUR LATER..." p={[3.0, 1.75, -3.95]} w={1.4} h={0.2} bg="transparent" fg="#1a1a1a" size={0.8} font={CHALK} />}
			</Kitchen>
		),
	},
	// l6 "His hot mixture froze first, before everyone else's cold ones." - lid opens: his is frozen, the rest still liquid
	{
		at: 'l6',
		trans: 'dissolve',
		cam: [K([2.89, 1.35, -2.55], [2.89, 0.66, -3.12], 42), K([2.89, 1.12, -2.72], [2.89, 0.67, -3.12], 36, 'l6@4'), K([2.35, 1.15, -2.7], [2.3, 0.66, -3.25], 42, 'l6@7'), K([2.4, 1.45, -2.3], [2.7, 0.66, -3.25], 46)],
		scene: (c) => (
			<Kitchen f={c.f}>
				{KITCHEN_LIGHT}
				<FreezerFull f={c.f} open={k01(c.f, 0, 8)} erasto="frozen" frozenK={k01(c.f, c.at('l6@2'), c.at('l6@3') + 6)} />
			</Kitchen>
		),
	},
	// l7 "He told his teacher." - Erasto shows the frozen cup
	{
		at: 'l7',
		trans: 'whip',
		cam: [K([-3.0, 1.5, -0.1], [-1.5, 1.15, -2.75], 52), K([-2.75, 1.42, -0.55], [-1.5, 1.18, -2.75], 48)],
		scene: (c) => {
			const ep: V3 = [-1.05, 0, -2.35];
			const tp: V3 = [-2.1, 0, -3.2];
			const y = faceTo(ep, tp);
			const cup = chestCup(ep, y, KID, 1.08, 0.42);
			return (
				<Kitchen f={c.f} board={BOARD_RECIPE}>
					{KITCHEN_LIGHT}
					<Puppet3D look={ERASTO} position={ep} yaw={y} faceCam={0} scale={KID} seed={1} state={{eyes: 'happy', mouth: 'grin', brows: 0.3, browUp: 1, pose: grip(ep, y, KID, cup), still: true}} />
					<Cup p={cup} f={c.f} frozen={1} name="ERASTO" id="l7" />
					<Puppet3D look={TEACHER} position={tp} yaw={faceTo(tp, ep)} faceCam={0.3} seed={9} state={{eyes: 'dot', mouth: 'flat', brows: 0.2, pose: 'hips'}} />
				</Kitchen>
			);
		},
	},
	// l8 "The teacher said it made no sense, and that was just Mpemba's physics." - he turns and chalks it on the board
	{
		at: 'l8',
		trans: 'dissolve',
		cam: [K([-2.3, 1.6, -0.9], [-0.7, 1.65, -3.9], 50), K([-2.0, 1.65, -1.4], [-0.5, 1.72, -3.9], 46)],
		scene: (c) => {
			const w0 = c.at('l8@8');
			const w1 = c.at('l8@12') + 6;
			const k = ease(k01(c.f, w0, w1));
			const X0 = -1.1;
			const X1 = 0.3;
			const edge = X0 + (X1 - X0) * k;
			const turn = ease(k01(c.f, c.at('l8@7'), c.at('l8@7') + 7)) * (1 - ease(k01(c.f, w1 + 4, w1 + 12)));
			const tp: V3 = [(c.f < w0 ? X0 : Math.min(edge, X1)) - 0.24, 0, -3.42];
			const yaw = 0.4 + (Math.PI - 0.4) * turn;
			const writing = c.f >= w0 && c.f < w1 + 4;
			const chalk: V3 = [edge, 1.68 + Math.sin(c.f * 1.3) * 0.02, -3.925 + HAND_R];
			const pose: SPose = writing ? {l3: [-0.25, 0.8, 0.04], r3: toLocal(tp, yaw, 1, chalk)} : 'shrug';
			return (
				<Kitchen f={c.f} board={BOARD_RECIPE.slice(0, 2)}>
					{KITCHEN_LIGHT}
					<Label id="mp-physics" text="MPEMBA'S PHYSICS?" p={[(X0 + X1) / 2, 1.7, -3.915]} w={1.5} h={0.3} bg="transparent" fg="#ffe36a" size={0.85} font={CHALK} />
					{k < 1 && <B p={[edge + (X1 + 0.12 - edge) / 2, 1.7, -3.912]} s={[Math.max(0.001, X1 + 0.12 - edge), 0.32, 0.004]} c="#26372c" rough={0.95} shadow={false} />}
					{writing && <B p={[chalk[0] - 0.01, chalk[1] - 0.02, chalk[2] - 0.035]} r={[0, 0, 0.6]} s={[0.012, 0.05, 0.012]} c="#f4f4f0" />}
					<Puppet3D look={TEACHER} position={tp} yaw={yaw} faceCam={0} seed={9} state={{eyes: 'lidded', mouth: writing ? 'smirk' : 'grin', brows: 0.3, browCock: 1, pose, talk: !writing, still: writing}} />
				</Kitchen>
			);
		},
	},
	// l9 "Some classmates laughed too." - slide along the laughing table
	{
		at: 'l9',
		trans: 'whip',
		cam: [K([-0.9, 1.5, 4.4], [-0.6, 1.1, 0.6], 48), K([0.9, 1.5, 4.4], [0.6, 1.1, 0.6], 48)],
		scene: (c) => (
			<Kitchen f={c.f}>
				{KITCHEN_LIGHT}
				<TableB f={c.f} />
				<KidsB state={{eyes: 'squeeze', mouth: 'teeth', brows: 0.2, pose: 'point', bounce: Math.abs(Math.sin(c.f * 0.35)) * 0.25, talk: true}} />
			</Kitchen>
		),
	},
	// l10 "But Erasto couldn't let it go." - alone at the window at sunset, staring at his cup
	{
		at: 'l10',
		trans: 'dissolve',
		cam: [K([2.6, 1.25, -1.0], [4.4, 1.05, -1.7], 46), K([3.3, 1.15, -1.3], [4.4, 1.1, -1.7], 38)],
		scene: (c) => {
			const ep: V3 = [4.4, 0, -1.7];
			const ey = faceTo(ep, [2.6, 0, -1.0]) - 0.25;
			const cup = chestCup(ep, ey, KID, 0.98, 0.34);
			return (
				<Kitchen f={c.f} gold fan={false}>
					{GOLD_LIGHT}
					<Puppet3D look={ERASTO} position={ep} yaw={ey} faceCam={0} scale={KID} seed={1} state={{eyes: 'dot', look: 0.3, mouth: 'flat', brows: 0.9, pose: grip(ep, ey, KID, cup), tilt: 0.12, still: true}} />
					<Cup p={cup} f={c.f} frozen={0.7} name="ERASTO" id="l10" />
				</Kitchen>
			);
		},
	},
	// l11 "Years later, a physics professor named Dennis Osborne visited his school."
	{
		at: 'l11',
		trans: 'zoom',
		cam: [K([3.2, 3.0, 7.5], [0.5, 4.4, -2], 52), K([2.6, 1.7, 3.2], [0.6, 1.4, -1.6], 46)],
		scene: (c) => {
			const w = walkAlong([[3.5, 0, 3], [0.8, 0, -1.6]], k01(c.f, 0, c.at('l11@9')));
			const there = after(c, 'l11@9');
			return (
				<SchoolYard f={c.f} time="golden">
					<Puppet3D look={OSBORNE} position={w.pos} yaw={there ? 0.6 : w.yaw} faceCam={there ? 0.7 : 0.1} seed={30} state={there ? {eyes: 'happy', mouth: 'smile', pose: 'wave'} : {eyes: 'dot', mouth: 'smile', walk: w.walk}} />
					{after(c, 'l11@5') && <Label id="n-osb" text="DR. DENNIS OSBORNE" p={[w.pos[0], 2.15, w.pos[2]]} w={1.3} h={0.18} bg="#111" fg="#ffd23f" size={0.7} />}
					<Label id="yr-later" text="YEARS LATER" p={[0, 5.2, -2]} w={3.4} h={0.6} bg="transparent" fg="#ffffff" size={0.8} glow />
				</SchoolYard>
			);
		},
	},
	// l12 "Erasto asked him the same question." - hand up in a classroom full of desks
	{
		at: 'l12',
		trans: 'whip',
		cam: [K([0.5, 1.55, -1.5], [-0.6, 1.5, 0.85], 50), K([0.2, 1.55, -0.9], [-0.6, 1.6, 0.85], 46)],
		scene: (c) => (
			<Kitchen f={c.f} board={['HEAT & TEMPERATURE', 'Q = m c ΔT']}>
				{KITCHEN_LIGHT}
				{[-2, -0.6, 0.8].map((x) =>
					[0.2, 1.5].map((z) => (
						<group key={`${x}${z}`}>
							<PH id="SchoolDesk_01" position={[x, 0, z]} rotation={[0, Math.PI, 0]} scale={1.05} />
							<PH id="SchoolChair_01" position={[x, 0, z + 0.55]} rotation={[0, Math.PI, 0]} scale={1.0} />
						</group>
					)),
				)}
				<Puppet3D look={ERASTO_OLD} position={[-0.6, 0, 0.85]} scale={0.95} yaw={Math.PI} faceCam={0.25} seed={1} state={{eyes: 'dot', mouth: 'open', brows: 0.6, pose: 'wave', talk: true}} />
				<Puppet3D look={KIDS[2]} position={[-2, 0, 0.85]} scale={0.95} yaw={Math.PI} faceCam={0.1} seed={4} state={{eyes: 'dot', mouth: 'flat', act: 'think'}} />
				<Puppet3D look={KIDS[3]} position={[0.8, 0, 2.15]} scale={0.95} yaw={Math.PI} faceCam={0.1} seed={5} state={{eyes: 'dot', mouth: 'smile', pose: 'pockets'}} />
				<Puppet3D look={OSBORNE} position={[-0.9, 0, -2.6]} faceCam={0.7} seed={30} state={{eyes: 'dot', mouth: 'smile', act: 'explain'}} />
				{after(c, 'l12@1') && <Label id="l12-q" text={'Why does HOT water\nfreeze FIRST?'} p={[-0.6, 2.35, 0.85]} w={1.5} h={0.42} bg="#ffffff" fg="#111" size={0.7} border="#111" />}
			</Kitchen>
		),
	},
	// l13 "Osborne didn't laugh." - close on his serious, thinking face
	{
		at: 'l13',
		trans: 'zoom',
		cam: [K([-0.7, 1.65, -0.7], [-0.9, 1.5, -2.6], 44), K([-0.8, 1.7, -1.2], [-0.9, 1.6, -2.6], 40)],
		scene: (c) => (
			<Kitchen f={c.f} board={['HEAT & TEMPERATURE', 'Q = m c ΔT']}>
				{KITCHEN_LIGHT}
				<Puppet3D look={OSBORNE} position={[-0.9, 0, -2.6]} faceCam={0.9} seed={30} state={{eyes: 'dot', mouth: 'flat', brows: 0.6, pose: 'think'}} />
			</Kitchen>
		),
	},
	// l14 "He went back to his lab and tried it." - lab bench: HOT and COLD beakers
	{
		at: 'l14',
		trans: 'whip',
		cam: [K([1.9, 1.8, 1.6], [0, 1.1, -1.7], 54), K([0.8, 1.45, -0.2], [0.05, 1.05, -1.6], 44)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				<Puppet3D look={OSBORNE} position={[0, 0, -2.42]} faceCam={0} seed={30} state={{eyes: 'dot', mouth: 'flat', brows: 0.4, pose: 'type'}} />
				<Beaker p={[-0.25, 0.91, -1.6]} f={c.f} hot temp={90} label="HOT 90°C" id="l14h" />
				<Beaker p={[0.25, 0.91, -1.6]} f={c.f} temp={20} label="COLD 20°C" id="l14c" />
			</Lab>
		),
	},
	// l15 "In some of his tests, the hot water froze first too." - the graph: the hot line crosses and hits 0 first
	{
		at: 'l15',
		trans: 'dissolve',
		cam: [K([-0.4, 2.25, 1.3], [-0.4, 2.2, -3.5], 48), K([-0.4, 2.2, 0.7], [-0.4, 2.2, -3.5], 46)],
		scene: (c) => {
			const k = k01(c.f, 0, c.at('l15@9'));
			const hot: [number, number][] = [[0, 2.0], [0.5, 1.3], [1.0, 0.8], [1.5, 0.42], [2.0, 0.16], [2.5, 0.02], [3.0, 0.0], [5.0, 0.0]];
			const cold: [number, number][] = [[0, 0.55], [0.8, 0.42], [1.6, 0.3], [2.4, 0.2], [3.2, 0.12], [4.0, 0.06], [4.6, 0.02], [5.0, 0.0]];
			return (
				<Lab
					f={c.f}
					board={
						<group position={[-1.13, -0.5, 0.01]} scale={0.42}>
							<B p={[2.6, -0.02, 0]} s={[5.4, 0.02, 0.01]} c="#eef2ea" shadow={false} />
							<B p={[-0.02, 1.1, 0]} s={[0.02, 2.3, 0.01]} c="#eef2ea" shadow={false} />
							<Label id="g-t" text="°C" p={[-0.35, 2.1, 0]} w={0.5} h={0.3} bg="transparent" fg="#eef2ea" size={0.8} font={CHALK} />
							<Label id="g-x" text="time →" p={[4.6, -0.3, 0]} w={1.2} h={0.3} bg="transparent" fg="#eef2ea" size={0.8} font={CHALK} />
							<group scale={0.5}>
								<ChartLine pts={hot.map(([x, y]) => [x * 2, y * 2])} k={k} color="#ff5a3a" />
								<ChartLine pts={cold.map(([x, y]) => [x * 2, y * 2])} k={k} color="#4aa8ff" />
							</group>
							<Label id="g-hot" text="HOT" p={[0.5, 2.0, 0]} w={0.8} h={0.3} bg="transparent" fg="#ff7a5a" size={0.8} font={CHALK} />
							<Label id="g-cold" text="COLD" p={[0.6, 0.75, 0]} w={0.9} h={0.3} bg="transparent" fg="#6ab8ff" size={0.8} font={CHALK} />
							{after(c, 'l15@8') && <Label id="g-first" text="HOT FROZE FIRST!" p={[3.0, 1.4, 0]} w={3} h={0.45} bg="transparent" fg="#ffe36a" size={0.85} font={CHALK} />}
						</group>
					}
				>
					<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
					<Puppet3D look={OSBORNE} position={[0.6, 0, -2.6]} faceCam={0.5} seed={30} state={{eyes: 'wide', mouth: 'o', brows: 0.3, browUp: 1, pose: 'point'}} />
				</Lab>
			);
		},
	},
	// l16 "In 1969, the two of them wrote a paper about it together."
	{
		at: 'l16',
		trans: 'whip',
		cam: [K([0.05, 1.55, -1.3], [0, 0.92, -1.62], 44), K([0.4, 1.6, 0.7], [0.05, 1.3, -2.1], 50, 'l16@11')],
		scene: (c) => {
			const E: V3 = [-0.35, 0, -2.35];
			const O: V3 = [0.4, 0, -2.6];
			const shake = Math.sin(c.f * 0.45) * 0.03 * k01(c.f, c.at('l16@6'), c.at('l16@6') + 4);
			const M: V3 = [0.05, 1.02 + shake, -2.2];
			const eP: SPose = {l3: [-0.25, 0.8, 0.04], r3: toLocal(E, 0.9, 1, [M[0] - HAND_R, M[1], M[2]])};
			const oP: SPose = {l3: [-0.25, 0.8, 0.04], r3: toLocal(O, -0.9, 1, [M[0] + HAND_R, M[1], M[2]])};
			return (
				<Lab f={c.f}>
					<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
					<Paper p={[0, 0.915, -1.6]} r={[0, 0.1, 0]} s={1} />
					<PH id="round_spectacles" position={[0.3, 0.915, -1.45]} rotation={[0, 0.6, 0]} />
					<Cy p={[-0.28, 0.925, -1.5]} r={[0, 0, Math.PI / 2]} rt={0.006} h={0.14} c="#1f2f4a" metal={0.5} />
					<Label id="desk-1969" text="1969" p={[-0.5, 1.0, -1.85]} w={0.24} h={0.16} bg="#fbf6e8" fg="#a1201a" size={0.7} border="#333" />
					<Puppet3D look={ERASTO_OLD} position={E} yaw={0.9} faceCam={0} seed={1} state={{eyes: 'happy', mouth: 'grin', pose: eP, still: true}} />
					<Puppet3D look={OSBORNE} position={O} yaw={-0.9} faceCam={0} seed={30} state={{eyes: 'happy', mouth: 'smile', pose: oP, still: true}} />
				</Lab>
			);
		},
	},
	// l16@12 "Today it's called the Mpemba effect." - title: the frozen cup on a pedestal
	{
		at: 'l16@12',
		trans: 'flash',
		cam: orbitKeys([0, 1.05, 0], 1.5, 1.35, -0.6, 0.6, sec('l16@12'), sec('l17'), 4, 50, 1.25),
		scene: (c) => (
			<Studio f={c.f}>
				<Cup p={[0, 0.9, 0]} f={c.f} frozen={1} name="ERASTO" id="title" s={3} />
				<Steam p={[0, 1.2, 0]} f={c.f} n={10} h={0.4} s={0.25} o={0.15} />
				<pointLight position={[0.4, 1.6, 1]} intensity={6} distance={4} color="#eaf6ff" />
				<Label id="title-mp" text={'THE MPEMBA\nEFFECT'} p={[0, 1.62, -0.3]} w={0.95} h={0.42} bg="transparent" fg="#ffffff" size={0.8} glow />
				<Specks p={[0, 1.2, 0]} pts={boxPts(80, [2.2, 1.4, 1.2], 4)} s={0.012} c="#ffffff" e="#cfefff" ei={1} />
			</Studio>
		),
	},
	// l17 "Here's the funny part: nobody has fully explained it." - three scientists scratching their heads
	{
		at: 'l17',
		trans: 'whip',
		cam: [K([0, 1.5, 1.4], [0, 1.4, -1.8], 54), K([0, 2.8, 2.6], [0, 1.9, -2.2], 56)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				{SCI.map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-0.8 + i * 0.8, 0, -2.45]} faceCam={0.8} seed={40 + i} state={{eyes: i === 1 ? 'wide' : 'dot', mouth: i === 0 ? 'wavy' : 'o', brows: -0.6, pose: i === 2 ? 'shrug' : 'head'}} />
				))}
				<Beaker p={[-0.3, 0.91, -1.6]} f={c.f} ice={0.6} label="HOT" id="l17h" />
				<Beaker p={[0.3, 0.91, -1.6]} f={c.f} ice={0.3} label="COLD" id="l17c" />
				{after(c, 'l17@4') && <Q p={[0, 2.7, -2.4]} s={0.9} id="q17" />}
			</Lab>
		),
	},
	// l18 "Some scientists think it's about evaporation." - steaming beaker close-up
	{
		at: 'l18',
		trans: 'zoom',
		cam: [K([0.5, 1.45, -0.6], [-0.15, 1.15, -1.6], 46), K([0.15, 1.3, -1.0], [-0.15, 1.18, -1.6], 38)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				<Beaker p={[-0.15, 0.91, -1.6]} f={c.f} hot temp={90} s={1.3} id="l18" />
				<Puppet3D look={SCI[0]} position={[-0.9, 0, -2.42]} faceCam={0.5} seed={40} state={{eyes: 'dot', mouth: 'open', act: 'explain', talk: true}} />
				{after(c, 'l18@5') && <Label id="l18-ev" text="EVAPORATION" p={[-0.15, 1.75, -1.6]} w={0.9} h={0.15} bg="#ff5a3a" fg="#ffffff" size={0.7} />}
			</Lab>
		),
	},
	// l19 "Hot water loses some of itself as steam, so there's less water left to freeze." - molecules escape, the level drops
	{
		at: 'l19',
		trans: 'dissolve',
		cam: [K([0.1, 1.3, -1.05], [-0.15, 1.2, -1.6], 40), K([0.05, 1.2, -1.15], [-0.15, 1.12, -1.6], 36)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				<Beaker p={[-0.15, 0.91, -1.6]} f={c.f} hot molecules={1} level={0.8 - 0.22 * ease(k01(c.f, c.at('l19@8'), c.at('l19@13')))} s={1.3} id="l19" />
				{after(c, 'l19@10') && <Label id="l19-less" text="LESS WATER" p={[0.12, 1.05, -1.42]} w={0.36} h={0.07} bg="#1f6fe8" fg="#ffffff" size={0.7} />}
				{after(c, 'l19@2') && <Label id="l19-h2o" text="H₂O" p={[-0.02, 1.55, -1.55]} w={0.22} h={0.08} bg="transparent" fg="#e8413a" size={0.8} />}
			</Lab>
		),
	},
	// l20 "Others think it's about gases dissolved in the water," - bubbles
	{
		at: 'l20',
		trans: 'whip',
		cam: [K([0.15, 1.25, -1.0], [-0.15, 1.12, -1.6], 40), K([-0.05, 1.2, -1.1], [-0.15, 1.12, -1.6], 36)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				<Beaker p={[-0.15, 0.91, -1.6]} f={c.f} bubbles={1} s={1.3} id="l20" />
				{after(c, 'l20@4') && <Label id="l20-g" text="DISSOLVED GAS" p={[-0.15, 1.42, -1.55]} w={0.48} h={0.08} bg="#ffffff" fg="#111" size={0.7} />}
			</Lab>
		),
	},
	// l20@9 "...or about how the water moves inside the container." - convection loops
	{
		at: 'l20@9',
		trans: 'zoom',
		cam: [K([-0.15, 1.3, -1.0], [-0.15, 1.12, -1.6], 40), K([0.1, 1.2, -1.1], [-0.15, 1.12, -1.6], 36)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				<Beaker p={[-0.15, 0.91, -1.6]} f={c.f} flow={1.5} s={1.3} id="l20b" />
				<Label id="l20-c" text="CONVECTION" p={[-0.15, 1.42, -1.55]} w={0.42} h={0.08} bg="#ffffff" fg="#111" size={0.7} />
			</Lab>
		),
	},
	// l21 "And some very careful experiments don't find the effect at all." - careful scientists, both freeze together
	{
		at: 'l21',
		trans: 'whip',
		cam: [K([-1.6, 1.6, 0.6], [-0.3, 1.2, -1.9], 52), K([1.0, 1.55, 0.3], [0.1, 1.2, -1.9], 50)],
		scene: (c) => (
			<Lab f={c.f}>
				<LowLights bg="#dfe6ea" sky="#f4f8ff" ground="#8a7a66" sun="#ffffff" sunI={1.8} sunDir={[0.3, 1, 0.8]} focus={[0, 0, -1.5]} area={6} hemiI={1.2} />
				{SCI.map((lk, i) => (
					<Puppet3D key={i} look={lk} position={[-0.9 + i * 0.9, 0, -2.45]} faceCam={0.6} seed={40 + i} state={{eyes: 'lidded', mouth: 'flat', brows: 0.5, pose: i === 1 ? 'type' : 'think'}} />
				))}
				<Beaker p={[-0.3, 0.91, -1.6]} f={c.f} ice={k01(c.f, 10, 50)} temp={0} label="HOT" id="l21h" />
				<Beaker p={[0.3, 0.91, -1.6]} f={c.f} ice={k01(c.f, 10, 50)} temp={0} label="COLD" id="l21c" />
				{after(c, 'l21@5') && <Label id="l21-no" text="NO EFFECT?" p={[0, 1.5, -1.5]} r={[0, 0, 0.12]} w={0.9} h={0.22} bg="transparent" fg="#e8221a" size={0.85} border="#e8221a" />}
			</Lab>
		),
	},
	// l22 "So the question is still open, after all these years." - sunset over the school, a giant question mark
	{
		at: 'l22',
		trans: 'dissolve',
		cam: [K([0.8, 1.5, 4.2], [0, 1.3, 1.5], 50), K([2, 6, 12], [0, 4, -4], 56)],
		scene: (c) => (
			<SchoolYard f={c.f} time="sunset">
				<Puppet3D look={ERASTO_OLD} position={[0, 0, 1.5]} faceCam={0.6} seed={1} state={{eyes: 'dot', mouth: 'smile', brows: 0.4, act: 'think'}} />
				<Q p={[0, 7.5, -6]} s={4 * ease(k01(c.f, 6, 30))} id="q22" />
			</SchoolYard>
		),
	},
	// l23 "You know, that might just be some quantum physics." - atom orbits around the cup, Erasto smirks
	{
		at: 'l23',
		trans: 'flash',
		cam: [K([0.5, 1.45, 2.5], [0.15, 1.25, 0], 50), K([0.25, 1.35, 1.9], [0.15, 1.3, 0], 46)],
		scene: (c) => (
			<Studio f={c.f} tint="#b48cff">
				<Cup p={[0, 0.9, 0]} f={c.f} frozen={1} s={2.4} name="ERASTO" id="q" />
				{[0, 1, 2].map((i) => (
					<group key={i} position={[0, 1.08, 0]} rotation={[0.9 + i * 0.6, i * 1.1, c.f * 0.04 * (i % 2 ? 1 : -1)]}>
						<mesh>
							<torusGeometry args={[0.36, 0.004, 6, 64]} />
							<meshBasicMaterial color="#c9a8ff" toneMapped={false} />
						</mesh>
						<group rotation={[0, 0, c.f * 0.15 + i * 2]}>
							<Sp p={[0.36, 0, 0]} rad={0.025} c="#8fd0ff" e="#8fd0ff" ei={2} shadow={false} />
							<Glow p={[0.36, 0, 0]} s={0.18} c="#8fd0ff" o={0.8} />
						</group>
					</group>
				))}
				<pointLight position={[0.3, 1.6, 1]} intensity={6} distance={4} color="#efe6ff" />
				<Puppet3D look={ERASTO_OLD} position={[0.42, 0, -0.55]} faceCam={0.85} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'shrug'}} />
				{after(c, 'l23@7') && <Label id="l23-q" text="QUANTUM?" p={[0.1, 1.95, -0.6]} w={0.9} h={0.22} bg="transparent" fg="#e0c8ff" size={0.85} glow />}
			</Studio>
		),
	},
];
void sec;
void SKY_JPG;
void TABLE_H;

export const Mpemba: React.FC = () => (
	<EpisodeFrame>
		<Preload
			hdri={['day', 'golden', 'sunset']}
			pbr={[
				['brown_mud_dry', [30, 30]],
				['brown_mud_dry', [40, 40]],
				['concrete_floor_painted', [4, 3]],
				['blue_plaster_weathered', [5, 1]],
				['blue_plaster_weathered', [4, 1]],
				['blue_plaster_weathered', [7, 1]],
				['painted_plaster_wall', [5, 1]],
				['painted_plaster_wall', [4, 1]],
				['painted_plaster_wall', [1, 1]],
				['painted_plaster_wall', [7, 1]],
				['clay_roof_tiles', [8, 3]],
				['old_wooden_floor_02', [5, 4]],
				['beige_wall_001', [5, 2]],
				['beige_wall_001', [4, 2]],
			]}
			tex={[['assets/ph/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky.jpg'], ['assets/ph/qwantani_late_afternoon_puresky/qwantani_late_afternoon_puresky.jpg']]}
			models={[
				'island_tree_01', 'island_tree_02', 'searsia_burchellii', 'shrub_02', 'shrub_04', 'wild_rooibos_bush', 'namaqualand_boulder_02', 'namaqualand_stones_01',
				'ceiling_fan', 'hanging_picture_frame_01', 'painted_wooden_shelves', 'painted_wooden_cabinet', 'brass_pot_01', 'jug_01', 'vintage_electric_kettle', 'electric_stove', 'pot_enamel_01',
				'plastic_crate_01', 'painted_wooden_table', 'metal_jug', 'carved_wooden_plate', 'lemon', 'food_apple_01', 'bananas', 'brass_pan_01', 'ceramic_pot',
				'SchoolDesk_01', 'SchoolChair_01', 'mounted_fluorescent_lights', 'chemistry_set', 'bunsen_burner', 'vintage_microscope', 'alarm_clock_01', 'clipboard',
				'steel_frame_shelves_01', 'book_encyclopedia_set_01', 'metal_stool_01', 'vintage_oil_lamp', 'round_spectacles',
			]}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={84} stroke={15} top="70%" highlight />
		<Audio src={staticFile('ep7/voice.wav')} />
	</EpisodeFrame>
);
