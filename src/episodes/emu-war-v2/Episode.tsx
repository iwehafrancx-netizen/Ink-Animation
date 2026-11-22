/**
 * EPISODE 1 (v2 style): "Why Australia Lost a War to Birds"
 * Realistic 3D worlds + flat cartoon stickmen, built from the 3 reference recordings.
 *
 * Every shot starts on a word of the voiceover (`at`), the camera glides between keys,
 * and actions are timed with c.at('line@word').
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SState} from '../../engine/draw/stickman';
import {EmuState} from '../../engine/draw/emu';
import {EmuR, Stick} from '../../engine/real/Actors';
import {FarmSet, TentSet} from '../../engine/real/Sets';
import {Crate, Truck} from '../../engine/real/World';
import {labelTex, tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/emu-war-v2/timings.json';

const timings = timingsJson as Timings;
export const FPS2 = 30;
const tl = makeTimeline(timings, FPS2);
export const EMU_V2_FRAMES = tl.totalFrames + 15;

// ---------------- CAST ----------------
const MER: SLook = {shirt: '#857548', outfit: 'officer', hair: 'short', hairColor: '#4a3020', hat: 'peaked', mustache: true};
const MAC: SLook = {shirt: '#a68c5a', outfit: 'army', hair: 'mop', hairColor: '#7a4a24', hat: 'slouch'};
const JIM: SLook = {shirt: '#958052', outfit: 'army', hair: 'mop', hairColor: '#2a1d14', hat: 'slouch'};
const FARMER: SLook = {shirt: '#c0392b', outfit: 'farmer', hair: 'mop', hairColor: '#8a5a2b', hat: 'straw', pattern: 'plaid'};
const VET: SLook = {shirt: '#6e7d5a', outfit: 'vest', hair: 'short', hairColor: '#cfcfcf', hat: 'slouch', pattern: 'stripes', beard: true};

const TENT = '#ffdcb8';
const GOLD = '#fff1e2';
const DUSK = '#ffd2b4';

// ---------------- helpers ----------------
const rnd = (i: number, k: number, seed: number) => {
	const x = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453;
	return x - Math.floor(x);
};
const herd = (n: number, seed: number, area: [number, number, number, number]) =>
	Array.from({length: n}, (_, i) => ({
		x: area[0] + rnd(i, 1, seed) * (area[1] - area[0]),
		z: area[2] + rnd(i, 2, seed) * (area[3] - area[2]),
		seed: seed * 100 + i,
		flip: rnd(i, 3, seed) > 0.5,
		ph: rnd(i, 4, seed) * 6.28,
		h: 2.05 + rnd(i, 5, seed) * 0.3,
	}));
const peck = (f: number, ph: number): EmuState => {
	const t = (f / 30 + ph) % 3.2;
	const p = t < 1.3 ? Math.sin((t / 1.3) * Math.PI) : 0;
	return {peck: p, chew: p < 0.15 && t > 1.3, eye: 'dot'};
};
/** react: before `at` use a, after use b (with pose blend over 7 frames) */
const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => {
	const k = c.at(at);
	if (f < k) return a;
	return {...b, poseFrom: a.pose ?? 'down', poseT: (f - k) / 7};
};
const pop = (f: number, at: number, len = 6) => Math.max(0, Math.min(1, (f - at) / len));

const H_INVADE = herd(30, 3, [-12, 12, -20, -2]);
const H_DAM = herd(22, 5, [-9, 9, -13, -3]);
const H_DUSK = herd(9, 7, [-6, 6, -10, -3]);

const reportTex = () =>
	tex('report-v2', 640, 820, (c, w, h) => {
		c.fillStyle = '#f5eedb';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = 'rgba(70,110,170,0.22)';
		c.lineWidth = 2;
		for (let y = 120; y < h; y += 52) {
			c.beginPath();
			c.moveTo(30, y);
			c.lineTo(w - 30, y);
			c.stroke();
		}
		c.fillStyle = '#1d1a16';
		c.textAlign = 'center';
		c.font = '900 52px Montserrat';
		c.fillText('OPERATION EMU', w / 2, 90);
		c.font = '40px "Permanent Marker"';
		c.fillText('Official report - Nov 1932', w / 2, 160);
		c.font = '78px "Permanent Marker"';
		c.fillText('Emus: 986', w / 2, 340);
		c.fillText('Bullets: 9,860', w / 2, 480);
		c.font = '44px "Permanent Marker"';
		c.fillText('- Maj. G.P.W. Meredith', w / 2, 700);
	});
