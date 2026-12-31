/**
 * REXLOX internal GLB assets (Astra, World packs 01–07, see public/assets/LF002/*.glb.json) wired into the LF002 film.
 * Templates are loaded once per tab (cache) and cloned per role with SkeletonUtils so rigs never share a pose.
 * Humanoids get an Actor-compatible adapter: arms/legs/head/torso are the rig bones (rest rotations are identity,
 * so the film's absolute pose presets apply directly), plus elbows/knees/feet secondary motion and a ground solve
 * that keeps the lowest sole (or knee) on the floor every frame. Animals sample their own clips at local time.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { staticFile } from 'remotion';
import type { Actor, Face } from '../three/r6';

/** world units per metre: an adult R6 (≈2.55 u) is ≈1.75 m, so set and actor GLBs are scaled by K */
export const K = 1.45;
export type Tpl = { scene: THREE.Group; clips: THREE.AnimationClip[] };
const cache = new Map<string, Promise<Tpl>>();
export function loadGLB(path: string): Promise<Tpl> {
	if (!cache.has(path)) cache.set(path, new GLTFLoader().loadAsync(staticFile('assets/LF002/' + path)).then((g) => {
		g.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
		return { scene: g.scene, clips: g.animations };
	}).catch((e) => { cache.delete(path); throw new Error('GLB gagal dimuat: ' + path + ' ' + e); }));
	return cache.get(path)!;
}
export const preload = (paths: string[]) => Promise.all([...new Set(paths)].map(loadGLB));
export const tpl = new Map<string, Tpl>();
export async function preloadInto(paths: string[]) { const u = [...new Set(paths)]; const r = await preload(u); u.forEach((p, i) => tpl.set(p, r[i])); }

export type GlbRig = {
	bones: Record<string, THREE.Bone>; inner: THREE.Group; footY0: number; kneeR: number; morph: THREE.Mesh[];
	mixer?: THREE.AnimationMixer; actions?: Record<string, THREE.AnimationAction>; animal?: boolean;
};
export type GlbActor = Actor & { glb: GlbRig };

/** measure the head (vertices mostly bound to Head, halo/wing excluded) in model space */
function headBox(root: THREE.Object3D): THREE.Box3 {
	const b = new THREE.Box3(); const v = new THREE.Vector3();
	root.traverse((o) => {
		const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh || /(halo|wing)$/.test((m.material as THREE.Material).name)) return;
		const hi = m.skeleton.bones.findIndex((x) => x.name === 'Head'); if (hi < 0) return;
		const p = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
		for (let i = 0; i < p.count; i++) if (si.getX(i) === hi && sw.getX(i) > 0.5) b.expandByPoint(v.fromBufferAttribute(p, i));
	});
	return b;
}
const MORPH = ['blink', 'brow_up', 'brow_angry', 'mouth_open', 'mouth_smile', 'mouth_frown', 'mouth_O'] as const;

/**
 * A humanoid or animal role from a template.
 * fit: 'K' = canonical casting height (metres × K); number = fit the whole model to that height in world units.
 */
export function glbActor(t: Tpl, fit: 'K' | number, tint?: (m: THREE.MeshStandardMaterial) => void): GlbActor {
	const root = new THREE.Group(), body = new THREE.Group(), inner = new THREE.Group(); root.add(body); body.add(inner);
	const s = clone(t.scene) as THREE.Group; inner.add(s);
	const bones: Record<string, THREE.Bone> = {}; const morph: THREE.Mesh[] = [];
	s.traverse((o) => {
		if ((o as THREE.Bone).isBone) bones[o.name] = o as THREE.Bone;
		const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh) { m.frustumCulled = false; if (m.morphTargetDictionary) morph.push(m); }
		if (tint && m.isMesh) { m.material = (m.material as THREE.MeshStandardMaterial).clone(); tint(m.material as THREE.MeshStandardMaterial); }
	});
	if (fit === 'K') inner.scale.setScalar(K);
	else { const bb = new THREE.Box3().setFromObject(s, true); inner.scale.setScalar(fit / Math.max(1e-3, bb.max.y - bb.min.y)); }
	root.updateMatrixWorld(true);
	const animal = !bones.L_UpperArm || !bones.L_LowerLeg;
	// head proxy: an invisible box attached to the Head bone, so the film's framing (Box3 of r.head) works unchanged
	const head = (bones.Head ?? s) as unknown as THREE.Group;
	const hb = headBox(s); if (hb.isEmpty()) hb.setFromObject(s, true);
	const proxy = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }));
	const c = hb.getCenter(new THREE.Vector3()), z = hb.getSize(new THREE.Vector3());
	proxy.position.copy(inner.localToWorld(c.clone())); proxy.scale.copy(z.multiplyScalar(inner.scale.x)); proxy.userData.noCam = true; root.add(proxy); root.updateMatrixWorld(true);
	(bones.Head ?? s).attach(proxy); proxy.raycast = () => {};
	const wp = (b?: THREE.Object3D) => (b ? b.getWorldPosition(new THREE.Vector3()).y : 0);
	const footY0 = Math.min(wp(bones.L_Foot), wp(bones.R_Foot));
	const hip = wp(bones.L_UpperLeg) || 0.6;
	const rig: GlbRig = { bones, inner, footY0, kneeR: footY0 * 0.9, morph, animal };
	if (t.clips.length) { rig.mixer = new THREE.AnimationMixer(s); rig.actions = Object.fromEntries(t.clips.map((cl) => [cl.name, rig.mixer!.clipAction(cl)])); }
	const setFace = (f: Face) => {
		const smile = f.eyes === 'smile';
		const w: Record<string, number> = { blink: Math.max(f.blink, smile ? 0.6 : 0), brow_up: Math.max(0, f.brow) * (1 - Math.min(0, f.browTilt) * 0.5) + Math.max(0, f.browTilt) * 0.4, brow_angry: Math.max(0, -f.brow) + Math.max(0, -f.browTilt) * 0.5, mouth_open: 0, mouth_smile: 0, mouth_frown: 0, mouth_O: 0 };
		const o = f.open ?? 0;
		switch (f.mouth) {
			case 'smile': w.mouth_smile = 0.65; w.mouth_open = o * 0.35; break;
			case 'grin': w.mouth_smile = 1; w.mouth_open = o * 0.55; break;
			case 'o': w.mouth_O = Math.min(1, o * 0.75); w.mouth_open = o * 0.55; break;
			case 'frown': w.mouth_frown = 0.85; w.mouth_open = o * 0.3; break;
			case 'yell': w.mouth_open = o; w.brow_angry = Math.max(w.brow_angry, 0.5); break;
			default: w.mouth_open = o * 0.25;
		}
		for (const m of morph) { const d = m.morphTargetDictionary!, inf = m.morphTargetInfluences!; for (const k of MORPH) if (d[k] !== undefined) inf[d[k]] = Math.max(0, Math.min(1, w[k])); }
	};
	const dummy = () => new THREE.Group();
	const A = (n: string) => (bones[n] ?? dummy()) as unknown as THREE.Group;
	const a: GlbActor = { root, body, head, torso: A('Torso'), legs: [A('R_UpperLeg'), A('L_UpperLeg')], arms: [A('R_UpperArm'), A('L_UpperArm')], hip, shoulder: wp(bones.L_UpperArm), headY: wp(bones.Head), setFace, num: undefined as never, numHand: A('L_Hand'), glb: rig };
	return a;
}

