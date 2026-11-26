/**
 * Non-render check: projects the critical targets of every story beat through the REAL shot
 * camera (THREE.PerspectiveCamera, 9:16) and ray-casts them against Rexlox's body, the props and
 * the wall; checks projected size and the camera path. No browser, no WebGL, no image.
 * Writes docs/VISIBILITY.md.   node scripts/check-visibility.mjs   (--no-write: report only)
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(EP, 'out', 'check-visibility.bundle.mjs');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await build({
	stdin: { contents: "export { runVisibility } from './src/checks/visibility.ts';", resolveDir: EP, loader: 'ts' },
	bundle: true, platform: 'node', format: 'esm', outfile: outFile, logLevel: 'error',
	loader: { '.json': 'json', '.png': 'empty' },
	nodePaths: [path.join(EP, 'node_modules')],
	alias: { three: path.join(EP, 'node_modules/three') },
});
const { runVisibility } = await import(pathToFileURL(outFile).href);
const r = runVisibility();
for (const l of r.lines) console.log(`[check-visibility] ${l}`);
for (const e of r.errors) console.error(`[check-visibility] GAGAL: ${e}`);
if (!process.argv.includes('--no-write')) {
	const md = `# Laporan keterlihatan (proyeksi kamera, tanpa render)\n\nDibuat oleh \`npm run check:visibility\`. Titik sampel tiap target diproyeksikan lewat kamera shot (fov, posisi, arah, rasio 9:16), lalu diuji raycast terhadap kotak tubuh Rexlox, ember, pedestal, kepala lampu dan dinding. Ukuran = lebar proyeksi terhadap lebar layar. Ini bukan bukti gambar: pencahayaan, kontras dan keterbacaan tetap dicek pada still/render.\n\n${r.lines.map((l) => `- ${l}`).join('\n')}\n\n${r.table.join('\n')}\n\n${r.errors.length ? `## Gagal\n\n${r.errors.map((e) => `- ${e}`).join('\n')}\n` : '## Semua target lulus\n'}`;
	fs.writeFileSync(path.join(EP, 'docs', 'VISIBILITY.md'), md);
}
if (r.errors.length) {
	console.error(`[check-visibility] ${r.errors.length} masalah.`);
	process.exit(1);
}
console.log('[check-visibility] LULUS');
