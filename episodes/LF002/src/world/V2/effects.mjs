import * as T from 'three'
import {rand} from './sets.mjs'
import {pool} from '../kit.mjs'
const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
export function sky(scene,eclipse=false){
 let mat=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms:{e:{value:eclipse?1:0},time:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 v;uniform float e,time;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*31233.45);}
 float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
 void main(){
 vec3 d=normalize(v);vec2 uv=d.xy/max(.2,abs(d.z));vec2 p=uv*vec2(4.,10.)+vec2(time*.04,0.);
 float f=0.;float a=.55;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.13,-1.13,1.71)*p;a*=.5;}
 vec3 c=mix(vec3(.014,.016,.079),vec3(.21,.035,.16),smoothstep(.27,.91,f)*exp(-abs(d.y)*1.8));
 c+=vec3(.08,.01,.04)*exp(-abs(d.y)*10.);
 float r=length(uv-vec2(.07,.125));
 c+=vec3(1.,.061,.21)*(.9*exp(-abs(r-.092)*220.)+.42*exp(-abs(r-.092)*20.))*e;
 c*=mix(1.,smoothstep(.086,.092,r),e);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 let m=new T.Mesh(new T.SphereGeometry(110,32,24),mat);m.renderOrder=-100;scene.add(m);return t=>mat.uniforms.time.value=t
}
export function glowMap(){
 let a=new Uint8Array(128*128*4)
 for(let i=0;i<128*128;i++){let r=Math.hypot(i%128-63.5,(i>>7)-63.5)/64
 a.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],4*i)}
 let map=new T.DataTexture(a,128,128);map.magFilter=T.LinearFilter;map.needsUpdate=true;return map
}
export function flare(root,map,c,pos,size,alpha=.55,shadow=false){
 let m=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,opacity:alpha,depthWrite:false,blending:shadow?T.NormalBlending:T.AdditiveBlending}))
 m.position.set(...pos);m.scale.setScalar(size);root.add(m);return m
}
export function dynamics(scene){
 let group=new T.Group();scene.add(group)
 const map=glowMap(),p=pool(group,new T.CylinderGeometry(.5,.5,1,5),1400,true),g=pool(group,new T.OctahedronGeometry(.5),850,true),stones=pool(group,new T.IcosahedronGeometry(.5),240)
 let Y=V(0,1,0),q=new T.Quaternion()
 function line(a,b,w,c){let v=b.clone().sub(a),l=v.length();if(l<.0001)return
 q.setFromUnitVectors(Y,v.normalize());p.put(c,...a.clone().lerp(b,.5).toArray(),w,l+.43*w,w,0,0,0,q)}
 let lights=Array.from({length:64},()=>flare(group,map,0xffffff,[0,0,0],1))
 let used=0
 function glow(a,c,size,alpha){if(used>=lights.length)return
 let s=lights[used++];s.visible=true;s.position.copy(a);s.material.color.set(c);s.material.opacity=alpha;s.scale.setScalar(size)}
 function bolt(A,B,t,col=0x296dff,w=.065){
 let a=V(...A),b=V(...B),prev=a
 for(let i=1;i<=36;i++){
 let u=i/36,r=w*sin(u*PI),v=a.clone().lerp(b,u).add(V(0,r*(sin(i*5.17+t*23)*1.68+1.6*sin(i*.7+t*11)),r*sin(i*3.42+t*14)))
 line(prev,v,w*1.7,col);line(prev.clone().add(V(0,0,w*.78)),v.clone().add(V(0,0,w*.78)),w*.74,0xf0ffff)
 if(i%2===0)glow(v.clone().add(V(0,0,w)),col,w*17,.43)
 if(i%5===2){let last=v
 for(let j=1;j<8;j++){let tip=v.clone().add(V(j*w*1.98,w*(j*(i%2?1.6:-1.5)+sin(j*5+t*17)),j*.015));line(last,tip,w*(8-j)*.043,j%2?0x97baff:col);last=tip}}
 prev=v}}
 function stream(A,B,t,type='fire',width=.26){
 let a=V(...A),b=V(...B),fire=type==='fire',wind=type==='wind',c=fire?0xff5417:wind?0x8fdcdf:0x54eaff
 for(let k=0;k<5;k++){let prev=a
 for(let i=1;i<=36;i++){
 let u=i/36,theta=12*u-t*6+k*2.4,r=width*sin(u*PI),v=a.clone().lerp(b,u).add(V(0,r*(.6*sin(u*8+t*3)+.19*k*cos(theta)),r*.19*k*sin(theta)))
 if(!wind||sin(theta+u*3)>.16)line(prev,v,width*(wind?.023:1.22/(2+k*1.85))*(1.04-u*.86),k===0&&fire?0xfff5a5:c)
 if(!wind&&k===0&&i%4===0)glow(v,c,width*4,.5);prev=v}}
 if(fire)for(let j=0;j<7;j++){let u=(t*.95+rand(j))%1;g.put(0xffb32c,...a.clone().lerp(b,u).add(V(0,u*.18*rand(j+2),rand(j)*.16)).toArray(),.008,.019,.008,0,0,u)}}
 function breakApart(origin,t,n=90,scale=1){
 for(let i=0;i<n;i++){
 let u=t-.14*rand(i),h=u*(2+5*rand(i+2))-4.905*u*u;if(u<0||h<0)continue
 let a=i*2.4,r=u*(.4+rand(i+33)*4),s=(.045+.19*rand(71+i))*scale
 stones.put(i%3?0x544765:0x8795ba,origin[0]+scale*cos(a)*r,origin[1]+scale*h,origin[2]+scale*sin(a)*r,s,s*.71,s*.8,i+u*3,u*5)}}
 function motes(t,wet=false){for(let i=0;i<(wet?520:190);i++){
 let x=rand(i)*22-11,z=rand(i+600)*14-10,y=8*(1-((t*(wet?1.24:.063)+rand(i+220))%1))
 g.put(wet?0x6684b6:i%2?0xffcb68:0xcddfff,x+(wet?-.12*y:sin(t+i)*.2),y,z,.012,wet?.24:.038,.012,0,0,wet?.12:i)}}
 function clear(){p.reset();g.reset();stones.reset();lights.forEach(x=>x.visible=false);used=0}
 return {clear,bolt,stream,breakApart,motes,line,glow,g,group,map}
}
