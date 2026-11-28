/**
 * STICKMAN v2 - built from frame-by-frame study of the reference channel.
 *
 * Anatomy (canvas 768 x 1536, feet at the bottom):
 *   - HEAD: big white circle (r=170), thick ink outline, sits ON TOP of the body (no neck), overlaps it.
 *   - BODY: tall rounded "bean / pill" in clothing colour with texture (stripes, quilting, plaid...),
 *           soft side shading, thin ink outline.
 *   - ARMS + LEGS: thin black sticks of one even thickness that bend in smooth curves (rubber-hose),
 *           never sharp elbows. Hands are small black balls. Legs are LONG (about 40% of total height).
 *   - FACE: small black oval eyes, THICK eyebrows (main acting tool), mouth with teeth/tongue when open.
 *           Face slides sideways when the character looks left/right (3/4 view).
 *   - EXTRAS: sweat drop, stress lines, blush, hair caps, hats, props in hands.
 */
import {Ctx, INK, Vec, clamp, ellipse, hash, ik, inkFill, lerp, noise1, roundRect, shade} from './util';

export const SM_W = 768;
export const SM_H = 1536;

export type SEyes = 'dot' | 'lidded' | 'happy' | 'squeeze' | 'wide' | 'closed' | 'side';
export type SMouth = 'flat' | 'smile' | 'smirk' | 'grin' | 'teeth' | 'open' | 'shout' | 'o' | 'frown' | 'wavy';
export type SHair = 'mop' | 'bun' | 'bald' | 'curly' | 'short';
export type SHat = 'none' | 'slouch' | 'peaked' | 'straw' | 'helmet' | 'greek' | 'guan' | 'topknot';
export type SOutfit = 'army' | 'officer' | 'farmer' | 'vest' | 'tee';
export type SHeld = 'none' | 'gun' | 'paper' | 'pitchfork' | 'pen' | 'ticket' | 'ball' | 'coin' | 'mic' | 'cup' | 'spoon' | 'clipboard';
export type SPoseName = 'ask' | 'type' | 'drive' | 'pockets' | 'down' | 'hips' | 'salute' | 'wave' | 'point' | 'head' | 'hold' | 'think' | 'shrug' | 'fist' | 'present' | 'write' | 'cup' | 'giveR' | 'takeL' | 'mic' | 'up' | 'reach' | 'offer' | 'cheer';
export type SPose = SPoseName | {l: Vec; r: Vec} | {l3: [number, number, number]; r3: [number, number, number]};

export interface SLook {
	shirt: string; // main outfit colour
	outfit: SOutfit;
	hair: SHair;
	hairColor: string;
	hat: SHat;
	beard?: boolean;
	mustache?: boolean;
	skin?: string; // head colour (reference uses white heads)
	pattern?: 'none' | 'stripes' | 'quilt' | 'plaid' | 'dots';
	accent?: string;
	logo?: string;
	glasses?: boolean;
}

export interface SState {
	eyes?: SEyes;
	mouth?: SMouth;
	brows?: number; // -1 worried .. 0 .. +1 angry
	browUp?: number; // 0..1 raise both brows (surprise)
	browCock?: number; // 0..1 raise one brow (skeptical)
	face?: number; // -1 look left .. +1 look right (3/4 turn)
	look?: number; // pupils only
	talk?: boolean;
	/** automatic acting: cycles natural gestures that fit the mood (overrides pose) */
	act?: 'explain' | 'excited' | 'worried' | 'think' | 'ask' | 'proud' | 'laugh' | 'stir' | 'write' | 'clap';
	pose?: SPose;
	poseFrom?: SPose;
	poseT?: number;
	walk?: number; // gait phase (radians); undefined = standing
	run?: boolean;
	held?: SHeld;
	tilt?: number; // radians
	/** exact hand placement: no idle hand jitter, no body sway (for gripping objects) */
	still?: boolean;
	/** 0..1 bend the knees (crouch down to look under things) */
	crouch?: number;
	/** blindfold over the eyes */
	blind?: boolean;
	/** number of coins stacked in the right hand */
	coins?: number;
	lean?: number; // body lean radians
	bounce?: number; // 0..1 hop
	squash?: number; // -1..1
	sweat?: number; // 0..1
	stress?: number; // 0..1 stress lines
	blush?: number;
	smoke?: number; // gun smoke 0..2
	shake?: number; // tremble amount 0..1
	flash?: number; // muzzle flash 0..1
	/** what is in the held cup: hot (steam), cold, or frozen (frost) */
	cup?: 'hot' | 'cold' | 'ice';
}

const CX = 384;
const FEET = 1496;
const HEAD_R = 182;
const BODY_W = 290;
const BODY_H = 470;
const LINE = 15; // limb thickness
const UPPER = 175;
const LOWER = 170;
const THIGH = 205;
const SHIN = 205;

const POSES: Record<SPoseName, {l: Vec; r: Vec}> = {
	cup: {l: [330, 860], r: [438, 860]},
	giveR: {l: [420, 860], r: [520, 860]},
	takeL: {l: [250, 860], r: [350, 860]},
	mic: {l: [240, 940], r: [420, 640]},
	up: {l: [240, 940], r: [560, 260]},
	reach: {l: [300, 960], r: [470, 960]},
	offer: {l: [240, 940], r: [560, 820]},
	cheer: {l: [160, 260], r: [608, 260]},
	ask: {l: [120, 760], r: [648, 760]},
	type: {l: [300, 880], r: [468, 880]},
	drive: {l: [300, 840], r: [468, 840]},
	pockets: {l: [250, 960], r: [518, 960]},
	down: {l: [196, 1000], r: [572, 1000]},
	hips: {l: [250, 900], r: [518, 900]},
	salute: {l: [196, 1000], r: [470, 300]},
	wave: {l: [196, 1000], r: [660, 360]},
	point: {l: [196, 1000], r: [740, 620]},
	head: {l: [200, 250], r: [568, 250]},
	hold: {l: [300, 830], r: [468, 810]},
	think: {l: [330, 820], r: [430, 560]},
	shrug: {l: [80, 600], r: [688, 600]},
	fist: {l: [196, 1000], r: [600, 420]},
	present: {l: [130, 700], r: [640, 700]},
	write: {l: [300, 860], r: [470, 840]},
};
const resolve = (p?: SPose): {l: Vec; r: Vec} => (typeof p === 'object' ? ('l3' in p ? POSES.down : p) : POSES[p ?? 'down']);
const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Smooth rubber-hose limb: quadratic curve through an IK joint. */
const hose = (ctx: Ctx, a: Vec, joint: Vec, b: Vec, w = LINE) => {
	// control point so the curve passes through the joint
	const cx = 2 * joint[0] - (a[0] + b[0]) / 2;
	const cy = 2 * joint[1] - (a[1] + b[1]) / 2;
	ctx.beginPath();
	ctx.moveTo(a[0], a[1]);
	ctx.quadraticCurveTo(cx, cy, b[0], b[1]);
	ctx.strokeStyle = INK;
	ctx.lineWidth = w;
	ctx.lineCap = 'round';
	ctx.stroke();
};

