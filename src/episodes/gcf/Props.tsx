/**
 * "Grandma's cool friends" props, Roblox-block style (built from parts like a Studio build): ice-cream van, cones,
 * skateboards, flip phone, chopper motorbikes, the riders' club garage (inside + outside).
 * Units: metres. Everything faces +z unless said otherwise.
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {MODEL, RbModel} from '../../engine/roblox/Models';

const PI = Math.PI;
const tmap = (key: string, tex: THREE.Texture, rough = 0.8) => mat(key, () => new THREE.MeshStandardMaterial({map: tex, roughness: rough}));
const chrome = () => std('#dfe3ea', 0.22, 0.75);
const black = () => std('#1c1c1f', 0.7);

/** canvas text sign */
export const signTex = (key: string, lines: string[], bg: string, fg: string, w = 512, h = 256, font = 'Montserrat', stroke?: string) =>
	ctex(key, w, h, (c, W, H) => {
		c.fillStyle = bg;
		c.fillRect(0, 0, W, H);
		const n = lines.length;
		lines.forEach((l, i) => {
			const size = Math.min(H / (n + 0.4), (W * 1.7) / Math.max(4, l.length)) * (i === 0 ? 1 : 0.72);
			c.font = `900 ${size}px ${font}`;
			c.textAlign = 'center';
			c.textBaseline = 'middle';
			const y = (H * (i + 0.5)) / n;
			if (stroke) {
				c.lineWidth = size * 0.14;
				c.strokeStyle = stroke;
				c.strokeText(l, W / 2, y);
			}
			c.fillStyle = fg;
			c.fillText(l, W / 2, y);
		});
	});
const Sign: React.FC<{p: V3; r?: V3; w: number; h: number; lines: string[]; bg: string; fg: string; stroke?: string; emissive?: boolean}> = ({p, r, w, h, lines, bg, fg, stroke, emissive}) => {
	const key = `sg${lines.join('|')}${bg}${fg}`;
	const tex = signTex(key, lines, bg, fg, 512, Math.round((512 * h) / w), 'Montserrat', stroke);
	return (
		<mesh position={p} rotation={r} material={mat(`${key}${emissive}`, () => (emissive ? new THREE.MeshBasicMaterial({map: tex, toneMapped: false}) : new THREE.MeshStandardMaterial({map: tex, roughness: 0.6})))}>
			<planeGeometry args={[w, h]} />
		</mesh>
	);
};
/** a tube between two points */
export const Tube: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
	const len = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
	return (
		<mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={m} castShadow>
			<cylinderGeometry args={[r, r, len, 10]} />
		</mesh>
	);
};

// ---------------------------------------------------------------- ice cream
const waffleTex = () =>
	ctex('waffle', 128, 128, (c, W, H) => {
		c.fillStyle = '#d9a35a';
		c.fillRect(0, 0, W, H);
		c.strokeStyle = '#a8702e';
		c.lineWidth = 7;
		for (let i = -W; i < W * 2; i += 26) {
			c.beginPath();
			c.moveTo(i, 0);
			c.lineTo(i + H, H);
			c.stroke();
			c.beginPath();
			c.moveTo(i, H);
			c.lineTo(i + H, 0);
			c.stroke();
		}
	}, [2, 1]);
export const SCOOP = {pink: '#ff9ec4', mint: '#9ff0c8', choc: '#7a4a2a', van: '#fff3d6', blue: '#8fd0ff'};
/** cone standing up (tip at the bottom, origin at the tip) */
export const Cone: React.FC<{p?: V3; r?: V3; s?: number; scoops?: string[]; bite?: number}> = ({p = [0, 0, 0], r, s = 1, scoops = [SCOOP.pink], bite = 0}) => (
	<group position={p} rotation={r} scale={s}>
		<mesh position={[0, 0.07, 0]} rotation={[PI, 0, 0]} material={tmap('waffleM', waffleTex(), 0.8)} castShadow>
			<coneGeometry args={[0.042, 0.14, 14]} />
		</mesh>
		<mesh position={[0, 0.143, 0]} rotation={[PI / 2, 0, 0]} material={std('#c8893f', 0.8)}>
			<torusGeometry args={[0.04, 0.008, 6, 16]} />
		</mesh>
		{scoops.map((c, i) => (
			<group key={i} position={[0, 0.17 + i * 0.065, 0]}>
				<mesh scale={[1, 0.85 - (i === scoops.length - 1 ? bite * 0.35 : 0), 1]} material={std(c, 0.45)} castShadow>
					<sphereGeometry args={[0.05, 16, 12]} />
				</mesh>
				{/* drips */}
				<mesh position={[0.03, -0.035, 0.02]} scale={[0.4, 1, 0.4]} material={std(c, 0.45)}>
					<sphereGeometry args={[0.02, 8, 6]} />
				</mesh>
			</group>
		))}
		{scoops.length > 1 && (
			<mesh position={[0, 0.17 + scoops.length * 0.065 - 0.01, 0]} material={std('#e0203a', 0.3)}>
				<sphereGeometry args={[0.018, 10, 8]} />
			</mesh>
		)}
	</group>
);
/** the dropped cone: scoop squashed flat on the ground, cone on its side */
export const Splat: React.FC<{p: V3; c?: string; k?: number}> = ({p, c = SCOOP.mint, k = 1}) => (
	<group position={p}>
		<mesh position={[0, 0.012, 0]} scale={[1.2 + 0.5 * k, 0.25, 1.0 + 0.4 * k]} material={std(c, 0.4)}>
			<sphereGeometry args={[0.06, 16, 10]} />
		</mesh>
		<mesh position={[0.1, 0.04, 0.05]} rotation={[0, 0.6, PI / 2 - 0.15]} material={tmap('waffleM', waffleTex(), 0.8)} castShadow>
			<coneGeometry args={[0.042, 0.14, 14]} />
		</mesh>
	</group>
);

