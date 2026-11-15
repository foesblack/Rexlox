import { useAudioData } from '@remotion/media-utils';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episodeJson from './generated/episode.json';
import timelineJson from './data/timeline.json';

/**
 * Episode engine (REXLOX style v2 template): timing from narasi.srt (via
 * src/generated/episode.json, written by scripts/validate.mjs), shots and
 * cuts, and the lip-sync envelope.
 */

/** Speaker keys of src/data/timeline.json ("speakers"). NARATOR never moves a mouth. */
export type Speaker = string;

export type Cue = {
	index: number;
	startMs: number;
	endMs: number;
	text: string;
	speaker: Speaker;
};

export type Timeline = {
	episode: string;
	title: string;
	video: { width: number; height: number; fps: number };
	audio: { narration: string; srt: string; script: string; narrationVolume: number };
	speakers: Record<string, string>;
	cueSpeaker: Record<string, string>;
	shots: { id: string; first: number; last: number; title: string }[];
	sfx: { file: string; cue: number; offsetMs: number; volume: number }[];
	/** Sync holds: frames of silence after a cue so its visual can finish (SCENE_STYLE.md §0.13). */
	holds?: Record<string, number | string>;
};

export type CaptionChunk = { cue: number; startMs: number; endMs: number; words: number; text: string };

export const TIMELINE = timelineJson as Timeline;
/** One piece of narasi.mp3 placed on the episode timeline (holds = silence between pieces). */
export type AudioSegment = { from: number; trimBefore: number; durationInFrames: number };

const episode = episodeJson as unknown as {
	audio: { durationInFrames: number; audioFrames?: number; segments?: AudioSegment[] };
	cues: Cue[];
	captions: CaptionChunk[];
};

export const FPS = TIMELINE.video.fps;
export const CUES = episode.cues;
export const CAPTIONS = episode.captions;
export const DURATION_IN_FRAMES = episode.audio.durationInFrames;
/** Frames of the original narasi.mp3 (without holds). */
export const AUDIO_FRAMES = episode.audio.audioFrames ?? episode.audio.durationInFrames;
/** narasi.mp3 pieces on the timeline, split only in the silence between SRT lines. */
export const AUDIO_SEGMENTS: AudioSegment[] = episode.audio.segments ?? [{ from: 0, trimBefore: 0, durationInFrames: DURATION_IN_FRAMES }];

/** Episode frame → frame of the original narasi.mp3, or -1 inside a hold (silence). */
export const toAudioFrame = (g: number) => {
	for (const s of AUDIO_SEGMENTS) {
		if (g >= s.from && g < s.from + s.durationInFrames) return g - s.from + s.trimBefore;
	}
	return -1;
};

export const msToFrame = (ms: number) => Math.round((ms / 1000) * FPS);

const cueByIndex = (i: number): Cue => {
	const c = CUES[i - 1];
	if (!c || c.index !== i) throw new Error(`SRT cue #${i} not found`);
	return c;
};

/** Global start/end frame of an SRT cue (1-based index). */
export const cueStart = (i: number) => msToFrame(cueByIndex(i).startMs);
export const cueEnd = (i: number) => msToFrame(cueByIndex(i).endMs);

export type ShotInfo = {
	id: string;
	first: number;
	last: number;
	/** Global frames. */
	from: number;
	to: number;
};

/** Shot spans: from the first cue's start (0 for the first shot) to the next shot's first cue. */
export const SHOTS: ShotInfo[] = TIMELINE.shots.map((s, i, all) => ({
	id: s.id,
	first: s.first,
	last: s.last,
	from: i === 0 ? 0 : cueStart(s.first),
	to: i === all.length - 1 ? DURATION_IN_FRAMES : cueStart(all[i + 1].first),
}));

/* ---------- Shot context ---------- */

const ShotContext = createContext<ShotInfo | null>(null);

export const ShotProvider = ({ shot, children }: { shot: ShotInfo; children: ReactNode }) => (
	<ShotContext.Provider value={shot}>{children}</ShotContext.Provider>
);

export const useShot = () => {
	const shot = useContext(ShotContext);
	if (!shot) throw new Error('useShot() outside a shot');
	const len = shot.to - shot.from;
	/** Local (shot-relative) start/end frame of an SRT cue. */
	const c = (i: number) => ({ s: cueStart(i) - shot.from, e: cueEnd(i) - shot.from });
	return { ...shot, len, c };
};