const bodyPath = (top: number, bot: number, w: number) => {
	const p = new Path2D();
	const x0 = CX - w / 2;
	const x1 = CX + w / 2;
	p.moveTo(CX, top);
	p.bezierCurveTo(x1 - 10, top, x1 + 6, top + 60, x1, top + 150);
	p.lineTo(x1 + 4, bot - 120);
	p.bezierCurveTo(x1 + 6, bot - 10, CX + 60, bot, CX, bot);
	p.bezierCurveTo(CX - 60, bot, x0 - 6, bot - 10, x0 - 4, bot - 120);
	p.lineTo(x0, top + 150);
	p.bezierCurveTo(x0 - 6, top + 60, x0 + 10, top, CX, top);
	p.closePath();
	return p;
};

export function drawStickman(ctx: Ctx, look: SLook, s: SState, frame: number, seed = 1) {
	ctx.clearRect(0, 0, SM_W, SM_H);
	ctx.save();
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';

	const tremble = (s.shake ?? 0) * 5;
	const tx = tremble ? Math.sin(frame * 2.7 + seed) * tremble : 0;
	const breathe = Math.sin(frame / 22 + seed) * 4;
	const walking = s.walk !== undefined;
	const wp = s.walk ?? 0;
	const stride = s.run ? 1.5 : 1;
	const bob = walking ? -Math.abs(Math.sin(wp)) * (s.run ? 28 : 16) : 0;
	const hop = -(s.bounce ?? 0) * 70;
	const sq = s.squash ?? 0;
	const dy = bob + hop + sq * 20;

	// whole-figure lean/squash around the feet
	ctx.translate(CX + tx, FEET);
	ctx.rotate(s.lean ?? 0);
	ctx.scale(1 + sq * 0.08, 1 - sq * 0.08);
	ctx.translate(-CX, -FEET);

	const bodyTop = 430 + dy + breathe * 0.4;
	const bodyBot = bodyTop + BODY_H;

	// ---------- legs (long, curved) ----------
	const hipY = bodyBot - 40;
	for (const side of [-1, 1]) {
		const hip: Vec = [CX + side * 58, hipY];
		let foot: Vec = [CX + side * 92, FEET - 14];
		if (walking) {
			const ph = wp + (side > 0 ? Math.PI : 0);
			foot = [CX + side * 78 + Math.sin(ph) * 62 * stride, FEET - 14 - Math.max(0, Math.cos(ph)) * 80 * stride];
		}
		if (hop < 0) foot = [foot[0], foot[1] + hop * 0.85];
		const {joint} = ik(hip, foot, THIGH, SHIN, side > 0 ? -1 : 1);
		hose(ctx, hip, joint, foot);
		// shoe: small black oval, toe points outward/forward
		const toe = Math.abs(s.face ?? 0) > 0.4 ? Math.sign(s.face ?? 0) : side;
		ellipse(ctx, foot[0] + toe * 22 + (s.face ?? 0) * 14, foot[1] + 4, 40, 19, toe * 0.12);
		ctx.fillStyle = INK;
		ctx.fill();
	}

	// ---------- arms behind body? no: drawn after body so hands read ----------
	let p1 = resolve(s.pose);
	let p0 = s.poseFrom ? resolve(s.poseFrom) : p1;
	let k = s.poseFrom ? easeIO(clamp(s.poseT ?? 1, 0, 1)) : 1;
	if (s.act) {
		const g = actPose(s.act, frame, seed);
		p0 = k < 1 ? {l: [lerp(p0.l[0], p1.l[0], k), lerp(p0.l[1], p1.l[1], k)], r: [lerp(p0.r[0], p1.r[0], k), lerp(p0.r[1], p1.r[1], k)]} : g;
		p1 = g;
		k = s.poseT !== undefined ? easeIO(clamp(s.poseT, 0, 1)) : 1;
	}
	const swing = walking ? Math.sin(wp) * 70 * stride : 0;
	const idle = (n: number) => noise1(frame / 30 + n, seed) * 6;
	const handL: Vec = [lerp(p0.l[0], p1.l[0], k) + idle(1), lerp(p0.l[1], p1.l[1], k) + dy + idle(2) + breathe * 0.5];
	const handR: Vec = [lerp(p0.r[0], p1.r[0], k) + idle(3), lerp(p0.r[1], p1.r[1], k) + dy + idle(4) + breathe * 0.5];
	if (walking && (s.pose ?? 'down') === 'down') {
		handL[0] += swing;
		handR[0] -= swing;
	}
	const turn = clamp(s.face ?? 0, -1, 1);
	const shL: Vec = [CX - BODY_W / 2 + 22 + turn * 40 + Math.max(0, turn) * 30, bodyTop + 120];
	const shR: Vec = [CX + BODY_W / 2 - 22 + turn * 40 + Math.min(0, turn) * 30, bodyTop + 120];
	handL[0] += turn * 60;
	handR[0] += turn * 60;

	const drawArm = (sh: Vec, hand: Vec, side: number) => {
		const a1 = ik(sh, hand, UPPER, LOWER, 1);
		const a2 = ik(sh, hand, UPPER, LOWER, -1);
		const {joint, end} = side * (a1.joint[0] - CX) >= side * (a2.joint[0] - CX) ? a1 : a2;
		hose(ctx, sh, joint, end);
		ellipse(ctx, end[0], end[1], 20, 20);
		ctx.fillStyle = INK;
		ctx.fill();
	};
	const farSide = turn > 0.45 ? -1 : turn < -0.45 ? 1 : 0;
	if (farSide === -1) drawArm(shL, handL, -1);
	if (farSide === 1) drawArm(shR, handR, 1);
	// ---------- body ----------
	const bp = bodyPath(bodyTop, bodyBot, BODY_W * (1 - Math.abs(turn) * 0.1));
	drawOutfit(ctx, look, bp, bodyTop, bodyBot);
	ctx.strokeStyle = INK;
	ctx.lineWidth = 11;
	ctx.stroke(bp);

	// held items behind hands
	if (s.held === 'gun') drawGun(ctx, handL, handR, s.smoke ?? 0, s.flash ?? 0, frame);
	if (s.held === 'pitchfork') drawPitchfork(ctx, handR);
	if (s.held === 'cup') drawCup(ctx, handR, s.cup ?? 'cold', frame);
	if (s.held === 'clipboard') drawClipboard(ctx, handL);

	// ---------- head (on top of the body) ----------
	const hx = CX + (s.face ?? 0) * 10;
	const hy = bodyTop - 78 + breathe * 0.6 + (s.talk ? Math.abs(Math.sin(frame * 0.55)) * -6 : 0);
	const tilt = (s.tilt ?? 0) + noise1(frame / 45, seed + 3) * 0.03;
	ctx.save();
	ctx.translate(hx, hy + HEAD_R);
	ctx.rotate(tilt);
	ctx.translate(-hx, -(hy + HEAD_R));
	drawHead(ctx, look, s, hx, hy, frame, seed);
	ctx.restore();

	// arms are drawn last so hands can touch the face, hat or chin (as in the reference)
	// elbows always bend OUTWARD (away from the body), like the reference
	if (farSide !== -1) drawArm(shL, handL, -1);
	if (farSide !== 1) drawArm(shR, handR, 1);
	if (s.held === 'paper') drawPaper(ctx, handR);
	if (s.held === 'spoon') {
		ctx.strokeStyle = '#8d949c';
		ctx.lineWidth = 10;
		ctx.beginPath();
		ctx.moveTo(handR[0] - 6, handR[1] - 10);
		ctx.lineTo(handR[0] + 10, handR[1] + 90);
		ctx.stroke();
		ellipse(ctx, handR[0] + 12, handR[1] + 104, 16, 24, 0.1);
		inkFill(ctx, '#b9bfc6', 6);
	}
	if (s.held === 'pen') {
		ctx.strokeStyle = '#2b2b2b';
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(handR[0] - 4, handR[1] + 6);
		ctx.lineTo(handR[0] + 34, handR[1] - 46);
		ctx.stroke();
	}


	ctx.restore();
}

