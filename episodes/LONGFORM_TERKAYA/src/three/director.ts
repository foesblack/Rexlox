import { Easing } from 'remotion';
import type { CharacterSpec } from '../master';
import type { CamOut, ResolvedShot } from './camera';
import { authoredCamera, finalizeCamera } from './camera';
import { evaluateFrame, kinOfCast, makeCamera, screenArea } from './framing';
import type { OBB } from './kinematics';
import type { CastFrame } from './performer';
import type { V3 } from './shotTypes';
import { MAIN_CAST as MAIN } from '../npc/cast';

/**
 * Camera director (production direction, 22 Nov 2026).
 *
 * Character shots (CLOSE, MEDIUM 3/4, TWO-SHOT, OTS) are PLANNED ONCE per shot
 * from the live performance and then played with one eased move. Planning
 * tests every candidate on the shot's frames with the SAME rules as the
 * numeric checker (framing.ts) applied to the FINAL camera (after character
 * clearance and the spring arm, camera.ts):
 *   speaker eyes + mouth visible and facing the lens, face margins 5 % / 6 %,
 *   camera clearance 0.25 head widths, OTS shoulder ≤ 20 % on a frame edge,
 *   no landmark under the caption.
 * Candidate order follows the direction: same side shifted → same side raised →
 * wider → a clean medium three-quarter. The authored side of the 180° line is
 * never mirrored.
 */

export type DirectorCtx = {
	key: string;
	castAt: (fr: number) => Record<string, CastFrame>;
	specs: Record<string, CharacterSpec>;
	worldAt: (fr: number) => OBB[];
	speechAt: (fr: number) => { speaker: string | null; caption: boolean };
	exceptAt: (shot: ResolvedShot, fr: number) => string[];
	/** Scene opt-ins of the framing rules (framing.ts FrameInput.headroom / crowd). */
	headroom?: string[];
	crowd?: number;
};

const EASE = Easing.inOut(Easing.cubic);
const wrapA = (x: number) => (Number.isFinite(x) ? x - Math.PI * 2 * Math.floor((x + Math.PI) / (Math.PI * 2)) : 0);
const SIZE: Record<string, number> = { CLOSE: 1.8, 'MEDIUM 3/4': 2.5, 'TWO-SHOT': 2.7, OTS: 2.2 };
const MAX_TURN = 0.66;

type OrbitPlan = { kind: 'orbit'; who: string[]; az: number; drift: number; dist: number; V: number; lift: number; fov: number; /** look raised by ly·V (head lower in frame) */ ly?: number };
/** Repair of a hand-written camera: orbit about its look point on the same side (da), raise, pull back, tilt. */
type AuthPlan = { kind: 'auth'; da: number; lift: number; k: number; ly: number };
type OtsPlan = { kind: 'ots'; shoulder: string; face: string; side: number; back: number; offset: number; lift: number; fov: number; /** camera height from the face's eye line (not the taller head) */ eye?: boolean; /** pan (rad) of the look direction away from the shoulder: face on the far third, shoulder cut by the edge */ aim?: number };
type AnyPlan = OrbitPlan | OtsPlan | AuthPlan;
type Plan = AnyPlan & { score: number; clean: boolean; note: string; bad?: number; tried?: { note: string; bad: number; total: number; why: string }[]; /** shot planned in two parts joined by an eased move */ split?: { at: number; a: Plan; b: Plan } };

const PLANS = new Map<string, Plan | null>();
export const plansReport = () => PLANS;

const headY = (c: CastFrame, who: string) => c.head[1] + (MAIN.includes(who) ? c.pose.hipY : 0);
const facingOf = (c: CastFrame) => c.pose.yaw + c.pose.twist + c.pose.headYaw;

const centreOf = (cast: Record<string, CastFrame>, who: string[]) => {
	let x = 0;
	let z = 0;
	let y = 0;
	let n = 0;
	for (const k of who) {
		const c = cast[k];
		if (!c) continue;
		x += c.pose.x;
		z += c.pose.z;
		y += headY(c, k);
		n++;
	}
	return n ? { x: x / n, z: z / n, y: y / n } : null;
};

