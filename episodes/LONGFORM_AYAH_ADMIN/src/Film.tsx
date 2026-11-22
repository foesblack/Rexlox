import type { FC } from 'react';
import { AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { DURATION, FPS, H, SceneProvider, TL, W } from './engine';
import { CAPTION_FONT } from './fonts';
import cuesJson from './data/cues.json';
import { S01 } from './scenes3d/S01';
import { S02 } from './scenes3d/S02';
import { S03 } from './scenes3d/S03';
import { S04 } from './scenes3d/S04';
import { S05 } from './scenes3d/S05';
import { S06 } from './scenes3d/S06';
import { S07 } from './scenes3d/S07';
import { S08 } from './scenes3d/S08';
import { S09 } from './scenes3d/S09';
import { S10 } from './scenes3d/S10';

/**
 * The whole longform film (3840×2160, 30 fps) — 3D revision: scenes are
 * Roblox R6 3D (src/scenes3d, src/three); the 2D scenes stay in src/scenes as the previous version. One production timeline
 * (src/data/production_timeline.json) drives scenes, the 103 individual
 * dialogue MP3s, captions, music and SFX — for preview and render alike.
 * audio/reference_timeline.mp3 is NOT used (reference only, never double-played).
 */

const SCENES: Record<string, FC> = { S01, S02, S03, S04, S05, S06, S07, S08, S09, S10 };

type Cue = { file: string; at: string; offset?: number; volume: number; to?: string; loop?: boolean; fade?: number };
const CUES = cuesJson as { music: Cue[]; sfx: Cue[] };

/** Resolve "line:ID", "lineEnd:ID", "event:NAME", "eventEnd:NAME", "scene:ID", "sceneEnd:ID" or a frame number. */
export const resolveAt = (ref: string): number => {
	const [kind, id] = ref.split(':');
	if (kind === 'line') return TL.dialogues.find((d) => d.id === id)!.startFrame;
	if (kind === 'lineEnd') {
		const d = TL.dialogues.find((x) => x.id === id)!;
		return d.startFrame + d.durationFrames;
	}
	if (kind === 'event') return TL.events[id].start;
	if (kind === 'eventEnd') return TL.events[id].end;
	if (kind === 'scene') return TL.scenes.find((s) => s.id === id)!.start;
	if (kind === 'sceneEnd') return TL.scenes.find((s) => s.id === id)!.end;
	if (kind === 'end') return DURATION;
	return Number(ref);
};

/**
 * Longform captions (revision 22 Nov 2026, reference style): big 1–3 word
 * chunks that follow the speech, instead of a whole sentence in two lines.
 * Each spoken line is split into short chunks (break after punctuation, at
 * most 3 words / ~16 letters), timed in proportion to their length between
 * the line's speech start and end. Speaker colours stay (Ayah yellow, Ibu pink).
 */
type Chunk = { s: number; e: number; text: string; speaker: string };

const chunkLine = (text: string): string[] => {
	const words = text.split(/\s+/).filter(Boolean);
	const out: string[][] = [];
	let g: string[] = [];
	for (const w of words) {
		const len = [...g, w].join(' ').length;
		if (g.length > 0 && (g.length === 3 || len > 16 || /[.!?,…]$/.test(g[g.length - 1]))) {
			out.push(g);
			g = [];
		}
		g.push(w);
	}
	if (g.length) out.push(g);
	return out.map((x) => x.join(' '));
};

const CHUNKS: Chunk[] = TL.dialogues.flatMap((d) => {
	const s0 = d.startFrame + Math.round((d.speechStartMs / 1000) * FPS);
	const e0 = d.startFrame + Math.round((d.speechEndMs / 1000) * FPS) + 4;
	const parts = chunkLine(d.text);
	const weights = parts.map((p) => Math.max(5, p.length));
	const total = weights.reduce((a, b) => a + b, 0);
	let acc = 0;
	return parts.map((text, i) => {
		const s = Math.round(s0 + ((e0 - s0) * acc) / total);
		acc += weights[i];
		const e = i === parts.length - 1 ? e0 : Math.round(s0 + ((e0 - s0) * acc) / total);
		return { s, e, text, speaker: d.speaker };
	});
});

const Captions = () => {
	const frame = useCurrentFrame();
	const c = CHUNKS.find((x) => frame >= x.s && frame < x.e);
	if (!c) return null;
	const k = frame - c.s;
	// Small pop on each chunk (eased), no flicker between chunks of the same line.
	const pop = interpolate(k, [0, 3, 6], [0.86, 1.06, 1], { extrapolateRight: 'clamp' });
	const color = c.speaker === 'AYAH' ? '#FFD43B' : c.speaker === 'IBU' ? '#FF9EC8' : '#FFFFFF';
	const size = Math.min(168, (W * 0.8) / Math.max(4, c.text.length * 0.55));
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
				<g transform={`translate(${W / 2} ${H - 250}) scale(${pop})`}>
					<text x={0} y={0} textAnchor="middle" fontFamily={CAPTION_FONT} fontSize={size} fill={color} stroke="#0F121C" strokeWidth={size * 0.2} strokeLinejoin="round" paintOrder="stroke">
						{c.text}
					</text>
				</g>
			</svg>
		</AbsoluteFill>
	);
};

const CueAudio = ({ c, folder }: { c: Cue; folder: string }) => {
	const from = resolveAt(c.at) + (c.offset ?? 0);
	const to = c.to ? resolveAt(c.to) : undefined;
	const dur = to !== undefined ? Math.max(1, to - from) : undefined;
	const fade = c.fade ?? 0;
	return (
		<Sequence from={from} durationInFrames={dur} layout="none" name={`${folder} ${c.file}`}>
			<Html5Audio
				src={staticFile(`${folder}/${c.file}`)}
				loop={c.loop}
				volume={(f) => {
					if (!fade || dur === undefined) return c.volume;
					const fin = Math.min(1, (f + 1) / fade);
					const fout = Math.min(1, (dur - f) / fade);
					return c.volume * Math.max(0, Math.min(fin, fout));
				}}
			/>
		</Sequence>
	);
};

export const Film = () => (
	<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
		{TL.scenes.map((s) => {
			const Scene = SCENES[s.id];
			return (
				<Sequence key={s.id} from={s.start} durationInFrames={s.end - s.start} name={`${s.id} — ${s.title}`}>
					<SceneProvider scene={s}>
						<Scene />
					</SceneProvider>
				</Sequence>
			);
		})}
		<Captions />
		{/* 103 individual dialogue MP3s at their production positions (local timestamps untouched) */}
		{TL.dialogues.map((d) => (
			<Sequence key={d.id} from={d.startFrame} durationInFrames={d.durationFrames + 2} layout="none" name={`${d.id} ${d.speaker}`}>
				<Html5Audio src={staticFile(d.audio.replace(/^audio\//, 'audio/'))} volume={1} />
			</Sequence>
		))}
		{CUES.music.map((c, i) => (
			<CueAudio key={`m${i}`} c={c} folder="music" />
		))}
		{CUES.sfx.map((c, i) => (
			<CueAudio key={`s${i}`} c={c} folder="sfx" />
		))}
	</AbsoluteFill>
);
