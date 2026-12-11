/**
 * "Kai Cenat Is In Your Christmas Present" sets (copied from the race episode, plus the present, library, square, stream room) (playbook section 12: big, full, detailed places, many houses):
 * the school + race track (sky opening), the big classroom (24 desks), the corridor (missing posters + trophy cabinet with the
 * FASTEST IN TOWN board), Leo's bedroom and Jake's bedroom (same build, own colours), Jake's parlour (sofas, TV, tree...),
 * the woods + the old ice rink, and the town (two streets of houses).
 * Furniture = real models (Quaternius CC0 home pack via scarecrow/Glb `G`, Roblox Creator Store via `RbModel`).
 */
import React from 'react';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {V3} from '../../engine/roblox/Rbx';
import {B, Banner, ctex, glow, mat, std} from '../town1/Sets';
import {Frame, Lights, Room, SnowFall, tm, wallpaper, WinterHouse} from '../numbers/Winter';
import {G} from '../scarecrow/Glb';

const PI = Math.PI;
export const TREE_S = (h: number) => (0.3 * h) / 12.61;
export const GIFTS_S = (w: number) => (0.3 * w) / 4.35;
const ST = 0.3;

// ---------------------------------------------------------------- small props
/** Santa hat that sits ON IShowSpeed's head, over his hair (head-local studs, face towards -z) */
export const SantaHat: React.FC<{s?: number}> = ({s = 1}) => (
	<group position={[0, 0.78 * s, 0.08]} rotation={[0.18, 0, -0.12]} scale={s}>
		<mesh material={std('#f6f4ef', 0.95)}>
			<torusGeometry args={[0.78, 0.22, 12, 28]} />
		</mesh>
		<mesh rotation={[PI / 2, 0, 0]} material={std('#f6f4ef', 0.95)}>
			<cylinderGeometry args={[0.8, 0.8, 0.06, 24]} />
		</mesh>
		<mesh position={[0.15, 0.85, 0.12]} rotation={[0.3, 0, -0.4]} material={std('#c8202a', 0.7)}>
			<coneGeometry args={[0.78, 1.8, 22]} />
		</mesh>
		<mesh position={[0.6, 1.55, 0.42]} material={std('#f6f4ef', 0.95)}>
			<sphereGeometry args={[0.24, 12, 10]} />
		</mesh>
	</group>
);
/** gold medal on a red ribbon round the neck (upper-torso studs, chest front = -z) */
export const Medal: React.FC<{s?: number}> = ({s = 1}) => (
	<group position={[0, 0.55, -0.52]} scale={s}>
		<mesh position={[-0.32, 0.55, 0]} rotation={[0, 0, -0.45]} material={std('#c8202a', 0.7)}>
			<boxGeometry args={[0.16, 1.2, 0.04]} />
		</mesh>
		<mesh position={[0.32, 0.55, 0]} rotation={[0, 0, 0.45]} material={std('#c8202a', 0.7)}>
			<boxGeometry args={[0.16, 1.2, 0.04]} />
		</mesh>
		<mesh position={[0, -0.05, -0.02]} rotation={[PI / 2, 0, 0]} material={std('#f2c040', 0.25, 0.85)}>
			<cylinderGeometry args={[0.36, 0.36, 0.08, 24]} />
		</mesh>
		<mesh position={[0, -0.05, -0.07]} material={glow([1.6, 1.25, 0.4])}>
			<circleGeometry args={[0.12, 5]} />
		</mesh>
	</group>
);
/** stopwatch in IShowSpeed's hand (hand-local studs, scaled for the big avatar: k = height factor) */
export const Stopwatch: React.FC<{k?: number}> = ({k = 1}) => (
	<group position={[0, -0.6, -0.5]} rotation={[0.5, 0, 0]} scale={1.2 / k}>
		<mesh rotation={[PI / 2, 0, 0]} material={std('#d8dade', 0.25, 0.8)}>
			<cylinderGeometry args={[0.42, 0.42, 0.16, 24]} />
		</mesh>
		<mesh position={[0, 0, -0.085]} material={glow([1.5, 1.5, 1.4])}>
			<circleGeometry args={[0.34, 24]} />
		</mesh>
		<mesh position={[0.06, 0.1, -0.09]} rotation={[0, 0, -0.5]} material={std('#c8202a', 0.5)}>
			<boxGeometry args={[0.04, 0.26, 0.01]} />
		</mesh>
		<mesh position={[0, 0.5, 0]} material={std('#d8dade', 0.25, 0.8)}>
			<cylinderGeometry args={[0.08, 0.08, 0.16, 10]} />
		</mesh>
	</group>
);
/** the whistle on the coach's lanyard is just a small gold box */
export const Whistle: React.FC = () => (
	<group position={[0, 0.25, -0.55]}>
		<B p={[0, 0, 0]} s={[0.22, 0.14, 0.14]} m={std('#e8c030', 0.3, 0.6)} round={0.04} />
	</group>
);
// card: "See you on Christmas Eve. - IShowSpeed" in red
const cardTex = () =>
	ctex('ispcard', 512, 360, (c, W, H) => {
		c.fillStyle = '#f7f1e2';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = '#2f7a3f';
		c.lineWidth = 14;
		c.strokeRect(10, 10, W - 20, H - 20);
		c.fillStyle = '#c4121c';
		c.textAlign = 'center';
		c.font = 'bold 50px "Comic Sans MS", sans-serif';
		c.fillStyle = '#6a1ab0';
		c.fillText('Open me', W / 2, 110);
		c.fillText('alone.', W / 2, 175);
		c.font = 'bold 40px "Comic Sans MS", sans-serif';
		c.fillText('Christmas Eve. Midnight.', W / 2, 270);
	});
