import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { Composition, staticFile } from 'remotion';
import { AbsoluteFill } from 'remotion';
import { Episode } from './Episode';
import { Stage3D } from './Stage3D';
import { createLineup } from './lineup';
import { createNenekSheet } from './nenekSheet';

const Lineup = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createLineup} />
	</AbsoluteFill>
);

const NenekSheet = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createNenekSheet} />
	</AbsoluteFill>
);

const FPS = 30;

/**
 * REXLOX 3D episode. 1080x1920, 30 fps, length = narasi.mp3 (no end screen).
 */
export const RemotionRoot = () => (
	<>
	<Composition id="LINEUP" component={Lineup} width={1080} height={1920} fps={FPS} durationInFrames={60} />
	{/* Nenek design check (NENEK.md), not part of the episode: frame 0 = lineup, frame 30 = turnaround */}
	<Composition id="NENEK" component={NenekSheet} width={1080} height={1920} fps={FPS} durationInFrames={60} />
	<Composition
		id="REXLOX-EPISODE"
		component={Episode}
		width={1080}
		height={1920}
		fps={FPS}
		durationInFrames={300}
		calculateMetadata={async () => ({
			durationInFrames: Math.max(1, Math.ceil((await getAudioDurationInSeconds(staticFile('narasi.mp3'))) * FPS)),
		})}
	/>
	</>
);
