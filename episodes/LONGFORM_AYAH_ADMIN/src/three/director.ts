import { Easing, random } from 'remotion';
import type { CastFrame } from './performer';
import type { ResolvedShot } from './Stage3D';
import type { V3 } from './shotTypes';

/**
 * Camera director (revision after the first 3D render, 22 Nov 2026).
 *
 * The first render showed the camera hitting heads, walls and empty space and
 * jumping between sides. Causes: shots were fixed world coordinates while the
 * characters move, and the old "face correction" mirrored the camera to the
 * other side whenever someone was in the way (breaking the 180° line).
 *
 * Rules now (taken from the reference style: eye-level medium shots, one slow
 * move per shot, close-ups only for reactions):
 *  1. Character shots (CLOSE, MEDIUM 3/4, TWO-SHOT, OTS) are built from the
 *     subjects' LIVE positions with standard sizes:
 *       CLOSE  = head + shoulders + chest (1.45 world units visible)
 *       MEDIUM = waist up (2.3)            TWO-SHOT = both, waist up, with margins
 *     at eye level, the head in the upper third.
 *  2. The camera stays on the authored side. It is turned at most 38° away from
 *     the subject's face, never mirrored to the other side.
 *  3. Occlusion is solved ONCE at the start of the shot (same side: small turn
 *     or a bit higher) — no popping during the shot.
 *  4. Every shot has exactly one gentle eased move (push-in + slight drift)
 *     unless it authors its own cam2/look2.
 *  5. The look point is smoothed over the last frames so walking subjects are
 *     followed without jitter. Collision with walls is handled by the
 *     spring arm in Stage3D (ray from the subject toward the camera).
 */

const EASE = Easing.inOut(Easing.cubic);
const MAIN = ['REXLOX', 'AYAH', 'IBU'];
const wrapA = (x: number) => (Number.isFinite(x) ? x - Math.PI * 2 * Math.floor((x + Math.PI) / (Math.PI * 2)) : 0);

const SIZE: Record<string, number> = { CLOSE: 1.45, 'MEDIUM 3/4': 2.3, 'TWO-SHOT': 2.6, OTS: 2.2 };
const MAX_TURN = 0.66; // 38°

type Plan = {
	who: string[];
	/** Camera azimuth around the subject centre (world, 0 = +Z). */
	az: number;
	/** Drift direction of the azimuth during the shot (−1 / +1). */
	drift: number;
	dist: number;
	/** Visible height (world units) — used for the head-in-upper-third look point. */
	V: number;
	camLift: number;
	fov: number;
	/** Over-the-shoulder plan: who = [shoulder, face]; drift = side of the A→B line. */
	ots?: boolean;
};

const PLANS = new Map<string, Plan | null>();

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

const subjectsFor = (shot: ResolvedShot, start: Record<string, CastFrame>): string[] => {
	if (shot.subject) return (Array.isArray(shot.subject) ? shot.subject : [shot.subject]).filter((k) => start[k] && start[k].visible > 0);
	const want = shot.framing === 'TWO-SHOT' || shot.framing === 'OTS' ? 2 : 1;
	const near = MAIN.filter((k) => start[k] && start[k].visible > 0)
		.map((k) => ({ k, d: Math.hypot(start[k].pose.x - shot.look[0], start[k].pose.z - shot.look[2]) }))
		.filter((o) => o.d < (want === 2 ? 4.5 : 2.6))
		.sort((a, b) => a.d - b.d);
	return near.slice(0, want).map((o) => o.k);
};

