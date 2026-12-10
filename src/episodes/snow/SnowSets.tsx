/**
 * "The Snowman Moves Closer To Your Door" sets: the snowman (normal + tall slim monster, melting, falling apart), the park with
 * seven snowmen facing Holt's Bakery, the bakery inside (ovens, counter, bread, the 1986 photo), a free-standing front door.
 */
import React from 'react';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {Frame, Lights, Room, SnowFall, tm, wallpaper} from '../numbers/Winter';
import {HouseRows, MissingPoster, Sign} from '../cenat/Sets';
import {G} from '../scarecrow/Glb';

const PI = Math.PI;
const ST = 0.3;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const SNOW = () => mat('snowball', () => new THREE.MeshStandardMaterial({color: '#f3f7ff', roughness: 0.92, emissive: '#3a4a70', emissiveIntensity: 0.06}));
const COAL = () => std('#141416', 0.7);
const STICK = () => std('#5a3a22', 0.9);

// ---------------------------------------------------------------- hats and things the snowmen wear
export type Wear = 'none' | 'bobble' | 'glasses' | 'football' | 'cap' | 'earmuffs' | 'bow' | 'headphones' | 'mumhat' | 'redscarf';
/** in head space: head centre at 0, radius r, facing +z */
export const HeadWear: React.FC<{w: Wear; r: number}> = ({w, r}) => {
	if (w === 'bobble' || w === 'mumhat') {
		const c = w === 'bobble' ? '#d23a3a' : '#e46aa8';
		const c2 = w === 'bobble' ? '#ffffff' : '#ffd6ea';
		return (
			<group position={[0, r * 0.55, 0]}>
				<mesh material={std(c, 0.95)}>
					<sphereGeometry args={[r * 0.92, 20, 12, 0, PI * 2, 0, PI / 2]} />
				</mesh>
				<mesh position={[0, 0.02, 0]} material={std(c2, 0.95)}>
					<torusGeometry args={[r * 0.9, r * 0.13, 8, 24]} />
				</mesh>
				<mesh position={[0, r * 0.98, 0]} material={std(c2, 1)}>
					<sphereGeometry args={[r * 0.28, 12, 10]} />
				</mesh>
			</group>
		);
	}
	if (w === 'glasses')
		return (
			<group position={[0, r * 0.22, r * 0.93]}>
				{[-1, 1].map((s) => (
					<mesh key={s} position={[s * r * 0.36, 0, 0]} material={std('#1a1a1a', 0.4)}>
						<torusGeometry args={[r * 0.24, r * 0.035, 6, 20]} />
					</mesh>
				))}
				<B p={[0, 0.02, 0]} s={[r * 0.24, r * 0.05, r * 0.05]} m={std('#1a1a1a', 0.4)} />
			</group>
		);
	if (w === 'cap')
		return (
			<group position={[0, r * 0.62, 0]}>
				<mesh material={std('#2a5ad0', 0.8)}>
					<sphereGeometry args={[r * 0.86, 18, 10, 0, PI * 2, 0, PI / 2]} />
				</mesh>
				<B p={[0, 0.0, r * 0.95]} s={[r * 1.1, r * 0.06, r * 0.8]} m={std('#2a5ad0', 0.8)} />
			</group>
		);
	if (w === 'earmuffs' || w === 'headphones')
		return (
			<group>
				<mesh position={[0, r * 0.15, 0]} rotation={[0, 0, 0]} material={std(w === 'earmuffs' ? '#c07ad8' : '#222', 0.7)}>
					<torusGeometry args={[r * 1.02, r * 0.07, 8, 24, PI]} />
				</mesh>
				{[-1, 1].map((s) => (
					<mesh key={s} position={[s * r * 1.0, r * 0.12, 0]} material={std(w === 'earmuffs' ? '#e8b8f2' : '#d02a2a', 0.9)}>
						<sphereGeometry args={[r * 0.3, 12, 10]} />
					</mesh>
				))}
			</group>
		);
	if (w === 'bow')
		return (
			<group position={[r * 0.4, r * 0.82, 0]}>
				{[-1, 1].map((s) => (
					<mesh key={s} position={[s * r * 0.2, 0, 0]} rotation={[0, 0, s * 0.6]} material={std('#ff5aa0', 0.6)}>
						<coneGeometry args={[r * 0.18, r * 0.36, 10]} />
					</mesh>
				))}
			</group>
		);
	return null;
};
const Scarf: React.FC<{r: number; col: string; stripes?: string}> = ({r, col, stripes}) => (
	<group>
		<mesh rotation={[PI / 2, 0, 0]} material={std(col, 0.95)}>
			<torusGeometry args={[r, r * 0.17, 10, 26]} />
		</mesh>
		<B p={[r * 0.45, -r * 0.55, r * 0.8]} s={[r * 0.36, r * 1.1, r * 0.12]} r={[0.25, 0, 0.12]} m={std(col, 0.95)} />
		{stripes && <B p={[r * 0.46, -r * 0.75, r * 0.86]} s={[r * 0.38, r * 0.14, r * 0.13]} r={[0.25, 0, 0.12]} m={std(stripes, 0.9)} />}
	</group>
);

