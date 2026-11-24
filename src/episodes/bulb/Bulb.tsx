/**
 * "How Does a Light Bulb Make Light?" - ink style, accurate curved objects (real bulb/LED/socket models,
 * lathe glass, coiled tube filament), one picture per idea.
 */
import React from 'react';
import {Audio, staticFile} from 'remotion';
import * as THREE from 'three';
import {hash} from '../../engine/draw/util';
import {HatchCatcher, ICyl, ILathe, InkLights, InkModel, IRBox, ISphere, ITube, V3} from '../../engine/ink/Ink';
import {Cap, InkCaptions, InkFrame} from '../../engine/ink/InkCaption';
import {Glow, Label} from '../../engine/low/Kit';
import {Preload} from '../../engine/real/assets';
import {Shot, ShotCtx, ShotStack} from '../../engine/Shots';
import {CamKey} from '../../engine/three/Camera';
import {makeTimeline, Timings} from '../../engine/timeline';
import timingsJson from '../../../public/bulb/timings.json';

const timings = timingsJson as Timings;
const tl = makeTimeline(timings, 30);
export const BULB_FRAMES = Math.ceil(timings.duration * 30) + 24;
const sec = (at: string) => tl.seconds(at);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const K = (pos: V3, look: V3, fov = 40, at?: string | number): CamKey => (at === undefined ? {pos, look, fov} : {pos, look, fov, at});

