/**
 * Draws one of our cartoon people onto a 640 x 1280 canvas.
 * Feet touch the bottom; the head is big, round and does all the acting.
 *
 * Everything is a parameter so one function makes the whole cast:
 *   look  = who they are (skin, hair, hat, outfit, moustache)
 *   state = what they are doing right now (eyes, mouth, brows, pose, walking, talking)
 */
import {Ctx, INK, Vec, ellipse, hash, ik, inkFill, isBlinking, lerp, limb, noise1, roundRect, shade, talkOpen} from './util';

export const PERSON_W = 640;
export const PERSON_H = 1280;

export type Eyes = 'dot' | 'lidded' | 'happy' | 'wide' | 'closed' | 'squint';
export type Mouth = 'flat' | 'smile' | 'grin' | 'open' | 'o' | 'frown' | 'smirk' | 'wavy' | 'teeth';
export type Hair = 'short' | 'bald' | 'curly' | 'flattop' | 'long';
export type Hat = 'none' | 'slouch' | 'peaked' | 'straw';
export type Outfit = 'office' | 'army' | 'officer' | 'farmer' | 'tee';
export type Held = 'none' | 'gun' | 'paper' | 'pitchfork';
export type PoseName = 'down' | 'hips' | 'salute' | 'wave' | 'point' | 'head' | 'hold' | 'think' | 'shrug' | 'fist';
export type Pose = PoseName | {l: Vec; r: Vec};

export interface PersonLook {
	skin: string;
	hair: Hair;
	hairColor: string;
	hat: Hat;
	outfit: Outfit;
	mustache?: boolean;
	shirt?: string; // main outfit colour override
	accent?: string; // tie / bandana colour override
}

export interface PersonState {
	eyes?: Eyes;
	mouth?: Mouth;
	/** -1 worried … 0 neutral … +1 angry */
	brows?: number;
	/** raise eyebrows (px, negative = higher) */
	browLift?: number;
	talking?: boolean;
	pose?: Pose;
	/** blend from previous pose: {from, t} */
	poseFrom?: Pose;
	poseT?: number;
	/** walking cycle phase in radians; undefined = standing */
	walk?: number;
	held?: Held;
	/** pupils look left(-1)/right(+1) */
	look?: number;
	/** head tilt in radians */
	tilt?: number;
	/** 0..1 squash for a little jump / laugh bounce */
	bounce?: number;
	/** smoke / jam effect on held gun */
	gunSmoke?: number;
}

export const LOOKS: Record<string, PersonLook> = {};

const CX = 320;
const GROUND = 1262;
const HIP_Y = 915;
const SH_Y = 640;
const HEAD_CY = 380;
const HEAD_RX = 200;
const HEAD_RY = 188;
const UPPER = 170;
const FORE = 160;

const POSES: Record<PoseName, {l: Vec; r: Vec}> = {
	down: {l: [178, 955], r: [462, 955]},
	hips: {l: [236, 880], r: [404, 880]},
	salute: {l: [178, 955], r: [418, 318]},
	wave: {l: [178, 955], r: [560, 380]},
	point: {l: [178, 955], r: [622, 600]},
	head: {l: [160, 290], r: [480, 290]},
	hold: {l: [262, 830], r: [392, 800]},
	think: {l: [350, 800], r: [380, 545]},
	shrug: {l: [100, 640], r: [540, 640]},
	fist: {l: [178, 955], r: [520, 470]},
};

const resolvePose = (p: Pose | undefined): {l: Vec; r: Vec} => (typeof p === 'object' ? p : POSES[p ?? 'down']);

