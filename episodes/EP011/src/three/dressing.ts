/**
 * Small set dressing (owner request after EP010 test: "aset kecil di sekitarnya
 * yang membuatnya lebih hidup"). Everything is built in code (no downloaded
 * models). Moving bits (leaves, birds, clock hands, ceiling fan) give every
 * scene something alive.
 */
import * as THREE from 'three';
import { HILL_X, roadY } from './sets';
import { box, makeRng, mat, rbox } from './util';

const cyl = (rt: number, rb: number, h: number, m: THREE.Material, seg = 14) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
/** curb-strip spots where the classic avatars hang out in pairs (kept free of props) */
export const CLASSIC_SPOTS: [number, number][] = [
	[-36, 6.4], [-12, 6.4], [-2.2, -6.4], [15, 6.4], [33, 6.4],
];
const gy = (x: number) => roadY(x) + (x > HILL_X ? -0.05 : 0.18);

function lampPost(lit: THREE.MeshStandardMaterial) {
	const g = new THREE.Group();
	const pm = mat(0x3a3f4a, { roughness: 0.5, metalness: 0.3 });
	const pole = cyl(0.07, 0.1, 4.2, pm);
	pole.position.y = 2.1;
	g.add(pole);
	const base = cyl(0.18, 0.2, 0.3, pm);
	base.position.y = 0.15;
	g.add(base);
	const arm = box(0.08, 0.08, 0.9, pm);
	arm.position.set(0, 4.15, 0.4);
	g.add(arm);
	const head = rbox(0.36, 0.16, 0.5, 0.04, pm);
	head.position.set(0, 4.05, 0.8);
	g.add(head);
	const bulb = box(0.28, 0.04, 0.4, lit);
	bulb.position.set(0, 3.96, 0.8);
	g.add(bulb);
	return g;
}
function bin() {
	const g = new THREE.Group();
	const c = cyl(0.3, 0.26, 0.8, mat(0x2f8a4a, { roughness: 0.6 }));
	c.position.y = 0.4;
	g.add(c);
	const lid = cyl(0.33, 0.33, 0.08, mat(0x246b39));
	lid.position.y = 0.84;
	g.add(lid);
	return g;
}
function hydrant() {
	const g = new THREE.Group();
	const rm = mat(0xd8332f, { roughness: 0.45 });
	const b = cyl(0.14, 0.16, 0.6, rm);
	b.position.y = 0.3;
	g.add(b);
	const top = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), rm);
	top.position.y = 0.6;
	g.add(top);
	const side = cyl(0.06, 0.06, 0.42, mat(0xf2f2f2));
	side.rotation.z = Math.PI / 2;
	side.position.y = 0.4;
	g.add(side);
	return g;
}
function mailbox() {
	const g = new THREE.Group();
	const post = box(0.08, 1.0, 0.08, mat(0x6b4a2a));
	post.position.y = 0.5;
	g.add(post);
	const bx = rbox(0.3, 0.3, 0.5, 0.08, mat(0x2f6fd6, { roughness: 0.5 }));
	bx.position.y = 1.1;
	g.add(bx);
	const flag = box(0.03, 0.18, 0.06, mat(0xd8332f));
	flag.position.set(0.17, 1.2, -0.1);
	g.add(flag);
	return g;
}
function planter(rng: () => number, w = 1.2) {
	const g = new THREE.Group();
	const p = rbox(w, 0.4, 0.45, 0.05, mat(0x9a5a3a, { roughness: 0.8 }));
	p.position.y = 0.2;
	g.add(p);
	const cols = [0xf06bb4, 0xffd23a, 0xff6f4a, 0xb388eb, 0xffffff];
	for (let i = 0; i < Math.round(w * 4); i++) {
		const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat(0x4caf50));
		leaf.position.set(-w / 2 + 0.15 + i * 0.25, 0.48, (rng() - 0.5) * 0.15);
		g.add(leaf);
		const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(cols[Math.floor(rng() * cols.length)], { roughness: 0.5 }));
		fl.position.set(leaf.position.x + 0.04, 0.6, leaf.position.z + 0.04);
		g.add(fl);
	}
	return g;
}
function bush(rng: () => number) {
	const g = new THREE.Group();
	const m = mat(0x3f9a45, { roughness: 0.85 });
	for (let i = 0; i < 3; i++) {
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.42 + rng() * 0.15, 10, 8), m);
		b.position.set((i - 1) * 0.45, 0.35, (rng() - 0.5) * 0.2);
		b.scale.y = 0.8;
		g.add(b);
	}
	return g;
}
function cone() {
	const g = new THREE.Group();
	const c = cyl(0.04, 0.2, 0.55, mat(0xff7a1a, { roughness: 0.5 }));
	c.position.y = 0.3;
	g.add(c);
	const band = cyl(0.12, 0.14, 0.08, mat(0xffffff));
	band.position.y = 0.32;
	g.add(band);
	const b = box(0.46, 0.04, 0.46, mat(0x222222));
	b.position.y = 0.02;
	g.add(b);
	return g;
}
function hoop() {
	const g = new THREE.Group();
	const pm = mat(0x3a3f4a, { metalness: 0.3 });
	const pole = cyl(0.08, 0.08, 3.2, pm);
	pole.position.y = 1.6;
	g.add(pole);
	const board = box(1.4, 0.9, 0.06, mat(0xffffff));
	board.position.set(0, 3.3, 0.35);
	g.add(board);
	const sq = box(0.5, 0.4, 0.07, mat(0xd8332f));
	sq.position.set(0, 3.15, 0.35);
	g.add(sq);
	const inner = box(0.4, 0.3, 0.08, mat(0xffffff));
	inner.position.set(0, 3.15, 0.35);
	g.add(inner);
	const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 20), mat(0xff6a1a));
	ring.rotation.x = Math.PI / 2;
	ring.position.set(0, 2.95, 0.65);
	g.add(ring);
	return g;
}
export function car(color: number) {
	const g = new THREE.Group();
	const body = rbox(3.6, 0.8, 1.7, 0.18, mat(color, { roughness: 0.35, metalness: 0.2 }));
	body.position.y = 0.7;
	g.add(body);
	const cab = rbox(2.0, 0.65, 1.55, 0.15, mat(color, { roughness: 0.35, metalness: 0.2 }));
	cab.position.set(-0.2, 1.4, 0);
	g.add(cab);
	const glass = rbox(2.05, 0.45, 1.58, 0.1, mat(0x9fd3f0, { roughness: 0.1, metalness: 0.4 }));
	glass.position.set(-0.2, 1.45, 0);
	g.add(glass);
	for (const x of [-1.15, 1.15])
		for (const z of [-0.8, 0.8]) {
			const w = cyl(0.33, 0.33, 0.25, mat(0x1a1a1e), 16);
			w.rotation.x = Math.PI / 2;
			w.position.set(x, 0.33, z);
			g.add(w);
		}
	for (const z of [-0.55, 0.55]) {
		const hl = box(0.05, 0.16, 0.3, mat(0xfff3c0, { emissive: 0xfff3c0, emissiveIntensity: 0.5 }));
		hl.position.set(1.8, 0.8, z);
		g.add(hl);
	}
	return g;
}
function bikeRack() {
	const g = new THREE.Group();
	const m = mat(0x8a8f99, { metalness: 0.5 });
	for (let i = 0; i < 4; i++) {
		const u = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 16, Math.PI), m);
		u.position.set(i * 0.4 - 0.6, 0.0, 0);
		u.rotation.y = Math.PI / 2;
		g.add(u);
	}
	return g;
}

