import * as T from 'three'
import {Sculpt,group,rnd,tau,matte} from './sculpt'
import type {MapData} from '../world/mapData'
import type {Frame} from '../core/frame'
import {toWorld} from '../world/route'
import {clamp} from '../config'

const white=0xfff6dc,navy=0x182d39,glass=0x254457,red=0xd73a25,gold=0xf9af28,wood=0x975329,foam=0xfffbee
export function flag(parent:T.Object3D,x:number,y:number,z:number){
 const cloth=new Sculpt()
 cloth.box(0xca1926,0,-.62,-.95,.04,1.24,1.9)
 cloth.ball(white,0,-.62,-.68,.035,.334,.334)
 cloth.ball(0xca1926,0,-.62,-.764,.043,.269,.269)
 for(let j=0;j<5;j++){
 const a=tau*j/5
 cloth.rod(white,[0,-.62,-1.21],[0,-.62+.178*Math.sin(a),-1.21+.178*Math.cos(a)],.089,.006,6)
 }
 const m=cloth.mesh(parent)
 m.position.set(x,y,z)
 return m
}
function ferry(){
 const ship=new T.Group(),hull=new Sculpt()
 hull.loft(navy,[[-1.2,4,24],[.16,5.1,28],[1.15,5.41,29.2],[2.38,5.5,30],[2.4,0]],36,.55)
 hull.loft(red,[[.02,5.29,28.49],[.32,5.39,28.86]],36,.55)
 hull.loft(white,[[1.33,5.51,29.67],[2.27,5.62,30.12],[2.26,0]],36,.55)
 hull.box(0xbdb2a0,0,2.37,-.6,10.86,.24,47)
 for(let i=0;i<2;i++){
 const y=2.51+2.62*i
 hull.box(white,0,y+1.23,.6,9.66,2.46,39.5)
 hull.box(white,0,y+2.54,-.69,10.56,.34,45.3)
 for(const j of [-1,1]){
 hull.box(wood,j*5.26,y+2.53,-.74,.12,.17,45.4)
 for(let k=0;k<20;k++)hull.box(glass,j*4.83,y+1.35,-17.96+1.94*k,.14,1.34,1.49)
 for(let k=0;k<6;k++)hull.box(glass,j*4.85,y+1.41,20.42+k*.65,.08,.078,.48)
 for(let k=0;k<15;k++){
 hull.box(navy,j*5.14,y+.49,-22.1+3.12*k,.07,1.08,.074)
 }
 hull.box(0x805232,j*5.14,y+1.05,-.2,.09,.13,44.66)
 hull.rod(white,[j*4.93,y,-22.53],[j*4.93,y+2.5,-22.53],.113)
 }
 for(let k=0;k<6;k++)for(const j of [-1,1]){
 hull.box(glass,-3.87+1.55*k,y+1.37,.6+19.75*j,1.19,1.36,.063)
 }
 for(let k=0;k<9;k++){
 const x=-4.25+k*1.05,z=-21.68+rnd(k)*1.32
 hull.rod([0xce4437,0x558697,0xb8783c,0x403631][k%4],[x,y,z],[x,y+1.34,z],.191,.221,6)
 hull.ball(0xe9a573,x,y+1.5,z,.156,.19,.178,undefined,6)
 }
 }
 hull.box(white,0,8.95,12,8.81,2.8,6.9)
 hull.box(white,0,10.41,12,9.65,.27,7.64)
 for(let i=-3;i<=3;i++)hull.box(glass,i*1.18,9.31,15.5,1.046,1.43,.13)
 for(const i of [-1,1])for(let j=-2;j<=2;j++)hull.box(glass,i*4.42,9.31,12+j*1.26,.1,1.43,1.12)
 hull.rod(gold,[0,7,-4],[0,14,-4.8],1.81,1.71,18)
 hull.rod(navy,[0,13.31,-4.73],[0,14.5,-4.87],1.75,1.71,18)
 hull.box(white,0,8.19,-4,5.55,1.16,5.68)
 hull.rod(navy,[0,10.3,11],[0,17.61,10.5],.131,.053)
 hull.rod(white,[-2.34,14,10.7],[2.34,14,10.7],.078)
 hull.rod(navy,[0,2,-27.83],[0,7.4,-27.87],.09,.063)
 for(const i of [-1,1]){
 for(let j=0;j<5;j++)hull.ring(navy,i*5.49,1.54,-15+j*7.5,.388,.136,[0,Math.PI*.5,0],9)
 for(let j=0;j<4;j++)hull.ring(red,i*5.18,6.09,-13+j*8.52,.408,.123,[0,Math.PI*.5,0],10)
 }
 hull.mesh(ship,true)
 const bow=new Sculpt()
 for(const i of [-1,1]){
 bow.stroke(foam,.28,[[i*.3,0,30],[i*3.97,.22,26],[i*5.21,.42,21],[i*6.63,.18,13],[i*8.28,.04,7]],24)
 for(let k=0;k<45;k++){
 const w=rnd(k*9)*.96
 bow.ball(0xd0f4e6,i*(.31+Math.sqrt(k)*1.17+w),.23+w*.33,29.22-k*.471,.22+w*.43,.14+w*.261,.37+w*.4,undefined,5)
 }
 }
 bow.mesh(ship)
 flag(ship,0,7.41,-27.9)
 return ship
}