/** the Christmas card lying on a pillow (world, flat, text up; front edge towards +z) */
export const Card: React.FC<{p: V3; yaw?: number; s?: number}> = ({p, yaw = 0, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<mesh rotation={[-PI / 2 + 0.25, 0, 0]} material={mat('cardm', () => new THREE.MeshStandardMaterial({map: cardTex(), roughness: 0.8}))}>
			<planeGeometry args={[0.6, 0.42]} />
		</mesh>
	</group>
);
const posterTex = (name: string, year: number, hair: string, shirt: string) =>
	ctex(`miss${name}`, 256, 360, (c, W, H) => {
		c.fillStyle = '#fbf8ef';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#c4121c';
		c.font = 'bold 54px Montserrat, sans-serif';
		c.textAlign = 'center';
		c.fillText('MISSING', W / 2, 58);
		// a drawn Roblox kid: shirt, head, hair, face
		c.fillStyle = '#9fc4e8';
		c.fillRect(40, 78, W - 80, 170);
		c.fillStyle = shirt;
		c.fillRect(78, 190, 100, 58);
		c.fillStyle = '#f2c79a';
		c.fillRect(93, 110, 70, 76);
		c.fillStyle = hair;
		c.fillRect(88, 100, 80, 22);
		c.fillStyle = '#1a1a1a';
		c.fillRect(110, 140, 8, 12);
		c.fillRect(138, 140, 8, 12);
		c.fillRect(114, 166, 28, 5);
		c.fillStyle = '#1e1e24';
		c.font = 'bold 40px Montserrat, sans-serif';
		c.fillText(name, W / 2, 292);
		c.font = '26px Montserrat, sans-serif';
		c.fillText(`Christmas Eve ${year}`, W / 2, 328);
	});
export const MISSING: [string, number, string, string][] = [
	['JAKE', 2020, '#3a2516', '#2f6fd0'], ['AMIRA', 2021, '#111111', '#d0408a'], ['TOM', 2022, '#c8a050', '#2f9a4a'], ['PRIYA', 2023, '#1a1210', '#e0a020'],
	['SAM', 2024, '#6a3a1a', '#c8202a'], ['MAYA', 2025, '#2a1a10', '#7a4ac8'],
];
export const MissingPoster: React.FC<{p: V3; i: number; yaw?: number; tilt?: number}> = ({p, i, yaw = 0, tilt = 0}) => {
	const [n, y, h, s] = MISSING[i];
	return (
		<group position={p} rotation={[0, yaw, tilt]}>
			<mesh material={mat(`missm${n}`, () => new THREE.MeshStandardMaterial({map: posterTex(n, y, h, s), roughness: 0.85}))}>
				<planeGeometry args={[0.62, 0.87]} />
			</mesh>
			<mesh position={[0, 0.39, 0.01]} material={std('#c8202a', 0.5)}>
				<sphereGeometry args={[0.025, 8, 6]} />
			</mesh>
		</group>
	);
};
// the FASTEST IN TOWN board: winners' names scratched out, the gold IShowSpeed underneath / or Leo's repainted version
const boardTex = (mode: 'school' | 'leo') =>
	ctex(`fastboard${mode}`, 512, 768, (c, W, H) => {
		c.fillStyle = '#5a3a22';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#6e4a2c';
		for (let y = 0; y < H; y += 36) c.fillRect(0, y, W, 3);
		c.strokeStyle = '#d9b14a';
		c.lineWidth = 12;
		c.strokeRect(14, 14, W - 28, H - 28);
		c.textAlign = 'center';
		c.fillStyle = '#f2cf62';
		c.font = 'bold 62px Georgia, serif';
		c.fillText('FASTEST', W / 2, 92);
		c.fillText('IN TOWN', W / 2, 160);
		if (mode === 'school') {
			const names = ['JAKE 2018', 'AMIRA 2019', 'TOM 2020', 'PRIYA 2021', 'SAM 2022', 'NOAH 2023', 'ELLA 2024'];
			names.forEach((n, i) => {
				const y = 240 + i * 72;
				// faint old gold IShowSpeed underneath
				c.fillStyle = 'rgba(242,207,98,0.55)';
				c.font = 'italic bold 40px Georgia, serif';
				c.fillText('IShowSpeed', W / 2, y + 6);
				c.fillStyle = '#fbf8ef';
				c.font = 'bold 44px Georgia, serif';
				c.fillText(n, W / 2, y);
				// scratches through it
				c.strokeStyle = 'rgba(40,20,12,0.95)';
				c.lineWidth = 5;
				for (let k = 0; k < 4; k++) {
					c.beginPath();
					c.moveTo(110 + k * 6, y - 30 + k * 9);
					c.lineTo(400 - k * 4, y - 10 + k * 6);
					c.stroke();
				}
			});
		} else {
			c.fillStyle = '#f2cf62';
			c.font = 'bold 76px Georgia, serif';
			c.fillText('IShowSpeed', W / 2, 400);
			c.font = 'bold 54px Georgia, serif';
			c.fillText('FOREVER', W / 2, 520);
			c.font = '90px Georgia, serif';
			c.fillText('★', W / 2, 650);
		}
	});
export const FastBoard: React.FC<{p: V3; yaw?: number; mode: 'school' | 'leo'; tilt?: number; s?: number}> = ({p, yaw = 0, mode, tilt = 0, s = 1}) => (
	<group position={p} rotation={[tilt, yaw, 0]} scale={s}>
		<B p={[0, 0, -0.04]} s={[1.34, 1.98, 0.06]} m={std('#3a2414', 0.8)} />
		<mesh position={[0, 0, 0]} material={mat(`fbm${mode}`, () => new THREE.MeshStandardMaterial({map: boardTex(mode), roughness: 0.7}))}>
			<planeGeometry args={[1.28, 1.92]} />
		</mesh>
	</group>
);
// an old photo: little IShowSpeed holding the trophy (drawn)
const photoTex = () =>
	ctex('oldphoto', 256, 320, (c, W, H) => {
		c.fillStyle = '#e8d8b0';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#b9a47a';
		c.fillRect(18, 18, W - 36, H - 80);
		c.fillStyle = '#c8202a';
		c.fillRect(88, 150, 80, 80);
		c.fillStyle = '#7a4a2a';
		c.fillRect(98, 82, 60, 64);
		c.fillStyle = '#1a1210';
		for (let i = 0; i < 7; i++) c.fillRect(92 + i * 11, 64, 6, 30 + (i % 3) * 6);
		c.fillStyle = '#fff';
		c.fillRect(110, 118, 36, 6);
		c.fillStyle = '#f2cf62';
		c.fillRect(170, 140, 30, 40);
		c.fillRect(178, 180, 14, 20);
		c.fillStyle = '#4a3a20';
		c.font = 'italic 26px Georgia, serif';
		c.textAlign = 'center';
		c.fillText('Fastest in town', W / 2, H - 34);
	});
export const OldPhoto: React.FC<{p: V3; yaw?: number}> = ({p, yaw = 0}) => (
	<group position={p} rotation={[-0.15, yaw, 0]}>
		<B p={[0, 0, -0.02]} s={[0.36, 0.44, 0.03]} m={std('#6a4a2a', 0.6)} />
		<mesh material={mat('oldphm', () => new THREE.MeshStandardMaterial({map: photoTex(), roughness: 0.8}))}>
			<planeGeometry args={[0.3, 0.38]} />
		</mesh>
	</group>
);
const signTex = (key: string, txt: string, bg: string, fg: string, w = 512, h = 128, font = 64) =>
	ctex(`sg${key}`, w, h, (c, W, H) => {
		c.fillStyle = bg;
		c.fillRect(0, 0, W, H);
		c.fillStyle = fg;
		c.font = `bold ${font}px Montserrat, sans-serif`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText(txt, W / 2, H / 2 + 2);
	});
export const Sign: React.FC<{p: V3; yaw?: number; w: number; h: number; txt: string; bg?: string; fg?: string; font?: number; glowing?: boolean}> = ({p, yaw = 0, w, h, txt, bg = '#1e3a7a', fg = '#ffffff', font = 64, glowing}) => (
	<mesh position={p} rotation={[0, yaw, 0]} material={mat(`sgm${txt}${bg}${glowing}`, () => (glowing ? new THREE.MeshBasicMaterial({map: signTex(txt + bg, txt, bg, fg, 512, Math.round((512 * h) / w), font)}) : new THREE.MeshStandardMaterial({map: signTex(txt + bg, txt, bg, fg, 512, Math.round((512 * h) / w), font), roughness: 0.7})))}>
		<planeGeometry args={[w, h]} />
	</mesh>
);
/** a window you can see out of: frame + sky/snow behind (night 0..1), optional open panes (open 0..1 swings inward) */
export const OpenWindow: React.FC<{p: V3; yaw?: number; w?: number; h?: number; night: number; open?: number; scratches?: boolean}> = ({p, yaw = 0, w = 1.5, h = 1.6, night, open = 0, scratches}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		{/* the view: sky + snowy roofs */}
		<mesh position={[0, 0, 0.0]} material={glow(night > 0.5 ? [0.04, 0.07, 0.2] : [0.5, 0.64, 0.85])}>
			<planeGeometry args={[w, h]} />
		</mesh>
		<mesh position={[0, -h / 2 + 0.25, 0.008]} material={glow(night > 0.5 ? [0.3, 0.36, 0.55] : [1, 1, 1])}>
			<planeGeometry args={[w, 0.5]} />
		</mesh>
		{night > 0.5 && (
			<mesh position={[w * 0.25, h * 0.28, 0.012]} material={glow([1.6, 1.6, 1.4])}>
				<circleGeometry args={[0.12, 16]} />
			</mesh>
		)}
		{/* frame */}
		<B p={[0, h / 2 + 0.06, 0]} s={[w + 0.24, 0.12, 0.16]} m={std('#f4f1ea', 0.6)} />
		<B p={[0, -h / 2 - 0.06, 0.05]} s={[w + 0.4, 0.12, 0.3]} m={std('#f4f1ea', 0.6)} />
		<B p={[-w / 2 - 0.06, 0, 0]} s={[0.12, h + 0.24, 0.16]} m={std('#f4f1ea', 0.6)} />
		<B p={[w / 2 + 0.06, 0, 0]} s={[0.12, h + 0.24, 0.16]} m={std('#f4f1ea', 0.6)} />
		{/* two panes on hinges at the sides; open swings them into the room (+z) */}
		{[-1, 1].map((sd) => (
			<group key={sd} position={[(sd * w) / 2, 0, 0.02]} rotation={[0, -sd * open * 1.6, 0]}>
				<group position={[(-sd * w) / 4, 0, 0]}>
					<B p={[0, 0, 0]} s={[w / 2, h, 0.04]} m={std('#f4f1ea', 0.6)} />
					<mesh position={[0, 0, 0.025]} material={mat('pane', () => new THREE.MeshStandardMaterial({color: '#cfe4ff', transparent: true, opacity: 0.25, roughness: 0.5}))}>
						<planeGeometry args={[w / 2 - 0.1, h - 0.1]} />
					</mesh>
				</group>
			</group>
		))}
		{scratches && [0, 1, 2, 3].map((i) => (
			<mesh key={i} position={[-0.25 + i * 0.13, 0.05 - i * 0.03, 0.06]} rotation={[0, 0, -0.35]} material={std('#2a1a14', 0.9)}>
				<planeGeometry args={[0.035, 0.95]} />
			</mesh>
		))}
	</group>
);
/** curtains that sway (wind through an open window) */
const Curtains: React.FC<{p: V3; yaw?: number; w: number; h: number; col: string; t: number; wind?: number}> = ({p, yaw = 0, w, h, col, t, wind = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		{[-1, 1].map((s) => (
			<group key={s} position={[(s * w) / 2, h / 2, 0.18]} rotation={[wind * (0.25 + 0.12 * Math.sin(t * 5 + s)), 0, 0]}>
				<B p={[0, -h / 2, 0]} s={[0.45, h, 0.06]} m={std(col, 0.95)} round={0.02} />
			</group>
		))}
		<B p={[0, h + 0.08, 0.18]} s={[w + 1.0, 0.05, 0.05]} m={std('#8a8a90', 0.4, 0.6)} />
	</group>
);

// ---------------------------------------------------------------- the school + race track (outside)
export const TRACK = {c: [0, 0, 12] as V3, half: 12, r: 9, wid: 4};
export const FINISH_X = 6;
export const START_X = -5;
export const ICE_X: [number, number] = [1.2, 5.2];
const trackMat = () => std('#b8483a', 0.9);
const SchoolBuilding: React.FC<{night: number}> = ({night}) => {
	const brick = std('#a5543e', 0.92);
	const win = glow(night > 0.5 ? [1.4, 1.1, 0.6] : [0.55, 0.72, 0.95]);
	const W = 46;
	return (
		<group position={[0, 0, -16]}>
			<B p={[0, 4.6, 0]} s={[W, 9.2, 12]} m={brick} round={0.02} />
			<B p={[0, 9.35, 0]} s={[W + 0.6, 0.3, 12.6]} m={std('#e8ecf2', 0.9)} />
			{/* snow on the roof */}
			<B p={[0, 9.6, 0]} s={[W, 0.25, 12]} m={std('#f6f9ff', 0.95)} round={0.1} />
			{/* windows: two floors */}
			{[2.6, 6.4].map((y) =>
				Array.from({length: 14}, (_, i) => {
					const x = -W / 2 + 2.2 + i * 3.2;
					if (Math.abs(x) < 3 && y < 4) return null;
					return (
						<group key={`${y}${i}`}>
							<B p={[x, y, 6.02]} s={[2.0, 2.0, 0.1]} m={std('#f4f1ea', 0.6)} />
							<mesh position={[x, y, 6.09]} material={win}>
								<planeGeometry args={[1.8, 1.8]} />
							</mesh>
							<B p={[x, y, 6.12]} s={[0.07, 1.8, 0.04]} m={std('#f4f1ea', 0.6)} />
							<B p={[x, y - 1.05, 6.2]} s={[2.1, 0.1, 0.3]} m={std('#f6f9ff', 0.95)} />
						</group>
					);
				}),
			)}
			{/* entrance */}
			<B p={[0, 1.6, 6.05]} s={[4.4, 3.2, 0.2]} m={std('#2a5a9a', 0.5)} />
			<B p={[-1.05, 1.4, 6.2]} s={[2.0, 2.8, 0.06]} m={std('#cfe4ff', 0.5)} />
			<B p={[1.05, 1.4, 6.2]} s={[2.0, 2.8, 0.06]} m={std('#cfe4ff', 0.5)} />
			<B p={[0, 3.6, 7.2]} s={[6, 0.25, 2.6]} m={std('#e8ecf2', 0.8)} />
			<Sign p={[0, 4.25, 6.1]} w={9} h={1.1} txt="SNOWBROOK SCHOOL" bg="#1e3a7a" font={60} />
			<Lights from={[-22, 9.0, 6.2]} to={[22, 9.0, 6.2]} n={46} t={0} />
			{/* steps */}
			<B p={[0, 0.12, 7.6]} s={[6, 0.24, 1.2]} m={std('#c3c8cf', 0.9)} />
		</group>
	);
};
/** a flat oval running track with lanes; front straight at z = c.z + r (finish line at FINISH_X) */
const Track: React.FC = () => {
	const {c, half, r, wid} = TRACK;
	const m = trackMat();
	const line = std('#f4f4f4', 0.8);
	return (
		<group position={[c[0], 0.02, c[2]]}>
			{[-1, 1].map((s) => (
				<group key={s}>
					<B p={[0, 0, s * r]} s={[half * 2, 0.04, wid]} m={m} round={0.005} />
					<mesh position={[s * half, 0, 0]} rotation={[-PI / 2, 0, s > 0 ? -PI / 2 : PI / 2]} material={m}>
						<ringGeometry args={[r - wid / 2, r + wid / 2, 48, 1, 0, PI]} />
					</mesh>
					{[0, 1, 2, 3, 4, 5].map((k) => (
						<B key={k} p={[0, 0.03, s * (r - wid / 2 + k * 0.8)]} s={[half * 2, 0.01, 0.05]} m={line} round={0.002} />
					))}
				</group>
			))}
			{/* green infield */}
			<B p={[0, -0.005, 0]} s={[half * 2, 0.02, (r - wid / 2) * 2]} m={std('#6f9a5a', 0.95)} round={0.004} />
			{/* finish line (chequered) + start line */}
			{Array.from({length: 10}, (_, i) => (
				<B key={i} p={[FINISH_X - c[0] + (i % 2) * 0.3 - 0.15, 0.035, r - wid / 2 + 0.2 + i * 0.4]} s={[0.3, 0.01, 0.4]} m={std(i % 2 ? '#111' : '#fff', 0.8)} round={0.002} />
			))}
			<B p={[START_X, 0.035, r]} s={[0.14, 0.01, wid]} m={line} round={0.002} />
			{/* the ice patch before the finish (shiny) */}
			<mesh position={[(ICE_X[0] + ICE_X[1]) / 2, 0.045, r + 0.3]} rotation={[-PI / 2, 0, 0]} material={mat('ice', () => new THREE.MeshStandardMaterial({color: '#dcefff', roughness: 0.45, metalness: 0, transparent: true, opacity: 0.85}))}>
				<circleGeometry args={[2.1, 24]} />
			</mesh>
		</group>
	);
};
const Bleachers: React.FC<{p: V3; n?: number}> = ({p, n = 12}) => (
	<group position={p}>
		{[0, 1, 2].map((r) => (
			<B key={r} p={[0, 0.35 + r * 0.45, r * 0.7]} s={[n, 0.1, 0.5]} m={std('#2f5ea8', 0.6)} />
		))}
		{[0, 1, 2].map((r) => (
			<B key={`b${r}`} p={[0, 0.17 + r * 0.22, r * 0.7 + 0.2]} s={[n, 0.35 + r * 0.45, 0.06]} m={std('#8a8f98', 0.5, 0.5)} />
		))}
	</group>
);
/** start/finish arch with a banner */
const FinishArch: React.FC<{x: number; z0: number; z1: number}> = ({x, z0, z1}) => (
	<group>
		{[z0, z1].map((z) => (
			<B key={z} p={[x, 1.7, z]} s={[0.16, 3.4, 0.16]} m={std('#e8ecf2', 0.5, 0.3)} />
		))}
		<group position={[x, 3.15, (z0 + z1) / 2]} rotation={[0, PI / 2, 0]}>
			<Sign p={[0, 0, 0.02]} w={z1 - z0 + 0.4} h={0.75} txt="FINISH" bg="#c8202a" font={80} />
			<Sign p={[0, 0, -0.02]} yaw={PI} w={z1 - z0 + 0.4} h={0.75} txt="FINISH" bg="#c8202a" font={80} />
		</group>
	</group>
);
/** extra rows of houses around (for the sky shot and backgrounds) */
const HouseRows: React.FC<{t: number; night: number; z0: number; z1: number; x: number[]}> = ({t, night, z0, z1, x}) => {
	const cols = ['#5f86b8', '#c9b25a', '#7b9a6a', '#b35b5b', '#d8d2c4', '#8a7bb0', '#5f9aa0', '#9b6a4a'];
	const out: React.ReactNode[] = [];
	x.forEach((xx, j) => {
		for (let z = z0, i = 0; z <= z1; z += 16, i++) out.push(<WinterHouse key={`${xx}${z}`} pos={[xx, 0, z]} yaw={xx > 0 ? -PI / 2 : PI / 2} col={cols[(i + j * 3) % cols.length]} t={t} night={night} />);
	});
	return <>{out}</>;
};
const snowMat = () => std('#f4f8fd', 0.95);
export const SchoolGrounds: React.FC<{t: number; night: number}> = ({t, night}) => (
	<group>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={snowMat()}>
			<planeGeometry args={[400, 400]} />
		</mesh>
		<SchoolBuilding night={night} />
		<Track />
		<FinishArch x={FINISH_X} z0={TRACK.c[2] + TRACK.r - TRACK.wid / 2 - 0.3} z1={TRACK.c[2] + TRACK.r + TRACK.wid / 2 + 0.3} />
		<Sign p={[-11.5, 2.2, 26.6]} w={6} h={1.0} txt="CHRISTMAS RACE" bg="#2f7a3f" font={72} />
		{[-14.4, -8.6].map((x) => <B key={x} p={[x, 1.1, 26.6]} s={[0.12, 2.2, 0.12]} m={std('#e8ecf2', 0.5)} />)}
		<Bleachers p={[-2, 0, 26.4]} n={16} />
		{/* fence round the track */}
		{Array.from({length: 18}, (_, i) => (
			<RbModel key={`f${i}`} id={MODEL.fence} pos={[-26 + i * 3.1, 0, 25.4]} scale={ST * 0.5} />
		))}
		{/* town around: houses left/right and behind, a road in front */}
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 34]} material={std('#5a5e66', 0.85)}>
			<planeGeometry args={[220, 7]} />
		</mesh>
		<HouseRows t={t} night={night} z0={-40} z1={40} x={[-40, 40]} />
		<HouseRows t={t} night={night} z0={-24} z1={56} x={[-62, 62]} />
		{[-30, -10, 10, 30].map((x, i) => <WinterHouse key={x} pos={[x, 0, 46]} yaw={PI} col={['#5f86b8', '#b35b5b', '#7b9a6a', '#c9b25a'][i]} t={t} night={night} />)}
		{[[-30, -30], [28, -32], [-50, 10], [50, -8], [-26, 4], [26, 2], [-20, 30], [22, 30], [-70, -30], [70, 30], [0, -40], [-12, -36], [14, -36]].map(([x, z], i) => (
			<RbModel key={`p${i}`} id={MODEL.pine} pos={[x, 0, z]} yaw={i} scale={ST * (0.45 + (i % 3) * 0.12)} />
		))}
		{[-14, 14].map((x) => <RbModel key={x} id={MODEL.lamp} pos={[x, 0, 30.5]} yaw={PI} />)}
		<RbModel id={MODEL.bus} pos={[-18, 0, 33.5]} yaw={PI / 2} />
		<G id="car_SUV" p={[8, 0, 33]} yaw={-PI / 2} />
		<G id="car_NormalCar1" p={[16, 0, 35]} yaw={PI / 2} />
		<G id="car_Taxi" p={[-30, 0, 35]} yaw={PI / 2} />
		<RbModel id={MODEL.snowman} pos={[-16, 0, 20]} yaw={0.4} scale={ST * 0.7} />
		<RbModel id={MODEL.xmasTree} pos={[6, 0, -8.5]} yaw={0.3} scale={TREE_S(5)} />
		<RbModel id={MODEL.xmasTree} pos={[-6, 0, -8.5]} yaw={1.3} scale={TREE_S(5)} />
		<SnowFall t={t} c={[0, 0, 14]} r={20} n={500} />
	</group>
);

