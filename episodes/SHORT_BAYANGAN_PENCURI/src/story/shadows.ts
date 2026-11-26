import { bez3, clamp, lerp, ramp, recordTrack, smooth, stepTrack, track, win, type V3 } from './ease';
import { B, GRIP } from './ik';
import { lampLevel } from './lamps';
import { rexBody, rexCoin } from './rexlox';
import { trapLip } from './bucket';
import { C05_FLOOR, C_P1, C_STACK, DUO_X, SIL_FOLLOW, SIL_OFFSET, SIL_SCALE, SIL_Z } from './stage';
import { S1, S6 } from './geometry';

/**
 * The two shadow thieves: magical characters drawn as the master R6 outline
 * flattened on the wall (ShadowActor.tsx). Each has its own performance;
 * `mimic` blends toward "being a normal shadow" — the outline Rexlox's pose
 * would throw from its lamp — so the moment a thief stops copying him is
 * readable. One silhouette per lamp: A ← lamp A (left) falls RIGHT of
 * Rexlox, B ← lamp B (right) falls LEFT. A thief exists only while its lamp
 * is on (vis follows the lamp level).
 *
 * In-plane arm angle a: 0 = hanging, +π/2 = straight out to the side, π = up,
 * negative = across the body. len = stretch (rubber arm on the wall).
 * A REACH leaves the wall: a tube from the in-plane hand (root) to a world
 * point along a curve; k = how far it has travelled (hand = curve(k)).
 */
export type Arm2 = { a: number; len: number };
export type ShadowReach = { root: V3; via: V3; target: V3; k: number };
export type EyeKind = 'open' | 'narrow' | 'smug' | 'wide' | 'happy' | 'angry';
export type MouthKind = 'grin' | 'smirk' | 'o' | 'flat' | 'frown' | 'tight';
export type SilFace = { eyes: EyeKind; mouth: MouthKind; lookX: number; lookY: number; squash: number };
export type SilState = {
	id: 'A' | 'B';
	vis: number;
	x: number;
	y: number;
	s: number;
	lean: number;
	headTilt: number;
	crouch: number;
	armL: Arm2;
	armR: Arm2;
	legL: number;
	legR: number;
	face: SilFace;
	reachL?: ShadowReach;
	reachR?: ShadowReach;
};

type Keys = {
	x: number;
	lean: number;
	headTilt: number;
	crouch: number;
	aL: number;
	lenL: number;
	aR: number;
	lenR: number;
	legL: number;
	legR: number;
	lookX: number;
	lookY: number;
	mimic: number;
};
const BASE: Keys = { x: 0, lean: 0, headTilt: 0, crouch: 0, aL: 0.05, lenL: 1, aR: 0.1, lenR: 1, legL: 0, legR: 0, lookX: 0, lookY: 0, mimic: 0 };

/** Where Rexlox's outline from lamp `id` lands on the wall (x of the silhouette). */
export const projectedX = (id: 'A' | 'B', f: number) => SIL_FOLLOW * rexBody(f).x + SIL_OFFSET[id];

/** The outline Rexlox's own pose would throw (a "normal" shadow): arms raised forward read as raised, legs scissor. */
const mimicKeys = (id: 'A' | 'B', f: number): Partial<Keys> => {
	const p = rexBody(f);
	const facingAway = Math.cos(p.yaw) < 0; // seen from the lamp he shows his back: left/right swap on the wall
	const L = { a: p.armLOut + 0.55 * Math.max(0, p.armLFwd), leg: p.legLOut + 0.32 * p.legLFwd };
	const R = { a: p.armROut + 0.55 * Math.max(0, p.armRFwd), leg: p.legROut + 0.32 * p.legRFwd };
	const [l, r] = facingAway ? [R, L] : [L, R];
	// once both lamps are on, each outline keeps its place at its corner of the wall (only the pose copies him)
	const x = f >= 763 ? DUO_X[id] : projectedX(id, f);
	return { x, lean: -p.tilt * 0.8 + Math.sin(p.yaw) * p.lean * 0.3, headTilt: p.headRoll, crouch: p.hipY, aL: l.a, aR: r.a, lenL: 1, lenR: 1, legL: l.leg, legR: r.leg };
};

