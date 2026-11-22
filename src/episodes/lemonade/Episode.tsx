/**
 * "What If You Took Over the World With Lemonade?"
 * Built in the reference channel's style: simple low-poly 3D, flat colours, soft shadows,
 * glowing details, 3D stickmen, and a camera that never stops (whips, zooms, flashes,
 * drone dives, orbits, push-ins), with a new shot every 1.5-3 s.
 */
import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {Captions} from '../../engine/Captions';
import {EpisodeFrame} from '../../engine/EpisodeFrame';
import {SLook, SState} from '../../engine/draw/stickman';
import {B, Building, StickCrowd as Crowd, Cup, Cy, Glow, GradSky, Label, LowLights, MoneyPile, Sp, Stand, Bottle, Trees, Truck, V3, countUp, gridItems, randItems} from '../../engine/low/Kit';
import {Puppet3D} from '../../engine/real/Puppet3D';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/lemonade/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const LEMONADE_FRAMES = tl.totalFrames + 12;

// ---------------- CAST ----------------
const YOU: SLook = {shirt: '#ffcf1f', outfit: 'tee', hair: 'curly', hairColor: '#4a2c1a', hat: 'none', logo: 'S', accent: '#1c1c1c'};
const BUYER: SLook = {shirt: '#4a7bd0', outfit: 'tee', hair: 'mop', hairColor: '#2a1d14', hat: 'none'};
const BOSS: SLook = {shirt: '#26324a', outfit: 'vest', hair: 'short', hairColor: '#b9b9b9', hat: 'none', glasses: true, logo: 'F', accent: '#ff5252'};
const BOSS2: SLook = {shirt: '#3a2a4a', outfit: 'vest', hair: 'bald', hairColor: '#222', hat: 'none', logo: 'F', accent: '#ff5252', mustache: true};

const swap = (c: ShotCtx, at: string, a: SState, b: SState) => (f: number): SState => (f < c.at(at) ? a : {...b, poseFrom: a.pose ?? 'down', poseT: (f - c.at(at)) / 7});

// ---------------- SETS ----------------
const BLOCK_COLS = ['#f2a7b8', '#b9a7f2', '#8fd3c8', '#f5e1a4', '#a7c7f2', '#f2c1a7'];
const Street: React.FC<{sunset?: boolean; children?: React.ReactNode; focus?: V3}> = ({sunset, children, focus = [0, 0, 0]}) => {
	const trees = useMemo(() => [-9, -5, 5, 9].map((x, i) => ({x, z: 2.6, s: 0.8 + (i % 2) * 0.15})), []);
	return (
		<group>
			{sunset ? (
				<>
					<LowLights bg="#f0a37f" sky="#ffc49a" ground="#6a4a5a" sun="#ffab6a" sunI={2.6} sunDir={[-0.8, 0.35, 0.5]} focus={focus} hemiI={1.2} fog={['#f0a37f', 30, 90]} />
					<GradSky top="#5b6aa8" mid="#f39a7f" bottom="#f0a37f" />
				</>
			) : (
				<>
					<LowLights bg="#9fd0f2" focus={focus} fog={['#bfe0f5', 35, 110]} />
					<GradSky top="#5fa8e8" mid="#bfe2f8" bottom="#d9eefa" />
				</>
			)}
			<B p={[0, -0.05, -8]} s={[120, 0.1, 120]} c="#cfcac1" />
			{/* roads around the block */}
			{[
				[0, 5.5, 60, 4],
				[0, -21.5, 60, 4],
			].map(([x, z, w, d], i) => (
				<B key={i} p={[x, 0.01, z]} s={[w, 0.02, d]} c="#4c525c" shadow={false} />
			))}
			{[
				[17.5, -8, 4, 31],
				[-17.5, -8, 4, 31],
			].map(([x, z, w, d], i) => (
				<B key={i} p={[x, 0.01, z]} s={[w, 0.02, d]} c="#4c525c" shadow={false} />
			))}
			{Array.from({length: 14}, (_, i) => (
				<B key={i} p={[-26 + i * 4, 0.03, 5.5]} s={[1.6, 0.02, 0.15]} c="#f5f5f5" shadow={false} />
			))}
			{/* the block */}
			{[
				[-9, -6.5, 5, 9, 5],
				[-3.2, -6, 5, 6, 4],
				[3, -6.5, 6, 11, 5],
				[9, -6, 5, 7, 4],
				[-9, -13.5, 5, 13, 6],
				[-2.5, -14, 6, 8, 6],
				[4, -13.5, 6, 15, 6],
				[10, -14, 5, 9, 6],
			].map(([x, z, w, h, d], i) => (
				<Building key={i} p={[x, 0, z]} s={[w, h, d]} c={BLOCK_COLS[i % BLOCK_COLS.length]} lit={sunset ? '#ffe2a0' : '#cfe9ff'} />
			))}
			<Trees items={trees} crown={sunset ? '#5a8a3a' : '#5aa845'} />
			{[-12, 12].map((x) => (
				<group key={x} position={[x, 0, 3.4]}>
					<Cy p={[0, 1.6, 0]} rt={0.06} h={3.2} c="#3c4250" metal={0.5} />
					<Sp p={[0, 3.25, 0.2]} rad={0.16} c="#fff3c4" e={sunset ? '#ffd27a' : undefined} ei={1.5} />
					{sunset && <Glow p={[0, 3.25, 0.2]} s={2.2} c="#ffcf7a" o={0.7} />}
				</group>
			))}
			<Stand p={[0, 0, 0]} />
			{children}
		</group>
	);
};

