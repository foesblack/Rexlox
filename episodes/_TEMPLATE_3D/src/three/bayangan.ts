/**
 * "Bayangan": the follower in the demo episode. Our own design (STYLE_3D.md §5):
 * tall, thin, matte black, slightly hunched, two small white glowing eyes,
 * no mouth. ≈ 6.4 units tall (Rexlox ≈ 2.95). Built facing +z, feet at y = 0.
 */
import * as THREE from 'three';
import { mat, rbox } from './util';

export function buildBayangan(glowTex: THREE.Texture) {
	const g = new THREE.Group();
	const m = mat(0x101117, { roughness: 0.85 });
	const add = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.05) => {
		const b = rbox(w, h, d, r, m);
		b.position.set(x, y, z);
		g.add(b);
		return b;
	};
	add(0.32, 3.4, 0.32, -0.25, 1.7, 0);
	add(0.32, 3.4, 0.32, 0.25, 1.7, 0);
	add(0.9, 1.9, 0.45, 0, 4.3, 0, 0.1).rotation.x = 0.12;
	add(0.26, 3.3, 0.26, -0.62, 3.45, 0.1).rotation.z = 0.05;
	add(0.26, 3.3, 0.26, 0.62, 3.45, 0.1).rotation.z = -0.05;
	add(0.72, 1.05, 0.7, 0, 5.85, 0.2, 0.18).rotation.x = 0.25;
	const eyeM = new THREE.MeshBasicMaterial({ color: 0xffffff });
	for (const x of [-0.15, 0.15]) {
		const e = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), eyeM);
		e.scale.set(1, 1.3, 0.4);
		e.position.set(x, 5.92, 0.58);
		g.add(e);
		const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xdfe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
		gl.scale.set(0.6, 0.6, 1);
		gl.position.set(x, 5.92, 0.62);
		g.add(gl);
	}
	return g;
}
