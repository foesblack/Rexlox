/**
 * EP026 set, all built in code: the richest village in the world hiding behind an invisible
 * wall (gold houses, a golden carriage on a road, a modern hospital, a free ice-cream cart,
 * the village-head pavilion), the gate in the wall, rice fields and goats outside, the poor
 * neighbour village, and the "seen from a plane" cover: a sheet of rice fields above the
 * village that only the plane view sees.
 * Floor at y = 0. The wall runs along z = WALL_Z; inside is z < WALL_Z.
 */
import * as THREE from 'three';
import { textTex } from './props';
import { house, tree } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const WALL_Z = 12;
export const GATE_W = 4;
export const PAV = { x: 0, z: -9, w: 7, d: 4, h: 0.4 };
export const CART = new THREE.Vector3(-6.5, 0, 0.5);
export const HOSP = new THREE.Vector3(10, 0, 1.5);
export const COVER_Y = 16;

const GOLD = () => mat(0xf2c14e, { metalness: 0.7, roughness: 0.3 });

const skyTex = () =>
	canvasTex(64, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#4f93e6');
		gr.addColorStop(0.55, '#a6d0f6');
		gr.addColorStop(1, '#eef6ff');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});
const riceTex = (rep: number) => {
	const t = canvasTex(128, 128, (c, w, h) => {
		c.fillStyle = '#6cbf3c';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#58a830';
		for (let i = 0; i < 8; i++) c.fillRect(0, i * 16, w, 7);
		c.strokeStyle = '#8a6a3a';
		c.lineWidth = 6;
		c.strokeRect(0, 0, w, h);
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(rep, rep);
	return t;
};

export function buildGoat() {
	const g = new THREE.Group();
	const w = mat(0xf4f1ea, { roughness: 0.9 });
	const body = rbox(1.0, 0.55, 0.5, 0.12, w);
	body.position.y = 0.75;
	g.add(body);
	const head = new THREE.Group();
	head.position.set(0.55, 1.05, 0);
	g.add(head);
	head.add(rbox(0.36, 0.34, 0.3, 0.08, w));
	for (const s of [-1, 1]) {
		const horn = box(0.05, 0.2, 0.05, mat(0x8a7a6a));
		horn.position.set(-0.05, 0.25, s * 0.09);
		horn.rotation.z = 0.4;
		head.add(horn);
		const eye = box(0.04, 0.05, 0.02, mat(0x1a1a1a));
		eye.position.set(0.12, 0.05, s * 0.155);
		head.add(eye);
	}
	const beard = box(0.06, 0.12, 0.06, w);
	beard.position.set(0.12, -0.22, 0);
	head.add(beard);
	const legs: THREE.Mesh[] = [];
	for (const [x, z] of [
		[-0.35, -0.16],
		[0.35, -0.16],
		[-0.35, 0.16],
		[0.35, 0.16],
	]) {
		const l = box(0.12, 0.5, 0.12, mat(0xd8d2c6));
		l.geometry.translate(0, -0.25, 0);
		l.position.set(x, 0.5, z);
		g.add(l);
		legs.push(l);
	}
	g.traverse((o) => (o.castShadow = true));
	const pose = (t: number, seed: number) => {
		head.rotation.z = -0.35 + Math.sin(t * 1.3 + seed) * 0.25; // grazing
	};
	return { g, pose };
}

/** golden carriage (faces +x), origin at the floor */
export function buildCarriage() {
	const g = new THREE.Group();
	const gold = GOLD();
	const body = rbox(3.2, 1.5, 1.8, 0.2, gold);
	body.position.y = 1.35;
	g.add(body);
	const roof = rbox(3.4, 0.25, 2.0, 0.1, mat(0xd4a017, { metalness: 0.7, roughness: 0.3 }));
	roof.position.y = 2.2;
	g.add(roof);
	const crown = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 5), gold);
	crown.position.y = 2.55;
	g.add(crown);
	const winM = mat(0xcfe8ff, { roughness: 0.1, emissive: 0x24384a, emissiveIntensity: 0.3 });
	for (const s of [-1, 1])
		for (const x of [-0.8, 0.8]) {
			const w = box(0.9, 0.6, 0.05, winM);
			w.position.set(x, 1.55, s * 0.91);
			g.add(w);
		}
	const wheels: THREE.Mesh[] = [];
	for (const s of [-1, 1])
		for (const x of [-1.1, 1.1]) {
			const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.18, 18), mat(0x8a5a1a, { metalness: 0.5 }));
			wh.rotation.x = Math.PI / 2;
			wh.position.set(x, 0.5, s * 0.95);
			g.add(wh);
			wheels.push(wh);
		}
	g.traverse((o) => (o.castShadow = true));
	const roll = (d: number) => wheels.forEach((w) => (w.rotation.y = -d / 0.5));
	return { g, roll };
}

