/**
 * Indoor set: a 1930s army office. Desk, map, door, window light, filing cabinet.
 * The room is open towards +z (where the camera usually is).
 */
import React from 'react';
import * as THREE from 'three';
import {InkBox, InkCyl, InkPlane} from '../three/Ink';
import {canvasTexture, paintedWallTexture, paperTexture, plankTexture} from '../three/materials';
import {INK} from '../draw/util';

const W = 8; // room width (x)
const D = 8; // room depth (z)
const H = 3.4; // ceiling height

const mapTexture = () =>
	canvasTexture('wa-map', 768, 512, (ctx, w, h) => {
		ctx.fillStyle = '#e9dcb5';
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = '#9cc6d8';
		ctx.fillRect(0, 0, w * 0.22, h);
		// a simple Western-Australia-ish coastline blob
		ctx.beginPath();
		ctx.moveTo(w * 0.24, h * 0.12);
		ctx.bezierCurveTo(w * 0.4, h * 0.02, w * 0.62, h * 0.06, w * 0.95, h * 0.04);
		ctx.lineTo(w * 0.95, h * 0.96);
		ctx.bezierCurveTo(w * 0.7, h * 0.9, w * 0.45, h * 0.98, w * 0.3, h * 0.86);
		ctx.bezierCurveTo(w * 0.18, h * 0.66, w * 0.26, h * 0.4, w * 0.2, h * 0.3);
		ctx.closePath();
		ctx.fillStyle = '#d9c48a';
		ctx.fill();
		ctx.strokeStyle = INK;
		ctx.lineWidth = 6;
		ctx.stroke();
		ctx.font = '54px "Permanent Marker"';
		ctx.fillStyle = INK;
		ctx.textAlign = 'center';
		ctx.fillText('WESTERN AUSTRALIA', w * 0.6, h * 0.22);
		// red pins + emu tracks (little arrows)
		const pins = [
			[0.45, 0.55],
			[0.55, 0.62],
			[0.5, 0.7],
			[0.62, 0.5],
			[0.4, 0.66],
		];
		for (const [x, y] of pins) {
			ctx.beginPath();
			ctx.arc(w * x, h * y, 13, 0, Math.PI * 2);
			ctx.fillStyle = '#c0392b';
			ctx.fill();
			ctx.stroke();
		}
		ctx.font = '40px "Permanent Marker"';
		ctx.fillStyle = '#c0392b';
		ctx.fillText('EMUS!!', w * 0.55, h * 0.84);
		ctx.strokeStyle = '#c0392b';
		ctx.lineWidth = 6;
		ctx.beginPath();
		ctx.ellipse(w * 0.51, h * 0.6, 120, 80, 0, 0, Math.PI * 2);
		ctx.stroke();
	});

