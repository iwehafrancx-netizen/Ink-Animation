/**
 * LIFE (user, Dec 3 2026): "nobody stands still". In the hit Roblox story Shorts every person on screen is always doing
 * something, even when the voice is talking about someone else: chatting, looking around, nodding, laughing, checking a
 * phone, scratching their chin, waving at a passer-by, eating. Scripted story keys always win; addLife only fills the
 * gaps where an actor would otherwise hold 'idle' / 'sit'.
 *
 *   addLife(actor, END, {mode: 'stand' | 'sit', seed})   -> fills rest gaps with natural actions (+ clips, faces, glances)
 *   route(start, legs, t0)                                -> a walker with purpose: walk, stop, do something, walk on
 *   blocksLens(cam, pos, h)                               -> true when an extra would stand in front of the lens
 */
import {Actor, Pose, PoseKey, V3} from './Rbx';
import {AnimKey} from './Rig';

export interface LifeAct {
	pose: string | Partial<Pose>;
	clip?: string;
	w?: number;
	face?: string;
	/** how long (s): [min, max] */
	dur?: [number, number];
	/** glance: turn the body this much (rad, sign random) while doing it */
	glance?: number;
}
const D = Math.PI / 180;
/** standing people: small talk, listening, thinking, phone, laughing, looking around */
export const STAND: LifeAct[] = [
	{pose: 'talkR', clip: 'agree', w: 0.45, face: 'happy', glance: 0.35},
	{pose: 'talkL', face: 'smile', glance: 0.35},
	{pose: 'explain', clip: 'agree', w: 0.35, face: 'happy'},
	{pose: 'chinScratch', face: 'sus', glance: 0.25},
	{pose: 'cross', clip: 'agree', w: 0.5, face: 'neutral', glance: 0.4},
	{pose: 'hipsIK', face: 'smile', glance: 0.5},
	{pose: 'shrug', clip: 'confused', w: 0.5, face: 'neutral'},
	{pose: 'laugh', clip: 'laugh', w: 0.5, face: 'laugh', dur: [1.0, 1.6]},
	{pose: 'holdFront', face: 'neutral', dur: [1.8, 2.8]},
	{pose: {head: [6 * D, 25 * D, 0], torso: [0, 8 * D, 0]}, clip: 'tilt', w: 0.5, face: 'smile', glance: 0.6},
	{pose: 'wave', clip: 'hello', w: 0.4, face: 'happy', dur: [1.0, 1.5], glance: 0.5},
	{pose: 'thinkIK', face: 'sus'},
];
/** seated people: talk, lean on the table, gesture, look around */
const SIT = (o: Partial<Pose>): Partial<Pose> => ({ll: [90 * D, 0, -4 * D], rl: [90 * D, 0, 4 * D], rootY: -2, la: [30 * D, 0, 4 * D], ra: [30 * D, 0, -4 * D], ...o});
export const SITTING: LifeAct[] = [
	{pose: 'sitTalk', face: 'happy', glance: 0.3},
	{pose: 'sitHand', face: 'smile'},
	{pose: SIT({head: [4 * D, 30 * D, 0], torso: [0, 6 * D, 0]}), face: 'smile'},
	{pose: SIT({head: [4 * D, -30 * D, 0], torso: [0, -6 * D, 0]}), face: 'neutral'},
	{pose: SIT({la: [70 * D, 20 * D, 10 * D], ra: [70 * D, -20 * D, -10 * D], head: [-8 * D, 0, 0]}), face: 'neutral'},
	{pose: SIT({torso: [8 * D, 0, 0], head: [14 * D, 0, 0], ra: [60 * D, 0, 30 * D]}), face: 'laugh', dur: [0.9, 1.4]},
];
/** hand to the mouth and back: eating a cookie / a fork of pancake (seated) */
export const EAT_SIT: Partial<Pose> = SIT({rh: [0.1, 1.15, -0.85], hw: [0, 1, 0], head: [-6 * D, 0, 0]});
export const EAT: LifeAct[] = [
	{pose: EAT_SIT, face: 'happy', dur: [0.5, 0.7]},
	{pose: 'sit', face: 'smile', dur: [0.5, 0.8]},
	{pose: SIT({ra: [50 * D, 0, -8 * D], head: [-12 * D, 0, 0]}), face: 'happy', dur: [0.4, 0.6]},
];