const LINE_PTS = (() => {
	const path: [number, number][] = [
		[1.4, 1.6],
		[14.5, 1.6],
		[14.5, -18.5],
		[-14.5, -18.5],
		[-14.5, 1.6],
		[-3, 1.6],
	];
	const out: {x: number; z: number; ry: number}[] = [];
	for (let s = 0; s < path.length - 1; s++) {
		const [x0, z0] = path[s];
		const [x1, z1] = path[s + 1];
		const len = Math.hypot(x1 - x0, z1 - z0);
		const n = Math.floor(len / 0.75);
		const ry = Math.atan2(-(x1 - x0), -(z1 - z0));
		for (let i = 0; i < n; i++) out.push({x: x0 + ((x1 - x0) * i) / n, z: z0 + ((z1 - z0) * i) / n, ry});
	}
	return out;
})();

const FactoryAerial: React.FC<{f: number}> = ({f}) => {
	const forest = useMemo(() => randItems(260, 4, -60, 60, -55, 40, 1.2, 2.4, [[0, 2, 17]]), []);
	return (
		<group>
			<LowLights bg="#e9a7b8" sky="#ffd7c4" ground="#4f7a3a" sun="#ffd2a8" sunI={2.8} sunDir={[-0.6, 0.45, 0.4]} area={24} fog={['#e9b4c0', 45, 150]} />
			<GradSky top="#7d8fc9" mid="#efb1bd" bottom="#e9b4c0" />
			<B p={[0, -0.05, 0]} s={[220, 0.1, 220]} c="#6fa84a" />
			<Trees items={forest} crown="#3f8a35" />
			{/* factory */}
			<B p={[0, 1.9, 0]} s={[20, 3.8, 12]} c="#ece8f6" />
			{Array.from({length: 6}, (_, i) => (
				<B key={i} p={[-8.5 + i * 3.4, 3.95, 0]} s={[2.6, 0.3, 11]} c="#d4cfe6" />
			))}
			<B p={[0, 4.12, -1.5]} s={[9, 0.12, 3.2]} c="#1c1c1c" />
			<Label id="roof-logo" text="SQUEEZE" p={[0, 4.19, -1.5]} r={[-Math.PI / 2, 0, 0]} w={8.6} h={2.8} bg="#1c1c1c" fg="#ffd21f" size={0.62} glow />
			<Glow p={[0, 4.5, -1.5]} s={6} c="#ffd21f" o={0.25} />
			{[-6, 0, 6].map((x) => (
				<group key={x}>
					<B p={[x, 1.4, 6.05]} s={[3, 2.8, 0.1]} c="#2b3a4a" />
					<B p={[x, 1.4, 6.08]} s={[2.6, 2.3, 0.05]} c="#fff3c4" e="#ffe08a" ei={1.2} shadow={false} />
				</group>
			))}
			<B p={[0, 0.01, 10.5]} s={[26, 0.02, 9]} c="#9a9aa6" shadow={false} />
			{Array.from({length: 9}, (_, i) => (
				<B key={i} p={[-11 + i * 2.8, 0.03, 10.5]} s={[0.12, 0.02, 4]} c="#f4f4f4" shadow={false} />
			))}
			<B p={[0, 0.01, 17]} s={[220, 0.02, 4]} c="#4c525c" shadow={false} />
			{[0, 1, 2].map((k) => {
				const x = -40 + ((f * 0.25 + k * 30) % 80);
				return <Truck key={k} p={[x, 0, 16.2 + (k % 2) * 1.6]} ry={k % 2 ? Math.PI : 0} roll={-f * 0.3} />;
			})}
			{[-8, -4, 4, 8].map((x) => (
				<Truck key={x} p={[x, 0, 10]} ry={Math.PI / 2} />
			))}
			{Array.from({length: 18}, (_, i) => (
				<B key={i} p={[-80 + i * 9.5, 6 + (i % 4) * 3, -75]} s={[6, 12 + (i % 5) * 6, 6]} c="#b8a9d9" shadow={false} />
			))}
		</group>
	);
};

