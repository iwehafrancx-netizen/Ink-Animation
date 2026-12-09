/**
 * Bending Roblox body. The real R6 avatar parts are cut into R15-style pieces (upper/lower torso, upper arm/forearm/hand,
 * thigh/shin/foot) keeping the exact textures, with textured joint bands that fill the bends. Driven by the REAL Roblox
 * R15 animations (public/rb/anims/r15.json: idle, walk, run, wave, point, laugh, clap, cheer, sit, sad...) blended with
 * crossfades, plus the spring "bounce" pose layer from Rbx.tsx on top (pose rotations are applied before the clip's).
 */
import React from 'react';
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {AVATARS, Built, FACES, Geo, Pose, STUD, V3} from './Rbx';

// ---------------------------------------------------------------- animation clips
interface RawClip {
	length: number;
	loop: boolean;
	times: number[];
	tracks: Record<string, number[][]>;
}
interface Clip {
	length: number;
	loop: boolean;
	times: number[];
	q: Record<string, THREE.Quaternion[]>;
	p: Record<string, THREE.Vector3[]>;
}
export const CLIPS = new Map<string, Clip>();
let clipsLoading: Promise<void> | null = null;
export const loadClips = () => {
	if (!clipsLoading)
		clipsLoading = (async () => {
			const raw = (await (await fetch(staticFile('rb/anims/r15.json'))).json()) as Record<string, RawClip>;
			const m = new THREE.Matrix4();
			for (const [name, c] of Object.entries(raw)) {
				const q: Clip['q'] = {};
				const p: Clip['p'] = {};
				for (const [part, keys] of Object.entries(c.tracks)) {
					q[part] = keys.map((k) => {
						m.set(k[3], k[4], k[5], 0, k[6], k[7], k[8], 0, k[9], k[10], k[11], 0, 0, 0, 0, 1);
						return new THREE.Quaternion().setFromRotationMatrix(m);
					});
					p[part] = keys.map((k) => new THREE.Vector3(k[0], k[1], k[2]));
				}
				CLIPS.set(name, {length: c.length, loop: c.loop, times: c.times, q, p});
			}
		})();
	return clipsLoading;
};
const JOINTS = ['root', 'waist', 'neck', 'lsh', 'lel', 'lwr', 'rsh', 'rel', 'rwr', 'lhip', 'lkn', 'lan', 'rhip', 'rkn', 'ran'] as const;
type Joint = (typeof JOINTS)[number];
const TRACK: Record<Joint, string> = {
	root: 'LowerTorso', waist: 'UpperTorso', neck: 'Head',
	lsh: 'LeftUpperArm', lel: 'LeftLowerArm', lwr: 'LeftHand', rsh: 'RightUpperArm', rel: 'RightLowerArm', rwr: 'RightHand',
	lhip: 'LeftUpperLeg', lkn: 'LeftLowerLeg', lan: 'LeftFoot', rhip: 'RightUpperLeg', rkn: 'RightLowerLeg', ran: 'RightFoot',
};
export interface AnimPose {
	q: Record<Joint, THREE.Quaternion>;
	rootPos: THREE.Vector3;
}
const ident = () => Object.fromEntries(JOINTS.map((j) => [j, new THREE.Quaternion()])) as Record<Joint, THREE.Quaternion>;
/** sample one clip at time t (seconds since it started). */
const sampleClip = (name: string, t: number, out: AnimPose, w: number, amp = 1) => {
	const c = CLIPS.get(name);
	if (!c) return;
	let tt = c.loop ? ((t % c.length) + c.length) % c.length : Math.min(Math.max(t, 0), c.length);
	const ts = c.times;
	let i = 0;
	while (i < ts.length - 2 && ts[i + 1] <= tt) i++;
	const span = ts[i + 1] - ts[i];
	const k = span > 0 ? Math.min(1, Math.max(0, (tt - ts[i]) / span)) : 0;
	const tmp = new THREE.Quaternion();
	for (const j of JOINTS) {
		const tr = c.q[TRACK[j]];
		if (!tr) continue;
		tmp.slerpQuaternions(tr[i], tr[Math.min(i + 1, tr.length - 1)], k);
		if (amp !== 1) tmp.slerp(new THREE.Quaternion(), 1 - amp);
		out.q[j].slerp(tmp, w);
	}
	const pp = c.p.LowerTorso;
	if (pp) {
		const v = new THREE.Vector3().lerpVectors(pp[i], pp[Math.min(i + 1, pp.length - 1)], k);
		out.rootPos.lerp(v, w);
	}
	void tt;
};
export interface AnimKey {
	t: number;
	clip: string;
	/** playback speed (1 = as authored) */
	speed?: number;
	/** blend weight 0..1 of this clip over the idle base (default 1) */
	w?: number;
}
/** Animation state at time t: base clip (idle / walk / run, or the last anim key) with 0.2 s crossfades. */
export const animAt = (keys: AnimKey[] | undefined, t: number, walking: boolean, walkT: number, run: boolean, walkSince: number): AnimPose => {
	const out: AnimPose = {q: ident(), rootPos: new THREE.Vector3()};
	const ks = (keys ?? []).filter((k) => k.t <= t);
	const cur = ks[ks.length - 1];
	const prev = ks[ks.length - 2];
	const fade = 0.2;
	// layer 1: the standing clip (previous key -> current key crossfade)
	const standing = (k: AnimKey | undefined, w: number) => {
		sampleClip('idle', t, out, w);
		if (k) sampleClip(k.clip, (t - k.t) * (k.speed ?? 1), out, w * (k.w ?? 1));
	};
	if (cur && prev && t - cur.t < fade) {
		standing(prev, 1);
		const a = (t - cur.t) / fade;
		const tmp: AnimPose = {q: ident(), rootPos: new THREE.Vector3()};
		sampleClip('idle', t, tmp, 1);
		sampleClip(cur.clip, (t - cur.t) * (cur.speed ?? 1), tmp, cur.w ?? 1);
		for (const j of JOINTS) out.q[j].slerp(tmp.q[j], a);
		out.rootPos.lerp(tmp.rootPos, a);
	} else if (cur && !prev && t - cur.t < fade) {
		sampleClip('idle', t, out, 1);
		sampleClip(cur.clip, (t - cur.t) * (cur.speed ?? 1), out, ((t - cur.t) / fade) * (cur.w ?? 1));
	} else standing(cur, 1);
	// layer 2: walk / run (fades in over 0.15 s from the start of the move)
	if (walking) {
		const w = Math.min(1, walkSince / 0.15);
		const tmp: AnimPose = {q: ident(), rootPos: new THREE.Vector3()};
		walkPose(walkT, run, tmp);
		for (const j of JOINTS) out.q[j].slerp(tmp.q[j], w);
		out.rootPos.lerp(tmp.rootPos, w);
	}
	return out;
};

