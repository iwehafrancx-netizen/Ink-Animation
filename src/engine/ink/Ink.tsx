/**
 * INK STYLE (reference: hand-drawn-looking 3D explainers): flat pastel colours with a painted texture,
 * thin dark pen outlines on every edge + silhouette, and shadows drawn as diagonal HATCHING lines.
 *
 * <Ink geo={...} c="#..." />           any geometry, drawn with outline + crease lines
 * <IBox s={[w,h,d]} />, <ICyl/>, <ISphere/>   shortcuts
 * <HatchCatcher .../>                    a surface that shows shadows as pen hatching
 */
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {hash} from '../draw/util';
import {tex} from '../real/tex';

export type V3 = [number, number, number];
export const INK = '#2a2622';

// ---------------- painted surface texture (gouache dabs + specks) ----------------
export const paintTex = (rep: [number, number] = [1, 1], key = 'a') =>
	tex(`ink-paint-${key}`, 512, 512, (c, w, h) => {
		c.fillStyle = '#ffffff';
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 260; i++) {
			const x = hash(i * 1.7 + key.length) * w;
			const y = hash(i * 3.1 + key.length) * h;
			const r = 6 + hash(i * 5.3) * 26;
			const g = c.createRadialGradient(x, y, 0, x, y, r);
			const d = 0.04 + hash(i * 7.7) * 0.06;
			g.addColorStop(0, `rgba(0,0,0,${d})`);
			g.addColorStop(1, 'rgba(0,0,0,0)');
			c.fillStyle = g;
			c.beginPath();
			c.ellipse(x, y, r, r * (0.5 + hash(i) * 0.5), hash(i * 2) * 3, 0, Math.PI * 2);
			c.fill();
		}
		for (let i = 0; i < 900; i++) {
			c.fillStyle = `rgba(40,30,20,${0.05 + hash(i * 9.1) * 0.12})`;
			c.fillRect(hash(i * 4.4) * w, hash(i * 6.6) * h, 1 + hash(i) * 2, 1 + hash(i * 3) * 2);
		}
		for (let i = 0; i < 60; i++) {
			c.strokeStyle = `rgba(255,255,255,${0.15 + hash(i * 2.2) * 0.2})`;
			c.lineWidth = 1 + hash(i) * 2;
			const x = hash(i * 8.8) * w;
			const y = hash(i * 9.9) * h;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x + 10 + hash(i * 3) * 30, y + (hash(i * 5) - 0.5) * 6);
			c.stroke();
		}
	}, rep);

