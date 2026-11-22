/**
 * Flat cartoon actors living in the realistic 3D world.
 * Each actor is a canvas drawing on a plane that turns (yaw only) to face the camera,
 * casts a REAL shadow from the sun (alpha-tested silhouette) plus a soft contact shadow,
 * and can be tinted to match the scene light (warm lantern, sunset...).
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {EMU_H, EMU_W, EmuState, drawEmu} from '../draw/emu';
import {SLook, SM_H, SM_W, SState, drawStickman} from '../draw/stickman';
import {useCam} from '../three/Camera';
import {softDisc} from './tex';

type V3 = [number, number, number];

const Billboard: React.FC<{
	position: V3;
	height: number;
	cw: number;
	ch: number;
	draw: (ctx: CanvasRenderingContext2D, f: number) => void;
	flip?: boolean;
	tint?: string;
	shadow?: number;
	castShadow?: boolean;
	yawOffset?: number;
}> = ({position, height, cw, ch, draw, flip, tint = '#ffffff', shadow = 0.5, castShadow = true, yawOffset = 0}) => {
	const frame = useCurrentFrame();
	const cam = useCam();
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = cw;
		c.height = ch;
		return c;
	}, [cw, ch]);
	const map = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [canvas]);
	draw(canvas.getContext('2d')!, frame);
	map.needsUpdate = true;
	const w = (height * cw) / ch;
	const yaw = Math.atan2(cam.pos[0] - position[0], cam.pos[2] - position[2]) + yawOffset;
	return (
		<group position={position}>
			{shadow > 0 && (
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[w * 0.8, w * 0.42, 1]}>
					<planeGeometry args={[1, 1]} />
					<meshBasicMaterial map={softDisc('rgba(0,0,0,0.75)', 'contact')} transparent opacity={shadow} depthWrite={false} />
				</mesh>
			)}
			<group rotation={[0, yaw, 0]}>
				<mesh position={[0, height / 2, 0]} scale={[flip ? -1 : 1, 1, 1]} castShadow={castShadow}>
					<planeGeometry args={[w, height]} />
					<meshBasicMaterial map={map} color={tint} transparent alphaTest={0.5} side={THREE.DoubleSide} toneMapped={false} />
				</mesh>
			</group>
		</group>
	);
};

export const Stick: React.FC<{
	look: SLook;
	state: SState | ((f: number) => SState);
	position: V3;
	height?: number;
	seed?: number;
	flip?: boolean;
	tint?: string;
	shadow?: number;
}> = ({look, state, position, height = 2.0, seed = 1, flip, tint, shadow}) => (
	<Billboard
		position={position}
		height={height}
		cw={SM_W}
		ch={SM_H}
		flip={flip}
		tint={tint}
		shadow={shadow}
		draw={(ctx, f) => drawStickman(ctx, look, typeof state === 'function' ? state(f) : state, f, seed)}
	/>
);

export const EmuR: React.FC<{
	state: EmuState | ((f: number) => EmuState);
	position: V3;
	height?: number;
	seed?: number;
	flip?: boolean;
	tint?: string;
	shadow?: number;
}> = ({state, position, height = 2.2, seed = 1, flip, tint, shadow}) => (
	<Billboard
		position={position}
		height={height}
		cw={EMU_W}
		ch={EMU_H}
		flip={flip}
		tint={tint}
		shadow={shadow}
		draw={(ctx, f) => drawEmu(ctx, typeof state === 'function' ? state(f) : state, f, seed)}
	/>
);
