/**
 * Sets for "Don't Say His Name After Midnight" (Dec 2026).
 * ONE outdoor town (metres, Roblox toy scale: kid 1.35 m):
 *   road along z (x -3.5..3.5, z -40..46), sidewalks, houses both sides (Leo's house: east, front x = 9.5, door z = 0),
 *   street lamps that can go out one by one (lampLit), a wooden fence at z = -40 and the CORN FIELD behind it (z < -42),
 *   the PARK at the south end (z 47..84) with a soccer goal (goal line z = GOAL_Z, mouth facing -z) and the OLD WELL
 *   right behind the goal (WELL).
 * Rooms (open towards +z, closed ceiling): dining room, living room (sleepover, digital clock, front + back door), bedroom.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {Frame, noise, plankTex, tm, wallpaper} from '../numbers/Winter';
import {LakeHouse, Tree} from '../swap/Lake';
import {Glass, Jug, Plate} from '../town2/Props';

const PI = Math.PI;
const hash = (x: number) => {
	const s = Math.sin(x * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const LEO_FRONT = 9.5;
export const GOAL_Z = 58.5;
export const GOAL_W = 3.6;
export const GOAL_H = 1.7;
export const WELL: V3 = [0, 0, 63.5];
export const WELL_R = 1.75;
export const WELL_TOP = 0.85;
export const LAMPS: V3[] = [-32, -18, -4, 10, 24, 38].map((z, i) => [i % 2 ? 4.9 : -4.9, 0, z] as V3);
export const CORN_Z = -42;

// ---------------------------------------------------------------- textures
const roadTex = () =>
	ctex('sproad', 512, 512, (c, W, H) => {
		c.fillStyle = '#4a4e54';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 9000, 0.35, '#33363b');
		noise(c, W, H, 3000, 0.25, '#777c84');
		c.fillStyle = '#f2f2ee';
		for (const x of [0.03, 0.97]) c.fillRect(x * W - 4, 0, 8, H);
		c.fillStyle = '#f0c93a';
		for (let y = 0; y < H; y += 128) c.fillRect(W / 2 - 5, y + 20, 10, 70);
	}, [1, 14]);
const grassTex = (key: string, base: string, rep: [number, number]) =>
	ctex(key, 512, 512, (c, W, H) => {
		c.fillStyle = base;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 50; i++) {
			const x = hash(i) * W;
			const y = hash(i + 50) * H;
			const g = c.createRadialGradient(x, y, 0, x, y, 40 + hash(i + 9) * 90);
			g.addColorStop(0, hash(i + 3) > 0.5 ? 'rgba(140,200,90,0.3)' : 'rgba(60,110,40,0.3)');
			g.addColorStop(1, 'rgba(0,0,0,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, W, H);
		}
		noise(c, W, H, 9000, 0.35, '#4f8a35');
		noise(c, W, H, 5000, 0.3, '#9ad26a');
	}, rep);
const netTex = () =>
	ctex('snet', 256, 256, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		c.strokeStyle = 'rgba(245,245,245,0.95)';
		c.lineWidth = 3;
		for (let i = 0; i <= W; i += 21) {
			c.beginPath();
			c.moveTo(i, 0);
			c.lineTo(i, H);
			c.stroke();
			c.beginPath();
			c.moveTo(0, i);
			c.lineTo(W, i);
			c.stroke();
		}
	}, [3, 2]);
const stoneTex = () =>
	ctex('sstone', 256, 128, (c, W, H) => {
		c.fillStyle = '#5c5a56';
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 21)
			for (let x = (y / 21) % 2 ? -18 : 0; x < W; x += 36) {
				const l = 48 + hash(x * 7 + y) * 22;
				c.fillStyle = `hsl(30, 6%, ${l}%)`;
				c.beginPath();
				c.roundRect(x + 2, y + 2, 32, 17, 5);
				c.fill();
			}
		noise(c, W, H, 3000, 0.2, '#3a3936');
	}, [4, 1]);
export const clockTex = (txt: string) =>
	ctex(`clk${txt}`, 256, 128, (c, W, H) => {
		c.fillStyle = '#0b0b0d';
		c.fillRect(0, 0, W, H);
		c.font = '900 92px "DejaVu Sans Mono", monospace';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillStyle = '#ff2a20';
		c.shadowColor = '#ff2a20';
		c.shadowBlur = 16;
		c.fillText(txt, W / 2, H / 2 + 4);
	});
const skyTex = (night: boolean) =>
	ctex(night ? 'sskyN' : 'sskyD', 64, 512, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		if (night) {
			g.addColorStop(0, '#03050f');
			g.addColorStop(0.4, '#0a1233');
			g.addColorStop(0.5, '#1c2a5c');
			g.addColorStop(1, '#0a0f22');
		} else {
			g.addColorStop(0, '#5b9be0');
			g.addColorStop(0.45, '#a8cdf0');
			g.addColorStop(0.5, '#e8f2fa');
			g.addColorStop(1, '#cfe0ee');
		}
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
	});

// ---------------------------------------------------------------- lights: day sun or moon night (with or without lamps)
export const Sky: React.FC<{night: boolean; focus: V3; area?: number}> = ({night, focus, area = 12}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	const target = useMemo(() => new THREE.Object3D(), []);
	target.position.set(...focus);
	target.updateMatrixWorld();
	const sun = night ? new THREE.Vector3(-0.45, 0.7, -0.55).normalize() : new THREE.Vector3(0.45, 0.8, 0.4).normalize();
	const stars = useMemo(() => {
		const g = new THREE.BufferGeometry();
		const p: number[] = [];
		for (let i = 0; i < 700; i++) {
			const a = hash(i * 1.7) * 2 * PI;
			const e = 0.08 + hash(i * 3.3) * 1.3;
			p.push(Math.cos(a) * Math.cos(e) * 280, Math.sin(e) * 280, Math.sin(a) * Math.cos(e) * 280);
		}
		g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
		return g;
	}, []);
	const fog = night ? '#0b1230' : '#d4e6f2';
	return (
		<>
			<color attach="background" args={[fog]} />
			<fog attach="fog" args={[fog, night ? 28 : 40, night ? 115 : 160]} />
			<primitive object={target} />
			<hemisphereLight args={night ? ['#6a80d0', '#161a2c', 0.75] : ['#bcd6ff', '#7a8a5a', 1.05]} />
			<ambientLight intensity={night ? 0.22 : 0.3} color={night ? '#90a4e0' : '#ffffff'} />
			<directionalLight
				position={[focus[0] + sun.x * 30, focus[1] + sun.y * 30, focus[2] + sun.z * 30]}
				target={target}
				intensity={night ? 1.05 : 2.8}
				color={night ? '#a8bcff' : '#fff1dc'}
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
			<mesh scale={300} renderOrder={-1}>
				<sphereGeometry args={[1, 32, 16]} />
				<meshBasicMaterial map={skyTex(night)} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
			</mesh>
			{night ? (
				<>
					<points geometry={stars}>
						<pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} fog={false} toneMapped={false} />
					</points>
					<mesh position={[sun.x * 240, sun.y * 240, sun.z * 240]}>
						<sphereGeometry args={[10, 24, 16]} />
						<meshBasicMaterial color={[2.4, 2.4, 2.1]} fog={false} toneMapped={false} />
					</mesh>
				</>
			) : (
				<mesh position={[sun.x * 240, sun.y * 240, sun.z * 240]}>
					<sphereGeometry args={[8, 24, 16]} />
					<meshBasicMaterial color={[2.2, 2.1, 1.8]} fog={false} toneMapped={false} />
				</mesh>
			)}
		</>
	);
};

// ---------------------------------------------------------------- street lamp (lit 0..1, flickers on the way out)
const Lamp: React.FC<{p: V3; lit: number}> = ({p, lit}) => {
	const side = p[0] > 0 ? -1 : 1;
	return (
		<group position={p}>
			<B p={[0, 2.1, 0]} s={[0.13, 4.2, 0.13]} m={std('#2c3036', 0.5, 0.5)} />
			<B p={[0, 0.15, 0]} s={[0.36, 0.3, 0.36]} m={std('#2c3036', 0.5, 0.5)} />
			<B p={[side * 0.55, 4.15, 0]} s={[1.2, 0.09, 0.09]} m={std('#2c3036', 0.5, 0.5)} />
			<B p={[side * 1.05, 4.05, 0]} s={[0.5, 0.16, 0.34]} m={std('#2c3036', 0.5, 0.5)} />
			<mesh position={[side * 1.05, 3.94, 0]} material={lit > 0.02 ? glow([2.6 * lit + 0.05, 2.1 * lit + 0.05, 1.2 * lit + 0.05]) : std('#3a3e46', 0.3, 0.2)}>
				<boxGeometry args={[0.38, 0.06, 0.26]} />
			</mesh>
			{lit > 0.02 && <pointLight position={[side * 1.05, 3.6, 0]} color="#ffcf8a" intensity={9 * lit} distance={11} decay={1.5} />}
		</group>
	);
};

// ---------------------------------------------------------------- corn field (instanced stalks with leaves + tassels)
/** one corn leaf: a long tapered blade that rises from the stalk then arches and droops, with a slight twist (local +x = out) */
const leafGeo = (() => {
	const n = 10;
	const L = 0.95;
	const pos: number[] = [];
	const idx: number[] = [];
	for (let i = 0; i <= n; i++) {
		const u = i / n;
		const x = u * L;
		const y = L * (0.55 * u - 0.75 * u * u);
		const w = 0.075 * Math.sin(PI * Math.min(1, u * 1.15 + 0.08)) * (1 - 0.85 * u) + 0.004;
		const tw = 0.5 * u;
		const fold = 0.012 * (1 - u);
		pos.push(x, y + Math.sin(tw) * w, -w * Math.cos(tw), x, y + fold, 0, x, y - Math.sin(tw) * w, w * Math.cos(tw));
		if (i < n) {
			const a = i * 3;
			const b = a + 3;
			idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
})();
/** tassel: a spray of thin strands at the top of the stalk */
const tasselGeo = (() => {
	const parts: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 7; i++) {
		const c = new THREE.CylinderGeometry(0.004, 0.009, 0.36, 3);
		c.translate(0, 0.18, 0);
		const a = (i / 7) * PI * 2;
		c.rotateZ(i === 0 ? 0 : 0.55);
		c.rotateY(a);
		parts.push(c.toNonIndexed());
	}
	const pos = parts.flatMap((p) => Array.from(p.getAttribute('position').array as Float32Array));
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.computeVertexNormals();
	return g;
})();
const CornField: React.FC<{x0: number; x1: number; z0: number; z1: number}> = ({x0, x1, z0, z1}) => {
	const meshes = useMemo(() => {
		const pts: {x: number; z: number; h: number; r: number; lean: number}[] = [];
		let i = 0;
		for (let z = z0; z > z1; z -= 0.62)
			for (let x = x0; x < x1; x += 0.55) {
				i++;
				if (Math.abs(x) < 1.1 && z > z0 - 5) continue;
				pts.push({x: x + (hash(i) - 0.5) * 0.3, z: z + (hash(i + 0.5) - 0.5) * 0.25, h: 2.2 + hash(i * 2.1) * 0.6, r: hash(i * 3.7) * PI * 2, lean: (hash(i * 5.3) - 0.5) * 0.08});
			}
		const stalk = new THREE.CylinderGeometry(0.022, 0.04, 1, 6);
		stalk.translate(0, 0.5, 0);
		const node = new THREE.TorusGeometry(0.03, 0.009, 4, 8);
		node.rotateX(PI / 2);
		const cob = new THREE.CylinderGeometry(0.03, 0.045, 0.24, 7);
		cob.translate(0, 0.12, 0);
		const husk = new THREE.ConeGeometry(0.05, 0.3, 6);
		husk.translate(0, 0.17, 0);
		const LEAVES = 6;
		const make = (geo: THREE.BufferGeometry, m: THREE.Material, place: (o: THREE.Object3D, p: (typeof pts)[0], k: number) => void, per = 1, tint?: (p: (typeof pts)[0], k: number) => THREE.Color) => {
			const im = new THREE.InstancedMesh(geo, m, pts.length * per);
			const o = new THREE.Object3D();
			pts.forEach((p, n) => {
				for (let k = 0; k < per; k++) {
					o.position.set(p.x, 0, p.z);
					o.rotation.set(p.lean, 0, p.lean * 0.7);
					o.scale.set(1, 1, 1);
					place(o, p, k);
					o.updateMatrix();
					im.setMatrixAt(n * per + k, o.matrix);
					if (tint) im.setColorAt(n * per + k, tint(p, k));
				}
			});
			im.castShadow = false;
			im.receiveShadow = true;
			return im;
		};
		const leafM = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.75, side: THREE.DoubleSide});
		const green = (p: (typeof pts)[0], k: number) => {
			const v = hash(p.x * 7.1 + p.z * 3.3 + k);
			return new THREE.Color().setHSL(0.24 + v * 0.05, 0.45 + v * 0.15, 0.24 + v * 0.1 + (k > 3 ? 0.04 : 0));
		};
		const leafAt = (o: THREE.Object3D, p: (typeof pts)[0], k: number) => {
			const y = 0.35 + (k / LEAVES) * (p.h - 0.6);
			const a = p.r + k * 2.4;
			o.position.y = y;
			o.rotation.set(0, a, 0.15 + (k / LEAVES) * 0.35);
			const s = 1.05 - (k / LEAVES) * 0.45;
			o.scale.set(s, s, s);
		};
		return [
			make(stalk, std('#6f9440', 0.8), (o, p) => o.scale.set(1, p.h, 1)),
			make(node, std('#5c7d34', 0.8), (o, p, k) => (o.position.y = 0.35 + (k / 3) * (p.h - 0.6)), 3),
			make(leafGeo, leafM, leafAt, LEAVES, green),
			make(cob, std('#e8c34a', 0.6), (o, p) => {
				o.position.y = p.h * 0.48;
				o.rotation.set(0, p.r + 1.2, 0.5);
				o.position.x += Math.cos(p.r + 1.2) * 0.04;
			}),
			make(husk, std('#9cb85a', 0.8), (o, p) => {
				o.position.y = p.h * 0.48 - 0.03;
				o.rotation.set(0, p.r + 1.2, 0.5);
				o.position.x += Math.cos(p.r + 1.2) * 0.03;
			}),
			make(tasselGeo, std('#d2b064', 0.85), (o, p) => (o.position.y = p.h - 0.02)),
		];
	}, [x0, x1, z0, z1]);

	return (
		<group>
			{meshes.map((m, i) => (
				<primitive key={i} object={m} />
			))}
		</group>
	);
};

