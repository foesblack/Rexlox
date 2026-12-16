/**
 * Sets for EP009 "1 Juta Langkah" in the 3D style (soft light, rounded parts).
 *  - TOWN  : daytime street along x (road z∈[-3,3]), houses both sides,
 *            hill from x=52 rising to the east, school + gate at x≈30..50.
 *  - CLASS : classroom, built far away at z = 300.
 *  - HOME  : living room + kitchen, built at x = 300.
 * All built from code (no downloaded models), deterministic.
 */
import * as THREE from 'three';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const HILL_X = 52;
export const HILL_SLOPE = 0.16;
export const roadY = (x: number) => (x > HILL_X ? (x - HILL_X) * HILL_SLOPE : 0);

export const CLASS = new THREE.Vector3(0, 0, 300);
export const HOME = new THREE.Vector3(300, 0, 0);

const sky = () =>
	canvasTex(64, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#5c9be0');
		gr.addColorStop(0.55, '#a9cdf0');
		gr.addColorStop(1, '#f3e6cf');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});

function house(w: number, d: number, hgt: number, wall: number, roof: number, door: number, floors = 1) {
	const g = new THREE.Group();
	const wm = mat(wall, { roughness: 0.85 });
	const b = rbox(w, hgt, d, 0.12, wm);
	b.position.y = hgt / 2;
	g.add(b);
	const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, Math.max(w, d) * 0.78, 1.8, 4, 1), mat(roof, { roughness: 0.7 }));
	r.rotation.y = Math.PI / 4;
	r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
	r.position.y = hgt + 0.9;
	r.castShadow = true;
	g.add(r);
	const dr = rbox(1.1, 2.0, 0.12, 0.05, mat(door));
	dr.position.set(-w * 0.2, 1.0, d / 2 + 0.03);
	g.add(dr);
	const winM = mat(0xcfe8ff, { roughness: 0.15, emissive: 0x24384a, emissiveIntensity: 0.4 });
	const frameM = mat(0xffffff);
	const wins: THREE.Mesh[] = [];
	for (let f = 0; f < floors; f++)
		for (const x of floors > 1 || w > 4 ? [w * 0.22, -w * 0.25] : [w * 0.22]) {
			if (f === 0 && x < 0) continue;
			const fr = box(1.25, 1.05, 0.1, frameM);
			fr.position.set(x, 1.55 + f * 2.6, d / 2 + 0.02);
			g.add(fr);
			const wn = box(1.05, 0.85, 0.12, winM);
			wn.position.set(x, 1.55 + f * 2.6, d / 2 + 0.03);
			g.add(wn);
			wins.push(wn);
		}
	return { g, wins };
}

export function tree(rng: () => number) {
	const g = new THREE.Group();
	const tr = rbox(0.4, 2.2, 0.4, 0.08, mat(0x7a5232));
	tr.position.y = 1.1;
	g.add(tr);
	const leaves: THREE.Mesh[] = [];
	const lm = mat(new THREE.Color().setHSL(0.27 + rng() * 0.05, 0.5, 0.36 + rng() * 0.06), { roughness: 0.8 });
	for (let i = 0; i < 3; i++) {
		const l = rbox(1.9 - i * 0.45, 0.9, 1.9 - i * 0.45, 0.25, lm);
		l.position.y = 2.4 + i * 0.75;
		g.add(l);
		leaves.push(l);
	}
	return { g, leaves };
}

