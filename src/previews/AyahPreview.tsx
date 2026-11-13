import { AYAH } from '../characters/presets/ayah';
import { REXLOX } from '../characters/presets/rexlox';
import { LINEUP_PREVIEW_FRAMES, LineupPreview } from './LineupPreview';

/** Ayah preview (not an episode): Ayah next to Rexlox at the same scale. */
export const AYAH_PREVIEW_FRAMES = LINEUP_PREVIEW_FRAMES;

const SPECS = [REXLOX, AYAH];

export const AyahPreview = () => <LineupPreview specs={SPECS} unitScale={0.75} overlap={40} />;
