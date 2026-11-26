/**
 * Acting test: a 3D person acts out the voiceover. Body motion = idle/walk clips (copied from the Soldier rig onto
 * Michelle, same mixamo skeleton) + hand-made gestures solved with 2-bone IK (hand goes to a target, elbow bends
 * naturally), head looks, timed to the words.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {Audio, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, ICyl, InkLights, IRBox, ISphere, PaintedSky, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Shot, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/acting/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
const sec = (a: string) => tl.seconds(a);
export const ACTING_FRAMES = Math.round(14.6 * 30);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** envelope: ramps in over r, holds, ramps out */
const env = (t: number, a: number, b: number, r = 0.25) => ease(k01(t, a - r, a)) * (1 - ease(k01(t, b, b + r)));

let MICHELLE: GLTF | null = null;
let SOLDIER: GLTF | null = null;

// ---------------- where she is + which way she faces ----------------
const START: V3 = [0, 0, -40];
const BUTTON: V3 = [1.0, 0, -40.1];
const T = {
	wave: sec('a1'),
	point: sec('a2@1'),
	shrug: sec('a3@2'),
	think: sec('a4'),
	go: sec('a5@1') - 0.3,
	press: sec('a5@2'),
	wait: sec('a6'),
	ohwell: sec('a7'),
	bye: sec('a7@2'),
	leave: sec('a7$') + 0.5,
};
const PRESS_SPOT: V3 = [0.58, 0, -40.1];
const root = (t: number): {p: V3; ry: number; walk: number} => {
	const turn1 = ease(k01(t, T.go, T.go + 0.35));
	const move1 = ease(k01(t, T.go + 0.2, T.go + 1.0));
	const turn2 = ease(k01(t, T.bye - 0.6, T.bye - 0.1));
	const turn3 = ease(k01(t, T.leave, T.leave + 0.35));
	const move3 = k01(t, T.leave + 0.2, T.leave + 2.6);
	let p: V3 = [lerp(START[0], PRESS_SPOT[0], move1), 0, lerp(START[2], PRESS_SPOT[2], move1)];
	let ry = lerp(0, Math.PI / 2, turn1) * (1 - turn2);
	ry = lerp(ry, -Math.PI / 2, turn3);
	if (t > T.leave) p = [PRESS_SPOT[0] - move3 * 3.2, 0, PRESS_SPOT[2]];
	const walk = Math.max(env(t, T.go + 0.2, T.go + 1.0, 0.2), env(t, T.leave + 0.2, T.leave + 3, 0.2));
	return {p, ry, walk};
};
/** character-local (x = her left, y up, z forward) -> world */
const toWorld = (t: number, q: V3): THREE.Vector3 => {
	const {p, ry} = root(t);
	return new THREE.Vector3(p[0] + q[0] * Math.cos(ry) + q[2] * Math.sin(ry), q[1], p[2] - q[0] * Math.sin(ry) + q[2] * Math.cos(ry));
};
const BTN_TOP = new THREE.Vector3(BUTTON[0], 1.08, BUTTON[2]);

