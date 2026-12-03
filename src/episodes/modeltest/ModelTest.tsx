/** One real Roblox model per frame, seen from +z (our front) and a bit right, to check orientation/scale. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {MODEL, ModelLoader, modelSize, RbModel} from '../../engine/roblox/Models';
import {RbxLoader} from '../../engine/roblox/Rbx';
import {RigAvatar, animAt, loadClips} from '../../engine/roblox/Rig';
import {REST} from '../../engine/roblox/Rbx';

const IDS = Object.values(MODEL);
export const MODELTEST_FRAMES = IDS.length;
const Cam: React.FC<{id: string}> = ({id}) => {
	const {camera} = useThree();
	const s = modelSize(id);
	const r = Math.max(s[0], s[1], s[2], 2.2) * 1.5;
	const c = camera as THREE.PerspectiveCamera;
	c.aspect = 1080 / 1920;
	c.fov = 55;
	c.updateProjectionMatrix();
	c.position.set(r * 0.45, s[1] * 0.6 + 1.2, r);
	c.lookAt(0, s[1] * 0.4, 0);
	return null;
};
export const ModelTest: React.FC = () => {
	const f = useCurrentFrame();
	const id = IDS[f];
	void loadClips();
	return (
		<AbsoluteFill style={{background: '#9fd0ff'}}>
			<ModelLoader ids={[id]}>
				<RbxLoader avatars={['jax']} dir="rb/avatars" faces={{}} faceDir="rb/faces2">
					<ThreeCanvas width={1080} height={1920}>
						<Cam id={id} />
						<color attach="background" args={['#9fd0ff']} />
						<hemisphereLight args={['#ffffff', '#7a86b8', 1.4]} />
						<directionalLight position={[4, 8, 5]} intensity={2.2} />
						<mesh rotation={[-Math.PI / 2, 0, 0]}>
							<planeGeometry args={[200, 200]} />
							<meshStandardMaterial color="#7fbf6a" />
						</mesh>
						<RbModel id={id} />
						<RigAvatar name="jax" pos={[modelSize(id)[0] / 2 + 0.6, 0, 0.6]} yaw={0} pose={REST} anim={animAt([], 0, false, 0, false, 0)} />
					</ThreeCanvas>
				</RbxLoader>
			</ModelLoader>
		</AbsoluteFill>
	);
};
