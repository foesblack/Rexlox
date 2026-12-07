import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const EP='/home/user/rexlox/episodes/EP010';
const outfile = EP+'/out/.dbg.mjs';
await build({ entryPoints: [EP+'/src/episode/world.ts'], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error', external: ['three', 'three/*'], loader: { '.json': 'json' } });
const M = await import(pathToFileURL(outfile).href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const want = process.argv.slice(2);
for (const [k, l] of D.debug.pickStats) if (want.includes(k.split(':')[0])) console.log(k, 'choice', D.debug.pickChoice.get(k), l.map(sc=>sc.join('')).join(' '));
if (process.env.T) { const F = D.apply(+process.env.T); const h = D.named.rex.head.getWorldPosition(new THREE.Vector3()); console.log('shot', F.shot, 'pos', F.cam.pos.toArray().map(v=>v.toFixed(2)), 'look', F.cam.look.toArray().map(v=>v.toFixed(2)), 'fov', F.cam.fov, 'rexhead', h.toArray().map(v=>v.toFixed(2))); }
if (process.env.T) {
 const F = D.apply(+process.env.T); const c = F.cam;
 const cam = new THREE.PerspectiveCamera(c.fov, 1080/1920, 0.05, 600); cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateMatrixWorld(true); D.scene.updateMatrixWorld(true);
 const who = D.named[process.env.W||'rex'];
 const out = [];
 who.head.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const p0 = b.min.clone().project(cam), p1=b.max.clone().project(cam); out.push([o.name||o.geometry.type, b.min.toArray().map(v=>v.toFixed(2)).join(','), b.max.toArray().map(v=>v.toFixed(2)).join(','), Math.round((p0.x+1)*540), Math.round((p1.x+1)*540)]); });
 console.log(out.filter(r=>Math.abs(r[3]-r[4])>500));
}
