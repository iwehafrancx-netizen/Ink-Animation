/**
 * Ready-made realistic sets.
 *   <FarmSet>  wheat farm in Western Australia (day / golden / sunset), optional dam.
 *   <TentSet>  army HQ tent interior lit by lanterns, opening onto the bright paddock.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../draw/util';
import {Box, Crate, Cyl, Dam, Farmhouse, Fence, Glow, GroundDetail, GumTree, Sky, SunLight, Terrain, TimeOfDay, TIMES, WaterTank, Wheat, Windmill} from './World';
import {fabric, labelTex, planks, speckle, tex} from './tex';
import {HdriEnv, PH, Scatter, WheatField, scatterItems, usePbr} from './assets';

type V3 = [number, number, number];

export const FarmSet: React.FC<{
	time?: TimeOfDay;
	focus?: V3;
	clear?: [number, number, number][];
	wheat?: [number, number, number, number] | null;
	dam?: V3 | null;
	house?: boolean;
	shadowArea?: number;
	children?: React.ReactNode;
}> = ({time = 'golden', focus = [0, 0, 0], clear = [], wheat = [-22, 22, -26, -1.6], dam = null, house = true, shadowArea = 22, children}) => {
	const keep: [number, number, number][] = [...clear, [focus[0], focus[2] + 1.5, 3.2], ...(dam ? ([[dam[0], dam[2], 10.6]] as [number, number, number][]) : [])];
	const near = useMemo(() => [focus[0] - 9, focus[0] + 9, focus[2] - 8, focus[2] + 7] as [number, number, number, number], [focus[0], focus[2]]);
	const grass = useMemo(() => scatterItems(150, 3, near, {clear: keep, s: [1.6, 2.6]}), [near]);
	const stones = useMemo(() => scatterItems(18, 5, near, {clear: keep, s: [0.8, 1.6]}), [near]);
	const bushes = useMemo(() => scatterItems(10, 7, [focus[0] - 14, focus[0] + 14, focus[2] - 22, focus[2] + 4], {clear: keep, s: [0.7, 1.2]}), [focus[0], focus[2]]);
	const rocks = useMemo(() => scatterItems(5, 9, [focus[0] - 14, focus[0] + 14, focus[2] - 18, focus[2] + 4], {clear: keep, s: [0.5, 1.0]}), [focus[0], focus[2]]);
	return (
		<group>
			<HdriEnv time={time} focus={focus} area={shadowArea} />
			<Terrain time={time} dam={dam} />
			{wheat && <WheatField area={wheat} clear={clear} sunset={time === 'sunset'} />}
			{dam && <Dam position={dam} />}
			<Scatter id="grass_medium_02" items={grass} />
			<Scatter id="namaqualand_stones_01" items={stones} />
			<Scatter id="wild_rooibos_bush" items={bushes} />
			<Scatter id="namaqualand_boulder_05" items={rocks} />
			<Fence z={-27} x0={-40} x1={40} />
			{house && (
				<>
					<Farmhouse position={[22, 0, -40]} rotY={-0.35} />
					<Windmill position={[10, 0, -46]} />
					<WaterTank position={[31, 0, -33]} />
				</>
			)}
			<PH id="island_tree_02" position={[-15, 0, -33]} scale={2.4} rotation={[0, 0.6, 0]} />
			<PH id="searsia_burchellii" position={[-30, 0, -46]} scale={2.2} shadow={false} />
			<PH id="island_tree_02" position={[38, 0, -52]} scale={2.6} rotation={[0, 2.2, 0]} shadow={false} />
			<PH id="searsia_burchellii" position={[-44, 0, -18]} scale={2.0} rotation={[0, 1.4, 0]} shadow={false} />
			<PH id="island_tree_02" position={[46, 0, -16]} scale={2.2} rotation={[0, 4.0, 0]} shadow={false} />
			<PH id="dead_tree_trunk_02" position={[focus[0] - 6, 0, focus[2] - 5]} rotation={[0, 0.8, 0]} />
			{children}
		</group>
	);
};

/** Flickering warm lantern with a real point light. */
const Lantern: React.FC<{position: V3; seed?: number; intensity?: number}> = ({position, seed = 1, intensity = 7}) => {
	const f = useCurrentFrame();
	const flick = 0.88 + Math.sin(f * 0.9 + seed) * 0.05 + Math.sin(f * 2.3 + seed * 3) * 0.04 + (hash(Math.floor(f / 2) + seed) - 0.5) * 0.06;
	return (
		<group position={position}>
			<PH id="Lantern_01" scale={1.25} />
			<mesh position={[0, 0.15, 0]}>
				<sphereGeometry args={[0.035, 12, 8]} />
				<meshBasicMaterial color="#ffd48a" toneMapped={false} />
			</mesh>
			<pointLight position={[0, 0.2, 0]} intensity={intensity * flick} distance={9} decay={1.6} color="#ffb766" />
			<Glow position={[0, 0.17, 0]} size={1.1} color="#ffb85a" opacity={0.45 * flick} />
		</group>
	);
};

