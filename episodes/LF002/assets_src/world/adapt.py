p='03_Expansion/build.mjs'
s=open('01_Cast/build.mjs').read().split('for(let spec')[0].replace("name==='Dimas'","style==='pal'").replace("name==='Ayah'","['elder','med'].includes(style)").replace("name==='Lira'","name==='Perawat'").replace("let long=style==='long'","let long=name==='Perawat'").replace("if(rex){","if(rex&&h>1.1){").replace("let bones=[]","let small=Math.max(0,Math.min(1,(1.55-h)/.99)),Ymap=y=>y-.492*small*Math.min(y/1.39,1),Xmap=(x,y)=>x*(1+small*Math.max(0,Math.min(.18,(y-1.36)*1.3)));let bones=[]").replace("new T.Vector3(x,y,z).multiplyScalar(sz)","new T.Vector3(Xmap(x,y),Ymap(y),z).multiplyScalar(sz)").replace("a.p.push(X*sz,Y*sz,Z*sz)","a.p.push(Xmap(X,Y)*sz,Ymap(Y)*sz,Z*sz)")
s=s.replace("if(['Dimas','Ayah','Ibu','Lira'].includes(name))","if(!['elder','formal','cap'].includes(style))")
s=s.replace("root.updateMatrixWorld(true);let skeleton","""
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
root.updateMatrixWorld(true);let skeleton""")
s+="for(let r of JSON.parse(fs.readFileSync('roles.json')))await build(...r);fs.writeFileSync('models.json',JSON.stringify(log,null,2));"
open(p,'w').write(s)
