/** Character sheet for approval: the redesigned avatars (lineup, face close-up, turnaround + walk). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HatchCatcher, IBox, V3} from '../../engine/ink/Ink';
import {InkFrame} from '../../engine/ink/InkCaption';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import {AV, Avatar} from './Avatar';
import {Face, Lights, SkyDome} from './InkStory';

export const AVTEST_FRAMES = 6 * 30;
const tl = makeTimeline({duration: 6, lines: []} as Timings, 30);
const g = (c: ShotCtx) => c.f / 30;
const Ground: React.FC<{focus: V3}> = ({focus}) => (
	<>
		<Lights tod="day" focus={focus} area={5} />
		<SkyDome tod="day" />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[40, 40]} c="#8cc45e" rep={[8, 8]} />
	</>
);
const LINE: [keyof typeof AV, Face][] = [['dad', 'smile'], ['mom', 'smile'], ['hale', 'worried'], ['girl', 'laugh'], ['leo', 'smile'], ['boy', 'smile']];
const FACES: Face[] = ['smile', 'shock', 'sad', 'cry', 'laugh', 'creepy'];
const shots: Shot[] = [
	{at: 0, cam: [{pos: [0.3, 2.0, 9.0], look: [0.3, 1.8, -0.4], fov: 46}, {pos: [0.3, 1.95, 8.2], look: [0.3, 1.8, -0.4], fov: 46}], scene: (c) => (
		<>
			<Ground focus={[0, 0, 0]} />
			<IBox p={[0.75, 0.3, -1.1]} s={[5.2, 0.6, 1.0]} c="#c9a77c" />
			{LINE.map(([k, f], i) => (
				<Avatar key={k} look={AV[k]} pos={[((i % 3) - 1) * 1.5 + (i < 3 ? 0.75 : 0), i < 3 ? 0.6 : 0, i < 3 ? -1.1 : 0.4]} yaw={(1 - (i % 3)) * 0.1} face={f} t={g(c)} seed={i} num={k === 'leo' ? '1' : undefined} />
			))}
		</>
	)},
	{at: 2, trans: 'whip', cam: [{pos: [0.35, 1.78, 1.25], look: [0, 1.74, 0], fov: 40}, {pos: [0.3, 1.78, 1.1], look: [0, 1.74, 0], fov: 40}], scene: (c) => (
		<>
			<Ground focus={[0, 0, 0]} />
			<Avatar look={AV.leo} pos={[0, 0, 0]} face={FACES[Math.min(5, Math.floor(g(c) / 0.33))]} t={g(c)} seed={1} />
		</>
	)},
	{at: 4, trans: 'zoom', cam: [{pos: [0, 1.3, 3.6], look: [0, 1.1, 0], fov: 46}, {pos: [0, 1.3, 3.3], look: [0, 1.1, 0], fov: 46}], scene: (c) => (
		<>
			<Ground focus={[0, 0, 0]} />
			<Avatar look={AV.leo} pos={[-0.7, 0, 0]} yaw={g(c) * 3.2} face="smile" t={g(c)} seed={1} />
			<Avatar look={AV.pony} pos={[0.75, 0, 0.2]} yaw={-0.5} walk={g(c) * 7} walkAmp={1} face="smile" t={g(c)} seed={7} />
		</>
	)},
];
export const AvatarTest: React.FC = () => (
	<InkFrame>
		<AbsoluteFill>
			<ShotStack shots={shots} tl={tl} real />
		</AbsoluteFill>
	</InkFrame>
);
