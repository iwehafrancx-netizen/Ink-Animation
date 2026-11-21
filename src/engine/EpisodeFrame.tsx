/** Wraps an episode: waits for fonts (so signs/captions never render in a fallback font), adds a soft vignette. */
import '@fontsource/montserrat/900.css';
import '@fontsource/permanent-marker/400.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';

export const EpisodeFrame: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [handle] = useState(() => delayRender('Loading fonts'));
	const [ready, setReady] = useState(false);
	useEffect(() => {
		Promise.all([document.fonts.load('900 80px Montserrat'), document.fonts.load('60px "Permanent Marker"')])
			.then(() => document.fonts.ready)
			.then(() => {
				setReady(true);
				continueRender(handle);
			});
	}, [handle]);
	return (
		<AbsoluteFill style={{backgroundColor: '#111'}}>
			{ready ? children : null}
			<AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,0.28) 100%)'}} />
		</AbsoluteFill>
	);
};
