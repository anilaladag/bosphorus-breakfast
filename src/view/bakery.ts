import * as T from 'three'
import {Sculpt,matte,rnd,tau} from './sculpt'

// Twin rolls woven around a common centre, with toasted ridges and sesame.
let ring:T.BufferGeometry
export function bread(){
 if(ring)return ring
 const shape=new Sculpt()
 const seeds=new T.OctahedronGeometry(1)
 const rollRadius=.0475,twists=8
 for(const sign of [-1,1]){
 const path:T.Vector3[]=[]
 for(let i=0;i<80;i++){
 const a=tau*i/80,r=rollRadius+.006*Math.sin(twists*a)*sign
 path.push(new T.Vector3(r*Math.sin(a),.006*Math.cos(twists*a)*sign,r*Math.cos(a)))
 }
 const tube=new T.TubeGeometry(new T.CatmullRomCurve3(path,true),80,.012,8,true)
 const attr=tube.getAttribute('normal')
 const colors:number[]=[]
 const crust=new T.Color(0xb2480c),crumb=new T.Color(0xffbb4b)
 for(let i=0;i<attr.count;i++){
 const a=tau*Math.floor(i/9)/80
 const cross=attr.getY(i)*Math.cos(twists*a)+Math.sin(twists*a)*(attr.getX(i)*Math.sin(a)+attr.getZ(i)*Math.cos(a))
 const col=crust.clone().lerp(crumb,Math.max(0,.75-sign*cross))
 colors.push(col.r,col.g,col.b)
 }
 tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.add(tube,0xffffff)
 }
 for(let i=0;i<220;i++){
 const a=tau*rnd(i),b=tau*rnd(1000+i)
 const h=.012+.006*Math.abs(Math.sin(twists*a+b))
 const r=rollRadius+h*Math.cos(b),y=h*Math.sin(b)
 shape.add(seeds,i%4===0?0xecaf55:0xfff1cd,r*Math.sin(a),y,r*Math.cos(a),.0015,.0013,.0028,[a,b,rnd(i)*tau])
 }
 ring=shape.geometry()
 return ring
}
const mat=new T.Matrix4(),rotation=new T.Quaternion(),angles=new T.Euler(),pos=new T.Vector3(),size=new T.Vector3()
export function loaves(parent:T.Object3D,count=12){
 const mesh=new T.InstancedMesh(bread(),matte,count)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh)
 return mesh
}
export function place(mesh:T.InstancedMesh,i:number,x:number,y:number,z:number,rx=0,ry=0,rz=0,k=1){
 mat.compose(pos.set(x,y,z),rotation.setFromEuler(angles.set(rx,ry,rz)),size.setScalar(k))
 mesh.setMatrixAt(i,mat)
}
export function tray(parent:T.Object3D){
 const wood=new Sculpt()
 wood.lathe(0x9f5624,0,0,0,[[0,-.043],[.3,-.041],[.358,-.018],[.365,.02],[.34,.021],[.31,-.009],[0,-.01]],48)
 wood.ring(0xdf9c5a,0,.022,0,.353,.009,undefined,48)
 wood.ring(0x65391c,0,-.012,0,.359,.006,undefined,48)
 for(let i=1;i<12;i++)wood.ring(i%3?0xbd7336:0xe3a663,0,-.042,0,.025*i,.0018,undefined,40)
 wood.ring(0xffebc1,0,-.06,0,.103,.027)
 wood.mesh(parent,true).scale.set(1.43,1.23,1.43)
 const rings=loaves(parent)
 for(let i=0;i<12;i++){
 const row=i<6?0:i<10?1:2
 const count=6-row*2, j=i-(row===0?0:row===1?6:10)
 const x=(j-(count-1)/2)*.155
 place(rings,i,x,.113+row*.125,.041*row-.105,1.13+.046*Math.cos(i),.015*Math.sin(i),.08*Math.cos(i*7),1.23)
 }
 rings.instanceMatrix.needsUpdate=true
 return rings
}