// ---------------- pieces ----------------
/** coiled filament (helix) along x, centred at origin, in bulb-local units */
const coil = (len = 0.014, r = 0.0016, turns = 14): V3[] => Array.from({length: turns * 16 + 1}, (_, i) => {
	const u = i / (turns * 16);
	const a = u * turns * Math.PI * 2;
	return [-len / 2 + u * len, Math.sin(a) * r, Math.cos(a) * r];
});
const COIL = coil();
/** The inside of a classic bulb: glass stem, two support wires, the coiled tungsten filament. heat 0..1 (dark -> red -> white) */
const Filament: React.FC<{heat: number}> = ({heat}) => {
	const c = heat <= 0 ? '#4a4440' : '#' + new THREE.Color('#ff4a1a').lerp(new THREE.Color('#fff6d8'), Math.max(0, heat - 0.4) / 0.6).getHexString();
	return (
		<group>
			{[-1, 1].map((sd) => (
				<ITube key={sd} pts={[[sd * 0.0015, 0.046, 0], [sd * 0.004, 0.05, 0], [sd * 0.007, 0.055, 0]]} rad={0.00028} c="#5a5f66" ol={0} />
			))}
			<group position={[0, 0.055, 0]}>
				<ITube pts={COIL} rad={0.00028} c={c} ol={0} emissive={heat > 0 ? c : undefined} ei={heat} />
				{heat > 0.2 && <Glow p={[0, 0, 0]} s={0.06 * heat} c={heat > 0.7 ? '#fff4c8' : '#ff8a3a'} o={0.9 * heat} />}
			</group>
		</group>
	);
};
/** Hero bulb (real model, clear inked glass) with the filament inside; s = scale */
const HeroBulb: React.FC<{p: V3; s?: number; heat: number; r?: V3; led?: boolean}> = ({p, s = 14, heat, r, led}) => (
	<group position={p} rotation={r} scale={s}>
		{led ? <InkModel id="lightbulb_led" ol={0.15} /> : <InkModel id="lightbulb_01" ol={0.15} glassTint={heat > 0.7 ? '#fff2c8' : '#e4f2f8'} />}
		{!led && <Filament heat={heat} />}
		{led && heat > 0 && <Glow p={[0, 0.05, 0]} s={0.18} c="#fff6dc" o={0.8 * heat} />}
		{!led && heat > 0.8 && <Glow p={[0, 0.055, 0]} s={0.2} c="#fff2c0" o={0.5 * heat} />}
	</group>
);
/** Ceiling socket with the bulb screwed in, hanging (screw up). */
const Pendant: React.FC<{p: V3; s?: number; on: number; led?: boolean}> = ({p, s = 5, on, led}) => (
	<group position={p} scale={s}>
		<ITube pts={[[0, 1.2, 0], [0, 0.6, 0], [0, 0.0, 0]]} rad={0.004} c="#2a2622" ol={0} />
		<InkModel id="pull_chain_light_socket" ol={0.2} />
		<group position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
			{led ? <InkModel id="lightbulb_led" ol={0.15} /> : <InkModel id="lightbulb_01" ol={0.15} glassTint={on > 0.5 ? '#fff2c8' : '#e4f2f8'} />}
			{!led && <Filament heat={on} />}
		</group>
		{on > 0 && <Glow p={[0, -0.1, 0]} s={0.5 * on} c="#fff0c0" o={0.75 * on} />}
		{on > 0 && <pointLight position={[0, -0.12, 0.1]} intensity={1.5 * on} distance={3} color="#ffe6b0" />}
	</group>
);
const Room: React.FC<{on: number; children?: React.ReactNode}> = ({on, children}) => (
	<group>
		<InkLights focus={[0, 1, 0]} area={4} sun={[2, 5, 4]} bg="#e9eef0" sunI={0.6 + on * 0.6} />
		<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[12, 12]} c="#cfa57a" rep={[3, 3]} />
		<HatchCatcher p={[0, 2, -1.2]} size={[12, 4.4]} c={on > 0.5 ? '#f4dca8' : '#c9cfd8'} rep={[3, 1]} />
		{children}
	</group>
);
/** wall light switch: rounded plate + toggle that flips */
const Switch: React.FC<{p: V3; on: number}> = ({p, on}) => (
	<group position={p}>
		<IRBox p={[0, 0, 0]} s={[0.22, 0.34, 0.03]} rad={0.02} c="#f6f4ee" />
		<IRBox p={[0, 0, 0.022]} s={[0.07, 0.13, 0.016]} rad={0.008} c="#e8e4da" />
		<group position={[0, 0, 0.032]} rotation={[(on > 0.5 ? -1 : 1) * 0.35, 0, 0]}>
			<IRBox p={[0, 0, 0.01]} s={[0.05, 0.1, 0.03]} rad={0.012} c="#ffffff" />
		</group>
	</group>
);
/** thermometer: lathe bulb + glass tube + red liquid; k = fill 0..1 */
const Thermo: React.FC<{p: V3; k: number; label: string; id: string; c?: string}> = ({p, k, label, id, c = '#e0262a'}) => (
	<group position={p}>
		<ISphere p={[0, 0.1, 0]} rad={0.1} c={c} />
		<ICyl p={[0, 0.1 + 0.6 * k, 0]} rt={0.035} h={Math.max(0.01, 1.2 * k)} c={c} ol={0} edges={false} />
		<ILathe pts={[[0.055, 0.15], [0.055, 1.35], [0.04, 1.4], [0.0, 1.41]]} c="#e8f4f8" opacity={0.35} />
		{Array.from({length: 7}, (_, i) => (
			<IRBox key={i} p={[0.08, 0.2 + i * 0.18, 0]} s={[0.05, 0.012, 0.01]} rad={0.004} c="#2a2622" edges={false} />
		))}
		<Label id={id} text={label} p={[0, -0.12, 0.12]} w={0.9} h={0.2} bg="transparent" fg="#2a2622" size={0.8} />
	</group>
);
/** a pool of lava: dark crust rocks on glowing orange */
const Lava: React.FC<{p: V3; f: number}> = ({p, f}) => (
	<group position={p}>
		<ICyl p={[0, 0.02, 0]} rt={0.45} h={0.04} c="#ff6a1a" emissive="#ff4a00" ei={0.6} ol={0} edges={false} />
		{Array.from({length: 6}, (_, i) => (
			<ISphere key={i} p={[Math.cos(i * 1.1) * 0.3, 0.04, Math.sin(i * 1.1) * 0.28]} sc={[1.4, 0.4, 1.1]} rad={0.08 + hash(i) * 0.04} c="#3a2a24" />
		))}
		<Glow p={[0, 0.15, 0]} s={1.2} c="#ff7a2a" o={0.45 + Math.sin(f * 0.2) * 0.05} />
	</group>
);
const Eyes: React.FC<{s?: number}> = ({s = 1}) => (
	<group scale={s}>
		{[-1, 1].map((sd) => (
			<group key={sd} position={[sd * 0.045, 0.02, 0.07]}>
				<ISphere rad={0.035} c="#ffffff" ol={0.5} paint={false} />
				<ISphere p={[0, -0.008, 0.028]} rad={0.016} c="#141414" ol={0} paint={false} />
			</group>
		))}
	</group>
);
/** magnified wire with a lattice of atoms; electrons squeeze through and bump the atoms (jiggle grows with heat) */
const WireInside: React.FC<{f: number; heat: number; thermo?: number; lava?: boolean}> = ({f, heat, thermo, lava}) => {
	const atoms: V3[] = [];
	for (let x = -6; x <= 6; x++) for (let y = -1; y <= 1; y++) atoms.push([x * 0.32, y * 0.3, 0]);
	const wc = '#' + new THREE.Color('#9aa2aa').lerp(new THREE.Color('#ff7a3a'), heat).getHexString();
	return (
		<group>
			<InkLights focus={[0, 0, 0]} area={3} sun={[1, 4, 5]} bg="#f2ead8" />
			<ITube pts={[[-3.2, 0, -0.3], [3.2, 0, -0.3]]} rad={0.62} c={wc} ol={0.25} opacity={0.35} />
			{atoms.map((a, i) => (
				<ISphere key={i} p={[a[0] + Math.sin(f * 0.9 + i) * 0.04 * heat, a[1] + Math.cos(f * 1.1 + i * 2) * 0.04 * heat, a[2]]} rad={0.1} c={heat > 0.5 ? '#ff9a5a' : '#8d949c'} ol={0.4} />
			))}
			{Array.from({length: 9}, (_, i) => {
				const u = (((f * 0.012 + i / 9) % 1) + 1) % 1;
				const x = -3 + u * 6;
				const y = Math.sin(u * 30 + i) * 0.12 + (i % 3 - 1) * 0.15;
				return (
					<group key={i} position={[x, y, 0.2]}>
						<ISphere rad={0.09} c="#4a7ae0" ol={0.4} />
						<Eyes s={1} />
					</group>
				);
			})}
			{thermo !== undefined && <Thermo p={[-0.35, -2.1, 0.6]} k={thermo} label="wire" id="t-fil" />}
			{lava && (
				<>
					<Thermo p={[0.35, -2.1, 0.6]} k={0.48} label="lava" id="t-lava" c="#ff8a1a" />
					<group position={[0.35, -2.06, 0.6]} scale={0.55}><Lava p={[0, 0, 0]} f={f} /></group>
				</>
			)}
		</group>
	);
};
/** butter pat that melts on hot glass */
const Butter: React.FC<{c: V3; R: number; melt: number}> = ({c, R: rad, melt}) => {
	const h = 0.05 * (1 - melt * 0.7);
	// drips follow the curve of the glass (sphere centre c, radius rad)
	const drip = (side: number, len: number): V3[] =>
		Array.from({length: 7}, (_, k) => {
			const th = (k / 6) * len * melt;
			return [c[0] + Math.sin(th) * side * 0.33 * (rad + 0.01), c[1] + Math.cos(th) * (rad + 0.01), c[2] + Math.sin(th) * 0.944 * (rad + 0.01)];
		});
	return (
		<group>
			<IRBox p={[c[0], c[1] + rad + h / 2 - 0.006, c[2]]} s={[0.12 + melt * 0.06, h, 0.09 + melt * 0.05]} rad={Math.min(0.015, h / 2 - 0.001)} c="#f6dc6a" />
			{melt > 0.25 && <ITube pts={drip(1, 1.1)} rad={0.013} c="#f3d256" ol={0.2} />}
			{melt > 0.45 && <ITube pts={drip(-1, 0.8)} rad={0.011} c="#f3d256" ol={0.2} />}
		</group>
	);
};
/** dial power meter */
const Meter: React.FC<{p: V3; watts: number; max?: number; id: string}> = ({p, watts, max = 60, id}) => {
	const a = -Math.PI * 0.75 + (watts / max) * Math.PI * 1.5;
	return (
		<group position={p}>
			<IRBox s={[0.7, 0.55, 0.12]} rad={0.06} c="#f6f4ee" />
			<ICyl p={[0, 0.02, 0.065]} r={[Math.PI / 2, 0, 0]} rt={0.22} h={0.01} c="#ffffff" ol={0} />
			{Array.from({length: 7}, (_, i) => {
				const ta = -Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
				return <IRBox key={i} p={[Math.sin(ta) * 0.18, 0.02 + Math.cos(ta) * 0.18, 0.075]} r={[0, 0, -ta]} s={[0.01, 0.04, 0.005]} rad={0.002} c="#2a2622" edges={false} />;
			})}
			<group position={[0, 0.02, 0.08]} rotation={[0, 0, -a]}>
				<IRBox p={[0, 0.08, 0]} s={[0.014, 0.17, 0.008]} rad={0.004} c="#e0262a" edges={false} />
			</group>
			<Label id={id} text={`${Math.round(watts)} W`} p={[0, -0.18, 0.07]} w={0.4} h={0.12} bg="transparent" fg="#2a3ad8" size={0.85} />
		</group>
	);
};

