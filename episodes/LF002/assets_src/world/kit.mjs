import * as T from 'three'
export const rand=i=>{let x=Math.sin(i*128.34+7.42)*43758.54;return x-Math.floor(x)}
export function pool(root,g,n,light=false){
 const m=new T.InstancedMesh(g,light?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshLambertMaterial(),n),o=new T.Object3D(),c=new T.Color()
 m.frustumCulled=false;root.add(m);m.count=0
 return {reset(){m.count=0;m.boundingSphere=null},put(color,x,y,z,w,h,d,rx=0,ry=0,rz=0,q){
 if(m.count>=n)throw Error('instance capacity')
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');if(q)o.quaternion.copy(q)
 o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,c.set(color));m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
}
export function batch(root,keep=/Door|Jet|Boat|Clock|Level|Wheel|Lift|Rotor|Curtain/i){
 root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),groups=new Map()
 function visit(o){if(keep.test(o.name)||!o.visible)return
 if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.material.transparent&&!Array.isArray(o.material)){
 const key=o.geometry.uuid+o.material.uuid;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)}
 o.children.forEach(visit)}
 visit(root)
 for(let a of groups.values())if(a.length>=4){const m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
 a.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()});root.add(m)}
 return root
}
