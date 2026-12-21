/**
 * EP018 set: two schools side by side, split by a long brick wall along x = 0 (z -16..5).
 * West (x < 0): the boys' school (blue, messy). East (x > 0): the girls' school (pink),
 * chocolate fountain, nap corner full of pillows, the pink slime rocket on its pad,
 * and the old photo wall. South of the wall end (z > 5) the yards meet: the ending.
 * All built in code (no downloaded models, no AI images).
 */
import * as THREE from 'three';
import { house, tree } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const WALL = { x: 0, z0: -16, z1: 5, h: 2.4, t: 0.4 };
export const BOYS_SCHOOL = new THREE.Vector3(-11, 0, -11);
export const GIRLS_SCHOOL = new THREE.Vector3(11, 0, -11);
export const FOUNTAIN = new THREE.Vector3(8.5, 0, -1.5);
export const PILLOWS = new THREE.Vector3(13.0, 0, 2.5);
export const ROCKET = new THREE.Vector3(13.0, 0, -5.0);
export const PHOTO_WALL = new THREE.Vector3(3.0, 0, -6.5);
export const PARTY = new THREE.Vector3(0, 0, 10);

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

const sky = () =>
	canvasTex(64, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#5f9fe2');
		gr.addColorStop(0.5, '#a8cff2');
		gr.addColorStop(1, '#f6e8d2');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});

const signTex = (text: string, bg: string, fg: string) =>
	canvasTex(512, 128, (g, w, h) => {
		g.fillStyle = bg;
		g.fillRect(0, 0, w, h);
		g.strokeStyle = '#ffffff';
		g.lineWidth = 10;
		g.strokeRect(6, 6, w - 12, h - 12);
		g.fillStyle = fg;
		g.font = 'bold 64px Fredoka, sans-serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(text, w / 2, h / 2 + 4);
	});

const brickTex = () =>
	canvasTex(256, 128, (g, w, h) => {
		g.fillStyle = '#b85c3c';
		g.fillRect(0, 0, w, h);
		g.strokeStyle = '#e8d2b8';
		g.lineWidth = 3;
		for (let r = 0; r < 8; r++) {
			const y = (r * h) / 8;
			g.beginPath();
			g.moveTo(0, y);
			g.lineTo(w, y);
			g.stroke();
			for (let c = 0; c < 8; c++) {
				const x = ((c + (r % 2) * 0.5) * w) / 8;
				g.beginPath();
				g.moveTo(x, y);
				g.lineTo(x, y + h / 8);
				g.stroke();
			}
		}
	});

/** the old photo: two young R6 kids at a school dance (drawn in code) */
const photoTex = () =>
	canvasTex(256, 192, (g, w, h) => {
		g.fillStyle = '#e9dcc0';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#c8b48e';
		g.fillRect(10, 10, w - 20, h - 20);
		// garland
		for (let i = 0; i < 9; i++) {
			g.fillStyle = ['#d46a8a', '#e8c547', '#6aa6d4'][i % 3];
			g.beginPath();
			g.moveTo(16 + i * 26, 18);
			g.lineTo(29 + i * 26, 18);
			g.lineTo(22 + i * 26, 34);
			g.fill();
		}
		const kid = (x: number, top: string, hair: string, skirt: boolean) => {
			g.fillStyle = '#f2d35a';
			g.fillRect(x - 14, 60, 28, 26); // head
			g.fillStyle = hair;
			g.fillRect(x - 15, 54, 30, 10);
			if (skirt) {
				g.fillRect(x - 20, 58, 6, 30);
				g.fillRect(x + 14, 58, 6, 30);
			}
			g.fillStyle = '#3a2a20';
			g.fillRect(x - 7, 70, 4, 4);
			g.fillRect(x + 3, 70, 4, 4);
			g.fillStyle = top;
			g.fillRect(x - 18, 88, 36, 40);
			g.fillStyle = skirt ? '#7a4b8e' : '#3a3a48';
			g.fillRect(x - 18, 128, 36, 36);
		};
		kid(98, '#b48acb', '#2a1a12', true);
		kid(158, '#3f6fb0', '#222222', false);
		// sepia wash
		g.fillStyle = 'rgba(150,110,60,0.25)';
		g.fillRect(0, 0, w, h);
	});