/** How much other characters fill the frame in front of the subject (0 clear … 1 at the lens). */
export const foregroundBlock = (cam: V3, look: V3, fov: number, cast: Record<string, CastFrame>, skip: (k: string, c: CastFrame) => boolean): number => {
	const fx = look[0] - cam[0];
	const fy = look[1] - cam[1];
	const fz = look[2] - cam[2];
	const D = Math.hypot(fx, fy, fz) || 1;
	const ux = fx / D;
	const uy = fy / D;
	const uz = fz / D;
	const tanV = Math.tan(((fov / 2) * Math.PI) / 180);
	const tanH = tanV * (16 / 9);
	let sev = 0;
	for (const [k, c] of Object.entries(cast)) {
		if (c.visible <= 0 || skip(k, c)) continue;
		const hy = MAIN.includes(k) ? c.pose.hipY : 0;
		const pts: V3[] = [
			[c.head[0], c.head[1] + hy, c.head[2]],
			[c.pose.x, c.pose.y + 1.3 + hy, c.pose.z],
			[c.pose.x, c.pose.y + 0.5, c.pose.z],
		];
		for (const p of pts) {
			const vx = p[0] - cam[0];
			const vy = p[1] - cam[1];
			const vz = p[2] - cam[2];
			const a = vx * ux + vy * uy + vz * uz;
			if (a < 0.15 || a > D * 0.6) continue;
			const rx = uz;
			const rz = -ux;
			const lat = Math.abs(vx * rx + vz * rz) - 0.5;
			const up = Math.abs(vy - a * uy) - 0.5;
			if (lat < a * tanH * 0.85 && up < a * tanV * 0.9) sev = Math.max(sev, 1 - a / (D * 0.6));
		}
	}
	return sev;
};

const subjectsFor = (shot: ResolvedShot, start: Record<string, CastFrame>, speaker: string | null): string[] => {
	if (shot.subject) return (Array.isArray(shot.subject) ? shot.subject : [shot.subject]).filter((k) => start[k] && start[k].visible > 0);
	const want = shot.framing === 'TWO-SHOT' || shot.framing === 'OTS' ? 2 : 1;
	const near = MAIN.filter((k) => start[k] && start[k].visible > 0)
		.map((k) => ({ k, d: Math.hypot(start[k].pose.x - shot.look[0], start[k].pose.z - shot.look[2]) }))
		.filter((o) => o.d < (want === 2 ? 4.5 : 2.6))
		.sort((a, b) => a.d - b.d)
		.map((o) => o.k);
	// The speaker of the shot always belongs to its subjects.
	if (speaker && start[speaker] && start[speaker].visible > 0 && !near.includes(speaker)) near.unshift(speaker);
	if (near.length < want && near.length > 0) {
		const c = start[near[0]].pose;
		const others = MAIN.filter((k) => !near.includes(k) && start[k] && start[k].visible > 0)
			.map((k) => ({ k, d: Math.hypot(start[k].pose.x - c.x, start[k].pose.z - c.z) }))
			.filter((o) => o.d < 4.5)
			.sort((x, y) => x.d - y.d);
		for (const o of others) if (near.length < want) near.push(o.k);
	}
	if (want === 1 && speaker && near.includes(speaker)) return [speaker];
	return near.slice(0, want);
};