// ---------------------------------------------------------------- the big classroom
export const CLS = {w: 16, d: 13, h: 3.8};
const tileFloor = (key: string, a: string, b: string, rep: number) =>
	tm(key, ctex(key, 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
			c.fillStyle = (x + y) % 2 ? a : b;
			c.fillRect((x * W) / 2, (y * H) / 2, W / 2, H / 2);
		}
	}, [rep, rep]), 0.5);
const boardText = () =>
	ctex('raceboard', 512, 192, (c, W) => {
		c.clearRect(0, 0, W, 192);
		c.fillStyle = 'rgba(245,245,235,0.95)';
		c.textAlign = 'center';
		c.font = 'bold 52px "Comic Sans MS", sans-serif';
		c.fillText('CHRISTMAS RACE TODAY!', W / 2, 70);
		c.font = '40px "Comic Sans MS", sans-serif';
		c.fillText('Last day of school :)', W / 2, 140);
	});
/** desk grid: 4 rows x 6 columns facing the board (-z) */
export const DESK_POS: V3[] = (() => {
	const o: V3[] = [];
	for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) o.push([-5.5 + c * 2.2, 0, -2.2 + r * 2.0]);
	return o;
})();
export const ClassBig: React.FC<{t: number}> = ({t}) => {
	const wall = std('#dfe8d8', 0.9);
	return (
		<Room w={CLS.w} d={CLS.d} h={CLS.h} wall={wall} floor={tileFloor('rcfl', '#d8d4c8', '#c4bfb0', 26)} closed>
			{/* board on the front wall */}
			<group position={[0, 0, -CLS.d / 2 + 0.12]}>
				<B p={[0, 1.95, 0]} s={[5.2, 1.7, 0.08]} m={std('#2f4a3a', 0.9)} />
				<B p={[0, 1.07, 0.08]} s={[5.3, 0.08, 0.16]} m={std('#8a6a4a', 0.7)} />
				<mesh position={[0, 2.0, 0.05]} material={mat('rcbm', () => new THREE.MeshBasicMaterial({map: boardText(), transparent: true}))}>
					<planeGeometry args={[5.0, 1.62]} />
				</mesh>
				<Banner p={[0, 3.25, 0.02]} text="CLASS 5B" w={2.8} />
				<Lights from={[-7.5, 3.6, 0.05]} to={[7.5, 3.6, 0.05]} n={26} t={t} />
				<RbModel id={MODEL.clock} pos={[4.4, 2.9, 0.05]} />
			</group>
			{/* teacher's desk */}
			<group position={[-4.2, 0, -4.3]}>
				<B p={[0, 0.76, 0]} s={[2.0, 0.08, 0.9]} m={std('#8a5a3a', 0.6)} />
				<B p={[0, 0.38, 0.3]} s={[1.9, 0.74, 0.06]} m={std('#7a4a2a', 0.7)} />
				{[-0.9, 0.9].map((x) => <B key={x} p={[x, 0.38, 0]} s={[0.06, 0.74, 0.85]} m={std('#7a4a2a', 0.7)} />)}
				<B p={[-0.4, 0.86, 0]} s={[0.4, 0.1, 0.3]} m={std('#c8202a', 0.6)} />
				<mesh position={[0.5, 0.95, -0.1]} material={std('#e04040', 0.5)}><sphereGeometry args={[0.09, 12, 10]} /></mesh>
				<G id="hi_Chair_1" p={[0, 0, -0.75]} yaw={0} />
			</group>
			{/* 24 desks */}
			{DESK_POS.map((p, i) => (
				<RbModel key={i} id={MODEL.desk} pos={p} yaw={PI} />
			))}
			{/* windows on the left wall (the camera flies in through the middle one) */}
			{[-4, 0, 4].map((z) => (
				<group key={z} position={[-CLS.w / 2 + 0.12, 2.0, z]} rotation={[0, PI / 2, 0]}>
					<OpenWindow p={[0, 0, 0]} w={2.2} h={1.8} night={0} />
				</group>
			))}
			{/* coat hooks with coats and bags on the back wall */}
			{Array.from({length: 12}, (_, i) => {
				const x = -5.6 + i * 1.0;
				const c = ['#c8202a', '#2f6fd0', '#2f9a4a', '#e0a020', '#7a4ac8', '#20a0b0'][i % 6];
				return (
					<group key={i} position={[x, 0, CLS.d / 2 - 0.2]}>
						<B p={[0, 1.75, 0]} s={[0.06, 0.06, 0.15]} m={std('#8a8f98', 0.4, 0.6)} />
						<B p={[0, 1.35, -0.08]} s={[0.55, 0.85, 0.14]} m={std(c, 0.85)} round={0.06} />
						{i % 2 === 0 && <B p={[0.05, 0.55, -0.12]} s={[0.45, 0.5, 0.25]} m={std(['#2a2a30', '#5a3a6a', '#2f5ea8'][i % 3], 0.8)} round={0.05} />}
					</group>
				);
			})}
			{/* shelves, posters, tree, plants */}
			<RbModel id={MODEL.bookshelf} pos={[CLS.w / 2 - 0.4, 0, -3.5]} yaw={-PI / 2} />
			<RbModel id={MODEL.bookshelf} pos={[CLS.w / 2 - 0.4, 0, 0.5]} yaw={-PI / 2} />
			<RbModel id={MODEL.xmasTree} pos={[CLS.w / 2 - 1.1, 0, 4.6]} yaw={1} scale={TREE_S(2.6)} />
			<RbModel id={MODEL.presents} pos={[CLS.w / 2 - 2.1, 0, 5.4]} yaw={0.2} scale={GIFTS_S(1.0)} />
			<G id="hi_Houseplant_1" p={[-CLS.w / 2 + 0.5, 0, -5.8]} />
			<G id="hi_Houseplant_1" p={[-CLS.w / 2 + 0.5, 0, 5.8]} />
			{[['READ!', '#e0a020'], ['MATHS', '#2f6fd0'], ['SPORTS DAY', '#2f9a4a']].map(([txt, col], i) => (
				<Sign key={txt} p={[CLS.w / 2 - 0.13, 2.4, 3.0 - i * 1.6 - 3.5]} yaw={-PI / 2} w={1.1} h={0.8} txt={txt} bg={col} font={70} />
			))}
			<Sign p={[4.4, 1.6, -CLS.d / 2 + 0.14]} w={1.6} h={1.0} txt="RACE 3PM" bg="#c8202a" font={84} />
			{/* paper chains across the ceiling */}
			{[-3, 1.5].map((zz) =>
				Array.from({length: 30}, (_, i) => {
					const x = -CLS.w / 2 + 0.6 + i * 0.5;
					const y = CLS.h - 0.35 - Math.sin((i / 29) * PI) * 0.45;
					return (
						<mesh key={`${zz}${i}`} position={[x, y, zz]} rotation={[0, 0, (i % 2) * 0.5]} material={std(['#c8202a', '#2f7a3f', '#f2c040', '#ffffff'][i % 4], 0.6)}>
							<torusGeometry args={[0.1, 0.025, 6, 12]} />
						</mesh>
					);
				}),
			)}
			{[-4, 0, 4].map((x) => [-3, 2].map((z) => (
				<mesh key={`${x}${z}`} position={[x, CLS.h - 0.05, z]} material={glow([1.6, 1.6, 1.5])}>
					<boxGeometry args={[2.4, 0.06, 0.4]} />
				</mesh>
			)))}
		</Room>
	);
};

