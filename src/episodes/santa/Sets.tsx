/**
 * Santa Short sets: the class Christmas party room, the toy shop, Leo's Christmas living room (big fireplace, real tree,
 * stairs) and small props (Santa hat, red paper, presents, mirror, Ronaldo poster/shirt, football, gold chain, robot).
 * Leo's street and kitchen come from the winter village (numbers/Winter).
 */
import React from 'react';
import * as THREE from 'three';
import {MODEL, RbModel} from '../../engine/roblox/Models';
import {STUD, V3} from '../../engine/roblox/Rbx';
import {B, Banner, ctex, glow, mat, std} from '../town1/Sets';
import {Frame, Lights, NightWindow, plankTex, Room, tm, wallpaper} from '../numbers/Winter';

const PI = Math.PI;

// ---------------------------------------------------------------- small props
/** a Santa hat on a head (head-local studs: head centre at origin, face towards -z) */
export const TREE_S = (h: number) => (0.3 * h) / 12.61;
export const GIFTS_S = (w: number) => (0.3 * w) / 4.35;
export const SantaHat: React.FC<{s?: number}> = ({s = 1}) => (
	<group position={[0, 0.62 * s, 0.05]} rotation={[0.25, 0, -0.18]} scale={s}>
		<mesh position={[0, 0, 0]} material={std('#f6f4ef', 0.95)}>
			<torusGeometry args={[0.62, 0.17, 10, 24]} />
		</mesh>
		<mesh position={[0, 0, 0]} rotation={[PI / 2, 0, 0]} material={std('#f6f4ef', 0.95)}>
			<cylinderGeometry args={[0.66, 0.66, 0.05, 20]} />
		</mesh>
		<mesh position={[0.2, 0.75, 0.15]} rotation={[0.35, 0, -0.45]} material={std('#c8202a', 0.7)}>
			<coneGeometry args={[0.62, 1.6, 18]} />
		</mesh>
		<mesh position={[0.62, 1.35, 0.45]} material={std('#f6f4ef', 0.95)}>
			<sphereGeometry args={[0.2, 12, 10]} />
		</mesh>
	</group>
);
const paperTex = (red: boolean, txt: string) =>
	ctex(`paper${red}${txt}`, 256, 192, (c, W, H) => {
		c.fillStyle = '#fbf8ef';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = 'rgba(0,0,0,0.08)';
		c.beginPath();
		c.moveTo(0, H / 2);
		c.lineTo(W, H / 2);
		c.stroke();
		c.fillStyle = red ? '#c4121c' : '#5a5a60';
		c.font = `bold ${txt.length > 8 ? 34 : 44}px "Comic Sans MS", sans-serif`;
		c.textAlign = 'center';
		c.fillText(txt, W / 2, H / 2 + 14);
	});
/** a folded name paper held up in the hand (hand-local studs), Roblox-size so it reads on a phone */
export const NamePaper: React.FC<{red?: boolean; txt: string}> = ({red, txt}) => (
	<group>
		<mesh material={mat(`pm${red}${txt}`, () => new THREE.MeshStandardMaterial({map: paperTex(!!red, txt), side: THREE.DoubleSide, roughness: 0.9}))}>
			<planeGeometry args={[1.3, 0.95]} />
		</mesh>
	</group>
);
/** the class hat full of names (held by Mrs Holly) */
export const NameHat: React.FC = () => (
	<group position={[0, -0.8, -0.9]} scale={1 / STUD}>
		<mesh position={[0, 0.1, 0]} material={std('#c8202a', 0.7)}>
			<cylinderGeometry args={[0.2, 0.16, 0.2, 18, 1, true]} />
		</mesh>
		<mesh position={[0, 0.2, 0]} rotation={[PI / 2, 0, 0]} material={std('#f6f4ef', 0.95)}>
			<torusGeometry args={[0.2, 0.04, 8, 20]} />
		</mesh>
		{[[-0.06, 0.03], [0.05, -0.04], [0.0, 0.07], [0.08, 0.05]].map(([x, z], i) => (
			<B key={i} p={[x, 0.19, z]} s={[0.07, 0.05, 0.005]} r={[0.3, i, 0.2]} m={std('#fbf8ef', 0.9)} />
		))}
	</group>
);
const posterTex = (sig: string) =>
	ctex(`poster${sig}`, 256, 360, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#d8202a');
		g.addColorStop(1, '#7a0d14');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#ffffff';
		c.font = 'bold 170px Montserrat, sans-serif';
		c.textAlign = 'center';
		c.fillText('7', W / 2, 200);
		c.font = 'bold 34px Montserrat, sans-serif';
		c.fillText('RONALDO', W / 2, 250);
		c.fillStyle = '#111';
		c.font = 'italic 44px "Brush Script MT", "Comic Sans MS", cursive';
		c.save();
		c.translate(W / 2, 315);
		c.rotate(-0.12);
		c.fillText(sig, 0, 0);
		c.restore();
	});