/** blocky ice-cream van parked along z, serving window on the +x side. Origin = middle of the van on the ground. */
export const VAN = {w: 2.0, len: 4.6, floor: 0.55};
export const IceVan: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const W = VAN.w;
	const L = VAN.len;
	const body = std('#fbf7ef', 0.55);
	const pink = std('#ff8fb8', 0.55);
	const mint = std('#7fe0c0', 0.55);
	const z0 = -L / 2;
	const box1 = 1.0; // cab starts here (z)
	const wz0 = -1.45;
	const wz1 = 0.55;
	const wy0 = 1.35;
	const wy1 = 2.2;
	return (
		<group position={p}>
			{/* chassis + wheels */}
			<B p={[0, 0.42, 0]} s={[W - 0.1, 0.2, L - 0.2]} m={std('#3a3a40', 0.7)} />
			{[-1, 1].map((sx) =>
				[-1.45, 1.55].map((z) => (
					<group key={`${sx}${z}`} position={[sx * (W / 2 - 0.12), 0.38, z]} rotation={[0, 0, PI / 2]}>
						<mesh material={black()} castShadow>
							<cylinderGeometry args={[0.38, 0.38, 0.28, 20]} />
						</mesh>
						<mesh position={[0, sx * 0.145, 0]} material={chrome()}>
							<cylinderGeometry args={[0.2, 0.2, 0.02, 16]} />
						</mesh>
					</group>
				)),
			)}
			{/* box body: floor, walls (window hole on +x), roof */}
			<B p={[0, VAN.floor - 0.05, (z0 + box1) / 2]} s={[W, 0.1, box1 - z0]} m={body} />
			<B p={[-W / 2 + 0.04, 1.6, (z0 + box1) / 2]} s={[0.08, 2.1, box1 - z0]} m={body} />
			<B p={[0, 1.6, z0 + 0.04]} s={[W, 2.1, 0.08]} m={body} />
			<B p={[0, 1.6, box1 - 0.04]} s={[W, 2.1, 0.08]} m={body} />
			{/* +x wall around the window */}
			<B p={[W / 2 - 0.04, (VAN.floor + wy0) / 2, (z0 + box1) / 2]} s={[0.08, wy0 - VAN.floor, box1 - z0]} m={body} />
			<B p={[W / 2 - 0.04, (wy1 + 2.65) / 2, (z0 + box1) / 2]} s={[0.08, 2.65 - wy1, box1 - z0]} m={body} />
			<B p={[W / 2 - 0.04, (wy0 + wy1) / 2, (z0 + wz0) / 2]} s={[0.08, wy1 - wy0, wz0 - z0]} m={body} />
			<B p={[W / 2 - 0.04, (wy0 + wy1) / 2, (wz1 + box1) / 2]} s={[0.08, wy1 - wy0, box1 - wz1]} m={body} />
			<B p={[0, 2.68, (z0 + box1) / 2 - 0.02]} s={[W + 0.08, 0.12, box1 - z0 + 0.08]} m={pink} round={0.04} />
			{/* pink + mint stripes, counter, awning */}
			{[-1, 1].map((sx) => (
				<group key={sx}>
					<B p={[sx * (W / 2 + 0.005), 0.95, (z0 + box1) / 2]} s={[0.02, 0.16, box1 - z0]} m={pink} />
					<B p={[sx * (W / 2 + 0.005), 1.12, (z0 + box1) / 2]} s={[0.02, 0.08, box1 - z0]} m={mint} />
				</group>
			))}
			<B p={[W / 2 + 0.12, wy0 - 0.02, (wz0 + wz1) / 2]} s={[0.32, 0.06, wz1 - wz0 + 0.1]} m={std('#e8e2d6', 0.5)} />
			{Array.from({length: 6}, (_, i) => (
				<B key={i} p={[W / 2 + 0.28, wy1 + 0.18, wz0 - 0.1 + (i + 0.5) * ((wz1 - wz0 + 0.2) / 6)]} s={[0.62, 0.04, (wz1 - wz0 + 0.2) / 6 + 0.005]} r={[0, 0, -0.35]} m={i % 2 ? pink : body} round={0.01} />
			))}
			{/* inside: freezer counter, menu board, light */}
			<B p={[-0.35, 0.95, (z0 + box1) / 2]} s={[0.6, 0.8, 2.6]} m={std('#c8d8e0', 0.4, 0.3)} />
			<B p={[-0.05, 1.37, (z0 + box1) / 2]} s={[0.02, 0.02, 2.4]} m={chrome()} />
			{[SCOOP.pink, SCOOP.mint, SCOOP.choc, SCOOP.van, SCOOP.blue].map((c, i) => (
				<mesh key={c} position={[-0.35, 1.36, z0 + 0.95 + i * 0.42]} scale={[1, 0.5, 1]} material={std(c, 0.45)}>
					<sphereGeometry args={[0.15, 12, 8]} />
				</mesh>
			))}
			<Sign p={[-W / 2 + 0.09, 2.0, (z0 + box1) / 2]} r={[0, PI / 2, 0]} w={1.8} h={0.7} lines={['MENU', 'cone 1  double 2  giant 5']} bg="#2b2b40" fg="#fff2a8" />
			<pointLight position={[0, 2.3, (z0 + box1) / 2]} intensity={1.6} distance={4} color="#fff3dd" />
			{/* outside signs */}
			<Sign p={[W / 2 + 0.01, 2.43, (z0 + box1) / 2]} r={[0, PI / 2, 0]} w={2.9} h={0.32} lines={['SCOOPS']} bg="#ff8fb8" fg="#ffffff" stroke="#c2366e" />
			<Sign p={[-W / 2 - 0.01, 1.85, (z0 + box1) / 2]} r={[0, -PI / 2, 0]} w={2.6} h={0.9} lines={['SCOOPS', 'ice cream']} bg="#fbf7ef" fg="#ff6aa2" stroke="#ffffff" />
			{/* cab */}
			<B p={[0, 1.25, (box1 + L / 2) / 2]} s={[W, 1.5, L / 2 - box1]} m={body} />
			<B p={[0, 2.03, box1 + 0.35]} s={[W, 0.08, 0.7]} m={body} />
			<B p={[0, 1.55, L / 2 - 0.15]} s={[W - 0.2, 0.55, 0.32]} r={[-0.35, 0, 0]} m={std('#6fa6c8', 0.1, 0.4)} />
			{[-1, 1].map((sx) => (
				<group key={sx}>
					<B p={[sx * (W / 2 + 0.005), 1.55, box1 + 0.65]} s={[0.02, 0.5, 0.7]} m={std('#6fa6c8', 0.1, 0.4)} />
					<mesh position={[sx * 0.68, 0.78, L / 2 + 0.01]} material={glow([3, 2.9, 2.4])}>
						<circleGeometry args={[0.13, 16]} />
					</mesh>
				</group>
			))}
			<B p={[0, 0.55, L / 2 + 0.03]} s={[W + 0.05, 0.18, 0.1]} m={chrome()} />
			{/* the giant cone on the roof, turning */}
			<group position={[0, 2.74, (z0 + box1) / 2]} rotation={[0, t * 1.2, 0]}>
				<Cone s={7} scoops={[SCOOP.pink, SCOOP.mint]} />
			</group>
			<mesh position={[0, 2.74, (z0 + box1) / 2]} material={std('#e8e2d6', 0.5)}>
				<cylinderGeometry args={[0.18, 0.24, 0.1, 12]} />
			</mesh>
		</group>
	);
};