// ---------------------------------------------------------------- the corridor (posters + trophy cabinet)
export const HALL = {w: 26, d: 7, h: 3.6};
/** posters on the corkboard (left half of the back wall); cabinet on the right half */
export const POSTERS_X = -6;
export const CABINET_X = 6;
const Lockers: React.FC<{x0: number; n: number; z: number; yaw: number}> = ({x0, n, z, yaw}) => (
	<group position={[0, 0, z]} rotation={[0, yaw, 0]}>
		{Array.from({length: n}, (_, i) => {
			const c = ['#2f5ea8', '#c8202a', '#2f9a4a', '#e0a020'][Math.floor(i / 4) % 4];
			return (
				<group key={i} position={[x0 + i * 0.62, 0, 0]}>
					<B p={[0, 0.95, 0]} s={[0.6, 1.9, 0.5]} m={std(c, 0.45, 0.3)} round={0.02} />
					{[1.5, 1.6, 1.7].map((y) => <B key={y} p={[0, y, 0.26]} s={[0.4, 0.025, 0.01]} m={std('#1a1c22', 0.6)} round={0.003} />)}
					<B p={[0.2, 1.0, 0.27]} s={[0.04, 0.16, 0.03]} m={std('#c8ccd2', 0.3, 0.8)} />
				</group>
			);
		})}
	</group>
);
export const Corridor: React.FC<{t: number; night?: boolean}> = ({t, night}) => {
	const wall = std('#e6dfcf', 0.9);
	return (
		<Room w={HALL.w} d={HALL.d} h={HALL.h} wall={wall} floor={tileFloor('hlfl', '#cfd6dc', '#b9c2ca', 40)} closed>
			{/* lockers on the front side (near the camera wall is open, so lockers line the side walls + the back wall ends) */}
			<Lockers x0={-12.4} n={6} z={-HALL.d / 2 + 0.36} yaw={0} />
			<Lockers x0={9.2} n={6} z={-HALL.d / 2 + 0.36} yaw={0} />
			{/* corkboard with the 7 MISSING posters */}
			<group position={[POSTERS_X, 0, -HALL.d / 2 + 0.12]}>
				<B p={[0, 1.75, 0]} s={[5.4, 1.6, 0.05]} m={std('#b98a5a', 0.95)} />
				<B p={[0, 1.75, -0.01]} s={[5.6, 1.8, 0.04]} m={std('#6a4a2a', 0.7)} />
				{MISSING.map((_, i) => (
					<MissingPoster key={i} p={[-2.2 + i * 0.73, 1.75 + (i % 2 ? 0.08 : -0.06), 0.05]} i={i} tilt={((i * 37) % 7 - 3) * 0.02} />
				))}
				<Sign p={[0, 2.85, 0.04]} w={3.2} h={0.42} txt="HAVE YOU SEEN US?" bg="#fbf8ef" fg="#c4121c" font={58} />
				{/* candles + flowers on a bench below */}
				<B p={[0, 0.45, 0.35]} s={[2.6, 0.08, 0.5]} m={std('#8a5a3a', 0.6)} />
				{[-1.0, -0.4, 0.3, 0.9].map((x, i) => (
					<group key={x} position={[x, 0.49, 0.35]}>
						<mesh position={[0, 0.1, 0]} material={std('#f4efe2', 0.7)}><cylinderGeometry args={[0.04, 0.04, 0.2, 10]} /></mesh>
						<mesh position={[0, 0.24, 0]} material={glow([1.8, 1.2, 0.4])}><sphereGeometry args={[0.025, 6, 5]} /></mesh>
						{i % 2 === 0 && <pointLight position={[0, 0.35, 0.1]} color="#ffb060" intensity={0.8} distance={1.6} />}
					</group>
				))}
				{[-1.25, 1.25].map((x) => <B key={x} p={[x, 0.24, 0.35]} s={[0.06, 0.45, 0.4]} m={std('#7a4a2a', 0.7)} />)}
			</group>
			{/* the trophy cabinet: glass case, trophies, the old photo, the FASTEST IN TOWN board */}
			<group position={[CABINET_X, 0, -HALL.d / 2 + 0.45]}>
				<B p={[0, 0.45, 0]} s={[3.6, 0.9, 0.7]} m={std('#6a4a2a', 0.6)} />
				<B p={[0, 2.95, 0]} s={[3.6, 0.12, 0.7]} m={std('#6a4a2a', 0.6)} />
				{[-1.75, 1.75].map((x) => <B key={x} p={[x, 1.9, 0]} s={[0.1, 2.1, 0.7]} m={std('#6a4a2a', 0.6)} />)}
				<B p={[0, 1.6, 0]} s={[3.4, 0.05, 0.6]} m={std('#cfe4ff', 0.5)} />
				<B p={[0, 2.3, 0]} s={[3.4, 0.05, 0.6]} m={std('#cfe4ff', 0.5)} />
				{[-1.3, -0.7, 0.8, 1.35].map((x, i) => (
					<RbModel key={x} id={MODEL.trophy} pos={[x, i % 2 ? 1.625 : 0.9, 0.05]} scale={0.15} />
				))}
				<OldPhoto p={[-1.0, 2.55, 0.05]} />
				<FastBoard p={[0.25, 1.95, -0.05]} mode="school" s={0.85} />
				<mesh position={[0, 1.9, 0.36]} material={mat('glass', () => new THREE.MeshStandardMaterial({color: '#dfefff', transparent: true, opacity: 0.12, roughness: 0.5, metalness: 0}))}>
					<planeGeometry args={[3.4, 2.0]} />
				</mesh>
				<pointLight position={[0, 2.8, 0.6]} color="#fff0d0" intensity={night ? 0.6 : 1.6} distance={3} />
				<Sign p={[0, 3.25, 0.36]} w={2.4} h={0.36} txt="SNOWBROOK CHAMPIONS" bg="#1e3a7a" font={46} />
			</group>
			{/* notice board, fire extinguisher, bench, windows at the ends, Christmas lights */}
			<Sign p={[0.1, 1.7, -HALL.d / 2 + 0.13]} w={1.8} h={1.2} txt="SANTA'S GROTTO" bg="#2f7a3f" font={52} />
			<B p={[-1.9, 0.9, -HALL.d / 2 + 0.2]} s={[0.22, 0.6, 0.22]} m={std('#c8202a', 0.4)} round={0.08} />
			<RbModel id={MODEL.bench} pos={[2.2, 0, -HALL.d / 2 + 0.7]} />
			{[-1, 1].map((s) => (
				<group key={s} position={[s * (HALL.w / 2 - 0.12), 2.0, 0]} rotation={[0, -s * PI / 2, 0]}>
					<OpenWindow p={[0, 0, 0]} w={1.8} h={1.6} night={night ? 1 : 0} />
				</group>
			))}
			<Lights from={[-12.5, 3.4, -HALL.d / 2 + 0.15]} to={[12.5, 3.4, -HALL.d / 2 + 0.15]} n={40} t={t} />
			{[-9, -3, 3, 9].map((x) => (
				<mesh key={x} position={[x, HALL.h - 0.05, 0]} material={glow(night ? [0.6, 0.6, 0.55] : [1.6, 1.6, 1.5])}>
					<boxGeometry args={[2.4, 0.06, 0.4]} />
				</mesh>
			))}
		</Room>
	);
};

