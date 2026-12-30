import * as T from 'three'
import type {MapData} from '../world/mapData'
import type {Frame} from '../core/frame'
import {loaves,place,bread as ringGeometry} from './bakery'
import {gull} from './gull'
import {Sculpt,group,rnd,tau} from './sculpt'
import {guest} from './guests'
import {clamp} from '../config'

const milk=0xfffbec,rose=0xb9321b,petrol=0x2f6771
function saucer(shape:Sculpt,x:number,z:number,r:number){
 shape.lathe(milk,x,0,z,[[0,0],[r*.67,.006],[r,.031],[r,.039],[r*.61,.019],[0,.019]],16)
 shape.ring(rose,x,.036,z,r*.923,.004,undefined,16)
}
function teaGlass(shape:Sculpt,x:number,z:number){
 shape.lathe(0x7d2613,x,.018,z,[[.026,.009],[.046,.022],[.046,.046],[.032,.083],[.044,.134],[0,.134]],12)
 shape.lathe(0xc74c19,x,.018,z,[[.047,.032],[.042,.055],[.036,.077],[.032,.092],[.044,.127]],12)
 shape.ring(0xe8d5ac,x,.044,z,.041,.006,undefined,13)
 shape.ring(0xffe7be,x,.159,z,.047,.004,undefined,14)
 shape.stroke(0xffd29c,.003,[[x-.019,.059,z+.041],[x-.012,.10,z+.032],[x-.017,.148,z+.04]],7,4)
}
function plates(shape:Sculpt){
 for(let i=0;i<12;i++){
 const x=(i%6-2.5)*.799,z=i<6?-.379:.384
 saucer(shape,x,z,.212)
 saucer(shape,x+.267,z*.81,.114)
 teaGlass(shape,x+.267,z*.81)
 }
 for(let i=0;i<5;i++){
 const x=i*.751-1.51
 saucer(shape,x,0,.172)
 if(i===1||i===4){
 for(let j=0;j<11;j++){
 const a=tau*j/11
 shape.ball(j%2?0x637423:0x2d222a,x+Math.cos(a)*.1,.052,Math.sin(a)*.103,.031,.032,.043,[0,a,0],6)
 }
 }else if(i===3){
 for(let j=0;j<5;j++)shape.box(0xffdf91,x-.091+j*.043,.067,0,.044,.084,.189,[0,.034*j,-.16])
 }else{
 for(let j=0;j<7;j++){
 const a=tau*j/7
 const px=x+.083*Math.sin(a),pz=.077*Math.cos(a)
 shape.ball(0xd53917,px,.068,pz,.056,.056,.053,undefined,7)
 shape.ball(0x528138,px,.121,pz,.021,.011,.02,undefined,5)
 }
 }
 }
}
function kettle(shape:Sculpt,x:number,z:number){
 for(let i=0;i<2;i++){
 const y=i*.213,k=i?.804:1
 shape.lathe(0xc26d32,x,y,z,[[0,0],[.115*k,.012],[.148*k,.102],[.12*k,.17],[.093*k,.214],[0,.214]],16)
 shape.ring(0xf4b457,x,y+.172,z,.118*k,.012)
 shape.ring(0x36212a,x-.123*k,y+.114,z,.072*k,.016,[0,0,0],11)
 shape.stroke(0xd68644,.023,[[x+.098*k,y+.074,z],[x+.173*k,y+.108,z],[x+.223*k,y+.204,z]],8)
 }
 shape.ball(0xde8840,x,.432,z,.092,.024,.092,undefined,11)
 shape.ball(0x3c2722,x,.472,z,.034,.037,.034,undefined,8)
}
function tableware(){
 const setup=new Sculpt()
 setup.box(0x6e3c26,0,.736,0,4.97,.084,1.17)
 for(const x of [-2.148,2.148])for(const z of [-.473,.473])setup.rod(0x42251d,[x,.008,z],[x,.708,z],.057,.077)
 setup.box(milk,0,.786,0,5,.025,1.2)
 for(let i=0;i<28;i++)for(let j=0;j<7;j++){
 const tint=(i+j)%2?0xf3ae89:j%2?0xfff5d9:0xdc4933
 setup.box(tint,(i-13.5)*.178,.799,(j-3)*.17,.179,.002,.171)
 }
 for(let i=0;i<28;i++)for(let j=0;j<2;j++){
 setup.box((i+j)%2?0xf3ae89:j%2?0xfff5d9:0xdc4933,(i-13.5)*.178,.705-j*.16,.62,.179,.164,.013)
 }
 for(const j of [-1,1]){
 setup.box(0xf6ebd6,0,.602,j*.594,5,.368,.034)
 setup.box(petrol,0,.467,j*.612,5,.022,.008)
 setup.box(0xb79856,0,.501,j*.613,5,.009,.008)
 setup.box(0xf4ecd6,2.49*j,.598,0,.037,.371,1.19)
 for(let k=0;k<36;k++)setup.ball(0xf4ebd4,k*.139-2.446,.585,j*.583,.033,.179,.032,[0,0,rnd(k)*.142],6)
 }
 const goods=new Sculpt()
 plates(goods);kettle(goods,-2.205,-.011)
 setup.add(goods.geometry(),0xffffff,0,.801,0)
 return setup
}

