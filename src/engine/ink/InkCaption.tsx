/**
 * Captions in the ink-explainer style: short lowercase phrases at the TOP of the frame, heavy black font,
 * each letter wipes in (fade + slight rise) one after another. Red = problem/warning, blue = numbers.
 */
import '@fontsource/montserrat/900.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';

export type CapColor = 'black' | 'red' | 'blue';
export interface Cap {
	t0: number;
	t1: number;
	text: string;
	color?: CapColor;
	big?: boolean;
	/** second row (stacked under the first) */
	row?: 0 | 1;
}
const COL: Record<CapColor, string> = {black: '#141414', red: '#e0262a', blue: '#2a3ad8'};

export const InkCaptions: React.FC<{caps: Cap[]; top?: number}> = ({caps, top = 0.075}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = frame / fps;
	const live = caps.filter((c) => t >= c.t0 && (t < c.t1 || (t < c.t1 + 0.2 && !caps.some((o) => o !== c && (o.row ?? 0) === (c.row ?? 0) && t >= o.t0 && t < o.t1))));
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{live.map((c, ci) => {
				const size = (c.big ? 0.092 : 0.064) * width;
				const out = Math.max(0, Math.min(1, (t - c.t1) / 0.2));
				const chars = c.text.split('');
				return (
					<div
						key={ci + c.text}
						style={{
							position: 'absolute',
							top: height * top + (c.row ?? 0) * 0.092 * width * 1.12,
							left: 0,
							right: 0,
							textAlign: 'center',
							fontFamily: 'Montserrat',
							fontWeight: 900,
							fontSize: size,
							letterSpacing: -0.02 * size,
							color: COL[c.color ?? 'black'],
							opacity: 1 - out,
							textShadow: c.color === 'black' || !c.color ? '0 0 6px rgba(255,255,255,0.55)' : '0 0 6px rgba(255,255,255,0.7)',
						}}
					>
						{chars.map((ch, i) => {
							const k = Math.max(0, Math.min(1, (t - c.t0 - i * 0.028) / 0.12));
							return (
								<span key={i} style={{opacity: k, display: 'inline-block', transform: `translateY(${(1 - k) * 0.12 * size}px)`, filter: k < 1 ? `blur(${(1 - k) * 3}px)` : undefined, whiteSpace: 'pre'}}>
									{ch}
								</span>
							);
						})}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/** Frame without vignette (the ink look is clean and flat); waits for the caption font. */
export const InkFrame: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [handle] = useState(() => delayRender('Loading fonts'));
	const [ready, setReady] = useState(false);
	useEffect(() => {
		document.fonts
			.load('900 80px Montserrat')
			.then(() => document.fonts.ready)
			.then(() => {
				setReady(true);
				continueRender(handle);
			});
	}, [handle]);
	return <AbsoluteFill style={{backgroundColor: '#e9eef0'}}>{ready ? children : null}</AbsoluteFill>;
};
