/** LF002 film locations, built in code (STYLE_3D). Each set is centred on the origin, floor at y = 0. */
import * as THREE from 'three';
import { canvasTex, makeRng, mat, rbox } from '../three/util';
import { textTex } from '../three/props';
import { buildAcademy, type Normals } from '../uji/academy';
import { buildGod } from '../lf/cast';
import { banner, building, floodKit, pillar, stands, waterline } from './kit';
import { K, tpl } from './glb';
import { batch } from '../world/kit.mjs';
import { crowd } from '../world/08_Crowd/crowd.mjs';
import { smoke } from '../world/V2/atmosphere.mjs';

/** GLB set / prop paths per film set (World pack 04–07), preloaded before buildSets */
export const SET_GLB: Record<string, string[]> = {
	hosp: ['V2/sets/Hospital.glb'], home: ['V2/sets/LivingRoom.glb'], sky: ['V2/sets/Eclipse.glb'], bedroom: ['04_Sets/Bedroom.glb'], kelas: ['04_Sets/Classroom.glb'],
	arena: ['V2/sets/Arena.glb'], city: ['V2/sets/City.glb', '05_Props/IceCream.glb', '06_Vehicles/Airliner.glb', '07_Nature/Sakura.glb'], hospx: ['06_Vehicles/Ambulance.glb', '06_Vehicles/Sedan.glb', '05_Props/StreetLamp.glb'], roof: ['04_Sets/City.glb'], hall: ['05_Props/Crystal.glb', '05_Props/Pillar.glb'],
	sea: ['06_Vehicles/Boat.glb'], yard: ['V2/sets/Academy.glb', '04_Sets/Gate.glb', '07_Nature/Pine.glb', '05_Props/StreetLamp.glb'], island: ['07_Nature/Oak.glb', '07_Nature/Rock.glb', '07_Nature/Bush.glb', '07_Nature/Cliff.glb'], yardS: ['07_Nature/Oak.glb', '07_Nature/Pine.glb', '07_Nature/Sakura.glb'],
};
/** place a GLB template (scaled to world units), static parts batched into instanced meshes */
function stage(g: THREE.Object3D, path: string, x = 0, y = 0, z = 0, ry = 0, s = K, keep?: RegExp) {
	const t = tpl.get(path); if (!t) { console.warn('set fallback', path); ((globalThis as { __fb?: string[] }).__fb ??= []).push('set ' + path); return null; }
	const o = t.scene.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); g.add(o);
	batch(o, keep ?? /Door|Jet|Engine|Boat|Clock|Level|Wheel|Core|Hinge|Water|Curtain|Screen/i);
	o.traverse((m) => { const me = m as THREE.Mesh; if (me.isMesh) { me.castShadow = true; me.receiveShadow = true; } });
	return o;
}