export function drawPerson(ctx: Ctx, look: PersonLook, s: PersonState, frame: number, seed = 1) {
	ctx.clearRect(0, 0, PERSON_W, PERSON_H);
	ctx.save();

	const breathe = Math.sin((frame / 30) * Math.PI * 0.9 + seed) * 4;
	const walking = s.walk !== undefined;
	const wp = s.walk ?? 0;
	const bob = walking ? Math.abs(Math.sin(wp)) * -14 : 0;
	const jump = (s.bounce ?? 0) * -40;
	const dy = bob + jump;

	// ---------- legs ----------
	const hipL: Vec = [CX - 48, HIP_Y + dy];
	const hipR: Vec = [CX + 48, HIP_Y + dy];
	let footL: Vec = [CX - 78, GROUND - 26];
	let footR: Vec = [CX + 78, GROUND - 26];
	if (walking) {
		footL = [CX - 60 + Math.sin(wp) * 70, GROUND - 26 - Math.max(0, Math.cos(wp)) * 40];
		footR = [CX + 60 - Math.sin(wp) * 70, GROUND - 26 - Math.max(0, -Math.cos(wp)) * 40];
	}
	if (jump < 0) {
		footL = [footL[0], footL[1] + jump * 0.8];
		footR = [footR[0], footR[1] + jump * 0.8];
	}
	const pants = look.outfit === 'farmer' ? '#3c6bb0' : look.outfit === 'office' ? '#2f3542' : look.outfit === 'tee' ? '#34495e' : shade(look.shirt ?? '#a68c5a', 0.82);
	for (const [hip, foot, side] of [
		[hipL, footL, -1],
		[hipR, footR, 1],
	] as [Vec, Vec, number][]) {
		const {joint} = ik(hip, foot, 168, 168, side > 0 ? -1 : 1);
		limb(ctx, [hip, joint, foot], 20, INK, 0);
		// boots
		ellipse(ctx, foot[0] + side * 18, foot[1] + 12, 40, 20, 0);
		inkFill(ctx, '#2a2622', 6);
	}
	// trouser stubs at the hips so legs read as wearing pants
	roundRect(ctx, CX - 92, HIP_Y - 30 + dy, 184, 70, 30);
	inkFill(ctx, pants, 9);

	// ---------- torso ----------
	const tTop = 590 + dy + breathe * 0.3;
	const tBot = HIP_Y + 30 + dy;
	const tw = 232;
	ctx.beginPath();
	ctx.moveTo(CX - tw / 2 + 20, tTop);
	ctx.quadraticCurveTo(CX - tw / 2 - 14, tTop + 90, CX - tw / 2 + 4, tBot - 40);
	ctx.quadraticCurveTo(CX - tw / 2 + 10, tBot, CX, tBot);
	ctx.quadraticCurveTo(CX + tw / 2 - 10, tBot, CX + tw / 2 - 4, tBot - 40);
	ctx.quadraticCurveTo(CX + tw / 2 + 14, tTop + 90, CX + tw / 2 - 20, tTop);
	ctx.closePath();
	const torsoPath = new Path2D();
	torsoPath.moveTo(CX - tw / 2 + 20, tTop);
	torsoPath.quadraticCurveTo(CX - tw / 2 - 14, tTop + 90, CX - tw / 2 + 4, tBot - 40);
	torsoPath.quadraticCurveTo(CX - tw / 2 + 10, tBot, CX, tBot);
	torsoPath.quadraticCurveTo(CX + tw / 2 - 10, tBot, CX + tw / 2 - 4, tBot - 40);
	torsoPath.quadraticCurveTo(CX + tw / 2 + 14, tTop + 90, CX + tw / 2 - 20, tTop);
	torsoPath.closePath();
	drawOutfit(ctx, look, torsoPath, tTop, tBot);
	ctx.strokeStyle = INK;
	ctx.lineWidth = 10;
	ctx.stroke(torsoPath);

	// ---------- head ----------
	const tilt = (s.tilt ?? 0) + noise1(frame / 40, seed) * 0.025 + (s.talking ? noise1(frame / 7, seed + 4) * 0.02 : 0);
	const hx = CX;
	const hy = HEAD_CY + dy + breathe;
	ctx.save();
	ctx.translate(hx, hy + 150);
	ctx.rotate(tilt);
	ctx.translate(-hx, -(hy + 150));
	drawHead(ctx, look, s, hx, hy, frame, seed);
	ctx.restore();

	// ---------- arms (drawn last so hands can touch the face) ----------
	const p1 = resolvePose(s.pose);
	const p0 = s.poseFrom ? resolvePose(s.poseFrom) : p1;
	const t = s.poseFrom ? easeIO(s.poseT ?? 1) : 1;
	const swing = walking ? Math.sin(wp) * 46 : 0;
	const handL: Vec = [lerp(p0.l[0], p1.l[0], t) - swing * 0.4, lerp(p0.l[1], p1.l[1], t) + dy + breathe * 0.4];
	const handR: Vec = [lerp(p0.r[0], p1.r[0], t) + swing * 0.4, lerp(p0.r[1], p1.r[1], t) + dy + breathe * 0.4];
	if (walking && (s.pose ?? 'down') === 'down') {
		handL[0] += swing;
		handR[0] -= swing;
	}
	const shL: Vec = [CX - 100, SH_Y + dy];
	const shR: Vec = [CX + 100, SH_Y + dy];
	const sleeve = sleeveColor(look);

	if (s.held === 'gun') drawLewisGun(ctx, handL, handR, s.gunSmoke ?? 0, frame);
	if (s.held === 'pitchfork') drawPitchfork(ctx, handR);

	for (const [sh, hand, side] of [
		[shL, handL, -1],
		[shR, handR, 1],
	] as [Vec, Vec, number][]) {
		const {joint, end} = ik(sh, hand, UPPER, FORE, side > 0 ? -1 : 1);
		limb(ctx, [sh, joint, end], 18, INK, 0);
		if (sleeve) limb(ctx, [sh, [lerp(sh[0], joint[0], 0.55), lerp(sh[1], joint[1], 0.55)]], 30, sleeve, 6);
		ellipse(ctx, end[0], end[1], 24, 24);
		inkFill(ctx, look.skin, 7);
	}
	if (s.held === 'paper') {
		ctx.save();
		ctx.translate(handR[0] - 10, handR[1] - 120);
		ctx.rotate(0.08);
		roundRect(ctx, -60, 0, 130, 160, 6);
		inkFill(ctx, '#f7f1df', 7);
		ctx.strokeStyle = '#9a9384';
		ctx.lineWidth = 5;
		for (let i = 0; i < 5; i++) {
			ctx.beginPath();
			ctx.moveTo(-42, 30 + i * 24);
			ctx.lineTo(50 - (i % 2) * 30, 30 + i * 24);
			ctx.stroke();
		}
		ctx.restore();
	}
	ctx.restore();
}

