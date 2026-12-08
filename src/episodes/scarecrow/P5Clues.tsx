/**
 * Part 5 (350 - 480 s): the clues. Hanging the washing back up with Grandad (his Ronaldo shirt, "don't you dare touch
 * it"); IShowSpeed's head follows the shirt in daylight, stops when Leo takes it off, starts when he hangs it back.
 * Night: the attic by phone torch, the box of old photos under the old bed (photos = faded flashbacks in a white photo
 * border): young Grandad, the new barn, Grandma, Grandma hanging the shirt on the scarecrow, "Summer 2009. He was good
 * this year." Morning: the vest test (a 7, then RONALDO) does nothing. The scarecrows creep closer; Doug by the coop
 * with an egg; Grandad takes it. Mum calls the kitchen wall phone: GTA 6 by drone, Friday at sunset.
 */
import React from 'react';
import * as THREE from 'three';
import {d, drone, f, k, LS, lookFrom, mv, onA, onP, onTwo, PI, reg, S, SH, st, tn, WT, H, headOf, ALL, POINT, SCARED, stateOf, yawTo, FLOOR, HANDS_HIPS, WAVE} from './core';
import {ARMS, DOUG_COOP, DOUG_FENCE, DOUG_POLE, VICTIMS} from './common';
import {farm, town, T_OFF7, T_ON7} from './scenes';
import {ClothSheet, COOP, FENCE_Z, HOUSE, LINE, POLE, BARN} from './World';
import {Crow, Egg, Phone, Beam} from './props';
import {G} from './Glb';
import {CamFn} from '../../engine/roblox/Drone';
import {Pose} from '../../engine/roblox/Rbx';

type V3 = [number, number, number];
type P = Partial<Pose>;
const F = HOUSE.floor;
const A = HOUSE.attic;
// ---------------------------------------------------------------- times
const N053 = LS('n053');
const T_SHIRTS = WT('n053', 'shirts');
const T_GIANT = WT('n053', 'giant');
const T_HIS = WT('n053', 'his');
const T_WHITE = WT('n053', 'white');
const G013 = LS('g013');
const T_YOUR = WT('g013', 'your');
const T_DONT = WT('g013', 'don');
const N054 = LS('n054');
const T_OUT = WT('n054', 'out');
const N055 = LS('n055');
const T_IT = WT('n055', 'it');
const T_FOLLOW = WT('n055', 'following');
const N056 = LS('n056');
const N057 = LS('n057');
const T_TOOK = WT('n057', 'took');
const T_STOP = WT('n057', 'his');
const T_HUNG = WT('n057', 'hung');
const T_AGAIN = WT('n057', 'his', 12);
const N058 = LS('n058');
const N059 = LS('n059');
const T_ATTIC = WT('n059', 'attic');
const T_NOWIFI = WT('n059', 'no');
const N060 = LS('n060');
const T_BOX = WT('n060', 'box');
const T_GYOUNG = WT('n060', 'grandad');
const T_BARN = WT('n060', 'barn');
const T_GMA = WT('n060', 'and', 20);
const N061 = LS('n061');
const T_HANGING = WT('n061', 'hanging');
const T_BACK = WT('n061', 'back');
const T_SUMMER = WT('n061', 'summer');
const N062 = LS('n062');
const T_SAME = WT('n062', 'the');
const N063 = LS('n063');
const T_POCKET = WT('n063', 'but');
const N064 = LS('n064');
const T_FOUND = WT('n064', 'found');
const T_DREW = WT('n064', 'drew');
const T_HUNGV = WT('n064', 'hung');
const N065 = LS('n065');
const T_CROW = WT('n065', 'crow');
const N066 = LS('n066');
const T_STILL = WT('n066', 'still');
const N067 = LS('n067');
const T_GSHIRT = WT('n067', 'grandma');
const N068 = LS('n068');
const T_EVERY = WT('n068', 'every');
const N069 = LS('n069');
const T_NEXT = WT('n069', 'next');
const T_AFTER = WT('n069', 'after');
const T_EGG = WT('n069', 'with');
const G014 = LS('g014');
const N070 = LS('n070');
const T_TOOKEGG = WT('n070', 'took');
const T_PUT = WT('n070', 'put');
const N071 = LS('n071');
const T_WALL = WT('n071', 'kitchen') - 0.3;
const M002 = LS('m002');
const T_GTA = WT('m002', 'i');
const T_DRONE = WT('m002', 'drone');
const L009 = LS('l009');
const M003 = LS('m003');
const N072 = LS('n072');
const M004 = LS('m004');
const N073 = LS('n073');
const T_NOTHING = WT('n073', 'nothing');
const N074 = LS('n074');

// ---------------------------------------------------------------- places
const SP: V3 = [POLE[0], 0.7, POLE[2]];
const CRATE1: V3 = [-9.22, 0, -7.45];
const CRATE2: V3 = [-7.0, 0, -7.45];
const LEO_LINE: V3 = [CRATE1[0], 0.5, CRATE1[2]];
const LEO_VEST: V3 = [CRATE2[0], 0.5, CRATE2[2]];
const G_LINE: V3 = [-11.1, 0, -7.45];
const BASKET: V3 = [-11.8, 0, -7.0];
const SHIRT_X = LINE.x0 + 0.5 * (LINE.x1 - LINE.x0);
const SHIRT: V3 = [SHIRT_X, LINE.h - 0.5, LINE.z];
const VEST: V3 = [LINE.x0 + 0.8 * (LINE.x1 - LINE.x0), LINE.h - 0.45, LINE.z];
const FIELD_YAW = yawTo(LEO_LINE, [0, 0, -22]);
// attic: the old bed (east side) and the photo box pulled out from under it
const OLD_BED: V3 = [2.3, A, 2.2];
const BOX_P: V3 = [0.55, A, 2.2];
const LEO_SIT: V3 = [-0.45, A, 2.2];
const PHOTO_P: V3 = [LEO_SIT[0] + 0.5, A + 0.72, LEO_SIT[2]];
// coop + kitchen phone
const G_COOP: V3 = [DOUG_COOP[0] - 0.95, 0, DOUG_COOP[2] + 1.05];
const LEO_COOP: V3 = [DOUG_COOP[0] - 2.1, 0, DOUG_COOP[2] + 2.0];
const WALLPHONE: V3 = [-3.86, F + 1.35, -1.4];
const LEO_PHONE: V3 = [-3.05, F, -1.35];
const MUM: V3 = [-18.2, 0, -6.0];
// 2009 (the photos)
const YOUNG_G: V3 = [-12.7, 0, -6.2];
const GMA_PORCH: V3 = [-1.2, F, HOUSE.z1 + 1.0];
const GMA_POLE: V3 = [POLE[0] + 1.0, 0, POLE[2] + 0.35];

