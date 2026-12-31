import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI,sin,cos}=Math
export const rand=i=>{let x=sin(i*173.881+21)*48354.83;return x-Math.floor(x)}
export const names='Hospital HospitalCorridor LivingRoom Bedroom Classroom Academy Arena City FloodCity DivineRealm Eclipse Airport Cabin Gate CrystalHall Harbor Ruins'.split(' ')
export function build(name){
 if(!names.includes(name))throw Error(name)
 const root=new T.Group(),pal=[new T.MeshStandardMaterial({roughness:.63,metalness:.12,vertexColors:true}),new T.MeshStandardMaterial({roughness:.32,metalness:.54,vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})],bins=[[],[],[]]
 root.name='RX2_'+name
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,12),new T.ConeGeometry(.5,1,8),new T.OctahedronGeometry(.5),new T.TorusGeometry(.5,.009,5,48),new T.IcosahedronGeometry(.5,0)].map(g=>{g.deleteAttribute('uv');return g.index?g.toNonIndexed():g})
 const dark=0x14213c,ink=0x0a1023,slate=0x365272,gold=0xde9d4e,lit=0xffcd7a,sky=0x64eaff,wood=0x6b3e34,milk=0xf2d7af,sea=0x167b8b
 function B(c,x,y,z,w,h,d,k=0,rz=0,ry=0,rx=0,m=c===lit||c===sky?2:c===gold?1:0){
 let g=shapes[k].clone(),col=new T.Color(c),a=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<a.length;i+=3)col.toArray(a,i)
 g.setAttribute('color',new T.BufferAttribute(a,3));g.scale(w,h,d);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')));g.translate(x,y,z);bins[m].push(g)}
 const C=(...a)=>B(...a,1),sides=[-1,1]
 function floor(r=12,c=slate){B(c,0,-.1,0,r*2,.198,r*2,0,0,0,0,1)
 for(let i=-r;i<=r;i++){B(ink,i,0,0,.014,.007,r*2);B(ink,0,0,i,r*2,.007,.014)}}
 function tower(x,z,y,s,holy=false){
 C(holy?0x7c91b3:dark,x,y+2*s,z,1.7*s,4*s,1.7*s)
 for(let j of [.2,2.84,3.8,4])C(gold,x,y+j*s,z,1.91*s,.09*s,1.91*s)
 for(let i=0;i<10;i++)B(i%3?lit:sky,x+.825*s*sin(i*.628),y+3.35*s,z+.825*s*cos(i*.628),.15*s,.6*s,.09*s,0,0,i*.628)
 B(holy?sea:ink,x,y+5*s,z,2.22*s,2.2*s,2.22*s,2);B(lit,x,y+6.12*s,z,.18*s,.63*s,.18*s,3)}
 function skyline(z,level=0){
 for(let i=-16;i<=16;i++){
 let h=2+rand(i+78)*10,x=i*2.4,Z=z-3*rand(i)
 B(i%3?dark:slate,x,level+h/2,Z,2.2,h,2.3)
 B(ink,x,level+h,Z,1.67,.63,1.6)
 for(let j=1;j<h;j++)for(let k=-1;k<=1;k++)if(rand(i*97+j*3+k)>.29)B(rand(j+i*k)>.44?lit:0x658eba,x+k*.61,level+j,Z+1.17,.32,.45,.06)
 }}
 function post(x,y,z,h){C(slate,x,y+h/2,z,.56,h,.56);for(let q of [.09,.29,h-.32,h-.1])C(gold,x,y+q,z,.77,.112,.77)}
 function arch(x,z,r,y){
 for(let j=-8;j<=8;j++){let a=j*PI/17;B(j%4?slate:gold,x+r*sin(a),y+r*cos(a),z,.195*r,.24,.41,0,-a)}
 for(let s of sides)post(x+s*r,0,z,y)}
 function palace(){
 for(let i=-3;i<=3;i++){
 let x=i*3.5;arch(x,-10,1.75,4.8)
 B(dark,x,7.1,-10,3.55,1.23,.56);B(gold,x,6.53,-9.65,3.54,.089,.16)
 B(ink,x,4.8,-9.54,1.21,3.6,.06);for(let s of sides)B(gold,x+s*.58,4.8,-9.49,.036,3.62,.04)
 B([0xff5a65,sky,lit,0xb284ff,0x58ffba,0xff7953,0xe391fa][i+3],x,4.78,-9.43,.71,1.16,.24,3,0,0,0,2)
 B(lit,x,2.97,-9.42,1.2,.059,.057)
 tower(x,-14,0,i%2?1.7:2.2)}
 for(let s of sides){for(let i=-3;i<=3;i++)post(s*13,0,i*3,7)
 for(let z of [-7,5]){B(wood,s*10.6,2,z,.71,4,.67,1,.18*s)
 for(let j=0;j<36;j++)B([0xb04183,0xe875a6,0x88245c][j%3],s*10+sin(j)*2.64,4+rand(j)*2,z+cos(j)*1.45,2.3,1.6,2.1,5,j)}
 }}
 function island(x,y,z,s,holy){
 B(ink,x,y-1.72*s,z,6.2*s,3.55*s,6.2*s,2,PI);C(slate,x,y,z,6.3*s,.31*s,6.3*s)
 C(gold,x,y-.25*s,z,6.04*s,.084*s,6.04*s)
 tower(x,z,y,s,holy);for(let k of sides)tower(x+k*s*1.56,z+.35*s,y,.56*s,holy)
 if(holy)for(let k of sides)B(sea,x+k*s,y-3*s,z+2.84*s,.36*s,6*s,.17*s)}
 function lamp(x,z,y=0){C(ink,x,y+1.53,z,.096,3,.096);C(gold,x,y+2.76,z,.39,.13,.39);C(lit,x,y+3.08,z,.28,.53,.28);B(ink,x,y+3.46,z,.61,.33,.61,2)}
 function window(x,z,w,h,y){
 B(ink,x,y,z,w+.23,h+.24,.12)
 for(let j=-3;j<=3;j++)B([0x152744,0x193456,0x244772,0x294f7f,0x295280,0x2a527e,0x2a5384][j+3],x,y-j*h/7,z+.07,w,h/7+.001,.05,0,0,0,0,2)
 for(let i=-8;i<=8;i++){let X=x+w*i/18,H=h*(.13+.32*rand(i+37));B(dark,X,y-h*.5+H*.5,z+.13,w/18,H,.053)
 for(let j=1;j<H/.14;j++)if(rand(j+22*i)>.3)B(lit,X,y-h*.5+j*.14,z+.167,.06,.048,.023)}
 for(let i=-2;i<=2;i++)B(ink,x+w*i/4,y,z+.2,.065,h,.095)
 B(ink,x,y+.41,z+.2,w,.06,.094);B(gold,x,y-h/2,z+.23,w+.34,.084,.29)}
 function room(){
 floor(6,name==='Hospital'?0x29506d:0x976349)
 B(name.startsWith('Hospital')?slate:0x865451,0,2.6,-5.2,12,5.2,.2)
 for(let s of sides){B(slate,s*6,2.6,0,.2,5.2,10.4)
 for(let i=-4;i<=4;i++){B(ink,s*5.87,1,i,.12,2,.08);B(gold,s*5.81,2,i,.079,.077,1)}}
 for(let y of [.1,1.22,4.82,5])B(gold,0,y,-5,12,.09,.09)
 for(let i=-10;i<=10;i++)B(dark,i*.55,.67,-5,.532,1,.13)
 window(0,-4.86,6.35,3.45,2.94)
 for(let s of sides)for(let i=0;i<16;i++)C(name.startsWith('Hospital')?sea:0x953b4b,s*(3.25+.138*i),2.69,-4.27+sin(i*1.73)*.11,.21,4.62,.26)}
 function hospital(){
 for(let s of sides){
 for(let k of sides){C(slate,s*.415,.367,1.43+k*.54,.056,.71,.056);B(ink,s*.415,.076,1.43+k*.54,.145,.145,.145,5)}
 B(gold,s*.475,.72,1.43,.043,.067,1.32);B(sky,s*.475,.768,1.43,.023,.02,1.32)
 B(slate,s*3.93,.7,-2.64,1.08,1.4,.86)
 for(let j=0;j<4;j++){B(0x719ea6,s*3.93,j*.3+.24,-2.19,.99,.267,.043);B(dark,s*3.93,j*.3+.24,-2.148,.34,.04,.07)}
 C(milk,s*4.23,1.61,-2.65,.16,.4,.16)}
 B(dark,0,.64,1.43,.99,.15,1.35);B(milk,0,.739,1.43,.87,.09,1.22)
 B(ink,-3.66,2.015,-2.52,1.26,.97,.26)
 for(let j=0;j<36;j++){let a=j%12;B(0x4fffb8,-4.18+j*.029,2.01+(a===5?.22:a===6?-.13:.02*sin(j)),-2.36,.036,a===5||a===6?.29:.028,.024,0,0,0,0,2)}
 C(milk,3.78,2.12,-2.52,.052,1.98,.052);B(milk,3.6,3.1,-2.52,.61,.049,.04);C(0x91e9ef,3.39,2.74,-2.52,.24,.55,.24)}
 function shelf(x,z){
 for(let s of sides)B(wood,x+s*.94,1.53,z,.09,3.06,.62)
 for(let j=0;j<5;j++){B(wood,x,.12+j*.66,z,1.94,.084,.62)
 for(let k=0;k<11;k++){let h=.28+.28*rand(j*16+k)
 B([sea,slate,milk,0x954437,gold][(k+j)%5],x-.8+k*.155,.167+j*.66+h*.5,z,.143,h,.36)
 B(gold,x-.8+k*.155,.24+j*.66,z+.19,.11,.03,.02)}}}
 function table(x,z,w){B(wood,x,.78,z,w,.108,.87);for(let s of sides)for(let d of sides)B(dark,x+s*(w*.5-.1),.38,z+d*.34,.08,.76,.08)}
 if(['LivingRoom','Bedroom','Classroom','Hospital','HospitalCorridor'].includes(name)){
 room()
 if(name==='Hospital')hospital()
 else if(name==='HospitalCorridor'){for(let s of sides)for(let z of [-3,0,3]){B(sea,s*5.7,1.6,z,.14,3.2,2);B(lit,s*5.62,3.42,z,.08,.16,1.24);B(ink,s*5.57,1.87,z,.12,.67,1.5)}}
 else{
 for(let s of sides)shelf(4.21*s,-3.55)
 if(name==='Classroom'){for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){table(i*1.72,-1+j*1.66,1.36);B(wood,i*1.72,.41,-.33+j*1.66,.54,.13,.51);C(dark,i*1.72,.18,-.33+j*1.66,.12,.36,.12)}B(0x124339,0,2.25,-4.1,5,2,.14)}
 else if(name==='Bedroom'){B(wood,-2,.32,-1.9,2.17,.64,3.6);B(sea,-2,.726,-1.52,2.15,.24,2.87);B(milk,-2,.81,-3.24,1.66,.37,.67);table(2,-2,2)}
 else{table(0,0,3.2);for(let i=-3;i<=3;i++){B(i%2?0x8a243c:gold,i*.06,.841,0,.06,.01,.87)}
 C(milk,.55,1.04,0,.093,.4,.093);C(gold,.55,.87,0,.25,.051,.25)
 B(wood,0,.55,-3.49,5.8,1.1,.88);for(let i=-4;i<=4;i++)B(i%2?sea:wood,i*.61,.59,-3,.58,.9,.08)
 for(let s of sides){C(ink,s*1.32,3.74,-.23,.035,2.52,.035);B(sea,s*1.32,2.56,-.23,.91,.52,.91,2);C(lit,s*1.32,2.28,-.23,.58,.072,.58)}
 }}}
 if(['Arena','Academy','Gate','CrystalHall'].includes(name)){
 floor(15,0x3d4c6a);palace()
 for(let w of [2,10.7,11.1,13])B(gold,0,.02,0,w,w,.7,4,0,0,PI/2)
 for(let j=0;j<32;j++)B(j%4?gold:lit,5.94*sin(j*PI/16),.021,5.94*cos(j*PI/16),.19,.02,.19,0,0,PI/4)
 if(name==='Arena')for(let s of sides)for(let j=0;j<5;j++)B(j%2?dark:wood,(8.16+j*.85)*s,.246+j*.235,0,.879,.492+j*.47,15.01)
 if(name==='CrystalHall'){C(dark,0,.45,0,1,.9,1);C(gold,0,.91,0,1.15,.09,1.15);B(sky,0,1.45,0,.87,1.1,.87,3);for(let s of sides)for(let j=0;j<5;j++)B(wood,s*4,.4,-2+j*1.5,3,.8,.5)}
 if(name==='Gate')arch(0,0,3,5)
 if(name==='Academy')for(let i=0;i<12;i++)lamp(i%2?-5:5,-7+3*Math.floor(i/2))}
 if(['DivineRealm','Eclipse','Ruins'].includes(name)){
 let holy=name==='DivineRealm'
 for(let i=0;i<18;i++)island((i%6-2.5)*11+(holy?1:4)*sin(i),holy?-1+sin(i)*6:-10+2.2*sin(i),-13-14*Math.floor(i/6),.53+.72*rand(i),holy)
 if(holy){B(milk,0,-.21,-7,4,.42,38)
 for(let s of sides){for(let j=-24;j<12;j++)B(gold,s*1.93,.47,j,.12,.94,.12);B(gold,s*1.93,.94,-6,.18,.1,36);for(let j=-22;j<10;j+=5)lamp(s*2,j)}
 arch(0,-13,2.4,4)}
 else if(name==='Ruins'){floor(12);for(let i=0;i<130;i++)B(slate,(4+rand(i)*6)*sin(i),.14,(4+rand(i)*6)*cos(i),1.2,.91,.91,5,i);for(let j=-3;j<=3;j++)B(dark,j*3,1,-9,2,4+2*sin(j),2,0,sin(j)*.4)}
 else{skyline(-26,-13);for(let i=0;i<185;i++)B(i%7?dark:gold,12*sin(i*3.61),-8+rand(i)*10,-4-rand(i+80)*22,.23+rand(i),.85,.68,5,i)}
 }
 if(['City','FloodCity','Airport','Harbor'].includes(name)){
 skyline(-39)
 B(name==='Harbor'?sea:dark,0,-.14,0,80,.27,80)
 if(name==='Harbor'){for(let i=-29;i<20;i++){B(wood,0,.36,i*.6,3,.23,.58);if(i%5===0)for(let s of sides)C(wood,1.44*s,.57,i*.6,.23,1.14,.23)}
 for(let i=-6;i<7;i++){B(wood,i*4,1.42,-24,3.8,2.87,5);B(dark,i*4,3.35,-24,5.8,2,6,2);B(lit,i*4,1.49,-21.45,1.5,.79,.13)}}
 else if(name==='Airport'){for(let j=-17;j<=17;j++){B(milk,0,.01,j*2,.22,.02,1);for(let s of sides)B(sky,s*8,.03,j*2,.21,.06,.21)}for(let j=-4;j<=4;j++){B(slate,21,3,6*j,10,6,5.98);B(sky,15.97,4,6*j,.23,2,5.7);B(milk,18,6,6*j,12,.33,6)}tower(-22,-18,0,3)}
 else{
 for(let i=-6;i<=6;i++){B(milk,0,.011,5*i,.13,.023,2.4)
 for(let s of sides){let x=s*10,h=5+rand(i*s)*10,z=i*5
 B(slate,x,h/2,z,7,h,4.89);B(ink,x,h,z,7.4,.35,5);B(0xa54643,x,h+.8,z,7.4,1.6,5,2)
 for(let j=1;j<h;j+=1.4)for(let k=-1;k<=1;k++)B(rand(j+k)>.55?lit:dark,s*6.46,j,z+k*1.47,.12,.86,.89)
 B(wood,s*6,2.67,z,1.56,.23,4.64);B(0x546171,s*5.43,.08,z,2.2,.17,5);lamp(s*4.58,z)}}
 if(name==='FloodCity'){B(sea,0,5.62,0,70,.16,70,0,0,0,0,1);for(let i=0;i<140;i++)B(0x669cad,5.6*sin(i),5.709,17*cos(i*1.31),rand(i)*1.55,.02,.036);B(0x962e37,0,5.83,0,5,.39,4)}}}
 if(name==='Cabin'){floor(8);B(milk,0,2.9,0,5,.2,16)
 for(let s of sides){B(0x849bac,2.5*s,1.4,0,.18,2.8,16)
 for(let j=-5;j<=5;j++){let z=j*1.35
 B(sky,s*2.38,1.63,z,.08,.59,.4);B(milk,s*1.95,2.52,z,.94,.59,1.33)
 for(let x of [1,1.84]){B(dark,x*s,.28,z,.77,.56,.68);B(slate,x*s,.93,z-.36,.78,1.42,.23);B(milk,x*s,1.43,z-.21,.46,.33,.08)}}}}
 if(['LivingRoom','Bedroom','Classroom','Hospital','HospitalCorridor'].includes(name)){
  B(0x4c5267,0,5.24,0,12,.12,12)
  for(let j=-4;j<=4;j+=2){B(dark,0,5.11,j,12,.16,.12);for(let s of sides)B(0x87aecc,2.83*s,5.02,j,1.54,.043,.13)}
  for(let s of sides)for(let j of [-3,0,3]){
   let x=5.75*s
   if(name==='HospitalCorridor')continue
   B(wood,x,2.89,j,.089,1.62,1.92);B(milk,x-.058*s,2.89,j,.037,1.44,1.74)
   B(sea,x-.088*s,2.89,j,.028,1.32,1.61)
   B(lit,x-.12*s,3.21,j+.36,.02,.26,.26,3)
   for(let k=-1;k<=1;k++)B(slate,x-.119*s,2.64,j+k*.43,.03,.56+.19*k,.51,3)
  }
  if(name==='Bedroom'||name==='LivingRoom'){
   for(let j=-4;j<=4;j++){
    B(j%2?0x6b2737:0x9b4246,0,.016,1.4+j*.244,4.31,.018,.242)
    for(let k=-6;k<7;k++)B(j%2?0xd8a36a:0x401d32,k*.312,.031,1.4+j*.244,.122,.012,.12,0,0,PI/4)}
   for(let s of sides)for(let i=-4;i<=4;i++){B(wood,s*4.77,2.16+i*.026,1.86,.05,4.22,.05,1,i*.093);B(0x267965,s*4.77-.48*sin(i),3.83+.39*cos(i),1.86+.39*cos(i),.59,.85,.45,5,i)}
   for(let s of sides)C(sea,s*4.77,.46,1.86,.82,.92,.82)
  }
  if(name==='Bedroom'){for(let j=-4;j<=4;j++)B(gold,-2,.853,-1.53+j*.29,2.14,.019,.028)
   for(let j=0;j<6;j++)B(j%2?dark:wood,2.48,.854+j*.061,-2,.72,.06,.48,0,0,j*.12)}
  if(name==='Classroom'){for(let j=-4;j<=4;j++)B(milk,j*.46,2.39+.14*sin(j),-4.02,.32,.029,.02,0,.33*j)}
 }
 if(name==='FloodCity'){
  for(let i=-8;i<=8;i++)B(i%2?0xb14f47:0x893338,i*.294,6.035,0,.28,.054,4)
  for(let s of sides)for(let j=-2;j<=2;j++)B(ink,s*2.41,6.041,j*.84,.056,.04,.38)
  for(let j=0;j<38;j++){let x=(j%2?1:-1)*(2.9+rand(j)*2.6)
  B(j%3?wood:slate,x,5.75,13*sin(j*1.6),.82,.12,.24,0,0,j*.67)}
 }
 if(name==='Harbor'||name==='Airport'){
 for(let j=0;j<15;j++){let x= (name==='Airport'?12:4)+j%3*2.3,z=-15+Math.floor(j/3)*3
 B(j%2?0x8b473c:slate,x,1,z,2,2,2.6);for(let k=-3;k<=3;k++)B(ink,x-1.03,1,z+.32*k,.06,1.88,.06)}
 if(name==='Harbor')for(let j=0;j<120;j++)B(0x276e8b,22*sin(j),.013,18*cos(j*.98),2.23,.02,.086)
 }
 bins.forEach((a,i)=>{if(!a.length)return
 let g=mergeGeometries(a),m=new T.Mesh(g,pal[i]);m.name=['Architecture','Metal','Luminous'][i];root.add(m);a.forEach(x=>x.dispose())})
 return root
}
