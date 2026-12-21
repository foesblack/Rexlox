/**
 * EP019 sets, all built in code: the yellow school bus (open windows, seats, driver's
 * cab), the road with scenery that scrolls past (the bus stands still, the world moves),
 * and the police station with balloons where the bus stops.
 * World: bus centred at the origin, front towards -z. Floor y 0.
 */
import * as THREE from 'three';
import { house, tree } from './sets';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const BUS = { x0: -2.75, x1: 2.75, z0: -9.2, z1: 9.2, h: 3.6 };
export const SEAT_TOP = 0.75;
/** passenger seats (face -z): left/right columns, rows */
export const ROWS = [-3.6, -1.2, 1.2, 3.6, 6.0];
export const SEAT_X = 1.75;
export const FRONT_SEAT = new THREE.Vector3(1.75, 0, -5.6); // the thief ends up tied here
export const DRIVER_SEAT = new THREE.Vector3(-1.75, 0, -7.4);
export const BACK_BENCH_Z = 8.3;
/** police station (final position, right of the bus) */
export const STATION = new THREE.Vector3(17, 0, -2);

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

const textTex = (text: string, bg: string, fg: string, w = 512, h = 128, size = 60) =>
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

/** the thief's ski mask: front at u 0.5 (thetaStart π), eye holes not quite level */
export function buildMask() {
	const tex = canvasTex(512, 256, (g, w, h) => {
		g.fillStyle = '#1d1d24';
		g.fillRect(0, 0, w, h);
		g.strokeStyle = '#2c2c36';
		g.lineWidth = 6;
		for (let y = 12; y < h; y += 22) {
			g.beginPath();
			g.moveTo(0, y);
			g.lineTo(w, y);
			g.stroke();
		}
		const hole = (x: number, y: number, rx: number, ry: number) => {
			g.fillStyle = '#e0ac69';
			g.beginPath();
			g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
			g.fill();
		};
		hole(222, 112, 22, 20); // left eye
		hole(292, 104, 30, 26); // right eye (cut bigger, a bit higher)
		hole(262, 182, 26, 12); // mouth
		g.fillStyle = '#16110c';
		g.beginPath();
		g.arc(224, 114, 9, 0, Math.PI * 2);
		g.arc(292, 107, 10, 0, Math.PI * 2);
		g.fill();
	});
	const m = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, 0.98, 40, 1, false, Math.PI, Math.PI * 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
	m.position.y = 0.5;
	const top = new THREE.Mesh(new THREE.SphereGeometry(0.535, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x1d1d24, { roughness: 0.9 }));
	top.scale.y = 0.35;
	top.position.y = 0.49;
	m.add(top);
	const g = new THREE.Group();
	g.add(m);
	shade(g);
	return g;
}

export function buildRope() {
	const g = new THREE.Group();
	const rm = mat(0xe8d9a8, { roughness: 0.9 });
	const loops: THREE.Mesh[] = [];
	for (let i = 0; i < 4; i++) {
		const l = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 6, 28), rm);
		l.rotation.x = Math.PI / 2;
		l.scale.set(1, 0.62, 1);
		l.position.y = 1.0 + i * 0.22;
		g.add(l);
		loops.push(l);
	}
	decor(g);
	return { g, loops };
}

export function buildLunchbox(color = 0x4fa8ff) {
	const g = new THREE.Group();
	const b = rbox(0.5, 0.28, 0.36, 0.05, mat(color));
	g.add(b);
	const lid = rbox(0.52, 0.06, 0.38, 0.03, mat(0xffffff));
	lid.position.y = 0.16;
	g.add(lid);
	shade(g);
	return g;
}

export function buildBroom() {
	const g = new THREE.Group();
	const stick = box(0.06, 1.8, 0.06, mat(0x9a6a3a));
	stick.position.y = 0.9;
	g.add(stick);
	const head = rbox(0.55, 0.3, 0.14, 0.04, mat(0xd8b65a));
	head.position.y = 0.05;
	g.add(head);
	shade(g);
	return g;
}

export function buildRadio() {
	const g = new THREE.Group();
	const b = rbox(0.18, 0.32, 0.1, 0.03, mat(0x222228));
	g.add(b);
	const ant = box(0.03, 0.2, 0.03, mat(0x111111));
	ant.position.set(0.05, 0.25, 0);
	g.add(ant);
	shade(g);
	return g;
}