// ---------------------------------------------------------------- skateboard (deck top at y 0.125)
export const Skateboard: React.FC<{p: V3; yaw: number; col: string; roll?: number; flip?: boolean}> = ({p, yaw, col, roll = 0, flip}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<group rotation={flip ? [0, 0, PI - 0.15] : [0, 0, 0]} position={flip ? [0, 0.14, 0] : [0, 0, 0]}>
			<B p={[0, 0.112, 0]} s={[0.22, 0.025, 0.62]} m={std(col, 0.6)} round={0.01} />
			<B p={[0, 0.112, 0.006]} s={[0.17, 0.027, 0.5]} m={std('#222226', 0.9)} round={0.005} noShadow />
			{[-1, 1].map((s) => (
				<group key={s}>
					<B p={[0, 0.13, s * 0.36]} s={[0.22, 0.025, 0.14]} r={[s * -0.35, 0, 0]} m={std(col, 0.6)} round={0.01} />
					<B p={[0, 0.08, s * 0.22]} s={[0.16, 0.035, 0.05]} m={chrome()} />
					{[-1, 1].map((x) => (
						<mesh key={x} position={[x * 0.09, 0.032, s * 0.22]} rotation={[roll, 0, PI / 2]} material={std('#f4e6b0', 0.5)} castShadow>
							<cylinderGeometry args={[0.032, 0.032, 0.035, 12]} />
						</mesh>
					))}
				</group>
			))}
		</group>
	</group>
);

