/**
 * EP020 set: your bedroom (x -5..5, z -4.5..4.5, open to the front and the sky) with the
 * hallway behind the right-hand door (x 5..11). Beds, tape line, cardboard wall, closet
 * and the small props are built here; everything that moves is returned for the director.
 */
import * as THREE from 'three';
import { box, canvasTex, mat, rbox } from './util';

export const ROOM = { x0: -6, x1: 6.8, z0: -4.5, z1: 4.5, h: 3.6 };
export const DOOR = { z0: 1.0, z1: 3.0 };
export const BED = { w: 1.6, l: 3.2, top: 0.6 };
export const REX_BED = new THREE.Vector3(-4.4, 0, -2.8);
export const ADIK_BED = new THREE.Vector3(1.6, 0, -2.8);
export const ADIK_BED_PUSHED = new THREE.Vector3(-2.8, 0, -2.8);
export const CLOSET = { x0: 2.6, x1: 6.8, z0: -4.5, z1: -2.7, h: 3.3, seat: 0.4 };
export const HALL_BED = new THREE.Vector3(9.9, 0, 1.4);

const shade = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).isMesh ? ((m.castShadow = true), (m.receiveShadow = true)) : 0));
const decor = (o: THREE.Object3D) => o.traverse((m) => (m.userData.decor = true));

export function buildBed(color: number, blanket: number) {
	const g = new THREE.Group();
	const wood = mat(0xb07a48, { roughness: 0.8 });
	const frame = rbox(BED.w, 0.22, BED.l, 0.05, wood);
	frame.position.set(0, 0.11, 0);
	g.add(frame);
	const top = new THREE.Group(); // upper frame, mattress, pillow, blanket (soft: decor)
	const rim = rbox(BED.w, 0.2, BED.l, 0.05, wood);
	rim.position.set(0, 0.32, 0);
	top.add(rim);
	const matt = rbox(BED.w - 0.1, 0.18, BED.l - 0.1, 0.06, mat(0xf4f1ea, { roughness: 0.9 }));
	matt.position.y = 0.51;
	top.add(matt);
	const pillow = rbox(1.1, 0.16, 0.5, 0.07, mat(0xffffff, { roughness: 0.9 }));
	pillow.position.set(0, 0.66, -BED.l / 2 + 0.4);
	top.add(pillow);
	const blank = rbox(BED.w - 0.04, 0.08, BED.l * 0.55, 0.04, mat(blanket, { roughness: 0.9 }));
	blank.position.set(0, 0.63, BED.l * 0.2);
	top.add(blank);
	decor(top);
	g.add(top);
	const head = rbox(BED.w, 1.15, 0.12, 0.05, mat(color, { roughness: 0.7 }));
	head.position.set(0, 0.575, -BED.l / 2 - 0.02);
	g.add(head);
	shade(g);
	return { g, blanket: blank };
}

export function buildCat() {
	const g = new THREE.Group();
	const fur = mat(0xf29a3a, { roughness: 0.8 });
	const body = rbox(0.5, 0.26, 0.3, 0.08, fur);
	body.position.set(0, 0.13, 0);
	g.add(body);
	const head = new THREE.Group();
	head.position.set(0.32, 0.18, 0);
	const hm = rbox(0.28, 0.24, 0.26, 0.07, fur);
	head.add(hm);
	for (const z of [-0.08, 0.08]) {
		const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), fur);
		ear.position.set(0, 0.16, z);
		head.add(ear);
		const eye = box(0.02, 0.012, 0.06, mat(0x111111)); // closed eyes (asleep)
		eye.position.set(0.141, 0.03, z * 0.85);
		head.add(eye);
	}
	const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), mat(0x5a1a1a));
	mouth.rotation.y = Math.PI / 2;
	mouth.position.set(0.142, -0.06, 0);
	head.add(mouth);
	g.add(head);
	const tail = rbox(0.4, 0.06, 0.06, 0.02, fur);
	tail.position.set(-0.4, 0.06, 0.1);
	tail.rotation.y = 0.5;
	g.add(tail);
	shade(g);
	decor(g);
	return { g, head, mouth, body };
}

const letterTex = (s: string, color: string) =>
	canvasTex(128, 128, (g, w, h) => {
		g.clearRect(0, 0, w, h);
		g.font = '700 100px Fredoka, Arial Black, sans-serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.lineWidth = 12;
		g.strokeStyle = '#10131c';
		g.strokeText(s, w / 2, h / 2 + 4);
		g.fillStyle = color;
		g.fillText(s, w / 2, h / 2 + 4);
	});