function buildBus() {
	const g = new THREE.Group();
	const yellow = mat(0xf6c32c, { roughness: 0.55 });
	const black = mat(0x1e1e22, { roughness: 0.6 });
	const inner = mat(0xe8e0cc, { roughness: 0.9 });
	const L = BUS.z1 - BUS.z0;
	const floor = box(5.4, 0.04, L, mat(0x5a5f68, { roughness: 0.9 }));
	floor.position.set(0, 0.02, 0);
	floor.name = 'bus-floor';
	g.add(floor);
	const roof = rbox(5.8, 0.22, L + 0.3, 0.08, yellow);
	roof.position.set(0, BUS.h + 0.11, 0);
	g.add(roof);
	const ceiling = box(5.3, 0.02, L - 0.2, inner);
	ceiling.position.set(0, BUS.h - 0.01, 0);
	ceiling.userData.decor = true;
	g.add(ceiling);
	// side walls: lower panel, top strip, pillars (door gap front right)
	for (const side of [-1, 1]) {
		const x = side * (BUS.x1 - 0.06);
		const z0 = side > 0 ? -6.8 : BUS.z0;
		const low = box(0.14, 1.5, BUS.z1 - z0, yellow);
		low.position.set(x, 0.75, (BUS.z1 + z0) / 2);
		g.add(low);
		const stripe = box(0.16, 0.14, BUS.z1 - z0, black);
		stripe.position.set(x + side * 0.01, 1.1, (BUS.z1 + z0) / 2);
		stripe.userData.decor = true;
		g.add(stripe);
		const top = box(0.14, 0.6, L, yellow);
		top.position.set(x, 3.3, 0);
		g.add(top);
		for (const z of [-9.05, -6.75, -4.4, -2.0, 0.4, 2.8, 5.2, 7.6, 9.05]) {
			if (side > 0 && z > -8.7 && z < -6.8) continue;
			const p = box(0.14, 1.5, 0.22, yellow);
			p.position.set(x, 2.25, z);
			g.add(p);
		}
	}
	// door frame (front right)
	const door = box(0.08, 3.0, 0.06, black);
	door.position.set(BUS.x1 - 0.06, 1.5, -8.7);
	g.add(door);
	// front: dashboard + windshield frame, sign
	const front = box(5.5, 1.3, 0.16, yellow);
	front.position.set(0, 0.65, BUS.z0 + 0.08);
	g.add(front);
	const dash = box(5.2, 0.25, 0.5, black);
	dash.position.set(0, 1.2, BUS.z0 + 0.35);
	g.add(dash);
	const ftop = box(5.5, 0.6, 0.16, yellow);
	ftop.position.set(0, 3.3, BUS.z0 + 0.08);
	g.add(ftop);
	const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.5), new THREE.MeshStandardMaterial({ map: textTex('BUS SEKOLAH', '#1e1e22', '#f6c32c'), roughness: 0.6 }));
	sign.position.set(0, 3.3, BUS.z0 - 0.01);
	sign.rotation.y = Math.PI;
	sign.userData.decor = true;
	g.add(sign);
	for (const x of [-1.9, 1.9]) {
		const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), mat(0xfff6cc, { emissive: 0xffeeaa, emissiveIntensity: 0.6 }));
		lamp.position.set(x, 0.7, BUS.z0 - 0.01);
		lamp.rotation.y = Math.PI;
		lamp.userData.decor = true;
		g.add(lamp);
	}
	// back
	const back = box(5.5, 1.5, 0.16, yellow);
	back.position.set(0, 0.75, BUS.z1 - 0.08);
	g.add(back);
	const btop = box(5.5, 0.6, 0.16, yellow);
	btop.position.set(0, 3.3, BUS.z1 - 0.08);
	g.add(btop);
	// side banner (right): the trip
	const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.15), new THREE.MeshStandardMaterial({ map: textTex('KARYAWISATA:\nKANTOR POLISI', '#ffffff', '#c8362e', 1024, 268, 104), roughness: 0.6 }));
	banner.position.set(BUS.x1 + 0.05, 0.72, 2.0);
	banner.rotation.y = Math.PI / 2;
	banner.userData.decor = true;
	g.add(banner);
	// wheels (decor)
	for (const x of [-2.8, 2.8])
		for (const z of [-6.0, 6.0]) {
			const w = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.4, 20), black);
			w.rotation.z = Math.PI / 2;
			w.position.set(x, 0.45, z);
			w.userData.decor = true;
			g.add(w);
		}
	// seats
	const seatM = mat(0x2f7a4a, { roughness: 0.8 });
	const seat = (x: number, z: number, w: number) => {
		const b = rbox(w, SEAT_TOP, 0.9, 0.06, seatM);
		b.position.set(x, SEAT_TOP / 2, z);
		g.add(b);
		const r = rbox(w, 1.3, 0.18, 0.06, seatM);
		r.position.set(x, SEAT_TOP + 0.65, z + 0.66);
		g.add(r);
	};
	for (const z of ROWS) for (const x of [-SEAT_X, SEAT_X]) seat(x, z, 1.5);
	seat(FRONT_SEAT.x, FRONT_SEAT.z, 1.5);
	seat(DRIVER_SEAT.x, DRIVER_SEAT.z, 1.4);
	seat(0, BACK_BENCH_Z, 5.0);
	// steering wheel
	const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 24), black);
	wheel.position.set(DRIVER_SEAT.x, 1.6, -8.45);
	wheel.rotation.x = -0.5;
	wheel.userData.decor = true;
	g.add(wheel);
	// grab rail (decor)
	const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L - 2, 8), mat(0xcccccc, { metalness: 0.6, roughness: 0.3 }));
	rail.rotation.x = Math.PI / 2;
	rail.position.set(0.9, 3.35, 0.5);
	rail.userData.decor = true;
	g.add(rail);
	shade(g);
	return g;
}

