/**
 * "How Does a Toilet Actually Flush?" - 2 min ink explainer.
 * One world (a tiled bathroom). The toilet is built to real proportions with curved parts: oval lathe bowl,
 * the hidden S-shaped trapway, tank with flapper + ball chain + fill valve + float cup + refill tube + overflow.
 * "x-ray" (ghost) shows the inside instead of cutting things open; the named part flashes lime when it is said.
 * Rules from the user: nothing passes through anything, nothing floats without a reason, accurate shapes.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {Arrow, HatchCatcher, IBox, ICyl, ILathe, InkLights, IRBox, ISphere, ITorus, ITube, Ink, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Label} from '../../engine/low/Kit';
import {tex} from '../../engine/real/tex';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/toilet/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const TOILET_FRAMES = Math.ceil(timings.duration * 30) + 30;
const sec = (at: string) => tl.seconds(at);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

// ---------------- colours ----------------
const LIME = '#c8f03c';
const WATER = '#7cc8ee';
const PORC = '#f7f5ef';
const CHROME = '#c9ced4';
const mixC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** flash envelope: quick on, hold, fade off */
const fl = (t: number, at: number, dur = 1.2) => {
	const x = (t - at) / dur;
	if (x < 0 || x > 1) return 0;
	return Math.min(1, x / 0.12, (1 - x) / 0.3);
};
const flash = (base: string, t: number, ats: number[]) => mixC(base, LIME, Math.max(0, ...ats.map((a) => fl(t, a))));

// ---------------- toilet geometry (metres, floor y=0, back wall z=-0.36) ----------------
const BOWL_Z = 0.14;
const OVAL = 1.3;
const OUT: [number, number][] = [[0.13, 0], [0.128, 0.02], [0.108, 0.07], [0.105, 0.13], [0.13, 0.2], [0.17, 0.28], [0.195, 0.345], [0.205, 0.385], [0.203, 0.405], [0.19, 0.414], [0.172, 0.408]];
const IN: [number, number][] = [[0.165, 0.392], [0.155, 0.35], [0.135, 0.3], [0.105, 0.255], [0.075, 0.215], [0.045, 0.18], [0.0, 0.162]];
const innerR = (y: number) => {
	for (let i = 0; i < IN.length - 1; i++) {
		const [r0, y0] = IN[i];
		const [r1, y1] = IN[i + 1];
		if (y <= y0 && y >= y1) return lerp(r1, r0, (y - y1) / (y0 - y1));
	}
	return y > IN[0][1] ? IN[0][0] : 0;
};
const REST = 0.272; // bowl water level = the crest of the trapway
const TRAP = new THREE.CatmullRomCurve3(
	([[0, 0.168, 0.11], [0, 0.125, 0.035], [0, 0.17, -0.035], [0, 0.25, -0.075], [0, 0.3, -0.12], [0, 0.265, -0.165], [0, 0.16, -0.18], [0, 0.04, -0.165], [0, -0.12, -0.15]] as V3[]).map((q) => new THREE.Vector3(...q)),
);
const TS = Array.from({length: 401}, (_, i) => TRAP.getPoint(i / 400));
const U_DIP = TS.reduce((b, p, i) => (i < 200 && p.y < TS[b].y ? i : b), 0) / 400;
const U_CREST = TS.reduce((b, p, i) => (p.y > TS[b].y ? i : b), 0) / 400;
const uAt = (y: number) => {
	for (let i = Math.round(U_DIP * 400); i <= 400; i++) if (TS[i].y >= y) return i / 400;
	return U_CREST;
};
const U_REST = uAt(REST - 0.004);
const U_LOW = uAt(0.15);
const sub = (a: number, b: number, n = 28): V3[] => Array.from({length: n + 1}, (_, i) => TRAP.getPoint(a + ((b - a) * i) / n).toArray() as V3);
const trapPt = (u: number) => TRAP.getPoint(Math.min(1, Math.max(0, u))).toArray() as V3;
// tank
const TANK_Z = -0.255;
const TANK_BOT = 0.445;
const TANK_FULL = 0.7;
const TANK_EMPTY = 0.458;
const OVER_TOP = 0.725;
const HUB: V3 = [-0.17, 0.752, -0.15];
const HINGE: V3 = [-0.04, 0.453, TANK_Z];
// jet + rim channel
const JET_PATH: V3[] = [[0, 0.39, 0.372], [0, 0.31, 0.35], [0, 0.23, 0.295], [0, 0.18, 0.213]];

// ---------------- state of the whole world at time t (one flush explained slowly) ----------------
interface St {
	press: number;
	flap: number;
	tankL: number;
	valve: number;
	bowlL: number;
	trapU: number; // water in the trapway from 0 to trapU
	siphon: number; // 0..1 flow strength
	rim: number; // rim streams
	jet: number;
	lid: number; // 0 = on the tank, 1 = leaning on the wall
	refill: number; // refill tube flowing
	over: number; // overflow flowing
	gurgle: number;
	paper: number; // paper bits in the bowl (1 = there, 0 = gone)
}
const state = (t: number): St => {
	const T1 = sec('t1@1');
	// --- the hook flush (lid on) ---
	const hookFlap = k01(t, T1 + 0.1, T1 + 0.3) * (1 - k01(t, T1 + 2.6, T1 + 2.9));
	const hookBowlUp = ease(k01(t, T1 + 0.3, T1 + 1.0));
	const hookSiph = k01(t, T1 + 0.9, T1 + 1.1) * (1 - k01(t, T1 + 2.7, T1 + 3.0));
	const hookDown = ease(k01(t, T1 + 1.0, T1 + 2.7));
	const hookRefill = ease(k01(t, T1 + 3.0, sec('t3') - 0.3));
	let bowlL = REST;
	let trapU = U_REST;
	let siphon = 0;
	let rim = 0;
	let gurgle = 0;
	let tankL = TANK_FULL;
	let flap = 0;
	let valve = 0;
	let refill = 0;
	let over = 0;
	let jet = 0;
	if (t < sec('t3')) {
		bowlL = t < T1 + 1.0 ? lerp(REST, 0.315, hookBowlUp) : t < T1 + 3 ? lerp(0.315, 0.166, hookDown) : lerp(0.166, REST, hookRefill);
		trapU = t < T1 + 0.9 ? U_REST : t < T1 + 2.8 ? 1 : lerp(U_LOW, U_REST, hookRefill);
		siphon = hookSiph;
		rim = k01(t, T1 + 0.2, T1 + 0.4) * (1 - k01(t, T1 + 2.4, T1 + 2.8));
		jet = rim;
		gurgle = k01(t, T1 + 2.6, T1 + 2.8) * (1 - k01(t, T1 + 3.4, T1 + 3.8));
		tankL = t < T1 + 3 ? lerp(TANK_FULL, TANK_EMPTY, ease(k01(t, T1 + 0.2, T1 + 2.6))) : lerp(TANK_EMPTY, TANK_FULL, hookRefill);
		flap = hookFlap;
		valve = t > T1 + 2.8 && t < sec('t3') - 0.4 ? 1 : 0;
	} else {
		// --- the slow explained flush ---
		const open = sec('t5@2');
		const drain0 = sec('t6@5');
		flap = ease(k01(t, open, open + 0.6)) * (1 - ease(k01(t, sec('t19@5'), sec('t19@5') + 0.5)));
		tankL = lerp(TANK_FULL, TANK_EMPTY, ease(k01(t, drain0, drain0 + 2.6)));
		const fill0 = sec('t21@6');
		const fill1 = sec('t25@13');
		if (t > fill0) tankL = lerp(TANK_EMPTY, TANK_FULL, ease(k01(t, fill0, fill1)));
		valve = t > fill0 && t < fill1 ? 1 : 0;
		// the "what if the valve fails" demo
		if (t > sec('t26@7') && t < sec('t27')) {
			tankL = lerp(TANK_FULL, OVER_TOP + 0.004, ease(k01(t, sec('t26@7'), sec('t26@11'))));
			valve = 1;
			over = k01(t, sec('t26@11'), sec('t26@12'));
		}
		rim = t > drain0 && t < sec('t9') ? k01(t, drain0, drain0 + 0.3) : 0;
		jet = rim;
		refill = t > sec('t22') && t < fill1 ? 1 : 0;
		// bowl + trapway
		if (t < sec('t9')) {
			bowlL = lerp(REST, 0.3, ease(k01(t, drain0 + 0.2, sec('t8$'))));
			trapU = U_REST;
		} else if (t < sec('t13')) {
			bowlL = REST;
			trapU = U_REST;
		} else if (t < sec('t16')) {
			// a bucket: bowl rises, bend fills, siphon empties the bowl
			bowlL = t < sec('t15') ? lerp(REST, 0.33, ease(k01(t, sec('t13@2'), sec('t13@6')))) : lerp(0.33, 0.166, ease(k01(t, sec('t15'), sec('t15$'))));
			trapU = t < sec('t14') ? lerp(U_REST, 1, ease(k01(t, sec('t13@6'), sec('t13$')))) : 1;
			siphon = t > sec('t14@4') ? 1 : k01(t, sec('t13@8'), sec('t14@4')) * 0.5;
		} else if (t < sec('t18')) {
			// the gurgle: air breaks the siphon (shown again at the end of a flush)
			const g0 = sec('t17@2');
			bowlL = lerp(0.2, 0.166, ease(k01(t, sec('t17'), g0)));
			trapU = t < g0 ? 1 : lerp(1, U_LOW, ease(k01(t, g0, g0 + 1.4)));
			siphon = t < sec('t17') ? 0 : 1 - k01(t, g0, g0 + 1.2);
			gurgle = k01(t, g0 - 0.2, g0 + 0.2) * (1 - k01(t, g0 + 2.2, g0 + 2.8));
		} else if (t < sec('t22@3')) {
			// a whole bucket, no tank
			const b0 = sec('t18@4');
			const s0 = sec('t18@11');
			bowlL = t < s0 ? lerp(0.166, 0.33, ease(k01(t, b0, s0))) : lerp(0.33, 0.166, ease(k01(t, s0, s0 + 2.4)));
			trapU = t < b0 ? U_LOW : t < s0 ? lerp(U_LOW, 1, ease(k01(t, b0 + 0.6, s0))) : t < s0 + 2.4 ? 1 : lerp(1, U_LOW, ease(k01(t, s0 + 2.4, s0 + 3.2)));
			siphon = t > s0 && t < s0 + 2.6 ? Math.min(1, (t - s0) / 0.3) : 0;
			gurgle = k01(t, s0 + 2.2, s0 + 2.5) * (1 - k01(t, s0 + 3.4, s0 + 3.9));
			if (t > sec('t19')) {
				bowlL = 0.166;
				trapU = U_LOW;
				siphon = 0;
				gurgle = 0;
			}
		} else {
			// refill tube tops the bowl back up to the crest
			const k = ease(k01(t, sec('t22@3'), sec('t22$')));
			bowlL = lerp(0.166, REST, k);
			trapU = lerp(U_LOW, U_REST, k);
		}
	}
	const press = Math.max(
		ease(k01(t, T1 - 0.15, T1 + 0.1)) * (1 - ease(k01(t, T1 + 0.7, T1 + 1.0))),
		ease(k01(t, sec('t5@1') - 0.2, sec('t5@2'))) * (1 - ease(k01(t, sec('t6@4'), sec('t6@6')))),
	);
	const lid = t < sec('t27') ? ease(k01(t, sec('t3@1'), sec('t3@1') + 1.3)) : 0;
	const paper = 1 - k01(t, T1 + 1.2, T1 + 2.4);
	return {press, flap, tankL, valve, bowlL, trapU, siphon, rim, jet, lid, refill, over, gurgle, paper};
};

