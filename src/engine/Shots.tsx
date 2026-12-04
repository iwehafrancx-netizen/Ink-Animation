/**
 * An episode is a list of SHOTS. Each shot = a 3D scene + a camera move, starting on a word
 * of the voiceover. Shots dissolve into each other (like the reference style) or hard-cut.
 */
import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CamKey, CameraRig} from './three/Camera';
import {At, Timeline} from './timeline';

export interface ShotCtx {
	/** frame inside this shot (0 = first frame of the shot) */
	f: number;
	/** shot length in frames */
	dur: number;
	/** frame (relative to this shot) at which a line/word happens - use to time actions to the voice */
	at: (a: At) => number;
	/** 0..1 progress between two moments, eased; handy for walking / turning */
	between: (a: At, b: At) => number;
	/** true while the given line is being spoken */
	speaking: (lineId: string) => boolean;
}

export interface Shot {
	at: At;
	/** transition length in frames into this shot (0 = hard cut). Default 6. */
	fade?: number;
	/** how this shot comes in: soft dissolve (default), whip pan with motion blur, zoom-through, or white flash */
	trans?: 'dissolve' | 'whip' | 'zoom' | 'flash';
	/** whip direction: 1 = new shot comes from the right (camera swings right), -1 from the left */
	dir?: 1 | -1;
	cam: CamKey[];
	/** drone camera: the camera pose at absolute time t (seconds); replaces cam keys */
	pose?: (t: number) => import('./three/Camera').CamPose;
	shake?: number;
	scene: (c: ShotCtx) => React.ReactNode;
}

const ShotScene: React.FC<{shot: Shot; dur: number; start: number; tl: Timeline}> = ({shot, dur, start, tl}) => {
	const f = useCurrentFrame();
	const ctx: ShotCtx = {
		f,
		dur,
		at: (a) => tl.frame(a) - start,
		between: (a, b) => {
			const fa = tl.frame(a) - start;
			const fb = tl.frame(b) - start;
			const p = interpolate(f, [fa, Math.max(fa + 1, fb)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
			return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
		},
		speaking: (id) => {
			const s = tl.frame(id) - start;
			const e = tl.frame(`${id}$`) - start;
			return f >= s && f < e;
		},
	};
	return (
		<CameraRig keys={shot.pose ? [{...shot.pose((start + f) / tl.fps)}] : shot.cam.map((k) => (k.at !== undefined ? {...k, t: Math.min(1, Math.max(0, (tl.frame(k.at) - start) / Math.max(1, dur - 1)))} : k))} dur={dur} shake={shot.shake}>
			{shot.scene(ctx)}
		</CameraRig>
	);
};

/**
 * Wraps a shot and animates how it ENTERS (its own transition) and how it LEAVES
 * (the next shot's transition), with cheap 2D effects: whip pans with motion blur,
 * zoom-throughs, white flashes, dissolves.
 */
const Transit: React.FC<{inT: Shot['trans']; inLen: number; inDir: number; outT: Shot['trans']; outLen: number; outDir: number; dur: number; first: boolean; children: React.ReactNode}> = ({inT = 'dissolve', inLen, inDir, outT = 'dissolve', outLen, outDir, dur, first, children}) => {
	const f = useCurrentFrame();
	const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
	let opacity = 1;
	let tx = 0;
	let scale = 1;
	let blur = 0;
	let flash = 0;
	// entering
	if (!first && inLen > 0 && f < inLen) {
		const k = ease(f / inLen);
		if (inT === 'whip') {
			tx = (1 - k) * 100 * inDir;
			blur = (1 - k) * 28;
		} else if (inT === 'zoom') {
			scale = 0.55 + 0.45 * k;
			blur = (1 - k) * 18;
			opacity = Math.min(1, f / (inLen * 0.5));
		} else if (inT === 'flash') {
			flash = 1 - k;
		} else {
			opacity = f / inLen;
		}
	}
	// leaving (the next shot is coming in over the last outLen frames)
	const ox = f - (dur - outLen);
	if (outLen > 0 && ox > 0) {
		const k = Math.min(1, ox / outLen);
		if (outT === 'whip') {
			tx = -k * k * 100 * outDir;
			blur = Math.max(blur, k * 28);
		} else if (outT === 'zoom') {
			scale = 1 + k * k * 2.2;
			blur = Math.max(blur, k * 22);
		}
	}
	return (
		<AbsoluteFill style={{opacity, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateX(${tx}%) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined}}>{children}</AbsoluteFill>
			{flash > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #ffffff 0%, rgba(255,255,255,0.92) 40%, rgba(255,255,255,0.6) 100%)', opacity: flash}} />}
		</AbsoluteFill>
	);
};

export const ShotStack: React.FC<{shots: Shot[]; tl: Timeline; real?: boolean}> = ({shots, tl, real = false}) => {
	const {width, height, durationInFrames} = useVideoConfig();
	const starts = shots.map((s, i) => (i === 0 ? 0 : tl.frame(s.at)));
	return (
		<>
			{shots.map((shot, i) => {
				const start = starts[i];
				const next = shots[i + 1];
				const nextLen = next ? (next.trans === 'whip' ? next.fade ?? 7 : next.trans === 'zoom' ? next.fade ?? 8 : next.trans === 'flash' ? next.fade ?? 8 : next.fade ?? 6) : 0;
				const end = next ? starts[i + 1] + nextLen : durationInFrames;
				const dur = end - start;
				const inLen = i === 0 ? 0 : shot.trans === 'whip' ? shot.fade ?? 7 : shot.trans === 'zoom' ? shot.fade ?? 8 : shot.trans === 'flash' ? shot.fade ?? 8 : shot.fade ?? 6;
				return (
					<Sequence key={i} from={start} durationInFrames={dur} name={`Shot ${i + 1} (${String(shot.at)})`}>
						<Transit first={i === 0} inT={shot.trans} inLen={inLen} inDir={shot.dir ?? 1} outT={next?.trans} outLen={nextLen} outDir={next?.dir ?? 1} dur={dur}>
							<ThreeCanvas width={width} height={height} flat={!real} shadows={real ? 'soft' : false} gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 42, position: [0, 1.6, 6]}}>
								<ShotScene shot={shot} dur={dur} start={start} tl={tl} />
							</ThreeCanvas>
						</Transit>
					</Sequence>
				);
			})}
		</>
	);
};