/* ---------------------------------------------------------------- A ---- */
const AX0 = SIL_FOLLOW * S1[0] + SIL_OFFSET.A; // projected at S1 (right of Rexlox, behind pedestal 1)
const AX6 = SIL_FOLLOW * S6[0] + SIL_OFFSET.A; // projected at the work spot
export const A_KEYS: [number, Partial<Keys>][] = [
	// SH01 copies Rexlox's reach for 6 frames, then its RIGHT arm goes for C01 first (reach 6–18), back to the bag by 36
	[0, { mimic: 1, x: AX0 }],
	[5, { mimic: 1 }],
	[10, { mimic: 0, x: AX0, aR: 1.45, lenR: 1, aL: 0.15, lean: -0.08, lookX: -0.8, lookY: 0.6 }],
	[18, { aR: 1.2, lean: -0.12 }],
	[30, { aR: 0.1, lenR: 1, lean: 0, lookX: 0.4, lookY: 0.1 }],
	[38, { aR: 0.2, lean: 0.05, lookX: -0.6, lookY: 0.3, headTilt: 0.12 }],
	// SH02: smirk, copies his test wave for a moment (86–100), then shows off C01 and puts it back; laughs into its shoulders
	[84, { mimic: 0 }],
	[90, { mimic: 1 }],
	[100, { mimic: 1 }],
	[104, { mimic: 0, x: AX0, aR: 0.2, aL: 0.15, headTilt: 0.1, lean: 0 }],
	[106, { aR: 0.08, lookX: 0, lookY: -0.2 }], // takes C01 out of the hip bag
	[114, { aR: 2.85, lookX: -0.4, lookY: -0.5 }],
	[117, { aR: 3.05 }],
	[120, { aR: 2.85 }],
	[127, { aR: 0.08, headTilt: 0.15, crouch: -0.04 }], // back into the bag, laughing into its shoulders
	// SH03: watches him eye the stack, then the rubber arm across the wall (160–196), sweeps the stack home (196–207)
	[136, { headTilt: -0.05, crouch: 0, lookX: -0.9, lookY: 0.2 }],
	[160, { aR: 1.75, lenR: 1.3, lean: -0.1 }],
	[180, { aR: 2.0, lenR: 4.5, lean: -0.16 }],
	[188, { aR: 2.0, lenR: 4.55 }],
	[198, { aR: 1.98, lenR: 3.8 }],
	[201, { aR: 1.9, lenR: 2.95 }],
	[203, { aR: 1.65, lenR: 2.2 }],
	[205, { aR: 1.1, lenR: 1.5, lean: 0 }],
	[207, { aR: 0.1, lenR: 1 }],
	[214, { aR: 0.15, lookX: -0.6, lookY: 0.5 }],
	// taps its temple, smug
	[222, { aL: 2.6, lenL: 0.85, headTilt: 0.12, lookX: -0.7, lookY: 0.4 }],
	[228, { aL: 2.75 }],
	[234, { aL: 2.6 }],
	[240, { aL: 2.75 }],
	[248, { aL: 0.15, lenL: 1, headTilt: 0.05 }],
	// SH04: sneaks along the wall toward the trap (steps), crouches, two arms out of the wall
	[256, { x: AX0, legL: 0, legR: 0, crouch: 0 }],
	[264, { legL: 0.35, legR: -0.2 }],
	[272, { legL: -0.2, legR: 0.35 }],
	[280, { legL: 0.35, legR: -0.2 }],
	[288, { legL: -0.2, legR: 0.35 }],
	[296, { x: -0.4, legL: 0, legR: 0, lookX: -0.8, lookY: 0.6 }],
	[304, { crouch: -0.12, aL: 0.2, aR: 0.2, lean: -0.06 }],
	[312, { aR: 0.75, lenR: 1.0 }],
	[322, { aL: -0.55, lenL: 1.5 }],
	[340, { aR: 0.75, aL: -0.55, lenL: 1.5 }],
	[350, { aL: 0.15, lenL: 1, aR: 0.08, crouch: 0, lean: 0 }], // pats the bag
	[355, { aR: 0.32 }],
	[360, { aR: 0.08 }],
	[365, { aR: 0.3, lookX: 0.7, lookY: -0.4, headTilt: -0.15 }], // looks away, innocent
	[380, { aR: 0.15, headTilt: -0.1 }],
	// SH05: slides back to where his outline belongs and copies him (innocent) before the light goes
	[420, { mimic: 0, x: -0.4 }],
	[452, { mimic: 1 }],
	[560, { mimic: 1 }],
	// SH07: appears as a "normal" shadow, then takes C06 from his left hand (reach 582–597)
	[576, { mimic: 1 }],
	[582, { mimic: 0, x: AX6, aR: 1.4, aL: 0.1, lean: -0.06, lookX: -0.8, lookY: 0.4 }],
	[597, { aR: 1.75, lean: -0.1 }],
	[606, { aR: 0.08, lean: 0 }],
	[612, { aR: 0.15, headTilt: 0.12, lookX: -0.5, lookY: 0.5 }],
	// SH08: gloats while he walks off, bouncing the full bag
	[660, { headTilt: 0.15, aL: 0.2 }],
	[690, { lookX: 0.6, lookY: 0.2, headTilt: 0.05 }],
	[740, { lookX: 0.8, lookY: 0.4 }],
	// SH09: when B appears both copy Rexlox's walk to the centre, then A shows the bag off with its inner (right) hand
	[766, { mimic: 0 }],
	[776, { mimic: 1 }],
	[800, { mimic: 1 }],
	[806, { mimic: 0, x: DUO_X.A, aR: 0.2, aL: 0.12, lean: 0, crouch: 0, legL: 0, legR: 0 }],
	[812, { aR: 0.05, lookX: 0, lookY: 0.3 }], // unhooks the bag
	[822, { aR: 2.6, lookX: -0.6, lookY: -0.2, headTilt: 0.1 }], // holds it up, proud
	[836, { aR: 2.7, lookX: -0.9, lookY: 0, headTilt: -0.08 }], // suspicious look at B
	[846, { aR: 2.75 }],
	// SH10: three pulls (anticipation in, pull out, rebound) — 870, 913, 960 — growing
	...pulls('A'),
	// SH11: the bag tears, it lets go, staggers, blames B (points)
	[1004, { aR: 2.8, lean: -0.1 }],
	[1010, { aR: 2.8, lean: -0.04, lookX: -0.3, lookY: 0.8 }], // stares at the coins pouring out
	[1046, { aR: 2.8, lean: -0.04 }],
	[1054, { aR: 1.2, lean: 0.24, crouch: -0.05, lookX: 0.3, lookY: 0.6 }], // loses the grip
	[1068, { aR: 0.3, lean: 0.06, crouch: 0, lookX: -0.4, lookY: 0.6 }],
	[1080, { aR: 1.55, lenR: 1.1, lean: -0.06, lookX: -0.9, lookY: 0 }], // blames B
	[1076, { aR: 1.6, headTilt: 0.12 }],
	[1094, { aR: 1.5, lean: -0.1 }],
	[1112, { aR: 1.62, headTilt: -0.1 }],
	[1130, { aR: 1.5 }],
	[1150, { aR: 1.58 }],
	// SH12: stops (1158), looks at Rexlox, at B, handshake 1195–1222, then both reach for C06 (1260–1319)
	[1158, { aR: 0.2, lenR: 1, lean: 0, headTilt: 0, lookX: -0.4, lookY: 0.7 }],
	[1180, { lookX: -0.3, lookY: 0.8 }],
	[1188, { lookX: -0.9, lookY: 0.1 }],
	[1196, { aR: 1.8 }],
	[1203, { aR: 2.3, lenR: 1.0 }],
	[1208, { aR: 2.2 }],
	[1213, { aR: 2.36 }],
	[1218, { aR: 2.22 }],
	[1224, { aR: 2.3 }],
	[1232, { aR: 0.2, headTilt: 0.12, lookX: -0.3, lookY: 0.8 }],
	[1258, { aL: 0.6, crouch: -0.06 }],
	[1272, { aL: 1.0 }],
	[1319, { aL: 1.1 }],
];

