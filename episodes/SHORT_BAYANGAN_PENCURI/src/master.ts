/**
 * The ONE place where this episode imports the repository master (character
 * preset, face system, layout). Nothing is copied or redrawn: if the master
 * changes, the episode follows. scripts/validate.mjs fails if another file
 * imports the master directly.
 */
export { REXLOX } from '../../../src/characters/presets/rexlox';
export type { CharacterSpec } from '../../../src/characters/base/types';
export { staticFace, withBlink, type Expression, type FaceState, type MouthPose } from '../../../src/characters/base/face/expressions';
export { computeLayout, H as BODY_H, REF as BODY_REF } from '../../../src/characters/base/layout';
export { buildFacePoses, resolveFace, FACE_POSES, EYE_CENTERS_X, BROW_HALF_SPAN, type FacePoses, type ResolvedFace, type BrowPose, type EyePose } from '../../../src/characters/base/face/expressions';
export type { AnyDecal, Decal, Geom } from '../../../src/characters/base/types';
export { OUTLINE, PALETTE } from '../../../src/style/tokens';