const mapTex = () =>
	tex('wa-map-real', 768, 512, (c, w, h) => {
		c.fillStyle = '#e8d9b0';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#a7c9d6';
		c.fillRect(0, 0, w * 0.2, h);
		c.beginPath();
		c.moveTo(w * 0.22, h * 0.1);
		c.bezierCurveTo(w * 0.4, h * 0.02, w * 0.62, h * 0.06, w, h * 0.04);
		c.lineTo(w, h);
		c.bezierCurveTo(w * 0.7, h * 0.9, w * 0.45, h * 0.98, w * 0.28, h * 0.86);
		c.bezierCurveTo(w * 0.16, h * 0.66, w * 0.24, h * 0.4, w * 0.18, h * 0.3);
		c.closePath();
		c.fillStyle = '#d6c088';
		c.fill();
		c.strokeStyle = '#3a2a1a';
		c.lineWidth = 5;
		c.stroke();
		c.font = '900 44px Montserrat';
		c.fillStyle = '#3a2a1a';
		c.fillText('WESTERN AUSTRALIA', w * 0.34, h * 0.2);
		c.font = '900 34px Montserrat';
		c.fillStyle = '#b3261e';
		c.fillText('CAMPION', w * 0.52, h * 0.52);
		for (let i = 0; i < 14; i++) {
			c.beginPath();
			c.arc(w * (0.45 + hash(i) * 0.25), h * (0.55 + hash(i * 3) * 0.25), 9, 0, Math.PI * 2);
			c.fillStyle = '#b3261e';
			c.fill();
		}
		c.strokeStyle = '#b3261e';
		c.lineWidth = 6;
		c.beginPath();
		c.ellipse(w * 0.57, h * 0.66, 120, 80, 0, 0, Math.PI * 2);
		c.stroke();
	});

const tallyTex = () =>
	tex('tally', 512, 384, (c, w, h) => {
		c.fillStyle = '#26332b';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#6b4a2b';
		c.lineWidth = 24;
		c.strokeRect(0, 0, w, h);
		c.fillStyle = 'rgba(255,255,255,0.85)';
		c.font = '900 60px Montserrat';
		c.fillText('EMUS', 40, 90);
		c.strokeStyle = 'rgba(255,255,255,0.85)';
		c.lineWidth = 6;
		for (let g = 0; g < 3; g++)
			for (let i = 0; i < 5; i++) {
				const x = 60 + g * 130 + i * 20;
				c.beginPath();
				if (i < 4) {
					c.moveTo(x, 150);
					c.lineTo(x, 240);
				} else {
					c.moveTo(x - 92, 230);
					c.lineTo(x + 10, 160);
				}
				c.stroke();
			}
		c.font = '900 46px Montserrat';
		c.fillText('= ??', 60, 320);
	});

