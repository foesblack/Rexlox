import * as T from 'three';
import {RoundedBoxGeometry as Box} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
global.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}};
const faces=['blink','brow_up','brow_angry','mouth_open','mouth_smile','mouth_frown','mouth_O'];
const dir='public/assets/LF002/';
let log=[];
async function build(name,h,coat,trim,hair,style){
const rex=name.startsWith('Rexlox'), god=style==='god',kid=h<1.45,school=name.includes('Akademi'),glow=god||name.endsWith('Divine');
const navy='#111a35',black='#111428',white='#fff6dc',gold='#fac05c',skin=god?'#bd886e':style==='pal'?'#b87047':'#ecaa78',sole='#202943',eyes=glow?trim:'#382039';
let small=Math.max(0,Math.min(1,(1.55-h)/.99)),Ymap=y=>y-.492*small*Math.min(y/1.39,1),Xmap=(x,y)=>x*(1+small*Math.max(0,Math.min(.18,(y-1.36)*1.3)));let bones=[],pivot={},idx={},root=new T.Scene(),sz=h/2,groups=new Map();
function bone(n,p,x,y,z=0){let b=new T.Bone();b.name=n;let a=pivot[n]=new T.Vector3(Xmap(x,y),Ymap(y),z).multiplyScalar(sz);b.position.copy(a);if(p)b.position.sub(pivot[p]);(p?bones[idx[p]]:root).add(b);idx[n]=bones.length;bones.push(b)}
bone('Hips',null,0,.72);bone('Torso','Hips',0,.79);bone('Neck','Torso',0,1.345);bone('Head','Neck',0,1.39);
for(let s of [-1,1]){let k=s>0?'L_':'R_';bone(k+'UpperArm','Torso',s*.481,1.295);bone(k+'LowerArm',k+'UpperArm',s*.481,1.01);bone(k+'Hand',k+'LowerArm',s*.481,.79);bone(k+'UpperLeg','Hips',s*.173,.71);bone(k+'LowerLeg',k+'UpperLeg',s*.173,.414);bone(k+'Foot',k+'LowerLeg',s*.173,.155)}
let joint='Head';
function geo(g,c,x,y,z,r=0,mode='',fx=null){
 if(!mode&&[coat,navy,sole].includes(c))mode='fabric';
 if(!mode&&c===skin)mode='skin';
 if(!mode&&c===gold)mode='metal';
 if(!mode&&c===hair)mode='hairBase';
 let id=c+mode;
 if(!groups.has(id))groups.set(id,{c,mode,p:[],n:[],j:[],d:faces.map(()=>[])});
 let a=groups.get(id);g.rotateZ(r);g.translate(x,y,z);let {position:p,normal:n}=g.attributes;
 for(let t=0;t<(g.index?.count||p.count);t++){
 let i=g.index?g.index.getX(t):t,X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);a.p.push(Xmap(X,Y)*sz,Ymap(Y)*sz,Z*sz);a.n.push(n.getX(i),n.getY(i),n.getZ(i));a.j.push(idx[joint],0,0,0);
 if(fx){let d=fx(X-x,Y-y,Z-z);a.d.forEach((v,k)=>v.push(...(d[k]||[0,0,0]).map(u=>u*sz)))}
 } }
