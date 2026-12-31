import * as T from 'three';
import {RoundedBoxGeometry as Box} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
global.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}};
const faces=['blink','brow_up','brow_angry','mouth_open','mouth_smile','mouth_frown','mouth_O'];
const dir='public/assets/LF002/';
let log=[];
async function build(name,h,coat,trim,hair,style){
const k=style,cat=k===7||k===8,fish=k===9,beast=k===7,animal=k>=7,rock=k===5,glow=true,rex=false,rival=[0,1,5].includes(k),pal=false,sis=false,long=[2,3,4,6].includes(k),shine=trim;
const navy='#11182f',black='#100e21',white='#fffae6',gold='#ffc660',skin=['#db9462','#a55738','#efb489','#bc794e','#d88a60','#9b6143','#594572','#412c62','#302741','#5686aa'][k],sole='#202943',eyes=trim,S=[-1,1],{sin,cos,PI}=Math
let bones=[],pivot={},idx={},root=new T.Scene(),sz=h/2,groups=new Map();
function bone(n,p,x,y,z=0){let b=new T.Bone();b.name=n;let a=pivot[n]=new T.Vector3(x,y,z).multiplyScalar(sz);b.position.copy(a);if(p)b.position.sub(pivot[p]);(p?bones[idx[p]]:root).add(b);idx[n]=bones.length;bones.push(b)}
if(!animal){
bone('Hips',null,0,.72);bone('Torso','Hips',0,.79);bone('Neck','Torso',0,1.345);bone('Head','Neck',0,1.39);
for(let s of [-1,1]){let k=s>0?'L_':'R_';bone(k+'UpperArm','Torso',s*.481,1.295);bone(k+'LowerArm',k+'UpperArm',s*.481,1.01);bone(k+'Hand',k+'LowerArm',s*.481,.79);bone(k+'UpperLeg','Hips',s*.173,.71);bone(k+'LowerLeg',k+'UpperLeg',s*.173,.414);bone(k+'Foot',k+'LowerLeg',s*.173,.155)}
}else{
 bone('Hips',null,0,.48,-.23);bone('Torso','Hips',0,.51,.06);bone('Neck','Torso',0,.6,.26);bone('Head','Neck',0,cat?.952:.45,.45)
 for(let i=0;i<5;i++)bone('Tail'+i,i?'Tail'+(i-1):'Hips',0,cat?.61+.19*i:.43,-.415-(cat?.105:.185)*i)
 for(let s of S){let p=s>0?'L_':'R_'
 if(cat){for(let j=0;j<2;j++){let a=p+(j?'UpperLeg':'UpperArm'),b=p+(j?'LowerLeg':'LowerArm'),z=j?-.27:.25;
 bone(a,'Torso',s*.225,.635,z);bone(b,a,s*.225,.383,z);bone(p+(j?'Foot':'Hand'),b,s*.225,.15,z)}bone(p+'Ear','Head',s*.275,1.195,.42)}
 else bone(p+'Fin','Torso',s*.32,.39,.2)
 }}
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
 let i=g.index?g.index.getX(t):t,X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);a.p.push(X*sz,Y*sz,Z*sz);a.n.push(n.getX(i),n.getY(i),n.getZ(i));a.j.push(idx[joint],0,0,0);
 if(fx){let d=fx(X-x,Y-y,Z-z);a.d.forEach((v,k)=>v.push(...(d[k]||[0,0,0]).map(u=>u*sz)))}
 } }