/** Town: lamps, bins, hydrants, mailboxes, planters, bushes, cones, hoop, parked cars, leaves, birds. */
export function dressTown(town: THREE.Group) {
	const rng = makeRng(4242);
	const lit = mat(0xfff1c4, { emissive: 0xffe2a0, emissiveIntensity: 0.6 });
	const add = (o: THREE.Object3D, x: number, z: number, ry = 0) => {
		o.position.set(x, gy(x), z);
		o.rotation.y = ry;
		shade(o);
		town.add(o);
		return o;
	};
	// keep-out zones: warung (south 17..27), school fence (north 28..58), sayur cart (-31..-29 north)
	const free = (x: number, z: number) =>
		!(z > 0 && x > 16 && x < 28) && !(z < 0 && x > 27 && x < 59) && !(z < 0 && x > -33 && x < -27) && !(Math.abs(x - 34) < 2.5 && z < 0) && !(z < 0 && x > -27 && x < -13) && !CLASSIC_SPOTS.some(([sx, sz]) => Math.abs(x - sx) < 2.6 && sz * z > 0);
	const CURB = 5.55; // between the sidewalk (3.1..5.1) and the tree line
	const lamps: { x: number; z: number; m: THREE.MeshStandardMaterial; bulb: THREE.Vector3 }[] = [];
	for (let x = -58; x < 96; x += 13) {
		const z = (Math.round(x / 13) % 2 ? -1 : 1) * CURB;
		if (!free(x, z)) continue;
		const m = lit.clone(); // own bulb material: the lamps turn on one by one (EP011)
		add(lampPost(m), x, z, z > 0 ? Math.PI : 0);
		lamps.push({ x, z, m, bulb: new THREE.Vector3(x, gy(x) + 3.9, z - Math.sign(z) * 0.8) });
	}
	const small: (() => THREE.Object3D)[] = [bin, hydrant, mailbox, () => planter(rng), () => bush(rng), bin, () => planter(rng, 0.8)];
	for (let x = -56; x < 90; x += 3.4 + rng() * 2.6) {
		for (const s of [-1, 1]) {
			if (rng() < 0.45) continue;
			const z = s * (CURB + 0.1 + rng() * 0.25);
			if (!free(x, z)) continue;
			const o = small[Math.floor(rng() * small.length)]();
			add(o, x, z, s > 0 ? Math.PI : 0);
		}
	}
	// cones and a bike rack by the warung and the school gate
	add(cone(), 23.4, 5.5);
	add(cone(), 24.2, 5.6);
	add(bikeRack(), 36.5, -5.7);
	// basketball hoop and a parked car in the schoolyard / driveways (background)
	add(hoop(), 33.5, -10.5, 0);
	add(car(0xf2f2f2), 6.5, 9.2, Math.PI);
	add(car(0x2f6fd6), -40, 9.2, Math.PI);
	add(car(0xffd23a), 64, -9.0, 0);
	// leaves on the ground (flat: never in anybody's way)
	const leafG = new THREE.PlaneGeometry(0.22, 0.14);
	const leafM = [0xe8892a, 0xd8572a, 0xf2b630, 0xa8642a].map((c) => mat(c, { roughness: 0.9, side: THREE.DoubleSide }));
	const ground = leafM.map((m) => new THREE.InstancedMesh(leafG, m, 110));
	const dummy = new THREE.Object3D();
	for (let i = 0; i < 440; i++) {
		const x = -60 + rng() * 150;
		const z = (rng() - 0.5) * 12;
		dummy.rotation.set(-Math.PI / 2, 0, rng() * 6.28);
		dummy.position.set(x, roadY(x) + (Math.abs(z) > 3.1 && Math.abs(z) < 5.1 ? 0.185 : 0.025) + (x > HILL_X ? 0.02 : 0), z);
		dummy.updateMatrix();
		ground[i % 4].setMatrixAt(Math.floor(i / 4), dummy.matrix);
	}
	for (const gm of ground) {
		gm.receiveShadow = true;
		gm.userData.decor = true;
		town.add(gm);
	}
	// falling leaves near the trees and birds in the sky (always something moving)
	const fall: { m: THREE.Mesh; x: number; z: number; ph: number; v: number }[] = [];
	for (let i = 0; i < 70; i++) {
		const m = new THREE.Mesh(leafG, leafM[i % 4]);
		const x = -58 + rng() * 140;
		const z = (rng() < 0.5 ? -1 : 1) * (5.6 + rng() * 2.0);
		town.add(m);
		fall.push({ m, x, z, ph: rng() * 10, v: 0.35 + rng() * 0.3 });
	}
	const birds: { g: THREE.Group; w: THREE.Mesh[]; x0: number; y: number; z: number; v: number; ph: number }[] = [];
	const bm = mat(0x2a2a30);
	for (let i = 0; i < 9; i++) {
		const g = new THREE.Group();
		const w: THREE.Mesh[] = [];
		for (const s of [-1, 1]) {
			const wing = box(0.5, 0.03, 0.18, bm);
			wing.geometry.translate(s * 0.25, 0, 0);
			g.add(wing);
			w.push(wing);
		}
		g.add(box(0.14, 0.1, 0.32, bm));
		town.add(g);
		birds.push({ g, w, x0: -90 + rng() * 180, y: 14 + rng() * 7, z: -30 + rng() * 22, v: 2.2 + rng() * 1.2, ph: rng() * 6 });
	}
	for (const f of fall) f.m.userData.decor = true;
	for (const b of birds) b.g.traverse((o) => (o.userData.decor = true));
	const moving = new Set<THREE.Object3D>([...fall.map((f) => f.m), ...birds.map((b) => b.g)]);
	const update = (t: number) => {
		for (const f of fall) {
			const cyc = 9 / f.v;
			const k = (((t + f.ph * 3) % cyc) + cyc) % cyc / cyc; // 0..1 falling from 5.5 m to the ground
			const y = gy(f.x) + 5.5 * (1 - k);
			f.m.position.set(f.x + Math.sin(t * 1.3 + f.ph) * 0.6 + k * 1.2, y, f.z + Math.cos(t * 0.9 + f.ph) * 0.3);
			f.m.rotation.set(t * 2.1 + f.ph, t * 1.7, t * 1.1);
			f.m.visible = k < 0.97;
		}
		for (const b of birds) {
			b.g.position.set(((b.x0 + t * b.v + 90) % 180) - 90, b.y + Math.sin(t * 0.7 + b.ph) * 0.6, b.z);
			b.g.rotation.y = Math.PI / 2;
			const fl = Math.sin(t * 9 + b.ph) * 0.6;
			b.w[0].rotation.z = fl;
			b.w[1].rotation.z = -fl;
		}
	};
	return { update, moving, lamps, leaves: [...ground, ...fall.map((f) => f.m)] };
}

