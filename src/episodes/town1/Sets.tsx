/** Places for "Everyone Has a Number": street at day/sunset/night (tod 0..2), Hale's porch, rooms. Roblox look. */
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hash} from '../../engine/draw/util';
import {V3} from '../../engine/roblox/Rbx';

const tcache = new Map<string, THREE.Texture>();
export const ctex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, rep: [number, number] = [1, 1]) => {
	const k = key + rep.join('x');
	if (tcache.has(k)) return tcache.get(k)!;
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(rep[0], rep[1]);
	t.anisotropy = 8;
	tcache.set(k, t);
	return t;
};
const mc = new Map<string, THREE.Material>();
export const mat = (k: string, make: () => THREE.Material) => {
	if (!mc.has(k)) mc.set(k, make());
	return mc.get(k)!;
};
export const std = (c: string, rough = 0.6, metal = 0) => mat(`s${c}${rough}${metal}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rough, metalness: metal}));
export const glow = (c: [number, number, number]) => mat(`g${c}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(...c), toneMapped: false}));
const gc = new Map<string, THREE.BufferGeometry>();
const rbox = (s: V3, r: number) => {
	const k = `${s}|${r}`;
	if (!gc.has(k)) gc.set(k, new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(r, Math.min(...s) / 2 - 0.001)));
	return gc.get(k)!;
};
export const B: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; round?: number; noShadow?: boolean}> = ({p, s, m, r, round = 0.015, noShadow}) => (
	<mesh position={p} rotation={r} geometry={rbox(s, round)} material={m} castShadow={!noShadow} receiveShadow />
);