/* ---------------------------------------------------------------- B ---- */
export const B_KEYS: [number, Partial<Keys>][] = [
	[0, { mimic: 1 }],
	// SH09: appears as Rexlox's ordinary second shadow and copies the walk, then sees the bag
	[800, { mimic: 1 }],
	[806, { mimic: 0, x: DUO_X.B, aL: 0.12, aR: 0.12, lean: 0, crouch: 0, legL: 0, legR: 0, lookX: 0.4, lookY: 0.1 }],
	[816, { lookX: 0.9, lookY: -0.1, headTilt: 0.1 }],
	[820, { aL: -0.7, aR: -0.7, lenL: 0.9, lenR: 0.9 }], // points at itself (both hands on the chest)
	[828, { aL: -0.85, aR: -0.85 }],
	[834, { aL: 0.4, aR: 0.12, headTilt: -0.08 }],
	[840, { aL: 2.7, lean: 0.06, lookX: 0.9, lookY: 0 }], // grabs the other end
	[846, { aL: 2.75 }],
	...pulls('B'),
	[1004, { aL: 2.8, lean: 0.1 }],
	[1010, { aL: 2.8, lean: 0.04, lookX: 0.3, lookY: 0.8 }],
	[1046, { aL: 2.8, lean: 0.04 }],
	[1054, { aL: 1.2, lean: -0.24, crouch: -0.05, lookX: -0.3, lookY: 0.6 }],
	[1068, { aL: 0.3, lean: -0.06, crouch: 0, lookX: 0.4, lookY: 0.6 }],
	[1082, { aL: 1.55, lenL: 1.1, lean: 0.06, lookX: 0.9, lookY: 0 }],
	[1078, { aL: 1.62, headTilt: -0.12 }],
	[1096, { aL: 1.48, lean: 0.1 }],
	[1114, { aL: 1.62, headTilt: 0.1 }],
	[1132, { aL: 1.5 }],
	[1150, { aL: 1.58 }],
	[1158, { aL: 0.2, lenL: 1, lean: 0, headTilt: 0, lookX: 0.4, lookY: 0.7 }],
	[1180, { lookX: 0.5, lookY: 0.8 }],
	[1188, { lookX: 0.9, lookY: 0.1 }],
	[1196, { aL: 1.8 }],
	[1203, { aL: 2.3, lenL: 1.0 }],
	[1208, { aL: 2.2 }],
	[1213, { aL: 2.36 }],
	[1218, { aL: 2.22 }],
	[1224, { aL: 2.3 }],
	[1232, { aL: 0.2, headTilt: -0.12, lookX: 0.5, lookY: 0.8 }],
	[1258, { aR: 0.6, crouch: -0.06 }],
	[1272, { aR: 1.0 }],
	[1319, { aR: 1.1 }],
];