// ---------------------------------------------------------------- soccer goal + old well + ball
export const Goal: React.FC<{z: number; shake?: number}> = ({z, shake = 0}) => {
	const post = std('#f4f4f2', 0.4);
	const D = 1.3;
	const net = mat('snetm', () => new THREE.MeshStandardMaterial({map: netTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9}));
	return (
		<group position={[0, 0, z]}>
			{[-1, 1].map((s) => (
				<group key={s}>
					<B p={[(s * GOAL_W) / 2, GOAL_H / 2, 0]} s={[0.1, GOAL_H, 0.1]} m={post} />
					<B p={[(s * GOAL_W) / 2, 0.03, D / 2]} s={[0.06, 0.06, D]} m={post} />
					<B p={[(s * GOAL_W) / 2, GOAL_H / 2, D]} s={[0.05, GOAL_H, 0.05]} m={post} />
					<mesh position={[(s * GOAL_W) / 2, GOAL_H / 2, D / 2]} rotation={[0, PI / 2, 0]} material={net}>
						<planeGeometry args={[D, GOAL_H]} />
					</mesh>
				</group>
			))}
			<B p={[0, GOAL_H, 0]} s={[GOAL_W + 0.1, 0.1, 0.1]} m={post} />
			<B p={[0, GOAL_H, D]} s={[GOAL_W, 0.05, 0.05]} m={post} />
			{/* back net (bulges when the ball hits it) + roof net */}
			<mesh position={[0, GOAL_H / 2, D + shake * 0.35]} scale={[1, 1, 1]} material={net}>
				<planeGeometry args={[GOAL_W, GOAL_H]} />
			</mesh>
			<mesh position={[0, GOAL_H, D / 2]} rotation={[-PI / 2, 0, 0]} material={net}>
				<planeGeometry args={[GOAL_W, D]} />
			</mesh>
		</group>
	);
};
export const Well: React.FC<{p: V3}> = ({p}) => {
	const st = tm('sstonem', stoneTex(), 0.95);
	const wood = std('#6a4a2c', 0.85);
	return (
		<group position={p}>
			<mesh position={[0, WELL_TOP / 2, 0]} material={st} castShadow receiveShadow>
				<cylinderGeometry args={[WELL_R, WELL_R + 0.05, WELL_TOP, 24, 1, true]} />
			</mesh>
			<mesh position={[0, WELL_TOP / 2, 0]} material={std('#3f3d3a', 0.95)}>
				<cylinderGeometry args={[WELL_R - 0.16, WELL_R - 0.16, WELL_TOP, 24, 1, true]} />
			</mesh>
			<mesh position={[0, WELL_TOP, 0]} rotation={[-PI / 2, 0, 0]} material={std('#76726a', 0.9)}>
				<ringGeometry args={[WELL_R - 0.16, WELL_R + 0.06, 24]} />
			</mesh>
			{/* the dark shaft */}
			<mesh position={[0, 0.02, 0]} rotation={[-PI / 2, 0, 0]} material={glow([0.0, 0.0, 0.0])}>
				<circleGeometry args={[WELL_R - 0.16, 24]} />
			</mesh>
			{/* wooden frame, roof, bucket */}
			{[-1, 1].map((s) => (
				<B key={s} p={[s * (WELL_R + 0.02), WELL_TOP + 0.75, 0]} s={[0.12, 1.5, 0.12]} m={wood} />
			))}
			<B p={[0, WELL_TOP + 1.25, 0]} s={[WELL_R * 2 + 0.3, 0.08, 0.08]} m={wood} />
			{[-1, 1].map((s) => (
				<B key={s} p={[0, WELL_TOP + 1.62, s * 0.42]} s={[WELL_R * 2 + 0.6, 0.06, 1.0]} r={[s * 0.62, 0, 0]} m={std('#7a3a2a', 0.8)} />
			))}
			<mesh position={[0.3, WELL_TOP + 0.85, 0]} material={wood}>
				<cylinderGeometry args={[0.14, 0.11, 0.24, 12]} />
			</mesh>
			<B p={[0.3, WELL_TOP + 1.07, 0]} s={[0.01, 0.36, 0.01]} m={std('#c9b48a', 0.9)} />
		</group>
	);
};
const ballTex = () =>
	ctex('sball', 256, 128, (c, W, H) => {
		c.fillStyle = '#f6f6f2';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#151515';
		for (let i = 0; i < 12; i++) {
			const x = (i % 6) * (W / 6) + ((Math.floor(i / 6) % 2) * W) / 12 + 20;
			const y = Math.floor(i / 6) * (H / 2) + H / 4;
			c.beginPath();
			for (let k = 0; k < 5; k++) c.lineTo(x + 13 * Math.cos((k * 2 * PI) / 5), y + 13 * Math.sin((k * 2 * PI) / 5));
			c.fill();
		}
	});