// ---------------- room ----------------
const tileTex = (key: string, col: string, grout: string, n: number) =>
	tex(`toilet-tile-${key}`, 512, 512, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 300; i++) {
			c.fillStyle = `rgba(0,0,0,${0.008 + hash(i * 3.1) * 0.016})`;
			c.beginPath();
			c.ellipse(hash(i) * W, hash(i * 7.7) * H, 6 + hash(i * 2) * 20, 4 + hash(i * 5) * 10, hash(i * 9) * 3, 0, Math.PI * 2);
			c.fill();
		}
		c.strokeStyle = grout;
		c.lineWidth = 5;
		for (let i = 0; i <= n; i++) {
			const v = (i / n) * W;
			c.beginPath();
			c.moveTo(v, 0);
			c.lineTo(v, H);
			c.stroke();
			c.beginPath();
			c.moveTo(0, v);
			c.lineTo(W, v);
			c.stroke();
		}
	});
const Room: React.FC<{floorGhost?: number}> = ({floorGhost = 0}) => {
	const wall = tileTex('wall', '#d9efe9', '#9fbfb8', 4);
	wall.repeat.set(4, 2.2);
	const floor = tileTex('floor', '#e6dccb', '#a99a84', 2);
	floor.repeat.set(5, 4);
	return (
		<group>
			{floorGhost < 0.5 ? (
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} p={[0.05, 0, 0.6]} size={[2.4, 2.0]} c="#ffffff" map={floor} />
			) : (
				<IBox p={[0.05, -0.06, 0.6]} s={[2.4, 0.12, 2.0]} c="#e6dccb" opacity={0.28} edges />
			)}
			{floorGhost < 0.5 && <IRBox p={[0.05, -0.065, 0.6]} s={[2.4, 0.12, 2.0]} rad={0.01} c="#cbbfa9" />}
			<HatchCatcher p={[0.05, 0.9, -0.36]} size={[2.4, 1.8]} c="#ffffff" map={wall} />
			<HatchCatcher p={[-1.15, 0.9, 0.6]} r={[0, Math.PI / 2, 0]} size={[2.0, 1.8]} c="#ffffff" map={wall} />
			{/* skirting */}
			<IRBox p={[0.05, 0.04, -0.35]} s={[2.4, 0.08, 0.02]} rad={0.005} c="#bfd8d1" />
			{/* toilet roll holder: bracket + bar + roll, fixed to the wall */}
			<group position={[0.46, 0.62, -0.36]}>
				<IRBox p={[0, 0, 0.01]} s={[0.04, 0.06, 0.02]} rad={0.008} c={CHROME} />
				<ITube pts={[[0, 0, 0.02], [0, 0, 0.07], [0.04, 0, 0.09], [0.13, 0, 0.09]]} rad={0.006} c={CHROME} ol={0.3} />
				<ICyl p={[0.08, -0.0, 0.09]} r={[0, 0, Math.PI / 2]} rt={0.055} h={0.1} c="#ffffff" />
				<IRBox p={[0.09, -0.09, 0.14]} s={[0.1, 0.12, 0.004]} rad={0.001} c="#ffffff" edges={false} />
			</group>
			{/* plunger leaning on the left wall: cup on the floor, handle touching the wall */}
			<group position={[-1.0, 0, 0.55]} rotation={[0, 0, 0.17]}>
				<ILathe pts={[[0.0, 0.07], [0.04, 0.07], [0.07, 0.04], [0.075, 0.0], [0.07, 0.0]]} c="#d8483a" />
				<ICyl p={[0, 0.37, 0]} rt={0.012} h={0.6} c="#c89a5a" />
			</group>
			{/* framed patent drawing */}
			<PatentFrame />
		</group>
	);
};
const PatentFrame: React.FC = () => {
	const paper = tex('cumming-patent', 512, 640, (c, W, H) => {
		c.fillStyle = '#f1e4c4';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 200; i++) {
			c.fillStyle = `rgba(120,90,40,${0.03 + hash(i * 2.3) * 0.05})`;
			c.beginPath();
			c.arc(hash(i) * W, hash(i * 3.3) * H, 4 + hash(i * 4) * 18, 0, Math.PI * 2);
			c.fill();
		}
		c.strokeStyle = '#3a2a1a';
		c.fillStyle = '#3a2a1a';
		c.lineWidth = 3;
		c.font = 'italic 34px serif';
		c.textAlign = 'center';
		c.fillText('Water-Closet', W / 2, 70);
		c.font = '22px serif';
		c.fillText('with the S-shaped bend', W / 2, 104);
		// the S-trap drawing: bowl, then down, under, up and over
		c.lineWidth = 16;
		c.strokeStyle = '#5a7fa0';
		c.beginPath();
		c.moveTo(150, 170);
		c.bezierCurveTo(150, 380, 330, 380, 330, 300);
		c.bezierCurveTo(330, 210, 420, 210, 420, 300);
		c.lineTo(420, 470);
		c.stroke();
		c.lineWidth = 3;
		c.strokeStyle = '#3a2a1a';
		c.beginPath();
		c.moveTo(130, 170);
		c.bezierCurveTo(130, 400, 350, 400, 350, 300);
		c.moveTo(170, 170);
		c.bezierCurveTo(170, 360, 310, 360, 310, 300);
		c.stroke();
		c.font = 'italic 30px serif';
		c.fillText('A. Cumming', W / 2, 560);
		c.font = '26px serif';
		c.fillText('London, 1775', W / 2, 600);
	});
	return (
		<group position={[-0.62, 1.08, -0.35]}>
			<IRBox s={[0.36, 0.44, 0.025]} rad={0.008} c="#6b4423" />
			<mesh position={[0, 0, 0.0135]}>
				<planeGeometry args={[0.3, 0.38]} />
				<meshLambertMaterial map={paper} />
			</mesh>
		</group>
	);
};