export function buildTown(scene: THREE.Scene) {
	const rng = makeRng(9009);
	const town = new THREE.Group();
	scene.add(town);
	const skyM = new THREE.MeshBasicMaterial({ map: sky(), side: THREE.BackSide, fog: false, depthWrite: false });
	const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), skyM);
	scene.add(skyDome);

	const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), mat(0x7fb24f, { roughness: 0.95 }));
	grass.rotation.x = -Math.PI / 2;
	grass.position.set(0, -0.02, 0);
	grass.receiveShadow = true;
	town.add(grass);

	const roadTex = canvasTex(256, 256, (g, w, h) => {
		g.fillStyle = '#4b4f58';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#f2f2f2';
		g.fillRect(0, h / 2 - 5, w * 0.5, 10);
	}, [1, 1]);
	const mkRoad = (x0: number, x1: number) => {
		const len = Math.hypot(x1 - x0, roadY(x1) - roadY(x0));
		const t = roadTex.clone();
		t.needsUpdate = true;
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.repeat.set(len / 6, 1);
		const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 6), mat(0xffffff, { map: t, roughness: 0.9 }));
		m.rotation.x = -Math.PI / 2;
		m.rotation.y = Math.atan2(roadY(x1) - roadY(x0), x1 - x0);
		m.rotation.order = 'YXZ';
		m.rotation.set(-Math.PI / 2, 0, 0);
		const pivot = new THREE.Group();
		pivot.position.set((x0 + x1) / 2, (roadY(x0) + roadY(x1)) / 2 + 0.01, 0);
		pivot.rotation.z = Math.atan2(roadY(x1) - roadY(x0), x1 - x0);
		pivot.add(m);
		m.receiveShadow = true;
		town.add(pivot);
		// sidewalks
		for (const s of [-1, 1]) {
			const sw = rbox(len, 0.2, 2.2, 0.05, mat(0xcfc8ba, { roughness: 0.9 }));
			sw.position.set(0, 0.08, s * 4.1);
			pivot.add(sw);
		}
	};
	mkRoad(-120, HILL_X);
	mkRoad(HILL_X, 120);
	// hill ground under the rising road
	const hill = new THREE.Mesh(new THREE.BoxGeometry(70, 1, 60), mat(0x77a84a, { roughness: 0.95 }));
	hill.position.set(HILL_X + 35, roadY(HILL_X + 35) - 0.55, 0);
	hill.rotation.z = Math.atan(HILL_SLOPE);
	hill.receiveShadow = true;
	town.add(hill);

	const wins: THREE.Mesh[] = [];
	const addHouse = (x: number, z: number, wall: number, roof: number, floors = 1, w = 6, d = 6, face = 1) => {
		const h = house(w, d, floors * 2.6 + 0.6, wall, roof, 0x8a5a3a, floors);
		h.g.position.set(x, roadY(x) - (x > HILL_X ? 0.5 : 0), z);
		h.g.rotation.y = face > 0 ? 0 : Math.PI;
		town.add(h.g);
		wins.push(...h.wins);
		return h.g;
	};
	// north side (z<0) faces +z; south side faces -z
	const REX_HOUSE = addHouse(-20, -10.5, 0xf4e3c1, 0xc0503a, 1, 7);
	const NENEK_HOUSE = addHouse(-11, -10.5, 0xd8ecd0, 0x4f7f9a, 1, 6);
	const H30 = addHouse(-30, -11, 0xf2d0c4, 0x8a4a6a, 2, 6.5);
	// bay window on the 1st floor (the basket lady leans out of it)
	{
		const bm = mat(0xf2d0c4, { roughness: 0.85 });
		const fm = mat(0xffffff);
		const bay = new THREE.Group();
		const fl = rbox(1.9, 0.15, 1.4, 0.03, bm);
		fl.position.set(0, 2.72, 0);
		bay.add(fl);
		const front = rbox(1.9, 0.95, 0.12, 0.03, bm);
		front.position.set(0, 3.2, 0.64);
		bay.add(front);
		for (const s2 of [-1, 1]) {
			const side = rbox(0.12, 0.95, 1.4, 0.03, bm);
			side.position.set(s2 * 0.89, 3.2, 0);
			bay.add(side);
			const post = box(0.12, 1.9, 0.12, fm);
			post.position.set(s2 * 0.89, 4.6, 0.64);
			bay.add(post);
		}
		const sill = box(2.0, 0.08, 0.3, fm);
		sill.position.set(0, 3.7, 0.64);
		bay.add(sill);
		const roofB = rbox(2.1, 0.14, 1.6, 0.04, mat(0x8a4a6a));
		roofB.position.set(0, 5.6, 0.05);
		bay.add(roofB);
		const dark = box(1.66, 2.6, 0.05, mat(0x2a2030, { roughness: 1 }));
		dark.position.set(0, 4.15, -0.66);
		bay.add(dark);
		bay.position.set(1.0, 0, 3.0 + 0.7);
		H30.add(bay);
	}
	addHouse(-39, -11, 0xe8e0f4, 0x3a6a8a, 2, 6.5);
	addHouse(-2, -11, 0xf8f0d8, 0xa0603a, 1, 6);
	addHouse(9, -11, 0xe0f0f4, 0xb04a3a, 2, 6);
	addHouse(-26, 11, 0xf4e8d0, 0x6a8a3a, 1, 6, 6, -1);
	addHouse(-14, 11, 0xdce8f8, 0xc06a3a, 2, 6, 6, -1);
	addHouse(-2, 11, 0xf8e0e0, 0x5a6aa0, 1, 6, 6, -1);
	addHouse(62, 11, 0xf0f0e0, 0xa04a4a, 1, 6, 6, -1);
	addHouse(74, 11, 0xe8f0d8, 0x4a7aa0, 1, 6, 6, -1);
	addHouse(66, -11, 0xf8e8d0, 0x8a5a3a, 1, 6);
	addHouse(80, -11, 0xe0e8f8, 0xb0603a, 1, 6);

	// warung with a stack of cardboard boxes (the cart crashes into them)
	const warung = addHouse(22, 10.5, 0xf8d878, 0x3a8a5a, 1, 6, 5, -1);
	const awn = rbox(6.2, 0.15, 2.2, 0.05, mat(0xe85a4a));
	awn.position.set(0, 2.6, -3.4);
	awn.rotation.x = 0.25;
	warung.add(awn);
	const kardus: THREE.Mesh[] = [];
	const kM = mat(0xc49a62, { roughness: 0.9 });
	for (let i = 0; i < 9; i++) {
		const k = rbox(0.8, 0.6, 0.8, 0.03, kM);
		const row = i < 4 ? 0 : i < 7 ? 1 : 2;
		const col = i < 4 ? i : i < 7 ? i - 4 : i - 7;
		k.position.set(19.6 + col * 0.82 + row * 0.41, 0.3 + row * 0.6 + 0.18, 6.1);
		k.userData.home = k.position.clone();
		town.add(k);
		kardus.push(k);
	}

	// masjid at the west end (Pak RT rides there)
	const masjid = new THREE.Group();
	const mb = rbox(9, 4, 8, 0.15, mat(0xf4f4ec));
	mb.position.y = 2;
	masjid.add(mb);
	const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2f8a5a, { roughness: 0.4 }));
	dome.position.y = 4;
	dome.castShadow = true;
	masjid.add(dome);
	const tower = rbox(1.2, 8, 1.2, 0.1, mat(0xf4f4ec));
	tower.position.set(4.6, 4, 3);
	masjid.add(tower);
	const tcap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 8), mat(0x2f8a5a));
	tcap.position.set(4.6, 8.8, 3);
	masjid.add(tcap);
	masjid.position.set(-56, 0, -12);
	town.add(masjid);

	// school + fence + gate at x 30..50 (north side)
	const school = house(18, 8, 6, 0xf6f0e2, 0xc0503a, 0x7a4a2a, 2);
	school.g.position.set(44, 0, -17);
	town.add(school.g);
	wins.push(...school.wins);
	const sign = canvasTex(512, 128, (g, w, h) => {
		g.fillStyle = '#1f5f8b';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#fff';
		g.font = '700 64px Fredoka, Arial Black, sans-serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText('SD PELITA', w / 2, h / 2 + 4);
	});
	const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), mat(0xffffff, { map: sign }));
	sg.position.set(44, 5.4, -12.9);
	town.add(sg);
	const fenceM = mat(0x5a6a7a, { roughness: 0.5, metalness: 0.2 });
	for (let x = 30; x <= 58; x += 0.6) {
		if (x > 39.5 && x < 43.5) continue;
		const p = box(0.08, 1.4, 0.08, fenceM);
		p.position.set(x, 0.7 + roadY(x), -6.9);
		town.add(p);
	}
	for (const [a, b] of [
		[30, 39.6],
		[43.4, 52],
	]) {
		const rail = box(b - a, 0.08, 0.08, fenceM);
		rail.position.set((a + b) / 2, 1.3, -6.9);
		town.add(rail);
	}
	for (const x of [39.5, 43.5]) {
		const pil = rbox(0.6, 2.6, 0.6, 0.06, mat(0xd8cfc0));
		pil.position.set(x, 1.3, -6.9);
		town.add(pil);
	}
	const gateTop = rbox(4.6, 0.5, 0.4, 0.05, mat(0x1f5f8b));
	gateTop.position.set(41.5, 2.8, -6.9);
	town.add(gateTop);
	const bench = new THREE.Group();
	const bm = mat(0x8a5a3a);
	const seat = rbox(2.2, 0.12, 0.6, 0.03, bm);
	seat.position.y = 0.55;
	bench.add(seat);
	const back = rbox(2.2, 0.5, 0.1, 0.03, bm);
	back.position.set(0, 0.95, -0.27);
	bench.add(back);
	for (const x of [-0.95, 0.95]) {
		const l = box(0.1, 0.55, 0.5, mat(0x3a3a44));
		l.position.set(x, 0.27, 0);
		bench.add(l);
	}
	bench.position.set(34, 0.18, -4.6);
	town.add(bench);

	// trees, lamp posts, fences
	const trees: ReturnType<typeof tree>[] = [];
	for (let x = -60; x < 100; x += 7 + rng() * 5) {
		for (const z of [-6.4, 6.4]) {
			if (rng() < 0.35) continue;
			if (z < 0 && x > 28 && x < 54) continue;
			if (z > 0 && x > 17 && x < 27) continue;
			const t = tree(rng);
			t.g.position.set(x, roadY(x) + (x > HILL_X ? -0.1 : 0.18), z + (z > 0 ? 0.6 : -0.6));
			t.g.scale.setScalar(0.85 + rng() * 0.3);
			town.add(t.g);
			trees.push(t);
		}
	}
	// sayur cart below the two-storey houses (baskets come down from windows)
	const sayur = new THREE.Group();
	const sc = rbox(2.4, 0.9, 1.2, 0.08, mat(0x3a8ac0));
	sc.position.y = 0.9;
	sayur.add(sc);
	for (const [x, c] of [
		[-0.7, 0xe85a3a],
		[0, 0x5ab84a],
		[0.7, 0xf2b630],
	] as const) {
		const v = rbox(0.6, 0.3, 0.8, 0.12, mat(c));
		v.position.set(x, 1.5, 0);
		sayur.add(v);
	}
	for (const x of [-0.9, 0.9]) {
		const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 18), mat(0x222222));
		wh.rotation.x = Math.PI / 2;
		wh.position.set(x, 0.35, 0.65);
		sayur.add(wh);
	}
	sayur.position.set(-30.2, 0.18, -5.0);
	town.add(sayur);
	const baskets: { b: THREE.Group; rope: THREE.Mesh; top: number; x: number }[] = [];
	for (const x of [-29.0]) {
		const b = new THREE.Group();
		const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.35, 12, 1, true), mat(0xc8a060, { side: THREE.DoubleSide }));
		bk.castShadow = true;
		b.add(bk);
		const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), mat(0xeeeeee));
		town.add(rope);
		town.add(b);
		baskets.push({ b, rope, top: 4.15, x });
	}

	// clouds drift slowly (living world)
	const clouds: THREE.Group[] = [];
	const cm = mat(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 });
	for (let i = 0; i < 14; i++) {
		const c = new THREE.Group();
		for (let k = 0; k < 4; k++) {
			const p = rbox(4 + rng() * 4, 1.4 + rng(), 3 + rng() * 2, 0.6, cm);
			p.castShadow = false;
			p.position.set(k * 2.6 - 4, rng() * 0.8, rng() * 2 - 1);
			c.add(p);
		}
		c.position.set(-150 + rng() * 300, 34 + rng() * 14, -80 + rng() * 60);
		c.userData.v = 0.4 + rng() * 0.5;
		c.userData.x0 = c.position.x;
		scene.add(c);
		clouds.push(c);
	}

	const update = (t: number) => {
		for (const c of clouds) c.position.x = ((c.userData.x0 + t * c.userData.v + 150) % 300) - 150;
		for (const tr of trees) for (const [i, l] of tr.leaves.entries()) l.rotation.z = Math.sin(t * 1.3 + tr.g.position.x * 0.7 + i) * 0.03;
	};
	return { town, skyDome, update, kardus, baskets, sayur, bench, wins, REX_HOUSE, NENEK_HOUSE, trees };
}

