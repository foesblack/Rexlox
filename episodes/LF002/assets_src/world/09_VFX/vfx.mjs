import * as T from 'three'
import {pool,rand} from '../kit.mjs'
export const effects='bolt dragon flame tornado water wind spikes vines eclipse gravity freeze divine charge shock impact trail speed cracks'.split(' ')
const {sin,cos,PI}=Math
export function fx(type='bolt',tint){
 if(!effects.includes(type))throw Error(type)
 const root=new T.Group(),p=pool(root,new T.CylinderGeometry(.5,.5,1,6),600,true),d=pool(root,new T.OctahedronGeometry(.5),192,true),ring=pool(root,new T.TorusGeometry(1,.015,4,48),16,true)
 const c=tint??[0x4caaff,0x894cff,0xff6421,0xbadbea,0x1daeea,0xa5ffcf,0xaa6a43,0x3fcd61,0x8225cf,0xee51b4,0x90ebff,0xffce47][effects.indexOf(type)]??0x57cdff
 let v=new T.Vector3(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0)
 function line(a,b,w,color=c){v.set(...b).sub(new T.Vector3(...a));let l=v.length();if(l<1e-6)return
 q.setFromUnitVectors(Y,v.normalize());p.put(color,...a.map((x,i)=>(x+b[i])/2),w,l+w*.35,w,0,0,0,q)}
 function update(t){
 for(let a of [p,d,ring])a.reset()
 const u=Math.max(0,Math.min(t,1)),pulse=sin(u*PI),frame=Math.floor(t*18)
 if(type==='bolt'||type==='dragon'){
 let a=[0,0,0]
 for(let i=1;i<=32;i++){
 let f=i/32,s=sin(PI*f),b=[s*((rand(frame+i)-.5)*.52+(type==='dragon'?sin(f*13+t*9)*.6:0)),4*f,s*(rand(frame-i)-.5)*.62]
 line(a,b,.145,c);line(a.map((x,j)=>x+(j===2?.059:0)),[b[0],b[1],b[2]+.059],.062,0xffffff)
 if(i%4===1){let l=b;for(let j=1;j<=5;j++){let e=[b[0]+(i%8===1?1:-1)*j*.17,b[1]+j*.11+rand(i+j+frame)*.29,b[2]+j*.05];line(l,e,.054-j*.007);l=e}}
 a=b}
 if(type==='dragon'){d.put(c,0,4,0,.91,1.3,.82);for(let s of [-1,1]){line([s*.22,4,0],[s*.66,3.36,0],.113);d.put(0xffffff,s*.155,4,.305,.19,.13,.15)}}
 return}
 if(['shock','divine','eclipse','gravity','impact','freeze'].includes(type))for(let j=0;j<4;j++){
 let r=type==='shock'?u*4+j*.13+.01:1+.14*j+.12*sin(t*8+j)
 ring.put(j===0?0xffffff:c,0,j*.042,0,r,r,r,type==='eclipse'?.37:type==='gravity'?t+j:PI/2,0,t)}
 if(type==='eclipse')d.put(0x09041c,0,0,0,2,2,2)
 if(['vines','tornado','water','wind','trail'].includes(type)){
 for(let j=0;j<5;j++){let prev
 for(let i=0;i<38;i++){let f=i/37,a=f*9+t*5+j*1.257,r=type==='tornado'?.21+1.17*f:type==='vines'?.44:.85
 let b=type==='trail'?[f*3,sin(f*4+t)+j*.049,0]:[r*cos(a),type==='wind'?f*.56:3*f,r*sin(a)]
 if(prev)line(prev,b,.014+.092*(1-f),j===0?0xffffff:c);prev=b
 if(type==='vines'&&i%6===0)d.put(0xb0ff67,...b,.3,.45,.13,0,a,.67)}}
 return}
 for(let i=0;i<72;i++){
 let a=i*2.4,f=(rand(i)+t)%1,r=rand(i+9),x=cos(a),z=sin(a),h=.12+r*.43
 if(type==='flame')d.put(i%3?c:0xffe467,x*(1-f)*r,f*2,z*(1-f)*r,.39*(1-f),h*2,.4*(1-f),0,0,x*.36)
 else if(type==='spikes'||type==='freeze'){let H=(.4+r*2)*pulse+.01;d.put(i%4?c:0xffffff,x*r*2,H*.36,z*r*2,.33,H,.33,.27*x,0,.28*z)}
 else if(type==='speed')line([x*(1+r),z*(1+r),f*6],[x*(1+r),z*(1+r),f*6+1.3],.018)
 else if(type==='cracks'){let j=i%6,A=~~(i/6)*.524;function pt(k){let b=A+.145*rand(~~(i/6)*10+k);return [cos(b)*k*.36,.012,sin(b)*k*.36]}line(pt(j),pt(j+1),.049-j*.007,0x1e172b)}
 else {let R=type==='impact'?u*3*r:(1-f)*2.4+.1;d.put(i%4?c:0xffffff,x*R,(r-.5)*R,z*R,.069,h,.069,a,t,a)}
 }}
 update(0);return {root,update}
}
