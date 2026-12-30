import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import type {Frame,Quality} from '../core/frame'
import type {MapData} from './mapData'
import {bridge} from './bridge'
import {texture} from './build'
import {skyDome} from './sky'
import {ocean} from './sea'
import {terrain} from './terrain'
import {landmarks} from './landmarks'

export async function createWorld(scene:T.Scene,map:MapData,renderer:T.WebGLRenderer){
 const loader=new T.TextureLoader()
 const material=(name:string)=>loader.loadAsync('./textures/'+name+'_color.webp').then(t=>texture(t))
 const [sky,hdr,plaster,planks,tile,stone,grass,marble,oak]=await Promise.all([
 loader.loadAsync('./sky/morning.webp'),new HDRLoader().loadAsync('./sky/morning.hdr'),
 material('painted_plaster_wall'),material('brown_planks_05'),material('clay_roof_tiles_02'),
 material('old_stone_wall_02'),material('leafy_grass'),material('marble_01'),material('oak_wood_planks')
 ])
 const surfaces={plaster,planks,tile,stone,grass,marble,oak}
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.72
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.type=T.PCFShadowMap
 sky.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 hdr.mapping=T.EquirectangularReflectionMapping
 skyDome(scene,sky)
 scene.environment=hdr;scene.environmentIntensity=1.21
 const fog=new T.FogExp2(0xd3dbe0,.00028)
 scene.fog=fog
 const sun=new T.DirectionalLight(0xffd9a8,3.2)
 sun.castShadow=true
 const shadow=sun.shadow
 Object.assign(shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:240})
 shadow.camera.updateProjectionMatrix()
 shadow.bias=-.00012;shadow.normalBias=.033;shadow.radius=1.25
 const hemi=new T.HemisphereLight(0xbfd8e6,0xb9a285,.91)
 const bounce=new T.DirectionalLight(0xffe8cb,1.23)
 bounce.position.set(-.75,.49,.55)
 scene.add(sun,sun.target,hemi,bounce)
 const sea=ocean(scene,map,sky)
 const city=terrain(scene,map,surfaces)
 const traffic=bridge(scene,map)
 landmarks(scene,map,surfaces)
 const sunDir=new T.Vector3(.844,.222,.488).normalize()
 const look=new T.Vector3()
 const cool=new T.Color(0xd3dbe0),warm=new T.Color(0xf3e0ca)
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
 sun.intensity=3.2-(f.s.options.runNumber>=3?.25*(1+Math.sin(.28*f.time)):0)
 sea(f,camera);traffic(f.time)
 }
}