const FactoryInside: React.FC<{f: number; count: string}> = ({f, count}) => (
	<group>
		<LowLights bg="#eef0f6" sky="#ffffff" ground="#b8bccb" sun="#ffffff" sunI={1.6} sunDir={[0.3, 1, 0.4]} hemiI={1.6} area={12} />
		<B p={[0, -0.05, 0]} s={[40, 0.1, 30]} c="#d9dce6" />
		<B p={[0, 4, -7]} s={[40, 8, 0.2]} c="#f1f2f7" />
		<B p={[0, 0.6, -6.85]} s={[40, 1.2, 0.1]} c="#7a6fd6" />
		<B p={[0, 8, 0]} s={[40, 0.2, 30]} c="#e4e6ee" shadow={false} />
		{[-3, 0, 3].map((z) => (
			<group key={z}>
				<B p={[0, 7.6, z]} s={[30, 0.12, 0.35]} c="#ffffff" e="#ffffff" ei={1.5} shadow={false} />
			</group>
		))}
		<Label id="bottle-banner" text={`${count} / HOUR`} p={[0, 4.6, -6.84]} w={9} h={1.8} bg="#e8334a" fg="#ffffff" size={0.62} />
		{[-1.3, 1.3].map((z, bi) => (
			<group key={z}>
				<B p={[0, 0.85, z]} s={[26, 0.18, 0.9]} c="#2c2f38" />
				{[-0.5, 0.5].map((dz) => (
					<B key={dz} p={[0, 1.02, z + dz]} s={[26, 0.16, 0.06]} c="#ffcf1f" />
				))}
				{Array.from({length: 8}, (_, i) => (
					<B key={i} p={[-12 + i * 3.4, 0.4, z]} s={[0.15, 0.8, 0.8]} c="#5b5f6b" />
				))}
				{Array.from({length: 22}, (_, i) => {
					const x = -13 + ((i * 1.2 + f * 0.09 * (bi ? 1.2 : 1)) % 26);
					return <Bottle key={i} p={[x, 0.95, z]} s={1.6} />;
				})}
			</group>
		))}
	</group>
);

const Boardroom: React.FC<{children?: React.ReactNode; alarm?: number}> = ({children, alarm = 0}) => (
	<group>
		<LowLights bg="#1c2236" sky="#ffd6e0" ground="#2d3557" sun="#ffe2d0" sunI={2.0} sunDir={[0.4, 0.8, 0.9]} hemiI={1.3} area={9} />
		<B p={[0, -0.05, 0]} s={[24, 0.1, 20]} c="#2d3557" />
		<B p={[0, 3, -4]} s={[24, 6, 0.2]} c="#2a2f45" />
		{Array.from({length: 6}, (_, i) => (
			<B key={i} p={[-6.25 + i * 2.5, 3.1, -3.88]} s={[2.2, 4.2, 0.05]} c="#f2a7b8" e="#f2a7b8" ei={0.35} shadow={false} />
		))}
		<B p={[0, 0.78, -1.2]} s={[5, 0.12, 1.6]} c="#4a3426" rough={0.4} />
		{[-2.2, 2.2].map((x) => (
			<B key={x} p={[x, 0.36, -1.2]} s={[0.2, 0.72, 1.4]} c="#3a281c" />
		))}
		<group position={[3.4, 2.4, -3.7]}>
			<B s={[2.8, 1.8, 0.1]} c="#111522" />
			<Label id="rival-chart" text={'FIZZCO\nSALES ▼'} p={[0, 0, 0.06]} w={2.6} h={1.6} bg="#141a2c" fg={alarm > 0 ? '#ff4d4d' : '#7fd1ff'} size={0.7} glow />
		</group>
		{alarm > 0 && <Glow p={[3.4, 2.4, -3.4]} s={4} c="#ff3b3b" o={0.4 * alarm} />}
		{children}
	</group>
);

