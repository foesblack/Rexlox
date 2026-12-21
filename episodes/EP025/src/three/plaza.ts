/**
 * EP016 "Server Nenek": a Roblox-style plaza (studded baseplate, stage with
 * a banner and a big clock, obby towers, blocky trees, lamp posts) plus the
 * episode props (laptop, arisan money, yarn, sweater, Robux coins, rendang).
 * Everything is built in code (no downloaded models), deterministic.
 * Floor at y = 0. The stage faces +z; its front edge is at z = STAGE_FRONT.
 */
import * as THREE from 'three';
import { box, canvasTex, makeRng, mat, rbox } from './util';

export const STAGE = { x: 0, z: -7.2, w: 8, d: 3.4, h: 0.9 };
export const STAGE_FRONT = STAGE.z + STAGE.d / 2; // -5.5
export const BLOCK = new THREE.Vector3(7.4, 1.3, -0.6); // hiding block (day 4)

const FONT = '700 {s}px Fredoka, Arial Black, sans-serif';

const skyTex = () =>
	canvasTex(64, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#4f93e6');
		gr.addColorStop(0.55, '#a6d0f6');
		gr.addColorStop(1, '#eef6ff');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});

export function buildPlaza(scene: THREE.Scene) {
	const rng = makeRng(1616);
	const g = new THREE.Group();
	scene.add(g);

	// sky (tinted per mood) + stars for the night
	const skyM = new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false });
	const sky = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 16), skyM);
	g.add(sky);
	const starPos: number[] = [];
	for (let i = 0; i < 260; i++) {
		const a = rng() * Math.PI * 2;
		const e = 0.15 + rng() * 1.2;
		starPos.push(Math.cos(a) * Math.cos(e) * 230, Math.sin(e) * 230, Math.sin(a) * Math.cos(e) * 230);
	}
	const sg = new THREE.BufferGeometry();
	sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
	const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
	g.add(new THREE.Points(sg, starM));

	// studded baseplate (classic Roblox look)
	const studs = canvasTex(128, 128, (c, w, h) => {
		c.fillStyle = '#5bb04a';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = 'rgba(0,0,0,.10)';
		c.lineWidth = 3;
		c.strokeRect(0, 0, w, h);
		c.fillStyle = 'rgba(255,255,255,.10)';
		c.beginPath();
		c.arc(w / 2, h / 2, 34, 0, Math.PI * 2);
		c.fill();
		c.strokeStyle = 'rgba(0,0,0,.12)';
		c.beginPath();
		c.arc(w / 2 + 3, h / 2 + 3, 34, 0, Math.PI * 2);
		c.stroke();
	});
	studs.wrapS = studs.wrapT = THREE.RepeatWrapping;
	studs.repeat.set(150, 150);
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(0xffffff, { map: studs, roughness: 0.85 }));
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	g.add(floor);
	// grey plaza tiles under the crowd (flat)
	const tile = canvasTex(128, 128, (c, w, h) => {
		c.fillStyle = '#c9c6c0';
		c.fillRect(0, 0, w, h);
		c.strokeStyle = '#aeaaa3';
		c.lineWidth = 6;
		c.strokeRect(0, 0, w, h);
	});
	tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
	tile.repeat.set(10, 9);
	const plaza = new THREE.Mesh(new THREE.PlaneGeometry(20, 18), mat(0xffffff, { map: tile, roughness: 0.8 }));
	plaza.rotation.x = -Math.PI / 2;
	plaza.position.set(0, 0.006, 0.5);
	plaza.receiveShadow = true;
	g.add(plaza);

	// stage + backdrop banner + clock
	const stage = rbox(STAGE.w, STAGE.h, STAGE.d, 0.08, mat(0xe9e1d4, { roughness: 0.7 }));
	stage.position.set(STAGE.x, STAGE.h / 2, STAGE.z);
	g.add(stage);
	const trim = box(STAGE.w + 0.02, 0.16, 0.06, mat(0xb48acb));
	trim.position.set(STAGE.x, STAGE.h - 0.14, STAGE_FRONT + 0.01);
	g.add(trim);
	const back = rbox(9, 4.4, 0.3, 0.06, mat(0x6f4f8a, { roughness: 0.8 }));
	back.position.set(0, STAGE.h + 2.2, STAGE.z - STAGE.d / 2 - 0.15);
	g.add(back);
	const bannerTex = canvasTex(1024, 256, (c, w, h) => {
		c.fillStyle = '#b48acb';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#f2c14e';
		for (let i = 0; i < 14; i++) {
			c.beginPath();
			c.arc(40 + i * 72, i % 2 ? 26 : h - 26, 12, 0, Math.PI * 2);
			c.fill();
		}
		c.font = FONT.replace('{s}', '96');
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.lineWidth = 16;
		c.strokeStyle = '#3a2350';
		c.strokeText('UPACARA SAHABAT', w / 2, h / 2 + 6);
		c.fillStyle = '#ffffff';
		c.fillText('UPACARA SAHABAT', w / 2, h / 2 + 6);
	});
	const banner = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), mat(0xffffff, { map: bannerTex, roughness: 0.6 }));
	banner.position.set(-0.9, STAGE.h + 3.35, back.position.z + 0.16);
	g.add(banner);
	// clock (hands animated by setClock)
	const clockTex = canvasTex(256, 256, (c, w, h) => {
		c.fillStyle = '#fffaf0';
		c.beginPath();
		c.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
		c.fill();
		c.lineWidth = 12;
		c.strokeStyle = '#3a2350';
		c.stroke();
		c.fillStyle = '#3a2350';
		c.font = FONT.replace('{s}', '34');
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		for (let i = 1; i <= 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			c.fillText(String(i), w / 2 + Math.sin(a) * 92, h / 2 - Math.cos(a) * 92);
		}
	});
	const clock = new THREE.Group();
	clock.position.set(3.25, STAGE.h + 3.35, back.position.z + 0.17);
	g.add(clock);
	const face = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), mat(0xffffff, { map: clockTex, roughness: 0.5 }));
	clock.add(face);
	const handM = mat(0x2a1838);
	const hourP = new THREE.Group();
	const minP = new THREE.Group();
	clock.add(hourP, minP);
	const hh = box(0.07, 0.4, 0.02, handM);
	hh.position.set(0, 0.17, 0.02);
	hourP.add(hh);
	const mh = box(0.05, 0.6, 0.02, handM);
	mh.position.set(0, 0.27, 0.03);
	minP.add(mh);
	const setClock = (hours: number) => {
		hourP.rotation.z = -((hours % 12) / 12) * Math.PI * 2;
		minP.rotation.z = -(hours % 1) * Math.PI * 2;
	};
	setClock(10);

	// stage lights (posts at the stage corners)
	const bulbs: THREE.MeshStandardMaterial[] = [];
	const lampAt = (x: number, z: number) => {
		const p = rbox(0.22, 4.2, 0.22, 0.05, mat(0x3a3a44));
		p.position.set(x, 2.1, z);
		g.add(p);
		const bm = mat(0xfff6dc, { emissive: 0xffd28a, emissiveIntensity: 0.2 });
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), bm);
		b.position.set(x, 4.4, z);
		g.add(b);
		bulbs.push(bm);
	};
	for (const [x, z] of [
		[-10.5, -4],
		[10.5, -4],
		[-10.5, 7],
		[10.5, 7],
	])
		lampAt(x, z);
	const lampPools: THREE.PointLight[] = [];
	for (const [x, z] of [
		[-4, -2],
		[4, -2],
		[0, 4.5],
	]) {
		const l = new THREE.PointLight(0xffd8a0, 0, 22, 1.3);
		l.position.set(x, 5.5, z);
		g.add(l);
		lampPools.push(l);
	}
	const stageSpot = new THREE.PointLight(0xffe2b8, 0, 14, 1.4);
	stageSpot.position.set(0, 5.2, -4.5);
	g.add(stageSpot);

	// background: obby towers, blocky trees, spawn pad, colourful parts
	const cols = [0xe8443a, 0xf2a93b, 0x3b8de8, 0x4fbf5a, 0xb46ae8, 0xf06ba8];
	for (let i = 0; i < 16; i++) {
		const a = -Math.PI * 0.95 + (i / 15) * Math.PI * 1.9;
		const r = 26 + rng() * 14;
		const x = Math.sin(a) * r;
		const z = -Math.cos(a) * r;
		if (z > 12) continue;
		const n = 2 + Math.floor(rng() * 4);
		for (let k = 0; k < n; k++) {
			const s = 2 + rng() * 2.5;
			const b = rbox(s, 1.2 + rng() * 2, s, 0.12, mat(cols[(i + k) % cols.length], { roughness: 0.55 }));
			b.position.set(x + (rng() - 0.5) * 2, 1 + k * 2.6 + rng(), z + (rng() - 0.5) * 2);
			g.add(b);
		}
	}
	const treeAt = (x: number, z: number, s = 1) => {
		const t = new THREE.Group();
		const tr = rbox(0.5 * s, 2.4 * s, 0.5 * s, 0.08, mat(0x7a5232));
		tr.position.y = 1.2 * s;
		t.add(tr);
		const lm = mat(new THREE.Color().setHSL(0.28 + rng() * 0.05, 0.55, 0.38 + rng() * 0.06), { roughness: 0.8 });
		for (let i = 0; i < 3; i++) {
			const l = rbox((2.2 - i * 0.5) * s, 1.0 * s, (2.2 - i * 0.5) * s, 0.25, lm);
			l.position.y = (2.6 + i * 0.85) * s;
			t.add(l);
		}
		t.position.set(x, 0, z);
		t.userData.sway = rng() * 6;
		g.add(t);
		return t;
	};
	const trees: THREE.Group[] = [];
	for (const [x, z] of [
		[-13, -9],
		[13.5, -9.5],
		[-15, 2],
		[15, 3],
		[-12.5, 11],
		[12.5, 12],
		[-19, -15],
		[19, -14],
		[-7, 14],
		[7.5, 15],
	])
		trees.push(treeAt(x, z, 1 + rng() * 0.3));
	const spawn = rbox(4, 0.12, 4, 0.04, mat(0x8a8f99, { roughness: 0.6 }));
	spawn.position.set(-9, 0.06, 13);
	g.add(spawn);

	// hiding block (day 4 only)
	const block = rbox(2.4, 2.6, 1.4, 0.1, mat(0xf2a93b, { roughness: 0.55 }));
	block.position.copy(BLOCK);
	block.visible = false;
	g.add(block);

	// clouds drift slowly (living world)
	const clouds: THREE.Group[] = [];
	const cm = mat(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 });
	for (let i = 0; i < 12; i++) {
		const c = new THREE.Group();
		for (let k = 0; k < 4; k++) {
			const p = rbox(4 + rng() * 4, 1.4 + rng(), 3 + rng() * 2, 0.6, cm);
			p.position.set(k * 2.6 - 4, rng() * 0.8, rng() * 2 - 1);
			c.add(p);
		}
		c.position.set(-120 + rng() * 240, 30 + rng() * 14, -90 + rng() * 70);
		c.userData.x0 = c.position.x;
		c.userData.v = 0.6 + rng() * 0.8;
		g.add(c);
		clouds.push(c);
	}

	const cDay = new THREE.Color(0xffffff);
	const cRed = new THREE.Color(0xff5a4a);
	const cNight = new THREE.Color(0x1b2550);
	/** mood: red 0..1 (hacker), night 0..1 */
	const setMood = (red: number, night: number) => {
		skyM.color.copy(cDay).lerp(cRed, red * 0.85).lerp(cNight, night);
		cm.color.set(0xffffff).lerp(new THREE.Color(0x8a2a2a), red).lerp(new THREE.Color(0x2a3060), night);
		cm.emissiveIntensity = 0.35 * (1 - night) * (1 - red * 0.7);
		starM.opacity = night;
		for (const b of bulbs) b.emissiveIntensity = 0.2 + night * 3.8;
		for (const l of lampPools) l.intensity = night * 20;
		stageSpot.intensity = night * 3.5;
	};
	const update = (t: number) => {
		for (const c of clouds) c.position.x = c.userData.x0 + t * c.userData.v;
		for (const tr of trees) tr.rotation.z = Math.sin(t * 0.9 + tr.userData.sway) * 0.012;
	};
	return { g, setClock, setMood, update, block, floor };
}

