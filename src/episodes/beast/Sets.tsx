/**
 * Beast Games sets: MrBeast's arena, Beast City (treasure hunt), helipad + ocean + private island,
 * glass-ball runway, blindfold circle, coin platforms. Everyone is a 3D stickman.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SLook} from '../../engine/draw/stickman';
import {B, Building, Cy, Glow, Label, LowLights, MoneyPile, Sp, StickCrowd, V3} from '../../engine/low/Kit';
import {PGround} from '../../engine/low/Space';
import {HdriEnv, PH} from '../../engine/real/assets';
import {hash} from '../../engine/draw/util';

export const BLUE = '#1e8bff';
export const GOLD = '#ffc531';
export const TEAL = ['#14967f', '#118a74', '#17a68c'];

// ---------------- CAST ----------------
export const CON = (n: string, o: Partial<SLook> = {}): SLook => ({shirt: '#14967f', outfit: 'tee', hair: 'short', hairColor: '#2a1d14', hat: 'none', logo: n, accent: '#ffffff', ...o});
export const MRBEAST: SLook = {shirt: '#1e6fe8', outfit: 'tee', hair: 'short', hairColor: '#6b4423', hat: 'none', beard: true, logo: 'BEAST', accent: '#ffffff'};
export const C413 = CON('413', {hair: 'mop', hairColor: '#3a2412'});
export const HER = CON('287', {hair: 'bun', hairColor: '#7a4a24'});
export const STRONG = CON('101', {hair: 'bald', beard: true});
export const EXTRAS: SLook[] = [
	CON('052', {hair: 'curly', hairColor: '#1d1a16'}),
	CON('198', {hair: 'bun', hairColor: '#c9a15a'}),
	CON('330', {hair: 'short', hairColor: '#5a3a22', glasses: true}),
	CON('077', {hair: 'mop', hairColor: '#7a4a24'}),
	CON('501', {hair: 'curly', hairColor: '#2a1d14', beard: true}),
	CON('264', {hair: 'bun', hairColor: '#1d1a16'}),
	CON('119', {hair: 'short', hairColor: '#c9a15a'}),
	CON('442', {hair: 'mop', hairColor: '#1d1a16', glasses: true}),
	CON('008', {hair: 'curly', hairColor: '#7a4a24'}),
	CON('356', {hair: 'short', hairColor: '#1d1a16', mustache: true}),
];

export const ringPts = (n: number, r: number, cx = 0, cz = 0, face = true) =>
	Array.from({length: n}, (_, i) => {
		const a = (i / n) * Math.PI * 2;
		const x = cx + Math.sin(a) * r;
		const z = cz + Math.cos(a) * r;
		return {x, z, ry: face ? Math.atan2(cx - x, cz - z) : 0};
	});
export const gridPts = (nx: number, nz: number, dx: number, dz: number, x0: number, z0: number, ry = 0, jit = 0.18) => {
	const out: {x: number; z: number; ry: number}[] = [];
	for (let i = 0; i < nx; i++)
		for (let j = 0; j < nz; j++) out.push({x: x0 + i * dx + (hash(i * 7 + j * 13) - 0.5) * jit * 2, z: z0 + j * dz + (hash(i * 3 + j * 5) - 0.5) * jit * 2, ry: ry + (hash(i + j * 9) - 0.5) * 0.5});
	return out;
};

// ---------------- light beams ----------------
export const Beams: React.FC<{f: number; c?: string; xs?: number[]; z?: number; y?: number; o?: number}> = ({f, c = BLUE, xs = [-9, -4.5, 4.5, 9], z = -4, y = 13, o = 0.06}) => (
	<>
		{xs.map((x, i) => (
			<group key={i} position={[x, y, z]} rotation={[Math.sin(f * 0.017 + i) * 0.25 + 0.25, 0, Math.sin(f * 0.021 + i * 2.1) * 0.4]}>
				<mesh position={[0, -y / 2, 0]}>
					<coneGeometry args={[1.8, y, 24, 1, true]} />
					<meshBasicMaterial color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
				</mesh>
				<Glow p={[0, 0, 0]} s={1.6} c={c} o={0.9} />
			</group>
		))}
	</>
);

// ---------------- MrBeast's arena ----------------
export const Arena: React.FC<{f: number; screen?: string; screenFg?: string; screenBg?: string; crowd?: boolean | 'small'; tint?: string; money?: number; children?: React.ReactNode; sid?: string}> = ({
	f,
	screen = 'BEAST\nGAMES',
	screenFg = '#ffffff',
	screenBg = '#071a3d',
	crowd = true,
	tint = BLUE,
	money = 0,
	children,
	sid = 'a',
}) => {
	const pts = useMemo(() => (crowd === 'small' ? gridPts(8, 3, 1.1, 1.1, -3.9, 1.5, Math.PI) : gridPts(16, 9, 1.0, 1.0, -7.5, -0.5, Math.PI)), [crowd]);
	return (
		<group>
			<LowLights bg="#04060c" sky="#6f9bff" ground="#141824" sun="#dfe9ff" sunI={1.7} sunDir={[0.2, 1, 0.7]} hemiI={0.75} area={14} />
			<B p={[0, -0.05, 0]} s={[70, 0.1, 70]} c="#0b0e16" rough={0.25} metal={0.4} />
			{/* stage */}
			<Cy p={[0, 0.3, -6]} rt={4.2} h={0.6} c="#141a27" rough={0.35} metal={0.5} seg={48} />
			<mesh position={[0, 0.61, -6]} rotation={[-Math.PI / 2, 0, 0]}>
				<ringGeometry args={[3.9, 4.15, 64]} />
				<meshBasicMaterial color={tint} toneMapped={false} />
			</mesh>
			<Glow p={[0, 0.8, -6]} s={9} c={tint} o={0.18} />
			{/* giant LED screen */}
			<B p={[0, 5.2, -11.2]} s={[19, 8.4, 0.3]} c="#05070c" />
			<Label id={`screen-${sid}`} text={screen} p={[0, 5.2, -11.03]} w={18.4} h={7.8} bg={screenBg} fg={screenFg} size={0.62} glow />
			<Glow p={[0, 5.2, -10.6]} s={22} c={tint} o={0.12} />
			{/* LED pillars */}
			{[-12, -8, 8, 12].map((x) => (
				<group key={x}>
					<B p={[x, 4, -10]} s={[0.6, 8, 0.6]} c="#0c0f18" e={tint} ei={0.35} />
					<Glow p={[x, 7.6, -9.6]} s={2.4} c={tint} o={0.6} />
				</group>
			))}
			<Beams f={f} c={tint} />
			{money > 0 && (
				<group position={[0, 0.6, -6.6]}>
					<MoneyPile grow={money} size={6} />
					<pointLight position={[0, 3, 2]} intensity={14} distance={9} color="#ffe6a0" />
				</group>
			)}
			{crowd && <StickCrowd pts={pts} cols={TEAL} />}
			{children}
		</group>
	);
};