// ---------------- gestures ----------------
interface ArmGoal {
	w: number;
	target: THREE.Vector3;
	pole: THREE.Vector3;
}
const goals = (t: number, side: 'L' | 'R', shoulder: THREE.Vector3): ArmGoal[] => {
	const s = side === 'L' ? 1 : -1;
	const out: ArmGoal[] = [];
	const L = (q: V3) => toWorld(t, q);
	if (side === 'R') {
		// wave hello / goodbye: hand up, swinging side to side
		const sw = Math.sin(t * 2 * Math.PI * 2.4) * 0.09;
		out.push({w: env(t, T.wave, sec('a1$') + 0.2), target: L([-0.34 + sw, 1.7, 0.12]), pole: L([-0.7, 1.1, -0.2])});
		out.push({w: env(t, T.bye, T.leave - 0.1), target: L([-0.34 + sw, 1.7, 0.12]), pole: L([-0.7, 1.1, -0.2])});
		// thinking: hand to the chin
		out.push({w: env(t, T.think, sec('a4$') + 0.25), target: L([-0.03, 1.5, 0.15]), pole: L([-0.4, 1.05, 0.2])});
		// press the button (hand on top of the button)
		const down = Math.sin(Math.PI * k01(t, T.press + 0.25, T.press + 0.7)) * 0.012;
		out.push({w: env(t, T.press, T.press + 0.75, 0.25), target: BTN_TOP.clone().add(new THREE.Vector3(0, 0.04 - down, 0)), pole: L([-0.5, 1.0, -0.3])});
	} else {
		// point at the button: straight arm towards it
		const dir = BTN_TOP.clone().sub(shoulder).normalize();
		out.push({w: env(t, T.point, sec('a2$') + 0.3), target: shoulder.clone().add(dir.multiplyScalar(0.9)), pole: L([0.6, 1.0, -0.4])});
		// arm folded under the thinking arm
		out.push({w: env(t, T.think, sec('a4$') + 0.25), target: L([-0.06, 1.12, 0.2]), pole: L([0.45, 1.0, 0.1])});
	}
	// shrug: both hands out, palms up
	out.push({w: env(t, T.shrug, sec('a3$') + 0.2), target: L([s * 0.4, 1.02, 0.25]), pole: L([s * 0.5, 0.9, -0.4])});
	out.push({w: env(t, T.ohwell, T.bye - 0.6), target: L([s * 0.36, 1.05, 0.22]), pole: L([s * 0.5, 0.9, -0.4])});
	// "nothing happened?": both hands up
	out.push({w: env(t, T.wait, sec('a6$') + 0.3), target: L([s * 0.36, 1.45, 0.2]), pole: L([s * 0.6, 1.0, -0.2])});
	return out;
};
/** head look (yaw, pitch, roll in radians) */
const headLook = (t: number): [number, number, number] => {
	let yaw = 0;
	let pitch = 0;
	let roll = 0;
	const pt = env(t, T.point, sec('a2$') + 0.3);
	yaw += pt * 0.55;
	pitch += pt * 0.3;
	roll += env(t, T.shrug, sec('a3$') + 0.2) * 0.22;
	const th = env(t, T.think, sec('a4$') + 0.25);
	yaw += th * 0.45;
	pitch += th * -0.12;
	roll += th * -0.15;
	pitch += env(t, T.press - 0.3, T.press + 0.8) * 0.45;
	const w = env(t, T.wait, sec('a6$') + 0.3);
	yaw += w * Math.sin((t - T.wait) * 4) * 0.5;
	roll += env(t, T.ohwell, T.bye - 0.6) * 0.18;
	return [yaw, pitch, roll];
};