/** Classroom (at CLASS): blackboard, desks, windows with daylight. */
/** front wall with a doorway at x 2..3.4, ceiling and a soft ceiling light (closed interior) */
function closeRoom(g: THREE.Group, w: number, d: number, h: number, wall: number) {
	const m = mat(wall, { roughness: 0.9 });
	const dx0 = 2, dx1 = 3.4;
	const l = box(w / 2 + dx0, h, 0.3, m);
	l.position.set((-w / 2 + dx0) / 2, h / 2, d / 2);
	g.add(l);
	const r = box(w / 2 - dx1, h, 0.3, m);
	r.position.set((dx1 + w / 2) / 2, h / 2, d / 2);
	g.add(r);
	const top = box(dx1 - dx0, h - 2.4, 0.3, m);
	top.position.set((dx0 + dx1) / 2, 2.4 + (h - 2.4) / 2, d / 2);
	g.add(top);
	const door = rbox(dx1 - dx0 - 0.1, 2.35, 0.08, 0.03, mat(0x8a5a3a));
	door.position.set((dx0 + dx1) / 2, 1.18, d / 2 - 0.12);
	g.add(door);
	const ceil = box(w, 0.2, d, mat(0xfaf6ee, { roughness: 1 }));
	ceil.position.set(0, h + 0.1, 0);
	g.add(ceil);
	const panel = box(2.2, 0.06, 0.8, mat(0xffffff, { emissive: 0xfff4e0, emissiveIntensity: 1.4 }));
	panel.position.set(0, h - 0.03, -1);
	g.add(panel);
	const pl = new THREE.PointLight(0xfff0dc, 14, 18, 1.3);
	pl.position.set(0, h - 0.6, 0);
	g.add(pl);
}

