/**
 * EP023 props, all built in code: street clock, bench, blanket fort, sign on a stick,
 * walking cane, pink bow, and a hair-colour helper (people age by changing hair colour).
 */
import * as THREE from 'three';
import type { Actor } from './r6';
import { box, canvasTex, mat, rbox } from './util';

export const textTex = (text: string, bg: string, fg: string, w = 512, h = 256, size = 70) =>
	canvasTex(w, h, (g, W, H) => {
		g.fillStyle = bg;
		g.fillRect(0, 0, W, H);
		g.strokeStyle = fg;
		g.lineWidth = 10;
		g.strokeRect(8, 8, W - 16, H - 16);
		g.fillStyle = fg;
		g.font = `700 ${size}px Fredoka, Arial Black, sans-serif`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		const ls = text.split('\n');
		ls.forEach((l, i) => g.fillText(l, W / 2, (H * (i + 0.5)) / ls.length + 4));
	});

/** clock with a face toward +z; set(h, m) */
export function buildClock(r = 0.6, post = 0) {
	const g = new THREE.Group();
	const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 32), mat(0xffffff));
	face.rotation.x = Math.PI / 2;
	g.add(face);
	const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 32), mat(0x2a2a30));
	rim.position.z = 0.04;
	g.add(rim);
	for (let i = 0; i < 12; i++) {
		const tk = box(0.05, i % 3 ? 0.08 : 0.16, 0.02, mat(0x2a2a30));
		const a = (i / 12) * Math.PI * 2;
		tk.position.set(Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.06);
		tk.rotation.z = -a;
		g.add(tk);
	}
	const hm = mat(0x1a1a1e);
	const hour = box(0.07, r * 0.5, 0.03, hm);
	hour.geometry.translate(0, r * 0.22, 0);
	hour.position.z = 0.08;
	const min = box(0.05, r * 0.78, 0.03, hm);
	min.geometry.translate(0, r * 0.36, 0);
	min.position.z = 0.1;
	g.add(hour, min);
	let pole: THREE.Mesh | null = null;
	if (post > 0) {
		pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, post, 10), mat(0x2a3a4a, { metalness: 0.4, roughness: 0.4 }));
		pole.position.y = -post / 2 - r;
		g.add(pole);
	}
	const set = (h: number, m: number) => {
		min.rotation.z = -(m / 60) * Math.PI * 2;
		hour.rotation.z = -((h % 12) / 12 + m / 720) * Math.PI * 2;
	};
	g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
	return { g, set };
}

export function buildBench() {
	const g = new THREE.Group();
	const wood = mat(0x9a6a3e, { roughness: 0.8 });
	const seat = rbox(2.0, 0.1, 0.7, 0.03, wood);
	seat.position.y = 0.5;
	g.add(seat);
	const back = rbox(2.0, 0.6, 0.08, 0.03, wood);
	back.position.set(0, 0.95, -0.36);
	g.add(back);
	for (const x of [-0.85, 0.85]) {
		const l = box(0.08, 0.45, 0.6, mat(0x3a3a40));
		l.position.set(x, 0.22, 0);
		g.add(l);
	}
	g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
	return g;
}

