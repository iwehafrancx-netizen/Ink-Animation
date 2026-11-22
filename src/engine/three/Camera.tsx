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
	/** 0..1 position of this key inside the shot; default = evenly spread */
	t?: number;
	/** or: reach this key exactly when a line/word is spoken (e.g. 'ammo@1') */
	at?: string | number;
}

export interface CamPose {
	pos: V3;
	look: V3;
	fov: number;
}

const ease = Easing.bezier(0.33, 0, 0.67, 1);

export const camAt = (keys: CamKey[], frame: number, dur: number): CamPose => {
	if (keys.length === 1) return {pos: keys[0].pos, look: keys[0].look, fov: keys[0].fov ?? 42};
	const ts = keys.map((k, i) => k.t ?? i / (keys.length - 1));
	const p = Math.min(1, Math.max(0, frame / Math.max(1, dur - 1)));
	let i = 0;
	while (i < keys.length - 2 && p > ts[i + 1]) i++;
	const a = keys[i];
	const b = keys[i + 1];
	const local = ease(interpolate(p, [ts[i], ts[i + 1]], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const mix = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * local, x[1] + (y[1] - x[1]) * local, x[2] + (y[2] - x[2]) * local];
	return {pos: mix(a.pos, b.pos), look: mix(a.look, b.look), fov: (a.fov ?? 42) + ((b.fov ?? 42) - (a.fov ?? 42)) * local};
};

const CamCtx = createContext<CamPose>({pos: [0, 1.6, 6], look: [0, 1.2, 0], fov: 42});
export const useCam = () => useContext(CamCtx);

/** Puts the Three.js camera where the keyframes say for the current frame. */
export const CameraRig: React.FC<{keys: CamKey[]; dur: number; shake?: number; children?: React.ReactNode}> = ({keys, dur, shake = 0, children}) => {
	const frame = useCurrentFrame();
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const pose = camAt(keys, frame, dur);
	// gentle handheld drift on every shot (a living camera), plus optional impact shake
	const hx = Math.sin(frame / 37) * 0.012 + Math.sin(frame / 13 + 1) * 0.004;
	const hy = Math.sin(frame / 41 + 2) * 0.009 + Math.sin(frame / 11) * 0.003;
	const sx = (shake ? Math.sin(frame * 2.3) * shake : 0) + hx;
	const sy = (shake ? Math.cos(frame * 3.1) * shake : 0) + hy;
	camera.position.set(pose.pos[0] + sx, pose.pos[1] + sy, pose.pos[2]);
	camera.fov = pose.fov;
	camera.near = 0.05;
	camera.far = 400;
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
