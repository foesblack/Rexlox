import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const M = await import(pathToFileURL('/home/user/rexlox/episodes/EP010/out/.dbg.mjs').href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const F = D.apply(+process.env.T);
for (const n of process.argv.slice(2)) { const a=D.named[n]; console.log(n, a.head.getWorldPosition(new THREE.Vector3()).toArray().map(v=>v.toFixed(2)), 'ry', a.root.rotation.y.toFixed(2)); }
console.log('BALAI', M.BALAI ?? '');
