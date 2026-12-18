/**
 * "The Monster Under My Bed" sets: kids' bedrooms (each its own colours), and the monster pieces.
 * The monster is a bright, simple, cartoon Roblox-style creature built from blocks (THE BOOK: big, readable in one glance):
 * a dark furry head with glowing yellow eyes, sharp teeth, small horns, scars when it is hurt, long arms with white claws.
 * Dad's monster wears Mom's ring on one claw.
 */
import React from 'react';
import {V3} from '../../engine/roblox/Rbx';
import {B, glow, std} from '../town1/Sets';
import {G} from '../scarecrow/Glb';
import {MRoom, paper, planks} from '../mirror/Sets';

const PI = Math.PI;

export const BR = {w: 6.4, d: 5.6, h: 3.1};
/** the bed: head against the back wall, long side along z; the dark gap under it faces +x */
export const BED: V3 = [-1.6, 0, -1.0];
export const BED_TOP = 0.55;
/** where a kid lies (works with LIE + yaw PI/2, like The Covered Mirror) */
export const LIE_AT: V3 = [BED[0], BED_TOP, BED[2] - 0.2];
export const UNDER: V3 = [BED[0] + 0.35, 0.1, BED[2]];
export const DOOR: V3 = [BR.w / 2, 0, 1.5];

export const BedRoom: React.FC<{id: string; wall: string; wall2: string; floor: string; bed: string; blanket: string; night: boolean; empty?: boolean; marks?: boolean; door?: number; shake?: number}> = ({id, wall, wall2, floor, bed, blanket, night, empty, marks, door = 0, shake = 0}) => (
	<MRoom w={BR.w} d={BR.d} h={BR.h} wall={paper(`ub${id}`, wall, wall2, [4, 2])} floor={planks(`ub${id}`, floor, [4, 4])}>
		<group position={[Math.sin(shake * 97) * 0.02 * (shake > 0 ? 1 : 0), 0, 0]}>
			<G id="GothicBed_01" p={BED} yaw={0} tint={bed} />
			{/* the blanket (pulled back when the bed is empty) */}
			<B p={[BED[0], BED_TOP + 0.12, BED[2] + (empty ? 0.75 : 0.25)]} s={[1.05, 0.12, empty ? 0.5 : 1.35]} m={std(blanket, 0.9)} round={0.05} />
			<B p={[BED[0], BED_TOP + 0.14, BED[2] - 0.85]} s={[0.7, 0.12, 0.35]} m={std('#f4f2ec', 0.9)} round={0.05} />
		</group>
		{/* the dark gap under the bed */}
		<B p={[BED[0] - 0.3, 0.12, BED[2]]} s={[0.4, 0.22, 1.9]} m={std('#05050a', 1)} noShadow />
		<G id="ClassicNightstand_01" p={[BED[0] + 1.05, 0, -BR.d / 2 + 0.35]} />
		<G id="alarm_clock_01" p={[BED[0] + 1.05, 0.6, -BR.d / 2 + 0.35]} yaw={0.3} />
		<G id="hi_Carpet_1" p={[0.6, 0.01, 0.2]} tint={blanket} />
		<G id="hi_Bookshelf" p={[BR.w / 2 - 0.3, 0, -1.2]} yaw={-PI / 2} />
		<G id="drawer_cabinet" p={[1.4, 0, -BR.d / 2 + 0.35]} />
		<G id="fancy_picture_frame_01" p={[0.2, 1.9, -BR.d / 2 + 0.03]} />
		{/* window on the left wall */}
		<group position={[-BR.w / 2 + 0.02, 1.5, 1.0]} rotation={[0, PI / 2, 0]}>
			<B p={[0, 0, 0]} s={[1.3, 1.3, 0.06]} m={std('#f2efe8', 0.5)} noShadow />
			<mesh position={[0, 0, 0.035]} material={glow(night ? [0.05, 0.08, 0.22] : [1.6, 1.6, 1.5])}>
				<planeGeometry args={[1.18, 1.18]} />
			</mesh>
			<B p={[0, 0, 0.05]} s={[0.05, 1.2, 0.03]} m={std('#f2efe8', 0.5)} noShadow />
			<B p={[0, 0, 0.05]} s={[1.2, 0.05, 0.03]} m={std('#f2efe8', 0.5)} noShadow />
		</group>
		{/* door on the right wall */}
		<group position={[BR.w / 2 - 0.03, 0, DOOR[2]]}>
			<B p={[0, 1.08, 0]} s={[0.05, 2.2, 1.06]} m={std('#2a2420', 0.9)} noShadow />
			<group position={[0, 0, -0.5]} rotation={[0, -PI / 2 - door * 1.3, 0]}>
				<G id="hi_Door_1" p={[0.5, 0, 0]} yaw={0} />
			</group>
		</group>
		<G id="modern_ceiling_lamp_01" p={[0, BR.h - 0.5, 0]} />
		{marks && <ClawMarks p={[BED[0] + 0.9, 0.012, BED[2] + 0.2]} />}
	</MRoom>
);

