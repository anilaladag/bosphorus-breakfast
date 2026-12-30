import * as T from 'three'
import {group,Sculpt,rnd,Spring,tau,mix,type Point,matte} from './sculpt'
import {bread,tray} from './bakery'
import {gull} from './gull'
import type {Frame} from '../core/frame'
import {clamp,diveLead} from '../config'

const skin=0xc47b50,skinLight=0xe69e6d,tan=0xbba275,dark=0x272638,pants=0xd5bd90,linen=0xfff5d9,coral=0xf5472b,orange=0xff7750,slate=0x213849
function legs(root:T.Group){
 const boots=new Sculpt(),knees=new T.Group()
 root.add(knees)
 for(const i of [-1,1]){
 const a=i*.09,b=i*.31
 const r:Point=[0,i*.3-.8,0]
 boots.ball(skin,a,.045,b,.057,.05,.074)
 boots.ball(skinLight,a-.037,.035,b+.025,.078,.043,.123,r)
 boots.ball(skinLight,a,.098,b,.043,.103,.052)
 for(let j=0;j<5;j++)boots.ball(skinLight,a-.1+.015*j,.023,b+.058+j*.014,.015,.017,.023,r,8)
 const knee:Point=[a-.115,.436,b+.07]
 const thigh:Point=[a*.75,.747,.062*i-.01]
 const leg=new Sculpt()
 leg.rod(skinLight,[a,.111,b],knee,.045,.079)
 leg.ball(skinLight,a-.061,.313,b+.045,.068,.125,.069,[.09,0,.21])
 leg.rod(tan,[a-.051,.30,b+.038],[a-.074,.364,b+.048],.089,.091)
 leg.rod(pants,[a-.06,.314,b+.042],knee,.086,.099)
 leg.rod(0xeed4a2,[a-.045,.304,b+.039],[a-.06,.341,b+.044],.091,.093)
 leg.ball(pants,...knee,.102,.102,.106)
 leg.rod(pants,knee,thigh,.102,.128,14)
 leg.ball(pants,...thigh,.128,.13,.14)
 leg.stroke(tan,.006,[[a-.03,.342,b+i*.105],[knee[0]+.014,.448,knee[2]+i*.1],[a+.017,.69,i*.26]],9)
 leg.mesh(knees,true)
 }
 boots.mesh(root,true)
 return knees
}
function torso(body:T.Group){
 const top=new Sculpt()
 top.loft(linen,[[-.148,0],[-.143,.28,.201,0,-.01],[-.118,.284,.203,0,-.01],[-.056,.257,.198],[.04,.225,.174],[.10,.204,.136],[.40,.223,.136],[.499,.227,.113],[.54,.133,.099],[.54,0]],24,.81)
 top.loft(coral,[[.082,0],[.08,.193,.134],[.095,.21,.144],[.224,.217,.153],[.361,.233,.16],[.467,.239,.133],[.509,.206,.107],[.54,.111,.069],[.544,0]],24,.76)
 for(const y of [.16,.328]){
 const w=y<.2?.222:.233,d=y<.2?.152:.16
 top.loft(slate,[[y-.026,w-.008,d-.008],[y-.021,w,d],[y+.019,w,d],[y+.023,w-.003,d-.007]],24,.76)
 top.box(0x182331,0,y,.162,.092,.056,.023)
 top.box(0x7e827b,0,y,.175,.048,.028,.009)
 }
 for(const i of [-1,1]){
 top.ball(orange,i*.174,.478,0,.071,.079,.112,[0,.23*i,0])
 top.stroke(0xc12e27,.009,[[.142*i,.091,-.128],[.179*i,.3,-.121],[.198*i,.471,-.094],[.165*i,.529,-.069]],9)
 top.stroke(0xffc899,.006,[[.152*i,.096,-.126],[.183*i,.28,-.119],[.204*i,.466,-.083]],8)
 top.box(0xffecbd,.125*i,.415,-.132,.067,.036,.012,[0,-i*.32,.09*i])
 }
 top.box(slate,0,.29,.149,.017,.379,.017)
 top.ball(linen,0,.534,0,.149,.053,.113)
 top.rod(skin,[0,.495,0],[0,.693,.025],.079,.083)
 top.mesh(body,true)
}
function hair(body:T.Group){
 const head=group(body,0,.576,.019)
 const face=new Sculpt()
 face.loft(skinLight,[[.004,.02,.04,0,.065],[.024,.077,.078,0,.04],[.079,.117,.11,0,.02],[.16,.127,.126],[.247,.12,.111],[.294,.076,.059],[.313,.01]],24)
 face.ball(skinLight,0,.105,.128,.036,.034,.055)
 face.ball(dark,0,.197,-.042,.14,.152,.131,undefined,18)
 for(const i of [-1,1]){
 face.ball(skinLight,i*.124,.113,-.012,.028,.044,.025)
 face.ball(skin,i*.132,.11,-.001,.019,.029,.019)
 face.ball(0xfffae0,i*.047,.143,.113,.031,.032,.022)
 face.ball(0x30212a,i*.032,.078,.13,.048,.015,.023,[.06,.03,-i*.26])
 face.ball(0x221e23,i*.05,.143,.132,.017,.022,.013)
 face.ball(0xffffee,i*.042,.149,.144,.004,.004,.003)
 face.ball(dark,i*.052,.19,.117,.036,.009,.011,[0,.25*i,-.06*i])
 face.ball(dark,i*.12,.17,.034,.019,.068,.025)
 }
 face.stroke(0x682a21,.006,[[-.043,.083,.119],[0,.065,.133],[.044,.081,.12]],10)
 for(let i=0;i<35;i++){
 const a=i*2.399,z=Math.cos(a),r=.109+(.5-rnd(i))*.023
 const y=.18+.105*rnd(i*7)+.059*z
 face.ball([0x271f29,0x30232a,0x462e26][i%3],r*Math.sin(a),y,r*z-.012,.047,.055,.055,[0,a,0],9)
 }
 face.mesh(head,true)
 head.scale.set(1.35,1.21,1.35)
 const cap=new Sculpt()
 cap.lathe(0x247c89,0,.191,0,[[.151,0],[.155,.055],[.141,.12],[.101,.154],[0,.158]],24)
 cap.ring(0x1c5761,0,.218,0,.157,.017)
 cap.ball(0x247c89,0,.221,.135,.145,.026,.105)
 const fisherman=cap.mesh(head,true)
 fisherman.scale.set(1.13,1.22,1.12);fisherman.position.y=-.05
 const straw=new Sculpt()
 straw.lathe(0xe0b463,0,.194,0,[[.14,-.01],[.233,-.026],[.24,-.015],[.145,.02],[.131,.137],[.097,.152],[0,.152]],32)
 for(let j=0;j<8;j++)straw.ring(0xbc8a42,0,.214-j*.005,0,.15+j*.012,.002)
 straw.lathe(0xb83826,0,.22,0,[[.148,0],[.144,.04]],28)
 const hat=straw.mesh(head,true)
 hat.scale.set(1.12,1.2,1.14);hat.position.y=-.042
 return {head,hat,fisherman}
}
function arm(body:T.Group,i:number){
 const up=group(body,i*.219,.46,.004)
 const hand=group(up,i*.255,-.07,.018)
 const sleeve=new Sculpt()
 sleeve.ball(linen,i*.019,0,0,.094,.082,.083)
 sleeve.rod(linen,[i*.02,.003,0],[i*.248,-.069,.017],.085,.065)
 sleeve.rod(0xe6dbbd,[i*.162,-.038,.009],[i*.244,-.064,.014],.079,.078)
 sleeve.rod(linen,[i*.192,-.045,.008],[i*.235,-.061,.013],.081,.08)
 sleeve.ball(skinLight,i*.249,-.068,.017,.06,.055,.051)
 sleeve.mesh(up,true)
 const fore=new Sculpt()
 fore.rod(skinLight,[0,0,0],[i*.226,-.01,.007],.053,.031,12)
 fore.ball(skinLight,i*.065,0,.004,.091,.05,.046)
 fore.ball(skinLight,i*.261,-.008,.005,.071,.026,.045)
 fore.ball(skinLight,i*.26,-.015,.051,.049,.013,.016,[0,-.53*i,0],8)
 for(let k=0;k<4;k++)fore.ball(skinLight,i*(.324-.012*Math.abs(k-2)),-.015,k*.02-.026,.041,.012,.011,[0,.06*i*(2-k),-.12*i],8)
 fore.mesh(hand,true)
 return {up,hand}
}
function boards(root:T.Group){
 const sky=group(root),ski=group(root)
 const base=new Sculpt()
 base.loft(0xf5eed7,[[-.074,0],[-.071,.195,.753],[-.048,.253,.832],[-.022,.272,.858],[.018,.271,.843],[.036,.22,.778],[.037,0]],32,.7)
 base.loft(0x2a494b,[[.033,.201,.677],[.041,.206,.675],[.043,0]],28,.7)
 base.box(slate,0,-.454,-.42,.038,.87,.095)
 base.ball(slate,0,-.888,-.405,.056,.069,.306)
 base.ball(0x112632,0,-.89,-.144,.411,.023,.088)
 base.ball(0x112632,0,-.861,-.748,.234,.017,.068)
 base.mesh(sky,true)
 const tint=new T.MeshStandardMaterial({color:0xef9f31,roughness:.66})
 new Sculpt().loft(0xffffff,[[-.042,.264,.847],[-.014,.277,.863],[.01,.275,.852]],32,.7).mesh(sky,false,tint)
 const jet=new Sculpt()
 jet.loft(slate,[[-.37,.12,1],[-.065,.61,1.5],[.142,.632,1.61],[.241,.59,1.56],[.25,0]],32,.67)
 jet.loft(0x1c9999,[[.181,.648,1.607],[.278,.61,1.56],[.458,.534,.762,0,.735],[.743,.36,.52,0,.7],[.76,0]],24,.77)
 jet.loft(0xe1eee4,[[.261,.51,.535,0,.88],[.712,.41,.484,0,.83],[.791,.308,.29,0,.7],[.81,0]],22,.71)
 jet.ball(slate,0,.479,-.469,.288,.179,.756,undefined,20)
 jet.ball(0x14202d,0,.746,.503,.326,.199,.24)
 jet.rod(slate,[-.391,.908,.454],[.391,.908,.454],.042)
 for(const i of [-1,1])jet.ball(0xffe2a1,.429*i,.511,1.026,.061,.065,.169,[.2,-i*.48,0])
 jet.mesh(ski,true)
 return {sky,ski,tint}
}