export function buildClass(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(CLASS);
	scene.add(g);
	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(14, 12),
		mat(0xffffff, {
			map: canvasTex(256, 256, (c, w, h) => {
				c.fillStyle = '#d9c3a0';
				c.fillRect(0, 0, w, h);
				c.strokeStyle = '#c2a780';
				c.lineWidth = 4;
				for (let i = 0; i <= 4; i++) {
					c.beginPath();
					c.moveTo(i * 64, 0);
					c.lineTo(i * 64, h);
					c.moveTo(0, i * 64);
					c.lineTo(w, i * 64);
					c.stroke();
				}
			}, [4, 4]),
			roughness: 0.8,
		}),
	);
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	g.add(floor);
	const wallM = mat(0xf2ead8, { roughness: 0.9 });
	const back = box(14, 5, 0.3, wallM);
	back.position.set(0, 2.5, -6);
	g.add(back);
	const left = box(0.3, 5, 12, wallM);
	left.position.set(-7, 2.5, 0);
	g.add(left);
	const right = box(0.3, 5, 12, mat(0xe8dcc4));
	right.position.set(7, 2.5, 0);
	g.add(right);
	closeRoom(g, 14, 12, 5, 0xf2ead8);
	const boardTex = canvasTex(1024, 384, (c, w, h) => {
		c.fillStyle = '#2f5a43';
		c.fillRect(0, 0, w, h);
		c.fillStyle = 'rgba(255,255,255,.92)';
		c.font = '700 74px Fredoka, Arial Black, sans-serif';
		c.textAlign = 'center';
		c.fillText('JUJUR ITU HEBAT', w / 2, 120);
		c.font = '600 56px Fredoka, Arial Black, sans-serif';
		c.fillText('1 bohong = 1 angka', w / 2, 220);
		c.fillText('Mengaku = turun 1', w / 2, 310);
	});
	const board = rbox(6.4, 2.4, 0.12, 0.04, [mat(0x6b4a2a), mat(0x6b4a2a), mat(0x6b4a2a), mat(0x6b4a2a), mat(0xffffff, { map: boardTex, roughness: 0.9 }), mat(0x6b4a2a)]);
	board.position.set(0, 2.6, -5.8);
	g.add(board);
	// windows on the right wall
	for (const z of [-3, 1]) {
		const w = box(0.12, 1.8, 2.4, mat(0xdff2ff, { emissive: 0xbfe6ff, emissiveIntensity: 0.8 }));
		w.position.set(6.84, 2.6, z);
		g.add(w);
	}
	const desks: THREE.Group[] = [];
	for (let r = 0; r < 2; r++)
		for (let c = 0; c < 3; c++) {
			const d = new THREE.Group();
			const top = rbox(1.5, 0.1, 0.9, 0.03, mat(0xb07a46));
			top.position.y = 1.05;
			d.add(top);
			for (const x of [-0.65, 0.65])
				for (const z of [-0.35, 0.35]) {
					const l = box(0.07, 1.0, 0.07, mat(0x555560));
					l.position.set(x, 0.5, z);
					d.add(l);
				}
			const chair = rbox(0.8, 0.1, 0.7, 0.03, mat(0x4a7ab0));
			chair.position.set(0, 0.62, 0.9);
			d.add(chair);
			d.position.set(-3.2 + c * 3.2, 0, -0.6 + r * 2.6);
			g.add(d);
			desks.push(d);
		}
	return { g, desks };
}

