import React from 'react';
import {Composition} from 'remotion';
import {EMU_WAR_FRAMES, EmuWar, FPS} from './episodes/emu-war/Episode';
import {LookDev} from './episodes/lookdev/LookDev';
import {EMU_V2_FRAMES, EmuWarV2} from './episodes/emu-war-v2/Episode';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="EmuWar" component={EmuWar} durationInFrames={EMU_WAR_FRAMES} fps={FPS} width={1080} height={1920} />
		<Composition id="LookDev" component={LookDev} durationInFrames={20} fps={30} width={1080} height={1920} />
		<Composition id="EmuWarV2" component={EmuWarV2} durationInFrames={EMU_V2_FRAMES} fps={30} width={1080} height={1920} />
	</>
);
