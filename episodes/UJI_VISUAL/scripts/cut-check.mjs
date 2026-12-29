/**
 * Cut pace check (STYLE_3D.md §3, owner decision 2026-12-08):
 *   average shot ≤ 1.25 s, no shot > 1.8 s, at most 10% of shots > 1.5 s.
 * Reads the shot list from src/episode/world.ts: buildDirector(scene).shots[].at
 * (EP010/EP011 director) or an exported SHOTS array with `at`/`t` (seconds).
 * Usage: node scripts/cut-check.mjs   → exit code 1 when the pace is too slow.
 */
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const outfile = path.join(EP, 'out/.cutcheck.mjs');
await build({ entryPoints: [path.join(EP, 'src/episode/world.ts')], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error', external: ['three', 'three/*'], loader: { '.json': 'json' } });
const M = await import(pathToFileURL(outfile).href);
const THREE = await import('three');
let starts;
if (M.buildDirector) starts = M.buildDirector(new THREE.Scene()).shots.map((s) => s.at);
else if (Array.isArray(M.SHOTS)) starts = M.SHOTS.map((s) => s.at ?? s.t);
else { console.error('cut-check: world.ts exports neither buildDirector nor SHOTS'); process.exit(2); }
const end = M.DURATION ?? M.DEMO_DURATION;
starts = starts.filter((x) => typeof x === 'number').sort((a, b) => a - b);
const d = starts.map((s, i) => (starts[i + 1] ?? end) - s);
const avg = (end - starts[0]) / d.length;
const long = d.map((x, i) => [i, x]).filter(([, x]) => x > 1.5);
const tooLong = long.filter(([, x]) => x > 1.8);
console.log(`shots ${d.length}, average ${avg.toFixed(2)} s, > 1.5 s: ${long.length}, > 1.8 s: ${tooLong.length}`);
for (const [i, x] of tooLong) console.log(`  shot ${i} at ${starts[i].toFixed(2)} s lasts ${x.toFixed(2)} s: split it`);
const ok = avg <= 1.25 && tooLong.length === 0 && long.length <= Math.floor(d.length * 0.1);
console.log(ok ? 'Tempo OK' : 'Tempo terlalu lambat (STYLE_3D.md §3)');
process.exit(ok ? 0 : 1);
