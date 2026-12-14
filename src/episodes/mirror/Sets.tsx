/**
 * "The Covered Mirror" sets. Every place is new for this video:
 * the night hallway with the first mirror (scene 1 + 4), Leo's bedroom with the tall ornate mirror, the kitchen, the
 * living room (photo albums), the classroom, the school corridor with lockers, the Mayor's house (smashed mirrors) and
 * the town street (Drummyfish CC0 family houses, rgsdev CC0 cars + ambulance).
 * The mirror is a real Poly Haven frame (ornate_mirror_01, glass cut out); behind it a mirrored copy of the room is
 * rendered (MirrorWorld), so the reflection is a real 3D actor that can act on its own.
 */
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {G} from '../scarecrow/Glb';

const PI = Math.PI;
export const FRAME_H = 2.2;
/** the glass opening inside the frame (frame-local: x centre 0, y from the frame bottom) */
export const ARCH = {hw: 0.6, y0: 0.13, yc: 1.48};
const archPath = (p: THREE.Path, cx: number, cy: number) => {
	const {hw, y0, yc} = ARCH;
	p.moveTo(cx - hw, cy + y0);
	p.lineTo(cx + hw, cy + y0);
	p.lineTo(cx + hw, cy + yc);
	p.absarc(cx, cy + yc, hw, 0, PI, false);
	p.lineTo(cx - hw, cy + y0);
	return p;
};

// ---------------------------------------------------------------- textures
const noise = (c: CanvasRenderingContext2D, W: number, H: number, n: number, a: number, col = '#000') => {
	c.fillStyle = col;
	for (let i = 0; i < n; i++) {
		c.globalAlpha = Math.random() * a;
		c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 2 + Math.random() * 3);
	}
	c.globalAlpha = 1;
};
export const tmat = (key: string, t: THREE.Texture, rough = 0.85) => mat(`tm${key}`, () => new THREE.MeshStandardMaterial({map: t, roughness: rough}));
export const paper = (key: string, a: string, b: string, rep: [number, number], stripe = 24) =>
	tmat(key, ctex(`mp${key}`, 128, 128, (c, W, H) => {
		c.fillStyle = a;
		c.fillRect(0, 0, W, H);
		c.fillStyle = b;
		for (let x = 0; x < W; x += stripe * 2) c.fillRect(x, 0, stripe * 0.5, H);
		noise(c, W, H, 300, 0.07);
	}, rep));
export const planks = (key: string, col: string, rep: [number, number]) =>
	tmat(key, ctex(`mk${key}`, 256, 256, (c, W, H) => {
		c.fillStyle = col;
		c.fillRect(0, 0, W, H);
		for (let y = 0; y < H; y += 32) {
			c.fillStyle = 'rgba(40,20,8,0.35)';
			c.fillRect(0, y, W, 2);
			const off = ((y / 32) % 2) * 90;
			c.fillRect(off + 60, y, 2, 32);
			c.fillRect(off + 190, y, 2, 32);
		}
		noise(c, W, H, 900, 0.12);
	}, rep), 0.65);
export const tiles = (key: string, a: string, b: string, rep: [number, number]) =>
	tmat(key, ctex(`mt${key}`, 128, 128, (c, W, H) => {
		for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
			c.fillStyle = (x + y) % 2 ? a : b;
			c.fillRect(x * 64, y * 64, 64, 64);
		}
		c.fillStyle = 'rgba(0,0,0,0.25)';
		c.fillRect(0, 0, W, 2);
		c.fillRect(0, 64, W, 2);
		c.fillRect(0, 0, 2, H);
		c.fillRect(64, 0, 2, H);
		noise(c, W, H, 200, 0.06);
	}, rep), 0.4);

// ---------------------------------------------------------------- the room box (exact size; walls outside the box)
export interface MirrorAt {
	x: number;
	y: number;
}
const wallWithHole = (w: number, h: number, m: MirrorAt) => {
	const s = new THREE.Shape();
	s.moveTo(-w / 2, 0);
	s.lineTo(w / 2, 0);
	s.lineTo(w / 2, h);
	s.lineTo(-w / 2, h);
	s.lineTo(-w / 2, 0);
	s.holes.push(archPath(new THREE.Path(), m.x, m.y));
	const g = new THREE.ShapeGeometry(s, 24);
	// uv in metres / 2
	const uv = g.attributes.uv as THREE.BufferAttribute;
	const pos = g.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / 2, pos.getY(i) / 2);
	return g;
};
const GEO = new Map<string, THREE.BufferGeometry>();
export const MRoom: React.FC<{w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; ceil?: string; mirror?: MirrorAt; inMirror?: boolean; frontDoor?: boolean; children?: React.ReactNode}> = ({w, d, h, wall, floor, ceil = '#efeae0', mirror, inMirror, children}) => {
	const T = 0.12;
	let back: React.ReactNode = null;
	if (!inMirror) {
		if (mirror) {
			const key = `${w}|${h}|${mirror.x}|${mirror.y}`;
			if (!GEO.has(key)) GEO.set(key, wallWithHole(w, h, mirror));
			back = <mesh geometry={GEO.get(key)} material={wall} position={[0, 0, -d / 2]} receiveShadow />;
		} else back = <B p={[0, h / 2, -d / 2 - T / 2]} s={[w, h, T]} m={wall} round={0.003} />;
	}
	return (
		<group>
			<B p={[0, -0.05, 0]} s={[w, 0.1, d]} m={floor} round={0.003} noShadow />
			<B p={[0, h + T / 2, 0]} s={[w, T, d]} m={std(ceil, 0.9)} round={0.003} noShadow />
			{back}
			<B p={[-w / 2 - T / 2, h / 2, 0]} s={[T, h, d + 2 * T]} m={wall} round={0.003} />
			<B p={[w / 2 + T / 2, h / 2, 0]} s={[T, h, d + 2 * T]} m={wall} round={0.003} />
			<B p={[0, h / 2, d / 2 + T / 2]} s={[w + 2 * T, h, T]} m={wall} round={0.003} />
			{/* skirting boards */}
			<B p={[0, 0.07, d / 2 - 0.02]} s={[w, 0.14, 0.04]} m={std('#f2eee6', 0.6)} noShadow />
			<B p={[-w / 2 + 0.02, 0.07, 0]} s={[0.04, 0.14, d]} m={std('#f2eee6', 0.6)} noShadow />
			<B p={[w / 2 - 0.02, 0.07, 0]} s={[0.04, 0.14, d]} m={std('#f2eee6', 0.6)} noShadow />
			{children}
		</group>
	);
};
/** everything inside is reflected in the plane z = zm (what you see through the mirror) */
export const MirrorWorld: React.FC<{zm: number; children: React.ReactNode}> = ({zm, children}) => (
	<group position={[0, 0, 2 * zm]} scale={[1, 1, -1]}>
		{children}
	</group>
);

