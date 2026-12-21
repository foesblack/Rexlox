// node scripts/probe.mjs <t> : positions and part boxes of the visible actors at time t
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const outfile = path.join(EP, 'out/.probe.mjs');
await build({ entryPoints: [path.join(EP, 'src/episode/world.ts')], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error', external: ['three', 'three/*'], loader: { '.json': 'json' } });
const M = await import(pathToFileURL(outfile).href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const t = +process.argv[2];
const F = D.apply(t);
const names = ['rex', 'nenek', 'pakrt', 'pel', 'pakpos', 'k1', 'k2', 'guru', 'man', 'kid', 'ibu', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];
const f = (b) => `[${b.min.x.toFixed(2)}..${b.max.x.toFixed(2)} y${b.min.y.toFixed(2)}..${b.max.y.toFixed(2)} z${b.min.z.toFixed(2)}..${b.max.z.toFixed(2)}]`;
console.log('shot', F.shot, 'cam', F.cam.pos.toArray().map((v) => v.toFixed(2)).join(','), 'look', F.cam.look.toArray().map((v) => v.toFixed(2)).join(','));
D.all.forEach((a, i) => {
	let vis = true;
	for (let p = a.root; p; p = p.parent) if (!p.visible) vis = false;
	if (!vis) return;
	const p = a.root.position;
	console.log(names[i].padEnd(6), `(${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}) ry ${a.root.rotation.y.toFixed(2)}`, 'torso', f(new THREE.Box3().setFromObject(a.torso)), process.argv[3] ? 'armR ' + f(new THREE.Box3().setFromObject(a.arms[1])) + ' armL ' + f(new THREE.Box3().setFromObject(a.arms[0])) : '');
});
const h = (a) => { a.root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(a.head); return f(b); };
console.log('pel head', h(D.named.pel), 'rex head', h(D.named.rex));
