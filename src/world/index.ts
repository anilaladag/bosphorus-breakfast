import {waterfront} from './quay'
import * as T from 'three'
import type {Frame,Quality} from '../core/frame'
import type {MapData} from './mapData'
import {bridge} from './bridge'
import {cloth,random} from './build'
import {skyDome} from './sky'
import {ocean} from './sea'
import {terrain} from './terrain'
import {landmarks} from './landmarks'

export async function createWorld(scene:T.Scene,map:MapData,renderer:T.WebGLRenderer){
 const rand=random(42)
 function swatch(base:string,lines=false){
 return cloth(256,256,c=>{
 c.fillStyle=base;c.fillRect(0,0,256,256)
 for(let i=0;i<1800;i++){
 c.fillStyle=i%2?'#1e354414':'#fff9d71e'
 c.fillRect(rand()*256,rand()*256,1+rand()*6,rand()*2)
 }
 if(lines)for(let y=0;y<256;y+=16){
 c.fillStyle='#39232938';c.fillRect(0,y,256,2)
 c.fillStyle='#ffc77578';c.fillRect(0,y+2,256,1)
 }
 })
 }
 const surfaces={plaster:swatch('#ffeecc'),planks:swatch('#ca6942',true),tile:swatch('#f25228',true),stone:swatch('#cb9974'),grass:swatch('#efdc95'),marble:swatch('#ffddad'),oak:swatch('#dc9452',true)}
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.72
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.type=T.PCFShadowMap
 const clouds=skyDome(scene)
 const fog=new T.FogExp2(0xffc896,.00028)
 scene.fog=fog
 const sun=new T.DirectionalLight(0xffdfa0,2.2)
 sun.castShadow=true
 const shadow=sun.shadow
 Object.assign(shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:240})
 shadow.camera.updateProjectionMatrix()
 shadow.bias=-.00012;shadow.normalBias=.033;shadow.radius=1.25
 const hemi=new T.HemisphereLight(0xadcbea,0xf8b69c,1.03)
 const bounce=new T.DirectionalLight(0xffdbad,.87)
 bounce.position.set(-.75,.49,.55)
 const rim=new T.DirectionalLight(0xffda86,2.13)
 rim.position.set(-1,.24,-.34)
 scene.add(sun,sun.target,hemi,bounce,rim)
 const sea=ocean(scene,map)
 const city=terrain(scene,map,surfaces)
 const quay=waterfront(scene)
 const traffic=bridge(scene,map)
 landmarks(scene,map,surfaces)
 const sunDir=new T.Vector3(.844,.222,.488).normalize()
 const look=new T.Vector3()
 const cool=new T.Color(0xffc896),warm=new T.Color(0xffd992)
 let quality:Quality|undefined
 return (f:Frame,camera:T.PerspectiveCamera)=>{
 if(quality!==f.save.quality){
 quality=f.save.quality
 const size=quality==='high'?2048:1024
 if(shadow.mapSize.x!==size&&shadow.map){
 shadow.map.dispose();shadow.map=null
 }
 shadow.mapSize.set(size,size)
 renderer.shadowMap.enabled=quality!=='smooth'
 city(quality)
 }
 const p=camera.position
 camera.getWorldDirection(look)
 fog.color.copy(cool).lerp(warm,Math.max(0,look.dot(sunDir))**3)
 const snap=90/shadow.mapSize.x
 sun.target.position.set(Math.round((p.x+look.x*13)/snap)*snap,3,Math.round((p.z+look.z*13)/snap)*snap)
 sun.position.copy(sun.target.position).addScaledVector(sunDir,116)
 sun.intensity=3.4-(f.s.options.runNumber>=3?.25*(1+Math.sin(.28*f.time)):0)
 quay(p.x);clouds(camera);sea(f,camera);traffic(f.time)
 }
}