/** blanket fort: opening toward +z, inner floor cushion top at 0.12 */
export const FORT = { w: 2.9, d: 2.4, h: 3.3 };
export function buildFort() {
	const g = new THREE.Group();
	const blanket = mat(0x5aa0e0, { roughness: 0.95 });
	const blanket2 = mat(0xf2c14e, { roughness: 0.95 });
	const roof = rbox(FORT.w + 0.3, 0.08, FORT.d + 0.3, 0.03, blanket);
	roof.position.set(0, FORT.h, 0);
	g.add(roof);
	const back = box(FORT.w, FORT.h, 0.06, blanket2);
	back.position.set(0, FORT.h / 2, -FORT.d / 2);
	g.add(back);
	for (const s of [-1, 1]) {
		const side = box(0.06, FORT.h * 0.75, FORT.d, blanket);
		side.position.set((s * FORT.w) / 2, FORT.h - (FORT.h * 0.75) / 2, 0);
		g.add(side);
		const post = box(0.1, FORT.h, 0.1, mat(0x8a5a3a));
		post.position.set((s * FORT.w) / 2, FORT.h / 2, FORT.d / 2);
		g.add(post);
	}
	// scalloped front flap
	for (let i = 0; i < 6; i++) {
		const fl = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.32, 3), blanket2);
		fl.rotation.x = Math.PI;
		fl.position.set(-FORT.w / 2 + 0.24 + i * ((FORT.w - 0.48) / 5), FORT.h - 0.17, FORT.d / 2 + 0.05);
		fl.userData.decor = true;
		g.add(fl);
	}
	const cushion = rbox(FORT.w - 0.3, 0.12, FORT.d - 0.3, 0.05, mat(0xe86a8a, { roughness: 0.95 }));
	cushion.position.y = 0.06;
	g.add(cushion);
	// fairy lights along the roof edge
	for (let i = 0; i < 9; i++) {
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat([0xffd23a, 0xff6f91, 0x7ad0ff][i % 3], { emissive: [0xffd23a, 0xff6f91, 0x7ad0ff][i % 3], emissiveIntensity: 1.4 }));
		b.position.set(-FORT.w / 2 + 0.15 + i * ((FORT.w - 0.3) / 8), FORT.h - 0.05, FORT.d / 2 + 0.1);
		b.userData.decor = true;
		g.add(b);
	}
	g.traverse((o) => {
		const m = o as THREE.Mesh;
		m.castShadow = true;
		m.receiveShadow = true;
	});
	return g;
}

/** cardboard sign on a stick; swap(text) */
export function buildSign(text: string) {
	const g = new THREE.Group();
	const stick = box(0.08, 1.7, 0.08, mat(0x8a5a3a));
	stick.position.y = 0.85;
	g.add(stick);
	const m = new THREE.MeshStandardMaterial({ map: textTex(text, '#e9d3a6', '#c0282d'), roughness: 0.8 });
	const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.05), [mat(0xc49a62), mat(0xc49a62), mat(0xc49a62), mat(0xc49a62), m, mat(0xc49a62)]);
	board.position.set(0, 1.6, 0.05);
	g.add(board);
	const texs = new Map<string, THREE.Texture>([[text, m.map!]]);
	const swap = (s: string) => {
		if (!texs.has(s)) texs.set(s, textTex(s, '#e9d3a6', '#1f8a4c', 768, 384, 58));
		m.map = texs.get(s)!;
	};
	g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
	return { g, board, swap };
}

export function buildCane() {
	const g = new THREE.Group();
	const m = mat(0x7a4b2e, { roughness: 0.6 });
	const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), m);
	shaft.position.y = -0.475;
	g.add(shaft);
	const hook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 6, 12, Math.PI), m);
	hook.position.set(0.1, 0, 0);
	g.add(hook);
	g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
	return g;
}

export function buildBow(color = 0xff4f9a) {
	const g = new THREE.Group();
	const m = mat(color, { roughness: 0.5 });
	for (const s of [-1, 1]) {
		const w = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), m);
		w.rotation.z = (s * Math.PI) / 2;
		w.position.x = s * 0.13;
		g.add(w);
	}
	const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), m);
	g.add(k);
	return g;
}

/** materials of an actor's hair (found by colour) so age can recolour them */
export function hairOf(a: Actor, color: number) {
	const out: THREE.MeshStandardMaterial[] = [];
	a.head.traverse((o) => {
		const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
		if (m && !Array.isArray(m) && m.color && m.color.getHex() === color && !out.includes(m)) out.push(m);
	});
	const c0 = new THREE.Color(color);
	return (to: number, k: number) => out.forEach((m) => m.color.copy(c0).lerp(new THREE.Color(to), k));
}