// ---------------- props ----------------
export const PingPong: React.FC<{p?: V3; ry?: number; ticket?: number}> = ({p = [0, 0, 0], ry = 0, ticket = 1}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<B p={[0, 0.76, 0]} s={[2.3, 0.05, 1.3]} c="#1b4f9c" rough={0.4} />
		<B p={[0, 0.79, 0]} s={[2.3, 0.004, 0.03]} c="#ffffff" shadow={false} />
		<B p={[1.13, 0.79, 0]} s={[0.03, 0.004, 1.3]} c="#ffffff" shadow={false} />
		<B p={[-1.13, 0.79, 0]} s={[0.03, 0.004, 1.3]} c="#ffffff" shadow={false} />
		<B p={[0, 0.79, 0.635]} s={[2.3, 0.004, 0.03]} c="#ffffff" shadow={false} />
		<B p={[0, 0.79, -0.635]} s={[2.3, 0.004, 0.03]} c="#ffffff" shadow={false} />
		<B p={[0, 0.86, 0]} s={[0.02, 0.15, 1.42]} c="#f4f4f4" opacity={0.75} />
		{[
			[-0.95, -0.5],
			[0.95, -0.5],
			[-0.95, 0.5],
			[0.95, 0.5],
		].map(([x, z], i) => (
			<Cy key={i} p={[x, 0.37, z]} rt={0.035} h={0.74} c="#2a2d33" metal={0.7} rough={0.35} />
		))}
		<Sp p={[0.5, 0.8, 0.3]} rad={0.02} c="#ff8a1e" />
		{ticket > 0 && (
			<group position={[-0.35, 0.725, 0.1]}>
				<mesh rotation={[Math.PI / 2, 0, 0.3]}>
					<boxGeometry args={[0.3, 0.16, 0.006]} />
					<meshStandardMaterial color={GOLD} emissive="#ffb300" emissiveIntensity={1.2 * ticket} metalness={0.8} roughness={0.25} />
				</mesh>
				<Glow p={[0, -0.05, 0]} s={1.4} c="#ffcf4a" o={0.75 * ticket} />
				<pointLight position={[0, -0.25, 0]} intensity={2.5 * ticket} distance={2.5} color="#ffcf4a" />
			</group>
		)}
	</group>
);

