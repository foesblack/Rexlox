/**
 * LF002 film runtime: interprets the shot list (shots.ts) for one babak and renders global time t.
 * Shot times come from the voice timeline (film/out/lines.json): a shot starts on a line, a caption chunk
 * or an offset from them, and lasts until the next shot.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { staticFile } from 'remotion';
import { type Face, walkCycle } from '../three/r6';
import { buildVfx } from '../uji/vfx';
import { buildSets, type Set } from './sets';
import { buildRole, type Role } from './cast';
import { type Shot } from './shots';
import MOUTH from '../../film/out/mouth.json';

import { LN, shotTimes } from './timeline';
export { LN, babakSpan, shotTimes, tref } from './timeline';
const FPS = 30;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const EX: Record<string, Partial<Face>> = {
	neutral: { mouth: 'smile', open: 0.2 }, happy: { mouth: 'grin', open: 0.5, eyes: 'smile' }, grin: { mouth: 'grin', open: 0.8 }, laugh: { mouth: 'grin', open: 1, eyes: 'smile' },
	shock: { mouth: 'o', open: 0.9, brow: 0.8, pupil: 0.55 }, sad: { mouth: 'frown', open: 0.1, brow: 0.5, browTilt: 0.6 }, cry: { mouth: 'frown', open: 0.5, brow: 0.6, browTilt: 0.8, eyes: 'smile' },
	angry: { mouth: 'frown', open: 0.3, brow: -0.4, browTilt: -0.6 }, smug: { mouth: 'smile', open: 0.1, brow: -0.2, browTilt: -0.3 }, worry: { mouth: 'flat', open: 0.1, brow: 0.5, browTilt: 0.5, sweat: 0.6 },
	deadpan: { mouth: 'flat', open: 0, brow: -0.3, pupil: 0.8 }, sleep: { mouth: 'smile', open: 0, blink: 1 }, calm: { mouth: 'smile', open: 0.1, brow: 0 }, fear: { mouth: 'o', open: 0.6, brow: 0.9, browTilt: 0.7, sweat: 1, pupil: 0.5 },
	yell: { mouth: 'yell', open: 1, brow: -0.2 }, focus: { mouth: 'flat', open: 0, brow: -0.5, browTilt: -0.2 }, warm: { mouth: 'smile', open: 0.15, eyes: 'smile' },
};
const BASE: Face = { blink: 0, brow: 0, browTilt: 0, pupil: 0.95, lookX: 0, lookY: 0, mouth: 'smile', open: 0.2, eyes: 'open', sweat: 0 };
const mouthAt = (spk: string | undefined, t: number) => { if (!spk) return -1; const s = (MOUTH as Record<string, string>)[spk]; if (!s) return -1; const f = Math.floor(t * FPS); const c = s.charCodeAt(f) - 48; return c >= 0 && c <= 9 ? c / 9 : -1; };
const speaking = (spk: string | undefined, t: number) => !!spk && LN.some((l) => l.spk === spk && t >= l.start - 0.05 && t <= l.end + 0.05);

export async function createFilm(bab: number, canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1); renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(50, w / h, 0.05, 1500);
	const loadTex = (u: string) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(u, res, undefined, rej));
	const [hdr, tile, stone, cloth, wood, metal] = await Promise.all([new EXRLoader().loadAsync(staticFile('cc0/sky.exr')), ...['0025', '0003', '0018', '0012', '0009'].map((n) => loadTex(staticFile(`cc0/${n}.webp`)))]);
	hdr.mapping = THREE.EquirectangularReflectionMapping;
	const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromEquirectangular(hdr).texture;
	const fog = new THREE.Fog(0xffffff, 40, 160); scene.fog = fog;
	const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
	scene.add(sun, sun.target);
	const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6); scene.add(hemi);
	const fxL = new THREE.PointLight(0xffffff, 0, 16, 1.5); scene.add(fxL);
	// rim light: from behind the subject relative to the lens, separates characters from the background
	const rim = new THREE.DirectionalLight(0xdfe8ff, 1.1); scene.add(rim, rim.target);
	// contact shadow: soft dark blob under each actor (cheap, always grounded)
	const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
	const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
	const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);

	const times = shotTimes(bab);
	const setNames = [...new Set(times.map((x) => x.sh.set))];
	const sets = buildSets(scene, { tile, stone, cloth, wood, metal }, setNames);
	const roleIds = [...new Set(times.flatMap((x) => x.sh.c.map((c) => c[0])))];
	const roles: Record<string, Role> = {};
	const blobs: Record<string, THREE.Mesh> = {};
	for (const id of roleIds) { const base = id.replace(/#\d+$/, ''); const r = buildRole(base, bab); const bl = new THREE.Mesh(blobGeo, blobMat); bl.visible = false; bl.renderOrder = 1; scene.add(bl); blobs[id] = bl; r.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; }); r.root.visible = false; scene.add(r.root); roles[id] = r; }
	const fx = buildVfx(scene, camera);
	// shot VFX are registered once, in global time
	for (const { sh, t0, t1 } of times) for (const f of sh.fx ?? []) addFx(f, t0, t1, sh);

	const box = new THREE.Box3();
	/** head centre of a role (world), plus its head height, or a set spot / literal x,y,z */
	function headOf(r: Role) { r.root.updateMatrixWorld(true); box.setFromObject(r.head); const c = box.getCenter(V()); const h = Math.max(0.12, box.max.y - box.min.y); return { c, h }; }
	function pos(ref: string, _t: number, sh?: Shot): THREE.Vector3 {
		if (roles[ref]) return headOf(roles[ref]).c;
		const s = sh && sets[sh.set]?.spot[ref]; if (s) return s.clone();
		const n = ref.split(',').map(Number); if (n.length === 3 && n.every((x) => !isNaN(x))) return V(n[0], n[1], n[2]);
		throw new Error('ref ' + ref);
	}
	function col(name: string): { core: THREE.Color; edge: THREE.Color } {
		const C: Record<string, [number[], number[]]> = { fire: [[2, 1.4, 0.5], [1, 0.25, 0.02]], water: [[1.3, 1.6, 1.9], [0.2, 0.5, 0.9]], bolt: [[1.4, 1.7, 2.6], [0.15, 0.3, 1.4]], wind: [[1.5, 1.6, 1.7], [0.5, 0.6, 0.7]], leaf: [[0.9, 1.8, 0.5], [0.2, 0.6, 0.1]], earth: [[1.6, 1.2, 0.6], [0.5, 0.3, 0.1]], shadow: [[0.7, 0.5, 1.5], [0.12, 0.04, 0.35]], gold: [[2, 1.7, 0.8], [0.8, 0.5, 0.1]], time: [[1.8, 1.8, 2], [0.6, 0.6, 1]], rain: [[0.8, 0.9, 1.1], [0.4, 0.5, 0.6]] };
		const c = C[name] ?? C.gold; return { core: new THREE.Color(...c[0]), edge: new THREE.Color(...c[1]) };
	}
	/** fx tokens: kind:args[@a-b] where a,b are 0..1 of the shot */
	function addFx(tok: string, s0: number, s1: number, sh: Shot) {
		const [main, win] = tok.split('@'); const [kind, arg = ''] = main.split(':');
		let a = s0, b = s1; if (win) { const [x, y] = win.split('-').map(Number); a = s0 + (s1 - s0) * x; b = s0 + (s1 - s0) * (y ?? 1); }
		const P = (r: string) => (t: number) => pos(r, t, sh);
		const [r1, r2] = arg.split('>');
		switch (kind) {
			case 'bolt': fx.addBolt({ t0: a, t1: b, from: P(r1), to: P(r2), width: 0.12, seed: Math.floor(a * 10), arc: true }); break;
			case 'bigbolt': fx.addBolt({ t0: a, t1: b, from: P(r1), to: P(r2), width: 0.35, seed: Math.floor(a * 10), arc: true }); fx.addBolt({ t0: a, t1: b, from: P(r1), to: P(r2), width: 0.12, seed: Math.floor(a * 10) + 7, arc: true }); break;
			case 'impact': fx.addImpact(pos(r1, a, sh), a, 2.5, col(r2 || 'gold').core.multiplyScalar(0.7), true); break;
			case 'burst': fx.addEmitter({ t0: a, t1: a + 0.25, pos: P(r1), dir: () => V(0, 1, 0), speed: 4, spread: 1.6, life: 0.7, rate: 900, size: 0.35, grow: 1.6, ...col(r2) }); break;
			case 'rain': fx.addEmitter({ t0: a, t1: b, pos: (t) => camera.position.clone().add(V((hash(t * 91) - 0.5) * 16, 9, (hash(t * 37) - 0.5) * 16)), dir: () => V(0, -1, 0), speed: 22, spread: 0.02, life: 0.6, rate: 1400, size: 0.03, grow: 0.2, gravity: 0, streak: true, ...col('rain') }); break;
			case 'aura': fx.addEmitter({ t0: a, t1: b, pos: (t) => pos(r1, t, sh).add(V(0, -0.8, 0)), dir: () => V(0, 1, 0), speed: 0.6, spread: 1.2, life: 0.8, rate: 60, size: 0.25, grow: 1, ...col(r2) }); break;
			default: fx.addEmitter({ t0: a, t1: b, pos: P(r1), dir: () => (kind === 'jet' ? V(0, 1, 0) : V(0, 0.4, 0)), speed: kind === 'jet' ? 7 : 2.5, spread: kind === 'jet' ? 0.2 : 1.4, life: 0.9, rate: kind === 'jet' ? 600 : 220, size: kind === 'sparkle' ? 0.12 : 0.5, grow: 1.8, ...col(r2 || kind) });
		}
	}

	// ---------------- action presets (k: 0..1 of the shot, t global, d shot length) ----------------
	const yawTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
	function act(r: Role, a: string, k: number, t: number, d: number, seed: number, talk: boolean) {
		const A = r.arms, L = r.legs, H = r.head, Bd = r.body; const lt = k * d; const s = Math.sin(t * 2.1 + seed);
		Bd.position.set(0, 0, 0); Bd.rotation.set(0, 0, 0); H.rotation.set(0, 0, 0); A.forEach((x) => x.rotation.set(0, 0, 0)); L.forEach((x) => x.rotation.set(0, 0, 0));
		const still = a === 'still';
		if (!still) { Bd.position.y += s * 0.01; H.rotation.x += s * 0.015; A[0].rotation.z = -0.04 - s * 0.012; A[1].rotation.z = 0.04 + s * 0.012; }
		const In = (dur = 0.35) => ss(lt / dur);
		switch (a) {
			case 'walk': case 'run': walkCycle(r, lt, 1, a === 'run' ? 2.4 : 1.45, a === 'run' ? 0.95 : 0.55); break;
			case 'point': A[1].rotation.x = -1.5 * In(); A[1].rotation.z = 0.15; break;
			case 'wave': A[1].rotation.x = -2.6 * In(); A[1].rotation.z = 0.3 + Math.sin(lt * 9) * 0.35; break;
			case 'armsUp': case 'hold': A[0].rotation.x = A[1].rotation.x = -2.8 * In(0.5); A[0].rotation.z = -0.25; A[1].rotation.z = 0.25; if (a === 'hold') Bd.position.y -= 0.02 * Math.sin(t * 8); break;
			case 'push': A[0].rotation.x = A[1].rotation.x = -1.5 * In(0.25); A[0].rotation.z = 0.1; A[1].rotation.z = -0.1; L[0].rotation.x = -0.3 * In(); L[1].rotation.x = 0.2 * In(); break;
			case 'kneel': { const q = In(0.6); L.forEach((l) => (l.rotation.x = 1.45 * q)); Bd.position.y = -(r.hip - 0.26) * q; Bd.rotation.x = 0.12 * q; H.rotation.x = 0.35 * q; A[0].rotation.x = -0.5 * q; A[1].rotation.x = -0.25 * q; break; }
			case 'sit': L.forEach((l) => (l.rotation.x = -1.5)); break;
			case 'lie': Bd.rotation.x = -Math.PI / 2; Bd.position.y = 0.25; break;
			case 'fly': Bd.rotation.x = 1.25; A[1].rotation.x = -2.9; A[0].rotation.x = 0.2; L[0].rotation.x = 0.15; L[1].rotation.x = 0.35 + Math.sin(t * 6) * 0.08; break;
			case 'float': Bd.position.y += 0.15 * Math.sin(t * 2); L[0].rotation.x = 0.15; L[1].rotation.x = 0.3; A[0].rotation.z = -0.35; A[1].rotation.z = 0.35; break;
			case 'jump': Bd.position.y = Math.max(0, Math.sin(cl(lt / 0.6) * Math.PI)) * 0.8; A[0].rotation.x = A[1].rotation.x = -2.4 * Math.sin(cl(lt / 0.6) * Math.PI); break;
			case 'shock': { const q = In(0.18); Bd.rotation.x = -0.15 * q; A[0].rotation.x = A[1].rotation.x = -1.2 * q; A[0].rotation.z = -0.6 * q; A[1].rotation.z = 0.6 * q; Bd.position.y += 0.08 * Math.sin(cl(lt / 0.3) * Math.PI); break; }
			case 'laugh': Bd.rotation.x = -0.12 + Math.sin(t * 14) * 0.04; A[0].rotation.x = A[1].rotation.x = -0.5; A[0].rotation.z = 0.5; A[1].rotation.z = -0.5; break;
			case 'cry': A[0].rotation.x = A[1].rotation.x = -2.5; A[0].rotation.z = 0.55; A[1].rotation.z = -0.55; H.rotation.x = 0.3; Bd.position.y += Math.sin(t * 11) * 0.01; break;
			case 'hug': A[0].rotation.x = A[1].rotation.x = -1.4 * In(0.4); A[0].rotation.z = 0.7 * In(0.4); A[1].rotation.z = -0.7 * In(0.4); break;
			case 'crouch': { const q = In(0.4); L[0].rotation.x = -1.2 * q; L[1].rotation.x = 0.9 * q; Bd.position.y = -0.3 * q; Bd.rotation.x = 0.7 * q; A[0].rotation.x = A[1].rotation.x = -1.2 * q; break; }
			case 'throw': { const c = cl(lt / 0.5); A[1].rotation.x = c < 0.6 ? 1.0 * ss(c / 0.6) : 1.0 - 3.2 * ss((c - 0.6) / 0.4); L[0].rotation.x = -0.4 * ss(c); Bd.rotation.y = c < 0.6 ? -0.3 * ss(c / 0.6) : -0.3 + 0.7 * ss((c - 0.6) / 0.4); break; }
			case 'dodge': { const c = ss(lt / 0.3); Bd.rotation.z = 0.35 * Math.sin(c * Math.PI); Bd.position.y = -0.2 * Math.sin(c * Math.PI); L[0].rotation.z = -0.3 * c; A[0].rotation.z = -0.8 * Math.sin(c * Math.PI); A[1].rotation.z = 0.8 * Math.sin(c * Math.PI); break; }
			case 'sneeze': { const c = cl(lt / 0.8); const back = c < 0.6 ? ss(c / 0.6) : 1 - ss((c - 0.6) / 0.15); Bd.rotation.x = -0.25 * back + (c > 0.6 ? 0.35 * Math.sin(cl((c - 0.6) / 0.4) * Math.PI) : 0); H.rotation.x = -0.3 * back; break; }
			case 'shrug': A[0].rotation.z = -0.5 * In(); A[1].rotation.z = 0.5 * In(); A[0].rotation.x = A[1].rotation.x = -0.6 * In(); break;
			case 'nod': H.rotation.x = 0.25 * Math.max(0, Math.sin(lt * 7)) * (lt < 1 ? 1 : 0); break;
			case 'lookback': H.rotation.y = 1.4 * In(0.5); Bd.rotation.y = 0.5 * In(0.5); break;
			case 'fall': Bd.rotation.x = lt * 6; Bd.rotation.z = lt * 3; A[0].rotation.x = Math.sin(lt * 9) * 2; A[1].rotation.x = -Math.sin(lt * 9) * 2; L[0].rotation.x = Math.sin(lt * 7); break;
			case 'stumble': { const c = cl(lt / 1.2); L[0].rotation.x = Math.sin(c * 12) * 0.4; L[1].rotation.x = -Math.sin(c * 12) * 0.4; Bd.rotation.x = -0.15; A[0].rotation.x = A[1].rotation.x = -0.6; break; }
			case 'cheer': A[0].rotation.x = A[1].rotation.x = -2.7; A[0].rotation.z = -0.3; A[1].rotation.z = 0.3; Bd.position.y += Math.abs(Math.sin(t * 6 + seed)) * 0.12; break;
			case 'phone': A[1].rotation.x = -1.3; A[1].rotation.z = -0.35; H.rotation.x = 0.25; break;
			case 'eat': A[1].rotation.x = -1.6 + Math.sin(t * 5) * 0.2; A[1].rotation.z = -0.4; break;
			case 'iron': A[1].rotation.x = -0.9; A[1].rotation.z = -0.1 + Math.sin(t * 4) * 0.25; H.rotation.x = 0.35; break;
			case 'swing': L.forEach((l) => (l.rotation.x = -1.4)); A[0].rotation.x = A[1].rotation.x = -2.9; break;
			case 'cast': A[1].rotation.x = -1.6 * In(0.3); A[0].rotation.x = -1.6 * In(0.3); A[1].rotation.z = -0.25; A[0].rotation.z = 0.25; break;
			case 'touch': A[1].rotation.x = -0.9 * In(); H.rotation.x = 0.4; break;
			case 'still': break;
		}
		if (talk && (a === 'idle' || a === 'talk')) { A[1].rotation.x += -0.35 - 0.25 * Math.sin(t * 3.1 + seed); A[1].rotation.z += 0.1; }
	}

	// ---------------- camera presets ----------------
	function cam(sh: Shot, k: number, t: number) {
		const set0 = sets[sh.set];
		const [kind, rest = ''] = sh.cam.split(':');
		const [tA0, tB] = rest.split('>'); const [tA, mod] = tA0.split('/'); let mul = 1; let tgt = tA;
		if (tA?.includes('*')) { const [n, m] = tA.split('*'); tgt = n; mul = parseFloat(m); }
		const side = mod === 'L' ? -0.7 : mod === 'R' ? 0.7 : mod === 'B' ? Math.PI : 0.3;
		const P = pos(tgt, t, sh);
		const r = roles[tgt]; const yaw = r ? r.root.rotation.y : 0; const h = r ? headOf(r).h : 0.6;
		const push = 1 - 0.07 * ss(k); const drift = (k - 0.5) * 0.25;
		/** distance that shows `cover` head-heights across the frame width at this fov */
		const D = (cover: number, f: number) => (cover * h) / (2 * Math.tan(((f * Math.PI) / 180) / 2) * Math.min(1, camera.aspect));
		const off = (dist: number, up: number, ang = side) => P.clone().add(V(Math.sin(yaw + ang + drift * 0.3) * dist * mul * push, up, Math.cos(yaw + ang + drift * 0.3) * dist * mul * push));
		let p: THREE.Vector3, l = P.clone(), fov = 50;
		switch (kind) {
			case 'ecu': fov = 30; p = off(D(1.9, fov), 0); break;
			case 'close': fov = 36; p = off(D(3.4, fov), 0.1 * h); l.y -= 0.35 * h; break;
			case 'med': fov = 42; p = off(D(5.6, fov), 0); l.y -= 1.1 * h; break;
			case 'full': fov = 46; p = off(D(9, fov), 0.3 * h); l.y -= 2.0 * h; break;
			case 'wide': fov = 50; p = off(D(15, fov), 2.5 * h); l.y -= 2.0 * h; break;
			case 'vista': p = off(40 * mul, 14); fov = 55; break;
			case 'low': fov = 48; p = off(D(6.5, fov), -1.6 * h); l.y -= 0.6 * h; break;
			case 'high': fov = 46; p = off(D(7, fov), 4 * h); l.y -= 1.4 * h; break;
			case 'top': p = P.clone().add(V(0.01, 9 * mul, 0.6)); l.y -= 1; fov = 55; break;
			case 'orbit': { fov = 48; const an = side + k * 1.2; p = off(D(12, fov), 2 * h, an); l.y -= 1.4 * h; break; }
			case 'track': fov = 46; p = off(D(9, fov), 1.0 * h, side + 1.2); l.y -= 1.2 * h; break;
			case 'ots': { const B2 = pos(tB, t, sh); const dir = B2.clone().sub(P).setY(0).normalize(); const rt = V(dir.z, 0, -dir.x); p = P.clone().sub(dir.clone().multiplyScalar(2.2 * h * mul)).add(rt.multiplyScalar(0.9 * h)).add(V(0, 0.3 * h, 0)); l = B2.clone(); l.y -= 0.3 * h; fov = 40; break; }
			case 'pov': { const B2 = pos(tB, t, sh); p = P.clone(); l = B2; fov = 55; break; }
			case 'xyz': { const [a2, b2] = rest.split('>').map((q) => q.split(',').map(Number)); l = V(b2[0], b2[1], b2[2]); p = V(a2[0], a2[1], a2[2]).lerp(l, 0.06 * ss(k)); fov = b2[3] || 50; break; }
			default: p = off(6, 1.5);
		}
		// clear line of sight: no wall between lens and subject, no other actor in front of the face; try other angles if needed
		if (r && kind !== 'xyz' && kind !== 'vista' && kind !== 'top' && kind !== 'ots' && kind !== 'pov') {
			const want = p.clone(); const others = sh.c.map((c) => roles[c[0]]).filter((o) => o && o !== r && o.root.visible);
			const obox = others.map((o) => new THREE.Box3().setFromObject(o.root).expandByScalar(-0.04));
			const test = (cand: THREE.Vector3) => {
				const dir = cand.clone().sub(l); const dist = dir.length(); dir.normalize(); ray.set(l, dir); ray.far = dist;
				const hit = blockers.length ? ray.intersectObjects(blockers, false)[0] : undefined;
				let d = hit ? hit.distance - 0.25 : dist; const v = V();
				for (const bx of obox) if (ray.ray.intersectBox(bx, v) && v.distanceTo(l) < d && !bx.containsPoint(l)) return -1;
				return d / dist;
			};
			let best = want, bestQ = -2;
			for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7]) {
				const c = want.clone().sub(P); c.applyAxisAngle(V(0, 1, 0), da); c.add(P);
				const q = test(c); if (q >= 0.999) { best = c; bestQ = 1; break; }
				if (q > bestQ) { bestQ = q; best = l.clone().add(c.clone().sub(l).multiplyScalar(Math.max(0.3, q))); }
			}
			p = best;
		} else if (kind !== 'xyz' && kind !== 'vista' && blockers.length) {
			const dir = p.clone().sub(l); const dist = dir.length(); ray.set(l, dir.normalize()); ray.far = dist;
			const hit = ray.intersectObjects(blockers, false)[0];
			if (hit) p = l.clone().add(dir.multiplyScalar(Math.max(0.6, hit.distance - 0.25)));
		}
		const sh2 = (sh.shake ?? 0) * (1 - k * 0.5); const hd = 0.012 + sh2;
		p.add(V(Math.sin(t * 1.3 + 1) * hd + Math.sin(t * 31) * sh2 * 0.6, Math.sin(t * 1.7) * hd + Math.sin(t * 27) * sh2 * 0.6, 0));
		if (set0.bounds && kind !== 'xyz') p.clamp(set0.bounds.min, set0.bounds.max);
		camera.position.copy(p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(l);
		if (r && kind !== 'xyz' && kind !== 'pov') for (let i = 0; i < 3; i++) { camera.updateMatrixWorld(); const q = P.clone().project(camera); if (Math.abs(q.x) < 0.88 && q.y < 0.86 && q.y > -0.9 && q.z < 1) break; camera.position.lerp(l, -0.22); if (set0.bounds) camera.position.clamp(set0.bounds.min, set0.bounds.max); camera.lookAt(l); }
		// rim light sits behind the subject, opposite the lens
		const back = l.clone().sub(camera.position).setY(0).normalize(); rim.position.copy(l).add(back.multiplyScalar(8)).add(V(0, 5, 0)); rim.target.position.copy(l);
	}

	const ray = new THREE.Raycaster(); let blockers: THREE.Object3D[] = [];
	const big = (g: THREE.Object3D) => { const out: THREE.Object3D[] = []; g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || o.userData.noCam) return; m.geometry.computeBoundingSphere(); const sc = o.getWorldScale(V()); if (m.geometry.boundingSphere!.radius * Math.max(sc.x, sc.y, sc.z) > 1.5 || (m.material as THREE.Material).transparent) out.push(o); }); return out; };
	let active: Set | null = null;
	const render = (t: number) => {
		const cur = times.find((x) => t >= x.t0 && t < x.t1) ?? times[times.length - 1];
		const { sh, t0, t1 } = cur; const d = t1 - t0; const k = cl((t - t0) / d);
		const set = sets[sh.set];
		if (active !== set) { if (active) active.g.visible = false; set.g.visible = true; active = set; set.g.updateMatrixWorld(true); blockers = big(set.g); const L = set.look;
			scene.background = new THREE.Color(L.bg); fog.color.setHex(L.fog[0]); fog.near = L.fog[1]; fog.far = L.fog[2];
			sun.color.setHex(L.sunCol); sun.intensity = L.sun[3]; hemi.color.setHex(L.hemi[0]); hemi.groundColor.setHex(L.hemi[1]); hemi.intensity = L.hemi[2];
			scene.environmentIntensity = L.env; }
		renderer.toneMappingExposure = set.look.exp * (1 - 0.45 * (sh.dark ?? 0));
		const p = typeof sh.p === 'function' ? sh.p(k, t - t0) : sh.p ?? {};
		set.update?.(t, p);
		for (const r of Object.values(roles)) r.root.visible = false;
		for (const b of Object.values(blobs)) b.visible = false;
		sh.c.forEach((c, i) => {
			const [id, x, z, face, a = 'idle', ex = 'neutral', o = {}] = c; const r = roles[id]; r.root.visible = true;
			const to = o.to; const mk = to ? ss(cl((k - (o.k0 ?? 0)) / ((o.k1 ?? 1) - (o.k0 ?? 0)))) : 0;
			const px = to ? x + (to[0] - x) * mk : x, pz = to ? z + (to[1] - z) * mk : z; const g0 = set.ground?.(x + (to ? (to[0] - x) * mk : 0), z + (to ? (to[1] - z) * mk : 0)) ?? 0; const y0 = o.y ?? g0; const y = y0 + (o.y2 !== undefined ? (o.y2 - y0) * ss(k) : 0);
			r.root.position.set(px, y, pz); r.root.scale.setScalar(o.s ?? r.size);
			let yaw = 0; if (typeof face === 'number') yaw = (face * Math.PI) / 180; else if (face === 'cam') yaw = Math.atan2(camera.position.x - px, camera.position.z - pz); else if (to && face === 'go') yaw = Math.atan2(to[0] - x, to[1] - z); else if (roles[face]) yaw = yawTo(r.root.position, roles[face].root.position); else { const sp = set.spot[face]; if (sp) yaw = yawTo(r.root.position, sp); }
			if (r.id === 'bambang') yaw = Math.atan2(-(camera.position.z - pz), camera.position.x - px) + 0.55;
			r.root.rotation.set(0, yaw, o.roll ?? 0);
			{ const bl = blobs[id]; const hgt = y - g0; if (hgt < 1.2 && a !== 'lie' && a !== 'fly' && !id.startsWith('gerhana')) { const sz = (o.s ?? r.size) * (r.prop ? 0.6 : 1.1); bl.visible = true; bl.position.set(px, g0 + 0.015, pz); bl.scale.setScalar(sz * (1 + hgt * 0.4)); (bl.material as THREE.MeshBasicMaterial).opacity = 1 - hgt / 1.2; } }
			const talk = speaking(r.speaker, t);
			const aa = to && a === 'idle' ? 'walk' : a;
			act(r, aa, k, t, d, i * 1.7 + x, talk);
			const f: Face = { ...BASE, ...(EX[ex] ?? {}) };
			const m = talk ? mouthAt(r.speaker, t) : -1;
			if (m >= 0) { f.mouth = ex === 'yell' || ex === 'angry' ? 'yell' : 'o'; f.open = 0.12 + m * 0.88; }
			const blinkT = (t + i * 0.77 + x) % 3.4; if (blinkT < 0.12 && ex !== 'sleep') f.blink = 1;
			r.setFace(f);
		});
		cam(sh, k, t);
		// shadow box follows the camera target area
		const tg = camera.position.clone().add(camera.getWorldDirection(V()).multiplyScalar(8));
		sun.target.position.copy(tg); sun.position.copy(tg).add(V(active!.look.sun[0], active!.look.sun[1], active!.look.sun[2]));
		const sc = sun.shadow.camera; sc.left = sc.bottom = -18; sc.right = sc.top = 18; sc.near = 0.5; sc.far = 120; sc.updateProjectionMatrix();
		fx.update(t);
		fxL.intensity = 0;
		for (const f of sh.light ?? []) { const [ref, c, i] = f; fxL.position.copy(pos(ref, t, sh)); fxL.position.add(camera.position.clone().sub(fxL.position).normalize().multiplyScalar(1.2)); fxL.color.setHex(c); fxL.intensity = i * (0.85 + 0.15 * Math.sin(t * 23)); }
		renderer.render(scene, camera);
	};
	const dispose = () => { pmrem.dispose(); renderer.dispose(); };
	return { render, dispose };
}