// ---------------- scenes ----------------
type Kind = 'switch' | 'macro' | 'wire' | 'glow' | 'gas' | 'energy' | 'led' | 'chip' | 'power' | 'end';
const Scene: React.FC<{c: ShotCtx; t0: number; kind: Kind}> = ({c, t0, kind}) => {
	const t = t0 + c.f / 30;
	const f = t * 30;
	if (kind === 'switch') {
		const on = k01(t, sec('b1@1'), sec('b1@1') + 0.15);
		return (
			<Room on={on}>
				<Switch p={[0.9, 1.2, -1.18]} on={on} />
				<Pendant p={[0, 2.6, -0.3]} on={on} />
			</Room>
		);
	}
	if (kind === 'macro') {
		const hair = k01(t, sec('b2@14'), sec('b2@14') + 0.4);
		return (
			<group>
				<InkLights focus={[0, 0.7, 0]} area={2} sun={[1.5, 4, 3]} bg="#e3e8ec" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#d6dde2" rep={[2, 2]} />
				<HeroBulb p={[0, 0.25, 0]} heat={0} />
				{hair > 0 && <ITube pts={[[-0.6, 1.0, 0.3], [-0.1, 1.05, 0.35], [0.4, 0.98, 0.3], [0.8, 1.05, 0.28]].map((q) => [q[0] * hair, q[1], q[2]] as V3)} rad={0.012} c="#6b4423" ol={0.2} />}
				{hair > 0 && <Label id="hair" text="a hair" p={[0.55, 1.15, 0.3]} w={0.4} h={0.1} bg="transparent" fg="#6b4423" size={0.85} />}
				{t > sec('b2@6') && <Label id="tung" text="W  tungsten" p={[0, 0.84, 0.5]} w={0.36} h={0.075} bg="#ffffff" fg="#2a2622" size={0.75} border="#2a2622" />}
			</group>
		);
	}
	if (kind === 'wire') {
		const heat = ease(k01(t, sec('b4'), sec('b4@5')));
		const showT = t >= sec('b4@6');
		return <WireInside f={f} heat={heat} thermo={showT ? ease(k01(t, sec('b4@6'), sec('b4$'))) * 0.95 : undefined} lava={t >= sec('b5')} />;
	}
	if (kind === 'glow') {
		const h = 0.35 + 0.65 * ease(k01(t, sec('b6'), sec('b6@7')));
		return (
			<group>
				<InkLights focus={[0, 0.7, 0]} area={2} sun={[1.5, 4, 3]} bg={h > 0.8 ? '#fff4d8' : '#e3e8ec'} />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c={h > 0.8 ? '#f2e2bc' : '#d6dde2'} rep={[2, 2]} />
				<HeroBulb p={[0, 0.25, 0]} heat={h} />
				{h > 0.8 &&
					Array.from({length: 12}, (_, i) => {
						const a = (i / 12) * Math.PI * 2;
						return <ITube key={i} pts={[[Math.cos(a) * 0.75, 1.02 + Math.sin(a) * 0.75, 0], [Math.cos(a) * 1.05, 1.02 + Math.sin(a) * 1.05, 0]]} rad={0.012} c="#ffd23f" ol={0} />;
					})}
			</group>
		);
	}
	if (kind === 'gas') {
		const argon = t >= sec('b8');
		return (
			<group>
				<InkLights focus={[0, 0.7, 0]} area={2} sun={[1.5, 4, 3]} bg="#fff4d8" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#f2e2bc" rep={[2, 2]} />
				<HeroBulb p={[0, 0.25, 0]} heat={1} />
				{/* oxygen molecules bounce off the glass */}
				{Array.from({length: 6}, (_, i) => {
					const a = -0.25 + (i / 5) * (Math.PI + 0.5);
					const d = 0.62 + Math.abs(Math.sin(f * 0.08 + i)) * 0.35;
					const pp: V3 = [Math.cos(a) * d, 1.0 + Math.sin(a) * d * 0.9, 0.2];
					return (
						<group key={i} position={pp} rotation={[0, 0, a]}>
							<ISphere p={[-0.045, 0, 0]} rad={0.06} c="#e0524a" ol={0.4} />
							<ISphere p={[0.045, 0, 0]} rad={0.06} c="#e0524a" ol={0.4} />
						</group>
					);
				})}
				{!argon && <Label id="o2" text="O₂  stays out" p={[0, 1.95, 0.3]} w={0.7} h={0.13} bg="#ffffff" fg="#e0262a" size={0.75} border="#e0262a" />}
				{argon &&
					Array.from({length: 9}, (_, i) => (
						<ISphere key={i} p={[Math.sin(f * 0.02 + i * 2.1) * 0.25, 0.95 + Math.cos(f * 0.017 + i * 1.3) * 0.25, 0.05 + Math.sin(i) * 0.1]} rad={0.035} c="#9f7bff" ol={0.4} />
					))}
				{argon && <Label id="ar" text="Ar  argon inside" p={[0, 0.35, 0.6]} w={0.8} h={0.13} bg="#ffffff" fg="#6a3ad8" size={0.75} border="#6a3ad8" />}
			</group>
		);
	}
	if (kind === 'energy') {
		const n = Math.floor(ease(k01(t, sec('b9@4'), sec('b10@4'))) * 20);
		const melt = ease(k01(t, sec('b10@8'), sec('b10$')));
		return (
			<group>
				<InkLights focus={[0, 0.7, 0]} area={2.5} sun={[1.5, 4, 3]} bg="#fff4d8" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#f2e2bc" rep={[2, 2]} />
				<HeroBulb p={[0, 0.65, -0.3]} s={10} heat={1} />
				{Array.from({length: n}, (_, i) => {
					const light = i === 0;
					return <IRBox key={i} p={[-0.3 + (i % 5) * 0.15, 0.065 + Math.floor(i / 5) * 0.135, 0.45]} s={[0.12, 0.12, 0.12]} rad={0.02} c={light ? '#ffd23f' : '#e0524a'} />;
				})}
				{t > sec('b9@7') && <Label id="e-light" text="light 5%" p={[-0.2, 0.62, 0.5]} w={0.34} h={0.08} bg="#ffffff" fg="#b08800" size={0.8} border="#b08800" />}
				{t > sec('b10') && <Label id="e-heat" text="heat 95%" p={[0.2, 0.62, 0.5]} w={0.34} h={0.08} bg="#ffffff" fg="#e0262a" size={0.8} border="#e0262a" />}
				{t > sec('b10@8') && <Butter c={[0, 0.65 + 0.0534 * 10, -0.3]} R={0.3} melt={melt} />}
			</group>
		);
	}
	if (kind === 'led' || kind === 'end') {
		const led = kind === 'led';
		return (
			<Room on={1}>
				<Pendant p={[0, 2.6, -0.3]} on={1} led={led} />
				{kind === 'end' && <Label id="heater" text="HEATER?" p={[0, 1.45, 0.2]} w={0.5} h={0.13} bg="#e0262a" fg="#fff" size={0.8} />}
				{kind === 'end' &&
					Array.from({length: 4}, (_, i) => (
						<ITube key={i} pts={Array.from({length: 8}, (_, k) => [(i < 2 ? -0.34 + i * 0.1 : 0.24 + (i - 2) * 0.1) + Math.sin(k * 0.9 + f * 0.15 + i) * 0.03, 1.95 + k * 0.06 + ((f * 0.01 + i * 0.25) % 1) * 0.2, 0.2] as V3)} rad={0.008} c="#ff7a2a" ol={0} />
					))}
			</Room>
		);
	}
	if (kind === 'chip') {
		// LED chip: electrons step down from the high level to the low level; each drop releases light
		return (
			<group>
				<InkLights focus={[0, 0.5, 0]} area={2} sun={[1.5, 4, 3]} bg="#e6ecf2" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#d6dde2" rep={[2, 2]} />
				<group scale={0.75}>
				<IRBox p={[0, 0.1, 0]} s={[1.6, 0.2, 1.0]} rad={0.04} c="#3a3f46" />
				<IRBox p={[-0.4, 0.45, 0]} s={[0.7, 0.5, 0.6]} rad={0.04} c="#6fa0e0" />
				<IRBox p={[0.4, 0.3, 0]} s={[0.7, 0.2, 0.6]} rad={0.04} c="#f2c25a" />
				<Label id="n-side" text="high" p={[-0.4, 0.75, 0.31]} w={0.4} h={0.1} bg="transparent" fg="#ffffff" size={0.8} />
				<Label id="p-side" text="low" p={[0.4, 0.45, 0.31]} w={0.4} h={0.1} bg="transparent" fg="#2a2622" size={0.8} />
				{Array.from({length: 4}, (_, i) => {
					const u = (((f * 0.012 + i / 4) % 1) + 1) % 1;
					const x = -0.7 + u * 1.4;
					const y = x < 0 ? 0.78 : x < 0.1 ? 0.78 - ((x - 0) / 0.1) * 0.3 : 0.48;
					const drop = x > 0.0 && x < 0.35;
					return (
						<group key={i}>
							<group position={[x, y, 0.1]}>
								<ISphere rad={0.07} c="#4a7ae0" ol={0.4} />
								<Eyes s={0.8} />
							</group>
							{drop && <ITube pts={Array.from({length: 10}, (_, k) => [0.08 + Math.sin(k * 1.6) * 0.04, 0.62 + (x - 0.05) * 1.8 + k * 0.04, 0.1] as V3)} rad={0.014} c="#ffc21f" ol={0} />}
						</group>
					);
				})}
				<Glow p={[0.08, 0.85, 0.1]} s={0.9} c="#fff2b0" o={0.45} />
				</group>
			</group>
		);
	}
	if (kind === 'power') {
		const k = ease(k01(t, sec('b13'), sec('b13@4')));
		return (
			<group>
				<InkLights focus={[0, 0.7, 0]} area={2.5} sun={[1.5, 4, 3]} bg="#fff4d8" />
				<HatchCatcher r={[-Math.PI / 2, 0, 0]} size={[8, 8]} c="#f2e2bc" rep={[2, 2]} />
				<HeroBulb p={[-0.36, 0.66, 0.2]} s={7} heat={1} />
				<HeroBulb p={[0.36, 0.66, 0.2]} s={7} heat={1} led />
				<group position={[-0.36, 0.35, 0.2]} scale={0.68}><Meter p={[0, 0, 0]} watts={60 * k} id="m-old" /></group>
				<group position={[0.36, 0.35, 0.2]} scale={0.68}><Meter p={[0, 0, 0]} watts={9 * k} id="m-led" /></group>
			</group>
		);
	}
	return null;
};
const S = (at: string, kind: Kind, cam: CamKey[], trans?: Shot['trans']): Shot => ({at, cam, trans, scene: (c) => <Scene c={c} t0={sec(at)} kind={kind} />});
const SHOTS: Shot[] = [
	// switch flips, camera rises from the switch to the bulb
	S('b1', 'switch', [K([1.6, 1.3, 0.8], [0.9, 1.2, -1.18], 40), K([0.9, 1.6, 2.3], [0, 1.85, -0.3], 42, 'b1@8'), K([0.5, 1.9, 1.4], [0, 1.95, -0.3], 36)]),
	// macro: the real bulb, push in to the coil
	S('b2', 'macro', [K([0.9, 1.2, 2.6], [0, 0.9, 0], 38), K([0.2, 1.05, 1.5], [0, 1.02, 0], 30)], 'zoom'),
	// inside the wire: electrons squeeze, atoms resist, heat; thermometer + lava
	S('b3', 'wire', [K([0, 0.3, 4.2], [0, 0, 0], 44), K([0, 0.1, 3.6], [0, 0, 0], 42)], 'zoom'),
	S('b4@6', 'wire', [K([0, -0.6, 4.6], [0, -1.1, 0.5], 44), K([0, -0.9, 4.0], [0, -1.3, 0.6], 42)], 'dissolve'),
	// white hot glow
	S('b6', 'glow', [K([0.4, 1.1, 2.6], [0, 1.0, 0], 40), K([0, 1.0, 2.0], [0, 1.0, 0], 38)], 'dissolve'),
	// no oxygen / argon
	S('b7', 'gas', [K([0, 1.1, 3.2], [0, 1.0, 0], 42), K([0, 1.05, 2.6], [0, 1.0, 0], 40)], 'dissolve'),
	// 5% light vs 95% heat, butter melts
	S('b9', 'energy', [K([0.15, 1.2, 3.0], [0, 0.65, 0], 42), K([0, 1.1, 2.7], [0, 0.7, 0], 42, 'b10@7'), K([0.1, 1.75, 1.5], [0, 1.4, -0.3], 38)], 'zoom'),
	// the LED bulb in the same socket
	S('b11', 'led', [K([0.6, 1.9, 1.6], [0, 1.95, -0.3], 36), K([0.3, 1.95, 1.2], [0, 1.95, -0.3], 34)], 'flash'),
	// inside the LED chip
	S('b12', 'chip', [K([0.5, 1.4, 3.2], [0, 0.45, 0], 40), K([0.15, 1.1, 2.7], [0, 0.45, 0], 40)], 'zoom'),
	// same brightness, a sixth of the power
	S('b13', 'power', [K([0, 1.0, 3.3], [0, 0.65, 0], 40), K([0, 0.95, 3.0], [0, 0.65, 0], 40)], 'dissolve'),
	// it was a heater that glowed
	S('b14', 'end', [K([0.6, 1.9, 1.6], [0, 1.6, -0.3], 38), K([1.2, 2.0, 3.4], [0, 1.6, -0.3], 42)], 'dissolve'),
];

