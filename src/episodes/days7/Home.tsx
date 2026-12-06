/**
 * 7 Days: Leo's home (bedroom, dining room) and the town street + park (Speed Short sets).
 * Intro (0 - 71 s) and the ending (851 - 885 s) are blocked here; other days add their town things via TOWN_EXTRAS.
 */
import React from 'react';
import * as THREE from 'three';
import {FACES, V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {BED, Bedroom, Dining, Dog, RoomLights, Sky, TABLE_TOP, Town, WELL, LAMPS} from '../speed/SpeedSets';
import {
	ALL, BARK, BARK2, BARK_SIT, Cast, MONSTER2, CHEER, circle, cl, d, drone, f, FLOOR, FPS, HANDS_HIPS, HOLD_HAND_L, HOLD_HAND_R, HUG_SELF, HUNCH, k, LIE, LOOK_DOWN, LOOK_UP,
	LS, mv, onA, onP, onTwo, PI, POINT, Post, reg, S, SCARED, SIT, sm, st, tn, W, WAVE, WE, WT, MONSTER, GRAB, LE, SH,
	ROOM_BOX, run,
} from './core';
ROOM_BOX.bed = [[-3.1, 0.35, -2.85], [3.1, 3.0, 2.9]];

// ---------------------------------------------------------------- scenes
export const TOWN_EXTRAS: ((t: number, day: boolean) => React.ReactNode)[] = [];
/** the red marker writing on Leo's wall (gone in the ending) */
const wallTex = () => ctex('d7wall', 512, 300, (c, Wd, Ht) => {
	c.clearRect(0, 0, Wd, Ht);
	c.strokeStyle = 'rgba(200,20,24,0.95)';
	c.fillStyle = 'rgba(200,20,24,0.95)';
	c.lineCap = 'round';
	c.lineJoin = 'round';
	c.font = 'bold 54px "Comic Sans MS", "Marker Felt", sans-serif';
	c.textAlign = 'left';
	c.fillText('7 DAYS.', 26, 70);
	c.fillText('7 PEOPLE.', 26, 140);
	c.fillText('THEN YOU.', 26, 210);
	// drips
	for (const [x, y, l] of [[60, 74, 30], [150, 144, 22], [230, 214, 40], [100, 214, 18]]) {
		c.lineWidth = 5;
		c.beginPath();
		c.moveTo(x, y);
		c.lineTo(x, y + l);
		c.stroke();
	}
	// little goal + big 7
	c.lineWidth = 6;
	c.strokeRect(330, 120, 120, 70);
	for (let i = 1; i < 6; i++) {
		c.lineWidth = 2;
		c.beginPath();
		c.moveTo(330 + i * 20, 120);
		c.lineTo(330 + i * 20, 190);
		c.stroke();
	}
	c.font = 'bold 120px "Comic Sans MS", sans-serif';
	c.fillText('7', 360, 108);
});
export const WallWriting: React.FC = () => (
	<mesh position={[-0.55, 2.05, -2.89]} material={mat('d7wallm', () => new THREE.MeshStandardMaterial({map: wallTex(), transparent: true, roughness: 0.9}))}>
		<planeGeometry args={[1.75, 1.03]} />
	</mesh>
);
const BED_DOG: V3 = [0.95, 0, -1.95];
export const BedScene: React.FC<{t: number; night: boolean; writing: boolean; dog?: 'nice' | 'creepy' | 'sleep' | 'none'; dogLook?: number}> = ({t, night, writing, dog = 'none', dogLook = 0}) => (
	<>
		<RoomLights night={night} focus={[-0.4, 1, -1.4]} lamp={night ? 0.7 : 0.5} />
		{night && <pointLight position={[1.6, 2.2, -1.2]} color="#8aa0f0" intensity={4} distance={7} decay={1.3} />}
		{dog === 'creepy' && <pointLight position={[BED_DOG[0] - 0.9, 1.0, BED_DOG[2] + 0.25]} color="#ff2a1a" intensity={0.4} distance={1.8} decay={1.8} />}
		<Bedroom night={night}>
			<B p={[-0.25, 0.66, BED.z]} s={[1.35, 0.12, 1.14]} m={std('#3f6fb8', 0.8)} round={0.04} />
			{writing && <WallWriting />}
			{dog !== 'none' && <Dog p={BED_DOG} yaw={-PI / 2} headYaw={dogLook} headTilt={dog === 'creepy' ? 0.22 : 0} faceTex={FACES.get(dog === 'creepy' ? 'dog_creepy' : 'dog_face')} tail={dog === 'nice' ? t * 8 : 0} />}
			<Cast pl="bed" t={t} night={night} />
		</Bedroom>
		<Post night={night} />
	</>
);
const DiningScene: React.FC<{t: number}> = ({t}) => (
	<>
		<RoomLights night={false} focus={[0, 1, 0]} />
		<Dining night={false}>
			<Cast pl="dining" t={t} />
			<mesh position={[-0.82, TABLE_TOP + 0.06, 0]}>
				<cylinderGeometry args={[0.16, 0.11, 0.1, 16]} />
				<meshStandardMaterial color="#e8e8f0" roughness={0.4} />
			</mesh>
		</Dining>
		<Post />
	</>
);
export const TownScene: React.FC<{t: number; day: boolean; focus: V3; lampsOff?: boolean; hide?: string[]}> = ({t, day, focus, lampsOff, hide}) => (
	<>
		<Sky night={!day} focus={focus} />
		<Town t={t} night={!day} lampLit={LAMPS.map(() => (day || lampsOff ? 0 : 1))} windows={day ? 0 : 1}>
			<Cast pl="town" t={t} night={!day} hide={hide} />
			{TOWN_EXTRAS.map((fn, i) => (
				<React.Fragment key={i}>{fn(t, day)}</React.Fragment>
			))}
		</Town>
		<Post night={!day} />
	</>
);
export const town = (day: boolean, focus: V3, hide?: string[], lampsOff?: boolean) => (t: number) => <TownScene t={t} day={day} focus={focus} hide={hide} lampsOff={lampsOff} />;

TOWN_EXTRAS.push((t, day) =>
	day ? (
		<group position={[WELL[0], 0.045, WELL[2]]}>
			<mesh rotation={[-PI / 2, 0, 0]}>
				<circleGeometry args={[1.55, 32]} />
				<meshStandardMaterial color="#6b5236" roughness={1} />
			</mesh>
			{[[0.5, 0.3], [-0.6, -0.4], [0.1, -0.8], [-0.3, 0.7], [0.9, -0.3]].map(([x, z], i) => (
				<mesh key={i} position={[x, 0.05, z]} scale={[1, 0.6, 1]}>
					<icosahedronGeometry args={[0.12 + (i % 2) * 0.05, 0]} />
					<meshStandardMaterial color="#8a8070" roughness={1} />
				</mesh>
			))}
		</group>
	) : null,
);

// ---------------------------------------------------------------- INTRO
// new opening (user, Dec 6): "In this town..." rule over the empty night street, Speed described under a lamp,
// a neighbour who can only bark, then Leo in the day.
const T_NEVER = WT('n000', 'never');
const T_ISS = WT('n000', 'ishowspeed');
const N000B = LS('n000b');
const T_MOUTH = WT('n000b', 'mouth');
const T_EYES0 = WT('n000b', 'eyes');
const T_NAILS = WT('n000b', 'nails');
const N000C = LS('n000c');
const T_BARKW = WT('n000c', 'bark');
const N001 = LS('n001');
const T_WEEK = WT('n001', 'week');
const T_EVERY = WT('n001', 'everyone');
const N002 = LS('n002');
const D001 = LS('d001');
const N003 = LS('n003');
const T_MORNING = WT('n003', 'morning');
const N004 = LS('n004');
const N005 = LS('n005');
const T_SEVEN5 = WT('n005', 'big');
const N006 = LS('n006');
const T_MAX6 = WT('n006', 'max');
const T_ZOE6 = WT('n006', 'little');
const N006B = LS('n006b');
const T_MAXEAT = WT('n006b', 'max');
const T_MOMP = WT('n006b', 'mom');
const T_ZOEW = WT('n006b', 'zoe');
const Z001 = LS('z001');
const N006C = LS('n006c');
const N007 = LS('n007');
const T_DRY = WT('n007', 'there');
const T_ANGRY = WT('n007', 'only');
const N008 = LS('n008');
const T_EVERYB = WT('n008', 'he', 8);
const T_LAST = WT('n008', 'saves');
const N009 = LS('n009');
const T_SEVEN9 = WT('n009', 'seven');
const N009B = LS('n009b');
const END_INTRO = LS('n101') - 0.05;

// town, day: Leo in front of his house waving at us, then neighbours cheering
reg('town', 'leoHi', {avatar: 'kai', fs: 'leo', start: [6.3, 0, 1.2], yaw0: -PI / 2 + 0.25, vis: [[N001 - 0.2, T_WEEK]], keys: [k(0, 'idle'), k(N001 + 0.25, WAVE, 'pop'), k(N001 + 1.4, 'idle'), k(WT('n001', 'leo') - 0.1, {...HANDS_HIPS, head: [d(8), 0, d(-6)]}, 'pop')], faces: [f(0, 'happy'), f(WT('n001', 'leo'), 'smile')]}, 'stand');
const CHEERS: [string, string, V3, number][] = [['dex', 'crowd', [-4.6, 0.12, 6], PI / 2 - 0.4], ['milo', 'crowd', [-4.4, 0.12, 8.2], PI / 2 + 0.2], ['mia', 'girl', [4.5, 0.12, 4.0], -PI / 2 + 0.3], ['gary', 'crowd', [4.4, 0.12, 6.4], -PI / 2 - 0.2], ['tess', 'crowd', [-4.5, 0.12, 3.4], PI / 2]];
CHEERS.forEach(([av, fs, p, y], i) => reg('town', `cheer${i}`, {avatar: av, fs, start: p, yaw0: y, vis: [[T_EVERY - 0.3, N002]], keys: [k(0, 'idle'), k(T_EVERY + i * 0.07, CHEER, 'pop'), k(T_EVERY + 0.9 + i * 0.05, {...CHEER, la: [d(140), 0, d(-30)]}), k(T_EVERY + 1.4, CHEER)], faces: [f(0, 'joy')]}));
// night street: Speed walks out of the dark and stops under the lamp at z -18; a neighbour across the road barks
const SPD_LAMP: V3 = [3.3, 0, 11.8];
reg('town', 'spdIntro', {
	avatar: 'speed_mon', fs: 'speed', start: [2.2, 0, 23.5], yaw0: PI - 0.05, vis: [[T_ISS - 0.4, N001 - 0.05]],
	moves: [mv(T_ISS - 0.3, N000B + 2.0, SPD_LAMP)],
	keys: [k(0, MONSTER), k(T_MOUTH - 0.2, {...MONSTER2, head: [d(20), 0, d(-6)]}), k(T_EYES0 - 0.1, {...MONSTER, head: [d(40), 0, d(6)]}, 'pop'), k(T_NAILS - 0.15, {...MONSTER, la: [d(80), 0, d(-30)], le: [d(20), 0, 0], ra: [d(80), 0, d(30)], re: [d(20), 0, 0], head: [d(24), 0, 0]}, 'pop')],
	faces: [f(0, 'glow')],
});
reg('town', 'barkIntro', {avatar: 'gary', fs: 'crowd', start: [-7.6, 0, -12.6], yaw0: PI / 2 + 0.2, vis: [[N000C - 0.3, N001 - 0.05]], keys: [k(0, 'idle'), k(T_BARKW - 0.6, BARK, 'pop'), k(T_BARKW, BARK2), k(T_BARKW + 0.5, BARK), k(T_BARKW + 1.0, BARK2)], faces: [f(0, 'shock')], barks: [[T_BARKW - 0.6, N001 - 0.1]]});
reg('town', 'barkIntro2', {avatar: 'mia', fs: 'girl', start: [-7.0, 0, -14.2], yaw0: PI / 2 - 0.3, vis: [[N000C - 0.3, N001 - 0.05]], keys: [k(0, SCARED), k(T_BARKW - 0.2, BARK, 'pop'), k(T_BARKW + 0.7, BARK2)], faces: [f(0, 'terror')], barks: [[T_BARKW - 0.2, N001 - 0.1]]});
// park, day: the dry well; night: Speed's eyes in it, then Speed on the rim
reg('town', 'spdRim', {avatar: 'speed_mon', fs: 'speed', start: [WELL[0], 0.0, WELL[2] + 2.1], yaw0: 0, vis: [[N008 - 0.1, T_EVERYB]], keys: [k(0, MONSTER), k(WT('n008', 'he') + 0.3, MONSTER2)], faces: [f(0, 'glow')]});
// bedroom, night: Leo in bed, the dog at the end of the bed
reg('bed', 'leoNight', {
	avatar: 'kai', fs: 'leo', start: [-0.95, 0.58, BED.z], yaw0: PI / 2, ground: false, vis: [[N002 - 0.2, T_MORNING - 0.05]],
	keys: [k(0, LIE({head: [d(-4), d(-14), 0]})), k(WT('n002', 'looked'), LIE({head: [d(14), d(8), 0]}), 'pop'), k(D001 + 0.8, FLOOR({torso: [d(8), 0, 0], la: [d(45), 0, d(-10)], le: [d(70), 0, 0], ra: [d(45), 0, d(10)], re: [d(70), 0, 0]}), 'pop'), k(N003 + 0.1, HUG_SELF)],
	faces: [f(0, 'neutral'), f(WT('n002', 'looked'), 'worried'), f(D001, 'shock'), f(D001 + 0.8, 'terror'), f(N003 + 0.5, 'worried')],
});
// bedroom, morning: Leo finds the writing; Mom at the door, Max barks at the wall, Zoe holds Leo's hand
const LEO_W: V3 = [0.25, 0, -1.05];
reg('bed', 'leoWall', {
	avatar: 'kai', fs: 'leo', start: [0.5, 0, 0.3], yaw0: PI, vis: [[T_MORNING - 0.05, N006B - 0.05]],
	moves: [mv(T_MORNING + 0.1, T_MORNING + 1.4, LEO_W)],
	turns: [tn(T_MORNING + 1.45, PI + 0.42), tn(N006 + 0.1, 0.55), tn(T_ZOE6 - 0.2, 0.1)],
	keys: [k(0, 'idle'), k(T_MORNING + 1.5, {head: [d(12), 0, 0]}), k(N004 + 0.1, {...SCARED, head: [d(12), 0, 0]}, 'pop'), k(N006 + 0.1, 'idle'), k(T_ZOE6, HOLD_HAND_L)],
	faces: [f(0, 'neutral'), f(T_MORNING + 1.5, 'shock'), f(N004, 'terror'), f(N006, 'worried')],
});
reg('bed', 'momDoor', {avatar: 'mom', fs: 'mom', start: [2.0, 0, 1.0], yaw0: -2.4, vis: [[N006 - 0.3, T_MAX6 + 0.6]], keys: [k(0, HANDS_HIPS), k(WT('n006', 'written') - 0.1, POINT, 'pop'), k(WT('n006', 'sleep'), HANDS_HIPS)], faces: [f(0, 'sus')], talk: []}, 'stand');
reg('bed', 'maxWall', {avatar: 'jax', fs: 'max', start: [1.15, 0, -1.55], yaw0: PI + 0.35, vis: [[N006 - 0.3, N006B - 0.05]], keys: [k(0, 'idle'), k(T_MAX6 - 0.05, BARK, 'pop'), k(T_MAX6 + 0.5, {...BARK, head: [d(40), 0, d(8)]}), k(T_MAX6 + 1.0, BARK)], faces: [f(0, 'neutral')], barks: [[T_MAX6, T_ZOE6]]});
reg('bed', 'zoeHand', {avatar: 'zoe', fs: 'zoe', start: [-0.5, 0, -1.05], yaw0: 0.2, vis: [[T_ZOE6 - 0.6, N006B - 0.05]], keys: [k(0, 'idle'), k(T_ZOE6, {...HOLD_HAND_R, head: [d(-8), d(20), 0]})], faces: [f(0, 'worried')]});
// dining, breakfast
const T_TOAST = WT('n006b', 'put');
reg('dining', 'maxEat', {avatar: 'jax', fs: 'max', start: [-1.38, 0, 0], yaw0: PI / 2, vis: [[N006B - 0.2, N007]], keys: [k(0, SIT()), k(T_MAXEAT, SIT({torso: [d(-40), 0, 0], head: [d(-20), 0, 0], la: [d(60), 0, d(-14)], le: [d(40), 0, 0], ra: [d(60), 0, d(14)], re: [d(40), 0, 0]})), k(T_MAXEAT + 0.4, SIT({torso: [d(-46), 0, 0], head: [d(-26), 0, 0], la: [d(60), 0, d(-14)], le: [d(40), 0, 0], ra: [d(60), 0, d(14)], re: [d(40), 0, 0]})), k(T_MAXEAT + 0.8, SIT({torso: [d(-40), 0, 0], head: [d(-20), 0, 0], la: [d(60), 0, d(-14)], le: [d(40), 0, 0], ra: [d(60), 0, d(14)], re: [d(40), 0, 0]}))], faces: [f(0, 'neutral')]});
reg('dining', 'leoEat', {avatar: 'kai', fs: 'leo', start: [1.38, 0, 0], yaw0: -PI / 2, vis: [[N006B - 0.2, N007]], keys: [k(0, SIT({head: [d(-10), 0, 0]})), k(Z001 + 0.1, SIT({head: [d(-4), d(-40), 0], torso: [0, d(-10), 0]}), 'pop')], faces: [f(0, 'worried'), f(N006C, 'teary')]}, 'sit');
reg('dining', 'zoeEat', {avatar: 'zoe', fs: 'zoe', start: [-0.3, 0, -0.88], yaw0: 0.15, vis: [[N006B - 0.2, N007]], keys: [k(0, SIT()), k(T_TOAST, SIT({la: [d(55), 0, d(-6)], le: [d(40), 0, 0]})), k(T_ZOEW, SIT({head: [d(-4), d(35), 0], torso: [0, d(12), 0], rh: [0.35, 1.15, -0.75], hw: [0, 1, 0]}), 'pop')], faces: [f(0, 'worried')], talk: ['z001']});
reg('dining', 'momCook', {avatar: 'mom', fs: 'mom', start: [-2.6, 0, -1.6], yaw0: 0.9, vis: [[N006B - 0.2, N007]], keys: [k(0, 'idle'), k(T_MOMP, {head: [d(10), d(-50), 0], torso: [0, d(-20), 0]}, 'pop')], faces: [f(0, 'smile')]}, 'stand');
// bedroom, after the intro: Leo looks at the 7 (n009), then at us (n009b)
reg('bed', 'leo9', {avatar: 'kai', fs: 'leo', start: [0.3, 0, -0.9], yaw0: PI - 0.2, vis: [[N008 + 4, END_INTRO + 0.2]], turns: [tn(N009B - 0.1, 0.1)], keys: [k(0, {head: [d(12), 0, 0]}), k(N009B, 'idle')], faces: [f(0, 'worried'), f(N009B, 'sus')]}, 'stand');

// shots ---------------------------------------------------------------
const TW = town(true, [6, 1, 0]);
const TNI = town(false, [2, 1, 14]);
S(0, drone([st(0, [1.5, 1.2, 16], PI - 0.35, 16, 13, {fov: 50, creep: 1.2, drift: 1.5})]), 'town', TNI);
S(T_NEVER - 0.05, onP([2.5, 1.4, 24], PI - 0.12, 3, 11, T_NEVER, {fov: 46, push: -0.25}), 'town', TNI);
S(T_ISS - 0.05, onA('town', 'spdIntro', T_ISS + 0.8, {dist: 6.0, yaw: PI - 0.15, pitch: -6, fov: 46}), 'town', TNI);
S(N000B - 0.05, onA('town', 'spdIntro', N000B + 1.4, {dist: 5.4, yaw: PI - 0.2, pitch: -14, fov: 50}), 'town', TNI);
S(T_MOUTH - 0.05, onA('town', 'spdIntro', T_MOUTH, {dist: 2.8, yaw: PI - 0.1, pitch: -8, fov: 36}), 'town', TNI);
S(T_EYES0 - 0.05, onA('town', 'spdIntro', T_EYES0, {dist: 2.6, yaw: PI + 0.2, pitch: -24, fov: 30, up: 0, push: -0.15}), 'town', TNI);
S(T_NAILS - 0.05, onA('town', 'spdIntro', T_NAILS, {dist: 2.8, yaw: PI + 0.9, pitch: 4, up: -0.6, fov: 42}), 'town', TNI);
S(N000C - 0.05, onTwo('town', 'barkIntro', 'barkIntro2', N000C, {dist: 3.4, pitch: 6, yaw: PI / 2 + 0.25}), 'town', TNI);
S(N001 - 0.05, onA('town', 'leoHi', N001, {dist: 3.3, off: 0.15, pitch: 4}), 'town', TW);
S(T_WEEK - 0.05, drone([st(T_WEEK - 0.05, [WELL[0], 0.6, WELL[2]], 0.5, 22, 9, {creep: 0.8, drift: 3})]), 'town', town(true, WELL));
S(T_EVERY - 0.05, onP([0, 1.6, 6], PI, 10, 9.5, T_EVERY, {drift: 0.04, fov: 50}), 'town', TW);
S(N002 - 0.05, onP([-0.1, 0.9, -2.0], 0.35, 22, 3.6, N002, {fov: 46}), 'bed', (t) => <BedScene t={t} night writing={false} dog="nice" dogLook={t < WT('n002', 'looked') ? 0.4 : 0.4 - 0.4 * sm((t - WT('n002', 'looked')) / 0.25)} />);
S(D001 - 0.06, drone([st(D001 - 0.06, [BED_DOG[0], 0.86, BED_DOG[2] + 0.2], -PI / 2 + 0.3, 6, 2.2, {fov: 34, creep: 0.4})]), 'bed', (t) => <BedScene t={t} night writing={false} dog="creepy" />);
S(N003 - 0.05, onA('bed', 'leoNight', N003, {dist: 2.6, yaw: 0.6, pitch: 12, up: -0.3}), 'bed', (t) => <BedScene t={t} night writing={false} dog="creepy" />);
S(T_MORNING - 0.05, drone([st(T_MORNING - 0.05, [0.4, 1.3, -0.6], 0.6, 8, 3.6, {fov: 48}), st(T_MORNING + 1.3, [-0.2, 1.7, -2.0], 1.75, 6, 3.1, {fov: 48, fly: 1.4})]), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(N004 - 0.05, drone([st(N004 - 0.05, [-0.55, 2.05, -2.89], 0.0, 0, 2.6, {fov: 40, creep: 0.6})]), 'bed', (t) => <BedScene t={t} night={false} writing />, {trans: 'zoom', fade: 8});
S(T_SEVEN5 - 0.05, drone([st(T_SEVEN5 - 0.05, [-0.25, 2.1, -2.89], 0.15, 2, 2.2, {fov: 36, creep: 0.4})]), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(N006 - 0.05, onA('bed', 'momDoor', N006, {dist: 3.0, off: 0.2}), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(T_MAX6 - 0.05, onP([0.3, 1.3, -2.0], 0.55, 10, 3.4, T_MAX6, {fov: 48}), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(T_ZOE6 - 0.05, onTwo('bed', 'leoWall', 'zoeHand', T_ZOE6, {dist: 3.0, pitch: 6}), 'bed', (t) => <BedScene t={t} night={false} writing />);
const DIN = (t: number) => <DiningScene t={t} />;
S(N006B - 0.05, onP([0, 1.0, 0], 0.3, 20, 4.8, N006B, {fov: 48}), 'dining', DIN);
S(T_MAXEAT - 0.05, drone([st(T_MAXEAT - 0.05, [-1.2, 1.0, 0.0], 0.75, 16, 2.9, {fov: 44, creep: 0.4})]), 'dining', DIN);
S(T_MOMP - 0.05, onA('dining', 'momCook', T_MOMP, {dist: 3.0, off: 0.3}), 'dining', DIN);
S(T_ZOEW - 0.05, drone([st(T_ZOEW - 0.05, [0.5, 1.15, -0.4], 0.35, 14, 3.4, {fov: 46, creep: 0.4})]), 'dining', DIN);
S(Z001 - 0.05, drone([st(Z001 - 0.05, [-0.3, 1.2, -0.88], 0.15, 10, 2.6, {fov: 40, creep: 0.3})]), 'dining', DIN);
S(N006C - 0.05, drone([st(N006C - 0.05, [1.38, 1.2, 0.0], 0.55, 8, 2.5, {fov: 40, creep: 0.3})]), 'dining', DIN);
// the dry well: down into it
S(N007 - 0.05, drone([st(N007 - 0.05, [WELL[0], 0.8, WELL[2]], 0.4, 35, 6, {fov: 48}), st(T_DRY, [WELL[0], 0.0, WELL[2]], 0.6, 70, 2.6, {fov: 50, fly: 1.6})]), 'town', town(true, WELL));
const nightPark = (t: number) => <TownScene t={t} day={false} focus={WELL} />;
S(T_ANGRY - 0.05, drone([st(T_ANGRY - 0.05, [WELL[0], 0.0, WELL[2]], 0.6, 70, 2.4, {fov: 50, creep: 0.4})]), 'town', (t) => (
	<>
		{nightPark(t)}
		{[-1, 1].map((s) => (
			<mesh key={s} position={[WELL[0] + s * 0.05, 0.035, WELL[2]]} rotation={[-PI / 2, 0, 0]}>
				<circleGeometry args={[0.024, 10]} />
				<meshBasicMaterial color={[5, 0.2, 0.1]} toneMapped={false} />
			</mesh>
		))}
	</>
));
S(N008 - 0.05, SH(onA('town', 'spdRim', N008, {dist: 5.6, off: 0.3, pitch: -6, up: -0.6, fov: 46}), 0.03, N008, N008 + 0.6), 'town', nightPark);
S(T_EVERYB - 0.05, onP([0, 1.5, 4], PI - 0.3, 14, 14, T_EVERYB, {drift: 0.03}), 'town', TW);
S(T_LAST - 0.05, onA('bed', 'leo9', T_LAST, {dist: 3.0, yaw: 0.5, pitch: 6}), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(N009 - 0.05, drone([st(N009 - 0.05, [-0.2, 1.5, -2.0], 0.35, 6, 4.0, {fov: 48}), st(T_SEVEN9, [0.0, 2.3, -2.89], 0.1, 0, 1.9, {fov: 40, fly: 0.9})]), 'bed', (t) => <BedScene t={t} night={false} writing />);
S(N009B - 0.05, onA('bed', 'leo9', N009B, {dist: 2.7, off: 0.1, pitch: 4, fov: 40, push: -0.06}), 'bed', (t) => <BedScene t={t} night={false} writing />);

// ---------------------------------------------------------------- ENDING (morning after day 7)
const N801 = LS('n801');
const N802 = LS('n802');
const N803 = LS('n803');
const T_LICK = WT('n803', 'he', 4);
const N804 = LS('n804');
const N805 = LS('n805');
const N806 = LS('n806');
const T_LOOKW = WT('n806', 'looked');
const Z801 = LS('z801');
reg('bed', 'leoEnd', {
	avatar: 'kai', fs: 'leo', start: [-1.15, 0.58, BED.z], yaw0: PI / 2, ground: false, vis: [[N801 - 0.2, LS('n807') + 0.1]],
	keys: [k(0, FLOOR({torso: [d(-4), 0, 0], head: [d(-6), d(20), 0]})), k(N803, FLOOR({head: [d(-16), d(-6), 0]})), k(T_LICK, FLOOR({head: [d(-16), d(-6), 0], ra: [d(40), 0, d(10)]})), k(N805, FLOOR({head: [d(0), d(-60), 0], torso: [0, d(-14), 0]})), k(Z801 + 0.3, FLOOR({...SCARED, head: [d(4), d(-50), 0]}), 'pop')],
	faces: [f(0, 'smile'), f(N803, 'happy'), f(N804, 'neutral'), f(Z801 + 0.2, 'shock')],
});
reg('bed', 'zoeEnd', {
	avatar: 'zoe', fs: 'zoe', start: [2.4, 0, 1.4], yaw0: -2.4, vis: [[N805 - 0.3, LS('n807') + 0.1]],
	moves: [mv(N805 + 0.3, N805 + 2.6, [0.55, 0, -1.25])],
	turns: [tn(N806 + 0.4, -PI / 2), tn(T_LOOKW, PI - 0.6)],
	keys: [k(0, {rh: [0.15, 1.25, -0.6], hw: [0, 1, 0], head: [d(-6), 0, 0]}), k(N805 + 2.7, 'idle'), k(N806 + 0.2, SIT({rootY: -1.4})), k(Z801, SIT({rootY: -1.4, head: [d(6), 0, 0]}))],
	faces: [f(0, 'sleep'), f(N805 + 2.7, 'stalk')], talk: ['z801'],
});
const endBed = (dog: 'sleep' | 'nice') => (t: number) => <BedScene t={t} night={false} writing={false} dog={dog} dogLook={t > T_LICK ? 0.6 : 0} />;
S(N801 - 0.05, drone([st(N801 - 0.05, [-0.6, 1.5, -2.6], 0.6, 8, 3.4, {fov: 46}), st(WT('n801', 'somebody'), [-0.4, 1.4, -1.8], 0.55, 10, 4.2, {fov: 48, fly: 1.3})]), 'bed', endBed('sleep'));
S(N802 - 0.05, onA('bed', 'leoEnd', N802, {dist: 2.6, yaw: 0.9, pitch: 6}), 'bed', endBed('sleep'));
S(N803 - 0.05, onP([0.6, 0.8, -1.95], 0.3, 18, 2.8, N803, {fov: 44}), 'bed', endBed('sleep'));
S(T_LICK - 0.05, onP([0.6, 0.8, -1.95], 0.6, 10, 2.4, T_LICK, {fov: 42}), 'bed', endBed('nice'));
S(N804 - 0.05, onA('bed', 'leoEnd', N804, {dist: 2.4, yaw: 1.0, pitch: 4, fov: 40}), 'bed', endBed('nice'));
S(N805 - 0.05, run('bed', 'zoeEnd', {yaw: -1.0, dist: 2.8, pitch: 6}), 'bed', endBed('nice'));
S(N806 + 0.2, onA('bed', 'leoEnd', N806 + 0.2, {dist: 2.6, yaw: 0.9, pitch: 8}), 'bed', endBed('nice'));
S(Z801 - 0.08, drone([st(Z801 - 0.08, [0.5, 1.15, -1.2], 0.2, 4, 2.2, {fov: 36, creep: 0.3})]), 'bed', endBed('nice'));
S(Z801 + 0.62, onA('bed', 'leoEnd', Z801 + 0.62, {dist: 2.3, yaw: 0.9, pitch: 4, fov: 38}), 'bed', endBed('nice'));

void [ALL, BARK_SIT, circle, cl, FPS, GRAB, HUNCH, LE, LOOK_DOWN, LOOK_UP, W, WE, glow, LIE];
