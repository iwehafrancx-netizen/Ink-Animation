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
