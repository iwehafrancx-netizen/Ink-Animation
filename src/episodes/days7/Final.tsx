/**
 * 7 Days - Day 6 (the plan: Grandma's porch, the drive home, house to house, practice at the lake)
 * + Day 7 (midnight at Willow Lake: the five clues) + the night's sleep + the lake glow at the very end.
 * Pier: z 7.9..10.1 (centre 9), x -14.5 .. -26.5, deck y 0.28. The little goal stands at the end (x -26), mouth facing +x.
 */
import React from 'react';
import * as THREE from 'three';
import {V3} from '../../engine/roblox/Rbx';
import {B, ctex, glow, mat, std} from '../town1/Sets';
import {DECK} from '../numbers/Winter';
import {IceVan} from '../gcf/Props';
import {
	ALL, ARGUE, ARGUE2, BARK, BARK_SIT, cl, Cone, d, DANCE_A, DANCE_B, drone, f, FALL, FILM, FLOOR, FOURS, GRAB, HANDS_HIPS, HEART, headOf, HeldBall, HUNCH, k, LIE, LS, MONSTER, Mug, mv, Notebook, onA, onP, onTwo,
	PhoneProp, PI, POINT, reg, run, S, SCARED, SH, SIT, SIUUU, SPIN, st, tn, TUCK, WAVE, WT, CHEER, CARRIED, Whistle, chase, KICK, stateOf, LOOK_UP, LOOK_DOWN, HUG_SELF,
} from './core';
import {BedScene, town, TOWN_EXTRAS} from './Home';
import {CarPath, FamilyCar, LAKE_EXTRAS, LakeScene, SEATS, seatFn} from './LakeDay';
import {BED} from '../speed/SpeedSets';
import {SNOWSCENE, SNOW_EXTRAS} from './Grandma';

const DY = 0.28;
const PIER_Z = 9;
const GOAL_X = -26.0;
const KICK_X = -24.6;
// ---------------------------------------------------------------- props
const PierGoal: React.FC<{shake: number}> = ({shake}) => {
	const w = std('#ffffff', 0.4);
	const s = Math.sin(shake * 40) * 0.04 * shake;
	return (
		<group position={[GOAL_X, DY, PIER_Z]}>
			{[-1, 1].map((z) => <B key={z} p={[0, 0.5, z * 0.8]} s={[0.07, 1.0, 0.07]} m={w} />)}
			<B p={[0, 1.0, 0]} s={[0.07, 0.07, 1.67]} m={w} />
			<mesh position={[-0.35 + s, 0.5, 0]} rotation={[0, PI / 2, 0]} material={mat('d7net', () => new THREE.MeshStandardMaterial({map: netTex(), transparent: true, side: THREE.DoubleSide, alphaTest: 0.2}))}>
				<planeGeometry args={[1.6, 1.0]} />
			</mesh>
			{[-1, 1].map((z) => (
				<mesh key={`s${z}`} position={[-0.18, 0.5, z * 0.8]} material={mat('d7net', () => new THREE.MeshStandardMaterial({map: netTex(), transparent: true, side: THREE.DoubleSide, alphaTest: 0.2}))}>
					<planeGeometry args={[0.36, 1.0]} />
				</mesh>
			))}
		</group>
	);
};
const netTex = () => ctex('d7nett', 128, 128, (c, Wd, Ht) => {
	c.clearRect(0, 0, Wd, Ht);
	c.strokeStyle = '#ffffff';
	c.lineWidth = 2;
	for (let i = 0; i <= 8; i++) {
		c.beginPath();
		c.moveTo((i * Wd) / 8, 0);
		c.lineTo((i * Wd) / 8, Ht);
		c.stroke();
		c.beginPath();
		c.moveTo(0, (i * Ht) / 8);
		c.lineTo(Wd, (i * Ht) / 8);
		c.stroke();
	}
});
const PIER_LAMPS = [-15.6, -18.2, -20.8, -23.4, -25.8];
const PierLamps: React.FC<{on: (i: number) => number}> = ({on}) => (
	<group>
		{PIER_LAMPS.map((x, i) => (
			<group key={i} position={[x, DY, PIER_Z + 1.05]}>
				<B p={[0, 0.8, 0]} s={[0.07, 1.6, 0.07]} m={std('#2a2a30', 0.5)} />
				<mesh position={[0, 1.66, 0]} material={on(i) > 0.5 ? glow([3, 2.6, 1.6]) : std('#3a3a40', 0.4)}>
					<sphereGeometry args={[0.12, 12, 10]} />
				</mesh>
				{on(i) > 0.5 && <pointLight position={[0, 1.5, -0.5]} color="#ffd8a0" intensity={3} distance={6} />}
			</group>
		))}
	</group>
);
const notePage = (n: number) => ctex(`d7note${n}`, 320, 400, (c, Wd, Ht) => {
	c.fillStyle = '#fbfaf2';
	c.fillRect(0, 0, Wd, Ht);
	c.strokeStyle = '#9ac0e8';
	c.lineWidth = 2;
	for (let y = 70; y < Ht; y += 50) {
		c.beginPath();
		c.moveTo(0, y);
		c.lineTo(Wd, y);
		c.stroke();
	}
	c.strokeStyle = '#e88a8a';
	c.beginPath();
	c.moveTo(40, 0);
	c.lineTo(40, Ht);
	c.stroke();
	c.fillStyle = '#1a2a6a';
	c.font = 'bold 34px Comic Sans MS, sans-serif';
	c.fillText('HOW TO BEAT SPEED', 48, 52);
	['1. call him SLOW', '2. WATER', '3. CAMERAS', '4. say MESSI'].forEach((s, i) => c.fillText(s, 52, 112 + i * 50));
	if (n > 4) {
		c.fillStyle = '#b82020';
		c.fillText('5. GOAL = SIUUU!', 52, 112 + 4 * 50);
	}
});
const BigNote: React.FC<{p: V3; yaw: number; n: number}> = ({p, yaw, n}) => (
	<group position={p} rotation={[-PI / 2 + 0.5, 0, 0]}>
		<group rotation={[0, 0, yaw]}>
			<B p={[0, 0, -0.012]} s={[0.36, 0.44, 0.02]} m={std('#2f6fd0', 0.7)} />
			<mesh material={mat(`d7notem${n}`, () => new THREE.MeshBasicMaterial({map: notePage(n)}))}>
				<planeGeometry args={[0.32, 0.4]} />
			</mesh>
		</group>
	</group>
);
const Rowboat: React.FC<{p: V3; yaw: number; c?: string}> = ({p, yaw, c = '#d8483a'}) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<B p={[0, 0.22, 0]} s={[1.2, 0.36, 2.8]} m={std(c, 0.6)} round={0.12} />
		<B p={[0, 0.36, 0]} s={[1.0, 0.1, 2.5]} m={std('#6a4428', 0.8)} />
		<B p={[0, 0.42, 0.3]} s={[1.0, 0.06, 0.25]} m={std('#8a6a44', 0.8)} />
	</group>
);

