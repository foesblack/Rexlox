/** Character check sheet (not part of the episode): family + NPC in daylight. */
import * as THREE from 'three';
import { buildTown } from './three/sets';
import { buildPost } from './three/post';
import { FACE, SPECS, buildR6, breathe } from './three/r6';
import { buildRexActor } from './three/rexActor';
import { daylight } from './three/light';

export function createLineup(canvas: HTMLCanvasElement, w: number, h: number) {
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
	// row A: Rexlox front / side / back (head + back-view check)
	const rexes = [buildRexActor(), buildRexActor(), buildRexActor()];
	rexes.forEach((a, i) => {
		a.root.position.set(0, 0.18, -1.7 + i * 1.7);
		a.root.rotation.y = Math.PI / 2 + [0, Math.PI / 2, Math.PI][i];
		scene.add(a.root);
	});
	// row B: family + NPC variety (cylinder and box heads)
	const cast = [buildR6(SPECS.ayah), buildR6(SPECS.ibu), buildR6(SPECS.guru), buildR6(SPECS.nenek), buildR6({ ...SPECS.warga2, head: 'box' }), buildR6({ ...SPECS.warga3, head: 'cyl' })];
	cast.forEach((a, i) => {
		a.root.position.set(0, 0.18, 20 - 5.2 + i * 2.1);
		a.root.rotation.y = Math.PI / 2;
		scene.add(a.root);
	});
	cast[1].setFace({ ...FACE, eyes: 'smile' });
	cast[0].setFace({ ...FACE, mouth: 'grin', open: 1 });
	const post = buildPost(renderer, scene, camera, w, h);
	const render = (t: number) => {
		town.update(t);
		[...rexes, ...cast].forEach((a, i) => breathe(a, t, i));
		const z0 = t < 1 ? 0 : 20;
		camera.position.set(t < 1 ? 14 : 34, 2.2, z0);
		camera.lookAt(0, t < 1 ? 1.5 : 1.6, z0);
		camera.fov = t < 1 ? 32 : 20;
		post.lens(t < 1 ? 10 : 26, 0.0004);
		camera.updateProjectionMatrix();
		L.aim(camera.position, new THREE.Vector3(0, 1, 0));
		renderer.toneMappingExposure = 1.0;
		post.look(t, 0.4, 1);
		post.composer.render();
	};
	return { render, dispose: () => renderer.dispose() };
}