function buildStation() {
	const g = new THREE.Group();
	const h = house(10, 7, 4.6, 0xf2f4f8, 0x24365c, 0x24365c, 1);
	h.g.rotation.y = -Math.PI / 2; // door faces -x (towards the road)
	g.add(h.g);
	const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.0), new THREE.MeshStandardMaterial({ map: textTex('KANTOR POLISI', '#24365c', '#ffffff'), roughness: 0.6 }));
	sign.rotation.y = -Math.PI / 2;
	sign.position.set(-3.56, 4.0, 0);
	sign.userData.decor = true;
	g.add(sign);
	const welcome = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.8), new THREE.MeshStandardMaterial({ map: textTex('SELAMAT DATANG, PRAMUKA!', '#ffe066', '#c8362e', 1024, 128, 64), roughness: 0.6, side: THREE.DoubleSide }));
	welcome.rotation.y = -Math.PI / 2;
	welcome.position.set(-3.58, 3.1, 0);
	welcome.userData.decor = true;
	g.add(welcome);
	// balloon bunches (decor)
	const rng = makeRng(19);
	for (const z of [-4.2, 4.2]) {
		for (let i = 0; i < 7; i++) {
			const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat([0xff6fae, 0x4fa8ff, 0xffe066, 0x6fdc8c][i % 4], { roughness: 0.3 }));
			b.scale.y = 1.15;
			b.position.set(-3.8 + (rng() - 0.5) * 0.6, 4.4 + rng() * 1.2, z + (rng() - 0.5) * 1.0);
			b.userData.decor = true;
			b.userData.base = b.position.clone();
			g.add(b);
		}
	}
	// flag pole
	const pole = box(0.12, 6, 0.12, mat(0xdddddd));
	pole.position.set(-6.5, 3, -6.0);
	g.add(pole);
	const flagR = box(0.02, 0.5, 1.2, mat(0xd8282c));
	flagR.position.set(-6.5, 5.6, -5.4);
	flagR.userData.decor = true;
	g.add(flagR);
	const flagW = box(0.02, 0.5, 1.2, mat(0xffffff));
	flagW.position.set(-6.5, 5.1, -5.4);
	flagW.userData.decor = true;
	g.add(flagW);
	// paved yard between the road and the station
	const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 22), mat(0xcfc8bb, { roughness: 0.95 }));
	yard.rotation.x = -Math.PI / 2;
	yard.position.set(-7, 0.006, 0);
	yard.receiveShadow = true;
	g.add(yard);
	shade(g);
	return g;
}

