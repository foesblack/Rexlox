/**
 * Rexlox (owner-approved 3D model from rexlox3d.ts, unchanged) wrapped as an
 * Actor: same face decal system as the family (talking mouth, more
 * expressions) and the step counter on the back of the right hand.
 */
import * as THREE from 'three';
import { buildRexlox } from './rexlox3d';
import { FACE, type Actor, makeFace, numberDecal } from './r6';

export function buildRexActor(): Actor {
	const r = buildRexlox();
	// swap the face decal for the shared one (same eyes, more mouths)
	const old = r.head.children.find((c) => c.userData.face);
	// bigger eyes, sitting right under the goggles (as in the approved 10 s test)
	const face = makeFace({ curved: 0.503, size: 1.16 });
	if (old) {
		face.mesh.position.copy(old.position);
		face.mesh.position.y += 0.015;
		r.head.remove(old);
	}
	r.head.add(face.mesh);
	face.set(FACE);
	const num = numberDecal(0.42);
	const holder = new THREE.Object3D();
	holder.position.set(0.222, -0.6, 0);
	holder.rotation.y = Math.PI / 2;
	r.arms[1].add(holder);
	holder.add(num.mesh);
	num.mesh.visible = false;
	const torso = r.body.children.find((c) => c instanceof THREE.Mesh && Array.isArray(c.material)) ?? r.body;
	return { root: r.root, body: r.body, head: r.head, torso, legs: r.legs, arms: r.arms, hip: 0.67, shoulder: 1.48, headY: 1.6, setFace: face.set, num, numHand: holder };
}
