// node tools/race_probe.mjs t1,t2,... -> camera pos/look + place for each time (Race episode)
import {build} from 'esbuild';
import fs from 'node:fs';
await build({entryPoints: ['src/episodes/cenat/Cenat.tsx'], bundle: true, platform: 'node', format: 'esm', outfile: 'out/cenat_probe.bundle.mjs', jsx: 'automatic', loader: {'.png': 'empty', '.glb': 'empty', '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.ttf': 'empty'}, logLevel: 'error', external: ['three', 'react', 'remotion', '@react-three/*', '@remotion/*', 'postprocessing']});
globalThis.window = {addEventListener() {}, removeEventListener() {}, location: {href: ''}}; globalThis.document = globalThis.document ?? {createElement: () => ({getContext: () => null})};
const m = await import(process.cwd() + '/out/cenat_probe.bundle.mjs?' + Date.now());
const {SHOTS, SHOT_INFO, ALL} = m.__DBG;
for (const t of process.argv[2].split(',').map(Number)) {
	let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].at > t) i--;
	const s = SHOTS[i]; const c = s.pose(t); const pl = SHOT_INFO.find((x) => x.t === s.at)?.pl;
	const f = (v) => v.map((x) => x.toFixed(2)).join(',');
	console.log(t.toFixed(2), pl, 'from', s.at.toFixed(2), 'pos', f(c.pos), 'look', f(c.look), 'fov', c.fov);
}
// with "all": every shot start + mid, flag cameras < 1.3 m from any visible actor's head
if (process.argv[3] === 'near') {
	const {headOf, stateOf} = m.__DBG;
}