/** ice cream cone held in a hand; half=true gives the shared half */
export function buildIceCream() {
	const g = new THREE.Group();
	const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 12), mat(0xd9a05a));
	cone.rotation.x = Math.PI;
	cone.position.y = 0.15;
	g.add(cone);
	const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(0xff9cc9, { roughness: 0.6 }));
	scoop.position.y = 0.36;
	g.add(scoop);
	return g;
}

export function buildGoldBar() {
	const g = rbox(0.42, 0.14, 0.2, 0.03, GOLD());
	g.castShadow = true;
	return g;
}

export function buildSash(color = 0xf2c14e) {
	// a diagonal sash over the torso (child of body, chest at z +0.27)
	const g = new THREE.Group();
	const s = box(0.22, 1.1, 0.04, mat(color, { metalness: 0.5, roughness: 0.4 }));
	s.rotation.z = 0.75;
	g.add(s);
	return g;
}

export function buildVillage(scene: THREE.Scene) {
	const rng = makeRng(2626);
	const g = new THREE.Group();
	scene.add(g);
	const skyM = new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false });
	g.add(new THREE.Mesh(new THREE.SphereGeometry(250, 32, 16), skyM));
	// ground: grass inside, rice fields outside
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(0x6fbf4a, { roughness: 0.9 }));
	grass.rotation.x = -Math.PI / 2;
	grass.receiveShadow = true;
	g.add(grass);
	const rice = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), mat(0xffffff, { map: riceTex(20), roughness: 0.9 }));
	rice.rotation.x = -Math.PI / 2;
	rice.position.set(0, 0.01, WALL_Z + 31);
	rice.receiveShadow = true;
	g.add(rice);
	// roads (flat)
	const roadM = mat(0xd9c9a0, { roughness: 0.95 });
	const r1 = new THREE.Mesh(new THREE.PlaneGeometry(4, 80), roadM);
	r1.rotation.x = -Math.PI / 2;
	r1.position.set(0, 0.015, 20);
	g.add(r1);
	const r2 = new THREE.Mesh(new THREE.PlaneGeometry(70, 3.4), roadM);
	r2.rotation.x = -Math.PI / 2;
	r2.position.set(0, 0.016, 6.5);
	g.add(r2);
	const plazaT = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mat(0xe8dcc0, { roughness: 0.8 }));
	plazaT.rotation.x = -Math.PI / 2;
	plazaT.position.set(0, 0.014, -3.5);
	g.add(plazaT);
	for (const m of [grass, rice, r1, r2, plazaT]) m.userData.decor = true;

	// gold houses
	const goldWall = 0xf6d36b;
	for (const [x, z, w, d, h, ry] of [
		[-11, -7, 5, 4, 3.4, 0.3],
		[-5.5, -12.5, 4.5, 4, 3.6, 0.1],
		[6.5, -13, 5, 4, 3.4, -0.1],
		[13, -6.5, 4.5, 4, 3.6, -0.4],
		[-15, 1, 4.5, 4, 3.2, 0.6],
	] as const) {
		const hs = house(w, d, h, goldWall, 0xd4a017, 0xb07a2a, 1);
		hs.g.position.set(x, 0, z);
		hs.g.rotation.y = ry;
		g.add(hs.g);
		// gold domes on the roofs
		const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), GOLD());
		dome.position.set(x, h + 2.0, z);
		g.add(dome);
	}
	// pavilion of the village head (pendopo)
	const pav = rbox(PAV.w, PAV.h, PAV.d, 0.05, mat(0xc9a06a, { roughness: 0.7 }));
	pav.position.set(PAV.x, PAV.h / 2, PAV.z);
	g.add(pav);
	for (const [x, z] of [
		[-3.2, -1.7],
		[3.2, -1.7],
		[-3.2, 1.7],
		[3.2, 1.7],
	]) {
		const p = rbox(0.3, 3.2, 0.3, 0.05, GOLD());
		p.position.set(PAV.x + x, PAV.h + 1.6, PAV.z + z);
		g.add(p);
	}
	const pRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 5.6, 1.6, 4), mat(0x9a4a2a, { roughness: 0.7 }));
	pRoof.rotation.y = Math.PI / 4;
	pRoof.scale.set(1, 1, 0.65);
	pRoof.position.set(PAV.x, PAV.h + 4.0, PAV.z);
	g.add(pRoof);
	const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshStandardMaterial({ map: textTex('BALAI DESA', '#7a3a1a', '#f2c14e', 512, 140, 72) }));
	sign.position.set(PAV.x, PAV.h + 3.05, PAV.z + 2.06);
	sign.userData.decor = true;
	g.add(sign);
	// hospital
	const hosp = new THREE.Group();
	hosp.position.copy(HOSP);
	hosp.rotation.y = -Math.PI / 2 + 0.3;
	g.add(hosp);
	const hb = rbox(7, 5, 4.5, 0.1, mat(0xf4f8fb, { roughness: 0.5 }));
	hb.position.y = 2.5;
	hosp.add(hb);
	const glass = box(6.2, 1.2, 0.1, mat(0x7ab8f0, { roughness: 0.1, metalness: 0.3, emissive: 0x2a5a8a, emissiveIntensity: 0.3 }));
	for (const y of [1.6, 3.6]) {
		const gl = glass.clone();
		gl.position.set(0, y, 2.26);
		hosp.add(gl);
	}
	const crossM = mat(0xe8443a, { emissive: 0xe8443a, emissiveIntensity: 0.4 });
	const cr1 = box(0.9, 0.3, 0.1, crossM);
	cr1.position.set(0, 5.6, 0);
	const cr2 = box(0.3, 0.9, 0.1, crossM);
	cr2.position.set(0, 5.6, 0);
	hosp.add(cr1, cr2);
	const hsign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.7), new THREE.MeshStandardMaterial({ map: textTex('RUMAH SAKIT', '#ffffff', '#e8443a', 512, 110, 70) }));
	hsign.position.set(0, 4.65, 2.27);
	hosp.add(hsign);
	const hdoor = box(1.6, 2.2, 0.1, mat(0x9ad0f0, { roughness: 0.1 }));
	hdoor.position.set(0, 1.1, 2.27);
	hosp.add(hdoor);
	const openSign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ map: textTex('BUKA UNTUK SEMUA', '#1f8a4c', '#ffffff', 640, 160, 60) }));
	openSign.position.set(0, 2.5, 2.3);
	hosp.add(openSign);
	// ice cream cart
	const cart = new THREE.Group();
	cart.position.copy(CART);
	cart.rotation.y = 0.4;
	g.add(cart);
	const cb = rbox(2.0, 1.0, 1.0, 0.08, mat(0xff9cc9));
	cb.position.y = 0.8;
	cart.add(cb);
	for (const s of [-1, 1]) {
		const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), mat(0x2a2a30));
		wh.rotation.x = Math.PI / 2;
		wh.position.set(s * 0.6, 0.3, 0.52);
		cart.add(wh);
	}
	const pole = box(0.06, 1.8, 0.06, mat(0xffffff));
	pole.position.set(0, 2.1, 0);
	cart.add(pole);
	const umb = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.6, 8), mat(0x7ad0f0));
	umb.position.set(0, 3.1, 0);
	cart.add(umb);
	const csign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.55), new THREE.MeshStandardMaterial({ map: textTex('ES KRIM GRATIS', '#ffffff', '#e8443a', 560, 160, 62) }));
	csign.position.set(0, 0.85, 0.51);
	cart.add(csign);
	for (let i = 0; i < 3; i++) {
		const sc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat([0xff9cc9, 0xfff2c8, 0x9a6a44][i]));
		sc.position.set(-0.5 + i * 0.5, 1.38, 0);
		cart.add(sc);
	}
	// gold piles + fountain
	const fount = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.6, 20), GOLD());
	fount.position.set(-3.5, 0.3, -4.5);
	g.add(fount);
	const water = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.05, 20), mat(0x7ad0f0, { roughness: 0.1, emissive: 0x2a6a8a, emissiveIntensity: 0.2 }));
	water.position.set(-3.5, 0.6, -4.5);
	g.add(water);
	const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.4, 10), GOLD());
	spout.position.set(-3.5, 1.1, -4.5);
	g.add(spout);
	// trees
	const trees: THREE.Group[] = [];
	for (const [x, z] of [
		[-18, -10],
		[17, -12],
		[-19, 7],
		[19, 8],
		[-9, 9.5],
		[8, -3],
	]) {
		const tr = tree(rng);
		tr.g.position.set(x, 0, z);
		tr.g.userData.sway = rng() * 6;
		g.add(tr.g);
		trees.push(tr.g);
	}

	// the invisible wall (a faint shimmer) and its gate
	const wallTex = canvasTex(256, 256, (c, w, h) => {
		c.clearRect(0, 0, w, h);
		c.strokeStyle = 'rgba(190,240,255,0.9)';
		c.lineWidth = 3;
		const s = 32;
		for (let y = 0; y < h + s; y += s * 0.86)
			for (let x = 0; x < w + s; x += s * 1.5) {
				const ox = (Math.round(y / (s * 0.86)) % 2) * s * 0.75;
				c.beginPath();
				for (let k = 0; k <= 6; k++) {
					const a = (k / 6) * Math.PI * 2;
					c.lineTo(x + ox + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5);
				}
				c.stroke();
			}
	});
	wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
	wallTex.repeat.set(16, 2);
	const wallM = new THREE.MeshBasicMaterial({ map: wallTex, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, color: 0xbff0ff });
	const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 10), wallM);
	wall.position.set(0, 5, WALL_Z);
	wall.userData.decor = true;
	g.add(wall);
	const gate = new THREE.Group();
	gate.position.set(0, 0, WALL_Z);
	g.add(gate);
	for (const s of [-1, 1]) {
		const post = rbox(0.5, 3.6, 0.5, 0.05, GOLD());
		post.position.set(s * (GATE_W / 2 + 0.25), 1.8, 0);
		gate.add(post);
		const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), GOLD());
		ball.position.set(s * (GATE_W / 2 + 0.25), 3.85, 0);
		gate.add(ball);
	}
	const doors: THREE.Group[] = [];
	for (const s of [-1, 1]) {
		const d = new THREE.Group();
		d.position.set(s * (GATE_W / 2), 0, 0);
		gate.add(d);
		for (let i = 0; i < 6; i++) {
			const bar = box(0.08, 2.8, 0.08, GOLD());
			bar.position.set(-s * (0.17 + i * 0.33), 1.5, 0);
			d.add(bar);
		}
		for (const y of [0.4, 2.7]) {
			const rail = box(GATE_W / 2, 0.12, 0.1, GOLD());
			rail.position.set((-s * GATE_W) / 4, y, 0);
			d.add(rail);
		}
		doors.push(d);
	}

	// outside: goats in the rice, the poor neighbour village
	const goats: { g: THREE.Group; pose: (t: number, s: number) => void }[] = [];
	for (const [x, z, ry] of [
		[-6, 18, 0.4],
		[5, 20, -0.8],
		[9, 16, 2.2],
		[-11, 24, 1.2],
	]) {
		const gt = buildGoat();
		gt.g.position.set(x, 0, z);
		gt.g.rotation.y = ry;
		g.add(gt.g);
		goats.push(gt);
	}
	for (const [x, z, ry] of [
		[-8, 46, 0.2],
		[-2, 50, 0],
		[5, 47, -0.2],
		[11, 51, -0.3],
	]) {
		const hs = house(3.4, 3, 2.4, 0x9a7a5a, 0x6a4a2a, 0x5a3a20, 1);
		hs.g.position.set(x, 0, z);
		hs.g.rotation.y = Math.PI + ry;
		g.add(hs.g);
	}

	// the cover the plane sees: rice and goats, high above the village
	const cover = new THREE.Group();
	cover.position.set(0, COVER_Y, -12);
	g.add(cover);
	const cv = new THREE.Mesh(new THREE.PlaneGeometry(80, 48), mat(0xffffff, { map: riceTex(14), roughness: 0.9 }));
	cv.rotation.x = -Math.PI / 2;
	cover.add(cv);
	const coverGoats: { g: THREE.Group; pose: (t: number, s: number) => void }[] = [];
	for (const [x, z] of [
		[-4, 4],
		[3, -2],
		[7, 6],
		[-8, -6],
		[1, 9],
	]) {
		const gt = buildGoat();
		gt.g.position.set(x, 0, z);
		gt.g.rotation.y = x * 0.7;
		cover.add(gt.g);
		coverGoats.push(gt);
	}
	cover.traverse((o) => (o.userData.decor = true));
	cover.visible = false;

	// a little plane
	const plane = new THREE.Group();
	const pm = mat(0xffffff, { roughness: 0.4 });
	const fus = rbox(3.2, 0.6, 0.6, 0.25, pm);
	plane.add(fus);
	const wing = rbox(0.8, 0.08, 4.2, 0.04, mat(0xe8443a));
	plane.add(wing);
	const tail = rbox(0.5, 0.7, 0.08, 0.04, mat(0xe8443a));
	tail.position.set(-1.4, 0.4, 0);
	plane.add(tail);
	plane.visible = false;
	plane.traverse((o) => (o.userData.decor = true));
	g.add(plane);

	g.traverse((o) => {
		if ((o as THREE.Mesh).isMesh && o !== wall) {
			o.castShadow = o.castShadow || false;
			o.receiveShadow = true;
		}
	});
	const update = (t: number) => {
		for (const tr of trees) tr.rotation.z = Math.sin(t * 0.9 + tr.userData.sway) * 0.012;
		goats.forEach((gt, i) => gt.pose(t, i));
		coverGoats.forEach((gt, i) => gt.pose(t, i + 3));
		spout.rotation.y = t;
	};
	return { g, update, wallM, doors, cover, plane };
}