/** Rolling office chair (Ibu Guru "kursi beroda"). Seat top at y = 0.62. */
export function buildRollingChair() {
	const g = new THREE.Group();
	const m = mat(0x2a2a33, { roughness: 0.5 });
	const seat = rbox(1.2, 0.16, 1.0, 0.06, mat(0x3a3a48));
	seat.position.y = 0.62;
	g.add(seat);
	const back = rbox(1.15, 0.9, 0.14, 0.06, mat(0x3a3a48));
	back.position.set(0, 1.15, -0.5);
	g.add(back);
	const post = box(0.1, 0.45, 0.1, m);
	post.position.y = 0.35;
	g.add(post);
	const wheels: THREE.Mesh[] = [];
	for (let i = 0; i < 5; i++) {
		const a = (i / 5) * Math.PI * 2;
		const leg = box(0.55, 0.06, 0.08, m);
		leg.position.set(Math.cos(a) * 0.27, 0.13, Math.sin(a) * 0.27);
		leg.rotation.y = -a;
		g.add(leg);
		const w = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), m);
		w.position.set(Math.cos(a) * 0.52, 0.07, Math.sin(a) * 0.52);
		g.add(w);
		wheels.push(w);
	}
	return { g, wheels };
}

/** Home interior (at HOME): living room, kitchen corner, bathroom door, lamp. */
export function buildHome(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(HOME);
	scene.add(g);
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), mat(0xc9a27a, { roughness: 0.75 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	g.add(floor);
	const wallM = mat(0xf6e7cf, { roughness: 0.9 });
	const back = box(16, 5, 0.3, wallM);
	back.position.set(0, 2.5, -6);
	g.add(back);
	const left = box(0.3, 5, 12, wallM);
	left.position.set(-8, 2.5, 0);
	g.add(left);
	const right = box(0.3, 5, 12, mat(0xefdcc0));
	right.position.set(8, 2.5, 0);
	g.add(right);
	closeRoom(g, 16, 12, 5, 0xf6e7cf);
	// window (day: bright, night: dark blue)
	const winM = mat(0xdff2ff, { emissive: 0xbfe6ff, emissiveIntensity: 0.9 });
	const win = box(3, 1.8, 0.12, winM);
	win.position.set(-3.5, 2.7, -5.82);
	g.add(win);
	// sofa
	const sofaM = mat(0x5a7ab8, { roughness: 0.8 });
	const s1 = rbox(3.6, 0.6, 1.4, 0.15, sofaM);
	s1.position.set(-3.5, 0.5, -4.6);
	g.add(s1);
	const s2 = rbox(3.6, 1.0, 0.4, 0.15, sofaM);
	s2.position.set(-3.5, 1.1, -5.3);
	g.add(s2);
	// kitchen counter + stove on the right
	const ct = rbox(4.5, 1.1, 1.2, 0.05, mat(0xe8e2d8));
	ct.position.set(4.8, 0.55, -5.2);
	g.add(ct);
	const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.4, 16), mat(0x9aa0a8, { metalness: 0.5, roughness: 0.35 }));
	pot.position.set(4.2, 1.3, -5.1);
	g.add(pot);
	// bathroom door with "KM" sign
	const door = rbox(1.3, 2.4, 0.1, 0.04, mat(0x8a5a3a));
	door.position.set(7.84, 1.2, -2.5);
	door.rotation.y = -Math.PI / 2;
	g.add(door);
	const kmTex = canvasTex(128, 64, (c, w, h) => {
		c.fillStyle = '#fff';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#1f5f8b';
		c.font = '700 44px Fredoka, Arial Black, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('KM', w / 2, h / 2 + 2);
	});
	const km = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), mat(0xffffff, { map: kmTex }));
	km.position.set(7.77, 2.0, -2.5);
	km.rotation.y = -Math.PI / 2;
	g.add(km);
	// dining table
	const tbl = rbox(1.5, 0.12, 1.3, 0.04, mat(0xa0703f));
	tbl.position.set(0.2, 1.0, -0.25);
	g.add(tbl);
	for (const x of [-0.45, 0.85])
		for (const z of [-0.8, 0.3]) {
			const l = box(0.1, 0.95, 0.1, mat(0x6b4a2a));
			l.position.set(x, 0.48, z);
			g.add(l);
		}
	for (const x of [-1.05, 1.5]) {
		const st = rbox(0.75, 0.1, 0.75, 0.03, mat(0x8a5a3a));
		st.position.set(x, 0.57, -0.25);
		g.add(st);
		const sl = box(0.12, 0.55, 0.12, mat(0x6b4a2a));
		sl.position.set(x, 0.27, -0.25);
		g.add(sl);
	}
	// ceiling lamp (night)
	const lampM = mat(0xfff2d0, { emissive: 0xffd9a0, emissiveIntensity: 0 });
	const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 10), lampM);
	lampB.position.set(0, 4.4, -1.5);
	g.add(lampB);
	const lamp = new THREE.PointLight(0xffd29a, 0, 16, 1.4);
	lamp.position.set(0, 4.1, -1.5);
	lamp.castShadow = true;
	lamp.shadow.mapSize.set(1024, 1024);
	g.add(lamp);
	const setNight = (night: boolean) => {
		winM.color.set(night ? 0x1a2a50 : 0xdff2ff);
		winM.emissive.set(night ? 0x0c1838 : 0xbfe6ff);
		lampM.emissiveIntensity = night ? 2.2 : 0;
		lamp.intensity = night ? 26 : 0;
	};
	return { g, setNight };
}