function box(c,x,y,z,w,b,d,r=0,v=0,m='',f){geo(v?new Box(w,b,d,1,v):new T.BoxGeometry(w,b,d),c,x,y,z,r,m,f)}
function oval(c,x,y,z,w,b,d,m='',f){geo(new T.SphereGeometry(1,10,6).scale(w,b,d),c,x,y,z,0,m,f)}
function disc(c,x,y,z,r,d,m=''){geo(new T.CylinderGeometry(r,r,d,16).rotateX(Math.PI/2),c,x,y,z,0,m)}
function strand(c,x,y,z,u,v,w,width,curve,depth=.55){
 let a=[],ix=[];for(let j=0;j<=6;j++){
 let t=j/6,D=width*[.65,.94,1,.89,.68,.39,.009][j],xx=x+u*t+curve*Math.sin(t*Math.PI)+.017*Math.sin(t*5.1+12*x)*t,yy=y+v*t+.018*t*Math.sin(x*19+z*8),zz=z+w*t+.067*Math.sin(Math.PI*t);
 for(let i=0;i<6;i++){let q=i*Math.PI/3;a.push(xx+D*Math.cos(q),yy,zz+D*depth*Math.sin(q));if(j){let l=(j-1)*6+i,k=(j-1)*6+(i+1)%6;ix.push(l,l+6,k,k,l+6,k+6)}}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();geo(g,c,0,0,0,0,'hair')
}
function ring(c,x,y,z,r,t,mode='metal'){geo(new T.TorusGeometry(r,t,5,24),c,x,y,z,0,mode)}
function blade(c,x,y,z,u,v,w,m='metal',d=.054){geo(new T.OctahedronGeometry(1).scale(w,Math.hypot(u,v)/2,d),c,x+u/2,y+v/2,z,Math.atan2(-u,v),m)}
function line(c,a,w,m='metal',n=10){geo(new T.TubeGeometry(new T.CatmullRomCurve3(a.map(p=>new T.Vector3(...p))),n,w,6,false),c,0,0,0,0,m)}
function gem(x,y,z,w){box(gold,x,y,z,w*1.62,w*1.62,.026,.785,0,'metal');geo(new T.OctahedronGeometry(1).scale(w*.84,w,.037),trim,x,y,z+.026,0,'light')}
function orbit(r,y,n,c){ring(c,0,y,-.52,r,.013,'halo');for(let i=0;i<n;i++){let a=i*2*PI/n;box(gold,r*sin(a),y+r*cos(a),-.5,.026,i%3?.041:.104,.024,-a,0,'halo')}}
if(!animal){
box(skin,0,1.63,0,.68,.56,.585,0,.092);
box(hair,0,1.835,-.04,.736,.256,.64,0,.085);
box(hair,0,1.645,-.238,.707,.39,.196,0,.06);
if(long)box(hair,0,1.48,-.29,.745,.69,.21,0,.085);
for(let s of [-1,1]){
 oval(skin,s*.346,1.586,0,.048,.065,.041);
 box(hair,s*.32,1.705,.1,.077,.2,.254,s*.12,.028);
 if(long)box(hair,s*.32,1.55,.21,.09,.42,.13,s*.07,.028);
 if(rival||k===3)for(let j=0;j<3;j++)strand(hair,s*.25,1.79,.12-j*.17,s*(.14+.036*j),.16+.04*j,-.17,.133,-s*.045,1.1)
 if(long)strand(hair,s*.30,1.866,.25,s*.06,-.53,-.053,.092,-s*.046)
}
if(rival||k===3)for(let i=-3;i<=3;i++){
 let sign=rival?1:i<0?-1:1;
 strand(hair,i*.088,1.855,.065,sign*(rival?.23:.09+.04*Math.abs(i)),(rival?.23+.017*i:.354-.066*Math.abs(i))+.035*Math.cos(5*i),-.165,.127,-sign*.07,1.5)
 strand(i==1?shine:hair,i*.09,1.853,.203,sign*(rival?.22:.10),.24-.031*Math.abs(i)+.042*Math.sin(4*i),-.043,.098,-sign*.055,1.1)
}
if(long)for(let i=-2;i<=2;i++){
 let dx=long?(i>0?.13:-.14):-.185;
 strand(i===-1?shine:hair,.108*i,1.954,.223,dx,-.183-.03*Math.cos(5*i),.081,.126,-dx*.33,.59)
}
for(let side of [-1,1]){
 if(long)for(let t=0;t<3;t++)strand(t===1?shine:hair,.288*side,1.878,.15-.15*t,.115*side,-.63-.024*t,.04,.083,.052*side,.93);
 if(rival||k===3)strand(shine,side*.329,1.8,.17,.079*side,.153,-.195,.054,-side*.036)
}
function blink(y){return (x,b,z)=>[[0,-.96*(y+b-1.582),0]]}
for(let s of [-1,1]){
 let x=s*.139;
 oval(white,x,1.594,.29,.079,.09,.012,'face',blink(1.594));
 oval(glow?trim:rex?'#1166a4':sis?'#813873':rival?'#aa3417':eyes,x,1.595,.301,.056,.078,.01,'face',blink(1.595));
 oval(glow?white:rex?'#3cdcff':rival?'#ff8948':'#eda86a',x,1.555,.313,.034,.022,.003,'face',blink(1.555))
 box(black,x,1.652,.314,.149,.015,.011,s*(rival?.32:.08),0,'face',blink(1.652))
 oval('#ffffff',x+.026,1.566,.321,.009,.009,.003,'face',blink(1.566))
 oval(black,x,1.609,.31,.037,.054,.006,'face',blink(1.609));
 oval('#ffffff',x-.016,1.639,.318,.018,.019,.004,'face',blink(1.639));
 box(k===6?white:black,x,1.681,.304,.14,.024,.016,s*(rival?.29:pal?-.105:.11),0,'face',(u)=>[null,[0,.041,0],[0,.39*s*u-.011,0]]);
 box(trim,s*.225,1.51,.294,.052,.012,.008,s*.1);
}
oval('#481d34',0,1.464,.294,.066,.010,.008,'face',(u,v)=>[null,null,null,[0,3.7*v,0],[.25*u,.035*(u/.066)**2,0],[0,-.03*(u/.066)**2,0],[-.44*u,3*v,0]]);
if(rival)for(let j=-3;j<=3;j++)strand(hair,j*.091,1.963,.212,.06,-.183-.05*sin(j),.107,.091,-.042)
if(k===6){box(hair,0,1.911,-.029,.849,.393,.806,0,.124);for(let s of S){box(hair,s*.36,1.61,.18,.145,.62,.335,s*.12,.062);line(gold,[[0,1.79,.406],[s*.24,1.844,.373],[s*.319,1.43,.364]],.015)}}
else for(let s of S)box(gold,s*.157,1.803,.38,.333,.03,.03,s*.16,0,'metal')
gem(0,1.806,.408,.068)
for(let s of S){
 disc(gold,s*.35,1.549,.204,.033,.033);blade(trim,s*.35,1.521,.207,0,-.12,.028,'light')
 if(k===0)for(let j=0;j<3;j++){blade(gold,s*.27,1.768,.162-j*.07,s*(.181+j*.05),.464-.093*j,.06);blade(trim,s*.284,1.789,.213-j*.07,s*(.18+j*.05),.412-.093*j,.034,'light')}
 if(k===1){strand('#501b21',s*.303,1.798,.09,s*.211,.536,-.097,.126,s*.12,1);strand(trim,s*.316,1.847,.173,s*.208,.455,-.097,.059,s*.116);for(let i=0;i<3;i++)blade(trim,s*(.123+i*.047),1.493,.299,.022*s,.069,.011,'light',.009)}
 if(k===2||k===3)for(let j=0;j<4;j++)blade(j%2?white:trim,s*.33,1.632,.095,s*(.273-.032*j),.351-j*.096,.052)
 if(k===4){
 line('#724324',[[s*.265,1.797,0],[s*.479,2.043,0],[s*.442,2.303,-.047]],.04)
 line(gold,[[s*.463,2.033,0],[s*.58,2.087,0],[s*.658,2.201,0]],.025)
 for(let i=0;i<5;i++){blade(i%2?trim:'#359351',s*(.213+.067*i),1.945+.026*i,.158,s*.132,.201-.035*i,.066);oval('#ff8196',s*.282+.064*sin(i*1.257),1.865+.064*cos(i*1.257),.367,.051,.051,.028)}
 disc(gold,s*.282,1.865,.395,.032,.026)}
 if(rock){box('#724635',s*.354,1.601,.07,.137,.357,.328,0,.018);for(let i=0;i<3;i++)blade(hair,s*(.047+.055*i),1.429,.283,0,-.24+.047*i,.064)}
}
if(k===2)for(let j=-3;j<=3;j++){let x=j*.084;blade(gold,x,1.821,.355,x*.51,.398-.069*Math.abs(j),.061);blade(trim,x,1.843,.398,x*.452,.331-.061*Math.abs(j),.036,'light')}
if(rock)for(let i=-2;i<=2;i++)box(gold,i*.131,1.934,.255,.113,.241-.055*Math.abs(i),.19,i*.082,.012)
joint='Neck';box(skin,0,1.354,0,.255,.125,.255);
joint='Torso';
box(coat,0,1.022,0,.656,.635,.38,0,.043);
box(navy,0,.746,0,.665,.084,.39);
box(trim,0,.807,.196,.65,.018,.012);
for(let s of S){
 box(gold,s*.12,1.214,.219,.041,.374,.038,-s*.69)
 box(trim,s*.202,1.194,.222,.046,.414,.036,-s*.55)
 for(let j=0;j<3;j++){box(rock?'#754637':coat,s*.175,1.024-j*.069,.24,.317,.082,.039,s*.312,.011);box(gold,s*.175,1.001-j*.069,.263,.308,.012,.012,s*.312)}
 box(coat,s*.229,.641,.175,.201,long?.497:.346,.061,s*.141)
 box(gold,s*.305,.663,.213,.015,long?.49:.331,.011,s*.141)
}
disc(gold,0,1.109,.273,.12,.027);disc(navy,0,1.109,.291,.096,.014)
if(k===0)for(let [x,y,u,v] of [[-.038,0,.079,.075],[-.039,0,.077,.011],[.036,.01,-.069,-.09]])blade(trim,x,1.109+y,.321,u,v,.022,'light')
if(k===1)for(let i=-1;i<=1;i++)blade(i?trim:white,.011*i,1.046,.306,i*.055,.128-.046*Math.abs(i),.026,'light')
if(k===2)for(let i=-1;i<=1;i++)line(trim,[[-.064,1.111+.041*i,.314],[-.028,1.125+.041*i,.314],[.035,1.095+.041*i,.314],[.064,1.108+.041*i,.314]],.01,'light',6)
if(k===3||rock)gem(0,1.109,.313,.067)
if(k===4)blade(trim,-.046,1.041,.318,.092,.14,.044,'light')
if(k===6){disc(trim,0,1.109,.314,.068,.018,'light');disc(navy,.024,1.127,.332,.059,.018)}
for(let i=-3;i<=3;i++){
 box(gold,i*.091,.777,.249,.062,.064,.029)
 if(long||rock){box(i%2?navy:coat,i*.125,.656,-.269,.152,1.045-.028*i*i,.079,i*.055);box(trim,i*.148,.183+.014*i*i,-.221,.138,.043,.024,i*.055)}
}
gem(0,.777,.274,.055)
if(long)for(let j=-2;j<=2;j++){let L=(k===6?.61:k===2?.459:.321)-Math.abs(j)*.05;box(j%2?coat:navy,.066*j,.74-L/2,.241,.066,L,.027,.032*j);box(gold,.073*j,.74-L,.244,.069,.017,.022)}
if(k===0)orbit(.664,1.658,24,trim)
if(k===1)for(let i=-7;i<=7;i++){let t=i*.22;for(let a=0;a<2;a++)strand(a?trim:'#df3011',.466*sin(t),1.155+.363*cos(t),-.37+a*.071,.432*sin(t)+.088*sin(i),.74*cos(t)+.226+.079*sin(i*2)-a*.11,0,a?.064:.118,.119*cos(i),1)}
if(k===2)orbit(.69,1.65,12,gold)
if(k===6){orbit(.666,1.657,32,gold);orbit(.731,1.657,16,trim);for(let i=0;i<14;i++){let a=i*PI/7;blade(trim,.74*sin(a),1.657+.74*cos(a),-.47,.118*sin(a),.118*cos(a),.031,'halo')}}
for(let s of S){
 if(k===0)for(let i=0;i<3;i++){let x=s*(.487+.13*i),y=1.09+i*.104;for(let [u,v,A,B] of [[0,0,.32,.42],[.32,.42,-.22,-.064],[.1,.356,.27,.461]])blade(i===1?white:trim,x+s*u,y+v,-.339,s*A,B,.047,'halo')}
 if(k===2)for(let i=0;i<3;i++)line(i===1?white:trim,[[s*.24,.6,-.348],[s*(.614+i*.083),.844,-.38],[s*(.728+.051*i),1.634,-.391],[s*.979,1.926+i*.076,-.39],[s*.994,1.759,-.343]],.032,'halo',20)
 if(k===3)for(let j=0;j<7;j++){blade(j%2?white:trim,s*.248,1.088-j*.046,-.323,s*(.949-j*.065),1.11-j*.188,.105);blade(gold,s*.316,1.108-j*.046,-.278,s*(.805-j*.058),.899-j*.156,.018)}
 if(k===4)for(let i=0;i<5;i++){let x=s*(.62+.063*i),y=.927+.226*i;line('#875032',[[0,.8,-.385],[s*.435,1.173,-.46],[x,y,-.37]],.024);for(let j=0;j<3;j++)blade(j%2?'#2f9a57':trim,x,y,-.374,s*(.251-.061*j),.118*j-.06,.066)}
 if(rock)for(let i=0;i<3;i++){let x=s*(.469+.172*i);box('#654435',x,1.416,-.32,.172,1.186-.161*i,.33,-s*.154,.022);box(gold,x,1.43,-.147,.038,.926-.159*i,.044,-s*.154);gem(x,1.653-.037*i,-.111,.06)}
}
for(let s of [-1,1]){
 let k=s>0?'L_':'R_',x=s*.486;
 joint=k+'UpperArm';box(coat,x,1.178,0,.284,.315,.355,0,.035);
 box(trim,x,1.233,0,.29,.047,.358);
 if(glow){box(gold,x,1.326,0,.364,.083,.434,s*.2,.027,'metal');box(trim,x,1.283,.222,.176,.029,.018,0,0,'light')}
 if(true){
 box(navy,x,1.301,0,.302,.066,.377,0,.017)
 box(gold,x,1.316,0,.311,.015,.388,0,0,'metal')
 for(let i=0;i<2;i++)box(trim,x+s*.046,1.124+i*.046,.182,.134,.024,.015,s*.44)
}
 joint=k+'LowerArm';box(coat,x,.918,0,.269,.231,.339,0,.022);
 box(trim,x,.843,0,.279,.034,.349);box(white,x,.8,0,.268,.046,.33);
 if(true){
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
}else{
 const y=cat?.962:.444,z=cat?.828:.921
 joint='Torso'
 if(cat){box(coat,0,.563,-.03,.676,.56,.963,0,.147);box(hair,0,.561,.336,.49,.426,.267,0,.095)}
 else{
 oval(coat,0,.419,-.116,.413,.341,.784,'fabric');oval('#b4d5d9',0,.246,-.073,.344,.218,.635)
 for(let i=0;i<4;i++)blade(i%2?coat:hair,0,.664,.263-i*.105,0,.236-.03*i,.078,'metal',.121)
 for(let s of S){joint=(s>0?'L_':'R_')+'Fin';for(let j=0;j<5;j++)blade(j%2?hair:trim,s*.324,.396,.208,s*(.348-.024*j),-.237+j*.088,.054,'metal',.116)}
 }
 joint='Head'
 box(coat,0,y,.45,cat?.918:1.054,cat?.714:.617,cat?.731:.929,0,.17,'fabric')
 if(fish){box('#c2d6c9',0,.279,.556,.985,.281,.759,0,.131);box('#efa577',0,.328,.937,.545,.106,.063,0,.03)}
 for(let s of S){
 let x=(fish?.281:.204)*s
 if(cat){
 joint=(s>0?'L_':'R_')+'Ear'
 blade(coat,s*.231,1.117,.419,s*.195,.496,.221,'fabric',.229)
 blade(beast?'#eb386f':'#ea85a4',s*.244,1.216,.558,s*.15,.31,.123,'light')
 joint='Head'
 for(let i=0;i<3;i++)blade(hair,s*.324,.946-i*.096,.618,s*.217,-.136,.061)
 oval(hair,s*.083,y-.115,z,.104,.071,.043,'hair')
 for(let j=0;j<3;j++)line(white,[[s*.144,y-.103-.025*j,z+.024],[s*.321,y-.094-.049*j,z+.051],[s*.524,y-.057-.073*j,z+.04]],.006,'metal',5)
 for(let j=0;j<4;j++)strand(hair,s*(.265+.034*j),1.20,.53,s*.12,-.26-j*.053,.02,.063,.079*s)
 for(let j=0;j<3;j++)blade(beast?trim:'#ab8ebd',s*(.345-.018*j),1.174-j*.032,.798,-s*.056,-.057,.012,'light',.012)
 if(beast)for(let j=0;j<4;j++)strand(j%2?coat:hair,s*.225,1.17,.357-j*.097,s*(.38+.061*j),.22-.128*j,-.118,.14,.018*s,1.25)
 }else{
 for(let j=0;j<3;j++)line(j===2?gold:hair,[[s*.284,.342+j*.014,.94],[s*.607,.438-j*.091,.953],[s*(.842-.082*j),.317-j*.132,.79]],.012)
 for(let i=0;i<4;i++)oval(trim,s*(.099+.066*i),.679+.022*sin(i),.873,.019,.016,.023)
 for(let j=0;j<5;j++)oval(hair,s*.506,.393+.035*sin(j*3),.261+j*.099,.019,.021,.033)}
 let eyeY=y+.052
 function blink(d){return (u,v)=>[[0,-.962*(d+v),0]]}
 oval(black,x,eyeY,z,.132,.144,.033,'face',blink(0))
 oval(trim,x,eyeY,z+.023,.105,.124,.026,'face',blink(0))
 oval(black,x,eyeY,z+.046,beast?.022:.068,.099,.015,'face',blink(0))
 oval(white,x-.037,eyeY+.055,z+.061,.027,.027,.009,'face',blink(.055))
 box(fish?navy:hair,x,eyeY+.127,z+.048,.244,.034,.035,s*(beast?.365:fish?-.153:.12),0,'face',u=>[null,[0,.058,0],[0,.37*u*s,0]])
 }
 if(cat){blade('#ea7095',0,y-.061,z+.063,0,-.053,.058);gem(0,1.19,.818,.062)}
 oval('#311424',0,y-.134,z+(cat?.055:.063),cat?.077:.223,.016,.012,'face',(u,v)=>{let a=u/(cat?.077:.223);return[null,null,null,[0,v*3,0],[0,.045*a*a,0],[0,-.034*a*a,0],[-.62*u,v*2,0]]})
 joint='Torso'
 if(cat){
 box(gold,0,.708,.279,.763,.087,.599,0,.034)
 disc(gold,0,.602,.598,.093,.069);gem(0,.607,.642,.045)
 for(let s of S)for(let j=0;j<5;j++)strand(j%2?coat:hair,s*(.082+.059*j),.70,.503,s*.06,-.35+.047*j,.048,.084,s*.034)
 for(let s of S)for(let j=0;j<2;j++){
 let p=s>0?'L_':'R_',x=s*.229,Z=j?-.272:.247
 joint=p+(j?'UpperLeg':'UpperArm');box(coat,x,.502,Z,.267,.341,.315,0,.071,'fabric')
 joint=p+(j?'LowerLeg':'LowerArm');box(coat,x,.264,Z,.232,.275,.269,0,.047)
 box(beast?gold:hair,x,.241,Z,.251,.054,.288,0,.016)
 joint=p+(j?'Foot':'Hand');box(hair,x,.093,Z+.059,.302,.186,.39,0,.055)
 for(let a=-1;a<=1;a++)oval(beast?trim:'#cfb4ab',x+.077*a,.057,Z+.245,.034,.038,.044)
 }
 if(beast){
 joint='Torso';orbit(.841,1.05,18,trim);ring(gold,0,1.05,-.546,.764,.012,'halo')
 for(let s of S)for(let i=0;i<7;i++){
 let dy=1.198-i*.233,x=s*.298
 blade(hair,x,.68,.044,s*(.794+.25*sin(.54*i)),dy,.149,'metal',.136)
 blade(trim,x,.676,.173,s*(.781+.25*sin(.54*i)),dy,.039,'halo',.024)
 box(gold,s*.477,.839-i*.041,.229,.217,.036,.133,s*.5)
 }
 joint='Head';for(let s of S)for(let j=0;j<2;j++)strand(j?gold:hair,s*.304,1.112,.323,s*(.22+j*.121),.571-j*.136,-.193,.149,s*.193,1)
 }}
 for(let i=0;i<5;i++){
 joint='Tail'+i
 if(cat)oval(i===4?trim:coat,0,.681+i*.19,-.463-i*.105,.108,.169,.134,'fabric')
 else{oval(coat,0,.43,-.505-.185*i,.29-.033*i,.239-.024*i,.248,'fabric')
 if(i===4)for(let s of S)for(let j=0;j<3;j++)geo(new T.OctahedronGeometry(1).scale(.098,.094,.323).rotateX(s*(.49+j*.149)),j===1?trim:hair,0,.43+s*(.126+j*.069),-1.56)}
 }
}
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
let factor=h/(bbox.max.y-bbox.min.y);bones[0].scale.setScalar(factor);bones[0].position.y-=bbox.min.y;bones[0].position.multiplyScalar(factor);root.name=name;root.updateMatrixWorld(true)
let clips=[]
function clip(id,d,defs){let tr=defs.map(([part,axis,a,b])=>new T.QuaternionKeyframeTrack(part+'.quaternion',[0,d/2,d],[a,b,a].flatMap(x=>new T.Quaternion().setFromAxisAngle(axis,x).toArray())));clips.push(new T.AnimationClip(id,d,tr))}
let X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
if(animal){
clip(cat?'tail_sway':'swim',cat?2.4:1.36,Array.from({length:5},(_,i)=>['Tail'+i,Y,-.131,.131]).concat(cat?[['L_Ear',Z,-.09,.19],['R_Ear',Z,-.18,.05]]:[['L_Fin',Z,-.326,.22],['R_Fin',Z,.326,-.22]]))
clip('tilt',2.6,[['Head',Z,0,.193]])
}else{
clip('idle',3.8,[['Torso',X,-.017,.023],['Head',X,.014,-.019],['L_UpperArm',Z,.13,.177],['R_UpperArm',Z,-.13,-.177]])
clip('salute',2.4,[['Head',X,0,.219],['Torso',X,0,.163],['R_UpperArm',X,0,-.52],['R_LowerArm',X,0,-.861]])
clip('cast',1.52,[['R_UpperArm',X,0,-1.61],['R_LowerArm',Z,-.122,-.47],['L_UpperArm',Z,.121,.695],['Torso',Y,0,.34]])}
if(count>16384)throw Error(count);let res=await new GLTFExporter().parseAsync(root,{binary:true,trs:true,animations:clips});fs.writeFileSync(dir+name+'.glb',Buffer.from(res));log.push({name,h,count});console.log(name,count)
}
for(let [i,r] of [
['Raksa',2.32,'#13397d','#59efff','#cbd9fe'],
['Bara',2.36,'#832626','#ff9b19','#b52c1a'],
['Tirta',2.22,'#18539c','#5eefff','#1789a7'],
['Desir',2.23,'#208980','#aeffed','#d4faf2'],
['Rimba',2.24,'#236341','#b3eb5b','#214637'],
['Batu_Agung',2.39,'#825632','#ffae38','#423031'],
['Sunyi',2.26,'#342363','#cd9aff','#1e163f'],
['Gerhana',3.5,'#171125','#fe456e','#533073'],
['Gerhana_Kucing',.46,'#2a203d','#f7bd3a','#54446b'],
['Bambang',.255,'#214566','#f9b344','#398ba6']].entries())await build(...r,i)
fs.writeFileSync('models.json',JSON.stringify(log,null,2))