const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function sleeveColor(look: PersonLook): string | null {
	switch (look.outfit) {
		case 'army':
			return look.shirt ?? '#a68c5a';
		case 'officer':
			return look.shirt ?? '#8a7a4c';
		case 'farmer':
			return '#c0392b';
		case 'office':
			return look.shirt ?? '#dfe8f3';
		case 'tee':
			return look.shirt ?? '#e67e22';
	}
}

function drawOutfit(ctx: Ctx, look: PersonLook, torso: Path2D, top: number, bot: number) {
	ctx.save();
	ctx.clip(torso);
	const h = bot - top;
	if (look.outfit === 'office') {
		ctx.fillStyle = look.shirt ?? '#dfe8f3';
		ctx.fill(torso);
		// collar
		ctx.fillStyle = '#ffffff';
		ctx.beginPath();
		ctx.moveTo(CX - 60, top - 4);
		ctx.lineTo(CX, top + 50);
		ctx.lineTo(CX + 60, top - 4);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = INK;
		ctx.lineWidth = 6;
		ctx.stroke();
		drawTie(ctx, look.accent ?? '#c0392b', top + 30, h * 0.62);
	} else if (look.outfit === 'army' || look.outfit === 'officer') {
		const base = look.shirt ?? (look.outfit === 'army' ? '#a68c5a' : '#8a7a4c');
		ctx.fillStyle = base;
		ctx.fill(torso);
		// pockets
		for (const sx of [-1, 1]) {
			roundRect(ctx, CX + sx * 62 - 34, top + 70, 68, 70, 8);
			inkFill(ctx, shade(base, 0.9), 5);
			ctx.beginPath();
			ctx.moveTo(CX + sx * 62 - 34, top + 92);
			ctx.lineTo(CX + sx * 62 + 34, top + 92);
			ctx.stroke();
		}
		// buttons
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.moveTo(CX, top + 10);
		ctx.lineTo(CX, bot);
		ctx.stroke();
		for (let i = 0; i < 4; i++) {
			ellipse(ctx, CX + 12, top + 40 + i * 62, 8, 8);
			inkFill(ctx, '#d4af37', 3);
		}
		// belt
		ctx.fillStyle = '#5a3b22';
		ctx.fillRect(CX - 200, bot - 92, 400, 30);
		ctx.strokeRect(CX - 200, bot - 92, 400, 30);
		roundRect(ctx, CX - 20, bot - 96, 40, 38, 5);
		inkFill(ctx, '#d4af37', 4);
		if (look.outfit === 'officer') {
			// diagonal strap
			ctx.save();
			ctx.translate(CX, top + h / 2);
			ctx.rotate(-0.9);
			ctx.fillStyle = '#5a3b22';
			ctx.fillRect(-300, -12, 600, 24);
			ctx.strokeRect(-300, -12, 600, 24);
			ctx.restore();
			// red collar tabs
			for (const sx of [-1, 1]) {
				roundRect(ctx, CX + sx * 52 - 14, top + 6, 28, 18, 4);
				inkFill(ctx, '#b3261e', 4);
			}
		}
	} else if (look.outfit === 'farmer') {
		// plaid shirt
		ctx.fillStyle = '#c0392b';
		ctx.fill(torso);
		ctx.strokeStyle = 'rgba(60,10,10,0.45)';
		ctx.lineWidth = 8;
		for (let x = CX - 140; x < CX + 140; x += 36) {
			ctx.beginPath();
			ctx.moveTo(x, top);
			ctx.lineTo(x, bot);
			ctx.stroke();
		}
		for (let y = top; y < bot; y += 36) {
			ctx.beginPath();
			ctx.moveTo(CX - 140, y);
			ctx.lineTo(CX + 140, y);
			ctx.stroke();
		}
		// overalls bib
		ctx.beginPath();
		ctx.moveTo(CX - 80, top + 120);
		ctx.lineTo(CX + 80, top + 120);
		ctx.lineTo(CX + 130, bot);
		ctx.lineTo(CX - 130, bot);
		ctx.closePath();
		inkFill(ctx, '#3c6bb0', 7);
		roundRect(ctx, CX - 40, top + 150, 80, 56, 6);
		inkFill(ctx, '#3562a3', 5);
		for (const sx of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(CX + sx * 70, top + 124);
			ctx.lineTo(CX + sx * 92, top - 10);
			ctx.lineWidth = 22;
			ctx.strokeStyle = INK;
			ctx.stroke();
			ctx.lineWidth = 12;
			ctx.strokeStyle = '#3c6bb0';
			ctx.stroke();
			ellipse(ctx, CX + sx * 70, top + 128, 9, 9);
			inkFill(ctx, '#d4af37', 3);
		}
	} else {
		ctx.fillStyle = look.shirt ?? '#e67e22';
		ctx.fill(torso);
	}
	ctx.restore();
}

