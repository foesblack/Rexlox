import { createElement, type FC } from 'react';
import { renderToString } from 'react-dom/server';
import * as THREE from 'three';
import { H, TL } from '../engine';
import { S01 } from '../scenes3d/S01';
import { S02 } from '../scenes3d/S02';
import { S03 } from '../scenes3d/S03';
import { S04 } from '../scenes3d/S04';
import { S05 } from '../scenes3d/S05';
import { S06 } from '../scenes3d/S06';
import { S07 } from '../scenes3d/S07';
import { S08 } from '../scenes3d/S08';
import { S09 } from '../scenes3d/S09';
import { S10 } from '../scenes3d/S10';
import { CAPTURE } from '../scenes3d/common3d';
import { cameraAt } from '../three/camera';
import { otsShoulderAt, plansReport } from '../three/director';
import { CAPTION_RECT, evaluateFrame, makeCamera, project, kinOfCast, RULES, type Violation } from '../three/framing';
import { contrast, FOCUS, UI_LABEL_PX, UI_TEXT_PAIRS } from '../three/adminUI';
import { insertBox } from '../three/Stage3D';
import { kinematics, pointOBB, rayOBB, type OBB } from '../three/kinematics';
import { cheatOf } from '../three/performer';

/**
 * Numeric checker (no render, no browser): for every frame of every 3D scene it
 * captures the scene's inputs, computes the FINAL camera (director → clearance
 * → spring arm → shake, camera.ts) and checks framing, occlusion, clearance,
 * OTS shoulder, caption/UI, contacts, UI state timing and planted feet.
 */

const SCENES: Record<string, FC> = { S01, S02, S03, S04, S05, S06, S07, S08, S09, S10 };

type Agg = { shot: string; rule: string; first: number; worst: number; worstFrame: number; count: number; who?: string; occluder?: string; detail?: string; excepted?: boolean };

/** Smaller = worse for these rules (distances / shares); larger = worse for the others. */
const LOWER_IS_WORSE = new Set(['clearance', 'face-turned', 'face-margin', 'landmark-occluded', 'ots-shoulder-not-edge', 'panel-label-small', 'panel-clearance']);

