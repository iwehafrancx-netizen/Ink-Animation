/**
 * "Cao Chong Weighs the Elephant" (YouTube Short, 1080x1920). Detail standard + exact contact.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SPose, SState} from '../../engine/draw/stickman';
import {B, Cy, Glow, Label, Sp, V3} from '../../engine/low/Kit';
import {PH, Preload} from '../../engine/real/assets';
import {Puppet3D, walkAlong} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey, orbitKeys} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/ep9/timings.json';
import {CHALK} from '../mpemba/Props';
import {Rope} from '../gordian/Props';
import {Balance, BambooSlips, BOAT_P, Boat, DECK_Y, DOCK_Y, Elephant, Lantern, Palace, Ripples, River, Steelyard, Stone, StonePile, trunkPts, ZH} from './Props';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const ELEPHANT_FRAMES = tl.totalFrames + 20;

// ---------------- helpers ----------------
const sec = (at: string) => tl.seconds(at);
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const after = (c: ShotCtx, at: string) => c.f >= c.at(at);
const K = (pos: V3, look: V3, fov = 50, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const faceTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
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
/** both hands on the sides of a round object (radius r) centred at c */
const gripBall = (pos: V3, yaw: number, scale: number, c: V3, r: number): SPose => {
	const off = r + HAND_R * scale;
	const sx = Math.cos(yaw);
	const sz = -Math.sin(yaw);
	return {l3: toLocal(pos, yaw, scale, [c[0] - sx * off, c[1], c[2] - sz * off]), r3: toLocal(pos, yaw, scale, [c[0] + sx * off, c[1], c[2] + sz * off])};
};
/** elephant-local point -> world (elephant at p with yaw ry, scale s) */
const eW = (p: V3, ry: number, l: V3, s = 1): V3 => toWorld(p, ry, s, l);

