/**
 * "IShowSpeed Gives You 7 Days" (Dec 2026) - long-form 16:9, 1280x720, 60 fps, ~14:45.
 * Places live in their own files (Home, School, Lake, Ice, Grandma); each registers its actors + shots into core.
 * Captions: Bloxtown playbook style (one word, sentence case, cream-yellow, three quarters down).
 * Day cards fill the silent gaps before "Day N."; a small DAY n/7 counter stays in the corner during each day.
 */
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {RbxLoader} from '../../engine/roblox/Rbx';
import {loadClips} from '../../engine/roblox/Rig';
import {MODEL, ModelLoader} from '../../engine/roblox/Models';
import {ShotStack} from '../../engine/Shots';
import {makeTimeline} from '../../engine/timeline';
import {InkFrame} from '../../engine/ink/InkCaption';
import {ALL, cl, END, FPS, LS, SHOT_INFO, SHOTS, TT} from './core';
import './Home';
import './School';
import './LakeDay';
import './Ice';
import './Grandma';
import './Final';
import FILES from './facefiles.json';

export const D7_FPS = FPS;
export const D7_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({duration: END, lines: []}, FPS);
SHOTS.sort((a, b) => (a.at as number) - (b.at as number));

const WORDS = TT.lines.flatMap((l) => l.words.map((w) => ({...w})));
const clean = (s: string) => s.replace(/[",;:.]+$/g, '').replace(/^["]+/, '');
const Caption: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const w = WORDS.find((x) => t >= x.start - 0.02 && t < x.end);
	if (!w) return null;
	const age = t - w.start;
	const s = age < 0.06 ? 0.85 + (age / 0.06) * 0.2 : age < 0.1 ? 1.05 - ((age - 0.06) / 0.04) * 0.05 : 1;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: 720 * 0.73, left: 0, right: 0, textAlign: 'center', transform: `scale(${s})`}}>
				<span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: '#fff1b0', WebkitTextStroke: '6px #2a1a10', paintOrder: 'stroke fill', textShadow: '0 4px 6px rgba(0,0,0,0.45)', letterSpacing: 0.5}}>{clean(w.text)}</span>
			</div>
		</AbsoluteFill>
	);
};
const DAYS = ['n101', 'n201', 'n301', 'n401', 'n501', 'n601', 'n701'].map((id) => LS(id));
const PLACES = ['School', 'The lake', 'The ice cream truck', "Grandma's village", 'Snow', 'The plan', 'Midnight'];
const DayOverlay: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	let day = -1;
	DAYS.forEach((s, i) => {
		if (t >= s - 2.4) day = i;
	});
	if (t >= LS('n801') - 0.5) day = -1;
	const out: React.ReactNode[] = [];
	if (day >= 0) {
		const s = DAYS[day];
		const card = t >= s - 2.35 && t < s + 0.1;
		if (card) {
			const a = cl((t - (s - 2.35)) / 0.25) * (1 - cl((t - (s - 0.15)) / 0.25));
			out.push(
				<AbsoluteFill key="card" style={{backgroundColor: `rgba(8,6,12,${0.86 * a})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
					<div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: '#fff1b0', opacity: a, WebkitTextStroke: '8px #2a1a10', paintOrder: 'stroke fill', transform: `scale(${0.9 + 0.1 * a})`}}>Day {day + 1}</div>
					<div style={{display: 'flex', gap: 14, marginTop: 10, opacity: a}}>
						{Array.from({length: 7}, (_, i) => (
							<div key={i} style={{width: 26, height: 26, borderRadius: 13, background: i < day ? '#c8241e' : i === day ? '#fff1b0' : 'rgba(255,255,255,0.25)', border: '3px solid #2a1a10'}} />
						))}
					</div>
					<div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: '#ffffff', marginTop: 16, opacity: a * 0.9}}>{PLACES[day]}</div>
				</AbsoluteFill>,
			);
		} else {
			out.push(
				<div key="badge" style={{position: 'absolute', top: 18, left: 20, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: '#fff1b0', WebkitTextStroke: '4px #2a1a10', paintOrder: 'stroke fill'}}>
					DAY {day + 1}/7
				</div>,
			);
		}
	}
	const fadeOut = cl((t - (END - 1.2)) / 1.0);
	if (fadeOut > 0) out.push(<AbsoluteFill key="fo" style={{backgroundColor: `rgba(0,0,0,${fadeOut})`}} />);
	return <AbsoluteFill style={{pointerEvents: 'none'}}>{out}</AbsoluteFill>;
};

const ClipGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [h] = React.useState(() => delayRender('clips'));
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		loadClips().then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
const AVATAR_LIST = [...new Set(Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)))];
const MODELS = [MODEL.fence, MODEL.mailbox, MODEL.trash, MODEL.bush, MODEL.flowerBed, MODEL.bench, MODEL.lamp, MODEL.picnic, MODEL.flowerBush, MODEL.desk, MODEL.clock, MODEL.bookshelf, MODEL.pine, MODEL.snowman, MODEL.trophy, MODEL.vending];
export const Days7: React.FC = () => (
	<InkFrame>
		<ClipGate>
			<ModelLoader ids={MODELS}>
				<RbxLoader avatars={AVATAR_LIST} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
					<AbsoluteFill style={{backgroundColor: '#0b1230'}}>
						<ShotStack shots={SHOTS} tl={tl} real />
						<Caption />
						<DayOverlay />
					</AbsoluteFill>
				</RbxLoader>
			</ModelLoader>
		</ClipGate>
	</InkFrame>
);
export const __DBG = {ALL, SHOTS, SHOT_INFO};
