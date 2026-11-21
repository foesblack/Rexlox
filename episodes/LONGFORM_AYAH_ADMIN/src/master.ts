/**
 * The ONE place where an episode imports the repository master.
 *
 * Characters, rig, face system, camera, captions, background, nametag, stat
 * card and style tokens all come from ../../../src (the Rexlox repository).
 * Nothing here is copied or redrawn: if the master changes, the episode
 * follows. scripts/validate.mjs fails if another file imports a preset directly.
 */
// Loads the Fredoka font (public/fonts, synced from the master) before any frame renders.
import '../../../src/style/fonts';

export { R6Character, describeCharacter } from '../../../src/characters/base/R6Character';
export { createRig, mixPoses, type Pose, type Rig } from '../../../src/characters/base/rig';
export {
	blinkPulse,
	expressionChange,
	staticFace,
	withBlink,
	type Expression,
	type FaceState,
	type MouthPose,
} from '../../../src/characters/base/face/expressions';
export type { CharacterSpec } from '../../../src/characters/base/types';

export { REXLOX } from '../../../src/characters/presets/rexlox';
export { IBU_GURU } from '../../../src/characters/presets/ibuGuru';
export { IBU } from '../../../src/characters/presets/ibu';
export { AYAH } from '../../../src/characters/presets/ayah';
export { ADIK } from '../../../src/characters/presets/adik';

export { Camera, type CameraKey, type CameraShake } from '../../../src/components/Camera';
export { Background } from '../../../src/components/Background';
export { Nametag } from '../../../src/components/Nametag';
export { StatCard } from '../../../src/components/StatCard';
export { Caption } from '../../../src/components/caption/Caption';
export type { SrtCue } from '../../../src/components/caption/srt';

export { FONT, OUTLINE, PALETTE, SCENE, UI, type Tone } from '../../../src/style/tokens';

/* ---------- REXLOX style v2 (SCENE_STYLE.md §0) ---------- */
export { DayTitle, dayTitleText } from '../../../src/components/DayTitle';
export { RobloxHud, type ChatMessage } from '../../../src/components/RobloxHud';
export { ComicText } from '../../../src/components/ComicText';
export { ComicFx, type ComicFxKind } from '../../../src/components/ComicFx';
export { GameBanner } from '../../../src/components/GameBanner';
export { CommentsPanel, type CommentItem } from '../../../src/components/CommentsPanel';
export { Vignette } from '../../../src/components/Vignette';
export { HomeLivingRoom, HomeForeground } from '../../../src/sets/HomeLivingRoom';
export { RobloxPlaza, PLAZA_SPAWN } from '../../../src/sets/RobloxPlaza';
export { Classroom, ClassroomForeground } from '../../../src/sets/Classroom';
export { Cloud, Tree, SetSvg, Sky, PAD, INK, OW } from '../../../src/sets/SetSvg';
export { AYAH_TUKANG } from '../../../src/characters/presets/ayahTukang';

/* ---------- Longform 3D adaptation (src/three): read-only access to master data ---------- */
export { computeLayout, H as BODY_H, REF as BODY_REF } from '../../../src/characters/base/layout';
export { buildFacePoses, resolveFace, FACE_POSES, EYE_CENTERS_X, BROW_HALF_SPAN, type FacePoses, type ResolvedFace, type BrowPose, type EyePose } from '../../../src/characters/base/face/expressions';
export type { AnyDecal, Decal, Geom } from '../../../src/characters/base/types';
