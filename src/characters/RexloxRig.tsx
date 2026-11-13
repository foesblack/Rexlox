import { R6CharacterRig, type R6CharacterRigProps } from './base/R6Character';
import { REXLOX } from './presets/rexlox';

export type RexloxRigProps = Omit<R6CharacterRigProps, 'spec'>;

/**
 * Animated Rexlox: the shared R6 rig (src/characters/base/rig.ts) driving the
 * Rexlox preset. Must be used inside a Remotion composition or <Sequence>.
 */
export const RexloxRig = (props: RexloxRigProps) => <R6CharacterRig spec={REXLOX} {...props} />;
