import { Composition } from 'remotion';
import { Film } from './Film';
import { DURATION, FPS, H, W } from './timeline';

/**
 * REXLOX SHORT — "Bayanganku Mencuri Semua Robuxku!"
 * Vertical 4K (2160×3840, 9:16), 30 fps, 1320 frames (44 s) — the package's timing.json.
 */
export const COMPOSITION_ID = 'REXLOX-SHORT-BAYANGAN-PENCURI';

export const RemotionRoot = () => <Composition id={COMPOSITION_ID} component={Film} width={W} height={H} fps={FPS} durationInFrames={DURATION} />;
