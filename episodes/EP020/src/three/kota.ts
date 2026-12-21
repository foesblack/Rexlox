/**
 * EP017 "Di Kota Ini, Kamu WAJIB Melambai" — sets, props and Si Pelambai.
 * Everything is built in code (no downloaded models, no AI images).
 *
 *  - KOTA   : round village square at the origin (paved, floor y = 0), houses in a
 *             ring on the west half, open to the east where the big HILL rises
 *             (apex at HILL_TOP). Nenek's bench sits in front of her house and faces
 *             WEST (her back to the hill). Fog cards drift around the hill top.
 *  - PUNCAK : the foggy hill top, built far away at PUNCAK (z = 300), floor y = 0:
 *             a stone oven, a bread table, a big rock (Si Pelambai sits on it).
 *  - Si Pelambai: a white R6 giant with white gloves, two oval eyes and NO mouth.
 */
import * as THREE from 'three';
import { type Actor, buildR6 } from './r6';
import { house, tree } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

/** soft white radial texture (fog, puffs) */
const whiteGlow = () =>
	canvasTex(128, 128, (g, w) => {
		const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
		gr.addColorStop(0, 'rgba(255,255,255,0.95)');
		gr.addColorStop(0.45, 'rgba(250,252,255,0.5)');
		gr.addColorStop(1, 'rgba(245,248,255,0)');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, w);
	});

export const PUNCAK = new THREE.Vector3(0, 0, 300);
export const HILL = { x: 78, z: 0, r: 34, sy: 0.56 };
export const HILL_TOP = new THREE.Vector3(HILL.x, HILL.r * HILL.sy, HILL.z);
/** ground height of the hill mound (0 outside it) */
export const hillY = (x: number, z: number) => {
	const d2 = (x - HILL.x) ** 2 + (z - HILL.z) ** 2;
	return d2 >= HILL.r * HILL.r ? 0 : Math.sqrt(HILL.r * HILL.r - d2) * HILL.sy;
};
/** Nenek's bench (faces -x, back to the square and the hill) */
export const BENCH = new THREE.Vector3(-11, 0, 0);
export const BENCH_SEAT = 0.61;
export const CLOCK = new THREE.Vector3(-4.5, 0, -10.6);

const sky = () =>
	canvasTex(64, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#5f9fe2');
		gr.addColorStop(0.5, '#a8cff2');
		gr.addColorStop(1, '#f6e8d2');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});

/** clock face texture: 7 o'clock */
const clockTex = () =>
	canvasTex(256, 256, (g, w) => {
		const c = w / 2;
		g.fillStyle = '#fffaf0';
		g.beginPath();
		g.arc(c, c, c - 4, 0, Math.PI * 2);
		g.fill();
		g.lineWidth = 12;
		g.strokeStyle = '#1f3a5f';
		g.stroke();
		g.fillStyle = '#1f3a5f';
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			g.beginPath();
			g.arc(c + Math.sin(a) * (c - 30), c - Math.cos(a) * (c - 30), i % 3 === 0 ? 9 : 5, 0, Math.PI * 2);
			g.fill();
		}
		g.lineCap = 'round';
		// hour hand at 7, minute hand at 12
		const hand = (a: number, len: number, wdt: number) => {
			g.lineWidth = wdt;
			g.beginPath();
			g.moveTo(c, c);
			g.lineTo(c + Math.sin(a) * len, c - Math.cos(a) * len);
			g.stroke();
		};
		hand((7 / 12) * Math.PI * 2, c * 0.5, 16);
		hand(0, c * 0.75, 10);
		g.beginPath();
		g.arc(c, c, 12, 0, Math.PI * 2);
		g.fill();
	});

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));

function bench() {
	const g = new THREE.Group();
	const bm = mat(0x9a6236, { roughness: 0.8 });
	const seat = rbox(2.0, 0.12, 0.62, 0.03, bm);
	seat.position.y = 0.55;
	g.add(seat);
	const back = rbox(2.0, 0.46, 0.1, 0.03, bm);
	back.position.set(0, 0.98, -0.36);
	g.add(back);
	for (const x of [-0.85, 0.85]) {
		const l = box(0.1, 0.5, 0.5, mat(0x3a3a44));
		l.position.set(x, 0.25, 0);
		g.add(l);
		const p = box(0.08, 0.5, 0.08, mat(0x3a3a44));
		p.position.set(x, 0.8, -0.36);
		g.add(p);
	}
	shade(g);
	return g;
}