// ---------------- outline (inverted hull) ----------------
const hullMat = (thick: number, color: string) =>
	new THREE.ShaderMaterial({
		uniforms: {thick: {value: thick}, col: {value: new THREE.Color(color)}},
		vertexShader: `uniform float thick; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n * thick * (-mv.z) * 0.0058; gl_Position = projectionMatrix * mv; }`,
		fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.0); }`,
		side: THREE.BackSide,
	});
const hullCache = new Map<string, THREE.ShaderMaterial>();
const getHull = (thick: number, color: string) => {
	const k = `${thick}|${color}`;
	if (!hullCache.has(k)) hullCache.set(k, hullMat(thick, color));
	return hullCache.get(k)!;
};

/** Pen lines along the hard edges of a geometry (fat lines, width in pixels at 1080p). */
const EdgeLines: React.FC<{geo: THREE.BufferGeometry; angle?: number; width?: number; color?: string}> = ({geo, angle = 28, width = 1.4, color = INK}) => {
	const {size} = useThree();
	const obj = useMemo(() => {
		const eg = new THREE.EdgesGeometry(geo, angle);
		const lg = new LineSegmentsGeometry().fromEdgesGeometry(eg);
		const m = new LineMaterial({color: new THREE.Color(color).getHex(), linewidth: width, worldUnits: false});
		const l = new LineSegments2(lg, m);
		l.computeLineDistances();
		return l;
	}, [geo, angle, width, color]);
	useLayoutEffect(() => {
		(obj.material as LineMaterial).resolution.set(size.width, size.height);
		(obj.material as LineMaterial).linewidth = width * (size.width / 1080);
	});
	return <primitive object={obj} />;
};

export interface InkProps {
	p?: V3;
	r?: V3;
	sc?: V3 | number;
	c?: string;
	/** outline thickness (0 = none). Good values 0.25..0.6 */
	ol?: number;
	/** crease line angle in degrees (lower = more lines) */
	edge?: number;
	edges?: boolean;
	lineW?: number;
	paint?: boolean;
	rep?: [number, number];
	shadow?: boolean;
	opacity?: number;
	emissive?: string;
	ei?: number;
	/** x-ray: 0 = solid, 1 = see-through glass with pen outline (to show what is inside) */
	ghost?: number;
	/** draw both sides (open containers: buckets, cups) */
	double?: boolean;
	children?: React.ReactNode;
}
/** see-through 'x-ray' material: clear body, pen-dark silhouette rim, tinted with the object's colour */
const ghostMat = (tint: string) =>
	new THREE.ShaderMaterial({
		uniforms: {tint: {value: new THREE.Color(tint)}, ink: {value: new THREE.Color(INK)}, a: {value: 1}},
		vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
		fragmentShader: `uniform vec3 tint; uniform vec3 ink; uniform float a; varying vec3 vN; varying vec3 vV; void main(){ float r = 1.0-abs(dot(normalize(vN),normalize(vV))); float k = smoothstep(0.7,0.86,r); vec3 c = mix(tint, ink, k); gl_FragColor = vec4(c, a*(0.12 + k*0.85)); }`,
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
	});
/** Any geometry drawn in the ink style. */
export const Ink: React.FC<InkProps & {geo: THREE.BufferGeometry}> = ({geo, p, r, sc, c = '#cccccc', ol = 0.35, edge = 28, edges = true, lineW = 1.4, paint = true, rep = [1, 1], shadow = true, opacity, emissive, ei = 0, ghost = 0, double = false, children}) => {
	const gm = useMemo(() => ghostMat(c), []);
	gm.uniforms.a.value = ghost;
	gm.uniforms.tint.value.set(c);
	const op = ghost > 0 ? (opacity ?? 1) * (1 - ghost) : opacity;
	return (
		<group position={p} rotation={r} scale={sc as number}>
			{(op === undefined || op > 0.01) && (
				<mesh key={op === undefined ? 'solid' : 'see'} geometry={geo} castShadow={shadow && ghost < 0.5}>
					<meshLambertMaterial side={double ? THREE.DoubleSide : THREE.FrontSide} color={c} map={paint ? paintTex(rep) : null} transparent={op !== undefined} opacity={op ?? 1} depthWrite={op === undefined || op > 0.6} emissive={emissive ?? '#000000'} emissiveIntensity={ei} />
				</mesh>
			)}
			{ghost > 0 && <mesh geometry={geo} material={gm} renderOrder={3} />}
			{ol > 0 && op === undefined && <mesh geometry={geo} material={getHull(ol, INK)} />}
			{edges && ghost < 0.99 && <EdgeLines geo={geo} angle={edge} width={lineW} />}
			{children}
		</group>
	);
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const G = (k: string, make: () => THREE.BufferGeometry) => {
	if (!geoCache.has(k)) geoCache.set(k, make());
	return geoCache.get(k)!;
};
export const IBox: React.FC<InkProps & {s: V3}> = ({s, ...pr}) => <Ink geo={G(`b${s}`, () => new THREE.BoxGeometry(...s))} ol={0} {...pr} />;
export const ICyl: React.FC<InkProps & {rt: number; rb?: number; h: number; seg?: number; open?: boolean}> = ({rt, rb, h, seg = 32, open = false, ...pr}) => (
	<Ink geo={G(`c${rt}|${rb}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(rt, rb ?? rt, h, seg, 1, open))} {...pr} />
);
export const ISphere: React.FC<InkProps & {rad: number}> = ({rad, ...pr}) => <Ink geo={G(`s${rad}`, () => new THREE.SphereGeometry(rad, 32, 20))} edges={false} {...pr} />;
export const ITorus: React.FC<InkProps & {R: number; t: number; arc?: number}> = ({R, t, arc = Math.PI * 2, ...pr}) => <Ink geo={G(`t${R}|${t}|${arc}`, () => new THREE.TorusGeometry(R, t, 12, 40, arc))} edges={false} {...pr} />;

