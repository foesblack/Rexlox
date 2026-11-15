import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

/**
 * EP008 caption font (brief §8: bold like Lilita One): Lilita One (SIL Open Font License 1.1, see
 * public/fonts/LilitaOne-OFL.txt), copied from the npm package
 * @fontsource/lilita-one by scripts/sync-master.mjs. loadFont() waits with
 * delayRender(), so no frame renders before the font is ready. Offline.
 */
export const CAPTION_FONT = '"Lilita One", "Fredoka", "Arial Black", sans-serif';

export const lilitaReady = loadFont({
	family: 'Lilita One',
	url: staticFile('fonts/LilitaOne-Regular.woff2'),
	weight: '400',
	format: 'woff2',
});
