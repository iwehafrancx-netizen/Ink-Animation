/**
 * "How Jensen Huang Built Nvidia" (user voiceover, 2 parts joined + tightened)
 * Every shot lands on the words: the camera shows exactly what the voice is talking about.
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SState} from '../../engine/draw/stickman';
import {B, Building, Cy, Glow, GradSky, Label, LowLights, MoneyPile, Sp, StickCrowd, Trees, V3, countUp, randItems} from '../../engine/low/Kit';
import {PB, PGround, Racks, Stars} from '../../engine/low/Space';
import {ChartLine, Chip, GameScreen, GPUCard, Kart, NeuralNet, OvalTrack, ovalAt} from '../../engine/low/Tech';
import {PH, Preload} from '../../engine/real/assets';
import {Puppet3D, walkAlong} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/nvidia/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const NVIDIA_FRAMES = tl.totalFrames + 15;
const NV = '#76b900';

// ---------------- CAST ----------------
const J_YOUNG: SLook = {shirt: '#3b6ea5', outfit: 'tee', hair: 'short', hairColor: '#151515', hat: 'none'};
const J_DISH: SLook = {shirt: '#f2f2f2', outfit: 'tee', hair: 'short', hairColor: '#151515', hat: 'none', logo: 'D', accent: '#e0a400'};
const JENSEN: SLook = {shirt: '#141414', outfit: 'vest', hair: 'short', hairColor: '#151515', hat: 'none'};
const CHRIS: SLook = {shirt: '#7a8fa6', outfit: 'tee', hair: 'short', hairColor: '#5a3a22', hat: 'none', glasses: true, mustache: true};
const CURTIS: SLook = {shirt: '#a6784a', outfit: 'tee', hair: 'curly', hairColor: '#9a9a9a', hat: 'none', beard: true};
const DEV1: SLook = {shirt: '#2f9e7a', outfit: 'tee', hair: 'mop', hairColor: '#2a1d14', hat: 'none', glasses: true};
const DEV2: SLook = {shirt: '#8a4fd6', outfit: 'tee', hair: 'curly', hairColor: '#1d1a16', hat: 'none'};
const SCI: SLook = {shirt: '#f4f4f4', outfit: 'tee', hair: 'short', hairColor: '#7a7a7a', hat: 'none', glasses: true};
const OPENAI: SLook = {shirt: '#1d1d1f', outfit: 'tee', hair: 'short', hairColor: '#3a2a1a', hat: 'none', logo: 'OpenAI', accent: '#ffffff'};
const MSFT: SLook = {shirt: '#0078d4', outfit: 'tee', hair: 'mop', hairColor: '#2a1d14', hat: 'none', logo: 'MSFT', accent: '#ffffff'};
const META: SLook = {shirt: '#1f5fd6', outfit: 'tee', hair: 'curly', hairColor: '#5a3a22', hat: 'none', logo: 'Meta', accent: '#ffffff'};
const AMD: SLook = {shirt: '#d6262f', outfit: 'tee', hair: 'short', hairColor: '#1d1a16', hat: 'none', logo: 'AMD', accent: '#ffffff'};
const GOOGLE: SLook = {shirt: '#f4f4f4', outfit: 'tee', hair: 'mop', hairColor: '#1d1a16', hat: 'none', logo: 'G', accent: '#4285f4'};
const AMAZON: SLook = {shirt: '#232f3e', outfit: 'tee', hair: 'short', hairColor: '#3a2a1a', hat: 'none', logo: 'AWS', accent: '#ff9900'};

// ---------------- helpers ----------------
const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const sec = (at: string) => tl.seconds(at);

// ---------------- SETS ----------------
/** 1990s office: carpet, beige walls, metal desks, CRT, lamp, bookshelf, boxes, whiteboard, calendar. */
const Office90: React.FC<{night?: boolean; year?: string; board?: string; children?: React.ReactNode; f?: number; game?: number}> = ({night, year = '1993', board = '', children, f = 0, game = 0}) => (
	<group>
		{night ? (
			<LowLights bg="#0c1020" sky="#5a6aa8" ground="#2a2a30" sun="#8fa0ff" sunI={0.6} sunDir={[-0.6, 0.6, 0.4]} hemiI={0.6} area={10} />
		) : (
			<LowLights bg="#d9c9a8" sky="#fff4dc" ground="#7a6a55" sun="#fff2d6" sunI={2.0} sunDir={[-0.6, 0.8, 0.5]} hemiI={1.3} area={10} />
		)}
		<PGround id="dirty_carpet" size={[24, 18]} rep={[6, 5]} c={night ? '#8a8fa8' : '#d8d2c6'} />
		<B p={[0, 2, -4.5]} s={[24, 4, 0.2]} c={night ? '#4a4e66' : '#e8dcc2'} />
		<B p={[-6, 2, 0]} s={[0.2, 4, 18]} c={night ? '#43475e' : '#e2d5b9'} />
		{/* window */}
		<B p={[-5.88, 2.2, -1.5]} r={[0, Math.PI / 2, 0]} s={[2.6, 1.6, 0.05]} c={night ? '#1a2550' : '#cfe8ff'} e={night ? '#1a2a66' : '#dff0ff'} ei={night ? 0.6 : 1} shadow={false} />
		<B p={[0, 0.2, -4.38]} s={[24, 0.4, 0.05]} c="#8a7350" />
		{/* desks with CRTs */}
		{[
			[0, -2.6],
			[3.2, -2.6],
		].map(([x, z], i) => (
			<group key={i} position={[x, 0, z]}>
				<PH id="metal_office_desk" scale={1.2} />
				<PH id="Television_01" position={[-0.2, 0.95, -0.1]} scale={1.3} />
				{i === 0 && <GameScreen id="desk-crt" p={[-0.2, 1.27, 0.21]} w={0.5} h={0.38} quality={game} f={f} />}
				<PH id="desk_lamp_arm_01" position={[-0.95, 0.95, -0.35]} scale={1.1} />
				<PH id="office_notepads" position={[0.45, 0.95, 0.25]} scale={1.3} />
				<PH id="stationery_supplies" position={[0.25, 0.95, 0.15]} scale={1.3} />
			</group>
		))}
		{night && <pointLight position={[0.8, 1.9, -2.4]} intensity={5} distance={6} color="#ffd58a" />}
		<PH id="wooden_bookshelf_worn" position={[-4.6, 0, -3.9]} scale={1.15} />
		<PH id="potted_plant_02" position={[5.6, 0, -3.6]} scale={1.4} />
		{[0, 1, 2].map((i) => (
			<PH key={i} id="cardboard_box_01" position={[-3.4 + (i % 2) * 0.5, 0.18 + (i === 2 ? 0.4 : 0), -3.6]} rotation={[0, i * 0.4, 0]} scale={1.3} />
		))}
		{/* whiteboard + calendar */}
		<B p={[-1.6, 2.4, -4.35]} s={[2.6, 1.5, 0.06]} c="#f6f6f2" />
		{board && <Label id={`wb-${board}`} text={board} p={[-1.6, 2.4, -4.31]} w={2.5} h={1.4} bg="#f6f6f2" fg="#1c1c1c" size={0.5} font={'"Permanent Marker"'} />}
		<Label id={`cal-${year}`} text={year} p={[2.2, 2.6, -4.36]} w={0.9} h={0.7} bg="#ffffff" fg="#c0392b" size={0.6} border="#333" />
		{children}
	</group>
);

const Diner: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
	<group>
		<LowLights bg="#e9e2d0" sky="#fff7e6" ground="#8a7a66" sun="#fff2d6" sunI={1.6} sunDir={[0.3, 1, 0.6]} hemiI={1.3} area={8} />
		<PGround id="floor_tiles_02" size={[16, 14]} rep={[6, 5]} />
		<PB id="long_white_tiles" p={[0, 2, -3]} s={[16, 4, 0.2]} rep={[6, 2]} c="#f2f2f2" />
		<B p={[0, 3.9, -2.85]} s={[16, 0.25, 0.1]} c="#e0a400" />
		<Label id="dennys" text="DENNY'S" p={[2.6, 3.1, -2.88]} w={3.2} h={0.9} bg="#e0a400" fg="#c8102e" size={0.75} glow />
		<Glow p={[2.6, 3.1, -2.6]} s={4} c="#ffcc33" o={0.3} />
		{/* steel counter + sink */}
		<B p={[-0.6, 0.45, -1.6]} s={[3.6, 0.9, 1.0]} c="#c9ced6" metal={0.8} rough={0.3} />
		<B p={[-0.9, 0.91, -1.85]} s={[1.3, 0.04, 0.5]} c="#9aa1ab" metal={0.9} rough={0.25} />
		<Cy p={[-0.4, 1.2, -2.0]} rt={0.03} h={0.6} c="#c9ced6" metal={0.9} />
		{/* stacks of plates */}
		{[0, 1, 2].map((s) =>
			Array.from({length: 8 + s * 3}, (_, i) => <Cy key={`${s}-${i}`} p={[0.4 + s * 0.42, 0.93 + i * 0.03, -1.4]} rt={0.17} h={0.025} c="#fbfbf8" rough={0.3} shadow={i === 0} />),
		)}
		{/* soap bubbles */}
		{Array.from({length: 10}, (_, i) => {
			const a = ((f * 0.6 + i * 9) % 60) / 60;
			return <Sp key={i} p={[-0.9 + Math.sin(i * 2.1) * 0.35, 0.95 + a * 0.9, -1.85 + Math.cos(i) * 0.15]} rad={0.04 + (i % 3) * 0.02} c="#dff4ff" opacity={0.6 * (1 - a)} shadow={false} />;
		})}
		<PH id="electric_stove" position={[-3.4, 0, -2.6]} scale={1.25} />
		<PH id="pot_enamel_01" position={[-3.5, 1.1, -2.6]} scale={1.4} />
		{/* booths in the dining room */}
		{[3.6, 5.6].map((x) => (
			<group key={x} position={[x, 0, 1]}>
				<B p={[0, 0.45, 0]} s={[1.6, 0.9, 0.5]} c="#b3262e" />
				<B p={[0, 0.75, 0.9]} s={[1.2, 0.06, 0.9]} c="#e8d8b0" />
			</group>
		))}
		{children}
	</group>
);