export function drawOutfit(ctx: Ctx, look: SLook, bp: Path2D, top: number, bot: number, flat = false) {
	const ext = flat ? 1400 : 160;
	ctx.save();
	ctx.clip(bp);
	const base = look.shirt;
	ctx.fillStyle = base;
	ctx.fillRect(-2000, top - 20, 6000, bot - top + 40);
	const pat = look.pattern ?? 'none';
	if (pat === 'stripes') {
		ctx.strokeStyle = shade(base, 0.82);
		ctx.lineWidth = 5;
		for (let x = CX - ext; x < CX + ext; x += 18) {
			ctx.beginPath();
			ctx.moveTo(x, top);
			ctx.lineTo(x, bot);
			ctx.stroke();
		}
	} else if (pat === 'quilt') {
		ctx.strokeStyle = shade(base, 0.78);
		ctx.lineWidth = 3;
		for (let d = -600; d < 600; d += 34) {
			ctx.beginPath();
			ctx.moveTo(CX + d, top);
			ctx.lineTo(CX + d + 500, bot);
			ctx.moveTo(CX + d, top);
			ctx.lineTo(CX + d - 500, bot);
			ctx.stroke();
		}
	} else if (pat === 'plaid') {
		ctx.strokeStyle = 'rgba(40,0,0,0.35)';
		ctx.lineWidth = 12;
		for (let x = CX - ext; x < CX + ext; x += 46) {
			ctx.beginPath();
			ctx.moveTo(x, top);
			ctx.lineTo(x, bot);
			ctx.stroke();
		}
		for (let y = top; y < bot; y += 46) {
			ctx.beginPath();
			ctx.moveTo(CX - ext, y);
			ctx.lineTo(CX + ext, y);
			ctx.stroke();
		}
	} else if (pat === 'dots') {
		ctx.fillStyle = shade(base, 1.5);
		for (let y = top + 10; y < bot; y += 26)
			for (let x = CX - ext + ((y / 26) % 2) * 13; x < CX + ext; x += 26) {
				ellipse(ctx, x, y, 4, 4);
				ctx.fill();
			}
	}

	const o = look.outfit;
	if (o === 'army' || o === 'officer') {
		// collar
		ctx.fillStyle = shade(base, 0.85);
		ctx.beginPath();
		ctx.moveTo(CX - 70, top + 20);
		ctx.lineTo(CX, top + 90);
		ctx.lineTo(CX + 70, top + 20);
		ctx.lineTo(CX + 40, top + 4);
		ctx.lineTo(CX, top + 50);
		ctx.lineTo(CX - 40, top + 4);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5;
		ctx.stroke();
		// placket + buttons
		ctx.beginPath();
		ctx.moveTo(CX, top + 90);
		ctx.lineTo(CX, bot - 20);
		ctx.stroke();
		for (let i = 0; i < 4; i++) {
			ellipse(ctx, CX + 14, top + 120 + i * 70, 7, 7);
			inkFill(ctx, '#c9a24a', 3);
		}
		// chest pockets
		for (const sx of [-1, 1]) {
			roundRect(ctx, CX + sx * 70 - 36, top + 120, 72, 64, 8);
			inkFill(ctx, shade(base, 0.92), 4);
			ctx.beginPath();
			ctx.moveTo(CX + sx * 70 - 36, top + 140);
			ctx.lineTo(CX + sx * 70 + 36, top + 140);
			ctx.stroke();
		}
		// belt
		ctx.fillStyle = '#4b3220';
		ctx.fillRect(CX - ext - 40, bot - 150, (ext + 40) * 2, 34);
		ctx.strokeRect(CX - ext - 40, bot - 150, (ext + 40) * 2, 34);
		roundRect(ctx, CX - 22, bot - 155, 44, 44, 6);
		inkFill(ctx, '#d1ad55', 4);
		if (o === 'officer') {
			ctx.save();
			ctx.translate(CX, (top + bot) / 2);
			ctx.rotate(-0.95);
			ctx.fillStyle = '#4b3220';
			ctx.fillRect(-400, -14, 800, 28);
			ctx.strokeRect(-400, -14, 800, 28);
			ctx.restore();
			for (const sx of [-1, 1]) {
				roundRect(ctx, CX + sx * 54 - 16, top + 30, 32, 20, 4);
				inkFill(ctx, look.accent ?? '#b3261e', 3);
			}
		}
	} else if (o === 'farmer') {
		ctx.beginPath();
		ctx.moveTo(CX - 90, top + 170);
		ctx.lineTo(CX + 90, top + 170);
		ctx.lineTo(CX + 170, bot);
		ctx.lineTo(CX - 170, bot);
		ctx.closePath();
		inkFill(ctx, look.accent ?? '#3e6aa8', 6);
		roundRect(ctx, CX - 44, top + 200, 88, 60, 8);
		inkFill(ctx, shade(look.accent ?? '#3e6aa8', 0.9), 4);
		for (const sx of [-1, 1]) {
			ctx.strokeStyle = INK;
			ctx.lineWidth = 26;
			ctx.beginPath();
			ctx.moveTo(CX + sx * 78, top + 176);
			ctx.lineTo(CX + sx * 100, top - 10);
			ctx.stroke();
			ctx.strokeStyle = look.accent ?? '#3e6aa8';
			ctx.lineWidth = 15;
			ctx.stroke();
			ellipse(ctx, CX + sx * 78, top + 176, 9, 9);
			inkFill(ctx, '#d1ad55', 3);
		}
	} else if (o === 'vest') {
		ctx.fillStyle = shade(base, 0.7);
		for (const sx of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(CX + sx * 30, top + 20);
			ctx.lineTo(CX + sx * 160, top);
			ctx.lineTo(CX + sx * 160, bot);
			ctx.lineTo(CX + sx * 40, bot);
			ctx.closePath();
			ctx.fill();
		}
	}

	if (look.logo) {
		ctx.fillStyle = look.accent ?? '#ffffff';
		ctx.font = `900 ${look.logo.length > 2 ? 52 : 92}px Montserrat`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(look.logo, CX, top + (bot - top) * 0.36);
	}
	if (flat) {
		ctx.restore();
		return;
	}
	// soft form shading: light from upper-left
	const g = ctx.createLinearGradient(CX - BODY_W / 2, 0, CX + BODY_W / 2, 0);
	g.addColorStop(0, 'rgba(255,255,255,0.10)');
	g.addColorStop(0.5, 'rgba(0,0,0,0)');
	g.addColorStop(1, 'rgba(10,0,30,0.30)');
	ctx.fillStyle = g;
	ctx.fillRect(0, top - 20, SM_W, bot - top + 40);
	const g2 = ctx.createLinearGradient(0, bot - 160, 0, bot);
	g2.addColorStop(0, 'rgba(0,0,0,0)');
	g2.addColorStop(1, 'rgba(10,0,30,0.22)');
	ctx.fillStyle = g2;
	ctx.fillRect(0, bot - 160, SM_W, 170);
	ctx.restore();
}