export const Ball: React.FC<{p: V3; spin?: number}> = ({p, spin = 0}) => (
	<mesh position={[p[0], p[1] + 0.12, p[2]]} rotation={[spin, 0, 0]} castShadow material={mat('sballm', () => new THREE.MeshStandardMaterial({map: ballTex(), roughness: 0.5}))}>
		<sphereGeometry args={[0.12, 20, 14]} />
	</mesh>
);

// ---------------------------------------------------------------- a car (drives along the road, x = lane)
export const Car: React.FC<{p: V3; col?: string; wheel?: number; lights?: boolean}> = ({p, col = '#2e6fd6', wheel = 0, lights = true}) => {
	const body = std(col, 0.25, 0.1);
	const glass = std('#22324a', 0.1, 0.3);
	return (
		<group position={p}>
			<B p={[0, 0.6, 0]} s={[1.9, 0.6, 4.3]} m={body} round={0.15} />
			<B p={[0, 1.15, 0.25]} s={[1.7, 0.55, 2.2]} m={body} round={0.15} />
			<B p={[0, 1.15, -0.9]} s={[1.6, 0.48, 0.06]} m={glass} r={[0.45, 0, 0]} />
			{[-1, 1].map((sd) => (
				<B key={sd} p={[sd * 0.86, 1.17, 0.25]} s={[0.02, 0.4, 1.9]} m={glass} />
			))}
			{[-1, 1].map((a) =>
				[-1, 1].map((b) => (
					<group key={`${a}${b}`} position={[a * 0.93, 0.36, b * 1.38]} rotation={[wheel, 0, PI / 2]}>
						<mesh castShadow>
							<cylinderGeometry args={[0.36, 0.36, 0.26, 18]} />
							<meshStandardMaterial color="#1e1e22" roughness={0.9} />
						</mesh>
					</group>
				)),
			)}
			{lights &&
				[-1, 1].map((s) => (
					<mesh key={s} position={[s * 0.62, 0.68, -2.16]} material={glow([3, 2.8, 2.2])}>
						<boxGeometry args={[0.36, 0.16, 0.04]} />
					</mesh>
				))}
			{lights && <pointLight position={[0, 0.9, -4.0]} intensity={8} distance={10} decay={1.5} color="#fff4dc" />}
		</group>
	);
};