function clock(r = 0.42) {
	const g = new THREE.Group();
	const face = cyl(r, r, 0.06, mat(0xffffff), 28);
	face.rotation.x = Math.PI / 2;
	g.add(face);
	const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 28), mat(0x2a2a30));
	g.add(rim);
	const hm = mat(0x1a1a1e);
	const hour = box(0.04, r * 0.55, 0.02, hm);
	hour.geometry.translate(0, r * 0.27, 0);
	hour.position.z = 0.05;
	const min = box(0.03, r * 0.85, 0.02, hm);
	min.geometry.translate(0, r * 0.42, 0);
	min.position.z = 0.06;
	const sec = box(0.012, r * 0.9, 0.015, mat(0xd8332f));
	sec.geometry.translate(0, r * 0.4, 0);
	sec.position.z = 0.07;
	g.add(hour, min, sec);
	return { g, update: (t: number) => ((sec.rotation.z = -t * 1.2), (min.rotation.z = -1.3 - t * 0.05), (hour.rotation.z = -2.1 - t * 0.004)) };
}
function poster(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = Math.round((256 * h) / w);
	const ctx = c.getContext('2d')!;
	draw(ctx, c.width, c.height);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
}
const shapesPoster = (bg: string, cols: string[]) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = bg;
	g.fillRect(0, 0, w, h);
	cols.forEach((c, i) => {
		g.fillStyle = c;
		g.beginPath();
		if (i % 3 === 0) g.arc(w * 0.3 + i * 18, h * 0.3 + i * 30, 34, 0, 7);
		else if (i % 3 === 1) g.rect(w * 0.55 - i * 6, h * 0.25 + i * 26, 70, 50);
		else {
			g.moveTo(w * 0.5, h * 0.55 + i * 10);
			g.lineTo(w * 0.8, h * 0.9);
			g.lineTo(w * 0.2, h * 0.9);
		}
		g.fill();
	});
	g.strokeStyle = '#ffffff';
	g.lineWidth = 10;
	g.strokeRect(5, 5, w - 10, h - 10);
};
function plantPot(big = 1) {
	const g = new THREE.Group();
	const pot = cyl(0.26 * big, 0.2 * big, 0.45 * big, mat(0xc0603a));
	pot.position.y = 0.225 * big;
	g.add(pot);
	const lm = mat(0x3f9a45, { roughness: 0.8 });
	for (let i = 0; i < 6; i++) {
		const lf = new THREE.Mesh(new THREE.SphereGeometry(0.2 * big, 8, 6), lm);
		const a = (i / 6) * Math.PI * 2;
		lf.position.set(Math.cos(a) * 0.14 * big, (0.6 + (i % 2) * 0.22) * big, Math.sin(a) * 0.14 * big);
		lf.scale.set(0.8, 1.4, 0.8);
		g.add(lf);
	}
	return g;
}
function bookshelf(w = 1.6, h = 2.0) {
	const g = new THREE.Group();
	const wm = mat(0x8a5a3a, { roughness: 0.8 });
	const back = box(w, h, 0.05, wm);
	back.position.set(0, h / 2, -0.18);
	g.add(back);
	for (const s of [-1, 1]) {
		const side = box(0.06, h, 0.4, wm);
		side.position.set((s * w) / 2, h / 2, 0);
		g.add(side);
	}
	const cols = [0xd8332f, 0x2f6fd6, 0xffd23a, 0x3ec46d, 0xb388eb, 0xff8a2a];
	const rows = Math.floor(h / 0.5);
	for (let r = 0; r <= rows; r++) {
		const sh = box(w, 0.05, 0.4, wm);
		sh.position.set(0, 0.03 + r * (h / rows), 0);
		g.add(sh);
		if (r === rows) break;
		let x = -w / 2 + 0.08;
		let k = r * 3;
		while (x < w / 2 - 0.12) {
			const bw = 0.07 + ((k * 7) % 5) * 0.012;
			const bh = 0.26 + ((k * 3) % 4) * 0.035;
			const b = box(bw, bh, 0.28, mat(cols[k % cols.length], { roughness: 0.7 }));
			b.position.set(x + bw / 2, 0.06 + r * (h / rows) + bh / 2, 0);
			g.add(b);
			x += bw + 0.01;
			k++;
		}
	}
	return g;
}