// ---------------- the toilet ----------------
const BowlWater: React.FC<{level: number; c?: string}> = ({level, c = WATER}) => {
	if (level < 0.164) return null;
	const pts: [number, number][] = [[0, 0.162]];
	for (let i = IN.length - 2; i >= 0; i--) if (IN[i][1] < level) pts.push(IN[i]);
	pts.push([innerR(level), level], [0, level]);
	return <ILathe pts={pts.map(([r, y]) => [Math.max(0.0005, r - 0.002), y] as [number, number])} p={[0, 0, BOWL_Z]} sc={[1, 1, OVAL]} c={c} ol={0.2} edge={89} />;
};
interface ToiletProps {
	t: number;
	s: St;
	bowlX: number; // x-ray of the porcelain bowl + base
	tankX: number;
	hi?: {handle?: number[]; chain?: number[]; flap?: number[]; trap?: number[]; float?: number[]; valve?: number[]; refill?: number[]; over?: number[]; seal?: number[]; rim?: number[]; jet?: number[]};
}
const Toilet: React.FC<ToiletProps> = ({t, s, bowlX, tankX, hi = {}}) => {
	const f = t * 30;
	const H = (base: string, k?: number[]) => (k ? flash(base, t, k) : base);
	const a = s.press * 0.5;
	const armTip: V3 = [HUB[0] + 0.2 * Math.cos(a), HUB[1] + 0.2 * Math.sin(a), TANK_Z];
	const fa = s.flap * 1.15;
	const attach: V3 = [HINGE[0] + 0.075 * Math.cos(fa), HINGE[1] + 0.075 * Math.sin(fa) + 0.006, TANK_Z];
	// ball chain with sag (fixed length)
	const CHAIN = 0.31;
	const d = Math.hypot(armTip[0] - attach[0], armTip[1] - attach[1]);
	const sag = Math.sqrt(Math.max(0, CHAIN * CHAIN - d * d)) * 0.5;
	const chain: V3[] = Array.from({length: 26}, (_, i) => {
		const u = i / 25;
		return [lerp(armTip[0], attach[0], u) + Math.sin(u * Math.PI) * sag * 0.6, lerp(armTip[1], attach[1], u), TANK_Z + Math.sin(u * Math.PI) * sag * 0.3];
	});
	const floatY = Math.min(0.672, Math.max(0.49, s.tankL - 0.018));
	const tankWaterH = s.tankL - TANK_BOT;
	const trapC = H(WATER, hi.seal ? [...(hi.seal ?? [])] : undefined);
	return (
		<group>
			{/* ---- porcelain ---- */}
			<ILathe pts={[...OUT, ...IN]} p={[0, 0, BOWL_Z]} sc={[1, 1, OVAL]} c={PORC} paint={false} edge={75} ghost={bowlX} />
			<IRBox p={[0, 0.15, -0.15]} s={[0.24, 0.3, 0.22]} rad={0.05} c={PORC} paint={false} ghost={bowlX} />
			<IRBox p={[0, 0.1, -0.01]} s={[0.2, 0.2, 0.1]} rad={0.04} c={PORC} paint={false} ghost={bowlX} />
			<IRBox p={[0, 0.36, -0.2425]} s={[0.3, 0.12, 0.225]} rad={0.03} c={PORC} paint={false} ghost={bowlX} />
			{/* seat ring resting on the rim */}
			<group position={[0, 0.425, BOWL_Z - 0.005]} scale={[1, 0.5, OVAL]}>
				<ITorus r={[Math.PI / 2, 0, 0]} R={0.168} t={0.024} c="#ffffff" paint={false} ol={0.3} ghost={bowlX * 0.7} />
			</group>
			{/* drain hole at the bottom of the bowl */}
			{bowlX < 0.5 && <ICyl p={[0, 0.163, 0.112]} sc={[1, 1, 0.8]} rt={0.026} h={0.002} c="#3a4a58" ol={0} edges={false} />}
			{/* ---- trapway (always inside the porcelain) ---- */}
			<ITube pts={sub(0, 1, 60)} rad={0.03} c={H('#ffffff', hi.trap)} ghost={hi.trap && Math.max(0, ...hi.trap.map((x) => fl(t, x))) > 0 ? 0.55 : 0.85} />
			{hi.trap && Math.max(0, ...hi.trap.map((x) => fl(t, x))) > 0 && <ITube pts={sub(0, 1, 60)} rad={0.031} c={LIME} opacity={0.55 * Math.max(0, ...hi.trap.map((x) => fl(t, x)))} />}
			{s.trapU > 0.01 && <ITube pts={sub(0, s.trapU, 40)} rad={0.0235} c={trapC} ol={0} />}
			{/* water flowing through the bend (white flow marks) */}
			{s.siphon > 0.05 &&
				Array.from({length: 7}, (_, i) => {
					const u = (((f * 0.03 + i / 7) % 1) + 1) % 1;
					return <ISphere key={i} p={trapPt(u)} rad={0.009 * s.siphon} c="#ffffff" ol={0} />;
				})}
			{/* air bubbles = the gurgle */}
			{s.gurgle > 0.05 &&
				Array.from({length: 6}, (_, i) => {
					const u = 1 - ((((f * 0.025 + i / 6) % 1) + 1) % 1) * (1 - U_DIP);
					return <ITorus key={i} p={trapPt(u)} R={0.012 * s.gurgle} t={0.003} c="#ffffff" ol={0} />;
				})}
			{/* "a little water just spills over" trickle down the far side */}
			<BowlWater level={s.bowlL} />
			{/* rim channel + streams down the bowl, jet at the bottom */}
			<group scale={[1, 1, OVAL]} position={[0, 0.392, BOWL_Z]}>
				<ITorus r={[Math.PI / 2, 0, 0]} R={0.184} t={0.011} c={H(s.rim > 0 ? WATER : '#ffffff', hi.rim)} ghost={s.rim > 0 || hi.rim ? 0 : 0.9} ol={0} />
			</group>
			{s.rim > 0.05 &&
				Array.from({length: 18}, (_, i) => {
					const ph = (i / 18) * Math.PI * 2;
					const len = Math.min(1, s.rim * 1.2);
					const pts: V3[] = Array.from({length: 6}, (_, k) => {
						const y = 0.385 - (k / 5) * (0.385 - Math.max(s.bowlL + 0.004, 0.25)) * len;
						const r = innerR(y) - 0.006;
						return [Math.sin(ph) * r, y, BOWL_Z + Math.cos(ph) * r * OVAL];
					});
					return <ITube key={i} pts={pts} rad={0.0045} c={WATER} ol={0} />;
				})}
			{(bowlX > 0.3 || hi.jet) && <ITube pts={JET_PATH} rad={0.0085} c={H(s.jet > 0 ? WATER : '#ffffff', hi.jet)} ghost={s.jet > 0 || hi.jet ? 0 : 0.85} ol={0} />}
			{s.jet > 0.05 && <Arrow a={[0, 0.19, 0.2]} b={[0, 0.17, 0.11]} c="#ffffff" rad={0.007} />}
			{/* ---- tank ---- */}
			<IRBox p={[0, 0.62, TANK_Z]} s={[0.5, 0.38, 0.2]} rad={0.025} c={PORC} paint={false} ghost={tankX} />
			{/* lid: on the tank, or leaning on the wall to the right */}
			<group
				position={[lerp(0, 0.62, ease(k01(s.lid, 0.35, 1))), lerp(0.832, 0.112, ease(k01(s.lid, 0.35, 1))) + Math.sin(Math.min(1, s.lid / 0.35) * Math.PI * 0.5) * 0.18 * (1 - k01(s.lid, 0.35, 1)), lerp(TANK_Z, -0.33, ease(k01(s.lid, 0.35, 1)))]}
				rotation={[-(Math.PI / 2 - 0.1) * ease(k01(s.lid, 0.35, 1)), 0, 0]}
			>
				<IRBox s={[0.53, 0.04, 0.22]} rad={0.015} c={PORC} paint={false} />
			</group>
			{/* handle: chrome lever outside, arm inside (same shaft) */}
			<group position={HUB} rotation={[0, 0, a]}>
				<ICyl r={[Math.PI / 2, 0, 0]} p={[0, 0, -0.02]} rt={0.012} h={0.07} c={CHROME} edges={false} />
				<IRBox p={[-0.05, 0, 0.012]} s={[0.1, 0.022, 0.016]} rad={0.007} c={H(CHROME, hi.handle)} />
				<IRBox p={[0.1, 0, TANK_Z - HUB[2]]} s={[0.2, 0.012, 0.008]} rad={0.003} c={H('#9aa2aa', hi.handle)} />
			</group>
			{/* ball chain */}
			{chain.map((q, i) => (
				<ISphere key={i} p={q} rad={0.0042} c={H('#6c737a', hi.chain)} ol={0} />
			))}
			{/* flush valve seat + flapper (hinged at the overflow tube) */}
			<group position={[0, 0.449, TANK_Z]}>
				<ITorus r={[Math.PI / 2, 0, 0]} R={0.04} t={0.006} c="#3a3f46" ol={0} />
			</group>
			<group position={HINGE} rotation={[0, 0, fa]}>
				<ICyl p={[0.042, 0.004, 0]} rt={0.043} h={0.012} c={H('#c0392b', hi.flap)} ol={0.3} />
				<ISphere p={[0.075, 0.012, 0]} rad={0.005} c="#3a3f46" ol={0} />
			</group>
			{/* overflow tube (clear plastic) */}
			<ICyl p={[-0.065, (TANK_BOT + OVER_TOP) / 2, TANK_Z]} rt={0.016} h={OVER_TOP - TANK_BOT} c={H('#ffffff', hi.over)} ghost={0.75} />
			{s.over > 0.05 && <ITube pts={[[-0.065, OVER_TOP + 0.002, TANK_Z], [-0.065, 0.6, TANK_Z], [-0.065, 0.46, TANK_Z]]} rad={0.009} c={WATER} ol={0} />}
			{/* fill valve: tube + head, float cup rides on the water */}
			<ICyl p={[0.17, 0.59, TANK_Z]} rt={0.012} h={0.29} c={H('#8d949c', hi.valve)} />
			<ICyl p={[0.17, 0.745, TANK_Z]} rt={0.026} h={0.04} c={H('#5d646c', hi.valve)} />
			<ICyl p={[0.17, floatY, TANK_Z]} rt={0.032} h={0.055} c={H('#2f3640', hi.float)} />
			{/* refill tube: valve head to the top of the overflow tube */}
			<ITube pts={[[0.15, 0.752, TANK_Z], [0.1, 0.795, TANK_Z], [0.0, 0.795, TANK_Z], [-0.056, 0.765, TANK_Z], [-0.065, OVER_TOP + 0.01, TANK_Z]]} rad={0.004} c={H('#1d2126', hi.refill)} ol={0} />
			{s.refill > 0 &&
				Array.from({length: 5}, (_, i) => {
					const u = (((f * 0.04 + i / 5) % 1) + 1) % 1;
					const c = new THREE.CatmullRomCurve3(([[0.15, 0.752, TANK_Z], [0.1, 0.795, TANK_Z], [0.0, 0.795, TANK_Z], [-0.056, 0.765, TANK_Z], [-0.065, OVER_TOP, TANK_Z], [-0.065, 0.46, TANK_Z]] as V3[]).map((q) => new THREE.Vector3(...q)));
					return <ISphere key={i} p={c.getPoint(u).toArray() as V3} rad={0.006} c={WATER} ol={0} />;
				})}
			{/* water coming out of the fill valve */}
			{s.valve > 0 && <ITube pts={[[0.19, 0.735, TANK_Z], [0.2, (0.735 + s.tankL) / 2, TANK_Z], [0.2, s.tankL, TANK_Z]]} rad={0.007} c={WATER} ol={0} />}
			{/* tank water */}
			{tankWaterH > 0.004 && <IRBox p={[0, TANK_BOT + tankWaterH / 2, TANK_Z]} s={[0.46, tankWaterH, 0.17]} rad={0.003} c={WATER} opacity={tankX > 0.3 ? 0.5 : 1} edges={tankX > 0.3} />}
			{/* water leaving the tank through the flush valve, into the rim */}
			{s.rim > 0.05 && s.flap > 0.3 && s.tankL > TANK_EMPTY + 0.003 && <ITube pts={[[0, 0.445, TANK_Z], [0, 0.42, -0.2], [0, 0.395, -0.12]]} rad={0.02} c={WATER} ol={0} />}
		</group>
	);
};

