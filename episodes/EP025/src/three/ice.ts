/**
 * EP025 props, all built in code: a see-through ice block (melts), the lab where you study
 * for sixty years (desk, books, flasks, window that turns day/night, wall calendar), the
 * empty medicine bottle, the glowing cure, and the white moustache for grandpa Rexlox.
 */
import * as THREE from 'three';
import { textTex } from './props';
import { box, mat, rbox } from './util';

export const LAB = new THREE.Vector3(-300, 0, 0);
export const DESK = LAB.clone().add(new THREE.Vector3(-1.6, 0, -3.0));
export const DESK_TOP = 0.86;
export const CHAIR = LAB.clone().add(new THREE.Vector3(-1.6, 0, -1.75));
export const CHAIR_SEAT = 0.55;
export const PEDESTAL = LAB.clone().add(new THREE.Vector3(2.4, 0, -2.2));
export const PED_H = 0.3;
export const ICE = { w: 1.35, h: 2.35, d: 1.15 };

/** ice block, origin at its bottom centre; set(melt 0..1) */
export function buildIce() {
	const g = new THREE.Group();
	const m = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.42, depthWrite: false, emissive: 0x9ad8ff, emissiveIntensity: 0.12 });
	const body = rbox(ICE.w, ICE.h, ICE.d, 0.08, m);
	body.position.y = ICE.h / 2;
	body.renderOrder = 2;
	g.add(body);
	const em = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
	const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(ICE.w, ICE.h, ICE.d)), em);
	edges.position.y = ICE.h / 2;
	g.add(edges);
	// frosty streaks
	const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
	for (let i = 0; i < 3; i++) {
		const s = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.9 - i * 0.2), sm);
		s.position.set(-0.4 + i * 0.18, 1.6 - i * 0.25, ICE.d / 2 + 0.01);
		s.rotation.z = 0.5;
		g.add(s);
	}
	g.traverse((o) => (o.userData.decor = true));
	const set = (melt: number) => {
		const k = Math.max(0.001, 1 - melt);
		body.scale.y = edges.scale.y = k;
		body.position.y = edges.position.y = (ICE.h * k) / 2;
		m.opacity = 0.42 * Math.min(1, k * 1.6);
		em.opacity = 0.55 * k;
		sm.opacity = 0.35 * k;
		g.visible = melt < 0.999;
	};
	return { g, set };
}

