import {loadImage} from '@napi-rs/canvas'
global.self=global;global.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()))
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import fs from 'node:fs'
import v from 'gltf-validator'
import assert from 'node:assert/strict'
import {bind} from './01_Cast/actor.mjs'
import {motion,presets} from './10_Motion/motion.mjs'
import {weather,modes} from './07_Nature/weather.mjs'
import {fx,effects} from './09_VFX/vfx.mjs'
import {frame,shots} from './11_Camera/camera.mjs'
import {crowd,reactions} from './08_Crowd/crowd.mjs'
import {batch} from './kit.mjs'
let hero,arena
for(let path of JSON.parse(fs.readFileSync('manifest.json')).files.map(i=>i.path)){
 const b=fs.readFileSync(path),r=await v.validateBytes(new Uint8Array(b))
 if(r.issues.numErrors||r.issues.numWarnings)console.log(path,r.issues.numErrors,r.issues.numWarnings,r.issues.messages[0].message)
 assert(!r.issues.numErrors)
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 if(path.endsWith('Rexlox_Akademi.glb'))hero=bind(scene)
 if(path.endsWith('Arena.glb'))arena=batch(scene)
}
arena.updateMatrixWorld(true)
function test(root,call){
 function run(t){call(t);root.updateMatrixWorld(true);let out=[];root.traverse(o=>{out.push(...o.matrixWorld.elements,...o.morphTargetInfluences??[]);if(o.isInstancedMesh)out.push(...o.instanceMatrix.array.slice(0,o.count*16),...o.instanceColor?.array.slice(0,o.count*3)??[])});assert(out.every(Number.isFinite));return out}
 let a=run(.53);run(.18);run(.97);assert.deepEqual(a,run(.53))}
let pose=motion(hero)
for(let n in presets)test(hero.root,t=>pose(n,t))
for(let obj of [...effects.map(n=>fx(n)),...modes.map(n=>weather(n))])test(obj.root,obj.update)
let c=crowd();for(let n of reactions)test(c.root,t=>c.update(t,n))
let cam=new T.PerspectiveCamera(45,16/9,.02,250)
for(let n in shots)test(cam,t=>frame(cam,n,[0,1,0],t,[arena]))
fs.writeFileSync('catalog.json',JSON.stringify({presets,effects,modes,shots,reactions},null,2))
console.log('PASS GLB validation/load, finite + repeatable samples',Object.keys(presets).length,effects.length,modes.length,Object.keys(shots).length,reactions.length)