const CAPS: Cap[] = [
	{t0: sec('b1@1'), t1: sec('b1@10'), text: 'flip the switch'},
	{t0: sec('b1@10'), t1: sec('b2'), text: 'hotter than lava', color: 'red'},
	{t0: sec('b2@4'), t1: sec('b2@7'), text: 'the filament'},
	{t0: sec('b2@7'), t1: sec('b2@11'), text: 'tungsten, coiled'},
	{t0: sec('b2@12'), t1: sec('b3'), text: 'thinner than a hair'},
	{t0: sec('b3'), t1: sec('b3@7'), text: 'electrons squeeze through'},
	{t0: sec('b3@7'), t1: sec('b4'), text: 'the wire resists', color: 'red'},
	{t0: sec('b4@4'), t1: sec('b4@6'), text: 'heat'},
	{t0: sec('b4@6'), t1: sec('b5'), text: '2,500°C', color: 'blue', big: true},
	{t0: sec('b5'), t1: sec('b6'), text: 'lava: 1,200°C', color: 'blue'},
	{t0: sec('b6@6'), t1: sec('b6@8'), text: 'white hot'},
	{t0: sec('b6@8'), t1: sec('b7'), text: 'glow = light'},
	{t0: sec('b7@6'), t1: sec('b8'), text: 'no oxygen inside', color: 'red'},
	{t0: sec('b8@6'), t1: sec('b9'), text: 'argon gas'},
	{t0: sec('b9@3'), t1: sec('b10'), text: '5% light', color: 'blue', big: true},
	{t0: sec('b10'), t1: sec('b10@7'), text: '95% heat', color: 'red', big: true},
	{t0: sec('b10@7'), t1: sec('b11'), text: 'too hot to touch'},
	{t0: sec('b11'), t1: sec('b12'), text: 'LED: no hot wire'},
	{t0: sec('b12'), t1: sec('b13'), text: 'electrons drop = light'},
	{t0: sec('b13'), t1: sec('b14'), text: 'less than 1/6 the power', color: 'blue'},
	{t0: sec('b14@6'), t1: sec('b14$') + 0.6, text: 'a heater that glows', color: 'red'},
];

export const LightBulb: React.FC = () => (
	<InkFrame>
		<Preload models={['lightbulb_01', 'lightbulb_led', 'pull_chain_light_socket']}>
			<ShotStack shots={SHOTS} tl={tl} real />
		</Preload>
		<InkCaptions caps={CAPS} />
		<Audio src={staticFile('bulb/mix.wav')} />
	</InkFrame>
);
