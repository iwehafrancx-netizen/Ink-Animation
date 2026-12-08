/**
 * Scene builders + the story state of the farm over time (what hangs on the washing line, handprints, trainers on the
 * porch, the gate), so every shot only says time of day + where to look.
 */
import React from 'react';
import {Cast, LS, Post, WT, cl, sm, SHOE_WIN} from './core';
import {Farm, FarmOpts, isNight, LineItem, Tod, HOUSE} from './World';
import {G} from './Glb';
import {Town, TownOpts} from './Town';

type V3 = [number, number, number];
const PI = Math.PI;
const T_WIND = LS('n034');
const T_REHANG = LS('n053');
const T_VEST = WT('n064', 'hung');
const T_VEST7 = WT('n064', 'drew');
const T_VESTR = WT('n066', 'wrote');
const T_GRAB = WT('n100', 'pulled');
const T_SHIRTS = WT('n053', 'shirts') + 0.15;
const T_SOCKS = WT('n053', 'socks') + 0.15;
const T_GIANT = WT('n053', 'giant') + 0.15;
/** Leo pegs the Ronaldo shirt ("his old football shirt"), takes it off ("took"), hangs it back ("hung") */
export const T_HANG7 = WT('n053', 'his') + 0.25;
export const T_OFF7 = WT('n057', 'took') + 0.35;
export const T_ON7 = WT('n057', 'hung') + 0.35;
const T_PRINTS = LS('n031');
const T_TRAIN_GONE = LS('n032');
const T_TRAIN_BACK = LS('n141');
SHOE_WIN.t0 = T_TRAIN_GONE;
SHOE_WIN.t1 = T_TRAIN_BACK;

/** what hangs on the washing line at time t */
export const washingAt = (t: number): LineItem[] => {
	const base: LineItem[] = [
		{kind: 'shirt', u: 0.12},
		{kind: 'socks', u: 0.28},
		{kind: 'towel', u: 0.42},
		{kind: 'pants', u: 0.6},
		{kind: 'sheet', u: 0.83},
	];
	if (t < T_WIND + 1.5) return base;
	if (t < T_REHANG) {
		// the wind takes them one by one
		const gone = Math.floor((t - T_WIND - 1.5) / 0.6);
		return base.map((b, i) => ({...b, gone: i <= gone}));
	}
	// hung back up one by one as the voice names them; Leo takes the Ronaldo shirt off and puts it back (n057)
	const out: LineItem[] = [];
	if (t >= T_SHIRTS) out.push({kind: 'shirt', u: 0.1});
	if (t >= T_SOCKS) out.push({kind: 'socks', u: 0.24});
	if (t >= T_GIANT) out.push({kind: 'pants', u: 0.36});
	if (t >= T_HANG7 && t < T_GRAB - 0.12 && !(t >= T_OFF7 && t < T_ON7)) out.push({kind: 'ronaldo', u: 0.5});
	out.push({kind: 'towel', u: 0.95});
	if (t >= T_VEST && t < LS('n089')) out.push({kind: t < T_VEST7 ? 'vest' : t < T_VESTR ? 'vest7' : 'vestR', u: 0.8});
	return out;
};
/** Leo's white trainers left on the porch */
export const Trainers: React.FC<{p?: V3; yaw?: number; straw?: boolean}> = ({p = [-1.6, HOUSE.floor + 0.02, HOUSE.z1 + 0.6], yaw = 0.3, straw}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		{[-0.09, 0.09].map((x, i) => (
			<group key={i} position={[x, 0, i * 0.04]} rotation={[0, i * 0.2, 0]}>
				<mesh position={[0, 0.045, 0]} castShadow>
					<boxGeometry args={[0.1, 0.09, 0.27]} />
					<meshStandardMaterial color="#f4f4f0" roughness={0.6} />
				</mesh>
				<mesh position={[0, 0.012, 0]}>
					<boxGeometry args={[0.11, 0.025, 0.28]} />
					<meshStandardMaterial color="#c83a30" roughness={0.6} />
				</mesh>
				{straw && (
					<mesh position={[0, 0.1, -0.05]} rotation={[0.4, 0, 0.3]}>
						<cylinderGeometry args={[0.006, 0.006, 0.16, 3]} />
						<meshStandardMaterial color="#e2bd5a" />
					</mesh>
				)}
			</group>
		))}
	</group>
);
const porchAt = (t: number) => {
	const out: React.ReactNode[] = [<G key="rock" id="Rockingchair_01" p={[2.3, HOUSE.floor, HOUSE.z1 + 1.4]} yaw={0} />];
	if (t < T_TRAIN_GONE || t >= T_TRAIN_BACK) out.push(<Trainers key="tr" straw={t >= T_TRAIN_BACK} />);
	return out;
};
export interface FarmShotOpts extends Partial<Omit<FarmOpts, 't' | 'tod' | 'focus'>> {
	hide?: string[];
	extra?: (t: number) => React.ReactNode;
	sat?: number;
}
/** a farm shot: time of day + where to look; story state comes from the time */
export const farm = (tod: Tod, focus: V3, o: FarmShotOpts = {}) => (t: number) => {
	const night = isNight(tod);
	return (
		<>
			<Farm
				t={t}
				tod={tod}
				focus={focus}
				washing={washingAt(t)}
				{...o}
				house={{prints: t >= T_PRINTS && t < LS('n034'), porch: porchAt(t), lamps: night ? 1 : 0.35, ...o.house}}
			>
				<Cast pl="farm" t={t} night={night} hide={o.hide} />
				{o.extra?.(t)}
				{o.children}
			</Farm>
			<Post night={night} sat={o.sat} />
		</>
	);
};
export const town = (tod: Tod, focus: V3, o: Partial<TownOpts> & {hide?: string[]; extra?: (t: number) => React.ReactNode} = {}) => (t: number) => {
	const night = isNight(tod);
	return (
		<>
			<Town t={t} tod={tod} focus={focus} {...o}>
				<Cast pl="town" t={t} night={night} hide={o.hide} />
				{o.extra?.(t)}
			</Town>
			<Post night={night} />
		</>
	);
};
/** 0..1 ramp between two times (smooth) */
export const ramp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
export const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
void PI;