/** fog cards: soft white sprites (decor, never solid) */
function fogCards(n: number, seed: number, place: (rng: () => number, s: THREE.Sprite) => void, opacity = 0.55) {
	const rng = makeRng(seed);
	const tex = whiteGlow();
	const out: THREE.Sprite[] = [];
	for (let i = 0; i < n; i++) {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: opacity * (0.6 + rng() * 0.4), depthWrite: false, fog: false }));
		place(rng, s);
		s.userData.p0 = s.position.clone();
		s.userData.ph = rng() * 6.28;
		s.userData.v = 0.15 + rng() * 0.25;
		out.push(s);
	}
	return out;
}

export function buildKota(scene: THREE.Scene) {
	const g = new THREE.Group();
	scene.add(g);
	const rng = makeRng(1717);
	const skyM = new THREE.MeshBasicMaterial({ map: sky(), side: THREE.BackSide, fog: false, depthWrite: false });
	const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), skyM);
	g.add(skyDome);
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), mat(0x86b955, { roughness: 0.95 }));
	grass.rotation.x = -Math.PI / 2;
	grass.position.y = -0.02;
	grass.receiveShadow = true;
	g.add(grass);
	// paved square (floor, top at y 0.01)
	const pave = canvasTex(512, 512, (c, w, h) => {
		c.fillStyle = '#d9cdb6';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#c2b497';
		c.lineWidth = 4;
		for (let i = 0; i <= 16; i++) {
			c.beginPath();
			c.moveTo((i * w) / 16, 0);
			c.lineTo((i * w) / 16, h);
			c.stroke();
			c.beginPath();
			c.moveTo(0, (i * h) / 16);
			c.lineTo(w, (i * h) / 16);
			c.stroke();
		}
	});
	const square = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.02, 48), mat(0xffffff, { map: pave, roughness: 0.9 }));
	square.position.y = 0;
	square.receiveShadow = true;
	g.add(square);
	// path from the square to the hill (flat strip, decor floor)
	const path = new THREE.Mesh(new THREE.PlaneGeometry(34, 3), mat(0xc8a878, { roughness: 0.95 }));
	path.rotation.x = -Math.PI / 2;
	path.position.set(30, -0.005, 0);
	path.receiveShadow = true;
	path.userData.decor = true;
	g.add(path);
	// the hill (big mound, excluded from the set checks by size)
	const hill = new THREE.Mesh(new THREE.SphereGeometry(HILL.r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6fa64a, { roughness: 0.95 }));
	hill.scale.y = HILL.sy;
	hill.position.set(HILL.x, 0, HILL.z);
	hill.receiveShadow = true;
	g.add(hill);
	// far hills behind it (silhouettes)
	for (const [x, z, r, s, c] of [
		[120, -60, 40, 0.45, 0x5f9446],
		[130, 50, 46, 0.4, 0x679c4b],
		[-130, -40, 50, 0.35, 0x6e9f52],
	] as const) {
		const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { roughness: 1 }));
		m.scale.y = s;
		m.position.set(x, 0, z);
		g.add(m);
	}
	// little trees on the hill slope (decor: never near anyone)
	for (let i = 0; i < 16; i++) {
		const a = rng() * Math.PI * 2;
		const d = 14 + rng() * 16;
		const x = HILL.x + Math.cos(a) * d;
		const z = HILL.z + Math.sin(a) * d;
		if (x < HILL.x - 10 && Math.abs(z) < 6) continue; // keep the path clear
		const t = tree(rng);
		t.g.position.set(x, hillY(x, z) - 0.2, z);
		t.g.scale.setScalar(1.2 + rng() * 0.6);
		t.g.traverse((o) => (o.userData.decor = true));
		g.add(t.g);
	}

	// houses on the west half, facing the square
	const wins: THREE.Mesh[] = [];
	const addHouse = (x: number, z: number, wall: number, roof: number, floors = 1, w = 6, d = 6) => {
		const h = house(w, d, floors * 2.6 + 0.6, wall, roof, 0x8a5a3a, floors);
		h.g.position.set(x, 0, z);
		h.g.rotation.y = Math.atan2(-x, -z);
		g.add(h.g);
		wins.push(...h.wins);
		return h.g;
	};
	const NENEK_HOUSE = addHouse(-20.5, 0, 0xd8ecd0, 0x4f7f9a, 1, 6.5);
	addHouse(-17, -12.5, 0xf4e3c1, 0xc0503a, 1, 6.5); // Rexlox
	addHouse(-17, 12.5, 0xf2d0c4, 0x8a4a6a, 2, 6.2);
	addHouse(-5, -18, 0xe8e0f4, 0x3a6a8a, 2, 6.2);
	addHouse(-5, 18, 0xf8f0d8, 0xa0603a, 1, 6);
	addHouse(8, -18.5, 0xe0f0f4, 0xb04a3a, 1, 6);
	addHouse(8, 18.5, 0xf4e8d0, 0x6a8a3a, 2, 6);
	addHouse(-30, -8, 0xdce8f8, 0xc06a3a, 2, 6);
	addHouse(-30, 9, 0xf8e0e0, 0x5a6aa0, 1, 6);
	addHouse(-2, -30, 0xf0f0e0, 0xa04a4a, 1, 6);
	addHouse(-2, 30, 0xe8f0d8, 0x4a7aa0, 1, 6);
	// trees around the ring (outside the square)
	for (const [x, z] of [
		[-12, -18],
		[2, -22],
		[14, -15],
		[-12, 18],
		[2, 23],
		[14, 15],
		[-25, -16],
		[-25, 17],
		[18, -24],
		[18, 25],
		[-38, 0],
	] as const) {
		const t = tree(rng);
		t.g.position.set(x, 0, z);
		t.g.scale.setScalar(0.95 + rng() * 0.3);
		g.add(t.g);
	}
	// flower boxes along the square edge (decor, low)
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + (i / 9) * Math.PI;
		if (Math.abs(Math.sin(a)) < 0.25) continue;
		const fb = rbox(1.1, 0.35, 0.5, 0.06, mat(0xb06a3a));
		const x = -Math.cos(a) * 15.2 + 2;
		const z = Math.sin(a) * 15.2;
		fb.position.set(x, 0.18, z);
		fb.rotation.y = -a;
		const fl = rbox(0.95, 0.18, 0.36, 0.08, mat([0xe8443a, 0xffd23a, 0xff7fbf][i % 3], { roughness: 0.8 }));
		fl.position.y = 0.25;
		fb.add(fl);
		shade(fb);
		g.add(fb);
	}

	// Nenek's bench (faces -x)
	const bn = bench();
	bn.position.copy(BENCH);
	bn.rotation.y = -Math.PI / 2;
	g.add(bn);

	// clock on a pole (north edge of the square)
	const clock = new THREE.Group();
	const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.6, 12), mat(0x2b4a6e, { metalness: 0.3, roughness: 0.5 }));
	pole.position.y = 1.8;
	clock.add(pole);
	const caseM = mat(0x2b4a6e, { metalness: 0.3, roughness: 0.5 });
	const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.24, 32), caseM);
	cs.rotation.x = Math.PI / 2;
	cs.position.y = 4.1;
	clock.add(cs);
	const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6, emissive: 0x222222 }));
	face.position.set(0, 4.1, 0.125);
	clock.add(face);
	const face2 = face.clone();
	face2.position.z = -0.125;
	face2.rotation.y = Math.PI;
	clock.add(face2);
	clock.position.copy(CLOCK);
	clock.rotation.y = Math.atan2(-CLOCK.x + 6, -CLOCK.z);
	shade(clock);
	g.add(clock);

	// fog around the hill top
	const fog = fogCards(26, 77, (r, s) => {
		// behind and beside the giant only (the long lens from the square looks east)
		const a = (r() - 0.5) * Math.PI * 1.1;
		const d = 12 + r() * 12;
		const x = HILL.x + Math.cos(a) * d;
		const z = HILL.z + Math.sin(a) * d * 1.3;
		s.position.set(x, hillY(x, z) + 1.0 + r() * 5, z);
		s.scale.setScalar(9 + r() * 9);
	}, 0.32);
	for (const s of fog) g.add(s);
	// clouds
	const clouds: THREE.Group[] = [];
	const cm = mat(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.25 });
	for (let i = 0; i < 12; i++) {
		const c = new THREE.Group();
		for (let k = 0; k < 4; k++) {
			const b = rbox(4 + rng() * 4, 1.4 + rng(), 3 + rng() * 2, 0.6, cm);
			b.position.set(k * 2.6 - 4, rng() * 0.8, rng() * 1.5);
			c.add(b);
		}
		c.position.set(-150 + rng() * 300, 34 + rng() * 14, -110 + rng() * 220);
		c.userData = { decor: true, x0: c.position.x, v: 0.6 + rng() * 0.6 };
		c.traverse((o) => (o.userData.decor = true));
		g.add(c);
		clouds.push(c);
	}
	const update = (t: number) => {
		for (const c of clouds) c.position.x = ((c.userData.x0 + t * c.userData.v + 150) % 300) - 150;
		for (const s of fog) {
			const p0 = s.userData.p0 as THREE.Vector3;
			s.position.set(p0.x + Math.sin(t * s.userData.v + s.userData.ph) * 2.2, p0.y + Math.sin(t * 0.4 + s.userData.ph) * 0.5, p0.z + Math.cos(t * s.userData.v + s.userData.ph) * 2.2);
		}
	};
	return { g, update, wins, NENEK_HOUSE, clock, face, skyDome };
}

