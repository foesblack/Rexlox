/** Daylight rig (warm sun + sky fill), shadow box follows the action. */
import * as THREE from 'three';

export function daylight(scene: THREE.Scene) {
	const hemi = new THREE.HemisphereLight(0xd6e8ff, 0x7a6a4a, 1.2);
	scene.add(hemi);
	const sun = new THREE.DirectionalLight(0xfff0d6, 2.8);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.bias = -0.0012;
	sun.shadow.normalBias = 0.06;
	sun.shadow.radius = 1.5; // crisper sun shadows, like the reference
	const sc = sun.shadow.camera;
	sc.left = sc.bottom = -16;
	sc.right = sc.top = 16;
	sc.near = 1;
	sc.far = 90;
	scene.add(sun, sun.target);
	const fill = new THREE.DirectionalLight(0xbcd4ff, 0.35);
	scene.add(fill, fill.target);
	/** Aim the sun's shadow box at the subject. size = half width of the box. */
	const aim = (_cam: THREE.Vector3, target: THREE.Vector3, size = 16, side = 0.8) => {
		sun.target.position.copy(target);
		// sun comes from behind the camera, 45° to the side, so faces are lit
		const d = new THREE.Vector3().subVectors(_cam, target).setY(0);
		if (d.lengthSq() < 1e-4) d.set(0, 0, 1);
		d.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), side).multiplyScalar(18);
		sun.position.copy(target).add(d).add(new THREE.Vector3(0, 24, 0));
		sc.left = sc.bottom = -size;
		sc.right = sc.top = size;
		sc.updateProjectionMatrix();
		fill.position.copy(_cam).add(new THREE.Vector3(0, 3, 0));
		fill.target.position.copy(target);
	};
	return { hemi, sun, fill, aim };
}
