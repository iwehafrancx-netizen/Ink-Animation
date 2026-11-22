/**
 * "Zuckerberg vs Musk: AI on Earth or in Space?" (user voiceover, tightened)
 * Connected worlds so the camera glides instead of cutting:
 *   EARTH CAMPUS: Meta data center (real concrete / metal / grass textures) next to Musk's launch site
 *   SERVER HALL : racks with blinking lights, company stickmen, power meter, cooling fans
 *   SPACE       : textured Earth, satellites, rocket stage, puzzle-piece merger, orbital data center
 */
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SState} from '../../engine/draw/stickman';
import {B, Cy, Glow, Label, LowLights, Sp, StickCrowd, Trees, Truck, V3, countUp, randItems} from '../../engine/low/Kit';
import {Earth, LaunchTower, PB, PGround, PuzzlePiece, Racks, Rocket, Satellite, SpaceLights, Stars} from '../../engine/low/Space';
import {HdriEnv, Preload} from '../../engine/real/assets';
import {Puppet3D} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/ai-space/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const AI_SPACE_FRAMES = tl.totalFrames + 15;

// ---------------- CAST ----------------
const ZUCK: SLook = {shirt: '#8d939c', outfit: 'tee', hair: 'curly', hairColor: '#5a3a22', hat: 'none'};
const MUSK: SLook = {shirt: '#16181d', outfit: 'tee', hair: 'short', hairColor: '#2a1d14', hat: 'none', logo: 'X', accent: '#ffffff'};
const OPENAI: SLook = {shirt: '#1d1d1f', outfit: 'tee', hair: 'short', hairColor: '#3a2a1a', hat: 'none', logo: 'OpenAI', accent: '#ffffff', glasses: true};
const GOOGLE: SLook = {shirt: '#f4f4f4', outfit: 'tee', hair: 'mop', hairColor: '#1d1a16', hat: 'none', logo: 'G', accent: '#4285f4'};
const META: SLook = {shirt: '#1f5fd6', outfit: 'tee', hair: 'curly', hairColor: '#5a3a22', hat: 'none', logo: 'Meta', accent: '#ffffff'};
const ASTRO: SLook = {shirt: '#eeeeee', outfit: 'tee', hair: 'bald', hairColor: '#111', hat: 'none', logo: 'X', accent: '#16181d'};

const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);

/** Fog that can fill the frame with white cloud (used when the camera rises into the sky). */
const CloudFog: React.FC<{k: number; color?: string}> = ({k, color = '#eef3f8'}) => {
	const {scene} = useThree();
	scene.fog = new THREE.Fog(color, 80 * (1 - k) + 0.5, 320 * (1 - k) + 2);
	return null;
};

// ---------------- WORLD: EARTH CAMPUS ----------------
const MetaDC: React.FC<{p: V3; h?: number; sign?: boolean}> = ({p, h = 11, sign = true}) => (
	<group position={p}>
		<PB id="brushed_concrete" p={[0, h / 2, 0]} s={[44, h, 24]} rep={[8, 2]} c="#e6e6e6" />
		<PB id="box_profile_metal_sheet" p={[0, h + 0.12, 0]} s={[44.4, 0.25, 24.4]} rep={[10, 6]} c="#c9ccd1" metal={0.5} rough={0.6} />
		<B p={[0, 3.2, 12.05]} s={[32, 2.6, 0.12]} c="#1c2733" metal={0.6} rough={0.15} />
		<B p={[0, 1.3, 12.05]} s={[4, 2.6, 0.14]} c="#2b3a4a" metal={0.5} rough={0.2} />
		{Array.from({length: 10}, (_, i) => (
			<group key={i} position={[-18 + i * 4, h + 0.9, -4 + (i % 2) * 6]}>
				<B s={[3, 1.5, 3]} c="#b7bcc4" metal={0.5} rough={0.5} />
				<Cy p={[0, 0.78, 0]} rt={1.1} h={0.1} c="#3a3f47" />
			</group>
		))}
		{sign && (
			<>
				<Label id="meta-sign" text="META" p={[0, h - 2.6, 12.1]} w={12} h={3.2} bg="transparent" fg="#2f80ff" size={0.9} glow />
				<Glow p={[0, h - 2.6, 12.4]} s={14} c="#2f80ff" o={0.35} />
			</>
		)}
	</group>
);

