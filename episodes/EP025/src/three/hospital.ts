/**
 * EP022 set, built in code: Nenek's hospital room (bed, breathing machine with its power
 * cable, wall socket, nurse-call button, bedside table, two chairs, hinged door) and the
 * hallway outside with a socket shelf (where the phone ends up charging).
 * Room x -6..6, z -5..5, door in the right wall (x 6) at z 1..3; hallway x 6.1..10.
 */
import * as THREE from 'three';
import { box, canvasTex, mat, rbox } from './util';

export const ROOM = { x0: -6, x1: 6, z0: -5, z1: 5, h: 3.6 };
export const DOOR = { z0: 0.6, z1: 3.4 };
export const BED = { x: -1.2, z: -2.0, w: 1.4, l: 3.2, top: 0.85 };
export const MACHINE = new THREE.Vector3(0.35, 0, -3.5);
export const SOCKET = new THREE.Vector3(1.6, 0.5, -4.88);
export const BUTTON = new THREE.Vector3(4.3, 1.35, -4.88);
export const TABLE = new THREE.Vector3(-2.7, 0, -3.9);
export const CHAIR_A = new THREE.Vector3(1.3, 0, -0.2); // Rex, faces -x
export const CHAIR_B = new THREE.Vector3(-1.2, 0, 0.95); // cousin, faces -z
export const CHAIR_SEAT = 0.5;
export const HALL_SHELF = new THREE.Vector3(9.85, 1.0, -0.5);

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

function wall(w: number, h: number, d: number, color: number, x: number, z: number, y0 = 0) {
	const m = box(w, h, d, mat(color, { roughness: 0.9 }));
	m.position.set(x, y0 + h / 2, z);
	m.receiveShadow = true;
	return m;
}

function chair(color: number) {
	const g = new THREE.Group();
	const seat = rbox(0.7, 0.1, 0.7, 0.03, mat(color));
	seat.position.y = CHAIR_SEAT - 0.05;
	g.add(seat);
	for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
		const l = box(0.06, CHAIR_SEAT - 0.1, 0.06, mat(0x9aa4ae, { metalness: 0.5, roughness: 0.4 }));
		l.position.set(x, (CHAIR_SEAT - 0.1) / 2, z);
		g.add(l);
	}
	const back = rbox(0.7, 0.6, 0.08, 0.03, mat(color));
	back.position.set(0, CHAIR_SEAT + 0.35, -0.33);
	g.add(back);
	shade(g);
	return g;
}

export function buildMask() {
	const g = new THREE.Group();
	const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.2, transparent: true, opacity: 0.75 }));
	m.rotation.x = Math.PI / 2;
	g.add(m);
	decor(g);
	return g;
}
export function buildPhone() {
	const g = new THREE.Group();
	g.add(rbox(0.18, 0.32, 0.03, 0.02, mat(0x1d1d24)));
	const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.27), new THREE.MeshBasicMaterial({ color: 0x8fd3ff, toneMapped: false }));
	sc.position.z = 0.017;
	g.add(sc);
	return g;
}
export function buildBowl() {
	const g = new THREE.Group();
	const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.12, 16, 1, true), mat(0xffffff, { side: THREE.DoubleSide }));
	b.position.y = 0.06;
	g.add(b);
	const por = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 16), mat(0xf4ecd2));
	por.position.y = 0.1;
	g.add(por);
	const sp = box(0.03, 0.02, 0.24, mat(0xc8ccd2, { metalness: 0.6 }));
	sp.position.set(0.05, 0.13, 0.05);
	sp.rotation.x = -0.4;
	g.add(sp);
	return g;
}

/** a cable (decor) between two points with a sag; call set(a, b) every frame */
export function buildCable(color = 0x2a2a30) {
	const m = new THREE.Mesh(new THREE.BufferGeometry(), mat(color, { roughness: 0.6 }));
	m.userData.decor = true;
	m.castShadow = true;
	const set = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.4, floorY = 0.02) => {
		const mid = a.clone().lerp(b, 0.5);
		mid.y = Math.max(floorY, Math.min(a.y, b.y) - sag);
		const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(mid, 0.5).setY(Math.max(floorY, (a.y + mid.y) / 2 - sag * 0.2)), mid, mid.clone().lerp(b, 0.5).setY(Math.max(floorY, (b.y + mid.y) / 2 - sag * 0.2)), b]);
		m.geometry.dispose();
		m.geometry = new THREE.TubeGeometry(c, 24, 0.022, 6, false);
	};
	return { m, set };
}