/** Classroom: wall clock, posters, bookshelf, plants, ceiling fan (spins). */
export function dressClass(g: THREE.Group) {
	const ck = clock(0.45);
	ck.g.position.set(4.6, 3.9, -5.82);
	g.add(ck.g);
	const p1 = poster(1.3, 1.7, shapesPoster('#2f6fd6', ['#ffd23a', '#ff6f91', '#3ec46d', '#ffffff', '#ff8a2a']));
	p1.position.set(-6.83, 2.7, -2.4);
	p1.rotation.y = Math.PI / 2;
	const p2 = poster(1.3, 1.7, shapesPoster('#3ec46d', ['#ffffff', '#2f6fd6', '#ffd23a', '#d8332f']));
	p2.position.set(-6.83, 2.7, 0.2);
	p2.rotation.y = Math.PI / 2;
	const p3 = poster(1.0, 1.3, shapesPoster('#ff8a2a', ['#ffffff', '#2f6fd6', '#3ec46d']));
	p3.position.set(-4.6, 2.9, -5.82);
	g.add(p1, p2, p3);
	const bs = bookshelf(1.8, 2.0);
	bs.position.set(-6.6, 0, 3.4);
	bs.rotation.y = Math.PI / 2;
	shade(bs);
	g.add(bs);
	for (const [x, z] of [[-6.4, -5.4], [6.3, -5.4]] as const) {
		const p = plantPot(1.2);
		p.position.set(x, 0, z);
		shade(p);
		g.add(p);
	}
	// ceiling fan (moving)
	const fan = new THREE.Group();
	const fm = mat(0xf2f2f2, { roughness: 0.5 });
	const rod = cyl(0.04, 0.04, 0.5, mat(0x8a8f99));
	rod.position.y = 4.75;
	fan.add(rod);
	const hub = cyl(0.18, 0.18, 0.14, fm);
	hub.position.y = 4.48;
	fan.add(hub);
	const blades = new THREE.Group();
	blades.position.y = 4.46;
	for (let i = 0; i < 4; i++) {
		const b = box(1.2, 0.03, 0.22, mat(0xc49a6a));
		b.geometry.translate(0.7, 0, 0);
		b.rotation.y = (i * Math.PI) / 2;
		blades.add(b);
	}
	fan.add(blades);
	fan.position.set(0, 0, 0.6);
	g.add(fan);
	blades.traverse((o) => (o.userData.decor = true));
	return { update: (t: number) => (ck.update(t), (blades.rotation.y = t * 3.2)), moving: new Set<THREE.Object3D>([blades]) };
}