export const BigTicket: React.FC<{p: V3; r?: V3; s?: number; id?: string}> = ({p, r, s = 1, id = 'bt'}) => (
	<group position={p} rotation={r} scale={s}>
		<B s={[1.8, 0.9, 0.04]} c={GOLD} e="#ffb300" ei={0.55} metal={0.85} rough={0.25} />
		<Label id={`${id}-f`} text={'GOLDEN\nTICKET'} p={[0, 0, 0.022]} w={1.62} h={0.74} bg="transparent" fg="#5a3a00" size={0.7} />
		<Label id={`${id}-b`} text="BEAST GAMES" p={[0, 0, -0.022]} r={[0, Math.PI, 0]} w={1.62} h={0.5} bg="transparent" fg="#5a3a00" size={0.5} />
		<Glow p={[0, 0, -0.3]} s={4.5} c="#ffcf4a" o={0.5} />
	</group>
);

/** Floating marker over a person/thing (? ! X). */
export const Mark: React.FC<{p: V3; text: string; c?: string; id: string; s?: number; pop?: number}> = ({p, text, c = '#ffd23f', id, s = 0.6, pop = 1}) => {
	const k = Math.min(1, Math.max(0, pop));
	if (k <= 0) return null;
	const sc = s * (k < 1 ? 0.4 + 0.6 * k + Math.sin(k * Math.PI) * 0.3 : 1);
	return (
		<group position={p} scale={sc}>
			<Label id={id} text={text} w={Math.max(1, text.length * 0.5)} h={text.length > 3 ? 0.6 : 1} bg="transparent" fg={c} size={0.95} glow />
			<Glow p={[0, 0, -0.05]} s={1.8} c={c} o={0.35} />
		</group>
	);
};

/** Floor glow ring under a chosen / eliminated person. */
export const FloorRing: React.FC<{p: V3; c: string; r?: number; o?: number}> = ({p, c, r = 0.55, o = 1}) => (
	<group position={[p[0], p[1] + 0.02, p[2]]}>
		<mesh rotation={[-Math.PI / 2, 0, 0]}>
			<ringGeometry args={[r * 0.82, r, 40]} />
			<meshBasicMaterial color={c} transparent opacity={o} toneMapped={false} />
		</mesh>
		<Glow p={[0, 0.6, 0]} s={2.2} c={c} o={0.35 * o} />
	</group>
);