/** Is the segment camera → target blocked by another visible character (head or chest)? */
const blockedBy = (cam: V3, target: V3, cast: Record<string, CastFrame>, skip: string[]) => {
	for (const [k, o] of Object.entries(cast)) {
		if (skip.includes(k) || o.visible <= 0) continue;
		const hy = MAIN.includes(k) ? o.pose.hipY : 0;
		const pts: V3[] = [
			[o.head[0], o.head[1] + hy, o.head[2]],
			[o.pose.x, o.pose.y + 1.2 + hy, o.pose.z],
		];
		for (const h of pts) {
			const dx = target[0] - cam[0];
			const dy = target[1] - cam[1];
			const dz = target[2] - cam[2];
			const L2 = dx * dx + dy * dy + dz * dz || 1;
			const u = Math.max(0, Math.min(1, ((h[0] - cam[0]) * dx + (h[1] - cam[1]) * dy + (h[2] - cam[2]) * dz) / L2));
			if (u > 0.9) continue;
			const qx = cam[0] + dx * u - h[0];
			const qy = cam[1] + dy * u - h[1];
			const qz = cam[2] + dz * u - h[2];
			if (qx * qx + qy * qy + qz * qz < 0.7 * 0.7) return true;
		}
	}
	return false;
};

const planShot = (shot: ResolvedShot, castAtStart: (fr: number) => Record<string, CastFrame>): Plan | null => {
	const start = castAtStart(shot.s);
	const who = subjectsFor(shot, start);
	if (who.length === 0) return null;
	const c0 = centreOf(start, who)!;
	const fov = shot.fov ?? 30;
	const tanH = Math.tan(((fov / 2) * Math.PI) / 180);
	const azAuthored = Math.atan2(shot.cam[0] - c0.x, shot.cam[2] - c0.z);
	let az = azAuthored;
	let V = SIZE[shot.framing] ?? 2.3;
	let dist = V / 2 / tanH;
	if (who.length === 1) {
		// Average face direction over the shot, so a head turn mid-shot is still seen.
		const len = Math.max(1, shot.e - shot.s);
		let sx = 0;
		let sz = 0;
		for (const q of [0, 0.35, 0.7, 0.95]) {
			const c = (q === 0 ? start : castAtStart(shot.s + Math.floor(len * q)))[who[0]];
			if (!c) continue;
			sx += Math.sin(facingOf(c));
			sz += Math.cos(facingOf(c));
		}
		const F = Math.atan2(sx, sz);
		const rel = wrapA(azAuthored - F);
		az = F + Math.max(-MAX_TURN, Math.min(MAX_TURN, rel));
	} else {
		// Two subjects: perpendicular to the line between them, on the authored side.
		const a = start[who[0]].pose;
		const b = start[who[1]].pose;
		const lx = b.x - a.x;
		const lz = b.z - a.z;
		const sep = Math.hypot(lx, lz) || 1;
		let nx = -lz / sep;
		let nz = lx / sep;
		if (nx * Math.sin(azAuthored) + nz * Math.cos(azAuthored) < 0) {
			nx = -nx;
			nz = -nz;
		}
		const perp = Math.atan2(nx, nz);
		// Keep a little of the authored angle (3/4 feel) but stay within 40° of the perpendicular.
		az = perp + Math.max(-0.7, Math.min(0.7, wrapA(azAuthored - perp) * 0.6));
		const tanW = tanH * (16 / 9);
		const needW = sep * Math.abs(Math.cos(az - perp)) + 2.0;
		dist = Math.max(dist, needW / 2 / tanW);
		V = Math.max(V, dist * tanH * 2);
	}
	if (shot.framing === 'OTS' && who.length === 2) {
		// Shoulder = the subject nearer the authored camera; the face = the other one.
		const [p, q] = who.map((k) => start[k].pose);
		const dp = Math.hypot(p.x - shot.cam[0], p.z - shot.cam[2]);
		const dq = Math.hypot(q.x - shot.cam[0], q.z - shot.cam[2]);
		const shoulder = dp <= dq ? who[0] : who[1];
		const faceK = shoulder === who[0] ? who[1] : who[0];
		const A = start[shoulder].pose;
		const B = start[faceK].pose;
		const ux = B.x - A.x;
		const uz = B.z - A.z;
		// Which side of the A→B line is the authored camera on?
		const side = Math.sign(-uz * (shot.cam[0] - A.x) + ux * (shot.cam[2] - A.z)) || 1;
		return { who: [shoulder, faceK], az: 0, drift: side, dist: 1.7, V: 1.6, camLift: 0.2, fov: shot.fov ?? 30, ots: true };
	}
	// Occlusion: same side only — small turns, then a little higher.
	let camLift = 0.05;
	const target: V3 = [c0.x, c0.y, c0.z];
	const tries: [number, number][] = [
		[0, 0.05],
		[0.22, 0.05],
		[-0.22, 0.05],
		[0, 0.55],
		[0.35, 0.6],
		[0, 1.0],
	];
	for (const [da, lift] of tries) {
		const a = az + da;
		const cam: V3 = [c0.x + Math.sin(a) * dist, c0.y + lift, c0.z + Math.cos(a) * dist];
		if (!blockedBy(cam, target, start, who)) {
			az = a;
			camLift = lift;
			break;
		}
	}
	const drift = Math.sign(wrapA(azAuthored - az)) || (random(`drift-${shot.id}`) < 0.5 ? -1 : 1);
	return { who, az, drift, dist, V, camLift, fov };
};

