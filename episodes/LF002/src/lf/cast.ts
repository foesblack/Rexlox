/**
 * LF002 cast. Rexlox's costume follows the theme (bible §0 rule 3): natural skin,
 * only the goggles + spiky hair are fixed. Gods are invented (naskah v4).
 */
import * as THREE from 'three';
import { type Actor, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, mat, rbox } from '../three/util';

export const SKIN_REX = 0xf0c8a0;

/** Swap the master colours on the Rexlox model (theme costume). */
export function dressRex(a: Actor, o: { top: number; topTex?: THREE.Texture; pants: number; shoes: number }) {
	const front = new THREE.MeshStandardMaterial({ map: o.topTex ?? null, color: o.topTex ? 0xffffff : o.top, roughness: 0.7 });
	const coat = new THREE.MeshStandardMaterial({ color: o.top, roughness: 0.7 });
	const skin = new THREE.MeshStandardMaterial({ color: SKIN_REX, roughness: 0.45 });
	const pants = new THREE.MeshStandardMaterial({ color: o.pants, roughness: 0.7 });
	const shoes = new THREE.MeshStandardMaterial({ color: o.shoes, roughness: 0.55 });
	const swap = (m: THREE.Material) => {
		const sm = m as THREE.MeshStandardMaterial;
		const c = sm.color?.getHex();
		if (sm.map && c === 0xffffff) return front;
		if (c === 0x2865e8) return coat;
		if (c === 0xf8d038) return skin;
		if (c === 0x181820) return pants;
		if (c === 0xf8f8f8) return shoes;
		return m;
	};
	a.root.traverse((ob) => {
		const me = ob as THREE.Mesh;
		if (!me.isMesh || ob.userData.face) return;
		me.material = Array.isArray(me.material) ? me.material.map(swap) : swap(me.material);
	});
}

/** Newborn: Rexlox's head (spiky hair, no goggles yet: Sunyi gives them in babak 02) in a blanket bundle. */
export function buildBaby() {
	const a = buildRexActor();
	dressRex(a, { top: 0xf4efe6, pants: 0xf4efe6, shoes: 0xf4efe6 });
	// hide goggles (ring / lens / strap colours) and the body
	a.head.traverse((ob) => {
		const me = ob as THREE.Mesh;
		if (!me.isMesh) return;
		const c = (me.material as THREE.MeshStandardMaterial).color?.getHex?.();
		if (c === 0x737e84 || c === 0x38c8e8 || c === 0x183070 || c === 0x2f4fc0 || c === 0xffffff && !ob.userData.face) {
			if (!ob.userData.face) me.visible = false;
		}
	});
	a.head.children.forEach((ch) => {
		if ((ch as THREE.Group).isGroup && ch.children.some((m) => (m as THREE.Mesh).geometry instanceof THREE.CylinderGeometry)) ch.visible = false;
	});
	a.legs.forEach((l) => (l.visible = false));
	a.arms.forEach((l) => (l.visible = false));
	a.torso.visible = false;
	a.body.children.forEach((ch) => {
		if (ch !== a.head) ch.visible = false;
	});
	const root = new THREE.Group();
	const bundle = rbox(1.25, 0.95, 1.05, 0.42, mat(0xe8f1fb, { roughness: 0.95 }));
	bundle.position.y = 0.48;
	root.add(bundle);
	const fold = rbox(1.32, 0.3, 1.12, 0.14, mat(0xcfe0f2, { roughness: 0.95 }));
	fold.position.y = 0.95;
	root.add(fold);
	a.root.position.set(0, 1.02 - a.headY * 1, 0.02);
	root.add(a.root);
	// hospital bracelet with the secret letter "D" (naskah: huruf visual)
	const tag = canvasTex(256, 96, (g, w, h) => {
		g.fillStyle = '#fafafa';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#2a6fd8';
		g.fillRect(0, 0, 18, h);
		g.fillStyle = '#1b2333';
		g.font = '700 74px Fredoka';
		g.textAlign = 'center';
		g.fillText('D', w * 0.55, 74);
	});
	const band = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.02), new THREE.MeshStandardMaterial({ map: tag, roughness: 0.5 }));
	band.position.set(0.32, 0.78, 0.54);
	band.rotation.set(-0.3, 0.2, 0);
	root.add(band);
	return { root, a, band };
}

