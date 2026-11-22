import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CameraRig} from '../../engine/three/Camera';
import {FarmSet, TentSet} from '../../engine/real/Sets';
import {Puppet3D} from '../../engine/real/Puppet3D';
import {SLook} from '../../engine/draw/stickman';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {AssetGate} from '../../engine/real/assets';

const MER: SLook = {shirt:'#857548',outfit:'officer',hair:'short',hairColor:'#4a3020',hat:'peaked',mustache:true};
const MAC: SLook = {shirt:'#a68c5a',outfit:'army',hair:'mop',hairColor:'#7a4a24',hat:'slouch'};
const JIM: SLook = {shirt:'#958052',outfit:'army',hair:'mop',hairColor:'#2a1d14',hat:'slouch'};
const FARMER: SLook = {shirt:'#c0392b',outfit:'farmer',hair:'mop',hairColor:'#8a5a2b',hat:'straw',pattern:'plaid'};

const Shot: React.FC<{i: number}> = ({i}) => (
	<ThreeCanvas width={1080} height={1920} shadows="soft" gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 42, position: [0, 1.6, 6]}}>
		{i === 0 && (
			<CameraRig dur={30} keys={[{pos: [0.4, 1.5, 4.6], look: [0, 1.15, 0]}]}>
				<FarmSet time="golden">
					<Puppet3D look={MAC} position={[-0.75, 0, -0.3]} seed={2} state={{eyes: 'lidded', brows: 0.6, mouth: 'flat', pose: 'hold', held: 'gun', face: 0.3}} />
					<Puppet3D look={MER} position={[0, 0, 0.2]} seed={1} state={{eyes: 'lidded', brows: 0.8, mouth: 'frown', pose: 'salute'}} />
					<Puppet3D look={FARMER} position={[0.75, 0, -0.3]} seed={6} state={{eyes: 'wide', brows: -0.8, mouth: 'open', pose: 'head', stress: 1, face: -0.3}} />
				</FarmSet>
			</CameraRig>
		)}
		{i === 1 && (
			<CameraRig dur={30} keys={[{pos: [0.7, 1.55, 2.0], look: [0, 1.25, 0]}]}>
				<FarmSet time="day">
					<Puppet3D look={JIM} position={[0, 0, 0]} seed={3} state={{eyes: 'squeeze', brows: 1, mouth: 'shout', pose: 'hold', held: 'gun', face: 0.4, sweat: 1, flash: 1, smoke: 1}} />
				</FarmSet>
			</CameraRig>
		)}
		{i === 2 && (
			<CameraRig dur={30} keys={[{pos: [0.5, 1.6, 2.6], look: [0, 1.25, -1.9]}]}>
				<TentSet>
					<Puppet3D look={MER} position={[0.1, 0, -2.15]} seed={1} state={{eyes: 'lidded', brows: 0.3, mouth: 'smirk', pose: 'write', held: 'pen', face: -0.3, browCock: 0.6}} />
				</TentSet>
			</CameraRig>
		)}
	</ThreeCanvas>
);

export const LookDev: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<EpisodeFrame>
			<AssetGate>
				<Shot i={f < 7 ? 0 : f < 14 ? 1 : 2} />
			</AssetGate>
		</EpisodeFrame>
	);
};
