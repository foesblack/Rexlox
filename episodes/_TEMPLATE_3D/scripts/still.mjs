/**
 * PNG previews: npm run still -- 30 120 250  → out/stills/f<frame>.png
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frames = process.argv.slice(2).filter((a) => /^\d+$/.test(a));
if (!frames.length) { console.error('pemakaian: npm run still -- 30 120 250'); process.exit(2); }
for (const f of frames) {
	const r = spawnSync('npx', ['remotion', 'still', 'src/index.ts', 'REXLOX-EPISODE', `out/stills/f${f}.png`, `--frame=${f}`], { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });
	if (r.status !== 0) process.exit(r.status ?? 1);
}
