import { Easing } from 'remotion';
import { listenFace, speakPose } from '../acting';
import { expressionChange, withBlink, type CharacterSpec, type Expression, type FaceState } from '../master';
import { mouthOpenAt, wordAccentAt, type Dialogue } from '../engine';
import { bodyOf, NEUTRAL, type FaceInput, type Pose3D } from './Rig3D';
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
/** [frame, x, z, y?] (scene-relative frames). */
export type PathKey = [number, number, number, number?];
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
	/** Speaks with auto gestures (main cast). */
	talk?: boolean;
	/** Turn the body partly toward whoever speaks (when not moving). Default true. */
	listenTurn?: boolean;
	visible?: (f: number) => number;
	seed?: number;
};

export type Line = { s: number; e: number; d: Dialogue };

const EASE = Easing.inOut(Easing.cubic);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => {
	if (!Number.isFinite(a)) return 0;
	return a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2));
};

/** Position at frame f from path keys (eased between keys). */
export const pathAt = (keys: PathKey[], f: number): Vec3 => {
	const ks = keys;
	if (f <= ks[0][0]) return [ks[0][1], ks[0][3] ?? 0, ks[0][2]];
	for (let i = 0; i < ks.length - 1; i++) {
		const a = ks[i];
		const b = ks[i + 1];
		if (f >= a[0] && f <= b[0]) {
			const t = b[0] === a[0] ? 1 : EASE((f - a[0]) / (b[0] - a[0]));
			return [a[1] + (b[1] - a[1]) * t, (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * t, a[2] + (b[2] - a[2]) * t];
		}
	}
	const l = ks[ks.length - 1];
	return [l[1], l[3] ?? 0, l[2]];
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
			arr.push(arr[k - 1] + Math.hypot(p[0] - prev[0], p[2] - prev[2]));
			prev = p;
		}
		distCache.set(keys, arr);
	}
	const i = Math.floor(f - keys[0][0]);
	if (i <= 0) return 0;
	if (i >= arr.length - 1) return arr[arr.length - 1];
	return arr[i] + (arr[i + 1] - arr[i]) * (f - keys[0][0] - i);
};