/** Dark studio for product hero shots. */
const Studio: React.FC<{tint?: string; children?: React.ReactNode; alarm?: number}> = ({tint = '#ffffff', children, alarm = 0}) => (
	<group>
		<LowLights bg="#07090d" sky={tint} ground="#111" sun={tint} sunI={2.4} sunDir={[0.2, 1, 0.5]} hemiI={0.5} area={6} />
		<B p={[0, -0.05, 0]} s={[40, 0.1, 40]} c="#14171c" rough={0.25} metal={0.3} />
		<Cy p={[0, 0.4, 0]} rt={1.6} rb={1.7} h={0.8} c="#1d2128" metal={0.6} rough={0.3} />
		<Glow p={[0, 4, 0]} s={9} c={tint} o={0.15} />
		{alarm > 0 && <Glow p={[0, 2, -2]} s={14} c="#ff2a2a" o={0.45 * alarm} />}
		{children}
	</group>
);

const Lab: React.FC<{night?: boolean; children?: React.ReactNode}> = ({night, children}) => (
	<group>
		{night ? (
			<LowLights bg="#0b1018" sky="#9cb6ff" ground="#2a3040" sun="#e0ebff" sunI={1.7} sunDir={[0.3, 1, 0.5]} hemiI={1.15} area={9} />
		) : (
			<LowLights bg="#e7edf3" sky="#ffffff" ground="#7f8894" sun="#fffaf0" sunI={2} sunDir={[0.4, 0.9, 0.5]} hemiI={1.4} area={9} />
		)}
		<PGround id="laminate_floor_02" size={[24, 18]} rep={[6, 5]} c={night ? '#8a90a0' : '#ffffff'} />
		<B p={[0, 2.2, -4.5]} s={[24, 4.4, 0.2]} c={night ? '#1e2433' : '#eef2f6'} />
		{[-3.2, 0, 3.2].map((x, i) => (
			<group key={x} position={[x, 0, -2.4]}>
				<PH id="metal_office_desk" scale={1.2} />
				<PH id="classic_laptop" position={[-0.3, 0.95, 0]} scale={1.4} />
				<B p={[-0.3, 1.3, -0.32]} s={[0.78, 0.48, 0.02]} c="#0b1220" e={i === 1 ? NV : '#3aa0ff'} ei={0.35} shadow={false} />
				<GPUCard p={[0.5, 1.0, 0.1]} s={0.16} r={[0, 0.4, 0]} />
			</group>
		))}
		{children}
	</group>
);

const DataHall: React.FC<{children?: React.ReactNode; f: number}> = ({children, f}) => (
	<group>
		<LowLights bg="#06090c" sky="#bfffbf" ground="#1a1f24" sun="#e8ffe0" sunI={1.0} sunDir={[0.2, 1, 0.3]} hemiI={0.8} area={16} fog={['#06090c', 18, 60]} />
		<PGround id="concrete_floor_02" size={[80, 40]} rep={[16, 8]} c="#9aa0a6" />
		<B p={[0, 7.6, 0]} s={[80, 0.2, 40]} c="#101418" shadow={false} />
		{[-6, 0, 6].map((z) => (
			<B key={z} p={[0, 7.3, z]} s={[60, 0.08, 0.3]} c="#ffffff" e="#e8ffe0" ei={2} shadow={false} />
		))}
		<Racks rows={[[-20, -1.6, 54], [-20, 1.6, 54], [-20, -4.8, 54], [-20, 4.8, 54]]} />
		{/* glowing network cables between racks */}
		{[-1.6, 1.6, -4.8, 4.8].map((z) => (
			<B key={z} p={[0, 2.55, z]} s={[41, 0.05, 0.08]} c={NV} e={NV} ei={1.5 + Math.sin(f * 0.2 + z) * 0.5} shadow={false} />
		))}
		<Label id="hall-nv" text="NVIDIA" p={[0, 5.2, -6.4]} w={6} h={1.3} bg="transparent" fg={NV} size={0.8} glow />
		<Glow p={[0, 5.2, -6]} s={8} c={NV} o={0.3} />
		{children}
	</group>
);

const Track: React.FC<{children?: React.ReactNode; focus?: V3}> = ({children, focus = [0, 0, 0]}) => {
	const crowd = useMemo(() => Array.from({length: 90}, (_, i) => ({x: -30 + (i % 45) * 1.35, z: -22.5 - Math.floor(i / 45) * 1.2, ry: 0})), []);
	const trees = useMemo(() => randItems(30, 8, -70, 70, -60, -35, 1.6, 2.4), []);
	return (
		<group>
			<LowLights bg="#9fd0f2" focus={focus} area={34} fog={['#cfe6f5', 50, 160]} />
			<GradSky top="#4f9de0" mid="#bfe2f8" bottom="#dcefff" />
			<PGround id="aerial_grass_rock" size={[300, 300]} rep={[60, 60]} c="#b7d39a" />
			<OvalTrack />
			{/* stands */}
			{[0, 1].map((r) => (
				<B key={r} p={[0, 0.3 + r * 0.6, -22.5 - r * 1.2]} s={[64, 0.6 + r * 1.2, 1.2]} c="#8a93a6" />
			))}
			<StickCrowd pts={crowd.map((p, i) => ({...p, z: p.z, x: p.x}))} scale={0.9} />
			<B p={[0, 3, -25]} s={[64, 0.4, 0.4]} c="#1d1f24" />
			{/* Nvidia pit garage */}
			<group position={[0, 0, 0]}>
				<B p={[0, 1.6, 0]} s={[8, 3.2, 4]} c="#1c1f24" metal={0.4} rough={0.4} />
				<Label id="pit-nv" text="NVIDIA" p={[0, 2.6, 2.02]} w={5} h={1.1} bg="transparent" fg={NV} size={0.85} glow />
				<Glow p={[0, 2.6, 2.4]} s={6} c={NV} o={0.35} />
				<B p={[0, 1.0, 2.03]} s={[5, 1.8, 0.04]} c="#0b0d10" e={NV} ei={0.25} shadow={false} />
				{Array.from({length: 6}, (_, i) => (
					<GPUCard key={i} p={[-2 + (i % 3) * 2, 0.15 + Math.floor(i / 3) * 0.35, 2.6]} s={0.35} />
				))}
			</group>
			<Trees items={trees} crown="#4f8a3a" />
			{children}
		</group>
	);
};

const FutureCity: React.FC<{children?: React.ReactNode}> = ({children}) => {
	const blds = useMemo(() => Array.from({length: 26}, (_, i) => ({x: -40 + i * 3.2, z: -30 - (i % 4) * 5, h: 8 + ((i * 7) % 11) * 2.2})), []);
	return (
		<group>
			<LowLights bg="#ffb38a" sky="#ffd2b0" ground="#3a3048" sun="#ffb070" sunI={2.4} sunDir={[0, 0.25, -1]} hemiI={1.1} fog={['#ffb38a', 30, 120]} />
			<GradSky top="#3a4a8c" mid="#ff9a7a" bottom="#ffc98a" />
			<PGround id="clean_asphalt" size={[200, 200]} rep={[40, 40]} c="#8a8a96" />
			{blds.map((b, i) => (
				<Building key={i} p={[b.x, 0, b.z]} s={[2.6, b.h, 2.6]} c={i % 2 ? '#3a4566' : '#2e3550'} lit={i % 3 ? NV : '#9fe8ff'} />
			))}
			<Glow p={[0, 6, -60]} s={50} c="#ffd27a" o={0.6} />
			{children}
		</group>
	);
};

