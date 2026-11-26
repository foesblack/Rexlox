/**
 * Shot list from the code (src/story/camera.ts): docs/SHOTLIST.md.   node scripts/shotlist.mjs
 * `--check` fails if the file on disk is out of date.
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(EP, 'out', 'shotlist.bundle.mjs');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await build({
	stdin: { contents: "export { SHOTS, SETUPS } from './src/story/camera.ts'; export { default as cues } from './src/data/sfx_cues.json';", resolveDir: EP, loader: 'ts' },
	bundle: true, platform: 'node', format: 'esm', outfile: outFile, logLevel: 'error', loader: { '.json': 'json' },
	nodePaths: [path.join(EP, 'node_modules')],
});
const { SHOTS, SETUPS, cues } = await import(pathToFileURL(outFile).href);
const sec = (f) => (f / 30).toFixed(1);
let md = '# Shot list — Bayanganku Mencuri Semua Robuxku!\n\nDibuat otomatis dari `src/story/camera.ts` (`npm run shotlist`). Frame: awal inklusif, akhir eksklusif, 30 fps.\n\n';
for (const s of SHOTS) {
	md += `## ${s.id} · f${s.start}–${s.end} (${sec(s.start)}–${sec(s.end)} s) · ${s.title}\n\n`;
	const setups = SETUPS.filter((x) => x.shot === s.id);
	setups.forEach((x, i) => {
		const to = setups[i + 1]?.from ?? s.end;
		md += `- **${x.id}** f${x.from}–${to} · ${x.framing} — ${x.purpose}\n`;
	});
	const c = cues.cues.filter((q) => q.frame >= s.start && q.frame < s.end);
	if (c.length) md += `- SFX: ${c.map((q) => `${q.cue_id} f${q.frame} ${path.basename(q.asset, '.wav')}`).join(', ')}\n`;
	md += '\n';
}
const file = path.join(EP, 'docs', 'SHOTLIST.md');
if (process.argv.includes('--check')) {
	if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== md) {
		console.error('[shotlist] docs/SHOTLIST.md tidak sesuai kode — jalankan npm run shotlist');
		process.exit(1);
	}
	console.log('[shotlist] docs/SHOTLIST.md sesuai kode');
} else {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, md);
	console.log(`[shotlist] ${SETUPS.length} setup → docs/SHOTLIST.md`);
}
