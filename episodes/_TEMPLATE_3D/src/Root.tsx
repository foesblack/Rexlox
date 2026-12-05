import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { Composition, staticFile } from 'remotion';
import { Episode } from './Episode';

const FPS = 30;

/**
 * REXLOX 3D episode. 1080x1920, 30 fps, length = narasi.mp3 (no end screen).
 */
export const RemotionRoot = () => (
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
);
