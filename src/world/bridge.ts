import * as T from 'three'
import {Builder,block,lit,random} from './build'
import type {MapData} from './mapData'

export function bridge(scene:T.Scene,map:MapData){
 const b=map.bridge
 const [x,z]=b.deckStart,[u,v]=b.deckEnd
 const theta=Math.atan2(u-x,v-z),span=Math.hypot(u-x,v-z)
 const t=b.towers.map(([a,c])=>Math.hypot(a-x,c-z))
 const deckAt=(d:number)=>b.deckHeight+2*(1-(2*d/span-1)**2)
 const cableAt=(d:number)=>{
 if(d<t[0])return b.deckHeight+(b.towerHeight-b.deckHeight)*d/t[0]
 if(d>t[1])return b.deckHeight+(b.towerHeight-b.deckHeight)*(span-d)/(span-t[1])
 return 70+(b.towerHeight-70)*((2*d-t[0]-t[1])/(t[1]-t[0]))**2
 }
 const rnd=random(8317)
 const deck=new Builder('Bosphorus crossing'),traffic=new Builder('Morning traffic')
 const steel=0x6396a7,trim=0xe3e1d6
 const frame=new T.MeshStandardMaterial({roughness:.77,emissive:0x113f58,emissiveIntensity:.38})
 const glass=0x314657
 const group=new T.Group();group.name='15 July bridge'
 group.position.set(x,0,z);group.rotation.y=theta;scene.add(group)
 const segment=span/36
 for(let k=0;k<36;k++){
 const d=(k+.5)*segment,h=deckAt(d)
 deck.box(steel,0,h,d,b.deckWidth,2.65,segment+.1,0,frame)
 deck.box(0x636e71,0,h+1.4,d,32,.25,segment+.1)
 for(const side of [-1,1]){
 deck.box(trim,16.4*side,h+1.7,d,.23,.9,segment+.13)
 deck.box(0x718492,16.4*side,h-1.32,d,.6,.3,segment+.18)
 deck.box(0xcad0cf,13*side,h-1.33,d,1.6,.48,segment+.18)
 deck.rod(steel,16.3*side,h+2.47,d-segment*.5,16.3*side,h+2.47,d+segment*.5,.17)
 for(let j=0;j<6;j++)deck.box(steel,16.3*side,h+2.17,d+segment*(j/6-.5),.12,.8,.13)
 for(let j=1;j<=2;j++)for(let i=-1;i<=1;i++)deck.box(0xfaf6e4,side*(j*4.6+.8),h+1.54,d+i*14,.15,.04,5)
 }
 for(let i=-1;i<=1;i++)deck.box(0x12364a,0,h-1.31,d+i*segment/3,32,.63,.72)
 }
 for(const d of t){
 for(const side of [-1,1]){
 const x=side*16
 deck.box(steel,x,82.5,d,5,165,6,0,frame)
 deck.box(0x143749,x-side*1.31,84,d,2,160,6.08)
 deck.box(0xd2c3a9,x,4,d,11,9,12)
 deck.box(0xe5dccc,x,13,d,7,10,8)
 deck.box(0x8697a2,x,165.32,d,5.13,.72,6.1)
 deck.box(0xff5029,x,166.1,d,.75,1,.8,0,lit)
 for(let i=0;i<5;i++)deck.box(trim,x,145-i*23,d,5.12,.55,6.19)
 }
 for(const h of [50,115,161]){
 deck.box(steel,0,h,d,32,4.1,5.7,0,frame)
 deck.box(trim,0,h+1.96,d,32,.37,5.87)
 deck.box(0x8999a0,0,h-1.97,d,32,.37,5.87)
 for(const side of [-1,1])deck.piece(block,steel,side*12,h-3.2,d,6,1.25,5.42,0,0,-side*.75)
 }
 }
 for(const side of [-1,1]){
 const x=side*15.68
 const cable=(a:number,b:number)=>deck.rod(0x163b49,x,cableAt(a),a,x,cableAt(b),b,1.46,frame)
 cable(0,t[0]);cable(t[1],span)
 for(let a=t[0];a<t[1];a+=18){
 const end=Math.min(a+18,t[1]);cable(a,end)
 if(a>t[0]){
 const h=cableAt(a)
 deck.rod(0x143b4a,x,h,a,x,deckAt(a)+1.2,a,.49,frame)
 deck.box(0x98a2aa,x,h,a,1.04,1.19,1.37)
 }
 }
 for(let d=22;d<span;d+=45){
 if(d>t[0]-16&&d<t[1]+16)continue
 const h=deckAt(d)
 deck.cyl(0xb2b0a5,side*10,(h-2)/2,d,2.9,h)
 deck.box(0xd7d2c7,side*10,h-3.5,d,5,4.3,5)
 }
 for(let d=16;d<span;d+=40){
 const h=deckAt(d)
 deck.rod(0x747e85,side*14.6,h+1.6,d,side*14.6,h+9,d,.21)
 deck.rod(0x747e85,side*14.6,h+9,d,side*12.2,h+10,d,.2)
 deck.box(0xffe6ab,side*12,h+10,d,1.4,.23,.36,0,lit)
 }
 }
 deck.finish(group)
 const palette=[0xfff8ee,0xdfe2de,0x9fafa9,0x515e67,0xd44b37,0xf8ac2b,0x486e89,0xf0ece3,0xfff9f0]
 const next=Array.from({length:6},()=>3+rnd()*6)
 for(let i=0;i<1350;i++){
 const lane=i%6,side=lane<3?1:-1
 const x=side*(2.9+4.63*(lane%3))
 const bus=rnd()<.115,van=!bus&&rnd()<.21
 const width=bus?2.65:van?2.24:1.94,length=bus?12.6:van?6.7:4.76,h=bus?3.58:van?2.25:1.42
 const z=next[lane]+length*.5
 next[lane]+=length+.72+rnd()*1.42
 if(next[lane]>span)continue
 const color=bus?0xffbe21:palette[Math.floor(rnd()*palette.length)]
 const y=deckAt(z)+1.68
 traffic.push(x,y,z,side===1?0:Math.PI)
 traffic.box(color,0,h*.29,0,width,h*.58,length)
 traffic.box(glass,0,h*.73,-.25,width*.94,h*.42,bus?length*.99:length*.68)
 traffic.box(color,0,h*.965,-.25,width*.97,h*.1,bus?length:length*.59)
 for(const s of [-1,1]){
 traffic.box(0xff2a11,s*width*.36,h*.38,-length*.505,.52,.34,.13,0,lit)
 if(bus||van)traffic.box(0xffebad,s*width*.36,h*.38,length*.505,.42,.27,.095,0,lit)
 }
 traffic.pop()
 }
 const cars=new T.Group();group.add(cars);traffic.finish(cars)
 return (t:number)=>{cars.position.z=Math.min(1,(t%5))*1.25+.96*Math.sin(t*.4)}
}
