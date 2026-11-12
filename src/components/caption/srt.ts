/**
 * Minimal .srt parser + caption helpers.
 *
 * Color markers in cue text:
 *   {kata}          → accent color (UI.caption.accent)
 *   {merah:kata}    → named color (UI.caption.colors), may span words: {kuning:999 pemain}
 *
 * CLAUDE.md: every caption shows 1–3 words, timed from the .srt.
 */

export type SrtCue = {
	index: number;
	startMs: number;
	endMs: number;
	/** Raw text including color markers. */
	text: string;
};

export type CaptionWord = {
	text: string;
	/** Named color key, 'accent', or undefined for plain white. */
	color?: string;
};

export type TimedWord = CaptionWord & {
	cueIndex: number;
	startFrame: number;
	endFrame: number;
};

const TIME = /(\d+):(\d{2}):(\d{2})[,.](\d{1,3})/;

const toMs = (t: string): number => {
	const m = TIME.exec(t);
	if (!m) throw new Error(`Invalid SRT time: "${t}"`);
	const [, h, mi, s, ms] = m;
	return ((Number(h) * 60 + Number(mi)) * 60 + Number(s)) * 1000 + Number(ms.padEnd(3, '0'));
};

/** Parses .srt text into cues (tolerates BOM, CRLF, extra blank lines). */
export const parseSrt = (raw: string): SrtCue[] => {
	const text = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n').trim();
	if (!text) return [];
	return text.split(/\n{2,}/).flatMap((block) => {
		const lines = block.split('\n').filter((l) => l.trim() !== '');
		const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
		if (timeLineIdx < 0) return [];
		const [a, b] = lines[timeLineIdx].split('-->');
		const index = timeLineIdx > 0 ? Number(lines[0].trim()) : NaN;
		return [
			{
				index: Number.isFinite(index) ? index : 0,
				startMs: toMs(a.trim()),
				endMs: toMs(b.trim()),
				text: lines.slice(timeLineIdx + 1).join(' ').trim(),
			},
		];
	});
};

/** Splits cue text into words, resolving {color:...} markers. */
export const tokenizeCaption = (text: string): CaptionWord[] => {
	const words: CaptionWord[] = [];
	const re = /\{(?:([a-zA-Z]+):)?([^}]*)\}|([^\s{}]+)/g;
	let m: RegExpExecArray | null;
	while ((m = re.exec(text))) {
		if (m[3] !== undefined) {
			words.push({ text: m[3] });
		} else {
			const color = m[1] ?? 'accent';
			for (const w of m[2].split(/\s+/).filter(Boolean)) words.push({ text: w, color });
		}
	}
	return words;
};

/** Plain text of a cue (markers removed). */
export const plainText = (text: string) =>
	tokenizeCaption(text)
		.map((w) => w.text)
		.join(' ');

const msToFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);

/**
 * Word-by-word timing: each cue's time span is shared by its words in
 * proportion to their length (every word gets at least a minimum share),
 * so captions stay inside the .srt timing.
 */
export const timeWords = (cues: SrtCue[], fps: number): TimedWord[] =>
	cues.flatMap((cue) => {
		const words = tokenizeCaption(cue.text);
		if (words.length === 0) return [];
		const start = msToFrame(cue.startMs, fps);
		const end = Math.max(start + 1, msToFrame(cue.endMs, fps));
		const weights = words.map((w) => Math.max(3, w.text.length));
		const total = weights.reduce((s, v) => s + v, 0);
		let acc = 0;
		return words.map((w, i) => {
			const s = start + Math.round(((end - start) * acc) / total);
			acc += weights[i];
			const e = i === words.length - 1 ? end : start + Math.round(((end - start) * acc) / total);
			return { ...w, cueIndex: cue.index, startFrame: s, endFrame: Math.max(s + 1, e) };
		});
	});

/** Cues whose text breaks the CLAUDE.md rule "1–3 words per caption". */
export const cuesOverWordLimit = (cues: SrtCue[], max = 3) =>
	cues.filter((c) => tokenizeCaption(c.text).length > max);

/** Start frame of a cue (1-based SRT index), for driving scene timing from the .srt. */
export const cueStartFrame = (cues: SrtCue[], index: number, fps: number): number => {
	const cue = cues.find((c) => c.index === index);
	if (!cue) throw new Error(`SRT cue #${index} not found`);
	return msToFrame(cue.startMs, fps);
};

export const cueEndFrame = (cues: SrtCue[], index: number, fps: number): number => {
	const cue = cues.find((c) => c.index === index);
	if (!cue) throw new Error(`SRT cue #${index} not found`);
	return msToFrame(cue.endMs, fps);
};