function box(c,x,y,z,w,b,d,r=0,v=0,m='',f){geo(v?new Box(w,b,d,1,v):new T.BoxGeometry(w,b,d),c,x,y,z,r,m,f)}
function oval(c,x,y,z,w,b,d,m='',f){geo(new T.SphereGeometry(1,10,6).scale(w,b,d),c,x,y,z,0,m,f)}
function disc(c,x,y,z,r,d,m=''){geo(new T.CylinderGeometry(r,r,d,16).rotateX(Math.PI/2),c,x,y,z,0,m)}
function lock(c,x,y,z,dx,dy,dz,w){
 let a=[],ix=[];for(let [j,t] of [0,.55,1].entries())for(let i=0;i<5;i++){let q=i*2*Math.PI/5,D=w*[1,.73,.035][j];a.push(x+t*dx+D*Math.cos(q),y+t*dy,z+t*dz+D*Math.sin(q)+.036*Math.sin(t*Math.PI));if(j){let l=(j-1)*5+i,u=(j-1)*5+(i+1)%5;ix.push(l,l+5,u,u,l+5,u+5)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();geo(g,c,0,0,0,0,'hair')}
const rival=name==='Raka',pal=style==='pal',sis=name==='Perawat';
const shine=glow?'#e3ffff':rex?'#314877':rival?'#8c263d':pal?'#75402d':sis?'#904567':'#553947';
function strand(c,x,y,z,u,v,w,width,curve,depth=.55){
 let a=[],ix=[];for(let j=0;j<=6;j++){
 let t=j/6,D=width*[.65,.94,1,.89,.68,.39,.009][j],xx=x+u*t+curve*Math.sin(t*Math.PI)+.017*Math.sin(t*5.1+12*x)*t,yy=y+v*t+.018*t*Math.sin(x*19+z*8),zz=z+w*t+.067*Math.sin(Math.PI*t);
 for(let i=0;i<6;i++){let q=i*Math.PI/3;a.push(xx+D*Math.cos(q),yy,zz+D*depth*Math.sin(q));if(j){let l=(j-1)*6+i,k=(j-1)*6+(i+1)%6;ix.push(l,l+6,k,k,l+6,k+6)}}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();geo(g,c,0,0,0,0,'hair')
}
function ring(c,x,y,z,r,t,mode='metal'){geo(new T.TorusGeometry(r,t,5,24),c,x,y,z,0,mode)}
let long=name==='Perawat';
box(skin,0,1.63,0,.68,.56,.585,0,.092);
box(hair,0,1.835,-.04,.736,.256,.64,0,.085);
box(hair,0,1.645,-.238,.707,.39,.196,0,.06);
if(long)box(hair,0,1.48,-.29,.745,.69,.21,0,.085);
for(let s of [-1,1]){
 oval(skin,s*.346,1.586,0,.048,.065,.041);
 box(hair,s*.32,1.705,.1,.077,.2,.254,s*.12,.028);
 if(long)box(hair,s*.32,1.55,.21,.09,.42,.13,s*.07,.028);
 if(rex||rival)for(let j=0;j<3;j++)strand(hair,s*.25,1.79,.12-j*.17,s*(.14+.036*j),.16+.04*j,-.17,.133,-s*.045,1.1)
 if(long)strand(hair,s*.30,1.866,.25,s*.06,-.53,-.053,.092,-s*.046)
}
if(rex||rival)for(let i=-3;i<=3;i++){
 let sign=rival?1:i<0?-1:1;
 strand(hair,i*.088,1.855,.065,sign*(rival?.23:.09+.04*Math.abs(i)),(rival?.23+.017*i:.354-.066*Math.abs(i))+.035*Math.cos(5*i),-.165,.127,-sign*.07,1.5)
 strand(i==1?shine:hair,i*.09,1.853,.203,sign*(rival?.22:.10),.24-.031*Math.abs(i)+.042*Math.sin(4*i),-.043,.098,-sign*.055,1.1)
}
if(pal||long||['elder','med'].includes(style))for(let i=-2;i<=2;i++){
 let dx=long?(i>0?.13:-.14):-.185;
 strand(i===-1?shine:hair,.108*i,1.954,.223,dx,-.183-.03*Math.cos(5*i),.081,.126,-dx*.33,.59)
}
if(style==='pal'){
 oval(hair,-.12,1.929,.15,.269,.116,.21);oval(hair,.185,1.937,.12,.202,.092,.204)
 for(let i=-1;i<2;i++) box(trim,.362,1.77+i*.033,.139,.015,.015,.106)
}
if(long){
 for(let s of [-1,1]){oval(hair,s*.304,1.86,-.155,.155,.161,.155);disc(gold,.34*s,1.48,.253,.029,.02,'metal')}
 if(name==='Perawat'){for(let s of [-1,1])box(trim,.22+.079*s,1.944,.3,.139,.097,.069,s*.34,.022);disc(gold,.22,1.944,.346,.042,.029)}
}
if(['elder','med'].includes(style)){for(let s of [-1,1]){box(gold,s*.14,1.69,.326,.196,.014,.012);box(gold,s*.14,1.499,.326,.196,.014,.012);for(let a of [-1,1])box(gold,s*.14+a*.098,1.595,.326,.012,.2,.012)}box(gold,0,1.602,.33,.08,.012,.015)}
if(rex||rival)for(let i=-2;i<=2;i++)strand(i===2?shine:hair,i*.117,1.935,.24,rival?-.139:.08,-.196-.028*Math.sin(i*4),.082,.113,rival?.055:-.051)
if(sis)for(let side of [-1,1])for(let i=0;i<3;i++)strand(i===2?shine:hair,side*.33,1.92,-.174,side*(.10+.044*i),-.63+.053*i,-.08,.129,side*.071,1.3)

// Flowing secondary locks and glints
for(let i=-3;i<=3;i++){
 let t=i/3;
 if(rex||rival){
 let dx=rival?.18:.108*t;
 strand(i===1||i===-2?shine:hair,t*.27,1.878,.124,dx,.255-.092*Math.abs(t)+.042*Math.cos(i*2),.06,.066,-.062,.86)
 strand(i===-2?shine:hair,t*.29,1.936,.258,rival?-.11:.054*t,-.166-.072*Math.cos(1.76*i),.067,.068,rival?.043:-.036,.73)
 }else{
 strand(i===1||i===-2?shine:hair,t*.27,1.93,.253,long?.078*t:-.158,-.159-.032*Math.cos(1.41*i),.061,.067,.061,.59)
 }
}
for(let side of [-1,1]){
 if(long)for(let t=0;t<3;t++)strand(t===1?shine:hair,.288*side,1.878,.15-.15*t,.115*side,-.63-.024*t,.04,.083,.052*side,.93);
 if(rex||rival)strand(shine,side*.329,1.8,.17,.079*side,.153,-.195,.054,-side*.036)
}
function blink(y){return (x,b,z)=>[[0,-.96*(y+b-1.582),0]]}
for(let s of [-1,1]){
 let x=s*.139;
 oval(white,x,1.594,.29,.079,.09,.012,'face',blink(1.594));
 oval(glow?'#eb9418':rex?'#1166a4':sis?'#813873':rival?'#aa3417':eyes,x,1.595,.301,.056,.078,.01,'face',blink(1.595));
 oval(glow?white:rex?'#3cdcff':rival?'#ff8948':'#eda86a',x,1.555,.313,.034,.022,.003,'face',blink(1.555))
 box(black,x,1.652,.314,.149,.015,.011,s*(rival?.32:.08),0,'face',blink(1.652))
 oval('#ffffff',x+.026,1.566,.321,.009,.009,.003,'face',blink(1.566))
 oval(black,x,1.609,.31,.037,.054,.006,'face',blink(1.609));
 oval('#ffffff',x-.016,1.639,.318,.018,.019,.004,'face',blink(1.639));
 box(black,x,1.681,.304,.14,.024,.016,s*(rival?.29:pal?-.105:.11),0,'face',(u)=>[null,[0,.041,0],[0,.39*s*u-.011,0]]);
 box('#ba644f',s*.225,1.51,.294,.052,.012,.008,s*.1);
}
oval('#481d34',0,1.464,.294,.066,.010,.008,'face',(u,v)=>[null,null,null,[0,3.7*v,0],[.25*u,.035*(u/.066)**2,0],[0,-.03*(u/.066)**2,0],[-.44*u,3*v,0]]);
if(rex&&h>1.1){
 box(navy,0,1.855,.319,.71,.102,.05,0,.02);
 for(let s of [-1,1]){
 box(navy,.36*s,1.85,0,.042,.09,.595);
 ring(glow?gold:'#426285',s*.145,1.85,.418,.114,.01)
 box(gold,s*.307,1.853,.369,.055,.059,.036,0,0,'metal')
 box(white,s*.145+.037,1.854,.447,.011,.065,.006,-.57)
 disc('#111c32',s*.145,1.85,.364,.129,.084);
 disc('#7896aa',s*.145,1.85,.412,.108,.017,'metal');
 disc('#04527b',s*.145,1.85,.424,.093,.018);
 disc('#16cee8',s*.145,1.87,.435,.068,.01,'light');
 disc(white,s*.145-.025,1.902,.445,.02,.01);
 }}
if(god){box(trim,0,1.817,.343,.66,.046,.04,0,0,'metal');for(let i=-1;i<=1;i++)box(trim,i*.22,1.88,.358,.097,.097,.028,.785,0,'light')}
if(glow){
 ring(gold,0,1.70,-.473,.535,.012,'halo');ring('#85ecff',0,1.70,-.468,.483,.006,'halo')
 for(let i=0;i<24;i++){let a=i*Math.PI/12;
 box(i%3===0?white:gold,.508*Math.sin(a),1.7+.508*Math.cos(a),-.47,.012,i%3?.023:.059,.018,-a,0,'halo')
 if(i%3===0)box(gold,.539*Math.sin(a),1.7+.539*Math.cos(a),-.466,.052,.052,.032,.785-a,0,'halo')}
}
joint='Neck';box(skin,0,1.354,0,.255,.125,.255);
joint='Torso';
if(rival||pal){
 let scarf=rival?'#4c152a':'#e57719'
 box(scarf,0,1.338,.011,.676,.117,.515,0,.05)
 box(rival?'#dd3244':trim,0,1.313,.27,.584,.062,.036,.059,.015)
 box(scarf,-.185,1.216,.288,.15,.289,.044,-.23,.018)
 for(let i=0;i<2;i++)box(trim,-.21-i*.005,1.126-i*.029,.314,.151,.012,.006,-.23)
}
if(rex||rival){
 for(let s of [-1,1]){
 box(navy,s*.285,1.025,.19,.044,.414,.023)
 box(trim,s*.279,1.025,.207,.01,.413,.009)
 for(let i=0;i<3;i++)box(gold,s*.218,1.01+.021*i,.229,.062,.011,.016,0,0,'metal')
 }
 for(let i=0;i<11;i++){let t=i/10;disc(gold,-.268+t*.189,1.233-.14*Math.sin(t*2.26),.251,.012,.018,'metal')}
}
if(pal){
 for(let i=0;i<8;i++)box(gold,.065+.036*i,.79,.321,.019,.007,.008)
 box('#d49048',.191,.874,.325,.07,.06,.012)
}
if(long){
 for(let s of [-1,1])box(trim,.067*s,1.23,.24,.14,.09,.05,s*.27,.02)
 box(gold,0,1.23,.274,.06,.06,.024,.785,0,'metal')
}
box(coat,0,1.022,0,.656,.635,.38,0,.043);
box(navy,0,.746,0,.665,.084,.39);
box(trim,0,.807,.196,.65,.018,.012);
if(!['elder','formal','cap'].includes(style)){
 box(trim,0,1.305,.02,.59,.098,.418,0,.031)
 if(style==='pal'){
 box(navy,0,1.04,.212,.081,.91,.037,-.72)
 box(navy,.192,.88,.246,.315,.24,.14,0,.036)
 box(trim,.192,.923,.317,.275,.086,.018)
 box(gold,.192,.894,.332,.044,.068,.018)
 box(coat,0,1.317,-.208,.62,.18,.218,0,.071)
 }else if(long){
 for(let i=0;i<3;i++)disc(gold,0,1.206-i*.093,.203,.02,.018)
 box(trim,0,.802,0,.689,.074,.42)
 for(let i=-2;i<=2;i++)box(coat,.14*i,.677,.182,.145,.19,.098,i*.05,.02)
 }else{box(white,.184,1.124,.207,.167,.145,.018);box(trim,.184,1.2,.225,.182,.036,.02);for(let i=0;i<4;i++)disc(white,0,1.214-i*.108,.203,.015,.02)}
}else{
box(white,0,1.246,.196,.166,.18,.016);
box(trim,0,1.19,.211,.051,.195,.016);
for(let s of [-1,1]){
 box(navy,s*.108,1.192,.219,.081,.326,.029,-s*.465);
 box(trim,s*.071,1.192,.237,.012,.31,.012,-s*.465);
 box(white,s*.064,1.307,.238,.072,.13,.016,-s*.61);
 box(coat,s*.223,.911,.197,.148,.071,.019);
 box(trim,s*.223,.94,.211,.157,.012,.008)}
for(let i=0;i<3;i++)disc(gold,0,.855+i*.071,.21,.015,.013,'metal');
box(gold,.216,1.125,.21,.102,.102,.022,.785,0,'metal');box(trim,.216,1.125,.227,.063,.063,.012,.785,0,'light');
}
for(let s of [-1,1]){
 let k=s>0?'L_':'R_',x=s*.486;
 joint=k+'UpperArm';box(coat,x,1.178,0,.284,.315,.355,0,.035);
 box(trim,x,1.233,0,.29,.047,.358);
 if(glow){box(trim,x,1.326,0,.364,.083,.434,s*.2,.027,'metal');box(trim,x,1.283,.222,.176,.029,.018,0,0,'light')}
 if(rex||rival){
 box(navy,x,1.301,0,.302,.066,.377,0,.017)
 box(gold,x,1.316,0,.311,.015,.388,0,0,'metal')
 for(let i=0;i<2;i++)box(trim,x+s*.046,1.124+i*.046,.182,.134,.024,.015,s*.44)
}
 joint=k+'LowerArm';box(coat,x,.918,0,.269,.231,.339,0,.022);
 box(trim,x,.843,0,.279,.034,.349);box(white,x,.8,0,.268,.046,.33);
 if(rex||rival||pal){
 box(navy,x,.936,0,.284,.15,.357,0,.018)
 for(let d of [-1,1])box(glow?gold:trim,x,.936+.052*d,0,.289,.013,.364)
 box(trim,x,.936,.187,.061,.061,.012,.785,0,'light')
 }
 if(!glow)for(let j=0;j<5;j++)box(trim,x-.092+j*.046,.825,.179,.021,.006,.008);
 joint=k+'Hand';box(skin,x,.702,.008,.234,.18,.288,0,.036);
 box(skin,x-s*.093,.724,.116,.074,.102,.102,0,.026);
 x=s*.173;joint=k+'UpperLeg';box(sole,x,.57,0,.323,.318,.352,0,.022);
 box(coat,x+s*.16,.565,0,.018,.268,.16);
 joint=k+'LowerLeg';box(navy,x,.296,0,.312,.273,.34,0,.019);
 box(trim,x,.218,0,.321,.039,.348);
 box(sole,x,.35,.169,.204,.139,.036,0,.017)
 box(coat,x,.37,.195,.133,.012,.016)
 if(!glow)for(let j=0;j<6;j++)box(coat,x+s*.121,.446+j*.039,.18,.006,.022,.007)
 joint=k+'Foot';box(black,x,.105,.041,.33,.153,.464,0,.035);
 box(white,x,.032,.041,.337,.064,.469,0,.02);
 box(coat,x,.075,.236,.31,.063,.099,0,.018)
 for(let i=0;i<2;i++)box(trim,x,.13+i*.028,.264,.18,.012,.012)
}
if(glow){joint='Torso';
 box(gold,0,1.177,.263,.129,.129,.026,.785,0,'metal');box('#5affff',0,1.177,.291,.083,.083,.029,.785,0,'light')
 for(let s of [-1,1]){
 box(gold,s*.159,1.012,.225,.019,.365,.013,-s*.84)
 box('#89eaff',s*.158,.983,.23,.014,.343,.022,-s*.84,0,'light')
 }
 // Layered crystal feathers with faceted turquoise cores
 for(let s of [-1,1])for(let j=0;j<6;j++){
 let x=s*.32,y=1.09-j*.044,z=-.346+.021*j;
 let dx=s*(.63+.09*Math.sin(j*.9)-.043*j),dy=.668-.176*j;
 function shard(base,len,width,col,off){
 let g=new T.BufferGeometry(),A=[x+dx*base,y+dy*base,z+off,x+dx*.49,y+dy*.49+width,z+off,x+dx*len,y+dy*len+.05,z+off,x+dx*.53,y+dy*.53-width,z+off,x+dx*.53,y+dy*.53,z+.071+off];
 g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();geo(g,col,0,0,0,0,'wing')}
 shard(0,1,.113,gold,0);shard(.14,.945,.092,j%2?'#2060a4':'#56bce1',.018);shard(.28,.83,.035,'#c6ffff',.036)
 }
 box(coat,0,1.01,-.24,.71,.57,.094,0,.032);for(let i=-2;i<=2;i++)box(i%2?trim:coat,i*.139,.596,-.292,.129,.44-.06*Math.abs(i),.048,i*.041)}

joint='Head'
if(['fish','vest','cap','med'].includes(style)&&name!=='Dokter'){
 let c=style==='fish'?gold:style==='vest'?trim:coat
 box(c,0,1.99,0,.82,.203,.79,0,.067);box(c,0,1.896,.146,style==='fish'?1.08:.83,.058,style==='fish'?1.19:.777,0,.024)
 if(style==='cap')box(gold,0,1.987,.402,.082,.082,.015,.785)
}
if(style==='elder')for(let j=-3;j<=3;j++)strand(hair,.058*j,1.407,.225,.019*j,-.26+.025*Math.abs(j),.071,.07,.014)
if(name==='Penumpang')for(let j of [-1,1])disc(navy,.143*j,1.601,.322,.107,.031)
joint='Torso'
if(style==='med'){
 box(white,.186,1.094,.253,.176,.155,.01)
 for(let r of [0,1.571])box('#ce4e5c',.186,1.094,.266,.109,.031,.014,r)
 for(let x of [-.098,.098])box(navy,x,1.166,.293,.023,.312,.02,x*4.2)
 disc('#415265',0,1.017,.309,.055,.017,'metal')
}
if(style==='vest'||style==='fish')for(let j of [-1,1]){box(trim,j*.203,1.072,.237,.084,.478,.038);box(white,j*.203,1.072,.26,.026,.478,.021)}
if(style==='wrap'){box(coat,0,.697,0,1.19,1.385,.608,0,.238);for(let i of [-1,1])box(white,0,.91,.316,1.115,.115,.038,i*.331,.019)}
if(style==='kid')for(let i of [-1,1])box(trim,.087*i,1.13,.229,.043,.232,.021,i*.71)
root.updateMatrixWorld(true);let skeleton=new T.Skeleton(bones);
let count=0;
for(let [id,a] of groups){
 let g=new T.BufferGeometry(),attr=(k,x,n=3)=>g.setAttribute(k,new T.Float32BufferAttribute(x,n));
 attr('position',a.p);attr('normal',a.n);attr('skinWeight',a.j.map((_,i)=>+(i%4===0)),4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(a.j,4));
 let face=a.mode==='face';if(face){g.morphTargetsRelative=true;g.morphAttributes.position=a.d.map((v,i)=>{let x=new T.Float32BufferAttribute(v,3);x.name=faces[i];return x})}
 let m=new T.MeshStandardMaterial({color:a.c,metalness:a.mode==='metal'?.55:0,roughness:.63,side:a.mode==='hair'?T.DoubleSide:T.FrontSide});
 if(['metal','skin','fabric','hair','hairBase'].includes(a.mode))m.roughness=({metal:.29,skin:.54,fabric:.84,hair:.41,hairBase:.45})[a.mode]
 if(['wing','halo'].includes(a.mode)){m.side=T.DoubleSide;m.emissive.set(a.c).multiplyScalar(.71)}
 m.name='RX_'+id.slice(1);if(a.mode==='light')m.emissive.set(a.c).multiplyScalar(.38);
 let mesh=new T.SkinnedMesh(g,m);mesh.name=(face?'Face_':'Part_')+m.name;mesh.bind(skeleton);root.add(mesh);count+=a.p.length/9;
}
let bbox=new T.Box3().setFromObject(root,true);
bones[0].scale.setScalar(h/bbox.max.y);bones[0].position.multiplyScalar(h/bbox.max.y);root.name=name;root.updateMatrixWorld(true);
if(count>15000)throw Error(count);let res=await new GLTFExporter().parseAsync(root,{binary:true,trs:true});fs.writeFileSync(dir+name+'.glb',Buffer.from(res));log.push({name,h,count});console.log(name,count)
}
for(let r of JSON.parse(fs.readFileSync('roles.json')))await build(...r);fs.writeFileSync('models.json',JSON.stringify(log,null,2));