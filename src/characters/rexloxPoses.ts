import { createRig, mixPoses, type AnimationInput, type AnimationName, type Pose } from './base/rig';
import { REXLOX } from './presets/rexlox';

/**
 * REXLOX Animation Rig: the shared R6 rig (src/characters/base/rig.ts) bound
 * to the Rexlox preset. Names kept from the Rexlox-only rig v1.
 */
const RIG = createRig(REXLOX);

export type RexloxPose = Pose;
export type RexloxAnimationName = AnimationName;
export type RexloxAnimationInput = AnimationInput;

/** The approved master pose (identical to the static component). */
export const MASTER_POSE: RexloxPose = RIG.MASTER_POSE;
export { mixPoses };
export const poseToPartTransforms = RIG.poseToPartTransforms;
export const idlePose = RIG.idlePose;
export const wavePose = RIG.wavePose;
export const walkPose = RIG.walkPose;
export const REXLOX_ANIMATIONS = RIG.animations;
