/**
 * Things every part of the story shares: scarecrow poses, the victims on their poles in the field (they creep closer
 * to the house every morning), IShowSpeed's looks (day / night faces), Leo + Grandad defaults.
 */
import {d, k, LS, PI, reg, WT, Act, f} from './core';
import {COOP, FENCE_Z, VICTIM_POLES} from './World';
import {Pose} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
/** arms out on the crossbar, head hanging a little to one side */
export const ARMS = (tilt = 6, look = 0): P => ({la: [0, 0, d(-84)], ra: [0, 0, d(84)], le: [0, 0, 0], re: [0, 0, 0], head: [d(-10), d(look), d(tilt)], ll: [0, 0, d(-2)], rl: [0, 0, d(2)]});
/** arms out but hands drooping (the hanging scarecrow look) */
export const DROOP = (tilt = 8): P => ({...ARMS(tilt), le: [0, 0, d(-25)], re: [0, 0, d(25)]});
/** IShowSpeed: twitching fingers / head turn on the pole */
export const ARMS_TWITCH = (look: number): P => ({...ARMS(0, look), le: [d(20), 0, d(-30)], re: [d(20), 0, d(30)]});
/** climbing / clinging (to a wall or a pole) */
export const CLING: P = {la: [d(150), 0, d(-30)], le: [d(40), 0, 0], ra: [d(120), 0, d(20)], re: [d(60), 0, 0], ll: [d(40), 0, d(-14)], lk: [d(-60), 0, 0], rl: [d(10), 0, d(10)], rk: [d(-30), 0, 0], head: [d(10), 0, 0]};
export const PUSH: P = {waist: [d(-30), 0, 0], la: [d(95), 0, d(-6)], le: [d(25), 0, 0], ra: [d(95), 0, d(6)], re: [d(25), 0, 0], ll: [d(-25), 0, 0], rl: [d(35), 0, 0], rk: [d(-30), 0, 0], head: [d(25), 0, 0]};
export const FLAG: P = {la: [d(175), 0, d(-12)], le: [d(10), 0, 0], ra: [d(175), 0, d(12)], re: [d(10), 0, 0], head: [d(14), 0, 0]};
export const DRIVE: P = {ll: [d(80), 0, d(-6)], rl: [d(80), 0, d(6)], lk: [d(-80), 0, 0], rk: [d(-80), 0, 0], rootY: -1.6, la: [d(55), 0, d(-6)], le: [d(30), 0, 0], ra: [d(55), 0, d(6)], re: [d(30), 0, 0]};
export const RIDE: P = {la: [d(40), 0, d(-6)], le: [d(50), 0, 0], ra: [d(40), 0, d(6)], re: [d(50), 0, 0], head: [d(4), 0, 0]};

/** where the field scarecrows stand over the story: on their poles, then closer every morning */
const T_CLOSER = LS('n068');
const CLOSE: V3[] = VICTIM_POLES.map((p, i) => [p[0] * 0.8 + (i % 2 ? 1 : -1) * 0.5, 0, FENCE_Z - 2.4 - (i % 3) * 1.6]);
export const victimPos = (i: number, t: number): V3 => {
	const p = t < T_CLOSER ? VICTIM_POLES[i] : CLOSE[i];
	return [p[0], 0.45, p[2]];
};
/** the victims: postman, footballer, bride, Gary, five more, (Doug is separate) */
export const VICTIMS: {id: string; avatar: string; hat?: Act['hat']; who: string}[] = [
	{id: 'vPost', avatar: 'fogg', hat: 'post', who: 'postman'},
	{id: 'vFoot', avatar: 'footy', who: 'footballer'},
	{id: 'vBride', avatar: 'bride', hat: 'veil', who: 'bride'},
	{id: 'vGary', avatar: 'theo', who: 'Gary'},
	{id: 'v5', avatar: 'ben', who: ''},
	{id: 'v6', avatar: 'tess', who: ''},
	{id: 'v7', avatar: 'milo', hat: 'flat', who: ''},
	{id: 'v8', avatar: 'remy', who: ''},
	{id: 'v9', avatar: 'skye', who: ''},
];
/** field scarecrows exist from the start until the maze chase (they are in the maze after that) */
const FIELD_END = LS('n101') - 0.05;
VICTIMS.forEach((v, i) =>
	reg('farm', v.id, {
		avatar: v.avatar,
		fs: 'sack',
		start: victimPos(i, 0),
		posFn: (t) => victimPos(i, t),
		yaw0: (i % 3 - 1) * 0.18,
		vis: [[0, FIELD_END]],
		ground: false,
		keys: [k(0, DROOP(6 + (i % 3) * 4))],
		faces: [f(0, 'neutral')],
		hat: v.hat,
		straw: true,
		pole: true,
	}),
);
/** Doug as a scarecrow: middle of the field, then by the fence, then by the coop with an egg */
export const DOUG_POLE: V3 = [VICTIM_POLES[9][0], 0.45, VICTIM_POLES[9][2]];
export const DOUG_FENCE: V3 = [2.0, 0.45, FENCE_Z - 1.4];
export const DOUG_COOP: V3 = [COOP[0] - 2.2, 0.0, COOP[2] + 1.6];
const T_DOUG_ON = LS('n044') - 0.2;
const T_N069 = LS('n069');
const T_NEXT = WT('n069', 'next');
const T_AFTER = WT('n069', 'after');
export const dougPos = (t: number): V3 => (t < T_NEXT ? DOUG_POLE : t < T_AFTER ? DOUG_FENCE : DOUG_COOP);
void T_N069;
reg('farm', 'dougCrow', {
	avatar: 'doug',
	fs: 'sack',
	start: DOUG_POLE,
	posFn: dougPos,
	yawFn: (t) => (t < T_AFTER ? 0 : -PI / 2 + 0.3),
	yaw0: 0,
	vis: [[T_DOUG_ON, FIELD_END]],
	ground: false,
	keys: [k(0, DROOP(8)), k(T_AFTER - 0.1, {...DROOP(4), ra: [d(60), 0, d(30)], re: [d(40), 0, 0]})],
	faces: [f(0, 'neutral')],
	hat: 'cowboy',
	straw: true,
	pole: true,
});
