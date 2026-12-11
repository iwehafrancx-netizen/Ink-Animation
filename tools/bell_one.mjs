// node tools/bell_one.mjs f1,f2,... [comp] -> out/preview/one_<f>.png + out/preview/sheet.png (renders f-2..f in one tab: no white first frame)
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import {execSync} from 'node:child_process';
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/sc/stillbundle')});
const id = process.argv[3] ?? 'Bell';
const composition = await selectComposition({serveUrl, id, browserExecutable});
const frames = process.argv[2].split(',').map(Number);
for (const frame of frames) {
	const dir = `out/preview/fr_${frame}`;
	fs.rmSync(dir, {recursive: true, force: true});
	await renderFrames({serveUrl, composition, outputDir: dir, imageFormat: 'png', frameRange: [Math.max(0, frame - 2), frame], scale: Number(process.env.SC ?? 0.25), concurrency: 1, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 300000, onStart: () => {}, onFrameUpdate: () => {}});
	const fl = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
	fs.copyFileSync(path.join(dir, fl[fl.length - 1]), `out/preview/one_${frame}.png`);
	console.log('done', frame);
}
execSync(`python3 tools/bell_sheet.py ${process.argv[2]}`);
console.log('sheet');