const Campus: React.FC<{focus?: V3; children?: React.ReactNode; growH?: number}> = ({focus = [0, 0, 0], children, growH = 11}) => {
	const trees = useMemo(() => randItems(60, 3, -130, 80, -60, -32, 1.6, 2.6), []);
	const roadTrees = useMemo(() => Array.from({length: 18}, (_, i) => ({x: -120 + i * 12, z: 14.5, s: 1.2 + (i % 3) * 0.2})).filter((t) => t.x < -20), []);
	return (
		<group>
			<HdriEnv time="day" focus={focus} area={34} fog={false} />
			<PGround id="aerial_grass_rock" p={[0, 0, 0]} size={[600, 600]} rep={[120, 120]} c="#b6c99a" />
			<PB id="clean_asphalt" p={[-20, 0.02, 8]} s={[300, 0.05, 8]} rep={[60, 2]} c="#9a9a9a" shadow={false} />
			{Array.from({length: 40}, (_, i) => (
				<B key={i} p={[-160 + i * 8, 0.06, 8]} s={[3, 0.02, 0.18]} c="#f2f2f2" shadow={false} />
			))}
			<PB id="concrete_floor_02" p={[0, 0.03, 0]} s={[46, 0.05, 9]} rep={[10, 2]} shadow={false} />
			<MetaDC p={[0, 0, -17]} />
			{/* other data centers along the road (one still being built) */}
			<MetaDC p={[-100, 0, -17]} sign={false} />
			<group>
				<PB id="brushed_concrete" p={[-55, growH / 2, -17]} s={[40, Math.max(0.1, growH), 22]} rep={[8, 2]} c="#dedede" />
				{[-62, -48].map((x) => (
					<group key={x} position={[x, 0, -2]}>
						<B p={[0, 12, 0]} s={[0.8, 24, 0.8]} c="#f2b632" metal={0.4} />
						<B p={[3, 24, 0]} s={[14, 0.7, 0.7]} c="#f2b632" metal={0.4} />
						<Cy p={[7, 20, 0]} rt={0.03} h={8} c="#222" />
						<B p={[7, 15.6, 0]} s={[1.8, 1, 1.2]} c="#2a2e36" metal={0.6} />
					</group>
				))}
			</group>
			<PB id="concrete_floor_02" p={[-55, 0.03, 0]} s={[44, 0.05, 9]} rep={[10, 2]} shadow={false} />
			<Truck p={[-62, 0, 1]} ry={0.2} c="#f2b632" logo="BUILD" />
			{/* Musk's launch site */}
			<PB id="concrete_floor_02" p={[44, 0.15, -8]} s={[26, 0.3, 24]} rep={[6, 6]} />
			<LaunchTower p={[49.5, 0.3, -10]} />
			<Trees items={trees} crown="#4f8a3a" />
			<Trees items={roadTrees} crown="#5a9a40" />
			{children}
		</group>
	);
};

// ---------------- WORLD: SERVER HALL ----------------
const Hall: React.FC<{f: number; power: string; children?: React.ReactNode}> = ({f, power, children}) => {
	const fanA = f * 0.35;
	return (
		<group>
			<LowLights bg="#0d1016" sky="#cfe0ff" ground="#262a33" sun="#e8f0ff" sunI={1.1} sunDir={[0.2, 1, 0.3]} hemiI={0.9} area={16} fog={['#0d1016', 20, 70]} />
			<PGround id="concrete_floor_02" p={[0, 0, 0]} size={[80, 40]} rep={[16, 8]} c="#a9adb5" />
			<B p={[0, 3.8, -11]} s={[80, 7.6, 0.2]} c="#1c2029" />
			<B p={[0, 7.6, 0]} s={[80, 0.2, 40]} c="#14171e" shadow={false} />
			{[-9, -3, 3, 9].map((z) => (
				<B key={z} p={[0, 7.3, z]} s={[60, 0.08, 0.3]} c="#ffffff" e="#e6f2ff" ei={2.2} shadow={false} />
			))}
			<Racks
				rows={[
					[-20, -1.6, 54],
					[-20, -4.8, 54],
					[-20, -8, 54],
					[-20, 5.5, 54],
				]}
			/>
			{/* cable trays */}
			{[-1.6, -4.8, -8].map((z) => (
				<B key={z} p={[0, 3.1, z]} s={[41, 0.08, 0.6]} c="#f2b632" metal={0.4} shadow={false} />
			))}
			{[
				[-3, 'OPENAI', '#ffffff'],
				[0, 'GOOGLE', '#5aa0ff'],
				[3, 'META', '#2f80ff'],
			].map(([x, t, col]) => (
				<group key={t as string}>
					<Label id={`hall-${t}`} text={t as string} p={[x as number, 3.6, -1.05]} w={2.6} h={0.7} bg="#0b0e14" fg={col as string} size={0.75} glow />
					<Glow p={[x as number, 3.6, -0.9]} s={2.6} c={col as string} o={0.25} />
				</group>
			))}
			{/* POWER */}
			<group position={[21.5, 0, -1.2]}>
				<B p={[0, 2.2, 0]} s={[4.4, 4.4, 1.2]} c="#2b3038" metal={0.5} rough={0.4} />
				<Label id="power-title" text="ELECTRICITY" p={[0, 3.6, 0.62]} w={3.8} h={0.7} bg="#ffcc00" fg="#111" size={0.75} />
				<Label id="power-count" text={`${power} kWh`} p={[0, 2.4, 0.62]} w={3.8} h={1.1} bg="#06090f" fg="#ffdd33" size={0.7} glow />
				<Glow p={[0, 2.4, 0.8]} s={4} c="#ffcc00" o={0.25} />
				{[0, 1, 2].map((k) => (
					<Glow key={k} p={[-1.6 + k * 1.6, 4.6 + (k % 2) * 0.3, 0.7]} s={(f + k * 5) % 9 < 3 ? 1.4 : 0.01} c="#bfe6ff" o={0.9} />
				))}
				{[-1.5, 0, 1.5].map((x) => (
					<Cy key={x} p={[x, 6.2, 0]} rt={0.12} h={3} c="#111" />
				))}
			</group>
			{/* COOLING */}
			<group position={[27.5, 0, -1.5]}>
				<Label id="cool-title" text="COOLING" p={[0, 5.5, 0.85]} w={3.6} h={0.75} bg="#2fd0ff" fg="#06121a" size={0.75} />
				{[-1.4, 1.4].map((x, i) => (
					<group key={x} position={[x, 2.8, 0]}>
						<Cy r={[Math.PI / 2, 0, 0]} rt={1.25} h={1.4} c="#c9ced6" metal={0.5} rough={0.4} />
						<group position={[0, 0, 0.72]} rotation={[0, 0, fanA * (i ? -1 : 1)]}>
							{[0, 1, 2, 3, 4].map((b) => (
								<B key={b} r={[0, 0.35, (b * Math.PI * 2) / 5]} p={[0, 0, 0]} s={[0.25, 2.1, 0.04]} c="#2a2e36" />
							))}
						</group>
						{Array.from({length: 5}, (_, v) => {
							const age = ((f * 0.8 + v * 12 + i * 6) % 60) / 60;
							return <Sp key={v} p={[(v - 2) * 0.2, 1.4 + age * 3, 0.6 + age * 0.6]} rad={0.25 + age * 0.6} c="#ffffff" opacity={0.55 * (1 - age)} shadow={false} />;
						})}
					</group>
				))}
			</group>
			{children}
		</group>
	);
};

