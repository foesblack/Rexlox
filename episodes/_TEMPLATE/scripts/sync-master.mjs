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
if (missing) {
	console.error('[sync] This episode folder must stay inside the Rexlox repository (episodes/EP006).');
	process.exit(1);
}