const AIR = new Set(['jump', 'fly', 'float', 'fall', 'lie', 'cheer', 'swing', 'still']);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
/**
 * Secondary motion after the pose preset: elbows follow the upper arm, knees bend with the thigh, feet stay level,
 * per-action leg poses for kneel/sit/crouch, follow-through on throws, then the ground solve.
 */
export function glbPost(a: GlbActor, act: string, lt: number, t: number) {
	const B = a.glb.bones; if (a.glb.animal) return;
	const R = (n: string) => B[n]?.rotation;
	for (const s of ['L', 'R']) {
		const ua = R(s + '_UpperArm'), la = R(s + '_LowerArm'), ul = R(s + '_UpperLeg'), ll = R(s + '_LowerLeg'), ft = R(s + '_Foot'), hd = R(s + '_Hand');
		if (ua && la) { const raise = cl(-ua.x / 2.6); la.set(-(0.12 + 0.5 * raise * (1 - raise)) - (act === 'hug' || act === 'cry' || act === 'phone' || act === 'eat' ? 1.1 : 0), 0, 0); if (act === 'point' || act === 'cast' || act === 'push' || act === 'throw') la.x = -0.04; }
		if (hd) hd.set(Math.sin(t * 1.3 + (s === 'L' ? 0 : 1)) * 0.03, 0, 0);
		if (ul && ll && ft) {
			const fwd = Math.max(0, -ul.x); ll.set(fwd * 0.85 + 0.03, 0, 0);
			if (act === 'kneel') { const q = ss(lt / 0.6); if (s === 'R') { ul.set(-0.15 * q, 0, 0); ll.set(1.65 * q, 0, 0); } else { ul.set(-1.45 * q, 0, 0); ll.set(1.5 * q, 0, 0); } }
			if (act === 'sit') { ul.set(-1.5, 0, s === 'L' ? 0.06 : -0.06); ll.set(1.5, 0, 0); }
			if (act === 'crouch' || act === 'dodge') { const q = act === 'dodge' ? Math.sin(ss(lt / 0.3) * Math.PI) : ss(lt / 0.4); ul.x = (s === 'L' ? -1.2 : -0.6) * q; ll.set((s === 'L' ? 1.9 : 1.3) * q, 0, 0); }
			ft.set(AIR.has(act) ? 0.25 : -(ul.x + ll.x) * 0.9, 0, 0);
		}
	}
	if (act === 'throw') { const c = cl(lt / 0.5); const ft2 = c > 0.6 ? Math.sin(cl((c - 0.6) / 0.4) * Math.PI) : 0; if (R('Torso')) R('Torso')!.x = 0.25 * ft2; } // follow-through
	if (act === 'kneel' || act === 'crouch') { if (R('Torso')) R('Torso')!.x = 0.18 * ss(lt / 0.6); }
	// ground solve: the lowest contact (sole, or knee when kneeling) touches the floor
	if (AIR.has(act)) return;
	a.body.position.y = 0; a.root.updateMatrixWorld(true);
	const v = new THREE.Vector3(); let lo = Infinity; const rootY = a.root.position.y; const sc = a.root.scale.y;
	for (const s of ['L', 'R']) {
		const f = B[s + '_Foot']; if (f) lo = Math.min(lo, f.getWorldPosition(v).y - rootY - a.glb.footY0 * sc);
		const k = B[s + '_LowerLeg']; if (k && (act === 'kneel' || act === 'crouch')) lo = Math.min(lo, k.getWorldPosition(v).y - rootY - a.glb.kneeR * 0.12 * sc);
	}
	if (isFinite(lo)) a.body.position.y = -lo / sc;
}
/** animals: sample a clip at local time (looping), deterministic per frame */
export function glbClip(a: GlbActor, name: string, lt: number) {
	const r = a.glb; if (!r.mixer || !r.actions) return; const ac = r.actions[name] ?? Object.values(r.actions)[0];
	r.mixer.stopAllAction(); ac.reset(); ac.play(); ac.paused = true; ac.time = lt % ac.getClip().duration; r.mixer.update(0);
}