// ---------------------------------------------------------------- the mirror: real frame + glass (+ fog writing, ripple)
const glassGeo = (() => {
	const g = new THREE.PlaneGeometry(ARCH.hw * 2, ARCH.yc + ARCH.hw - ARCH.y0, 36, 60);
	g.translate(0, (ARCH.yc + ARCH.hw + ARCH.y0) / 2, 0);
	return g;
})();
const archAlpha = ctex('marchA', 128, 256, (c, W, H) => {
	const {hw, y0, yc} = ARCH;
	const top = yc + hw;
	const sx = W / (hw * 2);
	const sy = H / (top - y0);
	c.fillStyle = '#000';
	c.fillRect(0, 0, W, H);
	c.fillStyle = '#fff';
	c.beginPath();
	c.moveTo(0, H);
	c.lineTo(W, H);
	c.lineTo(W, H - (yc - y0) * sy);
	c.arc(W / 2, H - (yc - y0) * sy, hw * sx, 0, PI, true);
	c.closePath();
	c.fill();
});
/** fog + the backward words written in it (the reflection writes them from its side, so we read them mirrored) */
const fogTex = (write: number, fog: number) => {
	const key = `fog${Math.round(write * 40)}_${Math.round(fog * 20)}`;
	return ctex(key, 256, 512, (c, W, H) => {
		c.clearRect(0, 0, W, H);
		if (fog <= 0) return;
		const g = c.createRadialGradient(W / 2, H * 0.38, 10, W / 2, H * 0.38, W * 0.55);
		g.addColorStop(0, `rgba(235,240,245,${0.8 * fog})`);
		g.addColorStop(1, 'rgba(235,240,245,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		if (write <= 0) return;
		// the words: mirrored, written right-to-left from our side; revealed stroke by stroke
		c.save();
		c.translate(W, 0);
		c.scale(-1, 1);
		c.font = 'bold 64px Arial';
		c.textAlign = 'center';
		c.lineWidth = 9;
		c.lineCap = 'round';
		c.strokeStyle = 'rgba(30,34,40,0.92)';
		const lines = ['GIVE', 'IT', 'BACK'];
		const total = 10;
		let done = write * total;
		lines.forEach((l, i) => {
			const n = Math.max(0, Math.min(l.length, done));
			done -= l.length;
			if (n <= 0) return;
			c.save();
			c.beginPath();
			const wl = c.measureText(l).width;
			c.rect(W / 2 - wl / 2 - 4, 0, (wl + 8) * (n / l.length), H);
			c.clip();
			c.strokeText(l, W / 2, H * 0.27 + i * 80);
			c.restore();
		});
		c.restore();
	});
};
export interface GlassO {
	t: number;
	/** 0..1 fog breath, 0..1 words written */
	fog?: number;
	write?: number;
	/** water ripple strength + where the hands touch (frame-local x, y) */
	ripple?: number;
	touch?: [number, number][];
	/** dark glass (the reflection fades): 0..1 */
	dark?: number;
}
export const Glass: React.FC<GlassO> = ({t, fog = 0, write = 0, ripple = 0, touch = [], dark = 0}) => {
	const ref = React.useRef<THREE.Mesh>(null);
	const geo = React.useMemo(() => glassGeo.clone(), []);
	React.useLayoutEffect(() => {
		const p = geo.attributes.position as THREE.BufferAttribute;
		const base = glassGeo.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = base.getX(i);
			const y = base.getY(i);
			let z = 0;
			if (ripple > 0) {
				for (const [hx, hy] of touch.length ? touch : [[0, 1.2] as [number, number]]) {
					const r = Math.hypot(x - hx, y - hy);
					z += Math.sin(r * 22 - t * 9) * 0.035 * ripple * Math.exp(-r * 1.6);
				}
			}
			p.setZ(i, z);
		}
		p.needsUpdate = true;
		geo.computeVertexNormals();
	});
	const fogMap = fog > 0 ? fogTex(write, fog) : null;
	return (
		<group>
			<mesh ref={ref} geometry={geo}>
				<meshPhysicalMaterial color={ripple > 0 ? '#bcd0e0' : '#a8b8c8'} transparent opacity={0.1 + ripple * 0.18 + dark * 0.85} roughness={0.04} metalness={0.6} clearcoat={1} alphaMap={archAlpha} depthWrite={false} />
			</mesh>
			{fogMap && (
				<mesh position={[0, (ARCH.yc + ARCH.hw + ARCH.y0) / 2, 0.004]}>
					<planeGeometry args={[ARCH.hw * 2, ARCH.yc + ARCH.hw - ARCH.y0]} />
					<meshBasicMaterial map={fogMap} transparent depthWrite={false} toneMapped={false} />
				</mesh>
			)}
		</group>
	);
};
/** the cloth over the mirror. on = 1 hanging over the frame, 0 = lying on the floor in front; knock = bump strength */
const clothGeo = new THREE.PlaneGeometry(1.75, 2.45, 24, 32);
export const Cloth: React.FC<{on: number; t: number; knock?: number; col?: string}> = ({on, t, knock = 0, col = '#d8d0c0'}) => {
	const geo = React.useMemo(() => clothGeo.clone(), []);
	React.useLayoutEffect(() => {
		const p = geo.attributes.position as THREE.BufferAttribute;
		const base = clothGeo.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = base.getX(i);
			const y = base.getY(i);
			const v = (1.225 - y) / 2.45; // 0 top .. 1 bottom
			let z = 0.06 + Math.sin(x * 11 + v * 2) * 0.035 * (0.3 + v) + Math.sin(x * 5.3 - 1) * 0.02;
			// over the top of the frame it bends back
			if (v < 0.05) z -= (0.05 - v) * 1.2;
			// knocks from behind: a bump in the middle
			if (knock > 0) z += knock * 0.16 * Math.exp(-((x - 0.05) ** 2 + (y - 0.2) ** 2) * 9);
			p.setZ(i, z);
		}
		p.needsUpdate = true;
		geo.computeVertexNormals();
	});
	const m = mat(`cloth${col}`, () => new THREE.MeshStandardMaterial({color: col, roughness: 1, side: THREE.DoubleSide}));
	if (on <= 0.001) {
		// a crumpled pile on the floor in front of the mirror
		return (
			<group position={[0.2, 0, 0.55]}>
				<mesh position={[0, 0.07, 0]} scale={[0.55, 0.12, 0.4]} material={m} castShadow>
					<icosahedronGeometry args={[1, 2]} />
				</mesh>
				<mesh position={[0.3, 0.05, 0.15]} scale={[0.35, 0.08, 0.3]} rotation={[0, 0.6, 0]} material={m}>
					<icosahedronGeometry args={[1, 1]} />
				</mesh>
			</group>
		);
	}
	const u = 1 - on;
	return (
		<group position={[0, FRAME_H / 2 + 0.05 - u * 1.0, u * 0.6]} rotation={[-u * 0.9, 0, u * 0.3]} scale={[1, 1 - u * 0.6, 1]}>
			<mesh geometry={geo} material={m} castShadow />
		</group>
	);
};
/** a full mirror on a back wall: the real frame, the glass, the cloth (frame bottom-centre at p, front face at z = p[2]) */
export const MirrorPiece: React.FC<{p: V3; t: number; cloth: number; knock?: number; glass?: GlassO}> = ({p, t, cloth, knock = 0, glass}) => (
	<group position={p}>
		<G id="mh_frame" p={[0, 0, 0.035]} />
		<Glass t={t} {...glass} />
		<Cloth on={cloth} t={t} knock={knock} />
	</group>
);

