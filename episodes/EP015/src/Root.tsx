import { Composition } from 'remotion';
import { Episode } from './Episode';
import { DURATION_IN_FRAMES, FPS, TIMELINE } from './engine';
import { STYLE_V2_PREVIEW_FRAMES, StyleV2Preview } from './preview/StyleV2Preview';

/**
 * REXLOX episode (style v2). 1080x1920 (9:16), 30 fps, length = narasi.mp3
 * (no end screen). EP015: the composition id is "RexloxTv30Detik" (brief); the output file
 * name comes from timeline.json "episode" (scripts/render.mjs).
 */
export const RemotionRoot = () => (
	<>
		<Composition
			id="RexloxTv30Detik"
			component={Episode}
			width={TIMELINE.video.width}
			height={TIMELINE.video.height}
			fps={FPS}
			durationInFrames={Math.max(1, DURATION_IN_FRAMES)}
		/>
		{/* Style v2 component preview (no audio, not an episode) */}
		<Composition id="StyleV2Preview" component={StyleV2Preview} width={1080} height={1920} fps={30} durationInFrames={STYLE_V2_PREVIEW_FRAMES} />
	</>
);
