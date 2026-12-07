import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const M = await import(pathToFileURL('/home/user/rexlox/episodes/EP010/out/.director.mjs').href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const t = +process.argv[2]; D.apply(t);
for (const i of process.argv.slice(3).map(Number)) { const a = D.all[i]; console.log(i, a.root.position.toArray().map(v=>v.toFixed(2)).join(','), 'rotY', a.root.rotation.y.toFixed(2), 'scale', a.root.scale.y); }
