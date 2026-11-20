import type { Expression } from './master';
import type { Dialogue, Frame, Shot } from './engine';
import {
	announce,
	angry,
	cheer,
	command,
	fingerWag,
	gesture,
	give,
	headTurn,
	laugh,
	offer,
	panicHead,
	pointRight,
	protest,
	proud,
	seq,
	shock,
	shrug,
	slump,
	wave,
	type PoseFn,
} from './rig/poses';

/**
 * Automatic acting from the script's expression tags (acting directions,
 * never displayed): the speaker gets a pose + face for the tag; every other
 * cast member reacts (turns toward the speaker, face matching the moment).
 * Scene-specific action windows override this (see `actions`).
 */

const calm: PoseFn = () => ({});

const SPEAK: Record<string, [PoseFn, Expression]> = {
	shocked: [shock, 'kaget'],
	confident: [proud, 'senang'],
	panicked: [panicHead, 'kaget'],
	pleased: [gesture, 'senang'],
	worried: [shrug, 'sedih'],
	skeptical: [shrug, 'penasaran'],
	playful: [wave, 'senang'],
	surprised: [shock, 'kaget'],
	amused: [laugh, 'senang'],
	curious: [headTurn(1, 0), 'penasaran'],
	casual: [gesture, 'senang'],
	alarmed: [shock, 'kaget'],
	satisfied: [proud, 'senang'],
	dry: [gesture, 'tekad'],
	incredulous: [shock, 'kaget'],
	'matter-of-fact': [gesture, 'tekad'],
	protesting: [protest, 'marah'],
	stern: [command, 'tekad'],
	thinking: [headTurn(-1, 0), 'penasaran'],
	excited: [cheer, 'senang'],
	cheeky: [gesture, 'senang'],
	determined: [proud, 'tekad'],
	urgent: [pointRight, 'kaget'],
	frustrated: [angry, 'marah'],
	warning: [fingerWag, 'kaget'],
	shouting: [announce, 'kaget'],
	embarrassed: [shrug, 'sedih'],
	relieved: [cheer, 'senang'],
	proud: [proud, 'senang'],
	warm: [offer, 'senang'],
	soft: [give, 'senang'],
	uneasy: [shrug, 'penasaran'],
	confused: [shrug, 'penasaran'],
	breathless: [slump, 'kaget'],
	flustered: [panicHead, 'kaget'],
	reading: [headTurn(1, 0), 'penasaran'],
	impatient: [gesture, 'tekad'],
	disbelieving: [shock, 'kaget'],
	quiet: [slump, 'sedih'],
	hopeful: [gesture, 'senang'],
	hesitant: [shrug, 'sedih'],
	disappointed: [slump, 'sedih'],
	gentle: [give, 'senang'],
	considering: [headTurn(-1, 0), 'penasaran'],
	serious: [command, 'tekad'],
	resolved: [proud, 'tekad'],
	trying: [shock, 'tekad'],
	focused: [gesture, 'tekad'],
	concerned: [shrug, 'penasaran'],
	calling: [wave, 'senang'],
	nervous: [shrug, 'kaget'],
	reassuring: [give, 'senang'],
	checking: [headTurn(1, 0), 'penasaran'],
	explaining: [gesture, 'senang'],
	reflective: [slump, 'sedih'],
	dismayed: [shock, 'sedih'],
};

const tagOf = (expression: string) => expression.replace(/[[\]]/g, '').trim().toLowerCase();

export const speakPose = (expression: string): [PoseFn, Expression] => SPEAK[tagOf(expression)] ?? [gesture, 'senang'];

/** How a listener reacts to a line with this tag. */
export const listenFace = (expression: string): Expression => {
	const t = tagOf(expression);
	if (['shouting', 'alarmed', 'panicked', 'urgent', 'shocked', 'incredulous', 'disbelieving', 'flustered', 'surprised'].includes(t)) return 'kaget';
	if (['amused', 'playful', 'cheeky', 'excited', 'relieved', 'warm', 'pleased', 'calling'].includes(t)) return 'senang';
	if (['soft', 'quiet', 'disappointed', 'hesitant', 'gentle', 'reflective', 'worried'].includes(t)) return 'sedih';
	if (['stern', 'frustrated', 'protesting'].includes(t)) return 'tekad';
	return 'penasaran';
};

export type ActionWindow = { from: number; to: number; pose?: PoseFn; expr?: Expression };

/**
 * Pose + expression timelines for one cast member in a scene.
 * `lines` = this scene's dialogues with scene-relative starts; `who` = speaker
 * key of this character (REXLOX / AYAH / IBU / an NPC key); `side` = where the
 * others usually are (−1 left / +1 right) for the listening head turn.
 */
