import { Easing } from 'remotion';
import { buildFacePoses, type BrowPose, type CharacterSpec, type Expression, type EyePose, type MouthPose } from '../master';

/**
 * Layered facial acting (production revision S01, 23 Nov 2026).
 *
 * The master face system blends WHOLE expressions (eyes + brows + mouth swap
 * together behind a blink) — on screen that reads like changing stickers. Here
 * every channel has its own keys and timing, built only from the master's face
 * geometry (same eyes, brows, mouth shapes and positions — no new design):
 *   eyes change first, brows 2 frames later, the mouth 4 frames later, each over
 *   8 eased frames; a blink is added only where a key asks for one.
 * The mouth key is the SILENT mouth: speech still opens it from the audio only
 * (paint.ts), so the mouth moves only while the character speaks.
 */

export type EyeAct = 'open' | 'focus' | 'pleased' | 'firm' | 'smug' | 'wide' | 'listen';
export type BrowAct = 'neutral' | 'focus' | 'firm' | 'pleased' | 'skeptic' | 'up' | 'worried';
export type MouthAct = 'closed' | 'smallSmile' | 'smile' | 'firm' | 'smug' | 'open';
export type FaceAct = { eyes?: EyeAct; brows?: BrowAct; mouth?: MouthAct; blink?: boolean };
export type FaceKey = [frame: number, act: FaceAct];

/** One resolved channel set (concrete master geometry). */
export type FaceChannels = { eye?: EyePose; brow?: BrowPose; browR?: BrowPose; mouth?: MouthPose; fx?: string };
export type FaceActOut = { eye: EyePose; brow: BrowPose; browR: BrowPose; mouths: { mouth: MouthPose; opacity: number }[]; fx: { fx: string; amount: number }[] };

const EYE: Record<EyeAct, Partial<EyePose>> = {
	open: {},
	listen: { upperLid: 0.07, upperLidCurve: 0.8 },
	focus: { upperLid: 0.2, upperLidCurve: 0.45, lowerLid: 0.06 },
	pleased: { upperLid: 0.05, lowerLid: 0.26 },
	firm: { upperLid: 0.22, upperLidTilt: 0.05, upperLidCurve: 0.3, lowerLid: 0.08 },
	smug: { upperLid: 0.28, upperLidCurve: 0.4, lowerLid: 0.16 },
	wide: { rx: 31 * 1.08, ry: 37 * 1.08 },
};
const BROW: Record<BrowAct, [BrowPose, BrowPose?]> = {
	neutral: [{ outerY: 184, innerY: 184, ctrlY: 180 }],
	focus: [{ outerY: 183, innerY: 190, ctrlY: 186 }],
	firm: [{ outerY: 180, innerY: 195, ctrlY: 188 }],
	pleased: [{ outerY: 182, innerY: 181, ctrlY: 175 }],
	up: [{ outerY: 179, innerY: 177, ctrlY: 170 }],
	worried: [{ outerY: 190, innerY: 174, ctrlY: 182 }],
	// one brow up (image right), the other level: sure of himself, a little defensive
	skeptic: [{ outerY: 185, innerY: 188, ctrlY: 184 }, { outerY: 173, innerY: 177, ctrlY: 163 }],
};
const C = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number): MouthPose => ({ kind: 'curve', x1, y1, cx, cy, x2, y2 });
const MOUTH: Record<MouthAct, MouthPose> = {
	closed: C(303, 304, 331, 309, 359, 304),
	firm: C(305, 308, 331, 305, 357, 308),
	smallSmile: C(298, 299, 331, 316, 364, 299),
	smile: C(290, 295, 331, 326, 372, 295),
	smug: C(301, 307, 340, 314, 369, 295),
	open: { kind: 'oval', cx: 331, cy: 306, rx: 14, ry: 16 },
};

