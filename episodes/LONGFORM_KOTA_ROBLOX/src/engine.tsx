import { createContext, useContext, type ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import production from './data/production_timeline.json';

/**
 * Longform engine (4K, 3840×2160): the production timeline, scene context,
 * word-activity lip-sync, and helpers. Everything is frame-based.
 */

export type Speaker = string;

export type Dialogue = {
	id: string;
	scene: string;
	turn: number;
	speaker: string;
	expression: string;
	text: string;
	audio: string;
	durationMs: number;
	durationFrames: number;
	startFrame: number;
	speechStartMs: number;
	speechEndMs: number;
	direction: string;
	cues: { s: number; e: number; text: string }[];
	words: { s: number; e: number; w: string }[];
};

export type SceneInfo = { id: string; title: string; start: number; end: number };

export const TL = production as unknown as {
	episode: string;
	title: string;
	width: number;
	height: number;
	fps: number;
	durationInFrames: number;
	scenes: SceneInfo[];
	dialogues: Dialogue[];
	events: Record<string, { start: number; end: number; scene: string; desc: string }>;
};

export const W = TL.width; // 3840
export const H = TL.height; // 2160
export const FPS = TL.fps;
export const DURATION = TL.durationInFrames;

const BY_ID = new Map(TL.dialogues.map((d) => [d.id, d]));
export const dialogue = (id: string) => {
	const d = BY_ID.get(id);
	if (!d) throw new Error(`dialogue ${id} not found`);
	return d;
};

/* ---------------- Scene context ---------------- */

const SceneCtx = createContext<SceneInfo | null>(null);

export const SceneProvider = ({ scene, children }: { scene: SceneInfo; children: ReactNode }) => <SceneCtx.Provider value={scene}>{children}</SceneCtx.Provider>;

/**
 * Scene helpers (frames relative to the scene start):
 *  - line(id): start / speech start / end of a dialogue
 *  - ev(name): an authored action window from pacing.json
 *  - lines: this scene's dialogues in order
 */
export const useScene = () => {
	const s = useContext(SceneCtx);
	if (!s) throw new Error('useScene() outside a scene');
	return sceneApi(s);
};

/** Pure scene helpers (same as useScene, without React) — used by the numeric checker. */
export const sceneApi = (s: SceneInfo) => {
	const lines = TL.dialogues.filter((d) => d.scene === s.id);
	const line = (id: string) => {
		const d = dialogue(/^S\d\d_/.test(id) ? id : `${s.id}_${id}`);
		const st = d.startFrame - s.start;
		return { s: st, speech: st + Math.round((d.speechStartMs / 1000) * FPS), e: st + d.durationFrames, d };
	};
	const ev = (name: string) => {
		const e = TL.events[name];
		if (!e) throw new Error(`event ${name} not found`);
		return { s: e.start - s.start, e: e.end - s.start };
	};
	return { ...s, len: s.end - s.start, lines, line, ev };
};

/* ---------------- Lip-sync from word_activity ---------------- */

/** Pure version (global frame): mouth open 0..1 for a speaker. Used by the 3D performers. */
export const mouthOpenAt = (speaker: string, g: number): number => {
	const d = TL.dialogues.find((x) => x.speaker === speaker && g >= x.startFrame && g < x.startFrame + x.durationFrames);
	if (!d) return 0;
	const ms = ((g - d.startFrame) * 1000) / FPS;
	let open = 0;
	if (ms < d.speechStartMs || ms > d.speechEndMs + 60) return 0;
	for (const w of d.words) {
		if (ms < w.s - 40 || ms > w.e + 60) continue;
		const len = Math.max(80, w.e - w.s);
		const t = Math.min(1, Math.max(0, (ms - w.s + 40) / (len + 100)));
		// Syllable-ish flutter inside the word (≈ every 140 ms), always eased.
		const syll = 0.65 + 0.35 * Math.abs(Math.sin(((ms - w.s) / 140) * Math.PI));
		open = Math.max(open, Math.sin(Math.PI * t) * syll);
	}
	return Math.min(1, open);
};

/** Word stress pulses 0..1 (start of each word) for a speaker at global frame g — for small gesture accents. */
export const wordAccentAt = (speaker: string, g: number): number => {
	const d = TL.dialogues.find((x) => x.speaker === speaker && g >= x.startFrame && g < x.startFrame + x.durationFrames);
	if (!d) return 0;
	const ms = ((g - d.startFrame) * 1000) / FPS;
	let a = 0;
	for (const w of d.words) {
		if (w.w.length < 4) continue; // accents on content words only
		const t = (ms - w.s) / 260;
		if (t >= 0 && t < 1) a = Math.max(a, Math.sin(Math.PI * t));
	}
	return a;
};

/**
 * Mouth open 0..1 for a speaker at the current (scene-relative) frame: a
 * smooth bump inside each word of their active line (audio-derived word
 * activity; a guide, not phoneme visemes). 0 when they are not speaking.
 */
export const useMouthOpen = (speaker: Speaker | undefined): number => {
	const s = useContext(SceneCtx);
	const frame = useCurrentFrame();
	if (!speaker || !s) return 0;
	return mouthOpenAt(speaker, frame + s.start);
};

/** Who is speaking at the current scene frame (or null). */
export const useActiveLine = () => {
	const s = useContext(SceneCtx);
	const frame = useCurrentFrame();
	if (!s) return null;
	const g = frame + s.start;
	return TL.dialogues.find((x) => g >= x.startFrame && g < x.startFrame + x.durationFrames) ?? null;
};

/* ---------------- Small helpers ---------------- */

const EASE = Easing.inOut(Easing.cubic);
export const ramp = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Full-frame 4K SVG overlay (world or screen layer). */
export const Svg4K = ({ children }: { children: ReactNode }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{children}
		</svg>
	</AbsoluteFill>
);

/** Caption cues (the package's audio-aligned local SRT, shifted to the global timeline). */
export const CUES = TL.dialogues.flatMap((d) => d.cues.map((c) => ({ id: d.id, speaker: d.speaker, text: c.text, s: d.startFrame + Math.round((c.s / 1000) * FPS), e: d.startFrame + Math.round((c.e / 1000) * FPS) + 2 })));

/** Speech window of each dialogue (global frames). */
export const SPEECH = TL.dialogues.map((d) => ({
	id: d.id,
	speaker: d.speaker,
	s: d.startFrame + Math.round((d.speechStartMs / 1000) * FPS),
	e: d.startFrame + Math.round((d.speechEndMs / 1000) * FPS) + 2,
}));

/** Who is speaking (and whether a caption shows) at a global frame. */
export const speechAtGlobal = (g: number) => {
	const d = SPEECH.find((x) => g >= x.s && g < x.e);
	return { speaker: d ? d.speaker : null, caption: !!d, id: d?.id ?? null };
};
