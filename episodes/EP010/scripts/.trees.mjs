import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const S = await import(pathToFileURL('/home/user/rexlox/episodes/EP010/out/.sets.mjs').href);
const THREE = await import('three');
const t = S.buildTown(new THREE.Scene());
console.log(t.trees.map(x=>[x.g.position.x.toFixed(1), x.g.position.z.toFixed(1)].join(',')).join(' '));
