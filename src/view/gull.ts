import * as T from 'three'
import {Sculpt,group,mix,type Point} from './sculpt'

const ice=0xfffdf1,slate=0xaabaca,ink=0x152239,beak=0xffaa1c
const torso=new Sculpt()
 .ball(ice,0,.102,0,.088,.087,.185,[.13,0,0],18)
 .ball(slate,0,.134,-.04,.092,.073,.171,[.13,0,0],16)
 .ball(ice,0,.144,-.183,.073,.014,.106,[.18,0,0])
 .ball(ice,0,.148,.109,.072,.092,.076)
for(const i of [-1,1]){
 torso.rod(beak,[i*.038,.082,-.006],[i*.04,.008,.015],.008)
 torso.ball(beak,i*.043,.009,.037,.022,.009,.039,[0,.13*i,0])
}
const face=new Sculpt()
 .ball(ice,0,.056,.044,.077,.076,.084,undefined,18)
 .ball(beak,0,.043,.141,.038,.020,.074,[.04,0,0])
 .ball(0xc6670b,0,.029,.142,.032,.012,.062)
 .ball(0xd9391e,0,.032,.191,.019,.013,.017)
for(const i of [-1,1]){
 face.ball(0xffc037,i*.058,.067,.084,.024,.028,.025)
 face.ball(ink,i*.067,.068,.085,.018,.021,.02)
 face.ball(0xffffff,i*.079,.075,.088,.005,.006,.005)
 face.rod(ink,[i*.066,.099,.068],[i*.055,.087,.106],.004,.008,6)
}
const wing=new Sculpt()
 .loft(slate,[[.042,.019,.065],[.09,.03,.11],[.258,.026,.087,0,.022],[.353,.02,.074,0,.079],[.45,.017,.082,0,.02],[.51,.012,.078,0,-.034],[.58,.007,.054,0,-.074],[.64,.001,0,0,-.122]],12,.76)
for(let i=0;i<9;i++){
 const a=.419+i*.023, l=.128-i*.008
 const z=-.047-i*.015
 wing.ball(i<4?0xe8ebed:ink,0,a,z,.01,.024,l,[.52,0,0],7)
 wing.ball(ice,0,a+.049,z-l*.86,.008,.018,.017,undefined,6)
}
const root=new T.Group()
const body=torso.mesh(root),head=face.mesh(root),blade=wing.mesh(root)
export function gull(parent:T.Object3D){
 const g=group(parent)
 g.add(body.clone())
 const h=head.clone();g.add(h);h.position.set(0,.163,.102);h.scale.setScalar(1.22)
 const ws=[blade.clone(),blade.clone()];g.add(...ws)
 function flap(time:number,open:number,effort=1,peck=0){
 const phase=time*12.8
 const angle=mix(.16,Math.sin(phase)*.61,effort)
 for(let i=0;i<2;i++){
 const w=ws[i],s=i?1:-1
 w.position.set(s*.043,.155,.015)
 w.rotation.set(mix(-1.24,.01,open),s*mix(.08,.04,open),s*mix(-.31,-Math.PI/2+angle,open),'YXZ')
 w.scale.set(1,mix(.36,1,open),mix(.64,1,open))
 }
 h.rotation.set(-.06+peck*1.35,.26*Math.sin(time*3),.09*Math.cos(time*4))
 h.position.y=.163-peck*.054
 }
 return {g,h,flap}
}

export function distantGulls(scene:T.Scene){
 const shape=new Sculpt()
 for(const side of [-1,1]){
 const a:Point=[side*.31,.09,0],b:Point=[side*.69,-.01,-.06]
 shape.rod(ice,[0,0,0],a,.07,.052,4).rod(slate,a,b,.049,.007,4)
 }
 shape.ball(ice,0,0,0,.09,.072,.22,undefined,6)
 const birds=new T.InstancedMesh(shape.geometry(),body.material,40),pivot=new T.Object3D()
 birds.frustumCulled=false;scene.add(birds)
 return (t:number)=>{
 for(let i=0;i<40;i++){
 const a=t*.077+i*1.34
 pivot.position.set(-81-i*37+Math.cos(a)*37,8+i%11*1.9+Math.sin(a*3)*2,-78-i*2+Math.sin(a)*75)
 pivot.rotation.set(0,-a,.32*Math.cos(a));pivot.scale.setScalar(1.7);pivot.updateMatrix()
 birds.setMatrixAt(i,pivot.matrix)
 }
 birds.instanceMatrix.needsUpdate=true
 }
}