// ---------------------------------------------------------------- poses
const HANG: P = {la: [d(155), 0, d(-14)], le: [d(18), 0, 0], ra: [d(155), 0, d(14)], re: [d(18), 0, 0], head: [d(24), 0, 0], torso: [d(-4), 0, 0]};
const HANG_R: P = {ra: [d(160), 0, d(12)], re: [d(16), 0, 0], la: [d(30), 0, d(-8)], head: [d(22), 0, 0]};
const HOLD: P = {la: [d(80), 0, d(-6)], le: [d(30), 0, 0], ra: [d(80), 0, d(6)], re: [d(30), 0, 0], head: [d(-6), 0, 0]};
const HANDS_UP: P = {la: [d(150), 0, d(-45)], le: [d(70), 0, 0], ra: [d(150), 0, d(45)], re: [d(70), 0, 0], head: [d(4), 0, 0], torso: [d(-6), 0, 0]};
const DRAW: P = {la: [d(75), 0, d(-4)], le: [d(40), 0, 0], ra: [d(70), d(-20), d(-10)], re: [d(60), 0, 0], head: [d(-24), 0, 0], torso: [d(4), 0, 0]};
const WRITE_UP: P = {ra: [d(150), 0, d(6)], re: [d(30), 0, 0], la: [d(40), 0, d(-10)], head: [d(26), 0, 0]};
const SIT_TORCH: P = FLOOR({ra: [d(70), 0, d(-10)], re: [d(40), 0, 0], la: [d(30), 0, d(-10)], head: [d(-14), 0, 0]});
const SIT_PHOTO: P = FLOOR({la: [d(75), 0, d(10)], le: [d(55), 0, 0], ra: [d(75), 0, d(-10)], re: [d(55), 0, 0], head: [d(-20), 0, 0], torso: [d(-4), 0, 0]});
const SIT_POCKET: P = FLOOR({ra: [d(20), 0, d(20)], re: [d(70), 0, 0], la: [d(30), 0, d(-10)], head: [d(-24), d(-20), 0]});
const EAR: P = {rh: [0.72, 1.55, -0.2], hw: [0, 1, 0], la: [d(30), 0, d(-12)], head: [d(-4), d(-14), d(10)]};
const EAR_TALK: P = {...EAR, la: [d(70), 0, d(-30)], le: [d(50), 0, 0]};
const EAR_WIDE: P = {...EAR, la: [d(110), 0, d(-60)], le: [d(20), 0, 0], head: [d(10), d(-14), d(10)]};
const REACH_EGG: P = {ra: [d(80), d(10), d(-8)], re: [d(10), 0, 0], la: [d(40), 0, d(-14)], le: [d(50), 0, 0], head: [d(-14), 0, 0], torso: [d(8), 0, 0]};
const BASKET_P: P = {la: [d(8), 0, d(-16)], le: [d(10), 0, 0], ra: [d(30), 0, d(10)], re: [d(30), 0, 0], head: [d(-10), 0, 0]};
const PROUD: P = {...HANDS_HIPS, head: [d(6), 0, 0]};

/** IShowSpeed's head following the flapping shirt: left, right, left, right (eyes too) */
const follow = (t0: number, t1: number, per = 0.62): ReturnType<typeof k>[] => {
	const out: ReturnType<typeof k>[] = [];
	for (let t = t0, i = 0; t < t1; t += per, i++) out.push(k(t, ARMS(4, i % 2 ? 26 : -26)));
	return out;
};
const followFaces = (t0: number, t1: number, per = 0.62) => {
	const out: ReturnType<typeof f>[] = [];
	for (let t = t0, i = 0; t < t1; t += per, i++) out.push(f(t, i % 2 ? 'l' : 'r'));
	return out;
};

