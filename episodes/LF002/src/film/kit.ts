/**
 * LF002 shared set components (built in code, no external models): modular facades, streets with markings and
 * scale objects, hospital furniture, tiered stands with instanced spectators that react in turns, seven-god
 * symbols, floating debris and flood water lines. Geometry and materials are cached and shared.
 */
import * as THREE from 'three';
import { canvasTex, makeRng, mat } from '../three/util';

const GEO = new Map<string, THREE.BufferGeometry>();
const box = (w: number, h: number, d: number) => { const k = `b${w},${h},${d}`; if (!GEO.has(k)) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); GEO.set(k, g); } return GEO.get(k)!; };
const cyl = (r: number, h: number, s = 12, r2 = r) => { const k = `c${r},${h},${s},${r2}`; if (!GEO.has(k)) { const g = new THREE.CylinderGeometry(r2, r, h, s); g.translate(0, h / 2, 0); GEO.set(k, g); } return GEO.get(k)!; };
const MAT = new Map<string, THREE.MeshStandardMaterial>();
export const mc = (c: number, r = 0.8, m = 0, e = 0) => { const k = `${c}:${r}:${m}:${e}`; if (!MAT.has(k)) MAT.set(k, mat(c, { roughness: r, metalness: m, emissive: e ? c : 0, emissiveIntensity: e })); return MAT.get(k)!; };
export function part(g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sh = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; }
export const Bx = (g: THREE.Object3D, w: number, h: number, d: number, c: number | THREE.Material, x: number, y: number, z: number, sh = true) => part(g, box(w, h, d), typeof c === 'number' ? mc(c) : c, x, y, z, sh);
export const Cy = (g: THREE.Object3D, r: number, h: number, c: number | THREE.Material, x: number, y: number, z: number, s = 12, r2 = r) => part(g, cyl(r, h, s, r2), typeof c === 'number' ? mc(c) : c, x, y, z);