/** Bending walk/run (measured hit style: stride 10 fr walk / 7 fr run, thighs +-30 / +-45, knees fold on the swing,
 * feet roll, arms swing one frame behind with bent elbows, waist counter-twist, head steady, bob on contact). */
const D2R = Math.PI / 180;
const qx = (a: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0));
const qxyz = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
export const walkPose = (walkT: number, run: boolean, out: AnimPose) => {
	const T = run ? 14 / 30 : 20 / 30;
	const ph = ((walkT % T) / T) * 2 * Math.PI;
	const th = (run ? 45 : 28) * D2R;
	const lt = Math.sin(ph); // left thigh: +1 forward
	const swingL = Math.max(0, Math.sin(ph + 1.2)); // knee folds while the leg swings forward
	const swingR = Math.max(0, Math.sin(ph + Math.PI + 1.2));
	const kneeMax = (run ? 95 : 55) * D2R;
	out.q.lhip = qxyz(lt * th, 0, -2 * D2R);
	out.q.rhip = qxyz(-lt * th, 0, 2 * D2R);
	out.q.lkn = qx(-(6 * D2R + swingL * kneeMax));
	out.q.rkn = qx(-(6 * D2R + swingR * kneeMax));
	out.q.lan = qx(-lt * 10 * D2R + swingL * 15 * D2R);
	out.q.ran = qx(lt * 10 * D2R + swingR * 15 * D2R);
	const lag = 0.35; // arms ~1 frame behind
	const arm = (run ? 50 : 30) * D2R;
	const la = Math.sin(ph - lag);
	out.q.lsh = qxyz(-la * arm, 0, -5 * D2R);
	out.q.rsh = qxyz(la * arm, 0, 5 * D2R);
	out.q.lel = qx((run ? 70 : 18) * D2R + Math.max(0, -la) * 25 * D2R);
	out.q.rel = qx((run ? 70 : 18) * D2R + Math.max(0, la) * 25 * D2R);
	out.q.waist = qxyz((run ? -8 : -2) * D2R, la * (run ? 9 : 6) * D2R, 0);
	out.q.root = qxyz((run ? -12 : -5) * D2R, -la * 4 * D2R, Math.sin(ph) * 2 * D2R);
	out.q.neck = qxyz((run ? 10 : 4) * D2R + Math.abs(Math.cos(ph)) * 3 * D2R, -la * 4 * D2R, 0);
	out.rootPos.set(0, Math.abs(Math.cos(ph)) * (run ? 0.22 : 0.12) - 0.08, 0);
};

