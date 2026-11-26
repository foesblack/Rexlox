import { useEffect, useState, type FC } from 'react';
import { AbsoluteFill, continueRender, delayRender, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CUES as CUES_TEXT, DURATION, H, SceneProvider, TL, W } from './engine';
import { CAPTION_FONT, lilitaReady } from './fonts';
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
import { S11 } from './scenes3d/S11';
import { S12 } from './scenes3d/S12';
import { S13 } from './scenes3d/S13';
import { S14 } from './scenes3d/S14';
import { S15 } from './scenes3d/S15';

/**
 * LONGFORM_KOTA_ROBLOX (3840×2160, 30 fps): 15 Roblox R6 3D scenes. One production timeline
 * (src/data/production_timeline.json) drives scenes, the 127 individual dialogue MP3s, captions,
 * music and SFX. The package's narasi.mp3 / reference_timeline.mp3 are never used (reference only).
 */

const SCENES: Record<string, FC> = { S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15 };

type Cue = { file: string; at: string; offset?: number; volume: number; to?: string; dur?: number; loop?: boolean; fade?: number };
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
 * Captions: the package's audio-aligned local SRT cues (one sentence / short utterance each), only
 * while it is spoken. Long cues wrap to two lines inside the safe area. No names, ids or tags.
 */
const wrap2 = (t: string): string[] => {
	if (t.length <= 40) return [t];
	const words = t.split(' ');
	let best = 1;
	let diff = 1e9;
	for (let i = 1; i < words.length; i++) {
		const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
		if (d < diff) {
			diff = d;
			best = i;
		}
	}
	return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
};
const Captions = () => {
	const frame = useCurrentFrame();
	const c = CUES_TEXT.find((x) => frame >= x.s && frame < x.e);
	if (!c) return null;
	const k = interpolate(frame - c.s, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
	const color = c.speaker === 'REXLOX' ? '#FFFFFF' : c.speaker === 'NARATOR' ? '#FFE9A8' : '#BFEFFF';
	const lines = wrap2(c.text);
	const size = Math.min(124, (W * 0.8) / Math.max(10, Math.max(...lines.map((l) => l.length)) * 0.53));
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
				<g transform={`translate(${W / 2} ${H - 250 + (1 - k) * 14})`} opacity={k}>
					{lines.map((l, i) => (
						<text key={i} x={0} y={(i - (lines.length - 1)) * size * 1.16 + (lines.length > 1 ? size * 0.58 : 0)} textAnchor="middle" fontFamily={CAPTION_FONT} fontSize={size} fill={color} stroke="#0F121C" strokeWidth={size * 0.19} strokeLinejoin="round" paintOrder="stroke">
							{l}
						</text>
					))}
				</g>
			</svg>
		</AbsoluteFill>
	);
};

const CueAudio = ({ c, folder }: { c: Cue; folder: string }) => {
	const from = resolveAt(c.at) + (c.offset ?? 0);
	const to = c.to ? resolveAt(c.to) : undefined;
	const dur = to !== undefined ? Math.max(1, to - from) : c.dur;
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

/** Canvas textures (signs, panels) are painted once: nothing mounts before the caption font is loaded. */
const useFontReady = () => {
	const [ready, setReady] = useState(false);
	const [handle] = useState(() => delayRender('font Lilita One'));
	useEffect(() => {
		lilitaReady.then(
			() => setReady(true),
			() => setReady(true),
		);
	}, []);
	useEffect(() => {
		if (ready) continueRender(handle);
	}, [ready, handle]);
	return ready;
};

export const Film = () => {
	const ready = useFontReady();
	if (!ready) return <AbsoluteFill style={{ backgroundColor: '#0B1626' }} />;
	return (
	<AbsoluteFill style={{ backgroundColor: '#0B1626' }}>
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
		{/* 127 individual dialogue MP3s at their production positions (local timestamps untouched) */}
		{TL.dialogues.map((d) => (
			<Sequence key={d.id} from={d.startFrame} durationInFrames={d.durationFrames + 2} layout="none" name={`${d.id} ${d.speaker}`}>
				<Html5Audio src={staticFile(d.audio)} volume={1} />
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
};