// ---------------------------------------------------------------- THE TOWN
const Fence: React.FC<{p: V3; len: number; yaw?: number}> = ({p, len, yaw = 0}) => {
	const w = std('#8a6a44', 0.85);
	const n = Math.round(len / 2);
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			{Array.from({length: n + 1}, (_, i) => (
				<B key={i} p={[-len / 2 + (i * len) / n, 0.55, 0]} s={[0.12, 1.1, 0.12]} m={w} />
			))}
			<B p={[0, 0.85, 0]} s={[len, 0.1, 0.05]} m={w} />
			<B p={[0, 0.45, 0]} s={[len, 0.1, 0.05]} m={w} />
		</group>
	);
};
/** lampLit: per lamp 0..1. windows: 1 = lit (night), 0 = dark / day glass. leoDoor: front door open 0..1 */
export const Town: React.FC<{t: number; night: boolean; lampLit?: number[]; windows?: number; goalShake?: number; children?: React.ReactNode}> = ({night, lampLit, windows = night ? 1 : 0, goalShake = 0, children}) => (
	<group>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow material={tm('sgrass', grassTex('sgrass', '#6aa848', [60, 60]), 0.95)}>
			<planeGeometry args={[320, 320]} />
		</mesh>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 3]} receiveShadow material={tm('sroadm', roadTex(), 0.8)}>
			<planeGeometry args={[7, 86]} />
		</mesh>
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[s * 4.4, 0.06, 3]} s={[1.8, 0.12, 86]} m={std('#c9c6bf', 0.9)} round={0.01} />
				<B p={[s * 3.55, 0.09, 3]} s={[0.22, 0.18, 86]} m={std('#a3a39e', 0.9)} round={0.01} />
			</group>
		))}
		{/* paths to the doors */}
		{[-16, 0, 16, 32].map((z) => (
			<B key={`pe${z}`} p={[7.4, 0.04, z]} s={[3.8, 0.08, 1.6]} m={std('#c2b8a6', 0.9)} round={0.01} />
		))}
		{[-8, 8, 24].map((z) => (
			<B key={`pw${z}`} p={[-7.4, 0.04, z]} s={[3.8, 0.08, 1.6]} m={std('#c2b8a6', 0.9)} round={0.01} />
		))}
		<LakeHouse pos={[LEO_FRONT + 4.5, 0, 0]} yaw={-PI / 2} col="#f2d27a" night={windows} />
		<LakeHouse pos={[LEO_FRONT + 4.5, 0, -16]} yaw={-PI / 2} col="#e89a8a" night={windows} />
		<LakeHouse pos={[LEO_FRONT + 4.5, 0, 16]} yaw={-PI / 2} col="#8fc0d8" night={windows} />
		<LakeHouse pos={[LEO_FRONT + 4.5, 0, 32]} yaw={-PI / 2} col="#b8d89a" night={windows} />
		<LakeHouse pos={[-LEO_FRONT - 4.5, 0, -8]} yaw={PI / 2} col="#d8b8e8" night={windows} />
		<LakeHouse pos={[-LEO_FRONT - 4.5, 0, 8]} yaw={PI / 2} col="#f0f0e6" night={windows} />
		<LakeHouse pos={[-LEO_FRONT - 4.5, 0, 24]} yaw={PI / 2} col="#f2b26a" night={windows} />
		{[-23.5, -8.5, 7.5, 23.5].map((z) => (
			<RbModel key={`fe${z}`} id={MODEL.fence} pos={[6.2, 0, z]} yaw={PI / 2} scale={0.27} />
		))}
		{[-15.5, 0.5, 16.5].map((z) => (
			<RbModel key={`fw${z}`} id={MODEL.fence} pos={[-6.2, 0, z]} yaw={PI / 2} scale={0.27} />
		))}
		<RbModel id={MODEL.mailbox} pos={[5.9, 0, -2.6]} yaw={-PI / 2} />
		<RbModel id={MODEL.mailbox} pos={[-5.9, 0, 5.4]} yaw={PI / 2} />
		<RbModel id={MODEL.trash} pos={[5.7, 0, 13.2]} />
		<RbModel id={MODEL.bush} pos={[7.0, 0, 3.0]} scale={0.15} />
		<RbModel id={MODEL.flowerBed} pos={[8.6, 0, -3.2]} yaw={PI / 2} scale={0.13} />
		{LAMPS.map((p, i) => (
			<Lamp key={i} p={p} lit={lampLit?.[i] ?? (night ? 1 : 0)} />
		))}
		{[
			[-21, -20, 1.2], [21, -26, 1.1], [-22, 14, 1.0], [22, 22, 1.3], [-20, 34, 1.1], [24, 6, 1.2], [-26, -2, 1.3], [20, 42, 1.0],
		].map(([x, z, s], i) => (
			<Tree key={`t${i}`} p={[x, 0, z]} s={s} tone={i} />
		))}
		{/* end of the street: fence, then the corn field */}
		<Fence p={[-12, 0, -40]} len={17} />
		<Fence p={[12, 0, -40]} len={17} />
		<B p={[0, 0.02, -41]} s={[2.2, 0.04, 3]} m={std('#8a7454', 0.95)} round={0.01} />
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, -76]} receiveShadow material={std('#5a4630', 0.95)}>
			<planeGeometry args={[90, 70]} />
		</mesh>
		<CornField x0={-26} x1={26} z0={CORN_Z} z1={-74} />
		{/* the park at the south end */}
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.008, 58.5]} receiveShadow material={tm('spark', grassTex('spark', '#79b851', [10, 7]), 0.95)}>
			<planeGeometry args={[34, 24]} />
		</mesh>
		{/* pitch lines */}
		{[
			[0, 51.5, 7, 0.08], [-3.5, 55, 0.08, 7], [3.5, 55, 0.08, 7],
		].map(([x, z, w, d], i) => (
			<mesh key={`ln${i}`} rotation={[-PI / 2, 0, 0]} position={[x, 0.014, z]} material={std('#f4f4ee', 0.8)}>
				<planeGeometry args={[w, d]} />
			</mesh>
		))}
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.014, 52.5]} material={std('#f4f4ee', 0.8)}>
			<circleGeometry args={[0.12, 12]} />
		</mesh>
		<Fence p={[-10.5, 0, 46.5]} len={13} />
		<Fence p={[10.5, 0, 46.5]} len={13} />
		{[-1, 1].map((s) => (
			<group key={s}>
				<B p={[s * 3.9, 1.1, 46.5]} s={[0.3, 2.2, 0.3]} m={std('#a8a39a', 0.8)} />
				<Fence p={[s * 17, 0, 58.3]} len={23.5} yaw={PI / 2} />
			</group>
		))}
		<Fence p={[0, 0, 70]} len={34} />
		<Goal z={GOAL_Z} shake={goalShake} />
		<Well p={WELL} />
		<RbModel id={MODEL.bench} pos={[-14.5, 0, 53]} yaw={PI / 2} />
		<RbModel id={MODEL.bench} pos={[14.5, 0, 55]} yaw={-PI / 2} />
				{[
			[-14, 49.5, 1.0], [14, 50, 1.1], [-14, 68, 1.2], [13, 68, 1.0], [8, 67.5, 0.9], [-24, 62, 1.3], [24, 58, 1.2], [0, 76, 1.3], [-8, 78, 1.1], [9, 77, 1.2],
		].map(([x, z, s], i) => (
			<Tree key={`pt${i}`} p={[x, 0, z]} s={s} tone={i + 3} />
		))}
		{children}
	</group>
);

