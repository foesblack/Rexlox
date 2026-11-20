import { Composition } from 'remotion';
import { Film } from './Film';
import { DURATION, FPS, H, W } from './engine';
import './fonts';

/**
 * REXLOX LONGFORM — "Bagaimana Jika AYAH Jadi ADMIN ROBLOX Selama 24 Jam?!"
 * Built natively at 3840×2160 (4K UHD, 16:9), 30 fps. Length = production
 * timeline (audio + authored dialogue-free action), not a fixed runtime.
 */
export const COMPOSITION_ID = 'REXLOX-LONGFORM-AYAH-ADMIN';

export const RemotionRoot = () => <Composition id={COMPOSITION_ID} component={Film} width={W} height={H} fps={FPS} durationInFrames={DURATION} />;