// ---------------------------------------------------------------- timing (Day 6)
const N601 = LS('n601');
const G601 = LS('g601');
const N602 = LS('n602');
const T_ADD = WT('n602', 'and', 6);
const G602 = LS('g602');
const N603 = LS('n603');
const N604 = LS('n604');
const T_TERRIBLE = WT('n604', 'grandma');
const T_WHOLECAR = WT('n604', 'the', 6);
const N605 = LS('n605');
const T_NOD = WT('n605', 'but');
const N606 = LS('n606');
const N606B = LS('n606b');
const T_BROOKS = WT('n606b', 'brooks') - 0.3;
const T_MAYOR = WT('n606b', 'even');
const N606C = LS('n606c');
const T_WHO = WT('n606c', 'who');
const N607 = LS('n607');
const T_AVA = WT('n607', 'ava');
const T_TONY = WT('n607', 'tony');
const T_LOU = WT('n607', 'mr');
const N608 = LS('n608');
const N609 = LS('n609');
const N610 = LS('n610');
const N610B = LS('n610b');
const T_ZCOUNT = WT('n610b', 'zoe');
const END6 = LS('n701') - 2.8;
// Day 7
const N701 = LS('n701');
const N702 = LS('n702');
const T_HIDING = WT('n702', 'behind');
const N703 = LS('n703');
const T_OUT = WT('n703', 'the', 4);
const N704 = LS('n704');
const S701 = LS('s701');
const N705 = LS('n705');
const N705B = LS('n705b');
const T_ZBARK = WT('n705b', 'i', 6);
const N706 = LS('n706');
const L701 = LS('l701');
const T_SLOW = WT('l701', "you're");
const N707 = LS('n707');
const T_IRAN = WT('n707', 'and', 4);
const N708 = LS('n708');
const N709 = LS('n709');
const T_AVAJUMP = WT('n709', 'ava');
const T_PHONES = WT('n709', 'and', 9);
const N710 = LS('n710');
const T_STRAIGHT = WT('n710', 'stood');
const T_HAIR = WT('n710', 'fixed');
const S702 = LS('s702');
const N711 = LS('n711');
const T_KISS = WT('n711', 'blew');
const T_AHEAD = WT('n711', 'i');
const N712 = LS('n712');
const N713 = LS('n713');
const G701 = LS('g701');
const N714 = LS('n714');
const S703 = LS('s703');
const N715 = LS('n715');
const T_RANPIER = WT('n715', 'i');
const N716 = LS('n716');
const T_CREAK = WT('n716', 'every');
const T_DOWN = WT('n716', 'he', 15);
const N717 = LS('n717');
const N718 = LS('n718');
const T_CLAWS = WT('n718', 'his');
const N719 = LS('n719');
const T_TONYW = WT('n719', 'and', 14);
const N720 = LS('n720');
const N721 = LS('n721');
const T_KICK = WT('n721', 'i');
const N722 = LS('n722');
const T_NOBODY = WT('n722', 'nobody');
const N723 = LS('n723');
const T_JUMPED = WT('n723', 'jumped');
const T_SPUNAIR = WT('n723', 'spun');
const S704 = LS('s704');
const N724 = LS('n724');
const T_SPLASH = WT('n724', 'deepest') + 0.5;
const N725 = LS('n725');
const N726 = LS('n726');
const T_REDOFF = WT('n726', 'then');
const N727 = LS('n727');
const Z701 = LS('z701');
const N728 = LS('n728');
const T_JAYSHOUT = WT('n728', 'jay');
const N729 = LS('n729');
const T_LOUFREE = WT('n729', 'mr');
const T_GMA2 = WT('n729', 'even');
const N729B = LS('n729b');
const T_AVAFILM = WT('n729b', 'ava');
const N730 = LS('n730');
const N801 = LS('n801');
const N807 = LS('n807');
const D7: [number, number] = [N701 - 2.6, N730 - 0.05];

