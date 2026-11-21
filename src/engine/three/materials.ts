import * as THREE from 'three';
import {INK, hash, shade} from '../draw/util';

/** 3-step gradient = cel-shaded "toon" lighting (flat bands of light instead of smooth). */
let toonGradient: THREE.DataTexture | null = null;
export const getToonGradient = () => {
	if (!toonGradient) {
		const data = new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]);
		toonGradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
		toonGradient.minFilter = THREE.NearestFilter;
		toonGradient.magFilter = THREE.NearestFilter;
		toonGradient.needsUpdate = true;
	}
	return toonGradient;
};

const cache = new Map<string, THREE.CanvasTexture>();

/** Make (and cache) a texture by drawing on a canvas. */
export const canvasTexture = (
	key: string,
	w: number,
	h: number,
	draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
	repeat: [number, number] = [1, 1],
) => {
	const k = `${key}|${repeat.join(',')}`;
	const hit = cache.get(k);
	if (hit) return hit;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	draw(c.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(repeat[0], repeat[1]);
	t.anisotropy = 8;
	cache.set(k, t);
	return t;
};

export const brickTexture = (color: string, repeat: [number, number]) =>
	canvasTexture(`brick-${color}`, 512, 512, (ctx, w, h) => {
		ctx.fillStyle = shade(color, 0.72);
		ctx.fillRect(0, 0, w, h);
		const rows = 8;
		const bh = h / rows;
		const bw = w / 4;
		for (let r = 0; r < rows; r++) {
			for (let c = -1; c < 5; c++) {
				const x = c * bw + (r % 2 ? bw / 2 : 0);
				const v = 0.92 + hash(r * 9 + c) * 0.14;
				ctx.fillStyle = shade(color, v);
				ctx.beginPath();
				ctx.roundRect(x + 5, r * bh + 5, bw - 10, bh - 10, 6);
				ctx.fill();
			}
		}
	}, repeat);

export const plankTexture = (color: string, repeat: [number, number]) =>
	canvasTexture(`plank-${color}`, 512, 512, (ctx, w, h) => {
		const n = 6;
		for (let i = 0; i < n; i++) {
			ctx.fillStyle = shade(color, 0.9 + hash(i * 3.3) * 0.2);
			ctx.fillRect(0, (i * h) / n, w, h / n);
			ctx.fillStyle = shade(color, 0.6);
			ctx.fillRect(0, (i * h) / n, w, 4);
			const cut = hash(i * 7.1) * w;
			ctx.fillRect(cut, (i * h) / n, 4, h / n);
			ctx.strokeStyle = shade(color, 0.8);
			ctx.lineWidth = 2;
			for (let g = 0; g < 4; g++) {
				const y = (i * h) / n + 12 + g * 18 + hash(i + g) * 6;
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 2);
				ctx.stroke();
			}
		}
	}, repeat);

/** Two-tone painted wall (dark lower wainscot + light upper) - classic 1930s office. */
export const paintedWallTexture = (upper: string, lower: string, lowerFrac: number, repeatX: number) =>
	canvasTexture(`wall-${upper}-${lower}-${lowerFrac}`, 256, 512, (ctx, w, h) => {
		const split = h * (1 - lowerFrac);
		ctx.fillStyle = upper;
		ctx.fillRect(0, 0, w, split);
		for (let i = 0; i < 400; i++) {
			ctx.fillStyle = `rgba(0,0,0,${hash(i) * 0.03})`;
			ctx.fillRect(hash(i * 2) * w, hash(i * 3) * split, 6, 6);
		}
		ctx.fillStyle = lower;
		ctx.fillRect(0, split, w, h - split);
		ctx.fillStyle = shade(lower, 0.75);
		ctx.fillRect(0, split, w, 14);
		ctx.fillStyle = shade(lower, 1.15);
		ctx.fillRect(0, split - 6, w, 8);
		ctx.fillStyle = shade(lower, 0.6);
		ctx.fillRect(0, h - 18, w, 18);
	}, [repeatX, 1]);

export const groundTexture = (base: string, repeat: [number, number]) =>
	canvasTexture(`ground-${base}`, 512, 512, (ctx, w, h) => {
		ctx.fillStyle = base;
		ctx.fillRect(0, 0, w, h);
		for (let i = 0; i < 900; i++) {
			const x = hash(i * 1.3) * w;
			const y = hash(i * 2.7) * h;
			ctx.fillStyle = shade(base, 0.8 + hash(i * 5.1) * 0.35);
			ctx.beginPath();
			ctx.ellipse(x, y, 4 + hash(i) * 10, 2 + hash(i * 9) * 4, hash(i * 4) * 3, 0, Math.PI * 2);
			ctx.fill();
		}
	}, repeat);

export const skyTexture = (top: string, mid: string, bottom: string) =>
	canvasTexture(`sky-${top}-${mid}-${bottom}`, 16, 512, (ctx, w, h) => {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, top);
		g.addColorStop(0.42, mid);
		g.addColorStop(0.5, bottom);
		g.addColorStop(1, bottom);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
	});

/**
 * A paper / sign / label texture with hand-written lines.
 * lines: [{text, size, color, font, align}]
 */
export interface PaperLine {
	text: string;
	size?: number;
	color?: string;
	font?: 'marker' | 'sans' | 'stencil';
	underline?: boolean;
	y?: number;
}

export const paperTexture = (key: string, lines: PaperLine[], opts: {w?: number; h?: number; bg?: string; ruled?: boolean; border?: boolean} = {}) => {
	const w = opts.w ?? 512;
	const h = opts.h ?? 640;
	return canvasTexture(`paper-${key}`, w, h, (ctx) => {
		if (opts.bg !== 'transparent') {
			ctx.fillStyle = opts.bg ?? '#f7f1df';
			ctx.fillRect(0, 0, w, h);
		}
		if (opts.ruled) {
			ctx.strokeStyle = 'rgba(70,110,170,0.25)';
			ctx.lineWidth = 2;
			for (let y = 90; y < h; y += 44) {
				ctx.beginPath();
				ctx.moveTo(20, y);
				ctx.lineTo(w - 20, y);
				ctx.stroke();
			}
		}
		if (opts.border) {
			ctx.strokeStyle = INK;
			ctx.lineWidth = 10;
			ctx.strokeRect(5, 5, w - 10, h - 10);
		}
		let y = 30;
		for (const l of lines) {
			const size = l.size ?? 48;
			y = l.y ?? y + size * 1.25;
			const family = l.font === 'sans' ? '900 ' + size + 'px Montserrat' : l.font === 'stencil' ? '900 ' + size + 'px Montserrat' : size + 'px "Permanent Marker"';
			ctx.font = family;
			ctx.fillStyle = l.color ?? '#1d1a16';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'alphabetic';
			ctx.fillText(l.text, w / 2, y);
			if (l.underline) {
				const m = ctx.measureText(l.text).width;
				ctx.fillRect(w / 2 - m / 2, y + 10, m, 6);
			}
		}
	});
};