// ---------------- cast ----------------
const CAOCAO: SLook = {shirt: '#2a1a1a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'guan', beard: true, mustache: true, accent: '#d4af37'};
const CHONG: SLook = {shirt: '#7aa87a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'topknot'};
const OFFICIALS: SLook[] = [
	{shirt: '#1f3f6a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'guan', beard: true},
	{shirt: '#6a1a1a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'guan', mustache: true},
	{shirt: '#3a5a3a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'guan', beard: true, glasses: false},
	{shirt: '#5a3a6a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'guan'},
	{shirt: '#6a5a2a', outfit: 'tee', hair: 'short', hairColor: '#333', hat: 'guan', beard: true},
];
const WORKERS: SLook[] = [
	{shirt: '#8a7a5a', outfit: 'tee', hair: 'bun', hairColor: '#1a1a1a', hat: 'straw'},
	{shirt: '#5a6a7a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'none'},
	{shirt: '#7a5a3a', outfit: 'tee', hair: 'bun', hairColor: '#1a1a1a', hat: 'none'},
];
const ELDER: SLook = {shirt: '#4a4a5a', outfit: 'tee', hair: 'bald', hairColor: '#ddd', hat: 'none', beard: true};
const KIDS: SLook[] = [
	{shirt: '#c96a4a', outfit: 'tee', hair: 'short', hairColor: '#1a1a1a', hat: 'topknot'},
	{shirt: '#4a8ac9', outfit: 'tee', hair: 'bun', hairColor: '#1a1a1a', hat: 'none'},
];
const KID = 0.68;

// ---------------- courtyard layout ----------------
const EL_P: V3 = [0.3, 0, -0.6];
const EL_Y = 0.35;
const CAO_P: V3 = [-2.4, 0, 1.4];
const OFF_RING: V3[] = [[-2.8, 0, -0.6], [2.9, 0, 0.2], [2.4, 0, 1.8], [-1.0, 0, 2.6], [3.3, 0, -1.6]];
const Officials: React.FC<{state?: SState | ((i: number) => SState); look?: V3}> = ({state, look = add(EL_P, [0, 0, 1])}) => (
	<>
		{OFF_RING.map((p, i) => {
			const st = typeof state === 'function' ? state(i) : state;
			return <Puppet3D key={i} look={OFFICIALS[i]} position={p} yaw={faceTo(p, look)} faceCam={0} seed={20 + i} state={st ?? {eyes: 'wide', mouth: 'o', brows: 0.3, browUp: 1, act: 'ask'}} />;
		})}
	</>
);

// ---------------- river layout ----------------
const SINK_E = 0.32; // how far the elephant pushes the boat down
const MARK_Y = SINK_E; // boat-local height of the waterline with the elephant aboard
/** world deck height for a given sink */
const deckY = (sink: number) => DECK_Y - sink;
/** elephant path dock -> boat (x), returns position (y on dock or deck) */
const elOnPath = (k: number, sink: number): {p: V3; walk: number} => {
	const x = -6.2 + k * 7.4;
	const y = x < -2.6 ? DOCK_Y : x < -1.6 ? DOCK_Y + (deckY(sink) - DOCK_Y) * ((x + 2.6) / 1.0) : deckY(sink);
	return {p: [x, y, 0], walk: k * 7.4 * 2.4};
};
const Gangplank: React.FC<{sink: number}> = ({sink}) => {
	const y0 = DOCK_Y;
	const y1 = deckY(sink);
	return <B p={[-2.1, (y0 + y1) / 2, 0]} r={[0, 0, Math.atan2(y1 - y0, 1.2)]} s={[1.3, 0.08, 1.6]} c="#8a5a2e" />;
};
const Handler: React.FC<{p: V3; yaw: number; ropeTo: V3; seed?: number; state?: SState}> = ({p, yaw, ropeTo, seed = 60, state}) => {
	const h = toWorld(p, yaw, 1, [0.22, 1.0, 0.3]);
	return (
		<>
			<Puppet3D look={WORKERS[0]} position={p} yaw={yaw} faceCam={0} seed={seed} state={{eyes: 'dot', mouth: 'smile', ...state, pose: {l3: DOWN_L, r3: toLocal(p, yaw, 1, h)}, still: true}} />
			<Rope pts={[ropeTo, lerp3(ropeTo, h, 0.5).map((v, i) => (i === 1 ? v - 0.25 : v)) as V3, h]} r={0.018} rep={10} />
		</>
	);
};

// =====================================================================
const SHOTS: Shot[] = [
	// l1 "About one thousand eight hundred years ago in China," - crane down over the Chancellor's palace
	{
		at: 'l1',
		cam: [K([4, 20, 22], [0, 3, -6], 56), K([1.5, 3.2, 9], [0, 3.6, -6], 54)],
		scene: (c) => (
			<Palace f={c.f}>
				<Label id="t-china" text={'CHINA · ~208 AD'} p={[0, 9.2, -8]} w={6} h={1} bg="transparent" fg="#fff4d8" size={0.85} glow />
			</Palace>
		),
	},
	// l1@9 "a ruler named Cao Cao was given an elephant as a gift."
	{
		at: 'l1@9',
		trans: 'dissolve',
		cam: [K([-3.4, 1.8, 5.6], [-1.6, 1.6, 0.4], 52), K([-0.6, 2.0, 7.2], [-0.6, 1.7, -0.2], 54)],
		scene: (c) => {
			const w = walkAlong([[5.5, 0, 2.5], [EL_P[0], 0, EL_P[2]]], ease(k01(c.f, 0, c.dur - 15)));
			const ry = c.f < c.dur - 15 ? w.yaw : EL_Y;
			const neck = eW(w.pos, ry, [0.0, 1.9, 1.2]);
			const hp: V3 = add(w.pos, [-Math.sin(ry) * 0 - 1.3 * Math.sin(ry + 0.6), 0, -1.3 * Math.cos(ry + 0.6) + 2.2]);
			return (
				<Palace f={c.f}>
					<Elephant p={w.pos} ry={ry} f={c.f} walk={c.f < c.dur - 15 ? w.walk * 1.1 : undefined} />
					<Handler p={[hp[0], 0, hp[2]]} yaw={faceTo([hp[0], 0, hp[2]], CAO_P)} ropeTo={neck} />
					<Puppet3D look={CAOCAO} position={CAO_P} yaw={faceTo(CAO_P, w.pos)} faceCam={0} seed={1} state={{eyes: 'wide', mouth: 'o', brows: 0.3, browUp: 1, pose: 'hips'}} />
					{after(c, 'l1@12') && <Label id="n-cao" text="CAO CAO 曹操" p={[CAO_P[0], 2.2, CAO_P[2]]} w={1.2} h={0.2} bg="#111" fg="#ffd23f" size={0.75} font={ZH} />}
					{after(c, 'l1@19') && <Label id="l1-gift" text="A GIFT" p={[w.pos[0], 3.3, w.pos[2]]} w={1.0} h={0.25} bg="#a3161a" fg="#fff" size={0.75} />}
				</Palace>
			);
		},
	},
	// l2 "Nobody in his court had seen one up close before, and everyone was curious about it." - an official touches the trunk tip
	{
		at: 'l2',
		trans: 'dissolve',
		cam: orbitKeys(add(EL_P, [0, 1.6, 0.8]), 5.6, 1.6, 0.2, 1.1, sec('l2'), sec('l3'), 4, 52, 1.5),
		scene: (c) => {
			const tip = eW(EL_P, EL_Y, trunkPts(c.f)[12]);
			const op: V3 = add(tip, [0.15, 0, 0.62]);
			op[1] = 0;
			const oy = faceTo(op, tip);
			const touch = add(tip, [0, 0, HAND_R + 0.07]);
			return (
				<Palace f={c.f}>
					<Elephant p={EL_P} ry={EL_Y} f={c.f} />
					<Officials />
					<Puppet3D look={OFFICIALS[3]} position={op} yaw={oy} faceCam={0} seed={40} state={{eyes: 'wide', mouth: 'o', brows: 0.4, browUp: 1, pose: {l3: DOWN_L, r3: toLocal(op, oy, 1, touch)}, still: true}} />
				</Palace>
			);
		},
	},
	// l3 "Then someone asked a question: how much does it weigh?"
	{
		at: 'l3',
		trans: 'whip',
		cam: [K([1.6, 1.8, 6.6], [2.4, 1.6, 1.8], 48), K([2.0, 1.75, 5.2], [2.4, 1.7, 1.8], 44)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<Officials state={(i) => (i === 2 ? {eyes: 'dot', mouth: 'open', brows: 0.5, pose: 'ask', talk: true} : {eyes: 'dot', mouth: 'flat', brows: 0.2, act: 'think'})} />
				{after(c, 'l3@5') && <Label id="l3-q" text={'HOW MUCH\nDOES IT WEIGH?'} p={[2.4, 2.45, 1.8]} w={1.4} h={0.5} bg="#ffffff" fg="#111" size={0.75} border="#111" />}
			</Palace>
		),
	},
	// l4 "It sounded simple, but it wasn't." - shrugs all round
	{
		at: 'l4',
		trans: 'dissolve',
		cam: [K([-1.2, 1.9, 6.4], [0.2, 1.4, 0.8], 54), K([-0.4, 1.8, 5.6], [0.2, 1.5, 0.8], 50)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<Officials look={[0, 0, 2]} state={(i) => (after(c, 'l4@3') ? {eyes: 'wide', mouth: 'wavy', brows: -0.7, pose: 'shrug'} : {eyes: 'happy', mouth: 'smile', brows: 0.2, pose: 'hips'})} />
			</Palace>
		),
	},
	// l5 "There was no scale big enough for an elephant." - the palace steelyard next to the giant: crane up
	{
		at: 'l5',
		trans: 'whip',
		cam: [K([-1.6, 1.0, 4.2], [-1.6, 1.5, 1.2], 50), K([-0.8, 3.6, 6.6], [0, 2.2, 0], 54)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<Steelyard p={[-1.6, 0, 1.4]} f={c.f} stones={3} tilt={0.05} />
				{after(c, 'l5@3') && <Label id="l5-small" text="TOO SMALL" p={[-1.6, 3.0, 1.4]} w={1.0} h={0.22} bg="#c0141a" fg="#fff" size={0.75} />}
			</Palace>
		),
	},
	// l6 "Cutting it into pieces was out of the question." - one official lifts an axe; NO!
	{
		at: 'l6',
		trans: 'whip',
		cam: [K([2.4, 1.7, 5.4], [1.4, 1.6, 1.4], 50), K([2.0, 1.75, 4.6], [1.2, 1.7, 1.4], 46)],
		scene: (c) => {
			const op: V3 = [1.9, 0, 2.2];
			const oy = faceTo(op, EL_P);
			const grip = toWorld(op, oy, 1, [0.15, 1.45, 0.25]);
			const head = toWorld(op, oy, 1, [0.15, 2.15, 0.35]);
			return (
				<Palace f={c.f}>
					<Elephant p={EL_P} ry={EL_Y} f={c.f} trunkUp={ease(k01(c.f, 6, 16))} />
					<Puppet3D look={OFFICIALS[1]} position={op} yaw={oy} faceCam={0} seed={21} state={{eyes: 'squeeze', mouth: 'teeth', brows: 0.8, pose: {l3: toLocal(op, oy, 1, add(grip, [0, -0.15, 0])), r3: toLocal(op, oy, 1, grip)}, still: true}} />
					<Cy p={lerp3(add(grip, [0, -0.3, 0]), head, 0.5)} rt={0.02} h={1.0} c="#6a4426" />
					<B p={add(head, [0, -0.05, 0.1])} r={[0, oy, 0]} s={[0.05, 0.22, 0.3]} c="#9aa2ac" metal={0.9} rough={0.25} />
					{after(c, 'l6@4') && <Label id="l6-x" text="✕" p={[1.9, 2.6, 2.2]} w={1.0} h={1.0} bg="transparent" fg="#e8221a" size={0.95} glow />}
					{after(c, 'l6@4') && <Label id="l6-no" text="OUT OF THE QUESTION" p={[1.9, 3.25, 2.2]} w={1.6} h={0.2} bg="#111" fg="#fff" size={0.7} />}
				</Palace>
			);
		},
	},
	// l7 "The officials argued and came up with ideas, but none of them would work."
	{
		at: 'l7',
		trans: 'dissolve',
		cam: [K([0, 2.2, 7.4], [0, 1.7, 0.6], 56), K([0.6, 2.0, 6.4], [0.3, 1.8, 0.6], 54)],
		scene: (c) => {
			const ideas: [string, V3][] = [['LIFT IT?', [-2.6, 2.5, -0.2]], ['A BIGGER SCALE?', [2.6, 2.5, 0.6]], ['JUST GUESS?', [-0.8, 2.75, 2.6]]];
			return (
				<Palace f={c.f}>
					<Elephant p={EL_P} ry={EL_Y} f={c.f} />
					<Officials look={[0, 0, 1]} state={{eyes: 'dot', mouth: 'shout', brows: 0.9, act: 'explain', talk: true}} />
					{ideas.map(([t, p], i) =>
						after(c, `l7@${2 + i * 2}`) ? (
							<group key={i} position={p}>
								<Label id={`idea-${i}`} text={t} w={1.3} h={0.24} bg="#ffffff" fg="#111" size={0.7} border="#111" />
								{after(c, 'l7@9') && <B p={[0, 0, 0.01]} r={[0, 0, 0.18]} s={[1.4, 0.04, 0.01]} c="#e8221a" shadow={false} />}
							</group>
						) : null,
					)}
				</Palace>
			);
		},
	},
	// l8 "Then Cao Cao's young son stepped forward." - a small boy walks out between the officials
	{
		at: 'l8',
		trans: 'whip',
		cam: [K([0.4, 0.9, 6.2], [0.4, 1.0, 2.6], 50), K([0.4, 1.0, 5.0], [0.4, 1.05, 2.6], 46)],
		scene: (c) => {
			const w = walkAlong([[-0.6, 0, 5.4], [0.2, 0, 3.0]], ease(k01(c.f, 4, c.dur - 4)));
			const there = c.f >= c.dur - 4;
			return (
				<Palace f={c.f}>
					<Elephant p={EL_P} ry={EL_Y} f={c.f} />
					<Officials />
					<Puppet3D look={CHONG} position={w.pos} scale={KID} yaw={there ? Math.PI : w.yaw} faceCam={0} seed={2} state={there ? {eyes: 'dot', mouth: 'smile', brows: 0.5, pose: 'hips'} : {eyes: 'dot', mouth: 'smile', brows: 0.4, walk: w.walk}} />
				</Palace>
			);
		},
	},
	// l9 "His name was Cao Chong, and he was only about six or seven years old." - tiny next to the elephant
	{
		at: 'l9',
		trans: 'dissolve',
		cam: [K([1.6, 1.1, 5.2], [0.4, 1.1, 2.6], 48), K([1.2, 2.2, 6.4], [0.3, 1.8, 1.2], 54)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<Puppet3D look={CHONG} position={[0.2, 0, 3.0]} scale={KID} yaw={0} faceCam={0} seed={2} state={{eyes: 'happy', mouth: 'grin', brows: 0.4, pose: 'hips'}} />
				{after(c, 'l9@3') && <Label id="n-chong" text="CAO CHONG 曹沖" p={[0.2, 1.55, 3.0]} w={1.2} h={0.2} bg="#111" fg="#ffd23f" size={0.75} font={ZH} />}
				{after(c, 'l9@10') && <Label id="l9-age" text="AGE 6–7" p={[0.2, 1.3, 3.0]} w={0.6} h={0.16} bg="#ffd23f" fg="#111" size={0.75} />}
			</Palace>
		),
	},
	// l10 "He said he knew how to do it." - he points; his father raises a brow
	{
		at: 'l10',
		trans: 'whip',
		cam: [K([-0.3, 1.35, 6.2], [-0.6, 1.1, 2.8], 50), K([-0.4, 1.3, 5.4], [-0.6, 1.1, 2.8], 48)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<Puppet3D look={CHONG} position={[0.2, 0, 3.0]} scale={KID} yaw={-0.9} faceCam={0} seed={2} state={{eyes: 'lidded', mouth: 'grin', brows: 0.6, pose: 'point', talk: true}} />
				<Puppet3D look={CAOCAO} position={[-1.4, 0, 2.6]} yaw={1.2} faceCam={0} seed={1} state={{eyes: 'dot', mouth: 'flat', brows: 0.6, browCock: 1, pose: 'hips'}} />
			</Palace>
		),
	},
	// l11 "First, they led the elephant onto a boat." - across the gangplank
	{
		at: 'l11',
		trans: 'flash',
		cam: [K([-3.6, 2.6, 9], [-3.0, 1.6, 0], 54), K([-0.4, 2.4, 9.2], [0.2, 1.6, 0], 54)],
		scene: (c) => {
			const k = ease(k01(c.f, 0, c.dur));
			const sink = SINK_E * k01(k, 0.55, 1);
			const e = elOnPath(k, sink);
			const neck = eW(e.p, Math.PI / 2, [0, 1.9, 1.2]);
			const hp: V3 = [e.p[0] + 2.6, k > 0.5 ? deckY(sink) : DOCK_Y, 0.9];
			return (
				<River f={c.f}>
					<Boat sink={sink} f={c.f} />
					<Gangplank sink={sink} />
					<Elephant p={e.p} ry={Math.PI / 2} f={c.f} walk={e.walk} />
					<Handler p={hp} yaw={Math.PI / 2 + 0.3} ropeTo={neck} state={{walk: e.walk}} />
					<Ripples p={BOAT_P} f={c.f} strength={k} />
				</River>
			);
		},
	},
	// l12 "The boat sank a little into the water," - low at the waterline: the hull goes down
	{
		at: 'l12',
		trans: 'dissolve',
		cam: [K([-1.6, 1.1, 7.6], [1.2, 0.9, 0.4], 52), K([-0.8, 0.7, 6.4], [1.2, 0.7, 0.8], 48, 'l12@7')],
		scene: (c) => {
			const sink = SINK_E * (0.4 + 0.6 * ease(k01(c.f, 0, c.at('l12@6'))));
			return (
				<River f={c.f}>
					<Boat sink={sink} f={c.f}>
						<Elephant p={[0, 0, 0]} ry={Math.PI / 2} f={c.f} />
					</Boat>
					<Gangplank sink={sink} />
					<Ripples p={BOAT_P} f={c.f} />
					<B p={[1.2, 0.03, 1.32]} s={[6.6, 0.01, 0.06]} c="#e8f4f0" opacity={0.6} shadow={false} />
				</River>
			);
		},
	},
	// l12@8 "and he had them make a mark on the side where the water reached." - painted with a long brush from a skiff
	{
		at: 'l12@8',
		trans: 'whip',
		cam: [K([0.4, 1.2, 6.2], [2.1, 0.6, 1.8], 50), K([0.7, 0.9, 5.2], [1.9, 0.45, 1.6], 46)],
		scene: (c) => {
			const paint = ease(k01(c.f, c.at('l12@13'), c.at('l12@20')));
			const sp: V3 = [2.7, 0.22, 2.6];
			const sy = Math.PI;
			const tipX = 3.0 - 2.6 * paint;
			const tip: V3 = [tipX, 0.0, 1.3 + 0.01];
			const hand: V3 = add(toWorld(sp, sy, 1, [0.2, 1.05, 0.35]), [tipX - 0.4 - 0.6, 0, 0]);
			const handC: V3 = [Math.max(sp[0] - 0.5, Math.min(sp[0] + 0.5, hand[0])), hand[1], hand[2]];
			return (
				<River f={c.f}>
					<Boat sink={SINK_E} f={c.f} mark={paint >= 1 ? MARK_Y : undefined} markGlow={paint >= 1 ? 1 : 0}>
						<Elephant p={[0, 0, 0]} ry={Math.PI / 2} f={c.f} />
					</Boat>
					{paint > 0 && paint < 1 && <B p={[(tipX + 3.0) / 2, 0.0, 1.302]} s={[Math.max(0.01, 3.0 - tipX), 0.035, 0.008]} c="#d6261c" shadow={false} />}
					<Ripples p={BOAT_P} f={c.f} />
					{/* the skiff */}
					<group position={[sp[0], 0.05, sp[2]]}>
						<B p={[0, 0, 0]} s={[2.4, 0.25, 0.9]} c="#7a5030" />
						<B p={[0, 0.14, 0]} s={[2.2, 0.03, 0.8]} c="#a8784a" />
					</group>
					<Puppet3D look={WORKERS[1]} position={sp} yaw={sy} faceCam={0} seed={61} state={{eyes: 'dot', mouth: 'flat', brows: 0.5, pose: {l3: DOWN_L, r3: toLocal(sp, sy, 1, handC)}, still: true, crouch: 0.5}} />
					<Rope pts={[handC, lerp3(handC, tip, 0.5), tip]} r={0.012} rep={4} />
					<Sp p={tip} rad={0.03} sc={[1, 1.6, 1]} c="#d6261c" />
					<Puppet3D look={CHONG} position={[-3.4, DOCK_Y, 1.4]} scale={KID} yaw={1.4} faceCam={0} seed={2} state={{eyes: 'dot', mouth: 'open', brows: 0.5, pose: 'point', talk: true}} />
					{paint >= 1 && <Label id="l12-mark" text="THE MARK" p={[1.7, 0.55, 1.45]} w={0.8} h={0.18} bg="#d6261c" fg="#fff" size={0.75} />}
				</River>
			);
		},
	},
	// l13 "Then they took the elephant off the boat." - it walks back; the boat rises; the mark now sits above the water
	{
		at: 'l13',
		trans: 'dissolve',
		cam: [K([-2.0, 2.2, 9.6], [-1.8, 1.4, 0], 54), K([-0.4, 1.3, 7.2], [0.8, 0.6, 0.8], 52)],
		scene: (c) => {
			const k = ease(k01(c.f, 0, c.dur));
			const kk = 1 - k;
			const sink = SINK_E * k01(kk, 0.55, 1);
			const e = elOnPath(kk, sink);
			return (
				<River f={c.f}>
					<Boat sink={sink} f={c.f} mark={MARK_Y} />
					<Gangplank sink={sink} />
					<Elephant p={e.p} ry={-Math.PI / 2} f={c.f} walk={e.walk} />
					<Ripples p={BOAT_P} f={c.f} strength={0.6} />
				</River>
			);
		},
	},
	// l14 "Next, they loaded stones onto the same boat, one after another," - workers carry stones with both hands
	{
		at: 'l14',
		trans: 'whip',
		cam: [K([-4.6, 2.4, 6.4], [-1.4, 1.0, 0], 52), K([-2.2, 2.6, 6.8], [0.6, 0.9, 0], 52, 'l14@10')],
		scene: (c) => {
			const n = Math.floor(ease(k01(c.f, 0, c.at('l14@11'))) * 80);
			const sink = SINK_E * (n / 120);
			return (
				<River f={c.f}>
					<Boat sink={sink} f={c.f} mark={MARK_Y}>
						<StonePile p={[0.4, 0, 0]} n={n} />
					</Boat>
					<Gangplank sink={sink} />
					{[0, 1, 2].map((i) => {
						const t = ((c.f / 45 + i / 3) % 1 + 1) % 1;
						const pos: V3 = [-6.4 + t * 5.2, t < 0.7 ? DOCK_Y : DOCK_Y + (deckY(sink) - DOCK_Y) * ((t - 0.7) / 0.3), -0.6 + i * 0.5];
						const yaw = Math.PI / 2;
						const st = toWorld(pos, yaw, 1, [0, 1.0, 0.38]);
						return (
							<group key={i}>
								<Puppet3D look={WORKERS[i]} position={pos} yaw={yaw} faceCam={0} seed={70 + i} state={{eyes: 'squeeze', mouth: 'teeth', brows: -0.3, sweat: 0.8, walk: t * 14, pose: gripBall(pos, yaw, 1, st, 0.2), still: true}} />
								<Stone p={st} r={0.2} seed={90 + i} />
							</group>
						);
					})}
					<StonePile p={[-7.2, DOCK_Y, -1.2]} n={30} w={1.6} d={1.2} />
				</River>
			);
		},
	},
	// l14@11 "until the water came up to the exact same mark." - the water meets the red line: glow
	{
		at: 'l14@11',
		trans: 'zoom',
		cam: [K([1.7, 0.6, 3.8], [1.7, 0.15, 1.3], 46), K([1.7, 0.4, 3.1], [1.7, 0.1, 1.3], 42)],
		scene: (c) => {
			const k = ease(k01(c.f, 0, c.at('l14@19')));
			const sink = SINK_E * (0.66 + 0.34 * k);
			return (
				<River f={c.f}>
					<Boat sink={sink} f={c.f} mark={MARK_Y} markGlow={k >= 1 ? 1 : 0}>
						<StonePile p={[0.4, 0, 0]} n={120} />
					</Boat>
					<Ripples p={BOAT_P} f={c.f} />
					{k >= 1 && <Label id="l14-same" text="EXACT SAME MARK" p={[1.7, 0.42, 1.45]} w={1.0} h={0.15} bg="#d6261c" fg="#fff" size={0.75} />}
				</River>
			);
		},
	},
	// l15 "Now the stones weighed the same as the elephant." - the giant balance hangs level
	{
		at: 'l15',
		trans: 'flash',
		cam: [K([0, 3.8, 15.5], [0, 3.4, -1], 56), K([0, 3.5, 14], [0, 3.3, -1], 56)],
		scene: (c) => (
			<Palace f={c.f}>
				<Balance p={[0, 0, -1]} tilt={Math.sin(c.f * 0.06) * 0.02 * (1 - k01(c.f, 0, 40))}>
					{(sd) => (sd < 0 ? <Elephant p={[0, 0, 0]} ry={Math.PI / 2} f={c.f} s={0.6} cloth /> : <StonePile p={[0, 0, 0]} n={90} w={2.4} d={2.0} />)}
				</Balance>
				{after(c, 'l15@3') && <Label id="l15-eq" text="=" p={[0, 4.6, -0.6]} w={1.2} h={1.2} bg="transparent" fg="#ffd23f" size={0.95} glow />}
			</Palace>
		),
	},
	// l16 "And stones could be weighed a few at a time, using the scales they already had." - basket by basket, tally counts up
	{
		at: 'l16',
		trans: 'whip',
		cam: [K([-4.2, 1.9, 3.6], [-6.4, 1.6, -0.6], 50), K([-4.8, 1.85, 2.8], [-6.4, 1.7, -0.6], 46)],
		scene: (c) => {
			const sy: V3 = [-6.4, DOCK_Y, -0.9];
			const wx = 0.45 + Math.min(0.5, (c.f % 45) / 45) * 0.5;
			const wp: V3 = [-5.7, DOCK_Y, -0.2];
			const wy = faceTo(wp, sy);
			const weight = add(sy, [wx, 2.03 - 0.3, 0]);
			const count = Math.floor(ease(k01(c.f, 0, c.dur)) * 37) + 1;
			return (
				<River f={c.f}>
					<Boat sink={SINK_E} f={c.f} mark={MARK_Y}>
						<StonePile p={[0.4, 0, 0]} n={Math.max(0, 120 - count * 3)} />
					</Boat>
					<Steelyard p={sy} f={c.f} wx={wx} stones={5} tilt={0.02} />
					<Puppet3D look={WORKERS[2]} position={wp} yaw={wy} faceCam={0} seed={72} state={{eyes: 'dot', mouth: 'flat', brows: 0.6, pose: {l3: DOWN_L, r3: toLocal(wp, wy, 1, add(weight, [0, 0.12, 0.08]))}, still: true}} />
					<PH id="chinese_tea_table" position={[-7.4, DOCK_Y, 0.6]} />
					<BambooSlips p={[-7.4, DOCK_Y + 0.5, 0.6]} />
					<Puppet3D look={OFFICIALS[0]} position={[-7.4, DOCK_Y, 0.0]} yaw={0.2} faceCam={0} seed={20} state={{eyes: 'lidded', mouth: 'flat', brows: 0.4, act: 'think'}} />
					<Label id={`tally-${count}`} text={`BASKET ${count}`} p={[-6.4, DOCK_Y + 2.75, -0.9]} w={1.1} h={0.22} bg="#111" fg="#ffd23f" size={0.75} />
				</River>
			);
		},
	},
	// l17 "The room went quiet. Then everyone agreed it was clever." - silence, then applause; a father's hand on his son's shoulder
	{
		at: 'l17',
		trans: 'dissolve',
		cam: [K([0.6, 1.5, 6.2], [-0.4, 1.2, 2.6], 50), K([0.2, 1.4, 5.0], [-0.5, 1.2, 2.6], 46)],
		scene: (c) => {
			const clap = after(c, 'l17@4');
			const kp: V3 = [0.0, 0, 2.8];
			const cp: V3 = [-0.75, 0, 2.6];
			const cy = 0.9;
			const sh = toWorld(kp, 0, KID, [-0.165, 1.15, 0]);
			const onShoulder = add(sh, [0, HAND_R + 0.11 * KID, 0]);
			return (
				<Palace f={c.f}>
					<Elephant p={EL_P} ry={EL_Y} f={c.f} />
					<Officials
						look={kp}
						state={(i) =>
							clap
								? {eyes: 'happy', mouth: 'grin', brows: 0.3, still: true, pose: {l3: [-HAND_R - Math.abs(Math.sin(c.f * 0.6 + i)) * 0.06, 1.2, 0.35], r3: [HAND_R + Math.abs(Math.sin(c.f * 0.6 + i)) * 0.06, 1.2, 0.35]}}
								: {eyes: 'wide', mouth: 'o', brows: 0.2, browUp: 1, pose: 'down'}
						}
					/>
					<Puppet3D look={CHONG} position={kp} scale={KID} yaw={0} faceCam={0} seed={2} state={{eyes: 'happy', mouth: 'grin', brows: 0.3, pose: 'hips', blush: clap ? 0.6 : 0}} />
					<Puppet3D look={CAOCAO} position={cp} yaw={cy} faceCam={0} seed={1} state={{eyes: clap ? 'happy' : 'dot', mouth: clap ? 'grin' : 'flat', brows: 0.3, pose: {l3: DOWN_L, r3: toLocal(cp, cy, 1, onShoulder)}, still: true}} />
					{clap && <Label id="l17-clever" text="CLEVER!" p={[-0.4, 2.45, 2.6]} w={1.0} h={0.25} bg="#ffd23f" fg="#111" size={0.8} />}
				</Palace>
			);
		},
	},
	// l18 "Some historians think parts of the story may have been added over time, since it was written down long after it happened."
	{
		at: 'l18',
		trans: 'whip',
		cam: [K([0.8, 2.2, -4.5], [0, 1.75, -6.7], 48), K([0.5, 2.1, -5.0], [0, 1.75, -6.7], 44)],
		scene: (c) => {
			const tp: V3 = [0, 0.9, -6.5];
			const sp: V3 = [0, 0.9, -6.95];
			const brushTip: V3 = [0.05 + Math.sin(c.f * 0.3) * 0.04, tp[1] + 0.51, tp[2] + 0.02 + Math.sin(c.f * 0.17) * 0.08];
			const brushTop = add(brushTip, [0.02, 0.16, -0.03]);
			return (
				<Palace f={c.f} night>
					<PH id="chinese_tea_table" position={tp} />
					<BambooSlips p={[0, tp[1] + 0.505, tp[2]]} />
					<Lantern p={[0.55, tp[1] + 0.75, tp[2] - 0.2]} f={c.f} s={0.6} />
					<pointLight position={[0.5, tp[1] + 0.9, tp[2]]} intensity={4} distance={4} color="#ffb070" />
					<Puppet3D look={ELDER} position={sp} yaw={0} faceCam={0} seed={50} state={{eyes: 'lidded', mouth: 'flat', brows: 0.5, pose: {l3: toLocal(sp, 0, 1, [-0.22, tp[1] + 0.56, tp[2] - 0.05]), r3: toLocal(sp, 0, 1, brushTop)}, still: true}} />
					<Cy p={lerp3(brushTip, brushTop, 0.5)} r={[0.2, 0, -0.12]} rt={0.008} h={0.2} c="#3a2214" />
					<Sp p={brushTip} rad={0.012} sc={[1, 2, 1]} c="#111" />
					{after(c, 'l18@13') && <Label id="l18-later" text="WRITTEN DOWN DECADES LATER" p={[0, 2.25, -6.5]} w={1.8} h={0.2} bg="#111" fg="#ffd23f" size={0.7} />}
				</Palace>
			);
		},
	},
	// l19 "Still, people have kept telling it for centuries." - a grandfather tells it at night; a child holds a wooden elephant
	{
		at: 'l19',
		trans: 'dissolve',
		cam: [K([1.8, 1.4, 4.6], [0, 1.0, 1.6], 50), K([1.2, 1.25, 3.8], [0, 1.0, 1.6], 46)],
		scene: (c) => {
			const kp: V3 = [0.5, 0, 2.3];
			const ky = faceTo(kp, [-0.6, 0, 1.4]);
			const toy = toWorld(kp, ky, KID, [0, 1.0, 0.42]);
			return (
				<Palace f={c.f} night>
					<Lantern p={[-0.1, 2.2, 1.4]} f={c.f} />
					<pointLight position={[-0.1, 2.1, 1.6]} intensity={6} distance={6} color="#ffb070" />
					<Puppet3D look={ELDER} position={[-0.6, 0, 1.4]} yaw={0.6} faceCam={0} seed={50} state={{eyes: 'happy', mouth: 'open', brows: 0.3, act: 'explain', talk: true}} />
					<Puppet3D look={KIDS[0]} position={kp} scale={KID} yaw={ky} faceCam={0} seed={3} state={{eyes: 'wide', mouth: 'o', brows: 0.3, browUp: 1, pose: gripBall(kp, ky, KID, add(toy, [0, 0.05, 0]), 0.09), still: true}} />
					<PH id="carved_wooden_elephant" position={toy} rotation={[0, ky, 0]} scale={2.6} />
					<Puppet3D look={KIDS[1]} position={[-0.1, 0, 2.6]} scale={KID} yaw={Math.PI + 0.2} faceCam={0} seed={4} state={{eyes: 'happy', mouth: 'smile', pose: 'hips'}} />
					{after(c, 'l19@4') && <Label id="l19-cent" text="FOR CENTURIES" p={[-0.2, 2.75, 1.4]} w={1.2} h={0.22} bg="transparent" fg="#ffe6b0" size={0.8} glow />}
				</Palace>
			);
		},
	},
	// l20 "What I like about it is how simple it is. Cao Chong didn't try to measure the elephant." - a giant ruler, crossed out
	{
		at: 'l20',
		trans: 'whip',
		cam: [K([1.6, 1.8, 7.4], [1.0, 1.5, 0.8], 54), K([1.3, 1.7, 6.4], [1.0, 1.5, 0.8], 52)],
		scene: (c) => (
			<Palace f={c.f}>
				<Elephant p={EL_P} ry={EL_Y} f={c.f} />
				<group position={[1.7, 0, 1.4]}>
					<B p={[0, 1.6, 0]} s={[0.25, 3.2, 0.04]} c="#e6c25a" />
					{Array.from({length: 16}, (_, i) => (
						<B key={i} p={[-0.06, 0.1 + i * 0.2, 0.025]} s={[i % 5 === 0 ? 0.14 : 0.08, 0.015, 0.01]} c="#1a1a1a" shadow={false} />
					))}
				</group>
				<Puppet3D look={CHONG} position={[0.9, 0, 3.0]} scale={KID} yaw={0} faceCam={0} seed={2} state={{eyes: 'lidded', mouth: 'smirk', brows: 0.6, pose: 'shrug'}} />
				{after(c, 'l20@12') && <Label id="l20-x" text="✕" p={[1.7, 1.7, 1.5]} w={1.8} h={1.8} bg="transparent" fg="#e8221a" size={0.95} glow />}
			</Palace>
		),
	},
	// l21 "He found something he could measure instead." - he holds up one stone (both hands), the steelyard beside him
	{
		at: 'l21',
		trans: 'zoom',
		cam: [K([0.2, 1.1, 4.6], [-0.6, 0.9, 2.6], 46), K([-0.1, 1.05, 3.9], [-0.6, 0.95, 2.6], 40)],
		scene: (c) => {
			const kp: V3 = [-0.6, 0, 2.6];
			const st = toWorld(kp, 0, KID, [0, 1.12, 0.42]);
			return (
				<Palace f={c.f}>
					<Steelyard p={[-1.8, 0, 2.0]} f={c.f} stones={4} />
					<Puppet3D look={CHONG} position={kp} scale={KID} yaw={0} faceCam={0} seed={2} state={{eyes: 'happy', mouth: 'grin', brows: 0.3, pose: gripBall(kp, 0, KID, st, 0.12), still: true}} />
					<Stone p={st} r={0.12} seed={7} />
					<Glow p={st} s={0.7} c="#ffd86a" o={0.5 + Math.sin(c.f * 0.2) * 0.15} />
					{after(c, 'l21@5') && <Label id="l21-meas" text="MEASURABLE" p={[-0.6, 1.55, 2.6]} w={1.0} h={0.18} bg="#ffd23f" fg="#111" size={0.75} />}
				</Palace>
			);
		},
	},
	// l22 "When a problem feels too big, ask whether there's a smaller one that gives you the same answer." - the balance, then crane up
	{
		at: 'l22',
		trans: 'dissolve',
		cam: [K([0, 3.6, 15], [0, 3.3, -1], 56), K([0, 9, 22], [0, 4.5, -1], 56)],
		scene: (c) => (
			<Palace f={c.f}>
				<Balance p={[0, 0, -1]}>{(sd) => (sd < 0 ? <Elephant p={[0, 0, 0]} ry={Math.PI / 2} f={c.f} s={0.6} /> : <StonePile p={[0, 0, 0]} n={90} w={2.4} d={2.0} />)}</Balance>
				{after(c, 'l22@9') && (
					<group>
						<Label id="l22-big" text="TOO BIG" p={[-2.8, 7.3, -0.6]} w={1.6} h={0.4} bg="#c0141a" fg="#fff" size={0.75} />
						<Label id="l22-small" text={'SMALLER,\nSAME ANSWER'} p={[2.8, 7.4, -0.6]} w={2.0} h={0.4} bg="#2e8b57" fg="#fff" size={0.7} />
					</group>
				)}
				<Label id="l22-eq" text="=" p={[0, 4.6, -0.6]} w={1.2} h={1.2} bg="transparent" fg="#ffd23f" size={0.95} glow />
			</Palace>
		),
	},
];
void sec;
void CHALK;

export const CaoChong: React.FC = () => (
	<EpisodeFrame>
		<Preload
			hdri={['day']}
			pbr={[
				['brown_mud_dry', [50, 50]],
				['brown_mud_dry', [4, 15]],
				['brown_mud_dry', [40, 8]],
				['granite_tile', [8, 7]],
				['clay_roof_tiles', [8, 2]],
				['brown_planks_09', [4, 1]],
				['brown_planks_09', [5, 1]],
				['brown_planks_09', [1, 1]],
				['brown_planks_09', [6, 2]],
				['dark_wooden_planks', [4, 3]],
				['dark_wooden_planks', [1, 4]],
				['dark_wooden_planks', [6, 1]],
				['dark_wooden_planks', [2, 2]],
			]}
			models={['chinese_screen_panels', 'chinese_armchair', 'antique_ceramic_vase_01', 'island_tree_01', 'island_tree_02', 'searsia_burchellii', 'namaqualand_boulder_05', 'chinese_tea_table', 'carved_wooden_elephant']}
		>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<Captions timings={timings} size={84} stroke={15} top="70%" highlight />
		<Audio src={staticFile('ep9/voice.wav')} />
	</EpisodeFrame>
);
