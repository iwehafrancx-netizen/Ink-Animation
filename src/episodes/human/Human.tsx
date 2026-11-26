/**
 * Quick test: a realistic animated human (three.js example "Soldier", mixamo rig: Idle / Walk / Run)
 * drawn in the ink style: flat colours from its own textures + a pen outline that bends with the skin.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {Audio, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, ICyl, InkLights, IRBox, ISphere, ITube, PaintedSky, V3} from '../../engine/ink/Ink';
import {InkFrame} from '../../engine/ink/InkCaption';
import {Shot, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline} from '../../engine/timeline';

export const HUMAN_FRAMES = 900;
const tl = makeTimeline({duration: 30, lines: []} as never, 30);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);

// gait over time: idle -> walk -> run -> walk -> idle
const weights = (t: number) => {
	const w = ease(k01(t, 3.6, 4.4)) * (1 - ease(k01(t, 15.6, 16.4))) + ease(k01(t, 23.6, 24.4)) * (1 - ease(k01(t, 27.0, 27.8)));
	const r = ease(k01(t, 15.6, 16.4)) * (1 - ease(k01(t, 23.6, 24.4)));
	return {idle: Math.max(0, 1 - w - r), walk: w, run: r};
};
const Z: number[] = [0];
for (let i = 0; i < 920; i++) {
	const w = weights(i / 30);
	Z.push(Z[i] + (w.walk * 1.35 + w.run * 3.9) / 30);
}
const posZ = (t: number) => {
	const f = Math.max(0, Math.min(Z.length - 2, t * 30));
	const i = Math.floor(f);
	return Z[i] + (Z[i + 1] - Z[i]) * (f - i);
};
const START: V3 = [0, 0, -40];
const charAt = (t: number): V3 => [START[0], 0, START[2] + 0 * posZ(t)];

const hullMat = (thick: number) => {
	const m = new THREE.MeshBasicMaterial({color: '#2a2622', side: THREE.BackSide});
	m.onBeforeCompile = (sh) => {
		sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `transformed += normalize(objectNormal) * ${thick.toFixed(3)};\n#include <project_vertex>`);
	};
	return m;
};
let SOLDIER: GLTF | null = null;
const InkHuman: React.FC<{t: number}> = ({t}) => {
	const gltf = SOLDIER;
	const rig = useMemo(() => {
		if (!gltf) return null;
		const root = SkeletonUtils.clone(gltf.scene) as THREE.Object3D;
		const skinned: THREE.SkinnedMesh[] = [];
		root.traverse((o) => {
			const m = o as THREE.SkinnedMesh;
			if (m.isSkinnedMesh) skinned.push(m);
		});
		for (const m of skinned) {
			const old = m.material as THREE.MeshStandardMaterial;
			m.material = new THREE.MeshLambertMaterial({map: old.map ?? null, color: old.color ?? new THREE.Color('#ffffff'), transparent: old.transparent, opacity: old.opacity});
			m.castShadow = true;
			m.frustumCulled = false;
			m.geometry.computeBoundingBox();
			const gh = m.geometry.boundingBox!.max.y - m.geometry.boundingBox!.min.y;
			if (!old.transparent) {
				const h = new THREE.SkinnedMesh(m.geometry, hullMat(gh * 0.0032));
				h.bind(m.skeleton, m.bindMatrix);
				h.position.copy(m.position);
				h.quaternion.copy(m.quaternion);
				h.scale.copy(m.scale);
				h.frustumCulled = false;
				m.parent!.add(h);
			}
		}
		// normalise to a 1.7 m tall person standing on the ground
		root.updateMatrixWorld(true);
		const bb = new THREE.Box3().setFromObject(root);
		const sc = 1.7 / (bb.max.y - bb.min.y);
		root.scale.multiplyScalar(sc);
		const mixer = new THREE.AnimationMixer(root);
		const acts: Record<string, THREE.AnimationAction> = {};
		for (const c of gltf.animations) {
			const a = mixer.clipAction(c);
			a.play();
			acts[c.name] = a;
		}
		return {root, mixer, acts};
	}, [gltf]);
	if (!rig) return <ISphere p={[charAt(t)[0], 1, charAt(t)[2]]} rad={0.3} c={gltf ? '#00ff00' : '#ff0000'} />;
	rig.acts.TPose.setEffectiveWeight(0);
	rig.acts.SambaDance.setEffectiveWeight(1);
	rig.mixer.setTime(t);
	const p = charAt(t);
	rig.root.position.set(...p);
	return <primitive object={rig.root} />;
};

const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<ICyl p={[0, 1.1, 0]} rt={0.16} rb={0.24} h={2.2} c="#8a6236" />
		<ISphere p={[0, 3.0, 0]} rad={1.5} c="#6fae4a" />
		<ISphere p={[0.9, 2.5, 0.3]} rad={1.0} c="#79b852" />
		<ISphere p={[-0.8, 2.6, -0.2]} rad={1.05} c="#68a544" />
	</group>
);
const World: React.FC<{t: number}> = ({t}) => {
	const c = charAt(t);
	return (
		<group>
			<InkLights focus={[c[0], 1, c[2]]} area={6} sun={[3, 7, 5]} bg="#dfeaf0" sunI={1.2} />
			<PaintedSky p={[0, 40, -260]} w={900} h={300} />
			<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[600, 600]} c="#a9d36b" rep={[60, 60]} />
			{/* dirt path */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -4]}>
				<planeGeometry args={[2.2, 120]} />
				<meshLambertMaterial color="#d9c39a" />
			</mesh>
			{/* fence along the path */}
			{Array.from({length: 40}, (_, i) => (
				<ICyl key={i} p={[-2.4, 0.5, -55 + i * 2.6]} rt={0.05} h={1.0} c="#a8784a" />
			))}
			<IRBox p={[-2.4, 0.75, -4]} s={[0.04, 0.08, 104]} rad={0.01} c="#b8885a" />
			<IRBox p={[-2.4, 0.35, -4]} s={[0.04, 0.08, 104]} rad={0.01} c="#b8885a" />
			{Array.from({length: 18}, (_, i) => (
				<Tree key={i} p={[(i % 2 ? 1 : -1) * (6 + hash(i) * 8), 0, -60 + i * 7]} s={0.9 + hash(i * 3) * 0.5} />
			))}
			{Array.from({length: 30}, (_, i) => (
				<ISphere key={i} p={[(hash(i * 2.1) - 0.5) * 20, 0.05, -60 + hash(i * 4.3) * 110]} sc={[1.4, 0.5, 1]} rad={0.12 + hash(i) * 0.18} c="#b8b4aa" />
			))}
			<InkHuman t={t} />
		</group>
	);
};
const at = (t: number, off: V3, look: V3 = [0, 1.2, 0], fov = 40): CamKey => {
	const c = charAt(t);
	return {pos: [c[0] + off[0], off[1], c[2] + off[2]], look: [c[0] + look[0], look[1], c[2] + look[2]], fov, at: t};
};
const S = (t0: number, cam: CamKey[], trans?: Shot['trans']): Shot => ({at: t0, cam, trans, fade: 6, scene: (c) => <World t={t0 + c.f / 30} />});
const SHOTS: Shot[] = [
	// wide: a person dancing on the farm path
	S(0, [at(0, [3.2, 1.6, 6.5], [0, 1.0, 0], 40), at(6, [2.0, 1.4, 4.6], [0, 1.0, 0], 40)]),
	// full body, orbit round her
	S(6, [at(6, [2.4, 1.3, 1.6], [0, 0.95, 0], 40), at(13, [-2.2, 1.4, 2.0], [0, 0.95, 0], 40)], 'whip'),
	// close-up: face and shoulders
	S(13, [at(13, [0.7, 1.5, 1.9], [0, 1.3, 0], 40), at(19, [-0.6, 1.45, 1.8], [0, 1.3, 0], 40)], 'zoom'),
	// low angle hero
	S(19, [at(19, [1.6, 0.35, 2.0], [0, 1.1, 0], 44), at(25, [-1.4, 0.4, 2.2], [0, 1.1, 0], 44)], 'whip'),
	// pull back to the whole scene
	S(25, [at(25, [1.2, 1.4, 2.6], [0, 1.0, 0], 40), at(30, [5, 3, 10], [0, 1.0, 0], 40)], 'dissolve'),
];
export const HumanTest: React.FC = () => {
	const [ok, setOk] = useState(!!SOLDIER);
	const [h] = useState(() => (SOLDIER ? null : delayRender('soldier model', {timeoutInMilliseconds: 120000})));
	useEffect(() => {
		if (SOLDIER) return;
		new GLTFLoader().load(
			staticFile('assets/three/Michelle.glb'),
			(g) => {
				SOLDIER = g;
				setOk(true);
				if (h !== null) continueRender(h);
			},
			undefined,
			(e) => cancelRender(e instanceof Error ? e : new Error(String(e))),
		);
	}, []);
	return (
		<InkFrame>
			{ok && <ShotStack shots={SHOTS} tl={tl} real />}
			<Audio src={staticFile('human/sound.wav')} />
		</InkFrame>
	);
};