function drawTie(ctx: Ctx, color: string, y: number, len: number) {
	ctx.beginPath();
	ctx.moveTo(CX - 18, y);
	ctx.lineTo(CX + 18, y);
	ctx.lineTo(CX + 30, y + len);
	ctx.lineTo(CX, y + len + 34);
	ctx.lineTo(CX - 30, y + len);
	ctx.closePath();
	inkFill(ctx, color, 6);
	ctx.save();
	ctx.clip();
	ctx.strokeStyle = shade(color, 0.7);
	ctx.lineWidth = 10;
	for (let i = -2; i < 12; i++) {
		ctx.beginPath();
		ctx.moveTo(CX - 40, y + i * 34);
		ctx.lineTo(CX + 40, y + i * 34 + 30);
		ctx.stroke();
	}
	ctx.restore();
	roundRect(ctx, CX - 22, y - 12, 44, 30, 8);
	inkFill(ctx, color, 6);
}

function headPath(hx: number, hy: number) {
	const p = new Path2D();
	// slightly egg-shaped: wider at the top, like a bean
	p.moveTo(hx, hy - HEAD_RY);
	p.bezierCurveTo(hx + HEAD_RX * 1.08, hy - HEAD_RY, hx + HEAD_RX * 1.02, hy + HEAD_RY * 0.95, hx, hy + HEAD_RY);
	p.bezierCurveTo(hx - HEAD_RX * 1.02, hy + HEAD_RY * 0.95, hx - HEAD_RX * 1.08, hy - HEAD_RY, hx, hy - HEAD_RY);
	p.closePath();
	return p;
}

