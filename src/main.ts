import * as T from 'three'
import {prototype} from './core/prototype'
import {Controls} from './core/controls'
import {FixedClock} from './core/clock'
import {createSim,stepSim} from './sim/sim'
import {createBot} from './sim/bots'
import {dt} from './config'
import {loadMap} from './world/mapData'

const map=await loadMap(),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.06,7000)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
document.body.append(renderer.domElement)
const update=prototype(scene,map,camera)
const options={seed:42,vehicle:'foil',runNumber:1,hazards:false} as const
let s=createSim(options,map),bot=createBot('expert',options,map),manual=false
const controls=new Controls(renderer.domElement,c=>{if(c==='KeyR'){s=createSim(options,map);return true}return false},()=>{})
const clock=new FixedClock()
let last=performance.now()
function render(){update(s,controls.input.lift);renderer.render(scene,camera)}
function frame(t:number){
 if(!manual){clock.tick((t-last)/1000,()=>{stepSim(s,controls.read(),dt);controls.consume()});render()}
 last=t;requestAnimationFrame(frame)
}
Object.assign(window,{grey:{
 reset(){manual=true;s=createSim(options,map);bot=createBot('expert',options,map);controls.release()},
 advance(n:number,expert=false){
 for(let k=0;k<n;k++){stepSim(s,expert?bot(s):controls.read(),dt);controls.consume()}
 render();return {along:s.along,side:s.side,status:s.status,t:s.time,h:s.height,vy:s.vy,heading:s.heading,crashes:s.crashes}
 }
}})
document.getElementById('boot')!.remove();render();Object.assign(window,{__READY__:true});requestAnimationFrame(frame)