// ------------------------------------------------------------------ props

/** a texture drawn once per state, swapped on the screen */
const screenTex = (draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) =>
	canvasTex(512, 320, (c, w, h) => {
		c.fillStyle = '#1b6fd8';
		c.fillRect(0, 0, w, h);
		draw(c, w, h);
	});
const label = (c: CanvasRenderingContext2D, text: string, x: number, y: number, s: number, fill = '#fff', stroke = '#0f121c') => {
	c.font = FONT.replace('{s}', String(s));
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.lineWidth = s / 6;
	c.strokeStyle = stroke;
	c.strokeText(text, x, y);
	c.fillStyle = fill;
	c.fillText(text, x, y);
};

/** Laptop: screen states 0 = game title, 1 = "BELI ROBLOX?" with the button, 2 = "PEMILIK BARU: NENEK". */
export function buildLaptop() {
	const g = new THREE.Group();
	const body = mat(0x3a3f4a, { roughness: 0.4, metalness: 0.3 });
	const base = rbox(0.95, 0.05, 0.64, 0.02, body);
	base.position.y = 0.025;
	g.add(base);
	const keys = box(0.8, 0.012, 0.34, mat(0x22252c));
	keys.position.set(0, 0.055, 0.06);
	g.add(keys);
	const hinge = new THREE.Group();
	hinge.position.set(0, 0.05, -0.3);
	hinge.rotation.x = -0.28;
	g.add(hinge);
	const lid = rbox(0.95, 0.62, 0.035, 0.02, body);
	lid.position.set(0, 0.31, 0);
	hinge.add(lid);
	const tex = [
		screenTex((c, w, h) => {
			label(c, 'ROBLOX', w / 2, h * 0.42, 92);
			label(c, 'dunia game', w / 2, h * 0.72, 40, '#ffe27a');
		}),
		screenTex((c, w, h) => {
			label(c, 'BELI ROBLOX?', w / 2, h * 0.3, 60);
			c.fillStyle = '#2bd46b';
			c.beginPath();
			c.roundRect(w / 2 - 130, h * 0.52, 260, 92, 24);
			c.fill();
			label(c, 'BELI', w / 2, h * 0.52 + 47, 56);
		}),
		screenTex((c, w, h) => {
			c.fillStyle = '#2bd46b';
			c.fillRect(0, 0, w, h);
			label(c, 'PEMILIK BARU:', w / 2, h * 0.32, 52);
			label(c, 'NENEK', w / 2, h * 0.62, 104, '#fff7c2');
		}),
	];
	const scrM = new THREE.MeshStandardMaterial({ map: tex[0], emissive: 0xffffff, emissiveMap: tex[0], emissiveIntensity: 0.55, roughness: 0.3 });
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.54), scrM);
	scr.position.set(0, 0.31, 0.019);
	hinge.add(scr);
	let cur = 0;
	const setScreen = (i: number) => {
		if (i === cur) return;
		cur = i;
		scrM.map = scrM.emissiveMap = tex[i];
		scrM.needsUpdate = true;
	};
	return { g, setScreen, screen: scr };
}