const rng = (seed: string) => {
	let h = 2166136261;
	for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
	return () => {
		h = Math.imul(h ^ (h >>> 15), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		return ((h ^= h >>> 16) >>> 0) / 4294967296;
	};
};

type LifeActor = Actor & {anims?: AnimKey[]; tilt?: (t: number) => V3 | undefined};
export interface LifeOpts {
	mode?: 'stand' | 'sit' | 'eat';
	pool?: LifeAct[];
	seed?: string;
	/** only fill inside these windows (default: whole visible time) */
	only?: [number, number][];
	/** never fill inside these windows */
	skip?: [number, number][];
	/** gap kept free before a scripted key (s) */
	margin?: number;
	/** rest between actions (s): [min, max] */
	rest?: [number, number];
}
const REST_POSES = new Set(['idle', 'sit']);

/** Fill an actor's quiet time with small actions. Returns a NEW actor (keys/anims/turns/faces merged and sorted). */
export function addLife<A extends LifeActor>(a: A, end: number, o: LifeOpts = {}): A {
	const R = rng(o.seed ?? `${a.avatar}${a.start.join(',')}`);
	const pool = o.pool ?? (o.mode === 'sit' ? SITTING : o.mode === 'eat' ? EAT : STAND);
	const margin = o.margin ?? 0.3;
	const rest = o.rest ?? (o.mode === 'eat' ? [0.05, 0.2] : [0.5, 1.2]);
	const keys = [...(a.keys ?? [{t: 0, pose: o.mode === 'sit' || o.mode === 'eat' ? 'sit' : 'idle'}])].sort((x, y) => x.t - y.t);
	// busy = scripted non-rest poses, walking, lying (tilt), outside visibility
	const busy: [number, number][] = [];
	keys.forEach((k, i) => {
		const nx = keys[i + 1]?.t ?? end;
		if (typeof k.pose !== 'string' || !REST_POSES.has(k.pose)) busy.push([k.t - margin, nx]);
		else busy.push([k.t - margin, k.t + 0.25]);
	});
	for (const m of a.moves ?? []) busy.push([m.t0 - margin, m.t1 + 0.2]);
	for (const s of o.skip ?? []) busy.push(s);
	const free = (t0: number, t1: number) => {
		if (a.vis && !a.vis.some(([v0, v1]) => t0 >= v0 - 0.01 && t1 <= v1 + 0.01)) {
			// clip to a visibility window
			return false;
		}
		if (o.only && !o.only.some(([v0, v1]) => t0 >= v0 && t1 <= v1)) return false;
		if (a.tilt && (a.tilt(t0) || a.tilt((t0 + t1) / 2) || a.tilt(t1))) return false;
		return !busy.some(([b0, b1]) => t0 < b1 && t1 > b0);
	};
	const scriptedTurn = (t: number) => {
		let y = a.yaw0;
		for (const k of a.turns ?? []) if (k.t <= t) y = k.yaw;
		return y;
	};
	const scriptedFace = (t: number) => {
		let f = 'neutral';
		for (const k of a.faces ?? []) if (k.t <= t) f = k.face;
		return f;
	};
	const scriptedAnim = (t: number): AnimKey => {
		let k: AnimKey = {t, clip: 'idle', w: 0};
		for (const x of a.anims ?? []) if (x.t <= t) k = x;
		return {...k, t};
	};
	const nk: PoseKey[] = [];
	const na: AnimKey[] = [];
	const nt: {t: number; yaw: number}[] = [];
	const nf: {t: number; face: string}[] = [];
	const windows = a.vis ?? [[0, end]];
	for (const [w0, w1] of windows) {
		let t = Math.max(0, w0) + R() * 0.6;
		let last = -1;
		while (t < Math.min(end, w1) - 0.6) {
			let pick = Math.floor(R() * pool.length);
			if (pick === last && pool.length > 1) pick = (pick + 1) % pool.length;
			const act = pool[pick];
			const [d0, d1] = act.dur ?? [1.3, 2.4];
			const dur = d0 + R() * (d1 - d0);
			if (!free(t, t + dur)) {
				t += 0.25;
				continue;
			}
			last = pick;
			nk.push({t, pose: act.pose}, {t: t + dur, pose: o.mode === 'sit' || o.mode === 'eat' ? 'sit' : 'idle'});
			if (act.clip && !a.tilt) na.push({t, clip: act.clip, w: act.w ?? 0.5}, scriptedAnim(t + dur));
			if (act.face && (a.faces?.length ?? 0) < 60) nf.push({t, face: act.face}, {t: t + dur, face: scriptedFace(t + dur)});
			if (act.glance && !(a.moves ?? []).some((m) => t + dur > m.t0 - 1 && t < m.t1 + 1)) {
				const base = scriptedTurn(t);
				nt.push({t, yaw: base + (R() < 0.5 ? -1 : 1) * act.glance * (0.6 + 0.4 * R())}, {t: t + dur, yaw: scriptedTurn(t + dur)});
			}
			t += dur + rest[0] + R() * (rest[1] - rest[0]);
		}
	}
	const by = <T extends {t: number}>(x: T[]) => x.sort((p, q) => p.t - q.t);
	return {
		...a,
		keys: by([...keys, ...nk]),
		anims: by([...(a.anims ?? []), ...na]),
		turns: by([...(a.turns ?? []), ...nt]),
		faces: by([...(a.faces ?? []), ...nf]),
	};
}

export interface Leg {
	/** walk to here (m) */
	to: V3;
	/** walking speed m/s (default 1.2) */
	speed?: number;
	run?: boolean;
	/** then stop this long (s) and do this */
	pause?: number;
	act?: string | Partial<Pose>;
	clip?: string;
	face?: string;
	/** while paused, face this point */
	look?: V3;
}
/** A walker with purpose: walks between points, stops to do things (wave at a neighbour, check the phone, look at a
 * house), walks on. Returns moves/keys/turns/anims/faces to spread into an Actor. */
export function route(start: V3, legs: Leg[], t0 = 0) {
	const moves: {t0: number; t1: number; to: V3; run?: boolean}[] = [];
	const keys: PoseKey[] = [{t: 0, pose: 'idle'}];
	const turns: {t: number; yaw: number}[] = [];
	const anims: AnimKey[] = [];
	const faces: {t: number; face: string}[] = [{t: 0, face: 'neutral'}];
	let p = start;
	let t = t0;
	for (const l of legs) {
		const dist = Math.hypot(l.to[0] - p[0], l.to[2] - p[2]);
		const dt = dist / (l.speed ?? (l.run ? 3.2 : 1.2));
		if (dt > 0.01) moves.push({t0: t, t1: t + dt, to: l.to, run: l.run});
		const dir = Math.atan2(l.to[0] - p[0], l.to[2] - p[2]);
		t += dt;
		p = l.to;
		if (l.pause) {
			turns.push({t: t + 0.02, yaw: l.look ? Math.atan2(l.look[0] - p[0], l.look[2] - p[2]) : dir});
			if (l.act) keys.push({t: t + 0.15, pose: l.act, cls: 'pop'}, {t: t + l.pause - 0.1, pose: 'idle'});
			if (l.clip) anims.push({t: t + 0.15, clip: l.clip, w: 0.5}, {t: t + l.pause, clip: 'idle', w: 0});
			if (l.face) faces.push({t: t + 0.1, face: l.face}, {t: t + l.pause, face: 'neutral'});
			t += l.pause;
		}
	}
	return {moves, keys, turns, anims, faces, end: t, at: p};
}

/** Would a person standing at pos (height h m) block the lens? (closer than 1.1 m, or in the middle of the view line
 * between the camera and what it looks at). Use it to hide EXTRAS only. */
export function blocksLens(cam: {pos: V3; look: V3}, pos: V3, h = 1.9): boolean {
	const [cx, cy, cz] = cam.pos;
	const [lx, ly, lz] = cam.look;
	const vx = lx - cx;
	const vy = ly - cy;
	const vz = lz - cz;
	const L = Math.hypot(vx, vy, vz) || 1;
	for (const fy of [0.35, 0.65, 0.92]) {
		const px = pos[0] - cx;
		const py = pos[1] + h * fy - cy;
		const pz = pos[2] - cz;
		const s = (px * vx + py * vy + pz * vz) / (L * L);
		const dx = px - vx * s;
		const dy = py - vy * s;
		const dz = pz - vz * s;
		const off = Math.hypot(dx, dy, dz);
		const near = Math.hypot(px, py, pz);
		if (near < 2.0) return true;
		// close AND inside the view cone (a big blurry body filling the frame)
		if (near < 3.5 && (px * vx + py * vy + pz * vz) / (near * L) > Math.cos(0.62)) return true;
		if (s > 0 && s < 0.85 && off < 0.6 + 0.2 * s * L && Math.hypot(pos[0] - lx, pos[2] - lz) > 0.6) return true;
	}
	return false;
}
