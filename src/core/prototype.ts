import * as T from 'three'
import type {MapData} from '../world/mapData'
import {toWorld} from '../world/route'
import type {SimState} from '../sim/types'
export function prototype(scene:T.Scene,map:MapData,camera:T.PerspectiveCamera){
 scene.background=new T.Color(0x96c8e5)
 scene.add(new T.HemisphereLight(0xffffff,0xaec6ba,1.9))
 const sun=new T.DirectionalLight(0xffe0c5,2.5);sun.position.set(12,8,5);scene.add(sun)
 const box=new T.BoxGeometry()
 function add(geo:T.BufferGeometry,color:number,x:number,y:number,z:number,w=1,h=1,d=1){
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m
 }
 add(box,0x126570,0,-.51,0,10000,1,10000)
 for(const p of Object.values(map.land)){
 const g=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-Math.PI/2);add(g,0x758557,0,1.2,0)
 }
 const m=new T.InstancedMesh(box,new T.MeshLambertMaterial(),map.buildings.length),obj=new T.Object3D()
 map.buildings.forEach(([x,z,w,d,a,h],i)=>{
 obj.position.set(x,h*.5,z);obj.rotation.y=a;obj.scale.set(w,h,d);obj.updateMatrix()
 m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color([0xc79f77,0xeddccb,0xb46950][i%3]))
 });scene.add(m)
 const [x,z]=map.bridge.deckStart,[u,v]=map.bridge.deckEnd,yaw=Math.atan2(u-x,v-z)
 add(box,0xb8c0c9,(x+u)/2,64,(z+v)/2,33,3,Math.hypot(u-x,v-z)).rotation.y=yaw
 for(const [a,b] of map.bridge.towers)for(const side of [-16,16])add(box,0xaab1ad,a+side*Math.cos(yaw),82,b-side*Math.sin(yaw),5,165,5)
 add(box,0xeddcc4,-1496,13,-249,25,26,22)
 for(const x of [-1488,-1504])add(box,0xfaf1de,x,21,-242,2,42,2)
 for(const b of map.route.bands)for(let i=0;i<65;i++){const p=toWorld(map,b.center+i*37%b.width-b.width/2,i*53%180-90);add(box,0x80bbba,p.x,0,p.z,.18,.02,12).rotation.y=-.925}
 const rider=add(new T.CapsuleGeometry(.26,1.18),0xf05032,0,0,0),board=add(box,0xfff4de,0,0,0,.49,.11,1.7)
 return (s:SimState,lift:boolean)=>{
 const a=Math.atan2(map.route.along[0],map.route.along[1])+s.heading,x=Math.sin(a),z=Math.cos(a)
 rider.position.set(s.x,s.height+1,s.z);board.position.set(s.x,s.height+.08,s.z);board.rotation.set(lift?-.11:.03,a,0,'YXZ')
 camera.position.set(s.x-x*5.2,2.7+.35*s.height,s.z-z*5.2);camera.lookAt(s.x+x*12,2.2,s.z+z*12)
 }
}