/** Round arisan tin with a lid (opened = lid leaning on its side). */
export function buildTin() {
	const g = new THREE.Group();
	const tm = mat(0x2f6fb5, { roughness: 0.35, metalness: 0.4 });
	const can = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 28), tm);
	can.position.y = 0.1;
	can.castShadow = true;
	g.add(can);
	const band = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.262, 0.05, 28), mat(0xf2c14e, { metalness: 0.4, roughness: 0.4 }));
	band.position.y = 0.1;
	g.add(band);
	const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 28), tm);
	lid.position.set(0.3, 0.2, 0.02);
	lid.rotation.z = -1.25;
	g.add(lid);
	const cash = box(0.3, 0.06, 0.16, mat(0x5fae6a));
	cash.position.y = 0.19;
	g.add(cash);
	return g;
}

const billTex = canvasTex(128, 64, (c, w, h) => {
	c.fillStyle = '#7cc48a';
	c.fillRect(0, 0, w, h);
	c.strokeStyle = '#3e8a52';
	c.lineWidth = 6;
	c.strokeRect(6, 6, w - 12, h - 12);
	c.fillStyle = '#3e8a52';
	c.beginPath();
	c.arc(w / 2, h / 2, 14, 0, Math.PI * 2);
	c.fill();
});
/** Fan of banknotes held in one hand (origin = grip). */
export function buildMoneyFan() {
	const g = new THREE.Group();
	const m = mat(0xffffff, { map: billTex, side: THREE.DoubleSide, roughness: 0.8 });
	for (let i = 0; i < 5; i++) {
		const b = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), m);
		const a = -0.6 + i * 0.3;
		b.position.set(Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0.004 * i);
		b.rotation.z = -a;
		g.add(b);
	}
	return g;
}