// ---------------------------------------------------------------- bedrooms (Leo / Jake)
export const BED = {w: 7.5, d: 6.5, h: 3.5};
export const BED_P: V3 = [-1.6, 0, -2.0]; // bed centre (head end against the back wall)
export const WIN_P: V3 = [BED.w / 2 - 0.12, 1.3, -0.6]; // window on the right wall, facing -x
export const PILLOW: V3 = [-1.6, 0.62, -2.75];
export const BOARD_P: V3 = [-3.55, 0.0, 1.2];
export const Bedroom: React.FC<{t: number; who: 'leo' | 'jake'; night: number; open?: number; hat?: boolean; card?: boolean; board?: number; scratches?: boolean; wind?: number}> = ({t, who, night, open = 0, hat, card, board, scratches, wind = 0}) => {
	const leo = who === 'leo';
	const wall = tm(`bw${who}`, wallpaper(`bw${who}`, leo ? '#bcd3ec' : '#e8d6b0', leo ? '#adc6e2' : '#dfc9a0', [6, 2]));
	const floor = tm(`bf${who}`, ctex(`bfl${who}`, 128, 128, (c, W, H) => {
		c.fillStyle = '#9a6a44';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(60,30,10,0.25)';
		for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 2);
	}, [8, 8]), 0.7);
	return (
		<Room w={BED.w} d={BED.d} h={BED.h} wall={wall} floor={floor} closed>
			<G id="hi_Bed_Single" p={[BED_P[0], 0, BED_P[2]]} yaw={0} tint={leo ? undefined : '#d8c090'} />
			<G id="hi_NightStand_1" p={[BED_P[0] + 1.05, 0, -2.85]} />
			<G id="hi_Light_Floor1" p={[BED_P[0] - 1.2, 0, -2.9]} />
			<G id="hi_Carpet_1" p={[0.2, 0.01, 0.4]} tint={leo ? '#2f5ea8' : '#7a4a2a'} />
			<G id="hi_Drawer_1" p={[1.6, 0, -2.85]} />
			<G id="hi_Bookshelf" p={[-BED.w / 2 + 0.3, 0, -0.6]} yaw={PI / 2} />
			<G id="hi_Shelf_1" p={[2.9, 0, -2.85]} />
			{/* desk + chair by the window */}
			<group position={[2.9, 0, 1.4]}>
				<B p={[0, 0.74, 0]} s={[1.4, 0.06, 0.7]} m={std('#c9a070', 0.6)} />
				{[[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].map(([x, z]) => <B key={`${x}${z}`} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} m={std('#8a6a4a', 0.6)} />)}
				<G id="hi_Chair_1" p={[-0.1, 0, 0.6]} yaw={PI} />
				<B p={[0.3, 0.82, -0.1]} s={[0.4, 0.06, 0.3]} m={std(leo ? '#2f6fd0' : '#c8202a', 0.7)} />
				<mesh position={[-0.4, 0.95, -0.15]} material={std('#e8c030', 0.5)}><cylinderGeometry args={[0.05, 0.08, 0.3, 10]} /></mesh>
			</group>
			{/* posters + toys + football */}
			<Sign p={[0.4, 2.0, -BED.d / 2 + 0.13]} w={0.9} h={1.2} txt={leo ? 'GOAL!' : 'No.1'} bg={leo ? '#c8202a' : '#2f6fd0'} font={90} />
			<Sign p={[1.6, 2.1, -BED.d / 2 + 0.13]} w={0.8} h={0.6} txt={leo ? 'GTA' : 'GG'} bg="#1a1c22" fg="#f2c040" font={90} />
			<mesh position={[0.4, 0.15, 1.5]} material={std('#f4f4f0', 0.5)}><sphereGeometry args={[0.15, 16, 12]} /></mesh>
			{!leo && [-0.3, 0, 0.3].map((x, i) => <RbModel key={x} id={MODEL.trophy} pos={[2.9 + x, 1.43 + (i % 2) * 0.01, -2.85]} scale={0.09} />)}
			{!leo && <Frame p={[-0.6, 2.1, -BED.d / 2 + 0.12]} col="#e0a020" />}
			<Frame p={[-2.6, 2.0, -BED.d / 2 + 0.12]} col="#7a9ac8" />
			{/* the window (scratches on Jake's), curtains */}
			<group position={WIN_P} rotation={[0, -PI / 2, 0]}>
				<OpenWindow p={[0, 0, 0]} w={1.6} h={2.2} night={night} open={open} scratches={scratches} />
				<Curtains p={[0, -1.15, 0]} w={1.6} h={2.5} col={leo ? '#2f5ea8' : '#a8323a'} t={t} wind={wind} />
			</group>
			{/* the Santa hat on the pillow / the card */}
			{hat && (
				<group position={[PILLOW[0], PILLOW[1] + 0.06, PILLOW[2] + 0.1]} rotation={[0, 0.5, PI / 2 - 0.2]} scale={0.3}>
					<SantaHat />
				</group>
			)}
			{card && <Card p={[PILLOW[0], PILLOW[1] + 0.1, PILLOW[2] + 0.15]} yaw={0.2} />}
			{/* the board from school, leaning on the wall: covered with a sheet, then shown */}
			{board !== undefined && (
				<group position={BOARD_P} rotation={[0, board, 0]}>
					<FastBoard p={[0, 1.0, 0]} mode="leo" />
					<B p={[0, 0.02, 0]} s={[1.3, 0.04, 0.4]} m={std('#6a4a2a', 0.8)} />
				</group>
			)}
			{/* gold paint pot + brush by the board */}
			{board !== undefined && (
				<group position={[BOARD_P[0] + 0.7, 0, BOARD_P[2] + 0.9]}>
					<mesh position={[0, 0.1, 0]} material={std('#c9ccd2', 0.4, 0.7)}><cylinderGeometry args={[0.1, 0.1, 0.2, 14]} /></mesh>
					<mesh position={[0, 0.2, 0]} material={std('#f2c040', 0.3, 0.6)}><cylinderGeometry args={[0.09, 0.09, 0.01, 14]} /></mesh>
				</group>
			)}
			<mesh position={[0, BED.h - 0.06, 0]} material={glow(night > 0.5 ? [0.25, 0.25, 0.3] : [1.5, 1.45, 1.35])}>
				<cylinderGeometry args={[0.35, 0.35, 0.05, 20]} />
			</mesh>
		</Room>
	);
};

// ---------------------------------------------------------------- Jake's parlour (everything a living room needs)
export const PAR = {w: 10, d: 8.5, h: 3.2};
export const SOFA_P: V3 = [-1.2, 0, 1.0]; // sofa faces -z (towards the TV)
export const TV_P: V3 = [-1.2, 0, -PAR.d / 2 + 0.45];
const tvTex = () =>
	ctex('tvfoot', 256, 144, (c, W, H) => {
		c.fillStyle = '#2f8a3a';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = '#ffffff';
		c.lineWidth = 3;
		c.strokeRect(10, 10, W - 20, H - 20);
		c.beginPath();
		c.arc(W / 2, H / 2, 26, 0, Math.PI * 2);
		c.stroke();
		c.beginPath();
		c.moveTo(W / 2, 10);
		c.lineTo(W / 2, H - 10);
		c.stroke();
		c.fillStyle = '#c8202a';
		[60, 90, 170].forEach((x, i) => c.fillRect(x, 40 + i * 25, 8, 14));
		c.fillStyle = '#1a1a1a';
		c.fillRect(8, 8, 70, 18);
		c.fillStyle = '#fff';
		c.font = 'bold 13px Montserrat, sans-serif';
		c.fillText('XMAS 2 - 1', 12, 22);
	});
