import { AYAH } from '../characters/presets/ayah';
import { IBU } from '../characters/presets/ibu';
import { REXLOX } from '../characters/presets/rexlox';
import { LINEUP_PREVIEW_FRAMES, LineupPreview } from './LineupPreview';

/** Ibu preview (not an episode): Rexlox, Ayah and Ibu at the same scale. */
export const IBU_PREVIEW_FRAMES = LINEUP_PREVIEW_FRAMES;

const SPECS = [REXLOX, AYAH, IBU];

export const IbuPreview = () => <LineupPreview specs={SPECS} unitScale={0.55} overlap={70} />;