export function buildRoom(scene: THREE.Scene) {
	const g = new THREE.Group();
	scene.add(g);
	const floorM = mat(0xdfe6e8, { roughness: 0.7 });
	const fl = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 10), floorM);
	fl.position.set(0, -0.05, 0);
	fl.receiveShadow = true;
	g.add(fl);
	const hall = new THREE.Mesh(new THREE.BoxGeometry(4, 0.1, 12), mat(0xc8d0d4, { roughness: 0.7 }));
	hall.position.set(8.1, -0.05, 0);
	hall.receiveShadow = true;
	g.add(hall);
	const wc = 0xd6ecea;
	g.add(wall(12, ROOM.h, 0.2, wc, 0, ROOM.z0 - 0.1));
	g.add(wall(0.2, ROOM.h, 10, wc, ROOM.x0 - 0.1, 0));
	g.add(wall(0.2, ROOM.h, DOOR.z0 - ROOM.z0, wc, ROOM.x1 + 0.1, (ROOM.z0 + DOOR.z0) / 2));
	g.add(wall(0.2, ROOM.h, ROOM.z1 - DOOR.z1, wc, ROOM.x1 + 0.1, (DOOR.z1 + ROOM.z1) / 2));
	g.add(wall(0.2, ROOM.h - 3.25, DOOR.z1 - DOOR.z0, wc, ROOM.x1 + 0.1, (DOOR.z0 + DOOR.z1) / 2, 3.25));
	g.add(wall(0.2, ROOM.h, 12, 0xe8ecee, 10.1, 0));
	// window (sky changes: day / evening)
	const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, toneMapped: false }));
	sky.position.set(2.8, 2.0, ROOM.z0 + 0.01);
	sky.userData.decor = true;
	g.add(sky);
	const wf = rbox(2.8, 1.7, 0.06, 0.03, mat(0xffffff));
	wf.position.set(2.8, 2.0, ROOM.z0 - 0.02);
	decor(wf);
	g.add(wf);
	const curtain = rbox(0.7, 2.2, 0.08, 0.03, mat(0x8fc8c0, { roughness: 0.95 }));
	curtain.position.set(4.6, 1.9, ROOM.z0 + 0.12);
	decor(curtain);
	g.add(curtain);
	// door (hinge at z DOOR.z1, opens into the room)
	const doorPivot = new THREE.Group();
	doorPivot.position.set(ROOM.x1 + 0.26, 0, DOOR.z1);
	const door = rbox(0.08, 2.9, DOOR.z1 - DOOR.z0 - 0.04, 0.03, mat(0x9ab4c4));
	door.position.set(0, 1.45, -(DOOR.z1 - DOOR.z0) / 2);
	doorPivot.add(door);
	const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xd0d4d8, { metalness: 0.7 }));
	knob.position.set(-0.08, 1.05, -1.75);
	doorPivot.add(knob);
	decor(doorPivot);
	shade(doorPivot);
	g.add(doorPivot);
	// hospital bed
	const bed = new THREE.Group();
	const frame = rbox(BED.w, 0.5, BED.l, 0.04, mat(0xc0c8d0, { metalness: 0.4, roughness: 0.5 }));
	frame.position.y = 0.25;
	bed.add(frame);
	const soft = new THREE.Group();
	const matt = rbox(BED.w - 0.06, 0.32, BED.l - 0.06, 0.06, mat(0xf4f6f8, { roughness: 0.9 }));
	matt.position.y = 0.66;
	soft.add(matt);
	const pillow = rbox(1.0, 0.18, 0.5, 0.07, mat(0xffffff, { roughness: 0.9 }));
	pillow.position.set(0, 0.9, -BED.l / 2 + 0.35);
	soft.add(pillow);
	const blanket = rbox(BED.w - 0.02, 0.08, BED.l * 0.55, 0.04, mat(0x8fc8e8, { roughness: 0.9 }));
	blanket.position.set(0, 0.86, BED.l * 0.2);
	soft.add(blanket);
	decor(soft);
	bed.add(soft);
	const head = rbox(BED.w, 1.1, 0.1, 0.04, mat(0xc0c8d0, { metalness: 0.4 }));
	head.position.set(0, 0.85, -BED.l / 2 - 0.05);
	bed.add(head);
	const rail = rbox(0.05, 0.3, 1.0, 0.02, mat(0xc0c8d0, { metalness: 0.5 }));
	rail.position.set(BED.w / 2 + 0.03, 1.0, -0.4);
	decor(rail);
	bed.add(rail);
	bed.position.set(BED.x, 0, BED.z);
	shade(bed);
	g.add(bed);
	// breathing machine on a cart
	const mach = new THREE.Group();
	const cart = rbox(0.8, 1.0, 0.6, 0.04, mat(0xe8ecee));
	cart.position.y = 0.5;
	mach.add(cart);
	const unit = rbox(0.75, 0.55, 0.5, 0.05, mat(0xf4f6f8));
	unit.position.y = 1.28;
	mach.add(unit);
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 160, (c, w, h) => {
		c.fillStyle = '#0b1a14';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#3cff8a';
		c.lineWidth = 6;
		c.beginPath();
		c.moveTo(0, h * 0.6);
		for (const [x, y] of [[60, 0.6], [80, 0.2], [100, 0.85], [120, 0.6], [200, 0.6], [215, 0.35], [230, 0.6], [256, 0.6]]) c.lineTo(x, h * y);
		c.stroke();
	}) }));
	scr.position.set(0, 1.3, 0.26);
	mach.add(scr);
	const off = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: 0x0a0c10 }));
	off.position.set(0, 1.3, 0.261);
	mach.add(off);
	const label = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.14), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 120, (c, w, h) => {
		c.fillStyle = '#2f7fe0';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#fff';
		c.font = 'bold 70px Fredoka, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('MESIN NAPAS', w / 2, h / 2 + 4);
	}) }));
	label.position.set(0, 0.85, 0.31);
	mach.add(label);
	mach.position.copy(MACHINE);
	mach.rotation.y = -0.5;
	for (const o of [scr, off, label]) o.userData.decor = true;
	shade(mach);
	g.add(mach);
	const port = new THREE.Vector3(0.3, 0.3, -0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5).add(MACHINE);
	const tubeEnd = new THREE.Vector3(-0.36, 1.3, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5).add(MACHINE);
	// wall socket + nurse call button
	const sock = rbox(0.24, 0.3, 0.04, 0.02, mat(0xffffff));
	sock.position.copy(SOCKET);
	decor(sock);
	g.add(sock);
	const callPanel = rbox(0.34, 0.44, 0.05, 0.02, mat(0xffffff));
	callPanel.position.copy(BUTTON);
	decor(callPanel);
	g.add(callPanel);
	const callBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xe8443a, emissive: 0xe8443a, emissiveIntensity: 0.2 }));
	callBtn.rotation.x = Math.PI / 2;
	callBtn.position.copy(BUTTON).add(new THREE.Vector3(0, 0, 0.05));
	callBtn.userData.decor = true;
	g.add(callBtn);
	const sockLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 120, (c, w, h) => {
		c.fillStyle = '#e8443a';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#fff';
		c.font = 'bold 66px Fredoka, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('SUSTER', w / 2, h / 2 + 4);
	}) }));
	sockLabel.position.copy(BUTTON).add(new THREE.Vector3(0, 0.36, 0.03));
	sockLabel.userData.decor = true;
	g.add(sockLabel);
	// bedside table + chairs
	const tbl = new THREE.Group();
	const tt = rbox(0.9, 0.08, 0.6, 0.03, mat(0xc8b090));
	tt.position.y = 0.8;
	tbl.add(tt);
	const tb = rbox(0.8, 0.76, 0.5, 0.03, mat(0xe8ecee));
	tb.position.y = 0.38;
	tbl.add(tb);
	tbl.position.copy(TABLE);
	shade(tbl);
	g.add(tbl);
	const flowers = new THREE.Group();
	const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.25, 10), mat(0x6fb8e8));
	vase.position.y = 0.125;
	flowers.add(vase);
	for (let i = 0; i < 5; i++) {
		const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat([0xf46bbe, 0xffd23a, 0xe8443a][i % 3]));
		f.position.set(Math.sin(i * 1.3) * 0.08, 0.32 + (i % 2) * 0.05, Math.cos(i * 1.3) * 0.08);
		flowers.add(f);
	}
	flowers.position.copy(TABLE).add(new THREE.Vector3(-0.2, 0.84, 0));
	decor(flowers);
	g.add(flowers);
	const chA = chair(0x4ab8b0);
	chA.position.copy(CHAIR_A);
	chA.rotation.y = -Math.PI / 2;
	g.add(chA);
	const chB = chair(0x4ab8b0);
	chB.position.copy(CHAIR_B);
	chB.rotation.y = Math.PI;
	g.add(chB);
	// hallway shelf with a socket
	const shelf = rbox(0.4, 0.06, 0.8, 0.02, mat(0xc8b090));
	shelf.position.copy(HALL_SHELF);
	g.add(shelf);
	const hs = rbox(0.04, 0.3, 0.24, 0.02, mat(0xffffff));
	hs.position.set(10.0, 1.3, -0.5);
	decor(hs);
	g.add(hs);
	const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 128, (c, w, h) => {
		c.fillStyle = '#ffffff';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#2f7fe0';
		c.font = 'bold 64px Fredoka, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('KAMAR 12', w / 2, h / 2 + 4);
	}) }));
	sign.position.set(ROOM.x1 + 0.22, 2.9, 2.0);
	sign.rotation.y = Math.PI / 2;
	sign.userData.decor = true;
	g.add(sign);

	const update = (o: { on: boolean; door: number; evening: number }) => {
		off.visible = !o.on;
		doorPivot.position.z = DOOR.z1 + o.door * (DOOR.z1 - DOOR.z0 - 0.1); // sliding door (hallway side)
		(sky.material as THREE.MeshBasicMaterial).color.setHex(o.evening > 0.5 ? 0xffb070 : 0xbfe0ff);
	};
	return { g, update, port, tubeEnd };
}