// ---------------------------------------------------------------- time of day: 0 = day, 1 = sunset, 2 = night
const SKY = [
	['#3d7fd6', '#7fb4ea', '#cfe6f7', '#e8f2f6'],
	['#2f4f96', '#c98fa6', '#f6b07a', '#ffd79a'],
	['#050a1e', '#0e1a3e', '#1c2c5a', '#26365f'],
];
const skyTex = (i: number) =>
	ctex(`sky${i}`, 512, 512, (c, W, H) => {
		const s = SKY[i];
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, s[0]);
		g.addColorStop(0.3, s[1]);
		g.addColorStop(0.46, s[2]);
		g.addColorStop(0.5, s[3]);
		g.addColorStop(1, s[3]);
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		if (i === 2)
			for (let k = 0; k < 400; k++) {
				c.fillStyle = `rgba(255,255,255,${0.3 + hash(k) * 0.7})`;
				c.fillRect(hash(k * 1.7) * W, hash(k * 2.3) * H * 0.46, 1 + hash(k * 3) * 1.5, 1 + hash(k * 3) * 1.5);
			}
	});
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const at3 = <T,>(arr: T[], tod: number, mix: (a: T, b: T, k: number) => T) => {
	const i = Math.min(1, Math.floor(tod));
	return mix(arr[i], arr[i + 1], Math.min(1, Math.max(0, tod - i)));
};
export const TodLights: React.FC<{tod: number; focus: V3; area?: number}> = ({tod, focus, area = 10}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = useMemo(() => new THREE.Object3D(), []);
	target.position.set(...focus);
	target.updateMatrixWorld();
	const n = (a: number, b: number, c: number) => at3([a, b, c], tod, (x, y, k) => x + (y - x) * k);
	const sun = new THREE.Vector3(n(0.35, -0.8, -0.4), n(0.85, 0.3, 0.75), n(0.4, 0.5, 0.5)).normalize();
	const sunCol = at3(['#fff3df', '#ffc98a', '#9fb4ff'], tod, lerpC);
	const fogCol = at3(['#d9e8f2', '#e9b98f', '#1a2548'], tod, lerpC);
	const opac = (i: number) => Math.max(0, 1 - Math.abs(tod - i));
	return (
		<>
			<color attach="background" args={[fogCol]} />
			<fog attach="fog" args={[fogCol, 35, 130]} />
			<primitive object={target} />
			<hemisphereLight args={[at3(['#bcd6ff', '#9fb8ff', '#3a4d8a'], tod, lerpC), at3(['#7a8a5a', '#6a5a3a', '#141828'], tod, lerpC), n(1.05, 0.9, 0.55)]} />
			<ambientLight intensity={n(0.3, 0.25, 0.18)} color={at3(['#ffffff', '#ffe2c4', '#8fa0d8'], tod, lerpC)} />
			<directionalLight
				position={[focus[0] + sun.x * 30, focus[1] + sun.y * 30, focus[2] + sun.z * 30]}
				target={target}
				intensity={n(2.8, 3.0, 0.75)}
				color={sunCol}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-camera-near={1}
				shadow-camera-far={80}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-radius={5}
			/>
			{[0, 1, 2].map((i) =>
				opac(i) > 0.001 ? (
					<mesh key={i} scale={300 - i} renderOrder={-1}>
						<sphereGeometry args={[1, 32, 16]} />
						<meshBasicMaterial map={skyTex(i)} side={THREE.BackSide} fog={false} toneMapped={false} transparent opacity={opac(i)} depthWrite={false} />
					</mesh>
				) : null,
			)}
			{tod < 1.6 && (
				<mesh position={[sun.x * 250, sun.y * 250, sun.z * 250]}>
					<sphereGeometry args={[8, 24, 16]} />
					<meshBasicMaterial color={tod < 0.6 ? [2.2, 2.1, 1.8] : [3, 2.2, 1.3]} fog={false} toneMapped={false} />
				</mesh>
			)}
			{tod > 1.4 && (
				<mesh position={[-120, 140, -160]}>
					<sphereGeometry args={[9, 24, 16]} />
					<meshBasicMaterial color={[2.2, 2.2, 2.0]} fog={false} toneMapped={false} transparent opacity={Math.min(1, (tod - 1.4) / 0.4)} />
				</mesh>
			)}
			{tod < 1.6 &&
				Array.from({length: 14}, (_, i) => {
					const a = hash(i * 3.1) * Math.PI * 2;
					const r = 180 + hash(i) * 60;
					return (
						<group key={i} position={[Math.cos(a) * r, 50 + hash(i * 5) * 50, Math.sin(a) * r]}>
							{[0, 1, 2].map((k) => (
								<mesh key={k} position={[k * 12 - 12, Math.sin(k * 2) * 3, 0]} scale={[14, 6, 10]}>
									<sphereGeometry args={[1, 16, 10]} />
									<meshBasicMaterial color={tod < 0.5 ? '#ffffff' : '#ffd9c4'} fog={false} transparent opacity={0.9 * (1 - Math.max(0, tod - 1) / 0.6)} />
								</mesh>
							))}
						</group>
					);
				})}
			{/* street lamps and porch lights light up at night */}
			{tod > 1.2 && (
				<>
					<pointLight position={[9.3, 2.6, 6]} color="#ffd29a" intensity={6 * Math.min(1, tod - 1.2)} distance={10} decay={1.6} />
					<pointLight position={[-6.9, 2.3, 1.2]} color="#ffd29a" intensity={7 * Math.min(1, tod - 1.2)} distance={8} decay={1.6} />
					<pointLight position={[4.5, 4.2, 9]} color="#ffe2b0" intensity={4 * Math.min(1, tod - 1.2)} distance={14} decay={1.5} />
				</>
			)}
		</>
	);
};