export function buildRocket() {
	const g = new THREE.Group();
	const pink = mat(0xff6fae, { roughness: 0.45 });
	const white = mat(0xffffff, { roughness: 0.5 });
	const bodyM = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 4.2, 20), pink);
	bodyM.position.y = 2.6;
	g.add(bodyM);
	const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.4, 20), white);
	band.position.y = 3.4;
	g.add(band);
	const nose = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 20), white);
	nose.position.y = 5.4;
	g.add(nose);
	const win = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16), mat(0x9fd8ff, { emissive: 0x335577, emissiveIntensity: 0.5 }));
	win.rotation.x = Math.PI / 2;
	win.position.set(0, 4.1, 0.7);
	g.add(win);
	for (let i = 0; i < 4; i++) {
		const f = rbox(0.12, 1.3, 0.9, 0.04, mat(0xd94f8f));
		const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
		f.position.set(Math.sin(a) * 0.85, 0.95, Math.cos(a) * 0.85);
		f.rotation.y = a;
		g.add(f);
	}
	// slime drips on the side
	const slime = mat(0xff4fb0, { roughness: 0.2, emissive: 0x551133, emissiveIntensity: 0.3 });
	for (let i = 0; i < 5; i++) {
		const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), slime);
		const a = i * 1.3;
		d.position.set(Math.sin(a) * 0.72, 3.0 + (i % 3) * 0.35, Math.cos(a) * 0.72);
		d.scale.y = 1.6;
		g.add(d);
	}
	// flame (decor, hidden until launch)
	const flame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 16), new THREE.MeshBasicMaterial({ color: 0xffb3e0, transparent: true, opacity: 0.85 }));
	flame.rotation.x = Math.PI;
	flame.position.y = -0.5;
	flame.visible = false;
	flame.userData.decor = true;
	g.add(flame);
	shade(g);
	return { g, flame };
}

export function buildPizzaBox(open = true) {
	const g = new THREE.Group();
	const card = mat(0xd9b07a, { roughness: 0.9 });
	const base = box(0.5, 0.05, 0.5, card);
	base.position.y = 0.025;
	g.add(base);
	const pz = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20), mat(0xf2b544));
	pz.position.y = 0.065;
	g.add(pz);
	for (let i = 0; i < 6; i++) {
		const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), mat(0xc8362e));
		const a = i * 1.05;
		p.position.set(Math.sin(a) * 0.12, 0.085, Math.cos(a) * 0.12);
		g.add(p);
	}
	if (open) {
		const lid = box(0.5, 0.04, 0.5, card);
		lid.position.set(0, 0.25, -0.27);
		lid.rotation.x = -1.3;
		g.add(lid);
	}
	shade(g);
	return g;
}

export function buildBalloon(color = 0x4fa8ff) {
	const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(color, { roughness: 0.25, transparent: true, opacity: 0.9 }));
	m.scale.y = 1.15;
	m.userData.decor = true;
	return m;
}

export function buildWig() {
	const g = new THREE.Group();
	const hm = mat(0x7a4b2e, { roughness: 0.7 });
	const top = rbox(1.04, 0.3, 1.04, 0.12, hm);
	top.position.y = 0.36;
	g.add(top);
	for (const x of [-0.5, 0.5]) {
		const side = rbox(0.14, 0.95, 0.7, 0.06, hm);
		side.position.set(x, -0.05, -0.08);
		g.add(side);
	}
	const back = rbox(0.96, 0.95, 0.14, 0.06, hm);
	back.position.set(0, -0.05, -0.5);
	g.add(back);
	const bow = rbox(0.34, 0.16, 0.12, 0.05, mat(0xff4f9a));
	bow.position.set(0.3, 0.56, 0.1);
	g.add(bow);
	shade(g);
	return g;
}

export function buildDisguiseSkirt() {
	const s = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.5, 4, 1), mat(0xff8cc6, { roughness: 0.7 }));
	s.rotation.y = Math.PI / 4;
	s.scale.set(1.35, 1, 0.75);
	s.castShadow = true;
	return s;
}