// ---------------- the rig ----------------
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const aim = (bone: THREE.Object3D, child: THREE.Object3D, worldTarget: THREE.Vector3) => {
	bone.updateMatrixWorld(true);
	const bp = bone.getWorldPosition(new THREE.Vector3());
	const cp = child.getWorldPosition(new THREE.Vector3());
	const cur = cp.sub(bp).normalize();
	const want = worldTarget.clone().sub(bp).normalize();
	_q1.setFromUnitVectors(cur, want);
	const bw = bone.getWorldQuaternion(new THREE.Quaternion());
	const pw = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
	bone.quaternion.copy(pw.invert().multiply(_q1.multiply(bw)));
	bone.updateMatrixWorld(true);
};
const solveArm = (arm: THREE.Object3D, fore: THREE.Object3D, hand: THREE.Object3D, g: ArmGoal) => {
	if (g.w <= 0.001) return;
	const a0 = arm.quaternion.clone();
	const f0 = fore.quaternion.clone();
	const S = arm.getWorldPosition(new THREE.Vector3());
	const E0 = fore.getWorldPosition(new THREE.Vector3());
	const H0 = hand.getWorldPosition(new THREE.Vector3());
	const a = E0.distanceTo(S);
	const b = H0.distanceTo(E0);
	const toT = g.target.clone().sub(S);
	const d = Math.min(Math.max(toT.length(), 0.05), a + b - 0.002);
	const dir = toT.normalize();
	const cosA = Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)));
	const sinA = Math.sqrt(1 - cosA * cosA);
	const pole = g.pole.clone().sub(S);
	pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
	const E = S.clone().add(dir.clone().multiplyScalar(a * cosA)).add(pole.multiplyScalar(a * sinA));
	const T2 = S.clone().add(dir.clone().multiplyScalar(d));
	aim(arm, fore, E);
	aim(fore, hand, T2);
	// blend with the animation pose
	arm.quaternion.copy(a0.slerp(arm.quaternion, g.w));
	arm.updateMatrixWorld(true);
	fore.quaternion.copy(f0.slerp(fore.quaternion, g.w));
	fore.updateMatrixWorld(true);
};
const Person: React.FC<{t: number}> = ({t}) => {
	const rig = useMemo(() => {
		const g = MICHELLE!;
		const r = SkeletonUtils.clone(g.scene) as THREE.Object3D;
		r.traverse((o) => {
			const m = o as THREE.SkinnedMesh;
			if (m.isSkinnedMesh) {
				const old = m.material as THREE.MeshStandardMaterial;
				m.material = new THREE.MeshLambertMaterial({map: old.map ?? null, color: old.color ?? new THREE.Color('#ffffff')});
				m.castShadow = true;
				m.frustumCulled = false;
			}
		});
		r.updateMatrixWorld(true);
		const bb = new THREE.Box3().setFromObject(r);
		r.scale.multiplyScalar(1.7 / (bb.max.y - bb.min.y));
		const holder = new THREE.Group();
		holder.add(r);
		const mixer = new THREE.AnimationMixer(r);
		// idle + walk from the soldier rig (rotation tracks only, so her own proportions stay)
		const clip = (name: string) => {
			const c = SOLDIER!.animations.find((a) => a.name === name)!.clone();
			c.tracks = c.tracks.filter((tr) => !tr.name.endsWith('.position') && !/Hips\.quaternion$/.test(tr.name));
			return mixer.clipAction(c);
		};
		const idle = clip('Idle');
		const walk = clip('Walk');
		idle.play();
		walk.play();
		const B = (n: string) => r.getObjectByName(`mixamorig${n}`) ?? r.getObjectByName(`mixamorig:${n}`)!;
		return {holder, r, mixer, idle, walk, B};
	}, []);
	const st = root(t);
	rig.idle.setEffectiveWeight(1 - st.walk);
	rig.walk.setEffectiveWeight(st.walk);
	rig.mixer.setTime(t);
	rig.holder.position.set(...st.p);
	rig.holder.rotation.set(0, st.ry, 0);
	rig.holder.updateMatrixWorld(true);
	// head look
	const [yaw, pitch, roll] = headLook(t);
	const head = rig.B('Head');
	head.rotateY(yaw);
	head.rotateX(pitch);
	head.rotateZ(roll);
	rig.holder.updateMatrixWorld(true);
	// arms
	for (const side of ['L', 'R'] as const) {
		const n = side === 'L' ? 'Left' : 'Right';
		const arm = rig.B(`${n}Arm`);
		const fore = rig.B(`${n}ForeArm`);
		const hand = rig.B(`${n}Hand`);
		const sh = arm.getWorldPosition(new THREE.Vector3());
		const gs = goals(t, side, sh);
		const best = gs.reduce((m, g) => (g.w > m.w ? g : m), {w: 0, target: sh, pole: sh} as ArmGoal);
		solveArm(arm, fore, hand, best);
	}
	void _v1;
	void _v2;
	void _q2;
	return <primitive object={rig.holder} />;
};