/** Raw camera of a plan at frame f (before clearance / spring arm). */
const cameraOfPlan = (plan: AnyPlan, shot: ResolvedShot, f: number, castAt: (fr: number) => Record<string, CastFrame>): { pos: V3; look: V3; fov: number } | null => {
	const t = EASE(Math.min(1, Math.max(0, (f - shot.s) / Math.max(1, shot.e - shot.s))));
	if (plan.kind === 'auth') {
		const a = authoredCamera(shot, f, castAt(f));
		const vx = a.pos[0] - a.look[0];
		const vz = a.pos[2] - a.look[2];
		const c = Math.cos(plan.da);
		const sn = Math.sin(plan.da);
		const look: V3 = [a.look[0], a.look[1] + plan.ly, a.look[2]];
		return { pos: [a.look[0] + (vx * c + vz * sn) * plan.k, a.look[1] + (a.pos[1] - a.look[1]) * plan.k + plan.lift, a.look[2] + (-vx * sn + vz * c) * plan.k], look, fov: a.fov };
	}
	const cast = castAt(f);
	if (plan.kind === 'ots') {
		const A = cast[plan.shoulder];
		const B = cast[plan.face];
		if (!A || !B) return null;
		const ux0 = B.pose.x - A.pose.x;
		const uz0 = B.pose.z - A.pose.z;
		const L = Math.hypot(ux0, uz0) || 1;
		const ux = ux0 / L;
		const uz = uz0 / L;
		const px = -uz * plan.side;
		const pz = ux * plan.side;
		const back = plan.back * (1.04 - 0.06 * t);
		const ay = headY(A, plan.shoulder);
		const by = headY(B, plan.face);
		const pos: V3 = [A.pose.x - ux * back + px * plan.offset, (plan.eye ? by : Math.max(ay, by)) + plan.lift, A.pose.z - uz * back + pz * plan.offset];
		let look: V3 = [B.pose.x, by - 0.15, B.pose.z];
		if (plan.aim) {
			// Rotate cam→face about the vertical so the shoulder (A) moves toward the frame edge.
			const vx = look[0] - pos[0];
			const vz = look[2] - pos[2];
			const ax = A.pose.x - pos[0];
			const az = A.pose.z - pos[2];
			const sgn = vx * az - vz * ax > 0 ? -1 : 1;
			const c = Math.cos(plan.aim * sgn);
			const sn = Math.sin(plan.aim * sgn);
			look = [pos[0] + vx * c - vz * sn, look[1], pos[2] + vx * sn + vz * c];
		}
		return { pos, look, fov: plan.fov };
	}
	// Smoothed subject centre: now + 5 and 10 frames ago (clamped to the shot).
	let x = 0;
	let y = 0;
	let z = 0;
	let n = 0;
	for (const fr of [f, Math.max(shot.s, f - 5), Math.max(shot.s, f - 10)]) {
		const ce = centreOf(castAt(fr), plan.who);
		if (!ce) continue;
		x += ce.x;
		y += ce.y;
		z += ce.z;
		n++;
	}
	if (!n) return null;
	x /= n;
	y /= n;
	z /= n;
	const d = plan.dist * (1.05 - 0.08 * t);
	const a = plan.az + plan.drift * 0.08 * t;
	return { pos: [x + Math.sin(a) * d, y + plan.lift, z + Math.cos(a) * d], look: [x, y - plan.V * (0.1 - (plan.ly ?? 0)), z], fov: plan.fov };
};

/** Score a plan on the shot's frames with the final-camera rules. */
const scorePlan = (plan: AnyPlan, shot: ResolvedShot, ctx: DirectorCtx, stride: number) => {
	let total = 0;
	let bad = 0;
	const why = new Map<string, number>();
	const frames: number[] = [];
	for (let fr = shot.s; fr < shot.e; fr += stride) frames.push(fr);
	if (frames[frames.length - 1] !== shot.e - 1) frames.push(shot.e - 1);
	for (const fr of frames) {
		const raw = cameraOfPlan(plan, shot, fr, ctx.castAt);
		if (!raw) return { total: 1e9, bad: 1e9, why: 'tanpa kamera' };
		const cast = ctx.castAt(fr);
		const world = ctx.worldAt(fr);
		const fin = finalizeCamera({ ...raw, shot } as CamOut, fr, cast, world);
		const sp = ctx.speechAt(fr);
		const r = evaluateFrame({
			cam: fin,
			kin: kinOfCast(cast, ctx.specs),
			world,
			speaker: sp.speaker,
			captionOn: sp.caption,
			otsShoulder: plan.kind === 'ots' ? plan.shoulder : shot.ots?.shoulder ?? null,
			except: ctx.exceptAt(shot, fr),
			headroom: ctx.headroom,
			crowd: ctx.crowd,
			wide: shot.framing === 'WIDE',
		});
		total += r.score;
		if (r.v.length) bad++;
		for (const v of r.v) why.set(`${v.rule}${v.occluder ? `:${v.occluder}` : ''}`, (why.get(`${v.rule}${v.occluder ? `:${v.occluder}` : ''}`) ?? 0) + 1);
	}
	return { total, bad, why: [...why.entries()].map(([k, n]) => `${k}×${n}`).join(' ') };
};

