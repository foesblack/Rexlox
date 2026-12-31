import * as T from 'three'
import {restPose} from '../02_Divine/actor.mjs'
export function finishActor(actor){
 actor.root.traverse(o=>{if(!o.isMesh)return
 let m=o.material=o.material.clone();o.castShadow=true;o.receiveShadow=false
 if(!m.isMeshStandardMaterial)return
 m.roughness=Math.min(m.roughness,.74)
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 float band=smoothstep(.32,.46,dot(normal,normalize(vec3(-.43,.77,.48))));
 outgoingLight=outgoingLight*mix(.83,1.09,band)+fres*vec3(.083,.18,.38);
 #include <opaque_fragment>`)}
 })
 let reset=restPose(actor),B=actor.bones
 return (action,u,mouth)=>{
 reset();let h=Math.sin(Math.PI*u),a=Math.sin(2*Math.PI*u),f={};let root=actor.root
 function R(n,x,y=0,z=0){let v=B[n];if(v){v.rotateX(x);v.rotateY(y);v.rotateZ(z)}}
 if(action==='revere'){
 R('Torso',.14+.06*h);R('Head',.18+.03*a)
 for(let s of ['L_','R_']){let k=s==='L_'?1:-1
 R(s+'UpperLeg',s==='L_'?-1.32:.04);R(s+'LowerLeg',1.49);R(s+'Foot',.5)
 R(s+'UpperArm',-.96,0,-.49*k);R(s+'LowerArm',-1.1,0,-.25*k)}
 B.Hips.position.y-=.29;f={blink:.45,brow_angry:.19}}
 if(action==='strike'){
 R('Torso',.21*h,-.29*h);R('L_UpperArm',-1.54*h,0,.34);R('L_LowerArm',-.13)
 R('R_UpperArm',.41,0,-.48);R('R_LowerArm',-.89)
 R('L_UpperLeg',-.45,0,.56);R('R_UpperLeg',.16,0,-.49);R('L_LowerLeg',.52)
 R('Head',-.18,.39);B.Hips.position.y-=.12;f={brow_angry:1,mouth_open:.73*h}}
 if(action==='slide'){
 R('Torso',.12,0,-.85*h);R('Head',-.04,-.42,.53*h)
 R('L_UpperArm',-.43,0,1.21*h);R('R_UpperArm',.26,0,-1.6*h);R('R_LowerArm',-.7)
 R('R_UpperLeg',-1.22,0,-.65);R('R_LowerLeg',.89);R('L_UpperLeg',-.82,0,.14);R('L_LowerLeg',1.27);R('L_Foot',-.24)
 B.Hips.position.y-=.36*h;f={brow_angry:.98,mouth_frown:.8}}
 if(action==='ascend'){R('Torso',.24);R('R_UpperArm',-2.19);R('L_UpperArm',.65,0,1.13);R('R_UpperLeg',-1.1);R('R_LowerLeg',.91);R('L_UpperLeg',.55);R('Head',-.51);f={brow_angry:1,mouth_open:h*.71}}
 if(action==='candle'){R('L_UpperArm',-1.31+.08*a,0,.44);R('L_LowerArm',-.3);R('Head',.18,.41);f={brow_angry:.48,mouth_smile:.56}}
 if(action==='wake'){f={blink:.76*(1-h),mouth_O:.18};R('Head',0,.07*a)}
 if(mouth!=null)f.mouth_open=mouth
 actor.face(f);root.updateMatrixWorld(true)
 }
}