export function buildPuncak(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(PUNCAK);
	scene.add(g);
	const rng = makeRng(300);
	const ground = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 0.02, 48), mat(0x79ad52, { roughness: 0.95 }));
	ground.receiveShadow = true;
	g.add(ground);
	// big rock (Si Pelambai sits on it), north side
	const rock = rbox(3.0, 1.2, 2.4, 0.35, mat(0x9a9a92, { roughness: 0.95 }));
	rock.position.set(0, 0.6, -6.2);
	shade(rock);
	g.add(rock);
	// stone oven, west of the table
	const oven = new THREE.Group();
	const sm = mat(0xb07a56, { roughness: 0.9 });
	const base = rbox(1.8, 1.0, 1.6, 0.1, sm);
	base.position.y = 0.5;
	oven.add(base);
	const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm);
	dome.position.y = 1.0;
	oven.add(dome);
	const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.8, 10), mat(0x7a5a46));
	chim.position.set(0.3, 1.9, -0.3);
	oven.add(chim);
	const mouthM = new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff7a1a, emissiveIntensity: 1.6 });
	const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20, 0, Math.PI), mouthM);
	mouth.position.set(0, 1.02, 0.81);
	oven.add(mouth);
	oven.position.set(-5.2, 0, -2.2);
	oven.rotation.y = 0.7;
	shade(oven);
	g.add(oven);
	const ovenLight = new THREE.PointLight(0xff8a3a, 3, 6, 1.5);
	ovenLight.position.set(-4.2, 0.9, -1.1);
	g.add(ovenLight);
	// bread table
	const table = buildTable(3.4, 1.0);
	table.position.set(0, 0, -2.4);
	g.add(table);
	// smoke from the chimney + fog ring (sprites, decor)
	const fog = fogCards(34, 31, (r, s) => {
		const a = r() * Math.PI * 2;
		const d = 13 + r() * 9;
		s.position.set(Math.cos(a) * d, 0.8 + r() * 4, Math.sin(a) * d);
		s.scale.setScalar(7 + r() * 8);
	}, 0.7);
	for (const s of fog) g.add(s);
	// low drifting fog close to the ground (in front of the camera in wide shots)
	const low = fogCards(10, 41, (r, s) => {
		const side = r() < 0.5 ? -1 : 1; // west and east edges only (never over the people)
		s.position.set(side * (10 + r() * 5), 0.3 + r() * 0.5, -8 + r() * 16);
		s.scale.setScalar(4 + r() * 3);
	}, 0.18);
	for (const s of low) g.add(s);
	for (let i = 0; i < 5; i++) {
		const t = tree(rng);
		const a = 0.4 + i * 1.3;
		t.g.position.set(Math.cos(a) * 15, 0, Math.sin(a) * 15);
		t.g.scale.setScalar(1.1);
		g.add(t.g);
	}
	const update = (t: number, thick: number) => {
		for (const s of [...fog, ...low]) {
			const p0 = s.userData.p0 as THREE.Vector3;
			s.position.set(p0.x + Math.sin(t * s.userData.v + s.userData.ph) * 1.6, p0.y, p0.z + Math.cos(t * s.userData.v * 0.8 + s.userData.ph) * 1.2);
		}
		for (const s of fog) (s.material as THREE.SpriteMaterial).opacity = 0.3 + 0.35 * thick;
		mouthM.emissiveIntensity = 1.4 + Math.sin(t * 9) * 0.25;
		ovenLight.intensity = 3 + Math.sin(t * 7) * 0.5;
	};
	return { g, update, table, rock };
}

