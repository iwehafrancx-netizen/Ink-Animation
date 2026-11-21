import {Config} from '@remotion/cli/config';

// Software WebGL so Three.js renders on machines without a GPU (cloud, laptops).
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');

// Use a locally installed Chrome Headless Shell if one is present (cloud machines),
// otherwise Remotion downloads its own automatically.
import fs from 'node:fs';
const localShell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(localShell)) {
	Config.setBrowserExecutable(localShell);
}