function drawHead(ctx: Ctx, look: SLook, s: SState, hx: number, hy: number, frame: number, seed: number) {
	const R = HEAD_R;
	const face = s.face ?? 0;
	const skin = look.skin ?? '#fbfaf6';

	// hats that sit behind the head (brim)
	if (look.hat === 'slouch' || look.hat === 'straw') drawBrim(ctx, look, hx, hy, face);

	ellipse(ctx, hx, hy, R, R * 0.98);
	ctx.fillStyle = skin;
	ctx.fill();
	// subtle shading on the far side of the head
	ctx.save();
	ellipse(ctx, hx, hy, R, R * 0.98);
	ctx.clip();
	const g = ctx.createRadialGradient(hx - R * 0.45 + face * 30, hy - R * 0.4, R * 0.2, hx, hy, R * 1.15);
	g.addColorStop(0, 'rgba(255,255,255,0)');
	g.addColorStop(0.7, 'rgba(0,0,0,0)');
	g.addColorStop(1, 'rgba(30,20,60,0.22)');
	ctx.fillStyle = g;
	ctx.fillRect(hx - R, hy - R, R * 2, R * 2);
	drawHair(ctx, look, hx, hy, face);
	ctx.restore();
	ellipse(ctx, hx, hy, R, R * 0.98);
	ctx.strokeStyle = INK;
	ctx.lineWidth = 15;
	ctx.stroke();
	if (look.hair === 'bun') {
		ellipse(ctx, hx - face * 40, hy - R - 18, 44, 34);
		inkFill(ctx, look.hairColor, 10);
		ctx.strokeStyle = '#d1ad55';
		ctx.lineWidth = 8;
		ctx.beginPath();
		ctx.moveTo(hx - face * 40 - 50, hy - R - 18);
		ctx.lineTo(hx - face * 40 + 50, hy - R - 18);
		ctx.stroke();
	}

	drawFace(ctx, look, s, hx + face * R * 0.5, hy, frame, seed);
	if (look.hat !== 'none') drawHatTop(ctx, look, hx, hy, face);

	// sweat drop
	const sw = s.sweat ?? 0;
	if (sw > 0) {
		const side = face < 0 ? -1 : 1;
		const slide = ((frame * 0.9) % 40) / 40;
		const x = hx + side * R * 0.78;
		const y = hy - R * 0.45 + slide * 40;
		const r = 20 * sw;
		ctx.beginPath();
		ctx.moveTo(x, y - r * 1.9);
		ctx.quadraticCurveTo(x + r * 1.1, y, x, y + r);
		ctx.quadraticCurveTo(x - r * 1.1, y, x, y - r * 1.9);
		inkFill(ctx, '#8fd3ff', 6);
	}
	// stress lines
	const st = s.stress ?? 0;
	if (st > 0) {
		const side = face < 0 ? 1 : -1;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 8;
		for (let i = 0; i < 3; i++) {
			const a = -2.2 + i * 0.35;
			const jit = Math.sin(frame * 1.3 + i) * 4;
			const r0 = R + 26 + jit;
			ctx.beginPath();
			ctx.moveTo(hx + side * Math.cos(a) * -r0, hy + Math.sin(a) * r0);
			ctx.lineTo(hx + side * Math.cos(a) * -(r0 + 34 * st), hy + Math.sin(a) * (r0 + 34 * st));
			ctx.stroke();
		}
	}
}