// ---------------- WORLD: SPACE ----------------
const RING_R = 26;
const satPos = (k: number, t: number): V3 => {
	// t: 0 = just released next to the rocket stage, 1 = in its orbit slot
	const start: V3 = [0.6 + k * 0.3, 6 + (k % 2) * 0.5, 26.5];
	const a = 0.0 + (k - 2.5) * 0.32;
	const end: V3 = [Math.sin(a) * RING_R, 6 + Math.cos(k * 1.7) * 1.5, Math.cos(a) * RING_R];
	const e = ease(t);
	return [start[0] + (end[0] - start[0]) * e, start[1] + (end[1] - start[1]) * e, start[2] + (end[2] - start[2]) * e];
};
const SAT0 = satPos(0, 1);

/** Orbital AI data center with a deck Musk can stand on. Earth below. */
const Station: React.FC<{f: number; hot?: number; children?: React.ReactNode}> = ({f, hot = 0, children}) => (
	<group>
		<SpaceLights sun={[60, 30, 35]} />
		<Stars />
		<Earth p={[0, -27, -6]} r={21} />
		<group position={[0, 0, 0]}>
			<B p={[0, -0.15, 0]} s={[7, 0.3, 7]} c="#aeb4bd" metal={0.7} rough={0.35} />
			{Array.from({length: 8}, (_, i) => (
				<B key={i} p={[-3.5 + i, -0.02, 0]} s={[0.05, 0.02, 7]} c="#5b616b" shadow={false} />
			))}
			<Satellite p={[0, 2.6, -2]} s={2.1} hot={hot} label="AI" />
			<Label id="station-title" text="AI DATA CENTER" p={[0, 5.6, -1.5]} w={4.4} h={0.8} bg="transparent" fg="#5fe3ff" size={0.8} glow />
		</group>
		{children}
		<group rotation={[0, f * 0.002, 0]}>
			{Array.from({length: 10}, (_, k) => {
				const a = (k / 10) * Math.PI * 2;
				return <Satellite key={k} p={[Math.sin(a) * 30, -6 + Math.cos(k) * 2, Math.cos(a) * 30 - 6]} r={[0, a, 0]} s={0.6} glow={0.6} />;
			})}
		</group>
	</group>
);

// ---------------- SHOTS ----------------
const MUSK_AT: V3 = [38, 0, 1];
const ROCKET_AT: V3 = [46, 0.3, -10];