/** Home: frames, wall clock, plants, rug, bookshelf with things. */
export function dressHome(g: THREE.Group) {
	const ck = clock(0.38);
	ck.g.position.set(1.6, 3.7, -5.82);
	g.add(ck.g);
	const frames: [number, number, number, string][] = [
		[-0.6, 3.0, 0.8, '#ffd23a'],
		[0.4, 3.3, 0.6, '#ff6f91'],
		[-1.5, 3.4, 0.55, '#3ec46d'],
	];
	for (const [x, y, s, c] of frames) {
		const fr = box(s + 0.1, s * 1.2 + 0.1, 0.05, mat(0x6b4a2a));
		fr.position.set(x, y, -5.82);
		const pic = poster(s, s * 1.2, (ctx, w, h) => {
			ctx.fillStyle = '#9fd3f0';
			ctx.fillRect(0, 0, w, h);
			ctx.fillStyle = '#4caf50';
			ctx.fillRect(0, h * 0.65, w, h);
			ctx.fillStyle = c;
			ctx.beginPath();
			ctx.arc(w * 0.7, h * 0.3, w * 0.14, 0, 7);
			ctx.fill();
			ctx.fillStyle = '#f8d038';
			ctx.fillRect(w * 0.3, h * 0.45, w * 0.18, h * 0.22);
		});
		pic.position.set(x, y, -5.79);
		g.add(fr, pic);
	}
	const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0), mat(0xb84a4a, { roughness: 0.95 }));
	rug.rotation.x = -Math.PI / 2;
	rug.position.set(0.2, 0.012, -0.25);
	rug.receiveShadow = true;
	g.add(rug);
	const rim = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.6), mat(0xe8c27a, { roughness: 0.95 }));
	rim.rotation.x = -Math.PI / 2;
	rim.position.set(0.2, 0.014, -0.25);
	g.add(rim);
	const inner = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), mat(0xb84a4a, { roughness: 0.95 }));
	inner.rotation.x = -Math.PI / 2;
	inner.position.set(0.2, 0.016, -0.25);
	g.add(inner);
	for (const [x, z, b] of [[-7.3, -5.4, 1.3], [-6.2, -5.5, 0.9]] as const) {
		const p = plantPot(b);
		p.position.set(x, 0, z);
		shade(p);
		g.add(p);
	}
	const bs = bookshelf(1.6, 1.6);
	bs.position.set(-7.6, 0, 1.6);
	bs.rotation.y = Math.PI / 2;
	shade(bs);
	g.add(bs);
	return { update: (t: number) => ck.update(t), moving: new Set<THREE.Object3D>() };
}