export const Parlour: React.FC<{t: number}> = ({t}) => {
	const wall = tm('parw', wallpaper('parw', '#efe1c8', '#e6d4b4', [8, 2]));
	const floor = tm('parf', ctex('parfl', 128, 128, (c, W, H) => {
		c.fillStyle = '#a8784e';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(70,40,15,0.22)';
		for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 2);
	}, [10, 10]), 0.65);
	return (
		<Room w={PAR.w} d={PAR.d} h={PAR.h} wall={wall} floor={floor} closed>
			{/* TV on its stand */}
			<G id="hi_Drawer_1" p={[TV_P[0], 0, TV_P[2]]} s={1.6} />
			<group position={[TV_P[0], 1.28, TV_P[2] + 0.05]}>
				<B p={[0, 0.0, 0]} s={[1.9, 1.1, 0.08]} m={std('#141518', 0.3, 0.3)} />
				<mesh position={[0, 0, 0.045]} material={mat('tvm', () => new THREE.MeshBasicMaterial({map: tvTex(), toneMapped: false}))}>
					<planeGeometry args={[1.8, 1.0]} />
				</mesh>
				<pointLight position={[0, 0, 0.6]} color="#9fe0a0" intensity={0.8} distance={3} />
			</group>
			{/* sofas, armchair, coffee table, rug, cushions */}
			<G id="hi_Carpet_1" p={[SOFA_P[0], 0.01, -1.0]} s={1.4} tint="#a8323a" />
			<G id="hi_Couch_Medium1" p={SOFA_P} yaw={PI} />
			<G id="hi_Couch_Small1" p={[SOFA_P[0] - 2.4, 0, -1.2]} yaw={PI / 2} />
			<G id="hi_Couch_Small1" p={[SOFA_P[0] + 2.4, 0, -1.2]} yaw={-PI / 2} />
			<G id="hi_Table_RoundLarge" p={[SOFA_P[0], 0, -1.0]} s={0.6} />
			{[[-0.5, '#f2c040'], [0.5, '#2f7a3f']].map(([x, c]) => (
				<B key={x as number} p={[SOFA_P[0] + (x as number), 0.62, SOFA_P[2] + 0.2]} s={[0.4, 0.35, 0.14]} m={std(c as string, 0.9)} r={[-0.3, 0, 0]} round={0.05} />
			))}
			<B p={[SOFA_P[0] - 0.1, 0.47, -1.0]} s={[0.25, 0.05, 0.18]} m={std('#1a1c22', 0.4)} />
			<mesh position={[SOFA_P[0] + 0.2, 0.52, -0.9]} material={std('#e8e4da', 0.6)}><cylinderGeometry args={[0.05, 0.045, 0.12, 10]} /></mesh>
			{/* lamps, shelves, plants, fireplace, tree, presents, pictures, curtains */}
			<G id="hi_Light_Floor1" p={[SOFA_P[0] - 1.6, 0, SOFA_P[2] + 0.3]} />
			<G id="hi_Light_Floor1" p={[SOFA_P[0] + 1.6, 0, SOFA_P[2] + 0.3]} />
			<G id="hi_Bookshelf" p={[PAR.w / 2 - 0.35, 0, 1.6]} yaw={-PI / 2} />
			<G id="hi_Houseplant_1" p={[PAR.w / 2 - 0.5, 0, -0.4]} s={1.3} />
			<G id="hi_Houseplant_1" p={[-PAR.w / 2 + 0.5, 0, 2.8]} s={1.3} />
			<G id="hi_Fireplace" p={[PAR.w / 2 - 0.4, 0, -2.4]} yaw={-PI / 2} s={1.2} />
			<pointLight position={[PAR.w / 2 - 1.0, 0.5, -2.4]} color="#ff8a3a" intensity={1.6} distance={3} />
			<RbModel id={MODEL.xmasTree} pos={[2.6, 0, -PAR.d / 2 + 0.9]} yaw={0.5} scale={TREE_S(2.4)} />
			<RbModel id={MODEL.presents} pos={[2.4, 0, -PAR.d / 2 + 1.7]} yaw={0.2} scale={GIFTS_S(1.0)} />
			<G id="hi_Light_Ceiling1" p={[SOFA_P[0], PAR.h - 0.5, -0.5]} />
			{[[-3.4, '#7a9ac8'], [-2.4, '#e0a020'], [0.8, '#c86a6a']].map(([x, c]) => (
				<Frame key={x as number} p={[x as number, 2.15, -PAR.d / 2 + 0.12]} col={c as string} />
			))}
			<group position={[-PAR.w / 2 + 0.12, 1.6, -1.0]} rotation={[0, PI / 2, 0]}>
				<OpenWindow p={[0, 0, 0]} w={2.0} h={1.6} night={0} />
				<Curtains p={[0, -0.95, 0]} w={2.0} h={2.2} col="#7a2a2a" t={t} />
			</group>
			<Lights from={[-4.8, 3.0, -PAR.d / 2 + 0.15]} to={[4.8, 3.0, -PAR.d / 2 + 0.15]} n={24} t={t} />
			{/* stockings on the fireplace */}
			{[-0.5, 0, 0.5].map((z, i) => (
				<B key={z} p={[PAR.w / 2 - 0.75, 1.35, -2.4 + z]} s={[0.06, 0.38, 0.2]} m={std(['#c8202a', '#2f7a3f', '#2f5ea8'][i], 0.9)} round={0.03} />
			))}
		</Room>
	);
};

// ---------------------------------------------------------------- the woods + the old ice rink
export const RINK = {c: [0, 0, 0] as V3, a: 11, b: 6.5};
export const rinkLap = (u: number, k = 0.78): V3 => [RINK.c[0] + Math.sin(u * PI * 2) * RINK.a * k, 0.08, RINK.c[2] + Math.cos(u * PI * 2) * RINK.b * k];
export const Rink: React.FC<{t: number; lights: number}> = ({t, lights}) => {
	const {a, b} = RINK;
	const ice = mat('rinkice', () => new THREE.MeshStandardMaterial({color: '#d6ecff', roughness: 0.4, metalness: 0}));
	return (
		<group>
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={snowMat()}>
				<planeGeometry args={[300, 300]} />
			</mesh>
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.05, 0]} scale={[a, b, 1]} receiveShadow material={ice}>
				<circleGeometry args={[1, 64]} />
			</mesh>
			{/* boards round the ice (old, a few missing) */}
			{Array.from({length: 40}, (_, i) => {
				if (i === 9 || i === 10) return null; // the gap Leo looks through
				const u = (i + 0.5) / 40;
				const x = Math.sin(u * PI * 2) * (a + 0.15);
				const z = Math.cos(u * PI * 2) * (b + 0.15);
				const dx = Math.cos(u * PI * 2) * a;
				const dz = -Math.sin(u * PI * 2) * b;
				return <B key={i} p={[x, 0.55, z]} s={[(PI * 2 * Math.hypot(dx, dz)) / 40 + 0.05, 1.1, 0.12]} m={std(i % 7 === 3 ? '#9aa4ae' : '#e8ecf0', 0.6)} r={[0, Math.atan2(dx, dz) - PI / 2, 0]} />;
			})}
			{/* floodlight poles */}
			{[[-a - 1.5, -b - 1.5], [a + 1.5, -b - 1.5], [-a - 1.5, b + 1.5], [a + 1.5, b + 1.5]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<B p={[0, 3.5, 0]} s={[0.2, 7, 0.2]} m={std('#5a5e66', 0.5, 0.6)} />
					<B p={[0, 7.1, 0]} s={[1.0, 0.5, 0.4]} m={std('#2a2c30', 0.5, 0.5)} r={[0, Math.atan2(-x, -z), 0]} />
					{lights > 0 && (
						<>
							<mesh position={[0, 7.1, 0]} material={glow([2.2, 2.1, 1.8])}><sphereGeometry args={[0.32, 10, 8]} /></mesh>
							<spotLight position={[0, 7.0, 0]} target-position={[0, 0, 0]} angle={0.7} penumbra={0.6} intensity={lights * 22} distance={30} decay={1.3} color="#fff4dc" />
						</>
					)}
				</group>
			))}
			<group position={[0, 0, b + 2.6]}>
				{[-2, 2].map((x) => <B key={x} p={[x, 1.2, 0]} s={[0.15, 2.4, 0.15]} m={std('#6a4a2a', 0.8)} />)}
				<Sign p={[0, 2.3, 0.1]} w={4.4} h={0.8} txt="SNOWBROOK ICE RINK" bg="#1e3a7a" font={54} />
				<Sign p={[0.9, 1.65, 0.12]} w={1.6} h={0.42} txt="CLOSED" bg="#c8202a" font={70} />
			</group>
			{/* benches, a pile of old skates */}
			<RbModel id={MODEL.bench} pos={[-a - 1.2, 0, 2]} yaw={PI / 2} />
			<RbModel id={MODEL.bench} pos={[a + 1.2, 0, -2]} yaw={-PI / 2} />
			{/* the woods all round */}
			{Array.from({length: 46}, (_, i) => {
				const ang = (i / 46) * PI * 2;
				const r = 20 + ((i * 53) % 13);
				return <RbModel key={`w${i}`} id={MODEL.pine} pos={[Math.sin(ang) * r * 1.2, 0, Math.cos(ang) * r]} yaw={i} scale={ST * (0.42 + (i % 4) * 0.1)} />;
			})}
			{/* the footpath through the woods towards town (+z) */}
			{Array.from({length: 30}, (_, i) => (
				<RbModel key={`pp${i}`} id={MODEL.pine} pos={[(i % 2 ? 1 : -1) * (4 + (i % 3)), 0, b + 6 + Math.floor(i / 2) * 3.2]} yaw={i * 2} scale={ST * (0.4 + (i % 3) * 0.1)} />
			))}
			<SnowFall t={t} c={[0, 0, 4]} r={18} n={400} />
		</group>
	);
};

// ---------------------------------------------------------------- the town (two streets of houses)
export {HouseRows};