// ---------------- hatched shadows ----------------
const hatchMats = new Map<string, THREE.ShadowMaterial>();
/** shadows on this surface are drawn as diagonal pen hatching (screen-space), plus a faint wash */
export const hatchMaterial = (spacing = 9, color = INK, opacity = 0.55) => {
	const k = `${spacing}|${color}|${opacity}`;
	if (hatchMats.has(k)) return hatchMats.get(k)!;
	const m = new THREE.ShadowMaterial({color: new THREE.Color(color), opacity, transparent: true});
	m.onBeforeCompile = (sh) => {
		sh.uniforms.spacing = {value: spacing};
		sh.fragmentShader = sh.fragmentShader
			.replace('uniform float opacity;', 'uniform float opacity; uniform float spacing;')
			.replace(
				'gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
				`float sh = 1.0 - getShadowMask();
				float u = (gl_FragCoord.x + gl_FragCoord.y) / spacing;
				float line = smoothstep(0.62, 0.72, fract(u)) * (1.0 - smoothstep(0.86, 0.96, fract(u)));
				gl_FragColor = vec4( color, opacity * sh * (0.16 + 0.84 * line) );`,
			);
	};
	m.customProgramCacheKey = () => `hatch-${k}`;
	hatchMats.set(k, m);
	return m;
};
/** A flat painted surface (floor / wall / table top) that catches hatched shadows. */
export const HatchCatcher: React.FC<{p?: V3; r?: V3; size: [number, number]; c: string; rep?: [number, number]; spacing?: number; lines?: boolean; map?: THREE.Texture}> = ({p, r, size, c, rep = [2, 2], spacing = 9, lines = false, map}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(size[0], size[1]), [size[0], size[1]]);
	return (
		<group position={p} rotation={r}>
			<mesh geometry={geo}>
				<meshLambertMaterial color={c} map={map ?? paintTex(rep, `${rep}`)} />
			</mesh>
			<mesh geometry={geo} position={[0, 0, 0.002]} receiveShadow material={hatchMaterial(spacing)} />
			{lines && <EdgeLines geo={geo} width={2} />}
		</group>
	);
};

/** Soft, flat lighting for the ink look (no harsh shading) + one shadow-casting sun. */
export const InkLights: React.FC<{sun?: V3; focus?: V3; area?: number; bg?: string; sunI?: number}> = ({sun = [4, 9, 5], focus = [0, 0, 0], area = 8, bg = '#cfe6f5', sunI = 1.3}) => {
	const {gl} = useThree();
	const target = useMemo(() => new THREE.Object3D(), []);
	useLayoutEffect(() => {
		gl.toneMapping = THREE.NoToneMapping;
		target.position.set(...focus);
		target.updateMatrixWorld();
	});
	return (
		<>
			<color attach="background" args={[bg]} />
			<primitive object={target} />
			<hemisphereLight args={['#ffffff', '#d8d0c0', 1.15]} />
			<ambientLight intensity={0.4} />
			<directionalLight
				position={[focus[0] + sun[0], focus[1] + sun[1], focus[2] + sun[2]]}
				target={target}
				intensity={sunI}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-area}
				shadow-camera-right={area}
				shadow-camera-top={area}
				shadow-camera-bottom={-area}
				shadow-bias={-0.0008}
			/>
		</>
	);
};