/** long table with bread loaves (top at y 0.9) */
export function buildTable(len: number, dep: number) {
	const g = new THREE.Group();
	const wm = mat(0xa8703e, { roughness: 0.75 });
	const top = rbox(len, 0.1, dep, 0.03, wm);
	top.position.y = 0.88;
	g.add(top);
	const cloth = rbox(len * 0.92, 0.02, dep * 0.6, 0.01, mat(0xf4f4f4));
	cloth.position.y = 0.94;
	g.add(cloth);
	for (const sx of [-1, 1])
		for (const sz of [-1, 1]) {
			const l = box(0.1, 0.84, 0.1, mat(0x6a4426));
			l.position.set(sx * (len / 2 - 0.15), 0.42, sz * (dep / 2 - 0.12));
			g.add(l);
		}
	const n = Math.max(2, Math.round(len / 0.9));
	for (let i = 0; i < n; i++) {
		const b = buildBread();
		b.position.set(-len / 2 + 0.45 + (i * (len - 0.9)) / Math.max(1, n - 1), 0.95, (i % 2 ? 0.12 : -0.1) * dep);
		b.rotation.y = i * 0.7;
		g.add(b);
	}
	shade(g);
	return g;
}

export function buildBread(s = 1) {
	const g = new THREE.Group();
	const loaf = rbox(0.42 * s, 0.2 * s, 0.24 * s, 0.09 * s, mat(0xd08a3a, { roughness: 0.6 }));
	loaf.position.y = 0.1 * s;
	g.add(loaf);
	const top = rbox(0.38 * s, 0.05 * s, 0.2 * s, 0.025 * s, mat(0xe8b060, { roughness: 0.5 }));
	top.position.y = 0.2 * s;
	g.add(top);
	return g;
}

