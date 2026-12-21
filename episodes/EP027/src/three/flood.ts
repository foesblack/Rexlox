/**
 * EP027 set, all built in code: a flooded house in the rain. Inside: the attic (floor y 0,
 * gable roof with the ridge along z, the floor hatch to the stairs, boxes, a crate in the
 * corner with Ayah's old hammer, a hanging bulb) and the attic water that rises. Outside:
 * the flood around the house, falling rain, and the orange rubber boat.
 * The roof meshes are decor for the checker (slanted slabs have useless boxes); the roof hole
 * piece on the +x slope disappears at "KRAK".
 */
import * as THREE from 'three';
import { house } from './sets';
import { box, makeRng, mat, rbox } from './util';

export const ATTIC = { w: 9.6, d: 8.8, ridge: 5.6, eave: 0.8 };
export const roofY = (x: number) => ATTIC.ridge - Math.abs(x) * ((ATTIC.ridge - ATTIC.eave) / (ATTIC.w / 2));
export const HATCH = new THREE.Vector3(2.3, 0, 2.3);
export const CRATE = new THREE.Vector3(3.1, 0, -2.7);
export const CRATE_TOP = 1.4;
export const HOLE = new THREE.Vector3(1.8, roofY(1.8), 0);
export const FLOOD_Y = -0.45;

const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