// ---------------- SHOTS ----------------
// race: kart parameter along the oval as a function of absolute time
const RACE0 = sec('l24');
const kartT = (absSec: number, lane: number, speed: number) => 0.6 + (absSec - RACE0) * speed - lane * 0.18;
const followKeys = (t0: number, t1: number, lane: number, speed: number, off: V3, look: V3 = [0, 0.8, 0], fov = 52): CamKey[] => {
	const keys: CamKey[] = [];
	for (let s = t0; s <= t1 + 0.01; s += 0.5) {
		const [x, z, hd] = ovalAt(kartT(s, lane, speed));
		const cs = Math.cos(hd);
		const sn = Math.sin(hd);
		const pos: V3 = [x + off[0] * cs + off[2] * sn, off[1], z - off[0] * sn + off[2] * cs];
		keys.push({pos, look: [x + look[0], look[1], z + look[2]], fov, at: s});
	}
	return keys;
};
const RACERS: {look: SLook; c: string; label: string; lane: number; speed: number}[] = [
	{look: OPENAI, c: '#1d1d1f', label: 'OPENAI', lane: 0, speed: 0.16},
	{look: MSFT, c: '#0078d4', label: 'MICROSOFT', lane: 1, speed: 0.158},
	{look: META, c: '#1f5fd6', label: 'META', lane: 2, speed: 0.155},
	{look: GOOGLE, c: '#f4f4f4', label: 'GOOGLE', lane: 3, speed: 0.157},
];
const CHASERS = [
	{look: AMD, c: '#d6262f', label: 'AMD', lane: 1, speed: 0.168},
	{look: GOOGLE, c: '#f4f4f4', label: 'GOOGLE', lane: 2, speed: 0.167},
	{look: AMAZON, c: '#232f3e', label: 'AMAZON', lane: 3, speed: 0.166},
];
const Racer: React.FC<{abs: number; look: SLook; c: string; label: string; lane: number; speed: number; seed: number; state?: SState}> = ({abs, look, c, label, lane, speed, seed, state}) => {
	const [x, z, hd] = ovalAt(kartT(abs, lane, speed), 26 + (lane % 2) * 1.6 - 0.8, 14 + (lane % 2) * 1.6 - 0.8);
	return (
		<Kart p={[x, 0, z]} ry={hd} c={c} label={label} roll={-abs * 12}>
			<Puppet3D look={look} position={[0, 0.05, -0.15]} scale={0.8} faceCam={0} contact={false} seed={seed} state={state ?? {eyes: 'squeeze', mouth: 'teeth', brows: 0.8, pose: 'drive'}} />
		</Kart>
	);
};