// ---------------------------------------------------------------- Day 6: porch, drive, town at night, practice
const PORCH6: [number, number] = [N601 - 2.6, N604 - 0.05];
reg('snow', 'leoPorch', {avatar: 'kai', fs: 'leo', start: [-9.0, DECK - 0.05, 2.7], yaw0: PI / 2, ground: false, vis: [PORCH6], keys: [k(0, SIT({rh: [0.25, 0.8, -1.2], hw: [0, 1, 0], head: [d(-6), 0, 0], rootY: -1.6})), k(N602, SIT({rh: [0.45, 0.55, -1.3], hw: [0, 1, 0], head: [d(-24), d(-20), 0], rootY: -1.6})), k(N603, SIT({rh: [0.25, 0.8, -1.2], hw: [0, 1, 0], head: [d(6), 0, 0], rootY: -1.6}))], faces: [f(0, 'teary'), f(G601, 'neutral'), f(N602, 'think'), f(G602, 'shock'), f(N603, 'sus')], rHand: (t) => (t > N601 + 2 && t < N602 ? <Mug /> : null)});
reg('snow', 'gmaPorch6', {avatar: 'grandma', fs: 'gma', start: [-9.0, DECK - 0.05, 1.7], yaw0: PI / 2, ground: false, vis: [PORCH6], keys: [k(0, SIT({rh: [0.3, 0.6, -1.0], hw: [0, 1, 0], rootY: -1.6})), k(N601 + 1.5, SIT({rh: [0.8, 0.8, -0.7], hw: [0, 1, 0], la: [d(60), 0, d(10)], rootY: -1.6}), 'pop'), k(N601 + 3, SIT({rh: [0.3, 0.6, -1.0], hw: [0, 1, 0], rootY: -1.6})), k(G601, SIT({head: [d(6), d(40), 0], ra: [d(60), 0, d(-30)], re: [d(40), 0, 0], rootY: -1.6})), k(T_ADD, SIT({rh: [0.65, 0.55, -1.2], hw: [0, 1, 0], head: [d(-24), d(30), 0], rootY: -1.6}), 'pop'), k(G602, SIT({head: [d(10), d(40), 0], la: [d(60), 0, d(10)], le: [d(50), 0, 0], rootY: -1.6}))], faces: [f(0, 'smile'), f(G602, 'sus')], talk: ['g601', 'g602'], rHand: (t) => (t < T_ADD ? <Mug /> : null)});
// the car home: Grandma drives, everybody else barks
const driveH: CarPath = (t) => ({p: [1.75, 0, -25 + 7.5 * (t - N604)], yaw: 0});
const inCar = (seat: V3, extra?: V3) => ({posFn: seatFn(driveH, seat, extra), yawFn: () => 0, ground: false});
const D604: [number, number] = [N604 - 0.05, N605 - 0.05];
reg('snow', 'gmaDrv', {avatar: 'grandma', fs: 'gma', start: [0, 0, 0], yaw0: 0, vis: [D604], ...inCar(SEATS.drv), keys: [k(0, SIT({la: [d(80), 0, d(-8)], ra: [d(80), 0, d(8)], le: [d(10), 0, 0], re: [d(10), 0, 0], head: [d(6), 0, 0]})), ...Array.from({length: 6}, (_, b) => k(T_TERRIBLE + b * 0.5, SIT({la: [d(80), 0, d(-8 - (b % 2) * 20)], ra: [d(80), 0, d(8 - (b % 2) * 20)], torso: [0, 0, d(b % 2 ? 12 : -12)], head: [d(6), 0, d(b % 2 ? 10 : -10)]})))], faces: [f(0, 'smile'), f(T_TERRIBLE, 'joy')]});
reg('snow', 'momCar6', {avatar: 'mom', fs: 'mom', start: [0, 0, 0], yaw0: 0, vis: [D604], ...inCar(SEATS.fp), keys: [k(0, BARK_SIT)], faces: [f(0, 'neutral')], barks: [[T_WHOLECAR, T_WHOLECAR + 0.7], [T_WHOLECAR + 1.2, T_WHOLECAR + 2.0]]});
reg('snow', 'zoeCar6', {avatar: 'zoe', fs: 'zoe', start: [0, 0, 0], yaw0: 0, vis: [D604], ...inCar(SEATS.bl), keys: [k(0, BARK_SIT)], faces: [f(0, 'neutral')], barks: [[T_WHOLECAR + 0.2, T_WHOLECAR + 0.9], [T_WHOLECAR + 1.4, T_WHOLECAR + 2.2]]});
reg('snow', 'maxCar6', {avatar: 'jax', fs: 'max', start: [0, 0, 0], yaw0: 0, vis: [D604], ...inCar(SEATS.br), keys: [k(0, BARK_SIT)], faces: [f(0, 'smile')], barks: [[T_WHOLECAR + 0.1, T_WHOLECAR + 1.0], [T_WHOLECAR + 1.3, T_WHOLECAR + 2.3]]});
// town at night: everyone in front of Leo's house, nodding
const T6: [number, number] = [N605 - 0.05, N606C - 0.05];
const nod = (t0: number, n: number) => Array.from({length: n}, (_, b) => k(t0 + b * 0.45, {head: [d(b % 2 ? 22 : -4), 0, 0]}));
reg('town', 'leoPlan', {avatar: 'kai', fs: 'leo', start: [4.2, 0, 3.0], yaw0: -PI / 2 + 0.3, vis: [T6], moves: [mv(N605 + 0.2, N605 + 2.4, [2.6, 0, 1.5])], turns: [tn(N605 + 2.5, PI / 2 + 0.6)], keys: [k(0, 'idle'), k(N606, {ra: [d(90), d(-10), d(-6)], re: [d(20), 0, 0], la: [d(40), 0, d(-10)], le: [d(60), 0, 0]}), k(N606 + 1.4, {la: [d(90), 0, d(10)], le: [d(20), 0, 0]}), k(N606B, 'idle')], faces: [f(0, 'sus'), f(N606, 'think'), f(N606B, 'smile')], rHand: () => <Notebook />}, 'stand');
const CROWD6: [string, string, V3][] = [['mom', 'mom', [5.0, 0, 0.3]], ['jax', 'max', [4.4, 0, -0.9]], ['milo', 'crowd', [3.6, 0, -1.9]], ['mia', 'girl', [2.4, 0, -2.4]], ['gary', 'crowd', [1.0, 0, -2.2]], ['pizza_guy', 'crowd', [0.0, 0, -1.2]], ['tess', 'crowd', [-0.4, 0, 0.2]], ['theo', 'crowd', [5.4, 0, -2.4]]];
CROWD6.forEach(([av, fs, p], i) => reg('town', `plan${i}`, {avatar: av, fs, start: p, yaw0: Math.atan2(2.6 - p[0], 1.5 - p[2]), vis: [T6], keys: [k(0, 'idle'), ...nod(T_NOD + 0.1 * i, 4), k(T_NOD + 2.2, 'idle'), ...nod(N606 + 1.6 + 0.08 * i, 5), k(N606 + 4, 'idle')], faces: [f(0, 'neutral')], barks: [[N605 + 0.5 + (i % 3) * 0.6, N605 + 1.1 + (i % 3) * 0.6]]}, 'stand'));
reg('town', 'patel', {avatar: 'rosa', fs: 'girl', start: [8.0, 0, 6.0], yaw0: PI + 0.6, vis: [T6], moves: [mv(N606B - 0.3, N606B + 1.8, [3.6, 0, 2.9])], turns: [tn(N606B + 1.9, -PI / 2 - 0.3)], keys: [k(0, {la: [d(70), 0, d(10)], le: [d(70), 0, 0], ra: [d(70), 0, d(-10)], re: [d(70), 0, 0]})], faces: [f(0, 'smile')]}, 'stand');
reg('town', 'brooksP', {avatar: 'principal', fs: 'crowd', start: [-1.2, 0, 2.6], yaw0: PI / 2, vis: [T6], keys: [k(0, {la: [d(60), 0, d(10)], le: [d(70), 0, 0]}), k(T_BROOKS + 0.4, {la: [d(60), 0, d(10)], le: [d(70), 0, 0], rh: [0.0, 1.55, -0.6], hw: [0, 1, 0]}, 'pop')], faces: [f(0, 'neutral')], lHand: () => <B p={[0, -0.1, -0.3]} s={[0.25, 0.35, 0.03]} m={std('#8a6a44', 0.8)} />, rHand: () => <Whistle />}, 'stand');
reg('town', 'mayorP', {avatar: 'mayor', fs: 'crowd', start: [1.0, 0, 3.8], yaw0: PI / 2 + 0.3, vis: [T6], moves: [mv(T_MAYOR, T_MAYOR + 1.0, [1.8, 0, 2.2])], turns: [tn(T_MAYOR + 1.1, PI / 2 - 0.2)], keys: [k(0, 'idle'), ...Array.from({length: 6}, (_, b) => k(T_MAYOR + 1.1 + b * 0.25, {ra: [d(70 + (b % 2) * 15), 0, d(-10)], re: [d(20), 0, 0]}))], faces: [f(0, 'smile')], barks: [[T_MAYOR + 0.3, T_MAYOR + 0.8]]}, 'stand');
TOWN_EXTRAS.push((t) => (t >= T6[0] && t < T6[1] ? (
	<group position={[3.6, 0, 2.9]}>
		{t > N606B + 1.8 && (
			<group position={[0.45, 0.82, -0.25]}>
				<mesh>
					<cylinderGeometry args={[0.2, 0.2, 0.02, 16]} />
					<meshStandardMaterial color="#f6f4ee" />
				</mesh>
				{[0, 1, 2, 3].map((i) => (
					<mesh key={i} position={[Math.cos(i * 1.6) * 0.09, 0.025, Math.sin(i * 1.6) * 0.09]}>
						<cylinderGeometry args={[0.05, 0.05, 0.02, 10]} />
						<meshStandardMaterial color="#b8783a" />
					</mesh>
				))}
			</group>
		)}
	</group>
) : null));
// practice at the lake (dusk) + what everyone brought + the goal
const P6: [number, number] = [N606C - 0.05, END6];
reg('lake', 'leoPrac', {avatar: 'kai', fs: 'leo', start: [-13.4, 0, 14.5], yaw0: PI / 2, vis: [[N606C - 0.05, N608]], turns: [tn(N606C + 0.2, PI / 2 + 0.4), tn(T_WHO, -PI / 2 + 0.8)], keys: [k(0, POINT), k(N606C + 2, {la: [d(60), 0, d(10)], le: [d(70), 0, 0], ra: [d(60), 0, d(-10)], re: [d(70), 0, 0]}), k(T_WHO, POINT, 'pop'), k(T_WHO + 2.5, {...POINT, ra: [d(90), d(40), 0]})], faces: [f(0, 'sus')], rHand: () => <Notebook />}, 'stand');
const PR: [string, string, V3, V3][] = [['milo', 'crowd', [-12.6, 0, 16], [-19.5, -0.22, 10.9]], ['mia', 'girl', [-12.4, 0, 13.6], [-12.2, 0, 12.8]], ['gary', 'crowd', [-13.0, 0, 17], [-20.5, -0.22, 10.9]], ['pizza_guy', 'crowd', [-12.0, 0, 15], [-8.2, 0, 23]], ['grandma', 'gma', [-12.2, 0, 14.2], [-15.0, DY, PIER_Z - 0.6]], ['zoe', 'zoe', [-12.6, 0, 18], [-8.8, 0, 24.2]], ['mom', 'mom', [-11.6, 0, 17.2], [-8.6, 0, 25.4]]];
PR.forEach(([av, fs, a, b], i) => reg('lake', `prac${i}`, {avatar: av, fs, start: a, yaw0: -PI / 2 - 0.4, vis: [[N606C - 0.05, N607]], moves: [mv(T_WHO + 0.3 + i * 0.25, T_WHO + 2.6 + i * 0.25, [a[0] - 2 + (i % 3), 0, a[2] - 3 + (i % 2) * 2], true), mv(T_WHO + 3.4, T_WHO + 5.4, a, true)], keys: [k(0, 'idle')], faces: [f(0, 'neutral')], barks: [[N606C + 1 + i * 0.3, N606C + 1.6 + i * 0.3]]}, 'stand'));
reg('lake', 'jayBall', {avatar: 'milo', fs: 'crowd', start: [-12.4, 0, 16.5], yaw0: -PI / 2 - 0.2, vis: [[N607 - 0.05, T_AVA]], keys: [k(0, {la: [d(70), 0, d(10)], le: [d(70), 0, 0]}), k(N607 + 0.4, {ra: [d(120), 0, d(-10)], re: [d(20), 0, 0]}, 'pop')], faces: [f(0, 'smile')], lHand: () => <HeldBall />}, 'stand');
reg('lake', 'avaPhones', {avatar: 'mia', fs: 'girl', start: [-12.2, 0, 13.4], yaw0: -PI / 2 + 0.3, vis: [[T_AVA - 0.05, T_TONY]], keys: [k(0, {la: [d(70), 0, d(20)], le: [d(80), 0, 0], ra: [d(70), 0, d(-20)], re: [d(80), 0, 0]})], faces: [f(0, 'happy')], rHand: () => <PhoneProp lit face />, lHand: () => <group position={[0, 0, 0]}><PhoneProp lit face /></group>}, 'stand');
reg('lake', 'tonyBoat', {avatar: 'gary', fs: 'crowd', start: [-13.4, 0, 6.6], yaw0: -PI / 2 + 0.3, vis: [[T_TONY - 0.05, T_LOU]], keys: [k(0, {ra: [d(90), d(-10), d(-6)], re: [d(4), 0, 0]})], faces: [f(0, 'smile')], barks: [[T_TONY + 0.6, T_TONY + 1.2]], lHand: () => <Whistle />}, 'stand');
reg('lake', 'louTruck', {avatar: 'pizza_guy', fs: 'crowd', start: [-7.2, 0, 23.6], yaw0: -PI / 2, vis: [[T_LOU - 0.05, N608]], keys: [k(0, WAVE)], faces: [f(0, 'smile')]}, 'stand');
// kick practice at the end of the pier
const KP: [number, number] = [N610B - 0.05, END6];
reg('lake', 'leoKick', {avatar: 'kai', fs: 'leo', start: [KICK_X, DY, PIER_Z], yaw0: -PI / 2, ground: false, vis: [KP], keys: Array.from({length: 8}, (_, b) => [k(N610B + b * 1.2, 'idle'), k(N610B + b * 1.2 + 0.5, KICK, 'pop')]).flat(), faces: [f(0, 'sus')]});
reg('lake', 'zoeCount', {avatar: 'zoe', fs: 'zoe', start: [-14.0, 0, PIER_Z + 2.2], yaw0: -PI / 2 - 0.3, vis: [KP], keys: [k(0, FLOOR())], faces: [f(0, 'neutral')], barks: Array.from({length: 7}, (_, b) => [N610B + b * 1.2 + 0.9, N610B + b * 1.2 + 1.2] as [number, number])});
const ballAt = (t: number): V3 | null => {
	if (t >= KP[0] && t < KP[1]) {
		const ph = (t - N610B) % 1.2;
		const u = cl((ph - 0.5) / 0.45);
		return [KICK_X - 0.35 - (GOAL_X - KICK_X + 0.35) * -u - 0.1 * u, DY + 0.12 + 0.35 * Math.sin(u * PI), PIER_Z + 0.2 * Math.sin(u * 2)];
	}
	if (t >= N702 && t < T_KICK) {
		const l = ALL.lake.leoD7;
		if (!l) return null;
		const st0 = stateOf(l, t);
		return [st0.pos[0] + Math.sin(st0.yaw) * 0.45, st0.pos[1] + 0.12, st0.pos[2] + Math.cos(st0.yaw) * 0.45];
	}
	if (t >= T_KICK && t < N730) {
		const u = cl((t - T_KICK) / 0.45);
		return [KICK_X - 0.35 + (GOAL_X - 0.3 - (KICK_X - 0.35)) * u, DY + 0.12 + 0.3 * Math.sin(u * PI), PIER_Z];
	}
	return null;
};
LAKE_EXTRAS.push((t) => {
	const b = ballAt(t);
	const goal = t >= N609 - 0.2 && t < N730;
	return (
		<>
			{goal && <PierGoal shake={t > T_KICK + 0.45 && t < T_KICK + 1.4 ? 1 - (t - T_KICK - 0.45) : 0} />}
			{b && (
				<mesh position={b} rotation={[t * 6, t * 4, 0]}>
					<sphereGeometry args={[0.12, 16, 12]} />
					<meshStandardMaterial color="#ffffff" roughness={0.5} />
				</mesh>
			)}
			{t >= N607 && t < N730 && <IceVan p={[-6.8, 0, 26]} t={t} />}
			{t >= N607 && t < N730 + 1 && <Rowboat p={[-12.3, 0, 12.6]} yaw={0.2} c="#3a7ac8" />}
			{t >= N607 && t < N730 && <Rowboat p={[-21.5, -0.38, PIER_Z + 1.9]} yaw={PI / 2} />}
			{void SNOW_EXTRAS}
		</>
	);
});

