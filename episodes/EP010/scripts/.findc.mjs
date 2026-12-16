import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const M = await import(pathToFileURL('/home/user/rexlox/episodes/EP010/out/.dbg.mjs').href);
const THREE = await import('three');
const D = M.buildDirector(new THREE.Scene());
const n = D.all.length, cls = D.all.slice(n - 24);
const out = [];
for (let f = 0; f < 5650; f += 15) {
  const F = D.apply(f / 30); const c = F.cam;
  const cam = new THREE.PerspectiveCamera(c.fov, 1080/1920, 0.05, 600); cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateMatrixWorld(true);
  let best = 0;
  for (const a of cls) { if (!a.root.visible) continue; const h = a.head.getWorldPosition(new THREE.Vector3()); const p = h.clone().project(cam); if (Math.abs(p.x) < 0.9 && Math.abs(p.y) < 0.9 && p.z < 1) { const d = h.distanceTo(c.pos); if (d < 14) best = Math.max(best, 1 / d); } }
  if (best) out.push([f, (1 / best).toFixed(1)]);
}
console.log(out.sort((a, b) => a[1] - b[1]).slice(0, 15));