const posesCache = new Map<CharacterSpec, ReturnType<typeof buildFacePoses>>();
const posesOf = (spec: CharacterSpec) => {
	let p = posesCache.get(spec);
	if (!p) {
		p = buildFacePoses(spec.face);
		posesCache.set(spec, p);
	}
	return p;
};
/** The character's neutral open eye (master Senang eye, never the smile arcs). */
const baseEye = (spec: CharacterSpec): EyePose => ({ ...posesOf(spec).senang.eye, smile: 0 });

/** Directed face key → concrete channels. Only the channels the key names are set. */
export const resolveAct = (a: FaceAct, spec: CharacterSpec): FaceChannels => {
	const out: FaceChannels = {};
	if (a.eyes) out.eye = { ...baseEye(spec), ...EYE[a.eyes] };
	if (a.brows) {
		out.brow = BROW[a.brows][0];
		out.browR = BROW[a.brows][1] ?? BROW[a.brows][0];
	}
	if (a.mouth) out.mouth = MOUTH[a.mouth];
	return out;
};

/** A whole master expression as channels (for characters still keyed by expression, staggered the same way). */
export const expressionChannels = (e: Expression, spec: CharacterSpec): FaceChannels => {
	const p = posesOf(spec)[e];
	return { eye: p.eye, brow: p.brow, browR: p.browImageRight ?? p.brow, mouth: p.mouth, fx: p.fx };
};

const EASE = Easing.inOut(Easing.cubic);
const DUR = 8;
const OFF = { eye: 0, brow: 2, mouth: 4, fx: 4 } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const channelAt = <K extends keyof FaceChannels>(keys: [number, FaceChannels][], ch: K, f: number): { prev: FaceChannels[K]; cur: FaceChannels[K]; t: number } => {
	const fr = f - OFF[ch === 'browR' ? 'brow' : (ch as 'eye' | 'brow' | 'mouth' | 'fx')];
	let prev: FaceChannels[K] = undefined;
	let cur: FaceChannels[K] = undefined;
	let at = -1e9;
	for (const [k, c] of keys) {
		if (c[ch] === undefined) continue;
		if (cur === undefined) {
			cur = c[ch];
			prev = c[ch];
			at = -1e9;
			if (k <= fr) at = k;
			continue;
		}
		if (k > fr) break;
		prev = cur;
		cur = c[ch];
		at = k;
	}
	return { prev, cur, t: EASE(Math.min(1, Math.max(0, (fr - at) / DUR))) };
};

