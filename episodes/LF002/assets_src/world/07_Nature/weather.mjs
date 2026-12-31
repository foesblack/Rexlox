import * as T from 'three'
import {pool,rand} from '../kit.mjs'
export const modes=['rain','snow','wind','waves','debris','storm']
export function weather(mode='rain',n=420){
 if(!modes.includes(mode))throw Error(mode)
 let root=new T.Group(),p=pool(root,new T.BoxGeometry(),n),flash=new T.DirectionalLight(0xbddaff,0)
 flash.position.set(3,10,2);if(mode==='storm')root.add(flash)
 function update(t){
 p.reset();let k=t%4;flash.intensity=k<.066||k>.114&&k<.158?4:0
 for(let i=0;i<n;i++){
 let x=rand(i)*22-11,z=rand(i+n)*22-11,a=i*2.4,s=rand(i+2*n),u=(t+s)%1
 if(mode==='debris'){let h=t*(3+7*s)-4.905*t*t;if(h>=0)p.put(i%2?0x5b5361:0xafa098,t*6*s*Math.cos(a),h,t*6*s*Math.sin(a),.22*s,.31*s,.16*s,a+t*5,t*3)}
 else if(mode==='waves')p.put(i%3?0x8ed3ed:0xeaffff,x,.1*Math.sin(x+t*4+z),z,.15+s,.024,.06)
 else if(mode==='wind')p.put(0xc1af67,22*u-11,4*s+Math.sin(t+i),z,.15,.027,.09,t,a,t*3)
 else if(mode==='snow')p.put(0xffffff,x+Math.sin(t+i),10*(1-(s+t*.14)%1),z,.048,.048,.048)
 else p.put(0x94c9ee,x+.6*u,10*(1-u),z,.012,.44,.012,0,0,.06)
 }}
 update(0);return {root,update}
}