// ---------------- Beast City ----------------
const SHOPS: {x: number; z: number; w: number; h: number; d: number; c: string; sign: string; sc: string}[] = [
	{x: -15, z: -15, w: 8, h: 9, d: 6, c: '#c9583e', sign: 'BEAST BURGER', sc: '#1e6fe8'},
	{x: -6, z: -16, w: 8, h: 12, d: 6, c: '#e8d3a8', sign: 'HOTEL', sc: '#b3262e'},
	{x: 3, z: -15.5, w: 8, h: 8, d: 6, c: '#5a8fc9', sign: 'ARCADE', sc: '#ff3fa4'},
	{x: 12, z: -15, w: 8, h: 10, d: 6, c: '#d9a63e', sign: 'GYM', sc: '#111111'},
	{x: 21, z: -14, w: 8, h: 7, d: 6, c: '#7fae6a', sign: 'MARKET', sc: '#ffffff'},
	{x: -24, z: -13, w: 8, h: 11, d: 6, c: '#9a6fc0', sign: 'BANK', sc: '#ffd23f'},
];
export const CITY_SPOTS: {id: string; p: V3; r?: number; s?: number}[] = [
	{id: 'Barrel_01', p: [-6.5, 0, -3.5], s: 1.25},
	{id: 'Barrel_01', p: [-7.4, 0, -4.1], s: 1.25},
	{id: 'cardboard_box_01', p: [6.2, 0, -4.5], s: 1.6},
	{id: 'cardboard_box_01', p: [6.8, 0, -3.9], r: 0.6, s: 1.6},
	{id: 'old_military_crate', p: [-9, 0, 2.5], r: 0.4, s: 1.1},
	{id: 'WoodenTable_01', p: [8.5, 0, 2.5], s: 1.2},
	{id: 'WoodenChair_01', p: [7.6, 0, 2.6], r: 1.4, s: 1.2},
	{id: 'potted_plant_02', p: [-3.5, 0, -6.5], s: 1.6},
	{id: 'potted_plant_02', p: [3.5, 0, -6.5], s: 1.6},
	{id: 'metal_jerrycan_green', p: [-8.2, 0, 2.0], s: 1.3},
	{id: 'Lantern_01', p: [8.4, 0.92, 2.4], s: 1.4},
	{id: 'ammo_box', p: [10.5, 0, -2], s: 1.4},
];
export const CitySet: React.FC<{f: number; ticket?: number; children?: React.ReactNode; time?: 'day' | 'golden'}> = ({f, ticket = 1, children, time = 'day'}) => (
	<group>
		<HdriEnv time={time} focus={[0, 0, 0]} area={26} fog={false} />
		<PGround id="clean_asphalt" size={[140, 140]} rep={[34, 34]} />
		<PGround id="brushed_concrete" p={[0, 0.01, 0]} size={[30, 22]} rep={[8, 6]} />
		{/* plaza border */}
		{[-11, 11].map((z) => (
			<B key={z} p={[0, 0.08, z]} s={[30, 0.16, 0.3]} c="#d8d4cc" />
		))}
		{SHOPS.map((s, i) => (
			<group key={i}>
				<Building p={[s.x, 0, s.z]} s={[s.w, s.h, s.d]} c={s.c} lit="#ffe8b0" />
				<B p={[s.x, 2.9, s.z + s.d / 2 + 0.45]} r={[0.35, 0, 0]} s={[s.w * 0.8, 0.08, 1.1]} c={s.sc} />
				<B p={[s.x, 1.15, s.z + s.d / 2 + 0.02]} s={[1.4, 2.3, 0.06]} c="#2a2420" />
				<Label id={`shop-${i}`} text={s.sign} p={[s.x, 3.8, s.z + s.d / 2 + 0.03]} w={s.w * 0.7} h={0.9} bg={s.sc} fg={s.sc === '#ffffff' || s.sc === '#ffd23f' ? '#111' : '#ffffff'} size={0.7} />
			</group>
		))}
		{/* side blocks */}
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<Building p={[sd * 19, 0, -2]} s={[6, 8, 9]} c={sd < 0 ? '#e0805a' : '#6aa8a0'} lit="#ffe8b0" />
				<Building p={[sd * 19, 0, 9]} s={[6, 11, 9]} c={sd < 0 ? '#d4c08a' : '#c06f8a'} lit="#ffe8b0" />
			</group>
		))}
		{/* banners */}
		{[-10, -4, 4, 10].map((x, i) => (
			<group key={x} position={[x, 0, -9]}>
				<Cy p={[0, 2.6, 0]} rt={0.05} h={5.2} c="#2a2d33" metal={0.7} />
				<B p={[0.55, 4.0, 0]} r={[0, 0, Math.sin(f * 0.05 + i) * 0.03]} s={[1.0, 2.0, 0.02]} c={BLUE} />
				<Label id={`ban-${i}`} text={'BEAST\nGAMES'} p={[0.55, 4.0, 0.015]} w={0.95} h={1.4} bg="transparent" fg="#ffffff" size={0.6} />
			</group>
		))}
		{/* lamp posts + benches */}
		{[-12, 12].map((x) =>
			[-5, 5].map((z) => (
				<group key={`${x}${z}`} position={[x, 0, z]}>
					<Cy p={[0, 2, 0]} rt={0.06} h={4} c="#24272d" metal={0.6} />
					<Sp p={[0, 4.05, 0]} rad={0.2} c="#fff6dc" e="#fff0c0" ei={1.2} />
				</group>
			)),
		)}
		{[-4, 4].map((x) => (
			<group key={x} position={[x, 0, 6.5]}>
				<B p={[0, 0.45, 0]} s={[2.2, 0.08, 0.5]} c="#8a5a2b" />
				<B p={[-0.9, 0.22, 0]} s={[0.08, 0.44, 0.45]} c="#24272d" />
				<B p={[0.9, 0.22, 0]} s={[0.08, 0.44, 0.45]} c="#24272d" />
			</group>
		))}
		{CITY_SPOTS.map((s, i) => (
			<PH key={i} id={s.id} position={s.p} rotation={[0, s.r ?? 0, 0]} scale={s.s ?? 1} />
		))}
		<PingPong p={[0, 0, 0]} ticket={ticket} />
		{children}
	</group>
);

