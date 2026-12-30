/** LF002 film locations, built in code (STYLE_3D). Each set is centred on the origin, floor at y = 0. */
import * as THREE from 'three';
import { canvasTex, makeRng, mat, rbox } from '../three/util';
import { textTex } from '../three/props';
import { buildAcademy, type Normals } from '../uji/academy';
import { buildGod } from '../lf/cast';
import { banner, building, cityBlock, curtain, floodKit, headwall, hospitalBed, ivStand, monitorArm, pillar, skyline, stands, street, waterline } from './kit';

export type Look = { bg: number; fog: [number, number, number]; sun: [number, number, number, number]; sunCol: number; hemi: [number, number, number]; env: number; exp: number };
export type SetP = Record<string, number>;
export type Set = { g: THREE.Group; look: Look; spot: Record<string, THREE.Vector3>; update?: (t: number, p: SetP) => void; bounds?: THREE.Box3; ground?: (x: number, z: number) => number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const DAY: Look = { bg: 0x9cc8ec, fog: [0xbcd4ea, 40, 160], sun: [-20, 30, 14, 2.0], sunCol: 0xfff0dc, hemi: [0xcfe4ff, 0x6a5a48, 0.7], env: 0.5, exp: 0.82 };
const IN: Look = { bg: 0x2a2a30, fog: [0x2a2a30, 30, 90], sun: [-8, 14, 10, 1.1], sunCol: 0xfff2e0, hemi: [0xfff4e6, 0x5a4a40, 0.9], env: 0.45, exp: 0.85 };
const NIGHT: Look = { bg: 0x0c1226, fog: [0x101830, 30, 140], sun: [-15, 25, 10, 0.55], sunCol: 0x9fb4ff, hemi: [0x4a5a8a, 0x1a1a22, 0.45], env: 0.18, exp: 0.9 };

const M = new Map<string, THREE.MeshStandardMaterial>();
const mc = (c: number, r = 0.8, e = 0) => { const k = c + ':' + r + ':' + e; if (!M.has(k)) M.set(k, mat(c, { roughness: r, emissive: e ? c : 0, emissiveIntensity: e })); return M.get(k)!; };
function B(g: THREE.Object3D, w: number, h: number, d: number, c: number | THREE.Material, x: number, y: number, z: number, sh = true) {
	const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'number' ? mc(c) : c);
	m.position.set(x, y + h / 2, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m;
}
function C(g: THREE.Object3D, r: number, h: number, c: number | THREE.Material, x: number, y: number, z: number, seg = 20, r2 = r) {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), typeof c === 'number' ? mc(c) : c);
	m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function S(g: THREE.Object3D, r: number, c: number | THREE.Material, x: number, y: number, z: number) {
	const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), typeof c === 'number' ? mc(c) : c); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
}
function floor(g: THREE.Object3D, w: number, d: number, c: number | THREE.Material, y = 0) {
	const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), typeof c === 'number' ? mc(c, 0.9) : c); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m;
}
const tiles = (a: string, b: string, n = 8) => canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * w / n, j * h / n, w / n, h / n); } g.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); } }, [4, 4]);
const windowsTex = (wall: string, lit: string, dark: string, seed: number) => canvasTex(256, 512, (g, w, h) => { const r = makeRng(seed); g.fillStyle = wall; g.fillRect(0, 0, w, h); for (let y = 16; y < h - 20; y += 40) for (let x = 14; x < w - 20; x += 38) { g.fillStyle = r() < 0.55 ? lit : dark; g.fillRect(x, y, 22, 26); } });
function room(g: THREE.Group, w: number, d: number, h: number, wall: number, fl: THREE.Material | number, opts: { window?: 'left' | 'right' | 'back'; door?: 'left' | 'right' } = {}) {
	floor(g, w, d, fl); g.userData.bounds = new THREE.Box3(new THREE.Vector3(-w / 2 + 0.35, 0.25, -d / 2 + 0.35), new THREE.Vector3(w / 2 - 0.35, h - 0.25, d / 2 - 0.35));
	const wm = mc(wall, 0.92);
	const back = B(g, w, h, 0.2, wm, 0, 0, -d / 2, false); back.castShadow = false;
	for (const s of [-1, 1]) {
		const side = s < 0 ? 'left' : 'right';
		if (opts.window === side) {
			B(g, 0.2, 1.0, d, wm, s * w / 2, 0, 0, false); B(g, 0.2, h - 3.0, d, wm, s * w / 2, 3.0, 0, false);
			B(g, 0.2, 2.0, d / 2 - 1.6, wm, s * w / 2, 1.0, -d / 4 - 0.8, false); B(g, 0.2, 2.0, d / 2 - 1.6, wm, s * w / 2, 1.0, d / 4 + 0.8, false);
			const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.25 })); glass.position.set(s * w / 2, 2, 0); glass.rotation.y = Math.PI / 2; g.add(glass);
		} else B(g, 0.2, h, d, wm, s * w / 2, 0, 0, false);
	}
	const front = B(g, w, h, 0.2, wm, 0, 0, d / 2, false); front.castShadow = false;
	const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mc(0xf4f2ee, 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil);
}
const lamp = (g: THREE.Object3D, x: number, y: number, z: number, c = 0xfff0d8, i = 6, d = 14) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); g.add(l); return l; };

