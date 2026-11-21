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

/** Longform captions: the active line, shown only while it is spoken; ≤ 2 lines of ~42 characters. */
const Captions = () => {
	const frame = useCurrentFrame();
	const d = TL.dialogues.find((x) => {
		const s = x.startFrame + Math.round((x.speechStartMs / 1000) * FPS);
		const e = x.startFrame + Math.round((x.speechEndMs / 1000) * FPS) + 6;
		return frame >= s && frame < e;
	});
	if (!d) return null;
	const s = d.startFrame + Math.round((d.speechStartMs / 1000) * FPS);
	const e = d.startFrame + Math.round((d.speechEndMs / 1000) * FPS) + 6;
	const o = Math.min(interpolate(frame, [s, s + 4], [0, 1], { extrapolateRight: 'clamp' }), interpolate(frame, [e - 5, e], [1, 0], { extrapolateLeft: 'clamp' }));
	// Split into at most two balanced lines.
	const words = d.text.split(' ');
	let lines = [d.text];
	if (d.text.length > 42) {
		let best = 1;
		let bestDiff = 1e9;
		for (let k = 1; k < words.length; k++) {
			const a = words.slice(0, k).join(' ').length;
			const b = words.slice(k).join(' ').length;
			if (Math.abs(a - b) < bestDiff) {
				bestDiff = Math.abs(a - b);
				best = k;
			}
		}
		lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
	}
	const color = d.speaker === 'AYAH' ? '#FFD43B' : d.speaker === 'IBU' ? '#FF9EC8' : '#FFFFFF';
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
				{lines.map((t, i) => (
					<text
						key={i}
						x={W / 2}
						y={H - 150 - (lines.length - 1 - i) * 128}
						textAnchor="middle"
						fontFamily={CAPTION_FONT}
						fontSize={108}
						fill={color}
						stroke="#0F121C"
						strokeWidth={22}
						strokeLinejoin="round"
						paintOrder="stroke"
					>
						{t}
					</text>
				))}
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
