/**
 * DEMO EPISODE DIRECTION ("Jangan Menoleh", 10 s). This is the only file a new
 * 3D episode rewrites: which set, who is in it, the shot list (cameras), the
 * acting (walk, expressions) and the lighting cues. Times are in seconds and
 * come from public/narasi.srt (CLAUDE.md "Narasi"):
 *   cue 1  0.10–2.88  "Setiap malam, kamu pulang lewat jalan yang sama."
 *   cue 2  3.71–5.90  "Tapi malam ini... ada yang mengikutimu."
 *   cue 3  6.74–7.45  "Jangan."
 *   cue 4  8.29–9.08  "Menoleh."
 */
import * as THREE from 'three';
import { buildBayangan } from '../three/bayangan';
import { buildNightStreet, flicker } from '../three/nightStreet';
import { buildPost } from '../three/post';
import { FACE_DEFAULT, buildRexlox, type Face } from '../three/rexlox3d';
import { ease } from '../three/util';

type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number; focus: number; ap: number; key?: number };
type Shot = { from: number; to: number; cam: (u: number, rx: number) => Cam };

export const DEMO_DURATION = 9.95;

/** Rexlox walks along +x at z = 1.2 and stops on "Jangan". */
const STOP = 6.05;
const rexX = (t: number) => (t < STOP ? -4 + 1.5 * t : -4 + 1.5 * STOP + 0.35 * ease((t - STOP) / 0.6));
const BLACKOUT = 9.05;