/** black claw scratches on the floor next to the bed */
export const ClawMarks: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		{[0, 1, 2].map((s) =>
			[-0.12, 0, 0.12].map((dz, i) => (
				<B key={`${s}${i}`} p={[0.15 + s * 0.38, 0, s * 0.5 - 0.5 + dz]} s={[0.5, 0.006, 0.035]} r={[0, 0.5 + s * 0.2, 0]} m={std('#141010', 1)} noShadow />
			)),
		)}
	</group>
);

const gold = () => std('#e8b830', 0.25, 0.9);
/** the ring */
export const Ring: React.FC<{p: V3; s?: number; r?: V3}> = ({p, s = 1, r = [PI / 2, 0, 0]}) => (
	<mesh position={p} rotation={r} scale={s} material={gold()} castShadow>
		<torusGeometry args={[0.05, 0.014, 12, 28]} />
	</mesh>
);

/** monster head (origin = head centre). eyes: glow (scary) / sad (soft, half-shut) / off; mouth 0 shut .. 1 open */
export interface MonO {
	eyes?: 'glow' | 'sad' | 'off' | 'red';
	mouth?: number;
	scars?: boolean;
	fur?: string;
	look?: number;
	dim?: number;
}
export const MonHead: React.FC<{p: V3; yaw?: number; s?: number; o?: MonO}> = ({p, yaw = 0, s = 1, o = {}}) => {
	const fur = o.fur ?? '#3a2c4a';
	const eyes = o.eyes ?? 'glow';
	const dim = o.dim ?? 1;
	const ec: [number, number, number] = eyes === 'red' ? [3.2 * dim, 0.25 * dim, 0.15 * dim] : [3.0 * dim, 2.3 * dim, 0.4 * dim];
	const mouth = o.mouth ?? 0;
	return (
		<group position={p} rotation={[0, yaw, 0]} scale={s}>
			<B p={[0, 0, 0]} s={[1.0, 0.75, 0.8]} m={std(fur, 0.95)} round={0.18} />
			{/* brow ridge */}
			<B p={[0, 0.2, 0.36]} s={[0.92, 0.12, 0.14]} m={std('#2a1f36', 0.95)} round={0.05} r={[0.15, 0, 0]} />
			{/* horns */}
			{[-1, 1].map((x) => (
				<mesh key={x} position={[x * 0.36, 0.44, 0]} rotation={[0, 0, -x * 0.5]} material={std('#d8ccb4', 0.6)}>
					<coneGeometry args={[0.08, 0.32, 10]} />
				</mesh>
			))}
			{/* eyes */}
			{eyes !== 'off' &&
				[-1, 1].map((x) => (
					<group key={x} position={[x * 0.22, 0.08, 0.38]}>
						<mesh material={glow(ec)}>
							<sphereGeometry args={[0.11, 18, 14]} />
						</mesh>
						<mesh position={[(o.look ?? 0) * 0.03, 0, 0.09]} scale={eyes === 'sad' ? [0.6, 0.6, 0.4] : [0.3, 0.9, 0.4]} material={std('#050505', 0.5)}>
							<sphereGeometry args={[0.07, 12, 10]} />
						</mesh>
						{/* lids: sad = drooping upper lids */}
						{eyes === 'sad' && <B p={[0, 0.07, 0.04]} s={[0.25, 0.1, 0.2]} r={[0, 0, x * 0.3]} m={std(fur, 0.95)} noShadow />}
					</group>
				))}
			{/* mouth + teeth */}
			<B p={[0, -0.2 - mouth * 0.06, 0.39]} s={[0.62, 0.06 + mouth * 0.16, 0.06]} m={std('#1a0508', 0.9)} noShadow />
			{Array.from({length: 7}, (_, i) => (
				<mesh key={i} position={[-0.27 + i * 0.09, -0.15, 0.42]} rotation={[PI, 0, 0]} material={std('#f4f0e4', 0.4)}>
					<coneGeometry args={[0.035, 0.12, 6]} />
				</mesh>
			))}
			{Array.from({length: 6}, (_, i) => (
				<mesh key={`l${i}`} position={[-0.23 + i * 0.09, -0.26 - mouth * 0.14, 0.42]} material={std('#f4f0e4', 0.4)}>
					<coneGeometry args={[0.03, 0.1, 6]} />
				</mesh>
			))}
			{/* scars */}
			{o.scars && (
				<>
					<B p={[-0.2, 0.25, 0.41]} s={[0.04, 0.4, 0.02]} r={[0, 0, 0.6]} m={std('#d86a7a', 0.7)} noShadow />
					<B p={[0.3, -0.02, 0.405]} s={[0.04, 0.3, 0.02]} r={[0, 0, -0.4]} m={std('#d86a7a', 0.7)} noShadow />
					<B p={[0.45, 0.15, 0.2]} s={[0.02, 0.35, 0.04]} r={[0.5, 0, 0]} m={std('#d86a7a', 0.7)} noShadow />
					<B p={[-0.1, -0.33, 0.39]} s={[0.25, 0.03, 0.02]} r={[0, 0, 0.2]} m={std('#d86a7a', 0.7)} noShadow />
				</>
			)}
		</group>
	);
};
/** monster arm reaching out along +z from p (hand at the end): claws, the ring on the middle claw */
export const MonArm: React.FC<{p: V3; yaw?: number; len?: number; ring?: boolean; fur?: string; curl?: number; scars?: boolean}> = ({p, yaw = 0, len = 0.8, ring, fur = '#3a2c4a', curl = 0, scars}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0, len / 2]} s={[0.22, 0.2, len]} m={std(fur, 0.95)} round={0.06} />
		{scars && <B p={[0, 0.105, len * 0.5]} s={[0.04, 0.01, 0.3]} r={[0, 0.5, 0]} m={std('#d86a7a', 0.7)} noShadow />}
		<B p={[0, 0, len + 0.1]} s={[0.3, 0.16, 0.22]} m={std(fur, 0.95)} round={0.06} />
		{[-1, 0, 1].map((i) => (
			<group key={i} position={[i * 0.09, -0.02, len + 0.21]} rotation={[PI / 2 + curl, 0, 0]}>
				<mesh position={[0, 0.09, 0]} material={std('#ece6d6', 0.4)}>
					<coneGeometry args={[0.03, 0.2, 8]} />
				</mesh>
				{ring && i === 0 && <Ring p={[0, 0.03, 0]} s={0.75} r={[0, 0, 0]} />}
			</group>
		))}
	</group>
);
/** the monster lying under a bed: head toward +x (looking out of the gap) */
export const UnderMon: React.FC<{p: V3; o?: MonO; s?: number; arms?: boolean; ring?: boolean}> = ({p, o, s = 0.55, arms, ring}) => (
	<group position={p}>
		<MonHead p={[0.42, 0.02, 0]} yaw={PI / 2} s={s} o={o} />
		<B p={[-0.35, 0, 0]} s={[0.8, 0.26, 0.7]} m={std(o?.fur ?? '#3a2c4a', 0.95)} round={0.1} />
		{arms && (
			<>
				<MonArm p={[0.2, -0.06, -0.28]} yaw={PI / 2} len={0.45} ring={ring} fur={o?.fur} scars={o?.scars} />
				<MonArm p={[0.2, -0.06, 0.28]} yaw={PI / 2} len={0.4} fur={o?.fur} scars={o?.scars} />
			</>
		)}
	</group>
);