// ---------------------------------------------------------------- Day 7 cast
const LEO_BEACH: V3 = [-13.3, 0, 22];
const PIER_START: V3 = [-14.6, DY, PIER_Z];
const T_LEORUN = T_IRAN;
reg('lake', 'leoD7', {
	avatar: 'kai', fs: 'leo', start: LEO_BEACH, yaw0: PI - 0.2, vis: [D7],
	moves: [mv(T_LEORUN, N709 + 0.5, [-13.6, 0, 11.6], true), mv(T_AHEAD - 0.4, N713 + 0.4, [-14.0, 0, PIER_Z + 0.3], true), mv(N713 + 0.4, N713 + 0.6, [-15.8, DY, PIER_Z], true), mv(T_RANPIER, N716 + 2.5, [KICK_X, DY, PIER_Z], true), mv(Z701 + 0.6, N728 + 2.5, [-15.4, DY, PIER_Z], false)],
	turns: [tn(N703 + 0.5, PI - 0.3), tn(N704, -0.2 + PI * 2 - PI * 2), tn(N717 - 0.1, -PI / 2), tn(N720, PI / 2 + 0.3), tn(N721 - 0.1, -PI / 2), tn(N722 + 0.2, -PI / 2 - 0.4), tn(N727, PI / 2), tn(N729B, PI / 2 + 0.6)],
	keys: [k(0, 'idle'), k(N703 + 0.3, LOOK_UP), k(N705, {...SCARED, lk: [d(-12), 0, 0], rk: [d(-12), 0, 0]}), ...Array.from({length: 6}, (_, b) => k(N705 + 0.3 + b * 0.25, {...SCARED, lk: [d(b % 2 ? -18 : -6), 0, 0], rk: [d(b % 2 ? -6 : -18), 0, 0]})), k(N705B + 2, 'idle'), k(L701, {ra: [d(90), 0, d(-10)], re: [d(10), 0, 0], head: [d(12), 0, 0]}, 'pop'), k(T_KICK - 0.1, KICK, 'pop'), k(T_KICK + 0.6, 'idle'), k(N722, SCARED), k(N727, 'idle'), k(N728, CHEER)],
	faces: [f(0, 'worried'), f(N704, 'terror'), f(N705B, 'sus'), f(L701, 'sus'), f(N707, 'terror'), f(N711, 'sus'), f(N718, 'terror'), f(T_KICK, 'sus'), f(N722, 'shock'), f(N727, 'happy'), f(Z701, 'joy')],
	talk: ['l701'], runMul: 1.25,
	yawFn: (t) => (t >= N704 && t < T_LEORUN ? Math.atan2(-11.3 + 13.3, 45 - 22) : undefined),
});
ALL.lake.leoD7.vis = [[D7[0], N729B - 0.05]];
// Speed: woods -> beach (slow) -> chases -> phones -> Grandma -> pier -> turn -> SIUUU -> water
const SPW: V3 = [-11.3, 0, 45];
const SPD_STOP_PHONES: V3 = [-13.4, 0, 14.6];
const SPD_GMA: V3 = [-13.8, 0, PIER_Z + 0.4];
const SPD_PIER_END: V3 = [KICK_X + 1.4, DY, PIER_Z];
const T_SPDFLY = T_JUMPED + 0.2;
const flyU = (t: number) => cl((t - T_SPDFLY) / (T_SPLASH - T_SPDFLY));
reg('lake', 'spdD7', {
	avatar: 'speed_mon', fs: 'speed', start: SPW, yaw0: PI, vis: [[N704 - 0.05, T_SPLASH + 0.2]],
	moves: [mv(N704 + 0.3, S701 - 0.2, [-12.4, 0, 32]), mv(N707 + 0.3, N709 + 1.1, SPD_STOP_PHONES, true), mv(N712 + 0.3, N713 + 1.3, SPD_GMA, true), mv(N715 + 1.4, N716 + 1.0, [-15.6, DY, PIER_Z], false), mv(N716 + 1.0, N717 + 2.6, SPD_PIER_END, false)],
	turns: [tn(S701, PI - 0.1), tn(N710, PI - 0.3), tn(N714, -PI / 2 - 0.2), tn(N720, PI + 0.6), tn(N721 + 0.3, -PI / 2), tn(N722 + 0.3, PI / 2)],
	posFn: (t) => {
		if (t < T_SPDFLY) return undefined;
		const u = flyU(t);
		return [SPD_PIER_END[0] + (-31 - SPD_PIER_END[0]) * u, DY + 4.2 * Math.sin(u * PI) - (u > 0.9 ? (u - 0.9) * 8 : 0), PIER_Z];
	},
	yawFn: (t) => (t >= T_SPUNAIR && t < T_SPLASH ? -PI / 2 + (t - T_SPUNAIR) * 9 : undefined),
	keys: [k(0, MONSTER), k(S701, {...HUNCH, ra: [d(90), 0, d(-20)], re: [d(20), 0, 0], head: [d(20), 0, 0]}), k(N707, {...MONSTER, head: [d(40), 0, 0], la: [d(120), 0, d(-30)], ra: [d(120), 0, d(30)]}, 'pop'), k(N707 + 0.4, FOURS, 'pop'),
		k(T_STRAIGHT, {la: [d(10), 0, d(-6)], ra: [d(10), 0, d(6)]}, 'pop'), k(T_HAIR, {rh: [0.2, 2.1, -0.2], hw: [0, 1, 0], head: [d(-6), 0, 0]}, 'pop'), k(S702, {ra: [d(150), 0, d(30)], re: [d(20), 0, 0]}, 'pop'), ...Array.from({length: 4}, (_, b) => k(N711 + b * 0.35, b % 2 ? DANCE_B : DANCE_A, 'pop')), k(T_KISS, {rh: [0.1, 1.9, -0.6], hw: [0, 1, 0]}, 'pop'), k(T_KISS + 0.3, {ra: [d(120), 0, d(-30)], re: [d(10), 0, 0]}), k(N712, FOURS, 'pop'),
		k(N714, {...MONSTER, head: [d(20), 0, 0]}), ...Array.from({length: 6}, (_, b) => k(N714 + 0.5 + b * 0.15, {...MONSTER, torso: [0, 0, d(b % 2 ? 4 : -4)]})), k(S703, ARGUE, 'pop'), ...Array.from({length: 4}, (_, b) => k(N715 + b * 0.8, b % 2 ? ARGUE2 : ARGUE)), k(N716 + 1, {...MONSTER, head: [d(-30), 0, 0]}), k(N718, GRAB, 'pop'), k(N720, {...MONSTER, head: [d(20), d(30), 0]}, 'pop'),
		...Array.from({length: 10}, (_, b) => k(N722 + b * 0.18, {...SCARED, torso: [0, d(b % 2 ? 8 : -8), d(b % 2 ? 6 : -6)], head: [d(10), d(b % 2 ? 10 : -10), 0]})), k(N723, {la: [d(40), 0, d(-20)], ra: [d(40), 0, d(20)]}), k(T_JUMPED, TUCK, 'pop'), k(T_SPUNAIR, SPIN), k(S704 - 0.1, SIUUU, 'pop'), k(N724, FALL, 'pop')],
	faces: [f(0, 'glow'), f(S701, 'sus'), f(N707, 'wide'), f(T_STRAIGHT, 'neutral'), f(S702, 'happy'), f(N712, 'wide'), f(N714, 'sus'), f(N716, 'neutral'), f(N718, 'wide'), f(N720, 'sus'), f(N722, 'neutral'), f(T_NOBODY, 'happy'), f(S704 - 0.1, 'siuuu')], talk: ['s701', 's702', 's703', 's704'], runMul: 1.3, eyes: true,
});
// the town hiding, then Ava + phones, Grandma, Jay + Tony in the boat
const PHONES: V3[] = [[-12.0, 0, 12.2], [-11.4, 0, 13.4], [-12.6, 0, 11.2], [-10.8, 0, 14.6], [-11.0, 0, 11.6], [-10.2, 0, 13.0], [-11.8, 0, 15.6], [-10.4, 0, 16.2]];
const PH_AV = ['mia', 'tess', 'ben', 'rosa', 'dex', 'nora', 'theo', 'lily'];
const PH_UP: [number, number] = [T_PHONES, N712 + 0.1];
PHONES.forEach((p, i) => reg('lake', `phone${i}`, {
	avatar: PH_AV[i], fs: i === 0 || i === 3 || i === 5 || i === 7 ? 'girl' : 'crowd', start: [p[0] + 1.0, 0, p[2]], yaw0: -PI / 2 + 0.4, vis: [[N702, N727]],
	moves: [mv((i === 0 ? T_AVAJUMP : T_PHONES - 0.2) + i * 0.05, (i === 0 ? T_AVAJUMP : T_PHONES - 0.2) + 0.7 + i * 0.05, p, true)],
	turns: [tn(T_PHONES + 0.4, Math.atan2(SPD_STOP_PHONES[0] - p[0], SPD_STOP_PHONES[2] - p[2]))],
	keys: [k(0, {waist: [d(-50), 0, 0], lk: [d(-60), 0, 0], rk: [d(-60), 0, 0], rootY: -0.6, la: [d(40), 0, d(-10)], ra: [d(40), 0, d(10)]}), k(T_PHONES - 0.2, 'idle', 'pop'), k(T_PHONES + 0.3, FILM, 'pop'), k(N712 + 0.1, {la: [d(20), 0, d(-10)], ra: [d(20), 0, d(10)]})],
	faces: [f(0, 'worried'), f(T_PHONES, 'sus'), f(N712, 'worried')], rHand: (t) => (t > T_PHONES - 0.3 ? <PhoneProp lit={t >= PH_UP[0] && t < PH_UP[1]} face /> : null),
}));
reg('lake', 'gmaD7', {avatar: 'grandma', fs: 'gma', start: [-15.3, DY, PIER_Z + 0.75], yaw0: PI / 2, ground: false, vis: [[N702, N727]], moves: [mv(N713, N713 + 0.6, [-14.9, DY, PIER_Z + 0.4])], turns: [tn(N713 + 0.7, PI / 2 + 0.2)], keys: [k(0, {waist: [d(-40), 0, 0], lk: [d(-50), 0, 0], rk: [d(-50), 0, 0], rootY: -0.5}), k(N713, HANDS_HIPS, 'pop'), k(G701, {ra: [d(150), 0, d(20)], re: [d(10), 0, 0], head: [d(14), 0, 0]}, 'pop'), k(N714, HANDS_HIPS), k(N715 + 1.0, {rh: [0.12, 1.25, -0.75], hw: [0, 1, 0]}), k(N716, HANDS_HIPS)], faces: [f(0, 'worried'), f(N713, 'sus'), f(G701, 'happy'), f(N714, 'smile')], talk: ['g701'], rHand: (t) => (t > N715 + 0.9 && t < N716 ? <Mug /> : null)});
const BOAT: V3 = [-21.5, -0.38, PIER_Z + 1.9];
reg('lake', 'jayD7', {avatar: 'milo', fs: 'crowd', start: [BOAT[0] + 0.1, BOAT[1] + 0.42, BOAT[2] + 0.5], yaw0: -PI / 2 + 0.6, ground: false, vis: [[N702, N727]], keys: [k(0, SIT({head: [d(20), 0, 0]})), k(N719 + 1, BARK_SIT, 'pop'), k(N720, SIT({head: [d(30), 0, 0]}))], faces: [f(0, 'worried'), f(N728, 'joy')], barks: [[N719 + 1.0, N719 + 3.4]]});
reg('lake', 'tonyD7', {avatar: 'gary', fs: 'crowd', start: [BOAT[0] - 0.1, BOAT[1] + 0.42, BOAT[2] - 0.6], yaw0: -PI / 2 + 0.9, ground: false, vis: [[N702, N727]], keys: [k(0, SIT({la: [d(70), 0, d(-10)], ra: [d(70), 0, d(10)]})), k(T_TONYW, SIT({rh: [0.0, 1.55, -0.6], hw: [0, 1, 0]}), 'pop'), k(N720 + 0.6, SIT())], faces: [f(0, 'sus')], rHand: (t) => (t < N720 + 0.6 ? <Whistle /> : null)});
reg('lake', 'zoeTruck', {avatar: 'zoe', fs: 'zoe', start: [-8.6, 0, 24.0], yaw0: -PI / 2 + 0.4, vis: [[N702, N727]], keys: [k(0, {waist: [d(-10), 0, 0]}), k(T_ZBARK, BARK, 'pop'), k(T_ZBARK + 0.8, 'idle')], faces: [f(0, 'worried')], barks: [[T_ZBARK, T_ZBARK + 0.6]]});
reg('lake', 'momTruck', {avatar: 'mom', fs: 'mom', start: [-8.4, 0, 25.4], yaw0: -PI / 2 + 0.2, vis: [[N702, N727]], keys: [k(0, {la: [d(60), 0, d(-10)], le: [d(40), 0, 0]})], faces: [f(0, 'worried')]});
reg('lake', 'louHide', {avatar: 'pizza_guy', fs: 'crowd', start: [-7.6, 0, 28.6], yaw0: -PI / 2 + 0.6, vis: [[N702, N727]], keys: [k(0, SCARED)], faces: [f(0, 'worried')]});
// the celebration
const PARTY: [number, number] = [N727 - 0.05, N730 - 0.05];
const PARTY_C: [string, string, V3, string][] = [['zoe', 'zoe', [-14.0, 0, PIER_Z + 1.6], 'joy'], ['mom', 'mom', [-13.0, 0, PIER_Z + 2.4], 'happy'], ['jax', 'max', [-13.4, 0, PIER_Z + 3.4], 'laugh'], ['milo', 'crowd', [-12.4, 0, PIER_Z + 1.2], 'laugh'], ['mia', 'girl', [-12.2, 0, PIER_Z + 3.4], 'happy'], ['pizza_guy', 'crowd', [-9.0, 0, 24.0], 'smile'], ['grandma', 'gma', [-12.6, 0, PIER_Z + 4.6], 'joy'], ['tess', 'crowd', [-11.4, 0, PIER_Z + 2.2], 'joy'], ['ben', 'crowd', [-11.6, 0, PIER_Z + 4.0], 'happy'], ['principal', 'crowd', [-10.8, 0, PIER_Z + 3.2], 'smile']];
PARTY_C.forEach(([av, fs, p, face], i) => reg('lake', `party${i}`, {
	avatar: av, fs, start: [p[0] + 4 + (i % 3), 0, p[2] + 6 - (i % 4)], yaw0: -PI / 2, vis: [PARTY],
	moves: [mv(N727 + 0.2 + i * 0.12, N727 + 3.2 + i * 0.12, p, true)], turns: [tn(N727 + 3.4 + i * 0.12, -PI / 2 - 0.4 + (i % 3) * 0.3)],
	keys: [k(0, 'idle'), k(N728, CHEER, 'pop'), k(N728 + 0.8 + (i % 3) * 0.2, {la: [d(150), 0, d(-30)], ra: [d(60), 0, d(30)], head: [d(14), 0, 0]}), k(N728 + 1.6, CHEER), k(N729, i === 5 ? {ra: [d(80), 0, d(10)], re: [d(40), 0, 0]} : {la: [d(70), 0, d(-10)], le: [d(100), 0, 0]})],
	faces: [f(0, face)], talk: i === 0 ? ['z701'] : undefined, runMul: 1.2,
	rHand: (t) => (t > N729 + 0.6 + i * 0.1 ? <Cone c={['#ff8fb8', '#7fe0c0', '#6b3f22', '#fff1c8', '#8fc8ff'][i % 5]} /> : null),
	lHand: (t) => (i === 6 && t > T_GMA2 ? <Cone c="#ff8fb8" /> : null),
}, 'stand'));
reg('lake', 'tonyCarry', {avatar: 'gary', fs: 'crowd', start: [-14.2, 0, PIER_Z + 0.6], yaw0: PI / 2 + 0.3, vis: [[N729B - 0.05, N730 - 0.05]], keys: [k(0, {la: [d(170), 0, d(-20)], le: [d(30), 0, 0], ra: [d(170), 0, d(20)], re: [d(30), 0, 0]})], faces: [f(0, 'laugh')]}, 'stand');
reg('lake', 'leoShoulders', {avatar: 'kai', fs: 'leo', start: [-14.2, 1.52, PIER_Z + 0.6], yaw0: PI / 2 + 0.3, ground: false, vis: [[N729B - 0.05, N730 - 0.05]], keys: [k(0, {...SIT({rootY: -2}), ...CHEER})], faces: [f(0, 'joy')]});
reg('lake', 'avaFilm7', {avatar: 'mia', fs: 'girl', start: [-11.2, 0, PIER_Z + 1.4], yaw0: -PI / 2 - 0.2, vis: [[N729B - 0.05, N730 - 0.05]], keys: [k(0, FILM)], faces: [f(0, 'happy')], rHand: () => <PhoneProp lit face />}, 'stand');
// sleep
reg('bed', 'leoSleep7', {avatar: 'kai', fs: 'leo', start: [-0.95, 0.58, BED.z], yaw0: PI / 2, ground: false, vis: [[N730 - 0.1, N801 - 0.3]], keys: [k(0, LIE({head: [d(-4), d(-14), 0]}))], faces: [f(0, 'sleep')]});

