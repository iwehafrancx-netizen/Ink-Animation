/**
 * Word-by-word captions: 1-3 words at a time, big white text with a thick black outline,
 * synced to the voice. Numbers get highlighted.
 */
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Timings} from './timeline';

interface Chunk {
	text: string;
	start: number;
	end: number;
}

const MAX_CHARS = 13;

export const buildChunks = (t: Timings): Chunk[] => {
	const chunks: Chunk[] = [];
	for (const line of t.lines) {
		let cur: {words: string[]; start: number; end: number} | null = null;
		for (const w of line.words) {
			const txt = w.text.replace(/\.\.\.$/, '');
			if (cur && (cur.words.join(' ').length + txt.length + 1 > MAX_CHARS || /[,.?!]$/.test(cur.words[cur.words.length - 1]))) {
				chunks.push({text: cur.words.join(' '), start: cur.start, end: cur.end});
				cur = null;
			}
			if (!cur) cur = {words: [], start: w.start, end: w.end};
			cur.words.push(txt);
			cur.end = w.end;
		}
		if (cur) chunks.push({text: cur.words.join(' '), start: cur.start, end: cur.end});
	}
	// keep each chunk on screen until the next one appears (no flicker), unless there is a long pause
	for (let i = 0; i < chunks.length - 1; i++) {
		const gap = chunks[i + 1].start - chunks[i].end;
		chunks[i].end = gap < 0.7 ? chunks[i + 1].start : chunks[i].end + 0.25;
	}
	if (chunks.length) chunks[chunks.length - 1].end += 0.5;
	return chunks;
};

const isHighlight = (word: string) => /\d/.test(word);

export const Captions: React.FC<{timings: Timings; top?: string; size?: number; stroke?: number; highlight?: boolean}> = ({timings, top = '61%', size = 96, stroke = 18, highlight = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chunks = React.useMemo(() => buildChunks(timings), [timings]);
	const t = frame / fps;
	const c = chunks.find((ch) => t >= ch.start && t < ch.end);
	if (!c) return null;
	const local = frame - Math.round(c.start * fps);
	const pop = spring({frame: local, fps, config: {damping: 14, stiffness: 260, mass: 0.6}});
	const scale = interpolate(pop, [0, 1], [0.82, 1]);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					top,
					left: 60,
					right: 60,
					textAlign: 'center',
					transform: `translateY(-50%) scale(${scale})`,
					fontFamily: 'Montserrat',
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1.05,
					color: '#ffffff',
					WebkitTextStroke: `${stroke}px #111`,
					paintOrder: 'stroke fill',
					textShadow: '0 8px 0 rgba(0,0,0,0.35)',
					letterSpacing: -1,
				}}
			>
				{c.text.split(' ').map((w, i) => (
					<span key={i} style={{color: highlight && isHighlight(w) ? '#ffd23f' : '#ffffff'}}>
						{w}
						{i < c.text.split(' ').length - 1 ? ' ' : ''}
					</span>
				))}
			</div>
		</AbsoluteFill>
	);
};
