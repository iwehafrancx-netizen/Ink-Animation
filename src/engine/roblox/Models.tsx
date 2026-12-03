/** Real Roblox Creator Store models (converted by tools/rb_models.py). <RbModel id="8990504731" pos yaw /> puts the model's
 * footprint centre at pos with its lowest point on pos.y; 1 stud = 0.3 m (pass scale to change). */
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {STUD, V3} from './Rbx';

interface Group {
	kind: 'solid' | 'glass' | 'neon';
	count: number;
	pos: number;
	col: number;
}
interface Entry {
	name: string;
	groups: Group[];
	min: number[];
	max: number[];
}
export const MODEL = {
	mainHouse: '8990504731', smallHouse: '8881398029', fence: '115166383514065', mailbox: '16368315268', lamp: '15077974482',
	pine: '2620742046', snowman: '11901972106', snowmanStud: '125758123706494', bench: '14874085291', picnic: '393609716',
	bus: '9680600452', desk: '13060448511', bookshelf: '15077805709', clock: '116789605263815', vending: '10904552162',
	trash: '9523877223', bush: '5003870763', flowerBush: '1353190583', flowerBed: '9053621191', playground: '118079122259276',
	xmasTree: '16638069675', presents: '112611696733811', sleigh: '126551004041772', hedgeArch: '11466549093', trophy: '246291205',
	tower: '9870718323', speaker: '109259926195185',
} as const;
const BUILT = new Map<string, {entry: Entry; geos: {kind: string; geo: THREE.BufferGeometry}[]}>();
let INDEX: Record<string, Entry> | null = null;
const MATS = {
	solid: new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.72, metalness: 0}),
	glass: new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false}),
	neon: new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, emissive: new THREE.Color('#ffe9b0'), emissiveIntensity: 1.6}),
};
export const loadModels = async (ids: string[]) => {
	if (!INDEX) INDEX = (await (await fetch(staticFile('rb/models/index.json'))).json()) as Record<string, Entry>;
	for (const id of ids) {
		if (BUILT.has(id) || !INDEX[id]) continue;
		const buf = await (await fetch(staticFile(`rb/models/${id}.bin`))).arrayBuffer();
		const e = INDEX[id];
		const geos = e.groups.map((g) => {
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, g.pos, g.count * 3), 3));
			geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(buf, g.col, g.count * 3), 3, true));
			geo.computeVertexNormals();
			return {kind: g.kind, geo};
		});
		BUILT.set(id, {entry: e, geos});
	}
};
export const ModelLoader: React.FC<{ids: string[]; children: React.ReactNode}> = ({ids, children}) => {
	const [h] = useState(() => delayRender('models', {timeoutInMilliseconds: 180000}));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		loadModels(ids).then(() => {
			setOk(true);
			continueRender(h);
		});
	}, [h]);
	return ok ? <>{children}</> : null;
};
/** size of a model in metres (x, y, z) at the default scale */
export const modelSize = (id: string, scale = STUD): V3 => {
	const e = BUILT.get(id)?.entry ?? INDEX?.[id];
	if (!e) return [0, 0, 0];
	return [(e.max[0] - e.min[0]) * scale, (e.max[1] - e.min[1]) * scale, (e.max[2] - e.min[2]) * scale];
};
export const RbModel: React.FC<{id: string; pos?: V3; yaw?: number; scale?: number; shadows?: boolean; tint?: string}> = ({id, pos = [0, 0, 0], yaw = 0, scale = STUD, shadows = true}) => {
	const b = BUILT.get(id);
	if (!b) return null;
	const e = b.entry;
	const off: V3 = [-(e.min[0] + e.max[0]) / 2, -e.min[1], -(e.min[2] + e.max[2]) / 2];
	return (
		<group position={pos} rotation={[0, yaw, 0]} scale={scale}>
			<group position={off}>
				{b.geos.map((g, i) => (
					<mesh key={i} geometry={g.geo} material={MATS[g.kind as keyof typeof MATS]} castShadow={shadows && g.kind === 'solid'} receiveShadow={g.kind === 'solid'} />
				))}
			</group>
		</group>
	);
};