const coatTex = (base: string, line: string) =>
	(g: CanvasRenderingContext2D, w: number, h: number) => {
		g.fillStyle = base;
		g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(0,0,0,.08)';
		g.fillRect(w * 0.48, 0, w * 0.04, h);
		g.fillStyle = line;
		g.beginPath();
		g.moveTo(w * 0.34, 0);
		g.lineTo(w * 0.66, 0);
		g.lineTo(w * 0.5, h * 0.32);
		g.closePath();
		g.fill();
		g.fillStyle = '#2a6fd8';
		g.fillRect(w * 0.64, h * 0.3, w * 0.12, h * 0.05); // pen in the pocket
		g.fillStyle = 'rgba(0,0,0,.1)';
		g.fillRect(w * 0.6, h * 0.34, w * 0.2, h * 0.16);
	};

const SKINS = [0xf3d3b5, 0xeec39c, 0xe0ac69, 0xb07a4f, 0xf6dcc4];
const HAIRC = [0x15121c, 0x3a2418, 0x2a2a2a, 0x5a3a22, 0x8a8a8a];
export function buildDoctor(i: number) {
	const hairs = ['short', 'guru', 'ibu', 'bald', 'pony', 'kid', 'long'] as const;
	const hair = hairs[i % hairs.length];
	return buildR6({
		skin: SKINS[i % SKINS.length],
		top: 0xf4f6f8,
		topTex: coatTex('#f4f6f8', i % 3 === 0 ? '#7fc8b8' : '#8fb6e0'),
		sleeve: 1,
		pants: i % 3 === 0 ? 0x5fa898 : 0x6f8fb8,
		shoes: 0xf0f0f0,
		hair,
		hairColor: HAIRC[i % HAIRC.length],
		glasses: i % 4 === 1 ? 0x1b1b22 : undefined,
		lashes: hair === 'ibu' || hair === 'long' || hair === 'pony',
		faceStyle: i > 1 && i % 2 === 0 ? 'classic' : 'cartoon',
		head: i % 5 === 3 ? 'box' : 'cyl',
	});
}

export function buildAyah() {
	return buildR6({
		skin: 0xeec39c,
		top: 0x3f7f6a,
		topTex: (g, w, h) => {
			g.fillStyle = '#3f7f6a';
			g.fillRect(0, 0, w, h);
			g.fillStyle = 'rgba(255,255,255,.14)';
			for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 14, h);
			for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 14);
			g.fillStyle = '#f2efe8';
			g.beginPath();
			g.moveTo(w * 0.38, 0);
			g.lineTo(w * 0.62, 0);
			g.lineTo(w * 0.5, h * 0.16);
			g.closePath();
			g.fill();
		},
		sleeve: 0.45,
		pants: 0x3a3f4f,
		shoes: 0x2a2018,
		hair: 'ayah',
		hairColor: 0x15121c,
		beard: false,
	});
}

export function buildIbu(gown = true) {
	return buildR6({
		skin: 0xf3d3b5,
		top: gown ? 0xbfd9ee : 0xd8607a,
		sleeve: 0.45,
		pants: gown ? 0xbfd9ee : 0x3a3f5f,
		shoes: 0xf0f0f0,
		skirt: gown ? { color: 0xbfd9ee, cover: 0.85 } : undefined,
		hair: 'ibu',
		hairColor: 0x2a1810,
		lashes: true,
	});
}

