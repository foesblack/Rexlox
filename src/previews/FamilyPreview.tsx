import { ADIK } from '../characters/presets/adik';
import { AYAH } from '../characters/presets/ayah';
import { IBU } from '../characters/presets/ibu';
import { IBU_GURU } from '../characters/presets/ibuGuru';
import { REXLOX } from '../characters/presets/rexlox';
import { LineupPreview, lineupPreviewFrames, type ExtraExpression } from './LineupPreview';

/**
 * Family preview (not an episode): Rexlox, Ayah, Ibu, Adik and Ibu Guru at the same scale.
 * Penasaran is shown by Adik only (bible §6); the others keep Senang during it.
 */
const SPECS = [REXLOX, AYAH, IBU, ADIK, IBU_GURU];
const EXTRAS: ExtraExpression[] = [{ expression: 'penasaran', specs: [ADIK] }];

export const FAMILY_PREVIEW_FRAMES = lineupPreviewFrames(EXTRAS);

/**
 * Five characters fit the 1080 frame with every box exactly 248 px wide (all
 * viewBoxes are 730 units wide) and a 48 px overlap. Whole-pixel boxes keep
 * every character on the same sub-pixel grid, so adding or removing one only
 * shifts the others by whole pixels ((248 − 48) / 2 = 100) and they render
 * pixel-identical.
 */
const BOX_PX = 248;
const VIEW_W = 730;

export const FamilyPreview = () => <LineupPreview specs={SPECS} unitScale={BOX_PX / VIEW_W} overlap={48} extras={EXTRAS} />;
