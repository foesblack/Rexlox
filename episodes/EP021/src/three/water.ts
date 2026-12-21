/**
 * EP021 sets, all built in code (no downloaded models, no AI images):
 *  - TOWN (origin): dry, cracked town square with the closed fountain, the water stand
 *    (jerrycan queue), the notice board and a stranded boat on the dry sea bed.
 *  - HOME (0,0,200): Ibu's kitchen.
 *  - STATION (200,0,0): old train platform, rusty dripping pipe, tunnel mouth.
 *  - CAVE (200,0,200): tunnel, underground lake up to the ceiling, control room.
 *  - OFFICE (-200,0,0): Juragan Air's office with bottle shelves.
 *  - HALL (-200,0,200): balai warga with the big screen.
 * Floor y 0 everywhere (the fountain basin floor is at FOUNTAIN.floor).
 */
import * as THREE from 'three';
import { house } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const TOWN = new THREE.Vector3(0, 0, 0);
export const HOME = new THREE.Vector3(0, 0, 200);
export const STATION = new THREE.Vector3(200, 0, 0);
export const CAVE = new THREE.Vector3(200, 0, 200);
export const OFFICE = new THREE.Vector3(-200, 0, 0);
export const HALL = new THREE.Vector3(-200, 0, 200);

export const FOUNTAIN = { x: 0, z: 0, r: 2.6, wall: 0.55, floor: 0.1 };
export const VALVE = new THREE.Vector3(4.0, 0, -0.12); // the town valve post
export const STAND = new THREE.Vector3(6.5, 0, -3.5); // water stand table
export const BOARD = new THREE.Vector3(-6.5, 0, -6.0); // notice board
export const PEDESTAL = new THREE.Vector3(-6.5, 0, 4.0); // the precious bottle
export const SALE_HOUSE = new THREE.Vector3(-12, 0, -9); // house for sale
export const KITCHEN_TABLE = new THREE.Vector3(0, 0, 199.2);
export const SHORE_Z = 196.5; // cave: lake starts at z < SHORE_Z
export const CONTROL = new THREE.Vector3(207, 0, 201.5); // control room centre
export const DESK = new THREE.Vector3(-200, 0, -2.2); // Juragan's desk
export const SCREEN = new THREE.Vector3(-200, 3.2, 193.9);

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

export const textTex = (text: string, bg: string, fg: string, w = 512, h = 128, size = 60) =>
	canvasTex(w, h, (g, W, H) => {
		g.fillStyle = bg;
		g.fillRect(0, 0, W, H);
		g.fillStyle = fg;
		g.font = `bold ${size}px Fredoka, sans-serif`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		const ls = text.split('\n');
		ls.forEach((l, i) => g.fillText(l, W / 2, (H * (i + 0.5)) / ls.length + 4));
	});
const sign = (text: string, w: number, h: number, bg: string, fg: string, px = 512, size = 60) => {
	const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: textTex(text, bg, fg, px, Math.round((px * h) / w), size), roughness: 0.7 }));
	m.userData.decor = true;
	return m;
};

const crackTex = (base: string, line: string) =>
	canvasTex(1024, 1024, (g, w, h) => {
		g.fillStyle = base;
		g.fillRect(0, 0, w, h);
		const r = makeRng(21);
		g.strokeStyle = line;
		g.lineWidth = 3;
		for (let i = 0; i < 70; i++) {
			let x = r() * w, y = r() * h;
			g.beginPath();
			g.moveTo(x, y);
			for (let k = 0; k < 5; k++) {
				x += (r() - 0.5) * 140;
				y += (r() - 0.5) * 140;
				g.lineTo(x, y);
			}
			g.stroke();
		}
	});

function floor(w: number, d: number, color: number, at: THREE.Vector3, tex?: THREE.Texture) {
	const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mat(color, tex ? { roughness: 0.95, map: tex } : { roughness: 0.95 }));
	m.position.set(at.x, -0.05, at.z);
	m.receiveShadow = true;
	return m;
}
function wall(w: number, h: number, d: number, color: number, x: number, z: number, y0 = 0) {
	const m = box(w, h, d, mat(color, { roughness: 0.9 }));
	m.position.set(x, y0 + h / 2, z);
	m.receiveShadow = true;
	return m;
}