// ================================================================ Kai Cenat episode additions
const PURPLE = '#7a2ad0';
/** the purple present (world): box + ribbon + bow; open 0..1 lifts the lid and lets purple light out */
export const Present: React.FC<{p: V3; yaw?: number; s?: number; open?: number; glowing?: boolean}> = ({p, yaw = 0, s = 1, open = 0, glowing}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<B p={[0, 0.25, 0]} s={[0.6, 0.5, 0.6]} m={std(PURPLE, 0.55)} round={0.02} />
		<B p={[0, 0.25, 0]} s={[0.62, 0.5, 0.1]} m={std('#c9a0ff', 0.4)} round={0.01} />
		<B p={[0, 0.25, 0]} s={[0.1, 0.5, 0.62]} m={std('#c9a0ff', 0.4)} round={0.01} />
		<group position={[0, 0.5, -0.3]} rotation={[-open * 1.9, 0, 0]}>
			<group position={[0, 0.04, 0.3]}>
				<B p={[0, 0, 0]} s={[0.66, 0.08, 0.66]} m={std(PURPLE, 0.55)} round={0.02} />
				<B p={[0, 0.001, 0]} s={[0.67, 0.085, 0.1]} m={std('#c9a0ff', 0.4)} round={0.01} />
				<B p={[0, 0.001, 0]} s={[0.1, 0.085, 0.67]} m={std('#c9a0ff', 0.4)} round={0.01} />
				{[-1, 1].map((k) => (
					<mesh key={k} position={[k * 0.09, 0.1, 0]} rotation={[0, 0, k * 0.7]} scale={[1, 0.6, 0.5]} material={std('#c9a0ff', 0.4)}>
						<torusGeometry args={[0.08, 0.03, 8, 16]} />
					</mesh>
				))}
				<Card p={[0.18, 0.05, 0.2]} yaw={0.4} s={0.32} />
			</group>
		</group>
		{(open > 0.02 || glowing) && (
			<>
				<mesh position={[0, 0.46, 0]} rotation={[-PI / 2, 0, 0]} material={glow([1.3, 0.5, 2.4])}>
					<planeGeometry args={[0.56, 0.56]} />
				</mesh>
				<pointLight position={[0, 1.0, 0]} color="#a040ff" intensity={4 * Math.max(open, 0.3)} distance={7} decay={1.2} />
			</>
		)}
	</group>
);
/** big headphones round Kai Cenat's neck (upper-torso studs, chest front = -z) */
export const NeckPhones: React.FC = () => (
	<group position={[0, 1.15, 0]}>
		<mesh rotation={[PI / 2 + 0.25, 0, 0]} material={std('#18161e', 0.4, 0.3)}>
			<torusGeometry args={[0.62, 0.07, 8, 28]} />
		</mesh>
		{[-1, 1].map((k) => (
			<group key={k} position={[k * 0.62, -0.1, -0.12]} rotation={[0, 0, k * 0.3]}>
				<mesh rotation={[0, 0, PI / 2]} material={std('#18161e', 0.4, 0.3)}>
					<cylinderGeometry args={[0.28, 0.28, 0.2, 18]} />
				</mesh>
				<mesh position={[k * 0.105, 0, 0]} rotation={[0, k * PI / 2, 0]} material={glow([1.2, 0.35, 2.4])}>
					<circleGeometry args={[0.18, 18]} />
				</mesh>
			</group>
		))}
	</group>
);
/** gaming headset with the wire cut clean (Maya's desk) */
export const CutHeadset: React.FC<{p: V3; yaw?: number}> = ({p, yaw = 0}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<mesh rotation={[0, 0, 0]} position={[0, 0.12, 0]} material={std('#e8e4f0', 0.5)}>
			<torusGeometry args={[0.13, 0.02, 8, 20, PI]} />
		</mesh>
		{[-1, 1].map((k) => (
			<mesh key={k} position={[k * 0.13, 0.04, 0]} rotation={[0, 0, PI / 2]} material={std('#b060ff', 0.5)}>
				<cylinderGeometry args={[0.07, 0.07, 0.06, 14]} />
			</mesh>
		))}
		<mesh position={[0.2, 0.012, 0.08]} rotation={[PI / 2, 0, 0.6]} material={std('#1a1a1a', 0.6)}>
			<cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
		</mesh>
		<mesh position={[0.36, 0.012, 0.2]} rotation={[PI / 2, 0, 0.9]} material={std('#1a1a1a', 0.6)}>
			<cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
		</mesh>
		<mesh position={[0.29, 0.012, 0.15]} material={std('#d9a050', 0.3, 0.8)}>
			<sphereGeometry args={[0.012, 6, 4]} />
		</mesh>
	</group>
);
/** the tiny purple camera light up in the corner of a room */
export const CamLight: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		<B p={[0, 0, 0]} s={[0.12, 0.1, 0.14]} m={std('#141418', 0.4)} round={0.02} />
		<mesh position={[0, 0, 0.075]} material={glow(Math.sin(t * 5) > -0.2 ? [1.6, 0.4, 3.2] : [0.3, 0.1, 0.5])}>
			<circleGeometry args={[0.03, 12]} />
		</mesh>
		<pointLight position={[0, 0, 0.2]} color="#a040ff" intensity={0.8} distance={2.5} />
	</group>
);
// the live screen (laptop + the big screen): Leo's room live, chat full of hearts
const liveTex = (big: boolean, zero = false) =>
	ctex(`live${big}${zero}`, 640, 360, (c, W, H) => {
		c.fillStyle = '#1a1030';
		c.fillRect(0, 0, W, H);
		// the stream: purple room, the tall figure
		c.fillStyle = '#3a1a6a';
		c.fillRect(10, 40, 420, 310);
		c.fillStyle = '#0c0814';
		c.fillRect(200, 80, 34, 250);
		c.fillRect(188, 70, 58, 50);
		c.fillStyle = '#d070ff';
		c.fillRect(200, 88, 10, 8);
		c.fillRect(224, 88, 10, 8);
		c.fillStyle = '#f4f0e8';
		c.fillRect(196, 104, 42, 8);
		c.fillStyle = '#e0202a';
		c.fillRect(14, 46, 70, 26);
		c.fillStyle = '#fff';
		c.font = 'bold 20px Montserrat, sans-serif';
		c.fillText('LIVE', 24, 66);
		c.fillText(zero ? '0 watching' : '10,482 watching', 96, 66);
		// chat
		c.fillStyle = '#22183a';
		c.fillRect(440, 40, 190, 310);
		const msgs = zero ? [] : ['W KAI', 'W CHAT', 'LETS GOOO', 'we see u', '<3 <3 <3', 'W STREAM', 'from Mum', 'W W W'];
		c.font = 'bold 18px Montserrat, sans-serif';
		msgs.forEach((m, i) => {
			c.fillStyle = ['#ffd24a', '#6ae0ff', '#ff6aa0', '#9aff6a'][i % 4];
			c.fillText(m, 452, 72 + i * 34);
		});
		c.fillStyle = '#ff3a6a';
		for (let i = 0; i < (zero ? 0 : 14); i++) {
			const x = 330 + ((i * 47) % 100), y = 330 - ((i * 61) % 240);
			c.beginPath();
			c.arc(x, y, 7, 0, PI * 2);
			c.arc(x + 10, y, 7, 0, PI * 2);
			c.fill();
			c.beginPath();
			c.moveTo(x - 7, y + 3);
			c.lineTo(x + 5, y + 16);
			c.lineTo(x + 17, y + 3);
			c.fill();
		}
		c.fillStyle = '#fff';
		c.font = `bold ${big ? 22 : 20}px Montserrat, sans-serif`;
		c.fillText(zero ? 'KaiCenat - live' : "Leo's stream", 14, 28);
	});
const countTex = () =>
	ctex('count', 640, 360, (c, W, H) => {
		c.fillStyle = '#0c1a3a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#ffd24a';
		c.textAlign = 'center';
		c.font = 'bold 44px Montserrat, sans-serif';
		c.fillText('CHRISTMAS EVE', W / 2, 90);
		c.fillStyle = '#ffffff';
		c.font = 'bold 120px Montserrat, sans-serif';
		c.fillText('23:59', W / 2, 230);
		c.fillStyle = '#7ad0ff';
		c.font = 'bold 34px Montserrat, sans-serif';
		c.fillText('MIDNIGHT COUNTDOWN', W / 2, 310);
	});
export const Laptop: React.FC<{p: V3; yaw?: number; live?: boolean; open?: number; zero?: boolean}> = ({p, yaw = 0, live, open = 1, zero}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.015, 0]} s={[0.56, 0.03, 0.38]} m={std('#2a2c32', 0.4, 0.4)} round={0.01} />
		<group position={[0, 0.03, -0.18]} rotation={[-open * 1.75 + PI / 2, 0, 0]}>
			<B p={[0, 0.19, 0]} s={[0.56, 0.38, 0.02]} m={std('#2a2c32', 0.4, 0.4)} round={0.008} />
			<mesh position={[0, 0.19, 0.012]} material={live ? mat(`livesm${zero}`, () => new THREE.MeshBasicMaterial({map: liveTex(false, zero), toneMapped: false})) : glow([0.2, 0.25, 0.4])}>
				<planeGeometry args={[0.52, 0.32]} />
			</mesh>
		</group>
		{live && <pointLight position={[0, 0.3, 0.3]} color="#c080ff" intensity={1.2} distance={2.5} />}
	</group>
);
/** a big screen on a frame (town square), mode count | live */
export const BigScreen: React.FC<{p: V3; yaw?: number; mode: 'count' | 'live'; w?: number}> = ({p, yaw = 0, mode, w = 9}) => {
	const h = (w * 9) / 16;
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			{[-1, 1].map((k) => <B key={k} p={[k * (w / 2 - 0.3), (h + 3) / 2, -0.2]} s={[0.35, h + 3, 0.35]} m={std('#3a3e48', 0.5, 0.6)} />)}
			<B p={[0, 3 + h / 2, -0.12]} s={[w + 0.4, h + 0.4, 0.2]} m={std('#141518', 0.4, 0.3)} />
			<mesh position={[0, 3 + h / 2, 0.0]} material={mode === 'live' ? mat('livebm', () => new THREE.MeshBasicMaterial({map: liveTex(true), toneMapped: false})) : mat('countm', () => new THREE.MeshBasicMaterial({map: countTex(), toneMapped: false}))}>
				<planeGeometry args={[w, h]} />
			</mesh>
			<pointLight position={[0, 3 + h / 2, 3]} color={mode === 'live' ? '#b070ff' : '#7ab0ff'} intensity={6} distance={22} decay={1.2} />
		</group>
	);
};
// the old newspaper: "BOY VANISHES ON CHRISTMAS EVE"
const paperTex = () =>
	ctex('paper', 512, 680, (c, W, H) => {
		c.fillStyle = '#ece4cc';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#1e1a14';
		c.textAlign = 'center';
		c.font = 'bold 46px Georgia, serif';
		c.fillText('THE TOWN TIMES', W / 2, 60);
		c.fillRect(20, 76, W - 40, 4);
		c.font = '22px Georgia, serif';
		c.fillText('December 26, 2005', W / 2, 108);
		c.font = 'bold 44px Georgia, serif';
		c.fillText('BOY VANISHES ON', W / 2, 168);
		c.fillText('CHRISTMAS EVE', W / 2, 218);
		// the photo: a boy with big headphones at his computer
		c.fillStyle = '#5a5248';
		c.fillRect(70, 240, W - 140, 250);
		c.fillStyle = '#2a2420';
		c.fillRect(200, 330, 112, 160);
		c.fillStyle = '#7a5a44';
		c.fillRect(214, 272, 84, 78);
		c.fillStyle = '#141210';
		c.fillRect(200, 286, 18, 44);
		c.fillRect(294, 286, 18, 44);
		c.fillRect(206, 262, 100, 14);
		c.fillStyle = '#9a9488';
		c.fillRect(90, 400, 90, 70);
		c.fillStyle = '#1e1a14';
		c.font = 'bold 26px Georgia, serif';
		c.fillText('Kai Cenat, 13, streamed every night.', W / 2, 530);
		c.font = '22px Georgia, serif';
		c.fillText('"If nobody watches me, I\'ll go', W / 2, 572);
		c.fillText('get my own viewers."', W / 2, 602);
		for (let i = 0; i < 4; i++) c.fillRect(40, 625 + i * 12, W - 80, 4);
	});
export const Newspaper: React.FC<{p: V3; yaw?: number; s?: number; tilt?: number}> = ({p, yaw = 0, s = 1, tilt = -PI / 2}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<mesh rotation={[tilt, 0, 0]} material={mat('paperm', () => new THREE.MeshStandardMaterial({map: paperTex(), roughness: 0.9}))}>
			<planeGeometry args={[0.6, 0.8]} />
		</mesh>
	</group>
);

