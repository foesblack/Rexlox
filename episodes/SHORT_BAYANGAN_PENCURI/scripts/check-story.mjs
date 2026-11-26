/**
 * Non-render check of the story logic (no browser, no WebGL, no image is produced):
 * timeline, lamps, the six coins, the single bag, contacts, feet, framing, determinism.
 *   node scripts/check-story.mjs
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(EP, 'out', 'check-story.bundle.mjs');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await build({
	stdin: { contents: "export { runStoryChecks } from './src/checks/story.ts';", resolveDir: EP, loader: 'ts' },
	bundle: true, platform: 'node', format: 'esm', outfile: outFile, logLevel: 'error',
	loader: { '.json': 'json', '.png': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
	nodePaths: [path.join(EP, 'node_modules')],
	alias: { three: path.join(EP, 'node_modules/three') },
});
const { runStoryChecks } = await import(pathToFileURL(outFile).href);
const r = runStoryChecks();
for (const l of r.lines) console.log(`[check-story] ${l}`);
for (const w of r.warnings) console.log(`[check-story] PERINGATAN: ${w}`);
for (const e of r.errors) console.error(`[check-story] GAGAL: ${e}`);
if (r.errors.length) {
	console.error(`[check-story] ${r.errors.length} masalah.`);
	process.exit(1);
}
console.log('[check-story] LULUS');
