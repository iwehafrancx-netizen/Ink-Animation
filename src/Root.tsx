import React from 'react';
import {Composition} from 'remotion';
import {EMU_WAR_FRAMES, EmuWar, FPS} from './episodes/emu-war/Episode';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="EmuWar" component={EmuWar} durationInFrames={EMU_WAR_FRAMES} fps={FPS} width={1080} height={1920} />
	</>
);
