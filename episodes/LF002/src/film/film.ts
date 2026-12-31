/**
 * LF002 film runtime: interprets the shot list (shots.ts) for one babak and renders global time t.
 * Shot times come from the voice timeline (film/out/lines.json): a shot starts on a line, a caption chunk
 * or an offset from them, and lasts until the next shot.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { staticFile } from 'remotion';
import { type Face, walkCycle } from '../three/r6';
import { updTorches, buildSets, SET_GLB, type Set } from './sets';
import { sky as v2sky, dynamics as v2dyn } from '../world/V2/effects.mjs';
import { wardrobe as v2wardrobe } from '../world/V2/wardrobe.mjs';
import { buildRole, glbFor, type Role } from './cast';
import { glbClip, K, preloadInto, type GlbActor } from './glb';
import { animate } from './anim';
import { RIM, stylize } from './style';
import { fx as wpFx } from '../world/09_VFX/vfx.mjs';
import { weather } from '../world/07_Nature/weather.mjs';
import { shots as WPACK_SHOTS, ramp as WPACK_RAMP } from '../world/11_Camera/camera.mjs';
import { type Shot } from './shots';
import MOUTH from '../../film/out/mouth.json';

import { LN, shotTimes } from './timeline';
import { buildVfx2 } from './vfx2';
import { buildTitle3D } from './title3d';
import { buildPost2, type PostOpts } from './post2';
export { LN, babakSpan, shotTimes, tref } from './timeline';
const FPS = 30;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };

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

export async function createFilm(bab: number, canvas: HTMLCanvasElement, w: number, h: number, opts: { qc?: boolean } = {}) {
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
	const fog = new THREE.Fog(0xffffff, 40, 160); scene.fog = fog; const NAVY = new THREE.Color(0x050a1c); const bgC = new THREE.Color();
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
	await preloadInto(setNames.flatMap((n) => SET_GLB[n] ?? []));
	const sets = buildSets(scene, { tile, stone, cloth, wood, metal }, setNames);
	const roleIds = [...new Set(times.flatMap((x) => x.sh.c.map((c) => c[0])))];
	await preloadInto(roleIds.map((id) => glbFor(id, bab)).filter((x): x is string => !!x));
	const roles: Record<string, Role> = {};
	const blobs: Record<string, THREE.Mesh> = {};
	for (const id of roleIds) { const base = id.replace(/#\d+$/, ''); const r = buildRole(base, bab, id); const bl = new THREE.Mesh(blobGeo, blobMat); bl.visible = false; bl.renderOrder = 1; scene.add(bl); blobs[id] = bl; r.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; }); r.root.visible = false; scene.add(r.root); roles[id] = r; { const gn = glbFor(id, bab) ?? ''; if (r.glb && /^(Rexlox_Akademi|Raka|Rexlox_Divine)\.glb$/.test(gn) && base !== 'arka') v2wardrobe({ bones: r.glb.bones }, gn.replace('.glb', '')); } stylize(r.root, { outline: !!r.glb }); }
	const fx2 = buildVfx2(scene, camera);
	// Cinematic World Pack V2 (V2/effects.mjs): procedural night / eclipse sky dome and the line-based dynamics
	// (bolt, stream fire/water/wind, ballistic debris, glows). One instance, cleared and redrawn every frame from
	// shot-local time, so any frame is reproducible on its own.
	const fx3 = v2dyn(scene); fx3.group.renderOrder = 6;
	const skyG = [new THREE.Group(), new THREE.Group()]; const skyU = [v2sky(skyG[0], false), v2sky(skyG[1], true)];
	for (const g of skyG) { g.scale.setScalar(K); g.visible = false; g.traverse((o) => { o.userData.noCam = true; o.raycast = () => {}; }); scene.add(g); }
	const v2fx: { t0: number; t1: number; run: (u: number, t: number) => void }[] = [];
	/** world position of a GLB role's hand (the V2 contract: bolts start at the casting hand's bone) */
	const handOf = (ref: string, side = 'L_Hand') => { const r = roles[ref]; const b = r?.glb?.bones?.[side]; if (!b) return null; r.root.updateMatrixWorld(true); return b.getWorldPosition(V()); };
	const W = K; // V2 widths are metres
	const post = buildPost2(renderer, scene, camera, w, h);
	scene.add(camera); const title = buildTitle3D(camera);
	const box = new THREE.Box3();
	const glints: { t0: number; t1: number; r: string }[] = [];
	const GC = [0x6fb0ff, 0xff6a2a, 0x3fd8ff, 0x9affc8, 0x5fd04a, 0xd8aa6a, 0xb48aff];
	const glintM = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ toneMapped: false, depthTest: false, transparent: true }), 14); glintM.renderOrder = 30; glintM.frustumCulled = false; scene.add(glintM);
	GC.forEach((c, i) => { glintM.setColorAt(i, new THREE.Color(c).multiplyScalar(2.2)); glintM.setColorAt(i + 7, new THREE.Color(c).multiplyScalar(2.2)); });
	/** eye glints: on the cornea of a lying (face-up) subject, an arc of seven coloured symbols per eye */
	function updGlints(t: number) {
		const g = glints.find((x) => t >= x.t0 && t < x.t1); glintM.visible = !!g && !!roles[g.r]; if (!glintM.visible) return;
		const hb = headOf(roles[g!.r]); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
		const lt = t - g!.t0; const on = Math.min(1, lt / 0.6);
		for (let e = 0; e < 2; e++) for (let i = 0; i < 7; i++) {
			const an = Math.PI * (0.15 + 0.7 * (i / 6)) + lt * 0.15; const R = hb.h * 0.045;
			const p = hb.c.clone().add(V((e ? 1 : -1) * hb.h * 0.205 + Math.cos(an) * R, hb.h * 0.47, 0.1 * hb.h - Math.sin(an) * R));
			m4.compose(p, q, V(1, 1, 1).multiplyScalar(hb.h * 0.0075 * on * (0.85 + 0.15 * Math.sin(t * 4 + i)))); glintM.setMatrixAt(e * 7 + i, m4);
		}
		glintM.instanceMatrix.needsUpdate = true;
	}
	// World pack 09 effects (vfx.mjs) and weather (weather.mjs): instances created per token, updated in local time
	const EC: Record<string, [number, number, number]> = { fire: [1, 0.45, 0.1], water: [0.3, 0.8, 1], bolt: [0.34, 0.62, 1], wind: [0.55, 1, 0.8], leaf: [0.5, 0.95, 0.3], earth: [0.75, 0.55, 0.3], shadow: [0.65, 0.45, 1], gold: [1, 0.8, 0.35], time: [0.85, 0.85, 1], rain: [0.6, 0.7, 0.9] };
	const wpfx: { name: string; t0: number; t1: number; pos: (t: number) => THREE.Vector3; tint?: number; s: number; o?: { root: THREE.Group; update: (t: number) => void } }[] = [];
	const rains: { t0: number; t1: number }[] = []; let rainFx: { root: THREE.Group; update: (t: number) => void } | null = null;
	const auraSize = (r: string) => { const ro = roles[r]; return ro ? Math.max(0.5, ((ro.headY || 2.2) * ro.root.scale.y) / 2.2) : 1; };
	// shot VFX are registered once, in global time
	for (const { sh, t0, t1 } of times) for (const f of sh.fx ?? []) addFx(f, t0, t1, sh);
	for (const w of wpfx) { try { w.o = wpFx(w.name, w.tint); w.o.root.visible = false; w.o.root.scale.setScalar(K * w.s); scene.add(w.o.root); } catch (e) { console.warn('vfx.mjs fallback', w.name, e); } }
	if (rains.length) { rainFx = weather('rain', 900); rainFx.root.visible = false; rainFx.root.scale.setScalar(K); scene.add(rainFx.root); }
	function updWorldFx(t: number) {
		fx3.clear(); for (const f of v2fx) if (t >= f.t0 && t < f.t1) f.run((t - f.t0) / Math.max(1e-3, f.t1 - f.t0), t);
		for (const w of wpfx) { if (!w.o) continue; const on = t >= w.t0 && t < w.t1; w.o.root.visible = on; if (!on) continue; w.o.root.position.copy(w.pos(t)); const u = (t - w.t0) / (w.t1 - w.t0); w.o.update(['spikes', 'freeze', 'impact', 'shock', 'cracks'].includes(w.name) ? u : t - w.t0); }
		if (rainFx) { const on = rains.some((r) => t >= r.t0 && t < r.t1); rainFx.root.visible = on; if (on) { rainFx.root.position.set(camera.position.x, camera.position.y - 6, camera.position.z); rainFx.update(t); } }
	}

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
			case 'bolt': { const src = (t: number) => handOf(r1, roles[r1]?.glb?.bones?.L_Hand && /raka/.test(r1) ? 'L_Hand' : 'R_Hand') ?? pos(r1, t, sh);
				v2fx.push({ t0: a, t1: b, run: (u, t) => { const A = src(t), B2 = pos(r2, t, sh); const grow = Math.min(1, u / 0.12); const E = A.clone().lerp(B2, grow); fx3.bolt(A.toArray(), E.toArray(), t, 0x3455ff, 0.059 * W); fx3.glow(A, 0x489fff, 0.92 * W, 0.7); if (grow >= 1) fx3.glow(B2, 0x8fc8ff, 0.6 * W, 0.55 * (1 - u)); } }); } fx2.addBurst({ t: a + (b - a) * 0.12, p: pos(r2, a, sh), color: 0x8fc8ff, n: 60, speed: 5, power: 0.6, ring: false }); break;
			case 'bigbolt': v2fx.push({ t0: a, t1: b, run: (u, t) => { const A = pos(r1, t, sh), B2 = pos(r2, t, sh); const grow = Math.min(1, u / 0.08); const E = A.clone().lerp(B2, grow); const dc = Math.max(0.35, Math.min(1, camera.position.distanceTo(E) / 8)); fx3.bolt(A.toArray(), E.toArray(), t, 0x3455ff, 0.13 * W * dc); fx3.bolt(A.toArray(), E.toArray(), t + 1.7, 0x9fb8ff, 0.055 * W * dc); fx3.glow(E, 0xb0d0ff, 2.0 * W * dc, 0.7); } }); fx2.addBurst({ t: a + (b - a) * 0.08, p: pos(r2, a, sh), color: 0x9ab8ff, n: 160, speed: 9, power: 1.4 }); break;
			case 'clash': { const [ra, rb] = [r1, (r2 || '').split('*')[0]]; const sc = parseFloat((r2 || '').split('*')[1] ?? '1') || 1; // V2 Eclipse energy meeting: two bolts into one hit point
				v2fx.push({ t0: a, t1: b, run: (u, t) => { const A = handOf(ra, 'R_Hand') ?? pos(ra, t, sh), B2 = pos(rb, t, sh); const hit = A.clone().lerp(B2, 0.42); const g2 = Math.min(1, u / 0.15);
					fx3.bolt(A.toArray(), A.clone().lerp(hit, g2).toArray(), t, 0x198eff, 0.083 * W * sc); fx3.bolt(B2.toArray(), B2.clone().lerp(hit, g2).toArray(), t + 0.6, 0xff2484, 0.08 * W * sc);
					if (g2 >= 1) { fx3.glow(hit, 0xf180ff, 1.63 * W * sc, 0.69); fx3.breakApart(hit.toArray(), u - 0.1, 49, 0.62 * W * sc); } fx3.glow(A, 0x489fff, 0.5 * W * sc, 0.6);
					for (let j = 0; j < 3; j++) fx3.stream(hit.clone().add(V((j - 1) * 2 * sc, j * sc, 0)).toArray(), A.toArray(), t + j, 'wind', 0.33 * W * sc); } }); break; }
			case 'impact': { const o = pos(r1, a, sh).setY(0.05); v2fx.push({ t0: a, t1: a + 1.6, run: (u) => fx3.breakApart(o.toArray(), u * 1.6, 53, 0.55 * W) }); }
				fx2.addBurst({ t: a, p: pos(r1, a, sh), color: col(r2 || 'gold').edge.getHex(), n: 120, speed: 7, power: 1 }); fx2.addVolume({ t0: a, t1: a + 1.2, pos: () => pos(r1, a, sh).setY(0.8), size: 4, kind: 'dust' }); break;
			case 'smoke': case 'fire': case 'boom': case 'dust': case 'storm': case 'mist': { const sz = parseFloat(r2 || '') || (kind === 'storm' ? 60 : kind === 'boom' ? 9 : 4); const big = kind === 'storm'; fx2.addVolume({ t0: a, t1: b, pos: (t) => { const p0 = pos(r1, t, sh); return big ? p0.add(V(0, 0, 0)) : p0.add(V(0, sz * 0.35, 0)); }, size: big ? [sz, 10, sz] : sz, kind: kind === 'boom' ? 'explosion' : kind as 'smoke', steps: big ? 40 : 56 }); if (kind === 'boom') fx2.addBurst({ t: a, p: pos(r1, a, sh), color: 0xffa040, n: 200, speed: 12, power: 1.8 }); break; }
			case 'glint7': glints.push({ t0: a, t1: b, r: r1 }); break; // seven god-symbol reflections in the eyes
			case 'crack': fx2.addCrack({ t0: a, t1: b, p: pos(r1, a, sh), n: camera.position.clone().sub(pos(r1, a, sh)), size: parseFloat(r2 || '') || 2.4, color: 0xa88aff }); break;
			case 'burst': { const el = r2 || 'gold'; fx2.addBurst({ t: a, p: pos(r1, a, sh), color: new THREE.Color(...(EC[el] ?? EC.gold)).getHex(), n: 90, speed: 4.5, power: 0.6, ring: false, debris: el === 'earth' }); if (el === 'water') fx2.addElem({ kind: 'water', el, t0: a, t1: a + 0.8, pos: P(r1), size: 0.8 }); break; }
			case 'rain': rains.push({ t0: a, t1: b }); break;
			case 'aura': { const el = r2 || 'gold'; fx2.addElem({ kind: el === 'shadow' ? 'shadow' : 'aura', el, t0: a, t1: b, pos: P(r1), size: auraSize(r1) }); break; }
			case 'sparkle': fx2.addElem({ kind: 'sparkle', el: r2 || 'gold', t0: a, t1: b, pos: P(r1), size: 1 }); break;
			case 'flame': case 'jet': { const el = r2 || 'fire'; const up = (t: number) => pos(r1, t, sh).add(V(0, 3, 0));
				if (el === 'fire') { const wd = (kind === 'jet' ? 0.26 : 0.12) * W; v2fx.push({ t0: a, t1: b, run: (_u, t) => { const A = pos(r1, t, sh), B2 = kind === 'jet' ? up(t) : A.clone().add(V(0.05, 1.1, 0)); fx3.stream(A.toArray(), B2.toArray(), t, 'fire', wd); fx3.glow(A.clone().lerp(B2, 0.3), 0xff8815, wd * 5, 0.5); } }); fx2.addVolume({ t0: a + 0.25, t1: b + 0.6, pos: (t) => pos(r1, t, sh).add(V(0, kind === 'jet' ? 3.6 : 1.6, 0)), size: kind === 'jet' ? 3.2 : 1.8, kind: 'smoke', color: 0x5a5658, density: 0.55, steps: 40 }); }
				else if (el === 'water' || el === 'wind') v2fx.push({ t0: a, t1: b, run: (_u, t) => { const A = pos(r1, t, sh); for (let j = 0; j < (el === 'wind' ? 3 : 1); j++) fx3.stream(A.clone().add(V(j * 0.4, 0, -j * 0.3)).toArray(), up(t).add(V(j * 0.6, j * 0.5, 0)).toArray(), t + j, el, (el === 'wind' ? 0.33 : 0.26) * W); } });
				else if (el === 'leaf' || el === 'shadow') fx2.addElem({ kind: el, el, t0: a, t1: b, pos: P(r1), to: up, size: 1 });
				else if (el === 'bolt') fx2.addBolt({ t0: a, t1: b, from: P(r1), to: up, width: 0.06, color: 0x579fff, branches: 3 });
				else if (el === 'earth') wpfx.push({ name: 'spikes', t0: a, t1: b, pos: (t) => pos(r1, t, sh).setY(0), tint: 0x8a6a4a, s: 1 });
				else fx2.addElem({ kind: 'sparkle', el, t0: a, t1: b, pos: P(r1), size: 1.4 });
				break; }
			case 'wind': { const dir = r2 && r2 !== 'wind' && !EC[r2] ? r2 : null; // V2 wind stream (fx.stream 'wind'): arcs along a world direction
				v2fx.push({ t0: a, t1: b, run: (_u, t) => { const A = pos(r1, t, sh); const Bp = dir ? pos(dir, t, sh) : A.clone().add(V(4, 0.6, 0)); for (let j = 0; j < 3; j++) fx3.stream(A.clone().add(V(-1.2, j * 0.45 - 0.4, j * 0.3)).toArray(), Bp.clone().add(V(0, j * 0.4, -j * 0.3)).toArray(), t + j * 0.7, 'wind', 0.33 * W); } });
				fx2.addElem({ kind: 'leaf', el: 'leaf', t0: a, t1: b, pos: P(r1), size: 0.8 }); break; }
			case 'leaf': fx2.addElem({ kind: 'leaf', el: 'leaf', t0: a, t1: b, pos: P(r1), size: 1.2 }); break;
			case 'wp': wpfx.push({ name: r2, t0: a, t1: b, pos: P(r1), s: 1 }); break; // World pack 09 effect by name
			default: console.warn('fx token not handled', tok);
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

	// ---------------- camera: one controller per frame ----------------
	// Base framing from the World pack 11 preset table (camera.mjs: offsets in metres for an adult, fov, push easing),
	// scaled by the subject's size; face-centric presets aim along the head's own forward axis (so a lying baby is
	// framed from above, upright in frame). Occlusion: rays from several face samples to the lens are tested against
	// the set and the other actors; when blocked the lens moves sideways, then up (never only closer). Then the set
	// bounds clamp and a projection check keep the subject in frame.
	const WP = WPACK_SHOTS;
	/** subject head height as a fraction of frame height, per framing (min, max): used by the lens fit and by QC */
	const FRAME_LIM: Record<string, [number, number]> = { eye: [0.3, 3], ecu: [0.22, 1.6], close: [0.09, 0.6], med: [0.04, 0.3], full: [0.015, 0.16], wide: [0.006, 0.12], low: [0.02, 0.65], high: [0.015, 0.35], orbit: [0.02, 0.35], track: [0.015, 0.25], duel: [0.01, 0.2], push: [0.05, 0.5], reaction: [0.1, 0.8], impact: [0.05, 0.5], dutch: [0.05, 0.5], follow: [0.01, 0.2], dollyZoom: [0.08, 0.8] };
	const headFrac = (r: Role) => { const { c, h } = headOf(r); const cu = V(0, 1, 0).applyQuaternion(camera.quaternion); const a = c.clone().addScaledVector(cu, h / 2).project(camera), b = c.clone().addScaledVector(cu, -h / 2).project(camera); return Math.abs(a.y - b.y) / 2; };
	function headDirs(r: Role) {
		const hq = new THREE.Quaternion(); (r.glb ? r.glb.bones.Head ?? r.head : r.head).getWorldQuaternion(hq);
		const fwd = V(0, 0, 1).applyQuaternion(hq), up = V(0, 1, 0).applyQuaternion(hq);
		return { fwd, up };
	}
	function faceSamples(r: Role) { const { c, h } = headOf(r); const { fwd, up } = headDirs(r); const side = fwd.clone().cross(up).normalize(); const f = c.clone().addScaledVector(fwd, h * 0.42); return [f, f.clone().addScaledVector(side, h * 0.28), f.clone().addScaledVector(side, -h * 0.28), f.clone().addScaledVector(up, -h * 0.25)]; }
	function cam(sh: Shot, k: number, t: number) {
		const set0 = sets[sh.set];
		const [kind, rest = ''] = sh.cam.split(':');
		const [tA0, tB] = rest.split('>'); const [tA, mod] = tA0.split('/'); let mul = 1; let tgt = tA;
		if (tA?.includes('*')) { const [n, m] = tA.split('*'); tgt = n; mul = parseFloat(m); }
		const side = mod === 'L' ? -0.7 : mod === 'R' ? 0.7 : mod === 'B' ? Math.PI : 0.3;
		const P = pos(tgt, t, sh);
		const r = roles[tgt]; const h = r ? headOf(r).h : 0.6;
		const lying = !!r && headDirs(r).fwd.y > 0.6;
		const ry = r ? r.root.rotation.y : 0;
		const ht = r ? Math.max(0.3, (r.headY || 2.2) * r.root.scale.y) : 2.2; const sF = (K * ht) / 2.25 / K; // subject scale vs adult
		const ease = WPACK_RAMP(cl(k)); const drift = (k - 0.5) * 0.25;
		/** distance that shows `cover` head-heights across the frame width at this fov */
		const D = (cover: number, f: number) => (cover * h) / (2 * Math.tan(((f * Math.PI) / 180) / 2) * Math.min(1, camera.aspect));
		const face = r ? headDirs(r) : { fwd: V(Math.sin(ry), 0, Math.cos(ry)), up: V(0, 1, 0) };
		const hz = face.fwd.clone().setY(0); if (hz.lengthSq() < 0.04) hz.set(Math.sin(ry), 0, Math.cos(ry)); hz.normalize();
		const dirAt = (ang: number) => hz.clone().applyAxisAngle(V(0, 1, 0), ang + drift * 0.3);
		const off = (dist: number, up: number, ang = side) => P.clone().addScaledVector(dirAt(ang), dist * mul).add(V(0, up, 0));
		let p: THREE.Vector3, l = P.clone(), fov = 50, roll = 0;
		const wp = (name: string, ang = side) => { // World pack preset: [x, y, z] metres around the subject, fov, push easing
			const [x, y, z, f] = WP[name]; const push = 1 - ({ push: 0.67, reaction: 0.36, dollyZoom: 0.48, impact: 0.23 }[name] ?? 0) * ease;
			const d = V(x, y, z).multiplyScalar(K * sF * push * mul).applyAxisAngle(V(0, 1, 0), ry + ang - 0.3 + (name === 'orbit' ? ease * 2.4 - 1.2 : 0));
			if (name === 'impact') d.add(V(Math.sin(k * 86), Math.sin(k * 125), 0).multiplyScalar(0.082 * K * sF * (1 - k)));
			fov = name === 'dollyZoom' ? (360 / Math.PI) * Math.atan(Math.tan((f * Math.PI) / 360) / push) : f; if (name === 'dutch') roll = -0.21;
			return P.clone().add(d);
		};
		if (lying && /^(ecu|close|med|eye|reaction)$/.test(kind)) { // face-up subject: lens above the face, from the feet side
			fov = kind === 'med' ? 40 : kind === 'close' ? 30 : 22; const cover = kind === 'med' ? 3.6 : kind === 'close' ? 2.2 : 1.25 - 0.3 * ease;
			const feet = r!.root.position.clone().sub(P).setY(0); feet.lengthSq() > 1e-4 ? feet.normalize() : feet.set(0, 0, 1);
			p = P.clone().add(face.fwd.clone().multiplyScalar(D(cover, fov) * mul)).addScaledVector(feet, 0.3 * h * mul); l = P.clone().addScaledVector(face.fwd, 0.25 * h);
		} else switch (kind) {
			case 'ecu': fov = 30; p = off(D(1.9, fov) * (1 - 0.08 * ease), 0); break;
			case 'eye': fov = 24; p = off(D(1.4 - 0.3 * ease, fov), 0); break;
			case 'close': fov = 36; p = off(D(3.4, fov) * (1 - 0.06 * ease), 0.1 * h); l.y -= 0.35 * h; break;
			case 'med': fov = 42; p = off(D(5.6, fov), 0); l.y -= 1.1 * h; break;
			case 'full': fov = 46; p = off(D(9, fov), 0.3 * h); l.y -= 2.0 * h; break;
			case 'wide': fov = 50; p = off(D(15, fov), 2.5 * h); l.y -= 2.0 * h; break;
			case 'vista': p = off(40 * mul, 14); fov = 55; break;
			case 'low': p = wp('low'); l.y -= 0.6 * h; break;
			case 'high': p = wp('high'); l.y -= 1.4 * h; break;
			case 'top': p = P.clone().add(V(0.01, 9 * mul, 0.6)); l.y -= 1; fov = 55; break;
			case 'orbit': p = wp('orbit'); l.y -= 1.0 * h; break;
			case 'track': fov = 46; p = off(D(9, fov), 1.0 * h, side + 1.2); l.y -= 1.2 * h; break;
			case 'duel': case 'push': case 'dollyZoom': case 'dutch': case 'reaction': case 'impact': case 'follow': p = wp(kind); if (kind === 'duel' || kind === 'follow') l.y -= 0.8 * h; break;
			case 'ots': { const B2 = roles[tB] ? headOf(roles[tB]).c : pos(tB, t, sh); const dir = B2.clone().sub(P).setY(0).normalize(); const rt = V(dir.z, 0, -dir.x); p = P.clone().sub(dir.clone().multiplyScalar(2.2 * h * mul)).add(rt.multiplyScalar(0.9 * h)).add(V(0, 0.3 * h, 0)); l = B2.clone(); if (!roles[tB]) l.y -= 0.3 * h; fov = 40; break; }
			case 'pov': { const B2 = pos(tB, t, sh); p = P.clone(); l = B2; fov = 55; break; }
			case 'xyz': { const [a2, b2] = rest.split('>').map((q) => q.split(',').map(Number)); l = V(b2[0], b2[1], b2[2]); p = V(a2[0], a2[1], a2[2]).lerp(l, 0.06 * ease); fov = b2[3] || 50; break; }
			default: p = off(6, 1.5);
		}
		// occlusion: face samples → lens, against the set and every other visible actor; move sideways, then up
		if (kind !== 'top' && kind !== 'pov' && (r || kind !== 'xyz')) {
			const others = sh.c.map((c) => roles[c[0]]).filter((o) => o && o !== r && o.root.visible);
			const occ: THREE.Object3D[] = [...blockers, ...others.map((o) => o.root)];
			const samples = r ? faceSamples(r) : [P.clone(), P.clone().add(V(0, 0.6, 0)), P.clone().add(V(0.4, 0.3, 0)), P.clone().add(V(-0.4, 0.3, 0))];
			const clear = (cand: THREE.Vector3) => { let n = 0; for (const s0 of samples) { const dir = cand.clone().sub(s0); const dist = dir.length(); ray.set(s0, dir.normalize()); ray.far = dist - 0.05; ray.near = 0.02; if (!ray.intersectObjects(occ, true).some((hh) => !hh.object.userData.noCam && (hh.object as THREE.Mesh).visible !== false)) n++; } return n / samples.length; };
			/** keep the lens inside the room by shortening along its own direction (never per-axis clamping, which swings it behind the subject) */
			const fit = (c: THREE.Vector3) => { const B = set0.bounds; if (!B || B.containsPoint(c)) return c; let lo = 0, hi = 1; const d = c.clone().sub(P); if (!B.containsPoint(P)) return c; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (B.containsPoint(P.clone().addScaledVector(d, m))) lo = m; else hi = m; } return P.clone().addScaledVector(d, lo * 0.97); };
			const front = (c: THREE.Vector3) => (r ? c.clone().sub(P).setY(0).normalize().dot(hz) : 1);
			const wantFront = /^(ecu|eye|close|med|full|reaction|push|low|high|dutch)$/.test(kind) && mod !== 'B';
			/** near-lens clutter: a prop between the lens and the subject's chest/lap fills the lower frame */
			const chest = r ? headOf(r).c.clone().add(V(0, -1.6 * h, 0)) : null;
			const clutter = (c: THREE.Vector3) => { if (!chest) return 0; const dir = chest.clone().sub(c); const dist = dir.length(); ray.set(c, dir.normalize()); ray.near = 0.05; ray.far = dist * 0.6; return ray.intersectObjects(blockers, true).some((hh) => !hh.object.userData.noCam) ? 0.35 : 0; };
			const score = (c: THREE.Vector3) => clear(c) - clutter(c) + (wantFront ? Math.min(0, front(c)) * 0.8 : 0) - Math.max(0, 1 - c.distanceTo(P) / Math.max(0.01, p.distanceTo(P))) * 0.25;
			if (kind !== 'xyz' || clear(p) < 0.75) {
				const base = p.clone().sub(P); let best = fit(p.clone()), bq = score(best);
				if (bq < 0.999) for (const [da, up] of [[0.35, 0], [-0.35, 0], [0.7, 0], [-0.7, 0], [0, 0.6], [0.35, 0.6], [-0.35, 0.6], [1.1, 0], [-1.1, 0], [0, 1.4], [0.7, 1.2], [-0.7, 1.2], [1.6, 0.6], [-1.6, 0.6], [0, 2.4], [0.5, 2.4], [-0.5, 2.4], [1.0, 2.0], [-1.0, 2.0]]) {
					const c = fit(base.clone().applyAxisAngle(V(0, 1, 0), da).add(P).add(V(0, up * h * 1.5, 0)));
					const q = score(c); if (q > bq) { bq = q; best = c; } if (q >= 1) break;
				}
				p = best;
			}
		}
		const sh2 = (sh.shake ?? 0) * (1 - k * 0.5); const hd = 0.012 + sh2;
		p.add(V(Math.sin(t * 1.3 + 1) * hd + Math.sin(t * 31) * sh2 * 0.6, Math.sin(t * 1.7) * hd + Math.sin(t * 27) * sh2 * 0.6, 0));
		if (set0.bounds && kind !== 'xyz') p.clamp(set0.bounds.min, set0.bounds.max);
		camera.position.copy(p); camera.fov = fov; camera.up.set(0, 1, 0);
		if (lying && /^(ecu|close|med|eye|reaction)$/.test(kind)) camera.up.copy(face.up);
		camera.updateProjectionMatrix(); camera.lookAt(l); if (roll) camera.rotateZ(roll);
		if (r && kind !== 'xyz' && kind !== 'pov' && !lying) for (let i = 0; i < 3; i++) { camera.updateMatrixWorld(); const q = P.clone().project(camera); if (Math.abs(q.x) < 0.88 && q.y < 0.86 && q.y > -0.9 && q.z < 1) break; camera.position.lerp(l, -0.22); if (set0.bounds) camera.position.clamp(set0.bounds.min, set0.bounds.max); camera.lookAt(l); }
		camera.updateMatrixWorld();
		// lens fit: where the room (bounds / occlusion moves) forces the lens closer or farther than the framing allows,
		// change focal length instead of position (zoom), within 18..75 degrees
		const FL = FRAME_LIM[kind];
		if (r && FL && !lying) for (let i = 0; i < 2; i++) { const fr = headFrac(r); const tg = fr > FL[1] ? FL[1] * 0.92 : fr < FL[0] ? FL[0] * 1.1 : 0; if (!tg) break; const f2 = (360 / Math.PI) * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * (fr / tg)); camera.fov = Math.min(75, Math.max(18, f2)); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
		// rim light sits behind the subject, opposite the lens
		const back = l.clone().sub(camera.position).setY(0).normalize(); rim.position.copy(l).add(back.multiplyScalar(8)).add(V(0, 5, 0)); rim.target.position.copy(l);
	}

	const ray = new THREE.Raycaster(); let blockers: THREE.Object3D[] = [];
	const big = (g: THREE.Object3D) => { const out: THREE.Object3D[] = []; g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || o.userData.noCam) return; m.geometry.computeBoundingSphere(); const sc = o.getWorldScale(V()); if (m.geometry.boundingSphere!.radius * Math.max(sc.x, sc.y, sc.z) > 0.12 || (m.material as THREE.Material).transparent) out.push(o); }); return out; };

	let active: Set | null = null;
	/** hit stop: hold on each contact for 3 frames, then ramp back to real time (speed ramp) */
	const remap = (t: number, sh: Shot, t0: number, d: number) => { let o = t; for (const f of sh.hit ?? []) { const c = t0 + f * d, H = 0.1, R = 0.3; if (t >= c && t < c + H) o -= t - c; else if (t >= c + H) o -= H * (1 - ss((t - c - H) / R)); } return o; };
	const ACTION = new Set(['run', 'throw', 'dodge', 'jump', 'fall', 'fly', 'stumble', 'push', 'cast', 'shock']);
	const render = (tReal: number) => {
		const cur0 = times.find((x) => tReal >= x.t0 && tReal < x.t1) ?? times[times.length - 1];
		const sh0 = cur0.sh; const d0 = cur0.t1 - cur0.t0;
		const action = !!(sh0.hit?.length || sh0.shake || (sh0.fx ?? []).some((f) => /^(bolt|bigbolt|impact|boom|burst|jet)/.test(f)) || sh0.c.some((c) => ACTION.has(c[4] ?? '')) || /^(orbit|track)/.test(sh0.cam));
		const n = sh0.blur ?? 1; /* V2: single sample (subframe motion blur caused double-exposure ghosting) */ const close = /^(ecu|close|ots)/.test(sh0.cam);
		post.setScale(sh0.hq ?? (close || action || sh0.t3d ? 2 : 1.5));
		let imp = 0; for (const f of sh0.hit ?? []) { const c = cur0.t0 + f * d0; if (tReal >= c && tReal < c + 1 / 30) imp = 1; else if (tReal >= c + 1 / 30 && tReal < c + 2 / 30) imp = 0.55; }
		post.frame(imp > 0 ? 1 : n, (i) => { const shutter = 0.5 / 30; const tt = n > 1 && imp === 0 ? tReal + (i / (n - 1) - 0.5) * shutter : tReal; pose(remap(tt, sh0, cur0.t0, d0), tReal); return postOpts(sh0, imp); }, tReal);
		if (opts.qc) console.log('QC ' + JSON.stringify(qcFrame(sh0, cur0, tReal)));
	};
	/** automatic QC of the frame just rendered (FASE 8): subject on screen and size, face occlusion, camera inside
	 * geometry, ground contact, invalid transforms, exposure (global and on the subject's face), asset fallbacks */
	const qcFrame = (sh: Shot, cur: { t0: number; t1: number }, t: number) => {
		const f: string[] = []; const k = (t - cur.t0) / (cur.t1 - cur.t0);
		const [kind, rest = ''] = sh.cam.split(':'); const parts = rest.split('>'); const tgt = (kind === 'ots' || kind === 'pov' ? parts[1] ?? '' : parts[0]).split('/')[0].split('*')[0]; const r = roles[tgt];
		const bad = (v: THREE.Vector3) => !isFinite(v.x + v.y + v.z);
		if (bad(camera.position)) f.push('cam NaN');
		let size = 0, onS = true, vis = 1, fb: number[] = [0, 0, 0, 0];
		if (r && !sh.t3d) {
			const { c, h } = headOf(r); const q = c.clone().project(camera); const cu = V(0, 1, 0).applyQuaternion(camera.quaternion); const q2 = c.clone().addScaledVector(cu, h / 2).project(camera); const q3 = c.clone().addScaledVector(cu, -h / 2).project(camera);
			size = Math.abs(q2.y - q3.y) / 2; onS = Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && q.z < 1;
			if (!onS) f.push('subject off-screen');
			const L = kind === 'ots' ? [0.03, 0.45] : kind === 'pov' ? [0.005, 0.6] : FRAME_LIM[kind]; if (L && onS) { if (size < L[0]) f.push(`too far (${size.toFixed(3)})`); if (size > L[1]) f.push(`too near (${size.toFixed(3)})`); }
			const others = sh.c.map((c2) => roles[c2[0]]).filter((o) => o && o !== r && o.root.visible); const occ = [...blockers, ...others.map((o) => o.root)];
			const smp = faceSamples(r); let n = 0; for (const s0 of smp) { const dir = camera.position.clone().sub(s0); const dist = dir.length(); ray.set(s0, dir.normalize()); ray.near = 0.02; ray.far = dist - 0.05; if (!ray.intersectObjects(occ, true).some((hh) => !hh.object.userData.noCam)) n++; }
			{ const fw = headDirs(r).fwd.clone().setY(0); if (fw.lengthSq() > 0.04 && /^(ecu|eye|close|med|reaction)$/.test(kind) && !rest.includes('/B')) { const dc = camera.position.clone().sub(c).setY(0).normalize(); if (fw.normalize().dot(dc) < -0.25) f.push('subject faces away'); } }
			vis = n / smp.length; if (vis < 0.5 && kind !== 'vista' && kind !== 'top') f.push(`face occluded ${(1 - vis) * 100 | 0}%`);
			// exposure on the face box
			const W = renderer.domElement.width, H = renderer.domElement.height; const gl = renderer.getContext();
			const x0 = Math.round(((q.x + 1) / 2) * W - size * H * 0.5), y0 = Math.round(((q.y + 1) / 2) * H - size * H * 0.5), sz = Math.max(2, Math.round(size * H));
			if (onS && sz > 4) { const px = Math.min(W - 1, Math.max(0, x0)), py = Math.min(H - 1, Math.max(0, y0)); const ww = Math.min(sz, W - px), hh = Math.min(sz, H - py); const buf = new Uint8Array(ww * hh * 4); gl.readPixels(px, py, ww, hh, gl.RGBA, gl.UNSIGNED_BYTE, buf); let hot = 0, m = 0; for (let i = 0; i < buf.length; i += 4) { const l = 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2]; m += l; if (l > 245) hot++; } fb = [hot / (ww * hh), m / (ww * hh), ww, hh]; if (fb[0] > 0.35) f.push('face blown/FX over face'); if (fb[1] < 22) f.push('face too dark'); }
		}
		{ const W = renderer.domElement.width, H = renderer.domElement.height; const gl = renderer.getContext(); const buf = new Uint8Array(4 * 64); let hot = 0, m = 0, N = 0; for (let j = 0; j < 8; j++) { gl.readPixels(0, Math.round(((j + 0.5) / 8) * H), Math.min(64, W), 1, gl.RGBA, gl.UNSIGNED_BYTE, buf); } for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { gl.readPixels(Math.round(((i + 0.5) / 8) * W), Math.round(((j + 0.5) / 8) * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf); const l = 0.299 * buf[0] + 0.587 * buf[1] + 0.114 * buf[2]; m += l; N++; if (l > 248) hot++; } let v = 0; { const ls: number[] = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { gl.readPixels(Math.round(((i + 0.5) / 8) * W), Math.round(((j + 0.5) / 8) * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf); ls.push(0.299 * buf[0] + 0.587 * buf[1] + 0.114 * buf[2]); } const mu = ls.reduce((a, b) => a + b, 0) / ls.length; v = Math.sqrt(ls.reduce((a, b) => a + (b - mu) ** 2, 0) / ls.length); } if (v < 6 && !sh.t3d) f.push('frame flat (camera in object?)'); if (hot / N > 0.3) f.push('frame overexposed'); if (m / N < 10 && !sh.t3d) f.push('frame black'); }
		// camera inside geometry (small/medium meshes only: room shells are separate walls)
		const inst = new THREE.Matrix4(); const insideInst = (m: THREE.InstancedMesh) => { m.geometry.computeBoundingBox(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, inst); const bb = m.geometry.boundingBox!.clone().applyMatrix4(inst).applyMatrix4(m.matrixWorld); if (bb.containsPoint(camera.position)) return true; } return false; };
		const nm = (o: THREE.Object3D) => { const a: string[] = []; for (let q: THREE.Object3D | null = o; q && a.length < 3; q = q.parent) if (q.name) a.push(q.name); return a.join('<') || o.type; };
		for (const b of blockers) { const m = b as THREE.Mesh; if (!m.visible || !b.parent?.visible || b.parent.name.startsWith('RX2_')) continue; /* V2 sets are 3 merged meshes: a bounding box says nothing */ if ((m as unknown as THREE.InstancedMesh).isInstancedMesh) { if (insideInst(m as unknown as THREE.InstancedMesh)) { f.push('camera inside ' + nm(m)); break; } continue; } const bb = new THREE.Box3().setFromObject(m); const sz2 = bb.getSize(V()); if (sz2.x * sz2.y * sz2.z > 300 || sz2.y < 0.05) continue; if (bb.containsPoint(camera.position)) { f.push('camera inside ' + nm(m)); break; } }
		// ground contact
		for (const c of sh.c) { const ro = roles[c[0]]; if (!ro || !ro.root.visible) continue; if (bad(ro.root.position)) f.push(c[0] + ' NaN'); const a = c[4] ?? 'idle'; if (/^(jump|fly|float|fall|lie|swing|still|dive|sit)$/.test(a) || (c[6] as { y?: number } | undefined)?.y !== undefined || ro.glb?.animal) continue; ro.root.traverse((o) => { const sm = o as THREE.SkinnedMesh; if (sm.isSkinnedMesh) sm.computeBoundingBox(); }); const bb = new THREE.Box3().setFromObject(ro.root); const g = active?.ground?.(ro.root.position.x, ro.root.position.z) ?? 0; const d = bb.min.y - g; if (d > 0.12) f.push(`${c[0]} floating ${d.toFixed(2)}`); if (d < -0.25) f.push(`${c[0]} sunk ${(-d).toFixed(2)}`); }
		return { id: sh.at, bab, set: sh.set, cam: sh.cam, k: +k.toFixed(2), t: +t.toFixed(2), size: +size.toFixed(3), vis, face: fb.map((x) => +x.toFixed(2)), fb: (globalThis as { __fb?: string[] }).__fb ?? [], f };
	};
	let lastFocus = 8;
	const postOpts = (sh: Shot, imp: number): PostOpts => {
		const G = sets[sh.set].look.grade ?? {};
		const o: PostOpts = { impact: imp, bloom: 0.42 + fx2.flash() * 0.35 + (sh.t3d ? 0.4 : 0), lift: G.lift, gain: G.gain, sat: G.sat, con: G.con, vig: G.vig };
		if (sh.dof ?? /^(ecu|close|ots)/.test(sh.cam)) o.dof = { focus: lastFocus, aperture: /^ecu/.test(sh.cam) ? 0.0009 : 0.0005 };
		if (fx2.shock.s > 0) o.shock = [fx2.shock.x, fx2.shock.y, fx2.shock.r, fx2.shock.s];
		if ((sh.fx ?? []).some((f) => /fire|boom|bara/.test(f))) { o.heat = 0.8; o.warm = 0.25; }
		if (imp) { const r = roles[sh.c[0]?.[0]]; if (r) { const q = headOf(r).c.project(camera); o.impC = [q.x * 0.5 + 0.5, q.y * 0.5 + 0.5]; } }
		return o;
	};
	const pose = (t: number, tReal: number) => {
		const cur = times.find((x) => tReal >= x.t0 && tReal < x.t1) ?? times[times.length - 1];
		const { sh, t0, t1 } = cur; const d = t1 - t0; const k = cl((t - t0) / d);
		const set = sets[sh.set];
		if (active !== set) { if (active) active.g.visible = false; set.g.visible = true; active = set; set.g.updateMatrixWorld(true); blockers = big(set.g); }
		const p = typeof sh.p === 'function' ? sh.p(k, t - t0) : sh.p ?? {};
		set.update?.(t, { ...p, _dark: sh.dark ?? 0, _gods: sh.c.filter((c) => /^(rimba|batu|bara|raksa|tirta|desir|sunyi)$/.test(c[0])).length });
		{ const L = set.look; // applied every frame: a set may change its look with the story (Asteria by night, the eclipse sky)
			scene.background = bgC.setHex(L.bg); fog.color.setHex(L.fog[0]); fog.near = L.fog[1]; fog.far = L.fog[2];
			sun.color.setHex(L.sunCol); sun.intensity = L.sun[3]; hemi.color.setHex(L.hemi[0]); hemi.groundColor.setHex(L.hemi[1]); hemi.intensity = L.hemi[2];
			scene.environmentIntensity = L.env; rim.color.setHex(L.rim ?? 0xdfe8ff); rim.intensity = L.rimI ?? 2.0; RIM.color.value.setHex(L.rim ?? 0xbfd4ff); }
		renderer.toneMappingExposure = set.look.exp * (1 - 0.45 * (sh.dark ?? 0));
		for (const r of Object.values(roles)) r.root.visible = false;
		for (const b of Object.values(blobs)) b.visible = false;
		// actors: place, pose (single controller per actor), then frame; actors facing the lens are re-posed once the
		// camera of this frame is known (two passes keep every frame independent of the previous one)
		const placeAndPose = (camKnown: boolean) => sh.c.forEach((c, i) => {
			const [id, x, z, face, a = 'idle', ex = 'neutral', o = {}] = c; const r = roles[id]; r.root.visible = true;
			const to = o.to; const mk = to ? ss(cl((k - (o.k0 ?? 0)) / ((o.k1 ?? 1) - (o.k0 ?? 0)))) : 0;
			const px = to ? x + (to[0] - x) * mk : x, pz = to ? z + (to[1] - z) * mk : z; const g0 = set.ground?.(px, pz) ?? 0; const y0 = o.y ?? g0; const y = y0 + (o.y2 !== undefined ? (o.y2 - y0) * ss(k) : 0);
			r.root.position.set(px, y, pz); r.root.scale.setScalar(r.glb ? (o.s !== undefined ? o.s / (r.oldSize ?? 1) : 1) : o.s ?? r.size);
			const camFace = face === 'cam' || r.id === 'bambang';
			if (camFace && !camKnown) camPending = true;
			let yaw = 0; let look: THREE.Vector3 | null = null;
			if (typeof face === 'number') yaw = (face * Math.PI) / 180;
			else if (face === 'cam') { yaw = camKnown ? Math.atan2(camera.position.x - px, camera.position.z - pz) : 0; look = camKnown ? camera.position.clone() : null; }
			else if (to && face === 'go') yaw = Math.atan2(to[0] - x, to[1] - z);
			else if (roles[face]) { yaw = yawTo(r.root.position, roles[face].root.position); look = headOf(roles[face]).c; }
			else { const sp = set.spot[face]; if (sp) { yaw = yawTo(r.root.position, sp); look = sp.clone(); } }
			if (r.id === 'bambang') yaw = camKnown ? (r.glb ? Math.atan2(camera.position.x - px, camera.position.z - pz) + 0.5 : Math.atan2(-(camera.position.z - pz), camera.position.x - px) + 0.55) : 0;
			r.root.rotation.set(0, yaw, o.roll ?? 0);
			{ const bl = blobs[id]; const hgt = y - g0; if (hgt < 1.2 && a !== 'lie' && a !== 'fly' && !id.startsWith('gerhana')) { const sz = (o.s ?? r.size) * (r.prop ? 0.6 : 1.1); bl.visible = true; bl.position.set(px, g0 + 0.015, pz); bl.scale.setScalar(sz * (1 + hgt * 0.4)); (bl.material as THREE.MeshBasicMaterial).opacity = 1 - hgt / 1.2; } }
			const talk = speaking(r.speaker, t);
			const aa = to && a === 'idle' ? 'walk' : a;
			const m = talk ? mouthAt(r.speaker, t) : -1;
			const blink = (t + i * 0.77 + x) % 3.4 < 0.12;
			if (r.glb?.animal) glbClip(r as GlbActor, r.id === 'bambang' ? 'swim' : 'tail_sway', t);
			else if (r.glb) animate(r as GlbActor, { act: aa, lt: k * d, t, seed: i * 1.7 + x, talk, mouth: m, ex, look, blink });
			else {
				act(r, aa, k, t, d, i * 1.7 + x, talk);
				const f: Face = { ...BASE, ...(EX[ex] ?? {}) };
				if (m >= 0) { f.mouth = ex === 'yell' || ex === 'angry' ? 'yell' : 'o'; f.open = 0.12 + m * 0.88; }
				if (blink && ex !== 'sleep') f.blink = 1;
				r.setFace(f);
			}
		});
		let camPending = false;
		placeAndPose(false);
		cam(sh, k, t);
		if (camPending) { placeAndPose(true); cam(sh, k, t); }
		// shadow box follows the camera target area
		const tg = camera.position.clone().add(camera.getWorldDirection(V()).multiplyScalar(8));
		sun.target.position.copy(tg); sun.position.copy(tg).add(V(active!.look.sun[0], active!.look.sun[1], active!.look.sun[2]));
		const sc = sun.shadow.camera; sc.left = sc.bottom = -18; sc.right = sc.top = 18; sc.near = 0.5; sc.far = 120; sc.updateProjectionMatrix();
		fx2.update(t); updWorldFx(t); updTorches(t); title.update(!!sh.t3d, t - t0, d); updGlints(t);
		if (sh.t3d) { set.g.visible = false; scene.background = NAVY; scene.fog = null; } else { scene.fog = fog; if (!set.g.visible) { set.g.visible = true; scene.background = new THREE.Color(set.look.bg); } }
		{ const mode = sh.t3d ? 0 : set.look.v2sky ?? 0; skyG.forEach((g, i) => { g.visible = mode === i + 1; g.position.copy(camera.position); }); if (mode) skyU[mode - 1](t * 0.25); }
		{ const r = roles[(sh.cam.split(':')[1] ?? '').split(/[*/>]/)[0]]; if (r) lastFocus = camera.position.distanceTo(headOf(r).c); }
		fxL.intensity = 0;
		for (const f of sh.light ?? []) { const [ref, c, i] = f; fxL.position.copy(pos(ref, t, sh)); fxL.position.add(camera.position.clone().sub(fxL.position).normalize().multiplyScalar(1.2)); fxL.color.setHex(c); fxL.intensity = i * (0.85 + 0.15 * Math.sin(t * 23)); }
	};
	const dispose = () => { post.dispose(); pmrem.dispose(); renderer.dispose(); };
	return { render, dispose };
}