export const run = (only: string[] = []) => {
	const report: { scene: string; frames: number; shots: number; violations: Agg[]; exceptions: { shot: string; rule: string; from: number; to: number; reason: string }[]; contacts: unknown[]; ui: unknown[]; feet: unknown[]; penetration: unknown[]; plans: { shot: string; note: string; clean: boolean }[]; panelStats: Record<string, { maxAngle: number; minPx: number; maxHidden: number; minGap: number }>; shotInfo: { id: string; s: number; e: number; framing: string; mode: string; speakers: string[] }[]; uiLabelPx: Record<string, number> }[] = [];
	for (const sc of TL.scenes) {
		if (only.length && !only.includes(sc.id)) continue;
		const Scene = SCENES[sc.id];
		const len = sc.end - sc.start;
		const aggs = new Map<string, Agg>();
		const footState = new Map<string, { x: number; z: number; max: number; from: number }>();
		const prevPos = new Map<string, [number, number]>();
		const prevY = new Map<string, number>();
		const prevHip = new Map<string, number>();
		const feet: { who: string; foot: string; from: number; to: number; slip: number }[] = [];
		const ground: { who: string; foot: string; frame: number; depth: number }[] = [];
		const pen = new Map<string, { a: string; b: string; first: number; worst: number; count: number }>();
		let shotsN = 0;
		let exceptions: { shot: string; rule: string; from: number; to: number; reason: string }[] = [];
		const uiPx = new Map<string, { px: number; frame: number }>();
		const panelStats: Record<string, { maxAngle: number; minPx: number; maxHidden: number; minGap: number }> = {};
		let shotInfo: { id: string; s: number; e: number; framing: string; mode: string; speakers: string[] }[] = [];
		let contacts: { id: string; frame: number; dist: number; ok: boolean }[] = [];
		let ui: { frame: number; state: string; contact: string; ok: boolean; delta: number }[] = [];
		const add = (shot: string, f: number, v: Violation, excepted: boolean) => {
			const key = `${shot}|${v.rule}|${v.who ?? ''}`;
			const a = aggs.get(key);
			const worse = (x: number, y: number) => (LOWER_IS_WORSE.has(v.rule) ? x < y : x > y);
			if (!a) aggs.set(key, { shot, rule: v.rule, first: f, worst: v.value, worstFrame: f, count: 1, who: v.who, occluder: v.occluder, detail: v.detail, excepted });
			else {
				a.count++;
				if (worse(v.value, a.worst)) {
					a.worst = v.value;
					a.worstFrame = f;
					a.occluder = v.occluder ?? a.occluder;
					a.detail = v.detail ?? a.detail;
				}
			}
		};
		for (let f = 0; f < len; f++) {
			CAPTURE.scene = sc;
			CAPTURE.f = f;
			CAPTURE.out = null;
			renderToString(createElement(Scene));
			const out = CAPTURE.out!;
			if (f === 0) {
				shotsN = out.shots.length;
				shotInfo = out.shots.map((s) => ({ id: s.id, s: s.s, e: s.e, framing: s.framing, mode: s.fixed ? 'fixed' : s.anchor ? 'anchor' : s.track ? 'track' : ['CLOSE', 'MEDIUM 3/4', 'TWO-SHOT', 'OTS'].includes(s.framing) ? 'director' : 'authored', speakers: [] }));
				exceptions = out.shots.flatMap((s) => (s.exceptions ?? []).map((x) => ({ shot: s.id, rule: x.rule, from: x.from === undefined ? s.s : -1, to: x.to === undefined ? s.e : -1, reason: x.reason })));
				for (const x of exceptions) {
					const s = out.shots.find((y) => y.id === x.shot)!;
					const ex = s.exceptions!.find((y) => y.rule === x.rule && y.reason === x.reason)!;
					x.from = ex.from === undefined ? s.s : resolveRef(ex.from);
					x.to = ex.to === undefined ? s.e : resolveRef(ex.to);
				}
				contacts = (out.checks.contacts ?? []).map((c) => ({ id: c.id, frame: c.frame, dist: NaN, ok: false }));
				ui = (out.checks.ui ?? []).map((u) => {
					const c = (out.checks.contacts ?? []).find((x) => x.id === u.contact);
					const delta = c ? u.frame - c.frame : 999;
					return { frame: u.frame, state: u.state, contact: u.contact, ok: Math.abs(delta) <= 1, delta };
				});
			}
			const anchors = Object.fromEntries(Object.entries(out.anchors).filter(([k]) => !(k in out.inserts)));
			const cam = cameraAt(out.shots, f, out.cast, out.ctx, anchors, out.world);
			const shot = cam.shot;
			const sp = out.ctx.speechAt(f);
			const plan = plansReport().get(`${sc.id}:${shot.id}`) as { kind?: string; shoulder?: string } | null | undefined;
			const except = out.ctx.exceptAt(shot, f);
			// A UI insert covers the whole picture: without a written exception the speaker is not visible.
			const insertOn = !!(shot.anchor && out.inserts[shot.anchor]);
			const kin = kinOfCast(out.cast, out.ctx.specs);
			// Under a full-screen insert the 3D picture is covered: only the insert itself is checked
			// (above the caption band, label size) and whether the speaker is hidden.
			const vs: Violation[] = [];
			if (insertOn) {
				const ib = insertBox(out.inserts[shot.anchor!]);
				if (sp.caption && ib.bottom / H > CAPTION_RECT.y0 && !except.includes('ui')) vs.push({ rule: 'ui-over-caption', value: ib.bottom / H, detail: 'insert layar penuh' });
				const px1080 = (Math.min(UI_LABEL_PX.cmd, UI_LABEL_PX.status) * ib.labelScale) / 2;
				if (px1080 < 24) vs.push({ rule: 'ui-label-small', value: px1080, detail: 'insert layar penuh (px @1080p)' });
				if (sp.speaker && !except.includes('speaker')) vs.push({ rule: 'speaker-under-insert', value: 1, who: sp.speaker });
			} else vs.push(...evaluateFrame({ cam, kin, world: out.world, speaker: sp.speaker, captionOn: sp.caption, otsShoulder: otsShoulderAt(plan, f) ?? shot.ots?.shoulder ?? null, except, headroom: ['INSERT', 'POV', 'TRACK'].includes(shot.framing) ? undefined : out.ctx.headroom, crowd: out.ctx.crowd, wide: shot.framing === 'WIDE' }).v); // INSERT frames an object, POV sits at the viewer's head, TRACK follows an action from behind: no head rules
			for (const v of vs) add(shot.id, f, v, false);
			// Admin-panel shots: face of the panel to camera, in frame, label size, button/status unobstructed, camera gap.
			const pspec = (out.checks.panels ?? []).find((x) => x.shot === shot.id);
			const pan = out.world.find((w) => w.name === 'uiPanel');
			if (pspec && pan && !insertOn) {
				const c3 = makeCamera(cam);
				const cp = c3.position.clone();
				const k = (2 * pan.h[0]) / 1280;
				const at = (x: number, y: number) => pan.c.clone().addScaledVector(pan.ax[0], (x - 640) * k).addScaledVector(pan.ax[1], (FOCUS.h / 2 - y) * k);
				const view = pan.c.clone().sub(cp).normalize();
				const ang = (Math.acos(Math.min(1, Math.max(-1, -view.dot(pan.ax[2])))) * 180) / Math.PI;
				const st = (panelStats[shot.id] ??= { maxAngle: 0, minPx: Infinity, maxHidden: 0, minGap: Infinity });
				st.maxAngle = Math.max(st.maxAngle, +ang.toFixed(1));
				if (ang > pspec.maxAngle) add(shot.id, f, { rule: 'panel-angle', value: ang, detail: `sudut kamera ke normal panel (°), batas ${pspec.maxAngle}` }, false);
				const corners = [at(0, 0), at(1280, 0), at(0, FOCUS.h), at(1280, FOCUS.h)].map((p) => project(c3, p));
				const offs = corners.filter((q) => !q.inFront || q.x < 0 || q.x > 1 || q.y < 0 || q.y > 1).length;
				if (offs) add(shot.id, f, { rule: 'panel-offscreen', value: offs, detail: 'sudut panel di luar bingkai' }, false);
				const l = project(c3, at(0, FOCUS.h / 2));
				const r = project(c3, at(1280, FOCUS.h / 2));
				const px = ((pan.labelPx ?? UI_LABEL_PX.status) * Math.abs(r.x - l.x) * 1920) / 1280;
				st.minPx = Math.min(st.minPx, +px.toFixed(1));
				if (px < pspec.minPx) add(shot.id, f, { rule: 'panel-label-small', value: px, detail: `label terkecil px @1080p, batas ${pspec.minPx}` }, false);
				const gap = pointOBB(cp, pan);
				st.minGap = Math.min(st.minGap, +gap.toFixed(2));
				if (gap < RULES.camClearance) add(shot.id, f, { rule: 'panel-clearance', value: gap, occluder: 'uiPanel' }, false);
				// Button label (not the pressed end) + status bar sampled on a grid; a body part or prop between the camera and a sample hides it.
				if (pspec.clearFrom === undefined || f >= pspec.clearFrom) {
					const B = FOCUS.button;
					const S = FOCUS.status;
					const samples: THREE.Vector3[] = [];
					for (let i = 0; i < 7; i++)
						for (let j = 0; j < 3; j++) {
							samples.push(at(FOCUS.cx - 260 + (520 * i) / 6, B.y0 + 40 + ((B.y1 - B.y0 - 80) * j) / 2)); // button LABEL (the arm presses the button's end)
							samples.push(at(S.x0 + 30 + ((S.x1 - S.x0 - 60) * i) / 6, S.y0 + 30 + ((S.y1 - S.y0 - 60) * j) / 2)); // status bar (icon + text)
						}
					const occ: { name: string; b: OBB }[] = [];
					for (const [who, kk] of Object.entries(kin)) for (const b of kk.parts) occ.push({ name: `${who}.${b.name}`, b });
					for (const b of out.world) if (b !== pan) occ.push({ name: b.name, b });
					let hidden = 0;
					let by = '';
					for (const p of samples) {
						const d = p.clone().sub(cp);
						const dist = d.length();
						d.divideScalar(dist);
						for (const o of occ) {
							const t = rayOBB(cp, d, o.b);
							if (t < dist - 0.02) {
								hidden++;
								by = o.name;
								break;
							}
						}
					}
					st.maxHidden = Math.max(st.maxHidden, +(hidden / samples.length).toFixed(3));
					if (hidden) add(shot.id, f, { rule: 'panel-info-occluded', value: hidden / samples.length, occluder: by, detail: 'bagian tombol/status tertutup' }, false);
				}
				// The character beside the panel: eyes + mouth readable, face margins (same rules as a speaker).
				if (pspec.face) {
					const fv = evaluateFrame({ cam, kin, world: out.world, speaker: pspec.face, captionOn: sp.caption, otsShoulder: null, except: [] }).v;
					for (const v of fv) if (['face-turned', 'landmark-offscreen', 'landmark-occluded', 'landmark-under-caption', 'face-margin'].includes(v.rule) && !vs.some((x) => x.rule === v.rule && x.who === v.who)) add(shot.id, f, { ...v, rule: `panel-${v.rule}` }, false);
				}
			}
			// Acting: silent mouths, listeners' eyelines.
			const acting = out.checks.acting ?? { listeners: out.members.filter((x) => ['REXLOX', 'AYAH', 'IBU'].includes(x.who)).map((x) => x.who) };
			{
				const lines = TL.dialogues.filter((d) => d.scene === sc.id).map((d) => ({ who: d.speaker, s: d.startFrame - sc.start, e: d.startFrame - sc.start + d.durationFrames }));
				for (const [who, c] of Object.entries(out.cast)) {
					if (c.visible <= 0 || c.face.mouth <= 0.06) continue;
					if (lines.some((l) => l.who === who && f >= l.s - 2 && f < l.e + 2)) continue;
					add(shot.id, f, { rule: 'mouth-without-speech', value: c.face.mouth, who }, false);
				}
				const cur = lines.find((l) => f >= l.s && f < l.e);
				if (cur && kin[cur.who])
					for (const who of acting.listeners) {
						if (who === cur.who || !kin[who]) continue;
						const m = out.members.find((x) => x.who === who);
						let lk: unknown = 'speaker';
						let since = cur.s;
						for (const [k, v] of m?.look ?? []) if (k <= f) {
							lk = v;
							since = Math.max(since, k);
						}
						if (lk !== 'speaker' && lk !== cur.who) continue; // directed at an object / someone else on purpose
						if (except.includes('listener')) continue; // written exception for this shot range
						if (f - since < 16) continue; // a gaze shift in progress: eyes lead, the head (and for big turns the body) follows within ~16 frames
						// about to step off: the performer turns toward a coming walk 16 frames ahead (anticipation)
						{
							const now = out.cast[who].pose;
							const soon = out.ctx.castAt(Math.min(f + 16, len - 1))[who]?.pose;
							if (soon && Math.hypot(soon.x - now.x, soon.z - now.z) > 0.02) continue;
							// …or just stepped (still settling out of the walk's facing)
							const before = out.ctx.castAt(Math.max(0, f - 16))[who]?.pose;
							if (before && Math.hypot(before.x - now.x, before.z - now.z) > 0.02) continue;
						}
						const k = kin[who];
						// measured against the same cheated point the performer looks at
						const dd = Math.hypot(out.cast[cur.who].pose.x - out.cast[who].pose.x, out.cast[cur.who].pose.z - out.cast[who].pose.z);
						// toward the partner's body position (what the performer aims at), not the mouth: a bending partner
						// moves the mouth far from where the eyeline is directed
						const pp = out.cast[cur.who].pose;
						// from the listener's body position too (a crouching head can sit right beside the partner)
						const me = out.cast[who].pose;
						const to = new THREE.Vector3(pp.x - me.x, 0, pp.z + (m ? cheatOf(m, dd) : 0) - me.z).normalize();
						const fn = k.faceN.clone().setY(0).normalize();
						// the eyes add up to ~35° on top of the head (lookX ±1)
						const ang = (Math.acos(Math.max(-1, Math.min(1, fn.dot(to)))) * 180) / Math.PI - 35 * Math.min(1, Math.abs(out.cast[who].face.lookX));
						if (ang > 25) add(shot.id, f, { rule: 'listener-not-looking', value: ang, who, detail: `ke ${cur.who}: sisa sudut setelah mata (°)` }, false);
					}
			}
			// No body part crosses the panel, except the pressing arm inside its written windows.
			for (const panB of out.world.filter((w) => w.name === 'uiPanel')) {
				for (const [who, kk] of Object.entries(kin))
					for (const part of kk.parts) {
						if ((out.checks.panelTouch ?? []).some((x) => x.who === who && x.part === part.name && x.windows.some(([a, b]) => f >= a && f <= b))) continue;
						if (!obbOverlap(part, panB, 0)) continue;
						const key = `panelbody|${who}.${part.name}`;
						const a = aggs.get(key);
						if (!a) aggs.set(key, { shot: shot.id, rule: 'panel-body-intersect', first: f, worst: 1, worstFrame: f, count: 1, who: `${who}.${part.name}`, occluder: 'uiPanel' });
						else a.count++;
					}
			}
			// World panel label size (px at 1080p) in shots where the UI state must be read.
			if (!insertOn && shot.ui) {
				const c3 = makeCamera(cam);
				let best = uiPx.get(shot.id) ?? { px: 0, frame: f };
				for (const b of out.world.filter((w) => w.name === 'uiPanel')) {
					const l = project(c3, b.c.clone().addScaledVector(b.ax[0], -b.h[0]));
					const r = project(c3, b.c.clone().addScaledVector(b.ax[0], b.h[0]));
					if (!l.inFront || !r.inFront) continue;
					const px = ((b.labelPx ?? UI_LABEL_PX.status) * Math.abs(r.x - l.x) * 1920) / 1280;
					if (px > best.px) best = { px, frame: f };
				}
				uiPx.set(shot.id, best);
			}

			// Contacts at their impact frame.
			for (const c of out.checks.contacts ?? []) {
				if (c.frame !== f) continue;
				const k = kin[c.who];
				const rec = contacts.find((x) => x.id === c.id)!;
				if (!k) continue;
				const pick = (a: THREE.Vector3, b: THREE.Vector3) => {
					const ta = new THREE.Vector3(...c.target(out.cast, [a.x, a.y, a.z]));
					const tb = new THREE.Vector3(...c.target(out.cast, [b.x, b.y, b.z]));
					return a.distanceTo(ta) <= b.distanceTo(tb) ? { p: a, t: ta } : { p: b, t: tb };
				};
				if (c.part === 'armL' || c.part === 'armR') {
					const arm = k.parts.find((b) => b.name === c.part)!;
					const tgt = new THREE.Vector3(...c.target(out.cast, [arm.c.x, arm.c.y, arm.c.z]));
					rec.dist = pointOBB(tgt, arm);
					rec.ok = rec.dist <= (c.tol ?? RULES.contactTol);
					continue;
				}
				const pt = c.part === 'anyHand' ? pick(k.handL, k.handR) : c.part === 'anyFoot' ? pick(k.footL, k.footR) : null;
				const p = pt ? pt.p : k[c.part as 'handL'];
				const t = pt ? pt.t : new THREE.Vector3(...c.target(out.cast, [p.x, p.y, p.z]));
				rec.dist = p.distanceTo(t);
				rec.ok = rec.dist <= (c.tol ?? RULES.contactTol);
			}

			// Planted feet: slip while in contact, and no foot below the ground.
			for (const [who, k] of Object.entries(kin)) {
				const c = out.cast[who];
				const gy = c.pose.y;
				// Planted-foot slip is a WALKING rule: only frames where the character travels (standing turns are not steps).
				const py = prevY.get(who);
				prevY.set(who, c.pose.y);
				// Rising or falling (a hop, a jump, a climb): the base height is not a surface.
				// …or dropping fast (a dive / duck: hips fall > 0.08 in one frame) — a transition, not a stance
				const ph = prevHip.get(who);
				prevHip.set(who, c.pose.hipY);
				const airborne = (py !== undefined && Math.abs(c.pose.y - py) > 0.002) || (ph !== undefined && Math.abs(c.pose.hipY - ph) > 0.08);
				const pp = prevPos.get(who);
				prevPos.set(who, [c.pose.x, c.pose.z]);
				const walking = !!pp && Math.hypot(c.pose.x - pp[0], c.pose.z - pp[1]) > 0.002 && Math.abs(c.pose.lean) < 0.6 && c.pose.hipY > -0.25;
				for (const [fname, fp] of [
					['L', k.footL],
					['R', k.footR],
				] as const) {
					const key = `${who}.${fname}`;
					const h = fp.y - gy;
					if (h < -RULES.groundTol - 0.02 && c.pose.hipY > -0.3 && !airborne) ground.push({ who, foot: fname, frame: f, depth: -h });
					const contact = walking && !airborne && Math.abs(h) <= RULES.groundTol;
					const st = footState.get(key);
					if (contact) {
						if (!st) footState.set(key, { x: fp.x, z: fp.z, max: 0, from: f });
						else st.max = Math.max(st.max, Math.hypot(fp.x - st.x, fp.z - st.z));
					} else if (st) {
						if (st.max > RULES.footSlipMax) feet.push({ who, foot: fname, from: st.from, to: f, slip: st.max });
						footState.delete(key);
					}
				}
			}

			// Interpenetration (report): body parts vs set/prop boxes and other characters.
			const intended = out.checks.intended ?? [];
			const owners = Object.entries(kin);
			for (const [who, k] of owners) {
				for (const part of k.parts) {
					for (const w of out.world) {
						if (w.name === 'uiPanel') continue;
						if (intended.some((x) => x.who === who && x.part === part.name && w.name.startsWith(x.with) && f >= x.from && f < x.to)) continue;
						if (obbOverlap(part, w)) {
							const key = `${who}.${part.name}|${w.name}`;
							const e = pen.get(key);
							if (!e) pen.set(key, { a: `${who}.${part.name}`, b: w.name, first: f, worst: f, count: 1 });
							else e.count++;
						}
					}
				}
			}
			for (let i = 0; i < owners.length; i++)
				for (let j = i + 1; j < owners.length; j++)
					for (const a of owners[i][1].parts)
						for (const b of owners[j][1].parts) {
							if (!obbOverlap(a, b)) continue;
							const key = `${owners[i][0]}.${a.name}|${owners[j][0]}.${b.name}`;
							const e = pen.get(key);
							if (!e) pen.set(key, { a: `${owners[i][0]}.${a.name}`, b: `${owners[j][0]}.${b.name}`, first: f, worst: f, count: 1 });
							else e.count++;
						}
		}
		// Written exceptions are applied per frame (evaluateFrame skips the excepted rules), so every
		// aggregated entry here is a real violation.
		for (const [id, u] of uiPx) if (u.px < 24 && !exceptions.some((x) => x.shot === id && x.rule === 'ui-label')) aggs.set(`${id}|ui-label-small`, { shot: id, rule: 'ui-label-small', first: u.frame, worst: u.px, worstFrame: u.frame, count: 1, detail: 'panel dunia: label status terbesar dalam shot (px @1080p)' });
		// Feet below the surface they stand on (aggregated runs per character/foot).
		for (const gr of ground) {
			const key = `ground|${gr.who}.${gr.foot}`;
			const a = aggs.get(key);
			if (!a) aggs.set(key, { shot: shotInfo.find((x) => gr.frame >= x.s && gr.frame < x.e)?.id ?? '-', rule: 'foot-below-ground', first: gr.frame, worst: gr.depth, worstFrame: gr.frame, count: 1, who: `${gr.who}.${gr.foot}` });
			else {
				a.count++;
				if (gr.depth > a.worst) {
					a.worst = gr.depth;
					a.worstFrame = gr.frame;
				}
			}
		}
		const viol = [...aggs.values()];
		const plans = [...plansReport().entries()].filter(([k]) => k.startsWith(`${sc.id}:`)).map(([k, p]) => ({ shot: k.split(':')[1], note: p ? (p as { note: string }).note : 'authored', clean: p ? (p as { clean: boolean }).clean : true }));
		report.push({ scene: sc.id, frames: len, shots: shotsN, violations: viol, exceptions, contacts, ui, feet, penetration: [...pen.values()].sort((a, b) => b.count - a.count), plans, panelStats, shotInfo, uiLabelPx: Object.fromEntries([...uiPx].map(([k, v]) => [k, +v.px.toFixed(1)])) });
	}
	return report;
};

