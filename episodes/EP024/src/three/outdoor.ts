/**
 * EP024 outdoor sets, built in code:
 *  - YARD (around the origin): house front (z -10..-6), fence along z 0 with a gate
 *    (gap x -0.8..0.8, leaf hinged at x -0.8), road beyond (z 3..9).
 *  - PARK (centre z -120): grass, trees, a bench and the pond (r 3.2, stone ring, water y 0.15,
 *    bottom y -0.9: the grass plane hides what is under the water).
 * Plus the cat Oren (awake, with the same yellow bell Adik wears), fish, fridge, poster.
 */
import * as THREE from 'three';
import { tree } from './sets';
import { textTex } from './props';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const PARK = new THREE.Vector3(0, 0, -120);
export const POND = { x: 0, z: -120, r: 3.2, ring: 0.35, water: 0.15, bottom: -0.9 };
export const GATE = { x0: -0.8, x1: 0.8, z: 0 };
export const BENCH = new THREE.Vector3(-6.5, 0, -114.5);
export const BENCH_SEAT = 0.55;

const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));
const shade = (o: THREE.Object3D) =>
	o.traverse((m) => {
		const x = m as THREE.Mesh;
		x.castShadow = true;
		x.receiveShadow = true;
	});

export function buildOutdoor(scene: THREE.Scene) {
	const rng = makeRng(2424);
	const g = new THREE.Group();
	scene.add(g);
	const skyM = new THREE.MeshBasicMaterial({
		map: canvasTex(64, 512, (c, w, h) => {
			const gr = c.createLinearGradient(0, 0, 0, h);
			gr.addColorStop(0, '#5c9be0');
			gr.addColorStop(0.55, '#a9cdf0');
			gr.addColorStop(1, '#f3e6cf');
			c.fillStyle = gr;
			c.fillRect(0, 0, w, h);
		}),
		side: THREE.BackSide,
		fog: false,
		depthWrite: false,
	});
	const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), skyM);
	skyDome.position.z = -60;
	scene.add(skyDome);
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0x7fb24f, { roughness: 0.95 }));
	grass.rotation.x = -Math.PI / 2;
	grass.position.set(0, -0.02, -60);
	grass.receiveShadow = true;
	g.add(grass);

	// ---------- YARD ----------
	const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), mat(0x4b4f58, { roughness: 0.9 }));
	road.rotation.x = -Math.PI / 2;
	road.position.set(0, 0.005, 6);
	road.receiveShadow = true;
	g.add(road);
	const walk = new THREE.Mesh(new THREE.PlaneGeometry(120, 2.2), mat(0xcfc8ba, { roughness: 0.9 }));
	walk.rotation.x = -Math.PI / 2;
	walk.position.set(0, 0.008, 1.8);
	g.add(walk);
	const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6), mat(0xd9cdb4, { roughness: 0.9 }));
	path.rotation.x = -Math.PI / 2;
	path.position.set(0, 0.01, -3);
	g.add(path);
	const wallM = mat(0xf4e3c1, { roughness: 0.9 });
	const facade = box(12, 4.6, 4, wallM);
	facade.position.set(0, 2.3, -8);
	g.add(facade);
	const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 7.6, 2.4, 4, 1), mat(0xc0503a, { roughness: 0.8 }));
	roof.rotation.y = Math.PI / 4;
	roof.scale.set(1.15, 1, 0.42);
	roof.position.set(0, 5.8, -8);
	g.add(roof);
	const door = rbox(1.4, 2.5, 0.12, 0.04, mat(0x8a5a3a));
	door.position.set(0, 1.25, -5.98);
	g.add(door);
	for (const x of [-3.5, 3.5]) {
		const w = box(1.6, 1.3, 0.1, mat(0xdff2ff, { emissive: 0xbfe6ff, emissiveIntensity: 0.4 }));
		w.position.set(x, 2.5, -5.98);
		g.add(w);
	}
	const fenceM = mat(0xffffff, { roughness: 0.6 });
	for (let x = -6; x <= 6.01; x += 0.5) {
		if (x > GATE.x0 - 0.1 && x < GATE.x1 + 0.1) continue;
		const p = box(0.12, 1.1, 0.08, fenceM);
		p.position.set(x, 0.55, 0);
		g.add(p);
	}
	for (const [a, b] of [[-6, GATE.x0 - 0.1], [GATE.x1 + 0.1, 6]]) {
		for (const y of [0.35, 0.85]) {
			const rail = box(b - a, 0.08, 0.06, fenceM);
			rail.position.set((a + b) / 2, y, -0.05);
			g.add(rail);
		}
	}
	const gate = new THREE.Group();
	gate.position.set(GATE.x0, 0, 0);
	for (let i = 0; i < 4; i++) {
		const p = box(0.12, 1.0, 0.08, fenceM);
		p.position.set(0.2 + i * 0.4, 0.55, 0);
		gate.add(p);
	}
	const gr1 = box(1.55, 0.08, 0.06, fenceM);
	gr1.position.set(0.8, 0.7, -0.05);
	gate.add(gr1);
	decor(gate);
	g.add(gate);
	const poster = new THREE.Mesh(
		new THREE.PlaneGeometry(0.9, 1.1),
		new THREE.MeshStandardMaterial({
			map: canvasTex(256, 320, (c, w, h) => {
				c.fillStyle = '#fffbe8';
				c.fillRect(0, 0, w, h);
				c.fillStyle = '#c0282d';
				c.font = '700 54px Fredoka, Arial Black, sans-serif';
				c.textAlign = 'center';
				c.fillText('HILANG!', w / 2, 60);
				c.fillStyle = '#f29a3a';
				c.beginPath();
				c.arc(w / 2, 165, 62, 0, 7);
				c.fill();
				c.beginPath();
				c.moveTo(w / 2 - 58, 135);
				c.lineTo(w / 2 - 40, 85);
				c.lineTo(w / 2 - 15, 115);
				c.moveTo(w / 2 + 58, 135);
				c.lineTo(w / 2 + 40, 85);
				c.lineTo(w / 2 + 15, 115);
				c.fill();
				c.fillStyle = '#111';
				c.fillRect(w / 2 - 30, 155, 12, 16);
				c.fillRect(w / 2 + 18, 155, 12, 16);
				c.fillStyle = '#1a1a1a';
				c.font = '700 46px Fredoka, Arial Black, sans-serif';
				c.fillText('OREN', w / 2, 290);
			}),
			roughness: 0.8,
		}),
	);
	poster.position.set(2.3, 0.75, 0.06);
	decor(poster);
	g.add(poster);
	for (const [x, z] of [[-8.5, -3], [8.5, -3.5], [-10.5, 1.5], [10, 1], [-14, -6], [14, -6]]) {
		const t = tree(rng);
		t.g.position.set(x, 0, z);
		shade(t.g);
		g.add(t.g);
	}

	// ---------- PARK ----------
	const pathP = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 26), mat(0xd9cdb4, { roughness: 0.9 }));
	pathP.rotation.x = -Math.PI / 2;
	pathP.rotation.z = 0.9;
	pathP.position.set(-6, 0.01, -110);
	g.add(pathP);
	const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 40), mat(0x3f8fd0, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
	water.rotation.x = -Math.PI / 2;
	water.position.set(POND.x, POND.water, POND.z);
	decor(water);
	g.add(water);
	const ripple = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
	ripple.rotation.x = -Math.PI / 2;
	ripple.position.set(0, POND.water + 0.01, 0);
	decor(ripple);
	g.add(ripple);
	const stoneM = mat(0x9a9a92, { roughness: 0.9 });
	for (let i = 0; i < 26; i++) {
		const a = (i / 26) * Math.PI * 2;
		const s = rbox(0.75, 0.32, 0.45, 0.12, stoneM);
		s.position.set(POND.x + Math.sin(a) * (POND.r + 0.15), 0.12, POND.z + Math.cos(a) * (POND.r + 0.15));
		s.rotation.y = a;
		decor(s);
		g.add(s);
	}
	// lily pads
	for (const [x, z] of [[-1.2, -121.0], [1.5, -119.2], [0.6, -122.0]]) {
		const l = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mat(0x4caf50));
		l.rotation.x = -Math.PI / 2;
		l.position.set(x, POND.water + 0.01, z);
		decor(l);
		g.add(l);
	}
	for (const [x, z] of [[-9, -126], [8, -127], [-12, -118], [11, -115], [4, -131], [-4, -132], [14, -122], [-15, -124]]) {
		const t = tree(rng);
		t.g.position.set(x, 0, z);
		t.g.scale.setScalar(1.2);
		shade(t.g);
		g.add(t.g);
	}
	const bench = new THREE.Group();
	const wood = mat(0x9a6a3e, { roughness: 0.8 });
	const seat = rbox(2.2, 0.1, 0.7, 0.03, wood);
	seat.position.y = BENCH_SEAT - 0.05;
	bench.add(seat);
	const back = rbox(2.2, 0.6, 0.08, 0.03, wood);
	back.position.set(0, 1.0, -0.36);
	bench.add(back);
	for (const x of [-0.95, 0.95]) {
		const l = box(0.08, 0.45, 0.6, mat(0x3a3a40));
		l.position.set(x, 0.22, 0);
		bench.add(l);
	}
	bench.position.copy(BENCH);
	shade(bench);
	g.add(bench);
	shade(facade);
	const update = (t: number, splashAt: number) => {
		const k = (t - splashAt) / 1.4;
		(ripple.material as THREE.MeshBasicMaterial).opacity = k > 0 && k < 1 ? 0.7 * (1 - k) : 0;
		ripple.scale.setScalar(1 + k * 9);
		ripple.position.set(POND.x + 0.2, POND.water + 0.01, POND.z + 1.8);
	};
	return { g, gate, skyM, update };
}

