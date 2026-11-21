/**
 * A 2D drawing standing inside the 3D world (a "cardboard cut-out" that turns to face the camera).
 * This is how flat cartoon characters live in 3D rooms - the core look of this style.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {EmuState, EMU_H, EMU_W, drawEmu} from '../draw/emu';
import {PERSON_H, PERSON_W, PersonLook, PersonState, drawPerson} from '../draw/person';
import {useCam, V3} from './Camera';

interface SpriteProps {
	position: V3;
	/** height in metres (feet to top of canvas) */
	height?: number;
	flip?: boolean;
	canvasW: number;
	canvasH: number;
	draw: (ctx: CanvasRenderingContext2D, frame: number) => void;
	shadow?: boolean;
	faceCamera?: boolean;
	/** draw on top of everything (for close-ups that clip through scenery) */
	renderOrder?: number;
}

export const Sprite: React.FC<SpriteProps> = ({position, height = 2.1, flip, canvasW, canvasH, draw, shadow = true, faceCamera = true, renderOrder}) => {
	const frame = useCurrentFrame();
	const cam = useCam();
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = canvasW;
		c.height = canvasH;
		return c;
	}, [canvasW, canvasH]);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		t.minFilter = THREE.LinearMipmapLinearFilter;
		return t;
	}, [canvas]);

	draw(canvas.getContext('2d')!, frame);
	tex.needsUpdate = true;

	const w = (height * canvasW) / canvasH;
	const yaw = faceCamera ? Math.atan2(cam.pos[0] - position[0], cam.pos[2] - position[2]) : 0;
	return (
		<group position={position}>
			{shadow && (
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
					<circleGeometry args={[w * 0.42, 32]} />
					<meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
				</mesh>
			)}
			<group rotation={[0, yaw, 0]}>
				<mesh position={[0, height / 2, 0]} scale={[flip ? -1 : 1, 1, 1]} renderOrder={renderOrder}>
					<planeGeometry args={[w, height]} />
					<meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
				</mesh>
			</group>
		</group>
	);
};

/** A cartoon person standing in the world. `state` can be a function of the shot's frame. */
export const Person: React.FC<{
	look: PersonLook;
	state: PersonState | ((f: number) => PersonState);
	position: V3;
	height?: number;
	seed?: number;
	flip?: boolean;
	shadow?: boolean;
}> = ({look, state, position, height = 2.0, seed = 1, flip, shadow}) => (
	<Sprite
		position={position}
		height={height}
		flip={flip}
		shadow={shadow}
		canvasW={PERSON_W}
		canvasH={PERSON_H}
		draw={(ctx, f) => drawPerson(ctx, look, typeof state === 'function' ? state(f) : state, f, seed)}
	/>
);

export const Emu: React.FC<{
	state: EmuState | ((f: number) => EmuState);
	position: V3;
	height?: number;
	seed?: number;
	flip?: boolean;
}> = ({state, position, height = 2.0, seed = 1, flip}) => (
	<Sprite
		position={position}
		height={height}
		flip={flip}
		canvasW={EMU_W}
		canvasH={EMU_H}
		draw={(ctx, f) => drawEmu(ctx, typeof state === 'function' ? state(f) : state, f, seed)}
	/>
);