/** the lab room at LAB (open toward +z); update(night 0..1, year) */
export function buildLab(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(LAB);
	scene.add(g);
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(0xd9d4cc, { roughness: 0.85 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	floor.userData.decor = true;
	g.add(floor);
	const wallM = mat(0xe8eef2, { roughness: 0.9 });
	const back = box(14, 4, 0.2, wallM);
	back.position.set(0, 2, -4.6);
	g.add(back);
	for (const x of [-5.2, 5.2]) {
		const w = box(0.2, 4, 10, wallM);
		w.position.set(x, 2, 0.4);
		g.add(w);
	}
	const base = box(14, 0.3, 0.05, mat(0x9aa3ab));
	base.position.set(0, 0.15, -4.48);
	g.add(base);
	// window: sky turns day <-> night
	const skyM = new THREE.MeshBasicMaterial({ color: 0x9fd0f5 });
	const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), skyM);
	win.position.set(0.6, 2.4, -4.49);
	g.add(win);
	const moonM = new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0 });
	const moon = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), moonM);
	moon.position.set(1.2, 2.75, -4.48);
	g.add(moon);
	const sunM = new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 1 });
	const sunD = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), sunM);
	sunD.position.set(0.0, 2.7, -4.48);
	g.add(sunD);
	const frameM = mat(0x8a6a4a);
	for (const [w, h, x, y] of [
		[2.4, 0.12, 0.6, 3.2],
		[2.4, 0.12, 0.6, 1.6],
		[0.12, 1.7, -0.5, 2.4],
		[0.12, 1.7, 1.7, 2.4],
		[0.08, 1.5, 0.6, 2.4],
	] as const) {
		const f = box(w, h, 0.1, frameM);
		f.position.set(x, y, -4.45);
		g.add(f);
	}
	// desk + chair + lamp
	const wood = mat(0x9a6a44, { roughness: 0.7 });
	const dl = DESK.clone().sub(LAB);
	const top = rbox(2.6, 0.1, 1.1, 0.03, wood);
	top.position.set(dl.x, DESK_TOP - 0.05, dl.z);
	g.add(top);
	for (const [x, z] of [
		[-1.2, -0.45],
		[1.2, -0.45],
		[-1.2, 0.45],
		[1.2, 0.45],
	]) {
		const l = box(0.1, DESK_TOP - 0.1, 0.1, wood);
		l.position.set(dl.x + x, (DESK_TOP - 0.1) / 2, dl.z + z);
		g.add(l);
	}
	const cl = CHAIR.clone().sub(LAB);
	const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, CHAIR_SEAT, 14), mat(0x3a6ea5, { roughness: 0.6 }));
	seat.position.set(cl.x, CHAIR_SEAT / 2, cl.z);
	g.add(seat);
	const lampM = mat(0xfff2c8, { emissive: 0xffd28a, emissiveIntensity: 0.2 });
	const lampArm = box(0.06, 0.7, 0.06, mat(0x2a2a30));
	lampArm.position.set(dl.x + 1.0, DESK_TOP + 0.35, dl.z - 0.3);
	g.add(lampArm);
	const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 16, 1, true), lampM);
	shade.position.set(dl.x + 1.0, DESK_TOP + 0.75, dl.z - 0.2);
	g.add(shade);
	const lamp = new THREE.PointLight(0xffd8a0, 0, 6, 1.6);
	lamp.position.set(dl.x + 0.9, DESK_TOP + 0.6, dl.z);
	g.add(lamp);
	// books: piles grow with the years
	const bookCols = [0xe8443a, 0x3b8de8, 0x4fbf5a, 0xf2a93b, 0xb46ae8, 0x2a2a30];
	const books: THREE.Mesh[] = [];
	for (let p = 0; p < 4; p++)
		for (let i = 0; i < 9; i++) {
			const b = box(0.42, 0.09, 0.3, mat(bookCols[(p * 3 + i) % bookCols.length], { roughness: 0.7 }));
			b.position.set(dl.x - 1.05 + p * 0.46 + (i % 2) * 0.02, DESK_TOP + 0.045 + i * 0.09, dl.z - 0.38);
			b.rotation.y = (i % 3) * 0.08 - 0.08;
			g.add(b);
			books.push(b);
		}
	// open book in front of the chair
	const page = box(0.6, 0.04, 0.4, mat(0xfafafa));
	page.position.set(dl.x, DESK_TOP + 0.02, dl.z + 0.25);
	g.add(page);
	// flasks + shelf
	const shelf = box(3.0, 0.1, 0.5, wood);
	shelf.position.set(-3.2, 1.9, -4.25);
	g.add(shelf);
	const fcols = [0x7ee08a, 0x7ab8f0, 0xf07ab8, 0xf0d07a, 0xa07af0];
	for (let i = 0; i < 6; i++) {
		const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.34, 12), new THREE.MeshStandardMaterial({ color: fcols[i % 5], transparent: true, opacity: 0.8, roughness: 0.15 }));
		f.position.set(-4.3 + i * 0.42, 2.12, -4.2);
		g.add(f);
	}
	const shelf2 = box(3.0, 0.1, 0.5, wood);
	shelf2.position.set(-3.2, 1.0, -4.25);
	g.add(shelf2);
	for (let i = 0; i < 10; i++) {
		const b = box(0.12, 0.5, 0.36, mat(bookCols[i % 6]));
		b.position.set(-4.4 + i * 0.26, 1.3, -4.2);
		g.add(b);
	}
	// pedestal for the ice
	const pl = PEDESTAL.clone().sub(LAB);
	const ped = rbox(1.8, PED_H, 1.6, 0.05, mat(0x9aa3ab, { roughness: 0.5 }));
	ped.position.set(pl.x, PED_H / 2, pl.z);
	g.add(ped);
	// wall calendar with the year count
	const calM = new THREE.MeshStandardMaterial({ map: textTex('TAHUN\n1', '#ffffff', '#c0282d', 256, 320, 74), roughness: 0.8 });
	const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), calM);
	cal.position.set(-1.4, 2.5, -4.48);
	g.add(cal);
	const calTex = new Map<number, THREE.Texture>([[1, calM.map!]]);
	g.traverse((o) => {
		o.castShadow = o !== floor && o !== win;
		o.receiveShadow = true;
	});
	const cDay = new THREE.Color(0x9fd0f5);
	const cNight = new THREE.Color(0x101a40);
	let shownBooks = books.length;
	const update = (night: number, year: number, nBooks: number) => {
		skyM.color.copy(cDay).lerp(cNight, night);
		moonM.opacity = night;
		sunM.opacity = 1 - night;
		lampM.emissiveIntensity = 0.2 + 2.5 * night;
		lamp.intensity = 4 * night;
		const y = Math.max(1, Math.round(year));
		if (!calTex.has(y)) calTex.set(y, textTex(`TAHUN\n${y}`, '#ffffff', '#c0282d', 256, 320, 74));
		calM.map = calTex.get(y)!;
		if (nBooks !== shownBooks) {
			books.forEach((b, i) => (b.visible = (i % 9) < nBooks));
			shownBooks = nBooks;
		}
	};
	return { g, update };
}

/** empty medicine bottle */
export function buildBottle() {
	const g = new THREE.Group();
	const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0xd88a3a, transparent: true, opacity: 0.6, roughness: 0.2 }));
	b.position.y = 0.12;
	g.add(b);
	const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14), mat(0xffffff));
	cap.position.y = 0.27;
	g.add(cap);
	const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.1, 14, 1, true), mat(0xffffff));
	lab.position.y = 0.12;
	g.add(lab);
	return g;
}

/** glowing cure flask; glow(k) */
export function buildCure() {
	const g = new THREE.Group();
	const m = new THREE.MeshStandardMaterial({ color: 0x7ef0a0, emissive: 0x4fe08a, emissiveIntensity: 0.6, transparent: true, opacity: 0.85, roughness: 0.15 });
	const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), m);
	ball.position.y = 0.13;
	g.add(ball);
	const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 12), m);
	neck.position.y = 0.3;
	g.add(neck);
	const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.05, 10), mat(0x9a6a44));
	cork.position.y = 0.39;
	g.add(cork);
	const light = new THREE.PointLight(0x7ef0a0, 0, 3, 1.5);
	light.position.y = 0.15;
	g.add(light);
	const glow = (k: number) => {
		m.emissiveIntensity = 0.6 + 2.4 * k;
		light.intensity = 3 * k;
	};
	return { g, glow };
}

/** white moustache + small beard (child of a head, face toward +z) */
export function buildMoustache() {
	const g = new THREE.Group();
	const m = mat(0xf4f4f0, { roughness: 0.8 });
	for (const s of [-1, 1]) {
		const half = rbox(0.24, 0.08, 0.06, 0.03, m);
		half.position.set(s * 0.12, 0, 0);
		half.rotation.z = s * -0.25;
		g.add(half);
	}
	const beard = rbox(0.34, 0.16, 0.06, 0.04, m);
	beard.position.set(0, -0.3, -0.02);
	g.add(beard);
	return g;
}