// ---------------------------------------------------------------- Day 7 effects: pier lamps, splash, red glow, the blue glow
const lampOn = (t: number) => (i: number) => (t < D7[0] ? 0 : t < T_OUT + i * 0.45 ? 1 : 0);
LAKE_EXTRAS.push((t) => {
	if (t < D7[0] - 0.1 || t > N730) return null;
	const sp = t >= T_SPLASH && t < T_SPLASH + 1.6 ? (t - T_SPLASH) / 1.6 : -1;
	const red = t >= T_SPLASH + 0.6 && t < T_REDOFF + 0.4 ? 1 : 0;
	return (
		<>
			<PierLamps on={lampOn(t)} />
			{sp >= 0 &&
				Array.from({length: 18}, (_, i) => {
					const a = (i / 18) * PI * 2;
					const r = 0.4 + sp * 2.2;
					return (
						<mesh key={i} position={[-31 + Math.cos(a) * r * 0.6, -0.2 + Math.sin(sp * PI) * (1.6 + (i % 3) * 0.6), PIER_Z + Math.sin(a) * r * 0.6]} scale={0.2 + 0.25 * (1 - sp)}>
							<sphereGeometry args={[1, 8, 6]} />
							<meshStandardMaterial color="#eaf6ff" transparent opacity={0.85 * (1 - sp)} />
						</mesh>
					);
				})}
			{red > 0 && (
				<>
					<pointLight position={[-31, -0.1, PIER_Z]} color="#ff2a1a" intensity={6 + Math.sin(t * 7) * 2} distance={9} />
					<mesh position={[-31, -0.205, PIER_Z]} rotation={[-PI / 2, 0, 0]}>
						<circleGeometry args={[1.6 + 0.2 * Math.sin(t * 5), 24]} />
						<meshBasicMaterial color={[1.4, 0.1, 0.05]} transparent opacity={0.55} toneMapped={false} />
					</mesh>
					{Array.from({length: 10}, (_, i) => (
						<mesh key={`b${i}`} position={[-31 + Math.sin(i * 2.3 + t * 3) * 1.0, -0.18 + ((t * 0.8 + i * 0.13) % 0.25), PIER_Z + Math.cos(i * 1.7 + t * 2) * 1.0]}>
							<sphereGeometry args={[0.06 + (i % 3) * 0.03, 8, 6]} />
							<meshStandardMaterial color="#ffffff" transparent opacity={0.7} />
						</mesh>
					))}
				</>
			)}
		</>
	);
});
LAKE_EXTRAS.push((t) =>
	t >= N807 - 0.2 ? (
		<>
			<pointLight position={[-31, 0.1, PIER_Z]} color="#9ad4ff" intensity={2 + 6 * cl((t - N807) / 2.5)} distance={10} />
			<mesh position={[-31, -0.205, PIER_Z]} rotation={[-PI / 2, 0, 0]}>
				<circleGeometry args={[0.6 + 1.4 * cl((t - N807) / 2.5), 28]} />
				<meshBasicMaterial color={[0.9, 1.3, 1.8]} transparent opacity={0.65 * cl((t - N807 + 0.2) / 1.2)} toneMapped={false} />
			</mesh>
			<mesh position={[-31, -0.2, PIER_Z]} rotation={[-PI / 2, 0, 0]}>
				<ringGeometry args={[0.9 + 1.2 * cl((t - N807) / 2.5), 1.1 + 1.3 * cl((t - N807) / 2.5), 32]} />
				<meshBasicMaterial color={[2.4, 2.4, 2.6]} transparent opacity={0.5 * cl((t - N807) / 1.5)} toneMapped={false} />
			</mesh>
		</>
	) : null,
);