// ---------------- world ----------------
const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<ICyl p={[0, 1.1, 0]} rt={0.16} rb={0.24} h={2.2} c="#8a6236" />
		<ISphere p={[0, 3.0, 0]} rad={1.5} c="#6fae4a" />
		<ISphere p={[0.9, 2.5, 0.3]} rad={1.0} c="#79b852" />
		<ISphere p={[-0.8, 2.6, -0.2]} rad={1.05} c="#68a544" />
	</group>
);
const World: React.FC<{t: number}> = ({t}) => {
	const pressed = Math.sin(Math.PI * k01(t, T.press + 0.25, T.press + 0.7)) * 0.012;
	return (
		<group>
			<InkLights focus={[0.5, 1, -40]} area={5} sun={[3, 7, 5]} bg="#dfeaf0" sunI={1.2} />
			<PaintedSky p={[0, 40, -260]} w={900} h={300} />
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[600, 600]} c="#a9d36b" rep={[60, 60]} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -40]}>
				<planeGeometry args={[2.4, 120]} />
				<meshLambertMaterial color="#d9c39a" />
			</mesh>
			{Array.from({length: 40}, (_, i) => (
				<ICyl key={i} p={[-2.6, 0.5, -95 + i * 2.6]} rt={0.05} h={1.0} c="#a8784a" />
			))}
			<IRBox p={[-2.6, 0.75, -44]} s={[0.04, 0.08, 104]} rad={0.01} c="#b8885a" />
			<IRBox p={[-2.6, 0.35, -44]} s={[0.04, 0.08, 104]} rad={0.01} c="#b8885a" />
			{Array.from({length: 18}, (_, i) => (
				<Tree key={i} p={[(i % 2 ? 1 : -1) * (6 + hash(i) * 8), 0, -100 + i * 7]} s={0.9 + hash(i * 3) * 0.5} />
			))}
			{/* the big red button on a yellow post */}
			<group position={BUTTON}>
				<IRBox p={[0, 0.5, 0]} s={[0.2, 1.0, 0.2]} rad={0.02} c="#f2c23a" />
				<IRBox p={[0, 0.02, 0]} s={[0.34, 0.04, 0.34]} rad={0.01} c="#5d646c" />
				<ICyl p={[0, 1.01, 0]} rt={0.075} h={0.02} c="#3a3f46" />
				<ICyl p={[0, 1.045 - pressed, 0]} rt={0.055} h={0.05} c="#e0262a" />
				<IRBox p={[0, 0.72, 0.101]} s={[0.12, 0.08, 0.004]} rad={0.004} c="#141414" edges={false} />
			</group>
			<Person t={t} />
		</group>
	);
};
const C = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});
const S = (at: string | number, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, fade: 5, scene: (c) => <World t={(typeof at === 'number' ? at : sec(at)) + c.f / 30} />});
const SHOTS: Shot[] = [
	S(0, [C([0.35, 1.5, -37.3], [0, 1.25, -40], 40), C([0.25, 1.45, -37.7], [0, 1.25, -40], 40)]),
	S('a2', [C([-0.9, 1.35, -36.9], [0.45, 1.1, -40.05], 42), C([-0.7, 1.35, -37.2], [0.45, 1.1, -40.05], 42)], 'whip'),
	S('a3', [C([0.15, 1.5, -37.9], [0, 1.3, -40], 40), C([0.05, 1.48, -38.1], [0, 1.3, -40], 40)], 'zoom'),
	S('a4', [C([0.55, 1.58, -38.4], [0.05, 1.42, -40], 38), C([0.45, 1.56, -38.6], [0.05, 1.42, -40], 38)], 'zoom'),
	S('a5', [C([0.2, 1.3, -37.4], [0.6, 1.05, -40.1], 40), C([0.75, 1.3, -37.9], [0.75, 1.05, -40.1], 40)], 'whip'),
	S('a6', [C([1.9, 1.55, -38.4], [0.6, 1.3, -40.1], 40), C([1.7, 1.5, -38.6], [0.6, 1.3, -40.1], 40)], 'whip'),
	S('a7', [C([0.7, 1.45, -37.3], [0.4, 1.2, -40.1], 40), C([1.2, 1.7, -35.6], [-0.6, 1.0, -40.1], 42)], 'dissolve'),
];
const CAPS: Cap[] = timings.lines.map((l, i) => ({t0: l.start, t1: i < timings.lines.length - 1 ? timings.lines[i + 1].start : l.end + 1.5, text: l.text.toLowerCase()}));

export const ActingTest: React.FC = () => {
	const [ok, setOk] = useState(!!(MICHELLE && SOLDIER));
	const [h] = useState(() => (MICHELLE && SOLDIER ? null : delayRender('people', {timeoutInMilliseconds: 120000})));
	useEffect(() => {
		if (MICHELLE && SOLDIER) return;
		const L = new GLTFLoader();
		Promise.all([L.loadAsync(staticFile('assets/three/Michelle.glb')), L.loadAsync(staticFile('assets/three/Soldier.glb'))])
			.then(([m, s]) => {
				MICHELLE = m;
				SOLDIER = s;
				setOk(true);
				if (h !== null) continueRender(h);
			})
			.catch((e) => cancelRender(e));
	}, []);
	return (
		<InkFrame>
			{ok && <ShotStack shots={SHOTS} tl={tl} real />}
			<InkCaptions caps={CAPS} />
			<Audio src={staticFile('acting/mix.wav')} />
		</InkFrame>
	);
};
