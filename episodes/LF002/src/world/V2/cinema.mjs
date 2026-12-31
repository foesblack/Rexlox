import {views} from './cameras.mjs'
import {wardrobe} from './wardrobe.mjs'
import {smoke} from './atmosphere.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {actor} from '../02_Divine/actor.mjs'
import {crowd} from '../08_Crowd/crowd.mjs'
import {finishActor} from './actors.mjs'
import {sky,dynamics,flare} from './effects.mjs'
export const roles={LivingRoom:['Ayah'],Hospital:['Rimba','Batu_Agung','Bara','Raksa','Tirta','Desir','Sunyi','Rexlox_Bayi'],Arena:['Raka','Rexlox_Akademi'],Eclipse:['Gerhana','Rexlox_Divine']}
export function defaults(n){return '../'+(n==='Ayah'?'01_Cast':n==='Rexlox_Bayi'?'03_Expansion':n.startsWith('Rexlox')||n==='Raka'?'01_Cast':'02_Divine')+'/public/assets/LF002/'+n+'.glb'}
export async function create(name,{castURL=defaults,setURL=n=>'sets/'+n+'.glb'}={}){
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(43,16/9,.03,160),H=name==='Hospital',A=name==='Arena',E=name==='Eclipse'
 let [set,...list]=await Promise.all([new GLTFLoader().loadAsync(setURL(name)),...(roles[name]||[]).map(n=>actor(castURL(n)))])
 scene.add(set.scene);set.scene.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
 let pose=list.map(finishActor)
 list.forEach((a,i)=>wardrobe(a,roles[name][i]))
 const skyUpdate=sky(scene,E),fx=dynamics(scene)
 scene.fog=new T.FogExp2(E?0x512768:0x323458,H?.029:E?.032:.023)
 function light(c,p,x,y,z,kind=T.PointLight){let l=new kind(c,p);l.position.set(x,y,z);scene.add(l);return l}
 scene.add(new T.HemisphereLight(0xffedfc,0xb4a7f4,.76))
 let main=light(0xffdbab,1.56,4,7,4,T.DirectionalLight)
 main.castShadow=true;let sc=main.shadow.camera;Object.assign(sc,{left:-6,right:6,top:6,bottom:-6,near:.1,far:26});sc.updateProjectionMatrix();main.shadow.mapSize.set(1536,1536);main.shadow.normalBias=.014;main.shadow.bias=-.00025
 light(0x719aff,2.6,-4,3,-4,T.DirectionalLight)
 let power=light(H?0xff9a38:0x439eff,H?1.18:10,0,H?1.34:1.73,H?1.44:.2)
 const V=(...p)=>new T.Vector3(...p)
 const place=(i,x,y,z,r=0,s=1)=>{let o=list[i].root;scene.add(o);o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.setScalar(s);return o}
 const eye=(x,y,z,a,b,c,f)=>{camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 const joint=(i,n)=>list[i].bones[n].getWorldPosition(new T.Vector3())
 const contact=(x,z,w)=>{let o=new T.Mesh(new T.PlaneGeometry(w,w*.71),new T.MeshBasicMaterial({color:0x05061a,map:fx.map,transparent:true,opacity:.97,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(x,.034,z);scene.add(o)}
 let haze=smoke(scene,{count:E?16:8,color:E?0xb47bbb:0x8b9abb,size:E?5:A?1.1:.5,opacity:H?0:E?.085:.125});haze.root.position.set(...(E?[0,-3,-5]:A?[.28,.08,.88]:[0,1.06,1.65]));haze.root.visible=!!roles[name]&&!H;let update=()=>eye(...views[name])
 if(H){
 for(let i=0;i<7;i++){let j=i-3,x=j*1.09,z=-1.72+.241*j*j;place(i,x,-.012,z,-j*.254,.93);contact(x,z,2)}
 let baby=place(7,0,.929,1.87,0,1.28);baby.rotation.x=-1.03
 if(H){
  let moon=new T.Mesh(new T.CircleGeometry(.53,48),new T.MeshBasicMaterial({color:0xcaf6ff}));moon.position.set(0,3.04,-4.52);scene.add(moon)
  flare(scene,fx.map,0x7aceff,[0,3.04,-4.44],3.82,.66)
  let glass=new T.MeshPhysicalMaterial({color:0x9dcfff,opacity:.18,transparent:true,depthWrite:false,roughness:.19,metalness:.3})
  for(let s of [-1,1]){
   let m=new T.Mesh(new T.BoxGeometry(.023,.244,1.3),glass);m.position.set(s*.468,.893,1.43);scene.add(m)
   let bar=new T.Mesh(new T.BoxGeometry(.03,.019,1.33),new T.MeshStandardMaterial({color:0xedc594}));bar.position.set(s*.468,1.018,1.43);scene.add(bar)
  }
  for(let [i,c] of [0x38fb97,0xffba41,0xff441d,0x41aaff,0x36edff,0xa9ffed,0xa549ff].entries()){
   let v=list[i].root.position
   flare(scene,fx.map,c,[v.x,1.14,v.z-.47],2.6,.39)
  }
 }
 for(let s of [-1,1])light(s===1?0x39edff:0x9186ff,9,2.85*s,2.2,-2.93)
 light(0xffb045,.259,0,1.77,2.4)
 update=u=>{
 eye(.09,3.54,7.14-.4*u,0,1.01,-.13,40)
 for(let i=0;i<7;i++)pose[i]('revere',Math.min(1,u+.033*i))
 pose[7]('wake',u);fx.motes(u)
 let a=V(0,1.16,2.32)
 for(let j=1;j<=32;j++){let t=j/32,r=.144*Math.sin(t*Math.PI),b=V(r*Math.sin(t*8+u*5),1.16+t*.116,2.32+r*Math.cos(t*8+u*5));fx.line(a,b,.012,0xffdf75);a=b}
 fx.glow(a,0xffb42e,.26,.36);fx.g.put(0xffffd8,...a.toArray(),.045,.143,.054)
 }}
 if(A){
 let fans=crowd(3,14);scene.add(fans.root)
 let left=place(0,-2.06,.04,-.86,.98),right=place(1,1.09,.04,.93,-.41)
 contact(left.position.x,left.position.z,2.5);contact(right.position.x,right.position.z,2.45)
 light(0xff6327,7,-3.3,1.95,-1.7);light(0x7f43ff,16,-6,3,-4)
 update=u=>{
 let h=Math.sin(Math.PI*u)
 right.position.x=.76+.81*u;fans.update(u,'recoil');pose[0]('strike',u);pose[1]('slide',u)
 eye(2.19-u*.61,1.12,4.83,.1,.93,0,40);camera.rotateZ(.058*h)
 fx.motes(u,true)
 if(u>.22&&u<.84){let start=joint(0,'L_Hand');fx.bolt(start.toArray(),[3.46,2.56,.61],u,0x3455ff,.059);fx.glow(start,0x489fff,.92,.7);power.position.copy(start).z+=.44;power.intensity=1.3+.6*Math.sin(u*56)}
 else power.intensity=0
 fx.breakApart([.42,.043,1],u-.29,53,.55)
 }}
 if(E){
 let beast=place(0,-4.27,-3.14,-8,.48,1.94),hero=place(1,1.57,-.64,.61,-.84,1.33)
 light(0xff1986,54,-3.55,1.22,-3.35);light(0x8832ff,74,4,1.8,-6)
 update=u=>{
 eye(0,1.73,7.78-u*.62,.22,.59,-2.47,41);camera.rotateZ(-.082)
 let h=Math.sin(Math.PI*u);beast.position.y=-3.14+.21*h;hero.position.x=3.35-1.37*u;hero.rotation.z=.59;pose[1]('ascend',u)
 list[0].face({brow_angry:1,mouth_open:.92})
 let hit=[.53,.59,-1.55],hand=joint(1,'R_Hand')
 fx.bolt(hand.toArray(),hit,u,0x198eff,.083);fx.bolt([-2.08,-.1,-4.9],hit,u,0xff2484,.08)
 fx.glow(V(...hit),0xf180ff,1.63,.69)
 fx.breakApart(hit,u-.1,49,.62);fx.motes(u)
 power.position.copy(hand);power.intensity=1.3
 for(let j=0;j<3;j++)fx.stream([2.1+j,1.3+j*.41,-6],hero.position.toArray(),u,'wind',.33)
 }}
 if(name==='LivingRoom'){
  let dad=place(0,-.82,.017,-.62,.58)
  let point=light(0xff6917,2,.45,1.29,.26)
  power.intensity=.16;power.position.set(-2,2,-2);main.intensity=.46
  haze.root.position.set(.54,1.26,0);haze.root.scale.setScalar(.42)
  update=u=>{
   eye(.41,1.55,2.36-.23*u,-.126,1.235,-.281,31)
   pose[0]('candle',u)
   const hand=joint(0,'L_Hand')
   let a=hand.clone().add(V(.08,.058,.091)),b=V(.55,1.252,0)
   fx.stream(a.toArray(),b.toArray(),u,'fire',.096)
   fx.stream(b.toArray(),[.57+.017*Math.sin(u*14),1.398,.005],u,'fire',.041)
   fx.glow(b,0xff8815,.59,.49);point.position.copy(a).lerp(b,.42);point.position.z+=.17;point.intensity=1.1+.11*Math.sin(u*24)
  }
 }
 function seek(u){u=T.MathUtils.clamp(u,0,1);fx.clear();skyUpdate(u);haze.seek(u);update(u);scene.updateMatrixWorld(true);camera.updateMatrixWorld()}
 seek(.5);return {scene,camera,seek,list,fx}
}