export function rider(scene:T.Scene){
 const root=group(scene),mount=group(root),feet=group(root)
 const board=boards(mount)
 const knees=legs(feet)
 const body=group(feet),arms=[arm(body,-1),arm(body,1)]
 torso(body)
 const {head,hat,fisherman}=hair(body)
 const plate=group(body,0,1.061,.019),rings=tray(plate)
 const bite=new T.Mesh(bread(),matte)
 const birds=Array.from({length:4},()=>gull(plate))
 birds[0].h.add(bite);bite.rotation.x=1.38;bite.scale.setScalar(1.33);bite.position.set(0,-.023,.204)
 const shadow=new T.Mesh(new T.CircleGeometry(.75,30),new T.MeshBasicMaterial({color:0x082b30,transparent:true,opacity:.24,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.y=.48;scene.add(shadow)
 const warn=shadow.clone();warn.material=shadow.material.clone();warn.material.opacity=.57;scene.add(warn)
 const flying=Array.from({length:4},()=>{
 const loaf=new T.Mesh(bread(),matte);scene.add(loaf)
 return {mesh:loaf,t:3,axis:0,x:0,z:0,y:0,throw:false}
 })
 let thrown=0,loss=0,last=12,hit=0,surprise=0,sat=0,flee=0,miss=0,flap=0
 const lean=new Spring(0),bend=new Spring(0),delay=new Spring(0,8),pitch=new Spring(0,19),raise=new Spring(0),liftArm=new Spring(0),reach=new Spring(0)
 return (f:Frame,yaw:number,snap:boolean,visible:boolean)=>{
 const {s,save,time:t,dt}=f
 const jet=save.vehicle==='jetski',dock=f.phase==='dock'
 const hero=f.scene==='hero',close=hero||f.scene==='gulls'
 const x=s.x,z=s.z,alt=dock?.015:s.height
 root.visible=shadow.visible=visible
 if(snap){hit=surprise=thrown=loss=flee=miss=0;last=s.simit;sat=s.gullsOnTray;for(const obj of flying)obj.t=3}
 if(!visible){warn.visible=false;for(const obj of flying)obj.mesh.visible=false;return}
 let dive=3
 for(const d of s.dives)if(!d.done)dive=Math.min(dive,d.at-s.time)
 const danger=dive<=diveLead&&dive>=0
 for(const ev of f.events){
 switch(ev.type){
 case 'crash':case 'collision':hit=1;break
 case 'throw':thrown=1;break
 case 'throwRefused':surprise=1;break
 case 'gullMiss':miss=1;break
 case 'gullLand':flap=1;break
 case 'gullsScared':flee=1;break
 }
 }
 if(last>s.simit){
 for(let j=0;j<last-s.simit;j++){
 const obj=flying[loss++%4]
 obj.x=x;obj.z=z;obj.y=alt+1.923;obj.axis=yaw;obj.t=0;obj.throw=thrown>.97
 }
 }
 last=s.simit
 for(let j=0;j<flying.length;j++){
 const obj=flying[j],m=obj.mesh,u=obj.t
 m.visible=u<1
 if(m.visible){
 const side=obj.throw?-5.1:(j%2?1:-1)*2.1,forward=obj.throw?s.speed+1:6+j
 m.position.set(obj.x+u*(Math.cos(obj.axis)*side+Math.sin(obj.axis)*forward),obj.y+u*(obj.throw?3:1.3)-5.7*u*u,obj.z+u*(Math.cos(obj.axis)*forward-Math.sin(obj.axis)*side))
 m.rotation.set(8*u,4*u,6*u);m.scale.setScalar(obj.throw?1.65:1.25)
 obj.t+=dt
 }
 }
 if(s.gullsOnTray>0)sat=s.gullsOnTray
 if(s.status==='failed')flee=1-Math.min(1,f.elapsed)
 root.position.set(x,alt+.068+.012*Math.sin(t*6),z)
 root.rotation.y=yaw
 mount.rotation.x=pitch.to(clamp(-s.vy*.11-(f.lift?.041:0),-.18,.08),dt,snap)
 board.sky.visible=!jet;board.ski.visible=jet
 board.tint.color.setHex(save.board==='sesame'?0xf1a03e:save.board==='tulip'?0xcb3824:0x178f96)
 const roll=lean.to(-s.yawRate*.36+Math.sin(t*13)*surprise*.19,dt,snap)
 mount.rotation.z=.41*roll
 feet.position.set(0,jet?.383:.041,jet?-.218:0)
 feet.rotation.set(.36*mount.rotation.x,jet?.64:0,.26*roll)
 const crouch=bend.to(clamp((hero?.131:.036)+.042*(1-alt)+.032*Math.sin(t*2.5)-.049*s.vy+.19*hit+(danger?.082:0)+(jet?.075:0),-.027,.241),dt,snap)
 knees.scale.set(1.12,1-crouch/.84,1.035);body.scale.set(1.11,1,1.06);body.position.set(.014,.806-crouch,0)
 body.rotation.set(.12+crouch*.51+Math.sin(t*3.1)*.019,hero?.39:-.55,roll,'YXZ')
 head.rotation.set(-.1-crouch*.34,hero?1.29:.49+.33*Math.sin(t*1.6),-.6*roll)
 fisherman.visible=save.hat==='fisherman';hat.visible=save.hat==='straw'
 plate.rotation.set(-body.rotation.x+.024*Math.sin(5*t),-body.rotation.y,delay.to(-roll*.72,dt,snap)+.041*Math.sin(4*t))
 rings.count=s.simit
 rings.rotation.y=hero?-.76:f.scene==='gulls'?.31:f.phase==='title'?1.05:0
 bite.visible=close||s.gullsOnTray>0&&t%2.5<.75
 const up=raise.to(s.status==='arrived'?1:0,dt,snap)
 const hold=liftArm.to((jet||hit>.17||up>.1)?0:1,dt,snap)
 const spread=reach.to(jet?1:0,dt,snap)
 for(let j=0;j<2;j++){
 const side=j?1:-1
 const arm=arms[j],steady=j?0:hold
 const wave=Math.sin(t*4+j)*.125+Math.sin(t*17+j*3)*hit*.88
 arm.up.rotation.set(0,side*((hero?.46:-.18)-spread*.92),side*mix((hero?-.35:.04)+wave+up*1.36-roll*side-spread*.53,1.09,steady),'YXZ')
 arm.hand.rotation.z=side*mix(-.07+wave*.61+up*.34,1.419,steady)
 }
 shadow.position.set(x-.44,.082,z-.27)
 shadow.rotation.z=-yaw+Math.PI/2
 warn.visible=danger
 if(danger){warn.position.set(x,.089,z);warn.scale.setScalar((.6+2.4*dive/diveLead)/.75)}
 const count=s.gullsOnTray
 const departing=(flee>0||thrown>0)&&count===0
 for(let j=0;j<birds.length;j++){
 const bird=birds[j],g=bird.g
 g.visible=false
 if(j<count||departing&&j<sat){
 const u=departing?1-Math.max(flee,thrown):0
 g.visible=true
 const a=j===0?.281:j===1?-.268:.01
 g.position.set(a+(thrown>0?-5:2.4*(j===1?-1:1))*u,.032+.014*Math.sin(t*5+j)+u*3.2,.188)
 g.scale.setScalar(1.25)
 g.rotation.set(.08*Math.cos(t*5+j),j===0?-2.24:j===1?2.43:-.6,.061*Math.sin(t*4+j))
 const tease=f.scene==='hero'||f.scene==='gulls'
 if(hero){
 g.position.set(-.57,.48+.035*Math.cos(t*5),-.10)
 g.rotation.set(.03,1.56,-.08)
 g.scale.setScalar(1.63)
 }
 if(!hero){
 const top=s.simit>10?.403:s.simit>6?.273:s.simit?.153:.035
 g.position.y+=top-.028
 g.position.z=j===2?-.11:.085
 g.rotation.y=j===0?-2.55:2.32
 }
 const open=departing?1:tease&&j===0?.98:flap
 bird.flap(t+j,open,tease?.61:1,departing||tease?0:.92*Math.max(0,Math.sin(5.72*t+2*j))**3)
 }else if(j===count&&(danger||miss>0)){
 g.visible=true
 const u=danger?Math.max(0,dive/diveLead):0,v=danger?0:1-miss
 g.scale.setScalar(1.2);g.position.set(.14-u*3.2+v*3,.111+4*u*u+u*.5+v*1.8,.02+u*6+v*3)
 g.rotation.set(u*.63,Math.PI-.54-1.55*v,.3*u)
 bird.flap(t,dive<.39?1:.74,.83)
 }
 }
 hit=Math.max(0,hit-1.68*dt);surprise=Math.max(0,surprise-2.2*dt)
 thrown=Math.max(0,thrown-dt);miss=Math.max(0,miss-1.67*dt);flee=Math.max(0,flee-dt);flap=Math.max(0,flap-2.5*dt)
 }
}