const resolveRef = (r: number | string): number => {
	if (typeof r === 'number') return r;
	const m = r.match(/^(line|lineEnd|event|eventEnd):([A-Za-z0-9_]+)([+-]\d+)?$/);
	if (!m) return 0;
	const off = m[3] ? Number(m[3]) : 0;
	const start = TL.scenes.find((s) => s.id === CAPTURE.scene!.id)!.start;
	if (m[1] === 'line' || m[1] === 'lineEnd') {
		const d = TL.dialogues.find((x) => x.id === m[2])!;
		return (m[1] === 'line' ? d.startFrame : d.startFrame + d.durationFrames) - start + off;
	}
	const e = TL.events[m[2]];
	return (m[1] === 'event' ? e.start : e.end) - start + off;
};

/** OBB–OBB overlap (separating axis theorem, 15 axes) with a small tolerance. */
const obbOverlap = (a: OBB, b: OBB, tol = 0.02): boolean => {
	const axes: THREE.Vector3[] = [...a.ax, ...b.ax];
	for (const u of a.ax) for (const v of b.ax) {
		const c = new THREE.Vector3().crossVectors(u, v);
		if (c.lengthSq() > 1e-8) axes.push(c.normalize());
	}
	const d = b.c.clone().sub(a.c);
	for (const ax of axes) {
		const ra = a.h[0] * Math.abs(a.ax[0].dot(ax)) + a.h[1] * Math.abs(a.ax[1].dot(ax)) + a.h[2] * Math.abs(a.ax[2].dot(ax));
		const rb = b.h[0] * Math.abs(b.ax[0].dot(ax)) + b.h[1] * Math.abs(b.ax[1].dot(ax)) + b.h[2] * Math.abs(b.ax[2].dot(ax));
		if (Math.abs(d.dot(ax)) > ra + rb - tol) return false;
	}
	return true;
};

