/**
 * Set: suburban street at night (STYLE_3D.md §4). The street runs along x;
 * the sidewalk is z 0..2.4 (characters walk at z ≈ 1.2), the road is z < 0,
 * front gardens and houses are z > 2.4, a second row of houses across the road.
 * Lamp posts stand every 12 units at x = -36.8 + 12k (…, -24.8, -12.8, -0.8, 11.2, 23.2).
 */
import * as THREE from 'three';
import { box, canvasTex, glowTexture, makeRng, mat, rbox } from './util';

export type Lamp = { x: number; light: THREE.SpotLight; head: THREE.MeshStandardMaterial; glow: THREE.Sprite; base: number };

export function buildNightStreet(scene: THREE.Scene, seed = 7) {
	const rnd = makeRng(seed);
	scene.fog = new THREE.FogExp2(0x0d1630, 0.028);
	const glowTex = glowTexture();

	// sky, stars, moon
	const skyTex = canvasTex(4, 512, (g, w, h) => {
		const gr = g.createLinearGradient(0, 0, 0, h);
		gr.addColorStop(0, '#050a1c');
		gr.addColorStop(0.55, '#0f1d44');
		gr.addColorStop(1, '#2a3a6a');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, h);
	});
	scene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })));
	const pts: number[] = [];
	for (let i = 0; i < 500; i++) {
		const a = rnd() * Math.PI * 2;
		const e = 0.15 + rnd() * 1.2;
		pts.push(Math.cos(a) * Math.cos(e) * 190, Math.sin(e) * 190, Math.sin(a) * Math.cos(e) * 190);
	}
	const sg = new THREE.BufferGeometry();
	sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
	scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.1, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
	const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: 0xe8eeff, fog: false }));
	moonDisc.position.set(-60, 70, 120);
	moonDisc.lookAt(0, 0, 0);
	scene.add(moonDisc);

	// lights: dark blue night, readable faces
	const hemi = new THREE.HemisphereLight(0x3d55a0, 0x120f18, 1.05);
	scene.add(hemi);
	const moon = new THREE.DirectionalLight(0x8fa6ff, 1.0);
	moon.position.set(-20, 30, -25);
	moon.castShadow = true;
	moon.shadow.mapSize.set(2048, 2048);
	Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
	moon.shadow.bias = -0.0004;
	scene.add(moon, moon.target);

	// ground
	const X0 = -70;
	const X1 = 60;
	const LEN = X1 - X0;
	const XC = (X0 + X1) / 2;
	const road = new THREE.Mesh(
		new THREE.PlaneGeometry(LEN, 14),
		mat(0x24262c, {
			roughness: 0.9,
			map: canvasTex(
				256,
				256,
				(g, w, h) => {
					g.fillStyle = '#5a5d66';
					g.fillRect(0, 0, w, h);
					for (let i = 0; i < 3000; i++) {
						g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.08})`;
						g.fillRect(rnd() * w, rnd() * h, 2, 2);
					}
				},
				[LEN / 4, 3],
			),
		}),
	);
	road.rotation.x = -Math.PI / 2;
	road.position.set(XC, 0, -7);
	road.receiveShadow = true;
	scene.add(road);
	for (let x = X0; x < X1; x += 6) {
		const d = box(3, 0.01, 0.18, mat(0xd8d2b0, { roughness: 0.8 }));
		d.position.set(x, 0.005, -7);
		d.castShadow = false;
		scene.add(d);
	}
	const curb = box(LEN, 0.18, 0.3, mat(0x8c8f97, { roughness: 0.8 }));
	curb.position.set(XC, 0.09, -0.15);
	scene.add(curb);
	const swTex = canvasTex(
		256,
		256,
		(g, w, h) => {
			g.fillStyle = '#b9bcc4';
			g.fillRect(0, 0, w, h);
			for (let i = 0; i < 2500; i++) {
				g.fillStyle = `rgba(0,0,0,${rnd() * 0.06})`;
				g.fillRect(rnd() * w, rnd() * h, 2, 2);
			}
			g.fillStyle = 'rgba(40,40,50,.55)';
			g.fillRect(0, 0, 3, h);
			g.fillRect(0, 0, w, 2);
		},
		[LEN / 2.4, 1],
	);
	const side = new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.14, 2.4), mat(0xffffff, { map: swTex, roughness: 0.85 }));
	side.position.set(XC, 0.07, 1.2);
	side.receiveShadow = true;
	scene.add(side);
	const grassTex = canvasTex(
		256,
		256,
		(g, w, h) => {
			g.fillStyle = '#2f6b2c';
			g.fillRect(0, 0, w, h);
			for (let i = 0; i < 6000; i++) {
				g.fillStyle = rnd() < 0.5 ? 'rgba(20,60,20,.35)' : 'rgba(90,150,70,.25)';
				g.fillRect(rnd() * w, rnd() * h, 1, 3);
			}
		},
		[LEN / 4, 4],
	);
	for (const z of [10.4, -22]) {
		const grass = new THREE.Mesh(new THREE.PlaneGeometry(LEN, 16), mat(0xffffff, { map: grassTex, roughness: 1 }));
		grass.rotation.x = -Math.PI / 2;
		grass.position.set(XC, 0.02, z);
		grass.receiveShadow = true;
		scene.add(grass);
	}

	// houses
	const brick = canvasTex(
		256,
		256,
		(g, w, h) => {
			g.fillStyle = '#7d3b30';
			g.fillRect(0, 0, w, h);
			for (let y = 0; y < h; y += 16)
				for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) {
					const v = 100 + rnd() * 50;
					g.fillStyle = `rgb(${v + 40},${v * 0.45},${v * 0.35})`;
					g.fillRect(x + 1, y + 1, 30, 14);
				}
		},
		[3, 2],
	);
	const siding = (c: string) =>
		canvasTex(
			128,
			128,
			(g, w, h) => {
				g.fillStyle = c;
				g.fillRect(0, 0, w, h);
				for (let y = 0; y < h; y += 8) {
					g.fillStyle = 'rgba(0,0,0,.18)';
					g.fillRect(0, y, w, 1);
				}
			},
			[2, 3],
		);
	const wallMats = [
		mat(0xffffff, { map: brick, roughness: 0.85 }),
		mat(0xffffff, { map: siding('#c9c1a8'), roughness: 0.8 }),
		mat(0xffffff, { map: siding('#8fa3b5'), roughness: 0.8 }),
		mat(0xffffff, { map: brick, roughness: 0.85, color: 0xd9c0b0 }),
	];
	const roofMat = mat(0x232a3d, { roughness: 0.7 });
	const trimMat = mat(0xeeeeee, { roughness: 0.6 });
	const windowOn = new THREE.MeshStandardMaterial({ color: 0x332211, emissive: 0xffb45a, emissiveIntensity: 1.6 });
	const windowOff = mat(0x1a2236, { roughness: 0.2, metalness: 0.3 });
	const house = (x: number, z: number, face: number, i: number) => {
		const g = new THREE.Group();
		const w = 7;
		const h = 4.6;
		const d = 6;
		const bodyM = box(w, h, d, wallMats[i % 4]);
		bodyM.position.y = h / 2;
		g.add(bodyM);
		const shape = new THREE.Shape();
		shape.moveTo(-w / 2 - 0.4, 0);
		shape.lineTo(0, 2.6);
		shape.lineTo(w / 2 + 0.4, 0);
		shape.lineTo(-w / 2 - 0.4, 0);
		const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: d + 0.8, bevelEnabled: false }), roofMat);
		roof.castShadow = roof.receiveShadow = true;
		roof.position.set(0, h, -d / 2 - 0.4);
		g.add(roof);
		const wins: [number, number, boolean][] = [
			[-2, 1.4, rnd() < 0.6],
			[2, 1.4, rnd() < 0.5],
			[-2, 3.4, rnd() < 0.4],
			[2, 3.4, rnd() < 0.5],
		];
		for (const [wx, wy, lit] of wins) {
			const fr = box(1.3, 1.5, 0.12, trimMat);
			fr.position.set(wx, wy, d / 2 + 0.03);
			g.add(fr);
			const gl = box(1.1, 1.3, 0.14, lit ? windowOn : windowOff);
			gl.position.set(wx, wy, d / 2 + 0.04);
			gl.castShadow = false;
			g.add(gl);
			const bar = box(1.1, 0.06, 0.16, trimMat);
			bar.position.set(wx, wy, d / 2 + 0.05);
			g.add(bar);
		}
		const door = box(1.1, 2.1, 0.14, mat(0x3b2416));
		door.position.set(0, 1.05, d / 2 + 0.04);
		g.add(door);
		const step = box(2, 0.25, 1, mat(0x9a9aa0));
		step.position.set(0, 0.12, d / 2 + 0.5);
		g.add(step);
		g.position.set(x, 0, z);
		g.rotation.y = face;
		scene.add(g);
	};
	let hi = 0;
	for (let x = X0 + 6; x < X1; x += 10.5) {
		house(x, 13, Math.PI, hi++);
		house(x + 4, -26, 0, hi++);
	}
	const leaf = mat(0x234d22, { roughness: 0.9 });
	const trunkM = mat(0x4a3322, { roughness: 0.9 });
	for (let x = X0 + 1; x < X1; x += 10.5) {
		const hd = rbox(3.2, 1.1, 1.1, 0.3, leaf);
		hd.position.set(x + rnd() * 2, 0.55, 4.2);
		scene.add(hd);
		if (rnd() < 0.7) {
			const tr = new THREE.Group();
			const tk = box(0.45, 2.6, 0.45, trunkM);
			tk.position.y = 1.3;
			tr.add(tk);
			const fo = rbox(2.6, 2.4, 2.6, 0.5, leaf);
			fo.position.y = 3.6;
			tr.add(fo);
			const fo2 = rbox(1.8, 1.6, 1.8, 0.4, leaf);
			fo2.position.y = 5;
			tr.add(fo2);
			tr.position.set(x + 5.2, 0, 6.5);
			scene.add(tr);
		}
	}

	// lamp posts
	const lamps: Lamp[] = [];
	const poleM = mat(0x1d2027, { roughness: 0.5, metalness: 0.4 });
	for (let x = -36.8; x < 30; x += 12) {
		const g = new THREE.Group();
		const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 10), poleM);
		p.position.y = 2.6;
		p.castShadow = true;
		g.add(p);
		const arm = box(0.1, 0.1, 1.2, poleM);
		arm.position.set(0, 5.1, -0.55);
		g.add(arm);
		const headM = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffd9a0, emissiveIntensity: 3 });
		const hd = box(0.5, 0.22, 0.5, headM);
		hd.position.set(0, 4.98, -1.1);
		hd.castShadow = false;
		g.add(hd);
		const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffc98a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
		glow.scale.set(2.6, 2.6, 1);
		glow.position.set(0, 4.85, -1.1);
		g.add(glow);
		const L = new THREE.SpotLight(0xffc27a, 60, 16, 0.75, 0.55, 1.6);
		L.position.set(0, 4.8, -1.1);
		L.target.position.set(0, 0, -1.3);
		g.add(L, L.target);
		g.position.set(x, 0, 2.4);
		scene.add(g);
		lamps.push({ x: Math.round(x * 10) / 10, light: L, head: headM, glow, base: 60 });
	}
	const lampAt = (x: number) => lamps.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
	/** Only the lamps that light the main action cast shadows (cost). */
	const shadowLamp = (x: number) => {
		const l = lampAt(x);
		l.light.castShadow = true;
		l.light.shadow.mapSize.set(1024, 1024);
		l.light.shadow.bias = -0.0005;
	};

	/** k = 0..1 brightness for one lamp (flicker, power cut). */
	const setLamp = (l: Lamp, k: number) => {
		l.light.intensity = l.base * k;
		l.head.emissiveIntensity = 3 * k;
		(l.glow.material as THREE.SpriteMaterial).opacity = 0.55 * k;
	};

	return { hemi, moon, lamps, lampAt, shadowLamp, setLamp, windowOn, glowTex };
}

/** Lamp flicker pattern: 1 = on, 0.08 = almost off. Deterministic in t. */
export const flicker = (t: number, from: number, to: number) => (t > from && t < to ? (Math.sin(t * 90) > 0.2 || Math.sin(t * 23) > 0.6 ? 1 : 0.08) : 1);
