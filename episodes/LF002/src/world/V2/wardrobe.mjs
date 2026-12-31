// Optional bolt-on V4 costume geometry for the three World human rigs.
import * as T from 'three'
export function wardrobe(actor,name){
 if(!['Rexlox_Akademi','Raka','Rexlox_Divine'].includes(name))return
 let bone=actor.bones,red=name==='Raka',holy=name==='Rexlox_Divine'
 const lacquer=new T.MeshStandardMaterial({color:red?0x811128:0x132952,roughness:.28,metalness:.54})
 const metal=new T.MeshStandardMaterial({color:0xffb454,roughness:.25,metalness:.53})
 const neon=new T.MeshBasicMaterial({color:red?0xff613c:0x46edff})
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(.5)
 for(let sign of [-1,1]){
 let k=sign>0?'L_':'R_'
 function attach(part,m,x,y,z,w,h,d,r=0,g=cube){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=r;o.name='V4_'+part;bone[k+part].add(o)}
 attach('UpperArm',metal,.017*sign,.045,0,.303,.049,.369,sign*.14)
 attach('UpperArm',lacquer,.023*sign,.071,0,.274,.05,.345,sign*.14)
 attach('UpperArm',neon,.023*sign,.064,.178,.174,.018,.012,sign*.14)
 attach('LowerArm',metal,0,-.059,.162,.084,.084,.022,.785)
 attach('LowerArm',neon,0,-.059,.186,.082,.114,.049,0,gem)
 attach('UpperLeg',lacquer,sign*.137,-.109,0,.043,.213,.269)
 attach('UpperLeg',metal,sign*.16,-.089,0,.012,.029,.261)
 attach('UpperLeg',neon,sign*.16,-.139,0,.012,.013,.21)
 if(holy)for(let i=0;i<3;i++)attach('UpperArm',i===1?neon:metal,sign*(.122+.031*i),.116+i*.036,0,.082,.217,.08,-sign*.61,gem)
 }
}
