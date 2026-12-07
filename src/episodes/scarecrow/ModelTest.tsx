/** test sheet: every scarecrow model in rows, seen from the front (+z) */
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {G, GlbLoader, SPEC, glbSize} from './Glb';

const IDS = Object.keys(SPEC);
const PER = 10;
const Scene: React.FC = () => {
	const f = useCurrentFrame();
	const row = f; // one frame per row
	const ids = IDS.slice(row * PER, row * PER + PER);
	let x = 0;
	const pos = ids.map((id) => {
		const s = glbSize(id);
		const w = Math.max(s[0], 0.4);
		const k = 2.2 / Math.max(s[0], s[1], s[2], 0.01);
		const p = x + (w * k) / 2;
		x += w * k + 0.6;
		return {id, x: p, k};
	});
	const mid = x / 2;
	return (
		<ThreeCanvas linear={false} width={1600} height={500} camera={{position: [mid, 1.6, 9], fov: 50}} onCreated={({camera}) => camera.lookAt(mid, 1.0, 0)}>
			<color attach="background" args={['#bcd0e0']} />
			<hemisphereLight args={['#ffffff', '#806040', 1.2]} />
			<directionalLight position={[3, 6, 8]} intensity={2} />
			{pos.map((q) => (
				<G key={q.id} id={q.id} p={[q.x, 0, 0]} s={q.k} />
			))}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[mid, 0, 0]}>
				<planeGeometry args={[60, 20]} />
				<meshStandardMaterial color="#9a9a80" />
			</mesh>
		</ThreeCanvas>
	);
};
export const ScModelTest: React.FC = () => (
	<GlbLoader ids={IDS}>
		<AbsoluteFill>
			<Scene />
			<AbsoluteFill style={{fontSize: 18, color: '#000', fontFamily: 'sans-serif', padding: 6}}>
				<Row />
			</AbsoluteFill>
		</AbsoluteFill>
	</GlbLoader>
);
const Row: React.FC = () => {
	const f = useCurrentFrame();
	return <div>{IDS.slice(f * PER, f * PER + PER).map((id) => `${id} [${glbSize(id).map((v) => v.toFixed(2)).join('x')}]`).join('  |  ')}</div>;
};
export const SC_TEST_FRAMES = Math.ceil(IDS.length / PER);