// ---------------------------------------------------------------- flip phone (in metres, opened, screen faces +z)
export const FlipPhone: React.FC<{p?: V3; r?: V3; open?: number; lit?: boolean}> = ({p = [0, 0, 0], r, open = 1, lit}) => (
	<group position={p} rotation={r}>
		<B p={[0, -0.045, 0]} s={[0.05, 0.09, 0.016]} m={std('#b8202e', 0.35, 0.3)} round={0.006} />
		{Array.from({length: 9}, (_, i) => (
			<B key={i} p={[((i % 3) - 1) * 0.013, -0.04 - Math.floor(i / 3) * 0.013, 0.009]} s={[0.009, 0.007, 0.004]} m={std('#eeeeee', 0.5)} noShadow />
		))}
		<group rotation={[-(1 - open) * PI * 0.9, 0, 0]}>
			<B p={[0, 0.045, 0]} s={[0.05, 0.09, 0.014]} m={std('#b8202e', 0.35, 0.3)} round={0.006} />
			<mesh position={[0, 0.048, 0.0075]} material={glow(lit ? [0.7, 1.4, 1.6] : [0.15, 0.25, 0.3])}>
				<planeGeometry args={[0.036, 0.05]} />
			</mesh>
		</group>
	</group>
);
/** old rotary phone on the card table; handset lifted when off */
export const RotaryPhone: React.FC<{p: V3; yaw?: number; ring?: number; off?: boolean}> = ({p, yaw = 0, ring = 0, off}) => (
	<group position={p} rotation={[0, yaw + Math.sin(ring * 60) * 0.08 * Math.min(1, ring * 9), Math.sin(ring * 47) * 0.05 * Math.min(1, ring * 9)]}>
		<B p={[0, 0.05, 0]} s={[0.2, 0.1, 0.22]} m={std('#c41e2a', 0.3, 0.2)} round={0.04} />
		<mesh position={[0, 0.1, 0.04]} rotation={[-0.4, 0, 0]} material={std('#f2ece0', 0.5)}>
			<cylinderGeometry args={[0.06, 0.06, 0.012, 18]} />
		</mesh>
		{!off && (
			<group position={[0, 0.14 + (ring > 0 ? Math.abs(Math.sin(ring * 30)) * 0.03 : 0), -0.03]}>
				<B p={[0, 0, 0]} s={[0.24, 0.04, 0.05]} m={std('#c41e2a', 0.3, 0.2)} round={0.018} />
				{[-1, 1].map((s) => (
					<B key={s} p={[s * 0.11, -0.02, 0]} s={[0.06, 0.04, 0.07]} m={std('#c41e2a', 0.3, 0.2)} round={0.02} />
				))}
			</group>
		)}
	</group>
);
/** the handset alone (held at the ear); metres, long axis = x */
export const Handset: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r}) => (
	<group position={p} rotation={r}>
		<B p={[0, 0, 0]} s={[0.24, 0.04, 0.05]} m={std('#c41e2a', 0.3, 0.2)} round={0.018} />
		{[-1, 1].map((s) => (
			<B key={s} p={[s * 0.11, -0.02, 0]} s={[0.06, 0.04, 0.07]} m={std('#c41e2a', 0.3, 0.2)} round={0.02} />
		))}
	</group>
);

