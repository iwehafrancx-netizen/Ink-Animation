/**
 * SPACE + TECH KIT: textured Earth (clouds, night lights, atmosphere), stars,
 * satellites with solar panels, launch rocket with flame & smoke, launch tower,
 * server racks with blinking lights, puzzle pieces, realistic PBR surfaces.
 */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {hash} from '../draw/util';
import {usePbr, useTex} from '../real/assets';
import {tex} from '../real/tex';
import {B, Cy, Glow, Label, V3} from './Kit';

// ---------------- realistic surfaces ----------------
/** A box with a real PBR texture (concrete, metal sheet, asphalt...). Falls back to a flat colour until loaded. */
export const PB: React.FC<{id: string; p?: V3; r?: V3; s: V3; rep?: [number, number]; c?: string; metal?: number; rough?: number; shadow?: boolean}> = ({id, p, r, s, rep = [1, 1], c = '#ffffff', metal = 0, rough, shadow = true}) => {
	const t = usePbr(id, rep);
	return (
		<mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
			<boxGeometry args={s} />
			{t ? <meshStandardMaterial map={t.map} normalMap={t.normalMap} roughnessMap={t.roughnessMap} color={c} metalness={metal} roughness={rough ?? 1} /> : <meshStandardMaterial color={c} />}
		</mesh>
	);
};
export const PGround: React.FC<{id: string; p?: V3; size: [number, number]; rep: [number, number]; c?: string}> = ({id, p = [0, 0, 0], size, rep, c = '#ffffff'}) => {
	const t = usePbr(id, rep);
	return (
		<mesh position={p} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<planeGeometry args={size} />
			{t ? <meshStandardMaterial map={t.map} normalMap={t.normalMap} roughnessMap={t.roughnessMap} color={c} /> : <meshStandardMaterial color={c} />}
		</mesh>
	);
};

// ---------------- stars + earth ----------------
export const Stars: React.FC<{n?: number; r?: number; opacity?: number}> = ({n = 2500, r = 300, opacity = 1}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		const pos = new Float32Array(n * 3);
		for (let i = 0; i < n; i++) {
			const u = hash(i * 1.7) * 2 - 1;
			const a = hash(i * 3.1) * Math.PI * 2;
			const s = Math.sqrt(1 - u * u);
			pos.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3);
		}
		g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		return g;
	}, [n, r]);
	return (
		<points geometry={geo}>
			<pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} transparent opacity={opacity} fog={false} depthWrite={false} />
		</points>
	);
};

export const Earth: React.FC<{p?: V3; r?: number; spin?: number}> = ({p = [0, 0, 0], r = 20, spin = 0.0012}) => {
	const f = useCurrentFrame();
	const day = useTex('assets/ph/earth/earth_atmos_2048.jpg');
	const nrm = useTex('assets/ph/earth/earth_normal_2048.jpg', false);
	const lights = useTex('assets/ph/earth/earth_lights_2048.png');
	const clouds = useTex('assets/ph/earth/earth_clouds_1024.png');
	if (!day || !nrm || !lights || !clouds) return null;
	return (
		<group position={p}>
			<group rotation={[0.35, f * spin + 2.2, 0.1]}>
				<mesh>
					<sphereGeometry args={[r, 96, 64]} />
					<meshStandardMaterial map={day} normalMap={nrm} normalScale={new THREE.Vector2(0.8, 0.8)} roughness={0.75} metalness={0} emissive="#ffb35a" emissiveMap={lights} emissiveIntensity={0.9} />
				</mesh>
				<mesh rotation={[0, f * spin * 0.4, 0]}>
					<sphereGeometry args={[r * 1.012, 64, 48]} />
					<meshStandardMaterial map={clouds} transparent opacity={0.85} depthWrite={false} roughness={1} />
				</mesh>
			</group>
			{/* atmosphere glow */}
			<mesh>
				<sphereGeometry args={[r * 1.06, 64, 48]} />
				<meshBasicMaterial color="#4da3ff" transparent opacity={0.13} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
			</mesh>
			<Glow p={[0, 0, 0]} s={r * 2.9} c="#3f8cff" o={0.35} />
		</group>
	);
};