// ---------------- props ----------------
const Fish: React.FC<{p: V3; f: number; c?: string; dir?: number}> = ({p, f, c = '#f08a2a', dir = 1}) => (
	<group position={p} rotation={[0, dir > 0 ? 0 : Math.PI, Math.sin(f * 0.2) * 0.1]}>
		<ISphere sc={[1.6, 1, 0.6]} rad={0.022} c={c} ol={0.4} />
		<ICyl p={[-0.04, 0, 0]} r={[0, 0, Math.PI / 2]} sc={[1, 1, 0.3]} rt={0.0001} rb={0.022} h={0.03} c={c} ol={0.4} edges={false} />
		<ISphere p={[0.022, 0.006, 0.011]} rad={0.0075} c="#ffffff" ol={0.5} paint={false} />
		<ISphere p={[0.027, 0.004, 0.016]} rad={0.0035} c="#141414" ol={0} paint={false} />
	</group>
);
const FishTank: React.FC<{t: number}> = ({t}) => {
	const f = t * 30;
	const level = lerp(0.69, 0.54, ease(k01(t, sec('t16@2'), sec('t17'))));
	const flow = t > sec('t16@1') && t < sec('t17') + 0.5;
	const bucketL = lerp(0.02, 0.1, ease(k01(t, sec('t16@2'), sec('t17'))));
	const hose = new THREE.CatmullRomCurve3(([[-0.74, 0.5, 0.62], [-0.72, 0.72, 0.62], [-0.66, 0.77, 0.63], [-0.6, 0.7, 0.66], [-0.5, 0.35, 0.74], [-0.44, 0.2, 0.76]] as V3[]).map((q) => new THREE.Vector3(...q)));
	return (
		<group>
			{/* stool */}
			<ICyl p={[-0.8, 0.435, 0.6]} rt={0.17} h={0.03} c="#c89a5a" />
			{[0, 1, 2].map((i) => {
				const a = (i / 3) * Math.PI * 2 + 0.3;
				return <ITube key={i} pts={[[-0.8 + Math.cos(a) * 0.12, 0.42, 0.6 + Math.sin(a) * 0.12], [-0.8 + Math.cos(a) * 0.15, 0.0, 0.6 + Math.sin(a) * 0.15]]} rad={0.012} c="#a87a42" />;
			})}
			{/* tank: glass, gravel, water, fish */}
			<IRBox p={[-0.8, 0.585, 0.6]} s={[0.4, 0.27, 0.22]} rad={0.01} c="#e4f2f8" ghost={1} />
			<IRBox p={[-0.8, 0.465, 0.6]} s={[0.38, 0.03, 0.2]} rad={0.006} c="#b89a6a" />
			<IRBox p={[-0.8, (0.48 + level) / 2, 0.6]} s={[0.385, level - 0.48, 0.205]} rad={0.004} c={WATER} opacity={0.45} />
			<Fish p={[-0.86 + Math.sin(f * 0.03) * 0.06, Math.min(level - 0.04, 0.6), 0.6]} f={f} dir={Math.cos(f * 0.03) > 0 ? 1 : -1} />
			<Fish p={[-0.72 - Math.sin(f * 0.025) * 0.05, Math.min(level - 0.06, 0.52), 0.58]} f={f + 20} c="#e8c23a" dir={Math.cos(f * 0.025) > 0 ? -1 : 1} />
			{/* hose: from the tank, over the rim, down into the bucket */}
			<ITube pts={hose.getPoints(24).map((v) => v.toArray() as V3)} rad={0.008} c="#3f8a5a" ol={0.3} />
			{flow &&
				Array.from({length: 7}, (_, i) => {
					const u = (((f * 0.035 + i / 7) % 1) + 1) % 1;
					return <ISphere key={i} p={hose.getPoint(u).toArray() as V3} rad={0.006} c={WATER} ol={0} />;
				})}
			{flow && <Arrow a={[-0.6, 0.83, 0.64]} b={[-0.5, 0.79, 0.68]} c={LIME} rad={0.008} />}
			{/* bucket on the floor */}
			<group position={[-0.42, 0, 0.78]}>
				<ILathe pts={[[0, 0.002], [0.09, 0.002], [0.115, 0.22], [0.12, 0.225], [0.112, 0.225]]} c="#5a8fd0" double />
				<ILathe pts={[[0, 0.004], [0.09, 0.004], [0.09 + 0.025 * (bucketL / 0.22), bucketL], [0, bucketL]]} c={WATER} ol={0} edge={89} />
			</group>
		</group>
	);
};
/** a pour: cup or bucket tipping above the bowl, with a stream down to the water */
const Pour: React.FC<{t: number; t0: number; t1: number; big: boolean; s: St}> = ({t, t0, t1, big, s}) => {
	const inK = ease(k01(t, t0 - 0.8, t0));
	const tip = ease(k01(t, t0, t0 + 0.5)) * (1 - ease(k01(t, t1, t1 + 0.6)));
	const outK = ease(k01(t, t1 + 0.4, t1 + 1.2));
	if (inK <= 0 || outK >= 1) return null;
	const base: V3 = big ? [0, 0.6, 0.34] : [0, 0.52, 0.27];
	const pos: V3 = [base[0], base[1] + (1 - inK) * 0.6 + outK * 0.6, base[2]];
	const ang = -tip * (big ? 1.9 : 1.75);
	const hgt = big ? 0.225 : 0.112;
	const lip: V3 = [0, pos[1] + hgt * Math.cos(ang), pos[2] + hgt * Math.sin(ang)];
	const pouring = tip > 0.8 && t < t1;
	return (
		<group>
			<group position={pos} rotation={[ang, 0, 0]}>
				{big ? (
					<>
						<ILathe pts={[[0, 0.002], [0.09, 0.002], [0.115, 0.22], [0.12, 0.225], [0.112, 0.225]]} c="#5a8fd0" double />
						<ITube pts={[[-0.118, 0.2, 0], [-0.08, 0.3, 0], [0.0, 0.33, 0], [0.08, 0.3, 0], [0.118, 0.2, 0]]} rad={0.004} c="#3a3f46" ol={0} />
					</>
				) : (
					<ILathe pts={[[0, 0.001], [0.032, 0.001], [0.04, 0.11], [0.043, 0.112], [0.038, 0.112]]} c="#e4f2f8" ghost={0.8} />
				)}
			</group>
			{pouring && <ITube pts={[lip, [0, lip[1] - 0.04, lip[2] - 0.015], [0, (lip[1] + s.bowlL) / 2, lip[2] - 0.025], [0, s.bowlL + 0.005, lip[2] - 0.03]]} rad={big ? 0.028 : 0.008} c={WATER} ol={0.2} />}
		</group>
	);
};
const RedX: React.FC<{p: V3; k: number}> = ({p, k}) =>
	k <= 0 ? null : (
		<group position={p} scale={k}>
			<IRBox r={[0, 0, 0.785]} s={[0.13, 0.022, 0.012]} rad={0.005} c="#e0262a" />
			<IRBox r={[0, 0, -0.785]} s={[0.13, 0.022, 0.012]} rad={0.005} c="#e0262a" />
		</group>
	);
