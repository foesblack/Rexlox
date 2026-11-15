import { Composition } from 'remotion';
import { Episode } from './Episode';
import { DURATION_IN_FRAMES, FPS } from './engine';
import timeline from './data/timeline.json';

/**
 * REXLOX EP006 — "Bagaimana Jika IBU Jadi GURU di Roblox?!"
 * 1080x1920 (9:16), 30 fps, length = narasi.mp3 (no end screen).
 */
export const RemotionRoot = () => (
	<Composition
		id="REXLOX-EP006"
		component={Episode}
		width={timeline.video.width}
		height={timeline.video.height}
		fps={FPS}
		durationInFrames={DURATION_IN_FRAMES}
	/>
);
