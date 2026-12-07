/**
 * Camera moves. Every shot in this style is a slow push-in (or pan) between keyframes.
 */
import {useThree} from '@react-three/fiber';
import React, {createContext, useContext} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';

export type V3 = [number, number, number];

export interface CamKey {
	pos: V3;
	look: V3;
	fov?: number;
	/** optional near clip (m): hides everything closer, e.g. corn between the lens and the actors */
	near?: number;
	/** 0..1 position of this key inside the shot; default = evenly spread */
	t?: number;
	/** or: reach this key exactly when a line/word is spoken (e.g. 'ammo@1') */
	at?: string | number;
}

export interface CamPose {
	pos: V3;
	look: V3;
	fov: number;
	near?: number;
}

/**
 * ONE SMOOTH MOVE through all keys: a time-based Hermite (Catmull-Rom) spline.
 * The camera eases in at the first key and out at the last key, and glides THROUGH the
 * keys in between at continuous speed (no stop-and-go "little by little" steps).
 * To make the camera stop at a key, repeat that key (same pos/look) at a later time.
 */
export const camAt = (keys: CamKey[], frame: number, dur: number): CamPose => {
	if (keys.length === 1) return {pos: keys[0].pos, look: keys[0].look, fov: keys[0].fov ?? 42};
	const ts = keys.map((k, i) => k.t ?? i / (keys.length - 1));
	const p = Math.min(1, Math.max(0, frame / Math.max(1, dur - 1)));
	const n = keys.length;
	if (p <= ts[0]) return {pos: keys[0].pos, look: keys[0].look, fov: keys[0].fov ?? 42};
	if (p >= ts[n - 1]) return {pos: keys[n - 1].pos, look: keys[n - 1].look, fov: keys[n - 1].fov ?? 42};
	let i = 0;
	while (i < n - 2 && p > ts[i + 1]) i++;
	const h = Math.max(1e-4, ts[i + 1] - ts[i]);
	const u = (p - ts[i]) / h;
	const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
	const h10 = u ** 3 - 2 * u ** 2 + u;
	const h01 = -2 * u ** 3 + 3 * u ** 2;
	const h11 = u ** 3 - u ** 2;
	// tangent (per unit time) at key j: zero at the ends, central difference inside
	const tan = (get: (k: CamKey) => number, j: number) => {
		if (j <= 0 || j >= n - 1) return 0;
		return (get(keys[j + 1]) - get(keys[j - 1])) / Math.max(1e-4, ts[j + 1] - ts[j - 1]);
	};
	const herm = (get: (k: CamKey) => number) => h00 * get(keys[i]) + h10 * h * tan(get, i) + h01 * get(keys[i + 1]) + h11 * h * tan(get, i + 1);
	const v3 = (sel: 'pos' | 'look'): V3 => [herm((k) => k[sel][0]), herm((k) => k[sel][1]), herm((k) => k[sel][2])];
	return {pos: v3('pos'), look: v3('look'), fov: herm((k) => k.fov ?? 42)};
};
void Easing;
void interpolate;

const CamCtx = createContext<CamPose>({pos: [0, 1.6, 6], look: [0, 1.2, 0], fov: 42});
export const useCam = () => useContext(CamCtx);

/** Puts the Three.js camera where the keyframes say for the current frame. */
export const CameraRig: React.FC<{keys: CamKey[]; dur: number; shake?: number; children?: React.ReactNode}> = ({keys, dur, shake = 0, children}) => {
	const frame = useCurrentFrame();
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const pose = camAt(keys, frame, dur);
	// gentle handheld drift on every shot (a living camera), plus optional impact shake
	const hx = Math.sin(frame / 53) * 0.004;
	const hy = Math.sin(frame / 61 + 2) * 0.003;
	const sx = (shake ? Math.sin(frame * 2.3) * shake : 0) + hx;
	const sy = (shake ? Math.cos(frame * 3.1) * shake : 0) + hy;
	camera.position.set(pose.pos[0] + sx, pose.pos[1] + sy, pose.pos[2]);
	camera.fov = pose.fov;
	// near plane follows the shot distance so huge pull-backs keep crisp depth, close-ups keep 5 cm
	const dist = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
	camera.near = keys.length === 1 && keys[0].near ? keys[0].near : Math.min(3, Math.max(0.05, dist * 0.008));
	camera.far = Math.max(2400, Math.min(4000, dist * 10));
	camera.updateProjectionMatrix();
	camera.lookAt(pose.look[0] + sx, pose.look[1] + sy, pose.look[2]);
	return <CamCtx.Provider value={pose}>{children}</CamCtx.Provider>;
};

/**
 * Camera keys that ORBIT around a point between two moments (seconds or 'line@word').
 * a0/a1 = start/end angle in radians (0 = in front, +z side), r = distance, h = camera height.
 */
export const orbitKeys = (center: V3, r: number, h: number, a0: number, a1: number, from: number, to: number, n = 6, fov = 50, lookY?: number): CamKey[] =>
	Array.from({length: n + 1}, (_, i) => {
		const u = i / n;
		const a = a0 + (a1 - a0) * u;
		return {pos: [center[0] + Math.sin(a) * r, h, center[2] + Math.cos(a) * r] as V3, look: [center[0], lookY ?? center[1], center[2]] as V3, fov, at: from + (to - from) * u};
	});