const NoPower: React.FC<{t: number}> = ({t}) => {
	const out = ease(k01(t, sec('t2@6'), sec('t2@6') + 0.4));
	const sc = (at: string) => ease(k01(t, sec(at) - 0.1, sec(at) + 0.25)) * (1 - out);
	const items: [string, number][] = [['t2@1', -0.17], ['t2@3', 0], ['t2@5', 0.17]];
	const k = items.map(([a]) => sc(a));
	const after = ease(k01(t, sec('t2@6'), sec('t2@6') + 0.4));
	return (
		<group>
			{/* pump */}
			{k[0] > 0 && (
				<group position={[-0.17, 0, 0.75]} scale={k[0] * 0.8}>
					<ICyl p={[0, 0.07, 0]} r={[Math.PI / 2, 0, 0]} rt={0.06} h={0.08} c="#4a7ae0" />
					<ICyl p={[0, 0.07, 0.07]} r={[Math.PI / 2, 0, 0]} rt={0.02} h={0.06} c="#8d949c" />
					<IRBox p={[0, 0.005, 0]} s={[0.14, 0.01, 0.1]} rad={0.004} c="#3a3f46" />
				</group>
			)}
			{/* motor */}
			{k[1] > 0 && (
				<group position={[0, 0, 0.75]} scale={k[1] * 0.8}>
					<ICyl p={[0, 0.06, 0]} r={[0, 0, Math.PI / 2]} rt={0.05} h={0.12} c="#8d949c" />
					<ICyl p={[0.08, 0.06, 0]} r={[0, 0, Math.PI / 2]} rt={0.008} h={0.05} c={CHROME} />
					<IRBox p={[0, 0.008, 0]} s={[0.1, 0.016, 0.09]} rad={0.004} c="#3a3f46" />
				</group>
			)}
			{/* plug with cable on the floor */}
			{k[2] > 0 && (
				<group position={[0.17, 0, 0.75]} scale={k[2] * 0.8}>
					<IRBox p={[0, 0.025, 0]} s={[0.06, 0.05, 0.08]} rad={0.012} c="#f2f2f2" />
					<ICyl p={[-0.012, 0.025, 0.055]} r={[Math.PI / 2, 0, 0]} rt={0.004} h={0.03} c={CHROME} edges={false} />
					<ICyl p={[0.012, 0.025, 0.055]} r={[Math.PI / 2, 0, 0]} rt={0.004} h={0.03} c={CHROME} edges={false} />
					<ITube pts={[[0, 0.015, -0.04], [0.02, 0.008, -0.12], [0.1, 0.008, -0.16], [0.16, 0.008, -0.1]]} rad={0.006} c="#3a3f46" ol={0} />
				</group>
			)}
			{items.map(([a, x], i) => (
				<RedX key={a} p={[x, 0.07, 0.84]} k={k[i] > 0 ? ease(k01(t, sec(a) + 0.15, sec(a) + 0.4)) * (1 - out) : 0} />
			))}
			{/* water drop + gravity arrow */}
			{after > 0 && (
				<group>
					<group position={[-0.12, 0.0, 0.75]} scale={after}>
						<ILathe pts={[[0, 0.0], [0.04, 0.03], [0.045, 0.06], [0.03, 0.1], [0.0, 0.15]]} c={WATER} />
					</group>
					{t > sec('t2@8') && <Arrow a={[0.12, 0.3, 0.75]} b={[0.12, 0.03, 0.75]} c={LIME} rad={0.014} />}
				</group>
			)}
		</group>
	);
};
const SewerGas: React.FC<{t: number}> = ({t}) => {
	const f = t * 30;
	const path = new THREE.CatmullRomCurve3(
		([[0, -0.45, 0.75], [0, -0.45, 0.1], [0, -0.43, -0.1], [0, -0.38, -0.15], [0, -0.25, -0.15], [0, -0.12, -0.15], ...([0.85, 0.8, 0.75, 0.7].map((u) => trapPt(u)))] as V3[]).map((q) => new THREE.Vector3(...q)),
	);
	return (
		<group>
			{/* pipe under the floor down to the sewer */}
			<ICyl p={[0, -0.27, -0.15]} rt={0.035} h={0.3} c="#9aa2aa" ghost={0.85} />
			<ICyl p={[0, -0.45, 0.32]} r={[Math.PI / 2, 0, 0]} rt={0.05} h={1.0} c="#9aa2aa" ghost={0.85} />
			<ITube pts={[[0, -0.42, -0.15], [0, -0.45, -0.13], [0, -0.45, -0.1]]} rad={0.04} c="#9aa2aa" ghost={0.85} />
			{Array.from({length: 3}, (_, i) => {
				const ph = ((f * 0.006 + i / 3) % 1 + 1) % 1;
				// travel up to the water seal, bump, sink back
				const u = ph < 0.7 ? ph / 0.7 : 1 - ((ph - 0.7) / 0.3) * 0.35;
				const p = path.getPoint(Math.min(0.985, u)).toArray() as V3;
				return (
					<group key={i} position={p}>
						<ISphere rad={0.024} c="#9bbf4a" ol={0.4} />
						<ISphere p={[0.0, 0.016, 0.012]} rad={0.016} c="#8aae3e" ol={0.4} />
						<ISphere p={[0.02, 0.006, -0.008]} rad={0.006} c="#ffffff" ol={0.4} paint={false} />
						<ISphere p={[0.02, 0.006, 0.008]} rad={0.006} c="#ffffff" ol={0.4} paint={false} />
						<ISphere p={[0.025, 0.004, -0.008]} rad={0.003} c="#141414" ol={0} />
						<ISphere p={[0.025, 0.004, 0.008]} rad={0.003} c="#141414" ol={0} />
					</group>
				);
			})}
		</group>
	);
};
const Jugs: React.FC<{t: number}> = ({t}) => {
	const a = ease(k01(t, sec('t27') - 0.1, sec('t27') + 0.5));
	const b = ease(k01(t, sec('t27@10') - 0.1, sec('t27@10') + 0.5));
	// same width, height in proportion to volume (13 L vs 6 L)
	const jug = (h: number): [number, number][] => [[0, 0.002], [0.08, 0.002], [0.09, 0.02], [0.09, h - 0.06], [0.05, h - 0.02], [0.03, h], [0.028, h + 0.012], [0, h + 0.012]];
	return (
		<group>
			{a > 0 && (
				<group position={[-0.13, 0, 0.72]} scale={[1, a, 1]}>
					<ILathe pts={jug(0.52)} c="#e4f2f8" ghost={0.8} />
					<ILathe pts={[[0, 0.004], [0.086, 0.004], [0.086, 0.46], [0, 0.46]]} c={WATER} edge={89} />
					<Label id="j13" text="13 L" p={[0, 0.25, 0.1]} w={0.2} h={0.08} bg="#ffffff" fg="#e0262a" size={0.85} border="#e0262a" />
				</group>
			)}
			{b > 0 && (
				<group position={[0.13, 0, 0.72]} scale={[1, b, 1]}>
					<ILathe pts={jug(0.52 * (6 / 13) + 0.06)} c="#e4f2f8" ghost={0.8} />
					<ILathe pts={[[0, 0.004], [0.086, 0.004], [0.086, 0.46 * (6 / 13)], [0, 0.46 * (6 / 13)]]} c={WATER} edge={89} />
					<Label id="j6" text="6 L" p={[0, 0.12, 0.1]} w={0.16} h={0.08} bg="#ffffff" fg="#2a3ad8" size={0.85} border="#2a3ad8" />
				</group>
			)}
		</group>
	);
};
/** a modern two-button tank top (a different toilet, shown close up) */
const DualFlush: React.FC<{t: number}> = ({t}) => {
	const pSmall = Math.sin(Math.PI * k01(t, sec('t28@6'), sec('t28@6') + 0.5));
	const pBig = Math.sin(Math.PI * k01(t, sec('t28@10'), sec('t28@10') + 0.5));
	return (
		<group>
			<IRBox p={[0, 0.84, TANK_Z]} s={[0.53, 0.04, 0.22]} rad={0.015} c={PORC} paint={false} />
			<ICyl p={[0, 0.861, TANK_Z]} rt={0.055} h={0.006} c={CHROME} />
			{/* left half-moon (small), right half-moon (big) */}
			<ICyl p={[-0.0045, 0.866 - pSmall * 0.004, TANK_Z]} rt={0.045} h={0.008} seg={32} c={flash(CHROME, t, [sec('t28@6')])} />
			<ICyl p={[0.0045, 0.866 - pBig * 0.004, TANK_Z]} r={[0, Math.PI, 0]} rt={0.045} h={0.008} seg={32} c={flash('#e6e9ec', t, [sec('t28@10')])} />
			<IRBox p={[0, 0.871, TANK_Z]} s={[0.006, 0.004, 0.09]} rad={0.001} c="#3a3f46" edges={false} />
			<Label id="small" text="small" p={[-0.09, 0.865, TANK_Z + 0.075]} r={[-Math.PI / 2, 0, 0]} w={0.12} h={0.04} bg="transparent" fg="#2a3ad8" size={0.8} />
			<Label id="big" text="big" p={[0.09, 0.865, TANK_Z + 0.075]} r={[-Math.PI / 2, 0, 0]} w={0.12} h={0.04} bg="transparent" fg="#2a3ad8" size={0.8} />
		</group>
	);
};