const Orchard: React.FC = () => {
	const trees = useMemo(() => gridItems(9, 16, 2.8, 2.6, -11.2, -38, 0.25, 0.95), []);
	return (
		<group>
			<LowLights bg="#a9d8f5" focus={[0, 0, -15]} area={22} fog={['#cfe9f7', 30, 90]} />
			<GradSky top="#5aa2e6" mid="#c6e6fa" bottom="#d9eefa" />
			<B p={[0, -0.05, -15]} s={[160, 0.1, 160]} c="#86bb55" />
			{Array.from({length: 9}, (_, i) => (
				<B key={i} p={[-11.2 + i * 2.8, 0.01, -18]} s={[1.1, 0.02, 44]} c="#a88458" shadow={false} />
			))}
			<Trees items={trees} crown="#3f8f3a" lemons />
			<group position={[0, 0, 4]}>
				{[-1.6, 1.6].map((x) => (
					<Cy key={x} p={[x, 1.2, 0]} rt={0.08} h={2.4} c="#7a5434" />
				))}
				<Label id="farm-sign" text="SQUEEZE FARMS" p={[0, 2.1, 0.05]} w={3.6} h={0.9} bg="#ffcf1f" fg="#1c1c1c" size={0.6} />
			</group>
		</group>
	);
};

const Vault: React.FC<{grow: number; money: string; children?: React.ReactNode}> = ({grow, money, children}) => (
	<group>
		<LowLights bg="#141a2a" sky="#fff1c4" ground="#1d2233" sun="#fff2d0" sunI={3.0} sunDir={[0.2, 1, 0.5]} hemiI={0.9} area={7} />
		<B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#1d2233" />
		<B p={[0, 4, -5]} s={[30, 8, 0.2]} c="#262c42" />
		<B p={[0, 0.3, -4.85]} s={[30, 0.6, 0.1]} c="#c9a227" metal={0.7} rough={0.3} />
		<Cy p={[0, 0.02, 0]} rt={3.2} h={0.04} c="#2f3854" />
		<Glow p={[0, 3.5, 0]} s={9} c="#fff1c4" o={0.18} />
		<MoneyPile grow={grow} size={8} />
		<Label id="vault-counter" text={`$${money}`} p={[0, 3.3, -1]} w={3.8} h={0.7} bg="transparent" fg="#ffd84a" size={0.85} glow />
		<Glow p={[0, 3.3, -1.05]} s={5} c="#ffd84a" o={0.3} />
		{children}
	</group>
);