// ---------------------------------------------------------------- rooms (open towards +z, ceiling closed)
const Room: React.FC<{w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; children?: React.ReactNode}> = ({w, d, h, wall, floor, children}) => (
	<group>
		<mesh rotation={[-PI / 2, 0, 0]} receiveShadow material={floor}>
			<planeGeometry args={[w, d]} />
		</mesh>
		<mesh position={[0, h, 0]} rotation={[PI / 2, 0, 0]} material={std('#f4f0e8', 0.9)}>
			<planeGeometry args={[w, d]} />
		</mesh>
		<B p={[0, h / 2, -d / 2]} s={[w, h, 0.12]} m={wall} noShadow />
		<B p={[-w / 2, h / 2, 0]} s={[0.12, h, d]} m={wall} noShadow />
		<B p={[w / 2, h / 2, 0]} s={[0.12, h, d]} m={wall} noShadow />
		<B p={[0, 0.06, -d / 2 + 0.08]} s={[w, 0.12, 0.04]} m={std('#f6f3ee', 0.5)} noShadow />
		{children}
	</group>
);
export const RoomLights: React.FC<{night: boolean; focus: V3; lamp?: number; tv?: number; h?: number}> = ({night, focus, lamp = 1, tv = 0, h = 3.3}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	return (
		<>
			<color attach="background" args={[night ? '#0b1022' : '#d8e6f0']} />
			<hemisphereLight args={[night ? '#5a6ab0' : '#ffffff', '#6a5a48', night ? 0.42 + lamp * 0.2 : 0.95]} />
			<ambientLight intensity={night ? 0.12 : 0.32} color={night ? '#8fa0e0' : '#ffffff'} />
			{lamp > 0.01 && <pointLight position={[focus[0], h - 0.35, focus[2]]} color="#ffdcae" intensity={(night ? 6 : 3) * lamp} distance={10} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />}
			{!night && <directionalLight position={[focus[0] + 3, 6, focus[2] + 8]} intensity={1.4} color="#fff2dc" />}
			{tv > 0.01 && <pointLight position={[0, 1.0, -2.2]} color="#7ab0ff" intensity={3.5 * tv} distance={6} decay={1.5} />}
		</>
	);
};
const RWindow: React.FC<{p: V3; night: boolean; w?: number; h?: number; yaw?: number}> = ({p, night, w = 1.4, h = 1.3, yaw = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0, 0]} s={[w + 0.16, h + 0.16, 0.06]} m={std('#f6f3ee', 0.5)} noShadow />
		<mesh position={[0, 0, 0.035]} material={glow(night ? [0.05, 0.08, 0.22] : [1.5, 1.7, 1.9])}>
			<planeGeometry args={[w, h]} />
		</mesh>
		{night && (
			<mesh position={[w * 0.28, h * 0.25, 0.04]} material={glow([1.6, 1.6, 1.4])}>
				<circleGeometry args={[0.07, 14]} />
			</mesh>
		)}
		<B p={[0, 0, 0.05]} s={[0.05, h, 0.03]} m={std('#f6f3ee', 0.5)} noShadow />
		<B p={[0, 0, 0.05]} s={[w, 0.05, 0.03]} m={std('#f6f3ee', 0.5)} noShadow />
		<B p={[-w / 2 - 0.22, -0.05, 0.08]} s={[0.36, h + 0.35, 0.05]} m={std('#8a3a4a', 0.95)} round={0.02} />
		<B p={[w / 2 + 0.22, -0.05, 0.08]} s={[0.36, h + 0.35, 0.05]} m={std('#8a3a4a', 0.95)} round={0.02} />
	</group>
);
const Chair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.45, 0]} s={[0.5, 0.06, 0.5]} m={std('#7a4a2a', 0.6)} />
		<B p={[0, 0.85, 0.23]} s={[0.5, 0.8, 0.06]} m={std('#7a4a2a', 0.6)} />
		{[[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]].map(([x, z]) => (
			<B key={`${x}${z}`} p={[x, 0.22, z]} s={[0.05, 0.44, 0.05]} m={std('#6a3a1a', 0.6)} />
		))}
	</group>
);
/** dining room: table at the middle (top y 0.78), Max at the left end facing +x, Leo at the right side, Zoe on the far side */
export const TABLE_TOP = 0.8;
export const Dining: React.FC<{night: boolean; children?: React.ReactNode}> = ({night, children}) => {
	const wall = tm('sdwall', wallpaper('sd', '#e7dcc0', '#ddd0b0', [6, 2]));
	const floor = tm('sdfloor', plankTex('sdf', '#8b5e3c', [8, 8]), 0.6);
	return (
		<Room w={8} d={6.5} h={3.4} wall={wall} floor={floor}>
			<RWindow p={[1.6, 1.8, -3.17]} night={night} />
			<Frame p={[-1.6, 2.1, -3.16]} col="#6f9ad0" />
			<Frame p={[-0.6, 2.35, -3.16]} col="#d89a6a" w={0.5} h={0.6} />
			<B p={[-3.4, 0.45, -2.6]} s={[1.0, 0.9, 0.5]} m={std('#8a5a3a', 0.6)} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]} material={std('#2f5a7a', 0.95)}>
				<planeGeometry args={[4.4, 3.2]} />
			</mesh>
			<B p={[0, TABLE_TOP - 0.05, 0]} s={[2.2, 0.08, 1.2]} m={tm('sdtable', plankTex('sdtb', '#a3734d', [2, 1]), 0.5)} />
			<B p={[0, TABLE_TOP, 0]} s={[2.3, 0.02, 1.3]} m={std('#f6f2ea', 0.9)} round={0.005} />
			{[[-1.0, -0.5], [1.0, -0.5], [-1.0, 0.5], [1.0, 0.5]].map(([x, z]) => (
				<B key={`${x}${z}`} p={[x, (TABLE_TOP - 0.09) / 2, z]} s={[0.09, TABLE_TOP - 0.09, 0.09]} m={std('#7a4a2a', 0.6)} />
			))}
			<Chair p={[-1.45, 0, 0]} yaw={-PI / 2} />
			<Chair p={[0.4, 0, -0.95]} yaw={PI} />
			<Chair p={[1.45, 0, 0]} yaw={PI / 2} />
			<Chair p={[-0.3, 0, -0.95]} yaw={PI} />
			<Plate p={[-0.82, TABLE_TOP + 0.01, 0]} items="pancakes" n={3} />
			<Plate p={[0.82, TABLE_TOP + 0.01, 0]} items="pancakes" n={3} />
			<Plate p={[0.4, TABLE_TOP + 0.01, -0.4]} items="cookies" n={4} />
			<Plate p={[-0.3, TABLE_TOP + 0.01, -0.4]} items="pancakes" n={2} />
			<Glass p={[-0.7, TABLE_TOP + 0.01, 0.3]} />
			<Glass p={[0.7, TABLE_TOP + 0.01, 0.3]} />
			<Jug p={[0.05, TABLE_TOP + 0.01, 0.1]} />
			{/* lamp over the table */}
			<mesh position={[0, 2.85, 0]} material={glow(night ? [1.8, 1.4, 0.9] : [1.2, 1.1, 0.9])}>
				<sphereGeometry args={[0.2, 14, 10]} />
			</mesh>
			<B p={[0, 3.15, 0]} s={[0.03, 0.5, 0.03]} m={std('#333')} />
			{children}
		</Room>
	);
};
/** living room: sofa against the back wall, TV on the right wall, sleeping bags on the rug, digital clock under the TV,
 * FRONT door on the left wall (x = -LIV_W/2), BACK door on the back wall at the right (x = 2.4) */