/** Tug-of-war keys (SH10): anticipation (lean in), pull (lean out), rebound — growing each time. */
function pulls(id: 'A' | 'B'): [number, Partial<Keys>][] {
	// lean > 0 tips the silhouette toward −x: A (right) pulls by leaning +x (lean < 0), B by leaning −x
	const s = id === 'A' ? -1 : 1;
	const out: [number, Partial<Keys>][] = [];
	const P = [870, 913, 960];
	P.forEach((p, i) => {
		const k = 1 + i * 0.6;
		const arm = id === 'A' ? 'aR' : 'aL';
		out.push([p - 8, { lean: -0.01 * s * k, [arm]: 2.7, crouch: -0.02 }]);
		out.push([p, { lean: 0.14 * s * k, [arm]: 2.86 + 0.03 * i, crouch: -0.05 * k }]);
		out.push([p + 10, { lean: 0.05 * s * k, [arm]: 2.78 }]);
	});
	out.push([975, { lean: 0.3 * s, crouch: -0.12 }]);
	out.push([1000, { lean: 0.34 * s, crouch: -0.12 }]);
	return out;
}

/* ---------------- faces (step keys; a quick squash blink hides each change) ---------------- */
const A_FACE: [number, [EyeKind, MouthKind]][] = [
	[0, ['open', 'flat']],
	[8, ['narrow', 'grin']], // nakal
	[60, ['smug', 'smirk']],
	[104, ['happy', 'grin']], // menahan tawa
	[136, ['narrow', 'smirk']],
	[214, ['smug', 'grin']], // sombong
	[300, ['narrow', 'tight']],
	[350, ['open', 'o']], // pura-pura tidak tahu
	[384, ['smug', 'smirk']],
	[452, ['open', 'flat']], // acting "normal"
	[582, ['narrow', 'grin']], // nyengir
	[660, ['smug', 'smirk']],
	[836, ['narrow', 'frown']], // curiga
	[862, ['angry', 'tight']], // serakah
	[1006, ['wide', 'o']], // malu
	[1056, ['angry', 'frown']], // kesal
	[1158, ['open', 'flat']],
	[1188, ['narrow', 'smirk']],
	[1200, ['happy', 'grin']], // bersekongkol
	[1236, ['narrow', 'smirk']],
];
const B_FACE: [number, [EyeKind, MouthKind]][] = [
	[0, ['open', 'flat']],
	[812, ['wide', 'o']],
	[820, ['narrow', 'smirk']], // "mine!"
	[836, ['narrow', 'frown']],
	[862, ['angry', 'tight']],
	[1006, ['wide', 'o']],
	[1056, ['angry', 'frown']],
	[1158, ['open', 'flat']],
	[1188, ['narrow', 'smirk']],
	[1200, ['happy', 'grin']],
	[1236, ['narrow', 'smirk']],
];
const faceOf = (keys: [number, [EyeKind, MouthKind]][], f: number, lookX: number, lookY: number): SilFace => {
	const [eyes, mouth] = stepTrack(keys, f);
	let squash = 0;
	for (const [k] of keys) if (f >= k - 2 && f < k + 3) squash = Math.max(squash, Math.sin((Math.PI * (f - k + 2)) / 5));
	return { eyes, mouth, lookX, lookY, squash };
};