// ---------------- shots ----------------
interface Look {
	bowlX?: number;
	tankX?: number;
	floorX?: number;
	reveal?: boolean; // fade the x-ray in at the start of the shot
	hi?: ToiletProps['hi'];
	gas?: boolean;
	jugs?: boolean;
	dual?: boolean;
	noPower?: boolean;
	level?: boolean;
	arrows?: 'flow' | 'siphon' | 'float' | 'none';
}
const Scene: React.FC<{c: ShotCtx; t0: number; L: Look}> = ({c, t0, L}) => {
	const t = t0 + c.f / 30;
	const s = state(t);
	const rv = L.reveal ? ease(k01(t, t0 + 0.15, t0 + 0.75)) : 1;
	const f = t * 30;
	return (
		<group>
			<InkLights focus={[0, 0.4, 0.1]} area={1.6} sun={[1.2, 3.2, 2.4]} bg="#e9eef0" sunI={1.1} />
			<Room floorGhost={(L.floorX ?? 0) * rv} />
			{L.dual ? <DualFlush t={t} /> : <Toilet t={t} s={s} bowlX={(L.bowlX ?? 0) * rv} tankX={(L.tankX ?? 0) * rv} hi={L.hi} />}
			{L.dual && (
				<group>
					<IRBox p={[0, 0.62, TANK_Z]} s={[0.5, 0.38, 0.2]} rad={0.025} c={PORC} paint={false} />
				</group>
			)}
			<FishTank t={t} />
			{L.noPower && <NoPower t={t} />}
			{L.gas && <SewerGas t={t} />}
			{L.jugs && <Jugs t={t} />}
			{/* cup (a little water) and buckets (a lot, fast) */}
			<Pour t={t} t0={sec('t11@1')} t1={sec('t11@8')} big={false} s={s} />
			<Pour t={t} t0={sec('t13@2')} t1={sec('t13@6')} big s={s} />
			<Pour t={t} t0={sec('t18@4')} t1={sec('t18@11')} big s={s} />
			{/* paper bits in the bowl (hook) */}
			{s.paper > 0 &&
				t < sec('t3') &&
				Array.from({length: 4}, (_, i) => {
					const sw = k01(t, sec('t1@1') + 0.3, sec('t1@1') + 2.4);
					const a = i * 1.6 + sw * 9;
					const r = (0.06 + hash(i) * 0.03) * (1 - sw);
					return <IRBox key={i} p={[Math.sin(a) * r, s.bowlL + 0.003 - sw * 0.06, BOWL_Z + Math.cos(a) * r * OVAL - sw * 0.03]} r={[0, a, 0]} s={[0.05 * s.paper, 0.002, 0.045 * s.paper]} rad={0.0009} c="#ffffff" edges={false} />;
				})}
			{/* "same height" level line: bowl surface to the top of the bend */}
			{L.level && (
				<group>
					{Array.from({length: 9}, (_, i) => (
						<IRBox key={i} p={[0.05, REST + 0.0, 0.17 - i * 0.04]} s={[0.002, 0.004, 0.022]} rad={0.0009} c="#2a3ad8" edges={false} />
					))}
				</group>
			)}
			{L.arrows === 'siphon' && s.siphon > 0.3 && (
				<group>
					<Arrow a={[0.22, s.bowlL + 0.03, 0.22]} b={[0.22, 0.2, 0.13]} c={LIME} rad={0.008} />
					<Arrow a={[0.22, trapPt(0.64)[1], trapPt(0.64)[2] - 0.02]} b={[0.22, trapPt(0.88)[1], trapPt(0.88)[2] - 0.02]} c={LIME} rad={0.008} />
				</group>
			)}
			{L.arrows === 'float' && (
				<group>
					{t < sec('t21') && <Arrow a={[0.23, 0.6, TANK_Z]} b={[0.23, 0.5, TANK_Z]} c="#e0262a" rad={0.007} />}
					{t > sec('t25') && t < sec('t25@13') && <Arrow a={[0.23, 0.5 + 0.05 * Math.sin(f * 0.1), TANK_Z]} b={[0.23, 0.62 + 0.05 * Math.sin(f * 0.1), TANK_Z]} c={LIME} rad={0.007} />}
				</group>
			)}
		</group>
	);
};
const S = (at: string, L: Look, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={sec(at)} L={L} />});
const SIDE = (d = 2.0, y = 0.5, z = 0.05, ly = 0.33, lz = 0.0, fov = 40): CamKey => K([d, y, z], [0, ly, lz], fov);
const HANDLE_CAM = K([-0.02, 0.86, 0.42], [-0.17, 0.72, -0.15], 40);
const SHOTS: Shot[] = [
	// 1. press the handle -> the bowl empties
	S('t1', {}, [HANDLE_CAM, K([0.2, 1.15, 0.78], [0, 0.28, 0.16], 40, 't1@7')]),
	// 2. no pump, no motor, no electricity
	S('t2', {noPower: true}, [K([0.1, 0.42, 2.2], [0, 0.16, 0.74], 38), K([0.04, 0.36, 2.0], [0, 0.15, 0.75], 38)], 'whip'),
	// ... just one clever bend: side x-ray, the S flashes
	S('t2@10', {bowlX: 0.85, reveal: true, hi: {trap: [sec('t2@11')]}}, [SIDE(1.9, 0.45, 0.05, 0.3), SIDE(1.6, 0.4, 0.0, 0.28)], 'dissolve'),
	// 3. open it up: lid comes off, tank turns x-ray
	S('t3', {tankX: 0.85, reveal: true, hi: {handle: [sec('t4@4')], chain: [sec('t4@9')]}}, [K([0.55, 1.1, 1.25], [0, 0.66, -0.25], 40), K([0.14, 0.9, 0.85], [0.0, 0.62, -0.25], 40, 't4')]),
	// 4. the chain lifts the flapper
	S('t5', {tankX: 0.85, hi: {flap: [sec('t5@11')], chain: [sec('t5@1')]}}, [K([0.12, 0.66, 0.42], [0, 0.52, -0.25], 40), K([0.06, 0.6, 0.32], [0, 0.5, -0.25], 40)], 'zoom'),
	// 5. six litres fall into the bowl
	S('t6', {tankX: 0.85, bowlX: 0.5}, [K([0.85, 0.85, 1.05], [0, 0.48, -0.05], 40), K([0.7, 0.75, 0.9], [0, 0.42, 0.0], 40)], 'dissolve'),
	// 6. holes under the rim
	S('t7', {bowlX: 0.4, hi: {rim: [sec('t7@5')]}}, [K([0.05, 1.05, 0.72], [0, 0.3, 0.13], 40), K([0.25, 0.85, 0.7], [0, 0.3, 0.13], 40)], 'zoom'),
	// 7. the jet
	S('t8', {bowlX: 0.85, hi: {jet: [sec('t8@2')]}}, [SIDE(1.5, 0.4, 0.2, 0.25, 0.15), SIDE(1.3, 0.32, 0.15, 0.22, 0.12)], 'dissolve'),
	// 8. behind the bowl: the hidden S
	S('t9', {bowlX: 0.85, reveal: true, hi: {trap: [sec('t9@9'), sec('t9@14')]}}, [SIDE(2.1, 0.6, 0.15, 0.32, 0.05), SIDE(1.55, 0.36, -0.02, 0.24, -0.03)], 'whip'),
	// 9. water level = top of the bend
	S('t10', {bowlX: 0.85, level: true, hi: {trap: [sec('t10@12')]}}, [SIDE(1.3, 0.3, 0.0, 0.25, 0.0), SIDE(1.15, 0.29, -0.02, 0.26, -0.03)], 'dissolve'),
	// 10. a cup: just spills over
	S('t11', {bowlX: 0.85}, [SIDE(1.75, 0.5, 0.12, 0.35, 0.08), SIDE(1.6, 0.48, 0.08, 0.34, 0.05)], 'dissolve'),
	// 11. a bucket: the bend fills, siphon, bowl empties
	S('t13', {bowlX: 0.85, arrows: 'siphon', hi: {trap: [sec('t14@8')]}}, [SIDE(1.9, 0.55, 0.14, 0.36, 0.06), SIDE(1.7, 0.42, 0.04, 0.27, 0.0, 40)], 'dissolve'),
	S('t15', {bowlX: 0.85, arrows: 'siphon'}, [SIDE(1.55, 0.36, 0.02, 0.25, 0.0), SIDE(1.45, 0.34, 0.0, 0.24, 0.0)], 'dissolve'),
	// 12. same trick: fish tank + hose
	S('t16', {}, [K([-0.2, 0.85, 2.15], [-0.6, 0.42, 0.66], 40), K([-0.3, 0.8, 1.95], [-0.6, 0.42, 0.66], 40)], 'whip'),
	// 13. gurgle
	S('t17', {bowlX: 0.85}, [SIDE(1.35, 0.3, -0.03, 0.2, -0.04), SIDE(1.2, 0.28, -0.05, 0.19, -0.06)], 'whip'),
	// 14. a bucket, no tank at all
	S('t18', {bowlX: 0.85, tankX: 0.85, arrows: 'siphon'}, [SIDE(2.0, 0.62, 0.1, 0.4, 0.02), SIDE(1.85, 0.55, 0.08, 0.36, 0.02)], 'dissolve'),
	// 15. refill: flapper seals, float, valve
	S('t19', {tankX: 0.85, hi: {flap: [sec('t19@4')], float: [sec('t20@1')], valve: [sec('t21@6')]}, arrows: 'float'}, [K([0.3, 0.82, 0.82], [0.05, 0.6, -0.25], 40), K([0.22, 0.75, 0.62], [0.08, 0.6, -0.25], 40)], 'zoom'),
	// 16. refill tube tops up the bowl
	S('t22', {tankX: 0.85, bowlX: 0.85, hi: {refill: [sec('t22@1')], over: [sec('t22@6')]}}, [K([1.25, 0.75, 0.85], [0, 0.5, -0.1], 40), K([1.15, 0.6, 0.75], [0, 0.4, -0.05], 40)], 'dissolve'),
	// 17. the seal + sewer gas below the floor
	S('t23', {bowlX: 0.85, hi: {seal: [sec('t23@3'), sec('t23@7')]}}, [SIDE(1.25, 0.28, -0.02, 0.22, -0.03), SIDE(1.15, 0.26, -0.04, 0.21, -0.05)], 'dissolve'),
	S('t24', {bowlX: 0.85, floorX: 0.85, gas: true, reveal: true}, [SIDE(1.55, -0.3, -0.06, -0.06, -0.1), SIDE(1.4, -0.24, -0.08, -0.02, -0.12)], 'zoom'),
	// 18. float rises, valve shuts
	S('t25', {tankX: 0.85, hi: {float: [sec('t25@5')], valve: [sec('t25@13')]}, arrows: 'float'}, [K([0.32, 0.8, 0.8], [0.1, 0.6, -0.25], 40), K([0.25, 0.76, 0.6], [0.12, 0.62, -0.25], 40)], 'dissolve'),
	// 19. overflow tube
	S('t26', {tankX: 0.85, bowlX: 0.6, hi: {over: [sec('t26@4')]}}, [K([-0.05, 0.85, 0.6], [-0.06, 0.62, -0.25], 40), K([0.55, 0.85, 1.1], [-0.02, 0.5, -0.12], 40, 't26@14')], 'zoom'),
	// 20. 13 L vs 6 L
	S('t27', {jugs: true}, [K([0.0, 0.6, 2.35], [0, 0.3, 0.7], 40), K([0.0, 0.55, 2.2], [0, 0.28, 0.7], 40)], 'whip'),
	// 21. two buttons
	S('t28', {dual: true}, [K([0.2, 1.3, 0.38], [0, 0.84, -0.24], 40), K([0.12, 1.26, 0.3], [0, 0.84, -0.25], 40)], 'flash'),
	// 22. Alexander Cumming, 1775
	S('t29', {}, [K([-0.3, 1.05, 0.85], [-0.62, 1.12, -0.35], 40), K([-0.55, 1.1, 0.45], [-0.62, 1.15, -0.35], 40)], 'whip'),
	// 23. 250 years later: pull back, then glide back to the handle (loops to the start)
	S('t30', {}, [K([0.9, 1.3, 2.3], [0, 0.5, 0], 40), K([1.1, 1.4, 2.6], [0, 0.5, 0], 40, 't30@8'), HANDLE_CAM], 'dissolve'),
];

