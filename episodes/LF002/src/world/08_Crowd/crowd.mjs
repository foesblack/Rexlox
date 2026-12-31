import * as T from 'three'
import {pool,rand} from '../kit.mjs'
export const reactions='watch cheer recoil gasp duck wave clap lean point rise mourn celebrate'.split(' ')
export function crowd(rows=3,cols=14,seed=13){
 const root=new T.Group(),p=pool(root,new T.BoxGeometry(),rows*cols*2*22),b=p.put
 function update(t,mode='watch'){
 p.reset()
 for(let i=0;i<rows*cols*2;i++){
 let r=k=>rand(i*73+k+seed),side=i%2?1:-1,j=Math.floor(i/2)%rows,x=side*(8.16+.85*j),y=.492+.47*j,z=(Math.floor(i/2/rows)-(cols-1)/2)*14/cols,
 skin=[0xffce9a,0xb77954,0x945739,0xffdbc3,0xe39f71,0x663c29][~~(6*r(1))],
 shirt=[0x224575,0xffb534,0xb52949,0x2a9491,0x534998,0xf3ecdc,0x35506c,0x973575][~~(8*r(2))],
 hair=[0x272334,0x542f24,0xfbb850,0x355685,0x813733,0x241c1f,0xdcd5bf,0x573967,0x785039,0x211f35][~~(10*r(3))],
 cut=~~(15*r(4)),face=~~(12*r(5)),acc=~~(10*r(6)),s=.84+.15*r(7),a=t*7+6*r(8),w=Math.sin(a),k=reactions.indexOf(mode),
 lift=[.1,2.6,1,1.4,.42,2.3,1.36,.26,1.63,.5,.14,2.81][k]??0
 if(j>=2&&(Math.abs(z-3)<1.42||z< -6.58))continue
 y+=k===11?.23*Math.abs(w):0
 let drop=k===4?.36:k===10?.16:0,lean=k===2?-.13:k===7?.13:0
 function part(c,u,v,f,W,H,D,ang=0,tilt=0){b(c,x-side*f*s,y+s*v,z+side*u*s,W*s,H*s,D*s,ang,-side*Math.PI/2,tilt)}
 part(shirt,0,.74-drop/2,lean,.48,.56-drop,.31)
 let h=1.28-drop+.022*w
 part(skin,0,h,lean,.52,.49,.48)
 part(hair,0,h+.239,lean,.57,.14+.04*(cut%3),.53)
 part(hair,(cut%5-2)*.081,h+.16,lean+.25,.18,.13+.018*(cut%5),.06,0,.17*(cut%3-1))
 part(hair,0,h+.06,lean-.22,.55,.36+.047*(cut%5),.11)
 for(let d of [-1,1]){
 part(0x202638,d*.126,.24,0,.225,.48,.27)
 part(0x162034,d*(.087+.009*(face%4)),h+.009,lean+.247,.044,.04+.019*~~(face/4),.023)
 let angle=lift+(k===5||k===8?d<0?-lift+.08:.31*w:.08*w)
 part(shirt,d*(.337+(k===6?-.19-.08*w:0)),.94-drop-.236*Math.cos(angle),lean+.236*Math.sin(angle),.169,.49,.225,-angle)
 part(skin,d*(.337+(k===6?-.19-.08*w:0)),.94-drop-.51*Math.cos(angle),lean+.51*Math.sin(angle),.16,.149,.18,-angle)}
 part(0x5c252a,0,h-.106,lean+.246,.085+.014*(face%4),k===3?.114:.024,.019)
 if(acc<5)part(acc%2?shirt:0xe9bc62,0,h+.156,lean,.58,.042+acc*.012,.56)
 else if(acc<8)part(0xffd887,0,h+.31,lean,.16,.12,.26,0,acc*.31)
 }}
 update(0);return {root,update}
}
