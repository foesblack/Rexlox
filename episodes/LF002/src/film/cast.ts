/** LF002 film cast: every role built once per babak, by id. Rexlox follows the theme costume (bible §0 rule 3). */
import * as THREE from 'three';
import { type Actor, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { buildCat } from '../three/bedroom';
import { buildAyah, buildBaby, buildDoctor, buildGod, buildIbu, dressRex } from '../lf/cast';
import { canvasTex, mat, rbox } from '../three/util';
import { jacket } from '../sinema/arena';
import { textTex } from '../three/props';
import { glbActor, tpl, type GlbActor } from './glb';

export type Role = Actor & { id: string; size: number; speaker?: string; prop?: THREE.Object3D; oldSize?: number; glb?: GlbActor['glb'] };

const GODS = ['raksa', 'bara', 'tirta', 'desir', 'rimba', 'batu', 'sunyi'];
const GODF = ['Raksa', 'Bara', 'Tirta', 'Desir', 'Rimba', 'Batu_Agung', 'Sunyi'];
/** internal REXLOX GLB for a role, by babak (ages share one design base); null = keep the code-built fallback */
export function glbFor(id: string, bab: number): string | null {
	const n = id.replace(/#\d+$/, ''); const i = +(id.split('#')[1] ?? 0);
	if (n === 'rex') return (bab <= 2 ? 'Rexlox_02' : bab === 3 ? 'Rexlox_04' : bab <= 5 ? 'Rexlox_06' : bab === 6 ? 'Rexlox_08' : bab === 7 ? 'Rexlox_10' : 'Rexlox_Akademi') + '.glb';
	if (n === 'dimas' || n === 'shade') return (bab <= 6 ? 'Dimas_06' : bab === 7 ? 'Dimas_10' : 'Dimas') + '.glb';
	if (n === 'arka') return 'Rexlox_Akademi.glb';
	if (n === 'baby' || n === 'babyg') return 'Rexlox_Bayi.glb';
	if (n === 'dokter') return i % 3 === 2 ? 'Perawat.glb' : 'Dokter.glb';
	if (GODS.includes(n)) return GODF[GODS.indexOf(n)] + '.glb';
	const M: Record<string, string> = { ayah: 'Ayah', ibu: 'Ibu', lira: 'Lira', raka: 'Raka', nelayan: 'Nelayan', petugas: 'Petugas', penumpang: 'Penumpang', satpam: 'Satpam', penguji: 'Penguji', kepsek: 'Kepala_Sekolah', bambang: 'Bambang', gerhana: 'Gerhana', kitten: 'Gerhana_Kucing' };
	return M[n] ? M[n] + '.glb' : null;
}
const tintTo = (hex: number, k = 0.85) => (m: THREE.MeshStandardMaterial) => { if (/fabric/.test(m.name)) m.color.lerp(new THREE.Color(hex), k); };
/** replace a code-built role by its GLB, keeping id, speaker and the old size for shot scale overrides */
function upgrade(old: Role, path: string, base: string): Role {
	const t = tpl.get(path); if (!t) { console.warn('GLB fallback', base, path); ((globalThis as { __fb?: string[] }).__fb ??= []).push('glb ' + path); return old; }
	old.root.updateMatrixWorld(true); const ob = new THREE.Box3().setFromObject(old.root, true); const oh = ob.max.y - ob.min.y;
	let a: GlbActor;
	if (base === 'bambang' || base === 'kitten') a = glbActor(t, Math.max(0.2, oh));
	else if (base === 'gerhana') { a = glbActor(t, 2.25); a.glb.inner.position.y = -1; }
	else if (base === 'shade') { a = glbActor(t, 'K'); a.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.material = new THREE.MeshStandardMaterial({ color: 0x0a0812, roughness: 1, emissive: 0x24104a, emissiveIntensity: 0.35, transparent: true, opacity: 0.92 }); }); }
	else if (base === 'arka') a = glbActor(t, 'K', tintTo(0xe8e2d4));
	else a = glbActor(t, 'K');
	if (base === 'baby' || base === 'babyg') { // swaddled baby lies on its back, centred on the root, back on the surface
		const g = a.glb.inner; g.rotation.x = -Math.PI / 2; g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g, true); g.position.set(0, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
	}
	return Object.assign(a, { id: old.id, speaker: old.speaker, size: 1, oldSize: base === 'baby' || base === 'babyg' ? 0.55 : old.size, prop: base === 'bambang' || base === 'gerhana' || base === 'kitten' ? a.root : undefined });
}