function drawHair(ctx: Ctx, look: SLook, hx: number, hy: number, face: number) {
	const R = HEAD_R;
	const c = look.hairColor;
	if (look.hair === 'bald') return;
	ctx.fillStyle = c;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 8;
	if (look.hair === 'mop' || look.hair === 'short' || look.hair === 'bun') {
		const depth = look.hair === 'short' ? 0.42 : look.hair === 'bun' ? 0.5 : 0.62;
		ctx.beginPath();
		ctx.moveTo(hx - R - 10, hy - R * 0.05);
		ctx.lineTo(hx - R - 10, hy - R - 10);
		ctx.lineTo(hx + R + 10, hy - R - 10);
		ctx.lineTo(hx + R + 10, hy - R * 0.05);
		// fringe edge sweeps across the forehead, shifted by face direction
		ctx.quadraticCurveTo(hx + R * 0.6 + face * 50, hy - R * depth + 40, hx + face * 90, hy - R * depth);
		ctx.quadraticCurveTo(hx - R * 0.6 + face * 30, hy - R * depth - 30, hx - R - 10, hy - R * 0.05);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		// strands
		ctx.strokeStyle = shade(c, 0.65);
		ctx.lineWidth = 5;
		for (let i = -4; i <= 4; i++) {
			ctx.beginPath();
			ctx.moveTo(hx + i * 34 + face * 20, hy - R + 6);
			ctx.quadraticCurveTo(hx + i * 38 + face * 30, hy - R * 0.6, hx + i * 30 + face * 40, hy - R * depth + 18);
			ctx.stroke();
		}
	} else if (look.hair === 'curly') {
		for (let i = 0; i < 9; i++) {
			const a = Math.PI * (1.05 + (i / 8) * 0.9);
			ellipse(ctx, hx + Math.cos(a) * R * 0.92, hy + Math.sin(a) * R * 0.92, 46, 40);
			inkFill(ctx, c, 6);
		}
	}
}

function drawBrim(ctx: Ctx, look: SLook, hx: number, hy: number, face: number) {
	const R = HEAD_R;
	const col = look.hat === 'straw' ? '#e2c472' : '#9a8257';
	ellipse(ctx, hx - face * 10, hy - R * 0.62, R * 1.55, R * 0.3, -face * 0.04);
	inkFill(ctx, shade(col, 0.9), 12);
}

function drawHatTop(ctx: Ctx, look: SLook, hx: number, hy: number, face: number) {
	const R = HEAD_R;
	const top = hy - R;
	if (look.hat === 'slouch' || look.hat === 'straw') {
		const col = look.hat === 'straw' ? '#e2c472' : '#9a8257';
		// front part of the brim + crown
		ctx.beginPath();
		ctx.ellipse(hx - face * 10, hy - R * 0.62, R * 1.55, R * 0.3, -face * 0.04, 0, Math.PI);
		inkFill(ctx, shade(col, 0.92), 12);
		ctx.beginPath();
		ctx.moveTo(hx - R * 0.95, hy - R * 0.6);
		ctx.bezierCurveTo(hx - R, top - R * 0.55, hx + R, top - R * 0.55, hx + R * 0.95, hy - R * 0.6);
		ctx.closePath();
		inkFill(ctx, col, 12);
		ctx.fillStyle = look.hat === 'straw' ? '#b5402e' : '#4a3a22';
		ctx.fillRect(hx - R * 0.97, hy - R * 0.86, R * 1.94, R * 0.22);
		ctx.strokeRect(hx - R * 0.97, hy - R * 0.86, R * 1.94, R * 0.22);
		if (look.hat === 'slouch') {
			// pinned-up side + badge (Australian slouch hat)
			ctx.beginPath();
			ctx.moveTo(hx + R * 0.9, hy - R * 0.6);
			ctx.quadraticCurveTo(hx + R * 1.45, hy - R * 0.9, hx + R * 1.2, top - R * 0.45);
			ctx.quadraticCurveTo(hx + R * 1.0, top - R * 0.2, hx + R * 0.8, hy - R * 0.85);
			ctx.closePath();
			inkFill(ctx, shade(col, 0.85), 10);
			ellipse(ctx, hx + R * 1.1, top + R * 0.02, 18, 18);
			inkFill(ctx, '#d1ad55', 5);
		}
	} else if (look.hat === 'peaked') {
		ctx.beginPath();
		ctx.moveTo(hx - R * 0.95, hy - R * 0.55);
		ctx.quadraticCurveTo(hx - R * 1.25, top - R * 0.35, hx, top - R * 0.4);
		ctx.quadraticCurveTo(hx + R * 1.25, top - R * 0.35, hx + R * 0.95, hy - R * 0.55);
		ctx.closePath();
		inkFill(ctx, '#6f6340', 12);
		ctx.fillStyle = '#3a2a1a';
		ctx.fillRect(hx - R * 0.95, hy - R * 0.78, R * 1.9, R * 0.24);
		ctx.strokeRect(hx - R * 0.95, hy - R * 0.78, R * 1.9, R * 0.24);
		ctx.fillStyle = '#b3261e';
		ctx.fillRect(hx - R * 0.95, hy - R * 0.72, R * 1.9, R * 0.08);
		ctx.beginPath();
		ctx.moveTo(hx - R * 0.95 + face * 30, hy - R * 0.55);
		ctx.quadraticCurveTo(hx + face * 60, hy - R * 0.2, hx + R * 0.95 + face * 30, hy - R * 0.55);
		ctx.quadraticCurveTo(hx + face * 30, hy - R * 0.42, hx - R * 0.95 + face * 30, hy - R * 0.55);
		inkFill(ctx, '#1d1a16', 9);
		ellipse(ctx, hx + face * 20, top + R * 0.02, 22, 24);
		inkFill(ctx, '#d1ad55', 6);
	} else if (look.hat === 'helmet') {
		ctx.beginPath();
		ctx.ellipse(hx, hy - R * 0.35, R * 1.12, R * 0.95, 0, Math.PI, 0);
		inkFill(ctx, '#7f8a7a', 12);
		ellipse(ctx, hx, hy - R * 0.35, R * 1.35, R * 0.14);
		inkFill(ctx, '#6d776a', 10);
	}
}

