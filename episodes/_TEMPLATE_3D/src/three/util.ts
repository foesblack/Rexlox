/**
 * Small three.js helpers shared by the 3D style (STYLE_3D.md).
 * Everything is deterministic: the same frame always renders the same picture,
 * so Remotion can render frames in any order and in parallel tabs.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Seeded random numbers (Park–Miller). Never use Math.random in a scene. */
export const makeRng = (seed: number) => {
	let s = seed;
	return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/** Plastic look of Roblox parts: smooth, slightly glossy, no metal. */
export const mat = (color: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) =>
	new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });

/** Box with rounded edges (the Roblox "part" look). */
export const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[]) => {
	const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
	const me = new THREE.Mesh(g, m);
	me.castShadow = me.receiveShadow = true;
	return me;
};

export const box = (w: number, h: number, d: number, m: THREE.Material) => {
	const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
	me.castShadow = me.receiveShadow = true;
	return me;
};

/** Texture drawn with the 2D canvas API (decals, bricks, sidewalk slabs…). */
export const canvasTex = (
	w: number,
	h: number,
	draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
	repeat?: [number, number],
) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	draw(c.getContext('2d')!, w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	if (repeat) {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.repeat.set(repeat[0], repeat[1]);
	}
	return t;
};

/** Soft round glow used for lamp halos and glowing eyes. */
export const glowTexture = () =>
	canvasTex(128, 128, (g, w) => {
		const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
		gr.addColorStop(0, 'rgba(255,255,255,1)');
		gr.addColorStop(0.25, 'rgba(255,220,170,.45)');
		gr.addColorStop(1, 'rgba(255,200,140,0)');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, w);
	});

export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
