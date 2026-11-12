import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Rexlox, type RexloxProps } from './Rexlox';
import {
	MASTER_POSE,
	REXLOX_ANIMATIONS,
	poseToPartTransforms,
	type RexloxAnimationName,
	type RexloxPose,
} from './rexloxPoses';

export type RexloxRigProps = Omit<RexloxProps, 'partTransforms'> & {
	/** Built-in animation, driven by the current Remotion frame. */
	animation?: RexloxAnimationName;
	/** Explicit pose. Overrides `animation` when given. */
	pose?: RexloxPose;
	/**
	 * Clip length in frames, used to ease back to the master pose at the end.
	 * Pass the <Sequence> length when used inside one (useVideoConfig() returns the
	 * whole composition length). Defaults to the composition length.
	 */
	durationInFrames?: number;
};

/**
 * Animated Rexlox. Uses the master component unchanged and moves its groups
 * via the rig (src/characters/rexloxPoses.ts).
 * Must be used inside a Remotion composition or <Sequence> (frame is local).
 */
export const RexloxRig = ({ animation, pose, durationInFrames, ...rest }: RexloxRigProps) => {
	const frame = useCurrentFrame();
	const { fps, durationInFrames: compositionFrames } = useVideoConfig();

	const resolvedPose =
		pose ??
		(animation
			? REXLOX_ANIMATIONS[animation]({
					frame,
					fps,
					durationInFrames: durationInFrames ?? compositionFrames,
				})
			: MASTER_POSE);

	return <Rexlox {...rest} partTransforms={poseToPartTransforms(resolvedPose)} />;
};
