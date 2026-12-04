/**
 * Drone camera (measured from Rick's Clips / In-this-town hits): the camera travels through a place instead of cutting.
 * A list of STATIONS: each says what to look at (target), from which side (yaw: 0 = camera on the +z side of the target),
 * how high (pitch, deg looking down), how far (dist, m) and when (t, seconds = when the flight there STARTS, on the word).
 * Between stations the camera FLIES (default 1.0 s, smootherstep) around the target in angle space, so a change of yaw
 * swings round people (to someone behind), a change of target height cranes up/down, and long swings arc wider + lift.
 * At a station it rests with a creep-in and a slow drift (never frozen). cut: true jumps instead of flying.
 */
import {CamPose} from '../three/Camera';
import {V3} from './Rbx';

export interface Station {
	t: number;
	target: V3;
	yaw: number;
	pitch: number;
	dist: number;
	fov?: number;
	fly?: number;
	/** fraction of the distance crept in per 3 s of rest (default 0.08) */
	creep?: number;
	/** yaw drift while resting, deg/s (default 1.2) */
	drift?: number;
	cut?: boolean;
	/** force the swing direction: 1 = yaw increases, -1 = decreases */
	dir?: 1 | -1;
	/** extra height at the middle of the flight (m) */
	lift?: number;
	/** look a bit off the target: screen-space-ish offset (m) added to the look point only */
	lookOff?: V3;
}
interface P {
	tg: V3;
	yaw: number;
	pitch: number;
	dist: number;
	fov: number;
	lift: number;
	lo: V3;
}
const ease = (x: number) => {
	const u = Math.min(1, Math.max(0, x));
	return u * u * u * (u * (u * 6 - 15) + 10);
};
const D2R = Math.PI / 180;
const base = (s: Station): P => ({tg: s.target, yaw: s.yaw, pitch: s.pitch, dist: s.dist, fov: s.fov ?? 52, lift: 0, lo: s.lookOff ?? [0, 0, 0]});
const hold = (s: Station, t: number, arrive: number): P => {
	const b = base(s);
	const r = Math.max(0, t - arrive);
	return {...b, dist: b.dist * (1 - Math.min(0.3, ((s.creep ?? 0.08) * r) / 3)), yaw: b.yaw + (s.drift ?? 1.2) * D2R * r};
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const paramAt = (st: Station[], i: number, t: number): P => {
	const s = st[i];
	const fly = s.cut || i === 0 ? 0 : s.fly ?? 1.0;
	if (fly > 0 && t < s.t + fly) {
		const from = paramAt(st, i - 1, s.t);
		const to = base(s);
		const k = ease((t - s.t) / fly);
		let dy = to.yaw - from.yaw;
		if (s.dir === 1) while (dy < 0) dy += 2 * Math.PI;
		else if (s.dir === -1) while (dy > 0) dy -= 2 * Math.PI;
		else {
			while (dy > Math.PI) dy -= 2 * Math.PI;
			while (dy < -Math.PI) dy += 2 * Math.PI;
		}
		const bump = Math.sin(Math.PI * k);
		const swing = Math.abs(dy) / Math.PI;
		return {
			tg: [lerp(from.tg[0], to.tg[0], k), lerp(from.tg[1], to.tg[1], k), lerp(from.tg[2], to.tg[2], k)],
			yaw: from.yaw + dy * k,
			pitch: lerp(from.pitch, to.pitch, k) + swing * 6 * bump,
			dist: lerp(from.dist, to.dist, k) * (1 + 0.28 * swing * bump),
			fov: lerp(from.fov, to.fov, k),
			lift: (s.lift ?? 0) * bump,
			lo: [lerp(from.lo[0], to.lo[0], k), lerp(from.lo[1], to.lo[1], k), lerp(from.lo[2], to.lo[2], k)],
		};
	}
	return hold(s, t, s.t + fly);
};
export const droneAt = (stations: Station[], t: number): CamPose => {
	const st = [...stations].sort((a, b) => a.t - b.t);
	let i = 0;
	while (i < st.length - 1 && st[i + 1].t <= t) i++;
	const p = paramAt(st, i, t);
	const pr = p.pitch * D2R;
	const pos: V3 = [p.tg[0] + Math.sin(p.yaw) * Math.cos(pr) * p.dist, p.tg[1] + Math.sin(pr) * p.dist + p.lift, p.tg[2] + Math.cos(p.yaw) * Math.cos(pr) * p.dist];
	return {pos, look: [p.tg[0] + p.lo[0], p.tg[1] + p.lo[1], p.tg[2] + p.lo[2]], fov: p.fov};
};

// ---------------------------------------------------------------------------------------------------------------
// Moving-subject cameras (user, Dec 4 2026: "when somebody runs, the camera must follow SMOOTHLY, not move-stop-move";
// "the camera should move 360"). NEVER chain stations to follow something that moves: every station eases to a stop.
// Use chase() (locked to the subject, constant offset = same speed as the subject) and orbit() (constant angular
// speed, a full 360 if asked; eases only in the first/last `ease` seconds). seq() joins them with hard cuts.
export type CamFn = (t: number) => CamPose;
type Num = number | ((t: number) => number);
const val = (x: Num, t: number) => (typeof x === 'function' ? x(t) : x);
/** a camera pose from a look target + yaw (0 = camera on +z side) + pitch (deg, looking down) + distance */
export const lookFrom = (tg: V3, yaw: number, pitch: number, dist: number, fov = 50, lookOff: V3 = [0, 0, 0]): CamPose => {
	const pr = pitch * D2R;
	return {
		pos: [tg[0] + Math.sin(yaw) * Math.cos(pr) * dist, tg[1] + Math.sin(pr) * dist, tg[2] + Math.cos(yaw) * Math.cos(pr) * dist],
		look: [tg[0] + lookOff[0], tg[1] + lookOff[1], tg[2] + lookOff[2]],
		fov,
	};
};
/** average a moving target over a short window: removes jitter (bobbing heads, steps) but keeps the even speed */
const smoothT = (fn: (t: number) => V3, t: number, win: number): V3 => {
	if (win <= 0) return fn(t);
	const n = 9;
	const o: V3 = [0, 0, 0];
	for (let i = 0; i < n; i++) {
		const p = fn(t + ((i / (n - 1)) - 0.5) * win);
		o[0] += p[0] / n;
		o[1] += p[1] / n;
		o[2] += p[2] / n;
	}
	return o;
};
export interface ChaseOpts {
	/** what the camera looks at (a moving point: a rider, the middle of a walking pair) */
	target: (t: number) => V3;
	/** camera side. relYaw: added to the subject's heading (yawOf) so the camera stays e.g. in front while the road bends */
	yaw: Num;
	yawOf?: (t: number) => number;
	pitch: Num;
	dist: Num;
	fov?: number;
	/** smoothing window for the target (s), default 0.3 */
	smooth?: number;
}
export const chase = (o: ChaseOpts): CamFn => (t) => {
	const tg = smoothT(o.target, t, o.smooth ?? 0.3);
	let y = val(o.yaw, t);
	if (o.yawOf) {
		const n = 7;
		let s = 0;
		let c = 0;
		for (let i = 0; i < n; i++) {
			const a = o.yawOf(t + ((i / (n - 1)) - 0.5) * 0.4);
			s += Math.sin(a);
			c += Math.cos(a);
		}
		y += Math.atan2(s, c);
	}
	return lookFrom(tg, y, val(o.pitch, t), val(o.dist, t), o.fov ?? 50);
};
/** distance travelled along a trapezoid speed profile (ease-in `e` s, constant, ease-out `e` s), normalised 0..1 */
const trap = (t: number, T: number, e: number) => {
	const x = Math.min(T, Math.max(0, t));
	const E = Math.min(e, T / 2);
	const vmax = 1 / (T - E);
	if (x < E) return (vmax * x * x) / (2 * E);
	if (x > T - E) {
		const r = T - x;
		return 1 - (vmax * r * r) / (2 * E);
	}
	return vmax * (x - E / 2);
};
export interface OrbitOpts {
	target: V3 | ((t: number) => V3);
	t0: number;
	dur: number;
	yaw0: number;
	/** how far round: 1 = a full 360 */
	turns?: number;
	dir?: 1 | -1;
	pitch: number | ((u: number) => number);
	dist: number | ((u: number) => number);
	fov?: number;
	/** seconds of speed-up / slow-down at the ends (default 0.18; 0 = constant speed even at the cut) */
	ease?: number;
}
/** an orbit round a (possibly moving) subject at an even angular speed; pitch/dist may change with progress u 0..1 */
export const orbit = (o: OrbitOpts): CamFn => (t) => {
	const u = trap(t - o.t0, o.dur, o.ease ?? 0.18);
	const yaw = o.yaw0 + (o.dir ?? 1) * 2 * Math.PI * (o.turns ?? 1) * u;
	const tg = typeof o.target === 'function' ? smoothT(o.target, t, 0.25) : o.target;
	const p = typeof o.pitch === 'function' ? o.pitch(u) : o.pitch;
	const dd = typeof o.dist === 'function' ? o.dist(u) : o.dist;
	return lookFrom(tg, yaw, p, dd, o.fov ?? 50);
};
/** stations as a camera function (still shots: rest + creep + drift; single flights) */
export const drone = (stations: Station[]): CamFn => (t) => droneAt(stations, t);
/** hard cuts between cameras: [[from, cam], ...] */
export const seq = (parts: [number, CamFn][]): CamFn => {
	const ps = [...parts].sort((a, b) => a[0] - b[0]);
	return (t) => {
		let i = 0;
		while (i < ps.length - 1 && ps[i + 1][0] <= t) i++;
		return ps[i][1](t);
	};
};
/** a smooth hand-over from one camera to another (both keep moving during the blend) */
export const blend = (a: CamFn, b: CamFn, t0: number, dur: number): CamFn => (t) => {
	if (t <= t0) return a(t);
	if (t >= t0 + dur) return b(t);
	const k = ease((t - t0) / dur);
	const A = a(t);
	const Bp = b(t);
	const L = (x: V3, y: V3): V3 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
	return {pos: L(A.pos, Bp.pos), look: L(A.look, Bp.look), fov: lerp(A.fov ?? 50, Bp.fov ?? 50, k)};
};