export const SpaceLights: React.FC<{sun?: V3; i?: number}> = ({sun = [60, 25, 40], i = 3.2}) => (
	<>
		<color attach="background" args={['#02030a']} />
		<ambientLight intensity={0.18} />
		<hemisphereLight args={['#9fc4ff', '#1a1020', 0.35]} />
		<directionalLight position={sun} intensity={i} color="#fff6e6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={300} shadow-bias={-0.0005} />
		<Glow p={[sun[0] * 3, sun[1] * 3, sun[2] * 3]} s={60} c="#fff3c8" o={0.9} />
	</>
);

// ---------------- satellite ----------------
const cellsTex = () =>
	tex('solar-cells', 256, 128, (c, w, h) => {
		c.fillStyle = '#0d1f4a';
		c.fillRect(0, 0, w, h);
		for (let y = 0; y < h; y += 16)
			for (let x = 0; x < w; x += 16) {
				const g = c.createLinearGradient(x, y, x + 16, y + 16);
				g.addColorStop(0, '#1d3f8f');
				g.addColorStop(1, '#0a1a3a');
				c.fillStyle = g;
				c.fillRect(x + 1, y + 1, 14, 14);
			}
	});
/** Satellite carrying an AI computer: gold-foil body, glowing "AI" panel, solar wings. ~6 m wide at s=1. */
export const Satellite: React.FC<{p?: V3; r?: V3; s?: number; glow?: number; label?: string; hot?: number}> = ({p, r, s = 1, glow = 1, label = 'AI', hot = 0}) => {
	const cells = cellsTex();
	return (
		<group position={p} rotation={r} scale={[s, s, s]}>
			<B s={[1.2, 1.2, 1.6]} c="#c9a24a" metal={0.85} rough={0.35} />
			<Label id={`sat-${label}`} text={label} p={[0, 0, 0.81]} w={0.9} h={0.6} bg="#0b1020" fg="#5fe3ff" size={0.8} glow />
			{glow > 0 && <Glow p={[0, 0, 0.95]} s={1.6} c="#5fe3ff" o={0.4 * glow} />}
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.6, 0, 0]}>
					<Cy p={[sd * 0.35, 0, 0]} r={[0, 0, Math.PI / 2]} rt={0.04} h={0.7} c="#bbb" metal={0.8} rough={0.3} />
					<mesh position={[sd * 1.9, 0, 0]} castShadow receiveShadow>
						<boxGeometry args={[2.6, 0.04, 1.3]} />
						<meshStandardMaterial map={cells} metalness={0.6} roughness={0.25} />
					</mesh>
				</group>
			))}
			<Cy p={[0, 0.85, 0]} rt={0.03} h={0.5} c="#ddd" metal={0.8} />
			<mesh position={[0, 1.1, 0]} rotation={[Math.PI, 0, 0]}>
				<coneGeometry args={[0.35, 0.18, 20, 1, true]} />
				<meshStandardMaterial color="#eeeeee" side={THREE.DoubleSide} metalness={0.5} roughness={0.4} />
			</mesh>
			{/* radiators (glow red when they overheat) */}
			<B p={[0, -0.85, 0]} s={[1.0, 0.5, 1.4]} c={hot > 0 ? '#ff5a3a' : '#d9dde3'} e={hot > 0 ? '#ff3a1a' : undefined} ei={hot * 2} metal={0.4} rough={0.4} />
		</group>
	);
};

