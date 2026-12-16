import { IBU } from '../characters/presets/ibu';
import { NENEK } from '../characters/presets/nenek';
import { REXLOX } from '../characters/presets/rexlox';
import { LINEUP_PREVIEW_FRAMES, LineupPreview } from './LineupPreview';

/** Nenek preview (not an episode, DRAFT design): Rexlox, Ibu and Nenek at the same scale. */
export const NENEK_PREVIEW_FRAMES = LINEUP_PREVIEW_FRAMES;

const SPECS = [REXLOX, IBU, NENEK];

export const NenekPreview = () => <LineupPreview specs={SPECS} unitScale={0.55} overlap={70} />;
