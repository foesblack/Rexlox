import {loadImage} from "@napi-rs/canvas"; global.self=global;global.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()));
import {bind} from "./actor.mjs";
import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import v from 'gltf-validator';import fs from 'node:fs';
for(let {name,h} of JSON.parse(fs.readFileSync('models.json'))){
let bytes=fs.readFileSync('public/assets/LF002/'+name+'.glb'),r=await v.validateBytes(new Uint8Array(bytes));let a=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene;
a.updateMatrixWorld(true);let box=new T.Box3().setFromObject(a,true);let b=[],f=[];a.traverse(o=>{if(o.isBone)b.push(o);if(o.morphTargetDictionary)f.push(o)});console.log(name,r.issues.numErrors,r.issues.numWarnings,box.min.y,box.max.y,b.length,f.length);
let actor=bind(a),other=bind(a);actor.face({blink:1});actor.bones.L_UpperArm.rotation.z=1;actor.root.updateMatrixWorld(true);if(other.bones.L_UpperArm.rotation.z!==0||r.issues.numErrors||r.issues.numWarnings||b.length!==16||Math.abs(box.max.y-h)>.0001||Math.abs(box.min.y)>.0001||!f.every(o=>Object.keys(o.morphTargetDictionary).length===7))throw Error(name)
if(name.startsWith('Rexlox_A'))console.log(r.issues.messages.slice(0,2),f[0].morphTargetDictionary)
}
import {matchHead,divine,expressions,restPose} from './actor.mjs'
for(const {name} of JSON.parse(fs.readFileSync('models.json'))){
 const bytes=fs.readFileSync('public/assets/LF002/'+name+'.glb'),s=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene;
 const x=bind(s),y=bind(s);matchHead(x,1.15);const reset=restPose(x);
 if(Math.abs(x.bones.Head.getWorldPosition(new T.Vector3()).y-1.15)>.00001)throw Error('Scale');
 for(const f of Object.values(expressions)){reset();x.face(f);x.root.traverse(o=>{if(o.morphTargetDictionary)for(const [k,val] of Object.entries(f))if(o.morphTargetInfluences[o.morphTargetDictionary[k]]!==val)throw Error('face')})}
 divine(x,false,2);y.root.traverse(o=>{if(o.isMesh&&!o.visible)throw Error('instance state')})
 console.log(name,'fit and expression pass')
}
