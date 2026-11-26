import { blinkEye, exprAct, faceAt, listenAct, resolveAct, speakAct, type FaceActOut, type FaceChannels, type FaceKey } from './faceAct';
import { Easing } from 'remotion';
import { staticFace, withBlink, type CharacterSpec, type Expression, type FaceState } from '../master';
import { mouthOpenAt, wordAccentAt, type Dialogue } from '../engine';
import { bodyOf, NEUTRAL, type FaceInput, type Pose3D, type Wear } from './Rig3D';
import { MAIN_CAST } from '../npc/cast';
import * as M from './motion';
import type { Clip } from './motion';

/**
 * Performers: blocking + acting for the 3D cast, evaluated per frame (pure).
 *
 * Each member has a PATH (eased waypoints, the walk cycle comes from the real
 * distance travelled so feet stay planted), FACING keys (or faces its
 * direction of travel), ACTIONS (specific clips with blend in/out), LOOK keys
 * (who/what the eyes and head follow) and EXPRESSION keys. On top of that:
 *  - speakers get ONE gesture per line chosen from the line's acting tag
 *    (never a gesture on every word) plus tiny accents on content words;
 *  - listeners turn head (and partly body) to the speaker and pick a
 *    reaction face; they do not stare at the camera;
 *  - deterministic blinks and a slow individual weight shift.
 */

export type Vec3 = [number, number, number];
/**
 * [frame, x, z, y?, 'cut'?] (scene-relative frames). A 'cut' key is a hard jump (change of place / time):
 * nothing is interpolated toward it and no step is taken. Consecutive moving keys form ONE walk: the
 * walker eases in at its start, out at its end, and keeps its speed through the keys between.
 */
export type PathKey = [number, number, number, number?, 'cut'?];
export type Gait = 'walk' | 'run' | 'sneak' | 'crawl';
export type Act = { from: number; to: number; clip: Clip; blendIn?: number; blendOut?: number };
export type LookTarget = string | Vec3 | null;
export type Member3D = {
	who: string;
	spec: CharacterSpec;
	path: PathKey[];
	/** Gait while moving (may change over time). */
	gait?: Gait | ((f: number) => Gait);
	/** [frame, yaw (rad) | point to face]; between keys the facing eases (shortest way). */
	yaw?: [number, number | [number, number]][];
	acts?: Act[];
	/** [frame, target]: a cast key, a world point, 'speaker' (auto) or null (straight ahead). */
	look?: [number, LookTarget][];
	/** [frame, expression | 'auto']. */
	expr?: [number, Expression | 'auto'][];
	/**
	 * Directed, layered face (faceAct.ts): eyes / brows / silent mouth keyed separately and
	 * staggered. When set it replaces `expr` and the automatic per-line expressions.
	 */
	face?: FaceKey[];
	/**
	 * Cheated eyeline (film staging): when this character looks at a MAIN cast member, it looks at a
	 * point `cheat` units in front of them toward the camera side (+Z). Default 1.4 for the main cast,
	 * 0 for everyone else — partners then read in 3/4 instead of profile.
	 */
	cheat?: number;
	/** Speaks with auto gestures (main cast). */
	talk?: boolean;
	/** Turn the body partly toward whoever speaks (when not moving). Default true. */
	listenTurn?: boolean;
	visible?: (f: number) => number;
	/** Story props worn on the body (gold shoes, crown) — never a change of the master design. */
	wear?: (f: number) => Wear;
	seed?: number;
};

export type Line = { s: number; e: number; d: Dialogue };

const EASE = Easing.inOut(Easing.cubic);
export { MAIN_CAST };
/** Eyeline cheat toward the camera side for looks at the main cast (see Member3D.cheat). */
export const cheatOf = (m: { who: string; cheat?: number }, dist = 99) => {
	// never more than half the distance to the partner (close partners: a small cheat); the sign says
	// which side the camera is on (+Z by convention, −Z where a scene films from the other side)
	const c = m.cheat ?? (MAIN_CAST.includes(m.who) ? 1.4 : 0);
	return Math.sign(c) * Math.min(Math.abs(c), 0.5 * dist);
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => {
	if (!Number.isFinite(a)) return 0;
	return a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2));
};