export function buildFlood(scene: THREE.Scene) {
	const g = new THREE.Group();
	scene.add(g);
	const wood = mat(0x8a6a4a, { roughness: 0.85 });
	const dark = mat(0x5a4632, { roughness: 0.9 });
	// attic floor around the hatch (planks)
	const fw = ATTIC.w, fd = ATTIC.d, hs = 1.9;
	const hx = HATCH.x, hz = HATCH.z;
	const plank = (x0: number, x1: number, z0: number, z1: number) => {
		const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), wood);
		p.rotation.x = -Math.PI / 2;
		p.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
		p.receiveShadow = true;
		g.add(p);
	};
	plank(-fw / 2, hx - hs / 2, -fd / 2, fd / 2);
	plank(hx + hs / 2, fw / 2, -fd / 2, fd / 2);
	plank(hx - hs / 2, hx + hs / 2, -fd / 2, hz - hs / 2);
	plank(hx - hs / 2, hx + hs / 2, hz + hs / 2, fd / 2);
	// plank lines
	for (let i = -4; i <= 4; i++) {
		const l = box(0.03, 0.005, fd, dark);
		l.position.set(i, 0.003, 0);
		g.add(l);
	}
	// stair shaft under the hatch + steps
	for (const [w, d, x, z] of [
		[hs, 0.05, hx, hz - hs / 2],
		[hs, 0.05, hx, hz + hs / 2],
		[0.05, hs, hx - hs / 2, hz],
		[0.05, hs, hx + hs / 2, hz],
	]) {
		const s = box(w, 2.6, d, wood);
		s.position.set(x, -1.3, z);
		decor(s);
		g.add(s);
	}
	for (let i = 0; i < 6; i++) {
		const st = box(hs - 0.1, 0.1, 0.3, wood);
		st.position.set(hx, -0.35 - i * 0.38, hz - 0.35 + i * 0.12);
		decor(st);
		g.add(st);
	}
	const hatchLid = box(hs, 0.06, hs, wood);
	hatchLid.position.set(hx + hs / 2 + 0.3, 0.45, hz);
	hatchLid.rotation.z = -1.2;
	g.add(hatchLid);
	// gable end walls (pentagon outline as boxes) + round window at -z
	const endM = mat(0xb89a74, { roughness: 0.9 });
	for (const z of [-fd / 2, fd / 2]) {
		const shape = new THREE.Shape();
		shape.moveTo(-fw / 2, -4);
		shape.lineTo(fw / 2, -4);
		shape.lineTo(fw / 2, ATTIC.eave);
		shape.lineTo(0, ATTIC.ridge);
		shape.lineTo(-fw / 2, ATTIC.eave);
		shape.closePath();
		if (z < 0) {
			const hole = new THREE.Path();
			hole.absarc(0, 2.8, 0.6, 0, Math.PI * 2, true);
			shape.holes.push(hole);
		}
		const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: false }), endM);
		wall.position.set(0, 0, z - (z < 0 ? 0.15 : 0));
		wall.castShadow = wall.receiveShadow = true;
		decor(wall);
		g.add(wall);
	}
	const winM = new THREE.MeshBasicMaterial({ color: 0x4a5a78 });
	const win = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), winM);
	win.position.set(0, 2.8, -fd / 2 - 0.16);
	win.rotation.y = Math.PI;
	g.add(win);
	// side walls of the house below the eaves (outside view) and knee walls inside
	const sideM = mat(0xd8c8a8, { roughness: 0.9 });
	for (const s of [-1, 1]) {
		const w = box(0.15, 4.6, fd, sideM);
		w.position.set((s * fw) / 2, -4 + 2.3 + 0.3, 0);
		decor(w);
		g.add(w);
	}
	// roof: two slopes; the +x slope in three pieces (the middle one is the hole)
	const slope = Math.atan2(ATTIC.ridge - ATTIC.eave, fw / 2);
	const len = Math.hypot(fw / 2, ATTIC.ridge - ATTIC.eave) + 0.5;
	const roofM = mat(0xb4472e, { roughness: 0.7 });
	const underM = mat(0x7a5a3a, { roughness: 0.9 });
	const roofPiece = (s: number, z0: number, z1: number) => {
		const p = new THREE.Group();
		const top = box(len, 0.14, z1 - z0, roofM);
		top.position.y = 0.07;
		p.add(top);
		const under = box(len, 0.02, z1 - z0, underM);
		under.position.y = -0.01;
		p.add(under);
		p.rotation.z = -s * slope;
		const mx = (s * fw) / 4 + s * 0.2;
		p.position.set(mx, roofY(mx) + 0.02, (z0 + z1) / 2);
		p.traverse((o) => {
			o.castShadow = true;
			o.receiveShadow = true;
		});
		decor(p);
		g.add(p);
		return p;
	};
	roofPiece(-1, -fd / 2 - 0.3, fd / 2 + 0.3);
	roofPiece(1, -fd / 2 - 0.3, -0.9);
	roofPiece(1, 0.9, fd / 2 + 0.3);
	// the +x middle strip: lower part stays, the hole part (near the ridge) breaks
	const strip = new THREE.Group();
	g.add(strip);
	const holeLen = 2.0;
	const lowLen = len - holeLen;
	const low = box(lowLen, 0.14, 1.8, roofM);
	const lowU = box(lowLen, 0.02, 1.8, underM);
	const lowG = new THREE.Group();
	lowG.add(low, lowU);
	lowU.position.y = -0.08;
	lowG.rotation.z = -slope;
	const lowMid = HOLE.x + holeLen / 2 * Math.cos(slope) + (lowLen / 2) * Math.cos(slope);
	lowG.position.set(lowMid, roofY(lowMid) + 0.09, 0);
	decor(lowG);
	strip.add(lowG);
	const holeG = new THREE.Group();
	holeG.add(box(holeLen, 0.14, 1.8, roofM));
	const hu = box(holeLen, 0.02, 1.8, underM);
	hu.position.y = -0.08;
	holeG.add(hu);
	holeG.rotation.z = -slope;
	holeG.position.set(HOLE.x, roofY(HOLE.x) + 0.09, 0);
	decor(holeG);
	strip.add(holeG);
	// broken bits that fly off
	const bits: THREE.Mesh[] = [];
	for (let i = 0; i < 6; i++) {
		const b = box(0.3 + (i % 3) * 0.1, 0.08, 0.2, i % 2 ? roofM : underM);
		b.userData.v = new THREE.Vector3(0.6 + (i % 3) * 0.5, 2.4 + (i % 2) * 1.2, -0.9 + i * 0.35);
		b.userData.w = 3 + i;
		decor(b);
		g.add(b);
		bits.push(b);
	}
	// ridge beam + rafters
	const ridgeB = box(0.18, 0.18, fd + 0.4, dark);
	ridgeB.position.set(0, ATTIC.ridge - 0.12, 0);
	decor(ridgeB);
	g.add(ridgeB);
	// boxes, old trunk, crate + hammer corner
	const crate = rbox(1.0, CRATE_TOP, 1.0, 0.04, mat(0xa07a4a));
	crate.position.set(CRATE.x, CRATE_TOP / 2, CRATE.z);
	g.add(crate);
	for (const [x, z, w, h, c] of [
		[-3.3, 2.4, 0.9, 0.7, 0xc8a878],
		[-3.1, 3.4, 0.7, 0.5, 0xb89868],
		[-0.6, -3.5, 1.2, 0.6, 0x6a4a3a],
	] as const) {
		const b = rbox(w, h, w * 0.8, 0.04, mat(c));
		b.position.set(x, h / 2, z);
		g.add(b);
	}
	// hanging bulb
	const bulbM = mat(0xfff2c8, { emissive: 0xffd28a, emissiveIntensity: 1.6 });
	const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), bulbM);
	bulb.position.set(-1.6, 3.3, -1.8);
	decor(bulb);
	g.add(bulb);
	const cord = box(0.02, 0.4, 0.02, mat(0x1a1a1a));
	cord.position.set(-1.6, 3.5, -1.8);
	decor(cord);
	g.add(cord);
	const bulbL = new THREE.PointLight(0xffd8a0, 10, 14, 1.2);
	bulbL.position.copy(bulb.position);
	g.add(bulbL);
	// attic water (rises)
	const waterM = new THREE.MeshStandardMaterial({ color: 0x7a9a8a, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.82, depthWrite: false });
	const water = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.2, fd - 0.2, 24, 24), waterM);
	water.rotation.x = -Math.PI / 2;
	water.renderOrder = 3;
	decor(water);
	g.add(water);
	// outside: the flood + neighbours' roofs + trees sticking out
	const floodM = new THREE.MeshStandardMaterial({ color: 0x6a7a62, roughness: 0.2, metalness: 0.15 });
	const flood = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 1, 1), floodM);
	flood.rotation.x = -Math.PI / 2;
	flood.position.y = FLOOD_Y;
	decor(flood);
	g.add(flood);
	for (const [x, z, ry] of [
		[-14, -6, 0.3],
		[13, -12, -0.4],
		[-10, 14, 1.0],
		[18, 9, -0.9],
	]) {
		const hs2 = house(5, 4, 4.4, 0xc8b898, 0x8a4a3a, 0x6a4a2a, 1);
		hs2.g.position.set(x, -4.6, z);
		hs2.g.rotation.y = ry;
		decor(hs2.g);
		g.add(hs2.g);
	}
	// rain (falls around the camera target)
	const N = 900;
	const rp = new Float32Array(N * 6);
	const seeds: number[] = [];
	const rr = makeRng(2727);
	for (let i = 0; i < N; i++) seeds.push(rr(), rr(), rr());
	const rg = new THREE.BufferGeometry();
	rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
	const rainM = new THREE.LineBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: 0.55 });
	const rain = new THREE.LineSegments(rg, rainM);
	rain.frustumCulled = false;
	decor(rain);
	g.add(rain);
	let rnd = 1;
	const r01 = (i: number) => seeds[i];
	void rnd;

	let holeOpen = 0;
	const update = (t: number, level: number, krak: number, center: THREE.Vector3, rainK: number) => {
		water.visible = level > -2.4;
		water.position.y = level;
		const pos = water.geometry.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(t * 2.2 + pos.getX(i) * 1.7) * 0.02 + Math.cos(t * 1.7 + pos.getY(i) * 2.1) * 0.02);
		pos.needsUpdate = true;
		// the hole
		holeOpen = krak;
		holeG.visible = krak <= 0;
		bits.forEach((b) => {
			b.visible = krak > 0 && krak < 2.5;
			const k = Math.max(0, krak);
			const v = b.userData.v as THREE.Vector3;
			b.position.set(HOLE.x + v.x * k * 0.6, HOLE.y + 0.2 + v.y * k - 4.9 * k * k, v.z * (0.3 + k * 0.4));
			b.rotation.set(k * b.userData.w, k * 2, k);
		});
		// rain
		rain.visible = rainK > 0;
		rainM.opacity = 0.55 * rainK;
		for (let i = 0; i < N; i++) {
			const x = center.x + (r01(i * 3) - 0.5) * 22;
			const z = center.z + (r01(i * 3 + 1) - 0.5) * 22;
			const y = center.y + 8 - (((t * 14 + r01(i * 3 + 2) * 16) % 16) + 0);
			rp.set([x, y, z, x - 0.05, y - 0.55, z], i * 6);
		}
		rg.attributes.position.needsUpdate = true;
		bulbM.emissiveIntensity = 1.6 * (level < 2.6 ? 1 : 0.3);
		bulbL.intensity = level < 2.6 ? 10 : 2.5;
		floodM.color.setHex(0x6a7a62);
		void holeOpen;
	};
	return { g, update, winM };
}

