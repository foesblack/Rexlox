import { useAudioData } from '@remotion/media-utils';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episode from './generated/episode.json';
import timeline from './data/timeline.json';

/**
 * Episode engine: timing from narasi.srt (via src/generated/episode.json,
 * written by scripts/validate.mjs), shot context, and the lip-sync envelope.
 */

export type Speaker = 'NARATOR' | 'IBU_GURU' | 'REXLOX' | 'AYAH';

export type Cue = {
	index: number;
	startMs: number;
	endMs: number;
	text: string;
	speaker: Speaker;
};

export const FPS = timeline.video.fps;
export const CUES = episode.cues as Cue[];
export const CAPTIONS = episode.captions;
export const DURATION_IN_FRAMES = episode.audio.durationInFrames;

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
export const SHOTS: ShotInfo[] = timeline.shots.map((s, i, all) => ({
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
	const audio = useAudioData(staticFile(timeline.audio.narration));
	const envelope = useMemo(() => {
		const out = new Float32Array(DURATION_IN_FRAMES + 1);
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
		let s = 0;
		for (let f = 0; f < out.length; f++) {
			const v = Math.min(1, Math.max(0, (rms[f] / ref - 0.12) / 0.88));
			s = v > s ? v : s * 0.55 + v * 0.45;
			out[f] = s < 0.08 ? 0 : s < 0.35 ? 0.33 : s < 0.7 ? 0.66 : 1;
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
	return cue ? env[Math.min(env.length - 1, Math.max(0, g))] : 0;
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
