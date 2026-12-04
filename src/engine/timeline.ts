/** Helpers to turn the voiceover timings into frame numbers. */

export interface Word {
	text: string;
	start: number;
	end: number;
}
export interface Line {
	id: string;
	text: string;
	start: number;
	end: number;
	words: Word[];
}
export interface Timings {
	duration: number;
	lines: Line[];
}

/**
 * A time reference used to schedule shots and actions:
 *   'lineId'      -> when that line starts
 *   'lineId@3'    -> when word #3 (0-based) of that line starts
 *   'lineId$'     -> when that line ends
 *   number        -> seconds
 */
export type At = string | number;

export const makeTimeline = (t: Timings, fps: number) => {
	const byId = new Map(t.lines.map((l) => [l.id, l]));
	const seconds = (at: At): number => {
		if (typeof at === 'number') return at;
		const [id, rest] = at.split(/(?=[@$])/);
		const line = byId.get(id);
		if (!line) throw new Error(`Unknown line id "${id}" in "${at}"`);
		if (!rest) return line.start;
		if (rest === '$') return line.end;
		const idx = Number(rest.slice(1));
		const w = line.words[Math.min(idx, line.words.length - 1)];
		return w.start;
	};
	return {
		seconds,
		frame: (at: At) => Math.round(seconds(at) * fps),
		totalFrames: Math.ceil(t.duration * fps),
		fps,
		lines: t.lines,
	};
};
export type Timeline = ReturnType<typeof makeTimeline>;