export { kinematics };

/** Debug: one member's pose at a scene frame. */
export const debugPose = (scene: string, f: number, who: string) => {
	const sc = TL.scenes.find((s) => s.id === scene)!;
	CAPTURE.scene = sc;
	CAPTURE.f = f;
	renderToString(createElement(SCENES[scene]));
	const c = CAPTURE.out!.cast[who];
	const k = kinematics(CAPTURE.out!.ctx.specs[who], c.pose, c.visible);
	return { headTop: +k.headTop.y.toFixed(3), pose: c.pose, footL: k.footL.toArray().map((v) => +v.toFixed(3)), footR: k.footR.toArray().map((v) => +v.toFixed(3)), handL: k.handL.toArray().map((v) => +v.toFixed(3)), handR: k.handR.toArray().map((v) => +v.toFixed(3)) };
};
export const debugPlans = () => [...plansReport().entries()].map(([k, p]) => ({ k, note: (p as { note?: string } | null)?.note, bad: (p as { bad?: number } | null)?.bad, tried: (p as { tried?: unknown } | null)?.tried }));

/** Contrast of every text/background pair of the admin UI (≥ 4.5 : 1). */
export const contrastReport = () => UI_TEXT_PAIRS.map(([name, fg, bg]) => ({ name, fg, bg, ratio: +contrast(fg, bg).toFixed(2), ok: contrast(fg, bg) >= 4.5 }));