// ---------------- rocket + launch tower ----------------
/** Rocket (~24 m). `lift` = metres above the pad; `burn` 0..1 shows flame + smoke. A window shows the AI computer inside. */
export const Rocket: React.FC<{p: V3; lift?: number; burn?: number; label?: string}> = ({p, lift = 0, burn = 0, label = 'SPACEX'}) => {
	const f = useCurrentFrame();
	const smoke = useRef<THREE.InstancedMesh>(null);
	const N = 40;
	useLayoutEffect(() => {
		if (!smoke.current) return;
		const d = new THREE.Object3D();
		for (let i = 0; i < N; i++) {
			const age = ((f * 0.9 + i * 7) % 60) / 60;
			const a = hash(i * 3.3) * Math.PI * 2;
			const rad = 1 + age * 9 * (0.6 + hash(i) * 0.6);
			d.position.set(Math.cos(a) * rad, 0.6 + age * 2.5, Math.sin(a) * rad);
			d.scale.setScalar(burn > 0 ? (0.8 + age * 3.2) * Math.min(1, burn * 2) : 0.001);
			d.updateMatrix();
			smoke.current.setMatrixAt(i, d.matrix);
		}
		smoke.current.instanceMatrix.needsUpdate = true;
	});
	const flick = 0.85 + Math.sin(f * 1.7) * 0.1 + hash(f) * 0.1;
	return (
		<group position={p}>
			<instancedMesh ref={smoke} args={[undefined, undefined, N]}>
				<icosahedronGeometry args={[1, 1]} />
				<meshStandardMaterial color="#e8e6e2" roughness={1} transparent opacity={0.85} flatShading />
			</instancedMesh>
			<group position={[0, lift, 0]}>
				<Cy p={[0, 10, 0]} rt={0.95} h={20} c="#f2f2f0" metal={0.2} rough={0.35} seg={32} />
				<Cy p={[0, 14, 0]} rt={0.96} h={0.8} c="#1b1b1b" seg={32} />
				<mesh position={[0, 21.6, 0]} castShadow>
					<coneGeometry args={[0.95, 3.2, 32]} />
					<meshStandardMaterial color="#f2f2f0" roughness={0.35} metalness={0.2} />
				</mesh>
				{[0, 1, 2, 3].map((k) => (
					<B key={k} p={[Math.cos((k * Math.PI) / 2) * 1.2, 1.2, Math.sin((k * Math.PI) / 2) * 1.2]} r={[0, -(k * Math.PI) / 2, 0]} s={[0.9, 2.2, 0.08]} c="#2a2a2a" />
				))}
				<Label id={`rocket-${label}`} text={label} p={[0, 9, 0.97]} r={[0, 0, Math.PI / 2]} w={7} h={1.1} bg="transparent" fg="#1c1c1c" size={0.8} />
				{/* window showing the AI computer inside */}
				<B p={[0, 17.2, 0.9]} s={[1.0, 1.4, 0.1]} c="#0b1020" />
				<Label id="rocket-ai" text="AI" p={[0, 17.2, 0.96]} w={0.8} h={0.5} bg="transparent" fg="#5fe3ff" size={0.9} glow />
				<Glow p={[0, 17.2, 1.05]} s={2} c="#5fe3ff" o={0.4} />
				{burn > 0 && (
					<group position={[0, -0.2, 0]}>
						<mesh position={[0, -2.2 * burn, 0]} rotation={[Math.PI, 0, 0]}>
							<coneGeometry args={[0.8, 4.5 * burn * flick, 20]} />
							<meshBasicMaterial color="#ffd27a" transparent opacity={0.95} toneMapped={false} />
						</mesh>
						<mesh position={[0, -1.4 * burn, 0]} rotation={[Math.PI, 0, 0]}>
							<coneGeometry args={[0.45, 2.6 * burn * flick, 16]} />
							<meshBasicMaterial color="#ffffff" toneMapped={false} />
						</mesh>
						<Glow p={[0, -1.5, 0]} s={9 * burn} c="#ffb347" o={0.9} />
						<pointLight position={[0, -1, 0]} intensity={40 * burn} distance={40} color="#ffb060" />
					</group>
				)}
			</group>
		</group>
	);
};
export const LaunchTower: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		{[0, 1, 2, 3].map((k) => (
			<B key={k} p={[(k % 2) * 2 - 1, 13, Math.floor(k / 2) * 2 - 1]} s={[0.18, 26, 0.18]} c="#c23b2e" metal={0.5} rough={0.5} />
		))}
		{Array.from({length: 13}, (_, i) => (
			<group key={i} position={[0, 1 + i * 2, 0]}>
				<B p={[0, 0, -1]} s={[2.1, 0.12, 0.12]} c="#c23b2e" metal={0.5} />
				<B p={[0, 0, 1]} s={[2.1, 0.12, 0.12]} c="#c23b2e" metal={0.5} />
				<B p={[-1, 0, 0]} s={[0.12, 0.12, 2.1]} c="#c23b2e" metal={0.5} />
				<B p={[1, 0, 0]} s={[0.12, 0.12, 2.1]} c="#c23b2e" metal={0.5} />
				<B p={[0, 1, 0]} r={[0, 0, 0.78]} s={[2.8, 0.08, 0.08]} c="#a8322a" metal={0.5} />
			</group>
		))}
		<B p={[2.2, 18, 0]} s={[3, 0.3, 0.6]} c="#c23b2e" metal={0.5} />
	</group>
);

