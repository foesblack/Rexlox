import type { FC } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { Caption, type SrtCue } from './master';
import { CAPTIONS, LipSyncProvider, SHOTS, ShotProvider, cueStart, msToFrame } from './engine';
import timeline from './data/timeline.json';
import { S01 } from './shots/S01';
import { S02 } from './shots/S02';
import { S03 } from './shots/S03';
import { S04 } from './shots/S04';
import { S05 } from './shots/S05';
import { S06 } from './shots/S06';
import { S07 } from './shots/S07';
import { S08 } from './shots/S08';
import { S09 } from './shots/S09';
import { S10 } from './shots/S10';
import { S11 } from './shots/S11';
import { S12 } from './shots/S12';
import { S13 } from './shots/S13';
import { S14 } from './shots/S14';
import { S15 } from './shots/S15';
import { S16 } from './shots/S16';
import { S17 } from './shots/S17';
import { S18 } from './shots/S18';
import { S19 } from './shots/S19';
import { S20 } from './shots/S20';
import { S21 } from './shots/S21';

/** Shot id (timeline.json) → component. One SRT sentence = one shot or a run of cuts. */
const SHOT_COMPONENTS: Record<string, FC> = {
	S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11,
	S12, S13, S14, S15, S16, S17, S18, S19, S20, S21,
};

/** On-screen captions: SRT cues split into 1–3 word chunks by scripts/validate.mjs. */
const CAPTION_CUES: SrtCue[] = CAPTIONS.map((c, i) => ({ index: i + 1, startMs: c.startMs, endMs: c.endMs, text: c.text }));

export const Episode = () => (
	<LipSyncProvider>
		<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
			{/* Picture: one Sequence per shot, timed from narasi.srt */}
			{SHOTS.map((shot) => {
				const Shot = SHOT_COMPONENTS[shot.id];
				return (
					<Sequence key={shot.id} name={`${shot.id} (cue ${shot.first}–${shot.last})`} from={shot.from} durationInFrames={shot.to - shot.from}>
						<ShotProvider shot={shot}>
							<Shot />
						</ShotProvider>
					</Sequence>
				);
			})}

			{/* Captions (screen layer, not moved by the camera) */}
			<Caption cues={CAPTION_CUES} mode="cue" />

			{/* Final ElevenLabs narration, untouched */}
			<Html5Audio src={staticFile(timeline.audio.narration)} volume={timeline.audio.narrationVolume} />

			{/* SFX: always quieter than the narration (checked by validate.mjs) */}
			{timeline.sfx.map((s, i) => (
				<Sequence key={i} name={`SFX ${s.file}`} from={cueStart(s.cue) + msToFrame(s.offsetMs)} layout="none">
					<Html5Audio src={staticFile(`sfx/${s.file}`)} volume={s.volume} />
				</Sequence>
			))}
		</AbsoluteFill>
	</LipSyncProvider>
);