/**
 * a snowman. h = height scale (1 = 2 m tall), slim = x/z scale. arm (0..1) raises the right stick arm to knock, knock (0..1) taps.
 * melt 0..1 sinks it into a puddle; head 0..1 slides the head off; drop 0..1 drops the arms; apart 0..1 = falls apart (park).
 */
export const Snowman: React.FC<{p: V3; yaw?: number; h?: number; slim?: number; wear?: Wear; scarf?: string; scarf2?: string; glow?: boolean; arm?: number; knock?: number; melt?: number; head?: number; drop?: number; apart?: number; grin?: boolean; lean?: number}> = ({
	p, yaw = 0, h = 1, slim = 1, wear = 'none', scarf, scarf2, glow: eyes, arm = 0, knock = 0, melt = 0, head = 0, drop = 0, apart = 0, grin = true, lean = 0,
}) => {
	const sy = 1 - melt * 0.82;
	const sx = slim * (1 + melt * 0.55);
	const r1 = 0.5, r2 = 0.37, r3 = 0.28;
	const y1 = 0.46, y2 = 1.14, y3 = 1.66;
	// pieces fall to the ground when apart
	const fall = (y: number, r: number, dx: number, dz: number): V3 => [dx * apart, y * (1 - apart) + r * 0.7 * apart, dz * apart];
	const hy = y3 * sy;
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			{/* puddle */}
			{(melt > 0 || apart > 0) && (
				<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.015, 0]} material={mat('puddle', () => new THREE.MeshStandardMaterial({color: '#9fc4e8', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.75}))}>
					<circleGeometry args={[0.4 + 0.9 * Math.max(melt, apart * 0.5) * h, 28]} />
				</mesh>
			)}
			<group scale={[h, h, h]} rotation={[lean, 0, 0]}>
				<group scale={[sx, sy, sx]}>
					<mesh position={fall(y1, r1, 0, 0)} material={SNOW()} castShadow scale={[1, 0.92, 1]}>
						<sphereGeometry args={[r1, 28, 20]} />
					</mesh>
					<mesh position={fall(y2, r2, 0.55, 0.3)} material={SNOW()} castShadow>
						<sphereGeometry args={[r2, 26, 18]} />
					</mesh>
					{/* buttons */}
					{apart < 0.2 && [0.12, 0, -0.12].map((dy, i) => (
						<mesh key={i} position={[0, y2 + dy, r2 * 0.97]} material={COAL()}>
							<sphereGeometry args={[0.035, 8, 6]} />
						</mesh>
					))}
				</group>
				{/* arms (sticks with twig fingers) on the middle ball */}
				{apart < 0.5 && [-1, 1].map((s) => {
					const up = s > 0 ? arm : 0;
					const ay = (y2 + 0.05) * sy - drop * 0.75;
					const rz = -s * ((PI / 2 - 0.5) * (1 - up) + drop * (PI / 2 + 0.2));
					const rx = up * (PI / 2 + 0.15) + Math.sin(knock * PI * 2) * 0.25 * up;
					return (
						<group key={s} position={[s * r2 * 0.9 * sx, Math.max(0.05, ay), drop * 0.2]} rotation={[rx, 0, rz]}>
							<group rotation={[0, 0, 0]}>
								<mesh position={[0, 0.42, 0]} material={STICK()} castShadow>
									<cylinderGeometry args={[0.022, 0.03, 0.85, 6]} />
								</mesh>
								{[-0.5, 0.0, 0.5].map((a, i) => (
									<mesh key={i} position={[Math.sin(a) * 0.08, 0.88, 0]} rotation={[0, 0, -a]} material={STICK()}>
										<cylinderGeometry args={[0.01, 0.014, 0.2, 5]} />
									</mesh>
								))}
							</group>
						</group>
					);
				})}
				{/* head (slides off to the side and drops) */}
				<group position={head > 0 || apart > 0 ? [0.5 * cl(head * 1.5) + -0.6 * apart, Math.max(r3 * 0.8, hy - Math.max(0, head - 0.3) * 2.4 * hy) * (1 - apart) + r3 * 0.8 * apart, 0.25 * head + 0.5 * apart] : [0, hy, 0]} rotation={[0, 0, -head * 1.4 + apart * 1.2]}>
					<group scale={[slim, 1, slim]}>
						<mesh material={SNOW()} castShadow>
							<sphereGeometry args={[r3, 26, 18]} />
						</mesh>
						{/* coal eyes (glow at night when it hunts) */}
						{[-1, 1].map((s) => (
							<group key={s} position={[s * 0.1, 0.07, r3 * 0.92]}>
								<mesh material={eyes ? glow([1.15, 1.05, 1.6]) : COAL()}>
									<sphereGeometry args={[0.048, 10, 8]} />
								</mesh>
							</group>
						))}
						{eyes && <pointLight position={[0, 0.05, r3 + 0.3]} color="#b8c8ff" intensity={0.6} distance={2.0} decay={1.5} />}
						{/* carrot nose */}
						<mesh position={[0, -0.01, r3 + 0.09]} rotation={[PI / 2, 0, 0]} material={std('#ee7a1a', 0.6)}>
							<coneGeometry args={[0.04, 0.22, 10]} />
						</mesh>
						{/* the long grin: coal stones from ear to ear */}
						{grin && Array.from({length: 11}, (_, i) => {
							const a = -1.05 + (i / 10) * 2.1;
							return (
								<mesh key={i} position={[Math.sin(a) * r3 * 0.93, -0.1 - Math.cos(a * 1.1) * 0.035 + Math.abs(a) * 0.05, Math.cos(a) * r3 * 0.93]} material={COAL()}>
									<sphereGeometry args={[0.024, 6, 5]} />
								</mesh>
							);
						})}
						<HeadWear w={wear} r={r3} />
					</group>
				</group>
				{/* scarf at the neck */}
				{scarf && apart < 0.4 && head < 0.4 && (
					<group position={[0, (y2 + r2 * 0.82) * sy, 0]} scale={[slim, 1, slim]}>
						<Scarf r={0.24} col={scarf} stripes={scarf2} />
					</group>
				)}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- the front door (taken off its hinges)