/** Yarn ball + two knitting needles with a bit of knitted work (held in front, origin = between the hands). */
export function buildKnitting() {
	const g = new THREE.Group();
	const ym = mat(0xd84a5a, { roughness: 0.9 });
	const work = rbox(0.42, 0.26, 0.06, 0.03, ym);
	work.position.set(0, -0.12, 0);
	g.add(work);
	const nm = mat(0xcfd3da, { metalness: 0.6, roughness: 0.3 });
	for (const s of [-1, 1]) {
		const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), nm);
		n.rotation.z = s * 0.7;
		n.position.set(s * 0.1, 0.02, 0.03);
		g.add(n);
	}
	return g;
}
export function buildYarnBall() {
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), mat(0xd84a5a, { roughness: 0.95 }));
	b.position.y = 0.22;
	b.castShadow = true;
	const g = new THREE.Group();
	g.add(b);
	return g;
}

/** Knitted sweater pattern (red / green / blue variants) used on avatars and on the held sweater. */
export const sweaterTex = (base: string, band: string) =>
	canvasTex(256, 256, (c, w, h) => {
		c.fillStyle = base;
		c.fillRect(0, 0, w, h);
		// knit rows
		c.strokeStyle = 'rgba(0,0,0,.12)';
		c.lineWidth = 3;
		for (let y = 8; y < h; y += 16) {
			c.beginPath();
			for (let x = 0; x <= w; x += 16) {
				c.lineTo(x, y);
				c.lineTo(x + 8, y + 6);
			}
			c.stroke();
		}
		// white zigzag band + dots
		c.fillStyle = band;
		c.fillRect(0, h * 0.42, w, h * 0.16);
		c.fillStyle = base;
		for (let x = 0; x < w; x += 32) {
			c.beginPath();
			c.moveTo(x, h * 0.58);
			c.lineTo(x + 16, h * 0.46);
			c.lineTo(x + 32, h * 0.58);
			c.fill();
		}
		c.fillStyle = band;
		for (let x = 16; x < w; x += 32) {
			c.beginPath();
			c.arc(x, h * 0.25, 6, 0, Math.PI * 2);
			c.arc(x, h * 0.78, 6, 0, Math.PI * 2);
			c.fill();
		}
		// ribbed collar
		c.fillStyle = 'rgba(0,0,0,.18)';
		c.fillRect(0, 0, w, 14);
	});

