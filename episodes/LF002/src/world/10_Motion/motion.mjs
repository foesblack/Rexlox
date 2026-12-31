import {restPose} from '../01_Cast/actor.mjs'
const groups={idle:[15,'breathe scan nod'],travel:[12,'walk run sprint'],talk:[20,'explain point shrug argue'],comedy:[15,'doubletake slump laugh'],reaction:[20,'shock flinch guard bow'],combat:[40,'jab cross hook kick block evade counter stagger'],power:[25,'gather cast summon shield release'],flight:[12,'hover soar dive land'],interact:[15,'reach hold kneel']}
export const presets={}
for(const [group,[count,names]] of Object.entries(groups)){
 let list=names.split(' ')
 for(let i=0;i<count;i++){
 let action=list[i%list.length],v=1+Math.floor(i/list.length)
 presets[action+'_'+v]={group,action,side:v%2?1:-1,gain:.72+.084*v,tempo:.76+v*.08}
 }}
export function motion(actor){
 const reset=restPose(actor),B=actor.bones
 if(!B.Hips||!B.Head)throw Error('Humanoid required')
 return (name,t,mouth)=>{
 reset()
 const {action:a,side:s,gain:g,tempo:v,group}=presets[name]
 const {sin,cos,PI}=Math,U=Math.min(1,Math.max(0,t)),h=sin(U*PI)**(1/v)*g,w=t*v*6,l=sin(w),b=.04*sin(w*.56)*g,
 impact=Math.exp(-((U-.53)**2)/.017)*g,wind=sin(Math.min(1,U/.44)*PI)*g
 const R=(n,x=0,y=0,z=0)=>{if(B[n]){B[n].rotateX(x);B[n].rotateY(y);B[n].rotateZ(z)}}
 let face={},drop=0
 R('Torso',b);R('Head',-b)
 if(a==='scan')R('Head',0,s*l*g*.46)
 if(a==='nod')R('Head',l*g*.27)
 if(a==='doubletake')R('Head',-.22*h,s*sin(U*9)*h)
 if(a==='slump'||a==='bow')R('Torso',h*(a==='bow'?1:.6))
 if(a==='laugh'){R('Head',-.25*h);R('Torso',.13*sin(w*3));face={blink:.8,mouth_smile:1,mouth_open:.58}}
 if(group==='talk'){R('Head',.09*l,s*.19*cos(w*.7)*g);face={brow_up:.39,mouth_open:Math.abs(sin(2.8*w))*.69,brow_angry:a==='argue'?.8:0}}
 if(group==='combat'){R('Torso',.16*h,s*(wind*.39-impact*.61),a==='evade'?s*.67*h:0);face={brow_angry:.92,mouth_open:impact*.65}}
 if(a==='shock'||a==='flinch'||a==='stagger'){R('Torso',-(a==='shock'?.33:.66)*h,s*h*.2);face={mouth_O:h,brow_up:h,blink:a==='flinch'?h:0}}
 if(group==='flight'){R('Torso',({hover:0,soar:1,dive:1.43,land:.65})[a]*h);R('Head',-.48*h);drop=a==='land'?.26*h:-.19*h}
 for(let d of [-1,1]){
 const limb=d===1?'L_':'R_',main=d===s
 let arm=b*g,elbow=.08,spread=.09,leg=0,knee=0
 if(group==='travel'){let r={walk:1,run:1.45,sprint:1.82}[a],p=sin(w*r)*d*g
 leg=-.55*r*p;knee=.62*r*Math.max(0,cos(w*r)*d);arm=.49*p*r;elbow=.51*(r-1);drop=-.039*Math.abs(p)}
 if(group==='talk'&&(main||a==='shrug')){arm=-({point:1.52,explain:.48,shrug:.42,argue:1.04}[a]+.2*l)*g;elbow=a==='point'?0:.86;spread=a==='shrug'?.82:.25}
 if(['shock','guard','block','flinch','shield'].includes(a)){arm=-h;elbow=1.4*h;spread=a==='shock'?.91*h:.09}
 if(['jab','cross','hook','counter'].includes(a)){
 let p=main?impact:a==='counter'?wind:0
 arm=-.44*h-1.18*p;elbow=1.28*Math.max(0,h-p)+(a==='hook'?.69*p:0);spread=(a==='hook'?.82:.21)*h
 R(limb+'UpperArm',0,d*p*(a==='cross'?.48:.19))}
 if(a==='kick'&&main){leg=-1.69*impact-.89*wind;knee=1.45*wind}
 if(a==='evade'){leg=-.39*h;knee=.75*h;drop=.082*h}
 if(group==='power'&&a!=='shield'){arm=-({cast:main?1.66:.32,gather:.76,summon:2.84,release:1.46}[a])*h;spread=(a==='release'?1.31:.37)*h;elbow=a==='gather'?h:wind*.58}
 if(group==='flight'){spread=h*.95;arm=(a==='soar'&&main?-2.76:.57)*h;leg=d*h*.32;knee=.43*h}
 if(a==='hold'||a==='reach'&&main){arm=-(a==='hold'?.62:1.46)*h;elbow=a==='hold'?.86*h:0}
 if(a==='kneel'||a==='land'){leg=-(main?1.44:.21)*h;knee=1.43*h;drop=.38*h}
 R(limb+'UpperArm',arm,0,d*spread);R(limb+'LowerArm',-elbow);R(limb+'UpperLeg',leg);R(limb+'LowerLeg',knee);R(limb+'Foot',-(leg+knee)*.46)
 }
 B.Hips.position.y*=1-drop
 if(mouth!=null)face.mouth_open=mouth
 actor.face(face)
 }
}