/** a wooden board with three loaves (held by Si Pelambai) */
export function buildBreadTray() {
	const g = new THREE.Group();
	const board = rbox(1.3, 0.08, 0.7, 0.03, mat(0x9a6236));
	g.add(board);
	for (let i = 0; i < 3; i++) {
		const b = buildBread(1.1);
		b.position.set(-0.4 + i * 0.4, 0.04, (i % 2 ? 0.08 : -0.08));
		g.add(b);
	}
	shade(g);
	return g;
}

/** a white glove lying on the ground */
export function buildGlove(s = 1) {
	const g = new THREE.Group();
	const wm = mat(0xfbfbfd, { roughness: 0.55 });
	const palm = rbox(0.3 * s, 0.09 * s, 0.34 * s, 0.04 * s, wm);
	palm.position.y = 0.045 * s;
	g.add(palm);
	for (let i = 0; i < 4; i++) {
		const f = rbox(0.06 * s, 0.07 * s, 0.2 * s, 0.03 * s, wm);
		f.position.set((-0.11 + i * 0.073) * s, 0.035 * s, 0.25 * s);
		f.rotation.y = (i - 1.5) * 0.08;
		g.add(f);
	}
	const th = rbox(0.07 * s, 0.07 * s, 0.17 * s, 0.03 * s, wm);
	th.position.set(-0.2 * s, 0.035 * s, 0.06 * s);
	th.rotation.y = 0.8;
	g.add(th);
	const cuff = rbox(0.34 * s, 0.11 * s, 0.1 * s, 0.04 * s, mat(0xdfe3ea, { roughness: 0.6 }));
	cuff.position.set(0, 0.055 * s, -0.2 * s);
	g.add(cuff);
	shade(g);
	return g;
}