function drawHead(ctx: Ctx, look: PersonLook, s: PersonState, hx: number, hy: number, frame: number, seed: number) {
	const head = headPath(hx, hy);
	// ears sit behind the head so only their outer half peeks out
	for (const sx of [-1, 1]) {
		ellipse(ctx, hx + sx * (HEAD_RX - 14), hy + 34, 26, 36);
		inkFill(ctx, look.skin, 9);
	}
	ctx.fillStyle = look.skin;
	ctx.fill(head);

	// hair (clipped inside the head)
	ctx.save();
	ctx.clip(head);
	const top = hy - HEAD_RY;
	ctx.fillStyle = look.hairColor;
	if (look.hair === 'short' || look.hair === 'flattop' || look.hair === 'long') {
		const fringe = look.hair === 'flattop' ? 95 : 120;
		ctx.beginPath();
		ctx.moveTo(hx - HEAD_RX - 20, hy + (look.hair === 'long' ? 120 : 10));
		ctx.lineTo(hx - HEAD_RX - 20, top - 20);
		ctx.lineTo(hx + HEAD_RX + 20, top - 20);
		ctx.lineTo(hx + HEAD_RX + 20, hy + (look.hair === 'long' ? 120 : 10));
		ctx.lineTo(hx + HEAD_RX - 22, hy + 10);
		ctx.quadraticCurveTo(hx + HEAD_RX - 40, top + fringe + 20, hx + 40, top + fringe - 10);
		ctx.quadraticCurveTo(hx - 30, top + fringe + 30, hx - 150, top + fringe + 30);
		ctx.quadraticCurveTo(hx - HEAD_RX + 6, top + fringe + 50, hx - HEAD_RX + 16, hy + 10);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = INK;
		ctx.lineWidth = 8;
		ctx.stroke();
	} else if (look.hair === 'curly') {
		for (let i = 0; i < 11; i++) {
			const a = Math.PI + (i / 10) * Math.PI;
			ellipse(ctx, hx + Math.cos(a) * (HEAD_RX - 12), hy - 40 + Math.sin(a) * (HEAD_RY - 30), 54, 54);
			inkFill(ctx, look.hairColor, 7);
		}
		ellipse(ctx, hx, top + 50, 150, 70);
		ctx.fill();
	}
	ctx.restore();
	ctx.strokeStyle = INK;
	ctx.lineWidth = 11;
	ctx.stroke(head);

	drawFace(ctx, look, s, hx, hy, frame, seed);
	drawHat(ctx, look, hx, hy);
}