export const Office: React.FC<{children?: React.ReactNode; lightsWarm?: boolean}> = ({children}) => {
	const wall = paintedWallTexture('#e8dcbf', '#56714e', 0.32, 3);
	const sideWall = paintedWallTexture('#e8dcbf', '#56714e', 0.32, 3);
	const floor = plankTexture('#9a6a3e', [4, 4]);
	const door = paperTexture('door-sign', [{text: 'MAJOR', size: 40, y: 70, font: 'sans'}, {text: 'MEREDITH', size: 50, y: 130, font: 'sans'}], {w: 400, h: 170, bg: '#cfe0e6'});
	const calendar = paperTexture('calendar', [{text: 'NOVEMBER', size: 54, y: 80, font: 'sans', color: '#b3261e'}, {text: '1932', size: 120, y: 230, font: 'sans'}], {w: 360, h: 300, border: true});
	return (
		<group>
			<hemisphereLight args={['#fff4dc', '#5a4632', 1.25]} />
			<directionalLight position={[-6, 5, 3]} intensity={1.5} color="#fff0d0" />
			<pointLight position={[0, 2.9, 0.5]} intensity={6} distance={9} color="#ffe1a8" />
			<ambientLight intensity={0.3} />
			{/* floor */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
				<planeGeometry args={[W, D]} />
				<meshToonMaterial map={floor} gradientMap={undefined} />
			</mesh>
			{/* walls */}
			<mesh position={[0, H / 2, -D / 2]}>
				<planeGeometry args={[W, H]} />
				<meshToonMaterial map={wall} />
			</mesh>
			<mesh position={[-W / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
				<planeGeometry args={[D, H]} />
				<meshToonMaterial map={sideWall} />
			</mesh>
			<mesh position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
				<planeGeometry args={[D, H]} />
				<meshToonMaterial map={sideWall} />
			</mesh>
			<mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[W, D]} />
				<meshToonMaterial color="#d8cdb4" side={THREE.DoubleSide} />
			</mesh>
			{/* window on the left wall, with bright glass and a sunbeam on the floor */}
			<group position={[-W / 2 + 0.02, 1.9, -1.2]} rotation={[0, Math.PI / 2, 0]}>
				<InkBox size={[1.8, 1.5, 0.06]} color="#fff7dc" basic outline={0.04} />
				<InkBox size={[0.06, 1.5, 0.08]} color="#6b4a2b" outline={0.01} />
				<InkBox size={[1.8, 0.06, 0.08]} color="#6b4a2b" outline={0.01} />
			</group>
			<mesh rotation={[-Math.PI / 2, 0, -0.5]} position={[-2.2, 0.012, -0.6]}>
				<planeGeometry args={[2.2, 1.6]} />
				<meshBasicMaterial color="#fff2c4" transparent opacity={0.35} depthWrite={false} />
			</mesh>
			{/* map, calendar, door */}
			<InkPlane w={2.1} h={1.4} position={[-1.6, 2.1, -D / 2 + 0.02]} map={mapTexture()} border={0.04} />
			<InkPlane w={0.6} h={0.5} position={[0.7, 2.2, -D / 2 + 0.02]} map={calendar} border={0.02} />
			<group position={[2.4, 0, -D / 2 + 0.05]}>
				<InkBox size={[1.1, 2.2, 0.08]} position={[0, 1.1, 0]} color="#7a5232" outline={0.04} />
				<InkPlane w={0.8} h={0.34} position={[0, 1.6, 0.05]} map={door} border={0.02} />
				<InkCyl r={0.05} h={0.08} position={[-0.42, 1.05, 0.08]} rotation={[Math.PI / 2, 0, 0]} color="#d4af37" />
			</group>
			{/* filing cabinet */}
			<group position={[-3.2, 0, -3.3]}>
				<InkBox size={[0.7, 1.4, 0.7]} position={[0, 0.7, 0]} color="#6e7b70" outline={0.03} />
				{[0.35, 0.75, 1.15].map((y) => (
					<InkBox key={y} size={[0.25, 0.05, 0.05]} position={[0, y, 0.37]} color="#c8c8c8" outline={0.01} />
				))}
			</group>
			{/* hanging lamp */}
			<InkCyl r={0.01} h={0.6} position={[0, H - 0.3, 0.5]} color="#222" outline={0} />
			<InkCyl r={0.38} r2={0.08} h={0.26} position={[0, H - 0.68, 0.5]} color="#3f5f45" outline={0.02} />
			<mesh position={[0, H - 0.82, 0.5]}>
				<sphereGeometry args={[0.1, 16, 8]} />
				<meshBasicMaterial color="#fff6d0" toneMapped={false} />
			</mesh>
			{children}
		</group>
	);
};

/** Big wooden desk with papers, phone and lamp. Top surface is at y = 0.82. */
export const Desk: React.FC<{position?: [number, number, number]; children?: React.ReactNode}> = ({position = [0, 0, 0], children}) => (
	<group position={position}>
		<InkBox size={[2.3, 0.1, 1.1]} position={[0, 0.82, 0]} color="#7a5232" outline={0.025} />
		<InkBox size={[0.6, 0.77, 1.0]} position={[-0.8, 0.385, 0]} color="#6b4629" outline={0.025} />
		<InkBox size={[0.6, 0.77, 1.0]} position={[0.8, 0.385, 0]} color="#6b4629" outline={0.025} />
		{[0.25, 0.55].map((y) => (
			<InkBox key={y} size={[0.3, 0.04, 0.04]} position={[0.8, y, 0.52]} color="#d4af37" outline={0.008} />
		))}
		{/* papers */}
		<InkBox size={[0.4, 0.02, 0.5]} position={[-0.75, 0.88, 0.1]} rotation={[0, 0.2, 0]} color="#f7f1df" outline={0.008} />
		<InkBox size={[0.4, 0.04, 0.5]} position={[-0.7, 0.9, -0.2]} rotation={[0, -0.1, 0]} color="#efe6cc" outline={0.008} />
		{/* desk lamp */}
		<InkCyl r={0.14} h={0.05} position={[0.85, 0.9, -0.25]} color="#3f5f45" outline={0.015} />
		<InkCyl r={0.02} h={0.4} position={[0.85, 1.1, -0.25]} color="#3f5f45" outline={0.01} />
		<InkCyl r={0.2} r2={0.05} h={0.16} position={[0.78, 1.3, -0.2]} rotation={[0, 0, 0.5]} color="#3f5f45" outline={0.015} />
		{/* candlestick telephone */}
		<InkCyl r={0.09} h={0.04} position={[0.45, 0.89, -0.3]} color="#1d1a16" outline={0.01} />
		<InkCyl r={0.025} h={0.32} position={[0.45, 1.05, -0.3]} color="#1d1a16" outline={0.01} />
		<InkCyl r={0.05} r2={0.07} h={0.06} position={[0.45, 1.23, -0.3]} color="#1d1a16" outline={0.01} />
		{children}
	</group>
);
