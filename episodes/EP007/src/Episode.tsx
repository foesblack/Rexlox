import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { Caption, Vignette, type SrtCue } from './master';
import { CAPTIONS, LipSyncProvider, SHOTS, ShotProvider, TIMELINE, cueStart, msToFrame } from './engine';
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

			{/* Captions: 1–2 words, centered at y 1250, Lilita One (EP007 request), white/yellow/green/red */}
			<Caption cues={CAPTION_CUES} mode="cue" y={CAPTION_Y} fontFamily={CAPTION_FONT} fontWeight={400} emPerChar={0.56} maxFontSize={160} />

			{/* Final narration, untouched */}
			<Html5Audio src={staticFile(TIMELINE.audio.narration)} volume={TIMELINE.audio.narrationVolume} />

			{/* SFX: always quieter than the narration (checked by validate.mjs) */}
			{TIMELINE.sfx.map((s, i) => (
				<Sequence key={i} name={`SFX ${s.file}`} from={cueStart(s.cue) + msToFrame(s.offsetMs)} layout="none">
					<Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
				</Sequence>
			))}
		</AbsoluteFill>
	</LipSyncProvider>
);
