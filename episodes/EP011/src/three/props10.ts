/**
 * EP010 props: the floating lie counter, the balai warga (community hall),
 * radio (whole / broken / new), burnt cake, neighbour's cat, gift box, bread.
 * Everything is built in code (no downloaded models, no AI images).
 */
import * as THREE from 'three';
import { box, canvasTex, mat, rbox } from './util';

export const BALAI = new THREE.Vector3(-300, 0, 0);

/** colour of a lie count: 0 green, 1–9 yellow, 10–99 orange, 100+ red */
export const lieColor = (n: number) => (n === 0 ? '#3ee07a' : n < 10 ? '#ffd23a' : n < 100 ? '#ff8a2a' : '#ff3b4a');

/** Floating number above a head (billboard). Redraws only when the value changes. */
export function buildCounter() {
	const c = typeof document !== 'undefined' ? document.createElement('canvas') : ({ width: 0, height: 0, getContext: () => null } as unknown as HTMLCanvasElement);
	c.width = 512;
	c.height = 256;
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
	const sprite = new THREE.Sprite(m);
	sprite.renderOrder = 10;
	sprite.userData.counter = true;
	let last = -1;
	const set = (n: number) => {
		if (n === last) return;
		last = n;
		const g = c.getContext('2d');
		if (!g) return;
		const txt = n.toLocaleString('id-ID');
		g.clearRect(0, 0, 512, 256);
		g.font = '700 168px Fredoka, Arial Black, sans-serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		const col = lieColor(n);
		// soft glow
		g.shadowColor = col;
		g.shadowBlur = 38;
		g.lineJoin = 'round';
		g.lineWidth = 26;
		g.strokeStyle = '#10131c';
		g.strokeText(txt, 256, 136);
		g.shadowBlur = 0;
		g.fillStyle = col;
		g.fillText(txt, 256, 136);
		g.fillStyle = 'rgba(255,255,255,.35)';
		g.fillText(txt, 256, 130);
		g.fillStyle = col;
		g.fillText(txt, 256, 138);
		tex.needsUpdate = true;
	};
	set(0);
	return { sprite, set, get value() { return last; } };
}