// ---------------------------------------------------------------- chopper motorbike
export const BIKE = {seatY: 0.74, seatZ: -0.3, backY: 0.82, backZ: -0.74, grip: [0.42, 1.36, 0.38] as V3, rearZ: -0.8, rR: 0.34, frontZ: 1.04, rF: 0.31};
const Wheel: React.FC<{z: number; R: number; w: number; spin: number}> = ({z, R, w, spin}) => (
	<group position={[0, R, z]} rotation={[spin, 0, 0]}>
		<mesh rotation={[0, 0, PI / 2]} material={black()} castShadow>
			<cylinderGeometry args={[R, R, w, 24]} />
		</mesh>
		<mesh rotation={[0, 0, PI / 2]} material={chrome()}>
			<cylinderGeometry args={[R * 0.68, R * 0.68, w + 0.01, 20]} />
		</mesh>
		<mesh rotation={[0, 0, PI / 2]} material={std('#2a2a30', 0.5, 0.4)}>
			<cylinderGeometry args={[R * 0.6, R * 0.6, w + 0.02, 20]} />
		</mesh>
		{[0, 1, 2, 3].map((i) => (
			<B key={i} p={[0, 0, 0]} s={[w * 0.4, R * 1.2, 0.025]} r={[(i * PI) / 4, 0, 0]} m={chrome()} noShadow round={0.004} />
		))}
		<mesh rotation={[0, 0, PI / 2]} material={chrome()}>
			<cylinderGeometry args={[0.06, 0.06, w + 0.05, 12]} />
		</mesh>
	</group>
);
export const Chopper: React.FC<{p: V3; yaw: number; col: string; dist?: number; lean?: number; wheelie?: number; light?: boolean; flame?: string}> = ({p, yaw, col, dist = 0, lean = 0, wheelie = 0, light = true, flame = '#ffb02e'}) => {
	const paint = std(col, 0.3, 0.35);
	const C = chrome();
	const {rearZ, frontZ, rR, rF} = BIKE;
	const g = BIKE.grip;
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<group rotation={[0, 0, lean]}>
				{/* wheelie: pitch up around the rear contact point */}
				<group position={[0, 0, rearZ]} rotation={[-wheelie, 0, 0]}>
					<group position={[0, 0, -rearZ]}>
						<Wheel z={rearZ} R={rR} w={0.2} spin={dist / rR} />
						<Wheel z={frontZ} R={rF} w={0.11} spin={dist / rF} />
						{/* swingarm + rear frame */}
						{[-1, 1].map((s) => (
							<group key={s}>
								<Tube a={[s * 0.13, rR, rearZ]} b={[s * 0.1, 0.42, -0.12]} r={0.025} m={paint} />
								<Tube a={[s * 0.13, rR, rearZ]} b={[s * 0.11, 0.72, -0.48]} r={0.022} m={paint} />
								{/* raked fork */}
								<Tube a={[s * 0.07, rF, frontZ]} b={[s * 0.07, 1.04, 0.6]} r={0.024} m={C} />
								{/* ape-hanger bars */}
								<Tube a={[s * 0.06, 1.06, 0.6]} b={[s * 0.3, 1.4, 0.5]} r={0.017} m={C} />
								<Tube a={[s * 0.3, 1.4, 0.5]} b={[s * g[0], g[1], g[2]]} r={0.017} m={C} />
								<Tube a={[s * (g[0] - 0.04), g[1], g[2]]} b={[s * (g[0] + 0.06), g[1], g[2] - 0.02]} r={0.026} m={black()} />
								{/* sissy bar */}
								<Tube a={[s * 0.12, 0.76, -0.82]} b={[s * 0.12, 1.32, -0.92]} r={0.016} m={C} />
								{/* foot pegs */}
								<Tube a={[s * 0.12, 0.33, 0.44]} b={[s * 0.3, 0.33, 0.44]} r={0.018} m={C} />
								{/* mirrors */}
								<Tube a={[s * 0.3, 1.4, 0.5]} b={[s * 0.36, 1.55, 0.5]} r={0.008} m={C} />
								<mesh position={[s * 0.37, 1.58, 0.5]} rotation={[0, 0, 0]} material={C}>
									<cylinderGeometry args={[0.045, 0.045, 0.015, 12]} />
								</mesh>
							</group>
						))}
						<Tube a={[-0.12, 1.32, -0.92]} b={[0.12, 1.32, -0.92]} r={0.016} m={C} />
						<B p={[0, 1.18, -0.9]} s={[0.24, 0.2, 0.05]} m={black()} round={0.03} />
						{/* backbone + down tube + steering head */}
						<Tube a={[0, 0.74, -0.36]} b={[0, 1.0, 0.6]} r={0.032} m={paint} />
						<Tube a={[0, 0.98, 0.6]} b={[0, 0.34, 0.18]} r={0.03} m={paint} />
						<Tube a={[0, 0.34, 0.18]} b={[0, 0.36, -0.2]} r={0.03} m={paint} />
						<Tube a={[0, 0.94, 0.6]} b={[0, 1.08, 0.62]} r={0.05} m={C} />
						{/* teardrop tank with a flame stripe */}
						<mesh position={[0, 0.94, 0.24]} rotation={[0.18, 0, 0]} scale={[0.17, 0.13, 0.33]} material={paint} castShadow>
							<sphereGeometry args={[1, 18, 12]} />
						</mesh>
						<mesh position={[0, 0.94, 0.27]} rotation={[0.18, 0, 0]} scale={[0.172, 0.06, 0.24]} material={std(flame, 0.35, 0.2)}>
							<sphereGeometry args={[1, 18, 12]} />
						</mesh>
						<mesh position={[0, 1.07, 0.2]} material={C}>
							<cylinderGeometry args={[0.03, 0.03, 0.02, 10]} />
						</mesh>
						{/* V-twin engine + crankcase */}
						<B p={[0, 0.4, -0.04]} s={[0.22, 0.2, 0.36]} m={std('#2e2e34', 0.5, 0.5)} round={0.05} />
						{[-1, 1].map((s) => (
							<group key={s} position={[0, 0.56, -0.04 + s * 0.08]} rotation={[s * 0.45, 0, 0]}>
								{Array.from({length: 4}, (_, i) => (
									<mesh key={i} position={[0, i * 0.045, 0]} material={C}>
										<cylinderGeometry args={[0.085 - i * 0.004, 0.085 - i * 0.004, 0.022, 14]} />
									</mesh>
								))}
							</group>
						))}
						<mesh position={[-0.13, 0.44, -0.02]} rotation={[0, 0, PI / 2]} material={C}>
							<cylinderGeometry args={[0.09, 0.09, 0.03, 18]} />
						</mesh>
						{/* exhaust pipes on the right */}
						{[0, 1].map((i) => (
							<group key={i}>
								<Tube a={[0.12, 0.6 - i * 0.08, 0.06 - i * 0.12]} b={[0.22, 0.3 + i * 0.07, -0.18]} r={0.03} m={C} />
								<Tube a={[0.22, 0.3 + i * 0.07, -0.18]} b={[0.24, 0.36 + i * 0.08, -1.1]} r={0.032} m={C} />
							</group>
						))}
						{/* seat, pillion pad, fender */}
						<B p={[0, BIKE.seatY - 0.03, BIKE.seatZ]} s={[0.3, 0.08, 0.42]} m={std('#2a1a14', 0.55)} round={0.035} />
						<B p={[0, BIKE.backY - 0.03, BIKE.backZ]} s={[0.26, 0.07, 0.26]} m={std('#2a1a14', 0.55)} round={0.03} />
						<B p={[0, rR + 0.36, rearZ - 0.02]} s={[0.24, 0.04, 0.5]} r={[0.2, 0, 0]} m={paint} round={0.015} />
						<B p={[0, rF + 0.34, frontZ + 0.05]} s={[0.13, 0.03, 0.3]} r={[-0.25, 0, 0]} m={paint} round={0.012} />
						{/* headlight + tail light */}
						<mesh position={[0, 1.0, 0.7]} rotation={[PI / 2, 0, 0]} material={C}>
							<cylinderGeometry args={[0.1, 0.08, 0.14, 16]} />
						</mesh>
						<mesh position={[0, 1.0, 0.772]} material={glow(light ? [4, 3.8, 3.2] : [0.6, 0.6, 0.55])}>
							<circleGeometry args={[0.085, 18]} />
						</mesh>
						<mesh position={[0, rR + 0.4, rearZ - 0.28]} rotation={[0, PI, 0]} material={glow([3, 0.2, 0.15])}>
							<circleGeometry args={[0.04, 12]} />
						</mesh>
					</group>
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- the riders' club garage
const brickTex = (key: string, base: string, rep: [number, number]) =>
	ctex(key, 256, 256, (c, W, H) => {
		c.fillStyle = '#c9b9a6';
		c.fillRect(0, 0, W, H);
		const rows = 8;
		const bh = H / rows;
		for (let r = 0; r < rows; r++) {
			const off = r % 2 ? 32 : 0;
			for (let x = -64; x < W + 64; x += 64) {
				const v = ((r * 13 + x * 7) % 9) / 9;
				const col = new THREE.Color(base).offsetHSL(0, 0, (v - 0.5) * 0.1);
				c.fillStyle = `#${col.getHexString()}`;
				c.fillRect(x + off + 3, r * bh + 3, 58, bh - 6);
			}
		}
	}, rep);
const concreteTex = () =>
	ctex('gconc', 256, 256, (c, W, H) => {
		c.fillStyle = '#8d8a85';
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 900; i++) {
			const v = 120 + ((i * 97) % 40);
			c.fillStyle = `rgba(${v},${v - 3},${v - 8},0.35)`;
			c.fillRect((i * 53) % W, (i * 31 + i * i) % H, 3, 3);
		}
		c.fillStyle = 'rgba(30,28,26,0.35)';
		[[60, 80, 40], [180, 170, 28], [120, 30, 18]].forEach(([x, y, r]) => {
			c.beginPath();
			c.ellipse(x, y, r, r * 0.6, 0.3, 0, PI * 2);
			c.fill();
		});
		c.strokeStyle = 'rgba(60,58,55,0.5)';
		c.lineWidth = 2;
		c.strokeRect(0, 0, W, H);
	}, [4, 4]);