/** Ice-cream cart (rolls on 4 wheels). Faces -x when rolling downhill. */
export function buildCart() {
	const g = new THREE.Group();
	const body = rbox(2.2, 1.2, 1.3, 0.12, mat(0xf6f6f6));
	body.position.y = 1.0;
	g.add(body);
	const stripe = box(2.22, 0.25, 1.32, mat(0xff7fae));
	stripe.position.y = 1.15;
	g.add(stripe);
	const logo = canvasTex(256, 128, (c, w, h) => {
		c.fillStyle = '#ffffff';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#ff5a96';
		c.font = '700 52px Fredoka, Arial Black, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('ES KRIM', w / 2, h / 2 + 2);
	});
	for (const s of [-1, 1]) {
		const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), mat(0xffffff, { map: logo }));
		p.position.set(0, 0.8, s * 0.661);
		if (s < 0) p.rotation.y = Math.PI;
		g.add(p);
	}
	const pole = box(0.06, 1.6, 0.06, mat(0xbbbbbb));
	pole.position.set(0, 2.4, 0);
	g.add(pole);
	const umb = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 8), mat(0xff7fae));
	umb.position.set(0, 3.3, 0);
	umb.castShadow = true;
	g.add(umb);
	const handle = box(0.06, 0.06, 1.1, mat(0x888888));
	handle.position.set(1.35, 1.5, 0);
	g.add(handle);
	const wheels: THREE.Mesh[] = [];
	for (const x of [-0.75, 0.75])
		for (const z of [-0.62, 0.62]) {
			const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 18), mat(0x26262c));
			w.rotation.x = Math.PI / 2;
			w.position.set(x, 0.32, z);
			w.castShadow = true;
			g.add(w);
			wheels.push(w);
		}
	// scoops that fly out on the crash
	const scoops: THREE.Mesh[] = [];
	const sc = [0xff9ec4, 0xfff1c9, 0x8b5a3c, 0x9be3b0, 0xffd27a];
	for (let i = 0; i < 12; i++) {
		const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mat(sc[i % 5], { roughness: 0.4 }));
		s.castShadow = true;
		s.visible = false;
		scoops.push(s);
	}
	return { g, wheels, scoops };
}