/** Little searchers running around in loops (instanced, cheap). */
export const Searchers: React.FC<{f: number; n?: number; cx?: number; cz?: number; r?: number; speed?: number}> = ({f, n = 22, cx = 0, cz = 0, r = 9, speed = 1}) => {
	const pts = Array.from({length: n}, (_, i) => {
		const rr = r * (0.55 + hash(i * 3.3) * 0.5);
		const w = (0.012 + hash(i * 1.7) * 0.012) * speed * (i % 2 ? 1 : -1);
		const a = hash(i * 9.1) * 6.28 + f * w;
		const x = cx + Math.sin(a) * rr;
		const z = cz + Math.cos(a) * rr * 0.7;
		return {x, z, ry: a + (w > 0 ? Math.PI / 2 : -Math.PI / 2)};
	});
	return <StickCrowd pts={pts} cols={TEAL} bounce={0.06} />;
};

// ---------------- helicopter ----------------
export const Heli: React.FC<{p: V3; ry?: number; spin?: number; f: number; c?: string; bank?: number; pitch?: number; label?: string; id?: string}> = ({p, ry = 0, spin = 1, f, c = '#f4f4f4', bank = 0, pitch = 0, label = 'BEAST', id = 'h'}) => (
	<group position={p} rotation={[pitch, ry, bank]}>
		<Sp p={[0, 1.45, 0]} rad={1} sc={[1.1, 0.95, 1.9]} c={c} rough={0.3} metal={0.3} />
		<Sp p={[0, 1.6, 0.85]} rad={0.85} sc={[1.12, 0.8, 1.15]} c="#0d1a2a" rough={0.05} metal={0.9} />
		<B p={[0, 1.15, 0]} s={[2.18, 0.22, 2.6]} c={BLUE} />
		{[-1, 1].map((sd) => (
			<Label key={sd} id={`${id}-l${sd}`} text={label} p={[sd * 1.105, 1.55, -0.3]} r={[0, sd * Math.PI / 2, 0]} w={1.6} h={0.42} bg="transparent" fg="#111" size={0.75} />
		))}
		<mesh position={[0, 1.75, -2.9]} rotation={[Math.PI / 2 + 0.06, 0, 0]} castShadow>
			<cylinderGeometry args={[0.36, 0.16, 3.6, 14]} />
			<meshStandardMaterial color={c} roughness={0.3} metalness={0.3} />
		</mesh>
		<B p={[0, 2.3, -4.6]} r={[0.35, 0, 0]} s={[0.08, 1.1, 0.55]} c={BLUE} />
		<B p={[0, 1.95, -4.4]} s={[1.3, 0.06, 0.35]} c={c} />
		<group position={[0.12, 2.2, -4.65]} rotation={[f * 0.9 * spin, 0, 0]}>
			<B s={[0.03, 0.95, 0.1]} c="#222" />
			<B s={[0.03, 0.1, 0.95]} c="#222" />
		</group>
		<Cy p={[0, 2.5, 0]} rt={0.1} h={0.35} c="#333" metal={0.7} />
		<group position={[0, 2.68, 0]} rotation={[0, f * 0.75 * spin, 0]}>
			<B s={[10, 0.04, 0.32]} c="#1c1c1c" rough={0.5} />
			<B s={[0.32, 0.04, 10]} c="#1c1c1c" rough={0.5} />
			{spin > 0.4 && (
				<mesh rotation={[-Math.PI / 2, 0, 0]}>
					<circleGeometry args={[5, 48]} />
					<meshBasicMaterial color="#222" transparent opacity={0.12} depthWrite={false} />
				</mesh>
			)}
		</group>
		{[-1, 1].map((sd) => (
			<group key={sd}>
				<mesh position={[sd * 0.85, 0.08, 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[0.05, 0.05, 3.4, 8]} />
					<meshStandardMaterial color="#2a2d33" metalness={0.7} roughness={0.35} />
				</mesh>
				{[-0.7, 0.8].map((z) => (
					<Cy key={z} p={[sd * 0.75, 0.38, z]} r={[0, 0, sd * 0.3]} rt={0.035} h={0.6} c="#2a2d33" metal={0.7} />
				))}
			</group>
		))}
	</group>
);

// ---------------- ocean + private island ----------------
export const Ocean: React.FC<{size?: number}> = ({size = 900}) => (
	<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} receiveShadow>
		<planeGeometry args={[size, size]} />
		<meshStandardMaterial color="#1b6f94" roughness={0.12} metalness={0.55} />
	</mesh>
);
export const Island: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<Cy p={[0, -0.2, 0]} rt={16} rb={19} h={0.5} c="#7fd6d8" opacity={0.65} shadow={false} seg={48} />
		<Cy p={[0, 0.1, 0]} rt={13} rb={15.5} h={0.8} c="#ead9a8" rough={0.95} seg={48} />
		<Cy p={[1, 0.6, -1]} rt={8.5} rb={11} h={0.9} c="#4f9a3e" rough={0.95} seg={40} />
		{[
			[-6, -2, 0.2],
			[-3, 4, 1.4],
			[2, -5, 2.4],
			[6, 1, 0.7],
			[0, 0, 3.1],
			[-8, 3.5, 4.1],
			[8, -4, 5],
			[3.5, 6, 2],
		].map(([x, z, r], i) => (
			<PH key={i} id={i % 2 ? 'island_tree_01' : 'island_tree_02'} position={[x, 0.5, z]} rotation={[0, r, 0]} scale={1.2 + (i % 3) * 0.2} />
		))}
		{/* villa + helipad on the island */}
		<B p={[-3, 1.9, 6.5]} s={[5, 2.2, 3]} c="#f4efe6" />
		<B p={[-3, 3.1, 6.5]} s={[5.6, 0.2, 3.6]} c="#8a5a2b" />
		<Cy p={[6, 0.56, 7]} rt={2.4} h={0.12} c="#b8bcc4" />
		<Label id="isl-h" text="H" p={[6, 0.63, 7]} r={[-Math.PI / 2, 0, 0]} w={2.4} h={2.4} bg="transparent" fg="#ffffff" size={0.7} />
		<Glow p={[0, 4, 0]} s={30} c="#fff3c0" o={0.06} />
	</group>
);
export const ISLAND_P: V3 = [10, 0, -150];
export const OceanSet: React.FC<{time?: 'day' | 'golden' | 'sunset'; children?: React.ReactNode; focus?: V3}> = ({time = 'day', children, focus = [0, 0, 0]}) => (
	<group>
		<HdriEnv time={time} focus={focus} area={60} fog={false} />
		<Ocean />
		<Island p={ISLAND_P} />
		{children}
	</group>
);