/** pink fireworks burst (sprites; decor) */
export function buildFireworks(glow: THREE.Texture) {
	const g = new THREE.Group();
	const rng = makeRng(88);
	const sp: { s: THREE.Sprite; d: THREE.Vector3 }[] = [];
	for (let i = 0; i < 60; i++) {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: [0xff6fae, 0xffd1ec, 0xffe066, 0xff9ad2][i % 4], transparent: true, depthWrite: false, fog: false }));
		const d = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize().multiplyScalar(0.6 + rng() * 0.4);
		g.add(s);
		sp.push({ s, d });
	}
	decor(g);
	const update = (k: number) => {
		g.visible = k > 0 && k < 1;
		for (const { s, d } of sp) {
			s.position.copy(d).multiplyScalar(9 * Math.sqrt(k));
			s.position.y -= k * k * 3;
			s.scale.setScalar(2.4 * (1 - k * 0.6));
			(s.material as THREE.SpriteMaterial).opacity = 1 - k;
		}
	};
	return { g, update };
}

export function buildSchools(scene: THREE.Scene) {
	const g = new THREE.Group();
	scene.add(g);
	const rng = makeRng(1818);
	const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ map: sky(), side: THREE.BackSide, fog: false, depthWrite: false }));
	g.add(skyDome);
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), mat(0x86b955, { roughness: 0.95 }));
	grass.rotation.x = -Math.PI / 2;
	grass.position.y = -0.02;
	grass.receiveShadow = true;
	g.add(grass);
	// yards (thin floors)
	const yard = (x: number, w: number, color: number) => {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 34), mat(color, { roughness: 0.9 }));
		m.rotation.x = -Math.PI / 2;
		m.position.set(x, 0.005, -1);
		m.receiveShadow = true;
		g.add(m);
	};
	yard(-9, 18, 0xb8b3a6); // boys: grey, a bit dirty
	yard(9, 18, 0xf2d6dc); // girls: soft pink
	// mud puddles on the boys' side (decor floor)
	for (const [x, z, r] of [[-5, 2, 1.2], [-9, -3, 0.9], [-3.5, -6, 0.8]] as const) {
		const p = new THREE.Mesh(new THREE.CircleGeometry(r, 20), mat(0x7a6a52, { roughness: 0.3 }));
		p.rotation.x = -Math.PI / 2;
		p.position.set(x, 0.012, z);
		p.userData.decor = true;
		g.add(p);
	}
	// the wall
	const bt = brickTex();
	bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
	bt.repeat.set(10, 1.2);
	const wall = rbox(WALL.t, WALL.h, WALL.z1 - WALL.z0, 0.05, mat(0xffffff, { map: bt, roughness: 0.9 }));
	wall.position.set(WALL.x, WALL.h / 2, (WALL.z0 + WALL.z1) / 2);
	wall.name = 'wall';
	g.add(wall);
	const cap = box(WALL.t + 0.16, 0.12, WALL.z1 - WALL.z0 + 0.1, mat(0xe8d2b8));
	cap.position.set(WALL.x, WALL.h + 0.06, (WALL.z0 + WALL.z1) / 2);
	g.add(cap);
	// schools
	const boys = house(12, 6, 6.2, 0x4f7fc9, 0x2a3f6a, 0x5a3a22, 2);
	boys.g.position.copy(BOYS_SCHOOL);
	g.add(boys.g);
	const girls = house(12, 6, 6.2, 0xff9cc9, 0xc8487f, 0xffffff, 2);
	girls.g.position.copy(GIRLS_SCHOOL);
	g.add(girls.g);
	const sign = (p: THREE.Vector3, text: string, bg: string) => {
		const s = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshStandardMaterial({ map: signTex(text, bg, '#ffffff'), roughness: 0.6 }));
		s.position.copy(p).add(new THREE.Vector3(0, 5.6, 3.08));
		s.userData.decor = true;
		g.add(s);
	};
	sign(BOYS_SCHOOL, 'SEKOLAH COWOK', '#2a4f9a');
	sign(GIRLS_SCHOOL, 'SEKOLAH CEWEK', '#d94f8f');
	// boys' side mess: trash bags, an old tyre, flies (decor sprites)
	const trash = mat(0x2b2b33, { roughness: 0.5 });
	for (const [x, z] of [[-14.5, -6], [-15.2, -5.2], [-6.5, -7.6]] as const) {
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), trash);
		b.scale.y = 0.85;
		b.position.set(x, 0.38, z);
		g.add(b);
	}
	const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.18, 10, 20), mat(0x1a1a1a));
	tyre.rotation.x = Math.PI / 2;
	tyre.position.set(-13, 0.18, 3.5);
	g.add(tyre);
	const flyM = new THREE.MeshBasicMaterial({ color: 0x111111 });
	const flies: THREE.Mesh[] = [];
	for (let i = 0; i < 14; i++) {
		const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), flyM);
		f.userData.decor = true;
		f.userData.ph = rng() * 6.28;
		f.userData.c = new THREE.Vector3(i < 7 ? -14.8 : -6.5, 1.0, i < 7 ? -5.6 : -7.6);
		g.add(f);
		flies.push(f);
	}
	// girls' side: chocolate fountain (3 tiers)
	const choc = mat(0x6b3a1e, { roughness: 0.25 });
	const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.6, 28), mat(0xffd1e3, { roughness: 0.5 }));
	fBase.position.copy(FOUNTAIN).setY(0.3);
	g.add(fBase);
	const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.05, 28), choc);
	pool.position.copy(FOUNTAIN).setY(0.61);
	g.add(pool);
	for (const [y, r] of [[1.2, 0.9], [1.8, 0.6], [2.3, 0.35]] as const) {
		const tier = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.18, 24), mat(0xffd1e3, { roughness: 0.5 }));
		tier.position.copy(FOUNTAIN).setY(y);
		g.add(tier);
		const ch = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.04, 24), choc);
		ch.position.copy(FOUNTAIN).setY(y + 0.1);
		g.add(ch);
	}
	const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 12), mat(0xffd1e3));
	stem.position.copy(FOUNTAIN).setY(1.5);
	g.add(stem);
	// flowing curtains of chocolate (decor, animated)
	const curtains: THREE.Mesh[] = [];
	for (const [y, r] of [[0.95, 0.88], [1.55, 0.58], [2.07, 0.34]] as const) {
		const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.45, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x7a4422, roughness: 0.2, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
		c.position.copy(FOUNTAIN).setY(y);
		c.userData.decor = true;
		g.add(c);
		curtains.push(c);
	}
	// nap corner: soft mat, pillows, a canopy (posts at the back only)
	const matM = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 4), mat(0xbfe3ff, { roughness: 0.9 }));
	matM.position.copy(PILLOWS).setY(0.06);
	g.add(matM);
	const pillowCols = [0xffffff, 0xffc8e1, 0xfff0a8, 0xc9e8ff, 0xe6d0ff];
	for (let i = 0; i < 16; i++) {
		const p = rbox(0.8, 0.28, 0.55, 0.12, mat(pillowCols[i % 5], { roughness: 0.9 }));
		p.position.set(PILLOWS.x - 2 + (i % 5) * 1.0 + (rng() - 0.5) * 0.2, 0.26 + Math.floor(i / 5) * 0.12, PILLOWS.z - 1.4 + Math.floor(i / 5) * 0.9);
		p.rotation.y = (rng() - 0.5) * 0.8;
		p.userData.decor = true;
		g.add(p);
	}
	for (const x of [-2.4, 2.4]) {
		const post = box(0.12, 3.0, 0.12, mat(0xffffff));
		post.position.set(PILLOWS.x + x, 1.5, PILLOWS.z - 2.0);
		g.add(post);
	}
	const canopy = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshStandardMaterial({ color: 0xffb3d6, side: THREE.DoubleSide, roughness: 0.8 }));
	canopy.rotation.x = -Math.PI / 2 + 0.35;
	canopy.position.set(PILLOWS.x, 3.0, PILLOWS.z - 1.0);
	canopy.userData.decor = true;
	g.add(canopy);
	// rocket pad + rocket
	const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.3, 24), mat(0x9a9aa8));
	pad.position.copy(ROCKET).setY(0.15);
	g.add(pad);
	const rocket = buildRocket();
	rocket.g.position.copy(ROCKET).setY(0.3);
	g.add(rocket.g);
	// old photo wall (free-standing board facing +z)
	const board = rbox(4.6, 2.8, 0.25, 0.05, mat(0xf7e7ef));
	board.position.copy(PHOTO_WALL).setY(1.75);
	g.add(board);
	const frameM = mat(0x8a5a3a);
	const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: photoTex(), roughness: 0.7 }));
	ph.position.copy(PHOTO_WALL).add(new THREE.Vector3(0, 1.85, 0.15));
	ph.userData.decor = true;
	g.add(ph);
	const fr = box(1.78, 1.38, 0.06, frameM);
	fr.position.copy(PHOTO_WALL).add(new THREE.Vector3(0, 1.85, 0.12));
	g.add(fr);
	for (const x of [-1.6, 1.6]) {
		const small = box(0.8, 0.6, 0.06, frameM);
		small.position.copy(PHOTO_WALL).add(new THREE.Vector3(x, 2.15, 0.12));
		g.add(small);
		const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.46), mat(x < 0 ? 0xd9c4a0 : 0xc9b8a8));
		pic.position.copy(PHOTO_WALL).add(new THREE.Vector3(x, 2.15, 0.16));
		pic.userData.decor = true;
		g.add(pic);
	}
	for (const x of [-2.0, 2.0]) {
		const leg = box(0.14, 0.4, 0.4, frameM);
		leg.position.copy(PHOTO_WALL).add(new THREE.Vector3(x, 0.2, 0));
		g.add(leg);
	}
	// party table for the ending (south, across the wall line), hidden until then
	const party = new THREE.Group();
	const top = rbox(9, 0.12, 1.4, 0.04, mat(0xffffff, { roughness: 0.7 }));
	top.position.y = 0.86;
	party.add(top);
	const cloth = box(9.05, 0.3, 1.45, mat(0x7fb8ff));
	cloth.position.y = 0.72;
	cloth.userData.decor = true;
	party.add(cloth);
	for (const x of [-4.2, 4.2]) for (const z of [-0.55, 0.55]) {
		const l = box(0.1, 0.8, 0.1, mat(0xdddddd));
		l.position.set(x, 0.4, z);
		party.add(l);
	}
	for (let i = 0; i < 6; i++) {
		const pb = buildPizzaBox();
		pb.position.set(-3.75 + i * 1.5, 0.92, 0);
		party.add(pb);
	}
	party.position.copy(PARTY);
	party.visible = false;
	g.add(party);
	// trees and a fence around
	for (let i = 0; i < 18; i++) {
		const tr = tree(rng);
		const a = (i / 18) * Math.PI * 2;
		tr.g.position.set(Math.cos(a) * 30, 0, Math.sin(a) * 26 - 2);
		tr.g.scale.setScalar(1.3 + rng() * 0.5);
		decor(tr.g);
		g.add(tr.g);
	}
	// bunting on the girls' building (decor)
	for (let i = 0; i < 12; i++) {
		const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 3), mat([0xff6fae, 0xffe066, 0x9fd8ff][i % 3]));
		fl.rotation.x = Math.PI;
		fl.position.set(GIRLS_SCHOOL.x - 5.5 + i, 4.6, GIRLS_SCHOOL.z + 3.2);
		fl.userData.decor = true;
		g.add(fl);
	}
	shade(g);
	skyDome.castShadow = skyDome.receiveShadow = false;
	const update = (t: number) => {
		for (const f of flies) {
			const p = f.userData.ph as number;
			const c = f.userData.c as THREE.Vector3;
			f.position.set(c.x + Math.sin(t * 5 + p) * 0.6, c.y + Math.sin(t * 7 + p * 2) * 0.3, c.z + Math.cos(t * 4 + p) * 0.6);
		}
		curtains.forEach((c, i) => (c.rotation.y = t * (0.6 + i * 0.2)));
	};
	return { g, update, rocket, party, skyDome };
}
