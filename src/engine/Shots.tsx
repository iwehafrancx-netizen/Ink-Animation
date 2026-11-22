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
	/** dissolve length in frames into this shot (0 = hard cut). Default 6. */
	fade?: number;
	cam: CamKey[];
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
		<CameraRig keys={shot.cam.map((k) => (k.at !== undefined ? {...k, t: Math.min(1, Math.max(0, (tl.frame(k.at) - start) / Math.max(1, dur - 1)))} : k))} dur={dur} shake={shot.shake}>
			{shot.scene(ctx)}
		</CameraRig>
	);
};

const Fade: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const f = useCurrentFrame();
	const opacity = frames > 0 ? interpolate(f, [0, frames], [0, 1], {extrapolateRight: 'clamp'}) : 1;
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

export const ShotStack: React.FC<{shots: Shot[]; tl: Timeline; real?: boolean}> = ({shots, tl, real = false}) => {
	const {width, height, durationInFrames} = useVideoConfig();
	const starts = shots.map((s, i) => (i === 0 ? 0 : tl.frame(s.at)));
	return (
		<>
			{shots.map((shot, i) => {
				const start = starts[i];
				const next = shots[i + 1];
				const end = next ? starts[i + 1] + (next.fade ?? 6) : durationInFrames;
				const dur = end - start;
				return (
					<Sequence key={i} from={start} durationInFrames={dur} name={`Shot ${i + 1} (${String(shot.at)})`}>
						<Fade frames={i === 0 ? 0 : shot.fade ?? 6}>
							<ThreeCanvas width={width} height={height} flat={!real} shadows={real ? 'soft' : false} gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 42, position: [0, 1.6, 6]}}>
								<ShotScene shot={shot} dur={dur} start={start} tl={tl} />
							</ThreeCanvas>
						</Fade>
					</Sequence>
				);
			})}
		</>
	);
};
