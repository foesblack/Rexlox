import { ADIK } from '../characters/presets/adik';
import { AYAH } from '../characters/presets/ayah';
import { IBU } from '../characters/presets/ibu';
import { REXLOX } from '../characters/presets/rexlox';
import { LineupPreview, lineupPreviewFrames, type ExtraExpression } from './LineupPreview';

/**
 * Family preview (not an episode): Rexlox, Ayah, Ibu and Adik at the same scale.
 * Penasaran is shown by Adik only (bible §6); the others keep Senang during it.
 */
const SPECS = [REXLOX, AYAH, IBU, ADIK];
const EXTRAS: ExtraExpression[] = [{ expression: 'penasaran', specs: [ADIK] }];

export const FAMILY_PREVIEW_FRAMES = lineupPreviewFrames(EXTRAS);

export const FamilyPreview = () => <LineupPreview specs={SPECS} unitScale={0.42} overlap={60} extras={EXTRAS} />;