function buoy(){
 const b=new Sculpt()
 b.lathe(red,0,0,0,[[.775,-.31],[1,.028],[.954,.329],[.61,.55],[.27,1.64],[.064,1.72]],18)
 b.lathe(white,0,0,0,[[.572,.686],[.47,1.068]],18)
 b.ring(navy,0,.22,0,.994,.057)
 b.rod(navy,[0,1.4,0],[0,2.17,0],.091)
 b.ball(gold,0,2.19,0,.143,.186,.143)
 b.ring(0xaedfd5,0,.012,0,1.261,.05,undefined,19)
 return b.geometry()
}
function fishingBoat(){
 const b=new Sculpt()
 b.loft(0x376572,[[-.44,.46,1.75],[.65,.951,2.91],[.703,.866,2.76],[.152,.688,2.369],[.135,0]],20,.73)
 b.loft(white,[[.353,.855,2.646],[.553,.951,2.861]],20,.73)
 b.loft(wood,[[.568,.938,2.852],[.698,.981,2.94],[.714,.85,2.727]],20,.73)
 for(let i=0;i<3;i++)b.box(0xc9814a,0,.62,-1.41+i*1.41,1.753,.093,.462)
 b.ball(0x842f2b,.03,.923,.012,.248,.36,.252)
 b.ball(0xdd9660,0,1.424,0,.167,.211,.173)
 b.ball(gold,0,1.586,0,.193,.131,.186)
 b.ring(gold,0,1.563,0,.185,.044)
 b.ball(white,0,1.369,.092,.165,.141,.115)
 for(const i of [-1,1]){
 b.rod(navy,[i*.143,.641,.05],[i*.201,.679,.415],.109)
 b.rod(navy,[i*.201,.679,.415],[i*.245,.168,.484],.102,.07)
 b.rod(0x993735,[i*.171,1.152,.027],[i*.104,1.024,.499],.112,.073)
 b.ball(0xd78b5e,i*.103,1.042,.558,.077)
 }
 b.stroke(navy,.031,[[0,.91,.376],[0,2.35,1.464],[0,3.07,2.45],[0,3.542,3.63]],16)
 b.loft(0xb5e9dc,[[.048,1.098,2.731],[.055,.971,2.45]],24,.68)
 return b.geometry()
}
function line(parent:T.Object3D,a:number,b:number){
 const l=new Sculpt()
 l.rod(white,[0,.25,0],[0,.25,b-a],.069,.069,6)
 l.rod(0x5f4c32,[0,.154,0],[0,.154,b-a],.091,.091,6)
 for(const z of [0,b-a]){
 l.ball(red,0,.241,z,.56,.798,.56)
 l.lathe(white,0,0,z,[[.561,.32],[.519,.579]])
 l.rod(navy,[0,.234,z],[0,1.82,z],.051)
 l.ball(red,0,1.823,z,.22,.286,.22)
 l.ring(0xc6e8df,0,.071,z,.522,.036)
 }
 for(let i=1;i<b-a;i+=2.8)l.ball(i%2<1?red:gold,0,.254,i,.198,.193,.228,undefined,7)
 return l.mesh(parent)
}
function crest(){
 const water=new Sculpt()
 for(let j=0;j<120;j++){
 const z=j*2-120,h=.39+.07*rnd(j)
 water.ball(0xc7f7f0,rnd(j*8)*.4,h,z,.41+.34*rnd(j*3),.121,1.468,[0,.07,0],6)
 for(let i=0;i<3;i++)water.ball(foam,.5-rnd(j+i),h+.03+.11*rnd(i-j),z+rnd(j+i*5),.16,.073,.253,undefined,5)
 }
 const g=new T.PlaneGeometry(4,240,10,24)
 g.rotateX(-Math.PI/2)
 const p=g.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setY(i,.485*Math.cos(p.getX(i)*Math.PI/4)**2)
 g.computeVertexNormals();water.add(g,0x409899)
 return water.geometry()
}
export function traffic(scene:T.Scene,map:MapData){
 const r=map.route,heading=Math.atan2(r.left[0],r.left[1])
 const floats:T.Mesh[]=[],marker=buoy(),boat=fishingBoat()
 for(const [a,b] of r.buoys){
 const pos=toWorld(map,a,b),m=new T.Mesh(marker,matte)
 m.position.set(pos.x,0,pos.z);floats.push(m);scene.add(m)
 }
 for(const [[a,b],[,c]] of r.fishingLines){
 const pos=toWorld(map,a,b),m=line(scene,b,c)
 m.position.set(pos.x,0,pos.z);m.rotation.y=heading;floats.push(m)
 }
 for(let i=0;i<r.boats.length;i++){
 const [a,b]=r.boats[i],pos=toWorld(map,a,b),m=new T.Mesh(boat,matte)
 const [ca,cb]=r.fishingLines[[0,1,3][i]][0]
 const end=toWorld(map,ca,i===1?r.fishingLines[1][1][1]:cb)
 const yaw=Math.atan2(end.x-pos.x,end.z-pos.z)
 m.position.set(pos.x,0,pos.z);m.rotation.y=yaw
 new Sculpt().stroke(0xc2c6b5,.018,[[pos.x+3.63*Math.sin(yaw),3.54,pos.z+3.63*Math.cos(yaw)],[(pos.x+end.x)*.5,1.33,(pos.z+end.z)*.5],[end.x,.2,end.z]],12,5).mesh(scene)
 floats.push(m);scene.add(m)
 }
 const master=ferry(),ridge=crest()
 const postcard=master.clone()
 postcard.rotation.y=-.23;scene.add(postcard)
 const far=master.clone()
 far.position.set(-1090,0,408);far.rotation.y=-2.46;scene.add(far)
 const flotilla=Array.from({length:3},()=>{
 const ship=master.clone()
 ship.rotation.y=heading;scene.add(ship)
 const waves=[new T.Mesh(ridge,matte),new T.Mesh(ridge,matte)]
 for(const w of waves){w.rotation.y=heading;scene.add(w)}
 return {ship,waves}
 })
 const smokeMat=new T.MeshBasicMaterial({color:0xa39389,transparent:true,opacity:.136,depthWrite:false})
 const smoke=new T.InstancedMesh(new T.SphereGeometry(1,6,4),smokeMat,21)
 const node=new T.Object3D()
 smoke.frustumCulled=false;scene.add(smoke)
 return (f:Frame)=>{
 const {s,time:t}=f
 let puffs=0
 postcard.visible=f.scene==='hero'
 if(postcard.visible)postcard.position.set(-890,.24,-110+t*1.3)
 for(let i=0;i<floats.length;i++){
 const m=floats[i]
 m.visible=Math.hypot(m.position.x-s.x,m.position.z-s.z)<380
 m.position.y=.046+.041*Math.sin(t*2+i)
 if(i<r.buoys.length||i>=r.buoys.length+r.fishingLines.length)m.rotation.z=.054*Math.sin(t*1.82+i)
 }
 for(let i=0;i<flotilla.length;i++){
 const {ship,waves}=flotilla[i],ferry=s.ferries[i]
 ship.visible=!!ferry?.active&&Math.abs(ferry.lane-s.along)<680
 if(ship.visible){
 const p=toWorld(map,ferry.lane,ferry.side)
 ship.position.set(p.x,.05*Math.sin(t*1.8),p.z)
 ship.rotation.z=.009*Math.sin(t)
 ship.children[2].rotation.y=.3*Math.sin(t*8)
 for(let j=0;j<7;j++){
 const u=(t*.36+j/7)%1
 node.position.set(p.x-r.left[0]*(4.9+u*16),14+u*6,p.z-r.left[1]*(4.9+u*16))
 node.scale.setScalar(1+u*2.53);node.updateMatrix();smoke.setMatrixAt(puffs++,node.matrix)
 }
 }
 for(let j=0;j<2;j++){
 const wave=waves[j]
 wave.visible=!!ferry&&Math.abs(ferry.lane-s.along)<225&&ferry.side>30
 if(!wave.visible)continue
 const p=toWorld(map,ferry.lane-15+j*30,0)
 wave.position.set(p.x,.028*Math.sin(t*4),p.z)
 wave.scale.y=clamp((ferry.side-30)/18,0,1)
 }
 }
 smoke.count=puffs;smoke.instanceMatrix.needsUpdate=true
 }
}
