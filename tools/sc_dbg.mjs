import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/sc/stillbundle')});
const composition = await selectComposition({serveUrl, id: process.argv[3] ?? 'Scarecrow'});
await renderStill({serveUrl, composition, frame: Number(process.argv[2]), output: 'out/preview/dbg.png', scale: 0.4, chromiumOptions: {gl: 'swangle'}, browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
 onBrowserLog: (l) => { if (!/pbrSpecular|ReadPixels|swiftshader/.test(l.text)) console.log('LOG', l.type, l.text.slice(0, 300)); }});