const moves = (a: PathKey, b: PathKey) => b[4] !== 'cut' && Math.hypot(b[1] - a[1], b[2] - a[2], (b[3] ?? 0) - (a[3] ?? 0)) > 0.01;
const prepCache = new WeakMap<PathKey[], { tang: number[]; cum: number[] }>();
/** Cumulative distance per key + PCHIP tangents (distance per frame; 0 at stops, so walks ease in and out). */
const prep = (ks: PathKey[]) => {
	let r = prepCache.get(ks);
	if (r) return r;
	const n = ks.length;
	const cum = [0];
	for (let i = 1; i < n; i++) cum.push(cum[i - 1] + (moves(ks[i - 1], ks[i]) ? Math.hypot(ks[i][1] - ks[i - 1][1], ks[i][2] - ks[i - 1][2], (ks[i][3] ?? 0) - (ks[i - 1][3] ?? 0)) : 0));
	const tang = new Array<number>(n).fill(0);
	for (let i = 1; i < n - 1; i++) {
		if (!moves(ks[i - 1], ks[i]) || !moves(ks[i], ks[i + 1])) continue;
		const h0 = ks[i][0] - ks[i - 1][0];
		const h1 = ks[i + 1][0] - ks[i][0];
		const d0 = (cum[i] - cum[i - 1]) / Math.max(1, h0);
		const d1 = (cum[i + 1] - cum[i]) / Math.max(1, h1);
		const w1 = 2 * h1 + h0;
		const w2 = h1 + 2 * h0;
		tang[i] = (w1 + w2) / (w1 / d0 + w2 / d1);
	}
	r = { tang, cum };
	prepCache.set(ks, r);
	return r;
};

