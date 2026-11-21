/**
 * EPISODE: "The Great Emu War" (1932)
 *
 * How to read this file:
 *   - CAST: what each character looks like.
 *   - SHOTS: one entry per camera shot. `at` = the line (or word) of the voiceover where the shot starts.
 *     `cam` = camera keyframes (it glides between them). `scene` = what is in the 3D world.
 *   - c.at('jam@5') = the frame (inside the shot) when word #5 of line "jam" is spoken,
 *     so actions land exactly on the words.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import {EmuState} from '../../engine/draw/emu';
import {PersonLook, PersonState} from '../../engine/draw/person';
import {Captions} from '../../engine/Captions';
import {Field} from '../../engine/sets/Field';
import {Desk, Office} from '../../engine/sets/Office';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {Emu, Person} from '../../engine/three/Sprite';
import {InkBox, InkPlane} from '../../engine/three/Ink';
import {paperTexture} from '../../engine/three/materials';
import {makeTimeline, Timings} from '../../engine/timeline';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import timingsJson from '../../../public/emu-war/timings.json';

const timings = timingsJson as Timings;
export const FPS = 30;
const tl = makeTimeline(timings, FPS);
export const EMU_WAR_FRAMES = tl.totalFrames + 20;

// ---------------- CAST ----------------
const MEREDITH: PersonLook = {skin: '#f1c9a5', hair: 'short', hairColor: '#4a3020', hat: 'peaked', outfit: 'officer', mustache: true};
const SOLDIER_A: PersonLook = {skin: '#c68d5e', hair: 'short', hairColor: '#1d1a16', hat: 'slouch', outfit: 'army'};
const SOLDIER_B: PersonLook = {skin: '#f7efe6', hair: 'short', hairColor: '#7a4a22', hat: 'slouch', outfit: 'army'};
const FARMER: PersonLook = {skin: '#f2d2b0', hair: 'short', hairColor: '#7a4a22', hat: 'straw', outfit: 'farmer'};

// little helpers
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const flock = (n: number, seed: number, area: [number, number, number, number]) =>
	Array.from({length: n}, (_, i) => {
		const r = (k: number) => {
			const x = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453;
			return x - Math.floor(x);
		};
		return {x: area[0] + r(1) * (area[1] - area[0]), z: area[2] + r(2) * (area[3] - area[2]), seed: seed * 10 + i, flip: r(3) > 0.5, phase: r(4) * 6.28};
	});

const FLOCK_INVADE = flock(16, 3, [-6, 6, -9, 0.5]);
const FLOCK_SUNSET = flock(9, 7, [-5, 5, -8, -2]);

const peckCycle = (f: number, phase: number): EmuState => {
	const t = (f / 30 + phase) % 3;
	const peck = t < 1.2 ? Math.sin((t / 1.2) * Math.PI) : 0;
	return {peck, chew: peck < 0.2 && t > 1.2, eye: 'dot'};
};

// ---------------- SHOTS ----------------
const SHOTS: Shot[] = [
	// 1. "In 1932, Australia went to war..." - the army lines up, deadly serious
	{
		at: 'war',
		cam: [
			{pos: [0, 1.45, 6.6], look: [0, 1.3, 0]},
			{pos: [0, 1.45, 4.5], look: [0, 1.38, 0]},
		],
		scene: (c) => (
			<Field clear={[[0, 1, 4.5], [0, 6, 4]]}>
				<Person look={SOLDIER_A} position={[-1.2, 0, -0.7]} seed={2} state={{eyes: 'lidded', brows: 0.7, mouth: 'flat', pose: 'hold', held: 'gun'}} />
				<Person look={SOLDIER_B} position={[1.2, 0, -0.7]} seed={3} state={{eyes: 'lidded', brows: 0.7, mouth: 'flat', pose: 'hold', held: 'gun'}} />
				<Person
					look={MEREDITH}
					position={[0, 0, 0.3]}
					seed={1}
					state={(f) => ({eyes: 'lidded', brows: 0.8, mouth: 'frown', pose: f > c.at('war@3') ? 'salute' : 'hips', poseFrom: 'hips', poseT: (f - c.at('war@3')) / 8})}
				/>
			</Field>
		),
	},
	// 2. "...against birds." - hard cut to the enemy
	{
		at: 'birds',
		fade: 0,
		cam: [
			{pos: [0.1, 1.45, 3.4], look: [0.05, 1.2, 0], fov: 40},
			{pos: [0.05, 1.5, 2.8], look: [0.0, 1.25, 0], fov: 40},
		],
		scene: () => (
			<Field clear={[[0, 0.5, 3.5]]}>
				<Emu position={[0.3, 0, 0]} seed={4} state={() => ({eye: 'smug', chew: true, peck: 0})} />
				{flock(5, 11, [-6, 6, -9, -4]).map((e) => (
					<Emu key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} state={(f) => peckCycle(f, e.phase)} />
				))}
			</Field>
		),
	},
	// 3. "About 20,000 emus were eating their way through the wheat farms..."
	{
		at: 'invade',
		cam: [
			{pos: [0, 3.6, 9], look: [0, 0.5, -3]},
			{pos: [-0.5, 2.1, 5.6], look: [-0.3, 0.75, -1]},
		],
		scene: (c) => (
			<Field clear={[[-0.9, 2.4, 0.9], [0, 9, 3]]}>
				{FLOCK_INVADE.map((e) => (
					<Emu key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} state={(f) => peckCycle(f, e.phase)} />
				))}
				<Person
					look={FARMER}
					position={[-0.9, 0, 2.4]}
					seed={6}
					state={(f) => (f > c.at('invade@9') ? {eyes: 'squint', brows: 1, mouth: 'teeth', pose: 'head', bounce: Math.abs(Math.sin(f / 4)) * 0.3} : {eyes: 'wide', brows: -0.8, mouth: 'o', pose: 'down'})}
				/>
			</Field>
		),
	},
	// 4. "So the army sent Major Meredith,"
	{
		at: 'sent',
		cam: [
			{pos: [0.4, 1.6, 4.6], look: [0.5, 1.3, -1.5]},
			{pos: [0.8, 1.55, 2.9], look: [0.9, 1.4, -1.5]},
		],
		scene: (c) => (
			<Office>
				<Desk position={[-0.6, 0, -2.4]} />
				<Person
					look={MEREDITH}
					position={[1.2, 0, -1.5]}
					seed={1}
					state={(f) => ({eyes: f > c.at('sent@5') ? 'lidded' : 'dot', brows: 0.6, mouth: 'flat', pose: f > c.at('sent@4') ? 'salute' : 'down', poseFrom: 'down', poseT: (f - c.at('sent@4')) / 7})}
				/>
			</Office>
		),
	},
	// 5. "two soldiers, two machine guns... and 10,000 bullets."
	{
		at: 'guns',
		cam: [
			{pos: [0, 1.7, 6.4], look: [0, 1.2, 0], t: 0},
			{pos: [0, 1.6, 5.4], look: [0, 1.1, 0], at: 'ammo'},
			{pos: [0, 0.95, 3.85], look: [0, 0.4, 1.3], at: 'ammo@2'},
			{pos: [0, 0.92, 3.65], look: [0, 0.4, 1.3], t: 1},
		],
		scene: (c) => (
			<Field clear={[[0, 0.5, 3.2], [0, 5, 3]]}>
				<Person look={SOLDIER_A} position={[-1.1, 0, 0]} seed={2} state={(f) => ({eyes: 'dot', brows: 0.3, mouth: 'smile', pose: 'hold', held: after(c, 'guns@2') ? 'gun' : 'none', look: 0.5})} />
				<Person look={SOLDIER_B} position={[1.1, 0, 0]} seed={3} state={(f) => ({eyes: 'dot', brows: 0.3, mouth: 'smile', pose: 'hold', held: after(c, 'guns@3') ? 'gun' : 'none', look: -0.5})} />
				<Person look={MEREDITH} position={[0, 0, -1.4]} seed={1} state={{eyes: 'lidded', brows: 0.5, mouth: 'smirk', pose: 'hips'}} />
				{/* ammo crate */}
				<InkBox size={[1.2, 0.6, 0.7]} position={[0, 0.3, 1.3]} color="#8a6a3e" outline={0.03} />
				<InkPlane w={1.05} h={0.48} position={[0, 0.32, 1.66]} map={paperTexture('crate', [{text: '10,000', size: 120, y: 125, font: 'stencil', color: '#1d1a16'}, {text: 'ROUNDS .303', size: 56, y: 205, font: 'stencil', color: '#1d1a16'}], {w: 512, h: 240, bg: '#b38b55'})} border={0} />
			</Field>
		),
	},
	// 6. "In one ambush, a gun jammed after about a dozen shots."
	{
		at: 'jam',
		cam: [
			{pos: [0.6, 1.4, 3.8], look: [0.2, 1.1, 0], t: 0},
			{pos: [0.3, 1.45, 2.9], look: [0.15, 1.2, 0], at: 'jam@5'},
			{pos: [0.3, 1.5, 2.6], look: [0.15, 1.25, 0], t: 1},
		],
		scene: (c) => {
			const jam = c.at('jam@5');
			return (
				<Field clear={[[0, 0.4, 3.2]]}>
					<Person
						look={SOLDIER_B}
						position={[0, 0, 0]}
						seed={3}
						state={(f) =>
							f < jam
								? {eyes: 'dot', brows: 1, mouth: 'flat', pose: 'hold', held: 'gun', look: 0.4}
								: {eyes: 'wide', brows: -0.7, mouth: f < jam + 20 ? 'o' : 'wavy', pose: 'hold', held: 'gun', gunSmoke: Math.min(1.6, (f - jam) / 25), look: 0.6}
						}
					/>
					{flock(6, 21, [-5, 5, -10, -5]).map((e) => (
						<Emu key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} state={(f) => peckCycle(f, e.phase)} />
					))}
				</Field>
			);
		},
		shake: 0,
	},
	// 7. "And the emus? They split into small groups and ran."
	{
		at: 'scatter',
		cam: [
			{pos: [0, 2.0, 6.4], look: [0, 0.8, -1]},
			{pos: [0, 2.1, 6.9], look: [0, 0.8, -1.5]},
		],
		scene: (c) => {
			const go = c.at('scatter@4');
			const groups: {dx: number; dz: number}[] = [
				{dx: -1, dz: 0.1},
				{dx: 1, dz: 0.15},
				{dx: -0.3, dz: -1},
				{dx: 0.5, dz: -1},
			];
			return (
				<Field clear={[[1.5, 2.6, 0.9], [0, 8, 3]]}>
					{groups.flatMap((g, gi) =>
						[0, 1, 2].map((k) => {
							const seed = 40 + gi * 3 + k;
							const base: [number, number] = [g.dx * 0.9 + (k - 1) * 0.55, -1.2 + g.dz * 0.9 + k * 0.45];
							return (
								<Emu
									key={seed}
									seed={seed}
									flip={g.dx > 0}
									position={[base[0] + g.dx * Math.max(0, c.f - go) * 0.05, 0, base[1] + g.dz * Math.max(0, c.f - go) * 0.05]}
									state={(f) => (f < go ? {eye: 'wide', peck: 0} : {run: (f - go) * 0.55 + k, eye: 'dot'})}
								/>
							);
						}),
					)}
					<Person look={SOLDIER_A} position={[1.5, 0, 2.6]} seed={2} state={(f) => (f < go ? {eyes: 'dot', brows: 0.6, mouth: 'flat', pose: 'hold', held: 'gun'} : {eyes: 'wide', brows: -0.8, mouth: 'o', pose: 'shrug', poseFrom: 'hold', poseT: (f - go) / 8, look: -1})} />
				</Field>
			);
		},
	},
	// 8. "Meredith reported 986 kills..."
	{
		at: 'report',
		cam: [
			{pos: [0, 1.62, 2.2], look: [0, 1.32, -1.9]},
			{pos: [0, 1.62, 1.3], look: [0, 1.38, -1.9]},
		],
		scene: () => (
			<Office>
				<Desk position={[0, 0, -1.1]} />
				<Person look={MEREDITH} position={[0, 0, -1.9]} seed={1} state={{eyes: 'lidded', brows: 0.4, mouth: 'smirk', pose: {l: [262, 830], r: [430, 860]}, held: 'paper', look: 0.5}} />
			</Office>
		),
	},
	// 9. "for 9,860 bullets. That's ten bullets per bird."
	{
		at: 'rounds',
		cam: [
			{pos: [0, 2.6, -0.4], look: [0, 0.88, -1.02], fov: 40, t: 0},
			{pos: [0, 2.2, -0.65], look: [0, 0.88, -1.02], fov: 40, at: 'ten'},
			{pos: [0.08, 1.95, -0.8], look: [0.08, 0.88, -1.0], fov: 40, t: 1},
		],
		scene: (c) => {
			const note = c.at('ten@1');
			const pop = Math.min(1, Math.max(0, (c.f - note) / 5));
			return (
				<Office>
					<Desk position={[0, 0, -1.1]}>
						<group position={[0, 0.875, 0.05]} rotation={[-Math.PI / 2, 0, 0.04]}>
							<InkPlane
								w={0.62}
								h={0.8}
								basic
								map={paperTexture('report', [
									{text: 'OPERATION EMU', size: 50, y: 80, font: 'sans'},
									{text: 'Official report', size: 38, y: 140},
									{text: 'Emus: 986', size: 62, y: 300},
									{text: 'Bullets: 9,860', size: 58, y: 420},
									{text: '- Maj. Meredith', size: 40, y: 580},
								], {ruled: true})}
							/>
						</group>
						{pop > 0 && (
							<group position={[0.12, 0.885, 0.18]} rotation={[-Math.PI / 2, 0, -0.12]} scale={[pop, pop, pop]}>
								<InkPlane w={0.34} h={0.26} basic map={paperTexture('sticky', [{text: '= 10 per', size: 62, y: 115, color: '#b3261e'}, {text: 'BIRD?!', size: 78, y: 215, color: '#b3261e'}], {w: 400, h: 300, bg: '#ffe066'})} />
							</group>
						)}
					</Desk>
				</Office>
			);
		},
	},
	// 10. "He said with soldiers who could take bullets like these birds, he could face any army in the world."
	{
		at: 'quote',
		cam: [
			{pos: [0.15, 1.55, 5.2], look: [0.15, 1.3, -0.4]},
			{pos: [0.1, 1.55, 4.0], look: [0.1, 1.35, -0.4]},
		],
		scene: (c) => (
			<Field clear={[[-0.4, 0.6, 1.0], [0.8, -1.4, 1.0], [0, 4.5, 3]]}>
				<Person
					look={MEREDITH}
					position={[-0.4, 0, 0.6]}
					seed={1}
					state={(f) => ({eyes: 'lidded', brows: f > c.at('quote@13') ? 0.9 : -0.3, mouth: f > c.at('quote@13') ? 'smirk' : 'flat', pose: f > c.at('quote@13') ? 'fist' : 'think', poseFrom: 'think', poseT: (f - c.at('quote@13')) / 8, look: 1})}
				/>
				<Emu position={[0.8, 0, -1.4]} seed={4} state={{eye: 'smug', chew: true}} />
			</Field>
		),
	},
	// 11. "In December, the soldiers went home."
	{
		at: 'home',
		cam: [
			{pos: [1.2, 1.55, 5.2], look: [1.2, 1.25, 0]},
			{pos: [-0.2, 1.55, 4.6], look: [-0.2, 1.3, 0]},
		],
		scene: (c) => {
			const walkX = (x0: number) => x0 - c.f * 0.03;
			return (
				<Field time="sunset" clear={[[0, 0, 0.1], [0, 8, 3]]}>
					<Person look={MEREDITH} position={[walkX(0.9), 0, 0]} seed={1} state={(f) => ({eyes: 'lidded', brows: -0.4, mouth: 'frown', walk: f * 0.35})} />
					<Person look={SOLDIER_A} position={[walkX(2.2), 0, 0.2]} seed={2} state={(f) => ({eyes: 'lidded', brows: -0.5, mouth: 'frown', walk: f * 0.35 + 1, pose: 'hold', held: 'gun'})} />
					<Person look={SOLDIER_B} position={[walkX(3.5), 0, -0.1]} seed={3} state={(f) => ({eyes: 'closed', brows: -0.6, mouth: 'wavy', walk: f * 0.35 + 2, pose: 'hold', held: 'gun'})} />
				</Field>
			);
		},
	},
	// 12. "The emus stayed." + "Follow for more history that sounds fake."
	{
		at: 'stayed',
		cam: [
			{pos: [0.25, 1.45, 3.8], look: [0.05, 1.2, 0], t: 0},
			{pos: [0.2, 1.5, 3.0], look: [0.0, 1.28, 0], at: 'cta'},
			{pos: [0.2, 1.52, 2.7], look: [0.0, 1.3, 0], t: 1},
		],
		scene: (c) => (
			<Field time="sunset" clear={[[0, 0.3, 3.4]]}>
				<Emu position={[0.3, 0, 0]} seed={4} state={(f) => ({eye: 'smug', chew: f < c.at('cta'), hat: f > c.at('stayed@2') + 4 ? 'peaked' : 'none'})} />
				{FLOCK_SUNSET.map((e) => (
					<Emu key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} state={(f) => peckCycle(f, e.phase)} />
				))}
			</Field>
		),
	},
];

export const EmuWar: React.FC = () => (
	<EpisodeFrame>
		<ShotStack shots={SHOTS} tl={tl} />
		<Captions timings={timings} />
		<Audio src={staticFile('emu-war/voice.wav')} />
	</EpisodeFrame>
);
