/**
 * Nenek check sheet (not part of the episode), NENEK.md design v1 in the 3D style.
 * t < 1 s: Rexlox, Ibu and Nenek side by side at the same scale (front).
 * t ≥ 1 s: Nenek front, side and back (turnaround), with the Senang face on the front.
 */
import * as THREE from 'three';
import { buildTown } from './three/sets';
import { buildPost } from './three/post';
import { FACE, SPECS, buildR6, breathe } from './three/r6';
import { buildRexActor } from './three/rexActor';
import { daylight } from './three/light';

export function createNenekSheet(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, w / h, 0.05, 600);
	const town = buildTown(scene);
	const L = daylight(scene);

	// row A (z around 0): Rexlox, Ibu, Nenek facing the camera (+x)
	const rex = buildRexActor();
	const ibu = buildR6(SPECS.ibu);
	const nenekA = buildR6(SPECS.nenek);
	[rex, ibu, nenekA].forEach((a, i) => {
		a.root.position.set(0, 0.18, 1.75 - i * 1.75); // camera at +x: +z is screen-left
		a.root.rotation.y = Math.PI / 2;
		scene.add(a.root);
	});
	ibu.setFace({ ...FACE, eyes: 'smile' });
	nenekA.setFace({ ...FACE, eyes: 'smile' });

	// row B (z around 20): Nenek front / side / back
	const turn = [buildR6(SPECS.nenek), buildR6(SPECS.nenek), buildR6(SPECS.nenek)];
	turn.forEach((a, i) => {
		a.root.position.set(0, 0.18, 20 + 1.75 - i * 1.75);
		a.root.rotation.y = Math.PI / 2 + [0, Math.PI / 2, Math.PI][i];
		scene.add(a.root);
	});
	turn[0].setFace({ ...FACE, eyes: 'smile' });

	const post = buildPost(renderer, scene, camera, w, h);
	const all = [rex, ibu, nenekA, ...turn];
	const render = (t: number) => {
		town.update(t);
		all.forEach((a, i) => breathe(a, t, i));
		const z0 = t < 1 ? 0 : 20;
		camera.position.set(27, 2.0, z0);
		camera.lookAt(0, 1.45, z0);
		camera.fov = 22;
		post.lens(27, 0.0002);
		camera.updateProjectionMatrix();
		L.aim(camera.position, new THREE.Vector3(0, 1, z0));
		renderer.toneMappingExposure = 1.0;
		post.look(t, 0.4, 1);
		post.composer.render();
	};
	return { render, dispose: () => renderer.dispose() };
}
