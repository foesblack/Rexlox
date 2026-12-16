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
	const cast = [
		buildR6(SPECS.ayah), buildR6(SPECS.ibu), buildRexActor(), buildR6(SPECS.guru), buildR6(SPECS.anak), buildR6(SPECS.nenek)];
	cast.forEach((a, i) => {
		a.root.position.set(i < 4 ? 0 : -3.5, 0.18, i < 4 ? -2.4 + i * 1.6 : (i === 4 ? -0.9 : 0.9));
		a.root.rotation.y = Math.PI / 2;
		scene.add(a.root);
	});
	cast[1].setFace({ ...FACE, eyes: 'smile' });
	cast[0].setFace({ ...FACE, mouth: 'grin', open: 1 });
	cast[2].num.set(30);
	cast[0].num.mesh.visible = true;
	cast[0].num.set(412306);
	const post = buildPost(renderer, scene, camera, w, h);
	const render = (t: number) => {
		town.update(t);
		const wide = t < 1;
		const z0 = 0;
		cast.forEach((a, i) => {
			a.arms[1].rotation.z = wide ? 0.06 : 0.06;
			breathe(a, t, i);
		});
		if (wide) {
			camera.position.set(38, 2.6, z0);
			camera.lookAt(0, 1.6, z0);
			camera.fov = 16;
			post.lens(38, 0.0004);
		} else {
			// close-up: Ayah's hand number
			const a = cast[0];
			a.arms[1].rotation.x = -1.2;
			a.root.updateMatrixWorld(true);
			const p = new THREE.Vector3();
			a.numHand.getWorldPosition(p);
			const n = new THREE.Vector3(1, 0, 0).applyQuaternion(a.numHand.getWorldQuaternion(new THREE.Quaternion()));
			camera.position.copy(p).addScaledVector(n, 0.0).add(new THREE.Vector3(0, 0, 0));
			camera.position.copy(p.clone().add(new THREE.Vector3(0, 0, 0)).addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(a.numHand.getWorldQuaternion(new THREE.Quaternion())), 1.6));
			camera.lookAt(p);
			camera.fov = 40;
			post.lens(1.6, 0.006);
		}
		camera.updateProjectionMatrix();
		L.aim(camera.position, new THREE.Vector3(0, 1, 0));
		renderer.toneMappingExposure = 1.0;
		post.look(t, 0.4, 1);
		post.composer.render();
	};
	return { render, dispose: () => renderer.dispose() };
}