export const LIV_W = 8;
export const LIV_D = 6.5;
export const BACK_DOOR: V3 = [2.6, 0, -LIV_D / 2];
export const FRONT_DOOR: V3 = [-LIV_W / 2, 0, -0.4];
export const Living: React.FC<{night: boolean; t: number; clock: string; frontShake?: number; backOpen?: number; lamp?: number; children?: React.ReactNode}> = ({night, t, clock, frontShake = 0, backOpen = 0, children}) => {
	const wall = tm('slwall', wallpaper('sl', '#c9d8c0', '#bccdb2', [6, 2]));
	const floor = tm('slfloor', plankTex('slf', '#9a6a44', [8, 8]), 0.6);
	const sofa = std('#4a5f8a', 0.9);
	const sh = frontShake > 0 ? Math.sin(t * 70) * 0.05 * frontShake : 0;
	return (
		<Room w={LIV_W} d={LIV_D} h={3.3} wall={wall} floor={floor}>
			<RWindow p={[-1.2, 1.8, -LIV_D / 2 + 0.08]} night={night} />
			<Frame p={[0.6, 2.2, -LIV_D / 2 + 0.08]} col="#e0b04a" w={0.6} h={0.5} />
			{/* sofa */}
			<group position={[-0.6, 0, -2.5]}>
				<B p={[0, 0.25, 0]} s={[2.6, 0.5, 0.95]} m={sofa} round={0.08} />
				<B p={[0, 0.75, -0.38]} s={[2.6, 0.6, 0.22]} m={sofa} round={0.08} />
				{[-1, 1].map((s) => (
					<B key={s} p={[s * 1.38, 0.45, 0]} s={[0.22, 0.6, 0.95]} m={sofa} round={0.08} />
				))}
				<B p={[0.7, 0.58, -0.1]} s={[0.5, 0.14, 0.45]} m={std('#f0e0a0', 0.9)} round={0.06} />
			</group>
			{/* TV + stand + clock on the right wall */}
			<group position={[LIV_W / 2 - 0.3, 0, -0.6]} rotation={[0, -PI / 2, 0]}>
				<B p={[0, 0.3, 0]} s={[1.8, 0.6, 0.45]} m={std('#5a4030', 0.6)} />
				<B p={[0, 1.35, -0.1]} s={[1.7, 1.0, 0.08]} m={std('#111', 0.3)} />
				<mesh position={[0, 1.35, -0.05]} material={glow(night ? [0.35, 0.55, 1.1] : [0.1, 0.12, 0.15])}>
					<planeGeometry args={[1.58, 0.88]} />
				</mesh>
				<group position={[0.55, 0.62, 0.0]}>
					<B p={[0, 0.09, 0]} s={[0.46, 0.2, 0.16]} m={std('#1b1b1e', 0.4)} />
					<mesh position={[0, 0.09, 0.085]} material={mat(`clkm${clock}`, () => new THREE.MeshBasicMaterial({map: clockTex(clock), toneMapped: false}))}>
						<planeGeometry args={[0.4, 0.16]} />
					</mesh>
				</group>
			</group>
			{/* rug + two sleeping bags + pillows + snacks + flashlight */}
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0.2]} material={std('#b84a4a', 0.95)}>
				<planeGeometry args={[4.4, 3.0]} />
			</mesh>
			{[[-0.9, '#7a4ac8'], [0.6, '#e85a9a']].map(([x, c]) => (
				<group key={x as number} position={[x as number, 0, 0.3]}>
					<B p={[0, 0.07, 0.2]} s={[0.8, 0.14, 1.9]} m={std(c as string, 0.8)} round={0.06} />
					<B p={[0, 0.11, -0.7]} s={[0.6, 0.12, 0.34]} m={std('#ffffff', 0.9)} round={0.05} />
				</group>
			))}
			<B p={[-0.15, 0.05, 1.5]} s={[0.4, 0.1, 0.3]} m={std('#e8c040', 0.7)} round={0.03} />
			<mesh position={[1.5, 0.05, 1.3]} rotation={[0, 0, PI / 2]} material={std('#333', 0.4, 0.5)}>
				<cylinderGeometry args={[0.04, 0.05, 0.25, 10]} />
			</mesh>
			{/* front door (left wall) - shakes when Speed knocks */}
			<group position={[FRONT_DOOR[0] + 0.07, 0, FRONT_DOOR[2]]} rotation={[0, PI / 2, 0]}>
				<B p={[0, 1.15, -0.02]} s={[1.3, 2.4, 0.06]} m={std('#f6f3ee', 0.5)} noShadow />
				<group position={[sh, 0, sh * 0.3]} rotation={[0, sh * 0.6, 0]}>
					<B p={[0, 1.1, 0.02]} s={[1.05, 2.2, 0.07]} m={std('#7a3a2a', 0.6)} />
					<mesh position={[0.4, 1.05, 0.08]} material={std('#e2c25a', 0.25, 0.8)}>
						<sphereGeometry args={[0.05, 10, 8]} />
					</mesh>
				</group>
			</group>
			{/* back door (back wall) - opens to the dark garden */}
			<group position={[BACK_DOOR[0], 0, BACK_DOOR[2] + 0.07]}>
				<B p={[0, 1.15, -0.02]} s={[1.3, 2.4, 0.06]} m={std('#f6f3ee', 0.5)} noShadow />
				<mesh position={[0, 1.1, 0.0]} material={glow([0.03, 0.05, 0.14])}>
					<planeGeometry args={[1.05, 2.2]} />
				</mesh>
				<group position={[-0.52, 0, 0.03]} rotation={[0, backOpen * 1.6, 0]}>
					<B p={[0.52, 1.1, 0]} s={[1.05, 2.2, 0.07]} m={std('#e8e2d2', 0.6)} />
					<mesh position={[0.92, 1.05, 0.06]} material={std('#e2c25a', 0.25, 0.8)}>
						<sphereGeometry args={[0.05, 10, 8]} />
					</mesh>
				</group>
			</group>
			<mesh position={[-2.9, 2.2, -LIV_D / 2 + 0.08]} material={std('#f0f0f0', 0.5)}>
				<circleGeometry args={[0.25, 24]} />
			</mesh>
			{children}
		</Room>
	);
};
/** Leo's bedroom: bed along the back wall (head left, top 0.6), window behind it showing the corn field */
export const BED = {x0: -1.9, x1: 0.3, z: -2.2, top: 0.6};
export const Bedroom: React.FC<{night: boolean; eyes?: number; children?: React.ReactNode}> = ({night, eyes = 0, children}) => {
	const wall = tm('sbwall', wallpaper('sb', '#7d8fc8', '#7385bd', [6, 2]));
	const floor = tm('sbfloor', plankTex('sbf', '#9a6a44', [8, 8]), 0.6);
	return (
		<Room w={6.5} d={6} h={3.2} wall={wall} floor={floor}>
			<group position={[-0.8, 0, BED.z]}>
				<B p={[0, 0.22, 0]} s={[2.4, 0.44, 1.2]} m={std('#8a5a3a', 0.6)} />
				<B p={[0, 0.5, 0]} s={[2.3, 0.16, 1.12]} m={std('#f4f1ea', 0.7)} round={0.05} />
				<B p={[-1.22, 0.75, 0]} s={[0.1, 1.5, 1.2]} m={std('#8a5a3a', 0.6)} />
				<B p={[-0.85, 0.64, 0]} s={[0.4, 0.12, 0.7]} m={std('#ffffff', 0.8)} round={0.05} />
			</group>
			<B p={[-2.6, 0.3, -2.4]} s={[0.5, 0.6, 0.45]} m={std('#a07a4a', 0.6)} />
			<mesh position={[-2.6, 0.72, -2.4]}>
				<cylinderGeometry args={[0.1, 0.14, 0.22, 16]} />
				<meshBasicMaterial color={night ? [1.6, 1.3, 0.8] : [1.0, 0.95, 0.85]} toneMapped={false} />
			</mesh>
			<RWindow p={[1.6, 1.85, -2.92]} night={night} w={1.6} />
			{/* the corn field outside the window + two red eyes (the last shot) */}
			<mesh position={[1.6, 1.45, -2.88]} material={glow([0.02, 0.05, 0.03])}>
				<planeGeometry args={[1.6, 0.4]} />
			</mesh>
			{eyes > 0 &&
				[-1, 1].map((s) => (
					<mesh key={s} position={[1.75 + s * 0.05, 1.58, -2.87]} material={glow([4 * eyes, 0.2 * eyes, 0.1 * eyes])}>
						<circleGeometry args={[0.022, 10]} />
					</mesh>
				))}
			<B p={[2.3, 0.4, -2.6]} s={[1.0, 0.8, 0.6]} m={std('#e8e2d6', 0.6)} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[0.2, 0.006, -0.6]} material={std('#e3a85a', 0.95)}>
				<circleGeometry args={[1.2, 32]} />
			</mesh>
			{/* poster */}
			<mesh position={[-2.2, 1.9, -2.92]} material={std('#e05a3a', 0.8)}>
				<planeGeometry args={[0.6, 0.8]} />
			</mesh>
			{children}
		</Room>
	);
};