const planOnce = (shot: ResolvedShot, ctx: DirectorCtx): Plan | null => {
	const start = ctx.castAt(shot.s);
	const mid = Math.floor((shot.s + shot.e) / 2);
	const speaker = ctx.speechAt(mid).speaker ?? ctx.speechAt(shot.s).speaker;
	const fov = shot.fov ?? 30;
	const tanH = Math.tan(((fov / 2) * Math.PI) / 180);
	const stride = Math.max(1, Math.min(3, Math.floor((shot.e - shot.s) / 40)));
	const cands: { p: AnyPlan; note: string }[] = [];

	const orbitCands = (who: string[], framing: string, note: string) => {
		const c0 = centreOf(start, who);
		if (!c0) return;
		const azA = Math.atan2(shot.cam[0] - c0.x, shot.cam[2] - c0.z);
		let az = azA;
		let faceAz: number | null = null;
		let V = SIZE[framing] ?? 2.3;
		let dist = V / 2 / tanH;
		const hdA = Math.hypot(shot.cam[0] - c0.x, shot.cam[2] - c0.z);
		if (who.length === 1) {
			dist = Math.min(dist, Math.max(hdA * 1.15, 1.9));
			const len = Math.max(1, shot.e - shot.s);
			let sx = 0;
			let sz = 0;
			for (const q of [0, 0.35, 0.7, 0.95]) {
				const c = ctx.castAt(shot.s + Math.floor(len * q))[who[0]];
				if (!c) continue;
				sx += Math.sin(facingOf(c));
				sz += Math.cos(facingOf(c));
			}
			const F = Math.atan2(sx, sz);
			faceAz = F;
			az = F + Math.max(-MAX_TURN, Math.min(MAX_TURN, wrapA(azA - F)));
		} else {
			const a = start[who[0]].pose;
			const b = start[who[1]].pose;
			const lx = b.x - a.x;
			const lz = b.z - a.z;
			const sep = Math.hypot(lx, lz) || 1;
			let nx = -lz / sep;
			let nz = lx / sep;
			if (nx * Math.sin(azA) + nz * Math.cos(azA) < 0) {
				nx = -nx;
				nz = -nz;
			}
			const perp = Math.atan2(nx, nz);
			az = perp + Math.max(-0.7, Math.min(0.7, wrapA(azA - perp) * 0.6));
			const tanW = tanH * (16 / 9);
			const needW = sep * Math.abs(Math.cos(az - perp)) + 2.0;
			dist = Math.min(Math.max(dist, needW / 2 / tanW), Math.max(hdA * 1.25, 2.4));
			V = Math.max(V, dist * tanH * 2);
		}
		const drift = Math.sign(wrapA(azA - az)) || 1;
		const add = (da: number, lift: number, k: number, n: string) => cands.push({ p: { kind: 'orbit', who, az: az + da, drift, dist: dist * k, V: V * k, lift, fov }, note: `${note}${n}` });
		add(0, 0.05, 1, '');
		for (const da of [0.2, -0.2, 0.38, -0.38]) add(da, 0.05, 1, ` geser ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°`);
		for (const [da, lift] of [
			[0, 0.4],
			[0.2, 0.4],
			[-0.2, 0.4],
			[0, 0.8],
		] as const)
			add(da, lift, 1, ` naik ${lift}`);
		for (const k of [1.3, 1.6]) for (const da of [0, 0.25, -0.25]) add(da, 0.2, k, ` lebar ×${k}${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}`);
		// Headroom variants (head lower in frame), wider sweeps on the same side, high and wide.
		for (const da of [0, 0.2, -0.2]) cands.push({ p: { kind: 'orbit', who, az: az + da, drift, dist, V, lift: 0.1, fov, ly: 0.07 }, note: `${note} ruang kepala${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}` });
		for (const da of [0.52, -0.52, 0.68, -0.68]) for (const lift of [0.1, 0.6]) add(da, lift, 1.15, ` sapu ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}° naik ${lift}`);
		// Low (eye level under a table top or a beam).
		for (const da of [0, 0.25, -0.25]) for (const lift of [-0.35, -0.7]) add(da, lift, 1, ` rendah ${lift}${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}`);
		for (const da of [0, 0.3, -0.3]) add(da, 1.2, 1.4, ` tinggi lebar${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}`);
		for (const da of [0, 0.35, -0.35]) cands.push({ p: { kind: 'orbit', who, az: az + da, drift, dist: dist * 2, V: V * 2, lift: 0.3, fov, ly: 0.05 }, note: `${note} lebar ×2${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}` });
		// Face side (S01-standard revision): when the hand-written camera sits on the wrong side of the
		// subject, every variant above sees the back of the head — so also try straight from where the
		// face points (±20°, ±35°), at the same size and one step wider.
		if (faceAz !== null)
			for (const da of [0, 0.35, -0.35, 0.6, -0.6])
				for (const k of [1, 1.3]) cands.push({ p: { kind: 'orbit', who, az: faceAz + da, drift, dist: dist * k, V: V * k, lift: 0.1, fov, ly: 0.05 }, note: `${note} sisi wajah${da ? ` ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}${k > 1 ? ` lebar ×${k}` : ''}` });
	};

	// Over-the-shoulder candidates: for each distance / lens / height the look is panned away from the
	// shoulder until it covers ~15 % of the frame (≤ 20 % rule), face on the far third.
	const otsCands = (shoulder: string, face: string) => {
		if (!start[shoulder] || !start[face]) return;
		const A = start[shoulder].pose;
		const B = start[face].pose;
		const side = Math.sign(-(B.z - A.z) * (shot.cam[0] - A.x) + (B.x - A.x) * (shot.cam[2] - A.z)) || 1;
		const shoulderArea = (pl: OtsPlan) => {
			const raw = cameraOfPlan(pl, shot, shot.s, ctx.castAt);
			if (!raw) return 1;
			const k = kinOfCast({ [pl.shoulder]: start[pl.shoulder] }, ctx.specs)[pl.shoulder];
			return screenArea(makeCamera(raw), k.parts).area;
		};
		for (const [back, lens] of [
			[1.6, 34],
			[2.2, 30],
			[3.0, 26],
			[3.8, 22],
		] as const)
			for (const offset of [0.7, 1.1, 1.5])
				for (const lift of [0.0, 0.25]) {
					let lo = 0;
					let hi = 0.6;
					const base: OtsPlan = { kind: 'ots', shoulder, face, side, back, offset, lift, fov: lens, eye: true, aim: 0 };
					// two targets: 15 % (shoulder well inside the 20 % limit) and 19 % (less pan: the face is not pushed
					// against the far edge when the pair stands close)
					for (const target of [0.15, 0.19]) {
						let lo2 = lo;
						let hi2 = hi;
						for (let it = 0; it < 10; it++) {
							const mid = (lo2 + hi2) / 2;
							if (shoulderArea({ ...base, aim: mid }) > target) lo2 = mid;
							else hi2 = mid;
						}
						const aim = (lo2 + hi2) / 2;
						cands.push({ p: { ...base, aim }, note: `OTS bahu ${shoulder} mundur ${back} offset ${offset} naik ${lift} lensa ${lens}° pan ${aim.toFixed(2)}` });
					}
				}
	};

	const authored = shot.fixed || !(shot.framing in SIZE);
	if (authored) {
		// Hand-written camera first (unchanged when it passes); then the fix order of the direction:
		// shift on the same side → raise → widen → combinations.
		const A = (da: number, lift: number, k: number, ly: number, n: string) => cands.push({ p: { kind: 'auth', da, lift, k, ly }, note: n });
		A(0, 0, 1, 0, 'kamera tertulis');
		for (const da of [0.12, -0.12, 0.25, -0.25, 0.4, -0.4]) A(da, 0, 1, 0, `tertulis geser ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°`);
		for (const lift of [0.4, 0.8, 1.3]) A(0, lift, 1, 0, `tertulis naik ${lift}`);
		for (const k of [1.25, 1.5]) A(0, 0.2, k, 0, `tertulis lebar ×${k}`);
		for (const da of [0.25, -0.25, 0.45, -0.45]) for (const lift of [0.5, 1.0]) A(da, lift, 1.2, 0, `tertulis geser ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}° naik ${lift} lebar ×1.2`);
		for (const lift of [-0.4, -0.8]) for (const da of [0, 0.25, -0.25]) A(da, lift, 1, 0, `tertulis rendah ${lift}${da ? ` geser ${da > 0 ? '+' : ''}${Math.round((da * 180) / Math.PI)}°` : ''}`);
		for (const ly of [0.15, -0.15]) A(0, 0, 1.1, ly, `tertulis tilt ${ly > 0 ? 'naik' : 'turun'}`);
		// Last resort (direction §fix order): a medium three-quarter on the speaker, same side.
		if (speaker && start[speaker] && start[speaker].visible > 0) orbitCands([speaker], 'MEDIUM 3/4', 'medium 3/4 pembicara (ganti tertulis)');
	} else if (shot.framing === 'OTS') {
		const who = shot.ots ? [shot.ots.shoulder, shot.ots.face] : subjectsFor(shot, start, speaker);
		if (who.length === 2 && start[who[0]] && start[who[1]]) {
			let shoulder = who[0];
			let face = who[1];
			if (!shot.ots) {
				// Shoulder = nearer the authored camera; the face is the speaker when possible.
				const dp = Math.hypot(start[who[0]].pose.x - shot.cam[0], start[who[0]].pose.z - shot.cam[2]);
				const dq = Math.hypot(start[who[1]].pose.x - shot.cam[0], start[who[1]].pose.z - shot.cam[2]);
				[shoulder, face] = dp <= dq ? [who[0], who[1]] : [who[1], who[0]];
				if (speaker && shoulder === speaker) [shoulder, face] = [face, shoulder];
			}
			otsCands(shoulder, face);
			// Fallback: a clean medium three-quarter on the face.
			orbitCands([face], 'MEDIUM 3/4', 'medium bersih (ganti OTS)');
		}
	} else {
		const who = subjectsFor(shot, start, speaker);
		if (who.length === 0) return null;
		orbitCands(who, shot.framing, '');
		if (shot.framing === 'CLOSE') orbitCands(who, 'MEDIUM 3/4', 'medium bersih');
		// A character standing in front of the subject becomes the foreground shoulder.
		if (who.length === 1)
			for (const k of MAIN)
				if (k !== who[0] && start[k] && start[k].visible > 0 && Math.hypot(start[k].pose.x - start[who[0]].pose.x, start[k].pose.z - start[who[0]].pose.z) < 4.5) otsCands(k, who[0]);
	}
	if (!cands.length) return null;
	let best: (Plan & { bad: number }) | null = null;
	const tried: { note: string; bad: number; total: number; why: string }[] = [];
	for (const c of cands) {
		const s = scorePlan(c.p, shot, ctx, stride);
		tried.push({ note: c.note.trim() || 'rencana utama', bad: s.bad, total: s.total, why: s.why });
		if (!best || s.bad < best.bad || (s.bad === best.bad && s.total < best.score)) best = { ...c.p, score: s.total, clean: s.bad === 0, note: c.note.trim() || 'rencana utama', bad: s.bad };
		if (s.bad === 0) break;
	}
	if (best) best.tried = tried;
	return best;
};

/** A part of a shot as its own planning range (same spec, other frames). */
const part = (shot: ResolvedShot, s: number, e: number): ResolvedShot => ({ ...shot, s, e });
const BLEND = 12;

/**
 * Plans a shot; when no single plan is clean and the shot is long enough, the
 * halves are planned separately (the performance changes inside the shot: a
 * turn, a cross) and joined by an eased camera move of 2×BLEND frames.
 */
const planShot = (shot: ResolvedShot, ctx: DirectorCtx, depth = 0): Plan | null => {
	const whole = planOnce(shot, ctx);
	if (!whole || whole.clean || depth >= 1 || shot.e - shot.s < 64) return whole;
	const at = Math.round((shot.s + shot.e) / 2);
	const a = planShot(part(shot, shot.s, at), ctx, depth + 1);
	const b = planShot(part(shot, at, shot.e), ctx, depth + 1);
	if (!a || !b) return whole;
	const bad = (a.bad ?? 0) + (b.bad ?? 0);
	if (bad >= (whole.bad ?? 0)) return whole;
	return { ...whole, note: `dua bagian @${at}: [${a.note}] → [${b.note}]`, clean: a.clean && b.clean, bad, split: { at, a, b } };
};

/** Foreground shoulder of the plan part active at frame f (OTS rule), or null. */
export const otsShoulderAt = (plan: unknown, f: number): string | null => {
	let p = plan as Plan | null;
	while (p && p.split) p = f < p.split.at ? p.split.a : p.split.b;
	return p && p.kind === 'ots' ? p.shoulder : null;
};

const cameraOfAny = (plan: Plan, shot: ResolvedShot, f: number, castAt: (fr: number) => Record<string, CastFrame>): { pos: V3; look: V3; fov: number } | null => {
	if (!plan.split) return cameraOfPlan(plan, shot, f, castAt);
	const { at, a, b } = plan.split;
	const sa = part(shot, shot.s, at);
	const sb = part(shot, at, shot.e);
	if (f < at - BLEND) return cameraOfAny(a, sa, f, castAt);
	if (f >= at + BLEND) return cameraOfAny(b, sb, f, castAt);
	const ca = cameraOfAny(a, sa, Math.min(f, at - 1), castAt);
	const cb = cameraOfAny(b, sb, Math.max(f, at), castAt);
	if (!ca || !cb) return ca ?? cb;
	const k = EASE((f - (at - BLEND)) / (2 * BLEND));
	const mix = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k];
	return { pos: mix(ca.pos, cb.pos), look: mix(ca.look, cb.look), fov: ca.fov + (cb.fov - ca.fov) * k };
};

/**
 * Directed camera for character shots (raw, before clearance / spring arm).
 * Returns null for shots it does not handle (WIDE, INSERT, POV, HIGH, LOW, TRACK, fixed).
 */
export const directCamera = (shot: ResolvedShot, f: number, _cast: Record<string, CastFrame>, ctx: DirectorCtx): { pos: V3; look: V3; fov: number } | null => {
	if (shot.anchor || shot.framing === 'INSERT' || shot.framing === 'POV') return null;
	// A fixed TRACK is used exactly as written (its repair variants rotate the camera around a moving subject).
	if (shot.fixed && shot.track) return null;
	const key = `${ctx.key}:${shot.id}`;
	let plan = PLANS.get(key);
	if (plan === undefined) {
		plan = planShot(shot, ctx);
		PLANS.set(key, plan);
	}
	if (!plan) return null;
	return cameraOfAny(plan, shot, f, ctx.castAt);
};