/** Cinematic World Pack V2 environment (public/assets/LF002/V2/sets, metres, +Y): 3 merged static meshes per set */
export const V2P = (n: string) => 'V2/sets/' + n + '.glb';
function v2(g: THREE.Object3D, name: string, x = 0, y = 0, z = 0, ry = 0, s = K) {
	const t = tpl.get(V2P(name)); if (!t) { console.warn('V2 set fallback', name); ((globalThis as { __fb?: string[] }).__fb ??= []).push('V2 set ' + name); return null; }
	const o = t.scene.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); o.name = 'V2_' + name;
	o.traverse((m) => { const me = m as THREE.Mesh; if (me.isMesh) { me.receiveShadow = true; me.castShadow = me.name !== 'Luminous'; } });
	g.add(o); return o;
}
/** V2 lighting rig in set-local metres (cinema.mjs): point lights scale with K² so falloff matches the demo */
function v2pt(g: THREE.Object3D, c: number, p: number, x: number, y: number, z: number, root?: THREE.Object3D) {
	const l = new THREE.PointLight(c, p * K * K, 0, 2); l.position.set(x * K, y * K, z * K); if (root) l.position.add(root.position); g.add(l); return l;
}
/** V2 night base look: hemisphere 0xffedfc/0xb4a7f4, warm key 0xffdbab, cool back light 0x719aff, ACES 1.04 */
const V2N: Look = { v2sky: 1, bg: 0x0d0f2a, fog: [0x323458, 22, 95], sun: [5.8, 10.2, 5.8, 1.56], sunCol: 0xffdbab, hemi: [0xffedfc, 0xb4a7f4, 0.76], env: 0.06, exp: 1.04, rim: 0x719aff, rimI: 2.6, grade: { lift: [0, 0, 0.004], gain: [1, 1, 1], sat: 1.09, con: 1.0, vig: 0.32 } };
const GODC = [0x38fb97, 0xffba41, 0xff441d, 0x41aaff, 0x36edff, 0xa9ffed, 0xa549ff];
let glowTex: THREE.Texture | null = null;
function glowSprite(g: THREE.Object3D, c: number, x: number, y: number, z: number, size: number, a = 0.55) {
	if (!glowTex) { const d = new Uint8Array(64 * 64 * 4); for (let i = 0; i < 64 * 64; i++) { const r = Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 32; d.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r) ** 3)], 4 * i); } glowTex = new THREE.DataTexture(d, 64, 64); glowTex.magFilter = THREE.LinearFilter; glowTex.needsUpdate = true; }
	const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.scale.setScalar(size); m.userData.noCam = true; m.raycast = () => {}; g.add(m); return m;
}
export type Look = { v2sky?: number; rim?: number; rimI?: number; grade?: { lift?: [number, number, number]; gain?: [number, number, number]; sat?: number; con?: number; vig?: number }; bg: number; fog: [number, number, number]; sun: [number, number, number, number]; sunCol: number; hemi: [number, number, number]; env: number; exp: number };
export type SetP = Record<string, number>;
export type Set = { g: THREE.Group; look: Look; spot: Record<string, THREE.Vector3>; update?: (t: number, p: SetP) => void; bounds?: THREE.Box3; ground?: (x: number, z: number) => number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const DAY: Look = { bg: 0x8cbce6, fog: [0xa8c8e4, 60, 220], sun: [-20, 30, 14, 1.7], sunCol: 0xfff0dc, hemi: [0xcfe4ff, 0x6a5a48, 0.6], env: 0.4, exp: 0.66, rim: 0xfff0d8, rimI: 1.6, grade: { lift: [0.005, 0.01, 0.03], gain: [1.02, 1.0, 0.98], sat: 1.08, con: 1.08, vig: 0.3 } };
/** wall torch (Visual Bible: torches + banners in academy interiors): iron bracket, emissive flame, warm flickering light */
const torches: { l: THREE.PointLight; f: THREE.Mesh; s: number }[] = [];
function torch(g: THREE.Object3D, x: number, y: number, z: number, ry = 0) {
	const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.y = ry; g.add(t);
	const iron = new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.7, roughness: 0.5 });
	const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.4), iron); a.position.z = 0.2; t.add(a);
	const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.22, 8), iron); cup.position.set(0, 0.1, 0.42); t.add(cup);
	const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, 0.3), toneMapped: false })); f.position.set(0, 0.42, 0.42); t.add(f);
	const l = new THREE.PointLight(0xff9a45, 3.2, 9, 1.8); l.position.set(0, 0.55, 0.55); t.add(l); torches.push({ l, f, s: torches.length * 1.7 });
}
export function updTorches(t: number) { for (const o of torches) { const n = 0.82 + 0.1 * Math.sin(t * 7.3 + o.s) + 0.08 * Math.sin(t * 13.1 + o.s * 2); o.l.intensity = 3.2 * n; o.f.scale.set(1, n * 1.1, 1); } }
const NIGHT_IN: Look = { bg: 0x141a33, fog: [0x141a33, 18, 70], sun: [-6, 14, 8, 0.55], sunCol: 0xbcd0ff, hemi: [0x3a4a7a, 0x1a1218, 0.42], env: 0.22, exp: 0.95, rim: 0x81cfff, rimI: 1.4, grade: { lift: [0.015, 0.02, 0.06], gain: [1.03, 0.99, 0.96], sat: 1.1, con: 1.1, vig: 0.42 } };
const SUNSET: Look = { bg: 0xf0a868, fog: [0xe8a070, 50, 260], sun: [-30, 10, -20, 2.2], sunCol: 0xffb070, hemi: [0xffc8a0, 0x4a3050, 0.55], env: 0.35, exp: 0.82, rim: 0xffc070, rimI: 2.2, grade: { lift: [0.03, 0.01, 0.04], gain: [1.05, 0.98, 0.9], sat: 1.12, con: 1.06, vig: 0.34 } };
const STORM: Look = { bg: 0x1c2432, fog: [0x2a3242, 14, 90], sun: [-10, 30, 10, 0.5], sunCol: 0xaac0e0, hemi: [0x6a7a9a, 0x1a1e24, 0.5], env: 0.2, exp: 0.9, rim: 0x9ac8ff, rimI: 1.8, grade: { lift: [0.01, 0.02, 0.05], gain: [0.96, 1.0, 1.05], sat: 0.95, con: 1.12, vig: 0.4 } };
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

	mk('hosp', (g) => { // babak 01-02: Cinematic World Pack V2 Hospital (the seven-gods reveal room). The V2 bed sits where the
		// baby is (world 0,-1.5); the room is extended toward the lens so cameras at the foot of the bed stay inside it.
		const OZ = -1.5 - 1.43 * K; const H = v2(g, 'Hospital', 0, 0, OZ);
		if (!H) { // fallback: previous World pack hospital + code bassinet
			stage(g, '04_Sets/Hospital.glb', 0, 0, 1.68, 0, K, /Bed|Monitor|Display|IV|Screen/)?.traverse((o) => { if (o.name === 'Bed') o.visible = false; });
			const bas = new THREE.Group(); bas.position.set(0, 0, -1.5); g.add(bas); B(bas, 1.0, 0.06, 1.42, 0xc8d0dc, 0, 1.0, 0); B(bas, 0.86, 0.14, 1.28, 0xf4f2ee, 0, 1.06, 0);
		}
		const slate = mc(0x365272), tile = mc(0x29506d), ceil = mc(0x4c5267);
		const front = OZ + 5.2 * K, end = 8.93; // V2 side walls end at z = front; close the room to z = end
		for (const sx of [-1, 1]) B(g, 0.29, 7.54, end - front, slate, sx * 8.7, 0, (front + end) / 2);
		B(g, 17.4, 0.29, end - (OZ + 6 * K), tile, 0, -0.29, (OZ + 6 * K + end) / 2); B(g, 17.4, 0.17, end - (OZ + 6 * K), ceil, 0, 7.6, (OZ + 6 * K + end) / 2, false);
		B(g, 17.4, 7.8, 0.2, slate, 0, 0, end, false);
		for (let z = Math.ceil(OZ + 6 * K); z < end; z += K) B(g, 17.4, 0.012, 0.02, mc(0x0a1023), 0, 0, z, false);
		g.userData.bounds = new THREE.Box3(V(-8.3, 0.3, OZ - 4.9 * K), V(8.3, 7.2, 8.6));
		// V2 dressing in set metres: glass side panels + brass bars on the bed (no second bassinet), the moon in the window
		const m2 = new THREE.Group(); m2.position.set(0, 0, OZ); m2.scale.setScalar(K); g.add(m2);
		const glass = new THREE.MeshPhysicalMaterial({ color: 0x9dcfff, opacity: 0.18, transparent: true, depthWrite: false, roughness: 0.19, metalness: 0.3 });
		for (const sx of [-1, 1]) { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.023, 0.244, 1.3), glass); gl.position.set(sx * 0.468, 0.893, 1.43); gl.userData.noCam = true; m2.add(gl); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.019, 1.33), mat(0xedc594, { metalness: 0.6, roughness: 0.3 })); bar.position.set(sx * 0.468, 1.018, 1.43); m2.add(bar); }
		const moon = new THREE.Mesh(new THREE.CircleGeometry(0.53, 48), new THREE.MeshBasicMaterial({ color: 0xcaf6ff, fog: false })); moon.position.set(0, 3.04, -4.62); m2.add(moon);
		glowSprite(m2, 0x7aceff, 0, 3.04, -4.5, 3.82, 0.66);
		// the seven gods' colour glows (cinema.mjs flare per god), shown only while the gods are in the room
		const gl7 = new THREE.Group(); g.add(gl7);
		GODC.forEach((c, i) => { const th = Math.PI * (i / 6); glowSprite(gl7, c, -2.35 * Math.cos(th), 1.14 * K, -1.5 - 2.0 * Math.sin(th) - 0.47 * K, 2.6 * K, 0.39); });
		// V2 lights: warm "power" at the baby, cyan / violet side lights, a faint warm fill toward the lens
		const power = v2pt(g, 0xff9a38, 0.5, 0, 1.9, 0.6, m2); v2pt(g, 0x39edff, 9, 2.85, 2.2, -2.93, m2); v2pt(g, 0x9186ff, 9, -2.85, 2.2, -2.93, m2); v2pt(g, 0xffb045, 0.259, 0, 1.77, 2.4, m2);
		return { look: { ...V2N, v2sky: 0, bg: 0x0d1430, fog: [0x323458, 16, 70], sun: [5.8, 10.2, 5.8, 1.56] }, spot: { bed: V(0, 1.25, -1.5) }, update: (t, p) => { gl7.visible = (p._gods ?? 0) >= 4; power.intensity = 0.5 * K * K * (1 + 0.08 * Math.sin(t * 3.1)); } };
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
		stage(g, '06_Vehicles/Ambulance.glb', 6, 0, 9, Math.PI / 2); stage(g, '06_Vehicles/Sedan.glb', -7, 0, 12, -Math.PI / 2); for (const x of [-9, 9]) stage(g, '05_Props/StreetLamp.glb', x, 0, 10.5);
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
		// V2 LivingRoom: its dining table (3.2 m) stands where the film's table was; the room is closed behind the lens
		const L2 = v2(g, 'LivingRoom');
		if (L2) { B(g, 0.29, 7.54, 1.4, mc(0x365272), -8.7, 0, 8.2); B(g, 0.29, 7.54, 1.4, mc(0x365272), 8.7, 0, 8.2); B(g, 17.4, 7.8, 0.2, 0x5a3a3e, 0, 0, 8.93, false); B(g, 17.4, 0.17, 1.4, mc(0x4c5267), 0, 7.6, 8.2, false); g.userData.bounds = new THREE.Box3(V(-8.3, 0.3, -7.2), V(8.3, 7.2, 8.6)); }
		else { const st = stage(g, '04_Sets/LivingRoom.glb', -0.84, 0, 1.18); if (st) st.traverse((o) => { if (/^(Table|Bambang)$/.test(o.name)) o.visible = false; }); else room(g, 12, 10, 3.6, 0xf2e2c4, mat(0xffffff, { map: tiles('#c8a27a', '#b89268', 6) }), { window: 'left' }); B(g, 3, 0.1, 1.6, 0x9a6a3a, 0, 0.85, 0); }
		if (L2) { v2pt(g, 0xffb045, 1.2, 0, 2.2, 0); v2pt(g, 0x719aff, 3, -4, 3, -4); }
		for (const [x, z] of [[-0.8, -1.2], [0.8, -1.2], [-0.8, 1.2], [0.8, 1.2]]) { B(g, 0.6, 0.08, 0.6, 0x7a4a2a, x, 0.5, z); B(g, 0.6, 0.7, 0.08, 0x7a4a2a, x, 0.5, z + (z > 0 ? 0.28 : -0.28)); }
		B(g, 5, 0.95, 0.8, 0xe8e4dc, 1.5, 0, L2 ? -3.85 : -4.5); B(g, 5, 0.06, 0.85, 0x5a5a62, 1.5, 0.95, L2 ? -3.85 : -4.5); if (!L2) B(g, 5, 0.8, 0.5, 0xd8d0c4, 1.5, 2.2, -4.7);
		B(g, 1.6, 0.9, 0.6, 0x6a4a2a, 4.6, 0, -2.6); B(g, 1.2, 0.7, 0.5, new THREE.MeshStandardMaterial({ color: 0x8fd8f0, transparent: true, opacity: 0.45, roughness: 0.05 }), 4.6, 0.9, -2.6, false);
		lamp(g, 4.6, 1.8, -2.6, 0x8fe0ff, 1.5, 3);
		B(g, 1.1, 2.3, 0.1, 0xb07a4a, L2 ? 8.5 : 5.94, 0, 2.6).rotation.y = Math.PI / 2;
		B(g, 0.08, 1.6, 0.08, 0x9a9aa4, -4.2, 0, 3); B(g, 0.08, 1.6, 0.08, 0x9a9aa4, -4.2, 0, 1); C(g, 0.02, 2, 0xe8e8e8, -4.2, 1.6, 2).rotation.x = Math.PI / 2;
		const cloth: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const c = B(g, 0.05, 0.7, 0.4, [0xe85a5a, 0x5a8ae8, 0xf2f2f2, 0x6ad88a][i], -4.2, 0.9, 1.3 + i * 0.45, false); c.geometry = c.geometry.clone(); c.geometry.translate(0, -0.35, 0); c.position.y = 1.6; cloth.push(c); /* pivot on the line */ }
		if (!L2) { B(g, 0.9, 1.2, 0.35, 0x6a4a2a, -1.5, 0, -4.7); B(g, 1.6, 0.9, 0.08, 0x111111, -1.5, 1.7, -4.75, false); }
		const ironB = B(g, 1.6, 0.08, 0.5, 0xc8c8d0, -3.2, 0.9, -1.5); void ironB;
		lamp(g, 0, 3.3, 0, 0xfff0d8, L2 ? 4 : 9, 14);
		return { look: L2 ? { ...V2N, v2sky: 0, bg: 0x141830, fog: [0x323458, 20, 80], sun: [3, 10, 6, 0.9], hemi: [0xffedfc, 0xb4a7f4, 0.7], rim: 0xffb070, rimI: 1.8 } : { ...IN, bg: 0x214a74, sunCol: 0xffd8a8, hemi: [0xffe2c0, 0x683827, 0.6], exp: 0.88, rim: 0xffb070 }, spot: { table: V(0, L2 ? 1.2 : 0.95, 0), aquarium: V(4.6, 1.25, -2.6), window: V(-6, 2, 0), laundry: V(-4.2, 1.2, 2) }, update: (t, p) => { cloth.forEach((c, i) => { const w = p.wind ?? 0; c.rotation.z = -w * (0.75 + 0.2 * Math.sin(t * 9 + i * 1.3)); c.rotation.x = w * 0.12 * Math.sin(t * 7 + i); }); /* V2 contract: cloth swings along the wind stream (caster at +x blows toward -x) */ } };
	});
	mk('bath', (g) => { // family bathroom, babak 03 (Visual Bible home palette: warm lamp, teal tile, wood door; never blown white)
		room(g, 10, 8, 4.4, 0x3f7f86, mat(0xffffff, { map: tiles('#6aa8ae', '#5a989e', 12), roughness: 0.25, metalness: 0.05 }));
		B(g, 10, 1.3, 0.06, 0xe8e2d4, 0, 0, -3.9, false); // wainscot
		const tubM = mat(0xf4f0e8, { roughness: 0.3 }); B(g, 2.6, 0.9, 1.3, tubM, 0, 0, -2.6); B(g, 2.7, 0.08, 1.4, 0xd8d2c4, 0, 0.9, -2.6);
		const w = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.0), new THREE.MeshStandardMaterial({ color: 0x2a7f9a, roughness: 0.05, transparent: true, opacity: 0.85 })); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.84, -2.6); g.add(w);
		const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 3), mc(0x5a6a7a)); fin.position.set(0.4, 0.98, -2.6); g.add(fin);
		const fishy = rbox(0.14, 0.07, 0.05, 0.02, mc(0xf2a23a)); fishy.position.set(-0.4, 0.8, -2.6); g.add(fishy);
		C(g, 0.04, 0.5, 0xc8c8d0, 1.1, 0.9, -3.2); B(g, 1.0, 0.7, 0.5, 0xf4f0e8, 3.6, 0, -3.6); B(g, 0.9, 1.2, 0.05, 0x9ac8d8, 3.6, 1.6, -3.86, false);
		const door = new THREE.Group(); door.position.set(-1.6, 0, 3.85); g.add(door); B(door, 1.1, 2.6, 0.08, 0x8a5233, 0.55, 0, 0); B(door, 0.06, 0.06, 0.16, 0xd8c27a, 0.95, 1.2, 0.05);
		for (let i = 0; i < 4; i++) B(g, 0.5, 0.06, 0.18, [0xe85a5a, 0xf2d24a, 0x5ab8e8, 0x8ad86a][i], -4.7, 1.9 + i * 0.01, -2 + i * 0.6, false);
		lamp(g, 0, 4.0, -0.5, 0xffd8a8, 5, 12); lamp(g, 2.5, 3.0, -3.2, 0xffe8c8, 2, 6);
		return { look: { ...IN, bg: 0x1e3a40, hemi: [0xcfe4e8, 0x3a3028, 0.5], sun: [-6, 12, 8, 0.7], env: 0.3, exp: 0.82, rim: 0xffd0a0, rimI: 1.4, grade: { lift: [0.01, 0.02, 0.025], gain: [1.03, 1.0, 0.96], sat: 1.06, con: 1.06, vig: 0.38 } }, spot: { tub: V(0, 0.9, -2.6), door: V(-1.1, 0, 3.6) }, update: (t, p) => { w.visible = (p.water ?? 1) > 0.5; fin.visible = (p.fin ?? 0) > 0.5; fin.position.x = 0.4 + Math.sin(t * 1.5) * 0.35; fishy.visible = w.visible; fishy.position.x = -0.4 + Math.sin(t * 2) * 0.3; door.rotation.y = -(p.door ?? 1.4); } };
	});
	mk('sea', (g) => {
		floor(g, 600, 600, mat(0xe2cc94, { roughness: 1 }));
		const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x2a7f9a, roughness: 0.15, transparent: true, opacity: 0.9 })); sea.rotation.x = -Math.PI / 2; g.add(sea);
		const boat = new THREE.Group(); g.add(boat); if (!stage(boat, '06_Vehicles/Boat.glb', 0, 0, 0, 0, K * 0.75)) { B(boat, 1.4, 0.5, 4, 0xc8502a, 0, 0, 0); B(boat, 1.2, 0.12, 3.6, 0x8a5a3a, 0, 0.45, 0); }
		boat.position.set(2.2, 0, -1); boat.rotation.z = 0.12;
		for (let i = 0; i < 10; i++) { const r = makeRng(i)(); B(g, 0.5, 0.15, 0.35, 0x8a8a7a, -8 + r * 16, 0, -6 + i * 1.3); }
		const fishes: THREE.Mesh[] = []; for (let i = 0; i < 5; i++) { const f = rbox(0.3, 0.12, 0.08, 0.04, mc(0xc0c8d0, 0.3)); f.position.set(-3 + i * 1.4, 0.06, 1 + (i % 2)); g.add(f); fishes.push(f); }
		return { look: SUNSET, spot: { boat: V(2.2, 0, -1) }, update: (t, p) => { sea.position.y = (p.sea ?? 0) * 1.6 - 0.05 - 1.5; fishes.forEach((f, i) => { f.visible = (p.sea ?? 0) < 0.5; f.rotation.z = Math.sin(t * 12 + i) * 0.6; f.position.y = 0.08 + Math.abs(Math.sin(t * 6 + i)) * 0.15; }); } };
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
	mk('asteria', (g) => { // white city, river and the bridge (naskah: white houses, a river between them, the bridge, the clock tower)
		// V2 palette: golden dusk instead of the washed-out noon, V2 night dome + lamps once the shot turns dark (the night Asteria fell)
		const aLook: Look = { ...DAY, v2sky: 0, bg: 0xe9a878, fog: [0xd8a07a, 90, 340], sun: [-30, 12, -10, 1.9], sunCol: 0xffc890, hemi: [0xffe2c8, 0x5a4a6a, 0.6], env: 0.2, exp: 0.62, rim: 0xffc070, rimI: 2.2, grade: { lift: [0.02, 0.01, 0.04], gain: [1.04, 0.99, 0.93], sat: 1.12, con: 1.1, vig: 0.34 } };
		floor(g, 160, 160, mat(0xd6c8ae, { roughness: 0.9 }));
		const lamps: THREE.PointLight[] = []; for (const sx of [-1.6, 1.6]) for (const z of [-6, 0, 6]) { C(g, 0.06, 2.4, 0xde9d4e, sx, 1.25, z); const l = glowSprite(g, 0xffcd7a, sx, 3.75, z, 0.9, 0.8); const pl = new THREE.PointLight(0xffb45a, 0, 9, 2); pl.position.set(sx, 3.7, z); g.add(pl); lamps.push(pl); void l; }
		const river = new THREE.Mesh(new THREE.PlaneGeometry(160, 8), new THREE.MeshStandardMaterial({ color: 0x5fb8d8, roughness: 0.08, metalness: 0.1 })); river.rotation.x = -Math.PI / 2; river.position.y = 0.03; g.add(river);
		const white = mc(0xf2e8d8, 0.85); const roofB = mc(0x2c8a9a, 0.55); const goldA = mat(0xde9d4e, { metalness: 0.54, roughness: 0.32 }); const winA = mc(0x2a4a6e, 0.4, 0.35); const rng = makeRng(21);
		for (let i = 0; i < 46; i++) { const x = (rng() - 0.5) * 120; const z = (rng() < 0.5 ? -1 : 1) * (8 + rng() * 50); const h = 3 + rng() * 9; { const bw = 4 + rng() * 4, bd = 4 + rng() * 4; B(g, bw, h, bd, white, x, 0, z); B(g, bw + 0.25, 0.22, bd + 0.25, goldA, x, h - 0.4, z, false); for (let wy = 1.4; wy < h - 1; wy += 1.6) B(g, bw * 0.6, 0.6, bd + 0.06, winA, x, wy, z, false); } const r = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2, 4), roofB); r.position.set(x, h + 1, z); r.rotation.y = Math.PI / 4; g.add(r); }
		const bridge = new THREE.Group(); g.add(bridge);
		const arch = new THREE.Mesh(new THREE.TorusGeometry(5, 0.5, 8, 32, Math.PI), white); arch.rotation.y = Math.PI / 2; arch.position.y = -3.6; arch.scale.set(1, 1, 1); bridge.add(arch);
		B(bridge, 2.8, 0.3, 15, white, 0, 1.1, 0); for (const s of [-1, 1]) for (let k = -7; k <= 7; k++) C(bridge, 0.07, 0.8, 0xd8d4ca, s * 1.3, 1.4, k);
		for (const s of [-1, 1]) B(bridge, 0.15, 0.1, 15, 0xd8d4ca, s * 1.3, 2.2, 0);
		const tower = new THREE.Group(); tower.position.set(-4, 0, -26); g.add(tower); B(tower, 5, 18, 5, white, 0, 0, 0); const roofT = new THREE.Mesh(new THREE.ConeGeometry(4, 5, 4), roofB); roofT.position.y = 20.5; roofT.rotation.y = Math.PI / 4; tower.add(roofT);
		const face = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), mc(0xfffbea, 0.6)); face.position.set(0, 14, 2.52); tower.add(face);
		const hand = B(tower, 0.15, 1.5, 0.05, 0x1a1a1a, 0, 13.9, 2.56, false); hand.geometry.translate(0, 0.65, 0);
		const under = C(g, 70, 40, mc(0x8a7a6a, 1), 0, -40, 0, 18, 30); under.visible = false;
		const birds: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.6, 3), mc(0x2a2a2a)); b.rotation.z = Math.PI / 2; g.add(b); birds.push(b); }
		return { look: aLook, spot: { bridge: V(0, 1.4, 0), tower: V(-4, 0, -26) }, ground: (x, z) => (Math.abs(x) < 1.35 && Math.abs(z) < 7.5 ? 1.4 : 0), update: (t, p) => {
			const run = p.frozen ? 0 : 1; hand.rotation.z = -(p.clock ?? 0) * 0.1 - t * 0.02 * run; under.visible = (p.float ?? 0) > 0.5;
			birds.forEach((b, i) => { const tt = run ? t : 0; b.position.set(-30 + ((tt * 3 + i * 9) % 60), 12 + Math.sin(i) * 3, -10 + i * 2); });
			river.material.color.setHex(p.frozen ? 0x8fc8e0 : 0x5fb8d8);
			const night = (p._dark ?? 0) >= 0.3; aLook.v2sky = night ? 1 : 0; aLook.exp = night ? 0.9 : 0.62; aLook.hemi = night ? [0xffedfc, 0xb4a7f4, 0.7] : [0xffe2c8, 0x5a4a6a, 0.6]; aLook.sunCol = night ? 0x9fb4ff : 0xffc890; lamps.forEach((l) => (l.intensity = night ? 14 : 3));
		} };
	});
	mk('kelas', (g) => { // classroom
		const st = stage(g, '04_Sets/Classroom.glb', 0, 0, 1.6); if (st) { B(g, 17.4, 6.1, 0.2, 0xeef2d8, 0, 0, 8.85, false); g.userData.bounds = new THREE.Box3(V(-8.3, 0.3, -5.5), V(8.3, 5.7, 8.5)); }
		else { room(g, 12, 10, 3.6, 0xeef2d8, mat(0xffffff, { map: tiles('#c8b48a', '#bca67a', 6) }), { window: 'left' }); B(g, 5, 1.6, 0.08, 0x2a4a3a, 0, 1.0, -4.85); }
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
		stage(g, '07_Nature/Oak.glb', 8, 0, -6, 0.4); stage(g, '07_Nature/Oak.glb', -9, 0, -5, 1.9); for (const x of [-14, 14]) stage(g, '07_Nature/Sakura.glb', x, 0, -9, x); for (const x of [-22, 22]) stage(g, '07_Nature/Pine.glb', x, 0, -11, x);
		return { look: DAY, spot: { swing: V(0, 0.83, 0), fence: V(0, 0, 9), road: V(0, 0, 15) }, update: (_t, p) => { seatP.rotation.x = p.swing ?? 0; seatP.visible = (p.broken ?? 0) < 0.5; } };
	});
	mk('roof', (g) => { // rooftop in the rain, then the flooded street with a floating wardrobe
		floor(g, 300, 300, mc(0x4a4a52, 0.9));
		const rng = makeRng(31); const wl: THREE.Mesh[] = [];
		for (let i = 0; i < 44; i++) { const x = (rng() - 0.5) * 110, z = (rng() - 0.5) * 110; if (Math.abs(x) < 9 && Math.abs(z) < 9) continue; if (Math.abs(x - 12) < 5 && Math.abs(z - 6) < 5) continue; const w = 6 + rng() * 4, h = 5 + rng() * 9; building(g, x, z, w, h, w, 60 + i); wl.push(waterline(g, x, z, w, w)); }
		const fk = floodKit(g, 33); stage(g, '04_Sets/City.glb', 0, 0, -95, 0.3, K * 1.2);
		B(g, 8, 4, 6, 0xf2e2c4, 0, 0, 0); const rf = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.4, 4), mc(0xb8503a)); rf.position.y = 5.2; rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; g.add(rf);
		B(g, 2.4, 0.2, 2.4, 0x8a5a3a, 0, 6.3, 0);
		const water = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x5a7a7a, roughness: 0.1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; g.add(water);
		const lem = new THREE.Group(); g.add(lem); B(lem, 2, 2.2, 1, 0x8a5a3a, 0, 0, 0); B(lem, 0.05, 2, 0.02, 0x5a3a1a, 0, 0.1, 0.51);
		const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ color: 0x5fb8e8, roughness: 0.05, transparent: true, opacity: 0.75 })); g.add(ball);
		return { look: STORM, spot: { roof: V(0, 6.5, 0), lemari: V(12, 0, 6) }, update: (t, p) => {
			water.position.y = (p.flood ?? 0) * 3.2 + 0.02; water.visible = (p.flood ?? 0) > 0.01;
			wl.forEach((m) => { m.visible = water.visible; m.scale.y = Math.max(0.01, water.position.y + 0.3); }); fk.update(t, water.position.y, water.visible && (p.flood ?? 0) > 0.3);
			lem.visible = (p.lemari ?? 0) > 0.5; lem.position.set(12 + Math.sin(t * 0.4) * 0.5, water.position.y - 0.9, 6); lem.rotation.y = Math.sin(t * 0.3) * 0.3; lem.rotation.z = Math.sin(t * 0.9) * 0.04;
			ball.visible = (p.ball ?? 0) > 0.01; ball.scale.setScalar(0.1 + (p.ball ?? 0) * 18); ball.position.set(0, 14 + (p.ball ?? 0) * 20 + (p.throw ?? 0) * 40, -(p.throw ?? 0) * 260);
		} };
	});
	mk('city', (g) => { // town centre: ice cream cart, crowd, plane, runway
		floor(g, 800, 800, mc(0x6a6e76, 0.95));
		if (!v2(g, 'City') && !stage(g, '04_Sets/City.glb', 0, 0, 0, 0, K, /Car|Wheel|Kiosk/i)) building(g, 20, 0, 10, 20, 10, 1); // V2 City street (vehicles, cart and crowd from the first World pack)
		const rng = makeRng(41); for (let i = 0; i < 40; i++) { const a = rng() * 6.28, r = 110 + rng() * 200; building(g, Math.cos(a) * r, Math.sin(a) * r, 12, 14 + rng() * 40, 12, i + 7); }
		const cart = new THREE.Group(); cart.position.set(3, 0, 3); g.add(cart); const ic = stage(cart, '05_Props/IceCream.glb', 0, 0, 0, 0); if (ic) cart.userData.glb = true; if (!ic) { B(cart, 2, 1, 1, 0xf2f2f2, 0, 0.3, 0); C(cart, 0.04, 1.4, 0xe85a8a, 0, 1.3, 0); } if (!ic) { const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12), mc(0xe85a8a)); um.position.y = 2.9; cart.add(um); for (const x of [-0.6, 0.6]) { const wh = C(cart, 0.3, 0.1, 0x2a2a2a, x, 0.3, 0.55); wh.rotation.x = Math.PI / 2; } }
		for (const [x, z] of [[-12, 8], [14, -6]]) stage(g, '07_Nature/Sakura.glb', x, 0, z, x);
		const plane = new THREE.Group(); g.add(plane); const pm = mc(0xf2f4f6, 0.5);
		const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 26, 16), pm); fus.rotation.z = Math.PI / 2; plane.add(fus); const nose = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 10), pm); nose.position.x = 13; nose.scale.x = 1.5; plane.add(nose);
		B(plane, 5, 0.3, 14, pm, 0, -0.3, 7.5); const wingR = B(plane, 5, 0.3, 14, pm, 0, -0.3, -7.5); B(plane, 3, 4, 0.3, 0x2a5ad8, -11, 1, 0); B(plane, 3, 0.2, 8, pm, -11, 0.5, 0);
		for (const z of [5, -5]) { const n = C(plane, 0.75, 3, z > 0 ? mc(0xb8bcc2, 0.4) : mc(0x3a3a3e, 0.9), 1, -2.2, z, 16); n.rotation.z = Math.PI / 2; n.position.set(1.5, -1.4, z); }
		const fireE = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.8 })); fireE.position.set(-0.6, -1.4, -5); plane.add(fireE);
		for (let i = 0; i < 24; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mc(0x1a2a3a, 0.2)); w.position.set(9 - i * 0.8, 0.6, 2.01); plane.add(w); }
		B(plane, 26, 0.3, 0.1, 0x2a5ad8, 0, 0.5, 2.02, false);
		const runway = B(g, 30, 1, 400, 0x5a4a3a, 0, -1, -260); const strip = B(g, 1, 0.05, 380, 0xf2f2f2, 0, 0, -260, false);
		return { look: { ...SUNSET, fog: [0xe8a070, 80, 420] }, spot: { cart: V(3, 0, 3), sky: V(0, 60, -120) }, update: (t, p) => {
			plane.visible = (p.plane ?? 0) > 0; const k = p.plane ?? 0; plane.position.set(-80 + k * 80, 120 - k * 110 + (p.land ?? 0) * 8, -200 + k * 60 + (p.land ?? 0) * -40); plane.rotation.z = -0.35 * (1 - (p.land ?? 0)); plane.rotation.x = (p.spin ?? 0) * Math.sin(t * 3) * 0.5;
			plane.rotation.y = Math.PI * 0.85; wingR.visible = (p.broken ?? 0) < 0.5; fireE.visible = (p.land ?? 0) < 0.5; fireE.scale.setScalar(0.8 + 0.3 * Math.sin(t * 17));
			runway.position.y = -1 + (p.runway ?? 0) * 1.0; strip.visible = (p.runway ?? 0) > 0.9;
		} };
	});
	const academy = (g: THREE.Group) => { const A = buildAcademy(g as unknown as THREE.Scene, N); A.plinth.visible = false; return A; };
	mk('yard', (g) => { // academy front yard: seven statues (5-storey), Kapten on Batu Agung's head
		const A = v2(g, 'Academy', 0, 0, 0, 0, 2 * K) ?? academy(g); void A; // V2 Academy palace (×2 so the 5-storey statues stand in front of it)
		const stone = mc(0xb8b4aa, 0.9); const heads: THREE.Object3D[] = [];
		for (let i = 0; i < 7; i++) { const s = buildGod(i); s.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.material = stone; me.castShadow = true; } }); s.setFace({ blink: 0, brow: 0, browTilt: 0, pupil: 0.9, lookX: 0, lookY: 0, mouth: 'flat', open: 0, eyes: 'open', sweat: 0 }); const a = (i - 3) * 0.32; s.root.position.set(Math.sin(a) * 26, 0, -Math.cos(a) * 26 + 6); s.root.scale.setScalar(6.2); s.root.rotation.y = Math.PI - a; g.add(s.root); B(g, 4, 1.2, 4, 0x8a8478, s.root.position.x, 0, s.root.position.z); s.root.position.y = 1.2; heads.push(s.head); }
		{ // scale the statues so Batu Agung's head top sits at 14.3 (Kapten sleeps there, babak 08)
			g.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(heads[5]); const k = (14.3 - 1.2) / Math.max(1, hb.max.y - 1.2); for (const h of heads) { const rt = h.parent!; let q: THREE.Object3D = rt; while (q.parent && q.parent !== g) q = q.parent; q.scale.multiplyScalar(k); }
		}
		stage(g, '04_Sets/Gate.glb', 0, 0, 16, 0, K);
		for (const x of [-18, 18]) for (const z of [2, 10]) stage(g, '07_Nature/Pine.glb', x, 0, z, x + z); for (const x of [-5, 5]) stage(g, '05_Props/StreetLamp.glb', x, 0, 13);
		const post = new THREE.Group(); post.position.set(9, 0, 12); g.add(post); B(post, 2.4, 2.6, 2.4, 0x3a4a6a, 0, 0, 0); B(post, 2.8, 0.2, 2.8, 0x2a3a5a, 0, 2.6, 0);
		return { look: { ...SUNSET, sun: [-30, 14, 30, 2.0], fog: [0xe8a070, 60, 240] }, spot: { batuHead: V(0, 0, 0), gate: V(0, 0, 14) }, update: (_t, p) => { heads.forEach((h, i) => { const a = (i - 3) * 0.32; h.rotation.y = (p.turn ?? 0) * (a + 0.35); }); } };
	});
	mk('hall', (g) => { // crystal hall
		room(g, 22, 26, 8, 0x5a5670, mat(0xffffff, { map: tiles('#4a4a5e', '#3a3a4c', 8), roughness: 0.18, metalness: 0.15 }));
		for (const x of [-5.2, 5.2]) for (const z of [-9, -2, 5]) torch(g, x + (x > 0 ? -0.55 : 0.55), 3.4, z, x > 0 ? -Math.PI / 2 : Math.PI / 2);
		for (const x of [-10.9, 10.9]) for (const z of [-8, -1, 6]) { const arch = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 4.6), new THREE.MeshBasicMaterial({ color: 0x2a4a8a, fog: false })); arch.position.set(x, 4.2, z); arch.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(arch); }
		const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x3fb8e8, emissiveIntensity: 0.4, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.9 })); crystal.position.set(0, 2.0, -5); crystal.scale.y = 1.4; g.add(crystal);
		if (!stage(g, '05_Props/Crystal.glb', 0, 0, -5, 0, 1.0)) C(g, 0.6, 1.1, 0x8a8478, 0, 0, -5, 16, 0.45);
		const screen = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.4), new THREE.MeshBasicMaterial({ color: 0x06121c, toneMapped: false })); screen.position.set(0, 5, -12.85); g.add(screen);
		const shards = new THREE.Group(); g.add(shards); for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.18), crystal.material); shards.add(s); }
		for (let r = 0; r < 2; r++) B(g, 10, 0.5, 0.8, 0x6a4a2a, 0, 0, 9 + r * 2.2);
		const sL = stands(g, { x: -6.6, z: 1, yaw: Math.PI, len: 16, tiers: 3, seed: 71 }); const sR = stands(g, { x: 6.6, z: 1, yaw: 0, len: 16, tiers: 3, seed: 72 });
		for (const x of [-5.2, 5.2]) for (const z of [-9, -2]) pillar(g, x, z, 8);
		for (let i = 0; i < 7; i++) banner(g, i, -6.6 + i * 2.2, 5.6, -12.8, 0, 0.9);
		lamp(g, 0, 7, -3, 0xc8d8ff, 5, 24); const cl = lamp(g, 0, 2.6, -5, 0x5fd8ff, 3, 10);
		const sTex = (txt: string) => textTex(txt, '#06121c', '#5fe0ff', 1024, 580, 64); const texCache: Record<string, THREE.Texture> = {};
		return { look: NIGHT_IN, spot: { crystal: V(0, 2, -5), screen: V(0, 5, -12.8) }, update: (t, p) => {
			sL.update(t, p.cheer ?? 0, p.react ?? 0); sR.update(t + 1.3, p.cheer ?? 0, p.react ?? 0);
			const glow = p.glow ?? 0; crystal.material.emissiveIntensity = 0.4 + glow * 2.5; cl.intensity = 3 + glow * 12 + (p.flash ?? 0) * 30 * (Math.sin(t * 60) > 0 ? 1 : 0.2);
			crystal.rotation.y = t * 0.4; crystal.visible = (p.broken ?? 0) < 0.5; shards.visible = !crystal.visible;
			shards.children.forEach((s, i) => { const a = i * 2.4, k = Math.min(1, (p.broken ?? 0) - 0.5) * 3; s.position.set(Math.cos(a) * k, 2 + Math.sin(i) * k * 0.5 - k * k * 0.15, -5 + Math.sin(a) * k); s.rotation.set(k * i, k, 0); });
			const txt = ['', 'LEVEL 0', '999 ×7', 'ARKA', 'LEVEL 0 ?', 'ARKA\nAKUARIUM'][p.screen ?? 0];
			if (txt && !texCache[txt]) texCache[txt] = sTex(txt); screen.material.map = txt ? texCache[txt] : null; screen.material.color.setHex(txt ? 0xffffff : 0x06121c); screen.material.needsUpdate = true;
		} };
	});
	mk('island', (g) => {
		for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 9 + (i % 3) * 1.5; stage(g, i % 3 === 0 ? '07_Nature/Rock.glb' : '07_Nature/Bush.glb', Math.cos(a) * r, -0.05, Math.sin(a) * r, a, K * (i % 3 === 0 ? 0.9 : 0.8)); }
		stage(g, '07_Nature/Cliff.glb', 2, -0.6, -12.5, 0.2, K * 1.4); stage(g, '07_Nature/Oak.glb', -10, 0, -4, 0.7);
		const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x2a8aa8, roughness: 0.1 })); sea.rotation.x = -Math.PI / 2; g.add(sea);
		const isl = C(g, 14, 1.0, mat(0xc8ae78, { roughness: 1 }), 0, -0.98, 0, 40, 12); const islS = isl.scale;
		const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ color: 0x2a8aa8, roughness: 0.05 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-4, 0.025, 3); g.add(pool);
		const whale = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mc(0x3a4a6a, 0.5)); whale.scale.set(2.6, 0.9, 1.1); whale.position.set(-4, -0.5, 3); g.add(whale);
		const forest = new THREE.Group(); g.add(forest); const rng = makeRng(51); const trees: THREE.Group[] = [];
		for (let i = 0; i < 40; i++) { const t = new THREE.Group(); const a = rng() * 6.28, r = 3 + rng() * 10; t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); C(t, 0.25, 3, 0x7a5a3a, 0, 0, 0); S(t, 1.6, mc([0x3f8a2a, 0x5aa83a, 0x2f7a2a][i % 3], 0.9), 0, 3.6, 0); if (i === 5) for (let k = 0; k < 4; k++) S(t, 0.25, mc(0xc8782a, 0.6), Math.cos(k) * 1.2, 3.1, Math.sin(k) * 1.2); forest.add(t); trees.push(t); }
		const palms: THREE.Group[] = []; for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.set(6 + i * 1.5, 0, -6 + i * 2); const tr = C(p, 0.18, 4, 0x9a7a4a, 0, 0, 0); tr.rotation.z = 0.15; for (let k = 0; k < 6; k++) { const l = B(p, 2.2, 0.06, 0.5, 0x4aa83a, Math.cos(k) * 1, 4, Math.sin(k) * 1); l.rotation.y = k; l.rotation.z = -0.3; } g.add(p); palms.push(p); }
		const sign = B(g, 1.4, 1.0, 0.08, mat(0xffffff, { map: textTex('W', '#f2d24a', '#1a1a1a', 128, 96, 80) }), 7, 0.8, 3); C(g, 0.05, 0.8, 0x6a4a2a, 7, 0, 3); void sign;
		const msg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(90,60,30,.85)'; c.font = '700 64px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('JANGAN BIARKAN KOTA ITU JATUH', w / 2, h * 0.65); }), transparent: true })); msg.rotation.x = -Math.PI / 2; msg.position.set(2, 0.03, 4); g.add(msg);
		return { look: { ...DAY, bg: 0x7ab8e2, exp: 0.6 }, spot: { pool: V(-4, 0, 3), msg: V(2, 0, 4) }, update: (t, p) => {
			forest.children.forEach((tr, i) => { const k = Math.max(0, Math.min(1, (p.forest ?? 0) * 1.4 - (i % 7) * 0.06)); tr.scale.setScalar(0.01 + k); tr.visible = k > 0.01; });
			pool.visible = (p.pool ?? 0) > 0.5; whale.visible = (p.whale ?? 0) > 0; whale.position.y = -0.6 + (p.whale ?? 0) * 0.9; islS.set(1 + (p.grow ?? 0) * 2.5, 1, 1 + (p.grow ?? 0) * 2.5);
			msg.visible = (p.msg ?? 0) > 0; (msg.material as THREE.MeshBasicMaterial).opacity = Math.min(1, p.msg ?? 0); palms.forEach((q, i) => (q.rotation.z = Math.sin(t * 1.3 + i) * 0.03));
		} };
	});
	mk('bedroom', (g) => {
		const st = stage(g, '04_Sets/Bedroom.glb', 0, 0, 0); if (st) { st.traverse((o) => { if (/^(Bed|Desk|Seat|Book)$/.test(o.name)) o.visible = false; }); B(g, 17.4, 6.1, 0.2, 0x1e3554, 0, 0, 7.25, false); g.userData.bounds = new THREE.Box3(V(-8.3, 0.3, -6.9), V(8.3, 5.7, 6.9)); }
		else room(g, 9, 8, 3.4, 0x5a6a8a, mat(0xffffff, { map: tiles('#8a6a4a', '#7a5a3a', 6) }), { window: 'left' });
		B(g, 1.8, 0.55, 3, 0x2a3a6a, 2.8, 0, -2.2); B(g, 1.7, 0.2, 0.9, 0xf2f2f2, 2.8, 0.55, -3.3);
		B(g, 2, 0.08, 0.9, 0x8a6a4a, -1.6, 0.85, -3.4); for (const x of [-2.4, -0.8]) B(g, 0.08, 0.85, 0.8, 0x6a4a2a, x, 0, -3.4);
		const lap = B(g, 0.8, 0.5, 0.04, new THREE.MeshBasicMaterial({ map: canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#d8d0b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a8070'; c.fillRect(20, 20, w - 40, h - 40); c.fillStyle = '#f6f2e8'; for (let i = 0; i < 9; i++) c.fillRect(30 + i * 52, 60 + (i % 3) * 20, 40, 60); c.fillStyle = '#6aa8c8'; c.fillRect(20, 200, w - 40, 30); c.fillStyle = '#f2f2f2'; c.fillRect(w / 2 - 70, 150, 140, 14); c.fillStyle = '#2a2a2a'; c.fillRect(w / 2 - 50, 110, 14, 40); c.fillRect(w / 2 + 30, 110, 14, 40); }), toneMapped: false }), -1.6, 0.95, -3.55, false); void lap;
		const stat = new THREE.Group(); stat.position.set(-9, -2, 0); g.add(stat); const s = buildGod(6); s.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.material = mc(0x6a6870, 0.9); }); s.root.scale.setScalar(5); s.root.rotation.y = Math.PI / 2; stat.add(s.root);
		const moon = lamp(g, -14, 8, 3, 0x9fb4ff, 18, 40); void moon; lamp(g, -1.6, 2.6, -3, 0xffd8a0, 2.5, 5);
		return { look: { ...NIGHT, exp: 0.95, hemi: [0x6a7aa8, 0x2a2a3a, 0.7] }, spot: { desk: V(-1.6, 0.95, -3.4), window: V(-4.5, 1.8, 0), bed: V(2.8, 0.75, -2.2) }, update: (_t, p) => { stat.visible = (p.statue ?? 0) > 0.5; } };
	});
	mk('arena', (g) => { // academy arena (GLB Arena + instanced crowd 08). Visual Bible: blue stone, crimson uniforms, bolt #579FFF, students dimmer than fighters
		const st = v2(g, 'Arena') ?? stage(g, '04_Sets/Arena.glb', 0, 0, 0); // V2 Arena (stands share the World pack ground profile)
		if (!st) academy(g);
		v2pt(g, 0xff6327, 7, -3.3, 1.95, -1.7); v2pt(g, 0x7f43ff, 16, -6, 3, -4); v2pt(g, 0x39edff, 9, 6, 3, -5);
		const haze = smoke(g, { count: 8, color: 0x8b9abb, size: 1.1 * K * 3, opacity: 0.1 }); haze.root.position.set(0, 0.1, -2); haze.root.traverse((o) => { o.userData.noCam = true; o.raycast = () => {}; });
		const fans = crowd(4, 16, 13); fans.root.scale.setScalar(K); g.add(fans.root); fans.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.castShadow = true; me.receiveShadow = true; } });
		const wm = mc(0x6a4a2a, 0.8);
		B(g, 3.2, 0.12, 1.1, wm, 0, 0.9, 9.4); B(g, 3.2, 0.9, 0.06, mc(0x8e1a26), 0, 0, 8.9);
		B(g, 6, 2.2, 0.2, mat(0xffffff, { map: textTex('RAKA  97\nREXLOX  0\nA', '#1a1e2a', '#f2d24a', 512, 300, 54) }), 0, 4.2, -15.2);
		const key = new THREE.SpotLight(0xffdbab, 120, 60, 0.5, 0.6, 1.4); key.position.set(-6, 22, 10); key.target.position.set(0, 0, 0); g.add(key, key.target);
		return { look: { ...V2N, fog: [0x323458, 40, 140], sun: [5.8, 10.2, 5.8, 1.5] }, spot: { center: V(0, 0, 0), standL: V(-11.8, 0.72, 2.8), table: V(0, 0, 9.4) },
			ground: (x, z) => { const ax = Math.abs(x) / K; if (Math.abs(z) / K > 7.5 || ax < 7.72) return 0; const j = Math.min(4, Math.floor((ax - 7.72) / 0.85)); return (0.246 + 0.235 * j + (0.492 + 0.47 * j) / 2) * K; },
			update: (t, p) => { haze.seek(t * 0.2); fans.update(t, (p.react ?? 0) > 0.5 ? ((p.cheer ?? 0) > 0.5 ? 'rise' : 'gasp') : (p.cheer ?? 0.25) > 0.6 ? 'cheer' : (p.cheer ?? 0.25) > 0.3 ? 'clap' : 'watch'); } };
	});
	mk('sky', (g) => { // above the clouds: Asteria overhead, cloud sea, Gerhana rising
		const cl = floor(g, 1200, 1200, mat(0x6a5a8e, { map: canvasTex(512, 512, (c, w, h) => { const r = makeRng(3); c.fillStyle = '#e8eef6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 30, 0, 7); c.fill(); } }, [8, 8]), roughness: 1 }), -40); void cl;
		const ecl = v2(g, 'Eclipse', 0, 30, -150, 0, K * 3);
		const eHaze = smoke(g, { count: 16, color: 0xb47bbb, size: 5 * K * 6, opacity: 0.085 }); eHaze.root.position.set(0, -20, -90); eHaze.root.traverse((o) => { o.userData.noCam = true; o.raycast = () => {}; }); // V2 Eclipse stage as a far backdrop (no floor, no citizens), shown once the battle starts
		const city = new THREE.Group(); city.position.set(0, 60, -40); g.add(city);
		// underside in the V2 island style (sets.mjs island): dark inverted rock cone with a gold rim and blue crystal veins
		C(city, 40, 2.2, mat(0x365272, { roughness: 0.6 }), 0, -2.2, 0, 32, 40); C(city, 40.6, 0.6, mat(0xde9d4e, { metalness: 0.54, roughness: 0.32 }), 0, -1.6, 0, 32, 40.6);
		{ const cone = new THREE.Mesh(new THREE.ConeGeometry(40, 12, 9), mat(0x14213c, { roughness: 0.85, emissive: 0x1a1240, emissiveIntensity: 0.6 })); cone.rotation.x = Math.PI; cone.position.y = -8.2; city.add(cone);
		  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3; const v = new THREE.Mesh(new THREE.BoxGeometry(0.8, 20, 0.5), new THREE.MeshBasicMaterial({ color: 0x64eaff })); v.scale.y = 0.45; v.position.set(Math.cos(a) * 26, -5.6, Math.sin(a) * 26); v.lookAt(0, -5.6, 0); v.rotateX(-1.27); city.add(v); } } const rng = makeRng(61); for (let i = 0; i < 40; i++) { const a = rng() * 6.28, r = rng() * 34; B(city, 3, 3 + rng() * 6, 3, mc(0xf6f4ee), Math.cos(a) * r, 0, Math.sin(a) * r); }
		B(city, 4, 16, 4, mc(0xf6f4ee), 0, 0, 0); floor(city, 80, 80, mc(0xe8e4da), 0.01).scale.set(1, 1, 1);
		const look: Look = { ...V2N, v2sky: 1, bg: 0x1a0a2a, fog: [0x512768, 140, 900], sun: [-30, 20, -30, 1.5], hemi: [0xffedfc, 0xb4a7f4, 0.8], rim: 0xff4fa8, rimI: 2.4, exp: 1.0 };
		const pink = new THREE.PointLight(0xff1986, 54 * K * K * 40, 0, 2); pink.position.set(-60, 10, -30); const vio = new THREE.PointLight(0x8832ff, 74 * K * K * 40, 0, 2); vio.position.set(60, 30, -60); g.add(pink, vio);
		return { look, spot: { city: V(0, 60, -40) }, update: (t, p) => { const on = (p.drop ?? 0) >= 0.1; look.v2sky = on ? 2 : 1; if (ecl) ecl.visible = on; eHaze.root.visible = on; eHaze.seek(t * 0.2); pink.visible = vio.visible = on; city.position.y = 60 - (p.drop ?? 0) * 36.7; city.rotation.y = t * 0.005; city.visible = (p.city ?? 1) > 0.5; } };
	});
	return out;
}