// ---------------------------------------------------------------- props
/** Leo's wrist watch: hand-local studs (hand of the Roblox rig), worn just above the hand */
export const Watch: React.FC = () => (
	<group position={[0, 0.55, 0]}>
		<mesh rotation={[PI / 2, 0, 0]} material={std('#1b1d22', 0.6)}>
			<torusGeometry args={[0.52, 0.12, 8, 18]} />
		</mesh>
		<group position={[0.55, 0, 0]} rotation={[0, PI / 2, 0]}>
			<B p={[0, 0, 0]} s={[0.42, 0.42, 0.14]} m={std('#c9ccd2', 0.25, 0.8)} round={0.05} />
			<mesh position={[0, 0, 0.075]} material={glow([1.2, 1.3, 1.35])}>
				<circleGeometry args={[0.16, 18]} />
			</mesh>
		</group>
	</group>
);
/** a pen held in the hand (hand-local studs) */
export const Pen: React.FC = () => (
	<group position={[0, -0.6, -0.25]} rotation={[0.7, 0, 0]}>
		<mesh material={std('#2453b8', 0.4)}>
			<cylinderGeometry args={[0.07, 0.07, 1.4, 8]} />
		</mesh>
	</group>
);
export const Hammer: React.FC = () => (
	<group position={[0, -0.5, -0.3]} rotation={[PI / 2, 0, 0]} scale={3.6}>
		<G id="cross_pein_hammer" p={[0, -0.12, 0]} />
	</group>
);
/** a photo (canvas drawn): a little Roblox kid; watch on the LEFT wrist; or a summer scene (scene 23) */
const photoTex = (kind: 'watch' | 'summer' | 'family' | 'wife', i: number) =>
	ctex(`ph_${kind}${i}`, 256, 200, (c, W, H) => {
		const sky = kind === 'summer' ? '#7cc4f0' : kind === 'wife' ? '#d8c8b0' : ['#c8d8e8', '#e8d8c0', '#d0e0c8'][i % 3];
		c.fillStyle = sky;
		c.fillRect(0, 0, W, H);
		if (kind === 'summer') {
			c.fillStyle = '#f2d040';
			c.beginPath();
			c.arc(W - 40, 36, 22, 0, PI * 2);
			c.fill();
			c.fillStyle = '#3a9ad8';
			c.fillRect(0, H * 0.62, W, H);
		} else {
			c.fillStyle = '#7a9a5a';
			c.fillRect(0, H * 0.7, W, H);
		}
		const kid = (x: number, s: number, shirt: string, watch: boolean) => {
			c.fillStyle = '#f2c79a';
			c.fillRect(x - 14 * s, 60 * s - 10, 28 * s, 26 * s); // head
			c.fillStyle = '#2a1a10';
			c.fillRect(x - 15 * s, 60 * s - 14, 30 * s, 9 * s); // hair
			c.fillStyle = '#111';
			c.fillRect(x - 7 * s, 60 * s + 2, 4 * s, 4 * s);
			c.fillRect(x + 4 * s, 60 * s + 2, 4 * s, 4 * s);
			c.fillRect(x - 6 * s, 60 * s + 10, 12 * s, 2 * s);
			c.fillStyle = shirt;
			c.fillRect(x - 18 * s, 60 * s + 17, 36 * s, 38 * s); // torso
			c.fillStyle = '#f2c79a';
			// the kid's LEFT arm is on the picture's RIGHT (he faces the camera): raised, with the watch
			c.fillRect(x + 18 * s, 60 * s - 4, 12 * s, 38 * s);
			c.fillRect(x - 30 * s, 60 * s + 17, 12 * s, 36 * s);
			if (watch) {
				c.fillStyle = '#1b1d22';
				c.fillRect(x + 17 * s, 60 * s + 8, 14 * s, 7 * s);
				c.fillStyle = '#e8ecf0';
				c.fillRect(x + 21 * s, 60 * s + 9, 6 * s, 5 * s);
			}
			c.fillStyle = '#3a4a7a';
			c.fillRect(x - 18 * s, 60 * s + 55, 16 * s, 34 * s);
			c.fillRect(x + 2 * s, 60 * s + 55, 16 * s, 34 * s);
		};
		if (kind === 'wife') {
			c.fillStyle = '#f2c79a';
			c.fillRect(W / 2 - 28, 50, 56, 52);
			c.fillStyle = '#6a3a1a';
			c.fillRect(W / 2 - 34, 40, 68, 20);
			c.fillRect(W / 2 - 36, 50, 12, 70);
			c.fillRect(W / 2 + 24, 50, 12, 70);
			c.fillStyle = '#111';
			c.fillRect(W / 2 - 14, 68, 7, 7);
			c.fillRect(W / 2 + 7, 68, 7, 7);
			c.fillStyle = '#b03040';
			c.fillRect(W / 2 - 10, 86, 20, 4);
			c.fillStyle = '#c86a8a';
			c.fillRect(W / 2 - 40, 104, 80, 96);
		} else {
			kid(W / 2 + (kind === 'family' ? 34 : 0), 1, ['#d03a30', '#2f6fd0', '#3a9a4a'][i % 3], kind !== 'summer' || i % 2 === 0);
			if (kind === 'family') {
				// Mom beside him
				c.fillStyle = '#e8b890';
				c.fillRect(W / 2 - 64, 34, 32, 30);
				c.fillStyle = '#4a2a18';
				c.fillRect(W / 2 - 68, 28, 40, 12);
				c.fillStyle = '#b84a7a';
				c.fillRect(W / 2 - 70, 64, 44, 80);
			}
		}
		// the white photo border
		c.strokeStyle = '#f8f6f0';
		c.lineWidth = 14;
		c.strokeRect(0, 0, W, H);
	});