// ---------------------------------------------------------------- shots: Day 6
SNOW_EXTRAS.push((t) => (t >= D604[0] && t < D604[1] ? <FamilyCar p={driveH(t).p} yaw={0} wheel={-t * 12} lights={false} /> : null));
const SNP = SNOWSCENE(0, [-9, 0, 2]);
const SNC = SNOWSCENE(0, [1.75, 0, 0]);
const TN = town(false, [2.5, 1, 1]);
const LKd = (f0: V3) => (t: number) => <LakeScene t={t} tod={1} focus={f0} />;
const LKn = (f0: V3) => (t: number) => <LakeScene t={t} tod={2} focus={f0} />;
S(N601 - 2.6, drone([st(N601 - 2.6, [-9, 1.0, 2.2], PI / 2 + 0.5, 8, 5.2, {fov: 50, drift: 1})]), 'snow', SNP);
S(G601 - 0.05, onA('snow', 'gmaPorch6', G601, {dist: 2.4, yaw: PI / 2 - 0.4, pitch: 4, fov: 40}), 'snow', SNP);
S(N602 - 0.05, onTwo('snow', 'leoPorch', 'gmaPorch6', N602, {dist: 2.8, yaw: PI / 2, pitch: 18}), 'snow', SNP);
S(N602 + 1.4, onP([-8.62, DECK + 0.62, 2.25], PI / 2, 70, 0.9, N602 + 1.4, {fov: 40, push: -0.02}), 'snow', (t) => (
	<>
		{SNP(t)}
		<BigNote p={[-8.62, DECK + 0.62, 2.25]} yaw={-PI / 2} n={t >= T_ADD + 0.4 ? 5 : 4} />
	</>
));
S(G602 - 0.05, onA('snow', 'gmaPorch6', G602, {dist: 2.3, yaw: PI / 2 + 0.2, pitch: 4, fov: 40}), 'snow', SNP);
S(N603 - 0.05, onA('snow', 'leoPorch', N603, {dist: 2.4, yaw: PI / 2 - 0.2, pitch: 2, fov: 40, push: -0.12}), 'snow', SNP);
S(N604 - 0.05, chase({target: (t) => headOf(ALL.snow.gmaDrv, t, -0.1), yaw: PI - 0.35, pitch: 4, dist: 2.8, fov: 44, smooth: 0.2}), 'snow', SNC);
S(T_WHOLECAR - 0.05, chase({target: (t) => [driveH(t).p[0], 1.3, driveH(t).p[2]], yaw: -PI / 2 + 0.3, pitch: 6, dist: 4.6, fov: 48, smooth: 0.2}), 'snow', SNC);
S(N605 - 0.05, drone([st(N605 - 0.05, [2.6, 1.1, 0.4], PI / 2 + 0.6, 16, 8, {fov: 52, drift: 1})]), 'town', TN);
S(T_NOD - 0.05, onA('town', 'plan0', T_NOD, {dist: 2.8, off: 0.2, pitch: 4}), 'town', TN);
S(N606 - 0.05, onA('town', 'leoPlan', N606, {dist: 2.8, off: 0.3, pitch: 4}), 'town', TN);
S(N606 + 1.6, onTwo('town', 'plan2', 'plan3', N606 + 1.6, {dist: 3.4, pitch: 6}), 'town', TN);
S(N606B - 0.05, onA('town', 'patel', N606B + 1.8, {dist: 2.8, off: 0.3, pitch: 6, at: N606B + 2.0}), 'town', TN);
S(T_BROOKS - 0.05, onA('town', 'brooksP', T_BROOKS, {dist: 2.6, off: 0.2, pitch: 4}), 'town', TN);
S(T_MAYOR - 0.05, onTwo('town', 'mayorP', 'leoPlan', T_MAYOR + 1.1, {dist: 3.4, pitch: 6}), 'town', TN);
S(N606C - 0.05, drone([st(N606C - 0.05, [-12.8, 1.0, 15.5], PI / 2 + 0.5, 14, 7.5, {fov: 52, drift: 1.2})]), 'lake', LKd([-13, 0, 15]));
S(T_WHO - 0.05, onA('lake', 'leoPrac', T_WHO, {dist: 3.0, off: 0.2, pitch: 6}), 'lake', LKd([-13, 0, 15]));
S(T_WHO + 2.6, drone([st(T_WHO + 2.6, [-14, 0.8, 12], PI / 2 + 0.9, 16, 10, {fov: 52})]), 'lake', LKd([-14, 0, 12]));
S(N607 - 0.05, onA('lake', 'jayBall', N607, {dist: 2.6, off: 0.2, pitch: 4}), 'lake', LKd([-13, 0, 15]));
S(T_AVA - 0.05, onA('lake', 'avaPhones', T_AVA, {dist: 2.4, off: -0.2, pitch: 4}), 'lake', LKd([-13, 0, 14]));
S(T_TONY - 0.05, onA('lake', 'tonyBoat', T_TONY, {dist: 3.2, off: 0.6, pitch: 6}), 'lake', LKd([-14, 0, 8]));
S(T_LOU - 0.05, onP([-6.8, 1.6, 26], PI / 2 + 0.8, 8, 7.5, T_LOU, {fov: 50}), 'lake', LKd([-7, 0, 25]));
S(N608 - 0.05, drone([st(N608 - 0.05, [-16, 0.6, 12], PI / 2 + 0.6, 26, 20, {fov: 52, drift: 1})]), 'lake', LKd([-16, 0, 12]));
S(N609 - 0.05, drone([st(N609 - 0.05, [GOAL_X + 0.4, 0.9, PIER_Z], PI / 2 + 0.4, 10, 5.4, {fov: 48, creep: 0.4})]), 'lake', LKd([-24, 0, 9]));
S(N610 - 0.05, onP([GOAL_X - 3, -0.1, PIER_Z], PI / 2 + 0.2, 22, 6.5, N610, {fov: 46}), 'lake', LKd([-26, 0, 9]));
S(N610B - 0.05, onA('lake', 'leoKick', N610B + 0.2, {dist: 3.4, yaw: 0.9, pitch: 6}), 'lake', LKd([-24, 0, 9]));
S(T_ZCOUNT - 0.05, onA('lake', 'zoeCount', T_ZCOUNT, {dist: 2.6, off: 0.3, pitch: 6}), 'lake', LKd([-14, 0, 11]));
S(T_ZCOUNT + 3.2, onP([GOAL_X + 0.6, 0.6, PIER_Z], PI / 2 - 0.5, 8, 4.6, T_ZCOUNT + 3.2, {fov: 48}), 'lake', LKd([-24, 0, 9]));