/* ---------- Lip-sync envelope ---------- */

const LipContext = createContext<Float32Array | null>(null);

/**
 * Decodes narasi.mp3 once (useAudioData waits with delayRender) and turns it
 * into one mouth-open value per video frame: RMS per frame, normalized to the
 * loud parts of the voice, gated, smoothed (fast open, slower close) and
 * quantized into 4 mouth sizes for a cartoon look.
 */
export const LipSyncProvider = ({ children }: { children: ReactNode }) => {
	const audio = useAudioData(staticFile(TIMELINE.audio.narration));
	const envelope = useMemo(() => {
		const out = new Float32Array(AUDIO_FRAMES + 1);
		if (!audio) return out;
		const data = audio.channelWaveforms[0];
		const sr = audio.sampleRate;
		const rms = new Float32Array(out.length);
		for (let f = 0; f < out.length; f++) {
			const a = Math.max(0, Math.floor(((f - 0.5) / FPS) * sr));
			const b = Math.min(data.length, Math.floor(((f + 0.5) / FPS) * sr));
			let sum = 0;
			for (let i = a; i < b; i++) sum += data[i] * data[i];
			rms[f] = b > a ? Math.sqrt(sum / (b - a)) : 0;
		}
		const sorted = Array.from(rms).filter((v) => v > 0.005).sort((x, y) => x - y);
		const ref = sorted.length ? sorted[Math.floor(sorted.length * 0.9)] : 1;
		// Smooth mouth (REXLOX rule §0.13): quick but eased opening, slower closing,
		// then a light 3-frame blur so the mouth never snaps between sizes.
		const raw = new Float32Array(out.length);
		let s = 0;
		for (let f = 0; f < out.length; f++) {
			const v = Math.min(1, Math.max(0, (rms[f] / ref - 0.12) / 0.88));
			s = v > s ? s * 0.35 + v * 0.65 : s * 0.7 + v * 0.3;
			raw[f] = s < 0.06 ? 0 : s;
		}
		for (let f = 0; f < out.length; f++) {
			const a = raw[Math.max(0, f - 1)];
			const b = raw[f];
			const c = raw[Math.min(out.length - 1, f + 1)];
			out[f] = a * 0.25 + b * 0.5 + c * 0.25;
		}
		return out;
	}, [audio]);
	return <LipContext.Provider value={envelope}>{children}</LipContext.Provider>;
};

/** Mouth-open amount (0..1) for a speaker at the current frame; 0 when they are not speaking. */
export const useMouthOpen = (speaker: Speaker | undefined): number => {
	const env = useContext(LipContext);
	const frame = useCurrentFrame();
	const shot = useContext(ShotContext);
	if (!speaker || !env || speaker === 'NARATOR') return 0;
	const g = frame + (shot?.from ?? 0);
	const cue = CUES.find((c) => c.speaker === speaker && g >= msToFrame(c.startMs) && g < msToFrame(c.endMs));
	if (!cue) return 0;
	const a = toAudioFrame(g);
	return a < 0 ? 0 : env[Math.min(env.length - 1, a)];
};

/* ---------- Small animation helpers ---------- */

const EASE = Easing.inOut(Easing.cubic);

/** Eased 0→1 between two local frames. */
export const ramp = (frame: number, a: number, b: number) =>
	interpolate(frame, [a, b], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** Bouncy pop 0→1 starting at a local frame. */
export const usePop = (at: number, damping = 11) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	return spring({ frame: frame - at, fps, config: { damping, mass: 0.6, stiffness: 170 } });
};

/* ---------- Cuts inside a shot (style v2: a cut every ~1–1.5 s) ---------- */

/**
 * One cut inside a shot, from local frame `from` to `to` (shot-relative).
 * Inside a Cut, useCurrentFrame() and useShot().c(i) are CUT-relative, and
 * lip-sync still uses the right global frame.
 */
export const Cut = ({ from, to, children }: { from: number; to: number; children: ReactNode }) => {
	const shot = useContext(ShotContext);
	if (!shot) throw new Error('<Cut> outside a shot');
	if (to <= from) return null;
	return (
		<Sequence from={from} durationInFrames={to - from} name={`cut ${from}–${to}`}>
			<ShotContext.Provider value={{ ...shot, from: shot.from + from, to: shot.from + to }}>{children}</ShotContext.Provider>
		</Sequence>
	);
};