/** Helipad on a pier: three helicopters, ocean behind, the island far away. */
export const HELIS: V3[] = [
	[-9, 0.6, 0],
	[0, 0.6, -1],
	[9, 0.6, 0],
];
export const HelipadSet: React.FC<{f: number; spin?: number; seats?: number; seatsShown?: number; children?: React.ReactNode; lift?: number}> = ({f, spin = 0, seats = 0, seatsShown = 18, children, lift = 0}) => (
	<group>
		<HdriEnv time="golden" focus={[0, 0, 0]} area={28} fog={false} />
		<Ocean />
		<Island p={ISLAND_P} />
		<B p={[0, 0.3, 2]} s={[34, 0.6, 22]} c="#8d9198" rough={0.8} />
		<PGround id="concrete_floor_02" p={[0, 0.61, 2]} size={[34, 22]} rep={[8, 5]} />
		{HELIS.map((h, i) => (
			<group key={i}>
				<Cy p={[h[0], 0.62, h[2]]} rt={4.2} h={0.02} c="#ffd23f" />
				<Cy p={[h[0], 0.63, h[2]]} rt={3.9} h={0.02} c="#5a5e66" />
				<Heli f={f} id={`hp${i}`} p={[h[0], h[1] + (i === 1 ? lift : 0), h[2]]} spin={spin} pitch={i === 1 ? -lift * 0.01 : 0} />
			</group>
		))}
		{/* 18 seats: glowing chairs above the helicopters (3 x 6) */}
		{seats > 0 &&
			HELIS.map((h, i) =>
				Array.from({length: 6}, (_, j) => {
					const idx = i * 6 + j;
					if (idx >= seatsShown) return null;
					const pop = Math.min(1, Math.max(0, seats * 18 - idx));
					if (pop <= 0) return null;
					return (
						<group key={idx} position={[h[0] - 2.5 + j * 1.0, 6.2 + Math.sin(f * 0.08 + idx) * 0.05, h[2]]} scale={pop}>
							<B p={[0, 0, 0]} s={[0.6, 0.12, 0.6]} c="#ffd23f" e="#ffb300" ei={0.7} />
							<B p={[0, 0.35, -0.26]} s={[0.6, 0.7, 0.1]} c="#ffd23f" e="#ffb300" ei={0.7} />
							<Glow p={[0, 0.2, 0]} s={1.4} c="#ffd23f" o={0.4} />
						</group>
					);
				}),
			)}
		{children}
	</group>
);

