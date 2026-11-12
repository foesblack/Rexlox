import { AbsoluteFill } from 'remotion';
import { Rexlox } from '../characters/Rexlox';

/**
 * Preview composition: the master Rexlox (unchanged) centered in the frame
 * on a simple background. Not an episode.
 */
export const RexloxPreview = () => {
	return (
		<AbsoluteFill
			style={{
				background: 'linear-gradient(180deg, #FDF1D6 0%, #F6DFB0 100%)',
				justifyContent: 'center',
				alignItems: 'center',
			}}
		>
			<Rexlox height={1150} />
		</AbsoluteFill>
	);
};