export function buildMailbag() {
	const g = new THREE.Group();
	const bag = rbox(0.6, 0.42, 0.24, 0.08, mat(0xf08a24, { roughness: 0.7 }));
	bag.position.y = 0.21;
	g.add(bag);
	const flap = rbox(0.62, 0.18, 0.26, 0.06, mat(0xc86a14));
	flap.position.y = 0.36;
	g.add(flap);
	for (let i = 0; i < 3; i++) {
		const l = box(0.34, 0.01, 0.22, mat(0xffffff));
		l.position.set(0.5 + i * 0.12, 0.006 + i * 0.011, 0.1 - i * 0.12);
		l.rotation.y = 0.3 + i * 0.4;
		g.add(l);
	}
	shade(g);
	return g;
}

export function buildBall() {
	const t = canvasTex(128, 64, (c, w, h) => {
		c.fillStyle = '#ffffff';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#e8443a';
		for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, 0, w / 8, h);
	});
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), mat(0xffffff, { map: t, roughness: 0.5 }));
	b.position.y = 0.2;
	b.castShadow = true;
	const g = new THREE.Group();
	g.add(b);
	return g;
}

export function buildBook() {
	const g = new THREE.Group();
	const c = rbox(0.4, 0.07, 0.3, 0.02, mat(0x3b6fd8));
	c.position.y = 0.035;
	g.add(c);
	const p = box(0.37, 0.05, 0.27, mat(0xfaf4e4));
	p.position.set(0.01, 0.035, 0);
	g.add(p);
	const gl = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), mat(0x2a2a30));
	gl.rotation.x = Math.PI / 2;
	gl.position.set(0.32, 0.012, 0.18);
	g.add(gl);
	const gl2 = gl.clone();
	gl2.position.x = 0.48;
	g.add(gl2);
	shade(g);
	return g;
}

export function buildCup() {
	const g = new THREE.Group();
	const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.18, 14), mat(0xffffff, { roughness: 0.4 }));
	c.position.y = 0.09;
	g.add(c);
	const tea = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), mat(0x8a4a1a));
	tea.rotation.x = -Math.PI / 2;
	tea.position.y = 0.17;
	g.add(tea);
	return g;
}

/** soft white puff (sprites) for a disappearance; update(k) 0..1 */
export function buildPuff() {
	const g = new THREE.Group();
	const tex = whiteGlow();
	const parts: THREE.Sprite[] = [];
	const rng = makeRng(5);
	for (let i = 0; i < 14; i++) {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
		s.userData.dir = new THREE.Vector3(rng() - 0.5, rng() * 0.9 + 0.2, rng() - 0.5).normalize();
		s.userData.sp = 0.8 + rng() * 1.4;
		g.add(s);
		parts.push(s);
	}
	const update = (k: number) => {
		g.visible = k > 0 && k < 1;
		for (const s of parts) {
			const r = (s.userData.sp as number) * (0.3 + k * 1.6);
			s.position.copy(s.userData.dir as THREE.Vector3).multiplyScalar(r).add(new THREE.Vector3(0, 1.4, 0));
			s.scale.setScalar(0.7 + k * 1.6);
			(s.material as THREE.SpriteMaterial).opacity = Math.sin(Math.PI * Math.min(1, k * 1.2)) * 0.9;
		}
	};
	update(0);
	return { g, update };
}