export const photoURL = (kind: 'watch' | 'summer' | 'family' | 'wife', i: number) => (photoTex(kind, i).image as HTMLCanvasElement).toDataURL();
export const Photo: React.FC<{p: V3; r?: V3; kind: 'watch' | 'summer' | 'family' | 'wife'; i?: number; down?: boolean; s?: number}> = ({p, r = [-PI / 2, 0, 0], kind, i = 0, down, s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<mesh rotation={[0, down ? PI : 0, 0]}>
			<planeGeometry args={[0.3, 0.234]} />
			<meshStandardMaterial map={photoTex(kind, i)} roughness={0.5} />
		</mesh>
		<mesh rotation={[0, down ? 0 : PI, 0]}>
			<planeGeometry args={[0.3, 0.234]} />
			<meshStandardMaterial color="#efe9dc" roughness={0.8} />
		</mesh>
	</group>
);
/** the backward word on the front of the ambulance (it reads normally in a driver's mirror) */
const ambTex = ctex('amb_word', 512, 96, (c, W, H) => {
	c.fillStyle = '#f4f4f2';
	c.fillRect(0, 0, W, H);
	c.save();
	c.translate(W, 0);
	c.scale(-1, 1);
	c.fillStyle = '#c81e28';
	c.font = 'bold 74px Arial';
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.fillText('AMBULANCE', W / 2, H / 2 + 4);
	c.restore();
});
export const AmbWord: React.FC<{p: V3; r?: V3; w?: number}> = ({p, r = [0, 0, 0], w = 1.7}) => (
	<mesh position={p} rotation={r}>
		<planeGeometry args={[w, w * (96 / 512)]} />
		<meshStandardMaterial map={ambTex} roughness={0.5} />
	</mesh>
);
/** a broken mirror on the Mayor's wall: the real frame, cracked glass, a hole */
const crackTex = ctex('crack', 256, 512, (c, W, H) => {
	c.fillStyle = 'rgba(160,175,190,0.55)';
	c.fillRect(0, 0, W, H);
	c.strokeStyle = 'rgba(250,252,255,0.95)';
	c.lineWidth = 3;
	const cx = W * 0.45;
	const cy = H * 0.42;
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * PI * 2 + Math.sin(i * 7) * 0.2;
		c.beginPath();
		c.moveTo(cx, cy);
		let x = cx;
		let y = cy;
		for (let s = 0; s < 6; s++) {
			x += Math.cos(a + Math.sin(s * 3 + i) * 0.3) * 40;
			y += Math.sin(a + Math.sin(s * 3 + i) * 0.3) * 40;
			c.lineTo(x, y);
		}
		c.stroke();
	}
	for (let r = 30; r < 200; r += 45) {
		c.beginPath();
		c.arc(cx, cy, r, 0, PI * 2);
		c.stroke();
	}
	c.clearRect(cx - 40, cy - 50, 80, 100);
});
export const BrokenMirror: React.FC<{p: V3; yaw?: number; broken: boolean; s?: number}> = ({p, yaw = 0, broken, s = 1}) => (
	<group position={p} rotation={[0, yaw, 0]} scale={s}>
		<G id="mh_frame" p={[0, 0, 0.04]} />
		<mesh position={[0, (ARCH.yc + ARCH.hw + ARCH.y0) / 2, 0.01]}>
			<planeGeometry args={[ARCH.hw * 2, ARCH.yc + ARCH.hw - ARCH.y0]} />
			{broken ? <meshStandardMaterial map={crackTex} alphaMap={archAlpha} transparent roughness={0.1} metalness={0.4} /> : <meshStandardMaterial color="#9fb2c4" alphaMap={archAlpha} transparent roughness={0.05} metalness={0.7} />}
		</mesh>
		{/* behind the glass: dark wall */}
		<mesh position={[0, 1.2, -0.01]}>
			<planeGeometry args={[1.3, 2.2]} />
			<meshStandardMaterial color="#2a2622" roughness={1} />
		</mesh>
	</group>
);
const SHARDS = Array.from({length: 26}, (_, i) => {
	const r = (k: number) => {
		const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
		return x - Math.floor(x);
	};
	return {x: (r(1) - 0.5) * 1.6, z: r(2) * 1.0, a: r(3) * PI, s: 0.04 + r(4) * 0.09};
});
export const Shards: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		{SHARDS.map((s, i) => (
			<mesh key={i} position={[s.x, 0.006, s.z]} rotation={[-PI / 2, 0, s.a]} material={std('#cfe0ee', 0.05, 0.8)}>
				<circleGeometry args={[s.s, 3]} />
			</mesh>
		))}
	</group>
);