export function breakfast(scene:T.Scene,map:MapData){
 const [x,z]=map.places.breakfastTable
 const root=group(scene,x,1.21,z)
 root.rotation.y=-Math.PI/2-.201
 const setup=tableware().mesh(root,true)
 const distant=new Sculpt()
 distant.box(milk,0,.68,0,5,.275,1.19)
 for(const x of [-2,2])for(const z of [-.5,.5])distant.box(0x864d29,x,.31,z,.11,.63,.11)
 for(let i=-2;i<=2;i++){
 distant.box(rose,i,.698,0,.195,.276,1.21)
 distant.ball(milk,i,.847,.24,.21,.034,.21,undefined,6)
 distant.ball(0x90382c,i,.932,-.17,.051,.095,.052,undefined,6)
 }
 const spare=new T.Mesh(distant.geometry(),setup.material)
 const extra=Array.from({length:4},(_,i)=>{
 const model=spare.clone()
 model.position.set(-6.3-(i%2)*6.5,0,-3.3-Math.floor(i/2)*3.45)
 root.add(model);return model
 })
 const people=Array.from({length:12},(_,i)=>{
 if(i<6)return guest(root,i,(i-2.5)*.886,-.962)
 const x=i%2?1:-1
 return guest(root,i,x*(i<8?3.05:i<10?3.22:1.77),i<8?-.752:i<10?.45:1.03)
 })
 const uninvited=gull(root)
 uninvited.g.position.set(.025,.814,.49);uninvited.g.scale.setScalar(2.04)
 const theft=new T.Mesh(ringGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
 uninvited.h.add(theft);theft.scale.setScalar(1.04);theft.rotation.x=1.32;theft.position.set(0,-.008,.201)
 const napkin=new Sculpt()
 napkin.ball(milk,0,.153,.179,.079,.097,.009,[.43,0,0])
 napkin.stroke(rose,.011,[[-.059,.186,.182],[0,.201,.19],[.059,.186,.182]],8)
 napkin.mesh(uninvited.g)
 const bread=loaves(root)
 const steam=new Sculpt()
 for(let i=0;i<12;i++){
 const x=(i%6-2.5)*.799+.267,z=i<6?-.306:.307
 steam.stroke(milk,.008,[[x,.963,z],[x+.016,1.02,z],[x-.013,1.084,z+.026],[x+.036,1.137,z+.021]],10,4)
 }
 const wisps=steam.mesh(root,false,new T.MeshBasicMaterial({color:0xfffff9,transparent:true,opacity:.38,depthWrite:false}))
 const flutter=new T.InstancedMesh(new T.BoxGeometry(.184,.163,.012),new T.MeshLambertMaterial({color:milk}),14)
 const o=new T.Object3D()
 root.add(flutter)
 flutter.frustumCulled=false
 return (f:Frame,active:boolean)=>{
 const {s,time:t,phase,elapsed,save}=f
 root.visible=active||s.along>1350&&s.side<35
 if(!root.visible)return
 const n=s.simit
 const full=n===12
 const mood=full?4:n>=8?3:n>=4?2:n?1:0
 const start=s.status==='failed'?.8:.6
 const duration=phase==='ending'?elapsed-start:5
 for(const update of people)update(t,active?mood:0)
 for(let i=0;i<extra.length;i++)extra[i].visible=i<save.arrivals
 uninvited.g.visible=active&&(s.gullsOnTray>0||f.scene==='table12')
 uninvited.g.rotation.y=-.52+.22*Math.cos(t)
 uninvited.flap(t,.11,0,.3*Math.max(0,Math.sin(t*4))**5)
 bread.count=active?n:0
 for(let i=0;i<bread.count;i++){
 const v=1-clamp((duration-.12*i)/.42,0,1)
 const x=(i%6-2.5)*.799,z=i<6?-.379:.384
 place(bread,i,x+v*2,.862+v*(4.9-3.5*v),z+v*5,v*6,tau*rnd(i)+v*11,v*4,1.83)
 }
 bread.instanceMatrix.needsUpdate=true
 wisps.position.set(.019*Math.sin(3*t),.012*Math.cos(4*t),0)
 flutter.visible=full&&active
 if(flutter.visible){
 for(let i=0;i<14;i++){
 const u=(t*.49+rnd(i))%1
 o.position.set(-2.85+i*.43+.18*Math.cos(t+i),1.55+u*5.4*(1-u)+.33*rnd(i*4),-1.32-rnd(i*5))
 o.rotation.set(2*t+i,3*t,2*t+.33*i)
 o.updateMatrix();flutter.setMatrixAt(i,o.matrix)
 }
 flutter.instanceMatrix.needsUpdate=true
 }
 }
}