// ---------------------------------------------------------------- arm IK (hand to a target point)
const _u = new THREE.Vector3();
const _l = new THREE.Vector3();
/** shoulder + elbow rotations that put the palm on `target` (studs, torso space). side -1 = left, +1 = right. */
export const solveArm = (pivot: number[], center: number[], target: V3, side: number) => {
	const u0 = new THREE.Vector3(center[0] - pivot[0], center[1] - pivot[1] + CUT.arm.elbow, center[2] - pivot[2]);
	const l0 = new THREE.Vector3(0, -0.88 - CUT.arm.elbow, 0);
	const d = new THREE.Vector3(target[0] - pivot[0], target[1] - pivot[1], target[2] - pivot[2]);
	const want = d.length();
	const reach = (th: number) => _u.copy(u0).add(_l.copy(l0).applyQuaternion(qx(th))).length();
	let lo = 0;
	let hi = 2.6;
	if (want >= reach(0)) hi = 0;
	else if (want <= reach(2.6)) lo = 2.6;
	else
		for (let i = 0; i < 24; i++) {
			const m = (lo + hi) / 2;
			if (reach(m) > want) lo = m;
			else hi = m;
		}
	const th = (lo + hi) / 2;
	const el = qx(th);
	const v = new THREE.Vector3().copy(u0).add(_l.copy(l0).applyQuaternion(el)).normalize();
	const dn = d.clone().normalize();
	const q0 = new THREE.Quaternion().setFromUnitVectors(v, dn);
	let best = q0;
	let bs = Infinity;
	const e = new THREE.Vector3();
	for (let i = 0; i < 36; i++) {
		const q = new THREE.Quaternion().setFromAxisAngle(dn, (i / 36) * 2 * Math.PI).multiply(q0);
		e.copy(u0).applyQuaternion(q);
		// elbows hang low and a bit out/back; the forearm must not point backwards through the body
		const sc = e.y + 0.5 * -side * e.x + 0.25 * -e.z * 0;
		const hand = new THREE.Vector3(0, -1, 0).applyQuaternion(q);
		const pen = hand.z > 0.6 ? 2 : 0;
		if (sc + pen < bs) {
			bs = sc + pen;
			best = q;
		}
	}
	return {sh: best, el};
};