// ---------------- glass ball runway ----------------
export const GlassSet: React.FC<{f: number; children?: React.ReactNode; tint?: string; others?: boolean}> = ({f, children, tint = '#38d6ff', others = true}) => {
	const left = useMemo(() => Array.from({length: 6}, (_, i) => ({x: -2.4 + i * 0.75, z: -5.5, ry: 0})), []);
	return (
		<group>
			<LowLights bg="#04070d" sky="#8fd0ff" ground="#141824" sun="#e6f3ff" sunI={1.9} sunDir={[0.3, 1, 0.8]} hemiI={0.85} area={12} />
			<B p={[0, -0.05, 0]} s={[60, 0.1, 60]} c="#0b0e16" rough={0.25} metal={0.4} />
			{[0, -5.5, 5.5].map((z) => (
				<group key={z}>
					<B p={[0, 0.2, z]} s={[6.4, 0.4, 1.6]} c="#1a2030" rough={0.3} metal={0.5} />
					<B p={[0, 0.41, z + 0.79]} s={[6.4, 0.02, 0.04]} c={tint} e={tint} ei={1} shadow={false} />
				</group>
			))}
			<B p={[0, 4.5, -10]} s={[16, 7, 0.3]} c="#05070c" />
			<Label id="glass-scr" text={'DON\'T\nBREAK IT'} p={[0, 4.5, -9.84]} w={15.4} h={6.4} bg="#04223a" fg="#bff1ff" size={0.6} glow />
			<Beams f={f} c={tint} xs={[-8, -3, 3, 8]} z={-3} />
			{others && (
				<group position={[0, 0.4, 0]}>
					<StickCrowd pts={left} cols={['#d6262f']} />
					<StickCrowd pts={left.map((p) => ({...p, z: 5.5}))} cols={['#f2b01e']} />
				</group>
			)}
			{children}
		</group>
	);
};