function drawFace(ctx: Ctx, look: PersonLook, s: PersonState, hx: number, hy: number, frame: number, seed: number) {
	const eyeY = hy + 20;
	const eyeDX = 64;
	const lookX = (s.look ?? 0) * 10 + noise1(frame / 55, seed + 9) * 3;
	let eyes: Eyes = s.eyes ?? 'dot';
	if (eyes !== 'happy' && eyes !== 'closed' && isBlinking(frame, seed)) eyes = 'closed';

	for (const sx of [-1, 1]) {
		const ex = hx + sx * eyeDX;
		ctx.fillStyle = INK;
		ctx.strokeStyle = INK;
		ctx.lineCap = 'round';
		switch (eyes) {
			case 'dot':
				ellipse(ctx, ex + lookX, eyeY, 15, 19);
				ctx.fill();
				break;
			case 'lidded':
				// deadpan half-closed eyes: flat lid line + half pupil
				ctx.beginPath();
				ctx.ellipse(ex + lookX, eyeY + 2, 16, 15, 0, 0, Math.PI);
				ctx.fill();
				ctx.lineWidth = 8;
				ctx.beginPath();
				ctx.moveTo(ex - 24, eyeY + 2);
				ctx.lineTo(ex + 24, eyeY + 2);
				ctx.stroke();
				break;
			case 'squint':
				ctx.lineWidth = 9;
				ctx.beginPath();
				ctx.moveTo(ex - 22, eyeY + 4);
				ctx.lineTo(ex + 22, eyeY);
				ctx.stroke();
				break;
			case 'happy':
				ctx.lineWidth = 9;
				ctx.beginPath();
				ctx.arc(ex, eyeY + 12, 20, Math.PI * 1.1, Math.PI * 1.9);
				ctx.stroke();
				break;
			case 'wide':
				ellipse(ctx, ex, eyeY - 4, 30, 34);
				inkFill(ctx, '#ffffff', 7);
				ellipse(ctx, ex + lookX * 1.2, eyeY, 11, 13);
				ctx.fillStyle = INK;
				ctx.fill();
				break;
			case 'closed':
				ctx.lineWidth = 8;
				ctx.beginPath();
				ctx.moveTo(ex - 20, eyeY + 4);
				ctx.quadraticCurveTo(ex, eyeY + 12, ex + 20, eyeY + 4);
				ctx.stroke();
				break;
		}
	}

	// eyebrows: the most important acting tool in this style
	const b = s.brows ?? 0;
	const lift = (s.browLift ?? 0) + (eyes === 'wide' ? -20 : 0);
	ctx.strokeStyle = INK;
	ctx.lineCap = 'round';
	ctx.lineWidth = 13;
	for (const sx of [-1, 1]) {
		const bx = hx + sx * 66;
		const by = eyeY - 58 + lift;
		const inner = by + b * 18; // angry = inner end down
		const outer = by - b * 10;
		ctx.beginPath();
		ctx.moveTo(bx - sx * 30, inner);
		ctx.quadraticCurveTo(bx, Math.min(inner, outer) - 8, bx + sx * 30, outer);
		ctx.stroke();
	}

	// moustache
	const my = hy + 92;
	if (look.mustache) {
		ctx.beginPath();
		ctx.moveTo(hx - 70, my + 12);
		ctx.quadraticCurveTo(hx - 50, my - 26, hx, my - 14);
		ctx.quadraticCurveTo(hx + 50, my - 26, hx + 70, my + 12);
		ctx.quadraticCurveTo(hx, my + 2, hx - 70, my + 12);
		inkFill(ctx, look.hairColor, 6);
	}

	// mouth
	let mouth: Mouth = s.mouth ?? 'flat';
	const mY = hy + 108 + (look.mustache ? 6 : 0);
	if (s.talking) {
		const o = talkOpen(frame, seed);
		if (o === 1) mouth = mouth === 'smile' || mouth === 'grin' ? 'grin' : 'o';
		if (o === 2) mouth = 'open';
	}
	ctx.lineWidth = 9;
	ctx.strokeStyle = INK;
	ctx.lineCap = 'round';
	switch (mouth) {
		case 'flat':
			ctx.beginPath();
			ctx.moveTo(hx - 24, mY);
			ctx.lineTo(hx + 22, mY - 2);
			ctx.stroke();
			break;
		case 'smile':
			ctx.beginPath();
			ctx.arc(hx, mY - 26, 38, Math.PI * 0.2, Math.PI * 0.8);
			ctx.stroke();
			break;
		case 'smirk':
			ctx.beginPath();
			ctx.moveTo(hx - 26, mY + 2);
			ctx.quadraticCurveTo(hx + 8, mY + 6, hx + 30, mY - 14);
			ctx.stroke();
			break;
		case 'frown':
			ctx.beginPath();
			ctx.arc(hx, mY + 30, 34, Math.PI * 1.22, Math.PI * 1.78);
			ctx.stroke();
			break;
		case 'wavy':
			ctx.beginPath();
			ctx.moveTo(hx - 34, mY);
			for (let i = 1; i <= 6; i++) ctx.lineTo(hx - 34 + i * 11.3, mY + (i % 2 ? -8 : 6));
			ctx.stroke();
			break;
		case 'o':
			ellipse(ctx, hx, mY + 2, 15, 18);
			inkFill(ctx, '#5a1d1d', 7);
			break;
		case 'open':
			ellipse(ctx, hx, mY + 6, 28, 30);
			inkFill(ctx, '#5a1d1d', 8);
			ctx.save();
			ctx.clip();
			ellipse(ctx, hx, mY + 34, 20, 12);
			ctx.fillStyle = '#e0626a';
			ctx.fill();
			ctx.restore();
			break;
		case 'grin':
		case 'teeth': {
			ctx.beginPath();
			ctx.moveTo(hx - 52, mY - 10);
			ctx.quadraticCurveTo(hx, mY - 4, hx + 52, mY - 10);
			ctx.quadraticCurveTo(hx + 44, mY + 46, hx, mY + 48);
			ctx.quadraticCurveTo(hx - 44, mY + 46, hx - 52, mY - 10);
			ctx.closePath();
			inkFill(ctx, '#5a1d1d', 8);
			ctx.save();
			ctx.clip();
			ctx.fillStyle = '#ffffff';
			ctx.fillRect(hx - 60, mY - 16, 120, mouth === 'teeth' ? 40 : 20);
			ctx.restore();
			ctx.stroke();
			break;
		}
	}
}