export function drawFace(ctx: Ctx, look: SLook, s: SState, fx: number, hy: number, frame: number, seed: number) {
	const R = HEAD_R;
	const eyeY = hy - R * 0.02;
	const dx = R * 0.32 * (1 - Math.abs(s.face ?? 0) * 0.3);
	const lookX = (s.look ?? s.face ?? 0) * 10;
	let eyes: SEyes = s.eyes ?? 'dot';
	// natural blink every few seconds
	const blinkT = (frame + Math.floor(hash(seed) * 90)) % 110;
	if ((eyes === 'dot' || eyes === 'lidded' || eyes === 'side') && blinkT < 3) eyes = 'closed';

	ctx.strokeStyle = INK;
	ctx.fillStyle = INK;
	ctx.lineCap = 'round';
	for (const side of [-1, 1]) {
		const ex = fx + side * dx;
		switch (eyes) {
			case 'dot':
				ellipse(ctx, ex + lookX, eyeY, 13, 19);
				ctx.fill();
				break;
			case 'side':
				ellipse(ctx, ex + lookX + 6, eyeY, 12, 17);
				ctx.fill();
				break;
			case 'lidded':
				ctx.beginPath();
				ctx.ellipse(ex + lookX, eyeY + 4, 14, 14, 0, 0, Math.PI);
				ctx.fill();
				ctx.lineWidth = 9;
				ctx.beginPath();
				ctx.moveTo(ex - 26, eyeY + 3);
				ctx.lineTo(ex + 26, eyeY + 3);
				ctx.stroke();
				break;
			case 'happy':
				ctx.lineWidth = 10;
				ctx.beginPath();
				ctx.arc(ex, eyeY + 14, 22, Math.PI * 1.12, Math.PI * 1.88);
				ctx.stroke();
				break;
			case 'squeeze':
				ctx.lineWidth = 10;
				ctx.beginPath();
				ctx.moveTo(ex - side * 22, eyeY - 18);
				ctx.lineTo(ex + side * 18, eyeY);
				ctx.lineTo(ex - side * 22, eyeY + 18);
				ctx.stroke();
				break;
			case 'wide':
				ellipse(ctx, ex, eyeY - 4, 36, 38);
				inkFill(ctx, '#ffffff', 9);
				ellipse(ctx, ex + lookX, eyeY - 2, 11, 13);
				ctx.fillStyle = INK;
				ctx.fill();
				break;
			case 'closed':
				ctx.lineWidth = 9;
				ctx.beginPath();
				ctx.moveTo(ex - 20, eyeY + 4);
				ctx.quadraticCurveTo(ex, eyeY + 12, ex + 20, eyeY + 4);
				ctx.stroke();
				break;
		}
	}

	// eyebrows: thick, the main acting tool
	const b = s.brows ?? 0;
	const up = (s.browUp ?? 0) * 26 + (eyes === 'wide' ? 22 : 0);
	ctx.lineWidth = 15;
	ctx.strokeStyle = INK;
	for (const side of [-1, 1]) {
		const bx = fx + side * dx;
		const cock = side > 0 ? (s.browCock ?? 0) * 26 : 0;
		const by = eyeY - 62 - up - cock;
		const inner = by + b * 20;
		const outer = by - b * 12;
		ctx.beginPath();
		ctx.moveTo(bx - side * 34, inner);
		ctx.quadraticCurveTo(bx, Math.min(inner, outer) - 7, bx + side * 34, outer);
		ctx.stroke();
	}

	// facial hair
	const my = hy + R * 0.5;
	if (look.mustache) {
		ctx.beginPath();
		ctx.moveTo(fx - 70, my - 8);
		ctx.quadraticCurveTo(fx - 40, my - 44, fx, my - 30);
		ctx.quadraticCurveTo(fx + 40, my - 44, fx + 70, my - 8);
		ctx.quadraticCurveTo(fx, my - 22, fx - 70, my - 8);
		inkFill(ctx, look.hairColor, 6);
	}

	// mouth (talking cycles through shapes ~ every 3 frames)
	let mouth: SMouth = s.mouth ?? 'flat';
	if (s.talk) {
		const v = hash(Math.floor(frame / 3) * 1.37 + seed * 7.1);
		if (v > 0.66) mouth = mouth === 'grin' || mouth === 'teeth' ? 'teeth' : 'open';
		else if (v > 0.33) mouth = mouth === 'shout' ? 'shout' : 'o';
	}
	ctx.lineWidth = 10;
	ctx.strokeStyle = INK;
	const mx = fx;
	switch (mouth) {
		case 'flat':
			ctx.beginPath();
			ctx.moveTo(mx - 28, my);
			ctx.lineTo(mx + 26, my - 2);
			ctx.stroke();
			break;
		case 'smile':
			ctx.beginPath();
			ctx.arc(mx, my - 30, 42, Math.PI * 0.22, Math.PI * 0.78);
			ctx.stroke();
			break;
		case 'smirk':
			ctx.beginPath();
			ctx.moveTo(mx - 30, my + 4);
			ctx.quadraticCurveTo(mx + 10, my + 8, mx + 36, my - 16);
			ctx.stroke();
			break;
		case 'frown':
			ctx.beginPath();
			ctx.arc(mx, my + 34, 38, Math.PI * 1.22, Math.PI * 1.78);
			ctx.stroke();
			break;
		case 'wavy':
			ctx.beginPath();
			ctx.moveTo(mx - 36, my);
			for (let i = 1; i <= 6; i++) ctx.lineTo(mx - 36 + i * 12, my + (i % 2 ? -9 : 7));
			ctx.stroke();
			break;
		case 'o':
			ellipse(ctx, mx, my + 4, 17, 21);
			inkFill(ctx, '#4a1212', 9);
			break;
		case 'open':
		case 'shout': {
			const big = mouth === 'shout' ? 1.35 : 1;
			ctx.beginPath();
			ctx.moveTo(mx - 44 * big, my - 14);
			ctx.quadraticCurveTo(mx, my - 6, mx + 44 * big, my - 14);
			ctx.quadraticCurveTo(mx + 36 * big, my + 58 * big, mx, my + 60 * big);
			ctx.quadraticCurveTo(mx - 36 * big, my + 58 * big, mx - 44 * big, my - 14);
			ctx.closePath();
			ctx.fillStyle = '#4a1212';
			ctx.fill();
			ctx.save();
			ctx.clip();
			ctx.fillStyle = '#ffffff';
			ctx.fillRect(mx - 60 * big, my - 20, 120 * big, 20);
			ellipse(ctx, mx, my + 56 * big, 26 * big, 18 * big);
			ctx.fillStyle = '#e0626a';
			ctx.fill();
			ctx.restore();
			ctx.lineWidth = 10;
			ctx.stroke();
			break;
		}
		case 'grin':
		case 'teeth': {
			const h = mouth === 'teeth' ? 40 : 30;
			roundRect(ctx, mx - 46, my - 14, 92, h, 14);
			inkFill(ctx, '#ffffff', 9);
			ctx.lineWidth = 4;
			ctx.beginPath();
			for (let i = -2; i <= 2; i++) {
				ctx.moveTo(mx + i * 16, my - 12);
				ctx.lineTo(mx + i * 16, my - 14 + h);
			}
			if (mouth === 'teeth') {
				ctx.moveTo(mx - 44, my - 14 + h / 2);
				ctx.lineTo(mx + 44, my - 14 + h / 2);
			}
			ctx.stroke();
			break;
		}
	}
	if (look.beard) {
		ctx.beginPath();
		ctx.moveTo(mx - 16, my + 46);
		ctx.lineTo(mx, my + 96);
		ctx.lineTo(mx + 16, my + 46);
		ctx.closePath();
		inkFill(ctx, look.hairColor, 5);
	}
	const bl = s.blush ?? 0;
	if (bl > 0) {
		for (const side of [-1, 1]) {
			ellipse(ctx, fx + side * R * 0.55, eyeY + 52, 30, 14);
			ctx.fillStyle = `rgba(255,110,110,${0.35 * bl})`;
			ctx.fill();
		}
	}
}