export const GAR = {w: 10, d: 9, h: 3.8, doorW: 5.0, doorH: 3.0};
/** inside and outside of the club. Origin = floor centre; the roll-up door is in the front wall (z = +d/2).
 * door: 0 shut .. 1 rolled up. */
export const Garage: React.FC<{door: number; t: number; outside?: boolean}> = ({door, t, outside}) => {
	const {w, d, h, doorW, doorH} = GAR;
	const brick = tmap('gbrick', brickTex('gbrickt', '#9a4a32', [5, 2]), 0.9);
	const brickO = tmap('gbrickO', brickTex('gbrickOt', '#8a3e2a', [6, 2.4]), 0.9);
	const fz = d / 2;
	const side = (w - doorW) / 2;
	const slats = 12;
	const shut = 1 - door;
	return (
		<group>
			{/* floor + ceiling */}
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.005, 0]} material={tmap('gconcM', concreteTex(), 0.85)} receiveShadow>
				<planeGeometry args={[w, d]} />
			</mesh>
			<B p={[0, h + 0.1, 0]} s={[w + 0.4, 0.2, d + 0.4]} m={std('#3a3634', 0.9)} />
			{/* walls (inside brick, outside darker brick) */}
			<B p={[-w / 2 - 0.1, h / 2, 0]} s={[0.2, h, d + 0.4]} m={brick} round={0.005} />
			<B p={[w / 2 + 0.1, h / 2, 0]} s={[0.2, h, d + 0.4]} m={brick} round={0.005} />
			<B p={[0, h / 2, -d / 2 - 0.1]} s={[w + 0.4, h, 0.2]} m={brick} round={0.005} />
			{[-1, 1].map((s) => (
				<B key={s} p={[s * (doorW / 2 + side / 2), h / 2, fz + 0.1]} s={[side + 0.2, h, 0.2]} m={outside ? brickO : brick} round={0.005} />
			))}
			<B p={[0, (doorH + h) / 2, fz + 0.1]} s={[doorW, h - doorH, 0.2]} m={outside ? brickO : brick} round={0.005} />
			{/* roll-up door: slats slide up into the roll box */}
			{Array.from({length: slats}, (_, i) => {
				const sh = doorH / slats;
				const y = sh * (i + 0.5) + door * doorH;
				if (y - sh / 2 > doorH - 0.02) return null;
				return <B key={i} p={[0, Math.min(y, doorH - sh / 2), fz + 0.02]} s={[doorW - 0.05, sh - 0.015, 0.06]} m={std(i % 2 ? '#8e979f' : '#9aa3ab', 0.45, 0.55)} round={0.01} />;
			})}
			<B p={[0, doorH + 0.2, fz - 0.15]} s={[doorW + 0.2, 0.42, 0.42]} m={std('#5a5f66', 0.5, 0.5)} round={0.08} />
			{shut > 0.02 && <B p={[0, 0.06, fz + 0.06]} s={[0.4, 0.06, 0.08]} m={std('#f0c020', 0.5)} />}
			{/* back wall: neon club sign, tool board, posters */}
			<Sign p={[0, 2.85, -fz + 0.02]} w={3.6} h={0.7} lines={['OLD RIDERS CLUB']} bg="#1a1420" fg="#ff5a3c" stroke="#ffd0a0" emissive />
			<B p={[0, 2.85, -fz + 0.005]} s={[3.8, 0.85, 0.02]} m={std('#141018', 0.6)} />
			<pointLight position={[0, 2.6, -fz + 0.8]} intensity={1.6} distance={5} color="#ff7a50" />
			<B p={[-3.2, 1.6, -fz + 0.04]} s={[2.4, 1.4, 0.04]} m={std('#b88a50', 0.85)} />
			{Array.from({length: 7}, (_, i) => (
				<B key={i} p={[-4.1 + i * 0.3, 1.45 + (i % 3) * 0.18, -fz + 0.09]} s={[0.05, 0.45 + (i % 2) * 0.2, 0.04]} r={[0, 0, (i % 3) * 0.2 - 0.2]} m={i % 2 ? std('#c41e2a', 0.5) : chrome()} />
			))}
			<Sign p={[3.3, 1.7, -fz + 0.03]} w={0.9} h={1.2} lines={['RIDE', 'FREE', 'since 1971']} bg="#f0d8a0" fg="#3a2010" />
			<Sign p={[4.2, 1.5, -fz + 0.03]} w={0.6} h={0.8} lines={['NO', 'BULLIES']} bg="#c41e2a" fg="#ffffff" />
			{/* dartboard, oil drums, tyre stack, fridge, jukebox */}
			<mesh position={[w / 2 - 0.02, 1.6, -2.4]} rotation={[0, -PI / 2, 0]} material={std('#2a2a2a', 0.8)}>
				<circleGeometry args={[0.3, 24]} />
			</mesh>
			<mesh position={[w / 2 - 0.025, 1.6, -2.4]} rotation={[0, -PI / 2, 0]} material={std('#c41e2a', 0.8)}>
				<ringGeometry args={[0.12, 0.18, 24]} />
			</mesh>
			{[[-4.3, -3.6, '#2a5aa8'], [-3.7, -3.7, '#c41e2a'], [4.3, -1.0, '#3a8a3a']].map(([x, z, c], i) => (
				<group key={i} position={[x as number, 0, z as number]}>
					<mesh position={[0, 0.45, 0]} material={std(c as string, 0.45, 0.4)} castShadow>
						<cylinderGeometry args={[0.29, 0.29, 0.9, 18]} />
					</mesh>
					{[0.15, 0.75].map((y) => (
						<mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]} material={std('#555', 0.5, 0.6)}>
							<torusGeometry args={[0.29, 0.02, 6, 18]} />
						</mesh>
					))}
				</group>
			))}
			{[0, 1, 2, 3].map((i) => (
				<mesh key={i} position={[4.2, 0.13 + i * 0.24, 1.0]} rotation={[PI / 2, 0, i * 0.3]} material={black()} castShadow>
					<torusGeometry args={[0.3, 0.12, 8, 18]} />
				</mesh>
			))}
			<B p={[-4.45, 0.9, -1.8]} s={[0.7, 1.8, 0.7]} m={std('#e8e2d6', 0.4, 0.2)} round={0.06} />
			<B p={[4.45, 0.85, -3.3]} s={[0.6, 1.7, 0.9]} m={std('#7a3a1a', 0.4, 0.2)} round={0.1} />
			<mesh position={[4.13, 1.2, -3.3]} rotation={[0, -PI / 2, 0]} material={glow([2.2, 1.2 + 0.4 * Math.sin(t * 6), 0.4])}>
				<planeGeometry args={[0.6, 0.6]} />
			</mesh>
			{/* hanging lamps */}
			{[[-2.5, -1.4], [0, -1.6], [2.5, -1.4], [0, 2.0]].map(([x, z], i) => (
				<group key={i} position={[x, h - 0.9, z]}>
					<Tube a={[0, 0.2, 0]} b={[0, 0.9, 0]} r={0.008} m={black()} />
					<mesh rotation={[PI, 0, 0]} material={std('#2f4a3a', 0.5, 0.4)}>
						<coneGeometry args={[0.28, 0.2, 16, 1, true]} />
					</mesh>
					<mesh position={[0, -0.06, 0]} material={glow([3, 2.6, 1.8])}>
						<sphereGeometry args={[0.07, 10, 8]} />
					</mesh>
					<pointLight position={[0, -0.2, 0]} intensity={2.2} distance={7} decay={1.4} color="#ffd9a0" castShadow={i === 1} />
				</group>
			))}
			{outside && <GarageOutside />}
		</group>
	);
};
/** the street side of the club: sign over the door, driveway, lawn, pines, fence */
const GarageOutside: React.FC = () => {
	const {w, d, h} = GAR;
	const fz = d / 2;
	return (
		<group>
			<B p={[0, h + 0.45, fz + 0.15]} s={[w + 0.6, 0.7, 0.3]} m={std('#2a2228', 0.6)} />
			<Sign p={[0, h + 0.45, fz + 0.31]} w={w * 0.8} h={0.6} lines={['OLD RIDERS CLUB']} bg="#2a2228" fg="#ffb02e" stroke="#7a2a10" />
			{[-1, 1].map((s) => (
				<group key={s}>
					<mesh position={[s * 3.2, 3.25, fz + 0.32]} material={glow([3, 2.6, 1.6])}>
						<sphereGeometry args={[0.1, 10, 8]} />
					</mesh>
					<B p={[s * 3.7, 1.2, fz + 0.26]} s={[0.9, 1.0, 0.06]} m={std('#6fa6c8', 0.15, 0.4)} />
				</group>
			))}
			{/* driveway + lawn */}
			<B p={[0, -0.02, fz + 10]} s={[6.5, 0.04, 20]} m={std('#55565a', 0.9)} round={0.01} />
			<mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.03, 10]} material={std('#5fa04a', 0.95)} receiveShadow>
				<planeGeometry args={[120, 120]} />
			</mesh>
			{[[-8, 6], [8.5, 8], [-9, 14], [9, 16], [-7, -4], [7.5, -5], [-14, 22], [14, 24]].map(([x, z], i) => (
				<RbModel key={i} id={MODEL.pine} pos={[x, 0, z]} yaw={i} />
			))}
			{[-1, 1].map((s) => (
				<RbModel key={`f${s}`} id={MODEL.fence} pos={[s * 6.5, 0, fz + 6]} yaw={0} />
			))}
			<RbModel id={MODEL.lamp} pos={[4.2, 0, fz + 4]} yaw={-PI / 2} />
			<RbModel id={MODEL.trash} pos={[-4.2, 0, fz + 1.2]} />
		</group>
	);
};
/** round card table with cards, chips and soda bottles */
export const CardTable: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		<mesh position={[0, 0.74, 0]} material={std('#2f7a44', 0.85)} castShadow receiveShadow>
			<cylinderGeometry args={[0.85, 0.85, 0.06, 28]} />
		</mesh>
		<mesh position={[0, 0.75, 0]} rotation={[PI / 2, 0, 0]} material={std('#6a4022', 0.6)}>
			<torusGeometry args={[0.85, 0.04, 8, 32]} />
		</mesh>
		<mesh position={[0, 0.37, 0]} material={std('#3a2a1e', 0.6)}>
			<cylinderGeometry args={[0.08, 0.3, 0.72, 12]} />
		</mesh>
		{Array.from({length: 9}, (_, i) => {
			const a = i * 0.7 + 0.3;
			return <B key={i} p={[Math.cos(a) * 0.35, 0.78, Math.sin(a) * 0.3]} s={[0.07, 0.004, 0.1]} r={[0, a * 2, 0]} m={std(i % 3 ? '#ffffff' : '#f4e4e4', 0.6)} noShadow round={0.002} />;
		})}
		{[[0.2, 0.15, '#c41e2a'], [-0.25, 0.2, '#2a5aa8'], [0.05, -0.25, '#f0c020'], [-0.1, 0.0, '#ffffff']].map(([x, z, c], i) =>
			Array.from({length: 3 + i}, (_, j) => (
				<mesh key={`${i}${j}`} position={[x as number, 0.785 + j * 0.012, z as number]} material={std(c as string, 0.5)}>
					<cylinderGeometry args={[0.03, 0.03, 0.011, 12]} />
				</mesh>
			)),
		)}
		{[[0.5, 0.35], [-0.5, 0.3], [0.45, -0.45]].map(([x, z], i) => (
			<mesh key={i} position={[x, 0.86, z]} material={std(['#7a3a10', '#2a6a3a', '#3a2a10'][i], 0.15, 0.1)}>
				<cylinderGeometry args={[0.03, 0.035, 0.18, 10]} />
			</mesh>
		))}
		{/* tiny steam from a coffee mug */}
		<mesh position={[-0.45, 0.82, -0.35]} material={std('#f2ece0', 0.5)}>
			<cylinderGeometry args={[0.04, 0.04, 0.09, 12]} />
		</mesh>
		{[0, 1, 2].map((i) => {
			const u = ((t * 0.6 + i / 3) % 1);
			return (
				<mesh key={i} position={[-0.45 + Math.sin(u * 6 + i) * 0.02, 0.9 + u * 0.25, -0.35]} material={mat(`steam${i}`, () => new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false}))}>
					<sphereGeometry args={[0.025 + u * 0.02, 8, 6]} />
				</mesh>
			);
		})}
	</group>
);
export const Chair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.45, 0]} s={[0.46, 0.05, 0.46]} m={std('#6a4022', 0.6)} />
		<B p={[0, 0.8, -0.21]} s={[0.46, 0.62, 0.05]} m={std('#6a4022', 0.6)} />
		{[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([a, b]) => (
			<B key={`${a}${b}`} p={[a, 0.22, b]} s={[0.04, 0.44, 0.04]} m={std('#6a4022', 0.6)} />
		))}
	</group>
);
