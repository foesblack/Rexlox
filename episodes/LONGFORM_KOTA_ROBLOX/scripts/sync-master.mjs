/**
 * Copies shared assets from the repository master into this episode's public/
 * folder (Remotion serves staticFile() from the episode's own public/).
 * The master stays the single source; public/fonts/ is git-ignored here.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(EP, '..', '..');
const ASSETS = ['public/fonts/Fredoka-Variable.ttf', 'public/fonts/OFL.txt'];

let missing = 0;
for (const rel of ASSETS) {
	const src = path.join(REPO, rel);
	const dst = path.join(EP, rel);
	if (!fs.existsSync(src)) {
		console.error(`[sync] MISSING master asset: ${rel} (expected at ${src})`);
		missing++;
		continue;
	}
	fs.mkdirSync(path.dirname(dst), { recursive: true });
	const same = fs.existsSync(dst) && fs.statSync(dst).size === fs.statSync(src).size && fs.readFileSync(dst).equals(fs.readFileSync(src));
	if (!same) fs.copyFileSync(src, dst);
	console.log(`[sync] ${same ? 'ok    ' : 'copied'} ${rel}`);
}
// Caption font: Lilita One (SIL OFL 1.1) from the npm package @fontsource/lilita-one.
const FONT_PKG = path.join(EP, 'node_modules', '@fontsource', 'lilita-one');
const fontFiles = [
	['files/lilita-one-latin-400-normal.woff2', 'public/fonts/LilitaOne-Regular.woff2'],
	['LICENSE', 'public/fonts/LilitaOne-OFL.txt'],
];
for (const [from, to] of fontFiles) {
	const src = path.join(FONT_PKG, from);
	if (!fs.existsSync(src)) {
		console.error(`[sync] MISSING ${from} in @fontsource/lilita-one — run \`npm install\` first.`);
		missing++;
		continue;
	}
	fs.mkdirSync(path.dirname(path.join(EP, to)), { recursive: true });
	fs.copyFileSync(src, path.join(EP, to));
	console.log(`[sync] ok     ${to}`);
}
if (missing) {
	console.error('[sync] This episode folder must stay inside the Rexlox repository (episodes/LONGFORM_KOTA_ROBLOX).');
	process.exit(1);
}