/** the Ronaldo poster (signed by Messi) held up in both hands */
export const Poster: React.FC = () => (
	<group position={[1.0, -0.2, -1.3]} rotation={[0, 0, 0]}>
		<mesh material={mat('postm', () => new THREE.MeshStandardMaterial({map: posterTex('Messi'), side: THREE.DoubleSide, roughness: 0.7}))}>
			<planeGeometry args={[2.4, 3.4]} />
		</mesh>
	</group>
);
const shirtTex = () =>
	ctex('shirt7', 256, 256, (c, W, H) => {
		c.fillStyle = '#fafafa';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#c8202a';
		c.font = 'bold 140px Montserrat, sans-serif';
		c.textAlign = 'center';
		c.fillText('7', W / 2, 160);
		c.fillStyle = '#111';
		c.font = 'italic 36px "Comic Sans MS", cursive';
		c.save();
		c.translate(W / 2, 215);
		c.rotate(-0.1);
		c.fillText('IShowSpeed', 0, 0);
		c.restore();
	});
/** the signed Ronaldo shirt held up (hand-local studs) */
export const Shirt: React.FC = () => (
	<group position={[1.1, 0.2, -1.2]} rotation={[0, PI, 0]}>
		<mesh material={mat('shirtm', () => new THREE.MeshStandardMaterial({map: shirtTex(), side: THREE.DoubleSide, roughness: 0.9}))}>
			<planeGeometry args={[2.8, 2.6]} />
		</mesh>
		{[-1, 1].map((s) => (
			<B key={s} p={[s * 1.75, 0.8, 0]} s={[0.8, 0.9, 0.04]} r={[0, 0, s * -0.6]} m={std('#fafafa', 0.9)} />
		))}
	</group>
);
/** Leo's present: a red box with a gold ribbon (world metres) */
export const Present: React.FC<{p: V3; s?: number; open?: number; yaw?: number; c?: string; r?: string}> = ({p, s = 0.5, open = 0, yaw = 0, c = '#c8202a', r = '#f2c040'}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, s / 2, 0]} s={[s, s * (1 - open * 0.0), s]} m={std(c, 0.5)} />
		{open < 0.5 && (
			<>
				<B p={[0, s / 2, 0]} s={[s + 0.01, s + 0.01, s * 0.16]} m={std(r, 0.3, 0.3)} />
				<B p={[0, s / 2, 0]} s={[s * 0.16, s + 0.01, s + 0.01]} m={std(r, 0.3, 0.3)} />
				<mesh position={[0, s + 0.06, 0]} rotation={[0, 0.6, 0]} material={std(r, 0.3, 0.3)}>
					<torusGeometry args={[s * 0.16, s * 0.05, 6, 14]} />
				</mesh>
			</>
		)}
	</group>
);
/** the present held in the monster's claws (hand-local studs) */
export const HeldPresent: React.FC<{k?: number}> = ({k = 1}) => (
	<group position={[0, -0.6, -0.9]} scale={1 / STUD / k}>
		<Present p={[0, -0.25, 0]} s={0.5} />
	</group>
);
/** the mirror Leo gave him (hand-local studs), mirror side towards the holder's face */
export const HeldMirror: React.FC<{k?: number}> = ({k = 1}) => (
	<group position={[0, 0.4, -1.0]} rotation={[0.3, 0, 0]} scale={1 / STUD / k}>
		<B p={[0, 0, 0]} s={[0.55, 0.75, 0.05]} m={std('#c9a24a', 0.3, 0.7)} round={0.03} />
		<mesh position={[0, 0, 0.03]} material={std('#dfe9f2', 0.05, 0.9)}>
			<planeGeometry args={[0.46, 0.66]} />
		</mesh>
		<mesh position={[0.1, 0.12, 0.032]} rotation={[0, 0, 0.6]} material={glow([1.6, 1.7, 1.8])}>
			<planeGeometry args={[0.05, 0.4]} />
		</mesh>
		<mesh position={[0, 0, -0.03]} rotation={[0, PI, 0]} material={std('#dfe9f2', 0.05, 0.9)}>
			<planeGeometry args={[0.46, 0.66]} />
		</mesh>
		<mesh position={[-0.1, 0.12, -0.032]} rotation={[0, PI, -0.6]} material={glow([1.6, 1.7, 1.8])}>
			<planeGeometry args={[0.05, 0.4]} />
		</mesh>
	</group>
);
export const Football: React.FC = () => (
	<group position={[0, -0.4, -0.9]} scale={1 / STUD}>
		<mesh material={std('#f4f4f0', 0.5)}>
			<sphereGeometry args={[0.16, 16, 12]} />
		</mesh>
		{[[0, 0.16, 0], [0.13, 0.05, 0.08], [-0.12, -0.02, 0.1], [0, -0.06, 0.15]].map((q, i) => (
			<mesh key={i} position={q as V3} material={std('#1a1a1e', 0.5)}>
				<sphereGeometry args={[0.05, 6, 4]} />
			</mesh>
		))}
	</group>
);
export const GoldChain: React.FC = () => (
	<group position={[0, -1.0, -0.7]} scale={1 / STUD}>
		<mesh rotation={[0.4, 0, 0]} material={std('#e8c040', 0.25, 0.9)}>
			<torusGeometry args={[0.2, 0.025, 8, 28]} />
		</mesh>
	</group>
);
export const Robot: React.FC<{p: V3; yaw?: number; s?: number}> = ({p, yaw = 0, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<B p={[0, 0.2, 0]} s={[0.26, 0.3, 0.18]} m={std('#c8202a', 0.4, 0.3)} />
		<B p={[0, 0.43, 0]} s={[0.2, 0.16, 0.16]} m={std('#d9dde2', 0.3, 0.6)} />
		<mesh position={[0, 0.44, 0.085]} material={glow([0.4, 1.6, 2.2])}>
			<planeGeometry args={[0.14, 0.04]} />
		</mesh>
		<B p={[0, 0.24, 0.095]} s={[0.12, 0.05, 0.01]} m={std('#ffffff', 0.5)} />
		{[-1, 1].map((k) => (
			<B key={k} p={[k * 0.17, 0.25, 0]} s={[0.06, 0.2, 0.06]} r={[0, 0, k * 0.5]} m={std('#d9dde2', 0.3, 0.6)} />
		))}
		{[-1, 1].map((k) => (
			<B key={`l${k}`} p={[k * 0.07, 0.03, 0]} s={[0.08, 0.06, 0.12]} m={std('#333', 0.5)} />
		))}
	</group>
);

// ---------------------------------------------------------------- the classroom (Christmas party)
const boardTex = (days: number) =>
	ctex(`sboard${days}`, 512, 192, (c, W) => {
		c.clearRect(0, 0, W, 192);
		c.fillStyle = 'rgba(245,245,235,0.95)';
		c.font = 'bold 54px "Comic Sans MS", sans-serif';
		c.textAlign = 'center';
		c.fillText(days > 0 ? 'SECRET SANTA TODAY!' : 'HAPPY NEW YEAR!', W / 2, 66);
		c.font = '42px "Comic Sans MS", sans-serif';
		c.fillText(days > 0 ? `Days until Christmas: ${days}` : 'Secret Santa again :)', W / 2, 140);
	});
const tagTex = (name: string) =>
	ctex(`tag${name}`, 256, 64, (c, W, H) => {
		c.fillStyle = '#fbf8ef';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#2a2a30';
		c.font = 'bold 40px "Comic Sans MS", sans-serif';
		c.textAlign = 'center';
		c.fillText(name, W / 2, 46);
	});
/** the class party room: 14 x 12 m. Board on the LEFT wall (x = -6.9, facing +x); desks in the right half facing it */
export const CLS = {w: 14, d: 12, h: 3.9};
export const DESKS: [string, number, number][] = [['MIA', 1.4, -3.0], ['LEO', 1.4, -0.6], ['OLIVER', 1.4, 1.8], ['TESS', 3.6, -3.0], ['BEN', 3.6, -0.6], ['THEO', 3.6, 1.8]];
export const ClassXmas: React.FC<{t: number; days: number}> = ({t, days}) => {
	const wall = std('#d9e4d2', 0.9);
	const floor = tm('scfloor', ctex('sctile', 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
			c.fillStyle = (x + y) % 2 ? '#d8d4c8' : '#c4bfb0';
			c.fillRect((x * W) / 2, (y * H) / 2, W / 2, H / 2);
		}
	}, [22, 22]), 0.5);
	const X0 = -CLS.w / 2;
	return (
		<Room w={CLS.w} d={CLS.d} h={CLS.h} wall={wall} floor={floor} closed>
			{/* board on the left wall */}
			<group position={[X0 + 0.14, 0, -0.6]} rotation={[0, PI / 2, 0]}>
				<B p={[0, 1.95, 0]} s={[4.6, 1.7, 0.08]} m={std('#2f4a3a', 0.9)} />
				<B p={[0, 1.07, 0.08]} s={[4.7, 0.08, 0.16]} m={std('#8a6a4a', 0.7)} />
				<mesh position={[0, 2.0, 0.05]} material={mat(`sbm${days}`, () => new THREE.MeshBasicMaterial({map: boardTex(days), transparent: true}))}>
					<planeGeometry args={[4.4, 1.62]} />
				</mesh>
				<Banner p={[0, 3.2, 0.02]} text="CLASS 4C CHRISTMAS PARTY" w={4.6} />
				<Lights from={[-3.4, 3.65, 0.05]} to={[3.4, 3.65, 0.05]} n={20} t={t} />
			</group>
			{/* the class tree + presents (back-left corner) */}
			<RbModel id={MODEL.xmasTree} pos={[X0 + 1.4, 0, -CLS.d / 2 + 1.3]} yaw={0.4} scale={TREE_S(2.9)} />
			<RbModel id={MODEL.presents} pos={[X0 + 2.6, 0, -CLS.d / 2 + 1.0]} yaw={0.2} scale={GIFTS_S(1.2)} />
			<Present p={[X0 + 2.3, 0, -CLS.d / 2 + 2.1]} s={0.36} c="#2f7a3f" r="#ffffff" yaw={0.3} />
			<Present p={[X0 + 0.9, 0, -CLS.d / 2 + 2.4]} s={0.3} c="#2f5ea8" r="#f2c040" yaw={-0.4} />
			{/* windows on the back wall, clock, bookshelf, a second small tree on the right */}
			{[-2, 2.2, 5].map((x) => (
				<group key={x}>
					<NightWindow p={[x, 1.9, -CLS.d / 2 + 0.12]} night={0} w={1.7} />
					{[-0.5, 0.0, 0.5].map((dx, i) => (
						<mesh key={i} position={[x + dx, 2.1 + (i % 2) * 0.3, -CLS.d / 2 + 0.2]} material={glow([1.5, 1.6, 1.7])}>
							<circleGeometry args={[0.1, 6]} />
						</mesh>
					))}
				</group>
			))}
			<RbModel id={MODEL.clock} pos={[X0 + 0.15, 2.9, 2.6]} yaw={PI / 2} />
			<RbModel id={MODEL.bookshelf} pos={[CLS.w / 2 - 0.4, 0, -3.5]} yaw={-PI / 2} />
			<RbModel id={MODEL.xmasTree} pos={[CLS.w / 2 - 1.0, 0, 4.6]} yaw={1} scale={TREE_S(2.2)} />
			{/* paper chains across the ceiling */}
			{Array.from({length: 26}, (_, i) => {
				const x = X0 + 0.6 + i * 0.5;
				const y = CLS.h - 0.35 - Math.sin((i / 25) * PI) * 0.4;
				return (
					<mesh key={i} position={[x, y, -2.0]} rotation={[0, 0, (i % 2) * 0.5]} material={std(['#c8202a', '#2f7a3f', '#f2c040', '#ffffff'][i % 4], 0.6)}>
						<torusGeometry args={[0.1, 0.025, 6, 12]} />
					</mesh>
				);
			})}
			{/* desks facing the board, name tags; Oliver's is empty and dusty */}
			{DESKS.map(([n, x, z]) => (
				<group key={n}>
					<RbModel id={MODEL.desk} pos={[x, 0, z]} yaw={-PI / 2} />
					<mesh position={[x - 0.15, 0.79, z]} rotation={[-PI / 2, 0, PI / 2]} material={mat(`tagm${n}`, () => new THREE.MeshStandardMaterial({map: tagTex(n), roughness: 0.9}))}>
						<planeGeometry args={[0.5, 0.125]} />
					</mesh>
				</group>
			))}
			<mesh position={[1.3, 0.795, 1.8]} rotation={[-PI / 2, 0, 0]} material={mat('dust', () => new THREE.MeshStandardMaterial({color: '#bdb6a8', transparent: true, opacity: 0.5, roughness: 1}))}>
				<planeGeometry args={[0.5, 0.9]} />
			</mesh>
			{[0, 1, 2, 3, 4].map((i) => (
				<mesh key={i} position={[1.5, 0.95 + i * 0.03, 2.1]} rotation={[0, 0.4 + i * 0.5, 0.25]} material={mat('web', () => new THREE.MeshBasicMaterial({color: '#f0f0f0', transparent: true, opacity: 0.45, side: THREE.DoubleSide}))}>
					<planeGeometry args={[0.006, 0.55]} />
				</mesh>
			))}
			{[-3, 0, 3].map((x) => (
				<mesh key={x} position={[x, 3.85, 0]} material={glow([1.6, 1.6, 1.5])}>
					<boxGeometry args={[3, 0.06, 0.4]} />
				</mesh>
			))}
		</Room>
	);
};