/** awake cat (faces +x), yellow bell collar */
export function buildOren() {
	const g = new THREE.Group();
	const fur = mat(0xf29a3a, { roughness: 0.8 });
	const body = rbox(0.55, 0.3, 0.32, 0.09, fur);
	body.position.set(0, 0.32, 0);
	g.add(body);
	for (const [x, z] of [[-0.18, -0.1], [-0.18, 0.1], [0.18, -0.1], [0.18, 0.1]]) {
		const l = rbox(0.09, 0.22, 0.09, 0.03, fur);
		l.position.set(x, 0.11, z);
		g.add(l);
	}
	const head = new THREE.Group();
	head.position.set(0.34, 0.5, 0);
	head.add(rbox(0.3, 0.26, 0.3, 0.08, fur));
	for (const z of [-0.09, 0.09]) {
		const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), fur);
		ear.position.set(0, 0.17, z);
		head.add(ear);
		const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(0x111111));
		eye.position.set(0.15, 0.03, z * 0.8);
		head.add(eye);
		const hl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), mat(0xffffff, { emissive: 0xffffff }));
		hl.position.set(0.18, 0.045, z * 0.8 + 0.01);
		head.add(hl);
	}
	const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat(0xff7aa0));
	nose.position.set(0.155, -0.03, 0);
	head.add(nose);
	g.add(head);
	const bell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(0xf2c81e, { metalness: 0.6, roughness: 0.3 }));
	bell.position.set(0.25, 0.36, 0);
	g.add(bell);
	const tail = new THREE.Group();
	tail.position.set(-0.27, 0.42, 0);
	const tm = rbox(0.06, 0.4, 0.06, 0.02, fur);
	tm.position.y = 0.18;
	tail.add(tm);
	tail.rotation.z = 0.5;
	g.add(tail);
	shade(g);
	decor(g);
	const pose = (t: number, walk: number) => {
		tail.rotation.z = 0.5 + Math.sin(t * 3) * 0.25;
		g.children.forEach((c, i) => {
			if (i >= 1 && i <= 4) c.rotation.z = Math.sin(t * 12 + i * 1.6) * 0.5 * walk;
		});
		body.position.y = 0.32 + Math.abs(Math.sin(t * 12)) * 0.03 * walk;
	};
	return { g, head, pose };
}