/** Balai warga interior: stage, banner, balloons, string lights, long table. */
export function buildBalai(scene: THREE.Scene) {
	const g = new THREE.Group();
	g.position.copy(BALAI);
	scene.add(g);
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), mat(0xb98a5a, { roughness: 0.7 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	g.add(floor);
	const tiles = canvasTex(256, 256, (c, w, h) => {
		c.fillStyle = '#c99a68';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = 'rgba(80,50,30,.35)';
		c.lineWidth = 4;
		for (let i = 0; i <= 4; i++) {
			c.beginPath();
			c.moveTo(0, (i * h) / 4);
			c.lineTo(w, (i * h) / 4);
			c.stroke();
		}
	}, [10, 8]);
	(floor.material as THREE.MeshStandardMaterial).map = tiles;
	const wallM = mat(0xe9dcc6, { roughness: 0.9 });
	const back = box(20, 6, 0.3, wallM);
	back.position.set(0, 3, -8);
	g.add(back);
	for (const s of [-1, 1]) {
		const side = box(0.3, 6, 16, mat(0xe2d2b8, { roughness: 0.9 }));
		side.position.set(s * 10, 3, 0);
		g.add(side);
	}
	// front wall with a door gap at x -1.2..1.2
	for (const s of [-1, 1]) {
		const fw = box(8.8, 6, 0.3, wallM);
		fw.position.set(s * 5.6, 3, 8);
		g.add(fw);
	}
	const lintel = box(2.4, 2.4, 0.3, wallM);
	lintel.position.set(0, 4.8, 8);
	g.add(lintel);
	const ceil = box(20, 0.2, 16, mat(0xd8c8ae));
	ceil.position.set(0, 6.05, 0);
	g.add(ceil);
	// wainscot stripe
	const strip = box(19.9, 1.0, 0.05, mat(0x6a8ab8, { roughness: 0.8 }));
	strip.position.set(0, 0.5, -7.83);
	g.add(strip);
	// stage
	const stage = rbox(9, 0.6, 3, 0.05, mat(0x8a4a3a));
	stage.position.set(0, 0.3, -6.4);
	stage.receiveShadow = true;
	g.add(stage);
	// banner
	const ban = canvasTex(1024, 192, (c, w, h) => {
		const gr = c.createLinearGradient(0, 0, w, 0);
		gr.addColorStop(0, '#ff5a7a');
		gr.addColorStop(0.5, '#ffb43a');
		gr.addColorStop(1, '#5ab4ff');
		c.fillStyle = gr;
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#fff';
		c.strokeStyle = '#10131c';
		c.lineWidth = 12;
		c.lineJoin = 'round';
		c.font = '700 78px Fredoka, Arial Black, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.strokeText('SELAMAT ULANG TAHUN, REXLOX!', w / 2, h / 2 + 4);
		c.fillText('SELAMAT ULANG TAHUN, REXLOX!', w / 2, h / 2 + 4);
	});
	const banM = mat(0xffffff, { map: ban, emissive: 0xffffff, emissiveMap: ban, emissiveIntensity: 0.25 });
	const banner = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.78), banM);
	banner.position.set(0, 4.3, -7.8);
	g.add(banner);
	// balloons (clusters on both sides of the stage and in the corners)
	const balloons: THREE.Mesh[] = [];
	const BC = [0xff4d6d, 0xffd23a, 0x4dabff, 0x7be07b, 0xc77dff, 0xff8a2a];
	const cluster = (x: number, z: number, n: number, seed: number) => {
		for (let i = 0; i < n; i++) {
			const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), mat(BC[(i + seed) % BC.length], { roughness: 0.25, metalness: 0.05 }));
			b.scale.y = 1.18;
			const a = (i / n) * Math.PI * 2 + seed;
			b.position.set(x + Math.cos(a) * 0.4, 2.6 + (i % 3) * 0.42, z + Math.sin(a) * 0.3);
			b.userData.base = b.position.clone();
			b.castShadow = true;
			g.add(b);
			balloons.push(b);
			const str = box(0.015, 2.3, 0.015, mat(0xffffff));
			str.position.set(b.position.x, b.position.y - 1.35, b.position.z);
			g.add(str);
		}
	};
	cluster(-5.6, -7.1, 7, 0);
	cluster(5.6, -7.1, 7, 3);
	cluster(-9.1, 7.0, 5, 1);
	cluster(9.1, 7.0, 5, 2);
	cluster(-9.1, -7.0, 5, 4);
	cluster(9.1, -7.0, 5, 5);
	// string lights (zig-zag under the ceiling)
	const bulbs: THREE.MeshStandardMaterial[] = [];
	const LC = [0xffd27a, 0xff7a9a, 0x7ad0ff, 0xa8ff8a];
	for (let row = 0; row < 3; row++) {
		const z = -6 + row * 5;
		for (let i = 0; i < 26; i++) {
			const x = -9.4 + i * 0.75;
			const y = 5.6 - Math.abs(Math.sin((i / 25) * Math.PI * 3)) * 0.5;
			const bm = mat(LC[(i + row) % 4], { emissive: LC[(i + row) % 4], emissiveIntensity: 0 });
			const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bm);
			b.position.set(x, y, z);
			g.add(b);
			bulbs.push(bm);
		}
	}
	// long table with snacks + the cake spot
	const TABLE = new THREE.Vector3(0, 0, -2.6);
	const top = rbox(4.4, 0.12, 1.3, 0.03, mat(0xffffff));
	top.position.set(TABLE.x, 1.0, TABLE.z);
	top.castShadow = top.receiveShadow = true;
	g.add(top);
	const cloth = box(4.42, 0.55, 1.32, mat(0xff8aa8, { roughness: 0.8 }));
	cloth.position.set(TABLE.x, 0.72, TABLE.z);
	g.add(cloth);
	for (const x of [-2, 2])
		for (const z of [-0.55, 0.55]) {
			const l = box(0.1, 0.45, 0.1, mat(0x8a6a4a));
			l.position.set(TABLE.x + x, 0.22, TABLE.z + z);
			g.add(l);
		}
	const snackC = [0xffc04a, 0x9a5a2a, 0xff6a5a, 0x7ad07a];
	for (let i = 0; i < 6; i++) {
		const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.05, 16), mat(0xffffff));
		const x = TABLE.x - 1.9 + i * 0.76 + (i >= 3 ? 0.0 : 0);
		if (Math.abs(x - TABLE.x) < 0.5) continue;
		pl.position.set(x, 1.09, TABLE.z + 0.1);
		g.add(pl);
		const sn = rbox(0.28, 0.12, 0.2, 0.04, mat(snackC[i % 4]));
		sn.position.set(x, 1.17, TABLE.z + 0.1);
		g.add(sn);
	}
	// chairs along the side walls
	for (const s of [-1, 1])
		for (let i = 0; i < 5; i++) {
			const ch = new THREE.Group();
			const seat = rbox(0.6, 0.08, 0.6, 0.02, mat(0x3a7ab8));
			seat.position.y = 0.6;
			ch.add(seat);
			const bk = rbox(0.6, 0.6, 0.06, 0.02, mat(0x3a7ab8));
			bk.position.set(0, 0.95, -0.28);
			ch.add(bk);
			for (const lx of [-0.25, 0.25])
				for (const lz of [-0.25, 0.25]) {
					const l = box(0.05, 0.6, 0.05, mat(0x555555));
					l.position.set(lx, 0.3, lz);
					ch.add(l);
				}
			ch.position.set(s * 9.2, 0, -4 + i * 2.0);
			ch.rotation.y = s * -Math.PI / 2;
			g.add(ch);
		}
	// door frame light (moonlight spill) + interior lights
	const moon = new THREE.SpotLight(0x8fb0ff, 0, 22, 0.55, 0.7, 1.1);
	moon.position.set(0, 4.5, 11);
	moon.target.position.set(0, 0, 2);
	g.add(moon, moon.target);
	const warm: THREE.PointLight[] = [];
	for (const [x, z] of [[-5, -3], [5, -3], [0, 3]] as [number, number][]) {
		const p = new THREE.PointLight(0xffd6a0, 0, 20, 1.4);
		p.position.set(x, 5.2, z);
		g.add(p);
		warm.push(p);
	}
	warm[0].castShadow = true;
	warm[0].shadow.mapSize.set(1024, 1024);
	const setLit = (k: number, t: number) => {
		moon.intensity = 40 * (1 - k) + 4;
		warm.forEach((p) => (p.intensity = 11 * k));
		bulbs.forEach((b, i) => (b.emissiveIntensity = k * (1.6 + 0.6 * Math.sin(t * 3 + i))));
		banM.emissiveIntensity = 0.1 + 0.3 * k;
		balloons.forEach((b, i) => {
			const p = b.userData.base as THREE.Vector3;
			b.position.set(p.x + Math.sin(t * 0.9 + i) * 0.04, p.y + Math.sin(t * 1.3 + i * 1.7) * 0.06, p.z);
		});
	};
	return { g, setLit, TABLE: TABLE.clone().add(BALAI) };
}

