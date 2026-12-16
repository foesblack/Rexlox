import { pathToFileURL } from 'node:url';
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;
const M = await import(pathToFileURL('/home/user/rexlox/episodes/EP010/out/.dbg.mjs').href);
const THREE = await import('three');
const scene = new THREE.Scene();
const D = M.buildDirector(scene);
const F = D.apply(+process.argv[2]); scene.updateMatrixWorld(true);
const c = F.cam; const camera = new THREE.PerspectiveCamera(c.fov, 1080/1920, 0.05, 600); camera.position.copy(c.pos); camera.lookAt(c.look); camera.updateMatrixWorld(true);
const a = D.named[process.argv[3]||'rex'];
a.head.traverse((o) => { if (!o.isMesh) return; const pos = o.geometry.attributes.position; let x0=1e9,x1=-1e9; const q=new THREE.Vector3();
 for (let i=0;i<pos.count;i++){ q.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld); const p=q.clone().project(camera); if(p.z<1&&p.z>-1){x0=Math.min(x0,(p.x+1)*540);x1=Math.max(x1,(p.x+1)*540);} }
 console.log(o.geometry.type, o.visible, Math.round(x0), Math.round(x1), 'scale', o.scale.toArray().join(','), 'worldpos', o.getWorldPosition(new THREE.Vector3()).toArray().map(v=>v.toFixed(2)).join(','));
});
