import {AnimationMixer,LoopOnce} from "three";
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const cache=new Map();
export async function actor(url,height){
 if(!cache.has(url))cache.set(url,new GLTFLoader().loadAsync(url).catch(e=>{cache.delete(url);throw e}));
 const data=await cache.get(url);return {...bind(data.scene,height),clips:data.animations};
}
export function bind(template,height){
 const root=clone(template), bones={}, faces=[];
 root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.morphTargetDictionary)faces.push(o);if(o.isSkinnedMesh)o.frustumCulled=false});
 if(height)root.scale.multiplyScalar(height);
 function face(values={}){for(const mesh of faces)for(const [k,i] of Object.entries(mesh.morphTargetDictionary))mesh.morphTargetInfluences[i]=Math.max(0,Math.min(1,values[k]??0))}
 return {root,bones,face};
}

// Apply to bind() result. Headwear, halo and feathers remain attached to the rig.
export function divine(actor,visible=true,intensity=1){
 actor.root.traverse(o=>{
  if(!o.isSkinnedMesh||!/(halo|wing)$/.test(o.material.name))return;
  o.visible=visible;
  if(!o.userData.uniqueGlow){o.material=o.material.clone();o.userData.uniqueGlow=true}
  o.material.emissiveIntensity=Math.max(0,intensity);
 })
}
export const expressions={
 focus:{brow_angry:.41,mouth_smile:.18},
 amused:{mouth_smile:.97,brow_up:.38},
 worried:{brow_up:.63,mouth_frown:.8},
 startled:{mouth_O:.97,brow_up:.98},
 challenge:{brow_angry:.73,mouth_frown:.55},
 relief:{blink:.92,mouth_smile:.71},
 shout:{mouth_open:1,brow_angry:.72}
};
// Capture bind transforms once. Reset before poses at each independent Remotion frame.
export function restPose(actor){
 const snap=Object.values(actor.bones).map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
 return ()=>{for(const [b,p,q,s] of snap){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(s)}actor.face({})}
}

// Match body size by head pivot instead of halo tip. Run once on an unparented actor in its rest pose.
export function matchHead(actor,targetMeters){
 if(actor.root.parent||!(targetMeters>0))throw Error('Fit before attaching to a scene');
 const pivot=actor.bones.Head.getWorldPosition(actor.root.position.clone());
 const y=pivot.y-actor.root.position.y;
 if(y<=0)throw Error('Invalid rest pose');
 actor.root.scale.multiplyScalar(targetMeters/y);
 actor.root.updateMatrixWorld(true);
}
export function player(actor){
 const mixer=new AnimationMixer(actor.root),reset=restPose(actor);
 const actions=new Map(actor.clips.map(clip=>[clip.name,mixer.clipAction(clip)]));
 return function sample(id,t=0,expression={}){
   mixer.stopAllAction();reset();
   if(id){
    const a=actions.get(id);if(!a)throw Error('Missing clip '+id);
    const loop=['idle','swim','tail_sway'].includes(id);
    a.reset();a.setLoop(LoopOnce,1);a.clampWhenFinished=true;a.play();a.paused=true;
    const d=a.getClip().duration;a.time=loop?Math.max(0,t)%d:Math.min(d,Math.max(0,t));mixer.update(0)
   }
   actor.face(expression);actor.root.updateMatrixWorld(true)
 }
}