// ---------------------------------------------------------------- lights
export const Lit: React.FC<{bg?: string}> = ({bg = '#05060c'}) => {
	const {gl} = useThree();
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.0;
	gl.shadowMap.type = THREE.PCFSoftShadowMap;
	return <color attach="background" args={[bg]} />;
};

// ---------------------------------------------------------------- places
/** scene 1 + 4: a night hallway in a stranger's house: the mirror on the back wall, a console, a ceiling lamp */
export const OPEN = {w: 5.5, d: 5.0, h: 3.0, mx: 0, my: 0.1};
export const OpenHall: React.FC<{inMirror?: boolean}> = ({inMirror}) => (
	<MRoom w={OPEN.w} d={OPEN.d} h={OPEN.h} wall={paper('open', '#5a6a5a', '#52624f', [3, 2])} floor={planks('open', '#5a3a24', [3, 3])} mirror={{x: OPEN.mx, y: OPEN.my}} inMirror={inMirror}>
		<G id="painted_wooden_cabinet" p={[-1.7, 0, -OPEN.d / 2 + 0.3]} />
		<G id="potted_plant_01" p={[1.6, 0, -OPEN.d / 2 + 0.45]} />
		<G id="hanging_picture_frame_03" p={[-1.7, 1.55, -OPEN.d / 2 + 0.05]} />
		<G id="vintage_oil_lamp" p={[-1.9, 1.0, -OPEN.d / 2 + 0.3]} />
		<G id="hi_Carpet_1" p={[0, 0.01, 0.2]} tint="#5a2a2a" />
		<G id="WoodenChair_01" p={[2.1, 0, 0.6]} yaw={-PI / 2} />
		<G id="modern_ceiling_lamp_01" p={[0, OPEN.h - 0.5, 0.2]} />
	</MRoom>
);
/** Leo's bedroom: the tall mirror on the back wall, the bed, the desk, the window (always shut), the door on the right */
export const LR = {w: 7.2, d: 6.2, h: 3.2, mx: 0.9, my: 0.08};
export const LR_ZM = -LR.d / 2;
export const LEO_BED: V3 = [-2.4, 0, -1.6];
export const LR_DOOR: V3 = [LR.w / 2, 0, 1.6];
export const LeoRoom: React.FC<{inMirror?: boolean; night: boolean; door?: number}> = ({inMirror, night, door = 0}) => (
	<MRoom w={LR.w} d={LR.d} h={LR.h} wall={paper('leo', '#8aa0bc', '#8299b6', [4, 2])} floor={planks('leo', '#8a5a36', [4, 4])} mirror={{x: LR.mx, y: LR.my}} inMirror={inMirror}>
		<G id="GothicBed_01" p={LEO_BED} yaw={0} tint="#6a7a9a" />
		<G id="ClassicNightstand_01" p={[-1.25, 0, -LR.d / 2 + 0.35]} />
		<G id="alarm_clock_01" p={[-1.25, 0.6, -LR.d / 2 + 0.35]} yaw={0.2} />
		<G id="hi_Carpet_1" p={[0.6, 0.01, -0.6]} tint="#2a3a6a" />
		<G id="hi_Bookshelf" p={[-LR.w / 2 + 0.3, 0, 1.0]} yaw={PI / 2} />
		<G id="drawer_cabinet" p={[2.6, 0, -LR.d / 2 + 0.35]} />
		{/* desk by the front wall */}
		<G id="metal_office_desk" p={[-1.6, 0, LR.d / 2 - 0.5]} yaw={PI} />
		<G id="WoodenChair_01" p={[-1.6, 0, LR.d / 2 - 1.2]} yaw={0} />
		<G id="desk_lamp_arm_01" p={[-2.2, 0.76, LR.d / 2 - 0.45]} yaw={PI} />
		{/* the window on the left wall: shut tight */}
		<group position={[-LR.w / 2 + 0.02, 1.5, -1.1]} rotation={[0, PI / 2, 0]}>
			<B p={[0, 0, 0]} s={[1.3, 1.3, 0.06]} m={std('#f2efe8', 0.5)} noShadow />
			<mesh position={[0, 0, 0.035]} material={glow(night ? [0.03, 0.05, 0.14] : [1.4, 1.6, 1.8])}>
				<planeGeometry args={[1.18, 1.18]} />
			</mesh>
			<B p={[0, 0, 0.05]} s={[0.05, 1.2, 0.03]} m={std('#f2efe8', 0.5)} noShadow />
			<B p={[0, 0, 0.05]} s={[1.2, 0.05, 0.03]} m={std('#f2efe8', 0.5)} noShadow />
			<B p={[0.34, -0.05, 0.07]} s={[0.12, 0.05, 0.05]} m={std('#c9ccd2', 0.3, 0.8)} noShadow />
		</group>
		{/* the door on the right wall (opens inwards) */}
		<group position={[LR.w / 2 - 0.03, 0, 1.6]}>
			<B p={[0, 1.08, 0]} s={[0.05, 2.2, 1.06]} m={std('#2a2420', 0.9)} noShadow />
			<group position={[0, 0, -0.5]} rotation={[0, -PI / 2 - door * 1.3, 0]}>
				<G id="hi_Door_1" p={[0.5, 0, 0]} yaw={0} />
			</group>
		</group>
		<G id="fancy_picture_frame_01" p={[-2.4, 1.9, -LR.d / 2 + 0.03]} />
		<G id="modern_ceiling_lamp_01" p={[0, LR.h - 0.5, 0]} />
	</MRoom>
);
/** kitchen (homework at the table, Mom watching from the counter) */
export const KT = {w: 7.5, d: 6.5, h: 3.1};
export const KTABLE: V3 = [0.3, 0, 0.4];
export const Kitchen: React.FC = () => (
	<MRoom w={KT.w} d={KT.d} h={KT.h} wall={paper('kit', '#e8dcc0', '#e2d4b4', [4, 2], 8)} floor={tiles('kit', '#d8d4cc', '#a8a49c', [7, 6])}>
		<G id="hi_Kitchen_Fridge" p={[-3.2, 0, -KT.d / 2 + 0.45]} />
		<G id="hi_Kitchen_Cabinet1" p={[-2.2, 0, -KT.d / 2 + 0.4]} />
		<G id="hi_Kitchen_Sink" p={[-1.2, 0, -KT.d / 2 + 0.4]} />
		<G id="electric_stove" p={[-0.1, 0, -KT.d / 2 + 0.45]} />
		<G id="hi_Kitchen_2Drawers" p={[1.0, 0, -KT.d / 2 + 0.4]} />
		<G id="hi_Kitchen_Cabinet1" p={[2.0, 0, -KT.d / 2 + 0.4]} />
		<G id="vintage_microwave" p={[2.0, 0.92, -KT.d / 2 + 0.4]} />
		<G id="vintage_electric_kettle" p={[1.0, 0.92, -KT.d / 2 + 0.4]} />
		<G id="dining_table" p={KTABLE} />
		<G id="dining_chair_02" p={[KTABLE[0], 0, KTABLE[2] + 0.75]} yaw={PI} />
		<G id="dining_chair_02" p={[KTABLE[0] - 1.0, 0, KTABLE[2]]} yaw={PI / 2} />
		<G id="dining_chair_02" p={[KTABLE[0] + 1.0, 0, KTABLE[2]]} yaw={-PI / 2} />
		<G id="binder_notebook" p={[KTABLE[0], 0.76, KTABLE[2] + 0.25]} yaw={PI} />
		<G id="stationery_supplies" p={[KTABLE[0] + 0.5, 0.76, KTABLE[2]]} />
		<G id="jug_01" p={[KTABLE[0] - 0.4, 0.76, KTABLE[2] - 0.1]} />
		<G id="wall_clock" p={[1.2, 2.3, -KT.d / 2 + 0.05]} />
		<G id="potted_plant_02" p={[3.2, 0, 2.6]} />
	</MRoom>
);
/** living room: sofa, coffee table with the photo boxes, a cabinet of albums */
export const LV = {w: 8, d: 7, h: 3.1};
export const LV_TABLE: V3 = [0, 0, 0.2];
export const Living: React.FC = () => (
	<MRoom w={LV.w} d={LV.d} h={LV.h} wall={paper('liv', '#b88a6a', '#ae8062', [4, 2])} floor={planks('liv', '#6a4228', [4, 4])}>
		<G id="Sofa_01" p={[0, 0, -1.4]} yaw={0} tint="#5a4a3a" />
		<G id="coffee_table_round_01" p={LV_TABLE} />
		<G id="ArmChair_01" p={[-2.2, 0, 0.4]} yaw={PI / 2} />
		<G id="GothicCabinet_01" p={[2.9, 0, -LV.d / 2 + 0.4]} />
		<G id="hi_Carpet_Round" p={[0, 0.01, 0.2]} tint="#7a3a2a" />
		<G id="hi_Light_Floor1" p={[-3.3, 0, -LV.d / 2 + 0.5]} />
		<G id="fancy_picture_frame_01" p={[0, 2.0, -LV.d / 2 + 0.03]} />
		<G id="standing_picture_frame_02" p={[2.9, 2.0, -LV.d / 2 + 0.35]} yaw={-PI / 2} />
		<G id="potted_plant_01" p={[-3.3, 0, 2.8]} />
		{/* the photo box */}
		<B p={[LV_TABLE[0] + 0.25, 0.5, LV_TABLE[2] - 0.05]} s={[0.4, 0.12, 0.3]} m={std('#8a5a3a', 0.8)} />
	</MRoom>
);
/** classroom: 4 x 4 school desks, the board */
export const CL = {w: 11, d: 10, h: 3.4};
export const CDESK = (i: number): V3 => [-3.3 + (i % 4) * 2.2, 0, -1.8 + Math.floor(i / 4) * 1.6];
export const Classroom: React.FC = () => (
	<MRoom w={CL.w} d={CL.d} h={CL.h} wall={paper('cls', '#d8e0c8', '#d0d8c0', [5, 2])} floor={tiles('cls', '#c8c0b0', '#b8b0a0', [10, 9])}>
		{Array.from({length: 16}, (_, i) => (
			<group key={i}>
				<G id="SchoolDesk_01" p={CDESK(i)} yaw={PI} />
				<G id="SchoolChair_01" p={[CDESK(i)[0], 0, CDESK(i)[2] + 0.6]} yaw={PI} />
			</group>
		))}
		<B p={[0, 1.7, -CL.d / 2 + 0.04]} s={[4.2, 1.3, 0.05]} m={std('#1f3a2a', 0.9)} />
		<B p={[0, 1.0, -CL.d / 2 + 0.1]} s={[4.2, 0.05, 0.12]} m={std('#8a6a4a', 0.7)} />
		<G id="metal_office_desk" p={[-2.8, 0, -CL.d / 2 + 1.3]} yaw={0} />
		<G id="wall_clock" p={[3.4, 2.6, -CL.d / 2 + 0.05]} />
		<G id="painted_wooden_shelves" p={[CL.w / 2 - 0.3, 0, 2.5]} yaw={-PI / 2} />
		<G id="mounted_fluorescent_lights" p={[-2, CL.h - 0.12, 0]} />
		<G id="mounted_fluorescent_lights" p={[2, CL.h - 0.12, 0]} />
		{[-CL.w / 2 + 0.03].map((x) => [-2.5, 0.5, 3.5].map((z) => (
			<group key={`${x}${z}`} position={[x, 1.7, z]} rotation={[0, PI / 2, 0]}>
				<B p={[0, 0, 0]} s={[1.6, 1.5, 0.06]} m={std('#f2efe8', 0.5)} noShadow />
				<mesh position={[0, 0, 0.035]} material={glow([1.3, 1.5, 1.7])}>
					<planeGeometry args={[1.48, 1.38]} />
				</mesh>
			</group>
		)))}
	</MRoom>
);
/** school corridor: two rows of lockers */
export const HL = {w: 22, d: 6, h: 3.3};
const lockerTex = ctex('locker', 128, 256, (c, W, H) => {
	c.fillStyle = '#2f5a9a';
	c.fillRect(0, 0, W, H);
	c.fillStyle = 'rgba(0,0,0,0.35)';
	c.fillRect(0, 0, 3, H);
	for (let y = 20; y < 70; y += 10) c.fillRect(30, y, 68, 4);
	c.fillStyle = '#c9ccd2';
	c.fillRect(96, 120, 10, 30);
});
export const Corridor: React.FC = () => (
	<MRoom w={HL.w} d={HL.d} h={HL.h} wall={paper('hall', '#e8e2d0', '#e0dac6', [8, 2], 64)} floor={tiles('hall', '#d0cbc0', '#bab4a8', [20, 6])}>
		{[-1, 1].map((side) =>
			Array.from({length: 26}, (_, i) => (
				<mesh key={`${side}${i}`} position={[-HL.w / 2 + 1.5 + i * 0.5 + (side > 0 ? 0 : 0), 0.95, side * (HL.d / 2 - 0.26)]} rotation={[0, side > 0 ? PI : 0, 0]} castShadow receiveShadow>
					<boxGeometry args={[0.48, 1.9, 0.5]} />
					<meshStandardMaterial map={lockerTex} roughness={0.45} metalness={0.4} />
				</mesh>
			)),
		)}
		{[-7, -1, 5].map((x) => <G key={x} id="mounted_fluorescent_lights" p={[x, HL.h - 0.12, 0]} />)}
		<G id="korean_fire_extinguisher_01" p={[HL.w / 2 - 1.0, 0.6, -HL.d / 2 + 0.15]} />
		<G id="WetFloorSign_01" p={[5, 0, 1.2]} yaw={0.4} />
		<G id="fire_alarm" p={[HL.w / 2 - 1.6, 1.5, -HL.d / 2 + 0.03]} />
	</MRoom>
);
/** the Mayor's house: smashed mirrors on every wall, glass on the floor, a portrait of his wife */
export const MY = {w: 9, d: 7.5, h: 3.4};
export const MayorHouse: React.FC<{t: number; smash: number[]}> = ({smash}) => (
	<MRoom w={MY.w} d={MY.d} h={MY.h} wall={paper('may', '#7a2a2a', '#702626', [5, 2])} floor={planks('may', '#4a2a18', [5, 4])}>
		{[-2.6, 0, 2.6].map((x, i) => (
			<group key={x}>
				<BrokenMirror p={[x, 0.3, -MY.d / 2 + 0.02]} broken={smash[i] > 0} s={0.85} />
				{smash[i] > 0 && <Shards p={[x, 0, -MY.d / 2 + 0.2]} />}
			</group>
		))}
		<BrokenMirror p={[-MY.w / 2 + 0.02, 0.3, 0.5]} yaw={PI / 2} broken={smash[3] > 0} s={0.85} />
		{smash[3] > 0 && <Shards p={[-MY.w / 2 + 0.3, 0, 0.5]} />}
		<G id="vintage_grandfather_clock_01" p={[MY.w / 2 - 0.4, 0, -MY.d / 2 + 0.4]} />
		<G id="ArmChair_01" p={[2.0, 0, 1.6]} yaw={-PI * 0.75} />
		<G id="vintage_cabinet_01" p={[MY.w / 2 - 0.35, 0, 1.0]} yaw={-PI / 2} />
		<G id="Chandelier_01" p={[0, MY.h - 1.0, 0]} />
		<G id="hi_Carpet_1" p={[0, 0.01, 0.4]} tint="#3a1a2a" />
	</MRoom>
);
/** the town street: two rows of real houses, a road, lamps, parked cars */
export const HOUSES: {id: string; x: number; side: 1 | -1}[] = [
	{id: 'mh_house1', x: -34, side: -1}, {id: 'mh_house2', x: -21, side: -1}, {id: 'mh_house4', x: -9, side: -1}, {id: 'mh_house3', x: 3, side: -1}, {id: 'mh_house6', x: 14, side: -1}, {id: 'mh_house5', x: 25, side: -1}, {id: 'mh_house2', x: 37, side: -1},
	{id: 'mh_house5', x: -33, side: 1}, {id: 'mh_house3', x: -21, side: 1}, {id: 'mh_house6', x: -10, side: 1}, {id: 'mh_house1', x: 3, side: 1}, {id: 'mh_house4', x: 16, side: 1}, {id: 'mh_house2', x: 28, side: 1}, {id: 'mh_house3', x: 39, side: 1},
];
export const ROAD_HALF = 4;
export const SIDEWALK = 2.6;
const asphalt = () =>
	tmat('asph', ctex('asph', 256, 256, (c, W, H) => {
		c.fillStyle = '#3a3c40';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 4000, 0.25, '#111');
		noise(c, W, H, 1500, 0.15, '#888');
	}, [30, 3]), 0.9);