/* ---------------- reaches (leave the wall) ---------------- */
const VIA_UP = (root: V3, target: V3, h: number, swing = 0, ahead = 0): V3 => [(root[0] + target[0]) / 2 + swing, Math.max(root[1], target[1]) + h, (root[2] + target[2]) / 2 + ahead];

/** C06 held in Rexlox's left hand in SH07 (the moment of the grab). */
const C06_HAND_AT_GRAB = () => rexCoin(597, 'L');
/** C06 in Rexlox's right hand in SH12 (moving target; the hands stop short). */
const C06_END = (f: number) => rexCoin(f, 'R');

type ReachDef = { id: string; who: 'A' | 'B'; side: 'L' | 'R'; from: number; to: number; hit: number; back: number; target: (f: number) => V3; /** keep hold of the (moving) target until this frame, then retract */ hold?: number; lift?: number; stopShort?: number; /** sideways bow of the curve (enter from the side of the frame) */ swing?: number; /** bow toward the camera (come round in front) */ ahead?: number };
/** k rises from `from` to 1 at `hit` (contact), stays on the target until `hold` (it may move: the bucket lip), then returns to 0 at `back`. */
export const SHADOW_REACHES: ReachDef[] = [
	{ id: 'A-C01', who: 'A', side: 'R', from: 6, to: 30, hit: 18, back: 27, target: () => C_P1, lift: 0.5 },
	{ id: 'A-stack', who: 'A', side: 'R', from: 176, to: 206, hit: 188, back: 198, target: () => C_STACK[1], lift: 0.4 },
	{ id: 'A-lip', who: 'A', side: 'R', from: 304, to: 358, hit: 312, hold: 350, back: 357, target: (f) => trapLip(f), lift: 0.3 },
	{ id: 'A-C05', who: 'A', side: 'L', from: 322, to: 341, hit: 331, back: 339, target: () => C05_FLOOR, lift: 0.15, ahead: 0.3 },
	{ id: 'A-C06', who: 'A', side: 'R', from: 582, to: 607, hit: 597, back: 605, target: C06_HAND_AT_GRAB, lift: 0.5, swing: 1.1 },
	{ id: 'A-end', who: 'A', side: 'L', from: 1244, to: 1330, hit: 1319, back: 1400, target: C06_END, lift: 0.35, stopShort: 0.13, swing: 0.45, ahead: 2.4 },
	{ id: 'B-end', who: 'B', side: 'R', from: 1248, to: 1330, hit: 1319, back: 1400, target: C06_END, lift: 0.35, stopShort: 0.13, swing: -0.45, ahead: 2.4 },
];