// ---------------- blindfold circle ----------------
export const CircleSet: React.FC<{f: number; inner?: string; timer?: string; children?: React.ReactNode; red?: number}> = ({f, inner = '#ffffff', timer = '1:00', children, red = 0}) => (
	<group>
		<LowLights bg="#0a0c12" sky="#b8c6e8" ground="#2a2d36" sun="#ffffff" sunI={2.3} sunDir={[0.2, 1, 0.6]} hemiI={1.05} area={10} />
		<B p={[0, -0.05, 0]} s={[60, 0.1, 60]} c="#14161c" rough={0.35} metal={0.3} />
		<Cy p={[0, 0.02, 0]} rt={6.2} h={0.04} c="#2a2e38" seg={64} />
		<mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
			<ringGeometry args={[4.4, 4.55, 64]} />
			<meshBasicMaterial color="#ffffff" toneMapped={false} />
		</mesh>
		<mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
			<ringGeometry args={[1.45, 1.62, 64]} />
			<meshBasicMaterial color={inner} toneMapped={false} />
		</mesh>
		<Glow p={[0, 0.4, 0]} s={5} c={inner} o={0.25} />
		{/* overhead spotlight cone */}
		<mesh position={[0, 6, 0]}>
			<coneGeometry args={[4.8, 12, 40, 1, true]} />
			<meshBasicMaterial color={red > 0 ? '#ff3030' : '#dfe8ff'} transparent opacity={0.05 + red * 0.05} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
		</mesh>
		<spotLight position={[0, 11, 0]} angle={0.5} penumbra={0.6} intensity={red > 0 ? 260 : 220} color={red > 0 ? '#ff5a4a' : '#ffffff'} distance={30} castShadow />
		{/* timer wall */}
		<B p={[0, 4.5, -9]} s={[7, 3.2, 0.3]} c="#05070c" />
		<Label id={`timer-${timer}`} text={timer} p={[0, 4.5, -8.84]} w={6.6} h={2.8} bg="#170404" fg="#ff3b30" size={0.85} glow />
		<Glow p={[0, 4.5, -8.4]} s={9} c="#ff3b30" o={0.18 + Math.sin(f * 0.2) * 0.04} />
		{children}
	</group>
);

// ---------------- coin platforms ----------------
export const PLATS: V3[] = [
	[0, 0, 0],
	[-5.5, 0, -2.5],
	[5.5, 0, -2.5],
	[-9, 0, -8],
	[0, 0, -9],
	[9, 0, -8],
];
export const PLAT_H = 0.45;
export const PlatformSet: React.FC<{f: number; children?: React.ReactNode; tint?: string; hero?: boolean; red?: number}> = ({f, children, tint = GOLD, hero = true, red = 0}) => (
	<group>
		<LowLights bg="#05060b" sky="#f4f1ea" ground="#1c1b22" sun="#ffffff" sunI={2.0} sunDir={[0.3, 1, 0.7]} hemiI={0.9} area={14} />
		<B p={[0, -0.05, 0]} s={[70, 0.1, 70]} c="#0d0d12" rough={0.25} metal={0.4} />
		{PLATS.map((p, i) => (
			<group key={i} position={p}>
				<Cy p={[0, PLAT_H / 2, 0]} rt={1.5} rb={1.6} h={PLAT_H} c="#1b1d26" rough={0.3} metal={0.6} seg={40} />
				<mesh position={[0, PLAT_H + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<ringGeometry args={[1.35, 1.48, 48]} />
					<meshBasicMaterial color={red > 0 && i > 0 ? '#ff3030' : tint} toneMapped={false} />
				</mesh>
				{(i > 0 || !hero) && (
					<group position={[0, PLAT_H, 0]}>
						<StickCrowd pts={ringPts(6, 0.85).map((q) => ({...q, ry: q.ry + Math.PI}))} cols={TEAL} />
					</group>
				)}
			</group>
		))}
		<B p={[0, 5, -15]} s={[18, 7, 0.3]} c="#05070c" />
		<Label id="plat-scr" text={'COLLECT\nALL 6'} p={[0, 5, -14.84]} w={17.4} h={6.4} bg="#2a1a00" fg="#ffd23f" size={0.6} glow />
		<Beams f={f} c={tint} xs={[-10, -4, 4, 10]} z={-6} o={0.05} />
		{children}
	</group>
);

void Sp;