export const buildActing = (
	who: string,
	lines: { s: number; e: number; d: Dialogue }[],
	actions: ActionWindow[] = [],
	side: 1 | -1 = 1,
	listens = true,
) => {
	const poseKeys: [number, PoseFn][] = [[-9999, calm]];
	const exprKeys: [number, Expression][] = [[-9999, 'senang']];
	const blocked = (f: number) => actions.some((a) => f >= a.from && f < a.to);
	for (const l of lines) {
		if (l.d.speaker === who) {
			const [p, e] = speakPose(l.d.expression);
			if (!blocked(l.s)) poseKeys.push([l.s - 3, p]);
			if (!blocked(l.s)) exprKeys.push([l.s - 2, e]);
			if (!blocked(l.e + 6)) poseKeys.push([l.e + 6, calm]);
		} else if (listens) {
			if (!blocked(l.s + 6)) poseKeys.push([l.s + 6, headTurn(side, 0)]);
			if (!blocked(l.s + 8)) exprKeys.push([l.s + 8, listenFace(l.d.expression)]);
		}
	}
	for (const a of actions) {
		if (a.pose) poseKeys.push([a.from, a.pose]);
		if (a.expr) exprKeys.push([a.from, a.expr]);
		poseKeys.push([a.to, calm]);
	}
	poseKeys.sort((a, b) => a[0] - b[0]);
	exprKeys.sort((a, b) => a[0] - b[0]);
	return { pose: seq(poseKeys, 9), expr: exprKeys };
};

/* ---------------- Automatic shots ---------------- */

/** Head height above the feet in character units (Rexlox/NPC/Ibu vs Ayah, who is taller). */
export const HEAD_UNITS: Record<string, number> = { REXLOX: 520, AYAH: 590, IBU: 520, NPC: 470 };

export type CastPos = (f: number) => { x: number; y: number; u: number };

const CLOSE_TAGS = new Set(['shocked', 'panicked', 'shouting', 'alarmed', 'incredulous', 'disbelieving', 'surprised', 'flustered', 'soft', 'quiet', 'hesitant', 'disappointed', 'resolved']);

/**
 * One shot per line on the speaker (medium; close-up for big emotions), a
 * two-shot every few lines, and a cut to the listener's reaction on long
 * lines. Explicit shots (action windows, inserts) win: any auto shot that
 * would start inside them is dropped.
 */
export const autoShots = (
	lines: { s: number; e: number; d: Dialogue }[],
	pos: Record<string, CastPos>,
	explicit: Shot[] = [],
	opts: { med?: number; close?: number; two?: number } = {},
): Shot[] => {
	const med = opts.med ?? 1.7;
	const close = opts.close ?? 2.3;
	const head = (who: string, f: number) => {
		const p = pos[who](f);
		return { x: p.x, y: p.y - (HEAD_UNITS[who] ?? 500) * p.u, u: p.u };
	};
	const out: Shot[] = [];
	lines.forEach((l, i) => {
		const who = l.d.speaker in pos ? l.d.speaker : Object.keys(pos)[0];
		const others = Object.keys(pos).filter((k) => k !== who && ['REXLOX', 'AYAH', 'IBU'].includes(k));
		const h = head(who, l.s);
		const tag = tagOf(l.d.expression);
		const isClose = CLOSE_TAGS.has(tag);
		let a: Frame;
		if (i % 4 === 3 && others.length) {
			const o = head(others[0], l.s);
			const span = Math.abs(h.x - o.x) + 900;
			const z = Math.min(1.5, Math.max(0.7, 3400 / span));
			a = { x: (h.x + o.x) / 2, y: (h.y + o.y) / 2 + 340, z };
		} else {
			const z = isClose ? close : med;
			a = { x: h.x, y: h.y + (isClose ? 140 : 300), z };
		}
		out.push({ from: Math.max(0, l.s - 2), a, b: { ...a, z: a.z * 1.04 } });
		const len = l.e - l.s;
		if (len > 110 && others.length) {
			const o = head(others[0], l.s + Math.round(len * 0.62));
			const r: Frame = { x: o.x, y: o.y + 300, z: med };
			out.push({ from: l.s + Math.round(len * 0.62), a: r, b: { ...r, z: r.z * 1.03 } });
		}
	});
	const inExplicit = (f: number) => explicit.some((e) => f >= e.from && f < (e.to ?? e.from));
	const kept = out.filter((s) => !inExplicit(s.from));
	// When an explicit shot ends, resume the auto framing that would be running then.
	const resumes: Shot[] = [];
	for (const e of explicit) {
		if (e.to === undefined || inExplicit(e.to)) continue;
		if (kept.some((s) => s.from === e.to)) continue;
		const prev = [...out].filter((s) => s.from <= e.to!).pop();
		if (prev) resumes.push({ ...prev, from: e.to });
	}
	return [...kept, ...resumes, ...explicit].sort((p, q) => p.from - q.from);
};