export const DoorSlab: React.FC<{p: V3; yaw?: number; tilt?: number}> = ({p, yaw = 0, tilt = 0}) => (
	<group position={p} rotation={[tilt, yaw, 0]}>
		<B p={[0, 1.05, 0]} s={[0.95, 2.1, 0.07]} m={std('#2f5f8a', 0.55)} />
		{[0.5, 1.55].map((y) => (
			<B key={y} p={[0, y, 0.04]} s={[0.66, 0.7, 0.02]} m={std('#29537a', 0.55)} />
		))}
		<mesh position={[0.36, 1.0, 0.06]} material={std('#d8b040', 0.3, 0.8)}>
			<sphereGeometry args={[0.04, 10, 8]} />
		</mesh>
		{/* knocker + house number */}
		<mesh position={[0, 1.45, 0.07]} rotation={[0, 0, 0]} material={std('#d8b040', 0.3, 0.8)}>
			<torusGeometry args={[0.07, 0.014, 6, 16]} />
		</mesh>
		<Sign p={[0, 1.75, 0.045]} w={0.22} h={0.14} txt="12" bg="#2f5f8a" fg="#f4e2a0" font={96} />
		{/* wreath */}
		<mesh position={[0, 1.2, 0.08]} material={std('#2f6a3a', 0.9)}>
			<torusGeometry args={[0.17, 0.05, 8, 20]} />
		</mesh>
	</group>
);

