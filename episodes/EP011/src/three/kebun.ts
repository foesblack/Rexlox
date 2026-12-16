/**
 * EP011 sets: the old garden ("kebun tua") at night, a starry night sky,
 * flashlights. Everything built in code (no downloaded models).
 */
import * as THREE from 'three';
import { tree } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const KEBUN = new THREE.Vector3(0, 0, -300);
/** where "kamu" crouches: behind the big tree (local coords, tree at 0,0) */
export const HIDE = new THREE.Vector3(0.0, 0, -1.75);

export function buildNightSky(scene: THREE.Scene) {
	const tex = canvasTex(1024, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#060a1c');
		gr.addColorStop(0.55, '#14204a');
		gr.addColorStop(1, '#2a3566');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
		const r = makeRng(77);
		for (let i = 0; i < 700; i++) {
			const y = r() * h * 0.6;
			g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
			g.fillRect(r() * w, y, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1);
		}
	});
	const dome = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false }));
	scene.add(dome);
	const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false, transparent: true, opacity: 0 }));
	scene.add(moon);
	dome.userData.decor = moon.userData.decor = true;
	const set = (k: number, at: THREE.Vector3) => {
		dome.visible = k > 0.01;
		(dome.material as THREE.MeshBasicMaterial).opacity = k;
		dome.position.copy(at);
		moon.visible = k > 0.01;
		(moon.material as THREE.MeshBasicMaterial).opacity = k;
		moon.position.copy(at).add(new THREE.Vector3(-40, 75, -120));
	};
	return { set, dome, moon };
}

export function buildKebun(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(KEBUN);
	scene.add(g);
	const rng = makeRng(1111);
	const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mat(0x2f4a2a, { roughness: 1 }));
	ground.rotation.x = -Math.PI / 2;
	ground.receiveShadow = true;
	g.add(ground);
	// dirt path from the gate (z +24) to the big tree
	const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 26), mat(0x6b5236, { roughness: 1 }));
	path.rotation.x = -Math.PI / 2;
	path.position.set(0, 0.01, 12);
	path.receiveShadow = true;
	g.add(path);
	// leaf litter (flat decor)
	const leafG = new THREE.PlaneGeometry(0.24, 0.16);
	const lms = [0x8a5a2a, 0x6b4a22, 0xa0703a].map((c) => mat(c, { roughness: 1, side: THREE.DoubleSide }));
	const dm = new THREE.Object3D();
	const inst = lms.map((m) => new THREE.InstancedMesh(leafG, m, 200));
	for (let i = 0; i < 600; i++) {
		dm.position.set((rng() - 0.5) * 50, 0.02, (rng() - 0.5) * 60);
		dm.rotation.set(-Math.PI / 2, 0, rng() * 6.3);
		dm.updateMatrix();
		inst[i % 3].setMatrixAt(Math.floor(i / 3), dm.matrix);
	}
	for (const m of inst) ((m.userData.decor = true), (m.receiveShadow = true), g.add(m));
	// the big old tree
	const bark = mat(0x4a3220, { roughness: 1 });
	const big = new THREE.Group();
	const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 6.5, 14), bark);
	trunk.position.y = 3.25;
	big.add(trunk);
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2 + 0.3;
		const root = rbox(0.4, 0.35, 1.5, 0.12, bark);
		root.position.set(Math.sin(a) * 1.3, 0.12, Math.cos(a) * 1.3);
		root.rotation.y = a;
		root.rotation.x = 0.15;
		if (Math.abs(Math.cos(a - Math.PI)) > 0.9) continue; // the hiding side stays clear
		big.add(root);
	}
	for (const [bx, by, bz, r] of [[0, 7.5, 0, 3.6], [2.2, 6.6, 0.8, 2.4], [-2.2, 6.8, -0.6, 2.6], [0.4, 8.8, -0.8, 2.2]] as const) {
		const c = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(0x1f3a1e, { roughness: 1 }));
		c.position.set(bx, by, bz);
		big.add(c);
	}
	const branch = rbox(3.2, 0.35, 0.35, 0.1, bark);
	branch.position.set(1.6, 5.4, 0.2);
	branch.rotation.z = 0.5;
	big.add(branch);
	big.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o.castShadow = true), (o.receiveShadow = true)) : 0));
	g.add(big);
	// other trees: kept off the path, the clearing behind the big tree and the search line
	const trees: THREE.Group[] = [];
	let n = 0;
	for (let k = 0; k < 400 && n < 70; k++) {
		const x = (rng() - 0.5) * 60;
		const z = (rng() - 0.5) * 70;
		if (Math.abs(x) < 4.8 && z > -8 && z < 30) continue; // path + search line
		if (Math.hypot(x, z) < 7) continue; // around the big tree
		if (trees.some((t) => Math.hypot(t.position.x - x, t.position.z - z) < 3.2)) continue;
		const t = tree(rng).g;
		t.position.set(x, 0, z);
		t.scale.setScalar(1.1 + rng() * 0.6);
		t.rotation.y = rng() * 6.3;
		t.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o.castShadow = true), ((o as THREE.Mesh).material = darken((o as THREE.Mesh).material as THREE.MeshStandardMaterial))) : 0));
		g.add(t);
		trees.push(t);
		n++;
	}
	// broken wooden fence + gate at the entrance
	const wood = mat(0x6b4a2a, { roughness: 1 });
	for (let x = -12; x <= 12; x += 1.2) {
		if (Math.abs(x) < 1.8) continue;
		const p = box(0.14, 1.2 - (Math.abs(x * 7) % 3) * 0.15, 0.14, wood);
		p.position.set(x, 0.55, 26);
		p.rotation.z = (x % 3) * 0.05;
		g.add(p);
	}
	for (const y of [0.4, 0.85]) for (const s of [-1, 1]) {
		const r = box(10, 0.1, 0.08, wood);
		r.position.set(s * 7, y, 26);
		g.add(r);
	}
	// fireflies (moving, decor)
	const ff: { m: THREE.Mesh; p: THREE.Vector3; ph: number }[] = [];
	const fm = new THREE.MeshBasicMaterial({ color: 0xd8ff6a });
	for (let i = 0; i < 46; i++) {
		const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), fm);
		m.userData.decor = true;
		const p = new THREE.Vector3((rng() - 0.5) * 22, 0.6 + rng() * 2.2, (rng() - 0.5) * 26 + 4);
		g.add(m);
		ff.push({ m, p, ph: rng() * 10 });
	}
	const update = (t: number) => {
		for (const f of ff) {
			f.m.position.set(f.p.x + Math.sin(t * 0.7 + f.ph) * 0.8, f.p.y + Math.sin(t * 1.3 + f.ph * 2) * 0.3, f.p.z + Math.cos(t * 0.5 + f.ph) * 0.8);
			f.m.scale.setScalar(0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + f.ph * 3)));
		}
	};
	return { g, update, big };
}
const darkCache = new Map<THREE.Material, THREE.Material>();
function darken(m: THREE.MeshStandardMaterial) {
	let d = darkCache.get(m) as THREE.MeshStandardMaterial | undefined;
	if (!d) {
		d = m.clone();
		d.color.multiplyScalar(0.7);
		darkCache.set(m, d);
	}
	return d;
}