/** Position at frame f from path keys (continuous inside a walk, eased at its ends, held before a cut). */
export const pathAt = (keys: PathKey[], f: number): Vec3 => {
	const ks = keys;
	if (f <= ks[0][0]) return [ks[0][1], ks[0][3] ?? 0, ks[0][2]];
	const { tang, cum } = prep(ks);
	for (let i = 0; i < ks.length - 1; i++) {
		const a = ks[i];
		const b = ks[i + 1];
		if (f >= a[0] && f < b[0]) {
			if (!moves(a, b)) return [a[1], a[3] ?? 0, a[2]];
			const h = b[0] - a[0];
			const q = (f - a[0]) / h;
			const D = cum[i + 1] - cum[i];
			const s = tang[i] === 0 && tang[i + 1] === 0 ? D * EASE(q) : (q ** 3 - 2 * q ** 2 + q) * h * tang[i] + (-2 * q ** 3 + 3 * q ** 2) * D + (q ** 3 - q ** 2) * h * tang[i + 1];
			const t = D > 0 ? clamp(s / D, 0, 1) : 1;
			return [a[1] + (b[1] - a[1]) * t, (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * t, a[2] + (b[2] - a[2]) * t];
		}
	}
	const l = ks[ks.length - 1];
	return [l[1], l[3] ?? 0, l[2]];
};
/** pathAt clamped to the same continuous stretch as frame `ref` (look-ahead / behind never crosses a cut). */
const pathNear = (ks: PathKey[], f: number, ref: number): Vec3 => {
	let lo = -1e9;
	let hi = 1e9;
	for (const k of ks) {
		if (k[4] !== 'cut') continue;
		if (k[0] <= ref) lo = k[0];
		else {
			hi = k[0] - 1;
			break;
		}
	}
	return pathAt(ks, Math.min(hi, Math.max(lo, f)));
};

/** Distance travelled along the path up to frame f (drives the walk phase). */
const distCache = new WeakMap<PathKey[], number[]>();
export const distAt = (keys: PathKey[], f: number) => {
	let arr = distCache.get(keys);
	const end = Math.ceil(keys[keys.length - 1][0]) + 2;
	if (!arr) {
		arr = [0];
		let prev = pathAt(keys, keys[0][0]);
		for (let k = 1; k <= end - keys[0][0]; k++) {
			const p = pathAt(keys, keys[0][0] + k);
			const cut = keys.some((x) => x[4] === 'cut' && keys[0][0] + k >= x[0] && keys[0][0] + k - 1 < x[0]);
			arr.push(arr[k - 1] + (cut ? 0 : Math.hypot(p[0] - prev[0], p[2] - prev[2])));
			prev = p;
		}
		distCache.set(keys, arr);
	}
	const i = Math.floor(f - keys[0][0]);
	if (i <= 0) return 0;
	if (i >= arr.length - 1) return arr[arr.length - 1];
	return arr[i] + (arr[i + 1] - arr[i]) * (f - keys[0][0] - i);
};

/** Walk segments of a path (between stops) as [startDist, endDist]. */
const segCache = new WeakMap<PathKey[], [number, number][]>();
const walkSegments = (keys: PathKey[]) => {
	let segs = segCache.get(keys);
	if (segs) return segs;
	segs = [];
	let cur: [number, number] | null = null;
	for (let i = 0; i < keys.length - 1; i++) {
		const a = keys[i];
		const b = keys[i + 1];
		const go = b[4] !== 'cut' && Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.01;
		const d0 = distAt(keys, a[0]);
		const d1 = distAt(keys, b[0]);
		if (go) {
			if (!cur) cur = [d0, d1];
			else cur[1] = d1;
		} else if (cur) {
			segs.push(cur);
			cur = null;
		}
	}
	if (cur) segs.push(cur);
	segCache.set(keys, segs);
	return segs;
};

/** Distance inside the current walk segment + the step length that fits it in whole steps. */
export const stepping = (keys: PathKey[], f: number, natural: number) => {
	const d = distAt(keys, f);
	for (const [a, b] of walkSegments(keys)) {
		if (d >= a - 1e-6 && d <= b + 1e-6) {
			const n = Math.max(1, Math.round((b - a) / natural));
			return { d: d - a, step: (b - a) / n };
		}
	}
	return { d: 0, step: natural };
};

const speedAt = (keys: PathKey[], f: number) => {
	const a = pathNear(keys, f - 1, f);
	const b = pathNear(keys, f + 1, f);
	return Math.hypot(b[0] - a[0], b[2] - a[2]) / 2;
};

const yawToward = (from: Vec3, to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[2]);

/** Gesture for a line, from its acting tag (one clear gesture, not a loop). */
const TAG_CLIP: Record<string, Clip> = {
	shocked: M.startle,
	surprised: M.startle,
	alarmed: M.startle,
	incredulous: M.startle,
	disbelieving: M.startle,
	panicked: M.handsOnHead,
	flustered: M.handsOnHead,
	confident: M.proudStance,
	proud: M.proudStance,
	satisfied: M.proudStance,
	pleased: M.proudStance,
	worried: M.shrug,
	uneasy: M.shrug,
	nervous: M.shrug,
	hesitant: M.slump,
	concerned: M.shrug,
	skeptical: M.thinking,
	confused: M.shrug,
	curious: M.thinking,
	considering: M.thinking,
	thinking: M.thinking,
	playful: M.explain('L'),
	amused: M.laugh,
	cheeky: M.explain('L'),
	excited: M.cheer,
	relieved: M.cheer,
	casual: M.explain('R'),
	dry: M.explain('R'),
	'matter-of-fact': M.explain('R'),
	explaining: M.explain('R'),
	reassuring: M.explain('L'),
	warm: M.explain('L'),
	gentle: M.explain('L'),
	soft: M.slump,
	protesting: M.protest,
	frustrated: M.protest,
	stern: M.command,
	determined: M.proudStance,
	resolved: M.proudStance,
	serious: M.explain('R'),
	focused: M.explain('R'),
	urgent: M.point('R'),
	warning: M.point('R'),
	shouting: M.point('R', 0.3),
	calling: M.callOver,
	quiet: M.slump,
	disappointed: M.slump,
	reflective: M.slump,
	dismayed: M.dismay,
	embarrassed: M.shrug,
	reading: M.thinking,
	checking: M.thinking,
	trying: M.tryJump,
	breathless: M.slump,
	impatient: M.protest,
	hopeful: M.explain('R'),
};
const tagOf = (e: string) => e.replace(/[[\]]/g, '').trim().toLowerCase();

const NUMERIC_KEYS = Object.keys(NEUTRAL) as (keyof Pose3D)[];
const ADDITIVE = new Set<keyof Pose3D>(['x', 'y', 'z']);

const blendInto = (base: Pose3D, part: Partial<Pose3D>, w: number) => {
	if (w <= 0) return;
	for (const k of NUMERIC_KEYS) {
		const v = part[k];
		if (v === undefined) continue;
		if (ADDITIVE.has(k)) base[k] += v * w;
		else base[k] = base[k] + (v - base[k]) * w;
	}
};

const hash = (a: number, b: number) => {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

export type CastFrame = { pose: Pose3D; face: FaceInput; visible: number; head: Vec3; wear?: Wear };

/**
 * Evaluate the whole cast at scene frame f. `sceneStart` = global frame of the
 * scene start (for the spoken word activity).
 */
export const evaluateCast = (members: Member3D[], lines: Line[], f: number, sceneStart: number): Record<string, CastFrame> => {
	// 1) positions + head points (for looks).
	const base: Record<string, { pos: Vec3; head: Vec3; B: ReturnType<typeof bodyOf> }> = {};
	for (const m of members) {
		const B = bodyOf(m.spec);
		const pos = pathAt(m.path, f);
		base[m.who] = { pos, head: [pos[0], pos[1] + B.height - B.headH * 0.5, pos[2]], B };
	}
	const speaking = lines.find((l) => f >= l.s && f < l.e);
	const out: Record<string, CastFrame> = {};

	for (const m of members) {
		const { pos, B } = base[m.who];
		const seed = m.seed ?? m.who.length * 7;
		const pose: Pose3D = { ...NEUTRAL, x: pos[0], y: pos[1], z: pos[2] };

		// Facing.
		const sp = speedAt(m.path, f);
		let yaw = 0;
		if (m.yaw && m.yaw.length) {
			const ys = m.yaw;
			const val = (k: number) => {
				const v = ys[k][1];
				return typeof v === 'number' ? v : yawToward(pathAt(m.path, ys[k][0]), v);
			};
			let i = 0;
			for (let k = 0; k < ys.length; k++) if (ys[k][0] <= f) i = k;
			const a = val(i);
			if (i < ys.length - 1 && m.path.some((k) => k[4] === 'cut' && k[0] === ys[i + 1][0])) yaw = a; // that turn belongs to the cut
			else if (i < ys.length - 1 && f >= ys[i][0]) {
				const b = val(i + 1);
				const span = ys[i + 1][0] - ys[i][0];
				const t = EASE(clamp((f - ys[i][0]) / Math.max(1, Math.min(span, 14)), 0, 1));
				// turn happens over the last ≤14 frames before the next key
				const startTurn = ys[i + 1][0] - Math.min(span, 14);
				const tt = f < startTurn ? 0 : EASE(clamp((f - startTurn) / Math.max(1, Math.min(span, 14)), 0, 1));
				yaw = a + wrap(b - a) * (span <= 14 ? t : tt);
			} else yaw = a;
		}
		// After a walk the character keeps the direction it walked — unless a newer yaw key follows the walk.
		{
			let endF = -1e9;
			let dir = 0;
			for (let i = 0; i < m.path.length - 1; i++) {
				const a = m.path[i];
				const b = m.path[i + 1];
				if (b[4] === 'cut') {
					if (b[0] <= f) endF = -1e9; // after a cut the yaw keys rule
					continue;
				}
				if (a[0] <= f && Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.01) {
					endF = b[0];
					dir = Math.atan2(b[1] - a[1], b[2] - a[2]);
				}
			}
			let keyF = -1e9;
			for (const [k] of m.yaw ?? []) if (k <= f) keyF = k;
			if (endF > keyF) yaw = dir;
		}
		// Moving without explicit yaw override in this span → face the travel direction (turns eased).
		const moveDir = (() => {
			const a = pathNear(m.path, f - 3, f);
			const b = pathNear(m.path, f + 3, f);
			return Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.02 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : null;
		})();
		const moveW = clamp(sp / 0.025, 0, 1);
		// Walking: the body faces the direction of travel (steps go where the feet point → no sideways slip).
		// It also turns BEFORE walking: 12 frames ahead it already faces the coming direction while still standing.
		const here = pathAt(m.path, f);
		const ahead = pathNear(m.path, f + 16, f); // turn toward a coming walk ~0.5 s ahead (30 frames turned listeners away a full second early)
		const dAhead = Math.hypot(ahead[0] - here[0], ahead[2] - here[2]);
		const behind = pathNear(m.path, f - 14, f);
		const dBehind = Math.hypot(here[0] - behind[0], here[2] - behind[2]);
		const travel = dAhead > 0.06 ? Math.atan2(ahead[0] - here[0], ahead[2] - here[2]) : dBehind > 0.06 ? Math.atan2(here[0] - behind[0], here[2] - behind[2]) : moveDir;
		// …and keeps facing it for a moment after stopping; the turn back happens once standing still.
		const turnW = Math.max(clamp(sp / 0.006, 0, 1), clamp(dAhead / 0.25, 0, 1), clamp(dBehind / 0.25, 0, 1));
		if (travel !== null) yaw = yaw + wrap(travel - yaw) * turnW;

		// Listener turn toward the speaker (partial, eased) when standing.
		if (speaking && speaking.d.speaker !== m.who && base[speaking.d.speaker] && (m.listenTurn ?? true) && sp < 0.01 && turnW < 0.02) {
			const target = base[speaking.d.speaker].pos;
			const want = yawToward(pos, [target[0], target[2] + (MAIN_CAST.includes(speaking.d.speaker) ? cheatOf(m, Math.hypot(target[0] - pos[0], target[2] - pos[2])) : 0)]);
			const k = EASE(clamp((f - speaking.s - 4) / 14, 0, 1)) * (1 - EASE(clamp((f - speaking.e + 6) / 14, 0, 1)));
			// Partial turn (22 %), but always enough that head (±26°) + eyes can still reach the speaker:
			// the body never leaves more than ~69° for them to cover.
			const d = wrap(want - yaw);
			const frac = Math.abs(d) > 1.2 ? Math.max(0.22, 1 - 1.2 / Math.abs(d)) : 0.22;
			yaw += d * frac * k;
		}
		pose.yaw = yaw;

		// Idle life: breathing + slow individual weight shift (out of phase per character).
		const br = Math.sin((f + seed * 13) / 26);
		pose.armLOut += 0.02 * br;
		pose.armROut += 0.02 * br;
		pose.headPitch += 0.015 * br;
		pose.tilt += 0.025 * Math.sin((f + seed * 41) / (90 + (seed % 5) * 9));
		pose.hipY += -0.006 * (1 + br);

		// Locomotion.
		const g = typeof m.gait === 'function' ? m.gait(f) : m.gait ?? 'walk';
		if (g === 'crawl') blendInto(pose, M.crawl(distAt(m.path, f), B), 1);
		// Locked-foot gait: always on once the character has walked (legs hold their last step when it stops).
		else if (distAt(m.path, f) > 0) {
			const natural = 2 * B.legVis * Math.sin(g === 'run' ? 0.6 : g === 'sneak' ? 0.3 : 0.42);
			const st = stepping(m.path, f, natural);
			const gp = M.gait(st.d, g, B, st.step);
			const mw = clamp(sp / 0.02, 0, 1);
			blendInto(pose, { ...gp, lean: (gp.lean ?? 0) * mw, headPitch: (gp.headPitch ?? 0) * mw + pose.headPitch * (1 - mw), armLFwd: (gp.armLFwd ?? 0) * mw, armRFwd: (gp.armRFwd ?? 0) * mw }, 1);
		}

		// Speaking gesture (one per line) + word accents — only if no action covers the line start.
		const acts = m.acts ?? [];
		const covered = (fr: number) => acts.some((a) => fr >= a.from - 4 && fr < a.to + 4);
		if (m.talk !== false && speaking && speaking.d.speaker === m.who && !covered(speaking.s + 2) && moveW < 0.3) {
			const clip = TAG_CLIP[tagOf(speaking.d.expression)] ?? M.explain('R');
			const len = speaking.e - speaking.s;
			const t = f - speaking.s;
			const w = EASE(clamp(t / 7, 0, 1)) * (1 - EASE(clamp((t - len + 10) / 12, 0, 1)));
			blendInto(pose, clip(t, len, B), w * (len < 45 ? 0.75 : 1));
			const acc = wordAccentAt(m.who, f + sceneStart);
			pose.headPitch += 0.045 * acc;
			pose.lean += 0.02 * acc;
		}

		// Actions (blend in/out).
		for (const a of acts) {
			if (f < a.from - 1 || f > a.to + (a.blendOut ?? 8)) continue;
			const bi = a.blendIn ?? 6;
			const bo = a.blendOut ?? 8;
			const w = EASE(clamp((f - a.from) / Math.max(1, bi), 0, 1)) * (1 - EASE(clamp((f - a.to) / Math.max(1, bo), 0, 1)));
			blendInto(pose, a.clip(f - a.from, a.to - a.from, B), w);
		}

		// Look (production direction §3): EYES lead, the HEAD follows a few frames later, the TORSO last.
		// Target per frame: explicit keys, else the speaker; the speaker looks at the nearest other main character.
		const headOf = (who: string, fr: number): Vec3 | null => {
			const o = members.find((x) => x.who === who);
			if (!o) return null;
			const ob = base[who].B;
			const op = pathAt(o.path, fr);
			const ch = MAIN_CAST.includes(who) ? cheatOf(m, Math.hypot(op[0] - pos[0], op[2] - pos[2])) : 0;
			return [op[0], op[1] + ob.height - ob.headH * 0.5, op[2] + ch];
		};
		const targetAt = (fr: number): Vec3 | null => {
			let lk: LookTarget = 'speaker';
			if (m.look) for (const [k, v] of m.look) if (k <= fr) lk = v;
			if (Array.isArray(lk)) return lk;
			if (typeof lk === 'string' && lk !== 'speaker' && base[lk]) return headOf(lk, fr);
			if (lk !== 'speaker') return null;
			const sp = lines.find((l) => fr >= l.s && fr < l.e);
			if (sp && sp.d.speaker !== m.who && base[sp.d.speaker]) return headOf(sp.d.speaker, fr);
			if (sp && sp.d.speaker === m.who) {
				const mine = pathAt(m.path, fr);
				let best: Vec3 | null = null;
				let bd = 1e9;
				for (const o of members) {
					if (o.who === m.who || !MAIN_CAST.includes(o.who) || (o.visible && o.visible(fr) <= 0)) continue;
					const h = headOf(o.who, fr);
					if (!h) continue;
					const d = Math.hypot(h[0] - mine[0], h[2] - mine[2]);
					if (d < bd) {
						bd = d;
						best = h;
					}
				}
				return best && bd < 9 ? best : null;
			}
			return null;
		};
		const myHead: Vec3 = [pos[0], pos[1] + B.height - B.headH * 0.5 + pose.hipY, pos[2]];
		const relAt = (fr: number) => {
			const tg = targetAt(fr);
			if (!tg) return { rel: 0, pitch: 0, has: false };
			return {
				rel: wrap(yawToward(myHead, [tg[0], tg[2]]) - pose.yaw - pose.twist),
				pitch: Math.atan2(tg[1] - myHead[1], Math.max(0.3, Math.hypot(tg[0] - myHead[0], tg[2] - myHead[2]))),
				has: true,
			};
		};
		const avg = (frames: number[]) => {
			let r = 0;
			let pt = 0;
			for (const fr of frames) {
				const x = relAt(fr);
				r += x.rel;
				pt += x.pitch;
			}
			return { rel: r / frames.length, pitch: pt / frames.length };
		};
		let lookX = 0;
		let lookY = 0;
		const now = relAt(f);
		if (now.has || relAt(f - 8).has) {
			const headLag = avg([f - 3, f - 5, f - 7, f - 9, f - 11]);
			const torsoLag = avg([f - 8, f - 12, f - 16, f - 20]);
			// Staging cheat: the head turns at most ~26°, the eyes do the rest, so faces stay readable to camera.
			const hy = clamp(headLag.rel, -0.45, 0.45);
			pose.headYaw += hy;
			pose.twist += clamp((torsoLag.rel - clamp(torsoLag.rel, -0.45, 0.45)) * 0.25 + clamp(torsoLag.rel, -0.45, 0.45) * 0.1, -0.2, 0.2);
			// headPitch > 0 = face down. The head covers part of the vertical angle (at most ~16° down, so the
			// eyes stay readable to the camera), the pupils do the rest.
			const hp = clamp(-headLag.pitch * 0.8, -0.4, 0.2);
			pose.headPitch += hp;
			lookX = clamp(-(now.rel - hy) * 1.4, -1, 1);
			lookY = clamp(-(now.pitch + hp) * 1.6, -1, 1);
		}

		// Face: expression keys / auto from the script tags, with a blink at each change.
		const manual = m.expr ?? [];
		const manualAt = (fr: number) => {
			let cur: Expression | 'auto' = 'auto';
			for (const [k, v] of manual) if (k <= fr) cur = v;
			return cur;
		};
		// Layered acting is the default (approved for every scene): directed keys (`face`) or keys built
		// from the script tags + hand-keyed expressions; `layered: false` keeps the old whole-face blend.
		let state: FaceState = staticFace('senang');
		let act: FaceActOut | undefined;
		{
			const auto: FaceKey[] = [[-9999, { eyes: 'open', brows: 'neutral', mouth: 'closed' }]];
			for (const l of lines) {
				if (manualAt(l.s) !== 'auto') continue;
				if (l.d.speaker === m.who) {
					auto.push([l.s - 2, speakAct(l.d.expression)]);
					auto.push([l.e + 10, { eyes: 'listen', mouth: 'closed' }]);
				} else auto.push([l.s + 8, listenAct(l.d.expression)]);
			}
			for (const [k, v] of manual) if (v !== 'auto') auto.push([k, exprAct(v)]);
			// directed keys refine the automatic ones (they win from their frame until the next line's key)
			const keys: [number, FaceChannels][] = [...auto, ...(m.face ?? [])].map(([k, a]) => [k, resolveAct(a, m.spec)]);
			keys.sort((a, b) => a[0] - b[0]);
			act = faceAt(keys, f, m.spec);
			// a blink only where a directed key asks for one (a thought / decision beat)
			if (m.face) for (const [k, a] of m.face) if (a.blink && f >= k && f < k + 6) state = withBlink(state, Math.sin((Math.PI * (f - k)) / 6));
		}
		// Deterministic idle blinks.
		let tb = 30 + Math.floor(hash(seed, 1) * 60);
		let i = 0;
		while (tb < f + 8) {
			const d = f - tb;
			if (d >= 0 && d < 6) state = withBlink(state, Math.sin((Math.PI * d) / 6));
			tb += 75 + Math.floor(hash(seed, ++i) * 80);
		}

		// R6 legs have no knees: a crouch (hips lowered) would push the soles into the surface. Each leg
		// opens just enough (L forward, R back) that its sole stays on the surface it stands on.
		if (pose.hipY < -0.015 && pose.hipY > -0.32 && g !== 'crawl' && sp < 0.004) {
			const th = Math.acos(clamp(1 + pose.hipY / B.legVis, -1, 1));
			if (Math.abs(pose.legLFwd) < th) pose.legLFwd = (pose.legLFwd < -0.001 ? -1 : 1) * th;
			if (Math.abs(pose.legRFwd) < th) pose.legRFwd = (pose.legRFwd > 0.001 ? 1 : -1) * th;
		} else if (g !== 'crawl' && sp >= 0.004 && pose.hipY < -0.03 && pose.hipY > -0.2) pose.hipY = -0.03; // walking: the gait owns the legs, no dip into the floor

		if (act) {
			// The upper lid follows a downward gaze (looking at the panel, the book, the floor).
			const e = act.eye;
			act = { ...act, eye: blinkEye({ ...e, upperLid: Math.max(e.upperLid, 0.22 * clamp(lookY, 0, 1)) }, state.blink) };
		}
		const vis = m.visible ? m.visible(f) : 1;
		out[m.who] = {
			pose,
			face: { state, mouth: mouthOpenAt(m.who, f + sceneStart), lookX, lookY, brow: wordAccentAt(m.who, f + sceneStart), act },
			visible: vis,
			wear: m.wear?.(f),
			head: base[m.who].head,
		};
	}
	return out;
};
