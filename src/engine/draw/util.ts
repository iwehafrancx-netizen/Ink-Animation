export type Ctx = CanvasRenderingContext2D;
export type Vec = [number, number];

/** The "ink" colour used for every outline. */
export const INK = '#17140f';

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Deterministic pseudo-random number in [0,1) - same input, same output, every render. */
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/** Smooth noise in [-1,1] for wobble / idle motion. */
export const noise1 = (t: number, seed = 0) => {
	const i = Math.floor(t);
	const f = t - i;
	const a = hash(i + seed * 101) * 2 - 1;
	const b = hash(i + 1 + seed * 101) * 2 - 1;
	const u = f * f * (3 - 2 * f);
	return lerp(a, b, u);
};

/**
 * Two-bone inverse kinematics: given a shoulder (or hip), a target hand (or foot)
 * and the two bone lengths, returns where the elbow (or knee) goes.
 * bend = +1 / -1 picks which side the joint bends to.
 */
export const ik = (s: Vec, target: Vec, a: number, b: number, bend: number): {joint: Vec; end: Vec} => {
	let dx = target[0] - s[0];
	let dy = target[1] - s[1];
	let d = Math.hypot(dx, dy);
	const max = a + b - 0.5;
	if (d > max) {
		dx *= max / d;
		dy *= max / d;
		d = max;
	}
	const end: Vec = [s[0] + dx, s[1] + dy];
	const ang = Math.atan2(dy, dx);
	const cosA = clamp((a * a + d * d - b * b) / (2 * a * d || 1), -1, 1);
	const A = Math.acos(cosA);
	const e = ang + bend * A;
	return {joint: [s[0] + a * Math.cos(e), s[1] + a * Math.sin(e)], end};
};

/** Stroke a polyline as a thick "inked" limb: black outline, coloured core. */
export const limb = (ctx: Ctx, pts: Vec[], width: number, color: string, outline = 7) => {
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.beginPath();
	ctx.moveTo(pts[0][0], pts[0][1]);
	for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
	ctx.strokeStyle = INK;
	ctx.lineWidth = width + outline * 2;
	ctx.stroke();
	if (color !== INK) {
		ctx.strokeStyle = color;
		ctx.lineWidth = width;
		ctx.stroke();
	}
};

/** Fill + ink outline for whatever path is currently built. */
export const inkFill = (ctx: Ctx, fill: string | null, lw = 10) => {
	if (fill) {
		ctx.fillStyle = fill;
		ctx.fill();
	}
	if (lw > 0) {
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
		ctx.strokeStyle = INK;
		ctx.lineWidth = lw;
		ctx.stroke();
	}
};

export const ellipse = (ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => {
	ctx.beginPath();
	ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
};

export const roundRect = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
};

/** Darken / lighten a hex colour by a factor (0.8 = 20% darker). */
export const shade = (hex: string, f: number) => {
	const n = parseInt(hex.slice(1), 16);
	const r = clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
	const g = clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
	const b = clamp(Math.round((n & 255) * f), 0, 255);
	return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

/** Mouth flap while talking: deterministic open/closed pattern, ~8 changes per second. */
export const talkOpen = (frame: number, seed = 0) => {
	const step = Math.floor(frame / 3);
	const v = hash(step * 3.17 + seed * 13.3);
	return v > 0.35 ? (v > 0.75 ? 2 : 1) : 0; // 0 closed, 1 half, 2 open
};

/** Blink: closed for 3 frames roughly every 2.5-4.5 s. */
export const isBlinking = (frame: number, seed = 0, fps = 30) => {
	let t = Math.floor(hash(seed * 7.7) * fps * 2);
	let i = 0;
	while (t <= frame) {
		if (frame - t < 3) return true;
		t += Math.floor(fps * (2.5 + 2 * hash(seed * 3.1 + i++)));
	}
	return false;
};