// ---------------------------------------------------------------- props
const Marker: React.FC = () => (
	<group position={[0, -0.3, -0.1]} rotation={[0.3, 0, 0]}>
		<mesh>
			<cylinderGeometry args={[0.07, 0.07, 0.6, 8]} />
			<meshStandardMaterial color="#1c1c28" roughness={0.5} />
		</mesh>
	</group>
);
/** a sheet held up in front of someone's chest (world space, follows them) */
const HeldSheet: React.FC<{id: string; t: number; kind: 'ronaldo' | 'vest' | 'vest7'; up?: number; fwd?: number}> = ({id, t, kind, up = -0.32, fwd = 0.36}) => {
	const a = ALL.farm[id];
	const s = stateOf(a, t);
	const h = headOf(a, t, 0);
	return (
		<group position={[h[0] + Math.sin(s.yaw) * fwd, h[1] + up, h[2] + Math.cos(s.yaw) * fwd]} rotation={[-0.08, s.yaw, 0]}>
			<ClothSheet kind={kind} s={kind === "ronaldo" ? 0.82 : 0.62} />
		</group>
	);
};
/** the telephone handset at Leo's ear */
const Handset: React.FC = () => (
	<group position={[0, -0.25, 0]} rotation={[0, 0, 0]}>
		<mesh>
			<boxGeometry args={[0.18, 0.75, 0.2]} />
			<meshStandardMaterial color="#d9cfc0" roughness={0.45} />
		</mesh>
		{[-0.36, 0.36].map((y) => (
			<mesh key={y} position={[0, y, -0.12]}>
				<boxGeometry args={[0.26, 0.2, 0.2]} />
				<meshStandardMaterial color="#d9cfc0" roughness={0.45} />
			</mesh>
		))}
	</group>
);
/** the curly phone cable from the wall phone to the handset */
const CurlyCable: React.FC<{a: V3; b: V3}> = ({a, b}) => {
	const geo = React.useMemo(() => {
		const A3 = new THREE.Vector3(...a);
		const B3 = new THREE.Vector3(...b);
		const dir = B3.clone().sub(A3);
		const len = dir.length();
		const ax = dir.clone().normalize();
		const u = new THREE.Vector3(0, 1, 0).cross(ax).normalize();
		if (u.lengthSq() < 0.01) u.set(1, 0, 0);
		const v = ax.clone().cross(u).normalize();
		const pts: THREE.Vector3[] = [];
		const n = 220;
		const coils = Math.max(8, Math.round(len * 18));
		for (let i = 0; i <= n; i++) {
			const s = i / n;
			const sag = Math.sin(s * PI) * 0.35;
			const ang = s * coils * PI * 2;
			const r = 0.03;
			pts.push(A3.clone().add(dir.clone().multiplyScalar(s)).add(u.clone().multiplyScalar(Math.cos(ang) * r)).add(v.clone().multiplyScalar(Math.sin(ang) * r)).add(new THREE.Vector3(0, -sag, 0)));
		}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.009, 5, false);
	}, [a[0], a[1], a[2], b[0], b[1], b[2]]);
	return (
		<mesh geometry={geo}>
			<meshStandardMaterial color="#d9cfc0" roughness={0.6} />
		</mesh>
	);
};
/** a photo (world space): sepia picture on the front, Grandma's handwriting on the back */
const photoTex = (side: 'front' | 'back') => {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 384;
	const g = c.getContext('2d')!;
	g.fillStyle = '#f2ead6';
	g.fillRect(0, 0, 512, 384);
	if (side === 'front') {
		// faded field, a pole, a lady hanging a white shirt with a 7
		const grd = g.createLinearGradient(0, 24, 0, 360);
		grd.addColorStop(0, '#d9c49a');
		grd.addColorStop(0.55, '#c9a874');
		grd.addColorStop(1, '#9a7c4e');
		g.fillStyle = grd;
		g.fillRect(24, 24, 464, 336);
		g.fillStyle = '#6e5636';
		g.fillRect(250, 110, 12, 250);
		g.fillRect(180, 150, 150, 10);
		g.fillStyle = '#f5f0e2';
		g.fillRect(215, 160, 80, 90);
		g.fillStyle = '#3a2e22';
		g.font = 'bold 54px sans-serif';
		g.textAlign = 'center';
		g.fillText('7', 255, 228);
		g.fillStyle = '#5a4630';
		g.beginPath();
		g.arc(345, 175, 20, 0, PI * 2);
		g.fill();
		g.fillRect(330, 195, 30, 80);
		g.fillRect(300, 200, 40, 10);
		g.fillRect(332, 275, 10, 70);
		g.fillRect(348, 275, 10, 70);
	} else {
		g.fillStyle = '#2b2a5a';
		g.font = 'italic 44px "Comic Sans MS", cursive, sans-serif';
		g.textAlign = 'center';
		g.fillText('Summer 2009.', 256, 160);
		g.fillText('He was good this year.', 256, 230);
		g.font = 'italic 34px "Comic Sans MS", cursive, sans-serif';
		g.fillText('x  M', 380, 300);
	}
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	return tx;
};
const PHOTO_TEX: Partial<Record<'front' | 'back', THREE.Texture>> = {};
export const Photo: React.FC<{p: V3; yaw: number; pitch?: number; flip: number}> = ({p, yaw, pitch = -0.5, flip}) => {
	PHOTO_TEX.front ??= photoTex('front');
	PHOTO_TEX.back ??= photoTex('back');
	return (
		<group position={p} rotation={[0, yaw, 0]}>
			<group rotation={[pitch, flip * PI, 0]}>
				<mesh>
					<planeGeometry args={[0.2, 0.15]} />
					<meshStandardMaterial map={PHOTO_TEX.front} roughness={0.7} />
				</mesh>
				<mesh rotation={[0, PI, 0]} position={[0, 0, -0.001]}>
					<planeGeometry args={[0.2, 0.15]} />
					<meshStandardMaterial map={PHOTO_TEX.back} roughness={0.7} />
				</mesh>
			</group>
		</group>
	);
};
/** a white photo border fixed in front of the camera (so a faded flashback reads as an old photograph) */
export const PhotoBorder: React.FC<{cam: CamFn; t: number}> = ({cam, t}) => {
	const c = cam(t);
	const pos = new THREE.Vector3(...c.pos);
	const look = new THREE.Vector3(...c.look);
	const m = new THREE.Matrix4().lookAt(pos, look, new THREE.Vector3(0, 1, 0));
	const q = new THREE.Quaternion().setFromRotationMatrix(m);
	const D = 0.3;
	const h = 2 * D * Math.tan(((c.fov ?? 50) * PI) / 360);
	const w = (h * 16) / 9;
	const b = h * 0.07;
	const mat = <meshBasicMaterial color="#efe6cf" toneMapped={false} />;
	return (
		<group position={c.pos} quaternion={q}>
			<group position={[0, 0, -D]} rotation={[0, 0, 0.012]}>
				<mesh position={[0, h / 2 - b / 2, 0]}>
					<planeGeometry args={[w * 1.2, b]} />
					{mat}
				</mesh>
				<mesh position={[0, -h / 2 + b * 0.9, 0]}>
					<planeGeometry args={[w * 1.2, b * 1.8]} />
					{mat}
				</mesh>
				<mesh position={[-w / 2 + b / 2, 0, 0]}>
					<planeGeometry args={[b, h * 1.2]} />
					{mat}
				</mesh>
				<mesh position={[w / 2 - b / 2, 0, 0]}>
					<planeGeometry args={[b, h * 1.2]} />
					{mat}
				</mesh>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- cast
// the washing line: Leo on a crate (the line is high), Grandad pegging
reg('farm', 'leoLine', {
	avatar: 'kai', fs: 'leo', start: LEO_LINE, yaw0: PI + 0.3, ground: false, vis: [[N053 - 0.1, N059 - 0.05]],
	turns: [tn(T_YOUR, PI - 0.9), tn(T_OUT, FIELD_YAW), tn(T_TOOK - 0.4, PI + 0.3), tn(T_STOP - 0.2, FIELD_YAW), tn(T_HUNG - 0.4, PI + 0.3), tn(T_AGAIN - 0.2, FIELD_YAW), tn(N058 + 0.3, PI - 1.2)],
	keys: [
		k(0, HOLD), k(T_SHIRTS - 0.2, HANG_R, 'pop'), k(T_GIANT - 0.3, {...HOLD, head: [d(10), d(-30), 0]}), k(T_HIS - 0.35, HANG, 'pop'), k(T_WHITE, {la: [d(20), 0, d(-8)], ra: [d(20), 0, d(8)], head: [d(18), 0, 0]}),
		k(T_YOUR, {head: [d(-4), 0, 0]}), k(T_DONT, HANDS_UP, 'pop'), k(N054, {head: [d(14), 0, 0]}), k(T_OUT, {head: [d(-4), d(-20), 0]}), k(N055, SCARED), k(N056, {...SCARED, head: [d(-6), 0, 0]}),
		k(T_TOOK - 0.3, HANG, 'pop'), k(T_TOOK + 0.4, HOLD), k(T_STOP - 0.2, {...HOLD, head: [d(-4), 0, 0]}), k(T_HUNG - 0.35, HANG, 'pop'), k(T_HUNG + 0.45, {la: [d(20), 0, d(-8)], ra: [d(20), 0, d(8)]}),
		k(T_AGAIN - 0.1, SCARED, 'pop'), k(N058, {la: [d(14), 0, d(-6)], ra: [d(14), 0, d(6)], head: [d(-20), d(-10), 0]}),
	],
	faces: [f(0, 'smile'), f(T_HIS, 'happy'), f(T_YOUR, 'smile'), f(T_DONT, 'worried'), f(N054, 'neutral'), f(T_OUT, 'sus'), f(N055, 'shock'), f(N056, 'terror'), f(N057, 'sus'), f(T_STOP, 'shock'), f(T_HUNG, 'sus'), f(T_AGAIN, 'terror'), f(N058, 'worried')],
});
reg('farm', 'gLine', {
	avatar: 'grandad', fs: 'grandad', start: G_LINE, yaw0: PI, hat: 'flat', vis: [[N053 - 0.1, N059 - 0.05]],
	moves: [mv(N058 + 0.3, N058 + 3.2, [-6.6, 0, -5.6])],
	turns: [tn(G013 - 0.2, yawTo(G_LINE, LEO_LINE)), tn(N054 + 0.4, PI)],
	keys: [
		k(0, HANG_R), k(N053 + 1.2, {...HOLD, head: [d(-10), 0, 0]}), k(T_SHIRTS, HANG, 'pop'), k(T_GIANT + 0.2, HANG_R), k(T_HIS, {head: [d(10), d(30), 0]}),
		k(G013, {ra: [d(60), 0, d(20)], re: [d(40), 0, 0], head: [d(4), 0, 0]}), k(T_YOUR, {ra: [d(90), 0, d(40)], re: [d(70), 0, 0], la: [d(60), 0, d(-30)], le: [d(70), 0, 0], head: [d(10), 0, d(-6)]}),
		k(T_DONT - 0.05, POINT, 'pop'), k(N054 + 0.5, HANG_R), k(N055, HOLD), k(N056, HANG_R), k(N057, HOLD), k(T_STOP, HANG_R), k(N058, 'idle'),
	],
	faces: [f(0, 'neutral'), f(G013, 'smile'), f(T_YOUR, 'happy'), f(T_DONT, 'sus'), f(N054, 'neutral')],
	talk: ['g013'],
});
// IShowSpeed in daylight (Leo's trainers): his head follows the flapping shirt, stops when it is gone
reg('farm', 'spd5', {
	avatar: 'speed_crow_tr', fs: 'crow', start: SP, yaw0: -0.35, ground: false, vis: [[N053 - 0.1, N074]], hat: 'straw', straw: true, fingers: true, pole: true,
	keys: [k(0, ARMS(6)), k(N054, ARMS(4, -10)), ...follow(T_IT - 0.1, T_STOP), k(T_STOP + 0.05, ARMS(4, 0), 'pop'), ...follow(T_AGAIN - 0.05, N058 + 2.5), k(N058 + 2.6, ARMS(6)), k(N064, ARMS(6)), k(T_CROW + 0.3, ARMS(9))],
	faces: [f(0, 'neutral'), ...followFaces(T_IT - 0.1, T_STOP), f(T_STOP + 0.05, 'neutral'), ...followFaces(T_AGAIN - 0.05, N058 + 2.5), f(N058 + 2.6, 'neutral')],
});
// night in the attic: across to the old bed with the phone torch, the box, the photos
reg('farm', 'leoAt5', {
	avatar: 'kai', fs: 'leo', start: [-1.5, A, -2.4], yaw0: 0.3, ground: false, vis: [[N059 - 0.1, N064 - 0.05]],
	moves: [mv(T_ATTIC - 0.6, T_NOWIFI + 0.3, [0.3, A, 1.2]), mv(N060 - 0.2, N060 + 0.6, LEO_SIT)],
	turns: [tn(T_NOWIFI + 0.4, 0.6), tn(N060 - 0.2, PI / 2)],
	keys: [k(0, {ra: [d(80), 0, d(-6)], re: [d(30), 0, 0], la: [d(20), 0, d(-8)], head: [d(-8), 0, 0]}), k(N060 + 0.5, SIT_TORCH), k(T_BOX + 0.4, SIT_PHOTO), k(T_POCKET, SIT_POCKET), k(T_POCKET + 1.0, SIT_TORCH)],
	faces: [f(0, 'worried'), f(T_NOWIFI, 'sus'), f(N060, 'think'), f(T_GMA, 'teary'), f(T_HANGING, 'shock'), f(T_SUMMER, 'sus'), f(N062, 'shock'), f(N063, 'think')],
	rHand: (t) => (t < T_BOX + 0.4 || t >= T_POCKET + 1.0 ? <Phone /> : null),
});
// morning: the vest test on the line
reg('farm', 'leoVest', {
	avatar: 'kai', fs: 'leo', start: LEO_VEST, yaw0: PI + 0.25, ground: false, vis: [[N064 - 0.1, N068 - 0.05]],
	turns: [tn(N065, yawTo(LEO_VEST, [0, 0, -22])), tn(N066 - 0.1, PI + 0.25), tn(T_STILL, yawTo(LEO_VEST, [0, 0, -22]))],
	keys: [k(0, HOLD), k(T_DREW - 0.1, DRAW, 'pop'), k(T_HUNGV - 0.3, HANG, 'pop'), k(N065, {head: [d(-4), 0, 0]}), k(N066, WRITE_UP, 'pop'), k(T_STILL, {head: [d(-4), 0, 0]}), k(N067, {ra: [d(120), 0, d(-10)], re: [d(120), 0, 0], head: [d(-10), d(10), d(10)]})],
	faces: [f(0, 'sus'), f(T_DREW, 'think'), f(T_HUNGV, 'smile'), f(N065, 'sus'), f(N066, 'think'), f(T_STILL, 'sus'), f(N067, 'think'), f(T_GSHIRT, 'idea')],
	rHand: (t) => ((t >= T_DREW - 0.2 && t < T_HUNGV - 0.3) || (t >= N066 - 0.1 && t < T_STILL) ? <Marker /> : null),
});
// Doug's egg (he holds it at the coop until Grandad takes it)
ALL.farm.dougCrow.rHand = (t) => (t >= T_AFTER && t < T_TOOKEGG + 0.35 ? <Egg /> : null);
// the coop: Grandad with his egg basket, Leo watching
reg('farm', 'gCoop', {
	avatar: 'grandad', fs: 'grandad', start: G_COOP, yaw0: yawTo(G_COOP, DOUG_COOP), hat: 'flat', vis: [[G014 - 0.1, N071 - 0.05]],
	keys: [k(0, BASKET_P), k(T_TOOKEGG - 0.25, REACH_EGG, 'pop'), k(T_PUT, {...BASKET_P, ra: [d(40), 0, d(-20)], re: [d(60), 0, 0], head: [d(-30), 0, 0]}), k(T_PUT + 0.8, BASKET_P)],
	turns: [tn(G014 - 0.1, yawTo(G_COOP, LEO_COOP)), tn(N070, yawTo(G_COOP, DOUG_COOP))],
	faces: [f(0, 'neutral'), f(G014, 'smile'), f(N070, 'neutral')],
	talk: ['g014'],
	lHand: () => (
		<group scale={1.6}>
			<G id="wicker_basket_01" p={[0.0, -0.36, 0.0]} />
		</group>
	),
	rHand: (t) => (t >= T_TOOKEGG + 0.35 && t < T_PUT + 0.35 ? <Egg /> : null),
});
reg('farm', 'leoCoop', {
	avatar: 'kai', fs: 'leo', start: LEO_COOP, yaw0: yawTo(LEO_COOP, DOUG_COOP), vis: [[G014 - 0.1, N071 - 0.05]],
	keys: [k(0, SCARED), k(G014, {la: [d(20), 0, d(-8)], ra: [d(20), 0, d(8)], head: [d(4), d(20), 0]}), k(N070, {...SCARED, head: [d(-6), 0, 0]})],
	faces: [f(0, 'shock'), f(G014, 'sus'), f(T_PUT, 'worried')],
});
// the kitchen wall phone
reg('farm', 'leoPhone', {
	avatar: 'kai', fs: 'leo', start: [-1.4, F, -1.0], yaw0: -PI / 2, ground: false, vis: [[N071 - 0.1, N074]],
	moves: [mv(N071 + 0.1, N071 + 1.5, LEO_PHONE)],
	turns: [tn(N071 + 2.1, PI / 2 - 0.35)],
	keys: [k(0, 'idle'), k(N071 + 1.5, {ra: [d(110), 0, d(-10)], re: [d(40), 0, 0]}, 'pop'), k(N071 + 1.9, EAR), k(L009 - 0.1, EAR_TALK, 'pop'), k(M003, EAR), k(N072, {...EAR, head: [d(-10), d(-14), d(14)]}), k(N073 + 1.2, {la: [d(20), 0, d(-8)], ra: [d(20), 0, d(8)], head: [d(-10), 0, 0]})],
	faces: [f(0, 'neutral'), f(M002, 'shock'), f(T_GTA, 'joy'), f(T_DRONE, 'sus'), f(L009, 'sus'), f(M003, 'worried'), f(N072, 'neutral'), f(M004, 'sus'), f(N073, 'worried')],
	talk: ['l009'],
	rHand: (t) => (t >= N071 + 1.8 && t < N073 + 1.2 ? <Handset /> : null),
});
reg('town', 'mumCall', {
	avatar: 'mom', fs: 'mom', start: MUM, yaw0: 0.6, vis: [[M002 - 0.2, N073]],
	keys: [k(0, EAR_TALK), k(T_GTA, EAR_WIDE, 'pop'), k(T_DRONE, EAR_TALK), k(M003, EAR_WIDE, 'pop'), k(M004, EAR_TALK), k(WT('m004', 'love'), {...EAR, la: [d(160), 0, d(-20)], le: [d(20), 0, 0]}, 'pop')],
	faces: [f(0, 'joy'), f(T_GTA, 'happy'), f(T_DRONE, 'joy'), f(L009, 'smile'), f(M003, 'joy'), f(M004, 'happy')],
	talk: ['m002', 'm003', 'm004'],
	rHand: () => <Phone />,
});
// 2009 (the photos): young Grandad by the new barn, Grandma on the porch, Grandma hanging the shirt on the scarecrow
const W_PHOTOS: [number, number] = [T_GYOUNG - 0.1, N062 + 1.2];
reg('farm', 'gYoung', {avatar: 'grandad', fs: 'grandad', start: YOUNG_G, yaw0: PI / 2 + 0.1, vis: [W_PHOTOS], keys: [k(0, PROUD)], faces: [f(0, 'laugh')]});
reg('farm', 'gmaPorch', {avatar: 'grandma', fs: 'mom', start: GMA_PORCH, yaw0: 0.2, ground: false, vis: [W_PHOTOS], keys: [k(0, WAVE)], faces: [f(0, 'joy')]});
reg('farm', 'gmaPole', {
	avatar: 'grandma', fs: 'mom', start: GMA_POLE, yaw0: -PI / 2 + 0.55, vis: [W_PHOTOS],
	keys: [k(0, HANG)], faces: [f(0, 'smile')],
});

// ---------------------------------------------------------------- scenes
const LINE_DAY = (t: number) =>
	farm('day', [-9.5, 0, -9], {area: 16, wind: 0.45, extra: (tt) => <><G id="wooden_crate_01" p={CRATE1} yaw={0.1} /><G id="wicker_basket_01" p={BASKET} />{tt >= T_OFF7 && tt < T_ON7 && <HeldSheet id="leoLine" t={tt} kind="ronaldo" />}</>})(t);
const VEST_DAY = (crow: boolean) => (t: number) =>
	farm('day', [-6, 0, -12], {area: 22, wind: 0.4, extra: (tt) => <><G id="wooden_crate_01" p={CRATE2} yaw={-0.1} />{tt < T_HUNGV - 0.3 && <HeldSheet id="leoVest" t={tt} kind={tt < T_DREW + 1.4 ? 'vest' : 'vest7'} up={-0.28} fwd={0.32} />}{crow && tt >= T_CROW && <CrowOnHead t={tt} />}</>})(t);
const CrowOnHead: React.FC<{t: number}> = ({t}) => {
	const h = headOf(ALL.farm.spd5, t, 0);
	const land = Math.min(1, Math.max(0, (t - T_CROW) / 0.5));
	const e = 1 - (1 - land) * (1 - land);
	return <Crow p={[h[0] + (1 - e) * 2.5, h[1] + 0.62 + (1 - e) * 1.6, h[2] + (1 - e) * 1.0]} yaw={-0.6} t={t} seed={3} />;
};
const ATTIC5 = (t: number) => {
	const a = ALL.farm.leoAt5;
	const hd = headOf(a, t, 0);
	const sitting = t >= N060 + 0.4;
	const yaw = t < N060 - 0.2 ? 0.45 : PI / 2;
	const from: V3 = sitting ? [hd[0] + 0.25, hd[1] - 0.1, hd[2] - 0.15] : [hd[0] + Math.sin(yaw) * 0.35, hd[1] - 0.25, hd[2] + Math.cos(yaw) * 0.35];
	const to: V3 = sitting ? [BOX_P[0], A, BOX_P[2]] : [hd[0] + Math.sin(yaw) * 3, A + 0.4, hd[2] + Math.cos(yaw) * 3];
	const torch = t < T_BOX + 0.4 || t >= T_POCKET + 1.0;
	const photo = t >= T_BOX + 0.4 && t < T_POCKET + 0.3;
	const flip = photo ? Math.min(1, Math.max(0, (t - T_BACK + 0.2) / 0.5)) : 0;
	return farm('night', [0.5, A, 1.5], {
		area: 10,
		house: {
			lamps: 0.12,
			attic: (
				<>
					<G id="cardboard_box_01" p={[OLD_BED[0] - 0.1 - (OLD_BED[0] - 0.1 - BOX_P[0]) * Math.min(1, Math.max(0, (t - T_BOX + 0.9) / 0.9)), A, BOX_P[2]]} yaw={0.1} />
					{torch && <Beam from={from} to={to} k={1.6} />}
					<pointLight position={[hd[0] + 0.6, hd[1] + 0.3, hd[2] + 0.4]} color="#cfd8ff" intensity={0.9} distance={3} decay={1.6} />
					{!torch && <pointLight position={[LEO_SIT[0] + 0.6, A + 1.2, LEO_SIT[2] - 0.3]} color="#fff0d8" intensity={2.2} distance={3} decay={1.6} />}
					{photo && <Photo p={PHOTO_P} yaw={-PI / 2} flip={flip} pitch={-0.55} />}
				</>
			),
		},
	})(t);
};
const SEPIA = -0.62;
const photo = (focus: V3, cam: CamFn, extra?: (t: number) => React.ReactNode) => (t: number) =>
	farm('gold', focus, {area: 16, sat: SEPIA, hide: [...VICTIMS.map((v) => v.id), 'dougCrow', 'spd5', 'leoAt5'], extra: (tt) => <><PhotoBorder cam={cam} t={tt} />{extra?.(tt)}</>})(t);
const OLD_CROW = ({t}: {t: number}) => <><G id="scarecrow_deco" p={[POLE[0], 0, POLE[2]]} yaw={0} /><group position={[POLE[0] + 0.45, 1.55, POLE[2] + 0.42]} rotation={[0, 0.15, 0]}><ClothSheet kind="ronaldo" s={0.78} /></group></>;
const COOP_DAY = (t: number) => farm('day', [COOP[0] - 2, 0, COOP[2] + 1], {area: 14, hens: 0})(t);
const KITCHEN5 = (t: number) => {
	const a = ALL.farm.leoPhone;
	const hd = headOf(a, t, 0);
	const y = stateOf(a, t).yaw;
	const ear: V3 = [hd[0] - Math.cos(y) * 0.24, hd[1] - 0.12, hd[2] + Math.sin(y) * 0.24];
	const held = t >= N071 + 1.8 && t < N073 + 1.2;
	return farm('day', [-2, F, -1.5], {area: 10, house: {lamps: 0.4, kitchen: held ? <CurlyCable a={[WALLPHONE[0] + 0.1, WALLPHONE[1] - 0.12, WALLPHONE[2]]} b={ear} /> : null}})(t);
};
const MUM_SC = town('day', MUM, {area: 14, mumCar: false, extra: () => <G id="car_NormalCar1" p={[MUM[0] - 2.2, 0, -8.6]} yaw={-PI / 2} />});
const FARM_WIDE = (t: number) => farm('gold', [0, 0, -10], {area: 26, wind: 0.4})(t);

/** clamp a camera into a box (inside rooms) */
const inBox = (cam: CamFn, lo: V3, hi: V3): CamFn => (t) => {
	const p = cam(t);
	return {...p, pos: [Math.min(hi[0], Math.max(lo[0], p.pos[0])), Math.min(hi[1], Math.max(lo[1], p.pos[1])), Math.min(hi[2], Math.max(lo[2], p.pos[2]))]};
};
const AT = (cam: CamFn) => inBox(cam, [-1.9, A + 0.7, -4.6], [1.9, A + 2.1, 4.6]);
const K = (cam: CamFn) => inBox(cam, [-3.6, F + 0.8, -4.2], [3.6, HOUSE.ceil - 0.25, -0.3]);
const fixed = (pos: V3, look: V3 | ((t: number) => V3), fov = 46, slide: V3 = [0, 0, 0], t0 = 0): CamFn => (t) => {
	const dt = t - t0;
	return {pos: [pos[0] + slide[0] * dt, pos[1] + slide[1] * dt, pos[2] + slide[2] * dt], look: typeof look === 'function' ? look(t) : look, fov};
};
/** a photo shot: the camera function is also used to pin the white border in front of the lens */
const PS = (from: number, cam: CamFn, focus: V3, extra?: (t: number) => React.ReactNode) => S(from, cam, 'farm', photo(focus, cam, extra));

// ---------------------------------------------------------------- shots
// n053: hanging the washing back up: shirts, socks, the giant underpants, the Ronaldo shirt in the middle
S(N053 - 0.05, onP([-9.6, 1.4, -7.6], PI - 0.55, 8, 7.5, N053, {fov: 48, push: -0.4}), 'farm', LINE_DAY);
S(T_SHIRTS - 0.05, onA('farm', 'gLine', T_SHIRTS, {dist: 3.0, off: 0.6, pitch: 22, fov: 46}), 'farm', LINE_DAY);
S(T_GIANT - 0.05, onP([LINE.x0 + 0.36 * (LINE.x1 - LINE.x0), 1.55, LINE.z], PI - 0.25, 4, 3.2, T_GIANT, {fov: 42, push: -0.1}), 'farm', LINE_DAY);
S(T_HIS - 0.05, onA('farm', 'leoLine', T_HIS, {dist: 2.9, off: -0.7, pitch: 14, fov: 46}), 'farm', LINE_DAY);
S(T_WHITE - 0.05, (t) => lookFrom(SHIRT, PI - 0.15 + (t - T_WHITE) * 0.06, 2, 2.4 - (t - T_WHITE) * 0.12, 40), 'farm', LINE_DAY);
// g013: Real Madrid 2009, your grandmother, signed; don't you dare touch it
S(G013 - 0.05, onTwo('farm', 'gLine', 'leoLine', G013, {dist: 4.4, fov: 46, yaw: PI - 0.05, pitch: 12}), 'farm', LINE_DAY);
S(T_YOUR - 0.05, ((c) => (t: number) => ({...c(t), near: 1.4}))(onA('farm', 'gLine', T_YOUR, {dist: 2.8, off: 0.2, pitch: 22, fov: 42})), 'farm', LINE_DAY);
S(T_DONT - 0.05, ((c) => (t: number) => ({...c(t), near: 1.4}))(onA('farm', 'gLine', T_DONT, {dist: 2.6, off: -0.3, pitch: 14, fov: 38, push: -0.08})), 'farm', LINE_DAY);
// n054: the wind flapping it; out of the corner of my eye
S(N054 - 0.05, (t) => lookFrom(SHIRT, PI - 0.6 + (t - N054) * 0.08, 6, 3.0, 44), 'farm', LINE_DAY);
S(T_OUT - 0.05, onA('farm', 'leoLine', T_OUT, {dist: 2.8, off: 0.3, pitch: 8, fov: 40}), 'farm', LINE_DAY);
// n055: IShowSpeed's head turning, slowly, following the shirt (over his shoulder to the line, then his face)
S(N055 - 0.05, onP([SP[0], 2.2, SP[2]], -0.35, 6, 9, N055, {fov: 40, push: -2.0}), 'farm', LINE_DAY);
S(T_IT - 0.05, onA('farm', 'spd5', T_IT, {dist: 5.4, off: 0.0, pitch: 2, up: -0.2, fov: 42, push: -0.15}), 'farm', LINE_DAY);
S(T_FOLLOW - 0.05, fixed([SHIRT_X - 1.3, 0.95, LINE.z + 3.2], [SP[0] - 1.2, 2.2, SP[2]], 16, [0.05, 0.01, 0], T_FOLLOW), 'farm', LINE_DAY);
// n056: in the daytime (Leo)
S(N056 - 0.05, onA('farm', 'leoLine', N056, {dist: 2.6, off: 0.3, pitch: 6, fov: 38, push: -0.06}), 'farm', LINE_DAY);
// n057: shirt off the line -> head stops; back up -> head starts again
S(N057 - 0.05, onA('farm', 'leoLine', N057, {dist: 3.3, off: -0.7, pitch: 14, fov: 46}), 'farm', LINE_DAY);
S(T_STOP - 0.05, onA('farm', 'spd5', T_STOP, {dist: 4.8, off: 0.0, pitch: 2, up: -0.1, fov: 40}), 'farm', LINE_DAY);
S(T_HUNG - 0.05, onA('farm', 'leoLine', T_HUNG, {dist: 3.3, off: -0.7, pitch: 14, fov: 46}), 'farm', LINE_DAY);
S(T_AGAIN - 0.05, onA('farm', 'spd5', T_AGAIN, {dist: 4.8, off: 0.3, pitch: 2, up: -0.1, fov: 40, push: -0.12}), 'farm', LINE_DAY);
// n058: I didn't tell Grandad (he walks off, Leo watches)
S(N058 - 0.05, onTwo('farm', 'leoLine', 'gLine', N058, {dist: 5.0, fov: 48, yaw: PI - 0.2, pitch: 12}), 'farm', LINE_DAY);
// n059: night, the attic by phone torch
S(N059 - 0.05, onP([0, 3.2, 0], 0.4, 10, 22, N059, {fov: 46, push: -2}), 'farm', farm('night', [0, 3, 0], {area: 14, house: {lamps: 0.02}}));
S(T_ATTIC - 0.05, AT(onA('farm', 'leoAt5', T_ATTIC + 0.6, {dist: 2.8, off: 0.4, pitch: 8, fov: 50})), 'farm', ATTIC5);
S(T_NOWIFI - 0.05, AT(onA('farm', 'leoAt5', T_NOWIFI + 0.5, {dist: 2.4, off: -0.3, pitch: 10, fov: 42})), 'farm', ATTIC5);
// n060: under the old bed, the box of photos
S(N060 - 0.05, AT(fixed([-1.5, A + 1.6, 3.9], [1.6, A + 0.35, 2.2], 48, [0.05, 0, 0], N060)), 'farm', ATTIC5);
S(T_BOX - 0.05, AT(fixed([1.15, A + 1.35, 1.0], H('farm', 'leoAt5', -0.3), 44, [0, 0, 0.04], T_BOX)), 'farm', ATTIC5);
// photos: young Grandad, the barn when it was new, Grandma
const CAM_YG: CamFn = (t) => lookFrom([YOUNG_G[0], 1.3, YOUNG_G[2]], PI / 2 + (t - T_GYOUNG) * 0.03, 4, 3.6, 42);
PS(T_GYOUNG - 0.05, CAM_YG, YOUNG_G);
const CAM_BARN: CamFn = (t) => lookFrom([BARN[0] + 2, 3.0, BARN[2]], 2.36, 6, 15.5 - (t - T_BARN) * 0.3, 50);
PS(T_BARN - 0.05, CAM_BARN, BARN);
const CAM_GMA: CamFn = (t) => lookFrom([GMA_PORCH[0], F + 1.3, GMA_PORCH[2]], 0.25 + (t - T_GMA) * 0.03, 4, 3.2, 42);
PS(T_GMA - 0.05, CAM_GMA, GMA_PORCH);
// n061: in one photo: Grandma at the pole, hanging something white on the scarecrow
const CAM_POLE: CamFn = (t) => lookFrom([POLE[0] + 0.5, 1.4, POLE[2] + 0.3], -0.3 + (t - N061) * 0.03, 5, 3.8 - (t - N061) * 0.1, 44);
PS(N061 - 0.05, CAM_POLE, POLE, (tt) => <OLD_CROW t={tt} />);
// on the back: Summer 2009. He was good this year.
S(T_BACK - 0.25, AT(fixed([LEO_SIT[0] + 0.25, A + 1.0, LEO_SIT[2] + 0.45], PHOTO_P, 24, [0, -0.005, 0], T_BACK)), 'farm', ATTIC5);
// n062: number seven, the same shirt (photo, then the real one on the line in the dark)
const CAM_SEVEN: CamFn = (t) => lookFrom([POLE[0] + 0.45, 1.25, POLE[2] + 0.42], 0.05, 2, 1.9 - (t - N062) * 0.1, 38);
PS(N062 - 0.05, CAM_SEVEN, POLE, (tt) => <OLD_CROW t={tt} />);
S(T_SAME - 0.05, (t) => lookFrom(SHIRT, PI - 0.2, 4, 2.6 - (t - T_SAME) * 0.1, 40), 'farm', farm('night', SHIRT, {area: 10, wind: 0.35}));
// n063: didn't understand it yet; the photo into the pocket
S(N063 - 0.05, AT(fixed([1.15, A + 1.4, 3.1], H('farm', 'leoAt5', -0.3), 42, [0, 0, -0.04], N063)), 'farm', ATTIC5);
// n064: next morning, the vest: found, drew a 7, hung
S(N064 - 0.05, drone([st(N064 - 0.05, [-7, 1.5, -8], PI - 0.5, 20, 18, {fov: 50}), st(T_FOUND - 0.1, [-7, 1.5, -8], PI - 0.35, 14, 11, {fov: 50, fly: 0.3})]), 'farm', VEST_DAY(false));
S(T_FOUND - 0.05, onA('farm', 'leoVest', T_FOUND, {dist: 2.7, off: 0.5, pitch: 6, fov: 44}), 'farm', VEST_DAY(false));
S(T_DREW - 0.05, onA('farm', 'leoVest', T_DREW, {dist: 2.2, off: 0.1, pitch: 18, up: -0.3, fov: 40, push: -0.05}), 'farm', VEST_DAY(false));
S(T_HUNGV - 0.05, onP(VEST, PI - 0.3, 4, 3.0, T_HUNGV, {fov: 44, push: -0.2}), 'farm', VEST_DAY(false));
// n065: IShowSpeed didn't even look; a crow sat on his head
S(N065 - 0.05, onA('farm', 'spd5', N065, {dist: 3.4, off: 0.0, pitch: 2, up: 0.1, fov: 42, push: -0.1}), 'farm', VEST_DAY(true));
S(T_CROW - 0.05, onA('farm', 'spd5', T_CROW, {dist: 3.0, off: 0.3, pitch: 6, up: 0.35, fov: 40}), 'farm', VEST_DAY(true));
// n066: RONALDO in capitals; still nothing
S(N066 - 0.05, onA('farm', 'leoVest', N066, {dist: 2.8, off: -0.6, pitch: 4, fov: 44}), 'farm', VEST_DAY(true));
S(WT('n066', 'capital') - 0.05, onP(VEST, PI - 0.15, 2, 2.4, WT('n066', 'capital'), {fov: 40, push: -0.1}), 'farm', VEST_DAY(true));
S(T_STILL - 0.05, onA('farm', 'spd5', T_STILL, {dist: 3.2, off: -0.2, pitch: 4, up: 0.25, fov: 42}), 'farm', VEST_DAY(true));
// n067: not any shirt: THAT shirt, Grandma's shirt
S(N067 - 0.05, onA('farm', 'leoVest', N067, {dist: 2.5, off: 0.4, pitch: 4, fov: 40}), 'farm', VEST_DAY(true));
S(T_GSHIRT - 0.05, (t) => lookFrom(SHIRT, PI - 0.1, 2, 2.0 - (t - T_GSHIRT) * 0.1, 38), 'farm', VEST_DAY(true));
// n068: every morning the scarecrows were closer to the house
S(N068 - 0.05, drone([st(N068 - 0.05, [0, 1.5, -18], PI - 0.3, 22, 22, {fov: 52}), st(T_EVERY + 1.0, [0, 1.5, -13], PI - 0.1, 16, 16, {fov: 52, fly: 0.4})]), 'farm', farm('day', [0, 0, -14], {area: 22}));
S(T_EVERY + 1.05, onP([0, 1.6, FENCE_Z - 2.5], 0.6, 8, 12, T_EVERY + 1.05, {fov: 50, push: -0.6}), 'farm', farm('day', [0, 0, -12], {area: 22}));
// n069: Doug: middle of the field; by the fence; by the chicken coop with an egg
S(N069 - 0.05, onP([DOUG_POLE[0], 1.4, DOUG_POLE[2]], 0.25, 4, 4.5, N069, {fov: 44, push: -0.2}), 'farm', farm('day', DOUG_POLE, {area: 16}));
S(T_NEXT - 0.05, onP([DOUG_FENCE[0], 1.4, DOUG_FENCE[2]], 0.35, 6, 4.2, T_NEXT, {fov: 44, push: -0.2}), 'farm', farm('day', DOUG_FENCE, {area: 16}));
S(T_AFTER - 0.05, onP([DOUG_COOP[0], 1.2, DOUG_COOP[2]], 0.5, 6, 5.0, T_AFTER, {fov: 46, push: -0.3}), 'farm', COOP_DAY);
S(T_EGG - 0.05, onA('farm', 'dougCrow', T_EGG, {dist: 2.4, off: -0.3, pitch: -6, up: -0.35, fov: 38}), 'farm', COOP_DAY);
// g014 / n070: he always did collect the eggs; Grandad takes the egg, into the basket
S(G014 - 0.05, onA('farm', 'gCoop', G014 + 0.4, {dist: 3.0, yaw: 0.55, pitch: 4, fov: 42}), 'farm', COOP_DAY);
S(N070 - 0.05, onTwo('farm', 'gCoop', 'dougCrow', N070, {dist: 3.8, fov: 46, yaw: 0.95}), 'farm', COOP_DAY);
S(T_PUT - 0.05, onTwo('farm', 'leoCoop', 'gCoop', T_PUT, {dist: 3.6, fov: 46, yaw: 0.25}), 'farm', COOP_DAY);
// n071: the next day: Mum calls the farm phone on the kitchen wall, with the curly cable
S(N071 - 0.05, K(fixed([-3.55, F + 1.6, -0.5], H('farm', 'leoPhone', -0.3), 50, [0, 0, -0.04], N071)), 'farm', KITCHEN5);
S(T_WALL - 0.05, K(fixed([-1.2, F + 1.55, -0.6], [-3.6, F + 1.3, -1.35], 40, [0, 0, -0.04], T_WALL)), 'farm', KITCHEN5);
// m002 / l009 / m003 / n072 / m004
S(M002 - 0.05, onA('town', 'mumCall', M002, {dist: 2.8, off: 0.2, pitch: 4, fov: 42, push: -0.06}), 'town', MUM_SC);
S(T_GTA - 0.05, K(fixed([-1.0, F + 1.55, -0.7], H('farm', 'leoPhone', -0.15), 40, [0, 0, 0], T_GTA)), 'farm', KITCHEN5);
S(T_DRONE - 0.05, onA('town', 'mumCall', T_DRONE, {dist: 2.6, off: -0.3, pitch: 4, fov: 40}), 'town', MUM_SC);
S(L009 - 0.05, K(fixed([-1.2, F + 1.5, -0.6], H('farm', 'leoPhone', -0.15), 36, [0, 0, 0], L009)), 'farm', KITCHEN5);
S(M003 - 0.05, onA('town', 'mumCall', M003, {dist: 2.4, off: 0.1, pitch: 4, fov: 38}), 'town', MUM_SC);
S(N072 - 0.05, K(fixed([-1.4, F + 1.5, -0.7], H('farm', 'leoPhone', -0.1), 30, [0, 0, 0], N072)), 'farm', KITCHEN5);
S(M004 - 0.05, onA('town', 'mumCall', M004, {dist: 2.8, off: -0.2, pitch: 4, fov: 42, push: -0.06}), 'town', MUM_SC);
// n073: a drone to find a front door? Nothing on this farm went where it was supposed to go
S(N073 - 0.05, K(fixed([-1.2, F + 1.55, -0.6], H('farm', 'leoPhone', -0.2), 42, [0.05, 0, 0], N073)), 'farm', KITCHEN5);
S(T_NOTHING - 0.05, drone([st(T_NOTHING - 0.05, [0, 1.5, -8], 0.5, 18, 26, {fov: 52}), st(N074 - 0.05, [0, 1.5, -10], 0.3, 26, 34, {fov: 52, fly: 0.5})]), 'farm', FARM_WIDE);
void [onTwo, SH, mv, k];
