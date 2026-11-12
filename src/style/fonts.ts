import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { FONT } from './tokens';

/**
 * Fredoka (SIL Open Font License 1.1, see public/fonts/OFL.txt), loaded from
 * public/fonts so renders never need the internet. The file is the variable
 * font (weights 300–700); captions use Bold (700), labels SemiBold (600).
 *
 * loadFont() calls delayRender() internally, so no frame is rendered before
 * the font is ready. This module is imported once from src/Root.tsx.
 */
export const fredokaReady = loadFont({
	family: FONT.name,
	url: staticFile('fonts/Fredoka-Variable.ttf'),
	weight: '300 700',
	format: 'truetype',
});
