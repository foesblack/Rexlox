// Start points in set-local metres. Only use while the stage is at identity.
export const views={
 LivingRoom:[1.1,1.45,3.1,0,1.24,0,36],
 Academy:[2,2,8,0,3,-6,53],Gate:[-3.4,1.4,9,0,3,0,51],
 CrystalHall:[2.3,1.6,4,0,1.17,0,44],Bedroom:[2.6,1.8,3.1,-1.4,1,-2,53],
 Classroom:[3.9,2.3,4.5,0,1,-1,55],HospitalCorridor:[-3.8,1.52,4.4,1,1.6,-3,64],
 Airport:[-3,1.26,13,3,3,-8,41],Cabin:[0,1.44,6.9,0,1.4,-1,73],
 City:[-2,1.56,7,1,3,-9,56],FloodCity:[4,9.8,7,0,5.9,-2,54],
 Harbor:[-3,2.7,5,0,1,-6,46],DivineRealm:[.65,1.42,6,0,2.4,-8,51],
 Ruins:[-3.85,1.21,4,0,1,-4,58]}
export function visibility(camera,points,solidMeshes=[],margin=.045){
 const result=[]
 for(let [name,world] of Object.entries(points)){
 let ndc=world.clone().project(camera),dir=world.clone().sub(camera.position)
 const inside=Number.isFinite(ndc.x+ndc.y+ndc.z)&&Math.abs(ndc.x)<1-2*margin&&Math.abs(ndc.y)<1-2*margin&&Math.abs(ndc.z)<1
 let blocker=null
 if(inside&&solidMeshes.length){
 let ray=new Raycaster(camera.position,dir.clone().normalize(),camera.near,Math.max(0,dir.length()-.025))
 blocker=ray.intersectObjects(solidMeshes,true)[0]?.object??null}
 result.push({name,inside,blocked:!!blocker,by:blocker?.name,screen:[(ndc.x+1)/2,(1-ndc.y)/2]})
 }
 return result
}
import {Raycaster} from 'three'