/** floating "Z"s over a sleeper; update(t, k, at) */
export function buildZzz(color = '#ffffff') {
	const tex = letterTex('Z', color);
	const g = new THREE.Group();
	const zs = [0, 1, 2].map(() => {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
		g.add(s);
		return s;
	});
	decor(g);
	const update = (t: number, k: number, size = 0.5) => {
		g.visible = k > 0.01;
		zs.forEach((s, i) => {
			const ph = (t * 0.6 + i / 3) % 1;
			s.position.set(Math.sin(ph * 5 + i) * 0.15 + ph * 0.5, ph * 1.2, 0);
			s.scale.setScalar(size * (0.5 + ph));
			(s.material as THREE.SpriteMaterial).opacity = k * Math.sin(Math.PI * ph);
		});
	};
	return { g, update };
}

export function buildCardboard() {
	const g = new THREE.Group();
	const boxes: THREE.Mesh[] = [];
	const m = mat(0xc89a62, { roughness: 0.95 });
	const tape = mat(0xe8d6a8, { roughness: 0.8 });
	for (let row = 0; row < 3; row++) {
		const off = row === 1 ? 0.45 : 0;
		for (let i = 0; i < 8; i++) {
			const z = -3.6 + off + 0.45 + i * 0.9;
			if (z > 3.6) continue;
			const b = rbox(0.6, 0.68, 0.88, 0.03, m);
			b.position.set(0, 0.34 + row * 0.7, z);
			const t = box(0.62, 0.06, 0.2, tape);
			t.position.y = 0.32;
			t.userData.decor = true;
			b.add(t);
			b.userData.row = row;
			b.userData.z = z;
			g.add(b);
			boxes.push(b);
		}
	}
	shade(g);
	return { g, boxes };
}

export function buildSuitcase() {
	const g = new THREE.Group();
	const b = rbox(0.55, 0.75, 0.25, 0.05, mat(0x8a3a5a));
	b.position.y = 0.375;
	g.add(b);
	const h = box(0.25, 0.05, 0.05, mat(0x222222));
	h.position.y = 0.78;
	g.add(h);
	shade(g);
	return g;
}

export function buildPillow(color = 0xffffff) {
	const p = rbox(0.8, 0.5, 0.22, 0.09, mat(color, { roughness: 0.9 }));
	shade(p);
	return p;
}

export function buildSnack() {
	const g = new THREE.Group();
	const b = rbox(0.3, 0.42, 0.12, 0.04, mat(0xe8443a));
	g.add(b);
	const lbl = box(0.22, 0.12, 0.125, mat(0xffd23a));
	lbl.position.y = 0.02;
	g.add(lbl);
	shade(g);
	return g;
}

export function buildTapeRoll() {
	const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.05, 8, 18), mat(0xf4f4f4));
	shade(r);
	return r;
}

