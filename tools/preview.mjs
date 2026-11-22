// Renders one still per shot (or the frames you list) and tiles them into one contact sheet.
// Usage: node tools/preview.mjs EmuWar [frame,frame,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const id = process.argv[2] ?? 'EmuWar';
const frames = (process.argv[3] ?? '').split(',').filter(Boolean).map(Number);
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable});
fs.mkdirSync('out/preview', {recursive: true});
const SCALE = composition.width > composition.height ? 0.3 : ['Lemonade', 'AISpace', 'Nvidia'].includes(id) ? 0.6 : 0.4;
const TW = Math.round(composition.width * SCALE);
const TH = Math.round(composition.height * SCALE);
const files = [];
for (const frame of frames) {
	const output = `out/preview/f_${String(frame).padStart(5, '0')}.png`;
	await renderStill({serveUrl, composition, frame, output, scale: SCALE, browserExecutable, chromiumOptions: {gl: 'swangle'}});
	files.push(output);
	console.log('rendered', frame);
}
if (files.length === 1) {
	fs.copyFileSync(files[0], 'out/preview/sheet.png');
	console.log('out/preview/sheet.png');
	process.exit(0);
}
const cols = Math.min(composition.width > composition.height ? 4 : 6, files.length);
execSync(`ffmpeg -v error -y ${files.map((f) => `-i ${f}`).join(' ')} -filter_complex "${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * TW}_${Math.floor(i / cols) * TH}`).join('|')}:fill=black" out/preview/sheet.png`);
console.log('out/preview/sheet.png');