// ---------------- SHOTS ----------------
const SHOTS: Shot[] = [
	// 1 "What if you started a lemonade stand... and took over the world?"
	{
		at: 'hook',
		cam: [
			{pos: [0.55, 1.62, 1.5], look: [0, 1.5, -0.6], fov: 50, t: 0},
			{pos: [1.4, 1.5, 3.4], look: [0, 1.2, -0.6], fov: 50, at: 'hook@7'},
			{pos: [2.5, 9.5, 12], look: [0, 0.5, -4], fov: 55, t: 1},
		],
		scene: (c) => (
			<Street>
				<Puppet3D look={YOU} position={[0, 0, -0.6]} seed={1} state={swap(c, 'hook@8', {eyes: 'lidded', mouth: 'smirk', brows: 0.3, browCock: 1, pose: 'hips', face: 0.2}, {eyes: 'happy', mouth: 'grin', brows: -0.2, pose: 'present', face: 0.1})} />
			</Street>
		),
	},
	// 2 "Day one. You sell twelve cups. Twelve dollars."
	{
		at: 'day1',
		trans: 'whip',
		cam: [
			{pos: [-2.4, 1.4, 3.6], look: [0, 1.25, 0], fov: 48},
			{pos: [-1.2, 1.5, 2.6], look: [0.1, 1.35, 0], fov: 48},
		],
		scene: (c) => {
			const n = countUp(c.f, c.at('day1@4'), c.at('money1@1'), 0, 12);
			return (
				<Street>
					<Puppet3D look={YOU} position={[0, 0, -0.6]} seed={1} state={(f) => ({eyes: 'happy', mouth: f > c.at('money1') ? 'grin' : 'smile', brows: -0.2, pose: f > c.at('day1@2') ? 'present' : 'down', poseFrom: 'down', poseT: (f - c.at('day1@2')) / 7, face: 0.2})} />
					<Puppet3D look={BUYER} position={[0.7, 0, 1.4]} yaw={Math.PI} faceCam={0} seed={4} state={{eyes: 'dot', mouth: 'smile', pose: 'down'}} />
					<Label id="sales-counter" text={`$${n}`} p={[0.3, 2.35, 0.7]} w={1.4} h={0.55} bg="transparent" fg="#ffd21f" size={0.9} glow />
					<Glow p={[0.3, 2.35, 0.65]} s={2} c="#ffd21f" o={0.35} />
				</Street>
			);
		},
	},
	// 3 "By day thirty, the line goes around the block."
	{
		at: 'line',
		trans: 'zoom',
		cam: [
			{pos: [5, 3.5, 7], look: [3, 0.6, 1.5], fov: 52},
			{pos: [19, 13, 9], look: [8, 0, -6], fov: 55, at: 'line@5'},
			{pos: [14, 26, 18], look: [0, 0, -8], fov: 58, t: 1},
		],
		scene: () => (
			<Street focus={[0, 0, -8]}>
				<Crowd pts={LINE_PTS} />
				<Puppet3D look={YOU} position={[0, 0, -0.6]} seed={1} state={{eyes: 'wide', mouth: 'o', brows: -0.6, pose: 'head', sweat: 0.8}} />
			</Street>
		),
	},
	// 4 "So you build a factory." - drone dive toward the roof logo
	{
		at: 'factory',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [14, 26, 38], look: [0, 1, 0], fov: 50},
			{pos: [2, 11, 9], look: [0, 3.5, -1.5], fov: 50},
		],
		scene: (c) => <FactoryAerial f={c.f + 330} />,
	},
	// 5 "Ten thousand bottles every hour."
	{
		at: 'bottles',
		trans: 'zoom',
		cam: [
			{pos: [-6, 1.6, 3.6], look: [-2, 1.1, 0], fov: 55},
			{pos: [3, 2.4, 4.2], look: [1, 1.6, -3], fov: 55},
		],
		scene: (c) => <FactoryInside f={c.f} count={countUp(c.f, 0, c.at('bottles@3'), 0, 10000)} />,
	},
	// 6 "Now the big soda companies are nervous."
	{
		at: 'rivals',
		trans: 'whip',
		dir: -1,
		cam: [
			{pos: [0.4, 1.7, 3.4], look: [0, 1.45, -2.3], fov: 46},
			{pos: [0.2, 1.62, 2.1], look: [0, 1.55, -2.3], fov: 46},
		],
		scene: (c) => (
			<Boardroom alarm={c.f > c.at('rivals@6') ? 1 : 0}>
				<Puppet3D look={BOSS} position={[-0.8, 0, -2.3]} seed={7} state={swap(c, 'rivals@6', {eyes: 'lidded', mouth: 'flat', brows: 0.4, pose: 'pockets', face: 0.3}, {eyes: 'wide', mouth: 'wavy', brows: -0.8, pose: 'pockets', sweat: 1, face: 0.5, shake: 0.4})} />
				<Puppet3D look={BOSS2} position={[0.8, 0, -2.4]} seed={8} state={swap(c, 'rivals@6', {eyes: 'dot', mouth: 'flat', brows: 0.2, pose: 'hips', face: -0.3}, {eyes: 'wide', mouth: 'o', brows: -0.9, pose: 'head', stress: 1, face: -0.4})} />
			</Boardroom>
		),
	},
	// 7 "They cut their prices in half." - price board flips
	{
		at: 'price',
		trans: 'flash',
		fade: 6,
		cam: [
			{pos: [-3.2, 2.4, 1.2], look: [-3.4, 2.4, -3.7], fov: 44},
			{pos: [-3.3, 2.4, 0.2], look: [-3.4, 2.4, -3.7], fov: 44},
		],
		scene: (c) => {
			const fl = Math.min(1, Math.max(0, (c.f - c.at('price@5')) / 8));
			const half = fl >= 0.5;
			return (
				<Boardroom>
					<group position={[-3.4, 2.4, -3.75]} rotation={[0, fl * Math.PI * (half ? 1 : 1), 0]}>
						<B s={[2.6, 1.6, 0.12]} c="#e8334a" />
						<group rotation={[0, half ? Math.PI : 0, 0]}>
							<Label id={half ? 'price-new' : 'price-old'} text={half ? 'FIZZCO\n$1.00' : 'FIZZCO\n$2.00'} p={[0, 0, 0.07]} w={2.4} h={1.4} bg="#ffffff" fg={half ? '#e8334a' : '#1c1c1c'} size={0.75} />
						</group>
					</group>
				</Boardroom>
			);
		},
	},
	// 8 "But you saw this coming."
	{
		at: 'smirk',
		trans: 'whip',
		cam: [
			{pos: [0.45, 1.62, 1.2], look: [0, 1.58, -0.6], fov: 42},
			{pos: [0.3, 1.62, 0.9], look: [0, 1.58, -0.6], fov: 42},
		],
		scene: (c) => (
			<Street>
				<Puppet3D look={YOU} position={[0, 0, -0.6]} seed={1} state={(f) => ({eyes: 'lidded', mouth: 'smirk', brows: 0.6, browCock: f > c.at('smirk@2') ? 1 : 0, pose: 'hips', face: 0.25, talk: false})} />
			</Street>
		),
	},
	// 9 "You already bought every lemon farm in the country." - fly over the orchard
	{
		at: 'farms',
		trans: 'whip',
		cam: [
			{pos: [0, 2.6, 9], look: [0, 2, 0], fov: 55},
			{pos: [0, 4.5, -6], look: [0, 1.5, -20], fov: 58, at: 'farms@5'},
			{pos: [0, 16, -12], look: [0, 0, -26], fov: 60, t: 1},
		],
		scene: () => <Orchard />,
	},
	// 10 "No lemons... no lemonade."
	{
		at: 'nolemons',
		cam: [
			{pos: [0.3, 1.6, 2.4], look: [0, 1.4, -1.6], fov: 46},
			{pos: [0.6, 1.9, 4.6], look: [0, 1.3, -1.6], fov: 50},
		],
		scene: (c) => (
			<Boardroom alarm={1}>
				<Puppet3D look={BOSS} position={[-0.7, 0, -2.2]} seed={7} state={swap(c, 'nolemons@2', {eyes: 'wide', mouth: 'o', brows: -0.8, pose: 'present', face: 0.4}, {eyes: 'squeeze', mouth: 'shout', brows: 1, pose: 'head', stress: 1, sweat: 1})} />
				<Puppet3D look={BOSS2} position={[0.8, 0, -2.3]} seed={8} state={{eyes: 'wide', mouth: 'wavy', brows: -1, pose: 'shrug', sweat: 1, face: -0.4}} />
				<Cup p={[0.1, 0.84, -1.0]} s={2} />
			</Boardroom>
		),
	},
	// 11 "Your company is now worth one billion dollars."
	{
		at: 'billion',
		trans: 'flash',
		cam: [
			{pos: [6, 2.4, 6.2], look: [0, 1.7, 0], fov: 50},
			{pos: [0, 2.8, 8.6], look: [0, 2.0, 0], fov: 50},
			{pos: [-5.8, 2.6, 6.6], look: [0, 2.0, 0], fov: 50},
		],
		scene: (c) => {
			const k = Math.min(1, Math.max(0, c.f / Math.max(1, c.at('billion@7'))));
			return (
				<Vault grow={0.15 + k * 0.85} money={countUp(c.f, 0, c.at('billion@7'), 0, 1000000000)}>
					<Puppet3D look={YOU} position={[2.3, 0, 0.8]} seed={1} state={(f) => ({eyes: 'happy', mouth: 'grin', brows: -0.3, pose: f > c.at('billion@5') ? 'fist' : 'hips', poseFrom: 'hips', poseT: (f - c.at('billion@5')) / 6, face: -0.4})} />
				</Vault>
			);
		},
	},
	// 12 "All from one cup." + "Follow for more what ifs."
	{
		at: 'end',
		cam: [
			{pos: [0.35, 1.3, 1.4], look: [0.55, 1.08, 0.1], fov: 45},
			{pos: [1.6, 2.2, 5.5], look: [0, 1.2, -0.4], fov: 50, at: 'cta'},
			{pos: [3, 5, 10], look: [0, 1, -2], fov: 52, t: 1},
		],
		scene: () => (
			<Street sunset>
				<Puppet3D look={YOU} position={[0, 0, -0.6]} seed={1} state={{eyes: 'happy', mouth: 'smile', brows: -0.3, pose: 'hips', face: 0.3}} />
			</Street>
		),
	},
];

export const Lemonade: React.FC = () => (
	<EpisodeFrame>
		<ShotStack shots={SHOTS} tl={tl} real />
		<Captions timings={timings} size={58} stroke={10} top="66%" highlight={false} />
		<Audio src={staticFile('lemonade/voice.wav')} />
	</EpisodeFrame>
);
