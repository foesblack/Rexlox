import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { Caption, Vignette, type SrtCue } from './master';
import { AUDIO_SEGMENTS, CAPTIONS, LipSyncProvider, SHOTS, ShotProvider, TIMELINE, cueStart, msToFrame } from './engine';
import { SHOT_COMPONENTS } from './shots';
import { CAPTION_FONT } from './fonts';

/** Caption baseline for REXLOX style v2 (SCENE_STYLE.md §0.4). */
export const CAPTION_Y = 1250;

/** On-screen captions: SRT cues split into 1–2 word chunks by scripts/validate.mjs. */
const CAPTION_CUES: SrtCue[] = CAPTIONS.map((c, i) => ({ index: i + 1, startMs: c.startMs, endMs: c.endMs, text: c.text }));

export const Episode = () => (
	<LipSyncProvider>
		<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
			{/* Picture: one Sequence per shot (timed from narasi.srt); shots split into fast cuts */}
			{SHOTS.map((shot) => {
				const Shot = SHOT_COMPONENTS[shot.id];
				if (!Shot) return null;
				return (
					<Sequence key={shot.id} name={`${shot.id} (cue ${shot.first}–${shot.last})`} from={shot.from} durationInFrames={shot.to - shot.from}>
						<ShotProvider shot={shot}>
							<Shot />
						</ShotProvider>
					</Sequence>
				);
			})}

			{/* Scene vignette, under captions and HUD (SCENE_STYLE.md §0.10) */}
			<Vignette />

			{/* Captions: 1–2 words, y 1250, Lilita One (bold, thick outline), white / green Robux / red danger / yellow key words */}
			<Caption cues={CAPTION_CUES} mode="cue" y={CAPTION_Y} fontFamily={CAPTION_FONT} fontWeight={400} emPerChar={0.56} maxFontSize={160} />

			{/*
			  Final narration. The file is never changed: it plays in segments split in the
			  silence between SRT lines, with sync holds (silence) between them so every
			  visual can finish before the next line (SCENE_STYLE.md §0.13). Without holds
			  this is one segment = the whole file.
			*/}
			{AUDIO_SEGMENTS.map((s, i) => (
				<Sequence key={i} name={`Narasi ${i + 1}/${AUDIO_SEGMENTS.length}`} from={s.from} durationInFrames={s.durationInFrames} layout="none">
					<Html5Audio
						src={staticFile(TIMELINE.audio.narration)}
						trimBefore={s.trimBefore}
						volume={(f) => {
							// 2-frame fade only at the splits (they already sit in silence; this only prevents clicks).
							const fadeIn = i > 0 ? Math.min(1, (f + 1) / 2) : 1;
							const fadeOut = i < AUDIO_SEGMENTS.length - 1 ? Math.min(1, (s.durationInFrames - f) / 2) : 1;
							return TIMELINE.audio.narrationVolume * Math.max(0, Math.min(fadeIn, fadeOut));
						}}
					/>
				</Sequence>
			))}

			{/* SFX: always quieter than the narration (checked by validate.mjs) */}
			{TIMELINE.sfx.map((s, i) => (
				<Sequence key={i} name={`SFX ${s.file}`} from={cueStart(s.cue) + msToFrame(s.offsetMs)} layout="none">
					<Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
				</Sequence>
			))}
		</AbsoluteFill>
	</LipSyncProvider>
);