// ---------------- server racks ----------------
const rackTex = (on: boolean) =>
	tex(`rack-${on}`, 128, 256, (c, w, h) => {
		c.fillStyle = '#16191f';
		c.fillRect(0, 0, w, h);
		for (let y = 8; y < h - 8; y += 14) {
			c.fillStyle = '#23272f';
			c.fillRect(6, y, w - 12, 10);
			for (let k = 0; k < 4; k++) {
				const lit = hash(y * 3 + k * 17 + (on ? 0 : 99)) > 0.45;
				c.fillStyle = lit ? (k % 3 === 0 ? '#39ff8a' : '#38c8ff') : '#11301f';
				c.fillRect(12 + k * 8, y + 3, 4, 4);
			}
		}
	});
/** Rows of server racks with blinking lights (instanced). rows: list of [x0, z, count] along +x. */
export const Racks: React.FC<{rows: [number, number, number][]; h?: number}> = ({rows, h = 2.4}) => {
	const f = useCurrentFrame();
	const ref = useRef<THREE.InstancedMesh>(null);
	const pts = useMemo(() => rows.flatMap(([x0, z, n]) => Array.from({length: n}, (_, i) => [x0 + i * 0.75, z] as [number, number])), [rows]);
	useLayoutEffect(() => {
		const d = new THREE.Object3D();
		pts.forEach(([x, z], i) => {
			d.position.set(x, h / 2, z);
			d.updateMatrix();
			ref.current!.setMatrixAt(i, d.matrix);
		});
		ref.current!.instanceMatrix.needsUpdate = true;
	}, [pts, h]);
	const on = Math.floor(f / 8) % 2 === 0;
	return (
		<instancedMesh ref={ref} args={[undefined, undefined, pts.length]} castShadow receiveShadow>
			<boxGeometry args={[0.7, h, 1.0]} />
			<meshStandardMaterial color="#2a2e36" metalness={0.6} roughness={0.4} emissive="#ffffff" emissiveMap={rackTex(on)} emissiveIntensity={1.1} map={rackTex(on)} />
		</instancedMesh>
	);
};

// ---------------- puzzle piece ----------------
const pieceShape = (tab: 'out' | 'in' | 'none', side: 1 | -1) => {
	const s = new THREE.Shape();
	const W = 3;
	const H = 2.2;
	s.moveTo(-W, -H);
	s.lineTo(W, -H);
	const edgeX = side > 0 ? W : -W;
	if (side > 0) {
		s.lineTo(W, -0.6);
		if (tab === 'out') s.absarc(W + 0.55, 0, 0.75, Math.PI + 0.6, Math.PI - 0.6, true);
		else if (tab === 'in') s.absarc(W - 0.55, 0, 0.75, -0.6 - Math.PI * 0, 0.6, false);
		s.lineTo(W, H);
		s.lineTo(-W, H);
		s.lineTo(-W, -H);
	} else {
		s.lineTo(W, H);
		s.lineTo(-W, H);
		s.lineTo(-W, 0.6);
		if (tab === 'in') s.absarc(-W + 0.55, 0, 0.75, Math.PI - 0.6, Math.PI + 0.6, true);
		s.lineTo(-W, -H);
	}
	void edgeX;
	return s;
};
export const PuzzlePiece: React.FC<{p: V3; r?: V3; c: string; tab: 'out' | 'in'; side: 1 | -1; title: string; sub?: string; fg?: string}> = ({p, r, c, tab, side, title, sub, fg = '#ffffff'}) => {
	const geo = useMemo(() => new THREE.ExtrudeGeometry(pieceShape(tab, side), {depth: 0.8, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3}), [tab, side]);
	return (
		<group position={p} rotation={r}>
			<mesh geometry={geo} position={[0, 0, -0.4]} castShadow receiveShadow>
				<meshStandardMaterial color={c} metalness={0.3} roughness={0.35} />
			</mesh>
			<Label id={`piece-${title}`} text={title} p={[0, sub ? 0.45 : 0, 0.53]} w={4.6} h={1.2} bg="transparent" fg={fg} size={0.85} glow />
			{sub && <Label id={`piece-sub-${sub}`} text={sub} p={[0, -0.8, 0.53]} w={4.2} h={0.8} bg="transparent" fg="#8fd8ff" size={0.75} glow />}
		</group>
	);
};