/** Painted sky backdrop with flat clouds (for outdoor shots / windows). */
export const PaintedSky: React.FC<{p?: V3; w?: number; h?: number}> = ({p = [0, 6, -30], w = 120, h = 40}) => {
	const t = tex('ink-sky', 1024, 512, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#7fb2e6');
		g.addColorStop(0.7, '#d6e8f4');
		g.addColorStop(1, '#e9eef0');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		for (let i = 0; i < 14; i++) {
			const x = hash(i * 3.3) * W;
			const y = 60 + hash(i * 5.5) * H * 0.45;
			c.fillStyle = '#ffffff';
			for (let k = 0; k < 5; k++) {
				c.beginPath();
				c.ellipse(x + k * 22, y - Math.sin(k) * 10, 30 + hash(i + k) * 18, 16 + hash(i * k) * 8, 0, 0, Math.PI * 2);
				c.fill();
			}
			c.strokeStyle = 'rgba(80,100,130,0.35)';
			c.lineWidth = 2;
			c.beginPath();
			c.moveTo(x - 25, y + 12);
			c.lineTo(x + 115, y + 12);
			c.stroke();
		}
		c.fillStyle = '#b9c8c0';
		c.beginPath();
		c.moveTo(0, H * 0.82);
		for (let x = 0; x <= W; x += 40) c.lineTo(x, H * 0.78 - Math.sin(x * 0.01) * 18 - hash(x) * 10);
		c.lineTo(W, H);
		c.lineTo(0, H);
		c.fill();
	});
	return (
		<mesh position={p}>
			<planeGeometry args={[w, h]} />
			<meshBasicMaterial map={t} toneMapped={false} fog={false} />
		</mesh>
	);
};

// ---------------- real models redrawn in ink + curved primitives ----------------
import {loadGLTF, useAsset} from '../real/assets';
/** box with rounded edges: a subdivided box whose vertices are pushed onto the rounded surface (clean normals) */
const roundedBox = (sz: V3, rad: number) => {
	const g = new THREE.BoxGeometry(sz[0], sz[1], sz[2], 8, 8, 8);
	const pos = g.attributes.position as THREE.BufferAttribute;
	const nor = g.attributes.normal as THREE.BufferAttribute;
	const inner = new THREE.Vector3(sz[0] / 2 - rad, sz[1] / 2 - rad, sz[2] / 2 - rad);
	const v = new THREE.Vector3();
	const c = new THREE.Vector3();
	for (let i = 0; i < pos.count; i++) {
		v.fromBufferAttribute(pos, i);
		// spread grid lines towards the edges so the curve gets enough vertices
		c.set(Math.max(-inner.x, Math.min(inner.x, v.x)), Math.max(-inner.y, Math.min(inner.y, v.y)), Math.max(-inner.z, Math.min(inner.z, v.z)));
		const d = v.clone().sub(c);
		if (d.lengthSq() < 1e-12) d.fromBufferAttribute(nor, i);
		d.normalize();
		pos.setXYZ(i, c.x + d.x * rad, c.y + d.y * rad, c.z + d.z * rad);
		nor.setXYZ(i, d.x, d.y, d.z);
	}
	return g;
};

/** clear glass drawn like ink: almost transparent in the middle, dark pen rim at the silhouette */
const glassInk = (tint = '#dff1fb') =>
	new THREE.ShaderMaterial({
		uniforms: {tint: {value: new THREE.Color(tint)}, ink: {value: new THREE.Color(INK)}},
		vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
		fragmentShader: `uniform vec3 tint; uniform vec3 ink; varying vec3 vN; varying vec3 vV; void main(){ float r = 1.0-abs(dot(normalize(vN),normalize(vV))); float k = smoothstep(0.72,0.86,r); float hi = smoothstep(0.35,0.3,r)*smoothstep(0.2,0.25,r)*0.25; vec3 c = mix(tint, ink, k); gl_FragColor = vec4(mix(c, vec3(1.0), hi), 0.16 + k*0.8 + hi); }`,
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
	});