const tee = (base: string, stripe: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = base; g.fillRect(0, 0, w, h);
	g.fillStyle = stripe; g.fillRect(0, h * 0.62, w, h * 0.08);
};
/** Rexlox by age: size relative to an adult, costume by period. Goggles from babak 02 on. */
function rex(age: number, bab: number) {
	const a = buildRexActor();
	const outfit = bab >= 8 && bab !== 15 && bab !== 19 && bab !== 20 ? { top: 0x1d2a4a, topTex: canvasTex(512, 456, jacket('#1d2a4a', '#38c8e8')), pants: 0x232838, shoes: 0x4a3020 }
		: bab === 13 || bab === 14 ? { top: 0xe8e2d4, topTex: canvasTex(512, 456, tee('#e8e2d4', '#c9a24a')), pants: 0x5a4a3a, shoes: 0x3a2a1a } // Arka, a century ago
		: { top: 0x2f7fd0, topTex: canvasTex(512, 456, tee('#2f7fd0', '#f2f2f2')), pants: 0x2a3550, shoes: 0xf2f2f2 };
	dressRex(a, outfit);
	return { a, size: age };
}
const kid = (top: string, trim: string, o: Partial<Parameters<typeof buildR6>[0]> = {}) =>
	buildR6({ skin: 0xe0ac69, top: parseInt(top.slice(1), 16), topTex: jacket(top, trim), sleeve: 1, pants: 0x1f2c55, shoes: 0x6b4428, hair: 'kid', hairColor: 0x3a2418, blush: true, ...o });

/** Bambang: small catfish, whiskers, big calm eyes. */
function fish() {
	const g = new THREE.Group();
	const m = mat(0x6a7a5a, { roughness: 0.4 });
	const body = rbox(0.5, 0.22, 0.2, 0.09, m); g.add(body);
	const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), m); tail.rotation.z = Math.PI / 2; tail.position.x = -0.33; g.add(tail);
	for (const s of [-1, 1]) {
		const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22), mat(0x2a2a20)); w.rotation.z = 1.1 * s; w.position.set(0.3, -0.02, 0.06 * s); g.add(w);
		const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), mat(0xffffff)); e.position.set(0.18, 0.05, 0.1 * s); g.add(e);
		const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 6), mat(0x101010)); p.position.set(0.205, 0.05, 0.12 * s); g.add(p);
	}
	return g;
}
/** Gerhana: a mountain of shadow with two eyes (giant form). Shrinks into a black kitten (buildCat recoloured). */
function beast() {
	const g = new THREE.Group();
	const m = new THREE.MeshStandardMaterial({ color: 0x07060b, roughness: 0.95, emissive: 0x1a0830, emissiveIntensity: 0.4 });
	const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), m); body.scale.set(1.2, 1, 1); g.add(body);
	for (const s of [-1, 1]) {
		const ear = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 4), m); ear.position.set(0.45 * s, 0.95, 0.1); g.add(ear);
		const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd23a })); eye.scale.set(1, 0.6, 0.4); eye.position.set(0.32 * s, 0.25, 0.92); g.add(eye);
	}
	const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a2aff })); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.15, 0.95); g.add(mouth);
	return g;
}
const propActor = (g: THREE.Object3D): Actor => {
	const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); body.add(g);
	const dummy = () => new THREE.Group();
	return { root, body, head: body, torso: g, legs: [dummy(), dummy()], arms: [dummy(), dummy()], hip: 0, shoulder: 0, headY: 0.3, setFace: () => {}, num: undefined as never, numHand: dummy() };
};

