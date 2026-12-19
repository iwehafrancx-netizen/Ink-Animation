/** Our own cast (Dec 19 2026): Xavi, Remy, Nia, Duke, Mrs. Bell standing in a row for a character picture. */
import React from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RbxLoader, simulate} from '../../engine/roblox/Rbx';
const STAND = simulate([{t: 0, pose: 'idle'}], 1, 30)[20];
const OLD = simulate([{t: 0, pose: {waist: [-0.2, 0, 0], head: [-0.05, 0, 0], ra: [0.4, 0, -0.1], lk: [-0.12, 0, 0], rk: [-0.12, 0, 0]}}], 1, 30)[20];
const Cane = () => (
	<mesh position={[0, -0.5, 0.05]}>
		<cylinderGeometry args={[0.025, 0.025, 1.0, 10]} />
		<meshStandardMaterial color="#4a2e1a" roughness={0.6} />
	</mesh>
);
import {animAt, loadClips, RigAvatar} from '../../engine/roblox/Rig';
import FILES from '../underbed/facefiles.json';

const CAST: [string, string, number, number][] = [
	['c_duke', 'Duke', -3.0, 1.12],
	['c_nia', 'Nia', -1.5, 1],
	['c_xavi', 'Xavi', 0, 1],
	['c_remy', 'Remy', 1.5, 1],
	['c_bell', 'Mrs. Bell', 3.0, 1],
];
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
export const CastSheet: React.FC = () => (
	<ClipGate>
		<RbxLoader avatars={CAST.map((c) => c[0])} dir="rb/avatars" faces={FILES as Record<string, string>} faceDir="rb/faces4">
			<AbsoluteFill style={{background: 'linear-gradient(#bfe3ff, #f4f8ff)'}}>
				<ThreeCanvas width={1920} height={1080} camera={{fov: 30, position: [0, 1.0, 11]}} gl={{antialias: true, preserveDrawingBuffer: true}}>
					<ambientLight intensity={1.2} />
					<directionalLight position={[3, 6, 6]} intensity={2.2} />
					<mesh rotation={[-Math.PI / 2, 0, 0]}>
						<circleGeometry args={[6, 48]} />
						<meshStandardMaterial color="#9ad37a" />
					</mesh>
					{CAST.map(([n, , x, s]) => (
						<RigAvatar key={n} name={n} pos={[x, 0, 0]} yaw={0} pose={n === 'c_bell' ? OLD : STAND} rHand={n === 'c_bell' ? <Cane /> : undefined} anim={animAt([], 1, false, 0, false, 0)} face={n === 'c_nia' ? 'c_nia_face' : n === 'c_bell' ? 'c_bell_face' : 'friendly_smile'} size={s} />
					))}
				</ThreeCanvas>
				{CAST.map(([, label, x]) => (
					<div key={label} style={{position: 'absolute', bottom: 260, left: `calc(50% + ${x * 183}px)`, transform: 'translateX(-50%)', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: '#fff', WebkitTextStroke: '10px #111', paintOrder: 'stroke fill'}}>
						{label}
					</div>
				))}
			</AbsoluteFill>
		</RbxLoader>
	</ClipGate>
);
