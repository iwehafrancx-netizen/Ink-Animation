import {build} from 'esbuild';
await build({entryPoints: ['src/episodes/bell/Bell.tsx'], bundle: true, platform: 'node', format: 'esm', outfile: 'out/bell_probe.bundle.mjs', jsx: 'automatic', loader: {'.png': 'empty', '.glb': 'empty', '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.ttf': 'empty'}, logLevel: 'error', external: ['three', 'react', 'remotion', '@react-three/*', '@remotion/*', 'postprocessing']});
globalThis.window = {addEventListener() {}, removeEventListener() {}, location: {href: ''}}; globalThis.document = globalThis.document ?? {createElement: () => ({getContext: () => null})};
const m = await import(process.cwd() + '/out/bell_probe.bundle.mjs?' + Date.now());
const D = m.__DBG; const r = (v) => v.map((x) => +x.toFixed(2));
for (const t of process.argv.slice(2).map(Number)) {
  let i = D.SHOTS.length - 1; while (D.SHOTS[i].at > t) i--; const sh = {place: D.SHOT_INFO[i].pl}; const c = D.SHOTS[i].pose(t);
  console.log('t', t, 'place', sh.place, 'cam', r(c.pos), 'look', r(c.look));
  const A = D.ALL[sh.place]; for (const [k, a] of Object.entries(A)) { if (a.vis && typeof a.vis==='function' && !a.vis(t)) continue; if (Array.isArray(a.vis) && !(t>=a.vis[0]&&t<a.vis[1])) continue; const p = a.posFn ? a.posFn(t) : a.pos; if (!p) continue; const d = Math.hypot(p[0]-c.pos[0], p[2]-c.pos[2]); if (d < 4) console.log('  ', k, r(p), 'd', d.toFixed(2)); }
  if (sh.place === 'tower') console.log('  keeper', JSON.stringify(D.keeperTower(t)).slice(0, 150));
}