// ---------------------------------------------------------------- a boxy Roblox dog (sits; head can turn)
export const DOG_FACE = {nice: 'dog_face', creepy: 'dog_creepy'};
export const Dog: React.FC<{p: V3; yaw: number; headYaw?: number; headTilt?: number; faceTex?: THREE.Texture; tail?: number}> = ({p, yaw, headYaw = 0, headTilt = 0, faceTex, tail = 0}) => {
	const fur = std('#c98a4a', 0.85);
	const dark = std('#8a5a2a', 0.85);
	const faceMat = useMemo(() => (faceTex ? new THREE.MeshStandardMaterial({map: faceTex, transparent: true, alphaTest: 0.05, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2}) : null), [faceTex]);
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			{/* sitting body: haunches low at the back, chest up at the front (+z = front) */}
			<B p={[0, 0.3, -0.1]} s={[0.46, 0.4, 0.55]} m={fur} round={0.06} />
			<B p={[0, 0.52, 0.1]} s={[0.4, 0.5, 0.34]} m={fur} round={0.06} r={[-0.35, 0, 0]} />
			{[-1, 1].map((s) => (
				<group key={s}>
					<B p={[s * 0.13, 0.17, 0.25]} s={[0.11, 0.34, 0.11]} m={fur} />
					<B p={[s * 0.24, 0.12, -0.12]} s={[0.12, 0.24, 0.34]} m={fur} round={0.04} />
				</group>
			))}
			<group position={[0, 0.25, -0.38]} rotation={[0.9 + Math.sin(tail) * 0.2, Math.sin(tail) * 0.5, 0]}>
				<B p={[0, 0, -0.13]} s={[0.07, 0.07, 0.28]} m={dark} />
			</group>
			{/* head */}
			<group position={[0, 0.86, 0.2]} rotation={[0, headYaw, headTilt]}>
				<B p={[0, 0, 0]} s={[0.4, 0.36, 0.38]} m={fur} round={0.06} />
				<B p={[0, -0.07, 0.24]} s={[0.22, 0.16, 0.16]} m={std('#e0b080', 0.85)} round={0.04} />
				{[-1, 1].map((s) => (
					<B key={s} p={[s * 0.2, 0.06, -0.02]} s={[0.07, 0.26, 0.18]} m={dark} round={0.03} r={[0, 0, s * 0.25]} />
				))}
				{faceMat && (
					<mesh position={[0, 0.0, 0.322]} material={faceMat}>
						<planeGeometry args={[0.42, 0.42]} />
					</mesh>
				)}
			</group>
		</group>
	);
};
