import {dt,angle,clamp,vehicles} from '../config'
import {toRoute,currentSpeed} from '../world/route'
import type {MapData} from '../world/mapData'
import type {BotKind,SimOptions,SimState,SimInput,RunResult} from './types'
import {createSim,stepSim} from './sim'

export function createBot(kind:BotKind,o:SimOptions,map:MapData):(s:SimState)=>SimInput{
 let seed=o.seed>>>0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+.5)/4294967296
 const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random())
 const novice=kind==='novice',r=map.route
 const turn=toRoute(map,r.turn[0],r.turn[1]),finish=toRoute(map,r.finish[0],r.finish[1])
 const points=novice?[]:[{along:1341,side:0},{along:1386,side:-8},{along:1411,side:-2}]
 const history=new Float64Array(Math.round((novice?.42:.22)/dt))
 let n=0,lift=false,turned=false,index=0,error=0,next=0
 const input:SimInput={steer:0,lift:false,liftPressed:false,throwPressed:false}
 return s=>{
 while(index<points.length&&s.along>=points[index].along)index++
 if(Math.hypot(s.along-turn.along,s.side-turn.side)<22||s.along>=turn.along)turned=true
 const target=points[index]??(turned?finish:turn)
 const wanted=Math.atan2(target.side-s.side,target.along-s.along)
 if(s.time>=next){error=novice?.07*normal():0;next=s.time+1.2}
 const k=currentSpeed(map,s.along,4+2*(Math.min(8,o.runNumber)-1)/7)*vehicles[o.vehicle].current
 const a=r.currentDir[0]*r.along[0]+r.currentDir[1]*r.along[1]
 const b=r.currentDir[0]*r.left[0]+r.currentDir[1]*r.left[1]
 const correction=novice?0:Math.asin(clamp(k*(a*Math.sin(wanted)-b*Math.cos(wanted))/s.speed,-.6,.6))
 input.steer=kind==='straight'?0:clamp(6*angle(s.heading-wanted-correction-error),-1,1)
 const prediction=history[n]+normal()*(novice?.11:.03)
 history[n]=s.height+.35*s.vy;n=(n+1)%history.length
 let goal=.58
 const prior=lift
 if(prediction<goal-.05)lift=true
 if(prediction>goal+.05)lift=false
 if(kind==='alwaysLift'||kind==='neverLift')lift=kind==='alwaysLift'
 input.lift=lift;input.liftPressed=lift&&!prior
 return input
 }
}
export function runBot(kind:BotKind,o:SimOptions,map:MapData):RunResult{
 const s=createSim(o,map),bot=createBot(kind,o,map)
 let closestToFinish=Infinity
 while(s.status==='riding'&&s.time<260){
 stepSim(s,bot(s),dt)
 closestToFinish=Math.min(closestToFinish,Math.hypot(s.x-map.route.finish[0],s.z-map.route.finish[1]))
 }
 return {status:s.status==='riding'?'timeout':s.status,time:s.time,simit:s.simit,crashes:s.crashes,closestToFinish}
}