/** A sweater held up by its shoulders (origin = top centre). */
export function buildSweaterProp() {
	const g = new THREE.Group();
	const t = sweaterTex('#d84a5a', '#ffffff');
	const m = mat(0xffffff, { map: t, roughness: 0.9 });
	const body = rbox(0.9, 0.8, 0.08, 0.04, m);
	body.position.y = -0.4;
	g.add(body);
	for (const s of [-1, 1]) {
		const sl = rbox(0.24, 0.72, 0.08, 0.04, m);
		sl.position.set(s * 0.56, -0.4, 0);
		sl.rotation.z = s * 0.25;
		g.add(sl);
	}
	return g;
}

const coinTex = canvasTex(128, 128, (c, w, h) => {
	c.fillStyle = '#f2c14e';
	c.beginPath();
	c.arc(w / 2, h / 2, 62, 0, Math.PI * 2);
	c.fill();
	c.lineWidth = 8;
	c.strokeStyle = '#c8901e';
	c.beginPath();
	c.arc(w / 2, h / 2, 52, 0, Math.PI * 2);
	c.stroke();
	label(c, 'R$', w / 2, h / 2 + 4, 52, '#fff7c2', '#a8700e');
});
const coinGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24);
coinGeo.rotateX(Math.PI / 2); // faces +z
const coinMats = [mat(0xe0a93a, { metalness: 0.5, roughness: 0.3 }), mat(0xffffff, { map: coinTex, metalness: 0.3, roughness: 0.35, emissive: 0x6a4a00, emissiveIntensity: 0.3 })];
/** Robux coin, face toward +z. */
export function buildCoin(scale = 1) {
	const m = new THREE.Mesh(coinGeo, [coinMats[0], coinMats[1], coinMats[1]]);
	m.scale.setScalar(scale);
	m.castShadow = true;
	return m;
}