const stickyTex = () => labelTex('sticky-v2', [{t: '= 10 PER', size: 70, y: 120, color: '#b3261e', font: '70px "Permanent Marker"'}, {t: 'BIRD?!', size: 92, y: 225, color: '#b3261e', font: '92px "Permanent Marker"'}], '#ffe066', 420, 300);

// ---------------- SHOTS ----------------
const SHOTS: Shot[] = [
	// 1  "In 1932, Australia sent machine guns..."  crane down onto the army in the wheat
	{
		at: 'hook',
		cam: [
			{pos: [0.5, 7.5, 14], look: [0, 1.2, -1]},
			{pos: [0.3, 1.55, 6.0], look: [0, 1.3, 0], at: 'hook@6'},
		],
		scene: (c) => (
			<FarmSet time="golden" clear={[[0, 0.1, 2.4], [0, 5, 2.2]]} focus={[0, 0, 0]}>
				<Truck position={[-5.5, 0, -3.5]} rotY={0.5} />
				<Stick look={MAC} position={[-1.3, 0, -0.5]} seed={2} tint={GOLD} state={{eyes: 'lidded', brows: 0.6, mouth: 'flat', pose: 'hold', held: 'gun', face: 0.2}} />
				<Stick look={JIM} position={[1.3, 0, -0.5]} seed={3} tint={GOLD} state={{eyes: 'lidded', brows: 0.6, mouth: 'flat', pose: 'hold', held: 'gun', face: -0.2}} />
				<Stick look={MER} position={[0, 0, 0.3]} seed={1} tint={GOLD} state={swap(c, 'hook@3', {eyes: 'lidded', brows: 0.8, mouth: 'flat', pose: 'hips'}, {eyes: 'lidded', brows: 0.9, mouth: 'flat', pose: 'salute'})} />
			</FarmSet>
		),
	},
	// 2  "...to fight an enemy... and lost."  push in on Meredith, his face drops on "lost"
	{
		at: 'hook@6',
		fade: 8,
		cam: [
			{pos: [0.25, 1.7, 3.0], look: [0, 1.55, 0.3]},
			{pos: [0.15, 1.72, 2.25], look: [0, 1.6, 0.3]},
		],
		scene: (c) => (
			<FarmSet time="golden" clear={[[0, 0.3, 2.2]]} focus={[0, 0, 0]}>
				<Stick
					look={MER}
					position={[0, 0, 0.3]}
					seed={1}
					tint={GOLD}
					state={(f) =>
						f < c.at('hook@11')
							? {eyes: 'lidded', brows: 0.9, mouth: 'smirk', pose: 'hips'}
							: {eyes: 'wide', brows: -0.9, mouth: 'wavy', pose: 'hips', sweat: 1, stress: pop(f, c.at('hook@11'), 8)}
					}
				/>
			</FarmSet>
		),
	},
	// 3  "The enemy? Emus."  hard cut, low angle on a smug emu
	{
		at: 'enemy',
		fade: 0,
		cam: [
			{pos: [0.2, 0.9, 4.0], look: [0.1, 1.5, 0]},
			{pos: [0.15, 1.0, 3.1], look: [0.1, 1.6, 0]},
		],
		scene: (c) => (
			<FarmSet time="golden" clear={[[0.3, 0, 1.6]]} focus={[0, 0, 0]}>
				<EmuR position={[0.3, 0, 0]} seed={4} height={2.3} tint={GOLD} state={(f) => ({eye: f > c.at('enemy@2') ? 'smug' : 'dot', chew: true})} />
				{herd(5, 11, [-7, 7, -9, -4]).map((e) => (
					<EmuR key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} tint={GOLD} state={(f) => peck(f, e.ph)} />
				))}
			</FarmSet>
		),
	},
	// 4  "About 20,000 of them were eating the wheat farms..."  high wide over the herd
	{
		at: 'invade',
		fade: 8,
		cam: [
			{pos: [2, 10, 17], look: [0, 0, -8]},
			{pos: [-1, 6.5, 11], look: [0, 0.6, -8]},
		],
		scene: () => (
			<FarmSet time="golden" focus={[0, 0, -8]} shadowArea={30}>
				{H_INVADE.map((e) => (
					<EmuR key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} height={e.h} flip={e.flip} tint={GOLD} state={(f) => peck(f, e.ph)} />
				))}
			</FarmSet>
		),
	},
	// 5  "...the wheat farms of Western Australia."  farmer realises, hands on head
	{
		at: 'invade@6',
		fade: 8,
		cam: [
			{pos: [0.8, 1.6, 4.8], look: [0, 1.35, 0]},
			{pos: [0.5, 1.65, 3.6], look: [0, 1.45, 0]},
		],
		scene: (c) => (
			<FarmSet time="golden" clear={[[0, 0.2, 1.4], [1.8, -1.2, 1.2]]} focus={[0, 0, 0]}>
				<Stick
					look={FARMER}
					position={[-0.3, 0, 0.2]}
					seed={6}
					tint={GOLD}
					state={swap(c, 'invade@10', {eyes: 'wide', brows: -0.8, mouth: 'o', pose: 'down', face: 0.4}, {eyes: 'squeeze', brows: 1, mouth: 'shout', pose: 'head', stress: 1, face: 0.2})}
				/>
				<EmuR position={[1.8, 0, -1.2]} seed={8} tint={GOLD} state={{eye: 'smug', chew: true}} />
				<EmuR position={[-2.6, 0, -3]} seed={9} tint={GOLD} state={(f) => peck(f, 1)} flip />
			</FarmSet>
		),
	},
	// 6  "The farmers were ex-soldiers... machine guns."  two farmers at the fence, grin on "machine guns"
	{
		at: 'farmers',
		fade: 8,
		cam: [
			{pos: [0.2, 1.6, 10.6], look: [0, 1.3, 6]},
			{pos: [0.1, 1.62, 9.8], look: [0, 1.35, 6]},
		],
		scene: (c) => {
			const g = c.at('farmers@10');
			return (
				<FarmSet time="golden" focus={[0, 0, 6]}>
					<Stick
						look={FARMER}
						position={[-0.45, 0, 6.2]}
						seed={6}
						tint={GOLD}
						state={(f) => (f < g ? {eyes: 'dot', brows: 0.2, mouth: 'flat', pose: 'hips', face: 0.5} : {eyes: 'lidded', brows: 0.7, mouth: 'teeth', pose: 'hips', face: 0.6, browCock: 1})}
					/>
					<Stick
						look={VET}
						position={[0.45, 0, 6.0]}
						seed={12}
						tint={GOLD}
						state={(f) =>
							f < c.at('farmers@3')
								? {eyes: 'dot', brows: 0, mouth: 'flat', pose: 'down', face: -0.5}
								: f < g
									? {eyes: 'lidded', brows: 0.6, mouth: 'smirk', pose: 'salute', face: -0.3, poseFrom: 'down', poseT: (f - c.at('farmers@3')) / 7}
									: {eyes: 'lidded', brows: 0.8, mouth: 'teeth', pose: 'fist', face: -0.6, poseFrom: 'salute', poseT: (f - g) / 6}
						}
					/>
				</FarmSet>
			);
		},
	},
	// 7  "So the army sent Major Meredith,"  tent HQ, salute on his name
	{
		at: 'sent',
		fade: 8,
		cam: [
			{pos: [0.2, 1.7, 3.8], look: [0, 1.35, -2]},
			{pos: [0.25, 1.7, 1.5], look: [0.05, 1.5, -2]},
		],
		scene: (c) => (
			<TentSet>
				<Stick look={MER} position={[0, 0, -2.25]} seed={1} tint={TENT} state={swap(c, 'sent@5', {eyes: 'dot', brows: 0.4, mouth: 'flat', pose: 'down'}, {eyes: 'lidded', brows: 0.9, mouth: 'smirk', pose: 'salute'})} />
			</TentSet>
		),
	},
	// 8  "two soldiers, two machine guns..."  the soldiers, guns appear on the words
	{
		at: 'sent@6',
		fade: 6,
		cam: [
			{pos: [-0.5, 1.6, 4.1], look: [0, 1.3, 0]},
			{pos: [0.4, 1.6, 3.8], look: [0, 1.35, 0]},
		],
		scene: (c) => (
			<TentSet>
				<Stick look={MAC} position={[-0.5, 0, 0.2]} seed={2} tint={TENT} state={(f) => ({eyes: 'dot', brows: 0.3, mouth: f > c.at('sent@8') ? 'grin' : 'smile', pose: 'hold', held: f > c.at('sent@8') ? 'gun' : 'none', face: 0.3})} />
				<Stick look={JIM} position={[0.5, 0, 0.0]} seed={3} tint={TENT} state={(f) => ({eyes: 'dot', brows: 0.3, mouth: f > c.at('sent@9') ? 'grin' : 'smile', pose: 'hold', held: f > c.at('sent@9') ? 'gun' : 'none', face: -0.3})} />
			</TentSet>
		),
	},
	// 9  "and 10,000 bullets."  low push onto the ammo crate
	{
		at: 'ammo',
		fade: 6,
		cam: [
			{pos: [-1.4, 1.05, -0.6], look: [-2.4, 0.45, -3.2]},
			{pos: [-1.75, 0.9, -1.4], look: [-2.4, 0.42, -3.2]},
		],
		scene: () => <TentSet />,
	},
	// 10 "How hard can it be?"  cocky soldier close-up (second voice)
	{
		at: 'easy',
		fade: 4,
		cam: [
			{pos: [0.3, 1.72, 2.6], look: [-0.1, 1.6, 0.2]},
			{pos: [0.2, 1.74, 2.2], look: [-0.1, 1.62, 0.2]},
		],
		scene: (c) => (
			<TentSet>
				<Stick look={MAC} position={[-0.2, 0, 0.2]} seed={2} tint={TENT} state={{eyes: 'lidded', brows: -0.2, browCock: 1, mouth: 'smirk', talk: c.speaking('easy'), pose: 'hold', held: 'gun', face: 0.45}} />
			</TentSet>
		),
	},
	// 11 "On day one, the emus split into small groups and ran out of range."
	{
		at: 'day1',
		fade: 8,
		cam: [
			{pos: [0.3, 1.8, 7.4], look: [0, 1.2, -1]},
			{pos: [0.2, 1.95, 8.2], look: [0, 1.2, -3]},
		],
		scene: (c) => {
			const go = c.at('day1@5');
			const groups = [
				{dx: -1, dz: -0.2},
				{dx: 1, dz: -0.2},
				{dx: -0.35, dz: -1},
				{dx: 0.4, dz: -1},
			];
			const run = Math.max(0, c.f - go);
			return (
				<FarmSet time="golden" wheat={[-22, 22, -26, -6]} focus={[0, 0, -2]} shadowArea={26}>
					{groups.flatMap((g, gi) =>
						[0, 1, 2].map((k) => {
							const seed = 40 + gi * 3 + k;
							const bx = g.dx * 1.2 + (k - 1) * 0.7;
							const bz = -3 + g.dz * 1.2 + k * 0.5;
							return (
								<EmuR
									key={seed}
									seed={seed}
									tint={GOLD}
									flip={g.dx > 0}
									position={[bx + g.dx * run * 0.1, 0, bz + g.dz * run * 0.1]}
									state={(f) => (f < go ? {eye: 'wide', peck: 0} : {run: (f - go) * 0.6 + k, eye: 'dot'})}
								/>
							);
						}),
					)}
					<Stick look={MAC} position={[-0.55, 0, 3.2]} seed={2} tint={GOLD} state={swap(c, 'day1@9', {eyes: 'lidded', brows: 0.7, mouth: 'flat', pose: 'hold', held: 'gun', face: -0.6}, {eyes: 'wide', brows: -0.8, mouth: 'o', pose: 'shrug', face: -0.4, sweat: 0.8})} />
					<Stick look={JIM} position={[0.55, 0, 3.0]} seed={3} tint={GOLD} state={swap(c, 'day1@10', {eyes: 'lidded', brows: 0.7, mouth: 'flat', pose: 'hold', held: 'gun', face: 0.6}, {eyes: 'wide', brows: -0.9, mouth: 'wavy', pose: 'hold', held: 'gun', face: 0.4})} />
				</FarmSet>
			);
		},
	},
	// 12 "Days later, they ambushed a thousand emus at a dam."
	{
		at: 'dam',
		fade: 8,
		cam: [
			{pos: [3, 4.5, 11], look: [0, 0.5, -6]},
			{pos: [1.5, 2.6, 7.5], look: [0, 0.6, -6]},
		],
		scene: () => (
			<FarmSet time="day" dam={[0, 0, -8]} wheat={[-22, 22, -30, -19]} focus={[0, 0, -6]} shadowArea={28}>
				{H_DAM.map((e, i) => {
					const a = (i / H_DAM.length) * Math.PI * 2;
					const r = 9.6 + (i % 3) * 0.9;
					return <EmuR key={e.seed} position={[Math.cos(a) * r, 0, -8 + Math.sin(a) * r * 0.7]} seed={e.seed} height={e.h} flip={Math.cos(a) > 0} state={(f) => peck(f, e.ph)} />;
				})}
				<Stick look={MAC} position={[1.5, 0, 3.6]} seed={2} state={{eyes: 'lidded', brows: 0.8, mouth: 'smirk', pose: 'hold', held: 'gun', face: -0.7}} />
			</FarmSet>
		),
	},
	// 13 "About twelve shots in... the gun jammed."
	{
		at: 'jam',
		fade: 6,
		cam: [
			{pos: [0.9, 1.5, 3.9], look: [0.2, 1.2, 0]},
			{pos: [0.5, 1.55, 2.9], look: [0.15, 1.3, 0]},
		],
		scene: (c) => {
			const j = c.at('jam@6');
			const s0 = c.at('jam@1');
			return (
				<FarmSet time="day" dam={[0, 0, -8]} wheat={[-22, 22, -30, -19]} focus={[0, 0, -2]}>
					<Stick
						look={JIM}
						position={[0, 0, 0.3]}
						seed={3}
						state={(f) =>
							f < j
								? {eyes: 'squeeze', brows: 1, mouth: 'teeth', pose: 'hold', held: 'gun', face: 0.5, flash: f >= s0 && f % 4 < 2 ? 1 : 0, shake: f >= s0 ? 0.6 : 0}
								: {eyes: 'wide', brows: -0.8, mouth: 'o', pose: 'hold', held: 'gun', face: 0.5, smoke: Math.min(2, (f - j) / 18), sweat: 1}
						}
					/>
					{herd(6, 21, [-6, 6, -6, -2]).map((e) => (
						<EmuR key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} state={(f) => peck(f, e.ph)} />
					))}
				</FarmSet>
			);
		},
	},
	// 14 "Not now, not now!"  hard cut, extreme close, shaking the gun
	{
		at: 'notnow',
		fade: 0,
		shake: 0.012,
		cam: [
			{pos: [0.35, 1.68, 2.0], look: [0.1, 1.5, 0.3]},
			{pos: [0.3, 1.7, 1.8], look: [0.1, 1.52, 0.3]},
		],
		scene: (c) => (
			<FarmSet time="day" dam={[0, 0, -8]} wheat={[-22, 22, -30, -19]} focus={[0, 0, 0]}>
				<Stick look={JIM} position={[0, 0, 0.3]} seed={3} state={{eyes: 'squeeze', brows: 1, mouth: 'shout', talk: c.speaking('notnow'), pose: 'hold', held: 'gun', face: 0.3, shake: 1, stress: 1, sweat: 1, smoke: 2}} />
			</FarmSet>
		),
	},
	// 15 "So they put a machine gun on a truck."  tracking the truck along the road
	{
		at: 'truck',
		fade: 8,
		cam: [
			{pos: [3.5, 3.0, 19.5], look: [3.0, 1.5, 7]},
			{pos: [1.0, 3.0, 19.5], look: [0.5, 1.5, 7]},
		],
		scene: (c) => {
			const tx = 2.6 - c.f * 0.04;
			return (
				<FarmSet time="day" focus={[0, 0, 7]}>
					<Truck position={[tx, 0, 7.2]} rotY={Math.PI} roll={c.f * 0.15} bump={0.25} />
					<Stick look={MAC} position={[tx + 1.05, 1.1 + Math.abs(Math.sin(c.f * 0.9)) * 0.045, 7.2]} height={1.9} seed={2} shadow={0} state={{eyes: 'lidded', brows: 0.7, mouth: 'grin', pose: 'hold', held: 'gun', face: -0.5}} flip />
				</FarmSet>
			);
		},
	},
	// 16 "But the truck couldn't keep up, and the ride was too bumpy to aim."
	{
		at: 'slow',
		fade: 6,
		cam: [
			{pos: [1.0, 3.0, 19.0], look: [0.6, 1.4, 7]},
			{pos: [-2.6, 3.0, 19.0], look: [-3.0, 1.4, 7]},
		],
		scene: (c) => {
			const tx = 1.6 - c.f * 0.035;
			const bumpy = c.f > c.at('slow@10') ? 1 : 0.6;
			const yb = Math.abs(Math.sin(c.f * 0.9)) * 0.18 * bumpy;
			return (
				<FarmSet time="day" focus={[-3, 0, 7]} shadowArea={28}>
					<Truck position={[tx, 0, 7.2]} rotY={Math.PI} roll={c.f * 0.14} bump={bumpy} />
					<Stick
						look={MAC}
						position={[tx + 1.05, 1.1 + yb * 1.6, 7.2]}
						height={1.9}
						seed={2}
						shadow={0}
						flip
						state={(f) => ({eyes: f > c.at('slow@10') ? 'squeeze' : 'wide', brows: -0.9, mouth: f > c.at('slow@10') ? 'shout' : 'wavy', pose: 'hold', held: 'gun', face: -0.5, sweat: 1, shake: 0.8, bounce: yb})}
					/>
					{[0, 1, 2, 3].map((k) => (
						<EmuR key={k} seed={60 + k} position={[-0.6 - k * 1.3 - c.f * 0.055, 0, 7.6 + (k % 2) * 0.9]} state={(f) => ({run: f * 0.7 + k, eye: 'smug'})} />
					))}
				</FarmSet>
			);
		},
	},
	// 17 "Meredith reported 986 kills,"  writing the report at the map table
	{
		at: 'report',
		fade: 8,
		cam: [
			{pos: [0.6, 1.7, 2.6], look: [0, 1.3, -1.8]},
			{pos: [0.4, 1.72, 1.4], look: [0, 1.4, -1.8]},
		],
		scene: () => (
			<TentSet>
				<Stick look={MER} position={[0.1, 0, -2.15]} seed={1} tint={TENT} state={{eyes: 'lidded', brows: 0.3, mouth: 'smirk', pose: 'write', held: 'pen', face: -0.2, browCock: 0.6}} />
			</TentSet>
		),
	},
	// 18 "for 9,860 bullets. Ten bullets per bird."  top-down on the report, sticky note on "Ten"
	{
		at: 'report@4',
		fade: 6,
		cam: [
			{pos: [0.0, 2.05, -0.85], look: [0, 0.86, -1.15], fov: 40},
			{pos: [0.05, 1.75, -0.95], look: [0.05, 0.86, -1.15], fov: 40},
		],
		scene: (c) => {
			const s = pop(c.f, c.at('ten'), 5);
			return (
				<TentSet>
					<mesh position={[0, 0.875, -1.15]} rotation={[-Math.PI / 2, 0, 0.04]}>
						<planeGeometry args={[0.6, 0.77]} />
						<meshStandardMaterial map={reportTex()} roughness={0.9} />
					</mesh>
					{s > 0 && (
						<mesh position={[0.12, 0.88, -1.02]} rotation={[-Math.PI / 2, 0, -0.14]} scale={[s, s, s]}>
							<planeGeometry args={[0.34, 0.24]} />
							<meshStandardMaterial map={stickyTex()} roughness={0.9} />
						</mesh>
					)}
				</TentSet>
			);
		},
	},
	// 19 "He said with soldiers who could take bullets like these birds, he could face any army in the world."
	{
		at: 'quote',
		fade: 8,
		cam: [
			{pos: [0.8, 1.6, 5.4], look: [0.1, 1.35, 0]},
			{pos: [0.2, 1.6, 4.4], look: [0.05, 1.4, 0]},
		],
		scene: (c) => (
			<FarmSet time="golden" clear={[[-0.6, 0.4, 1.2], [1.0, -1.0, 1.2]]} focus={[0, 0, 0]}>
				<Stick
					look={MER}
					position={[-0.45, 0, 0.4]}
					seed={1}
					tint={GOLD}
					state={swap(c, 'quote@13', {eyes: 'lidded', brows: -0.3, mouth: 'flat', pose: 'think', face: 0.6}, {eyes: 'lidded', brows: 0.9, mouth: 'teeth', pose: 'fist', face: 0.2})}
				/>
				<EmuR position={[0.7, 0, -1.0]} seed={4} tint={GOLD} state={(f) => ({eye: f > c.at('quote@9') ? 'smug' : 'dot', chew: true})} />
			</FarmSet>
		),
	},
	// 20 "In December, the soldiers went home."  sunset walk-off with the truck
	{
		at: 'home',
		fade: 8,
		cam: [
			{pos: [2.2, 1.8, 13.0], look: [1.0, 1.2, 7]},
			{pos: [0.2, 1.8, 12.4], look: [-1.0, 1.25, 7]},
		],
		scene: (c) => {
			const wx = (x0: number) => x0 - c.f * 0.035;
			return (
				<FarmSet time="sunset" focus={[0, 0, 7]}>
					<Truck position={[wx(-3) - c.f * 0.01, 0, 6.6]} rotY={Math.PI} roll={c.f * 0.06} />
					<Stick look={MER} position={[wx(1.2), 0, 7.6]} seed={1} tint={DUSK} flip state={(f) => ({eyes: 'lidded', brows: -0.6, mouth: 'frown', walk: f * 0.32, face: -0.5})} />
					<Stick look={MAC} position={[wx(2.6), 0, 7.8]} seed={2} tint={DUSK} flip state={(f) => ({eyes: 'lidded', brows: -0.6, mouth: 'frown', walk: f * 0.32 + 1, pose: 'hold', held: 'gun', face: -0.5})} />
					<Stick look={JIM} position={[wx(4.0), 0, 7.6]} seed={3} tint={DUSK} flip state={(f) => ({eyes: 'closed', brows: -0.8, mouth: 'wavy', walk: f * 0.32 + 2, pose: 'hold', held: 'gun', face: -0.5, smoke: 0.6})} />
				</FarmSet>
			);
		},
	},
	// 21 "The emus stayed." + "Follow for more history that sounds fake."  emu in Meredith's cap
	{
		at: 'stayed',
		fade: 8,
		cam: [
			{pos: [0.4, 1.55, 4.8], look: [0.15, 1.6, 0]},
			{pos: [0.25, 1.6, 3.9], look: [0.1, 1.72, 0], at: 'cta'},
			{pos: [0.2, 1.62, 3.6], look: [0.1, 1.75, 0], t: 1},
		],
		scene: (c) => (
			<FarmSet time="sunset" clear={[[0.3, 0, 1.6]]} focus={[0, 0, 0]}>
				<EmuR position={[0.3, 0, 0]} seed={4} height={2.3} tint={DUSK} state={(f) => ({eye: 'smug', chew: f < c.at('cta'), hat: f > c.at('stayed@2') + 3 ? 'peaked' : 'none'})} />
				{H_DUSK.map((e) => (
					<EmuR key={e.seed} position={[e.x, 0, e.z]} seed={e.seed} flip={e.flip} tint={DUSK} state={(f) => peck(f, e.ph)} />
				))}
			</FarmSet>
		),
	},
];

export const EmuWarV2: React.FC = () => (
	<EpisodeFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<Captions timings={timings} />
		<Audio src={staticFile('emu-war-v2/voice.wav')} />
	</EpisodeFrame>
);
