import * as T from 'three'
import {Builder, block, cylinder, spire, lit} from './build'

// Coordinates follow the local shore. +Z within a shop or seat points to sea.
// The map locates the piers and businesses, photos guide the movable furniture.
const iron=0x21404a,cream=0xfff0cb,cedar=0xb4632a,red=0xcb3521,blue=0x137b81,mustard=0xef9c25
const globe=new T.SphereGeometry(.5,8,5)
function bench(b:Builder,x:number,z:number,a:number){
 b.push(x,1.2,z,a)
 for(const i of [-.82,.82]){
 b.box(iron,i,.25,0,.091,.5,.48)
 b.box(iron,i,.73,-.21,.085,.62,.08)
 b.box(iron,i,.58,.19,.075,.28,.08)
 b.box(iron,i,.71,0,.094,.054,.53)
 }
 for(let j=0;j<3;j++){
 b.box(cedar,0,.49,-.16+j*.17,2.13,.07,.15)
 b.box(j===1?0xe29241:cedar,0,.64+j*.15,-.219,2.13,.134,.07)
 }
 b.pop()
}
function lamp(b:Builder,x:number,z:number){
 b.cyl(iron,x,3.56,z,.109,4.72)
 b.cyl(iron,x,1.68,z,.216,.96)
 b.cyl(mustard,x,2.18,z,.227,.079)
 b.cyl(iron,x,5.14,z,.24,.17)
 for(const j of [-1,1]){
 b.rod(iron,x,5,z,x+j*.47,5.55,z,.077)
 b.cyl(iron,x+j*.47,5.55,z,.35,.13)
 b.piece(globe,cream,x+j*.47,5.87,z,.53,.68,.53,0,0,0,lit)
 b.piece(spire,iron,x+j*.47,6.24,z,.64,.29,.64)
 }
}
function planter(b:Builder,x:number,z:number){
 b.box(0x904326,x,1.48,z,1.46,.62,.73)
 b.box(0xd26c45,x,1.71,z,1.53,.17,.78)
 for(let j=-1;j<=1;j++){
 b.piece(globe,0x477848,x+.43*j,1.89,z,.77,.6,.71)
 b.piece(globe,j?0xeb4260:cream,x+.39*j,2.13,z+.1*j,.28,.28,.29)
 }
}
function cafe(b:Builder,x:number,z:number,w:number,a:number,tint:number,low=false){
 b.push(x,1.19,z,a)
 b.box(tint,0,1.93,-1.94,w,3.86,4)
 for(const side of [-1,1]){
 b.box(cream,w*.502*side,2.12,-1.94,.13,2.3,3.19)
 b.box(iron,(w*.502+.04)*side,2.12,-1.94,.143,2.09,2.97)
 for(let j=-1;j<=1;j++)b.box(cream,(w*.502+.08)*side,2.12,-1.94+j*.86,.129,2.21,.08)
 }
 b.box(0x274555,0,1.56,.088,w-.2,2.85,.15)
 const n=Math.ceil(w/.61)
 for(let j=0;j<n;j++){
 const u=((j+.5)/n-.5)*w,color=j%2?tint:cream
 b.piece(block,color,u,3.23,1.29,w/n+.012,.132,2.84,0,.29)
 b.box(color,u,2.69,2.62,w/n+.012,.34,.14)
 if(j%2===0)b.box(cream,u,1.61,.201,.093,2.88,.1)
 }
 b.box(cream,0,.45,.185,w,.83,.12)
 b.box(tint,0,1,.35,w+.11,.19,.57)
 b.box(cream,0,3.85,-1.85,w+.45,.24,4.58)
 if(low){
 b.box(cedar,0,.46,1,w-.21,.94,.78)
 for(let j=0;j<7;j++)b.piece(globe,[0xbe3428,0xe8a330,0x6d9a2c][j%3],w*(j-3)/8,1.02,1,.54,.31,.52)
 }else{
 for(let i=-1;i<=1;i++){
 const u=i*w*.31
 b.piece(cylinder,cream,u,.812,1.85,1.03,.106,1.03)
 b.cyl(iron,u,.4,1.85,.085,.8)
 for(const side of [-1,1]){
 b.box(cedar,u+.646*side,.302,1.85,.341,.604,.417)
 b.box(tint,u+.8*side,.81,1.85,.095,.452,.425)
 }
 }
 }
 b.pop()
}
function terrace(b:Builder,x:number,z:number,c:number){
 b.cyl(cedar,x,2.6,z,.082,2.8)
 b.piece(spire,c,x,4.18,z,3.9,.94,3.9)
 b.cyl(cream,x,3.72,z,3.89,.14)
 b.cyl(cream,x,2.02,z,1.34,.102)
 for(const i of [-1,1])for(const j of [-1,1]){
 b.box(blue,x+i*.66,1.5,z+j*.66,.37,.65,.43)
 b.box(cedar,x+i*.84,1.95,z+j*.66,.075,.46,.43)
 }
}
function pier(b:Builder,x:number,z:number,angle:number){
 b.push(x,0,z,angle)
 b.box(0xaa8b72,0,.96,0,10.9,.57,17)
 for(const i of [-1,1])for(let j=-2;j<=2;j++){
 b.cyl(iron,i*5.22,.31,j*4,.47,2.18)
 b.cyl(mustard,i*5.22,1.44,j*4,.52,.18)
 }
 b.box(0x473b31,0,.31,0,10.13,1.29,16.12)
 b.box(cream,0,3.14,-1.2,7.6,3.86,10.8)
 b.box(blue,0,1.63,-1.2,7.74,.72,10.89)
 for(const i of [-1,1]){
 for(let k=-3;k<=3;k++)b.box(iron,i*3.818,3.22,-1.2+k*1.36,.09,2.06,1.09)
 for(let k=-2;k<=2;k++)b.box(iron,k*1.34,3.22,-1.2+i*5.43,1.04,2.06,.1)
 b.piece(block,0x396677,i*2.31,5.76,-1.2,5,.28,12.9,0,0,-i*.34)
 }
 b.box(blue,0,4.94,-1.2,9.62,.32,12.84)
 b.box(cream,0,4.63,4.74,9.18,.18,.71)
 b.cyl(cream,0,6.9,2,.1,3.48)
 b.box(red,.71,8.19,2,1.42,.87,.066)
 b.pop()
}
export function waterfront(scene:T.Scene){
 const west=new Builder('Ortaköy • İskele Meydanı')
 const east=new Builder('Beylerbeyi • İskele')
 pier(west,-1592,-249,.56)
 pier(east,2,9.3,-2.68)
 // Outdoor dining between the ferry landing and the open mosque plaza.
 cafe(west,-1592,-279,10.4,.17,blue)
 cafe(west,-1580.7,-284.8,7.4,-.079,red)
 cafe(west,-1570.3,-284.3,8.6,-.074,mustard)
 cafe(west,-1561.1,-282,8.45,-.087,blue)
 cafe(west,-1547.8,-287.9,12,-.073,red)
 cafe(west,-1534,-280.6,9.6,-.24,blue)
 for(let i=0;i<4;i++)cafe(west,-1553+i*4.44,-276.4-i*.19,4.19,0,[red,mustard,blue,red][i],true)
 for(let i=0;i<4;i++)terrace(west,-1586+i*4.65,-268-i*1.75,i%2?red:cream)
 terrace(west,-1529,-273,red)
 terrace(west,-1524,-273.5,cream)
 for(const [x,z] of [[-1583,-259.8],[-1577,-260.7],[-1554,-264.3],[-1549,-265.1]])bench(west,x,z,.14)
 for(let i=0;i<4;i++)bench(west,-1541+i*7.1,-260+i*6.84,-.77)
 for(const [x,z] of [[-1580,-261],[-1557,-264.3],[-1546,-265.4],[-1532,-257],[-1524,-249],[-1514,-238],[-1528,-268]])planter(west,x,z)
 for(const [x,z] of [[-1588,-261],[-1574,-264],[-1550,-269.7],[-1536,-261],[-1520,-245.1],[-1512,-237.4],[-1503,-229.2]])lamp(west,x,z)
 cafe(east,23,21,12.8,-2.673,red)
 cafe(east,37,14.3,12,-2.673,blue)
 cafe(east,49,9.4,9,-2.673,mustard)
 cafe(east,-48,51.4,14,-2.673,blue)
 for(let i=0;i<5;i++)terrace(east,15+4.3*i,15.4-i*2.17,i%2?cream:blue)
 for(let i=0;i<4;i++){
 const x=12+9*i,z=15.1-.507*x
 bench(east,x,z,-2.67);lamp(east,x+2,z-.4);planter(east,x+4,z-1.7)
 }
 bench(east,-37.2,39,-2.67);lamp(east,-34,37.9);planter(east,-39.4,40.4)
// Small clusters of umbrella-shaped plane trees border the square.
 for(const [x,z,h] of [[-1535,-270,7],[-1520,-264,5],[-1526,-268,7],[-1558,-276,8],[-1585,-277,8],[-1511,-269,8],[-1540,-284,7],[-1590,-265,8]]){
 west.cyl(0x714931,x,1.2+h*.3,z,.52,h*.63)
 for(let j=0;j<4;j++){
 const a=j*2.4
 west.piece(globe,[0x719341,0x437040,0x97ac3d,0x537c3a][j],x+Math.sin(a)*1.61,h+j*.51,z+Math.cos(a)*1.56,5.84,4.82,5.17)
 }
 }
 const a=new T.Group(),b=new T.Group()
 west.finish(a,true);east.finish(b,true)
 scene.add(a,b)
 return (x:number)=>{a.visible=x< -1070;b.visible=x> -460}
}
