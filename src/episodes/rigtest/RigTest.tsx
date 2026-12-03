/** Bending-rig test: real R15 animations on cut R6 avatars, orbiting camera. */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Pose, POSES, RbxLoader, REST, V3} from '../../engine/roblox/Rbx';
import {animAt, AnimKey, loadClips, RigAvatar} from '../../engine/roblox/Rig';

export const RIGTEST_FRAMES = 180;
const d = (x: number) => (x * Math.PI) / 180;
const CAST: {name: string; x: number; anim?: AnimKey[]; walk?: boolean; run?: boolean; pose?: Partial<Pose> | string}[] = [
	{name: 'jax', x: -2.4, walk: true},
	{name: 'mia', x: -1.2, pose: 'chinScratch'},
	{name: 'theo', x: 0, pose: 'handsOnHead'},
	{name: 'zoe', x: 1.2, pose: 'hipsIK'},
	{name: 'kai', x: 2.4, pose: 'mouthCover'},
];
const Scene: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const a = f % 36 < 18 ? d(-25) : d(60);
	const cam: V3 = [Math.sin(a) * 3.6, 1.1, Math.cos(a) * 3.6];
	return (
		<ThreeCanvas width={1080} height={1920} camera={{fov: 50, position: cam}} onCreated={({camera}) => camera.lookAt(0, 0.8, 0)}>
			<CamLook pos={cam} />
			<color attach="background" args={['#9fd0ff']} />
			<hemisphereLight args={['#ffffff', '#7a86b8', 1.4]} />
			<directionalLight position={[4, 8, 5]} intensity={2.2} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[30, 30]} />
				<meshStandardMaterial color="#7fbf6a" />
			</mesh>
			{CAST.filter((_, i) => i === Math.floor(f / 36)).map((c) => (
				<RigAvatar key={c.name} name={c.name} pos={[0, 0, 0]} yaw={0} pose={{...REST, ...(typeof c.pose === 'string' ? POSES[c.pose] : c.pose)}} anim={animAt(c.anim, t, !!c.walk, t, !!c.run, t)} face="neutral" />
			))}
		</ThreeCanvas>
	);
};
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
const CamLook: React.FC<{pos: V3}> = ({pos}) => {
	const {camera} = useThree();
	const c = camera as THREE.PerspectiveCamera;
	c.aspect = 1080 / 1920;
	c.fov = 50;
	c.updateProjectionMatrix();
	camera.position.set(...pos);
	camera.lookAt(0, 0.7, 0);
	return null;
};
export const RigTest: React.FC = () => {
	const [h] = useState(() => delayRender('clips'));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		loadClips().then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return (
		<AbsoluteFill style={{background: '#9fd0ff'}}>
			{ok && (
				<RbxLoader avatars={CAST.map((c) => c.name)} dir="rb/avatars" faces={{}} faceDir="rb/faces2">
					<Scene />
				</RbxLoader>
			)}
		</AbsoluteFill>
	);
};