// ---------------------------------------------------------------- shots: Day 7
const LN = LKn([-13.5, 0, 16]);
const LP = LKn([-20, 0, 9]);
S(N701 - 2.6, drone([st(N701 - 2.6, [-16, 0.6, 14], PI / 2 + 0.6, 22, 18, {fov: 52, drift: 1})]), 'lake', LN);
S(N702 - 0.05, onA('lake', 'leoD7', N702, {dist: 3.2, yaw: PI - 0.5, pitch: 6}), 'lake', LN);
S(T_HIDING - 0.05, drone([st(T_HIDING - 0.05, [-11.5, 0.6, 12.5], PI / 2 + 0.4, 12, 4.6, {fov: 50}), st(T_HIDING + 2.6, [-8.4, 0.9, 25], PI / 2 + 0.2, 10, 5.0, {fov: 50}), st(T_HIDING + 4.6, [BOAT[0], 0.2, BOAT[2]], PI / 2 + 1.3, 8, 5.0, {fov: 50})]), 'lake', LN);
S(N703 - 0.05, onP([-20.5, 1.4, PIER_Z], PI / 2 + 0.7, 10, 9.0, N703, {fov: 50}), 'lake', LP);
S(N704 - 0.05, onP([-11.6, 1.6, 40], PI - 0.4, 4, 9.0, N704, {fov: 44}), 'lake', LKn([-12, 0, 36]));
S(S701 - 0.05, onA('lake', 'spdD7', S701, {dist: 3.0, yaw: PI - 0.2, pitch: -6, fov: 40}), 'lake', LKn([-12, 0, 30]));
S(N705 - 0.05, onA('lake', 'leoD7', N705, {dist: 2.6, yaw: 0.2, pitch: 4, fov: 42}), 'lake', LN);
S(N705B - 0.05, onP([-8.6, 1.0, 24], -PI / 2 - 0.6 + PI, 4, 3.0, N705B, {fov: 44}), 'lake', LKn([-8, 0, 24]));
S(T_ZBARK - 0.05, onA('lake', 'zoeTruck', T_ZBARK, {dist: 2.4, yaw: -PI / 2 + 0.2 + PI, pitch: 4, fov: 40}), 'lake', LKn([-8, 0, 24]));
S(N706 - 0.05, onA('lake', 'leoD7', N706, {dist: 2.6, yaw: 0.6, pitch: 2, fov: 40}), 'lake', LN);
S(T_SLOW - 0.05, onTwo('lake', 'leoD7', 'spdD7', T_SLOW, {dist: 5.0, pitch: 6, yaw: -PI / 2 - 0.3 + PI}), 'lake', LKn([-13, 0, 26]));
S(N707 - 0.05, SH(onA('lake', 'spdD7', N707, {dist: 3.0, yaw: PI - 0.3, pitch: -4, fov: 40}), 0.03, N707, N707 + 0.9), 'lake', LKn([-12, 0, 30]));
S(T_IRAN - 0.05, run('lake', 'leoD7', {off: PI + 0.5, dist: 3.4, pitch: 6}), 'lake', LKn([-13.5, 0, 16]));
S(N708 - 0.05, run('lake', 'spdD7', {off: 0.8, dist: 5.6, pitch: 6}), 'lake', LKn([-13.5, 0, 16]));
S(N709 - 0.05, drone([st(N709 - 0.05, [-12.2, 1.0, 13.0], -PI / 2 - 0.3 + PI, 8, 5.6, {fov: 52})]), 'lake', LKn([-12, 0, 13]));
S(T_PHONES - 0.05, drone([st(T_PHONES - 0.05, [-12.0, 1.0, 13.4], PI / 2 + 0.5, 14, 6.6, {fov: 52})]), 'lake', LKn([-12, 0, 13]));
S(N710 - 0.05, onA('lake', 'spdD7', N710 + 0.2, {dist: 3.4, yaw: PI / 2 + 0.6, pitch: -4, fov: 44}), 'lake', LKn([-13, 0, 14]));
S(T_HAIR - 0.05, onA('lake', 'spdD7', T_HAIR, {dist: 2.6, yaw: PI / 2 + 0.3, pitch: -2, fov: 40}), 'lake', LKn([-13, 0, 14]));
S(S702 - 0.05, onA('lake', 'spdD7', S702, {dist: 2.4, yaw: PI / 2 + 0.1, pitch: -2, fov: 38}), 'lake', LKn([-13, 0, 14]));
S(N711 - 0.05, onTwo('lake', 'spdD7', 'phone0', N711, {dist: 6.0, pitch: 8, yaw: PI + 0.4}), 'lake', LKn([-13, 0, 14]));
S(T_AHEAD - 0.05, run('lake', 'leoD7', {off: PI + 0.6, dist: 3.6, pitch: 6}), 'lake', LKn([-14, 0, 11]));
S(N712 - 0.05, onA('lake', 'spdD7', N712 + 0.2, {dist: 4.0, yaw: PI / 2 + 0.9, pitch: 0, fov: 44}), 'lake', LKn([-13, 0, 14]));
S(N713 - 0.05, onA('lake', 'gmaD7', N713 + 0.7, {dist: 3.0, yaw: PI / 2 + 0.5, pitch: 6, at: N713 + 0.8}), 'lake', LP);
S(G701 - 0.05, onA('lake', 'gmaD7', G701, {dist: 2.4, yaw: PI / 2 + 0.3, pitch: 2, fov: 40}), 'lake', LP);
S(N714 - 0.05, onTwo('lake', 'gmaD7', 'spdD7', N714, {dist: 4.6, pitch: 6, yaw: PI + 0.3}), 'lake', LP);
S(S703 - 0.05, SH(onA('lake', 'spdD7', S703, {dist: 2.6, yaw: -PI / 2 - 0.5 + PI, pitch: -4, fov: 38}), 0.03, S703, S703 + 1.2), 'lake', LP);
S(N715 - 0.05, onTwo('lake', 'gmaD7', 'spdD7', N715, {dist: 4.0, pitch: 4, yaw: PI - 0.3}), 'lake', LP);
S(T_RANPIER - 0.05, run('lake', 'leoD7', {off: PI + 0.4, dist: 3.4, pitch: 8}), 'lake', LP);
S(N716 - 0.05, drone([st(N716 - 0.05, [-19, 0.6, PIER_Z], PI + 0.2, 12, 9.5, {fov: 52, drift: -1.2})]), 'lake', LP);
S(T_CREAK - 0.05, onA('lake', 'spdD7', T_CREAK, {dist: 3.4, yaw: -PI / 2 + 0.6, pitch: 0, fov: 44}), 'lake', LP);
S(T_DOWN - 0.05, onP([-21, -0.1, PIER_Z + 1.3], PI / 2 + 1.0, 18, 3.6, T_DOWN, {fov: 48}), 'lake', LP);
S(N717 - 0.05, onA('lake', 'leoD7', N717 + 0.2, {dist: 2.8, yaw: PI / 2 + 0.4, pitch: 6, at: N717 + 0.5}), 'lake', LP);
S(N718 - 0.05, onTwo('lake', 'leoD7', 'spdD7', N718, {dist: 3.8, pitch: 4, yaw: PI - 0.2}), 'lake', LP);
S(T_CLAWS - 0.05, onA('lake', 'leoD7', T_CLAWS, {dist: 2.3, yaw: PI / 2 + 0.2, pitch: 2, fov: 38}), 'lake', LP);
S(N719 - 0.05, onP([BOAT[0], 0.5, BOAT[2]], PI / 2 + 1.1, 6, 3.2, N719, {fov: 46}), 'lake', LP);
S(T_TONYW - 0.05, onA('lake', 'tonyD7', T_TONYW, {dist: 2.4, yaw: PI - 0.2, pitch: 6, fov: 42}), 'lake', LP);
S(N720 - 0.05, onA('lake', 'spdD7', N720 + 0.3, {dist: 3.0, yaw: PI - 0.6, pitch: 0, fov: 42}), 'lake', LP);
S(N721 - 0.05, onP([KICK_X - 0.6, 0.7, PIER_Z], PI - 0.3, 8, 3.6, N721, {fov: 48}), 'lake', LP);
S(T_KICK + 0.25, onP([GOAL_X + 0.1, 0.7, PIER_Z], PI / 2 - 0.4, 6, 2.6, T_KICK + 0.25, {fov: 44}), 'lake', LP);
S(N722 - 0.05, onA('lake', 'spdD7', N722 + 0.3, {dist: 3.0, yaw: PI / 2 + 0.3, pitch: -2, fov: 42}), 'lake', LP);
S(T_NOBODY - 0.05, onA('lake', 'spdD7', T_NOBODY, {dist: 2.4, yaw: PI / 2 + 0.1, pitch: -4, fov: 38}), 'lake', LP);
S(N723 - 0.05, onP([-28, 2.2, PIER_Z], PI - 0.15, 4, 11.0, N723, {fov: 52}), 'lake', LKn([-28, 0, 9]));
S(S704 - 0.05, chase({target: (t) => headOf(ALL.lake.spdD7, t, -0.4), yaw: PI / 2 + 0.6, pitch: -8, dist: 4.6, fov: 44, smooth: 0.15}), 'lake', LKn([-28, 0, 9]));
S(N724 - 0.05, onP([-31, 0.4, PIER_Z], PI / 2 + 0.6, 12, 9.0, N724, {fov: 50}), 'lake', LKn([-30, 0, 9]));
S(N725 - 0.05, onA('lake', 'leoD7', N725, {dist: 2.6, yaw: -PI / 2 + 0.5, pitch: 4, fov: 40}), 'lake', LP);
S(N726 - 0.05, onP([-31, -0.2, PIER_Z], PI / 2 + 0.4, 28, 6.0, N726, {fov: 46, push: -0.15}), 'lake', LKn([-30, 0, 9]));
S(T_REDOFF - 0.05, onP([-31, -0.2, PIER_Z], PI / 2 + 0.6, 20, 7.5, T_REDOFF, {fov: 46}), 'lake', LKn([-30, 0, 9]));
S(N727 - 0.05, onA('lake', 'leoD7', N727 + 0.2, {dist: 2.8, yaw: PI / 2 + 0.2, pitch: 4}), 'lake', LP);
S(Z701 - 0.05, onA('lake', 'party0', Z701 + 0.2, {dist: 3.0, yaw: PI / 2 + 0.3, pitch: 4, at: Z701 + 0.4}), 'lake', LN);
S(N728 - 0.05, drone([st(N728 - 0.05, [-13.0, 1.0, PIER_Z + 2.5], PI / 2 + 0.4, 10, 6.4, {fov: 52, drift: 1.4})]), 'lake', LN);
S(T_JAYSHOUT - 0.05, onA('lake', 'party3', T_JAYSHOUT, {dist: 2.6, yaw: PI / 2 + 0.2, pitch: 4}), 'lake', LN);
S(N729 - 0.05, drone([st(N729 - 0.05, [-12, 1.0, 16], PI / 2 + 0.6, 14, 11, {fov: 52, drift: 1})]), 'lake', LN);
S(T_LOUFREE - 0.05, onA('lake', 'party5', T_LOUFREE, {dist: 2.6, yaw: PI / 2 - 0.2, pitch: 4}), 'lake', LN);
S(T_GMA2 - 0.05, onA('lake', 'party6', T_GMA2, {dist: 2.4, yaw: PI / 2 + 0.2, pitch: 4, fov: 40}), 'lake', LN);
S(N729B - 0.05, onA('lake', 'leoShoulders', N729B + 0.1, {dist: 3.6, yaw: PI / 2 + 0.3, pitch: 2, up: -0.6}), 'lake', LN);
S(T_AVAFILM - 0.05, onA('lake', 'avaFilm7', T_AVAFILM, {dist: 2.4, yaw: -PI / 2 - 0.2 + PI * 0, off: 0.3, pitch: 4}), 'lake', LN);
S(N730 - 0.05, drone([st(N730 - 0.05, [-0.95, 0.9, BED.z], -PI / 2 + 0.6 + PI, 30, 2.8, {fov: 46, creep: 0.4})]), 'bed', (t) => <BedScene t={t} night writing={false} dog="sleep" />);
S(N807 - 0.05, drone([st(N807 - 0.05, [-31, 0, PIER_Z], PI / 2 + 0.3, 14, 14, {fov: 46, creep: 0.6})]), 'lake', (t) => <LakeScene t={t} tod={1} focus={[-30, 0, 9]} />);
void [B, Mug, HEART, HUG_SELF, LOOK_DOWN, CARRIED, onTwo, SPIN];