// ---------------------------------------------------------------- street props
/** Hale's porch deck + rocking chair in front of the left house at z=0 (front faces +x at x=-10). */
export const CHAIR: V3 = [-8.75, 0.32, 0.9];
export const HalePorch: React.FC<{t: number; rock?: number}> = ({rock = 0}) => {
	const wood = std('#8a5a3a', 0.8);
	const deck = std('#b08a62', 0.85);
	return (
		<group>
			<B p={[-9.0, 0.16, 0]} s={[2.0, 0.32, 5.0]} m={deck} />
			{[-1.8, 1.8].map((z) => (
				<B key={z} p={[-8.15, 1.6, z]} s={[0.14, 2.9, 0.14]} m={std('#f4f2ec', 0.5)} />
			))}
			<B p={[-9.0, 3.08, 0]} s={[2.2, 0.12, 5.2]} m={std('#f4f2ec', 0.5)} />
			<group position={[CHAIR[0], CHAIR[1], CHAIR[2]]} rotation={[0, 0, Math.sin(rock) * 0.05]}>
				{[-0.24, 0.24].map((z) => (
					<mesh key={z} position={[0.05, 0.02, z]} rotation={[0, 0, 0]} castShadow>
						<torusGeometry args={[0.38, 0.03, 8, 24, Math.PI * 0.45]} />
						<meshStandardMaterial color="#6a4228" roughness={0.8} />
					</mesh>
				))}
				<B p={[0, 0.32, 0]} s={[0.5, 0.06, 0.56]} m={wood} />
				<B p={[-0.25, 0.75, 0]} s={[0.06, 0.85, 0.56]} m={wood} />
				{[-0.27, 0.27].map((z) => (
					<B key={z} p={[0.02, 0.55, z]} s={[0.5, 0.05, 0.05]} m={wood} />
				))}
			</group>
			{/* our family's front steps light + Hale's mailbox */}
			<group position={[-6.4, 0, -1.6]}>
				<mesh position={[0, 0.5, 0]} castShadow>
					<cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
					<meshStandardMaterial color="#6a4a32" />
				</mesh>
				<B p={[0, 1.1, 0]} s={[0.45, 0.26, 0.26]} m={std('#2e5f9a', 0.4)} round={0.08} />
			</group>
		</group>
	);
};
export const Car: React.FC<{z: number; pitch?: number; wheel?: number}> = ({z, pitch = 0, wheel = 0}) => {
	const body = std('#d63a2e', 0.25, 0.1);
	const glass = std('#22324a', 0.1, 0.3);
	return (
		<group position={[-1.7, 0, z]} rotation={[pitch, 0, 0]}>
			<B p={[0, 0.6, 0]} s={[1.9, 0.6, 4.3]} m={body} round={0.15} />
			<B p={[0, 1.15, -0.25]} s={[1.7, 0.55, 2.2]} m={body} round={0.15} />
			<B p={[0, 1.15, 0.9]} s={[1.6, 0.48, 0.06]} m={glass} r={[-0.45, 0, 0]} />
			{[-1, 1].map((sd) => (
				<B key={sd} p={[sd * 0.86, 1.17, -0.25]} s={[0.02, 0.4, 1.9]} m={glass} />
			))}
			{[-1, 1].map((a) =>
				[-1, 1].map((b) => (
					<group key={`${a}${b}`} position={[a * 0.93, 0.36, b * 1.38]} rotation={[wheel, 0, Math.PI / 2]}>
						<mesh castShadow>
							<cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
							<meshStandardMaterial color="#1e1e22" roughness={0.9} />
						</mesh>
						<mesh>
							<cylinderGeometry args={[0.18, 0.18, 0.28, 12]} />
							<meshStandardMaterial color="#cfd2d6" metalness={0.6} roughness={0.3} />
						</mesh>
					</group>
				)),
			)}
			{[-0.62, 0.62].map((x) => (
				<mesh key={x} position={[x, 0.66, 2.16]}>
					<boxGeometry args={[0.34, 0.16, 0.02]} />
					<meshBasicMaterial color={[2.2, 2.1, 1.7]} toneMapped={false} />
				</mesh>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- rooms
const woodFloor = () =>
	ctex('woodfloor', 512, 512, (c, W, H) => {
		for (let y = 0; y < H; y += 64)
			for (let x = (y / 64) % 2 ? -100 : 0; x < W; x += 256) {
				const v = hash(x * 3 + y) * 30;
				c.fillStyle = `rgb(${170 + v},${118 + v * 0.7},${72 + v * 0.4})`;
				c.fillRect(x, y, 254, 62);
				c.fillStyle = 'rgba(0,0,0,0.05)';
				for (let k = 0; k < 6; k++) c.fillRect(x, y + 8 + k * 9, 254, 2);
			}
	}, [3, 3]);
const tileFloor = () =>
	ctex('tiles', 256, 256, (c, W, H) => {
		for (let y = 0; y < 8; y++)
			for (let x = 0; x < 8; x++) {
				c.fillStyle = (x + y) % 2 ? '#d8dce0' : '#eef0f2';
				c.fillRect(x * 32, y * 32, 32, 32);
			}
	}, [4, 4]);
export const Room: React.FC<{w: number; d: number; h?: number; wall: string; floor: 'wood' | 'tile'; night?: boolean; children?: React.ReactNode; focus: V3}> = ({w, d, h = 3.2, wall, floor, night, children, focus}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const wm = std(wall, 0.85);
	const fl = mat(`floor${floor}`, () => new THREE.MeshStandardMaterial({map: floor === 'wood' ? woodFloor() : tileFloor(), roughness: 0.55}));
	return (
		<group>
			<color attach="background" args={[night ? '#0e1630' : '#cfe3f2']} />
			<hemisphereLight args={[night ? '#5a6ab0' : '#ffffff', '#8a7a60', night ? 0.45 : 0.9]} />
			<ambientLight intensity={night ? 0.15 : 0.3} />
			<pointLight position={[focus[0], h - 0.3, focus[2]]} color="#ffe2b8" intensity={night ? 5 : 3} distance={9} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
			{!night && <directionalLight position={[focus[0] + 3, 6, focus[2] + 8]} intensity={1.4} color="#fff2dc" />}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={fl}>
				<planeGeometry args={[w, d]} />
			</mesh>
			<mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={std('#f6f3ee', 0.9)}>
				<planeGeometry args={[w, d]} />
			</mesh>
			<B p={[0, h / 2, -d / 2]} s={[w, h, 0.1]} m={wm} noShadow />
			<B p={[-w / 2, h / 2, 0]} s={[0.1, h, d]} m={wm} noShadow />
			<B p={[w / 2, h / 2, 0]} s={[0.1, h, d]} m={wm} noShadow />
			<B p={[0, 0.06, -d / 2 + 0.07]} s={[w, 0.12, 0.04]} m={std('#f6f3ee', 0.5)} noShadow />
			{/* window on the back wall */}
			<group position={[w * 0.22, 1.75, -d / 2 + 0.06]}>
				<B p={[0, 0, 0]} s={[1.5, 1.2, 0.06]} m={std('#f6f3ee', 0.5)} noShadow />
				<mesh position={[0, 0, 0.035]}>
					<planeGeometry args={[1.32, 1.02]} />
					<meshBasicMaterial color={night ? [0.08, 0.12, 0.3] : [1.6, 1.75, 1.9]} toneMapped={false} />
				</mesh>
				<B p={[0, 0, 0.05]} s={[0.05, 1.02, 0.03]} m={std('#f6f3ee', 0.5)} noShadow />
				<B p={[0, 0, 0.05]} s={[1.32, 0.05, 0.03]} m={std('#f6f3ee', 0.5)} noShadow />
			</group>
			{children}
		</group>
	);
};
const textTex = (key: string, text: string, bg: string, fg: string, w = 1024, h = 192, font = 96) =>
	ctex(`txt-${key}`, w, h, (c, W, H) => {
		c.fillStyle = bg;
		c.fillRect(0, 0, W, H);
		c.font = `900 ${font}px Montserrat`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		const cols = ['#e05a5a', '#f2c040', '#4a8ae0', '#5ab870', '#c070e0'];
		let x = W / 2 - c.measureText(text).width / 2;
		for (let i = 0; i < text.length; i++) {
			const cw = c.measureText(text[i]).width;
			c.fillStyle = fg === 'rainbow' ? cols[i % cols.length] : fg;
			c.fillText(text[i], x + cw / 2, H / 2 + 6);
			x += cw;
		}
	});
export const Banner: React.FC<{p: V3; text: string; w?: number}> = ({p, text, w = 2.6}) => (
	<mesh position={p}>
		<planeGeometry args={[w, w * 0.19]} />
		<meshStandardMaterial map={textTex(text, text, '#fdf8ee', 'rainbow')} roughness={0.8} />
	</mesh>
);
export const Cake: React.FC<{p: V3; t: number; lit: number; out: number; candles?: number}> = ({p, t, lit, out, candles = 13}) => (
	<group position={p}>
		<mesh position={[0, 0.09, 0]} castShadow>
			<cylinderGeometry args={[0.26, 0.26, 0.18, 32]} />
			<meshStandardMaterial color="#6b3e26" roughness={0.6} />
		</mesh>
		<mesh position={[0, 0.19, 0]}>
			<cylinderGeometry args={[0.265, 0.265, 0.04, 32]} />
			<meshStandardMaterial color="#fbeff2" roughness={0.4} />
		</mesh>
		{Array.from({length: candles}, (_, i) => {
			const a = (i / candles) * Math.PI * 2;
			return (
				<group key={i} position={[Math.sin(a) * 0.17, 0.26, Math.cos(a) * 0.17]}>
					<mesh>
						<cylinderGeometry args={[0.01, 0.01, 0.11, 8]} />
						<meshStandardMaterial color={['#4aa0e0', '#f2c040', '#e05a7a'][i % 3]} />
					</mesh>
					{i < lit && out < 0.05 && (
						<mesh position={[0, 0.075, 0]} scale={[1, 1.7 + Math.sin(t * 25 + i) * 0.2, 1]}>
							<sphereGeometry args={[0.016, 10, 8]} />
							<meshBasicMaterial color={[3, 2.2, 0.8]} toneMapped={false} />
						</mesh>
					)}
					{out > 0 && out < 1 && (
						<mesh position={[Math.sin(t * 3 + i) * 0.03, 0.1 + out * 0.4, 0]} scale={0.03 + out * 0.05}>
							<sphereGeometry args={[1, 10, 8]} />
							<meshStandardMaterial color="#cfcfcf" transparent opacity={0.7 * (1 - out)} depthWrite={false} />
						</mesh>
					)}
				</group>
			);
		})}
	</group>
);
export const Balloons: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		{[
			[-0.3, -0.2, '#e8453c'],
			[0.2, 0.15, '#3c7be8'],
			[0.05, -0.35, '#f2c040'],
		].map(([x, z, c], i) => (
			<group key={i}>
				<mesh position={[(x as number) + Math.sin(t * 1.3 + i) * 0.04, 1.3 + i * 0.12, z as number]} scale={[1, 1.15, 1]} castShadow>
					<sphereGeometry args={[0.2, 20, 14]} />
					<meshStandardMaterial color={c as string} roughness={0.25} />
				</mesh>
				<mesh position={[x as number, 0.65 + i * 0.06, z as number]}>
					<cylinderGeometry args={[0.004, 0.004, 1.2, 4]} />
					<meshBasicMaterial color="#444" />
				</mesh>
			</group>
		))}
	</group>
);
/** kitchen: table at the centre, counters on the back wall, fridge left */
export const Kitchen: React.FC<{t: number; banner: string; balloons?: boolean; children?: React.ReactNode}> = ({t, banner, balloons = true, children}) => (
	<Room w={7} d={6} wall="#f3e4c4" floor="wood" focus={[0, 0, 0]}>
		<B p={[-0.6, 0.45, -2.65]} s={[4.2, 0.9, 0.62]} m={std('#6f9ac4', 0.5)} />
		<B p={[-0.6, 0.93, -2.65]} s={[4.3, 0.06, 0.7]} m={std('#f4f1ea', 0.3)} />
		<B p={[-0.6, 2.25, -2.75]} s={[4.2, 0.8, 0.42]} m={std('#6f9ac4', 0.5)} />
		<B p={[-3.0, 1.0, -2.6]} s={[0.85, 2.0, 0.75]} m={std('#e8ecef', 0.25, 0.2)} round={0.06} />
		<Banner p={[0.3, 2.65, -2.92]} text={banner} w={3.2} />
		{/* table + chairs */}
		<B p={[0, 0.76, 0]} s={[1.6, 0.06, 1.0]} m={std('#a06a3e', 0.5)} />
		{[-1, 1].map((a) => [-1, 1].map((b) => <B key={`${a}${b}`} p={[a * 0.7, 0.37, b * 0.4]} s={[0.07, 0.74, 0.07]} m={std('#8a5a32', 0.6)} />))}
		<B p={[0, 0.795, 0]} s={[1.3, 0.01, 0.75]} m={std('#f7f2f4', 0.8)} noShadow />
		{balloons && <Balloons p={[-0.55, 0.79, 0.1]} t={t} />}
		{children}
	</Room>
);
export const Bedroom: React.FC<{night?: boolean; children?: React.ReactNode}> = ({night, children}) => (
	<Room w={5.5} d={5} wall={night ? '#7a8cc8' : '#a9c8e8'} floor="wood" night={night} focus={[0, 0, -0.5]}>
		{/* bed along the back wall, head left */}
		<B p={[0.2, 0.22, -1.6]} s={[2.2, 0.44, 1.2]} m={std('#8a5a3a', 0.6)} />
		<B p={[0.2, 0.5, -1.6]} s={[2.1, 0.16, 1.12]} m={std('#f4f1ea', 0.7)} round={0.05} />
		<B p={[0.55, 0.62, -1.6]} s={[1.5, 0.08, 1.16]} m={std('#3f6fb8', 0.7)} round={0.04} />
		<B p={[-0.92, 0.75, -1.6]} s={[0.1, 1.5, 1.2]} m={std('#8a5a3a', 0.6)} />
		<B p={[-0.6, 0.64, -1.6]} s={[0.36, 0.12, 0.7]} m={std('#ffffff', 0.8)} round={0.05} />
		<B p={[-1.6, 0.3, -2.0]} s={[0.5, 0.6, 0.45]} m={std('#a07a4a', 0.6)} />
		<mesh position={[-1.6, 0.86, -2.0]}>
			<cylinderGeometry args={[0.1, 0.16, 0.2, 16]} />
			<meshBasicMaterial color={night ? [2.4, 2.0, 1.2] : [1.0, 0.95, 0.85]} toneMapped={false} />
		</mesh>
		<B p={[1.9, 0.38, -1.9]} s={[1.0, 0.76, 0.6]} m={std('#e8e2d6', 0.6)} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.005, 0.2]}>
			<circleGeometry args={[1.1, 32]} />
			<meshStandardMaterial color="#e3a85a" roughness={0.95} />
		</mesh>
		{children}
	</Room>
);
const lockerTex = () =>
	ctex('locker', 128, 256, (c, W, H) => {
		c.fillStyle = '#3a6fc4';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(0,0,0,0.3)';
		c.fillRect(W - 4, 0, 4, H);
		for (let y = 24; y < 70; y += 10) c.fillRect(30, y, 68, 4);
		c.fillStyle = '#d8dce0';
		c.fillRect(92, 120, 12, 30);
	});
export const School: React.FC<{children?: React.ReactNode}> = ({children}) => (
	<Room w={8} d={5} wall="#f1e6c8" floor="tile" focus={[0, 0, 0]}>
		{Array.from({length: 12}, (_, i) => (
			<mesh key={i} position={[-3.6 + i * 0.65, 1.0, -2.25]} castShadow receiveShadow>
				<boxGeometry args={[0.62, 2.0, 0.45]} />
				<meshStandardMaterial map={lockerTex()} roughness={0.35} metalness={0.3} />
			</mesh>
		))}
		<B p={[2.6, 2.5, -2.4]} s={[1.6, 0.6, 0.04]} m={std('#c49a6a', 0.9)} />
		{[-2, 0, 2].map((x) => (
			<mesh key={x} position={[x, 3.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[1.2, 0.4]} />
				<meshBasicMaterial color={[2, 2, 1.9]} toneMapped={false} side={THREE.DoubleSide} />
			</mesh>
		))}
		{children}
	</Room>
);
export const Mug: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
	<group position={p} rotation={r}>
		<mesh castShadow>
			<cylinderGeometry args={[0.06, 0.055, 0.13, 16]} />
			<meshStandardMaterial color="#f4f1ea" roughness={0.3} />
		</mesh>
		<mesh position={[0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
			<torusGeometry args={[0.035, 0.012, 8, 16]} />
			<meshStandardMaterial color="#f4f1ea" roughness={0.3} />
		</mesh>
	</group>
);