// ---------------------------------------------------------------- the toy shop
const signTex = () =>
	ctex('toysign', 512, 128, (c, W, H) => {
		c.fillStyle = '#c8202a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#fff6d8';
		c.font = 'bold 72px "Comic Sans MS", sans-serif';
		c.textAlign = 'center';
		c.fillText('TOYS & GIFTS', W / 2, 92);
	});
const priceTex = (p: string) =>
	ctex(`price${p}`, 128, 64, (c, W, H) => {
		c.fillStyle = '#fff36a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#c8202a';
		c.font = 'bold 40px Montserrat, sans-serif';
		c.textAlign = 'center';
		c.fillText(p, W / 2, 46);
	});
const Price: React.FC<{p: V3; txt: string}> = ({p, txt}) => (
	<mesh position={p} material={mat(`pricem${txt}`, () => new THREE.MeshBasicMaterial({map: priceTex(txt)}))}>
		<planeGeometry args={[0.32, 0.16]} />
	</mesh>
);
/** shelves on the back wall (z = -3.3): footballs (left), gold chains (middle), Siuuu robots (right) */
export const SHELF_BALL: V3 = [-1.9, 1.2, -3.0];
export const SHELF_CHAIN: V3 = [0, 1.2, -3.0];
export const SHELF_ROBOT: V3 = [1.9, 1.2, -3.0];
export const ToyShop: React.FC<{t: number}> = ({t}) => {
	const wall = tm('shopwall', wallpaper('shop', '#f4e6c8', '#efdcb6', [6, 2]));
	const floor = tm('shopfloor', plankTex('shopf', '#a87c52', [8, 8]), 0.5);
	const shelf = std('#7a4a2a', 0.6);
	return (
		<Room w={8} d={7} h={3.6} wall={wall} floor={floor} closed>
			<mesh position={[0, 3.05, -3.38]} material={mat('signm', () => new THREE.MeshBasicMaterial({map: signTex()}))}>
				<planeGeometry args={[3.6, 0.9]} />
			</mesh>
			{/* back wall shelves: 3 bays x 3 boards */}
			{[-1.9, 0, 1.9].map((x) => (
				<group key={x}>
					{[0.45, 1.2, 1.95].map((y) => (
						<B key={y} p={[x, y, -3.05]} s={[1.75, 0.06, 0.55]} m={shelf} />
					))}
					<B p={[x, 1.25, -3.3]} s={[1.8, 2.5, 0.05]} m={std('#8a5a3a', 0.7)} />
				</group>
			))}
			{[-2.85, -0.95, 0.95, 2.85].map((x) => (
				<B key={x} p={[x, 1.25, -3.05]} s={[0.06, 2.5, 0.55]} m={shelf} />
			))}
			{/* footballs */}
			{[0.45, 1.2, 1.95].map((y) =>
				[-2.45, -2.05, -1.65, -1.25].map((x, i) => (
					<group key={`${x}${y}`} position={[x, y + 0.15, -3.0]}>
						<mesh material={std('#f4f4f0', 0.5)}>
							<sphereGeometry args={[0.15, 14, 10]} />
						</mesh>
						<mesh position={[0, 0.02, 0.13]} material={std(i % 2 ? '#1a1a1e' : '#2f5ea8', 0.5)}>
							<sphereGeometry args={[0.05, 6, 4]} />
						</mesh>
					</group>
				)),
			)}
			{/* gold chains on hooks */}
			{[0.45, 1.2, 1.95].map((y) =>
				[-0.55, -0.18, 0.18, 0.55].map((x) => (
					<mesh key={`${x}${y}`} position={[x, y + 0.22, -3.1]} rotation={[0.2, 0, 0]} material={std('#e8c040', 0.25, 0.9)}>
						<torusGeometry args={[0.14, 0.02, 8, 24]} />
					</mesh>
				)),
			)}
			{/* Siuuu robots */}
			{[0.45, 1.2, 1.95].map((y) => [1.35, 1.9, 2.45].map((x) => <Robot key={`${x}${y}`} p={[x, y + 0.03, -3.0]} />))}
			<Price p={[-1.9, 0.33, -2.76]} txt="£12" />
			<Price p={[0, 0.33, -2.76]} txt="£25" />
			<Price p={[1.9, 0.33, -2.76]} txt="£30" />
			{/* left wall: stacked presents + a tree */}
			<RbModel id={MODEL.xmasTree} pos={[-3.3, 0, 1.6]} yaw={-0.6} scale={TREE_S(2.6)} />
			<RbModel id={MODEL.presents} pos={[-3.3, 0, -0.6]} yaw={PI / 2} scale={GIFTS_S(1.2)} />
			{/* counter + till on the right */}
			<B p={[3.1, 0.5, 0.6]} s={[1.0, 1.0, 2.6]} m={std('#c8202a', 0.6)} />
			<B p={[3.1, 1.02, 0.6]} s={[1.1, 0.05, 2.7]} m={std('#f4f1ea', 0.4)} />
			<B p={[3.1, 1.17, 0.2]} s={[0.45, 0.25, 0.35]} m={std('#2a2a30', 0.4, 0.3)} />
			<Lights from={[-3.9, 3.3, -3.3]} to={[3.9, 3.3, -3.3]} n={18} t={t} />
			{[-2, 2].map((x) => (
				<mesh key={x} position={[x, 3.5, 0]} material={glow([1.6, 1.55, 1.4])}>
					<boxGeometry args={[2.4, 0.06, 0.4]} />
				</mesh>
			))}
		</Room>
	);
};

