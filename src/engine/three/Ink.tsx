/**
 * Basic 3D shapes with a cartoon ink outline (the "inverted hull" trick:
 * a slightly bigger black copy drawn inside-out behind the real shape).
 */
import React from 'react';
import * as THREE from 'three';
import {INK} from '../draw/util';
import {getToonGradient} from './materials';

type V3 = [number, number, number];

interface Common {
	position?: V3;
	rotation?: V3;
	color?: string;
	map?: THREE.Texture;
	outline?: number;
	emissive?: string;
	emissiveIntensity?: number;
	/** skip the toon shading (for glowing things like lamps) */
	basic?: boolean;
	children?: React.ReactNode;
}

export const Toon: React.FC<{color?: string; map?: THREE.Texture; emissive?: string; emissiveIntensity?: number; side?: THREE.Side}> = ({color = '#ffffff', map, emissive, emissiveIntensity, side}) => (
	<meshToonMaterial color={color} map={map ?? null} gradientMap={getToonGradient()} emissive={emissive ?? '#000000'} emissiveIntensity={emissiveIntensity ?? 1} side={side ?? THREE.FrontSide} />
);

const Mat: React.FC<Common> = ({color, map, emissive, emissiveIntensity, basic}) =>
	basic ? <meshBasicMaterial color={color} map={map ?? null} toneMapped={false} /> : <Toon color={color} map={map} emissive={emissive} emissiveIntensity={emissiveIntensity} />;

const Hull = () => <meshBasicMaterial color={INK} side={THREE.BackSide} />;

export const InkBox: React.FC<Common & {size: V3}> = (p) => {
	const o = p.outline ?? 0.02;
	const [x, y, z] = p.size;
	return (
		<group position={p.position} rotation={p.rotation}>
			<mesh>
				<boxGeometry args={p.size} />
				<Mat {...p} />
			</mesh>
			{o > 0 && (
				<mesh scale={[(x + o * 2) / x, (y + o * 2) / y, (z + o * 2) / z]}>
					<boxGeometry args={p.size} />
					<Hull />
				</mesh>
			)}
			{p.children}
		</group>
	);
};

export const InkCyl: React.FC<Common & {r: number; r2?: number; h: number; seg?: number}> = (p) => {
	const o = p.outline ?? 0.02;
	const r2 = p.r2 ?? p.r;
	return (
		<group position={p.position} rotation={p.rotation}>
			<mesh>
				<cylinderGeometry args={[r2, p.r, p.h, p.seg ?? 24]} />
				<Mat {...p} />
			</mesh>
			{o > 0 && (
				<mesh scale={[(p.r + o) / p.r, (p.h + o * 2) / p.h, (p.r + o) / p.r]}>
					<cylinderGeometry args={[r2, p.r, p.h, p.seg ?? 24]} />
					<Hull />
				</mesh>
			)}
			{p.children}
		</group>
	);
};

export const InkBlob: React.FC<Common & {r: number; scale?: V3; detail?: number}> = (p) => {
	const o = p.outline ?? 0.03;
	const s = p.scale ?? [1, 1, 1];
	const k = (p.r + o) / p.r;
	return (
		<group position={p.position} rotation={p.rotation} scale={s}>
			<mesh>
				<icosahedronGeometry args={[p.r, p.detail ?? 1]} />
				<meshLambertMaterial color={p.color} flatShading />
			</mesh>
			<mesh scale={[k, k, k]}>
				<icosahedronGeometry args={[p.r, p.detail ?? 1]} />
				<Hull />
			</mesh>
		</group>
	);
};

/** A flat picture (sign, paper, poster) with a thin ink border. */
export const InkPlane: React.FC<Common & {w: number; h: number; border?: number}> = (p) => {
	const b = p.border ?? 0.015;
	return (
		<group position={p.position} rotation={p.rotation}>
			{b > 0 && (
				<mesh position={[0, 0, -0.002]}>
					<planeGeometry args={[p.w + b * 2, p.h + b * 2]} />
					<meshBasicMaterial color={INK} />
				</mesh>
			)}
			<mesh>
				<planeGeometry args={[p.w, p.h]} />
				{p.basic ? <meshBasicMaterial map={p.map ?? null} color={p.color ?? '#ffffff'} toneMapped={false} /> : <Toon map={p.map} color={p.color ?? '#ffffff'} />}
			</mesh>
		</group>
	);
};
