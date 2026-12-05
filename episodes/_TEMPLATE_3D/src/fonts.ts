import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

/** Fredoka (captions and the "R" on the hoodie). Resolves when it can be drawn. */
export const fontsReady: Promise<void> = loadFont({
	family: 'Fredoka',
	url: staticFile('fonts/Fredoka-Variable.ttf'),
	weight: '300 700',
}).then(() => document.fonts.load('700 190px Fredoka').then(() => undefined));
