import { Composition } from 'remotion';
import { RexloxPreview } from './previews/RexloxPreview';

// Video format per CLAUDE.md: 1080x1920 (9:16), 30 fps.
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const FPS = 30;

export const RemotionRoot = () => {
	return (
		<>
			{/* Character preview only, not an episode */}
			<Composition
				id="RexloxPreview"
				component={RexloxPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={FPS * 3}
			/>
		</>
	);
};
