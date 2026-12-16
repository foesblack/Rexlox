import { build } from 'esbuild';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const EP='/home/user/rexlox/episodes/EP010';
await build({ entryPoints: [EP+'/src/episode/world.ts'], bundle: true, platform: 'node', format: 'esm', outfile: EP+'/out/.dump.mjs', logLevel: 'error', external: ['three', 'three/*'], loader: { '.json': 'json' } });
const M = await import(pathToFileURL(EP+'/out/.dump.mjs').href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const shots = D.shots.map((s) => ({ at: s.at, set: s.set, light: s.light, warm: s.warm ?? 0 }));
// counter changes of story actors that are on screen at that moment
const ting = [];
for (let f = 0; f < Math.ceil(M.DURATION * 30); f++) {
	const t = f / 30;
	const F = D.apply(t);
	for (const [name, a] of Object.entries(D.named)) {
		if (!a.root.visible) continue;
		const { v, tc } = D.lieAt(a, t);
		if (Math.abs(t - tc) < 1 / 60 + 1e-6 || (tc > t - 1 / 30 && tc <= t)) ting.push({ t: tc, who: name, v });
	}
}
const seen = new Set();
const uniq = ting.filter((x) => { const k = x.who + x.t.toFixed(3); if (seen.has(k)) return false; seen.add(k); return true; });
fs.writeFileSync(EP+'/out/sfx_events.json', JSON.stringify({ duration: M.DURATION, panelAt: M.PANEL_AT, shots, ting: uniq }, null, 1));
console.log(shots.length, 'shots', uniq.length, 'tings');