/** Lewis gun held at the hip: fat cooling barrel, pan magazine on top. */
function drawGun(ctx: Ctx, l: Vec, r: Vec, smoke: number, flash: number, frame: number) {
	ctx.save();
	ctx.translate((l[0] + r[0]) / 2, (l[1] + r[1]) / 2);
	ctx.rotate(-0.1);
	ctx.beginPath();
	ctx.moveTo(-190, -6);
	ctx.lineTo(-70, -26);
	ctx.lineTo(-70, 22);
	ctx.lineTo(-190, 46);
	ctx.closePath();
	inkFill(ctx, '#6e4526', 8);
	roundRect(ctx, -80, -40, 290, 70, 28);
	inkFill(ctx, '#3a3e43', 9);
	ctx.strokeStyle = '#25282c';
	ctx.lineWidth = 5;
	for (let x = -50; x < 200; x += 28) {
		ctx.beginPath();
		ctx.moveTo(x, -34);
		ctx.lineTo(x, 24);
		ctx.stroke();
	}
	roundRect(ctx, 206, -14, 70, 22, 6);
	inkFill(ctx, '#26292d', 7);
	ellipse(ctx, -10, -58, 82, 22);
	inkFill(ctx, '#4b5056', 8);
	ellipse(ctx, -10, -62, 26, 9);
	inkFill(ctx, '#26292d', 5);
	if (flash > 0) {
		ctx.save();
		ctx.translate(290, -4);
		ctx.beginPath();
		for (let i = 0; i < 10; i++) {
			const a = (i / 10) * Math.PI * 2;
			const rr = (i % 2 ? 26 : 70) * flash;
			ctx.lineTo(Math.cos(a) * rr * 1.3, Math.sin(a) * rr);
		}
		ctx.closePath();
		inkFill(ctx, '#ffd23f', 6);
		ctx.restore();
	}
	if (smoke > 0) {
		for (let i = 4; i >= 0; i--) {
			const t = Math.max(0, smoke - i * 0.2);
			if (t <= 0) continue;
			const px = 280 + Math.sin(i * 2.1 + frame * 0.05) * 24 + t * 30;
			const py = -20 - t * 160 - i * 16;
			const rr = 24 + t * 28;
			ellipse(ctx, px, py, rr, rr * 0.85);
			inkFill(ctx, i % 2 ? '#e8e8e8' : '#d0d0d0', 6);
		}
	}
	ctx.restore();
}

function drawPitchfork(ctx: Ctx, hand: Vec) {
	ctx.strokeStyle = INK;
	ctx.lineWidth = 24;
	ctx.beginPath();
	ctx.moveTo(hand[0], hand[1] + 300);
	ctx.lineTo(hand[0], hand[1] - 420);
	ctx.stroke();
	ctx.strokeStyle = '#8a5a2b';
	ctx.lineWidth = 13;
	ctx.stroke();
	ctx.strokeStyle = INK;
	ctx.lineWidth = 10;
	ctx.beginPath();
	ctx.moveTo(hand[0] - 56, hand[1] - 420);
	ctx.lineTo(hand[0] + 56, hand[1] - 420);
	for (const d of [-56, 0, 56]) {
		ctx.moveTo(hand[0] + d, hand[1] - 420);
		ctx.lineTo(hand[0] + d, hand[1] - 530);
	}
	ctx.stroke();
}

function drawPaper(ctx: Ctx, hand: Vec) {
	ctx.save();
	ctx.translate(hand[0] - 20, hand[1] - 150);
	ctx.rotate(0.08);
	roundRect(ctx, -70, 0, 150, 180, 6);
	inkFill(ctx, '#f6efdb', 8);
	ctx.strokeStyle = '#9a9384';
	ctx.lineWidth = 6;
	for (let i = 0; i < 5; i++) {
		ctx.beginPath();
		ctx.moveTo(-48, 34 + i * 28);
		ctx.lineTo(58 - (i % 2) * 34, 34 + i * 28);
		ctx.stroke();
	}
	ctx.restore();
}