const DESK_STAND: V3 = [0.45, 0, -3.35]; // behind desk 0, hands land on the desktop
const SHOTS: Shot[] = [
	// l1 "Back in the 1990s, Jensen was just an engineer with a big ambition." - orbit from behind the CRT to his face
	{
		at: 'l1',
		cam: [
			...orbitKeys([0.45, 1.45, -3.35], 2.6, 1.9, -0.7, 0.25, sec('l1'), sec('l1@10'), 5, 48),
			{pos: [0.6, 1.62, -1.6], look: [0.45, 1.55, -3.35], fov: 44, at: 'l1@12'},
		],
		scene: (c) => (
			<Office90 year="1994" f={c.f} game={0}>
				<Puppet3D look={J_YOUNG} position={DESK_STAND} seed={1} state={swap(c, 'l1@11', {eyes: 'dot', mouth: 'flat', brows: 0.3, pose: 'type', face: -0.3}, {eyes: 'happy', mouth: 'grin', brows: -0.3, pose: 'fist', face: 0.1})} />
			</Office90>
		),
	},
	// l2 "He had worked as a dishwasher at Denny's restaurant when he was younger."
	{
		at: 'l2',
		trans: 'whip',
		cam: [
			{pos: [-0.2, 1.75, 0.6], look: [-0.9, 1.25, -2.4], fov: 46, t: 0},
			{pos: [0.4, 1.8, 0.2], look: [-0.8, 1.3, -2.4], fov: 46, at: 'l2@6'},
			{pos: [1.4, 2.4, 1.6], look: [2.4, 3.0, -2.8], fov: 50, at: 'l2@8'},
			{pos: [2.6, 2.0, 3.4], look: [0, 1.5, -2.2], fov: 54, t: 1},
		],
		scene: (c) => (
			<Diner f={c.f}>
				<Puppet3D look={J_DISH} position={[-0.9, 0, -2.5]} seed={1} state={{eyes: 'squeeze', mouth: 'teeth', brows: 0.6, pose: 'type', sweat: 0.8, face: -0.1}} />
				<StickCrowd pts={[{x: 3.6, z: 1.6, ry: 0.4}, {x: 5.6, z: 1.6, ry: -0.3}]} />
			</Diner>
		),
	},
	// l3 "Years later, he met two engineers, Chris Malachowsky and Curtis Priem," - Jensen walks in, camera follows, then slides to each name
	{
		at: 'l3',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [-4.4, 1.8, 3.2], look: [-3.6, 1.4, 0], fov: 48, t: 0},
			{pos: [-1.6, 1.8, 3.6], look: [-1.3, 1.4, 0], fov: 48, at: 'l3@4'},
			{pos: [0.3, 1.75, 3.2], look: [0.3, 1.45, 0], fov: 46, at: 'l3@6'},
			{pos: [1.9, 1.75, 3.2], look: [1.9, 1.45, 0], fov: 46, at: 'l3@9'},
			{pos: [1.2, 2.2, 4.6], look: [0.4, 1.4, 0], fov: 50, t: 1},
		],
		scene: (c) => {
			const w = walkAlong([[-4.5, 0, 0.6], [-1.4, 0, 0.2]], k01(c.f, 0, c.at('l3@5')));
			const arrived = c.f >= c.at('l3@5');
			return (
				<Office90 f={c.f}>
					<Puppet3D look={J_YOUNG} position={w.pos} seed={1} yaw={arrived ? 0 : w.yaw} faceCam={arrived ? 0.8 : 0.15} state={arrived ? {eyes: 'happy', mouth: 'smile', act: 'explain', face: 0.5} : {eyes: 'dot', mouth: 'smile', walk: w.walk}} />
					<Puppet3D look={CHRIS} position={[0.3, 0, 0]} seed={2} state={{eyes: 'dot', mouth: 'smile', act: 'think', face: -0.3}} />
					<Puppet3D look={CURTIS} position={[1.9, 0, 0]} seed={3} state={{eyes: 'happy', mouth: 'grin', act: 'explain', face: -0.4}} />
					{after(c, 'l3@6') && <Label id="n-chris" text="CHRIS MALACHOWSKY" p={[0.3, 2.45, 0]} w={2} h={0.3} bg="#111" fg="#fff" size={0.65} />}
					{after(c, 'l3@9') && <Label id="n-curtis" text="CURTIS PRIEM" p={[1.9, 2.45, 0]} w={1.6} h={0.3} bg="#111" fg="#fff" size={0.65} />}
				</Office90>
			);
		},
	},
	// l4 "and together they started Nvidia in 1993." - low crane up revealing the whiteboard
	{
		at: 'l4',
		cam: [
			{pos: [0.4, 1.0, 3.6], look: [0, 1.5, 0], fov: 50},
			{pos: [0.6, 2.6, 6.8], look: [-0.6, 2.0, -3.5], fov: 54},
		],
		scene: (c) => (
			<Office90 f={c.f} board={after(c, 'l4@4') ? 'NVIDIA\nfounded 1993' : ''} year="1993">
				<Puppet3D look={J_YOUNG} position={[-1.2, 0, 0]} seed={1} state={{eyes: 'happy', mouth: 'grin', act: 'excited', bounce: after(c, 'l4@4') ? Math.abs(Math.sin(c.f * 0.3)) * 0.3 : 0}} />
				<Puppet3D look={CHRIS} position={[0.1, 0, 0.2]} seed={2} state={{eyes: 'happy', mouth: 'grin', act: 'excited'}} />
				<Puppet3D look={CURTIS} position={[1.4, 0, 0]} seed={3} state={{eyes: 'happy', mouth: 'teeth', act: 'proud', face: -0.2}} />
				{after(c, 'l4@4') && <Glow p={[-1.6, 2.4, -4.2]} s={3} c={NV} o={0.35} />}
			</Office90>
		),
	},
	// l5a "Their mission was simple: build powerful graphics chips..." - Jensen holds up the card
	{
		at: 'l5',
		trans: 'zoom',
		cam: orbitKeys([0.45, 1.5, -3.35], 2.2, 1.7, 0.5, -0.4, sec('l5'), sec('l5@8'), 4, 46),
		scene: (c) => (
			<Office90 f={c.f}>
				<Puppet3D look={CURTIS} position={DESK_STAND} seed={3} state={{eyes: 'happy', mouth: 'grin', pose: 'present', face: 0.2}} />
				<GPUCard p={[0.45, 1.2, -2.8]} s={0.13} r={[0.5, 0.2, 0]} fan={c.f * 0.4} />
				<Puppet3D look={J_YOUNG} position={[-1.4, 0, -2.0]} seed={1} state={{eyes: 'happy', mouth: 'smile', act: 'explain', face: 0.6}} />
			</Office90>
		),
	},
	// l5b "...that could make computer games look better." - push into the CRT; graphics improve on "better"
	{
		at: 'l5@8',
		cam: [
			{pos: [0.8, 1.6, -1.2], look: [-0.2, 1.27, -2.5], fov: 44},
			{pos: [-0.2, 1.28, -1.95], look: [-0.2, 1.27, -2.5], fov: 44},
		],
		scene: (c) => <Office90 f={c.f} game={k01(c.f, c.at('l5@12'), c.at('l5@14'))} />,
	},
	// l6 "But their first major product was a disaster."
	{
		at: 'l6',
		trans: 'whip',
		cam: orbitKeys([0, 1.0, 0], 3.6, 1.6, -0.6, 0.3, sec('l6'), sec('l7'), 4, 46),
		scene: (c) => {
			const fail = after(c, 'l6@7');
			return (
				<Studio tint={fail ? '#ff6a6a' : '#ffffff'} alarm={fail ? 1 : 0}>
					<Chip p={[0, 0.85, 0]} s={0.55} title="NV1" sub="1995" glow={fail ? 0.2 : 1} />
					{fail && (
						<>
							<Label id="failed" text="FAILED" p={[0, 1.55, 0.6]} r={[0, 0, -0.2]} w={1.8} h={0.5} bg="transparent" fg="#ff2a2a" size={0.9} border="#ff2a2a" />
							{Array.from({length: 6}, (_, i) => {
								const a = ((c.f * 0.7 + i * 10) % 60) / 60;
								return <Sp key={i} p={[Math.sin(i) * 0.2, 1.0 + a * 1.6, Math.cos(i) * 0.2]} rad={0.08 + a * 0.25} c="#555" opacity={0.7 * (1 - a)} shadow={false} />;
							})}
						</>
					)}
				</Studio>
			);
		},
	},
	// l7 "The technology failed to gain the success they needed," - sales screen drops, team shrugs
	{
		at: 'l7',
		fade: 8,
		cam: [
			{pos: [3.0, 2.3, -0.6], look: [1.6, 2.1, -4.3], fov: 46},
			{pos: [0.4, 1.9, 2.6], look: [0.6, 1.5, -2], fov: 50},
		],
		scene: (c) => (
			<Office90 night year="1996" f={c.f}>
				<group position={[1.6, 2.1, -4.3]}>
					<B s={[2.2, 1.4, 0.05]} c="#0b0e14" />
					<ChartLine pts={[[-0.9, 0.4], [-0.5, 0.3], [-0.2, 0.35], [0.1, 0.0], [0.4, -0.2], [0.8, -0.5]]} k={k01(c.f, 0, c.at('l7@8'))} color="#ff3b3b" p={[0, 0, 0.05]} />
				</group>
				<Puppet3D look={CHRIS} position={[-1.8, 0, -1.4]} seed={2} state={{eyes: 'wide', mouth: 'wavy', brows: -0.8, act: 'worried'}} />
				<Puppet3D look={CURTIS} position={[-0.5, 0, -1.6]} seed={3} state={{eyes: 'dot', mouth: 'frown', brows: -0.7, act: 'ask', face: -0.3}} />
			</Office90>
		),
	},
	// l8 "and by 1996, Nvidia was dangerously close to bankruptcy." - cash counter to $0, push to Jensen
	{
		at: 'l8',
		trans: 'whip',
		cam: [
			{pos: [-1.4, 2.4, -1.2], look: [-1.4, 2.4, -4.3], fov: 46, t: 0},
			{pos: [-0.6, 2.0, -0.6], look: [0.2, 1.6, -3.35], fov: 46, at: 'l8@5'},
			{pos: [0.55, 1.62, -1.8], look: [0.45, 1.55, -3.35], fov: 42, t: 1},
		],
		scene: (c) => {
			const broke = after(c, 'l8@8');
			return (
				<Office90 night year="1996" f={c.f}>
					<Label id="cash" text={`$${countUp(c.f, 0, c.at('l8@8'), 3000000, 0)}`} p={[-1.4, 2.4, -4.3]} w={2.2} h={0.6} bg="#0b0e14" fg={broke ? '#ff3b3b' : '#ffd84a'} size={0.7} glow />
					{broke && <Label id="bankrupt" text="BANKRUPTCY?" p={[0.45, 2.95, -3.35]} w={2.4} h={0.5} bg="#ff2a2a" fg="#fff" size={0.75} />}
					{broke && <Glow p={[0.4, 2, -3]} s={7} c="#ff2a2a" o={0.25} />}
					<Puppet3D look={J_YOUNG} position={DESK_STAND} seed={1} state={swap(c, 'l8@5', {eyes: 'dot', mouth: 'frown', brows: -0.5, pose: 'type'}, {eyes: 'wide', mouth: 'wavy', brows: -1, pose: 'head', sweat: 1, stress: 1})} />
				</Office90>
			);
		},
	},
	// l9a "Imagine that. The company that would eventually help power the world's biggest AI systems..." - fly down the data hall
	{
		at: 'l9',
		trans: 'flash',
		cam: [
			{pos: [-14, 2.2, 0], look: [0, 2.0, 0], fov: 52},
			{pos: [2, 3.5, 0], look: [12, 2, -1], fov: 54, at: 'l9@11'},
			{pos: [8, 6.8, 4], look: [12, 2, -4], fov: 58, t: 1},
		],
		scene: (c) => <DataHall f={c.f} />,
	},
	// l9b "...was once struggling to survive."
	{
		at: 'l9@14',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [1.6, 1.9, -1.0], look: [0.45, 1.4, -3.35], fov: 48},
			{pos: [0.6, 1.65, -1.9], look: [0.45, 1.5, -3.35], fov: 44},
		],
		scene: (c) => (
			<Office90 night year="1996" f={c.f}>
				<Puppet3D look={J_YOUNG} position={DESK_STAND} seed={1} state={{eyes: 'closed', mouth: 'wavy', brows: -0.9, pose: 'head', sweat: 1}} />
			</Office90>
		),
	},
	// l10 "But Jensen refused to give up." - low hero angle, fist
	{
		at: 'l10',
		fade: 4,
		cam: [
			{pos: [0.8, 1.0, -1.6], look: [0.45, 1.6, -3.35], fov: 44},
			{pos: [0.6, 1.1, -2.0], look: [0.45, 1.65, -3.35], fov: 42},
		],
		scene: (c) => (
			<Office90 night year="1996" f={c.f}>
				<Puppet3D look={J_YOUNG} position={DESK_STAND} seed={1} state={{eyes: 'lidded', mouth: 'teeth', brows: 1, pose: 'fist', face: 0.1}} />
			</Office90>
		),
	},
	// l11a "Instead of continuing down the wrong path, Nvidia changed direction..." - Jensen walks to the board and rewrites the plan
	{
		at: 'l11',
		cam: [
			{pos: [2.2, 1.9, 2.2], look: [0, 1.4, -1.4], fov: 52},
			{pos: [0.2, 2.0, -0.6], look: [-1.6, 2.2, -4.0], fov: 48},
		],
		scene: (c) => {
			const w = walkAlong([[2.4, 0, -0.4], [-1.7, 0, -1.5], [-1.7, 0, -3.6]], k01(c.f, 0, c.at('l11@7')));
			const there = c.f >= c.at('l11@7');
			return (
				<Office90 year="1996" f={c.f} board={after(c, 'l11@8') ? 'NV1  ✗\n→ NEW PLAN' : 'NV1 →'}>
					<Puppet3D look={J_YOUNG} position={w.pos} seed={1} yaw={there ? 2.6 : w.yaw} faceCam={there ? 0.35 : 0.1} state={there ? {eyes: 'lidded', mouth: 'smirk', brows: 0.6, pose: 'point', face: -0.5} : {eyes: 'dot', mouth: 'flat', brows: 0.5, walk: w.walk}} />
				</Office90>
			);
		},
	},
	// l11b "...a new graphics chip called the RIVA 128."
	{
		at: 'l11@13',
		trans: 'zoom',
		cam: orbitKeys([0, 1.0, 0], 2.8, 2.2, 0.9, -0.6, sec('l11@13'), sec('l12'), 4, 46),
		scene: (c) => (
			<Studio tint="#c8ffb0">
				<Chip p={[0, 0.85 + Math.sin(c.f * 0.05) * 0.05, 0]} r={[0, c.f * 0.01, 0]} s={0.55} title="RIVA 128" sub="1997" />
			</Studio>
		),
	},
	// l12 "It became a major success and gave the company another chance." - team celebrates around the rising chart
	{
		at: 'l12',
		trans: 'whip',
		cam: [
			{pos: [0.2, 1.8, 3.8], look: [0.4, 1.6, -1.6], fov: 50},
			{pos: [-0.8, 2.3, 5.2], look: [0.6, 1.8, -2.5], fov: 54},
		],
		scene: (c) => (
			<Office90 year="1997" f={c.f} game={1}>
				<group position={[1.6, 2.1, -4.3]}>
					<B s={[2.2, 1.4, 0.05]} c="#0b0e14" />
					<ChartLine pts={[[-0.9, -0.5], [-0.5, -0.3], [-0.1, 0.0], [0.3, 0.25], [0.8, 0.55]]} k={k01(c.f, 0, c.at('l12@5'))} p={[0, 0, 0.05]} />
				</group>
				<Label id="riva-success" text="SUCCESS!" p={[1.6, 3.05, -4.3]} w={1.8} h={0.4} bg={NV} fg="#0b1205" size={0.75} />
				{[
					[J_YOUNG, -1.0, 1],
					[CHRIS, 0.3, 2],
					[CURTIS, 1.6, 3],
				].map(([lk, x, sd]) => (
					<Puppet3D key={sd as number} look={lk as SLook} position={[x as number, 0, -1.2]} seed={sd as number} state={{eyes: 'happy', mouth: 'grin', act: 'excited', bounce: Math.abs(Math.sin(c.f * 0.28 + (sd as number))) * 0.35}} />
				))}
			</Office90>
		),
	},
	// l13 "But Jensen was thinking much bigger than video games."
	{
		at: 'l13',
		trans: 'whip',
		cam: [
			{pos: [0.6, 1.6, -1.9], look: [0.45, 1.6, -3.35], fov: 44},
			{pos: [1.4, 1.3, -0.4], look: [0.45, 2.5, -3.35], fov: 54},
		],
		scene: (c) => {
			const g = ease(k01(c.f, c.at('l13@4'), c.at('l13@6')));
			return (
				<Office90 year="1998" f={c.f} game={1}>
					<Puppet3D look={J_YOUNG} position={DESK_STAND} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.4, browCock: 1, pose: 'think', face: 0.2}} />
					<GPUCard p={[0.45, 2.55 + g * 0.6, -3.35]} s={0.12 + g * 0.35} r={[0.4, c.f * 0.03, 0]} fan={c.f * 0.4} />
					<Glow p={[0.45, 2.65 + g * 0.6, -3.1]} s={1.5 + g * 3} c={NV} o={0.4} />
				</Office90>
			);
		},
	},
	// l14a "In 1999, Nvidia introduced the GPU,"
	{
		at: 'l14',
		trans: 'zoom',
		cam: orbitKeys([0, 1.1, 0], 3.2, 2.6, -0.2, 0.9, sec('l14'), sec('l14@6'), 4, 46),
		scene: (c) => (
			<Studio tint="#d8ffc8">
				<GPUCard p={[0, 1.0, 0]} s={0.75} r={[0, c.f * 0.004, 0]} fan={c.f * 0.5} label="GeForce 256" />
				<Label id="y1999" text="1999" p={[0, 2.6, -0.8]} w={1.6} h={0.6} bg="transparent" fg="#ffffff" size={0.85} glow />
				{after(c, 'l14@5') && <Label id="gpu-big" text="GPU" p={[1.9, 2.0, 0.4]} r={[0, 0.7, 0]} w={1.6} h={0.7} bg="transparent" fg={NV} size={0.9} glow />}
			</Studio>
		),
	},
	// l14b "the graphics processing unit that would eventually become essential to much more than gaming."
	{
		at: 'l14@6',
		cam: [
			{pos: [0, 1.4, 3.0], look: [0, 1.0, 0], fov: 48},
			{pos: [0, 3.2, 7.0], look: [0, 1.8, 0], fov: 54, at: 'l14@17'},
			{pos: [0.4, 3.3, 7.4], look: [0, 1.8, 0], fov: 54, t: 1},
		],
		scene: (c) => (
			<Studio tint="#d8ffc8">
				<GPUCard p={[0, 1.0, 0]} s={0.75} r={[0, c.f * 0.004 + 0.4, 0]} fan={c.f * 0.5} label="GeForce 256" />
				<Label id="gpu-long" text="GRAPHICS PROCESSING UNIT" p={[0, 0.25, 1.3]} w={3.4} h={0.35} bg="transparent" fg="#ffffff" size={0.7} glow />
				{after(c, 'l14@16') &&
					['GAMES', 'SCIENCE', 'AI', 'ROBOTS', 'CARS'].map((t, i) => {
						const a = -1.1 + i * 0.55;
						const pop = ease(k01(c.f, c.at('l14@16') + i * 4, c.at('l14@16') + i * 4 + 6));
						return <Label key={t} id={`use-${t}`} text={t} p={[Math.sin(a) * 2.6, 2.6 + Math.cos(a * 2) * 0.4, -Math.cos(a) * 1.2]} w={1.4 * pop + 0.01} h={0.4 * pop + 0.01} bg="#0b1205" fg={NV} size={0.7} />;
					})}
			</Studio>
		),
	},
	// l15 "Then, in 2006, Jensen made the decision that would change the company's future."
	{
		at: 'l15',
		trans: 'whip',
		cam: [
			{pos: [2.6, 2.0, -0.6], look: [0.45, 1.5, -3.35], fov: 48},
			{pos: [0.6, 1.62, -1.8], look: [0.45, 1.55, -3.35], fov: 44},
		],
		scene: (c) => (
			<Office90 year="2006" f={c.f} game={1}>
				<Puppet3D look={JENSEN} position={DESK_STAND} seed={1} state={swap(c, 'l15@6', {eyes: 'dot', mouth: 'flat', brows: 0.2, pose: 'think', face: 0.2}, {eyes: 'lidded', mouth: 'smirk', brows: 0.8, pose: 'fist'})} />
			</Office90>
		),
	},
	// l16 "He introduced CUDA." - Jensen walks on stage
	{
		at: 'l16',
		trans: 'flash',
		cam: [
			{pos: [0, 1.4, 7.5], look: [0, 2.2, -2], fov: 50},
			{pos: [1.2, 1.7, 4.4], look: [0.6, 2.0, -1], fov: 50},
		],
		scene: (c) => {
			const w = walkAlong([[3.2, 0.8, -0.3], [1.4, 0.8, -0.3]], k01(c.f, 0, c.at('l16@2')));
			return (
				<Studio tint="#d8ffc8">
					<B p={[0, 2.8, -3]} s={[7, 3.6, 0.1]} c="#05070a" />
					<B p={[0, 0.4, -0.8]} s={[8, 0.8, 4]} c="#15181d" />
					<Label id="cuda" text="CUDA" p={[0, 2.9, -2.94]} w={5} h={2} bg="transparent" fg={NV} size={0.8} glow />
					<Glow p={[0, 2.9, -2.6]} s={8} c={NV} o={0.4} />
					<Puppet3D look={JENSEN} position={[w.pos[0], 0.8, w.pos[2]]} seed={1} yaw={c.f < c.at('l16@2') ? w.yaw : 0} faceCam={c.f < c.at('l16@2') ? 0.2 : 0.8} state={c.f < c.at('l16@2') ? {eyes: 'happy', mouth: 'smile', walk: w.walk} : {eyes: 'happy', mouth: 'grin', brows: -0.2, act: 'explain', face: -0.4}} />
					<StickCrowd pts={Array.from({length: 14}, (_, i) => ({x: -3.5 + (i % 7) * 1.1, z: 2.6 + Math.floor(i / 7) * 1.1, ry: Math.PI}))} />
				</Studio>
			);
		},
	},
	// l17 "It was a software platform that allowed developers to use Nvidia GPUs for general purpose computing, including scientific research."
	{
		at: 'l17',
		trans: 'whip',
		cam: [
			{pos: [-2.9, 1.9, -0.6], look: [-2.9, 1.3, -3.0], fov: 48, t: 0},
			{pos: [-2.3, 1.6, -1.4], look: [-2.75, 1.1, -2.4], fov: 44, at: 'l17@10'},
			{pos: [0.3, 1.9, -0.6], look: [0.3, 1.3, -3.0], fov: 48, at: 'l17@13'},
			{pos: [3.0, 2.0, 0.6], look: [3.2, 1.7, -1.8], fov: 48, at: 'l17@17'},
			{pos: [3.6, 2.2, 1.0], look: [3.2, 1.9, -1.8], fov: 48, t: 1},
		],
		scene: (c) => (
			<Lab>
				<Puppet3D look={DEV1} position={[-2.85, 0, -3.15]} seed={4} state={{eyes: 'dot', mouth: 'smile', pose: 'type', face: -0.2}} />
				<Puppet3D look={DEV2} position={[0.35, 0, -3.15]} seed={5} state={{eyes: 'happy', mouth: 'grin', pose: 'type', face: 0.2}} />
				<Puppet3D look={SCI} position={[3.2, 0, -1.2]} seed={6} state={{eyes: 'wide', mouth: 'o', act: 'explain', face: 0.2}} />
				{after(c, 'l17@3') && <Label id="code" text={'kernel<<<>>>\n// GPU code'} p={[-3.5, 1.3, -2.71]} w={0.74} h={0.44} bg="#0b1220" fg={NV} size={0.4} glow />}
				{after(c, 'l17@16') &&
					Array.from({length: 20}, (_, i) => {
						const a = i * 0.6 + c.f * 0.05;
						return (
							<group key={i}>
								<Sp p={[3.2 + Math.cos(a) * 0.35, 1.4 + i * 0.07, -2.0 + Math.sin(a) * 0.35]} rad={0.05} c="#5fe3ff" e="#5fe3ff" ei={1.5} shadow={false} />
								<Sp p={[3.2 - Math.cos(a) * 0.35, 1.4 + i * 0.07, -2.0 - Math.sin(a) * 0.35]} rad={0.05} c={NV} e={NV} ei={1.5} shadow={false} />
							</group>
						);
					})}
			</Lab>
		),
	},
	// l18 "At the time, many people didn't understand how important this would become."
	{
		at: 'l18',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [-6, 1.9, 6], look: [-2, 1.3, 0], fov: 50},
			{pos: [4, 2.6, 7], look: [1, 1.3, -1], fov: 52},
		],
		scene: (c) => (
			<group>
				<LowLights bg="#cfd8e3" />
				<GradSky top="#9fb3cc" mid="#dbe4ee" bottom="#e6ecf2" />
				<PGround id="concrete_floor_02" size={[60, 60]} rep={[12, 12]} />
				<StickCrowd pts={Array.from({length: 24}, (_, i) => ({x: -6 + (i % 8) * 1.6, z: -Math.floor(i / 8) * 1.5, ry: Math.sin(i) * 0.4}))} />
				<Puppet3D look={DEV2} position={[-1.5, 0, 1.6]} seed={5} state={{eyes: 'dot', mouth: 'flat', brows: -0.5, act: 'ask', face: 0.3}} />
				<Puppet3D look={MSFT} position={[1.4, 0, 1.7]} seed={8} state={{eyes: 'lidded', mouth: 'frown', brows: 0.3, act: 'ask', face: -0.3}} />
				{Array.from({length: 10}, (_, i) => (
					<Label key={i} id={`q-${i % 2}`} text="?" p={[-6 + i * 1.4, 2.3 + Math.sin(c.f * 0.1 + i) * 0.1, -0.2 - (i % 3) * 1.5]} w={0.5} h={0.6} bg="transparent" fg="#e8334a" size={0.95} />
				))}
			</group>
		),
	},
	// l19-l20 "But Jensen was making a long term bet. He was preparing Nvidia for a future..." - orbit behind him to reveal the city
	{
		at: 'l19',
		trans: 'zoom',
		cam: [
			{pos: [0.6, 1.6, 2.0], look: [0, 1.5, 0], fov: 44, t: 0},
			...orbitKeys([0, 1.5, 0], 3.0, 1.8, 0.2, 2.6, sec('l20'), sec('l20@8'), 4, 50),
			{pos: [0.8, 2.6, -4.5], look: [0, 6, -40], fov: 56, t: 1},
		],
		scene: (c) => (
			<FutureCity>
				<Puppet3D look={JENSEN} position={[0, 0, 0]} seed={1} state={swap(c, 'l20', {eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, act: 'proud', face: 0.3}, {eyes: 'happy', mouth: 'smile', brows: -0.2, pose: 'point', face: -0.2})} />
				{after(c, 'l19@4') && <Label id="bet" text="ALL IN: GPU COMPUTING" p={[0, 2.7, -0.3]} w={3.2} h={0.45} bg={NV} fg="#0b1205" size={0.7} />}
			</FutureCity>
		),
	},
	// l21 "Then came 2012."
	{
		at: 'l21',
		trans: 'flash',
		cam: [
			{pos: [-2, 1.2, 9], look: [0, 1.6, 0], fov: 50},
			{pos: [0.5, 1.7, 5.2], look: [0, 1.6, 0], fov: 50},
		],
		scene: () => (
			<group>
				<color attach="background" args={['#05070a']} />
				<Stars n={1200} />
				<ambientLight intensity={0.5} />
				<Label id="y2012" text="2012" p={[0, 1.6, 0]} w={5} h={1.8} bg="transparent" fg={NV} size={0.9} glow />
				<Glow p={[0, 1.6, -0.3]} s={9} c={NV} o={0.4} />
			</group>
		),
	},
	// l22a "Researchers used Nvidia GPUs to train AlexNet," - orbit the researchers at the GPU rig
	{
		at: 'l22',
		trans: 'zoom',
		cam: orbitKeys([0.3, 1.3, -2.6], 2.6, 1.8, 0.6, -0.5, sec('l22'), sec('l22@7'), 4, 48),
		scene: (c) => (
			<Lab night>
				<Puppet3D look={SCI} position={[0.35, 0, -3.15]} seed={6} state={{eyes: 'dot', mouth: 'smile', pose: 'type', face: 0.2}} />
				<Puppet3D look={DEV1} position={[1.4, 0, -1.4]} seed={4} state={{eyes: 'happy', mouth: 'grin', act: 'explain', face: -0.4}} />
				<GPUCard p={[0.5, 1.0, -2.3]} s={0.18} r={[0, 0.4, 0]} fan={c.f * 0.6} />
				<GPUCard p={[0.7, 1.08, -2.3]} s={0.18} r={[0, 0.4, 0]} fan={c.f * 0.6} />
				{after(c, 'l22@6') && <Label id="alexnet" text="ALEXNET" p={[0.3, 2.6, -2.6]} w={2.2} h={0.5} bg="transparent" fg="#ffffff" size={0.85} glow />}
			</Lab>
		),
	},
	// l22b "a groundbreaking neural network that helped spark the modern AI boom." - crane up into the glowing network, it bursts
	{
		at: 'l22@7',
		cam: [
			{pos: [0, 2.0, 2.2], look: [0, 3.0, -2.2], fov: 52},
			{pos: [0, 3.0, 7.5], look: [0, 3.0, -2.2], fov: 58},
		],
		scene: (c) => (
			<Lab night>
				<Puppet3D look={SCI} position={[-1.4, 0, -1.0]} seed={6} state={{eyes: 'wide', mouth: 'open', act: 'excited', face: 0.3}} />
				<Puppet3D look={DEV1} position={[0, 0, -1.0]} seed={4} state={{eyes: 'happy', mouth: 'grin', act: 'excited'}} />
				<Puppet3D look={DEV2} position={[1.4, 0, -1.0]} seed={5} state={{eyes: 'wide', mouth: 'o', act: 'worried', face: -0.3}} />
				<NeuralNet p={[0, 3.0, -2.2]} s={0.9} act={k01(c.f, 0, c.at('l22@11'))} boom={ease(k01(c.f, c.at('l22@13'), c.at('l22@16')))} />
			</Lab>
		),
	},
	// l23 "Suddenly, the technology Nvidia had spent years developing became incredibly valuable."
	{
		at: 'l23',
		trans: 'whip',
		cam: orbitKeys([0, 1.4, 0], 4.6, 2.0, -0.3, 0.5, sec('l23'), sec('l24'), 5, 50, 1.6),
		scene: (c) => {
			const up = k01(c.f, c.at('l23@7'), c.at('l23@10'));
			return (
				<Studio tint="#ffe9a0">
					<GPUCard p={[0, 1.0, 0]} s={0.6} r={[0, c.f * 0.01, 0]} fan={c.f * 0.5} shroud={up > 0.5 ? '#c9a227' : '#2a2d33'} />
					<group position={[0, 2.6, -1.6]}>
						<ChartLine pts={[[-2, -1], [-1.4, -0.9], [-0.8, -0.7], [-0.2, -0.4], [0.4, 0.2], [1.0, 0.9], [1.6, 1.8]]} k={up} />
					</group>
					{up > 0.6 && <MoneyPile p={[2.4, 0, 0.6]} grow={(up - 0.6) * 2.5} size={5} />}
				</Studio>
			);
		},
	},
	// l24 "And when companies started racing to build artificial intelligence, they needed enormous computing power."
	{
		at: 'l24',
		trans: 'whip',
		cam: followKeys(sec('l24'), sec('l25') + 0.4, 1, 0.158, [5, 1.6, -3], [0, 0.9, 0], 52),
		scene: (c) => {
			const abs = sec('l24') + c.f / 30;
			return (
				<Track>
					{RACERS.map((r, i) => (
						<Racer key={r.label} abs={abs} {...r} seed={10 + i} />
					))}
				</Track>
			);
		},
	},
	// l25 "That's where Nvidia came in." - swing to Jensen at the Nvidia pit garage
	{
		at: 'l25',
		fade: 0,
		cam: [
			{pos: [9, 2.6, 14], look: [1, 1.8, 3], fov: 52},
			{pos: [2.5, 2.2, 10.5], look: [0.3, 1.7, 3.5], fov: 50},
		],
		scene: () => (
			<Track>
				<Puppet3D look={JENSEN} position={[0.5, 0, 4.4]} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, act: 'proud', face: 0.1}} />
			</Track>
		),
	},
	// l26 "OpenAI, Microsoft, Meta and countless other companies began investing heavily..." - customers walk in and carry GPU boxes out
	{
		at: 'l26',
		trans: 'whip',
		cam: [
			{pos: [-6.5, 2.0, 9.6], look: [-4.5, 1.4, 4.6], fov: 50, t: 0},
			{pos: [-2.2, 2.0, 9.8], look: [-1.8, 1.4, 4.6], fov: 50, at: 'l26@1'},
			{pos: [1.4, 2.0, 9.8], look: [1.0, 1.4, 4.6], fov: 50, at: 'l26@2'},
			{pos: [5, 3.6, 15], look: [0, 1.4, 3], fov: 54, at: 'l26@4'},
			{pos: [0.8, 2.6, 11.5], look: [0, 2.0, 2.5], fov: 52, at: 'l26@13'},
			{pos: [0.6, 2.8, 11], look: [0, 2.2, 2.5], fov: 52, t: 1},
		],
		scene: (c) => {
			const pay = k01(c.f, c.at('l26@8'), c.at('l26@15'));
			const go = k01(c.f, 0, c.dur);
			return (
				<Track>
					{[
						[OPENAI, -4.5],
						[MSFT, -1.8],
						[META, 1.0],
					].map(([lk, x], i) => {
						const w = walkAlong([[(x as number) - 2.5, 0, 7.5], [x as number, 0, 4.6], [(x as number) + 0.3, 0, 3.2]], Math.min(1, go * 2.2 - i * 0.15));
						const walking = go * 2.2 - i * 0.15 < 1;
						return (
							<group key={i}>
								<Puppet3D look={lk as SLook} position={w.pos} seed={20 + i} yaw={walking ? w.yaw : 0} faceCam={walking ? 0.2 : 0.8} state={walking ? {eyes: 'happy', mouth: 'grin', walk: w.walk, pose: 'hold'} : {eyes: 'happy', mouth: 'grin', act: 'excited'}} />
								{!walking && <PH id="cardboard_box_01" position={[w.pos[0] + 0.6, 0, w.pos[2] + 0.2]} scale={1.3} />}
							</group>
						);
					})}
					<StickCrowd pts={Array.from({length: 18}, (_, i) => ({x: 4.6 + (i % 6) * 1.3, z: 4.4 + Math.floor(i / 6) * 1.2, ry: -0.6}))} />
					<Puppet3D look={JENSEN} position={[-0.2, 0, 2.9]} seed={1} state={{eyes: 'happy', mouth: 'grin', act: 'explain'}} />
					{pay > 0 && <MoneyPile p={[3.4, 0, 3.2]} grow={pay} size={6} />}
					{after(c, 'l26@15') && <Label id="powered" text="POWERED BY NVIDIA" p={[0, 3.8, 2.1]} w={4.2} h={0.6} bg="transparent" fg={NV} size={0.8} glow />}
				</Track>
			);
		},
	},
	// l27-l28 "But here is where the story gets even more interesting. Nvidia isn't just selling chips anymore."
	{
		at: 'l27',
		trans: 'zoom',
		cam: [
			{pos: [0.4, 1.7, 1.6], look: [0, 1.35, -1.2], fov: 46},
			{pos: [1.4, 1.9, 2.8], look: [0, 1.4, -1.2], fov: 48},
		],
		scene: (c) => (
			<Studio tint="#ffffff">
				<pointLight position={[0, 2.6, 0.6]} intensity={14} distance={8} color="#f2fff0" />
				<B p={[0, 0.5, -0.8]} s={[2.6, 1.0, 0.8]} c="#1a1d22" metal={0.4} />
				<Label id="chipshop" text="CHIPS FOR SALE" p={[0, 0.6, -0.39]} w={2.4} h={0.4} bg="#0b0e14" fg={NV} size={0.75} glow />
				{after(c, 'l28@3') && <B p={[0, 0.62, -0.36]} r={[0, 0, -0.25]} s={[2.6, 0.08, 0.02]} c="#ff2a2a" e="#ff2a2a" ei={1.2} shadow={false} />}
				<GPUCard p={[-0.6, 1.05, -0.8]} s={0.16} />
				<GPUCard p={[0.6, 1.05, -0.8]} s={0.16} />
				<Puppet3D look={JENSEN} position={[0, 0, -1.6]} seed={1} state={swap(c, 'l28', {eyes: 'lidded', mouth: 'smirk', brows: 0.5, browCock: 1, act: 'explain'}, {eyes: 'lidded', mouth: 'smirk', brows: 0.6, act: 'ask'})} />
			</Studio>
		),
	},
	// l29 "It's building entire computing systems, software platforms and networking technology designed to power the AI revolution."
	{
		at: 'l29',
		trans: 'whip',
		cam: [
			{pos: [-14, 1.9, 0], look: [-8, 1.6, -1.6], fov: 52, t: 0},
			{pos: [-6, 1.9, 0], look: [-2, 1.4, -1.6], fov: 52, at: 'l29@3'},
			{pos: [1, 1.9, 0], look: [3.5, 1.6, 0], fov: 50, at: 'l29@5'},
			{pos: [8, 2.4, 0], look: [14, 2.55, -1.6], fov: 50, at: 'l29@8'},
			{pos: [10, 6.5, 6], look: [4, 1.5, -4], fov: 58, at: 'l29@14'},
			{pos: [10.5, 6.8, 6.5], look: [4, 1.5, -4], fov: 58, t: 1},
		],
		scene: (c) => {
			const w = walkAlong([[-10, 0, 0], [6, 0, 0]], k01(c.f, 0, c.at('l29@10')));
			return (
				<DataHall f={c.f}>
					<Puppet3D look={JENSEN} position={w.pos} seed={1} yaw={w.yaw} faceCam={0.25} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.4, walk: w.walk}} />
					{after(c, 'l29@5') && (
						<group position={[3.5, 1.6, 0]}>
							<B s={[1.6, 1.0, 0.05]} c="#05080a" />
							<Label id="sw" text={'CUDA • AI SOFTWARE'} p={[0, 0, 0.03]} w={1.5} h={0.5} bg="transparent" fg={NV} size={0.6} glow />
						</group>
					)}
					{after(c, 'l29@14') && <Label id="airev" text="AI REVOLUTION" p={[2, 5.8, -4]} w={5} h={0.9} bg="transparent" fg="#ffffff" size={0.8} glow />}
				</DataHall>
			);
		},
	},
	// l30 "And now, competitors like AMD, Google and Amazon are working to reduce their dependence on Nvidia."
	{
		at: 'l30',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [-2.9, 1.9, -0.6], look: [-2.85, 1.3, -3.15], fov: 48, t: 0},
			{pos: [-2.7, 1.8, -1.0], look: [-2.85, 1.3, -3.15], fov: 46, at: 'l30@4'},
			{pos: [0.4, 1.8, -1.0], look: [0.35, 1.3, -3.15], fov: 46, at: 'l30@5'},
			{pos: [3.5, 1.8, -1.0], look: [3.55, 1.3, -3.15], fov: 46, at: 'l30@7'},
			{pos: [0, 2.6, 4.5], look: [0, 2.2, -4], fov: 54, at: 'l30@13'},
			{pos: [0, 2.8, 5.2], look: [0, 2.4, -4], fov: 54, t: 1},
		],
		scene: (c) => (
			<Lab>
				{[
					[AMD, -2.85, 'AMD', '#d6262f'],
					[GOOGLE, 0.35, 'TPU', '#4285f4'],
					[AMAZON, 3.55, 'AWS', '#ff9900'],
				].map(([lk, x, chip, col], i) => (
					<group key={i}>
						<Puppet3D look={lk as SLook} position={[x as number, 0, -3.15]} seed={30 + i} state={after(c, 'l30@13') ? {eyes: 'lidded', mouth: 'frown', brows: 0.9, act: 'think'} : {eyes: 'squeeze', mouth: 'teeth', brows: 0.7, pose: 'type'}} />
						<Chip p={[(x as number) - 0.1, 0.98, -2.2]} s={0.18} title={chip as string} color={col as string} glow={0.6} />
					</group>
				))}
				{after(c, 'l30@13') && (
					<>
						<Label id="dep" text="NVIDIA" p={[0, 3.2, -4.35]} w={4} h={1.0} bg="transparent" fg={NV} size={0.85} glow />
						<Glow p={[0, 3.2, -4]} s={7} c={NV} o={0.35} />
					</>
				)}
			</Lab>
		),
	},
	// l31 "Because whoever controls the computing infrastructure has an enormous influence over the future of artificial intelligence."
	{
		at: 'l31',
		trans: 'zoom',
		cam: [...orbitKeys([0, 1.6, 0], 5.2, 2.2, -0.8, 0.9, sec('l31'), sec('l31@11'), 5, 48), {pos: [0, 5.5, 9], look: [0, 2.2, 0], fov: 54, t: 1}],
		scene: (c) => (
			<Studio tint="#d8ffc8">
				<Chip p={[0, 0.85, 0]} s={1.2} title="NVIDIA" sub="AI COMPUTE" r={[0, c.f * 0.004, 0]} />
				<group position={[0, 2.9 + Math.sin(c.f * 0.06) * 0.1, 0]} rotation={[0, c.f * 0.02, 0]}>
					<Cy rt={0.6} rb={0.6} h={0.4} c="#e8b923" metal={0.9} rough={0.2} />
					{Array.from({length: 6}, (_, i) => {
						const a = (i / 6) * Math.PI * 2;
						return <Sp key={i} p={[Math.cos(a) * 0.55, 0.35, Math.sin(a) * 0.55]} rad={0.1} c="#e8b923" metal={0.9} rough={0.2} />;
					})}
				</group>
				<Glow p={[0, 2.9, 0]} s={3} c="#ffd84a" o={0.4} />
				<Puppet3D look={JENSEN} position={[2.0, 0, 0.9]} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, act: 'proud', face: -0.4}} />
				{after(c, 'l31@12') && <Label id="futureai" text="THE FUTURE OF AI" p={[0, 4.3, 0]} w={4} h={0.6} bg="transparent" fg="#ffffff" size={0.8} glow />}
			</Studio>
		),
	},
	// l32-l33 "Jensen Huang spent decades building technology for a future that hadn't arrived yet. And when that future finally came, Nvidia was already there."
	{
		at: 'l32',
		trans: 'whip',
		cam: [
			{pos: [-10, 2.2, 5], look: [-8, 1.4, 0], fov: 52, t: 0},
			{pos: [-2, 2.2, 5], look: [0, 1.4, 0], fov: 52, at: 'l32@11'},
			{pos: [6, 2.4, 6], look: [9, 2.2, -1], fov: 52, at: 'l33@4'},
			{pos: [7.2, 2.0, 4.5], look: [9.5, 1.7, 0], fov: 48, at: 'l33@8'},
			{pos: [7.5, 2.1, 4.8], look: [9.5, 1.8, 0], fov: 48, t: 1},
		],
		scene: (c) => {
			const k = ease(k01(c.f, 0, c.at('l33@4')));
			const w = walkAlong([[-9, 0, 0], [9.5, 0, 0]], k);
			const gate = ease(k01(c.f, c.at('l33@3'), c.at('l33@6')));
			return (
				<FutureCity>
					<PB id="clean_asphalt" p={[0, 0.02, 0]} s={[30, 0.04, 3]} rep={[8, 1]} c="#c0c0c8" shadow={false} />
					{['1993', '1999', '2006', '2012'].map((y, i) => (
						<group key={y} position={[-7 + i * 4, 0, -1.8]}>
							<Cy p={[0, 0.9, 0]} rt={0.05} h={1.8} c="#ddd" />
							<Label id={`ms-${y}`} text={y} p={[0, 1.9, 0.02]} w={1.2} h={0.45} bg="#111" fg={NV} size={0.7} glow />
						</group>
					))}
					<group position={[10, 0, -0.5]} scale={[1, Math.max(0.01, gate), 1]}>
						<B p={[-1.6, 1.8, 0]} s={[0.3, 3.6, 0.3]} c="#222" e={NV} ei={0.6} />
						<B p={[1.6, 1.8, 0]} s={[0.3, 3.6, 0.3]} c="#222" e={NV} ei={0.6} />
						<B p={[0, 3.7, 0]} s={[3.6, 0.4, 0.3]} c="#222" e={NV} ei={0.6} />
						<Label id="ai-era" text="AI ERA" p={[0, 3.7, 0.16]} w={2.4} h={0.36} bg="transparent" fg="#ffffff" size={0.85} glow />
						<Glow p={[0, 2, 0]} s={5} c={NV} o={0.35} />
					</group>
					<Puppet3D look={JENSEN} position={w.pos} seed={1} yaw={k < 1 ? w.yaw : 0} faceCam={k < 1 ? 0.2 : 0.8} state={k < 1 ? {eyes: 'lidded', mouth: 'smirk', brows: 0.5, walk: w.walk} : {eyes: 'happy', mouth: 'grin', brows: -0.3, act: 'proud', face: -0.4}} />
					{after(c, 'l33@6') && <StickCrowd pts={Array.from({length: 6}, (_, i) => ({x: 1 + i * 0.9, z: 1.2 + (i % 2) * 0.6, ry: Math.PI / 2}))} />}
				</FutureCity>
			);
		},
	},
	// l34 "The company that nearly went bankrupt is now at the center of one of the biggest technological races in human history." - crane orbit over the stadium
	{
		at: 'l34',
		trans: 'flash',
		cam: orbitKeys([0, 0, 0], 42, 26, -0.4, 0.9, sec('l34'), sec('l35'), 6, 54, 1),
		scene: (c) => {
			const abs = sec('l34') + c.f / 30;
			return (
				<Track focus={[0, 0, 0]}>
					{RACERS.map((r, i) => (
						<Racer key={r.label} abs={abs} {...r} seed={10 + i} />
					))}
					<Racer abs={abs} look={JENSEN} c={NV} label="NVIDIA" lane={-2} speed={0.17} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, pose: 'drive'}} />
				</Track>
			);
		},
	},
	// l35 "And the biggest question is no longer how Nvidia became so powerful." - chase cam
	{
		at: 'l35',
		trans: 'whip',
		cam: followKeys(sec('l35'), sec('l36') + 0.4, -2, 0.17, [-2.5, 1.3, -6], [0, 0.9, 0], 52),
		scene: (c) => {
			const abs = sec('l35') + c.f / 30;
			return (
				<Track>
					<Racer abs={abs} look={JENSEN} c={NV} label="NVIDIA" lane={-2} speed={0.17} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'drive'}} />
					{CHASERS.map((r, i) => (
						<Racer key={r.label} abs={abs} {...r} seed={30 + i} state={{eyes: 'squeeze', mouth: 'teeth', brows: 1, pose: 'drive', sweat: 1}} />
					))}
				</Track>
			);
		},
	},
	// l36 "It's this: can anyone actually catch up?" - cut to the front: Nvidia leads, rivals chase behind
	{
		at: 'l36',
		fade: 0,
		cam: followKeys(sec('l36'), sec('l36$') + 1, -2, 0.17, [1.2, 1.9, 6.5], [0, 1.4, 0], 50),
		scene: (c) => {
			const abs = sec('l36') + c.f / 30;
			return (
				<Track>
					<Racer abs={abs} look={JENSEN} c={NV} label="NVIDIA" lane={-2} speed={0.17} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'drive'}} />
					{CHASERS.map((r, i) => (
						<Racer key={r.label} abs={abs} {...r} seed={30 + i} state={{eyes: 'squeeze', mouth: 'teeth', brows: 1, pose: 'drive', sweat: 1}} />
					))}
					{after(c, 'l36@2') && (
						<group position={[...((): V3 => {
							const [x, z] = ovalAt(kartT(abs, -2, 0.17));
							return [x, 2.3, z];
						})()]} rotation={[0, ovalAt(kartT(abs, -2, 0.17))[2], 0]}>
							<Label id="catchup2" text="CAN ANYONE CATCH UP?" w={3.4} h={0.55} bg="transparent" fg="#ffd84a" size={0.8} glow />
						</group>
					)}
				</Track>
			);
		},
	},
];

export const Nvidia: React.FC = () => (
	<EpisodeFrame>
		<Preload
			pbr={[
				['dirty_carpet', [6, 5]],
				['floor_tiles_02', [6, 5]],
				['long_white_tiles', [6, 2]],
				['laminate_floor_02', [6, 5]],
				['concrete_floor_02', [16, 8]],
				['concrete_floor_02', [12, 12]],
				['aerial_grass_rock', [60, 60]],
				['clean_asphalt', [40, 40]],
				['clean_asphalt', [8, 1]],
			]}
			models={['metal_office_desk', 'Television_01', 'desk_lamp_arm_01', 'office_notepads', 'stationery_supplies', 'wooden_bookshelf_worn', 'potted_plant_02', 'cardboard_box_01', 'electric_stove', 'pot_enamel_01', 'classic_laptop']}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={56} stroke={10} top="68%" highlight={false} />
		<Audio src={staticFile('nvidia/voice.wav')} />
	</EpisodeFrame>
);

void Trees;
