import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Block, Church, Monster, RealBell, RealLoader} from './Real';

const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
	return <perspectiveCamera />;
};
void Cam;
const Scene: React.FC<{f: number}> = ({f}) => {
	const t = f / 60;
	const views: [number[], number[]][] = [
		[[0, 8, 30], [0, 6, -10]],
		[[4, 2.2, 7], [0, 1.7, 0]],
		[[0, 30, 25], [0, 12, -30]],
		[[3, 3, 5], [0, 1.5, 0]],
	];
	const v = views[Math.floor(f / 10) % views.length];
	return (
		<ThreeCanvas width={540} height={960} shadows gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 50, position: v[0] as any}} onCreated={({camera}) => camera.lookAt(new THREE.Vector3(...(v[1] as [number, number, number])))}>
			<CamSet pos={v[0] as any} look={v[1] as any} />
			<color attach="background" args={['#9ec4e8']} />
			<hemisphereLight args={['#dfefff', '#554433', 1.2]} />
			<directionalLight position={[20, 40, 20]} intensity={2.4} castShadow />
			<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#777" /></mesh>
			<Block p={[-21, 0, -6]} yaw={0} bays={6} floors={5} seed={1} />
			<Block p={[-3, 0, -6]} yaw={0} bays={5} floors={4} seed={2} />
			<Block p={[12, 0, -6]} yaw={0} bays={4} floors={6} seed={3} />
			<Church p={[0, 0, -40]} s={1.6} />
			<RealBell p={[3, 3.2, 1]} h={1.6} swing={Math.sin(t * 3) * 0.5} shake={1} t={t} />
			<Monster p={[0, 0, 0]} yaw={0.3} h={3.3} pose={{clip: 'walk', ct: t}} t={t} />
		</ThreeCanvas>
	);
};
const CamSet: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
	const {useThree} = require('@react-three/fiber');
	const camera = useThree((s: any) => s.camera);
	camera.position.set(...pos);
	camera.lookAt(...look);
	camera.updateProjectionMatrix();
	return null;
};
export const TestReal: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<RealLoader>
				<Scene f={f} />
			</RealLoader>
		</AbsoluteFill>
	);
};