/** vertical beam of soft light (the "ajak ke atas" lift); decor */
export function buildBeam() {
	const m = new THREE.MeshBasicMaterial({ color: 0xfffbe8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
	const b = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 30, 24, 1, true), m);
	b.position.y = 15;
	b.userData.decor = true;
	const g = new THREE.Group();
	g.add(b);
	return { g, m };
}

export type Pelambai = Actor & {
	eyes: (smile: number, sad: number, look: number, blink: number) => void;
	gloves: THREE.Object3D[];
};

/** Si Pelambai: white R6 giant, white gloves, two oval eyes, no mouth. */
export function buildPelambai(): Pelambai {
	const W = 0xf4f5f8;
	const a = buildR6({ skin: W, top: W, sleeve: 1, pants: W, shoes: 0xe9ebf0, hair: 'bald', hairColor: W, faceStyle: 'classic', head: 'cyl' });
	// a faint cool glow so it reads soft and a little eerie
	a.root.traverse((o) => {
		const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
		if (m && 'emissive' in m && !Array.isArray(m)) {
			m.emissive = new THREE.Color(0x2a3038);
			m.emissiveIntensity = 0.5;
		}
	});
	(Array.isArray((a.torso as THREE.Mesh).material) ? ((a.torso as THREE.Mesh).material as THREE.MeshStandardMaterial[]) : []).forEach((m) => {
		m.emissive = new THREE.Color(0x2a3038);
		m.emissiveIntensity = 0.5;
	});
	a.head.children.forEach((c) => c.userData.face && (c.visible = false));
	const ink = new THREE.MeshBasicMaterial({ color: 0x14161e });
	const ovals: THREE.Mesh[] = [];
	const arcs: THREE.Mesh[] = [];
	const eyeGroup: THREE.Group[] = [];
	for (const s of [-1, 1]) {
		const eg = new THREE.Group();
		eg.position.set(s * 0.17, 0.52, Math.sqrt(0.25 - 0.17 * 0.17) + 0.012);
		eg.rotation.y = s * Math.asin(0.17 / 0.5);
		a.head.add(eg);
		eyeGroup.push(eg);
		const o = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), ink);
		o.scale.set(1, 1.55, 1);
		eg.add(o);
		ovals.push(o);
		const arc = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 20, Math.PI), ink);
		arc.scale.set(1, 0.001, 1);
		eg.add(arc);
		arcs.push(arc);
	}
	// gloves: rounder and brighter than the arms, with a grey cuff
	const gm = mat(0xffffff, { roughness: 0.4, emissive: 0x30343c, emissiveIntensity: 0.4 });
	const cm = mat(0xd5d9e2, { roughness: 0.6 });
	const gloves: THREE.Object3D[] = [];
	for (const arm of a.arms) {
		const gl = new THREE.Group();
		const hand = rbox(0.56, 0.4, 0.62, 0.17, gm);
		gl.add(hand);
		const cuff = rbox(0.6, 0.12, 0.66, 0.05, cm);
		cuff.position.y = 0.24;
		gl.add(cuff);
		const thumb = rbox(0.14, 0.24, 0.16, 0.06, gm);
		thumb.position.set(0, -0.05, 0.36);
		gl.add(thumb);
		gl.position.set(0, -0.86, 0);
		shade(gl);
		arm.add(gl);
		gloves.push(gl);
	}
	const eyes = (smile: number, sad: number, look: number, blink: number) => {
		for (let i = 0; i < 2; i++) {
			const s = i === 0 ? -1 : 1;
			ovals[i].scale.set(1, 1.55 * (1 - smile) * (1 - blink * 0.9) + 0.001, 1);
			arcs[i].scale.set(1.15, smile * 1.2 + 0.001, 1);
			eyeGroup[i].rotation.set(0, s * Math.asin(0.17 / 0.5), s * -sad * 0.35);
			eyeGroup[i].position.x = s * 0.17 + look * 0.04;
			eyeGroup[i].position.y = 0.52 - sad * 0.02;
		}
	};
	eyes(0, 0, 0, 0);
	return { ...a, eyes, gloves };
}