/** blue jerrycan, ~0.5 tall; origin at its bottom */
export function buildJerrycan(color = 0x2f7fe0, s = 1) {
	const g = new THREE.Group();
	const b = rbox(0.42 * s, 0.5 * s, 0.26 * s, 0.05, mat(color, { roughness: 0.5 }));
	b.position.y = 0.25 * s;
	g.add(b);
	const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.07 * s, 10), mat(0xffd23a));
	cap.position.set(0.12 * s, 0.53 * s, 0);
	g.add(cap);
	const h = rbox(0.2 * s, 0.05 * s, 0.06 * s, 0.02, mat(color));
	h.position.set(-0.06 * s, 0.53 * s, 0);
	g.add(h);
	shade(g);
	return g;
}
/** water bottle, ~0.34 tall; origin at its bottom */
export function buildBottle(s = 1) {
	const g = new THREE.Group();
	const glass = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.1, transparent: true, opacity: 0.75 });
	const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.26 * s, 14), glass);
	b.position.y = 0.13 * s;
	g.add(b);
	const n = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.065 * s, 0.06 * s, 12), glass);
	n.position.y = 0.29 * s;
	g.add(n);
	const c = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * s, 0.032 * s, 0.03 * s, 12), mat(0x2f7fe0));
	c.position.y = 0.335 * s;
	g.add(c);
	const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * s, 0.072 * s, 0.08 * s, 14, 1, true), mat(0x2f7fe0));
	lab.position.y = 0.13 * s;
	g.add(lab);
	return g;
}
export function buildPhone() {
	const g = new THREE.Group();
	const b = rbox(0.18, 0.32, 0.03, 0.02, mat(0x1d1d24));
	g.add(b);
	const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.27), new THREE.MeshBasicMaterial({ color: 0x8fd3ff, toneMapped: false }));
	sc.position.z = 0.017;
	g.add(sc);
	return g;
}
export function buildBucket() {
	const g = new THREE.Group();
	const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.36, 16, 1, true), mat(0x4fbf5a, { side: THREE.DoubleSide }));
	b.position.y = 0.18;
	g.add(b);
	const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 16), mat(0x4fbf5a));
	bot.position.y = 0.01;
	g.add(bot);
	const w = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x5ab4ff, roughness: 0.1, transparent: true, opacity: 0.8 }));
	w.position.y = 0.1;
	w.userData.decor = true;
	g.add(w);
	shade(g);
	return { g, water: w };
}
/** a pouring stream (decor), length 1 along -y from its origin; scale.y sets the length */
export function buildStream(r = 0.03) {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.7, 1, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.05, transparent: true, opacity: 0.7, emissive: 0x2a5a80, emissiveIntensity: 0.3 }));
	m.geometry.translate(0, -0.5, 0);
	m.userData.decor = true;
	return m;
}

const noteTex = () =>
	canvasTex(1024, 640, (g, w, h) => {
		g.fillStyle = '#f4ecd2';
		g.fillRect(0, 0, w, h);
		g.strokeStyle = '#b9c7e0';
		g.lineWidth = 3;
		for (let y = 120; y < h; y += 70) {
			g.beginPath();
			g.moveTo(40, y);
			g.lineTo(w - 40, y);
			g.stroke();
		}
		g.fillStyle = '#c0392b';
		g.font = 'bold 64px Fredoka, sans-serif';
		g.fillText('RAHASIA!', 60, 90);
		g.fillStyle = '#1d2a4a';
		g.font = 'bold 48px Fredoka, sans-serif';
		['Danau penuh. Jangan', 'bilang warga.', 'Jual ke orang kaya:', '1 botol = 1 rumah'].forEach((l, i) => g.fillText(l, 60, 175 + i * 70));
		g.fillStyle = '#1d2a4a';
		g.font = 'bold 40px Fredoka, sans-serif';
		g.fillText('- Juragan Air', w - 330, h - 40);
	});
/** open notebook (page texture shared with the hall screen) */
export function buildNotebook(tex = noteTex()) {
	const g = new THREE.Group();
	const cover = rbox(0.9, 0.04, 0.6, 0.01, mat(0x7a3b20));
	cover.position.y = 0.02;
	g.add(cover);
	const page = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.54), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
	page.rotation.x = -Math.PI / 2;
	page.position.y = 0.045;
	g.add(page);
	decor(g);
	return { g, tex };
}