/** Old radio (Ayah's favourite); `broken` splits it into pieces on the floor. */
export function buildRadio(color = 0x8a3a2a) {
	const g = new THREE.Group();
	const bodyM = mat(color, { roughness: 0.55 });
	const body = rbox(0.7, 0.42, 0.26, 0.06, bodyM);
	body.position.y = 0.21;
	g.add(body);
	const grill = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), mat(0xd8c8a0, { roughness: 0.9 }));
	grill.position.set(-0.15, 0.22, 0.131);
	g.add(grill);
	const dial = rbox(0.24, 0.12, 0.02, 0.02, mat(0xfff2c8, { emissive: 0xffc870, emissiveIntensity: 0.3 }));
	dial.position.set(0.17, 0.27, 0.131);
	g.add(dial);
	for (const x of [0.1, 0.24]) {
		const k = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12), mat(0x222222));
		k.rotation.x = Math.PI / 2;
		k.position.set(x, 0.13, 0.14);
		g.add(k);
	}
	const ant = box(0.015, 0.5, 0.015, mat(0xcccccc, { metalness: 0.7, roughness: 0.3 }));
	ant.position.set(0.28, 0.6, 0);
	ant.rotation.z = -0.35;
	g.add(ant);
	const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 16, Math.PI), mat(0x3a2a20));
	handle.position.set(0, 0.42, 0);
	g.add(handle);
	// broken pieces (hidden unless broken)
	const pieces: THREE.Mesh[] = [];
	const offs: [number, number, number, number][] = [[-0.35, 0, 0.2, 0.8], [0.4, 0, -0.1, -0.5], [0.1, 0, 0.42, 1.9], [-0.2, 0, -0.35, 2.6], [0.55, 0, 0.3, 0.3]];
	for (const [x, , z, r] of offs) {
		const p = rbox(0.18 + Math.abs(x) * 0.2, 0.06, 0.12, 0.02, bodyM);
		p.position.set(x, 0.03, z);
		p.rotation.y = r;
		p.visible = false;
		g.add(p);
		pieces.push(p);
	}
	const setBroken = (b: boolean) => {
		pieces.forEach((p) => (p.visible = b));
		body.rotation.z = b ? 0.5 : 0;
		body.position.set(b ? -0.05 : 0, b ? 0.16 : 0.21, 0);
		grill.visible = dial.visible = !b;
		ant.rotation.z = b ? -1.4 : -0.35;
		handle.visible = !b;
	};
	return { g, setBroken };
}