export function buildBall() {
	const t = canvasTex(256, 128, (c, w, h) => {
		c.fillStyle = '#ffffff';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#e8383a';
		for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 32, h);
	});
	const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), mat(0xffffff, { map: t, roughness: 0.4 }));
	m.castShadow = true;
	return m;
}

export function buildScooter(color = 0xe8443a) {
	const g = new THREE.Group();
	const m = mat(color, { roughness: 0.4 });
	const deck = rbox(1.7, 0.25, 0.6, 0.08, m);
	deck.position.y = 0.4;
	g.add(deck);
	const front = rbox(0.4, 1.1, 0.5, 0.1, m);
	front.position.set(0.8, 0.95, 0);
	front.rotation.z = -0.2;
	g.add(front);
	const bar = box(0.08, 0.08, 0.9, mat(0x333333));
	bar.position.set(0.95, 1.55, 0);
	g.add(bar);
	const seat = rbox(0.8, 0.2, 0.5, 0.08, mat(0x222222));
	seat.position.set(-0.35, 0.95, 0);
	g.add(seat);
	const bodyB = rbox(0.9, 0.5, 0.55, 0.1, m);
	bodyB.position.set(-0.35, 0.65, 0);
	g.add(bodyB);
	for (const x of [-0.7, 0.85]) {
		const w = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 16), mat(0x222222));
		w.rotation.x = Math.PI / 2;
		w.position.set(x, 0.25, 0);
		g.add(w);
	}
	return g;
}

