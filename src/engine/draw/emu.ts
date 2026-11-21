/**
 * Cartoon emu on a 640 x 1280 canvas, facing screen-left. Feet at the bottom.
 * Mirror the sprite (flip) to face right.
 */
import {Ctx, INK, Vec, ellipse, hash, ik, inkFill, isBlinking, lerp, lerpV, limb, noise1, shade} from './util';

export const EMU_W = 640;
export const EMU_H = 1280;

export interface EmuState {
	/** running cycle phase (radians); undefined = standing */
	run?: number;
	/** 0 = head up, 1 = head down pecking at the ground */
	peck?: number;
	eye?: 'dot' | 'smug' | 'wide' | 'angry';
	/** chewing (beak opens and closes) */
	chew?: boolean;
	hat?: 'none' | 'peaked';
	/** body colour variation */
	tint?: number;
}

const GROUND = 1262;

export function drawEmu(ctx: Ctx, s: EmuState, frame: number, seed = 1) {
	ctx.clearRect(0, 0, EMU_W, EMU_H);
	const running = s.run !== undefined;
	const ph = s.run ?? 0;
	const bob = running ? -Math.abs(Math.sin(ph)) * 34 : Math.sin(frame / 18 + seed) * 4;
	const lean = running ? 0.16 : 0;
	const tint = s.tint ?? 0.85 + hash(seed) * 0.25;
	const bodyC = shade('#6e5a47', tint);
	const neckC = shade('#8c98ab', tint * 1.02);
	const bx = 380;
	const by = 760 + bob;

	// ---------- legs ----------
	const hips: Vec[] = [
		[bx - 10, by + 120],
		[bx + 40, by + 110],
	];
	hips.forEach((hip, i) => {
		let foot: Vec = [hip[0] - 40 + i * 20, GROUND - 14];
		if (running) {
			const p = ph + i * Math.PI;
			foot = [hip[0] - 30 + Math.sin(p) * 150, GROUND - 14 - Math.max(0, Math.cos(p)) * 110];
		}
		// emu "knees" (really ankles) bend backwards
		const {joint} = ik(hip, foot, 200, 220, 1);
		limb(ctx, [hip, joint, foot], 22, '#7b7468', 7);
		// three toes forward
		ctx.strokeStyle = INK;
		ctx.lineWidth = 11;
		ctx.lineCap = 'round';
		for (const a of [-0.2, 0.15, 0.5]) {
			ctx.beginPath();
			ctx.moveTo(foot[0], foot[1]);
			ctx.lineTo(foot[0] - Math.cos(a) * 56, foot[1] + Math.sin(a) * 18);
			ctx.stroke();
		}
	});

	// ---------- neck + head ----------
	const peck = s.peck ?? 0;
	const base: Vec = [bx - 120, by - 20];
	const upHead: Vec = running ? [bx - 270, by - 380] : [bx - 190, by - 440];
	const downHead: Vec = [bx - 250, GROUND - 110];
	const head = lerpV(upHead, downHead, peck);
	head[1] += Math.sin(frame / 9 + seed) * (running ? 8 : 3);
	const ctrl: Vec = [lerp(base[0] + 30, base[0] - 140, peck), lerp(base[1] - 160, base[1] - 30, peck)];
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.moveTo(base[0], base[1]);
	ctx.quadraticCurveTo(ctrl[0], ctrl[1], head[0], head[1]);
	ctx.strokeStyle = INK;
	ctx.lineWidth = 70;
	ctx.stroke();
	ctx.strokeStyle = neckC;
	ctx.lineWidth = 52;
	ctx.stroke();

	// ---------- body: a shaggy feather mop ----------
	ctx.save();
	ctx.translate(bx, by);
	ctx.rotate(-0.1 + lean);
	ctx.beginPath();
	const N = 46;
	for (let i = 0; i <= N; i++) {
		const a = (i / N) * Math.PI * 2;
		const shag = 1 + (i % 2 ? 0.08 : -0.02) + noise1(i * 0.7, seed) * 0.05 + (Math.sin(a) > 0.3 ? 0.06 * (i % 2) : 0);
		const x = Math.cos(a) * 225 * shag;
		const y = Math.sin(a) * 160 * shag + (Math.sin(a) > 0 ? 20 : 0);
		if (i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.closePath();
	inkFill(ctx, bodyC, 10);
	ctx.strokeStyle = shade(bodyC, 0.7);
	ctx.lineWidth = 7;
	for (let i = 0; i < 9; i++) {
		const x = -150 + i * 38 + noise1(i, seed) * 10;
		ctx.beginPath();
		ctx.moveTo(x, -60 + (i % 3) * 30);
		ctx.quadraticCurveTo(x + 24, 10 + (i % 2) * 20, x + 6, 90 + (i % 3) * 14);
		ctx.stroke();
	}
	ctx.restore();

	const hr = 76;
	ctx.save();
	ctx.translate(head[0], head[1]);
	ctx.rotate(lerp(0, -0.9, peck));
	// beak
	const chewOpen = s.chew ? Math.max(0, Math.sin(frame * 0.9 + seed)) * 14 : 0;
	ctx.beginPath();
	ctx.moveTo(-hr + 14, -14);
	ctx.quadraticCurveTo(-hr - 50, -10, -hr - 72, 6);
	ctx.lineTo(-hr + 10, 14);
	ctx.closePath();
	inkFill(ctx, '#4a4744', 8);
	ctx.beginPath();
	ctx.moveTo(-hr + 10, 18);
	ctx.lineTo(-hr - 62, 14 + chewOpen);
	ctx.quadraticCurveTo(-hr - 20, 34 + chewOpen, -hr + 14, 30);
	ctx.closePath();
	inkFill(ctx, '#3a3734', 8);
	// head
	ellipse(ctx, 0, 0, hr, hr * 0.92);
	inkFill(ctx, neckC, 10);
	// tuft
	ctx.strokeStyle = INK;
	ctx.lineWidth = 7;
	for (let i = 0; i < 4; i++) {
		ctx.beginPath();
		ctx.moveTo(-10 + i * 14, -hr * 0.85);
		ctx.quadraticCurveTo(i * 14, -hr - 30, 12 + i * 14, -hr - 18);
		ctx.stroke();
	}
	// eye
	const eye = isBlinking(frame, seed + 50) && s.eye !== 'wide' ? 'blink' : s.eye ?? 'dot';
	const ex = -14;
	const ey = -8;
	if (eye === 'wide') {
		ellipse(ctx, ex, ey, 26, 30);
		inkFill(ctx, '#fff', 6);
		ellipse(ctx, ex - 6, ey, 9, 11);
		ctx.fillStyle = INK;
		ctx.fill();
	} else if (eye === 'smug') {
		ctx.fillStyle = INK;
		ctx.beginPath();
		ctx.ellipse(ex, ey + 2, 13, 12, 0, 0, Math.PI);
		ctx.fill();
		ctx.lineWidth = 7;
		ctx.beginPath();
		ctx.moveTo(ex - 20, ey + 2);
		ctx.lineTo(ex + 20, ey + 2);
		ctx.stroke();
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(ex - 26, ey - 34);
		ctx.lineTo(ex + 22, ey - 28);
		ctx.stroke();
	} else if (eye === 'angry') {
		ellipse(ctx, ex, ey + 4, 12, 14);
		ctx.fillStyle = INK;
		ctx.fill();
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(ex - 26, ey - 30);
		ctx.lineTo(ex + 22, ey - 16);
		ctx.stroke();
	} else if (eye === 'blink') {
		ctx.lineWidth = 7;
		ctx.beginPath();
		ctx.moveTo(ex - 14, ey + 4);
		ctx.lineTo(ex + 14, ey + 4);
		ctx.stroke();
	} else {
		ellipse(ctx, ex, ey, 15, 18);
		ctx.fillStyle = INK;
		ctx.fill();
	}
	if (s.hat === 'peaked') {
		ctx.save();
		ctx.translate(6, -hr + 6);
		ctx.rotate(-0.15);
		ctx.beginPath();
		ctx.moveTo(-70, 20);
		ctx.quadraticCurveTo(-90, -40, 0, -44);
		ctx.quadraticCurveTo(90, -40, 70, 20);
		ctx.closePath();
		inkFill(ctx, '#7d6e43', 7);
		ctx.fillStyle = '#3d2b1a';
		ctx.fillRect(-70, 4, 140, 20);
		ctx.strokeRect(-70, 4, 140, 20);
		ctx.beginPath();
		ctx.moveTo(-70, 22);
		ctx.quadraticCurveTo(-110, 40, -130, 30);
		ctx.quadraticCurveTo(-100, 14, -70, 14);
		inkFill(ctx, '#1d1a16', 6);
		ellipse(ctx, 0, -14, 12, 12);
		inkFill(ctx, '#d4af37', 4);
		ctx.restore();
	}
	ctx.restore();
}