function drawHat(ctx: Ctx, look: PersonLook, hx: number, hy: number) {
	const top = hy - HEAD_RY;
	if (look.hat === 'slouch') {
		// Australian slouch hat: dome crown, wide brim, one side pinned up with a badge
		const c = '#9b8457';
		ctx.beginPath();
		ctx.moveTo(hx - 140, top + 70);
		ctx.bezierCurveTo(hx - 150, top - 90, hx + 150, top - 90, hx + 140, top + 70);
		ctx.closePath();
		inkFill(ctx, c, 10);
		ctx.fillStyle = '#4a3a22';
		ctx.fillRect(hx - 144, top + 30, 288, 38);
		ctx.strokeRect(hx - 144, top + 30, 288, 38);
		ellipse(ctx, hx - 20, top + 80, 250, 34, -0.04);
		inkFill(ctx, shade(c, 0.92), 10);
		// pinned-up side brim
		ctx.beginPath();
		ctx.moveTo(hx + 120, top + 80);
		ctx.quadraticCurveTo(hx + 210, top + 40, hx + 190, top - 60);
		ctx.quadraticCurveTo(hx + 150, top - 30, hx + 112, top + 40);
		ctx.closePath();
		inkFill(ctx, shade(c, 0.85), 9);
		ellipse(ctx, hx + 160, top + 6, 20, 20);
		inkFill(ctx, '#d4af37', 5);
	} else if (look.hat === 'peaked') {
		const c = '#7d6e43';
		ctx.beginPath();
		ctx.moveTo(hx - 150, top + 70);
		ctx.quadraticCurveTo(hx - 200, top - 40, hx, top - 46);
		ctx.quadraticCurveTo(hx + 200, top - 40, hx + 150, top + 70);
		ctx.closePath();
		inkFill(ctx, c, 10);
		ctx.fillStyle = '#3d2b1a';
		ctx.fillRect(hx - 150, top + 44, 300, 40);
		ctx.strokeRect(hx - 150, top + 44, 300, 40);
		ctx.beginPath();
		ctx.moveTo(hx - 150, top + 80);
		ctx.quadraticCurveTo(hx, top + 150, hx + 150, top + 80);
		ctx.quadraticCurveTo(hx, top + 104, hx - 150, top + 80);
		inkFill(ctx, '#1d1a16', 8);
		ellipse(ctx, hx, top + 20, 24, 26);
		inkFill(ctx, '#d4af37', 6);
	} else if (look.hat === 'straw') {
		const c = '#e3c46b';
		ellipse(ctx, hx, top + 70, 280, 46);
		inkFill(ctx, c, 10);
		ctx.beginPath();
		ctx.moveTo(hx - 130, top + 70);
		ctx.bezierCurveTo(hx - 130, top - 70, hx + 130, top - 70, hx + 130, top + 70);
		ctx.closePath();
		inkFill(ctx, c, 10);
		ctx.fillStyle = '#b5402e';
		ctx.fillRect(hx - 132, top + 30, 264, 30);
		ctx.strokeRect(hx - 132, top + 30, 264, 30);
		ctx.strokeStyle = 'rgba(120,90,20,0.5)';
		ctx.lineWidth = 4;
		for (let i = -5; i <= 5; i++) {
			ctx.beginPath();
			ctx.moveTo(hx + i * 48, top + 90);
			ctx.lineTo(hx + i * 30, top + 66);
			ctx.stroke();
		}
	}
}