export function buildRole(id: string, bab: number, full = id): Role {
	const old = buildOld(id, bab); const p = glbFor(full, bab);
	return p ? upgrade(old, p, id) : old;
}
function buildOld(id: string, bab: number): Role {
	const r = (a: Actor, size: number, speaker?: string): Role => Object.assign(a, { id, size, speaker });
	const ageOf: Record<number, number> = { 1: 0.3, 2: 0.3, 3: 0.42, 4: 0.5, 5: 0.6, 6: 0.65, 7: 0.72, 13: 0.88, 14: 0.88 };
	switch (id) {
		case 'rex': { const { a } = rex(ageOf[bab] ?? 0.85, bab); return r(a, ageOf[bab] ?? 0.85, 'Rexlox'); }
		case 'baby': case 'babyg': { const b = buildBaby(); return r(Object.assign(b.a, { root: b.root }), 1); }
		case 'arka': { const { a } = rex(0.88, 13); return r(a, 0.95, 'Arka'); }
		case 'shade': { const a = kid('#0a0812', '#1a1030', { skin: 0x0a0812, hairColor: 0x05040a, pants: 0x0a0812, shoes: 0x0a0812 }); a.root.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) me.material = new THREE.MeshStandardMaterial({ color: 0x0a0812, roughness: 1, emissive: 0x24104a, emissiveIntensity: 0.35, transparent: true, opacity: 0.92 }); }); return r(a, 0.85); }
		case 'dimas': { const s = bab === 5 ? 0.6 : bab === 6 ? 0.65 : bab === 7 ? 0.72 : 0.85; const a = bab < 8 ? kid('#e8a23a', '#ffffff', { topTex: tee('#e8a23a', '#ffffff') }) : kid('#24418f', '#5fc96a'); return r(a, s, 'Dimas'); }
		case 'ayah': return r(buildAyah(), 1, 'Ayah');
		case 'ibu': return r(buildIbu(false), 0.97, 'Ibu');
		case 'dokter': return r(buildDoctor(0), 1, 'Dokter');
		case 'lira': return r(buildR6({ skin: 0xf3d3b5, top: 0xf6f2ea, topTex: (g, w, h) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb8e8'; g.fillRect(0, h * 0.7, w, h * 0.06); g.fillStyle = '#e8b830'; g.font = `bold ${h * 0.14}px sans-serif`; g.textAlign = 'center'; g.fillText('K', w / 2, h * 0.32); }, sleeve: 0.45, pants: 0xf6f2ea, skirt: { color: 0xf6f2ea, cover: 0.8 }, shoes: 0x8a5a3a, hair: 'pigtails', hairColor: 0x2a1810, bow: 0x7fb8e8, lashes: true, blush: true }), 0.62, 'Lira');
		case 'nelayan': return r(buildR6({ skin: 0xb07a4f, top: 0xd8c27a, sleeve: 0.3, pants: 0x3a4a6a, shoes: 0x2a2a2a, hair: 'cap', capColor: 0xc83a2a, hairColor: 0x1a1a1a }), 1, 'Nelayan');
		case 'petugas': return r(buildR6({ skin: 0xeec39c, top: 0xd8502a, topTex: tee('#d8502a', '#f2e24a'), sleeve: 1, pants: 0xd8502a, shoes: 0x1a1a1a, hair: 'cap', capColor: 0xc8a02a, hairColor: 0x1a1a1a }), 1, 'Petugas');
		case 'penumpang': return r(buildR6({ skin: 0xf3d3b5, top: 0xf2d24a, topTex: (g, w, h) => { g.fillStyle = '#f2d24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8503a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 61) % h, 28, 0, 7); g.fill(); } }, sleeve: 0.3, pants: 0xe8e0d0, shoes: 0x8a5a3a, hair: 'bald', hairColor: 0x1a1a1a, glasses: 0x1b1b22 }), 1, 'Penumpang');
		case 'satpam': return r(buildR6({ skin: 0xe0ac69, top: 0x2a3a5a, topTex: tee('#2a3a5a', '#d8c27a'), sleeve: 0.45, pants: 0x1a2236, shoes: 0x1a1a1a, hair: 'cap', capColor: 0x1a2236, hairColor: 0x1a1a1a, beard: true }), 1, 'Satpam');
		case 'penguji': return r(buildR6({ skin: 0xf3d3b5, top: 0x5a5a62, sleeve: 1, pants: 0x2a2a30, shoes: 0x1a1a1a, hair: 'guru', hairColor: 0x8a8a8a, glasses: 0x1b1b22 }), 1, 'Penguji');
		case 'kepsek': return r(buildR6({ skin: 0xeec39c, top: 0x4a2a5a, sleeve: 1, pants: 0x2a2030, shoes: 0x1a1410, hair: 'peci', hairColor: 0x181818, beard: true, glasses: 0x333333 }), 1);
		case 'raka': return r(buildR6({ skin: 0xeec39c, top: 0x8e1a26, topTex: jacket('#8e1a26', '#d9b45a'), sleeve: 1, pants: 0x24242c, shoes: 0x3a2618, hair: 'short', hairColor: 0x15121c, brow: '#15121c' }), 0.87, 'Raka');
		case 'student': return r(kid('#24418f', '#d4ad55', { faceStyle: 'classic', hair: 'short', skin: 0xf3d3b5 }), 0.85);
		case 'raksa': case 'bara': case 'tirta': case 'desir': case 'rimba': case 'batu': case 'sunyi': {
			const i = ['raksa', 'bara', 'tirta', 'desir', 'rimba', 'batu', 'sunyi'].indexOf(id);
			const a = buildGod(i); a.root.scale.setScalar(1);
			return r(a, 1.45, ['Raksa', '', '', '', '', 'Batu Agung', 'Sunyi'][i] || undefined);
		}
		case 'bambang': return r(propActor(fish()), 1, 'Bambang');
		case 'gerhana': return r(propActor(beast()), 1, 'Gerhana');
		case 'kitten': case 'kapten': {
			const c = buildCat().g as THREE.Object3D;
			if (id === 'kitten') c.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && (me.material as THREE.MeshStandardMaterial).color) { const m = (me.material as THREE.MeshStandardMaterial).clone(); const hsl = { h: 0, s: 0, l: 0 }; m.color.getHSL(hsl); if (hsl.l > 0.2 && hsl.l < 0.95) m.color.setHex(0x141218); me.material = m; } });
			return r(propActor(c), id === 'kitten' ? 0.5 : 0.8, id === 'kitten' ? 'Gerhana' : undefined);
		}
		case 'mesin': { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ map: textTex('GENETIK', '#06121c', '#5fe0ff', 512, 300, 70), toneMapped: false })); return r(propActor(s), 1, 'Mesin'); }
		default: throw new Error('role ' + id);
	}
}