/** A real (Poly Haven) model drawn in the ink style: flat Lambert colour from its own texture, pen outline, inked glass. */
export const InkModel: React.FC<{id: string; p?: V3; r?: V3; s?: number; ol?: number; tint?: string; glassTint?: string; hideGlass?: boolean}> = ({id, p, r, s = 1, ol = 0.3, tint, glassTint, hideGlass}) => {
	const src = useAsset(`gltf:${id}`, () => loadGLTF(id));
	const obj = useMemo(() => {
		if (!src) return null;
		const root = (src as THREE.Object3D).clone(true);
		const meshes: THREE.Mesh[] = [];
		root.traverse((o) => {
			if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
		});
		for (const m of meshes) {
			const old = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
			const glass = /glass/i.test(old.name) || ((old as THREE.MeshPhysicalMaterial).transmission ?? 0) > 0.2;
			if (glass) {
				m.material = glassInk(glassTint);
				m.visible = !hideGlass;
				m.castShadow = false;
				m.renderOrder = 2;
				continue;
			}
			m.material = new THREE.MeshLambertMaterial({map: old.map ?? null, color: tint ? new THREE.Color(tint) : old.color ?? new THREE.Color('#ffffff')});
			m.castShadow = true;
			if (ol > 0) {
				const h = new THREE.Mesh(m.geometry, getHull(ol, INK));
				m.add(h);
			}
		}
		return root;
	}, [src, ol, tint, glassTint, hideGlass]);
	if (!obj) return null;
	return <primitive object={obj} position={p} rotation={r} scale={s} />;
};

/** rounded box (soft corners) */
export const IRBox: React.FC<InkProps & {s: V3; rad?: number}> = ({s, rad = 0.03, ...pr}) => (
	<Ink geo={G(`rb${s}|${rad}`, () => roundedBox(s, Math.min(rad, Math.min(...s) / 2 - 1e-4)))} edge={60} ol={0.25} {...pr} />
);
/** surface of revolution from a profile [radius, y][] (bottles, glass, bulbs) */
export const ILathe: React.FC<InkProps & {pts: [number, number][]; seg?: number}> = ({pts, seg = 40, ...pr}) => (
	<Ink geo={G(`la${pts.join(';')}|${seg}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg))} edge={70} {...pr} />
);
/** a bent tube along a smooth curve through pts (wires, hair, coils, pipes) */
export const ITube: React.FC<InkProps & {pts: V3[]; rad?: number}> = ({pts, rad = 0.02, ...pr}) => {
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), Math.max(8, pts.length * 4), rad, 8, false), [JSON.stringify(pts), rad]);
	useLayoutEffect(() => () => geo.dispose(), [geo]);
	return <Ink geo={geo} edges={false} {...pr} />;
};

/** fat 3D arrow from a to b (shaft + cone head), drawn in ink */
export const Arrow: React.FC<{a: V3; b: V3; c?: string; rad?: number; head?: number}> = ({a, b, c = '#b6e23a', rad = 0.012, head}) => {
	const A = new THREE.Vector3(...a);
	const B = new THREE.Vector3(...b);
	const d = B.clone().sub(A);
	const len = d.length();
	if (len < 1e-4) return null;
	const h = head ?? Math.min(len * 0.45, rad * 5);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	const e = new THREE.Euler().setFromQuaternion(q);
	return (
		<group position={a} rotation={[e.x, e.y, e.z]}>
			<ICyl p={[0, (len - h) / 2, 0]} rt={rad} h={len - h} c={c} ol={0.35} edges={false} />
			<ICyl p={[0, len - h / 2, 0]} rt={0.0001} rb={rad * 2.4} h={h} c={c} ol={0.35} edges={false} />
		</group>
	);
};
