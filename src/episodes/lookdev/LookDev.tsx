import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CameraRig} from '../../engine/three/Camera';
import {FarmSet, TentSet} from '../../engine/real/Sets';
import {Stick, EmuR} from '../../engine/real/Actors';
import {SLook} from '../../engine/draw/stickman';
import {EpisodeFrame} from '../../engine/EpisodeFrame';

const MER: SLook = {shirt:'#8a7a4c',outfit:'officer',hair:'short',hairColor:'#4a3020',hat:'peaked',mustache:true};
const SOLA: SLook = {shirt:'#a68c5a',outfit:'army',hair:'mop',hairColor:'#6b3f1f',hat:'slouch'};
const SOLB: SLook = {shirt:'#9c8656',outfit:'army',hair:'mop',hairColor:'#2a1d14',hat:'slouch'};

const Shot: React.FC<{i: number}> = ({i}) => (
	<ThreeCanvas width={1080} height={1920} shadows="soft" gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 42, position: [0, 1.6, 6]}}>
		{i === 0 && (
			<CameraRig dur={30} keys={[{pos: [0.3, 1.6, 6.2], look: [0, 1.35, 0]}]}>
				<FarmSet time="golden" clear={[[0, 0.2, 2.6], [0, 5, 2.2]]}>
					<Stick look={SOLA} position={[-1.3, 0, -0.4]} seed={2} state={{eyes: 'lidded', brows: 0.6, mouth: 'flat', pose: 'hold', held: 'gun'}} />
					<Stick look={MER} position={[0, 0, 0.3]} seed={1} state={{eyes: 'lidded', brows: 0.8, mouth: 'frown', pose: 'salute'}} />
					<Stick look={SOLB} position={[1.3, 0, -0.4]} seed={3} state={{eyes: 'dot', brows: 0.4, mouth: 'smirk', pose: 'hold', held: 'gun', face: -0.5}} />
					<EmuR position={[3.5, 0, -4]} seed={4} state={{eye: 'smug', chew: true}} flip />
				</FarmSet>
			</CameraRig>
		)}
		{i === 1 && (
			<CameraRig dur={30} keys={[{pos: [0.6, 1.65, 3.4], look: [0, 1.2, -1.4]}]}>
				<TentSet>
					<Stick look={MER} position={[0.2, 0, -2.2]} seed={1} tint="#ffe2c4" state={{eyes: 'lidded', brows: 0.4, mouth: 'smirk', pose: 'write', held: 'pen', face: -0.3}} />
					<Stick look={SOLA} position={[-1.6, 0, -0.6]} seed={2} tint="#ffe2c4" state={{eyes: 'dot', brows: -0.3, mouth: 'open', pose: 'shrug', face: 0.5}} />
				</TentSet>
			</CameraRig>
		)}
	</ThreeCanvas>
);

export const LookDev: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<EpisodeFrame>
			<Shot i={f < 10 ? 0 : 1} />
		</EpisodeFrame>
	);
};