/** orange rubber boat (front +x), origin at the water line */
export function buildBoat() {
	const g = new THREE.Group();
	const m = mat(0xf07a2a, { roughness: 0.6 });
	const tube = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.32, 12, 28), m);
	tube.rotation.x = Math.PI / 2;
	tube.scale.set(1.45, 1, 1);
	tube.position.y = 0.12;
	g.add(tube);
	const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.08, 24), mat(0x3a3a44));
	floor.scale.set(1.4, 1, 0.95);
	floor.position.y = -0.12;
	g.add(floor);
	const rope = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.03, 6, 28), mat(0xf2f2f2));
	rope.rotation.x = Math.PI / 2;
	rope.scale.set(1.45, 1, 1);
	rope.position.y = 0.36;
	g.add(rope);
	g.traverse((o) => {
		o.castShadow = true;
		o.userData.decor = true;
	});
	return g;
}

export function buildHammer() {
	const g = new THREE.Group();
	const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.6, 8), mat(0x8a5a3a));
	h.position.y = 0.3;
	g.add(h);
	const head = rbox(0.28, 0.12, 0.12, 0.02, mat(0x6a6a72, { metalness: 0.6, roughness: 0.4 }));
	head.position.y = 0.62;
	g.add(head);
	g.traverse((o) => (o.castShadow = true));
	return g;
}

export function buildPaddle() {
	const g = new THREE.Group();
	const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 8), mat(0x2a2a30));
	g.add(s);
	const b = rbox(0.22, 0.4, 0.04, 0.02, mat(0xf2c14e));
	b.position.y = -0.75;
	g.add(b);
	return g;
}
