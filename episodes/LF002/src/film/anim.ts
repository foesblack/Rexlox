/**
 * LF002 GLB animation controller: the single owner of every bone, morph and the body offset of a GLB actor.
 * Each sample: rest pose (motion.mjs restPose) → World pack 10 preset (motion.mjs) → film-specific pose layer for
 * actions the pack does not cover → head/eye line toward the look target → face (expression ⊕ preset face ⊕ lip
 * sync) → ground solve (lowest sole or knee on the floor). Nothing else writes these transforms, so poses never
 * accumulate, and any frame is reproducible on its own (seek, resume, segment joins).
 */
import * as THREE from 'three';
import { motion, presets } from '../world/10_Motion/motion.mjs';
import type { GlbActor } from './glb';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
type Morph = Record<string, number>;
const MORPH = ['blink', 'brow_up', 'brow_angry', 'mouth_open', 'mouth_smile', 'mouth_frown', 'mouth_O'];

/** film expression names → morph weights (World pack 01 expression vocabulary extended) */
export const EXPR: Record<string, Morph> = {
	neutral: { mouth_smile: 0.25 }, calm: { mouth_smile: 0.35 }, happy: { mouth_smile: 0.9, brow_up: 0.25 }, grin: { mouth_smile: 1, mouth_open: 0.35 }, laugh: { mouth_smile: 1, mouth_open: 0.6, blink: 0.7 },
	shock: { mouth_O: 0.95, brow_up: 1, mouth_open: 0.3 }, fear: { mouth_O: 0.6, brow_up: 0.9, mouth_frown: 0.3 }, sad: { mouth_frown: 0.8, brow_up: 0.55 }, cry: { mouth_frown: 0.9, brow_up: 0.8, blink: 0.55, mouth_open: 0.3 },
	angry: { brow_angry: 0.95, mouth_frown: 0.6 }, smug: { mouth_smile: 0.6, brow_angry: 0.3 }, worry: { brow_up: 0.65, mouth_frown: 0.6 }, deadpan: { brow_angry: 0.2, blink: 0.35 },
	sleep: { blink: 1, mouth_smile: 0.3 }, yell: { mouth_open: 1, brow_angry: 0.75 }, focus: { brow_angry: 0.45, mouth_smile: 0.12 }, warm: { mouth_smile: 0.75, blink: 0.25, brow_up: 0.15 },
	amused: { mouth_smile: 0.97, brow_up: 0.38 }, startled: { mouth_O: 0.97, brow_up: 0.98 }, challenge: { brow_angry: 0.73, mouth_frown: 0.55 }, relief: { blink: 0.92, mouth_smile: 0.71 },
};
/** pose holds: motion.mjs envelopes peak at U = 0.5; held actions ease to the peak and stay */
const HOLD: Record<string, [string, number]> = {
	shock: ['shock_1', 0.25], kneel: ['kneel_1', 0.7], cast: ['cast_1', 0.35], push: ['release_1', 0.3], hold: ['hold_1', 0.45], touch: ['reach_1', 0.45],
	crouch: ['evade_1', 0.4], fly: ['soar_1', 0.5], float: ['hover_1', 0.6], guard: ['guard_1', 0.25], block: ['block_1', 0.2], gather: ['gather_1', 0.5], summon: ['summon_1', 0.5],
	shield: ['shield_1', 0.3], bow: ['bow_1', 0.5], slump: ['slump_1', 0.5], flinch: ['flinch_1', 0.15], land: ['land_1', 0.3], reach: ['reach_1', 0.45],
};
/** one-shot moves (anticipation → contact at ≈53% → recovery) with their duration in seconds */
const ONCE: Record<string, [string, number]> = {
	dodge: ['evade_2', 0.6], throw: ['release_2', 0.7], jab: ['jab_1', 0.45], cross: ['cross_1', 0.5], hook: ['hook_1', 0.55], kick: ['kick_1', 0.7], counter: ['counter_1', 0.6],
	stagger: ['stagger_1', 0.8], release: ['release_1', 0.7], doubletake: ['doubletake_1', 0.9], dive: ['dive_1', 0.8],
};
const LOOP: Record<string, string> = { walk: 'walk_1', run: 'run_1', sprint: 'sprint_1', point: 'point_1', shrug: 'shrug_1', nod: 'nod_1', laugh: 'laugh_1', scan: 'scan_1', talk: 'explain_1', argue: 'argue_1' };
const TALK = ['explain_1', 'explain_2', 'argue_1', 'point_2', 'shrug_2', 'explain_3'];
export const AIR = new Set(['ascend', 'jump', 'fly', 'float', 'fall', 'lie', 'swing', 'still', 'dive']);