/**
 * Directed camera for character shots. Returns null for shots it does not
 * handle (WIDE, INSERT, POV, HIGH, LOW, TRACK, fixed) — those keep the authored camera.
 */
export const directCamera = (
	shot: ResolvedShot,
	f: number,
	cast: Record<string, CastFrame>,
	castAtStart: (fr: number) => Record<string, CastFrame>,
): { pos: V3; look: V3; fov: number } | null => {
	if (shot.fixed || shot.anchor || !(shot.framing in SIZE)) return null;
	let plan = PLANS.get(shot.id);
	if (plan === undefined) {
		plan = planShot(shot, castAtStart);
		PLANS.set(shot.id, plan);
	}
	if (!plan) return null;
	const t = EASE(Math.min(1, Math.max(0, (f - shot.s) / Math.max(1, shot.e - shot.s))));
	if (plan.ots) {
		const A = cast[plan.who[0]];
		const B = cast[plan.who[1]];
		if (!A || !B) return null;
		const ux0 = B.pose.x - A.pose.x;
		const uz0 = B.pose.z - A.pose.z;
		const L = Math.hypot(ux0, uz0) || 1;
		const ux = ux0 / L;
		const uz = uz0 / L;
		const px = -uz * plan.drift;
		const pz = ux * plan.drift;
		const back = plan.dist * (1.04 - 0.08 * t);
		const ay = headY(A, plan.who[0]);
		const by = headY(B, plan.who[1]);
		const pos: V3 = [A.pose.x - ux * back + px * 0.8, ay + plan.camLift, A.pose.z - uz * back + pz * 0.8];
		return { pos, look: [B.pose.x, by - 0.2, B.pose.z], fov: plan.fov };
	}
	// Smoothed subject centre: now + 5 and 10 frames ago (clamped to the shot), no jitter on walks.
	const samples = [f, Math.max(shot.s, f - 5), Math.max(shot.s, f - 10)].map((fr) => (fr === f ? cast : castAtStart(fr)));
	let x = 0;
	let y = 0;
	let z = 0;
	let n = 0;
	for (const c of samples) {
		const ce = centreOf(c, plan.who);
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
	// One gentle move: push in ~9% and drift ~5° toward the authored side.
	const d = plan.dist * (1.05 - 0.09 * t);
	const a = plan.az + plan.drift * 0.09 * t;
	const lookY = y - plan.V * 0.17;
	const pos: V3 = [x + Math.sin(a) * d, y + plan.camLift, z + Math.cos(a) * d];
	const look: V3 = [x, lookY, z];
	return { pos, look, fov: plan.fov };
};