// ---------------------------------------------------------------- facades
const FAC = new Map<string, THREE.MeshStandardMaterial>();
/** facade texture: storeys of windows with frames, sills, shop band and a cornice; lit = fraction of warm windows (night) */
export function facadeMat(seed: number, wall: string, night = false) {
	const k = `${seed}${wall}${night}`; if (FAC.has(k)) return FAC.get(k)!;
	const tex = canvasTex(256, 512, (g, w, h) => {
		const r = makeRng(seed); g.fillStyle = wall; g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 4); // storey lines
		for (let y = 14; y < h - 70; y += 64) for (let x = 14; x < w - 30; x += 60) {
			g.fillStyle = 'rgba(40,40,50,.55)'; g.fillRect(x - 3, y - 3, 42, 46);
			g.fillStyle = night ? (r() < 0.45 ? '#ffd890' : '#1a2438') : (r() < 0.2 ? '#cfe4f2' : '#5a7a98'); g.fillRect(x, y, 36, 40);
			g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 36, 3); g.fillRect(x + 17, y, 2, 40);
			g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y + 42, 44, 5);
		}
		g.fillStyle = ['#c84a3a', '#2a6ab8', '#3a9a5a', '#d8a02a'][Math.floor(r() * 4)]; g.fillRect(0, h - 62, w, 16); // shop awning band
		g.fillStyle = night ? '#ffe0a0' : '#2a3a4a'; g.fillRect(16, h - 44, w - 32, 40);
	});
	const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }); if (night) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = tex; m.emissiveIntensity = 0.35; }
	FAC.set(k, m); return m;
}
const WALLS = ['#e8d6b8', '#d8c0a8', '#c8d2dc', '#e2c8b0', '#bcc8b8', '#d8d0c4'];
/** a building: facade box + roof cap + rooftop clutter (tank, AC units) */
export function building(g: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, seed: number, night = false) {
	const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
	const fm = facadeMat(seed % 9, WALLS[seed % WALLS.length], night);
	const m = part(b, box(w, h, d), fm, 0, 0, 0); m.userData.big = true;
	Bx(b, w + 0.3, 0.35, d + 0.3, 0x8a8478, 0, h, 0);
	if (seed % 3 === 0) Cy(b, 0.8, 1.6, 0x9aa0a8, w * 0.25, h + 0.35, 0);
	if (seed % 2 === 0) Bx(b, 1.2, 0.8, 0.9, 0xb8bcc2, -w * 0.25, h + 0.35, d * 0.2);
	return b;
}
/** a street block: two rows of layered buildings either side of a road along z */
export function cityBlock(g: THREE.Object3D, o: { z0: number; z1: number; half: number; rows?: number; seed: number; night?: boolean; skipX?: (x: number, z: number) => boolean }) {
	const r = makeRng(o.seed); let s = o.seed;
	for (let row = 0; row < (o.rows ?? 3); row++) for (const side of [-1, 1]) for (let z = o.z0; z < o.z1;) {
		const w = 6 + r() * 5, d = 6 + r() * 3, h = 7 + r() * (8 + row * 14); const x = side * (o.half + d / 2 + row * 11 + r() * 2);
		if (!o.skipX?.(x, z)) building(g, x, z + w / 2, d, h, w, s++, o.night);
		z += w + 0.6 + r() * 1.5;
	}
}
const ROAD = new Map<string, THREE.MeshStandardMaterial>();
function roadMat(lanes: number) { const k = '' + lanes; if (!ROAD.has(k)) ROAD.set(k, new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#4a4c52'; g.fillRect(0, 0, w, h); const r = makeRng(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},0.05)`; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#e8e2c8'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 3, y, 6, 36); g.fillStyle = '#f2f2f2'; g.fillRect(8, 0, 5, h); g.fillRect(w - 13, 0, 5, h); }, [1, 6]) })); return ROAD.get(k)!; }
/** road along z with lane markings, kerbs, sidewalks, crosswalk, lamp posts, trees, parked cars (scale references) */
export function street(g: THREE.Object3D, o: { width: number; z0: number; z1: number; seed: number; night?: boolean; cars?: boolean }) {
	const L = o.z1 - o.z0, zc = (o.z0 + o.z1) / 2, r = makeRng(o.seed);
	const road = new THREE.Mesh(new THREE.PlaneGeometry(o.width, L), roadMat(2)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, zc); road.receiveShadow = true; g.add(road);
	(road.material as THREE.MeshStandardMaterial).map!.repeat.set(1, L / 30);
	for (const s of [-1, 1]) Bx(g, 3, 0.18, L, 0xb8b2a6, s * (o.width / 2 + 1.5), 0, zc);
	for (let i = 0; i < 6; i++) Bx(g, 0.6, 0.02, 3.2, 0xf2f2f2, -o.width / 2 + 1 + i * (o.width - 2) / 5, 0.014, o.z0 + 6, false);
	for (let z = o.z0 + 4; z < o.z1; z += 14) for (const s of [-1, 1]) {
		const x = s * (o.width / 2 + 2.4);
		Cy(g, 0.08, 5, 0x3a3e44, x, 0.18, z); Bx(g, 1.1, 0.12, 0.25, 0x3a3e44, x - s * 0.5, 5.1, z, false);
		const bulb = part(g, box(0.5, 0.12, 0.25), mc(0xfff2c8, 0.4, 0, o.night ? 2.5 : 0.2), x - s * 0.9, 5.0, z, false); void bulb;
		if (r() < 0.7) { Cy(g, 0.14, 1.8, 0x6a4a2a, x, 0.18, z + 7); part(g, new THREE.IcosahedronGeometry(1.2, 1), mc([0x4a8a3a, 0x5a9a3a, 0x3a7a3a][Math.floor(r() * 3)], 0.9), x, 2.6, z + 7); }
		if (o.cars !== false && r() < 0.55) car(g, s * (o.width / 2 - 1.3), z + 3, s < 0 ? 0 : Math.PI, Math.floor(r() * 5));
	}
}
const CARC = [0xc83a3a, 0x2a5ab8, 0xf2f2f2, 0x3a3a3e, 0xe8b83a];
export function car(g: THREE.Object3D, x: number, z: number, yaw: number, ci: number) {
	const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c);
	Bx(c, 1.8, 0.7, 4.0, CARC[ci % 5], 0, 0.35, 0); Bx(c, 1.6, 0.6, 2.2, 0x9ab8d0, 0, 1.05, -0.2);
	Bx(c, 1.62, 0.08, 2.0, CARC[ci % 5], 0, 1.62, -0.2);
	for (const [a, b] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) { const w = Cy(c, 0.35, 0.25, 0x1a1a1a, a, 0.35, b, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.35; }
	return c;
}

// ---------------------------------------------------------------- hospital
export function hospitalBed(g: THREE.Object3D, x: number, z: number) {
	const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
	const metal = mc(0xc8ccd2, 0.35, 0.6);
	Bx(b, 2.1, 0.18, 1.1, metal, 0, 0.55, 0); Bx(b, 2.0, 0.16, 1.0, 0xf6f6f6, 0, 0.73, 0); Bx(b, 0.5, 0.12, 0.8, 0xffffff, -0.75, 0.89, 0);
	Bx(b, 1.9, 0.04, 0.9, 0xbfd9ee, 0.15, 0.885, 0); // blanket
	for (const [a, c] of [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]]) { Cy(b, 0.03, 0.55, metal, a, 0.0, c); const w = Cy(b, 0.07, 0.05, 0x1a1a1a, a, 0.0, c, 12); w.rotation.x = Math.PI / 2; w.position.y = 0.07; }
	for (const s of [-1, 1]) { Bx(b, 1.4, 0.04, 0.04, metal, 0.1, 1.05, s * 0.53); for (let k = -3; k <= 3; k++) Cy(b, 0.015, 0.25, metal, 0.1 + k * 0.2, 0.8, s * 0.53, 6); }
	Bx(b, 0.06, 0.6, 1.1, 0xd8dee4, -1.05, 0.55, 0); Bx(b, 0.06, 0.4, 1.1, 0xd8dee4, 1.05, 0.55, 0);
	return b;
}
export function ivStand(g: THREE.Object3D, x: number, z: number) {
	const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s); const m = mc(0xc8ccd2, 0.35, 0.6);
	Cy(s, 0.02, 1.9, m, 0, 0, 0, 8); for (let i = 0; i < 4; i++) { const l = Bx(s, 0.35, 0.03, 0.03, m, Math.cos(i * Math.PI / 2) * 0.17, 0.03, Math.sin(i * Math.PI / 2) * 0.17); l.rotation.y = i * Math.PI / 2; }
	Bx(s, 0.3, 0.02, 0.02, m, 0, 1.88, 0);
	part(s, box(0.16, 0.26, 0.06), new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.1, transparent: true, opacity: 0.7 }), 0.12, 1.6, 0);
	Cy(s, 0.006, 0.9, 0xe8f2ff, 0.12, 0.7, 0.02, 4);
	return s;
}
export function curtain(g: THREE.Object3D, x: number, z: number, len: number, yaw: number, h = 2.4) {
	const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c);
	Bx(c, len, 0.04, 0.06, mc(0xc8ccd2, 0.35, 0.6), 0, h + 0.1, 0, false);
	const geo = new THREE.PlaneGeometry(len, h * 0.9, 24, 1); const p = geo.attributes.position;
	for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.07);
	geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x9fd0c8, roughness: 0.9, side: THREE.DoubleSide }));
	m.position.y = h * 0.55; m.castShadow = true; c.add(m); return c;
}
export function headwall(g: THREE.Object3D, x: number, y: number, z: number, w = 3) {
	const p = new THREE.Group(); p.position.set(x, y, z); g.add(p);
	Bx(p, w, 0.35, 0.08, 0xd8e2e8, 0, 0, 0, false);
	for (let i = 0; i < 5; i++) { Bx(p, 0.12, 0.12, 0.03, [0x3fa84a, 0x2a5ab8, 0xf2f2f2, 0xe8b83a, 0xd83a3a][i], -w / 2 + 0.4 + i * 0.4, 0.12, 0.05, false); }
	Bx(p, 0.4, 0.06, 0.04, 0xfff8e0, w / 2 - 0.5, 0.15, 0.05, false).material = mc(0xfff8e0, 0.4, 0, 1.2);
	return p;
}
export function monitorArm(g: THREE.Object3D, x: number, z: number, screen: THREE.Material) {
	const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s); const m = mc(0x8a96a2, 0.4, 0.5);
	Cy(s, 0.22, 0.06, m, 0, 0, 0, 16); Cy(s, 0.03, 1.4, m, 0, 0.06, 0, 8);
	Bx(s, 0.62, 0.44, 0.08, 0x2a2e34, 0, 1.36, 0.0); part(s, new THREE.PlaneGeometry(0.54, 0.36), screen, 0, 1.58, 0.045, false);
	return s;
}
/** a city skyline painted on a plane, seen through windows */
export function skyline(g: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, yaw: number, night: boolean) {
	const tex = canvasTex(1024, 512, (c, W, H) => {
		const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, night ? '#0a1430' : '#8ec6ee'); gr.addColorStop(1, night ? '#2a3050' : '#dfeef8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
		const r = makeRng(9); for (let layer = 0; layer < 3; layer++) for (let xx = 0; xx < W;) { const bw = 30 + r() * 60, bh = H * (0.25 + r() * 0.4 + layer * 0.1); c.fillStyle = night ? ['#1a2240', '#141a34', '#0e1428'][layer] : ['#b8c8d8', '#9aaabc', '#7a8a9c'][layer]; c.fillRect(xx, H - bh, bw, bh);
			c.fillStyle = night ? 'rgba(255,220,140,.8)' : 'rgba(255,255,255,.35)'; for (let wy = H - bh + 8; wy < H - 6; wy += 12) for (let wx = xx + 5; wx < xx + bw - 6; wx += 10) if (r() < (night ? 0.35 : 0.5)) c.fillRect(wx, wy, 4, 6); xx += bw + 4; }
	});
	const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: true })); m.position.set(x, y, z); m.rotation.y = yaw; m.userData.noCam = true; g.add(m); return m;
}