const SHOTS: Shot[] = [
	// l1-l3a: Zuckerberg at Meta's data center -> camera pulls back -> slides sideways to Musk -> tilts up the rocket
	{
		at: 'l1',
		cam: [
			{pos: [0.5, 1.65, 4.3], look: [0, 1.5, 1], fov: 46, t: 0},
			{pos: [2.5, 2.8, 10], look: [0, 2.4, -2], fov: 48, at: 'l1@5'},
			{pos: [8, 8, 30], look: [0, 6, -10], fov: 50, at: 'l2'},
			{pos: [33, 2.3, 8.5], look: [38.5, 1.7, 0], fov: 48, at: 'l2@7'},
			{pos: [32.6, 2.0, 9], look: [42, 9, -8], fov: 50, at: 'l3'},
			{pos: [32.4, 1.6, 9.5], look: [46, 26, -10], fov: 54, t: 1},
		],
		scene: (c) => (
			<Campus focus={[18, 0, -6]}>
				<Puppet3D look={ZUCK} position={[0, 0, 1]} seed={1} state={swap(c, 'l1@4', {eyes: 'lidded', mouth: 'smirk', brows: 0.3, pose: 'pockets', face: 0.2}, {eyes: 'happy', mouth: 'grin', brows: -0.2, pose: 'present', face: -0.2})} />
				<Label id="billions" text="$ BILLIONS" p={[3.5, 3.4, 1]} w={3.6} h={0.8} bg="transparent" fg="#3ddc84" size={0.85} glow />
				<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={swap(c, 'l2@4', {eyes: 'dot', mouth: 'flat', brows: 0.2, pose: 'down', face: -0.3}, {eyes: 'lidded', mouth: 'smirk', brows: 0.4, browCock: 1, pose: 'think', face: 0.4})} />
				<Rocket p={ROCKET_AT} />
			</Campus>
		),
	},
	// l3b: "...isn't on Earth at all?" - out in space, pulling back from the Earth
	{
		at: 'l3@3',
		trans: 'flash',
		cam: [
			{pos: [4, 8, 34], look: [0, 2, 0], fov: 50},
			{pos: [16, 12, 58], look: [0, 0, 0], fov: 50},
		],
		scene: () => (
			<group>
				<SpaceLights />
				<Stars />
				<Earth />
			</group>
		),
	},
	// l4: "Here's where things get interesting." - Musk close-up
	{
		at: 'l4',
		trans: 'whip',
		cam: [
			{pos: [38.5, 1.62, 3.4], look: [38, 1.55, 1], fov: 42},
			{pos: [38.35, 1.62, 2.8], look: [38, 1.57, 1], fov: 42},
		],
		scene: () => (
			<Campus focus={MUSK_AT}>
				<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, browCock: 1, pose: 'hips', face: 0.25}} />
				<Rocket p={ROCKET_AT} />
			</Campus>
		),
	},
	// l5: "Musk wants to take AI computing into space." - the rocket (with an AI computer inside) lifts off
	{
		at: 'l5',
		fade: 4,
		cam: [
			{pos: [35.5, 2.0, 9], look: [43, 12, -8], fov: 52},
			{pos: [34, 1.4, 10], look: [46, 34, -10], fov: 56},
		],
		scene: (c) => {
			const t = Math.max(0, (c.f - c.at('l5@4')) / 30);
			return (
				<Campus focus={[42, 0, -6]}>
					<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'wide', mouth: 'grin', brows: -0.3, pose: 'wave', face: 0.5}} />
					<Rocket p={ROCKET_AT} lift={0.5 * 11 * t * t} burn={c.f > c.at('l5@3') ? 1 : 0} />
				</Campus>
			);
		},
	},
	// l6-l9: server hall - companies, crane up for scale, the problem, power and cooling
	{
		at: 'l6',
		trans: 'whip',
		cam: [
			{pos: [-8, 1.7, 5.5], look: [-3, 1.4, 0], fov: 50, t: 0},
			{pos: [-2.6, 1.7, 4.8], look: [-1.2, 1.45, 0], fov: 50, at: 'l6@4'},
			{pos: [1.5, 1.9, 7], look: [0.5, 1.4, 0], fov: 52, at: 'l6@7'},
			{pos: [0, 5.6, 13], look: [0, 1, -8], fov: 58, at: 'l7@5'},
			{pos: [7, 6.4, 15], look: [2, 0.5, -7], fov: 58, at: 'l7@13'},
			{pos: [0, 1.75, 4.6], look: [0, 1.45, 0], fov: 48, at: 'l8@1'},
			{pos: [0, 1.8, 4.7], look: [0, 1.5, 0], fov: 48, at: 'l9'},
			{pos: [16.5, 2.4, 5], look: [21.5, 2.6, -1], fov: 50, at: 'l9@6'},
			{pos: [23, 2.5, 6], look: [27.5, 3, -1], fov: 50, at: 'l9@10'},
			{pos: [24, 2.7, 6.5], look: [27.5, 3.3, -1], fov: 50, t: 1},
		],
		scene: (c) => {
			const worried: SState = {eyes: 'wide', mouth: 'wavy', brows: -0.8, pose: 'head', sweat: 1, stress: 1};
			return (
				<Hall f={c.f} power={countUp(c.f, c.at('l9@2'), c.at('l9@7'), 1200, 98000000)}>
					<Puppet3D look={OPENAI} position={[-3, 0, 0]} seed={3} state={swap(c, 'l8@1', {eyes: 'lidded', mouth: 'smirk', brows: 0.3, pose: 'pockets', face: 0.2}, worried)} />
					<Puppet3D look={GOOGLE} position={[0, 0, 0.2]} seed={4} state={swap(c, 'l8@1', {eyes: 'happy', mouth: 'grin', brows: -0.2, pose: 'hips'}, {...worried, pose: 'shrug', stress: 0})} />
					<Puppet3D look={META} position={[3, 0, 0]} seed={5} state={swap(c, 'l8@1', {eyes: 'dot', mouth: 'smile', brows: 0, pose: 'present', face: -0.2}, {...worried, mouth: 'o'})} />
				</Hall>
			);
		},
	},
	// l10: "Musk believes space could offer a different solution." - low orbit around Musk, satellite hologram in his hand
	{
		at: 'l10',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [36.2, 0.9, 4.2], look: [38, 1.9, 1], fov: 50},
			{pos: [40.2, 1.0, 4.4], look: [38, 2.0, 1], fov: 50},
		],
		scene: (c) => (
			<Campus focus={MUSK_AT}>
				<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'happy', mouth: 'smile', brows: -0.2, pose: 'wave', face: 0.3}} />
				<group position={[38.55, 2.75, 1.3]} rotation={[0.3, c.f * 0.05, 0]}>
					<Satellite s={0.14} />
				</group>
				<Glow p={[38.55, 2.75, 1.3]} s={1.6} c="#5fe3ff" o={0.5} />
				<Rocket p={ROCKET_AT} />
			</Campus>
		),
	},
	// l11a: "His idea is to use SpaceX rockets to launch satellites..." - wide launch, follow it up
	{
		at: 'l11',
		trans: 'whip',
		cam: [
			{pos: [28, 4, 24], look: [45, 12, -10], fov: 50},
			{pos: [27, 3, 26], look: [46, 40, -10], fov: 56},
		],
		scene: (c) => {
			const t = Math.max(0, (c.f - c.at('l11@6')) / 30);
			return (
				<Campus focus={[42, 0, -6]}>
					<CloudFog k={0} />
					<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'wide', mouth: 'grin', brows: -0.3, pose: 'point', face: 0.5}} />
					<Rocket p={ROCKET_AT} lift={0.5 * 12 * t * t} burn={c.f > c.at('l11@5') ? 1 : 0} />
				</Campus>
			);
		},
	},
	// l11b-l12: in orbit - satellites released, spread around the Earth, close-up on solar power
	{
		at: 'l11@9',
		trans: 'flash',
		cam: [
			{pos: [3.5, 8, 33], look: [0.5, 6, 26], fov: 50, t: 0},
			{pos: [30, 22, 62], look: [0, 0, 0], fov: 52, at: 'l11@14'},
			{pos: [SAT0[0] + 3.5, SAT0[1] + 1.5, SAT0[2] + 4.5], look: SAT0, fov: 46, at: 'l12@3'},
			{pos: [SAT0[0] - 3, SAT0[1] + 1.2, SAT0[2] + 4.8], look: SAT0, fov: 46, t: 1},
		],
		scene: (c) => {
			const rel = k01(c.f, 4, c.at('l11@14'));
			const solar = c.f > c.at('l12@4');
			return (
				<group>
					<SpaceLights />
					<Stars />
					<Earth />
					{/* rocket upper stage */}
					<group position={[0, 6, 25.6]} rotation={[0, 0, Math.PI / 2]}>
						<Cy rt={0.9} h={6} c="#f2f2f0" metal={0.2} rough={0.35} />
						<Cy p={[0, -3.3, 0]} rt={0.5} rb={0.8} h={0.8} c="#333" />
					</group>
					{Array.from({length: 6}, (_, k) => (
						<Satellite key={k} p={satPos(k, Math.min(1, rel * (1 + k * 0.05)))} r={[0, -0.32 * (k - 2.5), 0]} s={0.8} />
					))}
					{solar &&
						Array.from({length: 8}, (_, i) => {
							const u = ((c.f * 0.03 + i / 8) % 1) * 2 - 1;
							return <Glow key={i} p={[SAT0[0] + u * 2.6 * 0.8, SAT0[1], SAT0[2] + 0.2]} s={0.6} c="#ffe066" o={0.9} />;
						})}
					{solar && <Glow p={[SAT0[0] + 1.6, SAT0[1] + 0.3, SAT0[2]]} s={3.5} c="#fff3c8" o={0.6} />}
				</group>
			);
		},
	},
	// l13: "And here is the interesting part." - Musk smirk
	{
		at: 'l13',
		trans: 'whip',
		cam: [
			{pos: [37.6, 1.6, 3.2], look: [38, 1.55, 1], fov: 42},
			{pos: [37.8, 1.6, 2.7], look: [38, 1.57, 1], fov: 42},
		],
		scene: () => (
			<Campus focus={MUSK_AT}>
				<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: 1, pose: 'think', face: -0.2}} />
				<Rocket p={ROCKET_AT} />
			</Campus>
		),
	},
	// l14-l17: two puzzle pieces (SpaceX + xAI) in orbit; camera slides from one to the other; they snap together
	{
		at: 'l14',
		trans: 'zoom',
		cam: [
			{pos: [0, 0.8, 17], look: [0, 0, 0], fov: 50, t: 0},
			{pos: [-4.6, 0.4, 8.2], look: [-4.2, 0, 0], fov: 48, at: 'l15'},
			{pos: [-4.4, 0.5, 8.0], look: [-4.2, 0, 0], fov: 48, at: 'l15@6'},
			{pos: [4.4, 0.4, 8.2], look: [4.2, 0, 0], fov: 48, at: 'l16@1'},
			{pos: [0, 1.4, 13], look: [0, 1, 0], fov: 50, at: 'l17@2'},
			{pos: [0, 0.8, 11], look: [0, 0.3, 0], fov: 50, at: 'l17@5'},
			{pos: [0, 2.2, 16], look: [0, 0.6, 0], fov: 52, t: 1},
		],
		scene: (c) => {
			const join = ease(k01(c.f, c.at('l17@3'), c.at('l17@5')));
			const flash = c.f > c.at('l17@5') ? Math.max(0, 1 - (c.f - c.at('l17@5')) / 14) : 0;
			const merged = c.f > c.at('l17@13');
			return (
				<group>
					<SpaceLights sun={[30, 20, 60]} />
					<Stars />
					<Earth p={[0, -34, -30]} r={26} />
					<group rotation={[0, Math.sin(c.f * 0.02) * 0.05, 0]}>
						<PuzzlePiece p={[-4.2 + join * 1.2, 0, 0]} c="#1d2a40" tab="out" side={1} title="SPACEX" sub="ROCKETS • STARLINK" />
						<PuzzlePiece p={[4.2 - join * 1.2, 0, 0]} c="#111317" tab="in" side={-1} title="xAI" sub="GROK" />
					</group>
					{/* Starlink satellites circling the SpaceX piece */}
					{Array.from({length: 8}, (_, k) => {
						const a = c.f * 0.03 + (k / 8) * Math.PI * 2;
						return <Satellite key={k} p={[-4.2 + join * 1.2 + Math.cos(a) * 4.4, Math.sin(a) * 2.9, Math.sin(a) * 1.5 + 1]} r={[0, a, 0]} s={0.1} glow={0.5} label="SL" />;
					})}
					{c.f > c.at('l17@1') && !merged && <Label id="feb-2026" text="FEB 2026" p={[0, 3.4, 0.5]} w={3.4} h={0.9} bg="#ffffff" fg="#e8334a" size={0.75} />}
					{merged && <Label id="merged" text="SPACEX + xAI" p={[0, 3.4, 0.5]} w={4.6} h={0.9} bg="transparent" fg="#ffd84a" size={0.85} glow />}
					{flash > 0 && <Glow p={[0, 0, 1.2]} s={12 * flash + 2} c="#ffffff" o={flash} />}
					<group position={[0, -4.2, 2]}>
						<B p={[0, -0.15, 0]} s={[2.4, 0.3, 2.4]} c="#aeb4bd" metal={0.7} rough={0.3} />
						<Puppet3D look={MUSK} position={[0, 0, 0]} seed={2} state={swap(c, 'l17@4', {eyes: 'lidded', mouth: 'smirk', brows: 0.4, pose: 'hips', face: 0.2}, {eyes: 'happy', mouth: 'grin', brows: -0.3, pose: 'fist'})} />
					</group>
				</group>
			);
		},
	},
	// l18: "Meanwhile, Mark Zuckerberg is building Meta's AI infrastructure on Earth..." - slide along the row of data centers
	{
		at: 'l18',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [-104, 7, 24], look: [-100, 5, -12], fov: 52, t: 0},
			{pos: [-60, 5, 20], look: [-55, 6, -12], fov: 52, at: 'l18@4'},
			{pos: [-47, 1.9, 8], look: [-48.5, 1.6, 3], fov: 48, at: 'l18@10'},
			{pos: [-44.5, 2.3, 9.5], look: [-48.5, 2, 2], fov: 50, t: 1},
		],
		scene: (c) => (
			<Campus focus={[-60, 0, -6]} growH={2 + 9 * ease(k01(c.f, 0, c.at('l18@9')))}>
				<Puppet3D look={ZUCK} position={[-48.5, 0, 3]} seed={1} state={swap(c, 'l18@10', {eyes: 'lidded', mouth: 'smirk', brows: 0.4, pose: 'pockets', face: 0.3}, {eyes: 'happy', mouth: 'grin', brows: -0.2, pose: 'present', face: 0.2})} />
				{c.f > c.at('l18@10') && <Label id="invest" text="$$$ INVESTED" p={[-45.5, 3.4, 3]} w={3.8} h={0.8} bg="transparent" fg="#3ddc84" size={0.85} glow />}
				<StickCrowd pts={[-58, -54, -52].map((x, i) => ({x, z: 2 + (i % 2) * 0.6, ry: 0.3}))} />
			</Campus>
		),
	},
	// l19-l21a: the competition - wide on both sides, push in on Zuckerberg, then rise straight up into the clouds
	{
		at: 'l19',
		trans: 'whip',
		cam: [
			{pos: [19, 7, 44], look: [19, 4, -6], fov: 52, t: 0},
			{pos: [2.2, 2.0, 7], look: [0, 1.6, 1], fov: 48, at: 'l20@1'},
			{pos: [2.4, 2.1, 7.4], look: [0, 1.7, 1], fov: 48, at: 'l21'},
			{pos: [2.6, 45, 9], look: [0, 80, -20], fov: 56, t: 1},
		],
		scene: (c) => (
			<Campus focus={[18, 0, -6]}>
				<CloudFog k={ease(k01(c.f, c.at('l21') + 5, c.dur - 2))} />
				<Puppet3D look={ZUCK} position={[0, 0, 1]} seed={1} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, browCock: 1, pose: 'hips', face: 0.2}} />
				<Puppet3D look={MUSK} position={MUSK_AT} seed={2} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.5, pose: 'hips', face: -0.4}} />
				<Rocket p={ROCKET_AT} />
				<Label id="vs" text="VS" p={[19, 6, -2]} w={3} h={1.6} bg="transparent" fg="#ff4f4f" size={0.9} glow />
			</Campus>
		),
	},
	// l21b-l24: up in orbit at the space data center; camera circles it as each challenge appears
	{
		at: 'l21@2',
		trans: 'flash',
		cam: [
			{pos: [5, -5, 14], look: [0, 0, 0], fov: 50, t: 0},
			{pos: [2.8, 1.8, 7.5], look: [0, 1.5, 2], fov: 48, at: 'l22'},
			{pos: [-6, 2.5, 7], look: [0, 2, 0], fov: 50, at: 'l23@7'},
			{pos: [-8.5, 3, -1], look: [0, 2.2, -1], fov: 50, at: 'l24@1'},
			{pos: [-9, 5, -12], look: [0, 3, -3], fov: 52, at: 'l24@3'},
			{pos: [11, 3.6, -6], look: [0, 2, -1], fov: 52, at: 'l24@5'},
			{pos: [8, 2.2, 5], look: [0, 1.6, 0], fov: 50, t: 1},
		],
		scene: (c) => {
			const show = (at: string) => c.f > c.at(at);
			const hot = show('l24@5') ? Math.min(1, (c.f - c.at('l24@5')) / 10) : 0;
			return (
				<Station f={c.f} hot={hot}>
					<Puppet3D look={MUSK} position={[0, 0, 2]} seed={2} state={swap(c, 'l22', {eyes: 'happy', mouth: 'grin', brows: -0.3, pose: 'present', face: 0.2}, {eyes: 'wide', mouth: 'wavy', brows: -0.8, pose: 'head', sweat: 1, face: 0.1})} />
					{show('l23@7') && <Label id="exp" text="EXPERIMENTAL" p={[0, 6.6, -1.5]} w={4.4} h={0.8} bg="#ffb020" fg="#1a1205" size={0.75} />}
					{show('l24') && (
						<>
							<Label id="rad" text="RADIATION" p={[-4.2, 3.6, 0]} r={[0, -Math.PI / 2, 0]} w={3.4} h={0.8} bg="#39ff6a" fg="#04140a" size={0.75} />
							{Array.from({length: 12}, (_, i) => {
								const u = ((c.f * 0.05 + i / 12) % 1) * 14 - 7;
								return <Glow key={i} p={[-6 + (i % 4), u, -3 + (i % 3) * 2]} s={0.5} c="#39ff6a" o={0.9} />;
							})}
						</>
					)}
					{show('l24@1') && (
						<group position={[-2.6, 2.6 + Math.sin(c.f * 0.06) * 0.2, -3.8]} rotation={[0.2, 0.8, 0.15]}>
							<Puppet3D look={ASTRO} position={[0, 0, 0]} seed={9} contact={false} state={{eyes: 'squeeze', mouth: 'teeth', brows: 0.8, pose: 'fist', held: 'pen'}} />
							<Sp p={[0, 1.46, 0]} rad={0.34} c="#cfefff" opacity={0.25} rough={0.05} shadow={false} />
							<Glow p={[0.4, 1.6, 0.4]} s={(c.f % 6) < 3 ? 1.2 : 0.4} c="#ffe8a0" o={0.9} />
							<Label id="rep" text="REPAIRS" p={[0, 2.6, 0]} w={2.4} h={0.6} bg="#ffffff" fg="#111" size={0.75} />
						</group>
					)}
					{show('l24@2') && <Label id="cost" text={`$${countUp(c.f, c.at('l24@2'), c.at('l24@5'), 1000000, 90000000)}`} p={[-1.5, 5.4, -6.5]} r={[0, Math.PI + 0.6, 0]} w={3.2} h={0.6} bg="transparent" fg="#3ddc84" size={0.8} glow />}
					{show('l24@5') && (
						<>
							<Label id="cool2" text="COOLING" p={[4.4, 3.2, -1]} r={[0, Math.PI / 2, 0]} w={3} h={0.75} bg="#ff5a3a" fg="#fff" size={0.75} />
							<Glow p={[0, 0.8, -2]} s={4 * hot} c="#ff5a3a" o={0.6} />
						</>
					)}
				</Station>
			);
		},
	},
	// l25: "If Musk can overcome those problems..." - determined Musk, constellation forms, pull back
	{
		at: 'l25',
		fade: 8,
		cam: [
			{pos: [1.8, 1.7, 5.2], look: [0, 1.5, 2], fov: 46},
			{pos: [26, 10, 42], look: [0, -14, -6], fov: 54},
		],
		scene: (c) => (
			<Station f={c.f}>
				<Puppet3D look={MUSK} position={[0, 0, 2]} seed={2} state={swap(c, 'l25@5', {eyes: 'lidded', mouth: 'flat', brows: 0.8, pose: 'think', face: 0.2}, {eyes: 'lidded', mouth: 'teeth', brows: 0.9, pose: 'fist', face: 0.1})} />
				{Array.from({length: 24}, (_, k) => {
					const a = (k / 24) * Math.PI * 2;
					const on = c.f > c.at('l25@8') + k * 2;
					return on ? <Satellite key={k} p={[Math.sin(a) * 36, -12 + Math.cos(a * 3) * 3, Math.cos(a) * 36 - 6]} r={[0, a, 0]} s={0.7} glow={0.7} /> : null;
				})}
			</Station>
		),
	},
	// l26-l27: final wide - Earth (Meta's world) vs orbit (Musk's world)
	{
		at: 'l26',
		fade: 10,
		cam: [
			{pos: [10, 10, 52], look: [0, 0, 0], fov: 50},
			{pos: [26, 18, 86], look: [0, 2, 0], fov: 50},
		],
		scene: (c) => (
			<group>
				<SpaceLights />
				<Stars />
				<Earth />
				<group rotation={[0.3, c.f * 0.004, 0]}>
					{Array.from({length: 30}, (_, k) => {
						const a = (k / 30) * Math.PI * 2;
						return <Satellite key={k} p={[Math.sin(a) * 29, Math.cos(a * 2) * 2, Math.cos(a) * 29]} r={[0, a, 0]} s={0.9} glow={0.8} />;
					})}
				</group>
				<Label id="earth-tag" text="META: EARTH" p={[-14, -16, 18]} w={7} h={1.3} bg="transparent" fg="#2f80ff" size={0.8} glow />
				<Label id="space-tag" text="MUSK: SPACE" p={[16, 18, 10]} w={7} h={1.3} bg="transparent" fg="#ffffff" size={0.8} glow />
				{c.f > c.at('l27@2') && <Label id="where" text="WHERE WILL AI LIVE?" p={[0, 26, 8]} w={18} h={2.6} bg="transparent" fg="#ffd84a" size={0.75} glow />}
			</group>
		),
	},
];

export const AISpace: React.FC = () => (
	<EpisodeFrame>
		<Preload
			hdri={['day']}
			pbr={[
				['brushed_concrete', [8, 2]],
				['box_profile_metal_sheet', [10, 6]],
				['aerial_grass_rock', [120, 120]],
				['clean_asphalt', [60, 2]],
				['concrete_floor_02', [10, 2]],
				['concrete_floor_02', [6, 6]],
				['concrete_floor_02', [16, 8]],
			]}
			tex={[['assets/ph/earth/earth_atmos_2048.jpg'], ['assets/ph/earth/earth_normal_2048.jpg', false], ['assets/ph/earth/earth_lights_2048.png'], ['assets/ph/earth/earth_clouds_1024.png']]}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={56} stroke={10} top="68%" highlight={false} />
		<Audio src={staticFile('ai-space/voice.wav')} />
	</EpisodeFrame>
);