// ---------------------------------------------------------------- the library (tall shelves, tables, the newspaper desk)
export const LIB = {w: 16, d: 12, h: 4.2};
export const NEWS_DESK: V3 = [2.0, 0, -1.0];
export const Library: React.FC<{t: number}> = ({t}) => {
	const wall = tm('libw', wallpaper('libw', '#d8c8a8', '#cdbb98', [8, 2]));
	const floor = tm('libf', ctex('libfl', 128, 128, (c, W, H) => {
		c.fillStyle = '#7a3a2a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(30,10,5,0.25)';
		for (let y = 0; y < H; y += 32) c.fillRect(0, y, W, 3);
	}, [10, 10]), 0.8);
	return (
		<Room w={LIB.w} d={LIB.d} h={LIB.h} wall={wall} floor={floor} closed>
			{/* rows of tall shelves on the back half */}
			{[-6, -3, 3, 6].map((x) =>
				[-4.2, -2.4].map((z) => <G key={`${x}${z}`} id="hi_Bookshelf" p={[x, 0, z]} s={1.5} />),
			)}
			{Array.from({length: 7}, (_, i) => <G key={`sw${i}`} id="hi_Bookshelf" p={[-LIB.w / 2 + 0.35, 0, -4.5 + i * 1.5]} yaw={PI / 2} s={1.4} />)}
			{Array.from({length: 7}, (_, i) => <G key={`se${i}`} id="hi_Bookshelf" p={[LIB.w / 2 - 0.35, 0, -4.5 + i * 1.5]} yaw={-PI / 2} s={1.4} />)}
			{/* reading tables with green lamps */}
			{[[-3.5, 1.5], [-3.5, 3.8], [NEWS_DESK[0], NEWS_DESK[2]], [4.5, 2.6]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<B p={[0, 0.76, 0]} s={[2.2, 0.08, 1.1]} m={std('#6a4022', 0.55)} />
					{[[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].map(([a, b]) => <B key={`${a}${b}`} p={[a, 0.38, b]} s={[0.07, 0.76, 0.07]} m={std('#4a2a16', 0.6)} />)}
					<mesh position={[0.7, 0.98, -0.25]} material={std('#2f7a3f', 0.4, 0.3)}><cylinderGeometry args={[0.05, 0.18, 0.14, 12, 1, true]} /></mesh>
					<mesh position={[0.7, 0.86, -0.25]} material={std('#c9a040', 0.3, 0.7)}><cylinderGeometry args={[0.02, 0.06, 0.2, 8]} /></mesh>
					<pointLight position={[0.7, 0.92, -0.25]} color="#ffe0a0" intensity={0.9} distance={2.6} />
					<G id="hi_Chair_1" p={[-0.5, 0, 0.9]} yaw={PI} />
					<G id="hi_Chair_1" p={[0.5, 0, -0.9]} />
					{i !== 2 && [0, 1, 2].map((k) => <B key={k} p={[-0.6 + k * 0.18, 0.84, 0.1]} s={[0.14, 0.06 + k * 0.01, 0.2]} m={std(['#c8202a', '#2f5ea8', '#e0a020'][k], 0.8)} />)}
				</group>
			))}
			{/* the newspaper box and old papers on the news desk */}
			<Newspaper p={[NEWS_DESK[0] - 0.4, 0.81, NEWS_DESK[2] + 0.05]} yaw={0.1} />
			{[0, 1, 2].map((k) => <B key={k} p={[NEWS_DESK[0] + 0.5, 0.82 + k * 0.012, NEWS_DESK[2] + 0.1]} s={[0.6, 0.012, 0.8]} m={std('#ddd4bc', 0.9)} r={[0, k * 0.2, 0]} />)}
			<Sign p={[0, 3.2, -LIB.d / 2 + 0.13]} w={4.2} h={0.7} txt="TOWN LIBRARY" bg="#2f5a3a" fg="#f2e8c8" font={70} />
			<Sign p={[5.6, 2.7, -LIB.d / 2 + 0.13]} w={2.0} h={0.5} txt="OLD NEWSPAPERS" bg="#5a3a22" fg="#f2e8c8" font={48} />
			<RbModel id={MODEL.xmasTree} pos={[-6.2, 0, 4.6]} yaw={0.4} scale={TREE_S(2.6)} />
			<G id="hi_Houseplant_1" p={[6.8, 0, 5.2]} s={1.4} />
			<Lights from={[-7.8, 3.9, -LIB.d / 2 + 0.15]} to={[7.8, 3.9, -LIB.d / 2 + 0.15]} n={30} t={t} />
			{[-4, 0, 4].map((x) => <G key={x} id="hi_Light_Ceiling1" p={[x, LIB.h - 0.5, 0.5]} />)}
		</Room>
	);
};

// ---------------------------------------------------------------- the town square (big screen, giant tree, stalls, houses round it)
export const SQ_SCREEN: V3 = [0, 0, -14];
export const TownSquare: React.FC<{t: number; night: number; mode: 'count' | 'live'}> = ({t, night, mode}) => (
	<group>
		<mesh rotation={[-PI / 2, 0, 0]} receiveShadow material={snowMat()}>
			<planeGeometry args={[400, 400]} />
		</mesh>
		<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow material={std('#b8bcc6', 0.9)}>
			<circleGeometry args={[18, 48]} />
		</mesh>
		<BigScreen p={SQ_SCREEN} mode={mode} w={10} />
		<RbModel id={MODEL.xmasTree} pos={[-11, 0, -9]} yaw={0.3} scale={TREE_S(9)} />
		<pointLight position={[-11, 5, -7]} color="#ffd08a" intensity={night ? 5 : 1} distance={16} />
		{/* market stalls */}
		{[[-14, 2, '#c8202a'], [14, 0, '#2f7a3f'], [13, 7, '#2f5ea8'], [-13, 8, '#e0a020']].map(([x, z, c], i) => (
			<group key={i} position={[x as number, 0, z as number]} rotation={[0, (x as number) > 0 ? -PI / 2 : PI / 2, 0]}>
				<B p={[0, 0.5, 0]} s={[3, 1, 1.2]} m={std('#8a5a34', 0.7)} />
				{[-1.4, 1.4].map((k) => <B key={k} p={[k, 1.4, -0.5]} s={[0.12, 2.8, 0.12]} m={std('#6a4022', 0.7)} />)}
				<B p={[0, 2.85, -0.1]} s={[3.3, 0.12, 1.8]} m={std(c as string, 0.7)} r={[0.2, 0, 0]} />
				<Lights from={[-1.5, 2.6, 0.6]} to={[1.5, 2.6, 0.6]} n={8} t={t} />
			</group>
		))}
		{/* lamp posts round the square */}
		{Array.from({length: 10}, (_, i) => {
			const a = (i / 10) * PI * 2;
			return <RbModel key={i} id={MODEL.lamp} pos={[Math.sin(a) * 17, 0, Math.cos(a) * 17]} />;
		})}
		<HouseRows t={t} night={night} z0={-40} z1={40} x={[-30, 30]} />
		<HouseRows t={t} night={night} z0={-60} z1={-30} x={[-12, 12]} />
		<SnowFall t={t} c={[0, 0, 4]} r={18} n={300} />
	</group>
);

// ---------------------------------------------------------------- Kai Cenat's purple stream room (inside the box)
export const STR = {w: 10, d: 8, h: 3.6};
export const BEANS: V3[] = [[-2.6, 0, 0.6], [-1.0, 0, 1.4], [0.8, 0, 1.6], [2.5, 0, 0.9], [-1.8, 0, 2.9], [1.8, 0, 3.0]];
export const StreamRoom: React.FC<{t: number}> = ({t}) => {
	const wall = std('#24123e', 0.9);
	const floor = std('#1a0e2a', 0.85);
	return (
		<Room w={STR.w} d={STR.d} h={STR.h} wall={wall} floor={floor} closed>
			{/* the giant screen: the stream on loop */}
			<group position={[0, 1.9, -STR.d / 2 + 0.15]}>
				<B p={[0, 0, -0.03]} s={[5.4, 3.1, 0.08]} m={std('#0a0a0e', 0.3)} />
				<mesh material={mat('livesm2', () => new THREE.MeshBasicMaterial({map: liveTex(false), toneMapped: false}))}>
					<planeGeometry args={[5.2, 2.92]} />
				</mesh>
				<pointLight position={[0, 0, 2]} color="#b070ff" intensity={5} distance={10} />
			</group>
			{/* LED strips */}
			{[[0, STR.h - 0.08, -STR.d / 2 + 0.12, STR.w, 0], [-STR.w / 2 + 0.12, STR.h - 0.08, 0, STR.d, PI / 2], [STR.w / 2 - 0.12, STR.h - 0.08, 0, STR.d, PI / 2]].map(([x, y, z, l, r], i) => (
				<mesh key={i} position={[x, y, z]} rotation={[0, r, 0]} material={glow([1.4, 0.3, 2.6])}>
					<boxGeometry args={[l, 0.05, 0.05]} />
				</mesh>
			))}
			{/* gaming chair + desk with the mic */}
			<group position={[3.6, 0, -2.6]} rotation={[0, -0.6, 0]}>
				<B p={[0, 0.75, 0]} s={[1.6, 0.06, 0.8]} m={std('#141418', 0.4)} />
				<B p={[0, 0.375, 0]} s={[1.5, 0.75, 0.7]} m={std('#0c0c10', 0.5)} />
				<mesh position={[0.4, 1.0, 0]} material={std('#2a2a30', 0.3, 0.6)}><cylinderGeometry args={[0.06, 0.06, 0.4, 10]} /></mesh>
				<B p={[0, 0.5, 0.8]} s={[0.6, 0.12, 0.6]} m={std(PURPLE, 0.5)} round={0.05} />
				<B p={[0, 1.05, 1.08]} s={[0.6, 1.0, 0.12]} m={std(PURPLE, 0.5)} round={0.05} />
			</group>
			{/* beanbags */}
			{BEANS.map((b, i) => (
				<mesh key={i} position={[b[0], 0.26, b[2]]} scale={[0.7, 0.42, 0.7]} material={std(['#5a2a9a', '#3a6ad0', '#c03a8a'][i % 3], 0.95)}>
					<sphereGeometry args={[1, 16, 12]} />
				</mesh>
			))}
			<Sign p={[-3.4, 2.6, -STR.d / 2 + 0.14]} w={1.4} h={0.6} txt="KAI" bg="#3a1a6a" fg="#e0a0ff" font={80} glowing />
			<Sign p={[3.4, 2.6, -STR.d / 2 + 0.14]} w={1.4} h={0.6} txt="LIVE" bg="#a01a2a" fg="#ffffff" font={80} glowing />
			{/* snacks + cans on the floor */}
			{Array.from({length: 10}, (_, i) => (
				<mesh key={i} position={[-3 + ((i * 37) % 60) / 10, 0.06, 1 + ((i * 23) % 25) / 10]} material={std(['#c8202a', '#2f7a3f', '#e0a020'][i % 3], 0.4, 0.5)}>
					<cylinderGeometry args={[0.04, 0.04, 0.12, 8]} />
				</mesh>
			))}
			<ambientLight intensity={0.4} color="#6a3aaa" />
		</Room>
	);
};