/** Army HQ tent interior (A-frame canvas tent, lanterns, crates, map table). Opening faces +z. */
export const TentSet: React.FC<{children?: React.ReactNode; dayOutside?: boolean}> = ({children}) => {
	const W = 7;
	const D = 9;
	const H = 3.6;
	const wallH = 1.3;
	const canvasMat = fabric('#cdbb92', [2, 2]);
	const slope = Math.atan2(H - wallH, W / 2);
	const roofLen = Math.hypot(W / 2, H - wallH);
	const floor = planks('#8a6440', [3, 4], 7);
	const wood = usePbr('brown_planks_09', [3, 4]);
	return (
		<group>
			<color attach="background" args={['#120d08']} />
			<hemisphereLight args={['#ffe2b8', '#3a2a1c', 0.45]} />
			<ambientLight intensity={0.12} />
			{/* daylight spilling through the opening */}
			<directionalLight position={[2, 6, 14]} intensity={1.6} color="#fff0d0" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
			{/* floor + rug */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[W, D]} />
				{wood ? <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} /> : <meshStandardMaterial map={floor} roughness={0.85} />}
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]} receiveShadow>
				<planeGeometry args={[3.6, 2.6]} />
				<meshStandardMaterial map={speckle('rug', '#7a2a24', 0.5, [2, 2])} roughness={1} />
			</mesh>
			{/* low side walls + sloped roof */}
			{[-1, 1].map((sx) => (
				<group key={sx}>
					<mesh position={[(sx * W) / 2, wallH / 2, 0]} rotation={[0, (-sx * Math.PI) / 2, 0]} receiveShadow>
						<planeGeometry args={[D, wallH]} />
						<meshStandardMaterial map={canvasMat} side={THREE.DoubleSide} roughness={1} />
					</mesh>
					<mesh position={[(sx * W) / 4, wallH + (H - wallH) / 2, 0]} rotation={[0, 0, sx * -slope]} receiveShadow>
						<boxGeometry args={[roofLen, 0.03, D]} />
						<meshStandardMaterial map={canvasMat} roughness={1} />
					</mesh>
				</group>
			))}
			{/* back wall (pentagon) */}
			<mesh position={[0, 0, -D / 2]} receiveShadow>
				<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(W / 2, wallH), new THREE.Vector2(0, H), new THREE.Vector2(-W / 2, wallH)])]} />
				<meshStandardMaterial map={canvasMat} side={THREE.DoubleSide} roughness={1} />
			</mesh>
			{/* ridge pole + uprights + guy ropes */}
			<Cyl p={[0, H - 0.05, 0]} r={0.06} h={D} rot={[Math.PI / 2, 0, 0]} color="#6b4a2b" />
			{[-D / 2 + 0.2, D / 2 - 0.3].map((z) => (
				<Cyl key={z} p={[0, H / 2, z]} r={0.07} h={H} color="#6b4a2b" />
			))}
			{/* map table */}
			<group position={[0, 0, -1.2]}>
				<Box p={[0, 0.82, 0]} s={[2.2, 0.08, 1.2]} map={planks('#6b4a2b', [1, 1], 5)} rough={0.7} />
				{[
					[-1, -0.5],
					[1, -0.5],
					[-1, 0.5],
					[1, 0.5],
				].map(([x, z], i) => (
					<Box key={i} p={[x, 0.4, z]} s={[0.08, 0.8, 0.08]} color="#5a3d22" />
				))}
				<mesh position={[-0.15, 0.865, 0]} rotation={[-Math.PI / 2, 0, 0.05]} receiveShadow>
					<planeGeometry args={[1.3, 0.86]} />
					<meshStandardMaterial map={mapTex()} roughness={0.9} />
				</mesh>
				<Lantern position={[0.85, 0.86, -0.25]} seed={2} />
				<Cyl p={[0.7, 0.92, 0.3]} r={0.06} h={0.12} color="#e9e4d8" rough={0.5} />
			</group>
			{/* crates, sandbags, chalkboard, rifle rack, hanging lantern */}
			<Crate position={[-2.4, 0, -3.2]} label="10,000" sub="ROUNDS .303" rotY={0.25} />
			<PH id="old_military_crate" position={[-2.45, 0.7, -3.25]} rotation={[0, 0.2, 0]} scale={1.1} />
			<PH id="old_military_crate" position={[2.4, 0, -3.3]} rotation={[0, -0.3, 0]} scale={1.3} />
			<PH id="old_military_crate" position={[2.45, 0.47, -3.3]} rotation={[0, -0.1, 0]} scale={1.1} />
			<PH id="metal_jerrycan_green" position={[1.6, 0, -3.6]} rotation={[0, 0.4, 0]} scale={1.2} />
			<PH id="Barrel_01" position={[-3.0, 0, -1.9]} scale={1.1} />
			<PH id="ammo_box" position={[-0.6, 0.86, -1.0]} rotation={[0, 1.2, 0]} scale={1.6} />
			<PH id="binoculars" position={[0.45, 0.86, -0.85]} rotation={[0, 0.5, 0]} scale={1.3} />
			{Array.from({length: 7}, (_, i) => (
				<mesh key={i} position={[-3 + (i % 4) * 0.55 + (i > 3 ? 0.27 : 0), 0.14 + (i > 3 ? 0.24 : 0), 3.9]} castShadow receiveShadow scale={[1, 0.45, 0.6]}>
					<sphereGeometry args={[0.32, 12, 8]} />
					<meshStandardMaterial map={fabric('#a8946a', [1, 1])} roughness={1} />
				</mesh>
			))}
			<group position={[2.2, 1.55, -D / 2 + 0.08]}>
				<mesh>
					<planeGeometry args={[1.6, 1.2]} />
					<meshStandardMaterial map={tallyTex()} roughness={0.95} />
				</mesh>
			</group>
			<group position={[-2.9, 0, 0.8]} rotation={[0, Math.PI / 2, 0]}>
				<Box p={[0, 0.9, 0]} s={[1.4, 0.08, 0.2]} color="#5a3d22" />
				{[-0.45, -0.15, 0.15, 0.45].map((x) => (
					<Box key={x} p={[x, 0.75, 0.05]} s={[0.05, 1.3, 0.05]} r={[0.08, 0, 0]} color="#3d2a18" />
				))}
			</group>
			<group position={[0, H - 0.9, 1.4]}>
				<Cyl p={[0, 0.45, 0]} r={0.01} h={0.9} color="#222" />
				<Lantern position={[0, 0, 0]} seed={7} intensity={5} />
			</group>
			{children}
		</group>
	);
};