/** Debug: signed distance (along the panel normal) of each arm-block corner to the uiPanel plane, per part. */
export const debugPanel = (scene: string, f: number, who: string) => {
	const sc = TL.scenes.find((s) => s.id === scene)!;
	CAPTURE.scene = sc;
	CAPTURE.f = f;
	renderToString(createElement(SCENES[scene]));
	const out = CAPTURE.out!;
	const pan = out.world.find((w) => w.name === 'uiPanel')!;
	const c = out.cast[who];
	const k = kinematics(out.ctx.specs[who], c.pose, c.visible);
	const res: Record<string, string> = {};
	for (const part of k.parts) {
		let mn = Infinity;
		let inside = false;
		for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
			const p = part.c.clone().addScaledVector(part.ax[0], sx * part.h[0]).addScaledVector(part.ax[1], sy * part.h[1]).addScaledVector(part.ax[2], sz * part.h[2]);
			const d = p.clone().sub(pan.c);
			const dn = d.dot(pan.ax[2]);
			if (dn < mn) {
				mn = dn;
				inside = Math.abs(d.dot(pan.ax[0])) <= pan.h[0] && Math.abs(d.dot(pan.ax[1])) <= pan.h[1];
			}
		}
		res[part.name] = `${mn.toFixed(3)}${inside ? ' (di dalam bidang panel)' : ''}`;
		if (part.name === 'armR')
			for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
				const p = part.c.clone().addScaledVector(part.ax[0], sx * part.h[0]).addScaledVector(part.ax[1], sy * part.h[1]).addScaledVector(part.ax[2], sz * part.h[2]);
				const d = p.clone().sub(pan.c);
				res[`c${sx}${sy}${sz}`] = `n ${d.dot(pan.ax[2]).toFixed(3)} u ${d.dot(pan.ax[0]).toFixed(2)} v ${d.dot(pan.ax[1]).toFixed(2)}`;
			}
	}
	return { armRFwd: +c.pose.armRFwd.toFixed(3), armROut: +c.pose.armROut.toFixed(3), twist: +c.pose.twist.toFixed(3), yaw: +c.pose.yaw.toFixed(3), res };
};