// ---------------------------------------------------------------- academy: stands, banners, pillars
const SYM = ['⚡', '🔥', '💧', '🌀', '🌿', '⛰', '🌑'];
const SYMC = ['#6fa8ff', '#ff7a2a', '#3fd8e8', '#d8f0ff', '#8ae86a', '#e8b45a', '#9a7aff'];
/** a hanging banner with one god symbol (drawn shapes, no emoji font dependency) */
export function banner(g: THREE.Object3D, i: number, x: number, y: number, z: number, yaw: number, s = 1) {
	const tex = canvasTex(256, 512, (c, w, h) => {
		c.fillStyle = '#1d2a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d4ad55'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 40, w, 8);
		c.beginPath(); c.moveTo(0, h - 30); c.lineTo(w / 2, h); c.lineTo(w, h - 30); c.fill();
		c.strokeStyle = SYMC[i]; c.fillStyle = SYMC[i]; c.lineWidth = 14; c.lineJoin = 'round'; c.lineCap = 'round';
		const cx = w / 2, cy = h * 0.42; c.beginPath(); c.arc(cx, cy, 86, 0, 7); c.stroke(); c.beginPath();
		switch (i) {
			case 0: c.moveTo(cx + 10, cy - 60); c.lineTo(cx - 25, cy + 5); c.lineTo(cx + 15, cy + 5); c.lineTo(cx - 10, cy + 60); c.stroke(); break;
			case 1: c.moveTo(cx, cy - 60); c.quadraticCurveTo(cx + 50, cy, cx + 25, cy + 45); c.quadraticCurveTo(cx, cy + 60, cx - 25, cy + 45); c.quadraticCurveTo(cx - 50, cy, cx, cy - 60); c.fill(); break;
			case 2: c.moveTo(cx, cy - 60); c.quadraticCurveTo(cx + 45, cy + 5, cx + 30, cy + 35); c.arc(cx, cy + 25, 32, 0.3, Math.PI - 0.3); c.quadraticCurveTo(cx - 45, cy + 5, cx, cy - 60); c.fill(); break;
			case 3: for (let k = 0; k < 3; k++) { c.moveTo(cx - 55, cy - 30 + k * 30); c.bezierCurveTo(cx - 10, cy - 50 + k * 30, cx + 10, cy - 10 + k * 30, cx + 55, cy - 30 + k * 30); } c.stroke(); break;
			case 4: c.ellipse(cx, cy, 30, 60, 0.6, 0, 7); c.fill(); break;
			case 5: c.moveTo(cx - 60, cy + 45); c.lineTo(cx - 15, cy - 45); c.lineTo(cx + 10, cy); c.lineTo(cx + 25, cy - 20); c.lineTo(cx + 60, cy + 45); c.closePath(); c.fill(); break;
			case 6: c.arc(cx, cy, 55, 0.5, 2 * Math.PI - 0.5); c.arc(cx + 25, cy, 45, 2 * Math.PI - 0.7, 0.7, true); c.fill(); break;
		}
		void SYM;
	});
	const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 * s, 3.2 * s), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = yaw; g.add(m); return m;
}
export function pillar(g: THREE.Object3D, x: number, z: number, h: number, c = 0xd8d2c4) {
	Bx(g, 1.3, 0.4, 1.3, 0x9a948a, x, 0, z); const p = Cy(g, 0.45, h - 0.8, c, x, 0.4, z, 16); p.userData.big = true; Bx(g, 1.3, 0.4, 1.3, 0x9a948a, x, h - 0.4, z); return p;
}
/**
 * Tiered stands with seated spectators as two InstancedMeshes (body + head), coloured jackets and skins.
 * update(t, cheer, react) — cheer 0..1 raises arms/bounces, `react` makes a wave of heads turn in turns (row by row).
 */
