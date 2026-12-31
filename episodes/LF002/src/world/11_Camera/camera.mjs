import * as T from 'three'
export const shots={
 wide:[5,3,8,52],duel:[0,1.6,10,48],close:[.28,.09,1.29,36],low:[1,-.89,2.9,49],high:[1,6,2,55],over:[-.83,.33,2.46,42],orbit:[0,.7,4,45],push:[0,.2,4,42],dollyZoom:[0,.26,5,36],dutch:[.6,.4,2.5,46],reaction:[0,.03,1.8,37],impact:[.6,-.6,2.95,49],follow:[0,1.3,-3.88,52]}
export const ramp=u=>u*u*(3-2*u)
export function frame(cam,name,target,u,obstacles=[],yaw=0){
 u=Math.max(0,Math.min(1,u))
 const [x,y,z,f]=shots[name],p=ramp(u),a=new T.Vector3(...target),d=new T.Vector3(x,y,z),S=Math.sin
 d.applyAxisAngle(new T.Vector3(0,1,0),yaw+(name==='orbit'?p*2.4-1.2:0))
 let k=1-({push:.67,reaction:.36,dollyZoom:.48,impact:.23}[name]??0)*p
 d.multiplyScalar(k)
 if(name==='impact')d.add(new T.Vector3(S(u*86),S(u*125),0).multiplyScalar(.082*(1-u)))
 const ray=new T.Raycaster(a,d.clone().normalize(),.04,d.length()+.11)
 const hit=ray.intersectObjects(obstacles,true)[0]
 if(hit)d.setLength(Math.max(.025,hit.distance-.11))
 cam.position.copy(a).add(d);cam.up.set(0,1,0);cam.lookAt(a);if(name==='dutch')cam.rotateZ(-.21)
 cam.fov=name==='dollyZoom'?360/Math.PI*Math.atan(Math.tan(f*Math.PI/360)/k):f
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 return hit?.distance
}