/** Ibu's burnt birthday cake (all sides black-brown) with one candle. */
export function buildCake() {
	const g = new THREE.Group();
	const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.04, 24), mat(0xffffff));
	plate.position.y = 0.02;
	g.add(plate);
	const burnt = mat(0x2a1a12, { roughness: 1 });
	const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.34, 0.26, 24), burnt);
	c1.position.y = 0.17;
	c1.castShadow = true;
	g.add(c1);
	const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.03, 24), mat(0x4a2a1a, { roughness: 0.9 }));
	icing.position.y = 0.31;
	g.add(icing);
	const candle = box(0.03, 0.16, 0.03, mat(0x4dabff));
	candle.position.y = 0.4;
	g.add(candle);
	const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc040, toneMapped: false }));
	flame.scale.y = 1.6;
	flame.position.y = 0.51;
	g.add(flame);
	// smoke puffs (animated by the director)
	const smoke: THREE.Mesh[] = [];
	for (let i = 0; i < 4; i++) {
		const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshStandardMaterial({ color: 0x777777, transparent: true, opacity: 0.45, depthWrite: false }));
		g.add(s);
		smoke.push(s);
	}
	const update = (t: number) => {
		flame.scale.set(1 + Math.sin(t * 23) * 0.15, 1.6 + Math.sin(t * 17) * 0.3, 1);
		smoke.forEach((s, i) => {
			const k = (t * 0.5 + i / 4) % 1;
			s.position.set(Math.sin(i * 2.1 + t) * 0.12, 0.35 + k * 0.7, Math.cos(i * 1.3) * 0.1);
			s.scale.setScalar(0.6 + k * 1.2);
			(s.material as THREE.MeshStandardMaterial).opacity = 0.45 * (1 - k);
		});
	};
	return { g, update };
}

/** Blocky orange neighbour's cat (sits, tail swishes). */
export function buildCat() {
	const g = new THREE.Group();
	const fur = mat(0xf29a3a, { roughness: 0.8 });
	const body = rbox(0.5, 0.32, 0.28, 0.08, fur);
	body.position.set(0, 0.28, 0);
	g.add(body);
	const head = rbox(0.3, 0.26, 0.26, 0.07, fur);
	head.position.set(0.3, 0.5, 0);
	g.add(head);
	for (const z of [-0.08, 0.08]) {
		const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), fur);
		ear.position.set(0.3, 0.68, z);
		g.add(ear);
		const eye = box(0.02, 0.05, 0.04, mat(0x111111));
		eye.position.set(0.455, 0.53, z * 0.8);
		g.add(eye);
	}
	const nose = box(0.02, 0.03, 0.04, mat(0xff7a9a));
	nose.position.set(0.46, 0.47, 0);
	g.add(nose);
	for (const x of [-0.16, 0.16])
		for (const z of [-0.09, 0.09]) {
			const l = box(0.08, 0.16, 0.08, fur);
			l.position.set(x, 0.08, z);
			g.add(l);
		}
	const tail = new THREE.Group();
	tail.position.set(-0.25, 0.32, 0);
	const tm = box(0.06, 0.4, 0.06, fur);
	tm.position.y = 0.2;
	tail.add(tm);
	g.add(tail);
	const update = (t: number) => {
		tail.rotation.z = 0.5 + Math.sin(t * 3) * 0.35;
		head.rotation.y = Math.sin(t * 0.8) * 0.3;
	};
	return { g, update };
}

/** Gift box with a ribbon; lid can lift (k 0..1). */
export function buildGift() {
	const g = new THREE.Group();
	const b = rbox(0.6, 0.45, 0.45, 0.03, mat(0x4dabff));
	b.position.y = 0.225;
	g.add(b);
	const r1 = box(0.62, 0.46, 0.08, mat(0xffd23a));
	r1.position.y = 0.225;
	g.add(r1);
	const lid = new THREE.Group();
	lid.position.y = 0.45;
	const lt = rbox(0.66, 0.1, 0.5, 0.03, mat(0x4dabff));
	lt.position.y = 0.05;
	lid.add(lt);
	const bow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 8, 16), mat(0xffd23a));
	bow.position.y = 0.14;
	lid.add(bow);
	g.add(lid);
	const open = (k: number) => {
		lid.position.set(-0.2 * k, 0.45 + 0.5 * k, 0);
		lid.rotation.z = 0.9 * k;
	};
	return { g, open };
}

/** Bread loaves for the baker's counter. */
export function buildBreads(n = 5) {
	const g = new THREE.Group();
	for (let i = 0; i < n; i++) {
		const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 4, 10), mat(0xd9923f, { roughness: 0.7 }));
		l.rotation.z = Math.PI / 2;
		l.position.set(-0.6 + i * 0.3, 0.11, (i % 2) * 0.12);
		g.add(l);
	}
	return g;
}

/** Price tag for the ice-cream cart: "Rp 5.000" (the ice cream was not free). */
export function priceTag() {
	const t = canvasTex(256, 128, (c, w, h) => {
		c.fillStyle = '#fff6c8';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#10131c';
		c.lineWidth = 10;
		c.strokeRect(5, 5, w - 10, h - 10);
		c.fillStyle = '#e8443a';
		c.font = '700 64px Fredoka, Arial Black, sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText('Rp5.000', w / 2, h / 2 + 3);
	});
	return new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), mat(0xffffff, { map: t }));
}