export function buildFridge() {
	const g = new THREE.Group();
	const m = mat(0xe8eef2, { roughness: 0.35, metalness: 0.1 });
	const b = rbox(1.2, 2.4, 1.0, 0.06, m);
	b.position.y = 1.2;
	g.add(b);
	const line = box(1.15, 0.03, 0.02, mat(0x9aa4ac));
	line.position.set(0, 1.55, 0.51);
	g.add(line);
	for (const y of [1.9, 1.1]) {
		const h = box(0.05, 0.35, 0.05, mat(0x9aa4ac));
		h.position.set(-0.45, y, 0.54);
		g.add(h);
	}
	shade(g);
	return g;
}

export function buildFish() {
	const g = new THREE.Group();
	const m = mat(0xa08a5a, { roughness: 0.7 });
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), m);
	b.scale.set(1.6, 0.6, 0.25);
	g.add(b);
	const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 3), m);
	t.rotation.z = Math.PI / 2;
	t.position.x = -0.24;
	g.add(t);
	const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), mat(0x111111));
	e.position.set(0.13, 0.02, 0.03);
	g.add(e);
	decor(g);
	return g;
}

export function buildPlate() {
	const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.05, 20), mat(0xffffff));
	return p;
}

export function catEars() {
	const g = new THREE.Group();
	for (const s of [-1, 1]) {
		const e = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), mat(0xf29a3a));
		e.position.set(s * 0.3, 0, 0);
		e.rotation.z = -s * 0.25;
		g.add(e);
		const inn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 4), mat(0xffb3c6));
		inn.position.set(s * 0.3, -0.03, 0.06);
		inn.rotation.z = -s * 0.25;
		g.add(inn);
	}
	decor(g);
	return g;
}

export function bell() {
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat(0xf2c81e, { metalness: 0.6, roughness: 0.3 }));
	decor(b);
	return b;
}

export { textTex };