/** the town fountain: ring wall, basin floor, pillar, top bowl, jets (decor) */
function buildFountain() {
	const g = new THREE.Group();
	const stone = mat(0xd8cfc0, { roughness: 0.85 });
	const segs = 14;
	for (let i = 0; i < segs; i++) {
		const a = (i / segs) * Math.PI * 2;
		const len = 2 * FOUNTAIN.r * Math.sin(Math.PI / segs) + 0.08;
		const s = rbox(len, FOUNTAIN.wall, 0.4, 0.05, stone);
		s.position.set(Math.sin(a) * FOUNTAIN.r, FOUNTAIN.wall / 2, Math.cos(a) * FOUNTAIN.r);
		s.rotation.y = a;
		g.add(s);
	}
	const fl = new THREE.Mesh(new THREE.CylinderGeometry(FOUNTAIN.r - 0.15, FOUNTAIN.r - 0.15, FOUNTAIN.floor, 28), mat(0xc9bea9, { roughness: 0.95 }));
	fl.position.y = FOUNTAIN.floor / 2;
	g.add(fl);
	const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.9, 14), stone);
	pil.position.y = 1.45;
	g.add(pil);
	const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.32, 20), stone);
	bowl.position.y = 2.95;
	g.add(bowl);
	const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat(0x8fa0b0, { metalness: 0.6, roughness: 0.35 }));
	tip.position.y = 3.25;
	g.add(tip);
	// water (decor): basin surface, bowl surface, jets
	const wm = new THREE.MeshStandardMaterial({ color: 0x5ab4ff, roughness: 0.05, transparent: true, opacity: 0.78, emissive: 0x1e4c7a, emissiveIntensity: 0.25 });
	const pool = new THREE.Mesh(new THREE.CylinderGeometry(FOUNTAIN.r - 0.18, FOUNTAIN.r - 0.18, 0.02, 28), wm);
	pool.position.y = 0.36;
	const top = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.02, 20), wm);
	top.position.y = 3.1;
	const jets = new THREE.Group();
	const jm = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.6, emissive: 0x3a7ab0, emissiveIntensity: 0.35 });
	const up = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.2, 10, 1, true), jm);
	up.position.y = 3.25;
	jets.add(up);
	const drops: THREE.Mesh[] = [];
	for (let i = 0; i < 10; i++) {
		const a = (i / 10) * Math.PI * 2;
		const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.8, 6, 1, true), jm);
		c.position.set(Math.sin(a) * 0.95, 1.4, Math.cos(a) * 0.95);
		jets.add(c);
		drops.push(c);
	}
	for (const o of [pool, top, jets]) {
		decor(o);
		g.add(o);
	}
	shade(g);
	pool.castShadow = top.castShadow = false;
	jets.traverse((m) => (m.castShadow = false));
	return { g, pool, top, jets, drops, up };
}

function buildBoat() {
	const g = new THREE.Group();
	const wood = mat(0x8a5a32, { roughness: 0.9 });
	const hull = rbox(1.8, 0.8, 4.2, 0.2, wood);
	hull.position.y = 0.4;
	g.add(hull);
	const in_ = rbox(1.5, 0.1, 3.8, 0.05, mat(0x6b4426));
	in_.position.y = 0.78;
	g.add(in_);
	const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), wood);
	mast.position.y = 2.4;
	g.add(mast);
	g.rotation.z = 0.12;
	shade(g);
	return g;
}
function deadTree(seed: number) {
	const g = new THREE.Group();
	const r = makeRng(seed);
	const bark = mat(0x6e5236, { roughness: 1 });
	const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 3.2, 7), bark);
	t.position.y = 1.6;
	g.add(t);
	for (let i = 0; i < 4; i++) {
		const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.4, 6), bark);
		b.position.set(0, 2.2 + i * 0.3, 0);
		b.rotation.set(0, r() * 6, 0.7 + r() * 0.4);
		b.translateY(0.6);
		g.add(b);
	}
	shade(g);
	return g;
}