export function buildRoom(scene: THREE.Scene) {
	const g = new THREE.Group();
	scene.add(g);
	const wall = mat(0xa8d8f0, { roughness: 0.9 });
	const hallWall = mat(0xf2e2c4, { roughness: 0.9 });
	const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(0x86b955, { roughness: 1 }));
	ground.rotation.x = -Math.PI / 2;
	ground.position.y = -0.03;
	ground.receiveShadow = true;
	g.add(ground);
	const floor = box(12.8, 0.04, 9, mat(0xc79a6a, { roughness: 0.85 }));
	floor.position.set(0.4, -0.02, 0);
	g.add(floor);
	const hfloor = box(6, 0.04, 13.5, mat(0xd9b88a, { roughness: 0.85 }));
	hfloor.position.set(9.9, -0.02, 2.25);
	g.add(hfloor);
	// rug (decor)
	const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), mat(0x7fb3e8, { roughness: 1 }));
	rug.rotation.x = -Math.PI / 2;
	rug.position.set(-1.4, 0.005, 2.2);
	rug.userData.decor = true;
	g.add(rug);
	// walls
	const back = box(13.0, ROOM.h, 0.12, wall);
	back.position.set(0.4, ROOM.h / 2, ROOM.z0 - 0.06);
	g.add(back);
	const left = box(0.12, ROOM.h, 9, wall);
	left.position.set(ROOM.x0 - 0.06, ROOM.h / 2, 0);
	g.add(left);
	const r1 = box(0.12, ROOM.h, DOOR.z0 - ROOM.z0, wall);
	r1.position.set(ROOM.x1 + 0.06, ROOM.h / 2, (ROOM.z0 + DOOR.z0) / 2);
	g.add(r1);
	const r2 = box(0.12, ROOM.h, ROOM.z1 - DOOR.z1, wall);
	r2.position.set(ROOM.x1 + 0.06, ROOM.h / 2, (ROOM.z1 + DOOR.z1) / 2);
	g.add(r2);
	const lint = box(0.12, ROOM.h - 3.0, DOOR.z1 - DOOR.z0, wall);
	lint.position.set(ROOM.x1 + 0.06, 3.0 + (ROOM.h - 3.0) / 2, (DOOR.z0 + DOOR.z1) / 2);
	g.add(lint);
	// hallway walls
	const hb = box(6.2, ROOM.h, 0.12, hallWall);
	hb.position.set(9.9, ROOM.h / 2, ROOM.z0 - 0.06);
	g.add(hb);
	const hr = box(0.12, ROOM.h, 13.5, hallWall);
	hr.position.set(12.96, ROOM.h / 2, 2.25);
	g.add(hr);
	// hallway: picture frames, a plant, a far door (decor)
	for (const z of [-1.5, 4.5]) {
		const fr = box(0.06, 0.8, 1.0, mat(0x6a4a2a));
		fr.position.set(12.88, 2.0, z);
		const pic = box(0.02, 0.6, 0.8, mat(z < 0 ? 0xffc04a : 0x7fd0a0));
		pic.position.x = -0.03;
		fr.add(pic);
		fr.userData.decor = true;
		pic.userData.decor = true;
		g.add(fr);
	}
	const far = box(0.06, 2.8, 1.4, mat(0xffffff));
	far.position.set(12.88, 1.4, 7.4);
	far.userData.decor = true;
	g.add(far);
	// window on the back wall (day / night faces swap)
	const winDay = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 192, (c, w, h) => {
		const gr = c.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#7cc0ff');
		gr.addColorStop(1, '#d6efff');
		c.fillStyle = gr;
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#ffffff';
		c.beginPath();
		c.arc(70, 70, 26, 0, 7);
		c.arc(100, 64, 32, 0, 7);
		c.arc(130, 72, 24, 0, 7);
		c.fill();
	}) }));
	winDay.position.set(-1.2, 2.2, ROOM.z0 + 0.01);
	const winNight = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 192, (c, w, h) => {
		c.fillStyle = '#0f1a3a';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#fff6c8';
		c.beginPath();
		c.arc(180, 60, 26, 0, 7);
		c.fill();
		c.fillStyle = '#0f1a3a';
		c.beginPath();
		c.arc(194, 52, 24, 0, 7);
		c.fill();
		c.fillStyle = '#ffffff';
		for (const [x, y] of [[40, 40], [90, 120], [140, 30], [60, 150], [210, 140]]) c.fillRect(x, y, 4, 4);
	}) }));
	winNight.position.copy(winDay.position);
	const frame = box(2.0, 1.5, 0.08, mat(0xffffff));
	frame.position.set(-1.2, 2.2, ROOM.z0 - 0.02);
	g.add(frame, winDay, winNight);
	for (const o of [winDay, winNight, frame]) o.userData.decor = true;
	// curtains (decor, sway)
	const curtains = [-1, 1].map((s) => {
		const c = box(0.5, 1.7, 0.05, mat(0xffd27a, { roughness: 0.9 }));
		c.position.set(-1.2 + s * 1.15, 2.15, ROOM.z0 + 0.06);
		c.userData.decor = true;
		g.add(c);
		return c;
	});
	// desk + lamp on the left wall
	const desk = rbox(0.9, 0.9, 2.0, 0.04, mat(0xb07a48));
	desk.position.set(-5.5, 0.45, 2.6);
	g.add(desk);
	const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 16, 1, true), mat(0xffe680, { emissive: 0xffd040, emissiveIntensity: 0.8, side: THREE.DoubleSide }));
	lamp.position.set(-5.5, 1.35, 2.0);
	lamp.userData.decor = true;
	g.add(lamp);
	const lampPole = box(0.05, 0.4, 0.05, mat(0x333333));
	lampPole.position.set(-5.5, 1.1, 2.0);
	lampPole.userData.decor = true;
	g.add(lampPole);
	const lampLight = new THREE.PointLight(0xffc060, 0, 9, 1.6);
	lampLight.position.set(-5.3, 1.6, 2.0);
	g.add(lampLight);
	// posters (decor)
	for (const [x, c] of [[-3.2, 0x2865e8], [4.7, 0xff6fae]] as [number, number][]) {
		const p = box(1.0, 1.3, 0.03, mat(c));
		p.position.set(x, 2.3, ROOM.z0 + 0.02);
		if (x > 0) p.position.y = 3.45; // above the closet: a small one
		if (x > 0) p.scale.set(0.6, 0.15, 1);
		p.userData.decor = true;
		g.add(p);
	}
	// the closet: sides, top, base, a shelf with folded clothes, cushion seat inside
	const cw = mat(0xe8d2a8, { roughness: 0.8 });
	const cl = new THREE.Group();
	for (const x of [CLOSET.x0 + 0.05, CLOSET.x1 - 0.05]) {
		const s = box(0.1, CLOSET.h, CLOSET.z1 - CLOSET.z0, cw);
		s.position.set(x, CLOSET.h / 2, (CLOSET.z0 + CLOSET.z1) / 2);
		cl.add(s);
	}
	const ctop = box(CLOSET.x1 - CLOSET.x0, 0.1, CLOSET.z1 - CLOSET.z0, cw);
	ctop.position.set((CLOSET.x0 + CLOSET.x1) / 2, CLOSET.h - 0.05, (CLOSET.z0 + CLOSET.z1) / 2);
	cl.add(ctop);
	const cin = box(CLOSET.x1 - CLOSET.x0 - 0.2, 0.02, CLOSET.z1 - CLOSET.z0, mat(0x9a7a5a));
	cin.position.set((CLOSET.x0 + CLOSET.x1) / 2, 0.01, (CLOSET.z0 + CLOSET.z1) / 2);
	cl.add(cin);
	const cushion = rbox(CLOSET.x1 - CLOSET.x0 - 0.3, CLOSET.seat, 0.9, 0.08, mat(0x8a7ad8, { roughness: 0.95 }));
	cushion.position.set((CLOSET.x0 + CLOSET.x1) / 2, CLOSET.seat / 2, CLOSET.z0 + 0.5);
	cl.add(cushion);
	const shelf = box(CLOSET.x1 - CLOSET.x0 - 0.2, 0.06, 1.0, cw);
	shelf.position.set((CLOSET.x0 + CLOSET.x1) / 2, 3.0, CLOSET.z0 + 0.55);
	cl.add(shelf);
	for (let i = 0; i < 5; i++) {
		const f = rbox(0.6, 0.18, 0.5, 0.04, mat([0xe8443a, 0x2865e8, 0xffd23a, 0x4fbf5a, 0xffffff][i]));
		f.position.set(CLOSET.x0 + 0.6 + i * 0.75, 3.12, CLOSET.z0 + 0.5);
		f.userData.decor = true;
		cl.add(f);
	}
	g.add(cl);
	// closet doors (hinged at the outer edges, open towards the room)
	const doorM = mat(0xd9bf90, { roughness: 0.8 });
	const half = (CLOSET.x1 - CLOSET.x0) / 2;
	const doors = [-1, 1].map((s) => {
		const pivot = new THREE.Group();
		pivot.position.set(s < 0 ? CLOSET.x0 : CLOSET.x1, 0, CLOSET.z1 + 0.04);
		const d = box(half - 0.02, CLOSET.h - 0.15, 0.06, doorM);
		d.position.set(-s * (half / 2), (CLOSET.h - 0.15) / 2 + 0.05, 0);
		const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(0xc8a040, { metalness: 0.6 }));
		knob.position.set(-s * (half / 2 - 0.2), 0, 0.06);
		knob.userData.decor = true;
		d.add(knob);
		pivot.add(d);
		shade(pivot);
		return pivot;
	});
	// light from inside the closet at night (a small torch)
	const cLight = new THREE.PointLight(0xfff0c0, 0, 6, 1.5);
	cLight.position.set(4.7, 2.4, -3.2);
	g.add(cLight);
	// tape line on the floor
	const tape = box(0.14, 0.012, 7.6, mat(0xffffff, { roughness: 0.6 }));
	tape.position.set(0, 0.006, 0);
	tape.userData.decor = true;
	g.add(tape);
	shade(g);
	const update = (t: number, night: number, lampOn: number, closetLight: number) => {
		curtains.forEach((c, i) => (c.rotation.x = Math.sin(t * 1.2 + i) * 0.03));
		winDay.visible = night < 0.5;
		winNight.visible = night >= 0.5;
		lampLight.intensity = lampOn * 6;
		cLight.intensity = closetLight * 5;
	};
	return { g, update, doors, tape };
}