const speedAt = (keys: PathKey[], f: number) => {
	const a = pathAt(keys, f - 1);
	const b = pathAt(keys, f + 1);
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

export type CastFrame = { pose: Pose3D; face: FaceInput; visible: number; head: Vec3 };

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
			if (i < ys.length - 1 && f >= ys[i][0]) {
				const b = val(i + 1);
				const span = ys[i + 1][0] - ys[i][0];
				const t = EASE(clamp((f - ys[i][0]) / Math.max(1, Math.min(span, 14)), 0, 1));
				// turn happens over the last ≤14 frames before the next key
				const startTurn = ys[i + 1][0] - Math.min(span, 14);
				const tt = f < startTurn ? 0 : EASE(clamp((f - startTurn) / Math.max(1, Math.min(span, 14)), 0, 1));
				yaw = a + wrap(b - a) * (span <= 14 ? t : tt);
			} else yaw = a;
		}
		// Moving without explicit yaw override in this span → face the travel direction (turns eased).
		const moveDir = (() => {
			const a = pathAt(m.path, f - 3);
			const b = pathAt(m.path, f + 3);
			return Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.02 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : null;
		})();
		const moveW = clamp(sp / 0.025, 0, 1);
		if (moveDir !== null) yaw = yaw + wrap(moveDir - yaw) * (m.yaw?.length ? moveW * 0.85 : moveW);

		// Listener turn toward the speaker (partial, eased) when standing.
		if (speaking && speaking.d.speaker !== m.who && base[speaking.d.speaker] && (m.listenTurn ?? true) && sp < 0.01) {
			const target = base[speaking.d.speaker].pos;
			const want = yawToward(pos, [target[0], target[2]]);
			const k = EASE(clamp((f - speaking.s - 4) / 14, 0, 1)) * (1 - EASE(clamp((f - speaking.e + 6) / 14, 0, 1)));
			yaw += wrap(want - yaw) * 0.22 * k;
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
		else if (moveW > 0) blendInto(pose, M.gait(distAt(m.path, f), g, B), moveW);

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

		// Look: explicit keys, else at the speaker; the speaker looks at the nearest other main character.
		let target: Vec3 | null = null;
		let lk: LookTarget = 'speaker';
		if (m.look) for (const [k, v] of m.look) if (k <= f) lk = v;
		if (Array.isArray(lk)) target = lk;
		else if (typeof lk === 'string' && lk !== 'speaker' && base[lk]) target = base[lk].head;
		else if (lk === 'speaker') {
			if (speaking && speaking.d.speaker !== m.who && base[speaking.d.speaker]) target = base[speaking.d.speaker].head;
			else if (speaking && speaking.d.speaker === m.who) {
				const others = members.filter((o) => o.who !== m.who && ['REXLOX', 'AYAH', 'IBU'].includes(o.who) && (o.visible ? o.visible(f) > 0 : true));
				let best: Vec3 | null = null;
				let bd = 1e9;
				for (const o of others) {
					const h = base[o.who].head;
					const d = Math.hypot(h[0] - pos[0], h[2] - pos[2]);
					if (d < bd) {
						bd = d;
						best = h;
					}
				}
				if (best && bd < 9) target = best;
			}
		}
		let lookX = 0;
		let lookY = 0;
		if (target) {
			const myHead: Vec3 = [pos[0], pos[1] + B.height - B.headH * 0.5 + pose.hipY, pos[2]];
			const rel = wrap(yawToward(myHead, [target[0], target[2]]) - pose.yaw - pose.twist);
			const dist = Math.hypot(target[0] - myHead[0], target[2] - myHead[2]);
			const pitch = Math.atan2(target[1] - myHead[1], Math.max(0.3, dist));
			// Staging cheat: the head turns at most ~35°, the eyes do the rest, so faces stay readable to camera.
			const hy = clamp(rel, -0.45, 0.45);
			const extra = rel - hy;
			pose.headYaw += hy;
			pose.twist += clamp(extra * 0.25 + hy * 0.1, -0.2, 0.2);
			pose.headPitch += clamp(pitch, -0.6, 0.5) * 0.8;
			lookX = clamp(-(rel - hy) * 1.4 - hy * 0.5, -1, 1);
			lookY = clamp(-pitch * 0.6, -1, 1);
		}

		// Face: expression keys / auto from the script tags, with a blink at each change.
		const exprKeys: [number, Expression][] = [[-9999, 'senang']];
		const manual = m.expr ?? [];
		const manualAt = (fr: number) => {
			let cur: Expression | 'auto' = 'auto';
			for (const [k, v] of manual) if (k <= fr) cur = v;
			return cur;
		};
		for (const l of lines) {
			if (l.d.speaker === m.who) exprKeys.push([l.s - 2, speakPose(l.d.expression)[1]]);
			else exprKeys.push([l.s + 8, listenFace(l.d.expression)]);
		}
		for (const [k, v] of manual) if (v !== 'auto') exprKeys.push([k, v]);
		exprKeys.sort((a, b) => a[0] - b[0]);
		const effective = exprKeys.filter(([k, v]) => {
			const mm = manualAt(k);
			return mm === 'auto' ? true : v === mm;
		});
		let ci = 0;
		for (let k = 0; k < effective.length; k++) if (effective[k][0] <= f) ci = k;
		const cur = effective[ci];
		const prev = effective[Math.max(0, ci - 1)];
		let state: FaceState = expressionChange({ frame: f, at: cur[0], from: prev[1], to: cur[1], durationInFrames: 8, blink: prev[1] !== cur[1] });
		// Deterministic idle blinks.
		let tb = 30 + Math.floor(hash(seed, 1) * 60);
		let i = 0;
		while (tb < f + 8) {
			const d = f - tb;
			if (d >= 0 && d < 6) state = withBlink(state, Math.sin((Math.PI * d) / 6));
			tb += 75 + Math.floor(hash(seed, ++i) * 80);
		}

		const vis = m.visible ? m.visible(f) : 1;
		out[m.who] = {
			pose,
			face: { state, mouth: mouthOpenAt(m.who, f + sceneStart), lookX, lookY },
			visible: vis,
			head: base[m.who].head,
		};
	}
	return out;
};