export function stands(g: THREE.Object3D, o: { x: number; z: number; yaw: number; len: number; tiers: number; seed: number; fill?: number; skip?: (wx: number, wz: number) => boolean }) {
	const grp = new THREE.Group(); grp.position.set(o.x, 0, o.z); grp.rotation.y = o.yaw; g.add(grp);
	for (let k = 0; k < o.tiers; k++) { const st = Bx(grp, 1.6, 0.55 * (k + 1), o.len, [0x8a8478, 0x7e786e, 0x726c62, 0x686258][k % 4], k * 1.6, 0, 0); st.userData.big = true; }
	const r = makeRng(o.seed); const seats: { x: number; y: number; z: number; ph: number; row: number }[] = [];
	for (let k = 0; k < o.tiers; k++) for (let z = -o.len / 2 + 0.5; z < o.len / 2 - 0.3; z += 0.75) if (r() < (o.fill ?? 0.85) && !o.skip?.(o.x + Math.cos(o.yaw) * (k * 1.6) + Math.sin(o.yaw) * z, o.z - Math.sin(o.yaw) * (k * 1.6) + Math.cos(o.yaw) * z)) seats.push({ x: k * 1.6 + 0.2, y: 0.55 * (k + 1), z: z + (r() - 0.5) * 0.15, ph: r() * 6.28, row: k });
	const n = seats.length;
	const bodyG = new THREE.BoxGeometry(0.5, 0.62, 0.36); bodyG.translate(0, 0.31, 0);
	const headG = new THREE.BoxGeometry(0.4, 0.4, 0.4); headG.translate(0, 0.2, 0);
	const armG = new THREE.BoxGeometry(0.14, 0.5, 0.14); armG.translate(0, -0.22, 0);
	const legG = new THREE.BoxGeometry(0.42, 0.18, 0.5);
	const body = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n);
	const head = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), n);
	const arms = new THREE.InstancedMesh(armG, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n * 2);
	const legs = new THREE.InstancedMesh(legG, new THREE.MeshStandardMaterial({ color: 0x1f2c55, roughness: 0.8 }), n);
	const jackets = [0x24418f, 0x24418f, 0x1d2a4a, 0x8e1a26, 0x2f7a4a, 0x5a3a8a], skins = [0xf3d3b5, 0xe0ac69, 0xc68642, 0xf1c27d, 0x8d5524];
	const c = new THREE.Color();
	seats.forEach((_s, i) => { c.setHex(jackets[Math.floor(r() * jackets.length)]); body.setColorAt(i, c); arms.setColorAt(i * 2, c); arms.setColorAt(i * 2 + 1, c); c.setHex(skins[Math.floor(r() * skins.length)]); head.setColorAt(i, c); });
	for (const m of [body, head, arms, legs]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); }
	const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
	const update = (t: number, cheer = 0, react = 0) => {
		seats.forEach((s, i) => {
			const wave = Math.max(0, Math.min(1, react * (o.tiers + 2) - s.row - (s.z / o.len + 0.5) * 1.5)); // reactions arrive in turns
			const ch = cheer * (0.6 + 0.4 * Math.sin(s.ph)); const hop = ch * Math.max(0, Math.sin(t * 7 + s.ph)) * 0.12;
			const breathe = Math.sin(t * 1.6 + s.ph) * 0.01;
			P.set(s.x, s.y + 0.18 + hop + breathe, s.z); Q.identity(); M4.compose(P, Q, S1); body.setMatrixAt(i, M4);
			P.set(s.x - 0.05, s.y + 0.09, s.z); M4.compose(P, Q, S1); legs.setMatrixAt(i, M4);
			E.set(0, -0.9 + Math.sin(s.ph) * 0.3 + wave * (0.7 + Math.sin(t * 2 + s.ph) * 0.15), 0.08 * Math.sin(t * 0.8 + s.ph)); Q.setFromEuler(E);
			P.set(s.x, s.y + 0.82 + hop + breathe, s.z); M4.compose(P, Q, S1); head.setMatrixAt(i, M4);
			for (const side of [-1, 1]) { const up = ch > 0.05 ? -2.6 - Math.sin(t * 9 + s.ph) * 0.3 : -0.3; E.set(0, 0, 0); E.z = side * 0.15; Q.setFromEuler(new THREE.Euler(0, 0, side * (up < -1 ? 2.8 : 0.1))); P.set(s.x, s.y + 0.74 + hop, s.z + side * 0.32); M4.compose(P, Q, S1); arms.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), M4); }
		});
		for (const m of [body, head, arms, legs]) m.instanceMatrix.needsUpdate = true;
	};
	update(0); return { g: grp, update, count: n };
}