/** Shot list: a cut every ≈1.2 s (STYLE_3D.md §3). u = 0..1 inside the shot. */
const SHOTS: Shot[] = [
	{ from: 0.0, to: 1.2, cam: (u, x) => ({ pos: [x + 8 - u * 1.2, 7.5 - u * 0.4, -9], look: [x + 1, 1.3, 2.5], fov: 50, focus: 13, ap: 0.001, key: 0 }) }, // establishing, high
	{ from: 1.2, to: 2.3, cam: (_u, x) => ({ pos: [x + 1.0, 1.7, -5.2], look: [x + 0.6, 1.5, 1.2], fov: 45, focus: 6.4, ap: 0.004, key: 9 }) }, // side tracking
	{ from: 2.3, to: 3.6, cam: (u, x) => ({ pos: [x + 2.4 - u * 0.25, 0.3, -1.5], look: [x - 0.1, 0.32, 1.2], fov: 50, focus: 3.3, ap: 0.01, key: 6 }) }, // low, feet
	{ from: 3.6, to: 4.8, cam: (u, x) => ({ pos: [x + 3.6 - u * 0.25, 2.0, 1.4], look: [x, 2.0, 1.2], fov: 42, focus: 3.6, ap: 0.006 }) }, // front, chest up
	{ from: 4.8, to: 6.05, cam: (u, x) => ({ pos: [x - 0.4, 2.4, 1.3], look: [-24.8, 3.0, 1.6], fov: 30 - u * 6, focus: 28, ap: 0.0015, key: 0 }) }, // POV back down the street
	{ from: 6.05, to: 7.4, cam: (u, x) => ({ pos: [x + 2.6 - u * 0.45, 2.25, 1.25], look: [x, 2.15, 1.2], fov: 40, focus: 2.0, ap: 0.008 }) }, // face close-up
	{ from: 7.4, to: BLACKOUT, cam: (u, x) => ({ pos: [x + 3.6 - u * 0.4, 1.3, 1.6], look: [x - 0.6, 3.4, 1.2], fov: 58, focus: 3.8, ap: 0.004 }) }, // low angle, it is behind him
	{ from: BLACKOUT, to: 99, cam: (_u, x) => ({ pos: [x + 3.2, 1.3, 1.6], look: [x - 0.6, 3.4, 1.2], fov: 58, focus: 3.8, ap: 0.004 }) }, // blackout
];

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 300);

	const street = buildNightStreet(scene);
	street.shadowLamp(11.2);
	street.shadowLamp(-0.8);
	const key = new THREE.SpotLight(0xc9d6ff, 0, 14, 0.5, 0.8, 1.2); // soft fill that follows the camera
	const rim = new THREE.DirectionalLight(0x7f9cff, 0); // separates the follower from the sky
	scene.add(key, key.target, rim, rim.target);

	const rex = buildRexlox();
	rex.root.rotation.y = Math.PI / 2; // face +x (walking direction)
	scene.add(rex.root);
	const shade = buildBayangan(street.glowTex);
	shade.rotation.y = Math.PI / 2;
	scene.add(shade);

	const post = buildPost(renderer, scene, camera, w, h);

	const render = (t: number) => {
		const id = Math.max(0, SHOTS.findIndex((s) => t >= s.from && t < s.to));
		const S = SHOTS[id];
		const u = Math.min(1, (t - S.from) / (S.to - S.from));
		const black = t >= BLACKOUT;

		// acting: walk, then freeze on "Jangan"
		const x = rexX(t);
		rex.root.position.set(x, 0.14, 1.2);
		rex.walk(t, t < STOP ? 1 : Math.max(0, 1 - (t - STOP) / 0.35), t < STOP ? 0 : (t - STOP) / 0.4);
		const e: Face = { ...FACE_DEFAULT };
		for (const b of [1.85, 4.4]) {
			const d = Math.abs(t - b);
			if (d < 0.08) e.blink = 1 - d / 0.08;
		}
		if (t > 4.2) {
			e.mouth = 'flat';
			e.browTilt = -0.08 * ease((t - 4.2) / 0.4);
		}
		if (t > 6.05) {
			const k = ease((t - 6.1) / 0.45);
			e.pupil = 0.95 - 0.55 * k;
			e.brow = k;
			e.browTilt = 0.18 * k;
			e.mouth = 'o';
			e.open = 0.5 + 0.5 * k;
			e.sweat = t > 6.4 ? ease((t - 6.4) / 2.6) * 1.1 + 0.02 : 0;
		}
		if (t > 7.9) e.lookX = -0.95 * ease((t - 7.9) / 0.5);
		rex.setFace(e);

		// the follower: far away under a lamp, then right behind him
		if (t < 6.05) {
			shade.visible = t >= 4.8;
			shade.position.set(-24.8, 0.14, 1.4);
		} else {
			shade.visible = t >= 7.4;
			shade.position.set(x - 1.45, 0.14, 1.15);
		}
		shade.position.y = 0.14 + Math.sin(t * 1.3) * 0.03;

		// lights: flicker, then everything goes out
		for (const l of street.lamps) {
			let k = 1;
			if (l.x === 11.2) k = flicker(t, 4.0, 4.6) * flicker(t, 8.4, BLACKOUT);
			if (l.x === -0.8) k = flicker(t, 8.1, BLACKOUT);
			street.setLamp(l, black ? 0 : k);
		}
		street.moon.intensity = black ? 0.04 : 1.0;
		street.hemi.intensity = black ? 0.08 : 1.05;
		street.windowOn.emissiveIntensity = black ? 0 : 1.6;
		rim.intensity = id >= 6 && !black ? 1.6 : 0;
		rim.position.set(x - 8, 9, 7);
		rim.target.position.set(x - 1.4, 4, 1.2);

		// camera (slow, smooth handheld drift; never fast shake)
		const c = S.cam(u, x);
		const a = id >= 4 ? 0.015 : 0.006;
		camera.position.set(c.pos[0] + Math.sin(t * 1.7) * a + Math.sin(t * 3.1) * a * 0.5, c.pos[1] + Math.sin(t * 2.3 + 1) * a * 0.7, c.pos[2]);
		camera.lookAt(c.look[0], c.look[1], c.look[2]);
		camera.fov = c.fov;
		camera.updateProjectionMatrix();
		key.intensity = black ? 0 : (c.key ?? 7) * (id >= 6 ? flicker(t, 8.4, BLACKOUT) : 1);
		key.position.set(camera.position.x + 0.3, camera.position.y + 1.2, camera.position.z + (camera.position.z < 1.2 ? -0.6 : 0.6));
		key.target.position.set(x, 2.0, 1.2);
		renderer.toneMappingExposure = black ? 1.2 : 1.05;
		post.lens(c.focus, c.ap);
		post.look(t, id >= 5 ? 0.7 : 0.55, t < 0.15 ? t / 0.15 : t > DEMO_DURATION - 0.25 ? Math.max(0, (DEMO_DURATION - t) / 0.25) : 1);
		post.composer.render();
	};

	const dispose = () => renderer.dispose();
	return { render, dispose };
}
