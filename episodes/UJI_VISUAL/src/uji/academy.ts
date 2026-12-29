/**
 * UJI VISUAL: magic-academy courtyard. Built in code, with CC0 normal maps
 * (pmndrs/assets, public/cc0) for stone, fabric, wood and metal.
 * Units: a character is about 2.3 tall. Courtyard centre = origin, gate at -z.
 */
import * as THREE from 'three';
import { buildClock } from '../three/props';
import { canvasTex, makeRng } from '../three/util';

export type Normals = { tile: THREE.Texture; stone: THREE.Texture; cloth: THREE.Texture; wood: THREE.Texture; metal: THREE.Texture };

const rep = (t: THREE.Texture, x: number, y: number) => {
	const c = t.clone();
	c.wrapS = c.wrapT = THREE.RepeatWrapping;
	c.repeat.set(x, y);
	c.needsUpdate = true;
	return c;
};

export const R_YARD = 17; // courtyard radius (walls stand outside it)

export function buildAcademy(scene: THREE.Scene, N: Normals) {
	const g = new THREE.Group();
	scene.add(g);
	const rng = makeRng(77);
	const shadow = (o: THREE.Object3D) => o.traverse((m) => ((m as THREE.Mesh).castShadow = (m as THREE.Mesh).receiveShadow = true));

	// ---- floor: pale stone slabs + a gold-inlaid emblem ring ----
	const slabTex = canvasTex(1024, 1024, (c, w, h) => {
		const r = makeRng(5);
		c.fillStyle = '#5c6068';
		c.fillRect(0, 0, w, h);
		const n = 8;
		for (let i = 0; i < n; i++)
			for (let j = 0; j < n; j++) {
				const v = 150 + Math.floor(r() * 22);
				c.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
				c.fillRect(i * (w / n) + 4, j * (h / n) + 4, w / n - 8, h / n - 8);
			}
	}, [10, 10]);
	const floorM = new THREE.MeshStandardMaterial({ color: 0xa8acb2, map: slabTex, normalMap: rep(N.tile, 10, 10), normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.82 });
	const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 96), floorM);
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	g.add(floor);

	const goldM = new THREE.MeshStandardMaterial({ color: 0xd8a640, metalness: 1, roughness: 0.28, normalMap: rep(N.metal, 4, 1), normalScale: new THREE.Vector2(0.25, 0.25) });
	for (const [ri, ro] of [[5.4, 5.7], [7.6, 7.85]]) {
		const ring = new THREE.Mesh(new THREE.RingGeometry(ri, ro, 128), goldM);
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = 0.012;
		ring.receiveShadow = true;
		g.add(ring);
	}
	// rune circle (glows when the crystal wakes)
	const runeTex = canvasTex(1024, 1024, (c, w) => {
		c.clearRect(0, 0, w, w);
		c.translate(w / 2, w / 2);
		c.strokeStyle = '#9fe8ff';
		c.lineWidth = 10;
		c.beginPath();
		c.arc(0, 0, w * 0.46, 0, Math.PI * 2);
		c.stroke();
		c.lineWidth = 5;
		c.beginPath();
		c.arc(0, 0, w * 0.4, 0, Math.PI * 2);
		c.stroke();
		const r = makeRng(9);
		for (let i = 0; i < 36; i++) {
			c.save();
			c.rotate((i / 36) * Math.PI * 2);
			c.translate(0, -w * 0.43);
			c.lineWidth = 6;
			c.beginPath();
			const k = Math.floor(r() * 4);
			if (k === 0) { c.moveTo(-14, -10); c.lineTo(14, 10); c.moveTo(14, -10); c.lineTo(-14, 10); }
			if (k === 1) { c.arc(0, 0, 11, 0, Math.PI * 2); }
			if (k === 2) { c.moveTo(0, -14); c.lineTo(12, 12); c.lineTo(-12, 12); c.closePath(); }
			if (k === 3) { c.moveTo(-14, 0); c.lineTo(14, 0); c.moveTo(0, -14); c.lineTo(0, 14); }
			c.stroke();
			c.restore();
		}
		for (let i = 0; i < 6; i++) {
			c.rotate(Math.PI / 3);
			c.beginPath();
			c.moveTo(0, -w * 0.4);
			c.lineTo(w * 0.346, w * 0.2);
			c.stroke();
		}
	});
	const runeM = new THREE.MeshBasicMaterial({ map: runeTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x8fdcff });
	const rune = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), runeM);
	rune.rotation.x = -Math.PI / 2;
	rune.position.y = 0.02;
	g.add(rune);

	// ---- the crystal on its plinth (centre) ----
	const stoneM = (col: number, rx = 2, ry = 2) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, normalMap: rep(N.stone, rx, ry), normalScale: new THREE.Vector2(0.9, 0.9) });
	const plinth = new THREE.Group();
	const p1 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.45, 8), stoneM(0xb9b2a6));
	p1.position.y = 0.225;
	const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.9, 8), stoneM(0xc9c2b6));
	p2.position.y = 0.9;
	const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.18, 8), goldM);
	cap.position.y = 1.44;
	plinth.add(p1, p2, cap);
	shadow(plinth);
	const crystalM = new THREE.MeshPhysicalMaterial({ color: 0x7fd8ff, emissive: 0x2a8fd8, emissiveIntensity: 0.05, roughness: 0.08, metalness: 0, transmission: 0.35, thickness: 1, clearcoat: 1, flatShading: true });
	const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), crystalM);
	crystal.scale.set(0.8, 1.5, 0.8);
	crystal.position.y = 2.45;
	crystal.castShadow = true;
	plinth.add(crystal);
	const cLight = new THREE.PointLight(0x7fd8ff, 0, 14, 1.6);
	cLight.position.y = 2.4;
	plinth.add(cLight);
	g.add(plinth);

	// ---- walls, towers with blue cone roofs, windows ----
	const brick = canvasTex(512, 512, (c, w, h) => {
		const r = makeRng(3);
		c.fillStyle = '#7d7a76';
		c.fillRect(0, 0, w, h);
		const bh = h / 8;
		for (let j = 0; j < 8; j++)
			for (let i = -1; i < 5; i++) {
				const bw = w / 4;
				const x = i * bw + (j % 2) * bw * 0.5;
				const v = 196 + Math.floor(r() * 26);
				c.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
				c.fillRect(x + 4, j * bh + 4, bw - 8, bh - 8);
			}
	}, [6, 2]);
	const wallM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9, normalMap: rep(N.stone, 6, 2), normalScale: new THREE.Vector2(0.5, 0.5) });
	const trimM = stoneM(0xa9a094, 6, 1);
	const roofM = new THREE.MeshStandardMaterial({ color: 0x2e4f9e, roughness: 0.55, metalness: 0.15, normalMap: rep(N.wood, 3, 3), normalScale: new THREE.Vector2(0.5, 0.5) });
	const winM = new THREE.MeshStandardMaterial({ color: 0x1a1f2e, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.3 });
	const tower = (x: number, z: number, r: number, h: number) => {
		const t = new THREE.Group();
		const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 24), stoneM(0xd9d2c6, 3, 3));
		body.position.y = h / 2;
		const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.5, 24), trimM);
		band.position.y = h;
		const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, r * 2.6, 24), roofM);
		roof.position.y = h + 0.25 + r * 1.3;
		const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 12, 8), goldM);
		tip.position.y = h + 0.25 + r * 2.6 + 0.05;
		t.add(body, band, roof, tip);
		for (let k = 0; k < 3; k++) {
			const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.1), winM);
			const a = Math.atan2(-x, -z);
			w.position.set(Math.sin(a) * (r + 0.02), h * (0.35 + k * 0.2), Math.cos(a) * (r + 0.02));
			w.rotation.y = a;
			t.add(w);
		}
		t.position.set(x, 0, z);
		shadow(t);
		g.add(t);
		return t;
	};
	const segs = 18;
	for (let i = 0; i < segs; i++) {
		const a0 = (i / segs) * Math.PI * 2;
		const a1 = ((i + 1) / segs) * Math.PI * 2;
		const am = (a0 + a1) / 2;
		const R = R_YARD + 6;
		if (Math.abs(Math.sin(am)) < 0.17 && Math.cos(am) < 0) continue; // gate opening (−z)
		const len = 2 * R * Math.sin(Math.PI / segs) + 0.2;
		const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 7, 1.6), wallM);
		wall.position.set(Math.sin(am) * R, 3.5, Math.cos(am) * R);
		wall.rotation.y = am;
		g.add(wall);
		for (let k = 0; k < 4; k++) {
			const cr = new THREE.Mesh(new THREE.BoxGeometry(len / 8, 0.8, 1.7), trimM);
			const off = (k - 1.5) * (len / 4);
			cr.position.set(wall.position.x + Math.cos(am) * off, 7.4, wall.position.z - Math.sin(am) * off);
			cr.rotation.y = am;
			g.add(cr);
		}
		// arched windows on the inside face
		for (let k = 0; k < 2; k++) {
			const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.1), winM);
			const off = (k - 0.5) * (len / 2);
			w.position.set(Math.sin(am) * (R - 0.85) + Math.cos(am) * off, 4.6, Math.cos(am) * (R - 0.85) - Math.sin(am) * off);
			w.rotation.y = am;
			g.add(w);
		}
		if (i % 3 === 0) tower(Math.sin(a0) * (R + 0.2), Math.cos(a0) * (R + 0.2), 1.7 + rng() * 0.5, 10 + rng() * 4);
	}
	shadow(g);

	// ---- clock tower behind the crystal (+z) ----
	const ct = new THREE.Group();
	const ctBody = new THREE.Mesh(new THREE.BoxGeometry(5, 18, 5), stoneM(0xdcd5c9, 3, 6));
	ctBody.position.y = 9;
	const ctTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.8, 5.8), trimM);
	ctTop.position.y = 18.4;
	const ctRoof = new THREE.Mesh(new THREE.ConeGeometry(4.3, 7, 4), roofM);
	ctRoof.position.y = 22.3;
	ctRoof.rotation.y = Math.PI / 4;
	ct.add(ctBody, ctTop, ctRoof);
	const clock = buildClock(1.6);
	clock.g.position.set(0, 14.5, -2.56);
	clock.g.rotation.y = Math.PI;
	clock.set(10, 8);
	ct.add(clock.g);
	ct.position.set(0, 0, R_YARD + 8);
	shadow(ct);
	g.add(ct);

	// ---- grand gate (−z) ----
	const gate = new THREE.Group();
	const gl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 11, 2.4), stoneM(0xd2cbbf, 2, 4));
	gl.position.set(-4.2, 5.5, 0);
	const gr2 = gl.clone();
	gr2.position.x = 4.2;
	const lintel = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 2.6), trimM);
	lintel.position.y = 10.2;
	const doorM = new THREE.MeshStandardMaterial({ color: 0x6b3f22, roughness: 0.7, normalMap: rep(N.wood, 2, 2) });
	const d1 = new THREE.Mesh(new THREE.BoxGeometry(3, 8.6, 0.3), doorM);
	d1.position.set(-1.5, 4.3, 0.6);
	const d2 = d1.clone();
	d2.position.x = 1.5;
	gate.add(gl, gr2, lintel, d1, d2);
	gate.position.set(0, 0, -(R_YARD + 6));
	shadow(gate);
	g.add(gate);

	// ---- banners (cloth, they wave) ----
	const bannerTex = canvasTex(256, 512, (c, w, h) => {
		c.fillStyle = '#b3182b';
		c.fillRect(0, 0, w, h);
		c.fillStyle = '#e8b64a';
		c.fillRect(0, 0, w, 26);
		c.fillRect(18, 0, 10, h);
		c.fillRect(w - 28, 0, 10, h);
		c.translate(w / 2, h * 0.42);
		c.beginPath();
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
			c.lineTo(Math.cos(a) * 70, Math.sin(a) * 70);
			const b = a + Math.PI / 5;
			c.lineTo(Math.cos(b) * 30, Math.sin(b) * 30);
		}
		c.closePath();
		c.fill();
	});
	const banners: THREE.Mesh[] = [];
	const clothM = new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: 0.9, normalMap: rep(N.cloth, 2, 4), normalScale: new THREE.Vector2(0.7, 0.7) });
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2 + 0.13;
		if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) < 0) continue;
		const geo = new THREE.PlaneGeometry(1.6, 4.4, 8, 16);
		geo.translate(0, -2.2, 0);
		geo.userData.base = (geo.attributes.position.array as Float32Array).slice();
		const b = new THREE.Mesh(geo, clothM);
		const R = R_YARD + 5.1;
		b.position.set(Math.sin(a) * R, 6.6, Math.cos(a) * R);
		b.rotation.y = a + Math.PI;
		b.castShadow = true;
		b.userData.seed = i * 1.7;
		g.add(b);
		banners.push(b);
	}

	// ---- cherry trees + falling petals ----
	const petalM = new THREE.MeshStandardMaterial({ color: 0xf6a9c8, roughness: 0.8 });
	const trunkM = new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: 0.9, normalMap: rep(N.wood, 1, 3) });
	const trees: [number, number][] = [[-12, 6], [12, 6], [-13, -6], [13, -6], [-6, 13], [6, 13]];
	for (const [x, z] of trees) {
		const t = new THREE.Group();
		const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.4, 10), trunkM);
		tr.position.y = 1.7;
		t.add(tr);
		const blob = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), petalM, 9);
		const m4 = new THREE.Matrix4();
		for (let k = 0; k < 9; k++) {
			const s = 1.1 + rng() * 0.9;
			m4.compose(new THREE.Vector3((rng() - 0.5) * 3, 3.6 + rng() * 1.8, (rng() - 0.5) * 3), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.85, s));
			blob.setMatrixAt(k, m4);
		}
		t.add(blob);
		t.position.set(x, 0, z);
		shadow(t);
		g.add(t);
	}
	const NP = 260;
	const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0xffb7d2, side: THREE.DoubleSide, roughness: 0.7 }), NP);
	petals.userData.decor = true;
	const pSeed = Array.from({ length: NP }, () => [rng() * 34 - 17, rng() * 34 - 17, rng() * 7, rng() * 6.28, 0.3 + rng() * 0.5]);
	g.add(petals);

	// ---- tiered stands for the crowd (left and right, facing the centre) ----
	const standM = stoneM(0xc4bcae, 4, 1);
	for (const side of [-1, 1])
		for (let k = 0; k < 3; k++) {
			const st = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5 * (k + 1), 16), standM);
			st.position.set(side * (11.5 + k * 2), 0.25 * (k + 1), 0);
			shadow(st);
			g.add(st);
		}

	const m4 = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const update = (t: number, wake: number) => {
		for (const b of banners) {
			const pos = b.geometry.attributes.position as THREE.BufferAttribute;
			const base = b.geometry.userData.base as Float32Array;
			for (let i = 0; i < pos.count; i++) {
				const x = base[i * 3], y = base[i * 3 + 1];
				const k = -y / 4.4;
				pos.setZ(i, Math.sin(t * 2.2 + b.userData.seed + y * 1.3 + x) * 0.22 * k);
			}
			pos.needsUpdate = true;
			b.geometry.computeVertexNormals();
		}
		for (let i = 0; i < NP; i++) {
			const [x, z, y0, ph, sp] = pSeed[i];
			const y = 7 - ((y0 + t * sp) % 7);
			q.setFromEuler(new THREE.Euler(t * 2 + ph, t * 1.3 + ph, 0));
			m4.compose(new THREE.Vector3(x + Math.sin(t * 0.8 + ph) * 0.6, y, z + Math.cos(t * 0.6 + ph) * 0.6), q, new THREE.Vector3(1, 1, 1));
			petals.setMatrixAt(i, m4);
		}
		petals.instanceMatrix.needsUpdate = true;
		crystal.rotation.y = t * 0.6 + wake * t * 3;
		crystal.position.y = 2.25 + Math.sin(t * 1.8) * 0.06 + wake * 0.35;
		crystalM.emissiveIntensity = 0.05 + wake * 1.2;
		cLight.intensity = wake * 25;
		runeM.opacity = wake * 0.6;
		rune.rotation.z = t * 0.25;
	};
	return { g, update, crystal, plinth, clock };
}
