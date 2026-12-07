/** world + cast test shots (removed once the story parts exist) */
import {onP, S, reg, k, PI, SIT, d} from './core';
import {Tod, POLE, VICTIM_POLES, TRACTOR_HOME} from './World';
import {farm} from './scenes';
type V3 = [number, number, number];
const ARMS = {la: [0, 0, -1.45] as V3, ra: [0, 0, 1.45] as V3, head: [d(-8), 0, d(6)] as V3};
reg('farm', 'speed', {avatar: 'speed_crow', fs: 'crow', start: [POLE[0], 0.7, POLE[2]], yaw0: 0, keys: [k(0, ARMS)], hat: 'straw', straw: true, fingers: true, pole: true, eyes: true, ground: false});
const VIC: [string, string, string?][] = [['fogg', 'sack', 'post'], ['footy', 'sack'], ['bride', 'sack', 'veil'], ['theo', 'sack'], ['ben', 'sack'], ['tess', 'sack'], ['milo', 'sack', 'flat'], ['remy', 'sack'], ['skye', 'sack'], ['doug', 'sack', 'cowboy']];
VIC.forEach(([av, fs, hat], i) => reg('farm', `v${i}`, {avatar: av, fs, start: [VICTIM_POLES[i][0], 0.45, VICTIM_POLES[i][2]], yaw0: 0.2 * (i % 3 - 1), keys: [k(0, ARMS)], hat: hat as never, straw: true, pole: true, ground: false}));
reg('farm', 'leo', {avatar: 'kai', fs: 'leo', start: [1.5, 0, -10], yaw0: PI, keys: [k(0, 'idle')]});
reg('farm', 'gd', {avatar: 'grandad', fs: 'grandad', start: [0, 0, -10], yaw0: PI, keys: [k(0, 'idle')], hat: 'flat'});
reg('farm', 'doug', {avatar: 'doug', fs: 'doug', start: [-1.5, 0, -10], yaw0: PI, keys: [k(0, 'idle')], hat: 'cowboy'});
reg('farm', 'gdT', {avatar: 'grandad', fs: 'grandad', start: [TRACTOR_HOME[0], 1.1, TRACTOR_HOME[2] + 0.6], yaw0: PI, keys: [k(0, SIT({la: [d(60), 0, 0], ra: [d(60), 0, 0]}))], hat: 'flat', ground: false});
const shot = (i: number, tod: Tod, cam: [V3, number, number, number], focus: V3, fov = 46) =>
	S(i, onP(cam[0], cam[1], cam[2], cam[3], i, {drift: 0, push: 0, fov}), 'farm', farm(tod, focus));
shot(0, 'day', [[0, 1.4, -10], 0, 4, 4.5], [0, 0, -10]);
shot(1, 'day', [[0, 2.3, -22], 0, 4, 5], POLE);
shot(2, 'day', [[0, 1.6, -22], 0.2, 12, 20], POLE);
shot(3, 'night', [[0, 2.5, -22], 0.1, 0, 4.5], POLE);
shot(4, 'day', [[TRACTOR_HOME[0], 1.5, TRACTOR_HOME[2]], 2.0, 8, 6.5], TRACTOR_HOME);
shot(5, 'gold', [[0, 1.6, -22], 0.2, 10, 16], POLE);