export function buildChicken() {
	const g = new THREE.Group();
	const w = mat(0xfafafa);
	const b = rbox(0.5, 0.42, 0.36, 0.1, w);
	b.position.y = 0.42;
	g.add(b);
	const h = rbox(0.24, 0.26, 0.24, 0.06, w);
	h.position.set(0.28, 0.72, 0);
	g.add(h);
	const comb = rbox(0.14, 0.12, 0.06, 0.02, mat(0xe8383a));
	comb.position.set(0.3, 0.9, 0);
	g.add(comb);
	const beak = box(0.1, 0.06, 0.08, mat(0xf2a630));
	beak.position.set(0.43, 0.7, 0);
	g.add(beak);
	for (const z of [-0.08, 0.08]) {
		const l = box(0.04, 0.22, 0.04, mat(0xf2a630));
		l.position.set(0, 0.11, z);
		g.add(l);
	}
	return g;
}

export function buildOranges(n = 6) {
	const m = mat(0xf28a1a, { roughness: 0.5 });
	return Array.from({ length: n }, () => {
		const o = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), m);
		o.castShadow = true;
		return o;
	});
}

export function buildBag() {
	const g = new THREE.Group();
	const b = rbox(0.5, 0.45, 0.3, 0.06, mat(0x6fb85a));
	b.position.y = 0.22;
	g.add(b);
	return g;
}