/** The seven invented gods. Big, robed, glowing trim; Sunyi is hooded with no visible face. */
export const GODS = [
	{ id: 'raksa', name: 'RAKSA', robe: 0x24307a, glow: 0x6fa8ff, hair: 'short' as const, el: [0.6, 0.8, 1.8] },
	{ id: 'bara', name: 'BARA', robe: 0x8a2412, glow: 0xff7a2a, hair: 'bacon' as const, el: [1.8, 0.7, 0.2] },
	{ id: 'tirta', name: 'TIRTA', robe: 0x0f5f7a, glow: 0x3fd8e8, hair: 'long' as const, el: [0.3, 1.2, 1.6] },
	{ id: 'desir', name: 'DESIR', robe: 0xc8d8e2, glow: 0xe8f6ff, hair: 'pony' as const, el: [1.2, 1.4, 1.5] },
	{ id: 'rimba', name: 'RIMBA', robe: 0x2c6326, glow: 0x8ae86a, hair: 'kid' as const, el: [0.6, 1.6, 0.4] },
	{ id: 'batu', name: 'BATU AGUNG', robe: 0x6a5642, glow: 0xe8b45a, hair: 'bald' as const, el: [1.5, 1.0, 0.4] },
	{ id: 'sunyi', name: 'SUNYI', robe: 0x121016, glow: 0x9a7aff, hair: 'bald' as const, el: [0.5, 0.35, 1.2] },
];

export function buildGod(i: number) {
	const G = GODS[i];
	const hex = '#' + G.robe.toString(16).padStart(6, '0');
	const gl = '#' + G.glow.toString(16).padStart(6, '0');
	const a = buildR6({
		skin: i === 6 ? 0x101014 : [0xe8d2b8, 0xd9a070, 0xc9e0e8, 0xf2ece4, 0xb88a5a, 0xa8907a][i],
		top: G.robe,
		topTex: (g, w, h) => {
			g.fillStyle = hex;
			g.fillRect(0, 0, w, h);
			g.fillStyle = gl;
			g.fillRect(w * 0.46, 0, w * 0.08, h);
			g.fillRect(0, h * 0.8, w, h * 0.05);
			g.beginPath();
			g.arc(w / 2, h * 0.42, w * 0.12, 0, 7);
			g.fill();
			g.fillStyle = hex;
			g.beginPath();
			g.arc(w / 2, h * 0.42, w * 0.08, 0, 7);
			g.fill();
		},
		sleeve: 1,
		pants: G.robe,
		shoes: 0x2a2420,
		skirt: { color: G.robe, cover: 1, top: 0.6, bottom: 0.85 },
		hair: G.hair,
		hairColor: i === 3 ? 0xe8eef4 : i === 1 ? 0x8a1a08 : 0x1a1820,
		faceStyle: 'classic',
		scale: { torsoW: 1.08 },
	});
	a.root.scale.setScalar(1.45);
	// glowing trim: emissive on the robe-coloured parts
	a.root.traverse((ob) => {
		const me = ob as THREE.Mesh;
		if (!me.isMesh || ob.userData.face) return;
		const m = me.material as THREE.MeshStandardMaterial;
		if (!Array.isArray(me.material) && m.map) {
			m.emissiveMap = m.map;
			m.emissive = new THREE.Color(0xffffff);
			m.emissiveIntensity = 0.18;
		}
	});
	if (i === 6) {
		// Sunyi: deep hood, face is darkness
		const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 1.15, 28, 1, true, 0.55, Math.PI * 2 - 1.1), mat(0x121016, { roughness: 0.9, side: THREE.DoubleSide }));
		hood.position.y = 0.5;
		a.head.add(hood);
		const top = new THREE.Mesh(new THREE.SphereGeometry(0.66, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x121016, { roughness: 0.9 }));
		top.position.y = 1.05;
		a.head.add(top);
		const voidM = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), new THREE.MeshBasicMaterial({ color: 0x020203 }));
		voidM.position.set(0, 0.45, 0.52);
		a.head.add(voidM);
		a.head.children.forEach((ch) => {
			if (ch.userData.face) ch.visible = false;
		});
	}
	return a;
}

/** Kneel on the shins (R6: legs fold straight back, body drops), head bowed. */
export function kneel(a: Actor, k: number, bow = 0.35) {
	a.legs.forEach((l) => (l.rotation.x = 1.45 * k));
	a.body.position.y = -(a.hip - 0.26) * k;
	a.body.rotation.x = 0.12 * k;
	a.head.rotation.x = bow * k;
	a.arms[0].rotation.x = -0.5 * k;
	a.arms[1].rotation.x = -0.25 * k;
}

/** Sit on a seat: legs forward. Root y must be seatY - hip. */
export function sit(a: Actor) {
	a.legs.forEach((l) => (l.rotation.x = -1.5));
}