export type AnimIn = { act: string; lt: number; t: number; seed: number; talk: boolean; mouth: number; ex: string; look?: THREE.Vector3 | null; blink: boolean };
type Ctl = { run: (name: string, t: number, mouth?: number) => void; face: Morph };
const ctls = new WeakMap<GlbActor, Ctl>();
function ctl(a: GlbActor): Ctl {
	let c = ctls.get(a); if (c) return c;
	const face: Morph = {};
	const adapter = { bones: a.glb.bones, face: (v: Morph) => { for (const k of MORPH) face[k] = v[k] ?? 0; } };
	c = { run: motion(adapter) as Ctl['run'], face }; ctls.set(a, c); return c;
}
export const motionPresets = presets as Record<string, { group: string; action: string }>;

/** pose one GLB humanoid for one time sample */
export function animate(a: GlbActor, p: AnimIn) {
	const B = a.glb.bones; const c = ctl(a); const { act, lt, t, seed } = p;
	const R = (n: string, x = 0, y = 0, z = 0) => { const b = B[n]; if (b) { b.rotateX(x); b.rotateY(y); b.rotateZ(z); } };
	// 1+2: rest pose and World pack motion preset
	if (motionPresets[act]) c.run(act, lt / 0.8);
	else if (HOLD[act]) c.run(HOLD[act][0], 0.5 * ss(lt / HOLD[act][1]));
	else if (ONCE[act]) c.run(ONCE[act][0], lt / ONCE[act][1]);
	else if (LOOP[act]) c.run(LOOP[act], lt);
	else if (act === 'idle' && p.talk) c.run(TALK[Math.abs(Math.floor(seed * 7)) % TALK.length], lt);
	else c.run(seed % 3 < 1 ? 'breathe_1' : seed % 3 < 2 ? 'breathe_2' : 'scan_1', act === 'idle' ? lt * 0.35 : lt);
	// held poses keep breathing (motion.mjs freezes its cycle once the envelope holds)
	const br = Math.sin(t * 2.1 + seed) * 0.025;
	if (HOLD[act]) { R('Torso', br * 0.6); R('Head', -br * 0.4); }
	// 3: film-specific poses (actions the motion pack does not have)
	const In = (d = 0.35) => ss(lt / d);
	const arms = (rx: number, rz: number, ex = 0, side = 0) => { for (const s of side ? [side] : [1, -1]) { const L = s > 0 ? 'L_' : 'R_'; R(L + 'UpperArm', rx, 0, s * rz); R(L + 'LowerArm', -ex); } };
	const legs = (ux: number, kx: number) => { for (const L of ['L_', 'R_']) { R(L + 'UpperLeg', ux); R(L + 'LowerLeg', kx); R(L + 'Foot', -(ux + kx) * 0.5); } };
	switch (act) {
		case 'cheer': { const b = Math.abs(Math.sin(t * 6 + seed)); arms(-2.7 * In(0.3), 0.3, 0.2); R('Torso', -0.12 * b); break; }
		case 'wave': R('L_UpperArm', -2.5 * In(), 0, 0.35); R('L_LowerArm', -0.6 - 0.35 * Math.sin(lt * 9)); break;
		case 'hug': arms(-1.35 * In(0.4), -0.55 * In(0.4), 1.2 * In(0.4)); R('Torso', 0.12 * In(0.4)); break;
		case 'cry': arms(-2.2, -0.45, 1.9); R('Head', 0.3); R('Torso', 0.15 + Math.sin(t * 11) * 0.02); break;
		case 'sit': legs(-1.5, 1.5); R('Torso', -0.05); break;
		case 'lie': R('Torso', 0); break; // the body turns over in the root (film placement), limbs relaxed
		case 'phone': R('R_UpperArm', -1.2, 0, -0.35); R('R_LowerArm', -1.9); R('Head', 0.22, 0.15); break;
		case 'eat': R('R_UpperArm', -1.05 + Math.sin(t * 5) * 0.15, 0, -0.3); R('R_LowerArm', -1.8); break;
		case 'iron': R('R_UpperArm', -0.8, 0, -0.1 + Math.sin(t * 4) * 0.25); R('R_LowerArm', -0.6); R('Head', 0.35); R('Torso', 0.2); break;
		case 'swing': legs(-1.4, 1.4); arms(-2.8, 0.15, 0.3); break;
		case 'jump': { const u = cl(lt / 0.6); const air = Math.sin(u * Math.PI); legs(-0.6 * air + (u < 0.15 ? -0.5 * (1 - u / 0.15) : 0), 1.0 * air); arms(-2.3 * air, 0.3); break; }
		case 'sneeze': { const u = cl(lt / 0.8); const back = u < 0.6 ? ss(u / 0.6) : 1 - ss((u - 0.6) / 0.15); R('Torso', -0.25 * back + (u > 0.6 ? 0.35 * Math.sin(cl((u - 0.6) / 0.4) * Math.PI) : 0)); R('Head', -0.3 * back); break; }
		case 'lookback': R('Head', 0, 1.1 * In(0.5)); R('Torso', 0, 0.45 * In(0.5)); break;
		case 'fall': R('Torso', -0.6); arms(Math.sin(lt * 9) * 1.6, 0.6, 0.5); legs(Math.sin(lt * 7) * 0.6, 0.5); break;
		case 'stumble': { const u = cl(lt / 1.2); R('Torso', -0.15 + 0.1 * Math.sin(u * 12)); R('L_UpperLeg', Math.sin(u * 12) * 0.4); R('R_UpperLeg', -Math.sin(u * 12) * 0.4); arms(-0.7, 0.5, 0.4); break; }
		case 'shake': R('Torso', 0, Math.sin(t * 25) * 0.05); break;
		// Cinematic World Pack V2 poses (V2/actors.mjs finishActor), driven by shot-local time instead of a slider
		case 'revere': { const h = 0.5 + 0.5 * Math.sin(t * 1.7 + seed); const q = In(0.7); R('Torso', (0.14 + 0.06 * h) * q); R('Head', (0.18 + 0.03 * Math.sin(t * 2.3 + seed)) * q);
			for (const s of ['L_', 'R_']) { const k = s === 'L_' ? 1 : -1; R(s + 'UpperLeg', (s === 'L_' ? -1.32 : 0.04) * q); R(s + 'LowerLeg', 1.49 * q); R(s + 'Foot', 0.5 * q); R(s + 'UpperArm', -0.96 * q, 0, -0.49 * k * q); R(s + 'LowerArm', -1.1 * q, 0, -0.25 * k * q); }
			if (B.Hips) B.Hips.position.y -= 0.29 * q; break; }
		case 'strike': { const u = cl(lt / 0.9); const h = Math.sin(Math.PI * Math.min(u, 0.5)); R('Torso', 0.21 * h, -0.29 * h); R('L_UpperArm', -1.54 * h, 0, 0.34); R('L_LowerArm', -0.13); R('R_UpperArm', 0.41, 0, -0.48); R('R_LowerArm', -0.89);
			R('L_UpperLeg', -0.45, 0, 0.56); R('R_UpperLeg', 0.16, 0, -0.49); R('L_LowerLeg', 0.52); R('Head', -0.18, 0.39); if (B.Hips) B.Hips.position.y -= 0.12; break; }
		case 'slide': { const u = cl(lt / 0.9); const h = Math.sin(Math.PI * u); R('Torso', 0.12, 0, -0.85 * h); R('Head', -0.04, -0.42, 0.53 * h); R('L_UpperArm', -0.43, 0, 1.21 * h); R('R_UpperArm', 0.26, 0, -1.6 * h); R('R_LowerArm', -0.7);
			R('R_UpperLeg', -1.22 * h, 0, -0.65 * h); R('R_LowerLeg', 0.89 * h); R('L_UpperLeg', -0.82 * h, 0, 0.14 * h); R('L_LowerLeg', 1.27 * h); R('L_Foot', -0.24 * h); if (B.Hips) B.Hips.position.y -= 0.36 * h; break; }
		case 'ascend': { const q = In(0.5); R('Torso', 0.24 * q); R('R_UpperArm', -2.19 * q); R('L_UpperArm', 0.65 * q, 0, 1.13 * q); R('R_UpperLeg', -1.1 * q); R('R_LowerLeg', 0.91 * q); R('L_UpperLeg', 0.55 * q); R('Head', -0.51 * q + 0.03 * Math.sin(t * 2)); break; }
		case 'wake': R('Head', 0, 0.07 * Math.sin(t * 2.2)); break;
		case 'still': break;
	}
	// natural arm hang for every pose that leaves the elbows straight
	for (const L of ['L_', 'R_']) { const la = B[L + 'LowerArm']; if (la && Math.abs(la.rotation.x) < 0.05 && act !== 'point' && act !== 'cast' && act !== 'push') R(L + 'LowerArm', -0.14); }
	// 4: eye line — head (and a little torso) turns toward the look target
	if (p.look && B.Head && act !== 'lie' && act !== 'still') {
		a.root.updateMatrixWorld(true); const loc = a.root.worldToLocal(p.look.clone());
		const yaw = cl(Math.atan2(loc.x, loc.z), -0.75, 0.75); const head = B.Head.getWorldPosition(new THREE.Vector3()); const pitch = cl(Math.atan2(head.y - p.look.y, Math.hypot(loc.x, loc.z) * a.root.scale.x + 1e-3) * 0.6, -0.35, 0.35);
		R('Head', pitch, yaw * 0.65); R('Torso', 0, yaw * 0.25);
	}
	// 5: face = expression ⊕ preset face ⊕ lip sync, blink on its own clock
	const e = EXPR[p.ex] ?? EXPR.neutral; const w: Morph = {};
	for (const k of MORPH) w[k] = Math.max(e[k] ?? 0, c.face[k] ?? 0);
	if (p.talk && p.mouth >= 0) { w.mouth_open = 0.08 + p.mouth * 0.82; w.mouth_O = Math.max(w.mouth_O * 0.5, p.mouth > 0.6 ? (p.mouth - 0.6) * 1.2 : 0); w.mouth_smile *= 0.6; w.mouth_frown *= 0.7; }
	if (p.blink && p.ex !== 'sleep') w.blink = 1;
	for (const m of a.glb.morph) { const d = m.morphTargetDictionary!, inf = m.morphTargetInfluences!; for (const k of MORPH) if (d[k] !== undefined) inf[d[k]] = cl(w[k]); }
	// 6: ground solve
	a.body.position.set(0, 0, 0);
	if (AIR.has(act)) return;
	a.root.updateMatrixWorld(true);
	const v = new THREE.Vector3(); let lo = Infinity; const rootY = a.root.position.y; const sc = a.root.scale.y;
	for (const s of ['L_', 'R_']) {
		const f = B[s + 'Foot']; if (f) lo = Math.min(lo, f.getWorldPosition(v).y - rootY - a.glb.footY0 * sc);
	}
	if (act === 'kneel' || act === 'crouch' || act === 'land' || act === 'revere' || act === 'slide' || act === 'strike') { // knees/toes touch: exact lowest skinned vertex
		const bb = new THREE.Box3(); a.body.traverse((o) => { const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh || o.userData.noStyle) return; m.computeBoundingBox(); bb.union(m.boundingBox!.clone().applyMatrix4(m.matrixWorld)); });
		if (!bb.isEmpty()) lo = Math.min(lo, bb.min.y - rootY);
	}
	if (isFinite(lo) && act !== 'sit') // sitting actors are placed by their seat height (o.y)
		 a.body.position.y = -lo / sc;
}