export function buildWorld(scene: THREE.Scene) {
	const root = new THREE.Group();
	scene.add(root);

	// ---------------- TOWN ----------------
	const town = new THREE.Group();
	root.add(town);
	const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mat(0xd9b77e, { roughness: 1, map: crackTex('#d9b77e', '#a88350') }));
	(ground.material as THREE.MeshStandardMaterial).map!.wrapS = (ground.material as THREE.MeshStandardMaterial).map!.wrapT = THREE.RepeatWrapping;
	(ground.material as THREE.MeshStandardMaterial).map!.repeat.set(16, 16);
	ground.rotation.x = -Math.PI / 2;
	ground.receiveShadow = true;
	town.add(ground);
	const plaza = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.04, 40), mat(0xcbb08a, { roughness: 0.95 }));
	plaza.position.y = 0.02;
	plaza.receiveShadow = true;
	decor(plaza);
	town.add(plaza);
	const fountain = buildFountain();
	town.add(fountain.g);
	// valve post (the town tap)
	const post = new THREE.Group();
	const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 10), mat(0x7a8a99, { metalness: 0.5, roughness: 0.4 }));
	pipe.position.y = 0.5;
	post.add(pipe);
	const valveWheel = new THREE.Group();
	const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), mat(0xd23a2a, { roughness: 0.5 }));
	valveWheel.add(ring);
	for (let i = 0; i < 3; i++) {
		const sp = box(0.56, 0.04, 0.04, mat(0xd23a2a));
		sp.rotation.z = (i / 3) * Math.PI;
		valveWheel.add(sp);
	}
	valveWheel.rotation.x = -Math.PI / 2;
	valveWheel.position.y = 1.04;
	decor(valveWheel);
	post.add(valveWheel);
	post.position.copy(VALVE);
	shade(post);
	town.add(post);
	// water stand
	const stand = new THREE.Group();
	const top = rbox(2.6, 0.1, 1.0, 0.03, mat(0xa0703f));
	top.position.y = 0.9;
	stand.add(top);
	for (const [x, z] of [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.4], [1.2, 0.4]]) {
		const l = box(0.1, 0.9, 0.1, mat(0x7a5230));
		l.position.set(x, 0.45, z);
		stand.add(l);
	}
	const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 16), mat(0x2f7fe0, { roughness: 0.5 }));
	tank.position.set(2.1, 0.75, -0.9);
	stand.add(tank);
	const standSign = sign('JATAH AIR\n1 JERIKEN', 2.2, 0.8, '#1e3a6e', '#ffffff', 512, 52);
	standSign.position.set(0, 1.45, 0.52);
	standSign.scale.setScalar(0.55);
	stand.add(standSign);
	for (let i = 0; i < 3; i++) {
		const j = buildJerrycan();
		j.position.set(-0.8 + i * 0.5, 0.95, 0.1);
		stand.add(j);
	}
	stand.position.copy(STAND);
	shade(stand);
	town.add(stand);
	// notice board: "AIR MANCUR DITUTUP"
	const board = new THREE.Group();
	for (const x of [-0.9, 0.9]) {
		const p = box(0.12, 2.4, 0.12, mat(0x7a5230));
		p.position.set(x, 1.2, 0);
		board.add(p);
	}
	const panel = rbox(2.2, 1.3, 0.08, 0.03, mat(0x7a5230));
	panel.position.y = 1.85;
	board.add(panel);
	const noticeOld = sign('AIR MANCUR\nBUKA', 2.0, 1.1, '#f4ecd2', '#2a6a3a', 512, 70);
	noticeOld.position.set(0, 1.85, 0.05);
	board.add(noticeOld);
	const noticeNew = sign('AIR MANCUR\nDITUTUP!', 2.0, 1.1, '#f4ecd2', '#c0392b', 512, 70);
	noticeNew.position.set(0, 1.85, 0.051);
	board.add(noticeNew);
	board.position.copy(BOARD);
	board.rotation.y = 0.5;
	shade(board);
	town.add(board);
	// the precious bottle on a pedestal
	const ped = new THREE.Group();
	const col = rbox(0.8, 1.1, 0.8, 0.05, mat(0xf2e6c8));
	col.position.y = 0.55;
	ped.add(col);
	const bottle = buildBottle(1.5);
	bottle.position.y = 1.1;
	decor(bottle);
	ped.add(bottle);
	const caseM = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: 0.05, transparent: true, opacity: 0.22 }));
	caseM.position.y = 1.45;
	caseM.userData.decor = true;
	ped.add(caseM);
	const price = sign('Rp 900 JUTA', 1.1, 0.3, '#ffd23a', '#1d1d24', 512, 80);
	price.position.set(0, 0.85, 0.41);
	ped.add(price);
	ped.position.copy(PEDESTAL);
	shade(ped);
	town.add(ped);
	// houses around, one for sale
	const r = makeRng(5);
	const spots: [number, number, number][] = [
		[-12, -9, 0.4], [-4, -14, 0], [5, -14, 0], [13, -9, -0.4], [15, 2, -1.3], [-15, 2, 1.3], [12, 11, -2.4], [-12, 11, 2.4],
	];
	const cols = [0xf2d3a0, 0xe8b48a, 0xd9c4a0, 0xc9d6b0, 0xe6c9c0, 0xd8c09a];
	spots.forEach(([x, z, ry], i) => {
		const h = house(5, 4.5, 3.2, cols[i % cols.length], 0x9a5a3a, 0x6b4426).g;
		h.position.set(x, 0, z);
		h.rotation.y = ry;
		shade(h);
		town.add(h);
	});
	const forSale = sign('DIJUAL\nRp 500 JUTA', 1.6, 0.9, '#ffffff', '#c0392b', 512, 66);
	forSale.position.set(SALE_HOUSE.x + Math.sin(0.4) * 2.6 + 1.0, 1.5, SALE_HOUSE.z + Math.cos(0.4) * 2.36);
	forSale.rotation.y = 0.4;
	town.add(forSale);
	for (const [x, z, s] of [[-8, -5, 3], [9, 6, 7], [-9, 7, 11], [18, -4, 13]]) {
		const t = deadTree(s);
		t.position.set(x, 0, z);
		town.add(t);
	}
	const boat = buildBoat();
	boat.position.set(-24, 0, 14);
	boat.rotation.y = 0.6;
	town.add(boat);
	void r;

	// ---------------- HOME (kitchen) ----------------
	const home = new THREE.Group();
	root.add(home);
	home.add(floor(14, 12, 0xc9a77a, HOME));
	home.add(wall(14, 3.6, 0.2, 0xf2e2c4, HOME.x, HOME.z - 3.0));
	home.add(wall(0.2, 3.6, 8, 0xf2e2c4, HOME.x - 5.0, HOME.z + 1));
	const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ color: 0xffe6b0, toneMapped: false }));
	win.position.set(HOME.x + 2.6, 2.0, HOME.z - 2.89);
	win.userData.decor = true;
	home.add(win);
	const winFr = rbox(2.0, 1.5, 0.08, 0.03, mat(0xffffff));
	winFr.position.set(HOME.x + 2.6, 2.0, HOME.z - 2.93);
	decor(winFr);
	home.add(winFr);
	const table = new THREE.Group();
	const tt = rbox(2.2, 0.1, 1.1, 0.03, mat(0xa0703f));
	tt.position.y = 0.9;
	table.add(tt);
	for (const [x, z] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) {
		const l = box(0.1, 0.9, 0.1, mat(0x7a5230));
		l.position.set(x, 0.45, z);
		table.add(l);
	}
	table.position.copy(KITCHEN_TABLE);
	shade(table);
	home.add(table);
	const counter = rbox(3.2, 1.0, 0.8, 0.04, mat(0xe8e0d0));
	counter.position.set(HOME.x - 2.6, 0.5, HOME.z - 2.5);
	shade(counter);
	home.add(counter);
	const veg = new THREE.Group();
	for (let i = 0; i < 4; i++) {
		const v = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(i % 2 ? 0x4fbf5a : 0xe8443a));
		v.position.set(-0.2 + i * 0.13, 0.06, (i % 2) * 0.1);
		veg.add(v);
	}
	decor(veg);
	veg.position.set(KITCHEN_TABLE.x - 0.5, 0.95, KITCHEN_TABLE.z + 0.1);
	home.add(veg);

	// ---------------- STATION ----------------
	const st = new THREE.Group();
	root.add(st);
	st.add(floor(30, 16, 0x9a958c, STATION));
	st.add(wall(30, 5, 0.3, 0x8a7a6a, STATION.x, STATION.z - 4.2));
	const rust = mat(0x9a4a22, { roughness: 0.7, metalness: 0.3 });
	const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 22, 10), rust);
	sPipe.rotation.z = Math.PI / 2;
	sPipe.position.set(STATION.x - 3, 2.6, STATION.z - 3.85);
	st.add(sPipe);
	const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 10), rust);
	joint.rotation.z = Math.PI / 2;
	joint.position.set(STATION.x - 1.5, 2.6, STATION.z - 3.85);
	st.add(joint);
	const drops = new THREE.Group();
	const dropM = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.05, transparent: true, opacity: 0.85, emissive: 0x2a5a80, emissiveIntensity: 0.4 });
	for (let i = 0; i < 3; i++) drops.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), dropM));
	drops.position.set(STATION.x - 1.5, 0, STATION.z - 3.85);
	decor(drops);
	st.add(drops);
	const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), new THREE.MeshStandardMaterial({ color: 0x6fb8e8, roughness: 0.05, transparent: true, opacity: 0.7 }));
	puddle.rotation.x = -Math.PI / 2;
	puddle.position.set(STATION.x - 1.5, 0.01, STATION.z - 3.55);
	puddle.userData.decor = true;
	st.add(puddle);
	// tunnel mouth (dark arch) at the right
	const mouth = new THREE.Group();
	const arch = rbox(4.2, 4.2, 0.6, 0.1, mat(0x6a5e52, { roughness: 1 }));
	arch.position.y = 2.1;
	mouth.add(arch);
	const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.0), new THREE.MeshBasicMaterial({ color: 0x07080c }));
	hole.position.set(0, 1.5, 0.31);
	hole.userData.decor = true;
	mouth.add(hole);
	mouth.position.set(STATION.x + 9, 0, STATION.z - 3.9);
	shade(mouth);
	st.add(mouth);
	const stName = sign('STASIUN TUA', 3.0, 0.6, '#2b3a55', '#f4ecd2', 512, 64);
	stName.position.set(STATION.x - 6, 3.9, STATION.z - 4.04);
	st.add(stName);
	const carriage = rbox(12, 3.2, 3.0, 0.2, mat(0x7a5a46, { roughness: 0.9 }));
	carriage.position.set(STATION.x - 6, 1.9, STATION.z + 5.5);
	decor(carriage);
	carriage.castShadow = true;
	st.add(carriage);
	const benchS = rbox(2.2, 0.5, 0.6, 0.04, mat(0x6b4426));
	benchS.position.set(STATION.x - 7, 0.25, STATION.z - 3.4);
	shade(benchS);
	st.add(benchS);

	// ---------------- CAVE: tunnel + lake + control room ----------------
	const cave = new THREE.Group();
	root.add(cave);
	const rock = mat(0x4d4a52, { roughness: 1 });
	cave.add(floor(40, 40, 0x5b5660, CAVE));
	// tunnel z 198..212 between x 198 and 202
	cave.add(wall(0.4, 3.6, 14, 0x4d4a52, CAVE.x - 2.1, CAVE.z + 5));
	cave.add(wall(0.4, 3.6, 7, 0x4d4a52, CAVE.x + 2.1, CAVE.z + 8.5));
	const tRoof = box(4.6, 0.3, 14, rock);
	tRoof.position.set(CAVE.x, 3.75, CAVE.z + 5);
	decor(tRoof);
	cave.add(tRoof);
	const cPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 16, 10), rust);
	cPipe.rotation.x = Math.PI / 2;
	cPipe.position.set(CAVE.x - 1.75, 2.9, CAVE.z + 4.5);
	cave.add(cPipe);
	const lamps: THREE.PointLight[] = [];
	for (const z of [206, 201]) {
		const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false }));
		bulb.position.set(CAVE.x + 1.7, 3.0, z);
		bulb.userData.decor = true;
		cave.add(bulb);
		const pl = new THREE.PointLight(0xffc070, 0, 9, 1.6);
		pl.position.copy(bulb.position);
		cave.add(pl);
		lamps.push(pl);
	}
	// cavern: lake from SHORE_Z towards -z, rock walls and ceiling
	const lakeM = new THREE.MeshStandardMaterial({ color: 0x2f8fd8, roughness: 0.08, metalness: 0.1, emissive: 0x0f3a66, emissiveIntensity: 0.6 });
	const lake = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), lakeM);
	lake.rotation.x = -Math.PI / 2;
	lake.position.set(CAVE.x, 0.06, SHORE_Z - 11);
	lake.userData.decor = true;
	cave.add(lake);
	const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), mat(0x3e3b44, { roughness: 1, side: THREE.DoubleSide }));
	ceil.rotation.x = Math.PI / 2;
	ceil.position.set(CAVE.x, 7.5, SHORE_Z - 10);
	ceil.userData.decor = true;
	cave.add(ceil);
	const rockR = makeRng(9);
	for (let i = 0; i < 22; i++) {
		const s = 1.5 + rockR() * 3;
		const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rock);
		const side = i % 2 ? 1 : -1;
		m.position.set(CAVE.x + side * (17 + rockR() * 3), rockR() * 6, SHORE_Z - 2 - rockR() * 22);
		m.userData.decor = true;
		cave.add(m);
	}
	for (let i = 0; i < 9; i++) {
		const s = 0.4 + rockR() * 0.8;
		const m = new THREE.Mesh(new THREE.ConeGeometry(s, 1.6 + rockR() * 2, 6), rock);
		m.rotation.x = Math.PI;
		m.position.set(CAVE.x - 12 + rockR() * 24, 6.8, SHORE_Z - 3 - rockR() * 18);
		m.userData.decor = true;
		cave.add(m);
	}
	const waterline = new THREE.Mesh(new THREE.PlaneGeometry(36, 0.6), new THREE.MeshStandardMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.35, emissive: 0x3a8acc, emissiveIntensity: 0.6 }));
	waterline.position.set(CAVE.x, 7.0, SHORE_Z - 21.9);
	waterline.userData.decor = true;
	cave.add(waterline);
	const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), mat(0x3e3b44, { roughness: 1 }));
	backWall.position.set(CAVE.x, 4, SHORE_Z - 22);
	backWall.userData.decor = true;
	cave.add(backWall);
	const glowL = new THREE.PointLight(0x4fb0ff, 0, 30, 1.2);
	glowL.position.set(CAVE.x, 3, SHORE_Z - 8);
	cave.add(glowL);
	// control room (x 204.6..209.4, z 199.6..203.4), door on its -x side
	const ctl = new THREE.Group();
	ctl.add(wall(4.8, 3.2, 0.2, 0x6f7a86, CONTROL.x, CONTROL.z + 1.9));
	ctl.add(wall(0.2, 3.2, 3.8, 0x6f7a86, CONTROL.x + 2.4, CONTROL.z));
	ctl.add(wall(0.2, 3.2, 1.2, 0x6f7a86, CONTROL.x - 2.4, CONTROL.z + 1.3));
	const cDesk = rbox(1.6, 0.9, 0.8, 0.03, mat(0x5a6470));
	cDesk.position.set(CONTROL.x + 0.6, 0.45, CONTROL.z + 1.35);
	ctl.add(cDesk);
	const bigValve = new THREE.Group();
	const bvRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), mat(0xd23a2a, { roughness: 0.5 }));
	bigValve.add(bvRing);
	for (let i = 0; i < 3; i++) {
		const sp = box(0.9, 0.06, 0.06, mat(0xd23a2a));
		sp.rotation.z = (i / 3) * Math.PI;
		bigValve.add(sp);
	}
	bigValve.position.set(CONTROL.x + 2.25, 1.7, CONTROL.z - 0.4);
	bigValve.rotation.y = Math.PI / 2;
	decor(bigValve);
	ctl.add(bigValve);
	const tag = sign('DITUTUP', 0.7, 0.26, '#c0392b', '#ffffff', 512, 110);
	tag.position.set(CONTROL.x + 2.2, 1.12, CONTROL.z - 0.4);
	tag.rotation.y = -Math.PI / 2;
	ctl.add(tag);
	const cPipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 10), rust);
	cPipe2.position.set(CONTROL.x + 2.25, 2.7, CONTROL.z - 0.4);
	ctl.add(cPipe2);
	const book = buildNotebook();
	book.g.position.set(CONTROL.x + 0.6, 0.9, CONTROL.z + 1.3);
	book.g.rotation.y = Math.PI;
	ctl.add(book.g);
	const ctlLamp = new THREE.PointLight(0xfff0d0, 0, 7, 1.5);
	ctlLamp.position.set(CONTROL.x, 2.9, CONTROL.z);
	ctl.add(ctlLamp);
	shade(ctl);
	cave.add(ctl);

	// ---------------- OFFICE ----------------
	const off = new THREE.Group();
	root.add(off);
	off.add(floor(14, 12, 0x6b3b2a, OFFICE));
	off.add(wall(14, 3.8, 0.2, 0xe9dcc0, OFFICE.x, OFFICE.z - 4.2));
	const desk = rbox(2.6, 0.95, 1.1, 0.04, mat(0x5a3220));
	desk.position.set(DESK.x, 0.475, DESK.z);
	shade(desk);
	off.add(desk);
	const chairB = rbox(1.0, 1.6, 0.25, 0.08, mat(0x1d1d24));
	chairB.position.set(DESK.x, 1.3, DESK.z - 1.75);
	shade(chairB);
	off.add(chairB);
	const chairS = rbox(0.9, 0.15, 0.8, 0.05, mat(0x1d1d24));
	chairS.position.set(DESK.x, 0.62, DESK.z - 1.15);
	shade(chairS);
	off.add(chairS);
	const shelf = new THREE.Group();
	for (const x of [-4.2, 4.2]) {
		for (let k = 0; k < 4; k++) {
			const b = rbox(2.2, 0.06, 0.5, 0.01, mat(0x5a3220));
			b.position.set(x, 0.6 + k * 0.75, -3.8);
			shelf.add(b);
			for (let j = 0; j < 6; j++) {
				const bt = buildBottle(1.1);
				bt.position.set(x - 0.9 + j * 0.36, 0.63 + k * 0.75, -3.8);
				shelf.add(bt);
			}
		}
	}
	shelf.position.set(OFFICE.x, 0, OFFICE.z);
	decor(shelf);
	off.add(shelf);
	const offSign = sign('JURAGAN AIR', 2.6, 0.55, '#d4a52a', '#1d1d24', 512, 72);
	offSign.position.set(OFFICE.x, 3.2, OFFICE.z - 4.09);
	off.add(offSign);
	const moneyBag = rbox(0.5, 0.4, 0.4, 0.15, mat(0xd8c08a));
	moneyBag.position.set(DESK.x + 0.9, 1.15, DESK.z);
	decor(moneyBag);
	off.add(moneyBag);

	// ---------------- HALL ----------------
	const hall = new THREE.Group();
	root.add(hall);
	hall.add(floor(20, 18, 0xa88a62, HALL));
	hall.add(wall(20, 6, 0.2, 0xe6d8bd, HALL.x, HALL.z - 6.2));
	const scrFrame = rbox(6.6, 3.9, 0.12, 0.05, mat(0x1d1d24));
	scrFrame.position.copy(SCREEN).add(new THREE.Vector3(0, 0, -0.05));
	decor(scrFrame);
	hall.add(scrFrame);
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.6), new THREE.MeshBasicMaterial({ color: 0x223044, toneMapped: false }));
	scr.position.copy(SCREEN);
	scr.userData.decor = true;
	hall.add(scr);
	const scrPhoto = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.5), new THREE.MeshBasicMaterial({ map: book.tex, toneMapped: false }));
	scrPhoto.position.copy(SCREEN).add(new THREE.Vector3(0, 0, 0.01));
	scrPhoto.userData.decor = true;
	hall.add(scrPhoto);
	const hallSign = sign('BALAI WARGA', 3.4, 0.6, '#2b5a3a', '#ffffff', 512, 66);
	hallSign.position.set(HALL.x, 5.5, HALL.z - 6.09);
	hall.add(hallSign);

	/** t-driven animation of the sets */
	const update = (t: number, o: { closed: boolean; fountain: number; dripT: number; cave: number; screen: number }) => {
		noticeOld.visible = !o.closed;
		noticeNew.visible = o.closed;
		const f = o.fountain; // 0 dry .. 1 full
		fountain.pool.visible = f > 0.01;
		fountain.pool.scale.y = 1;
		fountain.pool.position.y = 0.12 + 0.24 * f;
		fountain.top.visible = f > 0.2;
		fountain.jets.visible = f > 0.01;
		fountain.up.scale.y = Math.max(0.01, f);
		fountain.up.position.y = 3.25 + 0.6 * f;
		fountain.drops.forEach((d, i) => {
			d.scale.set(1, Math.max(0.01, f), 1);
			d.position.y = 3.1 - 1.4 * f;
			d.rotation.y = t * 0.6 + i;
		});
		valveWheel.rotation.z = 0;
		// station drips
		drops.children.forEach((d, i) => {
			const ph = (t * 0.9 + i / 3) % 1;
			d.position.y = 2.45 - ph * ph * 2.4;
			d.visible = o.dripT > 0;
		});
		for (const l of lamps) l.intensity = 6 * o.cave;
		glowL.intensity = 40 * o.cave;
		ctlLamp.intensity = 5 * o.cave;
		scrPhoto.visible = o.screen > 0.5;
	};
	return { root, update, valveWheel, fountain, bigValve, book, board };
}
