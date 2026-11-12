import { AbsoluteFill, Series } from 'remotion';
import { RexloxRig } from '../characters/RexloxRig';
import type { RexloxAnimationName } from '../characters/rexloxPoses';

/** Length of each clip in the rig preview (4 seconds at 30 fps). */
export const RIG_CLIP_FRAMES = 120;

const CLIPS: { name: RexloxAnimationName; label: string }[] = [
	{ name: 'idle', label: 'IDLE' },
	{ name: 'wave', label: 'WAVE' },
	{ name: 'walk', label: 'WALK' },
];

export const RIG_PREVIEW_FRAMES = RIG_CLIP_FRAMES * CLIPS.length;

const Clip = ({ name, label }: { name: RexloxAnimationName; label: string }) => (
	<AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
		<div
			style={{
				position: 'absolute',
				top: 140,
				fontFamily: 'Arial Black, Arial, sans-serif',
				fontSize: 72,
				fontWeight: 900,
				letterSpacing: 6,
				color: '#0F121C',
			}}
		>
			{label}
		</div>
		<RexloxRig animation={name} durationInFrames={RIG_CLIP_FRAMES} height={1150} />
	</AbsoluteFill>
);

/**
 * Rig preview (not an episode): idle, wave and walk, 4 s each, played in order.
 * Each clip starts and ends in the master pose.
 */
export const RexloxRigPreview = () => {
	return (
		<AbsoluteFill style={{ background: 'linear-gradient(180deg, #FDF1D6 0%, #F6DFB0 100%)' }}>
			<Series>
				{CLIPS.map((clip) => (
					<Series.Sequence key={clip.name} durationInFrames={RIG_CLIP_FRAMES}>
						<Clip {...clip} />
					</Series.Sequence>
				))}
			</Series>
		</AbsoluteFill>
	);
};
