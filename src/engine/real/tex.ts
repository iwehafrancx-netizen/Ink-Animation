/**
 * Procedural textures for the "realistic" look (no downloads: everything is painted by code).
 * Each texture is cached, tileable where it makes sense, and fed to MeshStandardMaterial.
 */
import * as THREE from 'three';
import {hash, shade} from '../draw/util';

const cache = new Map<string, THREE.Texture>();

export const tex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1], srgb = true) => {
	const k = `${key}|${repeat}`;
	const hit = cache.get(k);
	if (hit) return hit;
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(cv);
	if (srgb) t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(repeat[0], repeat[1]);
	t.anisotropy = 8;
	cache.set(k, t);
	return t;
};

/** Smooth 2D value noise in [0,1]. */
export const noise2 = (x: number, y: number, seed = 0) => {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const xf = x - xi;
	const yf = y - yi;
	const h = (a: number, b: number) => hash(a * 157.1 + b * 311.7 + seed * 71.3);
	const u = xf * xf * (3 - 2 * xf);
	const v = yf * yf * (3 - 2 * yf);
	const a = h(xi, yi) + (h(xi + 1, yi) - h(xi, yi)) * u;
	const b = h(xi, yi + 1) + (h(xi + 1, yi + 1) - h(xi, yi + 1)) * u;
	return a + (b - a) * v;
};
export const fbm = (x: number, y: number, seed = 0, oct = 4) => {
	let s = 0;
	let amp = 0.5;
	let f = 1;
	for (let i = 0; i < oct; i++) {
		s += noise2(x * f, y * f, seed + i * 13) * amp;
		amp *= 0.5;
		f *= 2;
	}
	return s / (1 - Math.pow(0.5, oct));
};

/** Speckled organic surface (dirt, grass, sand). */
export const speckle = (key: string, base: string, vary: number, rep: [number, number], blades = false) =>
	tex(`speckle-${key}`, 512, 512, (c, w, h) => {
		const img = c.createImageData(w, h);
		const b = new THREE.Color(base);
		for (let y = 0; y < h; y++)
			for (let x = 0; x < w; x++) {
				const n = fbm((x / w) * 8, (y / h) * 8, 3) * 0.7 + hash(x * 13.1 + y * 7.7) * 0.3;
				const k = 1 + (n - 0.5) * vary;
				const i = (y * w + x) * 4;
				img.data[i] = Math.min(255, b.r * 255 * k);
				img.data[i + 1] = Math.min(255, b.g * 255 * k);
				img.data[i + 2] = Math.min(255, b.b * 255 * k);
				img.data[i + 3] = 255;
			}
		c.putImageData(img, 0, 0);
		if (blades) {
			for (let i = 0; i < 2600; i++) {
				const x = hash(i * 3.1) * w;
				const y = hash(i * 5.7) * h;
				c.strokeStyle = shade(base, 0.7 + hash(i) * 0.6);
				c.lineWidth = 1.5;
				c.beginPath();
				c.moveTo(x, y);
				c.lineTo(x + (hash(i * 9) - 0.5) * 6, y - 6 - hash(i * 2) * 8);
				c.stroke();
			}
		}
	}, rep);

/** Painted weatherboard cladding (Australian farmhouse). */
export const weatherboard = (base: string, rep: [number, number]) =>
	tex(`wb-${base}`, 512, 512, (c, w, h) => {
		const n = 10;
		for (let i = 0; i < n; i++) {
			const y = (i * h) / n;
			const g = c.createLinearGradient(0, y, 0, y + h / n);
			g.addColorStop(0, shade(base, 0.78));
			g.addColorStop(0.12, shade(base, 1.04));
			g.addColorStop(1, shade(base, 0.95));
			c.fillStyle = g;
			c.fillRect(0, y, w, h / n);
		}
		for (let i = 0; i < 300; i++) {
			c.fillStyle = `rgba(80,60,40,${hash(i) * 0.08})`;
			c.fillRect(hash(i * 2) * w, hash(i * 3) * h, 2 + hash(i * 4) * 30, 2);
		}
	}, rep);

/** Corrugated iron (roofs, water tanks). */
export const corrugated = (base: string, rep: [number, number], rust = 0.3) =>
	tex(`corr-${base}-${rust}`, 256, 256, (c, w, h) => {
		for (let x = 0; x < w; x++) {
			const v = 0.78 + 0.28 * Math.sin((x / w) * Math.PI * 16);
			c.fillStyle = shade(base, v);
			c.fillRect(x, 0, 1, h);
		}
		for (let i = 0; i < 120 * rust; i++) {
			c.fillStyle = `rgba(140,70,30,${0.15 + hash(i) * 0.25})`;
			c.beginPath();
			c.ellipse(hash(i * 2) * w, hash(i * 3) * h, 4 + hash(i * 5) * 16, 2 + hash(i * 7) * 10, 0, 0, Math.PI * 2);
			c.fill();
		}
	}, rep);