/** Hand flashlight with a real spot light and a soft visible beam. */
export function buildTorch() {
	const g = new THREE.Group();
	const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 12), mat(0x2a2a30, { roughness: 0.5 }));
	body.rotation.x = Math.PI / 2;
	g.add(body);
	const head = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.12, 14), mat(0xd8332f));
	head.rotation.x = Math.PI / 2;
	head.position.z = 0.22;
	g.add(head);
	const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }));
	lens.position.z = 0.285;
	g.add(lens);
	const light = new THREE.SpotLight(0xfff0c8, 0, 22, 0.42, 0.6, 1.2);
	light.position.z = 0.3;
	const target = new THREE.Object3D();
	target.position.z = 6;
	g.add(light, target);
	light.target = target;
	// visible beam: additive cone, decor (never a blocker)
	const beamG = new THREE.ConeGeometry(1.1, 6, 20, 1, true);
	beamG.translate(0, -3, 0);
	beamG.rotateX(-Math.PI / 2);
	const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
	beam.position.z = 0.3;
	beam.userData.decor = true;
	g.add(beam);
	const on = (k: number) => {
		light.intensity = 26 * k;
		beam.visible = k > 0.05;
		(beam.material as THREE.MeshBasicMaterial).opacity = 0.08 * k;
	};
	return { g, on, light };
}

/** one sandal (the Bacon kid lost it) */
export function buildSandal() {
	const g = new THREE.Group();
	const sole = rbox(0.24, 0.05, 0.5, 0.04, mat(0x2f6fd6, { roughness: 0.6 }));
	sole.position.y = 0.025;
	g.add(sole);
	const strap = rbox(0.2, 0.06, 0.08, 0.02, mat(0xffffff));
	strap.position.set(0, 0.07, 0.08);
	g.add(strap);
	return g;
}