// ---------------------------------------------------------------- Leo's living room on Christmas Eve
export const LIV = {w: 9, d: 8, h: 3.3};
export const FIRE: V3 = [0, 0, -LIV.d / 2 + 0.45];
export const TREE: V3 = [3.0, 0, -2.6];
export const GIFT: V3 = [2.35, 0, -1.75];
/** stairs on the right wall, going up towards the back; STEP(i) = the top of step i */
export const STAIR_X = LIV.w / 2 - 0.65;
export const STEP = (i: number): V3 => [STAIR_X, 0.22 * (i + 1), 2.9 - i * 0.32];
const bricks = () =>
	ctex('sbrick', 128, 128, (c, W, H) => {
		c.fillStyle = '#9a5038';
		c.fillRect(0, 0, W, H);
		c.fillStyle = '#7a3a28';
		for (let y = 0; y < 8; y++) {
			c.fillRect(0, y * 16, W, 2);
			for (let x = 0; x < 4; x++) c.fillRect(x * 32 + (y % 2) * 16, y * 16, 2, 16);
		}
	}, [3, 3]);
export const BigFireplace: React.FC<{t: number; fire: number}> = ({t, fire}) => {
	const br = tm('sbrickm', bricks(), 0.95);
	const [x, , z] = FIRE;
	return (
		<group position={[x, 0, z]}>
			{/* surround: two sides + top, opening 1.9 x 1.6 */}
			{[-1, 1].map((s) => (
				<B key={s} p={[s * 1.3, 1.0, 0]} s={[0.7, 2.0, 0.8]} m={br} />
			))}
			<B p={[0, 1.8, 0]} s={[3.3, 0.4, 0.8]} m={br} />
			<B p={[0, 2.06, 0.08]} s={[3.6, 0.12, 0.95]} m={std('#f4f1ea', 0.6)} />
			{/* the chimney breast up to the ceiling */}
			<B p={[0, (2.12 + LIV.h) / 2, -0.05]} s={[2.6, LIV.h - 2.12, 0.7]} m={br} />
			{/* dark hearth + ashes / logs */}
			<B p={[0, 0.8, -0.3]} s={[1.9, 1.6, 0.1]} m={std('#120c0a', 0.95)} />
			<B p={[0, 0.03, 0.1]} s={[1.9, 0.06, 0.7]} m={std('#2a2220', 0.95)} />
			{[-0.3, 0.2].map((lx, i) => (
				<mesh key={i} position={[lx, 0.14, 0.05]} rotation={[0, 0, PI / 2 + i * 0.2]} material={std('#4a2e1e', 0.9)}>
					<cylinderGeometry args={[0.08, 0.08, 0.7, 8]} />
				</mesh>
			))}
			{fire > 0.01 && (
				<>
					<mesh position={[0, 0.4, 0.05]} scale={[1, 1 + 0.15 * Math.sin(t * 9), 1]} material={glow([2.2 * fire, 0.9 * fire, 0.2 * fire])}>
						<coneGeometry args={[0.3, 0.6, 8]} />
					</mesh>
					<pointLight position={[0, 0.6, 0.9]} color="#ff9a4a" intensity={(5 + Math.sin(t * 9)) * fire} distance={6} />
				</>
			)}
			{/* stockings with names */}
			{[['#c8292f', 'LEO'], ['#2f7a3f', 'MUM'], ['#2f5ea8', 'DAD']].map(([c], i) => (
				<group key={i} position={[-0.8 + i * 0.8, 1.7, 0.45]}>
					<B p={[0, 0, 0]} s={[0.22, 0.46, 0.06]} m={std(c, 0.95)} round={0.04} />
					<B p={[0.08, -0.22, 0]} s={[0.32, 0.15, 0.06]} m={std(c, 0.95)} round={0.04} />
					<B p={[0, 0.22, 0.01]} s={[0.26, 0.1, 0.07]} m={std('#ffffff', 0.95)} round={0.03} />
				</group>
			))}
			<mesh position={[0, 2.16, 0.4]} rotation={[0, 0, PI / 2]} material={std('#2f6b3a', 0.9)}>
				<cylinderGeometry args={[0.1, 0.1, 3.5, 8]} />
			</mesh>
		</group>
	);
};
export const LivingXmas: React.FC<{t: number; night: boolean; gift: 'box' | 'open' | 'none' | 'shirt'; lamp?: number}> = ({t, night, gift, lamp = 1}) => {
	const wall = tm('slivw', wallpaper('sliv', '#d8c8e8', '#ccbadc', [6, 2]));
	const floor = tm('slivf', plankTex('slivfp', '#8b5e3c', [8, 8]), 0.6);
	const steps = Array.from({length: 11}, (_, i) => i);
	return (
		<Room w={LIV.w} d={LIV.d} h={LIV.h} wall={wall} floor={floor} closed>
			<BigFireplace t={t} fire={0} />
			<NightWindow p={[-2.9, 1.8, -LIV.d / 2 + 0.12]} night={night ? 1 : 0} w={1.4} h={1.5} />
			<Frame p={[-2.9, 2.85, -LIV.d / 2 + 0.12]} col="#2f7a3f" w={1.6} h={0.12} />
			{/* the tree (real model) + its lights + presents */}
			<RbModel id={MODEL.xmasTree} pos={TREE} yaw={0.3} scale={TREE_S(2.5)} />
			<Lights from={[TREE[0] - 0.7, 0.9, TREE[2] + 0.5]} to={[TREE[0] + 0.5, 2.2, TREE[2] + 0.4]} n={14} t={t} />
			<RbModel id={MODEL.presents} pos={[TREE[0] + 0.45, 0, TREE[2] + 0.75]} yaw={0.5} scale={GIFTS_S(1.1)} />
			{gift === 'box' && <Present p={GIFT} s={0.5} />}
			{gift === 'shirt' && <Present p={GIFT} s={0.55} c="#2f5ea8" r="#ffffff" yaw={0.4} />}
			{gift === 'open' && (
				<>
					{[0, 1, 2, 3].map((i) => (
						<B key={i} p={[GIFT[0] - 0.4 + i * 0.3, 0.02, GIFT[2] + 0.5 - (i % 2) * 0.4]} s={[0.3, 0.02, 0.25]} r={[0, i * 0.7, 0]} m={std('#c8202a', 0.6)} />
					))}
				</>
			)}
			{/* sofa + rug (left) */}
			<mesh rotation={[-PI / 2, 0, 0]} position={[-0.6, 0.006, 0.4]} material={std('#7a2a30', 0.95)}>
				<planeGeometry args={[4.4, 3.2]} />
			</mesh>
			<group position={[-LIV.w / 2 + 0.6, 0, 0.6]} rotation={[0, PI / 2, 0]}>
				<B p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} m={std('#3f5f8f', 0.9)} round={0.08} />
				<B p={[0, 0.75, -0.36]} s={[2.4, 0.6, 0.22]} m={std('#3f5f8f', 0.9)} round={0.08} />
				{[-1, 1].map((s) => (
					<B key={s} p={[s * 1.28, 0.45, 0]} s={[0.22, 0.6, 0.9]} m={std('#3f5f8f', 0.9)} round={0.08} />
				))}
			</group>
			{/* stairs (right wall) going up into the dark landing */}
			{steps.map((i) => {
				const p = STEP(i);
				return <B key={i} p={[p[0], p[1] / 2, p[2]]} s={[1.1, p[1], 0.34]} m={std('#9a6a44', 0.6)} />;
			})}
			{steps.filter((i) => i % 2 === 0).map((i) => {
				const p = STEP(i);
				return <B key={`r${i}`} p={[p[0] - 0.55, p[1] + 0.45, p[2]]} s={[0.05, 0.9, 0.05]} m={std('#f4f1ea', 0.6)} />;
			})}
			<B p={[STAIR_X - 0.55, 1.62, 1.3]} s={[0.06, 0.06, 3.6]} r={[0.6, 0, 0]} m={std('#7a4a2a', 0.6)} />
			{/* hole in the ceiling above the top of the stairs */}
			<mesh position={[STAIR_X, LIV.h - 0.08, -0.6]} rotation={[PI / 2, 0, 0]} material={glow([0.01, 0.01, 0.02])}>
				<planeGeometry args={[1.2, 1.6]} />
			</mesh>
			{/* ceiling lamp */}
			<mesh position={[-0.5, LIV.h - 0.25, 0.4]} material={glow(lamp > 0.5 ? [1.8, 1.5, 1.1] : [0.15, 0.12, 0.1])}>
				<sphereGeometry args={[0.22, 14, 10]} />
			</mesh>
			{lamp > 0.5 && <pointLight position={[-0.5, LIV.h - 0.6, 0.6]} color="#ffdcae" intensity={7} distance={10} decay={1.4} />}
		</Room>
	);
};
void PI;