// ---------------------------------------------------------------- cutting the parts into pieces
type V = {p: number[]; n: number[]; uv: number[]};
const lerpV = (a: V, b: V, k: number): V => ({
	p: a.p.map((x, i) => x + (b.p[i] - x) * k),
	n: a.n.map((x, i) => x + (b.n[i] - x) * k),
	uv: a.uv.map((x, i) => x + (b.uv[i] - x) * k),
});
const clipPoly = (poly: V[], y: number, keepAbove: boolean) => {
	const out: V[] = [];
	const inside = (v: V) => (keepAbove ? v.p[1] >= y : v.p[1] <= y);
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const ia = inside(a);
		const ib = inside(b);
		if (ia) out.push(a);
		if (ia !== ib) out.push(lerpV(a, b, (y - a.p[1]) / (b.p[1] - a.p[1])));
	}
	return out;
};
/** the part of a mesh between y0 and y1 (part-local), as a non-indexed geometry with the original UVs */
export const slab = (g: Geo, y0: number, y1: number) => {
	const P: number[] = [];
	const N: number[] = [];
	const U: number[] = [];
	for (const f of g.faces) {
		let poly: V[] = f.map((i) => ({p: g.verts[i], n: g.normals[i] ?? [0, 1, 0], uv: g.uvs[i] ?? [0, 0]}));
		poly = clipPoly(poly, y0, true);
		if (poly.length >= 3) poly = clipPoly(poly, y1, false);
		for (let i = 1; i + 1 < poly.length; i++)
			for (const v of [poly[0], poly[i], poly[i + 1]]) {
				P.push(...v.p);
				N.push(...v.n);
				U.push(v.uv[0], 1 - v.uv[1]);
			}
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
	return geo;
};
/** a joint band: the textured ring of the part around y = j, slightly fatter so it covers the bend */
const band = (g: Geo, j: number, h: number) => {
	const geo = slab(g, j - h, j + h);
	geo.translate(0, -j, 0);
	geo.scale(1.02, 1, 1.02);
	return geo;
};
// part-local cut heights (each R6 limb is 2 studs, y -1..1)
export const CUT = {arm: {elbow: 0.02, wrist: -0.72}, leg: {knee: -0.02, ankle: -0.74}, torso: {waist: -0.5}};
interface Pieces {
	upper: THREE.BufferGeometry;
	lower: THREE.BufferGeometry;
	end?: THREE.BufferGeometry;
	j1: THREE.BufferGeometry;
	j2?: THREE.BufferGeometry;
}
const PIECES = new Map<string, Record<string, Pieces>>();
const piecesOf = (name: string, B: Built) => {
	let r = PIECES.get(name);
	if (r) return r;
	r = {};
	const D = B.data.parts;
	const T = D.Torso;
	const w = CUT.torso.waist;
	r.Torso = {upper: slab(T, w, 9), lower: slab(T, -9, w), j1: band(T, w, 0.32)};
	for (const k of ['Left Arm', 'Right Arm']) {
		const g = D[k];
		if (!g) continue;
		const {elbow, wrist} = CUT.arm;
		r[k] = {upper: slab(g, elbow, 9), lower: slab(g, wrist, elbow), end: slab(g, -9, wrist), j1: band(g, elbow, 0.3), j2: band(g, wrist, 0.12)};
	}
	for (const k of ['Left Leg', 'Right Leg']) {
		const g = D[k];
		if (!g) continue;
		const {knee, ankle} = CUT.leg;
		r[k] = {upper: slab(g, knee, 9), lower: slab(g, ankle, knee), end: slab(g, -9, ankle), j1: band(g, knee, 0.32), j2: band(g, ankle, 0.12)};
	}
	PIECES.set(name, r);
	return r;
};

// ---------------------------------------------------------------- feet on the ground
const _m = new THREE.Matrix4();
const _t = new THREE.Matrix4();
const _v = new THREE.Vector3();
/** lowest point of the two feet (studs, Roblox space, avatar origin) for this pose */
export const footLow = (B: Built, P: Pose, A: AnimPose) => {
	const D = B.data.parts;
	const root = new THREE.Matrix4().compose(new THREE.Vector3(A.rootPos.x, 3 + P.rootY + A.rootPos.y, A.rootPos.z), comb(P.torso, A.q.root), new THREE.Vector3(1, 1, 1));
	let low = Infinity;
	for (const [k, hip, knee, ank] of [
		['Left Leg', comb(P.ll, A.q.lhip), comb(P.lk, A.q.lkn), A.q.lan],
		['Right Leg', comb(P.rl, A.q.rhip), comb(P.rk, A.q.rkn), A.q.ran],
	] as const) {
		const p = D[k];
		if (!p) continue;
		_m.copy(root).multiply(_t.makeTranslation(p.pivot[0], p.pivot[1], p.pivot[2])).multiply(_t.makeRotationFromQuaternion(hip));
		_m.multiply(_t.makeTranslation(p.center[0] - p.pivot[0], p.center[1] - p.pivot[1], p.center[2] - p.pivot[2]));
		_m.multiply(_t.makeTranslation(0, CUT.leg.knee, 0)).multiply(_t.makeRotationFromQuaternion(knee)).multiply(_t.makeTranslation(0, -CUT.leg.knee, 0));
		_m.multiply(_t.makeTranslation(0, CUT.leg.ankle, 0)).multiply(_t.makeRotationFromQuaternion(ank)).multiply(_t.makeTranslation(0, -CUT.leg.ankle, 0));
		for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) low = Math.min(low, _v.set(x, -1, z).applyMatrix4(_m).y);
	}
	return low === Infinity ? 0 : low;
};

