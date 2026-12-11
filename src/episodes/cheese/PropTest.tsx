import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {G, GlbLoader} from '../scarecrow/Glb';

export const TEST_IDS = ['SchoolDesk_01', 'SchoolChair_01', 'security_camera_01', 'security_camera_02', 'book_encyclopedia_set_01', 'classic_laptop', 'carved_wooden_plate', 'wooden_spoon', 'wooden_bowl_01', 'GothicBed_01', 'throw_pillows_01', 'electric_stove', 'vintage_microwave', 'vintage_electric_kettle', 'jug_01', 'projector_screen', 'sofa_02', 'metal_office_desk', 'painted_wooden_shelves', 'wooden_bookshelf_worn', 'ClassicNightstand_01', 'drawer_cabinet', 'modern_wooden_cabinet', 'Sofa_01', 'television_02', 'ArmChair_01', 'dining_table', 'dining_chair_02', 'standing_chalkboard_01'];
const CamSet: React.FC<{pos: [number, number, number]; look: [number, number, number]}> = ({pos, look}) => {
	const camera = useThree((s) => s.camera);
	camera.position.set(...pos);
	camera.lookAt(...look);
	return null;
};
export const PropTest: React.FC = () => {
	const f = useCurrentFrame();
	const i = f % TEST_IDS.length;
	const id = TEST_IDS[i];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<GlbLoader ids={TEST_IDS}>
				<ThreeCanvas width={540} height={540} gl={{preserveDrawingBuffer: true}} camera={{fov: 40}}>
					<CamSet pos={[1.6, 1.6, 3.2]} look={[0, 0.5, 0]} />
					<color attach="background" args={['#9ec4e8']} />
					<hemisphereLight args={['#ffffff', '#554433', 1.6]} />
					<directionalLight position={[3, 6, 5]} intensity={2.4} />
					<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#888" /></mesh>
					{/* red arrow = +z (the way "front" should face) */}
					<mesh position={[0, 0.01, 1.3]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.12, 0.4, 3]} /><meshBasicMaterial color="red" /></mesh>
					<group scale={id.includes('Bed') || id.includes('ofa') || id === 'projector_screen' || id === 'dining_table' || id === 'metal_office_desk' ? 0.8 : 1}>
						<G id={id} p={[0, 0, 0]} />
					</group>
				</ThreeCanvas>
				<div style={{position: 'absolute', top: 560, left: 10, color: '#fff', fontSize: 30}}>{i} {id}</div>
			</GlbLoader>
		</AbsoluteFill>
	);
};