const mixEye = (a: EyePose, b: EyePose, t: number): EyePose => {
	const o = { ...a };
	(Object.keys(a) as (keyof EyePose)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
	return o;
};
const mixBrow = (a: BrowPose, b: BrowPose, t: number): BrowPose => ({ outerY: lerp(a.outerY, b.outerY, t), innerY: lerp(a.innerY, b.innerY, t), ctrlY: lerp(a.ctrlY, b.ctrlY, t) });

/** Channels at frame f (keys sorted by frame). `fallback` fills channels no key has set yet. */
export const faceAt = (keys: [number, FaceChannels][], f: number, spec: CharacterSpec): FaceActOut => {
	const base = expressionChannels('senang', spec);
	const eye = channelAt(keys, 'eye', f);
	const brow = channelAt(keys, 'brow', f);
	const browR = channelAt(keys, 'browR', f);
	const mouth = channelAt(keys, 'mouth', f);
	const fx = channelAt(keys, 'fx', f);
	const e0 = eye.prev ?? baseEye(spec);
	const e1 = eye.cur ?? e0;
	const outEye = mixEye(e0, e1, eye.t);
	if (e0.smile !== e1.smile) outEye.smile = e1.smile > e0.smile ? (eye.t > 0.5 ? e1.smile : e0.smile) : eye.t > 0.5 ? e1.smile : e0.smile;
	const b0 = brow.prev ?? base.brow!;
	const b1 = brow.cur ?? b0;
	const r0 = browR.prev ?? b0;
	const r1 = browR.cur ?? r0;
	const m0 = mouth.prev ?? MOUTH.closed;
	const m1 = mouth.cur ?? m0;
	let mouths: FaceActOut['mouths'];
	if (m0.kind === 'curve' && m1.kind === 'curve') mouths = [{ mouth: C(lerp(m0.x1, m1.x1, mouth.t), lerp(m0.y1, m1.y1, mouth.t), lerp(m0.cx, m1.cx, mouth.t), lerp(m0.cy, m1.cy, mouth.t), lerp(m0.x2, m1.x2, mouth.t), lerp(m0.y2, m1.y2, mouth.t)), opacity: 1 }];
	else if (m0 === m1) mouths = [{ mouth: m1, opacity: 1 }];
	else mouths = [...(mouth.t < 1 ? [{ mouth: m0, opacity: 1 - mouth.t }] : []), ...(mouth.t > 0 ? [{ mouth: m1, opacity: mouth.t }] : [])];
	const f0 = fx.prev ?? 'none';
	const f1 = fx.cur ?? f0;
	const fxs: FaceActOut['fx'] = [];
	if (f0 !== 'none' && f0 === f1) fxs.push({ fx: f0, amount: 1 });
	else {
		if (f0 !== 'none' && fx.t < 1) fxs.push({ fx: f0, amount: 1 - fx.t });
		if (f1 !== 'none' && fx.t > 0) fxs.push({ fx: f1, amount: fx.t });
	}
	return { eye: outEye, brow: mixBrow(b0, b1, brow.t), browR: mixBrow(r0, r1, browR.t), mouths, fx: fxs };
};

/** Blink on top of a resolved eye (same rule as the master's resolveFace). */
export const blinkEye = (e: EyePose, blink: number): EyePose => {
	const b = Math.min(1, Math.max(0, blink));
	if (b <= 0) return e;
	return { ...e, upperLid: lerp(e.upperLid, 1.08, b), upperLidTilt: lerp(e.upperLidTilt, 0, b), upperLidCurve: lerp(e.upperLidCurve, 1, b) };
};

/* ---------- automatic acting from the script tags (all scenes, revision 23 Nov 2026) ---------- */

const A = (eyes: EyeAct, brows: BrowAct, mouth: MouthAct): FaceAct => ({ eyes, brows, mouth });
const SPEAK_ACT: Record<string, FaceAct> = {
	// sure / stating
	confident: A('firm', 'firm', 'firm'),
	determined: A('firm', 'firm', 'firm'),
	stern: A('firm', 'firm', 'firm'),
	serious: A('firm', 'firm', 'firm'),
	resolved: A('firm', 'firm', 'closed'),
	'matter-of-fact': A('listen', 'neutral', 'firm'),
	explaining: A('open', 'up', 'closed'),
	warning: A('firm', 'firm', 'firm'),
	// pleased / light
	pleased: A('pleased', 'pleased', 'smallSmile'),
	satisfied: A('pleased', 'pleased', 'smallSmile'),
	proud: A('pleased', 'up', 'smallSmile'),
	amused: A('pleased', 'pleased', 'smile'),
	playful: A('pleased', 'skeptic', 'smug'),
	cheeky: A('smug', 'skeptic', 'smug'),
	excited: A('wide', 'up', 'smile'),
	warm: A('pleased', 'pleased', 'smallSmile'),
	gentle: A('listen', 'pleased', 'smallSmile'),
	reassuring: A('listen', 'pleased', 'smallSmile'),
	relieved: A('pleased', 'worried', 'smallSmile'),
	hopeful: A('open', 'up', 'smallSmile'),
	casual: A('open', 'neutral', 'closed'),
	calling: A('open', 'up', 'closed'),
	// doubt / thought
	skeptical: A('smug', 'skeptic', 'firm'),
	dry: A('smug', 'neutral', 'firm'),
	curious: A('open', 'skeptic', 'closed'),
	thinking: A('focus', 'skeptic', 'closed'),
	considering: A('focus', 'skeptic', 'closed'),
	reading: A('focus', 'focus', 'closed'),
	focused: A('focus', 'focus', 'closed'),
	checking: A('focus', 'focus', 'closed'),
	trying: A('focus', 'focus', 'firm'),
	// surprise / alarm
	shocked: A('wide', 'up', 'open'),
	surprised: A('wide', 'up', 'open'),
	alarmed: A('wide', 'worried', 'open'),
	panicked: A('wide', 'worried', 'open'),
	shouting: A('wide', 'firm', 'open'),
	urgent: A('wide', 'firm', 'firm'),
	incredulous: A('wide', 'skeptic', 'open'),
	disbelieving: A('wide', 'skeptic', 'open'),
	breathless: A('wide', 'worried', 'open'),
	flustered: A('wide', 'worried', 'firm'),
	// low / worried
	worried: A('listen', 'worried', 'closed'),
	concerned: A('listen', 'worried', 'closed'),
	uneasy: A('listen', 'worried', 'firm'),
	nervous: A('listen', 'worried', 'firm'),
	hesitant: A('listen', 'worried', 'closed'),
	soft: A('listen', 'worried', 'closed'),
	quiet: A('listen', 'worried', 'closed'),
	disappointed: A('listen', 'worried', 'firm'),
	dismayed: A('wide', 'worried', 'firm'),
	embarrassed: A('listen', 'worried', 'smallSmile'),
	confused: A('open', 'skeptic', 'closed'),
	reflective: A('listen', 'neutral', 'closed'),
	// pushing back
	protesting: A('wide', 'firm', 'firm'),
	frustrated: A('firm', 'firm', 'firm'),
	impatient: A('firm', 'firm', 'firm'),
};
const tagKey = (expression: string) => expression.replace(/[[\]]/g, '').trim().toLowerCase();

/** The speaker's face for a line (silent mouth = between words; speech opens it from the audio). */
export const speakAct = (expression: string): FaceAct => SPEAK_ACT[tagKey(expression)] ?? A('open', 'neutral', 'closed');

const LISTEN_WIDE = new Set(['shouting', 'alarmed', 'panicked', 'urgent', 'shocked', 'incredulous', 'disbelieving', 'flustered', 'surprised', 'breathless']);
const LISTEN_GLAD = new Set(['amused', 'playful', 'cheeky', 'excited', 'relieved', 'warm', 'pleased', 'satisfied', 'proud', 'calling']);
const LISTEN_LOW = new Set(['soft', 'quiet', 'disappointed', 'hesitant', 'gentle', 'reflective', 'worried', 'concerned', 'uneasy', 'nervous', 'dismayed']);
const LISTEN_FIRM = new Set(['stern', 'frustrated', 'protesting', 'impatient', 'warning', 'confident', 'determined']);

/** A listener's reaction to a line — mouth CLOSED (only speakers move their mouth). */
export const listenAct = (expression: string): FaceAct => {
	const t = tagKey(expression);
	if (LISTEN_WIDE.has(t)) return A('wide', 'up', 'closed');
	if (LISTEN_GLAD.has(t)) return A('pleased', 'pleased', 'smallSmile');
	if (LISTEN_LOW.has(t)) return A('listen', 'worried', 'closed');
	if (LISTEN_FIRM.has(t)) return A('listen', 'firm', 'firm');
	return A('listen', 'up', 'closed');
};

const EXPR_ACT: Record<Expression, FaceAct> = {
	senang: A('pleased', 'pleased', 'smallSmile'),
	sedih: A('listen', 'worried', 'firm'),
	kaget: A('wide', 'up', 'open'),
	marah: A('firm', 'firm', 'firm'),
	tekad: A('firm', 'firm', 'smug'),
	penasaran: A('open', 'skeptic', 'closed'),
};
/** A hand-keyed master expression played as a directed face (no open grin as a resting face). */
export const exprAct = (e: Expression): FaceAct => EXPR_ACT[e];