/** aluminium school cup gripped on its LEFT side by the hand (hand ball overlaps the cup wall) */
function drawCup(ctx: Ctx, hand: Vec, fill: 'hot' | 'cold' | 'ice', frame: number) {
	const x = hand[0] + 50;
	const y = hand[1] + 10;
	ctx.save();
	// body: slightly tapered
	ctx.beginPath();
	ctx.moveTo(x - 52, y - 70);
	ctx.lineTo(x + 52, y - 70);
	ctx.lineTo(x + 44, y + 62);
	ctx.quadraticCurveTo(x, y + 72, x - 44, y + 62);
	ctx.closePath();
	inkFill(ctx, fill === 'ice' ? '#dfeef6' : '#c9ced4', 8);
	// shine
	ctx.fillStyle = 'rgba(255,255,255,0.55)';
	ctx.fillRect(x + 20, y - 58, 12, 104);
	// rim
	ellipse(ctx, x, y - 70, 52, 13);
	inkFill(ctx, fill === 'hot' ? '#f3e6c8' : fill === 'ice' ? '#ffffff' : '#efe3c2', 7);
	if (fill === 'ice') {
		ctx.fillStyle = '#ffffff';
		for (let i = 0; i < 9; i++) {
			const a = i * 0.7;
			ctx.fillRect(x - 40 + ((i * 23) % 80), y - 50 + ((i * 37) % 100), 7, 7);
			void a;
		}
		ctx.strokeStyle = '#9fd0ea';
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.moveTo(x - 30, y - 76);
		ctx.lineTo(x - 16, y - 88);
		ctx.lineTo(x - 2, y - 76);
		ctx.moveTo(x + 10, y - 76);
		ctx.lineTo(x + 22, y - 90);
		ctx.lineTo(x + 34, y - 76);
		ctx.stroke();
	}
	if (fill === 'hot') {
		ctx.strokeStyle = 'rgba(255,255,255,0.95)';
		ctx.lineWidth = 9;
		for (let k = 0; k < 3; k++) {
			const ph = frame * 0.18 + k * 2.1;
			const bx = x - 26 + k * 26;
			ctx.beginPath();
			for (let j = 0; j <= 8; j++) {
				const yy = y - 90 - j * 16;
				const xx = bx + Math.sin(ph + j * 0.7) * 10;
				if (j === 0) ctx.moveTo(xx, yy);
				else ctx.lineTo(xx, yy);
			}
			ctx.stroke();
		}
		ctx.strokeStyle = INK;
		ctx.lineWidth = 3;
	}
	ctx.restore();
}

function drawClipboard(ctx: Ctx, hand: Vec) {
	ctx.save();
	ctx.translate(hand[0] + 50, hand[1] - 90);
	ctx.rotate(-0.12);
	roundRect(ctx, -60, 0, 120, 160, 8);
	inkFill(ctx, '#a8784a', 8);
	roundRect(ctx, -48, 14, 96, 136, 4);
	inkFill(ctx, '#ffffff', 6);
	roundRect(ctx, -22, -8, 44, 20, 6);
	inkFill(ctx, '#8d949c', 6);
	ctx.strokeStyle = '#9a9384';
	ctx.lineWidth = 6;
	for (let i = 0; i < 4; i++) {
		ctx.beginPath();
		ctx.moveTo(-36, 40 + i * 26);
		ctx.lineTo(36 - (i % 2) * 20, 40 + i * 26);
		ctx.stroke();
	}
	ctx.restore();
}

/** animated hand targets for the acting modes (canvas coords) */
function actPose(act: NonNullable<SState['act']>, frame: number, seed: number): {l: Vec; r: Vec} {
	const a = frame * 0.16 + seed;
	const n = (k: number) => noise1(frame / 18 + k, seed);
	switch (act) {
		case 'explain': {
			// open-hand talking gestures, alternating hands, at chest height
			const beat = Math.sin(a * 0.9);
			return {l: [230 - 30 * Math.max(0, -beat) + n(1) * 20, 820 - 90 * Math.max(0, -beat) + n(2) * 20], r: [540 + 40 * Math.max(0, beat) + n(3) * 20, 820 - 130 * Math.max(0, beat) + n(4) * 20]};
		}
		case 'ask':
			return {l: [200 + n(1) * 10, 980], r: [600 + Math.sin(a) * 20, 330 + Math.sin(a * 2) * 25]};
		case 'excited':
			return {l: [160 + Math.sin(a * 1.4) * 30, 330 + Math.abs(Math.sin(a * 1.4)) * 70], r: [608 - Math.sin(a * 1.4) * 30, 330 + Math.abs(Math.cos(a * 1.4)) * 70]};
		case 'laugh':
			// one hand holds the belly, the other slaps the air / points
			return {l: [320 + n(1) * 12, 900 + Math.abs(Math.sin(a * 1.6)) * 30], r: [620 + Math.sin(a * 1.6) * 30, 700 - Math.abs(Math.sin(a * 1.6)) * 60]};
		case 'think':
			return {l: [340, 830], r: [430 + Math.sin(a * 1.5) * 8, 560 + Math.abs(Math.sin(a * 1.5)) * 14]};
		case 'worried':
			return {l: [330 + n(1) * 10, 560 + n(2) * 10], r: [440 + n(3) * 10, 560 + n(4) * 10]};
		case 'stir':
			// right hand turns the spoon in circles, left hand steadies the bowl
			return {l: [300 + n(1) * 6, 900], r: [440 + Math.cos(a * 1.8) * 34, 880 + Math.sin(a * 1.8) * 12]};
		case 'write':
			// left hand holds the clipboard, right hand writes in little strokes
			return {l: [300, 760], r: [420 + ((frame % 24) / 24) * 60, 700 + Math.floor((frame % 72) / 24) * 22 + Math.sin(frame * 1.3) * 5]};
		case 'clap': {
			const c = Math.abs(Math.sin(a * 2.2));
			return {l: [384 - 30 - c * 70, 700], r: [384 + 30 + c * 70, 700]};
		}
		case 'proud':
		default:
			return {l: [250, 900], r: [518, 900]};
	}
}