const pave = () =>
	tmat('pave', ctex('pave', 128, 128, (c, W, H) => {
		c.fillStyle = '#a8a49a';
		c.fillRect(0, 0, W, H);
		c.fillStyle = 'rgba(0,0,0,0.25)';
		for (let i = 0; i < W; i += 32) {
			c.fillRect(i, 0, 2, H);
			c.fillRect(0, i, W, 2);
		}
		noise(c, W, H, 400, 0.1);
	}, [60, 2]), 0.85);
const grass = () =>
	tmat('mgrass', ctex('mgrass', 128, 128, (c, W, H) => {
		c.fillStyle = '#4a6a2e';
		c.fillRect(0, 0, W, H);
		noise(c, W, H, 3000, 0.3, '#2a4a1a');
		noise(c, W, H, 1000, 0.2, '#7a9a4a');
	}, [40, 8]), 1);
export const Street: React.FC<{night: boolean; t: number}> = ({night}) => (
	<group>
		<mesh position={[0, -0.02, 0]} rotation={[-PI / 2, 0, 0]} material={grass()} receiveShadow>
			<planeGeometry args={[140, 70]} />
		</mesh>
		<B p={[0, 0.0, 0]} s={[120, 0.04, ROAD_HALF * 2]} m={asphalt()} noShadow round={0.005} />
		{[-1, 1].map((s) => <B key={s} p={[0, 0.06, s * (ROAD_HALF + SIDEWALK / 2)]} s={[120, 0.12, SIDEWALK]} m={pave()} noShadow round={0.01} />)}
		{Array.from({length: 24}, (_, i) => <B key={i} p={[-57 + i * 5, 0.025, 0]} s={[2.2, 0.01, 0.15]} m={std('#e8e4d0', 0.6)} noShadow />)}
		{HOUSES.map((h, i) => (
			<G key={i} id={h.id} p={[h.x, 0, h.side * (ROAD_HALF + SIDEWALK + 6.5)]} yaw={h.side < 0 ? 0 : PI} />
		))}
		{/* front paths */}
		{HOUSES.map((h, i) => <B key={`p${i}`} p={[h.x, 0.03, h.side * (ROAD_HALF + SIDEWALK + 2.0)]} s={[1.3, 0.04, 3.2]} m={pave()} noShadow />)}
		{[-30, -15, 0, 15, 30].map((x, i) => (
			<group key={x}>
				<G id="street_lamp_02" p={[x, 0.1, -(ROAD_HALF + 0.5)]} yaw={0} />
				<G id="street_lamp_02" p={[x + 7.5, 0.1, ROAD_HALF + 0.5]} yaw={PI} />
				{night && i % 2 === 0 && <pointLight position={[x, 4.3, -(ROAD_HALF - 0.4)]} color="#ffcf8a" intensity={18} distance={20} decay={1.5} />}
				{night && i % 2 === 1 && <pointLight position={[x + 7.5, 4.3, ROAD_HALF - 0.4]} color="#ffcf8a" intensity={18} distance={20} decay={1.5} />}
			</group>
		))}
		<G id="mh_sedan" p={[-12, 0, -(ROAD_HALF - 1.2)]} yaw={PI / 2} />
		<G id="mh_hatchback" p={[9, 0, ROAD_HALF - 1.2]} yaw={-PI / 2} />
		<G id="mh_van" p={[22, 0, -(ROAD_HALF - 1.3)]} yaw={PI / 2} />
		{[-26, -4, 19, 33].map((x, i) => <G key={x} id="shrub_01" p={[x, 0, (i % 2 ? 1 : -1) * (ROAD_HALF + SIDEWALK + 1.2)]} />)}
		{[-17, 7, 30].map((x) => <G key={x} id="fire_hydrant" p={[x, 0.12, ROAD_HALF + 0.6]} />)}
	</group>
);