const CAPS: Cap[] = [
	{t0: sec('t1@1'), t1: sec('t1@5'), text: 'press the handle'},
	{t0: sec('t1@6'), t1: sec('t1@9'), text: '3 seconds', color: 'blue', big: true},
	{t0: sec('t1@9'), t1: sec('t2'), text: 'everything gone'},
	{t0: sec('t2'), t1: sec('t2@2'), text: 'no pump', color: 'red'},
	{t0: sec('t2@2'), t1: sec('t2@4'), text: 'no motor', color: 'red'},
	{t0: sec('t2@4'), t1: sec('t2@6'), text: 'no electricity', color: 'red'},
	{t0: sec('t2@6'), t1: sec('t2@10'), text: 'water + gravity'},
	{t0: sec('t2@10'), t1: sec('t3'), text: 'one clever bend'},
	{t0: sec('t3'), t1: sec('t4'), text: "let's open it up"},
	{t0: sec('t4@4'), t1: sec('t4@8'), text: 'the handle'},
	{t0: sec('t4@8'), t1: sec('t5'), text: 'a chain'},
	{t0: sec('t5@1'), t1: sec('t5@9'), text: 'lifts a rubber flap'},
	{t0: sec('t5@9'), t1: sec('t6'), text: 'the flapper'},
	{t0: sec('t6@2'), t1: sec('t6@9'), text: '6 litres', color: 'blue', big: true},
	{t0: sec('t6@9'), t1: sec('t7'), text: 'all at once'},
	{t0: sec('t7@4'), t1: sec('t7@10'), text: 'holes under the rim'},
	{t0: sec('t7@10'), t1: sec('t8'), text: 'washes the bowl'},
	{t0: sec('t8@1'), t1: sec('t8@6'), text: 'the jet'},
	{t0: sec('t8@6'), t1: sec('t9'), text: 'towards the drain'},
	{t0: sec('t9@1'), t1: sec('t9@8'), text: 'the real trick'},
	{t0: sec('t9@8'), t1: sec('t10'), text: 'a hidden S-bend'},
	{t0: sec('t10@6'), t1: sec('t11'), text: 'same height', color: 'blue'},
	{t0: sec('t11'), t1: sec('t11@6'), text: 'a little water'},
	{t0: sec('t11@6'), t1: sec('t11@9'), text: 'spills over'},
	{t0: sec('t11@9'), t1: sec('t12'), text: 'nothing happens', color: 'red'},
	{t0: sec('t12'), t1: sec('t13'), text: "a cup won't flush", color: 'red'},
	{t0: sec('t13@1'), t1: sec('t13@7'), text: 'a lot, fast'},
	{t0: sec('t13@7'), t1: sec('t14'), text: 'the bend fills up'},
	{t0: sec('t14@1'), t1: sec('t14@9'), text: 'a full pipe'},
	{t0: sec('t14@9'), t1: sec('t15'), text: 'siphon!', color: 'blue', big: true},
	{t0: sec('t15'), t1: sec('t15@9'), text: 'falling water pulls'},
	{t0: sec('t15@9'), t1: sec('t16'), text: 'the bowl empties'},
	{t0: sec('t16'), t1: sec('t17'), text: 'same trick: a fish tank'},
	{t0: sec('t17@1'), t1: sec('t17@6'), text: 'gurgle', big: true},
	{t0: sec('t17@6'), t1: sec('t18'), text: 'air breaks the siphon', color: 'red'},
	{t0: sec('t18@2'), t1: sec('t18@14'), text: 'a bucket works too'},
	{t0: sec('t18@14'), t1: sec('t19'), text: 'no tank needed'},
	{t0: sec('t19'), t1: sec('t19@3'), text: 'the refill'},
	{t0: sec('t19@3'), t1: sec('t20'), text: 'flapper seals'},
	{t0: sec('t20'), t1: sec('t21'), text: 'the float sinks'},
	{t0: sec('t21@4'), t1: sec('t21@8'), text: 'valve opens'},
	{t0: sec('t21@8'), t1: sec('t22'), text: 'tank refills'},
	{t0: sec('t22'), t1: sec('t22@9'), text: 'refill tube'},
	{t0: sec('t22@9'), t1: sec('t23'), text: 'water stays in the bend'},
	{t0: sec('t23@5'), t1: sec('t24'), text: "it's a seal", color: 'blue'},
	{t0: sec('t24@2'), t1: sec('t24@9'), text: 'sewer gas', color: 'red'},
	{t0: sec('t24@9'), t1: sec('t25'), text: 'blocked!'},
	{t0: sec('t25@4'), t1: sec('t25@12'), text: 'the float rises'},
	{t0: sec('t25@12'), t1: sec('t26'), text: 'valve shuts'},
	{t0: sec('t26@3'), t1: sec('t26@12'), text: 'the overflow'},
	{t0: sec('t26@12'), t1: sec('t26@18'), text: 'into the bowl'},
	{t0: sec('t26@18'), t1: sec('t27'), text: 'not the floor', color: 'red'},
	{t0: sec('t27'), t1: sec('t27@10'), text: 'old: 13+ litres', color: 'red'},
	{t0: sec('t27@10'), t1: sec('t28'), text: 'today: 6 or less', color: 'blue'},
	{t0: sec('t28@5'), t1: sec('t28@9'), text: 'small flush'},
	{t0: sec('t28@9'), t1: sec('t29'), text: 'big flush'},
	{t0: sec('t29@1'), t1: sec('t29@9'), text: 'the S-bend'},
	{t0: sec('t29@9'), t1: sec('t29@14'), text: 'alexander cumming'},
	{t0: sec('t29@14'), t1: sec('t30'), text: '1775', color: 'blue', big: true},
	{t0: sec('t30'), t1: sec('t30@6'), text: '250 years later', color: 'blue'},
	{t0: sec('t30@6'), t1: sec('t30$') + 0.8, text: 'same flush'},
];

export const ToiletFlush: React.FC = () => (
	<InkFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('toilet/mix.wav')} />
	</InkFrame>
);
// silence unused-import lint for Ink (kept for future custom geometry)
void Ink;