/** Sack of coins with "R$" on it (stands on its base). */
export function buildSack() {
	const g = new THREE.Group();
	const sm = mat(0xa8774a, { roughness: 0.95 });
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), sm);
	b.scale.set(1, 0.95, 0.9);
	b.position.y = 0.5;
	b.castShadow = true;
	g.add(b);
	const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.28, 14), sm);
	neck.position.y = 1.02;
	g.add(neck);
	const tie = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 16), mat(0x6a3a1a));
	tie.rotation.x = Math.PI / 2;
	tie.position.y = 0.98;
	g.add(tie);
	const lab = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), mat(0xffffff, { map: coinTex, roughness: 0.6 }));
	lab.position.set(0, 0.52, 0.5);
	g.add(lab);
	for (let i = 0; i < 4; i++) {
		const c = buildCoin(0.8);
		c.rotation.x = -Math.PI / 2 + 0.3;
		c.position.set(-0.08 + i * 0.06, 1.18 + i * 0.03, 0.02 * i);
		g.add(c);
	}
	return g;
}

/** Plate of rendang with a little steam (origin = plate bottom centre). */
export function buildRendang() {
	const g = new THREE.Group();
	const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.05, 28), mat(0xfafafa, { roughness: 0.3 }));
	plate.position.y = 0.025;
	g.add(plate);
	const rice = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfffdf6, { roughness: 0.9 }));
	rice.position.set(-0.1, 0.05, 0.02);
	g.add(rice);
	const rm = mat(0x5a2a14, { roughness: 0.75 });
	const rng = makeRng(77);
	for (let i = 0; i < 6; i++) {
		const r = rbox(0.1 + rng() * 0.04, 0.07, 0.09, 0.03, rm);
		r.position.set(0.06 + (rng() - 0.3) * 0.2, 0.08 + rng() * 0.02, (rng() - 0.5) * 0.24);
		r.rotation.y = rng() * 3;
		g.add(r);
	}
	const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.06), mat(0x3f8a3a, { side: THREE.DoubleSide }));
	leaf.rotation.x = -Math.PI / 2;
	leaf.position.set(0.16, 0.1, -0.1);
	g.add(leaf);
	const steamTex = canvasTex(64, 64, (c, w, h) => {
		const gr = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
		gr.addColorStop(0, 'rgba(255,255,255,.7)');
		gr.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = gr;
		c.fillRect(0, 0, w, h);
	});
	const steam: THREE.Sprite[] = [];
	for (let i = 0; i < 4; i++) {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.5, depthWrite: false }));
		s.scale.setScalar(0.16);
		s.userData.decor = true;
		g.add(s);
		steam.push(s);
	}
	const update = (t: number) =>
		steam.forEach((s, i) => {
			const k = (t * 0.5 + i / steam.length) % 1;
			s.position.set(Math.sin(t * 1.3 + i * 2) * 0.05, 0.14 + k * 0.45, 0);
			(s.material as THREE.SpriteMaterial).opacity = 0.5 * Math.sin(k * Math.PI);
			s.scale.setScalar(0.12 + k * 0.16);
		});
	return { g, update };
}

/** Red glitch cubes (decor, hacker attack): float and rotate slowly around a centre. */
export function buildGlitch(n = 26) {
	const g = new THREE.Group();
	const rng = makeRng(404);
	const m = mat(0xff2a2a, { emissive: 0xff1a1a, emissiveIntensity: 1.4, transparent: true, opacity: 0.55 });
	const cubes: THREE.Mesh[] = [];
	for (let i = 0; i < n; i++) {
		const s = 0.12 + rng() * 0.28;
		const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), m);
		c.userData = { decor: true, a: rng() * Math.PI * 2, r: 1.2 + rng() * 3.5, y: 0.6 + rng() * 4, v: 0.25 + rng() * 0.4 };
		g.add(c);
		cubes.push(c);
	}
	const update = (t: number, k: number) => {
		m.opacity = 0.55 * k;
		g.visible = k > 0.01;
		for (const c of cubes) {
			const d = c.userData;
			const a = d.a + t * d.v;
			c.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * 0.8 + d.a) * 0.3, Math.sin(a) * d.r);
			c.rotation.set(t * d.v, t * d.v * 1.3, 0);
			c.scale.setScalar(0.3 + 0.7 * k);
		}
	};
	return { g, update };
}