/** A chunky cartoon Lewis gun (WW1-era machine gun) held at the waist. */
function drawLewisGun(ctx: Ctx, l: Vec, r: Vec, smoke: number, frame: number) {
	ctx.save();
	const cx = (l[0] + r[0]) / 2;
	const cy = (l[1] + r[1]) / 2;
	ctx.translate(cx, cy);
	ctx.rotate(-0.12);
	// stock
	ctx.beginPath();
	ctx.moveTo(-170, -10);
	ctx.lineTo(-60, -24);
	ctx.lineTo(-60, 20);
	ctx.lineTo(-170, 40);
	ctx.closePath();
	inkFill(ctx, '#7a4e2b', 8);
	// cooling shroud (fat barrel)
	roundRect(ctx, -70, -36, 250, 64, 26);
	inkFill(ctx, '#3b3f44', 9);
	ctx.strokeStyle = '#272a2e';
	ctx.lineWidth = 5;
	for (let x = -40; x < 170; x += 26) {
		ctx.beginPath();
		ctx.moveTo(x, -30);
		ctx.lineTo(x, 22);
		ctx.stroke();
	}
	// muzzle
	roundRect(ctx, 176, -14, 60, 20, 6);
	inkFill(ctx, '#2a2d31', 7);
	// pan magazine on top
	ellipse(ctx, -10, -52, 74, 20);
	inkFill(ctx, '#4b5056', 8);
	ellipse(ctx, -10, -56, 24, 8);
	inkFill(ctx, '#2a2d31', 5);
	if (smoke > 0) {
		// puffs of smoke drifting up from the jammed gun
		for (let i = 4; i >= 0; i--) {
			const t = Math.max(0, smoke - i * 0.18);
			if (t <= 0) continue;
			const px = 250 + Math.sin(i * 2.1 + frame * 0.05) * 24 + t * 30;
			const py = -10 - t * 150 - i * 20;
			const r = 22 + t * 26;
			ellipse(ctx, px, py, r, r * 0.85);
			inkFill(ctx, i % 2 ? '#e6e6e6' : '#d2d2d2', 6);
		}
	}
	ctx.restore();
}

function drawPitchfork(ctx: Ctx, hand: Vec) {
	limb(ctx, [
		[hand[0], hand[1] + 260],
		[hand[0], hand[1] - 380],
	], 14, '#8a5a2b', 6);
	ctx.strokeStyle = INK;
	ctx.lineWidth = 9;
	ctx.beginPath();
	ctx.moveTo(hand[0] - 50, hand[1] - 380);
	ctx.lineTo(hand[0] + 50, hand[1] - 380);
	for (const dx of [-50, 0, 50]) {
		ctx.moveTo(hand[0] + dx, hand[1] - 380);
		ctx.lineTo(hand[0] + dx, hand[1] - 480);
	}
	ctx.stroke();
}

export const randomLook = (seed: number): PersonLook => {
	const skins = ['#f7efe6', '#f1c9a5', '#c68d5e', '#8d5a3b', '#5c3a26'];
	const hairs = ['#3b2a1a', '#1d1a16', '#7a4a22', '#c9a15a'];
	return {
		skin: skins[Math.floor(hash(seed) * skins.length)],
		hair: hash(seed + 1) > 0.5 ? 'short' : 'curly',
		hairColor: hairs[Math.floor(hash(seed + 2) * hairs.length)],
		hat: 'none',
		outfit: 'office',
	};
};
