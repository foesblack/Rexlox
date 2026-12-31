import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
global.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}}
const {sin,cos,PI}=Math,blue=0x1e3554,teal=0x198f99,ice=0xa1e2ed,white=0xfff6df,gold=0xeaa54c,red=0xd64d3a,gray=0x73849a,ink=0x182336,wood=0x995937,sand=0xe5bc85,leaf=0x288864,pink=0xf699af,lit=0xffdd8c,cyan=0x61f2f2
const colors=[teal,red,blue,gold,leaf,white,pink],geos=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16),new T.IcosahedronGeometry(.5,1),new T.ConeGeometry(.5,1,8),new T.OctahedronGeometry(.5),new T.TorusGeometry(.5,.009,5,48)],cache=new Map()
let stage,parent,index=[]
function part(c,x,y,z,w,h,d,type=0,rz=0,ry=0,rx=0){
 if(!cache.has(c)){let m=new T.MeshStandardMaterial({color:c,roughness:c===gold?.37:.76,metalness:c===gold?.56:.03});if(c===lit||c===cyan)m.emissive.set(c).multiplyScalar(.8);m.name='RX'+c.toString(16);cache.set(c,m)}
 let o=new T.Mesh(geos[type],cache.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);parent.add(o);return o
}
const B=part,C=(...a)=>part(...a,1),O=(...a)=>part(...a,2),D=(...a)=>part(...a,4)
function group(n,x,y,z,fn,r=0,q=1){let prev=parent,o=new T.Group();o.name=n;o.position.set(x,y,z);o.rotation.y=r;o.scale.setScalar(q);prev.add(o);parent=o;fn();parent=prev;return o}
const marker=(n,x,y,z)=>group(n,x,y,z,()=>{})
async function emit(folder,name,fn){
 parent=stage=new T.Scene();fn();let tris=0,objs=0;stage.traverse(o=>{if(o.isMesh){objs++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}})
 if(tris>150000)throw Error(name+tris)
 let path=folder+'/'+name+'.glb';fs.writeFileSync(path,Buffer.from(await new GLTFExporter().parseAsync(stage,{binary:true,trs:true})));index.push({path,tris,objs});console.log(name,tris)
}
function pillar(x,z,h=6){
 C(white,x,h/2,z,.64,h,.64);for(let y of [.17,h-.17]){B(blue,x,y,z,1,.34,1);C(gold,x,y<1?.43:h-.43,z,.87,.19,.87)}
 for(let t of [-1,1])B(gold,x+t*.215,h/2,z+.237,.035,h-.9,.044)
}
function emblem(x,y,z,i){B(blue,x,y,z,1.15,2.48,.085);B(gold,x,y-1.176,z+.052,1.15,.055,.044);B(colors[i%7],x,y+.19,z+.072,.742,.742,.035,5);B(colors[i%7],x,y+.19,z+.125,.27,.45,.14,4,i*.39)}
function tree(c=leaf){
 C(wood,0,1.27,0,.29,2.54,.29)
 for(let j of [-1,1])B(wood,.374*j,2,0,.144,1.37,.144,0,-j*.58)
 for(let i=0;i<6;i++)O(i===5&&c===leaf?0x65b761:c,.72*cos(i*2.1),2.66+i*.19,.59*sin(i*2.1),1.95,1.85,1.94)
}
function pine(){C(wood,0,.86,0,.25,1.72,.25);for(let j=0;j<4;j++)B(j%2?leaf:0x23534b,0,1.53+j*.69,0,2.67-j*.4,2.53,2.67-j*.4,3)}
function plant(){C(white,0,.215,0,.54,.43,.54);C(wood,0,.427,0,.46,.033,.46);for(let i=0;i<9;i++)B(i%2?leaf:0x75bf79,.148*cos(3*i),.716,.141*sin(3*i),.221,.655+i*.043,.214,4,.55*cos(3*i),0,.41*sin(3*i))}
function tv(){B(ink,0,.36,0,1.31,.72,.12);B(blue,0,.36,.065,1.22,.63,.01);B(lit,.57,.035,.062,.03,.018,.01)}
function monitor(){C(gray,0,.75,0,.06,1.5,.06);B(gray,0,.083,0,.62,.073,.47);group('Display',0,1.172,0,tv,0,.72);for(let i=-9;i<=9;i++)B(cyan,i*.041,1.45+.101*sin(i*2)*Math.exp(-i*i/6),.064,.042,.018,.018,0,i===-1?.84:0);for(let j=0;j<3;j++)B([lit,teal,red][j],-.26+j*.214,1.323,.063,.149,.038,.013)}
function bed(med=false){
 for(let x of [-.487,.487])for(let z of [-.926,.926]){B(med?gray:wood,x,.29,z,.086,.53,.086);if(med)O(ink,x,.091,z,.131,.172,.153)}
 B(med?teal:wood,0,.512,0,1.23,.136,2.24);B(white,0,.68,0,1.19,.212,2.18);B(med?ice:blue,0,.802,.364,1.23,.083,1.44);B(white,0,.873,-.761,.973,.178,.411)
 for(let z of [-1.126,1.126]){B(med?gray:wood,0,.81,z,1.24,.57,.073);B(med?teal:sand,0,.813,z+.043,1.01,.245,.027)}
 if(med)for(let x of [-.62,.62]){for(let j=0;j<6;j++)C(gray,x,.787,-.6+j*.21,.034,.54,.034);B(white,x,1.054,-.075,.043,.063,1.22)}
}
function iv(){C(gray,0,1.11,0,.046,2.22,.046);B(gray,0,2.2,0,.513,.034,.034);B(ice,.156,1.94,0,.174,.382,.096);B(white,.156,1.94,.054,.13,.128,.016);C(white,.155,1.42,0,.014,.68,.014);C(gray,0,.06,0,.45,.093,.45)}
function desk(){for(let x of [-.69,.69])for(let z of [-.332,.332])B(wood,x,.36,z,.095,.72,.095);B(sand,0,.764,0,1.6,.094,.876);B(wood,0,.654,-.311,1.421,.137,.071)}
function chair(){for(let x of [-.24,.24])for(let z of [-.22,.22])B(wood,x,.247,z,.056,.49,.056);B(blue,0,.51,0,.591,.088,.558);B(wood,0,.844,-.227,.588,.642,.08)}
function sofa(){B(teal,0,.259,0,2.67,.518,1);B(teal,0,.82,-.41,2.67,.81,.24);for(let j=-1;j<=1;j++)B(ice,j*.747,.523,.09,.728,.138,.712);for(let s of [-1,1]){B(teal,1.24*s,.536,0,.247,.542,1);B(s>0?gold:white,.78*s,.855,-.12,.452,.44,.176,0,s*.18)}}
function clock(){B(gold,0,0,0,.826,.075,.826,1,0,0,PI/2);B(white,0,0,.042,.75,.023,.75,1,0,0,PI/2);for(let j=0;j<12;j++)B(ink,.308*cos(j*PI/6),.308*sin(j*PI/6),.064,.028,.042,.012);B(ink,.071,.07,.079,.027,.233,.012,0,-.752);B(ink,0,.114,.079,.021,.256,.016)}
function tank(){B(blue,0,.37,0,1.91,.74,.77);B(0x1a7385,0,1.166,-.362,1.86,.825,.061);for(let x of [-.915,.915])for(let z of [-.332,.332])B(gold,x,1.167,z,.042,.876,.039);B(ink,0,1.612,0,1.91,.108,.8);B(cyan,0,1.544,.294,1.76,.03,.026);B(sand,0,.782,0,1.792,.093,.66);for(let j=0;j<14;j++)D(j%2?leaf:teal,.75*sin(j*3),.943,-.198+.092*sin(j),.093,.28+.23*cos(j),.082);marker('BambangPivot',0,1.17,.04)}
function crystal(){for(let j=0;j<4;j++)C(j%2?gold:blue,0,.13+j*.227,0,1.37-j*.173,.231,1.37-j*.173);C(cyan,0,.94,0,.848,.055,.848);group('Core',0,1.648,0,()=>{D(cyan,0,0,0,.776,1.24,.776);for(let i=0;i<5;i++)D(ice,.532*sin(i*1.257),-.214,.532*cos(i*1.257),.162,.37,.162)})}
function lamp(){C(ink,0,1.77,0,.121,3.54,.121);C(gold,0,.34,0,.255,.68,.255);B(ink,0,3.52,0,1.349,.114,.32);B(lit,.488,3.443,0,.41,.061,.253)}
function stand(){group('Kios',0,0,0,desk);B(teal,0,.4,0,1.443,.779,.767);for(let x of [-.684,.684])C(white,x,1.532,0,.034,1.545,.034);for(let j=-3;j<=3;j++)B(j%2?white:red,j*.282,2.236,0,.282,.148,1.226,0,0,.136);for(let j=-2;j<=2;j++){B(sand,j*.23,.973,0,.142,.322,.128,3,PI);O(colors[j+2],j*.23,1.159,0,.183,.191,.183)}}
function book(){B(red,0,.048,0,.417,.088,.292);B(white,0,.048,.012,.406,.062,.292);B(gold,0,.097,0,.221,.011,.092)}
function shelf(){B(wood,0,1.127,-.226,2,2.254,.084);for(let j=0;j<5;j++){B(sand,0,.079+j*.524,0,2,.073,.54);if(j<4)for(let i=0;i<12;i++){let h=.269+.12*Math.abs(sin(i+j));B(colors[(i+j)%7],-.819+i*.145,.117+j*.524+h/2,.034,.13,h,.334)}}}
function door(){for(let x of [-.719,.719])B(blue,x,1.26,0,.111,2.52,.22);B(blue,0,2.492,0,1.54,.119,.22);group('Hinge',-.664,0,0,()=>{B(teal,.664,1.214,0,1.327,2.428,.081);B(ice,.664,1.799,.043,.86,.681,.013);B(gold,1.086,1.1,.096,.226,.051,.083)})}
function basin(){B(white,0,.455,0,1.182,.916,.723);B(gray,0,.922,0,.892,.034,.553);C(ink,0,1.042,-.244,.057,.242,.057);B(ink,0,1.153,-.082,.064,.056,.33)}
const props={HospitalBed:()=>bed(true),IV:iv,Monitor:monitor,Desk:desk,Chair:chair,Sofa:sofa,Clock:clock,Aquarium:tank,Crystal:crystal,StreetLamp:lamp,IceCream:stand,Book:book,Shelf:shelf,Door:door,Sink:basin,TV:tv,Bed:bed,PottedPlant:plant,Pillar:()=>pillar(0,0)}
for(let [n,f] of Object.entries(props))await emit('05_Props',n,f)
for(let [n,f] of Object.entries({Oak:tree,Sakura:()=>tree(pink),Pine:pine,Rock:()=>O(gray,0,.37,0,1.84,1.26,1.44),Bush:()=>{for(let j=-2;j<3;j++)O(leaf,j*.353,.35,0,.86,.824,.86)},Cliff:()=>{for(let i=0;i<6;i++)B([gray,leaf,blue][i%3],i*1.57,1,0,3,3+4*Math.abs(sin(i)),3,3)}}))await emit('07_Nature',n,f)
function car(c=red,bus=false,amb=false){
 let l=bus?8:amb?5.2:4.16,h=bus?1.4:amb?1.19:.73
 B(ink,0,.396,0,1.879,.234,l);B(c,0,.752,0,1.965,.623,l);B(c,0,1.05+h/2,-.293,1.85,h,l-.98)
 for(let s of [-1,1]){
 for(let z of [-l*.319,l*.319])group('Wheel'+s+'_'+z,s*.959,.384,z,()=>{B(ink,0,0,0,.755,.205,.755,1,PI/2);B(gray,.08*s,0,0,.438,.138,.438,1,PI/2)})
 for(let j=0;j<(bus?6:2);j++)B(blue,.935*s,1.033+h*.45,-l/2+.955+j*(bus?1.116:1.27),.025,h*.77,bus?.99:1.14)
 B(lit,.681*s,.763,l/2,.419,.186,.06);B(red,.681*s,.796,-l/2,.276,.143,.07)
 B(blue,0,1.05+h*.445,-.293+s*(l-.963)/2,1.712,h*.78,.036)
 if(amb){B(red,s*.978,.906,0,.031,.156,l);for(let j=0;j<2;j++)B(red,s*.958,1.554,-1,.027,j?.7:.24,j?.24:.7)}
 }
 B(ink,0,.702,l/2,.711,.199,.084)
 if(amb)B(red,0,2.318,1,1.2,.166,.348)
}
function plane(){
 B(white,0,2.815,0,3.528,22,3.528,1,0,0,PI/2)
 for(let s of [-1,1]){
 O(white,0,2.815,s*10.92,3.54,3.51,6.07)
 B(teal,s*1.746,2.741,0,.064,.235,21.97)
 for(let j=0;j<22;j++)O(blue,s*1.711,3.216,j*.884-9.476,.181,.366,.252)
 B(white,s*6.465,2.228,-.898,12.48,.294,3.15,0,s*.29)
 B(red,s*12.359,2.683,-2.653,.198,1.18,2.31,0,s*.29)
 B(white,s*2.703,3.1,-10.126,6.33,.185,1.922,0,s*.323)
 group(s>0?'Engine_L':'Engine_R',s*4.798,1.465,1.109,()=>{for(let [c,z,d,r] of [[teal,0,3.28,1.879],[gray,1.607,.14,1.922],[ink,1.692,.059,1.631],[gray,1.762,.205,.48]])B(c,0,0,z,r,d,r,1,0,0,PI/2)})
 B(blue,s*.548,3.286,13.535,1.063,.534,.277,0,s*.493)
 }
 B(teal,0,5.124,-10.661,.314,4.42,2.839,0,0,-.371);B(gold,0,5.727,-10.956,.359,.713,1.555,0,0,-.371)
}
function boat(){B(wood,0,.461,0,2,.65,4.4);B(teal,0,.797,0,2.11,.144,4.57);B(white,0,1.231,-.474,1.47,.841,1.74);B(blue,0,1.424,-.454,1.495,.382,1.762);B(red,0,1.956,-.524,1.745,.161,2.126);C(gray,0,2.539,-.524,.078,1.236,.078)}
for(let [n,f] of Object.entries({Airliner:plane,Bus:()=>car(gold,true),Sedan:car,Ambulance:()=>car(white,false,true),Boat:boat}))await emit('06_Vehicles',n,f)
function room(kind){
 B(0xd6c4a9,0,-.111,0,12,.22,10)
 for(let i=-5;i<=5;i++)B(0xc9b799,i,.002,0,.009,.005,10)
 for(let z=-4;z<=4;z++)B(0xc9b799,0,.002,z,12,.005,.009)
 for(let s of Sides)group('Side'+s,6*s,0,0,()=>{B(white,0,2.1,0,.18,4.2,10);B(kind,0,.702,0,.198,1.408,10);B(gold,0,1.423,0,.212,.056,10)})
 B(white,0,2.1,-5,12,4.2,.178);B(kind,0,.637,-4.89,12,1.274,.12);B(wood,0,.136,-4.75,12,.244,.145)
 for(let x of [-4,4]){B(blue,x,2.407,-4.846,3.125,2.45,.18);B(ice,x,2.407,-4.725,2.961,2.276,.099);for(let i of [-.51,.51])B(white,x+i,2.407,-4.65,.063,2.238,.085);B(white,x,2.608,-4.659,2.924,.061,.07);B(white,x,1.223,-4.599,3.32,.164,.34)}
 for(let j of [-3,0,3])B(lit,j,4.13,-1,1.381,.087,3.715)
 marker('Focus',0,1.33,-1)
}
const Sides=[-1,1]
function hospital(){
 room(0x659fa6)
 group('Bed',0,0,-2.19,()=>bed(true));group('Monitor',-1.376,0,-2.56,monitor);group('IV',1.087,0,-2.722,iv)
 B(teal,0,2.34,-4.78,4.224,1.877,.19);for(let r of [0,PI/2])B(white,0,2.614,-4.636,.931,.215,.07,0,r)
 for(let i=-3;i<=3;i++){B(white,i*.43,1.745,-4.611,.39,.335,.151);C(colors[i+3],i*.43,1.957,-4.59,.12,.08,.128)}
 for(let s of Sides){
 group('Screen'+s,s*2.742,0,-2.973,()=>{for(let j=0;j<12;j++)B(j%2?0x55acac:0x7ccdc1,.081*(j%2),1.831,j*.145,.164,2.825,.177);B(gray,0,3.257,1.74,.062,.071,3.785)})
 group('Chair',4.51*s,0,-2.879,chair,-s*.711)
 group('Plant',s*5.375,0,-4.162,plant)
 }
 group('Isink',-5.292,0,.641,basin,PI/2)
 for(let j=0;j<7;j++)marker('Kneel_'+j,2.154*cos(j*PI/6),0,-1.945+2.241*sin(j*PI/6))
 marker('Baby',0,.927,-2.737)
}
function tower(x,z,i){
 let h=9+(i*13%7)*3.15,c=[0x5d7997,0xb57965,0xb8c6d1,0x547582][i%4]
 group('Tower_'+i,x,0,z,()=>{B(c,0,h/2,0,7,h,7);B(white,0,h,0,7.443,.409,7.443);B(gray,.883,h+.67,0,3.141,1.23,2.147)
 for(let j=0;j<4;j++)group('Facade',0,0,0,()=>{for(let y=2;y<h-.83;y+=2.88){B(white,0,y-.914,3.54,7.124,.129,.298);for(let u=-2;u<=2;u++)B((Math.floor(y)+u+i)%8?blue:lit,u*1.267,y,3.515,.96,1.451,.06)}},j*PI/2)})
}
function city(flood){
 B(0x475564,0,-.127,0,90,.245,86)
 let j=0
 for(let s of Sides)for(let z=-4;z<=3;z++)for(let d=0;d<2;d++)tower(s*(11.44+d*9),z*9.43,++j)
 for(let s of Sides){
 B(gray,s*6.462,.091,0,3.17,.18,78)
 for(let z=-32;z<=28;z+=8){group('Tree',s*6.295,.176,z,tree,0,.873);group('Streetlight',s*5.415,.18,z+3,lamp)}
 }
 for(let z=-36;z<38;z+=4)B(white,0,.013,z,.154,.018,2.062)
 for(let i=-4;i<=4;i++)B(white,i*1.016,.021,-6,.576,.018,3.143)
 group('CarA',2.3,0,-15,()=>car(teal));group('CarB',-2.3,0,3,()=>car(red),PI)
 if(flood){
 group('Water',0,5,0,()=>{B(0x277d9c,0,-.132,0,89,.262,80);for(let i=0;i<126;i++)B(i%4?0x459db3:ice,13*sin(i*4.09),.006,31*cos(i*1.769),.47+Math.abs(sin(i))*1.25,.012,.046,0,0,.144)})
 group('Refuge',0,5.095,-5,()=>{B(wood,0,-.11,0,5,.221,3);for(let j=-3;j<=3;j++)B(red,j*.72,0,0,.676,.058,3.12)})
 group('Boat',2.106,4.468,-14,boat)
 }else group('Kiosk',5.914,.188,-2.6,stand,-PI/2)
}
function plaza(arena){
 B(0xbabab5,0,-.161,0,44,.32,42)
 for(let j=-10;j<=10;j++){B(gray,j*2,0,0,.022,.016,42);B(gray,0,0,j*2,44,.016,.022)}
 for(let x=-4;x<=4;x++){pillar(x*3.336,-11,8);B(white,x*3.336,3.624,-11.457,3.423,7.218,.577);if(Math.abs(x)<=3)emblem(x*3.336,5.24,-10.316,x+3)}
 for(let j=0;j<3;j++)B(j%2?gold:blue,0,7.649+j*.324,-11,29.971,.331,2.259)
 for(let s of Sides){
 for(let z of [-10,7]){C(white,s*15,5.412,z,4,10.824,4);B(blue,s*15,13,z,5.133,5,5.133,3);C(gold,s*15,10.85,z,4.315,.287,4.315)}
 for(let z of [-8,3,10])group('Cherry',s*10.85,0,z,()=>tree(pink),0,1.5)
 if(arena)for(let j=0;j<5;j++)B(j%2?blue:wood,(8.16+j*.85)*s,.246+j*.235,0,.879,.492+j*.47,15.01)
 }
 for(let w of [2,11.3,12,14])B(w===12?gold:blue,0,.03,0,w,w,.93,5,0,0,PI/2)
 for(let i=0;i<7;i++){let a=i*2*PI/7;B(gold,5.196*sin(a),.052,5.196*cos(a),.533,.055,.533,0,0,a+PI/4)}
 if(arena){marker('Raka',-3,0,0);marker('Rexlox',3,0,0)}
 else{group('Entrance',0,0,-10.516,door,0,1.66);group('TestCrystal',0,0,0,crystal)}
}
function realm(dark){
 const color=dark?0x381f54:blue,a=dark?0xfc3f79:cyan;
 C(color,0,-.266,0,17,.532,17);for(let d of [3,9,13,16])B(a,0,.04,0,d,d,1.623,5,0,0,PI/2)
 for(let i=-3;i<=3;i++){let x=7*sin(i*.493),z=-7*cos(i*.493)
 group('Seat'+i,x,0,z,()=>{C(color,0,.33,0,2,.66,2);B(gold,0,2.71,-.529,1.646,4.33,.252);B(color,0,2.71,-.373,1.56,4.27,.126);emblem(0,3.404,-.217,i+3);D(a,0,5.347,-.435,.47,1.047,.47)},-i*.493)}
 for(let i=0;i<54;i++)D(i%5?gray:a,15*sin(i*1.933),6+5*sin(1.413*i),-13+6*cos(i*.713),.84,1.98,.94)
 B(a,0,7,-13,11,11,4,5)
}
const sets={
 Hospital:hospital,HospitalCorridor:()=>{room(teal);group('Door',0,0,-4.724,door);for(let i=0;i<4;i++)group('Seat',-5.14,0,i-1,chair,PI/2);group('IV',1.34,0,-3.6,iv)},
 LivingRoom:()=>{room(wood);group('Sofa',0,0,-2.68,sofa);group('Table',0,0,-1,desk,0,.69);group('Bambang',3.75,0,-2.61,tank,-.38);group('Bookcase',-4.617,0,-3.531,shelf);group('Clock',0,2.797,-4.69,clock);group('Plant',2,0,-3,plant)},
 Bedroom:()=>{room(blue);group('Bed',-2.63,0,-2.58,bed);group('Desk',1.422,0,-1.726,desk);group('Seat',1.391,0,-2.45,chair);group('Book',1.43,.816,-1.726,book);group('Shelf',4.46,0,-3,shelf)},
 Classroom:()=>{room(teal);B(blue,0,2.243,-4.67,4.11,1.837,.14);for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){group('Desk',i*2,0,j*2-1.434,desk);group('Chair',i*2,0,j*2-.69,chair,PI)}},
 Academy:()=>plaza(false),Arena:()=>plaza(true),City:()=>city(false),FloodCity:()=>city(true),DivineRealm:()=>realm(false),Eclipse:()=>realm(true),
 Airport:()=>{B(gray,0,-.12,0,190,.233,180);B(ink,0,0,0,33,.036,180);for(let j=-8;j<=8;j++)B(white,0,.031,j*10,.54,.023,6);for(let j=-5;j<=5;j++){B(blue,29,4,j*7,15,8,6.86);B(ice,21.437,4,j*7,.174,6.58,6.56);B(white,29,8.144,j*7,19,.47,7)}group('Jet',0,.012,-9,plane)},
 Cabin:()=>{B(blue,0,-.054,0,4.5,.11,16);for(let s of Sides){B(white,s*2.22,1.34,0,.176,2.68,16);for(let j=-5;j<=5;j++){O(ice,s*2.129,1.548,j*1.379,.08,.82,.548);for(let x of [.83,1.54])group('Seat',s*x,0,j*1.336,chair)}}},
 Gate:()=>{B(gray,0,-.1,0,32,.2,28);for(let j of [-6,-3,3,6])pillar(j,0,6);B(blue,0,6,0,16,.721,2);for(let j=-3;j<=3;j++)emblem(j*1.623,5.428,1.11,j+3);for(let s of Sides)for(let j=-2;j<=2;j++)group('Sakura',s*9,0,j*5,()=>tree(pink),0,1.67)},
 CrystalHall:()=>{room(blue);group('Level',0,0,-2,crystal);for(let j=-3;j<=3;j++)emblem(j*1.451,2.66,-4.469,j+3);for(let x of [-4,4])for(let j=-1;j<3;j++)B(wood,x,.374,j*1.6,3,.196,.536)},
 Harbor:()=>{B(teal,0,-.11,0,105,.21,91);for(let j=-8;j<=8;j++)B(wood,0,.441,j*.61,3,.171,.578);for(let x of Sides)for(let z=-4;z<=4;z+=2)C(wood,x*1.33,0,z,.225,2,.225);group('Boat',3,-.343,-1,boat)},
 Ruins:()=>{B(gray,0,-.12,0,61,.24,62);for(let i=0;i<18;i++)B(blue,13*sin(i*2),2,13*cos(i*2),3,6+5*sin(i),3,0,.44*sin(i));for(let j=0;j<176;j++)D(j%3?ink:gray,11*sin(j*1.49),.064,10*cos(j*1.164),.798,.925,.754)}
}
for(let [n,f] of Object.entries(sets))await emit('04_Sets',n,f)
fs.writeFileSync('geometry.json',JSON.stringify(index,null,2))
