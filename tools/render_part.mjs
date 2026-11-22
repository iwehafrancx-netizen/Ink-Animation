// Render ONE part of a composition (used by the free GitHub Actions render farm).
// usage: node tools/render_part.mjs <CompositionId> <partIndex> <partCount> <out.mp4>
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import os from 'node:os';
import path from 'node:path';

const [id, partStr, countStr, out] = process.argv.slice(2);
const part = Number(partStr);
const count = Number(countStr);
const chromiumOptions = {gl: 'swangle'};

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, chromiumOptions, timeoutInMilliseconds: 300000});
const total = composition.durationInFrames;
const size = Math.ceil(total / count);
const a = part * size;
const b = Math.min(total - 1, a + size - 1);
if (a > b) {
	console.log(`part ${part}: nothing to render`);
	process.exit(0);
}
console.log(`${id}: frames ${a}-${b} of ${total} (part ${part + 1}/${count}), ${os.cpus().length} CPUs`);
const t0 = Date.now();
await renderMedia({
	serveUrl,
	composition,
	codec: 'h264',
	crf: 18,
	pixelFormat: 'yuv420p',
	outputLocation: out,
	frameRange: [a, b],
	muted: true,
	imageFormat: 'jpeg',
	jpegQuality: 92,
	concurrency: os.cpus().length,
	chromiumOptions,
	timeoutInMilliseconds: 300000,
	onProgress: ({renderedFrames}) => {
		if (renderedFrames % 50 === 0) console.log(`rendered ${renderedFrames}/${b - a + 1}`);
	},
});
console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${out}`);