// ---------------------------------------------------------------------------
export function buildSets(scene: THREE.Scene, N: Normals, need: string[]): Record<string, Set> {
	const out: Record<string, Set> = {};
	const mk = (name: string, f: (g: THREE.Group) => Omit<Set, 'g'>) => { if (!need.includes(name)) return; const g = new THREE.Group(); g.visible = false; scene.add(g); out[name] = { g, ...f(g) }; if (g.userData.bounds && !out[name].bounds) out[name].bounds = g.userData.bounds; };

	mk('hosp', (g) => { // hospital room, babak 01-02
		room(g, 14, 12, 4.2, 0xe4ece8, mat(0xffffff, { map: tiles('#dfe6e4', '#d2dbd8') }), { window: 'right', door: 'left' });
		hospitalBed(g, 0, -1.5); ivStand(g, 1.35, -2.5); headwall(g, 0, 1.35, -5.85, 3.4);
		monitorArm(g, -1.7, -2.4, new THREE.MeshBasicMaterial({ map: textTex('♥ 128', '#0a1a14', '#4aff8a', 256, 180, 60) }));
		curtain(g, -4.6, 0.4, 4.2, Math.PI / 2); curtain(g, 4.2, -3.4, 2.6, 0.2);
		skyline(g, 8.2, 2.2, 0, 14, 6, -Math.PI / 2, false);
		B(g, 1.0, 0.8, 0.5, 0xd8dee4, 3.6, 0, -5.4); B(g, 0.5, 0.9, 0.5, 0xe8ecf0, -5.8, 0, -4.4); C(g, 0.25, 0.5, 0x5a9a5a, -5.8, 0.9, -4.4);
		for (const x of [-3, 3]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.6), new THREE.MeshBasicMaterial({ color: 0xfff8ec })); p.rotation.x = Math.PI / 2; p.position.set(x, 4.18, -1); g.add(p); }
		lamp(g, 0, 3.8, 0, 0xfff4e4, 10, 16);
		B(g, 1.2, 2.4, 0.1, 0xa87a4a, -6.88, 0, 2);
		return { look: { ...IN, exp: 0.8 }, spot: { bed: V(0, 0.9, -1.5) } };
	});
	mk('hospx', (g) => { // hospital + city at night (lift-off, blackout)
		floor(g, 400, 400, 0x2a2e36);
		const rng = makeRng(3); const city: THREE.Mesh[] = [];
		const lit = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({ map: windowsTex('#3a3f4a', '#ffd88a', '#1a1e26', 10 + i), emissiveMap: windowsTex('#000000', '#ffd88a', '#000000', 10 + i), emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.8 }));
		for (let i = 0; i < 70; i++) { const a = rng() * Math.PI * 2, r = 22 + rng() * 80; const h = 6 + rng() * 22; const b = B(g, 6 + rng() * 6, h, 6 + rng() * 6, lit[i % 3], Math.cos(a) * r, 0, Math.sin(a) * r); city.push(b); }
		const H = new THREE.Group(); g.add(H);
		const hw = new THREE.MeshStandardMaterial({ map: windowsTex('#e8ecf0', '#bfe4ff', '#7a8a9a', 4), emissiveMap: windowsTex('#000000', '#9fd4ff', '#000000', 4), emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.7 });
		B(H, 14, 16, 10, hw, 0, 0, 0); B(H, 4, 3, 0.3, new THREE.MeshBasicMaterial({ map: textTex('+ RS', '#d82a2a', '#ffffff', 256, 180, 80) }), 0, 12, 5.1, false);
		B(H, 14.4, 0.6, 10.4, 0x9aa4ae, 0, 16, 0); const rock = C(H, 7, 3, 0x5a4a3a, 0, -3, 0, 12, 9); rock.visible = false;
		const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const r = makeRng(i)(); return i % 3 === 1 ? 60 + r * 120 : (r - 0.5) * 500; }), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, fog: false }));
		g.add(stars);
		const seven = new THREE.Group(); g.add(seven);
		for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), new THREE.MeshBasicMaterial({ color: [0x6fa8ff, 0xff7a2a, 0x3fd8e8, 0xe8f6ff, 0x8ae86a, 0xe8b45a, 0x9a7aff][i], fog: false })); s.position.set(-30 + i * 10, 120 + Math.sin(i) * 8, -150); seven.add(s); }
		return { look: NIGHT, spot: { door: V(0, 0, 6) }, update: (_t, p) => {
			H.position.y = p.lift ?? 0; H.rotation.z = (p.lift ?? 0) * 0.002; H.position.x = p.shift ?? 0; rock.visible = (p.lift ?? 0) > 0.5;
			for (const m of lit) m.emissiveIntensity = (p.dark ?? 0) > 0.5 ? 0.0 : 0.9; hw.emissiveIntensity = (p.dark ?? 0) > 0.5 ? 0.15 : 0.6;
			seven.visible = (p.stars ?? 0) > 0.5; seven.children.forEach((s, i) => (s.visible = i >= (p.out ?? 0)));
		} };
	});
	mk('home', (g) => { // house interior: dining, kitchen, window, aquarium, laundry
		room(g, 12, 10, 3.6, 0xf2e2c4, mat(0xffffff, { map: tiles('#c8a27a', '#b89268', 6) }), { window: 'left' });
		B(g, 3, 0.1, 1.6, 0x9a6a3a, 0, 0.85, 0); for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) B(g, 0.1, 0.85, 0.1, 0x7a4a2a, x, 0, z);
		for (const [x, z] of [[-0.8, -1.2], [0.8, -1.2], [-0.8, 1.2], [0.8, 1.2]]) { B(g, 0.6, 0.08, 0.6, 0x7a4a2a, x, 0.5, z); B(g, 0.6, 0.7, 0.08, 0x7a4a2a, x, 0.5, z + (z > 0 ? 0.28 : -0.28)); }
		B(g, 5, 0.95, 0.8, 0xe8e4dc, 1.5, 0, -4.5); B(g, 5, 0.06, 0.85, 0x5a5a62, 1.5, 0.95, -4.5); B(g, 5, 0.8, 0.5, 0xd8d0c4, 1.5, 2.2, -4.7);
		B(g, 1.6, 0.9, 0.6, 0x6a4a2a, 4.6, 0, -2.6); B(g, 1.2, 0.7, 0.5, new THREE.MeshStandardMaterial({ color: 0x8fd8f0, transparent: true, opacity: 0.45, roughness: 0.05 }), 4.6, 0.9, -2.6, false);
		lamp(g, 4.6, 1.8, -2.6, 0x8fe0ff, 1.5, 3);
		B(g, 1.1, 2.3, 0.1, 0xb07a4a, 5.94, 0, 2.6).rotation.y = Math.PI / 2;
		B(g, 0.08, 1.6, 0.08, 0x9a9aa4, -4.2, 0, 3); B(g, 0.08, 1.6, 0.08, 0x9a9aa4, -4.2, 0, 1); C(g, 0.02, 2, 0xe8e8e8, -4.2, 1.6, 2).rotation.x = Math.PI / 2;
		const cloth: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const c = B(g, 0.05, 0.7, 0.4, [0xe85a5a, 0x5a8ae8, 0xf2f2f2, 0x6ad88a][i], -4.2, 0.9, 1.3 + i * 0.45, false); cloth.push(c); }
		B(g, 0.9, 1.2, 0.35, 0x6a4a2a, -1.5, 0, -4.7); const tv = B(g, 1.6, 0.9, 0.08, 0x111111, -1.5, 1.7, -4.75, false); void tv;
		const ironB = B(g, 1.6, 0.08, 0.5, 0xc8c8d0, -3.2, 0.9, -1.5); void ironB;
		lamp(g, 0, 3.3, 0, 0xfff0d8, 9, 14);
		return { look: IN, spot: { table: V(0, 0.95, 0), aquarium: V(4.6, 1.25, -2.6), window: V(-6, 2, 0), laundry: V(-4.2, 1.2, 2) }, update: (t, p) => { cloth.forEach((c, i) => { c.rotation.x = (p.wind ?? 0) * (0.8 + 0.3 * Math.sin(t * 9 + i)); }); } };
	});
	mk('bath', (g) => {
		room(g, 6, 6, 3.2, 0xbfe2ea, mat(0xffffff, { map: tiles('#eaf4f6', '#cfe4ea', 10) }));
		B(g, 1.8, 0.7, 1.0, 0xf6f6f6, 0, 0, -1.8); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x2a7f9a, roughness: 0.05, transparent: true, opacity: 0.85 })); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.66, -1.8); g.add(w);
		const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 3), mc(0x5a6a7a)); fin.position.set(0.3, 0.8, -1.8); g.add(fin);
		const fishy = rbox(0.12, 0.06, 0.04, 0.02, mc(0xf2a23a)); fishy.position.set(-0.3, 0.6, -1.8); g.add(fishy);
		C(g, 0.03, 0.4, 0xc8c8d0, 0.8, 0.7, -2.2); const door = new THREE.Group(); door.position.set(-1.0, 0, 2.95); g.add(door); B(door, 1.0, 2.2, 0.06, 0xb07a4a, 0.5, 0, 0);
		lamp(g, 0, 3, 0, 0xffffff, 6, 9);
		return { look: IN, spot: { tub: V(0, 0.7, -1.8), door: V(-0.5, 0, 2.6) }, update: (t, p) => { w.visible = (p.water ?? 1) > 0.5; fin.visible = (p.fin ?? 0) > 0.5; fin.position.x = 0.3 + Math.sin(t * 1.5) * 0.25; fishy.visible = w.visible; fishy.position.x = -0.3 + Math.sin(t * 2) * 0.2; door.rotation.y = -(p.door ?? 1.4); } };
	});
	mk('sea', (g) => {
		floor(g, 600, 600, mat(0xe2cc94, { roughness: 1 }));
		const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x2a7f9a, roughness: 0.15, transparent: true, opacity: 0.9 })); sea.rotation.x = -Math.PI / 2; g.add(sea);
		const boat = new THREE.Group(); g.add(boat); B(boat, 1.4, 0.5, 4, 0xc8502a, 0, 0, 0); B(boat, 1.2, 0.12, 3.6, 0x8a5a3a, 0, 0.45, 0); C(boat, 0.05, 3, 0x8a6a4a, 0, 0.5, 0.6);
		boat.position.set(2.2, 0, -1); boat.rotation.z = 0.12;
		for (let i = 0; i < 10; i++) { const r = makeRng(i)(); B(g, 0.5, 0.15, 0.35, 0x8a8a7a, -8 + r * 16, 0, -6 + i * 1.3); }
		const fishes: THREE.Mesh[] = []; for (let i = 0; i < 5; i++) { const f = rbox(0.3, 0.12, 0.08, 0.04, mc(0xc0c8d0, 0.3)); f.position.set(-3 + i * 1.4, 0.06, 1 + (i % 2)); g.add(f); fishes.push(f); }
		return { look: { ...DAY, bg: 0x8ec6ee }, spot: { boat: V(2.2, 0, -1) }, update: (t, p) => { sea.position.y = (p.sea ?? 0) * 1.6 - 0.05 - 1.5; fishes.forEach((f, i) => { f.visible = (p.sea ?? 0) < 0.5; f.rotation.z = Math.sin(t * 12 + i) * 0.6; f.position.y = 0.08 + Math.abs(Math.sin(t * 6 + i)) * 0.15; }); } };
	});
	mk('brok', (g) => { // house on a 300 m broccoli
		const stalk = C(g, 2.4, 300, mat(0x7ab84a, { roughness: 0.8 }), 0, -306, 0, 16, 1.8); void stalk;
		for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2 + (i % 5) * 0.9; S(g, 2.2 + (i % 3) * 0.6, mc(0x3f8a2a, 0.9), Math.cos(a) * r, -5.5 - (i % 4) * 1.2, Math.sin(a) * r); }
		B(g, 8, 0.4, 8, 0x8a6a4a, 0, -0.4, 0); B(g, 6, 3.2, 5, 0xf2e2c4, 0, 0, 0); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), mc(0xc8503a)); roof.position.y = 4.3; roof.rotation.y = Math.PI / 4; g.add(roof);
		B(g, 1.4, 1.2, 0.1, 0xcfe8ff, -1.2, 1.2, 2.51); B(g, 1.1, 2.1, 0.1, 0x9a6a3a, 1.4, 0, 2.51);
		const ground = floor(g, 900, 900, mat(0xffffff, { map: canvasTex(512, 512, (c, w, h) => { const r = makeRng(9); c.fillStyle = '#6aa84a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = ['#d8503a', '#f2e2c4', '#5a6a8a', '#3a7a2a'][i % 4]; c.fillRect(r() * w, r() * h, 6, 6); } }, [6, 6]) }), -300); void ground;
		const clouds = new THREE.Group(); g.add(clouds); for (let i = 0; i < 18; i++) { const r = makeRng(i * 7); const c = S(clouds, 4 + r() * 5, mat(0xffffff, { roughness: 1 }), (r() - 0.5) * 120, -12 - r() * 20, (r() - 0.5) * 120); c.scale.y = 0.45; c.castShadow = false; }
		return { look: { ...DAY, fog: [0xd8e8f6, 60, 420] }, spot: { door: V(1.4, 0, 2.8), window: V(-1.2, 1.8, 2.8) }, update: (t) => { clouds.rotation.y = t * 0.01; } };
	});
	mk('asteria', (g) => { // white city, river and the bridge (dream / memory / sky)
		floor(g, 160, 160, mat(0xe8e4da, { roughness: 0.9 }));
		const river = new THREE.Mesh(new THREE.PlaneGeometry(160, 8), new THREE.MeshStandardMaterial({ color: 0x5fb8d8, roughness: 0.08, metalness: 0.1 })); river.rotation.x = -Math.PI / 2; river.position.y = 0.03; g.add(river);
		const white = mc(0xf6f4ee, 0.85); const roofB = mc(0x7fb0d8, 0.6); const rng = makeRng(21);
		for (let i = 0; i < 46; i++) { const x = (rng() - 0.5) * 120; const z = (rng() < 0.5 ? -1 : 1) * (8 + rng() * 50); const h = 3 + rng() * 9; B(g, 4 + rng() * 4, h, 4 + rng() * 4, white, x, 0, z); const r = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2, 4), roofB); r.position.set(x, h + 1, z); r.rotation.y = Math.PI / 4; g.add(r); }
		const bridge = new THREE.Group(); g.add(bridge);
		const arch = new THREE.Mesh(new THREE.TorusGeometry(5, 0.5, 8, 32, Math.PI), white); arch.rotation.y = Math.PI / 2; arch.position.y = -3.6; arch.scale.set(1, 1, 1); bridge.add(arch);
		B(bridge, 2.8, 0.3, 15, white, 0, 1.1, 0); for (const s of [-1, 1]) for (let k = -7; k <= 7; k++) C(bridge, 0.07, 0.8, 0xd8d4ca, s * 1.3, 1.4, k);
		for (const s of [-1, 1]) B(bridge, 0.15, 0.1, 15, 0xd8d4ca, s * 1.3, 2.2, 0);
		const tower = new THREE.Group(); tower.position.set(-4, 0, -26); g.add(tower); B(tower, 5, 18, 5, white, 0, 0, 0); const roofT = new THREE.Mesh(new THREE.ConeGeometry(4, 5, 4), roofB); roofT.position.y = 20.5; roofT.rotation.y = Math.PI / 4; tower.add(roofT);
		const face = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), mc(0xfffbea, 0.6)); face.position.set(0, 14, 2.52); tower.add(face);
		const hand = B(tower, 0.15, 1.5, 0.05, 0x1a1a1a, 0, 13.9, 2.56, false); hand.geometry.translate(0, 0.65, 0);
		const under = C(g, 70, 40, mc(0x8a7a6a, 1), 0, -40, 0, 18, 30); under.visible = false;
		const birds: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.6, 3), mc(0x2a2a2a)); b.rotation.z = Math.PI / 2; g.add(b); birds.push(b); }
		return { look: { ...DAY, bg: 0xbfe0f6, fog: [0xe8f2fa, 30, 140], exp: 0.78 }, spot: { bridge: V(0, 1.4, 0), tower: V(-4, 0, -26) }, ground: (x, z) => (Math.abs(x) < 1.35 && Math.abs(z) < 7.5 ? 1.4 : 0), update: (t, p) => {
			const run = p.frozen ? 0 : 1; hand.rotation.z = -(p.clock ?? 0) * 0.1 - t * 0.02 * run; under.visible = (p.float ?? 0) > 0.5;
			birds.forEach((b, i) => { const tt = run ? t : 0; b.position.set(-30 + ((tt * 3 + i * 9) % 60), 12 + Math.sin(i) * 3, -10 + i * 2); });
			river.material.color.setHex(p.frozen ? 0x8fc8e0 : 0x5fb8d8);
		} };
	});
	mk('kelas', (g) => { // classroom
		room(g, 12, 10, 3.6, 0xeef2d8, mat(0xffffff, { map: tiles('#c8b48a', '#bca67a', 6) }), { window: 'left' });
		B(g, 5, 1.6, 0.08, 0x2a4a3a, 0, 1.0, -4.85);
		for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -3.2 + c * 3.2, z = -1.6 + r * 1.9; B(g, 1.3, 0.06, 0.7, 0xc89a5a, x, 0.7, z); B(g, 0.08, 0.7, 0.08, 0x5a5a62, x, 0, z); B(g, 0.5, 0.06, 0.5, 0x5a5a62, x, 0.42, z + 0.6); }
		const bag = B(g, 0.45, 0.5, 0.2, mat(0xffffff, { map: textTex('E', '#e8a23a', '#ffffff', 128, 128, 90) }), 0.55, 0, -1.0); void bag;
		lamp(g, 0, 3.3, 0, 0xfff4e4, 8, 14);
		return { look: IN, spot: { desk: V(0, 0.76, -1.6), board: V(0, 1.8, -4.8) } };
	});
	mk('yardS', (g) => { // primary school yard with the swing, fence and road
		floor(g, 200, 200, mat(0x7ab84a, { roughness: 1 }));
		B(g, 30, 7, 8, mat(0xffffff, { map: windowsTex('#f2d8a8', '#bfe4ff', '#9ac8e8', 5) }), 0, 0, -16);
		const swing = new THREE.Group(); g.add(swing); for (const s of [-1, 1]) { const p = B(swing, 0.12, 3.4, 0.12, 0xd84a3a, s * 1.6, 0, 0.8); p.rotation.x = 0.25; const q = B(swing, 0.12, 3.4, 0.12, 0xd84a3a, s * 1.6, 0, -0.8); q.rotation.x = -0.25; }
		C(swing, 0.08, 3.4, 0xd84a3a, 0, 3.25, 0).rotation.z = Math.PI / 2;
		const seatP = new THREE.Group(); seatP.position.set(0, 3.25, 0); swing.add(seatP); for (const s of [-0.35, 0.35]) C(seatP, 0.015, 2.4, 0x9a9aa4, s, -2.4, 0); B(seatP, 0.9, 0.06, 0.4, 0x3a3a42, 0, -2.45, 0);
		for (let x = -30; x <= 30; x += 1.2) B(g, 0.08, 1.4, 0.08, 0x8a8a92, x, 0, 9); B(g, 60, 0.08, 0.08, 0x8a8a92, 0, 1.3, 9);
		floor(g, 200, 8, mc(0x3a3a42, 0.9), 0.01).position.z = 15;
		for (let x = -40; x < 40; x += 6) B(g, 2, 0.02, 0.25, 0xf2f2f2, x, 0.012, 15, false);
		return { look: DAY, spot: { swing: V(0, 0.83, 0), fence: V(0, 0, 9), road: V(0, 0, 15) }, update: (_t, p) => { seatP.rotation.x = p.swing ?? 0; seatP.visible = (p.broken ?? 0) < 0.5; } };
	});
	mk('roof', (g) => { // rooftop in the rain, then the flooded street with a floating wardrobe
		floor(g, 300, 300, mc(0x4a4a52, 0.9));
		const rng = makeRng(31); const wl: THREE.Mesh[] = [];
		for (let i = 0; i < 44; i++) { const x = (rng() - 0.5) * 110, z = (rng() - 0.5) * 110; if (Math.abs(x) < 9 && Math.abs(z) < 9) continue; if (Math.abs(x - 12) < 5 && Math.abs(z - 6) < 5) continue; const w = 6 + rng() * 4, h = 5 + rng() * 9; building(g, x, z, w, h, w, 60 + i); wl.push(waterline(g, x, z, w, w)); }
		const fk = floodKit(g, 33);
		B(g, 8, 4, 6, 0xf2e2c4, 0, 0, 0); const rf = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.4, 4), mc(0xb8503a)); rf.position.y = 5.2; rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; g.add(rf);
		B(g, 2.4, 0.2, 2.4, 0x8a5a3a, 0, 6.3, 0);
		const water = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x5a7a7a, roughness: 0.1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; g.add(water);
		const lem = new THREE.Group(); g.add(lem); B(lem, 2, 2.2, 1, 0x8a5a3a, 0, 0, 0); B(lem, 0.05, 2, 0.02, 0x5a3a1a, 0, 0.1, 0.51);
		const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ color: 0x5fb8e8, roughness: 0.05, transparent: true, opacity: 0.75 })); g.add(ball);
		return { look: { ...DAY, bg: 0x5a6270, fog: [0x6a7280, 20, 110], sun: [-10, 30, 10, 0.6], hemi: [0x9aa8b8, 0x3a3a3a, 0.8], exp: 0.85 }, spot: { roof: V(0, 6.5, 0), lemari: V(12, 0, 6) }, update: (t, p) => {
			water.position.y = (p.flood ?? 0) * 3.2 + 0.02; water.visible = (p.flood ?? 0) > 0.01;
			wl.forEach((m) => { m.visible = water.visible; m.scale.y = Math.max(0.01, water.position.y + 0.3); }); fk.update(t, water.position.y, water.visible && (p.flood ?? 0) > 0.3);
			lem.visible = (p.lemari ?? 0) > 0.5; lem.position.set(12 + Math.sin(t * 0.4) * 0.5, water.position.y - 0.9, 6); lem.rotation.y = Math.sin(t * 0.3) * 0.3; lem.rotation.z = Math.sin(t * 0.9) * 0.04;
			ball.visible = (p.ball ?? 0) > 0.01; ball.scale.setScalar(0.1 + (p.ball ?? 0) * 18); ball.position.set(0, 14 + (p.ball ?? 0) * 20 + (p.throw ?? 0) * 40, -(p.throw ?? 0) * 260);
		} };
	});
	mk('city', (g) => { // town centre: ice cream cart, crowd, plane, runway
		floor(g, 800, 800, mc(0x6a6e76, 0.95));
		street(g, { width: 9, z0: -70, z1: 40, seed: 41 }); cityBlock(g, { z0: -70, z1: 40, half: 7.5, rows: 3, seed: 42 });
		const rng = makeRng(41); for (let i = 0; i < 40; i++) { const a = rng() * 6.28, r = 110 + rng() * 200; building(g, Math.cos(a) * r, Math.sin(a) * r, 12, 14 + rng() * 40, 12, i + 7); }
		const cart = new THREE.Group(); cart.position.set(3, 0, 3); g.add(cart); B(cart, 2, 1, 1, 0xf2f2f2, 0, 0.3, 0); C(cart, 0.04, 1.4, 0xe85a8a, 0, 1.3, 0); const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12), mc(0xe85a8a)); um.position.y = 2.9; cart.add(um);
		for (const x of [-0.6, 0.6]) { const wh = C(cart, 0.3, 0.1, 0x2a2a2a, x, 0.3, 0.55); wh.rotation.x = Math.PI / 2; }
		const plane = new THREE.Group(); g.add(plane); const pm = mc(0xf2f4f6, 0.5);
		const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 26, 16), pm); fus.rotation.z = Math.PI / 2; plane.add(fus); const nose = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 10), pm); nose.position.x = 13; nose.scale.x = 1.5; plane.add(nose);
		B(plane, 5, 0.3, 14, pm, 0, -0.3, 7.5); const wingR = B(plane, 5, 0.3, 14, pm, 0, -0.3, -7.5); B(plane, 3, 4, 0.3, 0x2a5ad8, -11, 1, 0); B(plane, 3, 0.2, 8, pm, -11, 0.5, 0);
		for (const z of [5, -5]) { const n = C(plane, 0.75, 3, z > 0 ? mc(0xb8bcc2, 0.4) : mc(0x3a3a3e, 0.9), 1, -2.2, z, 16); n.rotation.z = Math.PI / 2; n.position.set(1.5, -1.4, z); }
		const fireE = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.8 })); fireE.position.set(-0.6, -1.4, -5); plane.add(fireE);
		for (let i = 0; i < 24; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mc(0x1a2a3a, 0.2)); w.position.set(9 - i * 0.8, 0.6, 2.01); plane.add(w); }
		B(plane, 26, 0.3, 0.1, 0x2a5ad8, 0, 0.5, 2.02, false);
		const runway = B(g, 30, 1, 400, 0x5a4a3a, 0, -1, -260); const strip = B(g, 1, 0.05, 380, 0xf2f2f2, 0, 0, -260, false);
		return { look: DAY, spot: { cart: V(3, 0, 3), sky: V(0, 60, -120) }, update: (t, p) => {
			plane.visible = (p.plane ?? 0) > 0; const k = p.plane ?? 0; plane.position.set(-80 + k * 80, 120 - k * 110 + (p.land ?? 0) * 8, -200 + k * 60 + (p.land ?? 0) * -40); plane.rotation.z = -0.35 * (1 - (p.land ?? 0)); plane.rotation.x = (p.spin ?? 0) * Math.sin(t * 3) * 0.5;
			plane.rotation.y = Math.PI * 0.85; wingR.visible = (p.broken ?? 0) < 0.5; fireE.visible = (p.land ?? 0) < 0.5; fireE.scale.setScalar(0.8 + 0.3 * Math.sin(t * 17));
			runway.position.y = -1 + (p.runway ?? 0) * 1.0; strip.visible = (p.runway ?? 0) > 0.9;
		} };
	});
	const academy = (g: THREE.Group) => { const A = buildAcademy(g as unknown as THREE.Scene, N); A.plinth.visible = false; return A; };
	mk('yard', (g) => { // academy front yard: seven statues (5-storey), Kapten on Batu Agung's head
		const A = academy(g); void A;
		const stone = mc(0xb8b4aa, 0.9); const heads: THREE.Object3D[] = [];
		for (let i = 0; i < 7; i++) { const s = buildGod(i); s.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.material = stone; me.castShadow = true; } }); s.setFace({ blink: 0, brow: 0, browTilt: 0, pupil: 0.9, lookX: 0, lookY: 0, mouth: 'flat', open: 0, eyes: 'open', sweat: 0 }); const a = (i - 3) * 0.32; s.root.position.set(Math.sin(a) * 26, 0, -Math.cos(a) * 26 + 6); s.root.scale.setScalar(6.2); s.root.rotation.y = -a; g.add(s.root); B(g, 4, 1.2, 4, 0x8a8478, s.root.position.x, 0, s.root.position.z); s.root.position.y = 1.2; heads.push(s.head); }
		const post = new THREE.Group(); post.position.set(9, 0, 12); g.add(post); B(post, 2.4, 2.6, 2.4, 0x3a4a6a, 0, 0, 0); B(post, 2.8, 0.2, 2.8, 0x2a3a5a, 0, 2.6, 0);
		return { look: { ...DAY, exp: 0.8 }, spot: { batuHead: V(0, 0, 0), gate: V(0, 0, 14) }, update: (_t, p) => { heads.forEach((h, i) => { const a = (i - 3) * 0.32; h.rotation.y = (p.turn ?? 0) * (a + 0.35); }); } };
	});
	mk('hall', (g) => { // crystal hall
		room(g, 22, 26, 8, 0xd8d2c4, mat(0xffffff, { map: tiles('#bfb6a4', '#b0a694', 8) }));
		const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x3fb8e8, emissiveIntensity: 0.4, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.9 })); crystal.position.set(0, 2.0, -5); crystal.scale.y = 1.4; g.add(crystal);
		C(g, 0.6, 1.1, 0x8a8478, 0, 0, -5, 16, 0.45);
		const screen = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.4), new THREE.MeshBasicMaterial({ color: 0x06121c, toneMapped: false })); screen.position.set(0, 5, -12.85); g.add(screen);
		const shards = new THREE.Group(); g.add(shards); for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.18), crystal.material); shards.add(s); }
		for (let r = 0; r < 2; r++) B(g, 10, 0.5, 0.8, 0x6a4a2a, 0, 0, 9 + r * 2.2);
		const sL = stands(g, { x: -6.6, z: 1, yaw: Math.PI, len: 16, tiers: 3, seed: 71 }); const sR = stands(g, { x: 6.6, z: 1, yaw: 0, len: 16, tiers: 3, seed: 72 });
		for (const x of [-5.2, 5.2]) for (const z of [-9, -2]) pillar(g, x, z, 8);
		for (let i = 0; i < 7; i++) banner(g, i, -6.6 + i * 2.2, 5.6, -12.8, 0, 0.9);
		lamp(g, 0, 7, -3, 0xfff0dc, 14, 24); const cl = lamp(g, 0, 2.6, -5, 0x5fd8ff, 0, 10);
		const sTex = (txt: string) => textTex(txt, '#06121c', '#5fe0ff', 1024, 580, 64); const texCache: Record<string, THREE.Texture> = {};
		return { look: { ...IN, exp: 0.82 }, spot: { crystal: V(0, 2, -5), screen: V(0, 5, -12.8) }, update: (t, p) => {
			sL.update(t, p.cheer ?? 0, p.react ?? 0); sR.update(t + 1.3, p.cheer ?? 0, p.react ?? 0);
			const glow = p.glow ?? 0; crystal.material.emissiveIntensity = 0.4 + glow * 2.5; cl.intensity = glow * 12 + (p.flash ?? 0) * 30 * (Math.sin(t * 60) > 0 ? 1 : 0.2);
			crystal.rotation.y = t * 0.4; crystal.visible = (p.broken ?? 0) < 0.5; shards.visible = !crystal.visible;
			shards.children.forEach((s, i) => { const a = i * 2.4, k = Math.min(1, (p.broken ?? 0) - 0.5) * 3; s.position.set(Math.cos(a) * k, 2 + Math.sin(i) * k * 0.5 - k * k * 0.15, -5 + Math.sin(a) * k); s.rotation.set(k * i, k, 0); });
			const txt = ['', 'LEVEL 0', '999 ×7', 'ARKA', 'LEVEL 0 ?', 'ARKA\nAKUARIUM'][p.screen ?? 0];
			if (txt && !texCache[txt]) texCache[txt] = sTex(txt); screen.material.map = txt ? texCache[txt] : null; screen.material.color.setHex(txt ? 0xffffff : 0x06121c); screen.material.needsUpdate = true;
		} };
	});
	mk('island', (g) => {
		const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x2a8aa8, roughness: 0.1 })); sea.rotation.x = -Math.PI / 2; g.add(sea);
		const isl = C(g, 14, 1.0, mat(0xe8d4a0, { roughness: 1 }), 0, -0.98, 0, 40, 12); const islS = isl.scale;
		const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ color: 0x2a8aa8, roughness: 0.05 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-4, 0.025, 3); g.add(pool);
		const whale = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mc(0x3a4a6a, 0.5)); whale.scale.set(2.6, 0.9, 1.1); whale.position.set(-4, -0.5, 3); g.add(whale);
		const forest = new THREE.Group(); g.add(forest); const rng = makeRng(51); const trees: THREE.Group[] = [];
		for (let i = 0; i < 40; i++) { const t = new THREE.Group(); const a = rng() * 6.28, r = 3 + rng() * 10; t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); C(t, 0.25, 3, 0x7a5a3a, 0, 0, 0); S(t, 1.6, mc([0x3f8a2a, 0x5aa83a, 0x2f7a2a][i % 3], 0.9), 0, 3.6, 0); if (i === 5) for (let k = 0; k < 4; k++) S(t, 0.25, mc(0xc8782a, 0.6), Math.cos(k) * 1.2, 3.1, Math.sin(k) * 1.2); forest.add(t); trees.push(t); }
		const palms: THREE.Group[] = []; for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.set(6 + i * 1.5, 0, -6 + i * 2); const tr = C(p, 0.18, 4, 0x9a7a4a, 0, 0, 0); tr.rotation.z = 0.15; for (let k = 0; k < 6; k++) { const l = B(p, 2.2, 0.06, 0.5, 0x4aa83a, Math.cos(k) * 1, 4, Math.sin(k) * 1); l.rotation.y = k; l.rotation.z = -0.3; } g.add(p); palms.push(p); }
		const sign = B(g, 1.4, 1.0, 0.08, mat(0xffffff, { map: textTex('W', '#f2d24a', '#1a1a1a', 128, 96, 80) }), 7, 0.8, 3); C(g, 0.05, 0.8, 0x6a4a2a, 7, 0, 3); void sign;
		const msg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(90,60,30,.85)'; c.font = '700 64px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('JANGAN BIARKAN KOTA ITU JATUH', w / 2, h * 0.65); }), transparent: true })); msg.rotation.x = -Math.PI / 2; msg.position.set(2, 0.03, 4); g.add(msg);
		return { look: { ...DAY, bg: 0x8ec6ee }, spot: { pool: V(-4, 0, 3), msg: V(2, 0, 4) }, update: (t, p) => {
			forest.children.forEach((tr, i) => { const k = Math.max(0, Math.min(1, (p.forest ?? 0) * 1.4 - (i % 7) * 0.06)); tr.scale.setScalar(0.01 + k); tr.visible = k > 0.01; });
			pool.visible = (p.pool ?? 0) > 0.5; whale.visible = (p.whale ?? 0) > 0; whale.position.y = -0.6 + (p.whale ?? 0) * 0.9; islS.set(1 + (p.grow ?? 0) * 2.5, 1, 1 + (p.grow ?? 0) * 2.5);
			msg.visible = (p.msg ?? 0) > 0; (msg.material as THREE.MeshBasicMaterial).opacity = Math.min(1, p.msg ?? 0); palms.forEach((q, i) => (q.rotation.z = Math.sin(t * 1.3 + i) * 0.03));
		} };
	});
	mk('bedroom', (g) => {
		room(g, 9, 8, 3.4, 0x5a6a8a, mat(0xffffff, { map: tiles('#8a6a4a', '#7a5a3a', 6) }), { window: 'left' });
		B(g, 1.8, 0.55, 3, 0x2a3a6a, 2.8, 0, -2.2); B(g, 1.7, 0.2, 0.9, 0xf2f2f2, 2.8, 0.55, -3.3);
		B(g, 2, 0.08, 0.9, 0x8a6a4a, -1.6, 0.85, -3.4); for (const x of [-2.4, -0.8]) B(g, 0.08, 0.85, 0.8, 0x6a4a2a, x, 0, -3.4);
		const lap = B(g, 0.8, 0.5, 0.04, new THREE.MeshBasicMaterial({ map: canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#d8d0b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a8070'; c.fillRect(20, 20, w - 40, h - 40); c.fillStyle = '#f6f2e8'; for (let i = 0; i < 9; i++) c.fillRect(30 + i * 52, 60 + (i % 3) * 20, 40, 60); c.fillStyle = '#6aa8c8'; c.fillRect(20, 200, w - 40, 30); c.fillStyle = '#f2f2f2'; c.fillRect(w / 2 - 70, 150, 140, 14); c.fillStyle = '#2a2a2a'; c.fillRect(w / 2 - 50, 110, 14, 40); c.fillRect(w / 2 + 30, 110, 14, 40); }), toneMapped: false }), -1.6, 0.95, -3.55, false); void lap;
		const stat = new THREE.Group(); stat.position.set(-9, -2, 0); g.add(stat); const s = buildGod(6); s.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.material = mc(0x6a6870, 0.9); }); s.root.scale.setScalar(5); s.root.rotation.y = Math.PI / 2; stat.add(s.root);
		const moon = lamp(g, -14, 8, 3, 0x9fb4ff, 18, 40); void moon; lamp(g, -1.6, 2.6, -3, 0xffd8a0, 2.5, 5);
		return { look: { ...NIGHT, exp: 0.95, hemi: [0x6a7aa8, 0x2a2a3a, 0.7] }, spot: { desk: V(-1.6, 0.95, -3.4), window: V(-4.5, 1.8, 0), bed: V(2.8, 0.75, -2.2) }, update: (_t, p) => { stat.visible = (p.statue ?? 0) > 0.5; } };
	});
	mk('arena', (g) => { // academy arena (babak 11-12, 14, 16-18): courtyard + stands + judge table
		const A = academy(g); void A;
		const wm = mc(0x6a4a2a, 0.8);
		const fam = (x: number, z: number) => x < 0 && z > 0.6 && z < 5.2 && x > -13.5;
		const sL = stands(g, { x: -11.5, z: 0, yaw: Math.PI, len: 22, tiers: 4, seed: 81, skip: fam }); const sR = stands(g, { x: 11.5, z: 0, yaw: 0, len: 22, tiers: 4, seed: 82 });
		for (let i = 0; i < 7; i++) banner(g, i, -9 + i * 3, 6.5, -15.6, 0, 1.2);
		for (const x of [-8.5, 8.5]) pillar(g, x, -12, 9);
		B(g, 3.2, 0.12, 1.1, wm, 0, 0.9, 9.4); B(g, 3.2, 0.9, 0.06, mc(0x8e1a26), 0, 0, 8.9);
		const board = B(g, 6, 2.2, 0.2, mat(0xffffff, { map: textTex('RAKA  97\nREXLOX  0\nA', '#1a1e2a', '#f2d24a', 512, 300, 54) }), 0, 4, -16); void board;
		return { look: { ...DAY, exp: 0.78 }, spot: { center: V(0, 0, 0), standL: V(-11.5, 0.55, 2.8), table: V(0, 0, 9.4) }, update: (t, p) => { sL.update(t, p.cheer ?? 0.25, p.react ?? 0); sR.update(t + 2.1, p.cheer ?? 0.25, p.react ?? 0); } };
	});
	mk('sky', (g) => { // above the clouds: Asteria overhead, cloud sea, Gerhana rising
		const cl = floor(g, 1200, 1200, mat(0xffffff, { map: canvasTex(512, 512, (c, w, h) => { const r = makeRng(3); c.fillStyle = '#e8eef6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 30, 0, 7); c.fill(); } }, [8, 8]), roughness: 1 }), -40); void cl;
		const city = new THREE.Group(); city.position.set(0, 60, -40); g.add(city);
		C(city, 40, 14, mc(0x8a7a6a, 1), 0, -14, 0, 18, 18); const rng = makeRng(61); for (let i = 0; i < 40; i++) { const a = rng() * 6.28, r = rng() * 34; B(city, 3, 3 + rng() * 6, 3, mc(0xf6f4ee), Math.cos(a) * r, 0, Math.sin(a) * r); }
		B(city, 4, 16, 4, mc(0xf6f4ee), 0, 0, 0); floor(city, 80, 80, mc(0xe8e4da), 0.01).scale.set(1, 1, 1);
		return { look: { ...DAY, bg: 0x6fa8e8, fog: [0xbcd4ea, 80, 700], exp: 0.78 }, spot: { city: V(0, 60, -40) }, update: (t, p) => { city.position.y = 60 + (p.drop ?? 0) * -50; city.rotation.y = t * 0.005; city.visible = (p.city ?? 1) > 0.5; } };
	});
	return out;
}