/** Wooden planks (floors, crates, tables). */
export const planks = (base: string, rep: [number, number], n = 6) =>
	tex(`planks-${base}-${n}`, 512, 512, (c, w, h) => {
		for (let i = 0; i < n; i++) {
			const y = (i * h) / n;
			c.fillStyle = shade(base, 0.85 + hash(i * 3.3) * 0.3);
			c.fillRect(0, y, w, h / n);
			c.strokeStyle = shade(base, 0.75);
			c.lineWidth = 2;
			for (let g = 0; g < 7; g++) {
				const yy = y + 6 + g * (h / n / 7) + hash(i + g) * 4;
				c.beginPath();
				c.moveTo(0, yy);
				c.bezierCurveTo(w * 0.3, yy + 5, w * 0.6, yy - 5, w, yy + 2);
				c.stroke();
			}
			c.fillStyle = shade(base, 0.45);
			c.fillRect(0, y, w, 3);
			c.fillRect(hash(i * 7.1) * w, y, 3, h / n);
		}
	}, rep);

/** Canvas fabric (army tent). */
export const fabric = (base: string, rep: [number, number]) =>
	tex(`fabric-${base}`, 512, 512, (c, w, h) => {
		c.fillStyle = base;
		c.fillRect(0, 0, w, h);
		for (let y = 0; y < h; y += 3) {
			c.fillStyle = `rgba(0,0,0,${0.03 + hash(y) * 0.03})`;
			c.fillRect(0, y, w, 1);
		}
		for (let x = 0; x < w; x += 3) {
			c.fillStyle = `rgba(255,255,255,${0.02 + hash(x * 3) * 0.03})`;
			c.fillRect(x, 0, 1, h);
		}
		c.strokeStyle = shade(base, 0.7);
		c.lineWidth = 4;
		c.setLineDash([10, 6]);
		c.beginPath();
		c.moveTo(w / 2, 0);
		c.lineTo(w / 2, h);
		c.stroke();
		for (let i = 0; i < 40; i++) {
			c.fillStyle = `rgba(90,70,40,${hash(i) * 0.08})`;
			c.beginPath();
			c.ellipse(hash(i * 2) * w, hash(i * 3) * h, 20 + hash(i) * 60, 10 + hash(i * 4) * 40, 0, 0, Math.PI * 2);
			c.fill();
		}
	}, rep);

/** Eucalyptus bark: pale with peeling patches. */
export const bark = () =>
	tex('bark', 256, 512, (c, w, h) => {
		c.fillStyle = '#d9d3c6';
		c.fillRect(0, 0, w, h);
		for (let i = 0; i < 90; i++) {
			c.fillStyle = ['#b9ad98', '#e9e4da', '#a3967f', '#c7bba5'][i % 4];
			c.beginPath();
			c.ellipse(hash(i) * w, hash(i * 2) * h, 6 + hash(i * 3) * 26, 14 + hash(i * 4) * 60, 0, 0, Math.PI * 2);
			c.fill();
		}
		c.strokeStyle = 'rgba(90,80,60,0.25)';
		for (let i = 0; i < 40; i++) {
			c.beginPath();
			const x = hash(i * 9) * w;
			c.moveTo(x, 0);
			c.lineTo(x + (hash(i) - 0.5) * 20, h);
			c.stroke();
		}
	}, [1, 2]);

/** Soft round shadow / glow sprite. */
export const softDisc = (inner = 'rgba(0,0,0,0.6)', key = 'shadow') =>
	tex(`disc-${key}`, 128, 128, (c, w, h) => {
		const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
		g.addColorStop(0, inner);
		g.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, w, h);
	});

/** Fluffy cumulus cloud painted from overlapping soft puffs. */
export const cloudTex = (seed: number, tint = '#ffffff') =>
	tex(`cloud-${seed}-${tint}`, 512, 256, (c, w, h) => {
		for (let i = 0; i < 26; i++) {
			const x = w * (0.15 + hash(seed * 9 + i) * 0.7);
			const y = h * (0.45 + (hash(seed * 7 + i * 3) - 0.5) * 0.35) - Math.sin((x / w) * Math.PI) * h * 0.18;
			const r = 30 + hash(seed + i * 5) * 60;
			const g = c.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
			g.addColorStop(0, tint);
			g.addColorStop(0.75, tint);
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.beginPath();
			c.arc(x, y, r, 0, Math.PI * 2);
			c.fill();
		}
		// flat darker underside
		const g2 = c.createLinearGradient(0, h * 0.5, 0, h);
		g2.addColorStop(0, 'rgba(150,160,180,0)');
		g2.addColorStop(1, 'rgba(150,160,180,0.35)');
		c.globalCompositeOperation = 'source-atop';
		c.fillStyle = g2;
		c.fillRect(0, 0, w, h);
	});

/** Stencilled crate / sign text on wood or paper. */
export const labelTex = (key: string, lines: {t: string; size: number; y: number; color?: string; font?: string}[], bg: string, w = 512, h = 256) =>
	tex(`label-${key}`, w, h, (c) => {
		c.fillStyle = bg;
		c.fillRect(0, 0, w, h);
		if (bg.startsWith('#b') || bg.startsWith('#9') || bg.startsWith('#8')) {
			for (let i = 0; i < 6; i++) {
				c.fillStyle = `rgba(0,0,0,${0.05 + hash(i) * 0.06})`;
				c.fillRect(0, (i * h) / 6, w, 3);
			}
		}
		for (const l of lines) {
			c.font = l.font ?? `900 ${l.size}px Montserrat`;
			c.fillStyle = l.color ?? '#1d1a16';
			c.textAlign = 'center';
			c.fillText(l.t, w / 2, l.y);
		}
	});