// ---------------------------------------------------------------- the park (seven snowmen, all facing the bakery)
export const BAKERY_FRONT: V3 = [0, 0, -13];
export const PARK_MEN: {p: V3; wear: Wear; scarf?: string; scarf2?: string; h: number}[] = [
	{p: [-4.6, 0, 1.2], wear: 'bobble', h: 0.95},
	{p: [-2.9, 0, -0.6], wear: 'glasses', h: 0.9, scarf: '#3a6ad0'},
	{p: [-1.0, 0, 1.6], wear: 'none', h: 1.0, scarf: '#e8e8e8', scarf2: '#c02020'},
	{p: [0.9, 0, -0.4], wear: 'cap', h: 0.92},
	{p: [2.7, 0, 1.4], wear: 'earmuffs', h: 0.88, scarf: '#ffcc33'},
	{p: [4.4, 0, -0.2], wear: 'bow', h: 0.85, scarf: '#7ad0a0'},
	{p: [5.9, 0, 1.9], wear: 'headphones', h: 0.95},
];
export const PARK_KIDS = ['nora', 'theo', 'footy', 'ben', 'lily', 'mia', 'remy'];
export const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const parkTex = (w: string) =>
	ctex(`ppath${w}`, 256, 256, (c, W, H) => {
		c.fillStyle = w;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 500; i++) {
			c.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`;
			c.fillRect(Math.random() * W, Math.random() * H, 2, 2);
		}
	}, [4, 12]);
export const BakeryFront: React.FC<{night: number}> = ({night}) => (
	<group position={BAKERY_FRONT}>
		<B p={[0, 2.4, -2.5]} s={[11, 4.8, 5]} m={tm('bkbrick', wallpaper('bkbrick', '#a8553a', '#97492f', [8, 6]))} />
		<B p={[0, 4.95, -2.5]} s={[11.4, 0.3, 5.4]} m={std('#fbfdff', 0.95)} />
		{/* awning */}
		<B p={[0, 3.0, 0.35]} s={[9, 0.12, 1.0]} r={[0.3, 0, 0]} m={tm('awning', ctex('awn', 128, 64, (c, W, H) => {
			for (let i = 0; i < 8; i++) {
				c.fillStyle = i % 2 ? '#f6efe4' : '#c8323a';
				c.fillRect((i * W) / 8, 0, W / 8, H);
			}
		}, [3, 1]))} />
		<Sign p={[0, 3.75, 0.02]} w={6} h={0.9} txt="HOLT'S BAKERY" bg="#3a2418" fg="#ffd98a" font={78} glowing={night > 0.5} />
		{/* shop windows, warm */}
		{[-3, 3].map((x) => (
			<group key={x}>
				<B p={[x, 1.45, 0.02]} s={[3.2, 1.9, 0.05]} m={glow([1.6, 1.15, 0.6])} />
				<B p={[x, 0.42, 0.06]} s={[3.4, 0.16, 0.12]} m={std('#f4f1ea', 0.6)} />
				{[-1.1, 0, 1.1].map((dx) => (
					<mesh key={dx} position={[x + dx, 0.75, 0.1]} material={std('#b06a2a', 0.7)} scale={[1, 0.6, 0.7]}>
						<sphereGeometry args={[0.22, 14, 10]} />
					</mesh>
				))}
			</group>
		))}
		{/* door */}
		<B p={[0, 1.1, 0.03]} s={[1.2, 2.2, 0.08]} m={std('#5a3a22', 0.6)} />
		<B p={[0, 1.4, 0.08]} s={[0.8, 1.0, 0.02]} m={glow([1.4, 1.0, 0.55])} />
		<pointLight position={[0, 1.6, 2]} color="#ffb060" intensity={night ? 3 : 1} distance={9} decay={1.4} />
		<Lights from={[-5, 4.6, 0.1]} to={[5, 4.6, 0.1]} n={18} t={0} />
		{/* chimney smoke stack */}
		<B p={[3.6, 5.6, -3]} s={[0.8, 1.4, 0.8]} m={std('#7a3a2a', 0.8)} />
	</group>
);
export const Park: React.FC<{t: number; night: number; apart?: number; men?: boolean; children?: React.ReactNode}> = ({t, night, apart = 0, men = true, children}) => (
	<group>
		<mesh rotation={[-PI / 2, 0, 0]} receiveShadow material={tm('psnow', parkTex('#eef3fa'), 0.95)}>
			<planeGeometry args={[200, 200]} />
		</mesh>
		{/* path to the bakery */}
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, -6]} material={tm('ppath', parkTex('#c9cfd8'), 0.9)}>
			<planeGeometry args={[2.4, 14]} />
		</mesh>
		{/* park sign, fence, benches, lamps, pines, a noticeboard with the missing posters */}
		<Sign p={[-7.5, 2.2, 5.6]} w={2.4} h={0.7} txt="TOWN PARK" bg="#2a5a3a" fg="#f4f0e0" font={80} />
		<B p={[-8.4, 1.0, 5.58]} s={[0.12, 2.2, 0.12]} m={std('#4a3020', 0.8)} />
		<B p={[-6.6, 1.0, 5.58]} s={[0.12, 2.2, 0.12]} m={std('#4a3020', 0.8)} />
		{[-12, -8, 8, 12].map((x, i) => (
			<RbModel key={`f${x}`} id={MODEL.fence} pos={[x, 0, 6]} yaw={0} scale={ST * 0.92} />
		))}
		{[[-6.5, 0.0, PI / 2], [7.6, -1.5, -PI / 2], [-6.5, -4.0, PI / 2]].map(([x, z, y], i) => (
			<RbModel key={`b${i}`} id={MODEL.bench} pos={[x, 0.05, z]} yaw={y} />
		))}
		{[[-2.2, -5], [2.2, -5], [-2.2, -9], [2.2, -9], [-7, 3], [8, 3]].map(([x, z], i) => (
			<RbModel key={`l${i}`} id={MODEL.lamp} pos={[x, 0, z]} yaw={0} />
		))}
		{[[-10, -3], [10, -4], [-12, 3], [12, 2], [-9, -9], [9, -10], [-14, -6], [14, -7], [-6, 9], [7, 10], [0, 12]].map(([x, z], i) => (
			<RbModel key={`p${i}`} id={MODEL.pine} pos={[x, 0, z]} yaw={i} scale={ST * (0.45 + (i % 3) * 0.12)} />
		))}
		<group position={[-8.6, 0, -1.6]} rotation={[0, PI / 2, 0]}>
			<B p={[0, 1.4, 0]} s={[2.6, 1.6, 0.1]} m={std('#6a4a2a', 0.8)} />
			<B p={[-1.2, 0.6, 0]} s={[0.1, 1.2, 0.1]} m={std('#4a3020', 0.8)} />
			<B p={[1.2, 0.6, 0]} s={[0.1, 1.2, 0.1]} m={std('#4a3020', 0.8)} />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<MissingPoster key={i} p={[-0.95 + (i % 3) * 0.95, 1.75 - Math.floor(i / 3) * 0.72, 0.07]} i={i} tilt={(i % 2 ? 1 : -1) * 0.04} />
			))}
		</group>
		{/* the seven snowmen, all facing the bakery */}
		{men && PARK_MEN.map((m, i) => (
			<Snowman key={i} p={m.p} yaw={yawTo(m.p, BAKERY_FRONT)} h={m.h} wear={m.wear} scarf={m.scarf} scarf2={m.scarf2} apart={cl(apart * 1.4 - i * 0.06)} glow={night > 0.5 && apart === 0} />
		))}
		<BakeryFront night={night} />
		<HouseRows t={t} night={night} z0={-40} z1={30} x={[-24, 24]} />
		<SnowFall t={t} c={[0, 0, 0]} r={14} n={500} />
		{children}
	</group>
);

// ---------------------------------------------------------------- Holt's bakery (inside), front door at +z
export const BAK = {w: 12, d: 9, h: 3.6};
export const OVENS: V3 = [-BAK.w / 2 + 0.9, 0, -1.2];
export const DOOR_STAND: V3 = [-BAK.w / 2 + 2.2, 0, 1.0]; // Leo's front door, stood up beside the ovens
export const PHOTO_P: V3 = [BAK.w / 2 - 0.12, 1.75, -1.6];
export const SHOP_DOOR: V3 = [1.5, 0, BAK.d / 2];
const photoTex = () =>
	ctex('tommyph', 300, 380, (c, W, H) => {
		c.fillStyle = '#d8c49a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#efe6d2';
		c.fillRect(14, 14, W - 28, H - 90);
		// snow ground + sky
		c.fillStyle = '#b9aa8a';
		c.fillRect(14, 14, W - 28, 140);
		c.fillStyle = '#f4ecdc';
		c.fillRect(14, 210, W - 28, H - 104 - 196);
		// snowman
		c.fillStyle = '#fbf6ea';
		c.strokeStyle = '#8a7a5a';
		c.lineWidth = 2;
		[[200, 240, 42], [200, 180, 30], [200, 132, 22]].forEach(([x, y, r]) => {
			c.beginPath();
			c.arc(x, y, r, 0, PI * 2);
			c.fill();
			c.stroke();
		});
		c.fillStyle = '#2a2420';
		[[192, 128], [208, 128]].forEach(([x, y]) => c.fillRect(x - 2, y - 2, 5, 5));
		for (let i = 0; i < 7; i++) c.fillRect(186 + i * 4.5, 140 + Math.abs(i - 3) * -1.2, 3, 3);
		// the boy with a red scarf
		c.fillStyle = '#e8c8a0';
		c.beginPath();
		c.arc(100, 140, 20, 0, PI * 2);
		c.fill();
		c.fillStyle = '#5a4a3a';
		c.fillRect(80, 118, 40, 12);
		c.fillStyle = '#6a6a7a';
		c.fillRect(80, 160, 40, 60);
		c.fillStyle = '#4a4a58';
		c.fillRect(82, 220, 15, 50);
		c.fillRect(103, 220, 15, 50);
		c.fillStyle = '#c0282a';
		c.fillRect(76, 158, 48, 12);
		c.fillRect(108, 168, 10, 28);
		c.fillStyle = '#2a2420';
		c.fillRect(92, 138, 4, 4);
		c.fillRect(104, 138, 4, 4);
		// sepia wash
		c.fillStyle = 'rgba(160,120,60,0.18)';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#3a2a1a';
		c.font = 'bold 30px Georgia, serif';
		c.textAlign = 'center';
		c.fillText('Tommy Holt', W / 2, H - 46);
		c.font = '22px Georgia, serif';
		c.fillText('Winter 1986', W / 2, H - 18);
	});
export const TommyPhoto: React.FC<{p: V3; yaw?: number}> = ({p, yaw = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0, -0.03]} s={[0.66, 0.82, 0.04]} m={std('#5a3a1e', 0.6)} />
		<mesh position={[0, 0, 0.0]} material={mat('tommyphm', () => new THREE.MeshStandardMaterial({map: photoTex(), roughness: 0.8}))}>
			<planeGeometry args={[0.56, 0.71]} />
		</mesh>
	</group>
);
const Loaf: React.FC<{p: V3; c?: string; s?: number}> = ({p, c = '#b8732e', s = 1}) => (
	<mesh position={p} scale={[s * 1.4, s * 0.62, s * 0.8]} material={std(c, 0.75)} castShadow>
		<sphereGeometry args={[0.13, 14, 10]} />
	</mesh>
);
export const Oven: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p} rotation={[0, PI / 2, 0]}>
		<B p={[0, 1.1, 0]} s={[1.6, 2.2, 1.1]} m={tm('ovbrick', wallpaper('ovbrick', '#8a4a34', '#7a3e2a', [3, 4]))} />
		<mesh position={[0, 0.95, 0.56]} material={glow([2.2, 0.9 + 0.15 * Math.sin(t * 9), 0.25])}>
			<circleGeometry args={[0.42, 24, 0, PI]} />
		</mesh>
		<B p={[0, 0.94, 0.56]} s={[0.86, 0.04, 0.02]} m={std('#2a2a2a', 0.5, 0.6)} />
		<B p={[0, 2.4, 0]} s={[0.6, 0.6, 0.6]} m={std('#6a6a6a', 0.5, 0.6)} />
		<pointLight position={[0, 1.0, 1.1]} color="#ff8a30" intensity={2.6} distance={5} decay={1.4} />
	</group>
);
export const Bakery: React.FC<{t: number; night: number; standDoor?: boolean; shopOpen?: number}> = ({t, night, standDoor, shopOpen = 0}) => {
	const wall = tm('bkwall', wallpaper('bkwall', '#f1dcae', '#e8d09c', [6, 2]));
	const floor = tm('bkfloor', ctex('bkfl', 128, 128, (c, W, H) => {
		for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
			c.fillStyle = (i + j) % 2 ? '#2a2a2a' : '#efe8da';
			c.fillRect((i * W) / 8, (j * H) / 8, W / 8, H / 8);
		}
	}, [10, 8]));
	return (
		<group>
			<Room w={BAK.w} d={BAK.d} h={BAK.h} wall={wall} floor={floor} closed={false} />
			{/* front wall with the shop door (open when shopOpen) + big windows with snow outside */}
			<B p={[-3.6, BAK.h / 2, BAK.d / 2]} s={[4.8, BAK.h, 0.2]} m={wall} />
			<B p={[4.35, BAK.h / 2, BAK.d / 2]} s={[3.3, BAK.h, 0.2]} m={wall} />
			<B p={[1.5, BAK.h - 0.55, BAK.d / 2]} s={[2.4, 1.1, 0.2]} m={wall} />
			<group position={[SHOP_DOOR[0] - 0.6, 0, BAK.d / 2]} rotation={[0, -shopOpen * 1.6, 0]}>
				<B p={[0.6, 1.25, 0]} s={[1.2, 2.5, 0.08]} m={std('#5a3a22', 0.6)} />
				<B p={[0.6, 1.55, 0.05]} s={[0.8, 1.1, 0.02]} m={std('#a8c8e8', 0.1, 0.3)} />
			</group>
			{shopOpen > 0 && (
				<mesh position={[SHOP_DOOR[0], 1.2, BAK.d / 2 + 0.2]} material={glow(night ? [0.12, 0.16, 0.35] : [0.9, 0.95, 1.05])}>
					<planeGeometry args={[1.2, 2.5]} />
				</mesh>
			)}
			{[-3.6, 4.4].map((x) => (
				<mesh key={x} position={[x, 1.6, BAK.d / 2 - 0.11]} rotation={[0, PI, 0]} material={glow(night ? [0.1, 0.14, 0.32] : [0.85, 0.92, 1.0])}>
					<planeGeometry args={[2.4, 1.4]} />
				</mesh>
			))}
			{/* counter with a glass case full of cakes and bread */}
			<group position={[1.4, 0, -0.6]}>
				<B p={[0, 0.5, 0]} s={[4.2, 1.0, 0.9]} m={std('#7a4a2a', 0.6)} />
				<B p={[0, 1.02, 0]} s={[4.3, 0.06, 0.95]} m={std('#e8e2d6', 0.3)} />
				<mesh position={[0, 1.3, 0.12]} material={mat('glasscase', () => new THREE.MeshStandardMaterial({color: '#cfe6f2', transparent: true, opacity: 0.25, roughness: 0.05}))}>
					<boxGeometry args={[3.4, 0.5, 0.5]} />
				</mesh>
				{Array.from({length: 8}, (_, i) => (
					<Loaf key={i} p={[-1.5 + i * 0.42, 1.12, 0.12]} c={i % 3 === 0 ? '#e8b0c0' : i % 3 === 1 ? '#c8803a' : '#a8682a'} s={0.8} />
				))}
				{/* till */}
				<B p={[1.8, 1.2, -0.1]} s={[0.45, 0.32, 0.4]} m={std('#3a3a3a', 0.5)} />
			</group>
			{/* back wall: bread shelves */}
			{[0, 1, 2].map((r) => (
				<group key={r}>
					<B p={[1.4, 0.8 + r * 0.7, -BAK.d / 2 + 0.35]} s={[5.2, 0.06, 0.5]} m={std('#8a5a32', 0.7)} />
					{Array.from({length: 10}, (_, i) => (
						<Loaf key={i} p={[-1.0 + i * 0.5, 0.92 + r * 0.7, -BAK.d / 2 + 0.38]} c={(i + r) % 2 ? '#b8732e' : '#d49a4a'} />
					))}
				</group>
			))}
			<Sign p={[1.4, 3.0, -BAK.d / 2 + 0.12]} w={3.6} h={0.6} txt="FRESH EVERY MORNING" bg="#3a2418" fg="#ffd98a" font={56} />
			{/* the two big ovens */}
			<Oven p={[OVENS[0], 0, OVENS[2] - 1.0]} t={t} />
			<Oven p={[OVENS[0], 0, OVENS[2] + 1.0]} t={t} />
			{/* flour sacks, a table with chairs for customers */}
			{[0, 1, 2].map((i) => (
				<B key={i} p={[-BAK.w / 2 + 0.5, 0.3 + (i === 2 ? 0.55 : 0), -BAK.d / 2 + 0.6 + (i % 2) * 0.6]} s={[0.55, 0.6, 0.45]} m={std('#e8dcc0', 0.95)} round={0.08} />
			))}
			<G id="hi_Table_RoundLarge" p={[3.8, 0, 2.6]} s={0.9} />
			<G id="hi_Chair_1" p={[3.0, 0, 2.6]} yaw={PI / 2} s={0.9} />
			<G id="hi_Chair_1" p={[4.6, 0, 2.6]} yaw={-PI / 2} s={0.9} />
			<G id="hi_Houseplant_1" p={[BAK.w / 2 - 0.6, 0, BAK.d / 2 - 0.7]} s={1} />
			{/* the photo wall */}
			<TommyPhoto p={PHOTO_P} yaw={-PI / 2} />
			<group position={[BAK.w / 2 - 0.12, 0, 0]} rotation={[0, -PI / 2, 0]}>
				<Frame p={[-0.4, 2.0, 0]} col="#3a6a8a" />
				<Frame p={[3.2, 1.8, 0]} col="#8a6a3a" w={0.5} h={0.6} />
				<Frame p={[2.4, 2.2, 0]} col="#6a8a4a" w={0.45} h={0.35} />
			</group>
			{/* ceiling lamps */}
			{[-2.5, 1.4, 4].map((x) => (
				<group key={x} position={[x, BAK.h - 0.5, 0]}>
					<B p={[0, 0.25, 0]} s={[0.02, 0.5, 0.02]} m={std('#222', 0.5)} />
					<mesh material={std('#2a4a3a', 0.5)}>
						<coneGeometry args={[0.28, 0.24, 16, 1, true]} />
					</mesh>
					<mesh position={[0, -0.08, 0]} material={glow([2.2, 1.9, 1.3])}>
						<sphereGeometry args={[0.08, 10, 8]} />
					</mesh>
				</group>
			))}
			<Lights from={[-BAK.w / 2 + 0.2, BAK.h - 0.15, -BAK.d / 2 + 0.2]} to={[BAK.w / 2 - 0.2, BAK.h - 0.15, -BAK.d / 2 + 0.2]} n={22} t={t} />
			{standDoor && <DoorSlab p={DOOR_STAND} yaw={PI / 2} />}
		</group>
	);
};