/** distance driven at time t (bus stands still while the world moves) */
export function makeDrive(tStart: number, tSlow: number, tStop: number, v = 12) {
	const dt = 1 / 120;
	const tab: number[] = [0];
	const speed = (t: number) => {
		const a = Math.min(1, Math.max(0, (t - tStart) / 2));
		const b = Math.min(1, Math.max(0, (t - tSlow) / (tStop - tSlow)));
		return v * a * a * (3 - 2 * a) * (1 - b * b * (3 - 2 * b));
	};
	for (let t = dt; t <= tStop + 1; t += dt) tab.push(tab[tab.length - 1] + speed(t) * dt);
	const at = (t: number) => tab[Math.max(0, Math.min(tab.length - 1, Math.round(t / dt)))];
	return { at, total: at(tStop + 0.5), speed };
}

export function buildWorld(scene: THREE.Scene, total: number) {
	const g = new THREE.Group();
	scene.add(g);
	const rng = makeRng(1919);
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(0x86b955, { roughness: 0.95 }));
	grass.rotation.x = -Math.PI / 2;
	grass.position.y = -0.02;
	grass.receiveShadow = true;
	g.add(grass);
	const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 1400), mat(0x4a4d55, { roughness: 0.9 }));
	road.rotation.x = -Math.PI / 2;
	road.position.y = -0.01;
	road.receiveShadow = true;
	g.add(road);
	for (const x of [-5.2, 5.2]) {
		const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1400), mat(0xb9b4aa, { roughness: 0.9 }));
		s.rotation.x = -Math.PI / 2;
		s.position.set(x, -0.005, 0);
		s.receiveShadow = true;
		g.add(s);
	}
	const bus = buildBus();
	g.add(bus);
	// scrolling scenery (decor: it moves)
	const scroll = new THREE.Group();
	g.add(scroll);
	for (let z = 60; z > -total - 80; z -= 6) {
		const d = box(0.25, 0.02, 2.4, mat(0xffffff));
		d.position.set(-0.0, 0.0, z);
		d.position.x = 4.0; // lane edge (right of the bus)
		scroll.add(d);
		const d2 = d.clone();
		d2.position.x = -4.0;
		scroll.add(d2);
	}
	for (let z = 50; z > -total - 70; z -= 11) {
		for (const side of [-1, 1]) {
			if (side > 0 && Math.abs(z + total) < 26) continue; // room for the station
			const tr = tree(rng);
			tr.g.position.set(side * (8.5 + rng() * 4), 0, z + rng() * 4);
			tr.g.scale.setScalar(1.2 + rng() * 0.5);
			scroll.add(tr.g);
		}
	}
	const cols = [0xf4a261, 0x9fd8ff, 0xffd1e3, 0xc9e8a0, 0xe0c3fc];
	for (let z = 30; z > -total - 60; z -= 28) {
		for (const side of [-1, 1]) {
			if (side > 0 && Math.abs(z + total) < 34) continue;
			const hs = house(7, 6, 3.6, cols[Math.floor(rng() * 5)], 0x8a3a2a, 0x5a3a22, 1);
			hs.g.position.set(side * 19, 0, z);
			hs.g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
			scroll.add(hs.g);
		}
	}
	shade(scroll);
	decor(scroll);
	const station = buildStation();
	g.add(station);
	station.position.copy(STATION);
	const balloons: THREE.Mesh[] = [];
	station.traverse((o) => o.userData.base && balloons.push(o as THREE.Mesh));
	shade(bus);
	/** d = distance driven; the station arrives at d = total */
	const update = (t: number, d: number) => {
		scroll.position.z = d;
		station.position.z = STATION.z + d - total;
		station.visible = total - d < 160;
		balloons.forEach((b, i) => {
			const p = b.userData.base as THREE.Vector3;
			b.position.set(p.x + Math.sin(t * 1.3 + i) * 0.05, p.y + Math.sin(t * 1.7 + i * 2) * 0.08, p.z);
		});
	};
	return { g, bus, update, station };
}