/* ---------------- evaluation ---------------- */
const shoulderLocal = (side: 'L' | 'R', crouch: number) => [(side === 'L' ? 1 : -1) * (B.torsoW / 2 + B.armW / 2 - 0.008), B.hipH + crouch + B.torsoH - 0.012 - B.armW / 2] as const;
/** In-plane hand (grip) of a silhouette arm, world. */
export const silHand = (st: SilState, side: 'L' | 'R', reach = GRIP): V3 => {
	const [sx, sy] = shoulderLocal(side, st.crouch);
	const arm = side === 'L' ? st.armL : st.armR;
	const sgn = side === 'L' ? 1 : -1;
	// body lean rotates the upper body about the hips (in plane)
	const hipY = B.hipH + st.crouch;
	const c = Math.cos(st.lean);
	const s = Math.sin(st.lean);
	const rx = sx * c - (sy - hipY) * s;
	const ry = sx * s + (sy - hipY) * c + hipY;
	const ang = arm.a * sgn + st.lean;
	const L = reach * arm.len;
	const hx = rx + Math.sin(ang) * L;
	const hy = ry - Math.cos(ang) * L;
	return [st.x + hx * st.s, st.y + hy * st.s, SIL_Z + 0.02];
};
/** Hook of A's bag: its RIGHT hip (the side toward Rexlox), where the right hand drops each coin. */
export const silHip = (st: SilState): V3 => [st.x - 0.45 * st.s, st.y + (B.hipH + st.crouch + 0.3) * st.s, SIL_Z + 0.03];

const cache = new Map<string, SilState>();
export const shadowAt = (id: 'A' | 'B', f: number): SilState => {
	const ck = `${id}${f}`;
	const hit = cache.get(ck);
	if (hit) return hit;
	const keys = id === 'A' ? A_KEYS : B_KEYS;
	const k = recordTrack(keys, f, { ...BASE, x: id === 'A' ? AX0 : SIL_OFFSET.B });
	const m = mimicKeys(id, f);
	const w = clamp(k.mimic);
	const mix = (key: keyof Keys) => (m[key] !== undefined ? lerp(k[key], m[key] as number, w) : k[key]);
	// appears / vanishes with its lamp (stretching in from the floor line when it appears)
	const level = lampLevel(f, id);
	const appear = id === 'A' ? ramp(f, 568, 580) : ramp(f, 763, 784);
	const vanish = id === 'A' ? 1 - ramp(f, 475, 484) : 1;
	const litA = id === 'A' ? (f < 475 ? 1 : f < 568 ? vanish : appear) : f < 763 ? 0 : appear;
	const vis = Math.min(level > 0.02 ? 1 : 0, litA);
	const st: SilState = {
		id,
		vis,
		x: mix('x'),
		y: 0.02,
		s: SIL_SCALE * (0.9 + 0.1 * Math.min(1, vis * 1.2)),
		lean: mix('lean'),
		headTilt: mix('headTilt'),
		crouch: mix('crouch'),
		armL: { a: mix('aL'), len: mix('lenL') },
		armR: { a: mix('aR'), len: mix('lenR') },
		legL: mix('legL'),
		legR: mix('legR'),
		face: faceOf(id === 'A' ? A_FACE : B_FACE, f, k.lookX, k.lookY),
	};
	for (const r of SHADOW_REACHES) {
		if (r.who !== id || f < r.from || f >= r.back) continue;
		const hold = r.hold ?? r.hit;
		const kk = f <= r.hit ? smooth((f - r.from) / (r.hit - r.from)) : f <= hold ? 1 : 1 - smooth((f - hold) / (r.back - hold));
		if (kk <= 0) continue;
		const root = silHand(st, r.side);
		const tf = f <= hold ? f : hold; // after letting go the hand retraces the curve from the last grab point
		let target = r.target(tf);
		if (r.stopShort) {
			const d = Math.hypot(target[0] - root[0], target[1] - root[1], target[2] - root[2]);
			const q = Math.max(0, (d - r.stopShort) / d);
			target = [root[0] + (target[0] - root[0]) * q, root[1] + (target[1] - root[1]) * q, root[2] + (target[2] - root[2]) * q];
		}
		const reach: ShadowReach = { root, via: VIA_UP(root, target, r.lift ?? 0.4, r.swing ?? 0, r.ahead ?? 0), target, k: kk };
		if (r.side === 'L') st.reachL = reach;
		else st.reachR = reach;
	}
	if (cache.size > 6000) cache.clear();
	cache.set(ck, st);
	return st;
};

/** The hand of an arm right now: end of the reach curve, or the in-plane hand. */
export const shadowHand = (id: 'A' | 'B', side: 'L' | 'R', f: number): V3 => {
	const st = shadowAt(id, f);
	const r = side === 'L' ? st.reachL : st.reachR;
	if (r) return bez3(r.root, r.via, r.target, r.k);
	return silHand(st, side);
};

/** Is a shadow-reach at full contact at f (for the checker)? */
export const reachContact = (id: string) => SHADOW_REACHES.find((r) => r.id === id)!;
export { track, win };