// ---------------------------------------------------------------- the bending avatar
const eul = new THREE.Euler();
const qE = (v: V3 | undefined) => new THREE.Quaternion().setFromEuler(eul.set(v?.[0] ?? 0, v?.[1] ?? 0, v?.[2] ?? 0));
/** pose (spring layer) rotation first, then the clip's */
const comb = (pose: V3 | undefined, clip: THREE.Quaternion) => qE(pose).multiply(clip);
const half = (q: THREE.Quaternion) => new THREE.Quaternion().slerp(q, 0.5);
const faceCache = new Map<string, THREE.Material>();
const skinCache = new Map<string, THREE.Material>();

export const RigAvatar: React.FC<{
	name: string;
	pos: V3;
	yaw: number;
	pose: Pose;
	anim: AnimPose;
	face?: string;
	size?: number;
	tilt?: V3;
	label?: React.ReactNode;
	/** things held in the right / left hand (hand-local, metres-free: studs, palm at origin) */
	rHand?: React.ReactNode;
	lHand?: React.ReactNode;
	/** things worn on the head (head-local studs, head centre at origin, face towards -z): headphones, glasses */
	headProp?: React.ReactNode;
	/** prop in upper-torso space (studs; chest front = -z): a medal round the neck */
	torsoProp?: React.ReactNode;
	/** things worn on the feet (foot-local studs, sole near y = -0.5 from the held point, toes towards -z): shoes */
	lFoot?: React.ReactNode;
	rFoot?: React.ReactNode;
	/** keep feet on the ground (default: when standing) */
	ground?: boolean;
	children?: React.ReactNode;
}> = ({name, pos, yaw, pose: P, anim: A, face, size = 1, tilt, label, rHand, lHand, headProp, torsoProp, lFoot, rFoot, ground, children}) => {
	const B = AVATARS.get(name);
	if (!B) return null;
	const D = B.data.parts;
	const h = (B.data.height ?? 1) * size;
	const pc = piecesOf(name, B);
	const faceTex = (face && FACES.get(face)) || B.defaultFace;
	const fk = face ?? `__${name}`;
	let faceMat = faceCache.get(fk);
	if (!faceMat || (faceMat as THREE.MeshStandardMaterial).map !== faceTex) {
		faceMat = new THREE.MeshStandardMaterial({map: faceTex, transparent: true, alphaTest: 0.04, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false});
		faceCache.set(fk, faceMat);
	}
	const skinMat = skinCache.get(name) ?? skinCache.set(name, new THREE.MeshStandardMaterial({color: B.skin, roughness: 0.55})).get(name)!;
	const M = B.bodyMat;
	const acc = (part: string) => B.data.accessories.map((a, i) => (a.part === part ? <mesh key={`a${i}`} geometry={B.accGeos[i]} material={B.accMats[i]} castShadow receiveShadow /> : null));
	const m = (geo: THREE.BufferGeometry | undefined, key: string) => (geo ? <mesh key={key} geometry={geo} material={M} castShadow receiveShadow /> : null);

	/** a 3-piece limb hanging from its R6 pivot */
	const limb = (k: string, top: THREE.Quaternion, mid: THREE.Quaternion, end: THREE.Quaternion, j1: number, j2: number, held?: React.ReactNode) => {
		const p = D[k];
		const s = pc[k];
		if (!p || !s) return null;
		const off: V3 = [p.center[0] - p.pivot[0], p.center[1] - p.pivot[1], p.center[2] - p.pivot[2]];
		return (
			<group key={k} position={p.pivot as V3} quaternion={top}>
				<group position={off}>
					{m(s.upper, 'u')}
					{acc(k)}
					<group position={[0, j1, 0]}>
						<mesh geometry={s.j1} material={M} quaternion={half(mid)} castShadow />
						<group quaternion={mid}>
							<group position={[0, -j1, 0]}>
								{m(s.lower, 'l')}
								<group position={[0, j2, 0]}>
									{s.j2 && <mesh geometry={s.j2} material={M} quaternion={half(end)} />}
									<group quaternion={end}>
										<group position={[0, -j2, 0]}>{m(s.end, 'e')}</group>
										{held && <group position={[0, -(j2 + 1) / 2 - 0.05, 0]}>{held}</group>}
									</group>
								</group>
							</group>
						</group>
					</group>
				</group>
			</group>
		);
	};
	const q = A.q;
	/** shoulder/elbow: FK (pose + clip), blended toward IK when a hand target has weight */
	const armQ = (k: string, sh: V3, el: V3 | undefined, csh: THREE.Quaternion, cel: THREE.Quaternion, tgt: V3 | undefined, w: number, side: number): [THREE.Quaternion, THREE.Quaternion] => {
		const a = comb(sh, csh);
		const b = comb(el, cel);
		const p = D[k];
		if (!p || !tgt || w < 0.01) return [a, b];
		const ik = solveArm(p.pivot, p.center, tgt, side);
		const ww = Math.min(1, w);
		return [a.slerp(ik.sh, ww), b.slerp(ik.el, ww)];
	};
	// standing/walking: keep the lowest foot exactly on the ground (no floating, no sinking)
	const lock = ground ?? (P.rootY > -0.5 && P.rootY < 0.3);
	const lift = lock ? -footLow(B, P, A) : 0;
	const waistY = CUT.torso.waist;
	const T = pc.Torso;
	const head = D.Head;
	return (
		<group position={pos} rotation={[0, yaw, 0]}>
			<group rotation={tilt ?? [0, 0, 0]}>
				<group rotation={[0, Math.PI, 0]} scale={STUD * h}>
					{/* root = lower torso (hips): clip translation + spring pose */}
					<group position={[A.rootPos.x, 3 + P.rootY + A.rootPos.y + lift, A.rootPos.z]} quaternion={comb(P.torso, q.root)}>
						{m(T.lower, 'lt')}
						{limb('Left Leg', comb(P.ll, q.lhip), comb(P.lk, q.lkn), q.lan, CUT.leg.knee, CUT.leg.ankle, lFoot)}
						{limb('Right Leg', comb(P.rl, q.rhip), comb(P.rk, q.rkn), q.ran, CUT.leg.knee, CUT.leg.ankle, rFoot)}
						<group position={[0, waistY, 0]}>
							<mesh geometry={T.j1} material={M} quaternion={half(comb(P.waist, q.waist))} castShadow />
							<group quaternion={comb(P.waist, q.waist)}>
								<group position={[0, -waistY, 0]}>
									{m(T.upper, 'ut')}
									{acc('Torso')}
									{torsoProp}
									{head && (
										<group position={head.pivot as V3} quaternion={comb(P.head, q.neck)}>
											<group position={[head.center[0] - head.pivot[0], head.center[1] - head.pivot[1], head.center[2] - head.pivot[2]]}>
												<mesh geometry={B.geos.Head} material={skinMat} castShadow receiveShadow />
												<mesh geometry={B.geos.Head} material={faceMat} />
												{acc('Head')}
												{headProp}
											</group>
										</group>
									)}
									{limb('Left Arm', ...armQ('Left Arm', P.la, P.le, q.lsh, q.lel, P.lh, P.hw?.[0] ?? 0, -1), q.lwr, CUT.arm.elbow, CUT.arm.wrist, lHand)}
									{limb('Right Arm', ...armQ('Right Arm', P.ra, P.re, q.rsh, q.rel, P.rh, P.hw?.[1] ?? 0, 1), q.rwr, CUT.arm.elbow, CUT.arm.wrist, rHand)}
								</group>
							</group>
						</group>
					</group>
				</group>
			</group>
			{label && <group position={[0, STUD * h * (5.0 + P.rootY) + 0.32, 0]}>{label}</group>}
			{children}
		</group>
	);
};