// ---------------------------------------------------------------- flood
/** water stain bands on facades + debris (boxes, barrels, planks, a ball) drifting with the current */
export function floodKit(g: THREE.Object3D, seed: number) {
	const r = makeRng(seed); const debris: { o: THREE.Object3D; x: number; z: number; ph: number; sp: number }[] = [];
	const mats = [mc(0x8a5a3a, 0.9), mc(0x3a6ab8, 0.6), mc(0xd8c8a8, 0.9), mc(0xe85a3a, 0.5), mc(0x2a2a2a, 0.7)];
	for (let i = 0; i < 26; i++) {
		const k = i % 4; const o = k === 0 ? new THREE.Mesh(box(0.9, 0.5, 0.7), mats[0]) : k === 1 ? new THREE.Mesh(cyl(0.3, 0.8, 12), mats[1]) : k === 2 ? new THREE.Mesh(box(2.2, 0.12, 0.3), mats[2]) : new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), mats[3]);
		if (k === 1) o.rotation.z = Math.PI / 2; o.castShadow = true; g.add(o);
		debris.push({ o, x: (r() - 0.5) * 60, z: (r() - 0.5) * 60, ph: r() * 6.28, sp: 0.4 + r() * 0.6 });
	}
	const foam: THREE.Mesh[] = []; const fm = new THREE.MeshBasicMaterial({ color: 0xe8f0f0, transparent: true, opacity: 0.55, depthWrite: false });
	for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.18), fm); f.rotation.x = -Math.PI / 2; g.add(f); foam.push(f); }
	const update = (t: number, level: number, on: boolean) => {
		debris.forEach((d, i) => { d.o.visible = on; const z = ((d.z + t * d.sp * 1.6 + 30) % 60) - 30; d.o.position.set(d.x + Math.sin(t * 0.5 + d.ph) * 0.6, level + 0.08 + Math.sin(t * 1.7 + d.ph) * 0.05, z); d.o.rotation.y = d.ph + t * 0.2 * (i % 2 ? 1 : -1); });
		foam.forEach((f, i) => { f.visible = on; const z = (((i * 7.3) % 60) + t * 2.2) % 60 - 30; f.position.set(((i * 13.7) % 50) - 25, level + 0.03, z); });
	};
	return { update };
}
/** dark wet band on a building at water height (mesh slightly larger than the facade) */
export function waterline(g: THREE.Object3D, x: number, z: number, w: number, d: number) {
	const m = new THREE.Mesh(box(w + 0.06, 1, d + 0.06), new THREE.MeshStandardMaterial({ color: 0x3a4a48, roughness: 0.4, transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(x, 0, z); m.userData.noCam = true; g.add(m); return m;
}
