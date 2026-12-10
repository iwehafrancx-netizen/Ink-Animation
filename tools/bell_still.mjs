// node tools/sc_still.mjs <Comp> f1,f2,... [scale] [cols] -> out/preview/sheet.png (stills stacked in a grid)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const id = process.argv[2];
const frames = process.argv[3].split(',').filter(Boolean).map(Number);
const scale = Number(process.argv[4] ?? 0.5);
const colsArg = Number(process.argv[5] ?? 2);
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/sc/stillbundle')});
const composition = await selectComposition({serveUrl, id, browserExecutable});
fs.mkdirSync('out/preview', {recursive: true});
const TW = Math.round(composition.width * scale), TH = Math.round(composition.height * scale);
const files = [];
for (const frame of frames) {
	const output = `out/preview/s_${String(frame).padStart(6, '0')}.png`;
	const t0 = Date.now();
	await renderStill({serveUrl, composition, frame: Math.max(0, frame - 1), output, scale, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 300000});
	await renderStill({serveUrl, composition, frame, output, scale, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 300000});
	files.push(output);
	console.log('rendered', frame, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
const cols = Math.min(colsArg, files.length);
execSync(`ffmpeg -v error -y ${files.map((f) => `-i ${f}`).join(' ')} -filter_complex "${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * TW}_${Math.floor(i / cols) * TH}`).join('|')}:fill=black" out/preview/sheet.png`);
console.log('out/preview/sheet.png');