/** Debug: listener eyeline at a frame — body yaw, face yaw, cheated target yaw, eye offset (lookX), residual (°). */
export const debugLook = (scene: string, f: number, who: string, to: string) => {
	const sc = TL.scenes.find((s) => s.id === scene)!;
	CAPTURE.scene = sc;
	CAPTURE.f = f;
	renderToString(createElement(SCENES[scene]));
	const out = CAPTURE.out!;
	const kin = Object.fromEntries(Object.entries(out.cast).map(([k, c]) => [k, kinematics(out.ctx.specs[k], c.pose, c.visible)]));
	const k = kin[who];
	const m = out.members.find((x) => x.who === who);
	const head = k.eyeR.clone().add(k.eyeL).multiplyScalar(0.5);
	const tp = out.cast[to].pose;
	const me = out.cast[who].pose;
	const tgt = new THREE.Vector3(tp.x - me.x, 0, tp.z + (m ? cheatOf(m, Math.hypot(tp.x - me.x, tp.z - me.z)) : 0) - me.z).normalize();
	const fn = k.faceN.clone().setY(0).normalize();
	const deg = (v: THREE.Vector3) => +((Math.atan2(v.x, v.z) * 180) / Math.PI).toFixed(1);
	const ang = (Math.acos(Math.max(-1, Math.min(1, fn.dot(tgt)))) * 180) / Math.PI;
	const c = out.cast[who];
	return { body: +((c.pose.yaw * 180) / Math.PI).toFixed(1), face: deg(fn), target: deg(tgt), lookX: +c.face.lookX.toFixed(2), residual: +(ang - 35 * Math.min(1, Math.abs(c.face.lookX))).toFixed(1), pos: [+c.pose.x.toFixed(2), +c.pose.z.toFixed(2)], toPos: [+out.cast[to].pose.x.toFixed(2), +out.cast[to].pose.z.toFixed(2)], head: head.toArray().map((v) => +v.toFixed(2)), mouth: kin[to].mouth.toArray().map((v) => +v.toFixed(2)), cheat: m ? cheatOf(m) : 0 };
};
