import * as T from 'three'
import {Sculpt,group,rnd,mix,tau,type Point} from './sculpt'

const cream=0xffedca,ink=0x201b28
const outfits=[0x17687b,0xdd9231,0x52928c,0xc14539,0x49749b,0xd99050,0x315363,0x67a882,0xb1563f,0x2e9093,0xe16345,0xf5ac34]
const skins=[0xd38f68,0xfeb281,0xe5a073,0xbd7052,0xd99068,0xfbb085,0xf2ad73,0xa85c3c,0xf4b084,0xec9b6c,0xba7051,0xf3a46f]
const hair=[0x32222a,0x703a29,0xb4a18e,0x3b2623,0x34242a,0x853935,0xcebaa2,0x352324,0x4e302b,0xd4c7ad,0x3a2520,0x643523]
const beard=[0,2,4,6,9,10]
const ladies=[1,3,5,7,8,11]
const wrap=[3,8]
const eyeglasses=[0,3,6,9]
const tall=[1,.95,1.07,.97,1.04,.95,1.14,1.11,.94,.97,.84,.87]
const width=[1.07,.89,.99,.93,1.11,1.01,1.06,.87,.96,1.04,.95,.82]

function headShape(i:number){
 const complexion=skins[i],haircut=hair[i]
 const face=new Sculpt(),female=ladies.includes(i),senior=[2,6,9].includes(i)
 face.loft(complexion,[[-.227,.021,.03,0,.047],[-.215,.089,.095,0,.041],[-.164,.162,.145,0,.018],[-.087,.211,.189,0,.006],[.025,.232,.207],[.141,.211,.19],[.211,.153,.153],[.263,.023,.012]],18)
 face.ball(complexion,0,-.05,.205,female?.034:.055,female?.031:.043,female?.034:.059,undefined,10)
 face.ball(0xed875d,0,-.052,.21,female?.032:.047,.02,.028,undefined,8)
 for(const side of [-1,1]){
 const x=side*.089
 face.ball(complexion,side*.224,-.018,-.001,.047,.069,.034,undefined,8)
 if(female)face.ball(0xffbd46,side*.234,-.08,.009,.018,.027,.018,undefined,7)
 face.ball(complexion,side*.121,-.068,.133,.081,.065,.06,undefined,10)
 face.ball(0xfffcf1,x,.019,.188,.045,.046,.023,[0,.28*side,0],12)
 face.ball(i%3===0?0x27666a:0x643628,x*.95,.018,.207,.026,.033,.015,undefined,11)
 face.ball(ink,x*.91,.019,.218,.019,.023,.009,undefined,9)
 face.ball(0xfffcf2,x*.91-.009,.033,.227,.008,.008,.005,undefined,7)
 if(female)face.stroke(haircut,.008,[[x-.043*side,.049,.211],[x+.009*side,.068,.182],[x+.06*side,.045,.156],[x+.072*side,.058,.141]],7,4)
 if(eyeglasses.includes(i)){
 face.ring(i===0?0x232130:0x754925,x,.018,.222,.073,.009,[0,.22*side,0],15)
 face.rod(0x74482c,[side*.158,.048,.206],[side*.228,.032,0],.007)
 }
 if(senior){
 face.stroke(haircut,.004,[[x*1.58,.007,.155],[x*1.82,.01,.141],[x*1.86,.008,.128]],5,4)
 }
 }
 if(eyeglasses.includes(i))face.rod(0x754925,[-.02,.017,.239],[.02,.017,.239],.009)
 if(beard.includes(i)){
 if(i===2||i===10||i===6){
 for(const side of [-1,1])face.ball(haircut,side*.153,-.137,.093,.063,.137,.101,[0,.1,-side*.43],10)
 face.ball(haircut,0,-.232,.079,.153,.078,.125,undefined,11)
 }
 for(const side of [-1,1]){
 face.ball(haircut,side*.054,-.09,.201,.078,.023,.029,[0,.25*side,-.29*side],12)
 }
 }
 if(wrap.includes(i)){
 const scarf=i===3?0xedaf4e:0x368894
 face.ball(scarf,0,.026,-.108,.268,.301,.212,undefined,14)
 for(const j of [-1,1]){
 face.ball(scarf,.109*j,.177,.086,.169,.074,.137,[0,j*.23,-.49*j])
 face.ball(scarf,.216*j,-.112,-.04,.068,.244,.163,[0,0,j*.032])
 for(let k=0;k<4;k++)face.ball(cream,(.074+k*.049)*j,.238-k*.038,.19-k*.031,.013,.013,.014,undefined,6)
 }
 face.ball(scarf,0,-.256,-.021,.246,.12,.212)
 }else{
 const hat=[2,4,9,10,11].includes(i)
 face.ball(haircut,0,hat?.035:.089,hat?-.053:-.091,hat?.221:.24,hat?.143:.203,hat?.164:.192,undefined,14)
 if(female)face.ball(haircut,0,-.036,-.16,.25,.291,.154)
 for(let j=0;j<14;j++){
 const a=tau*j/14,z=Math.cos(a)
 const y=hat?.058+z*.032:.128+z*.066+(i===5||i===7?.06:0)+rnd(j*i)*.037
 const size=hat?.046:i===7?.105:.071
 face.ball(haircut,.178*Math.sin(a),y,.144*z-.007,size,size*1.07,size*1.32,[0,a,.35],8)
 }
 if(female){
 for(let j=0;j<6;j++)face.ball(haircut,(j%2?1:-1)*(.213+.02*rnd(i+j)),.029-.084*j,.015-.032*j,.048,.138,.079,[0,0,.21*Math.sin(j)],9)
 if(i===5)face.ball(haircut,0,.344,-.064,.129,.106,.131)
 }
 }
 if(i===2||i===10){
 const hat=i===2?cream:0xc43627
 face.lathe(hat,0,.145,0,[[.271,.014],[.262,.077],[.194,.148],[0,.164]],18)
 face.ball(hat,0,.161,.161,.213,.029,.171,undefined,11)
 }
 if(i===4||i===9){
 const cap=i===4?0x935332:0x103e5d
 face.ball(cap,.008,.21,.001,.28,.145,.263,[0,0,.168],14)
 face.lathe(cap,0,.129,0,[[.247,0],[.264,.017],[.252,.065]],20)
 }
 if(i===11){
 face.lathe(0xffc659,0,.183,0,[[.216,-.01],[.34,-.03],[.346,0],[.218,.047],[.182,.142],[0,.18]],20)
 face.lathe(0xb54931,0,.225,0,[[.22,0],[.209,.042]],19)
 }
 return face
}
export function guest(parent:T.Object3D,i:number,x:number,z:number){
 const side=Math.sign(x)
 const seat=group(parent,x,0,z)
 const pivot=group(seat,0,.504,0)
 const middle=i<6,near=i>9
 seat.rotation.y=middle?-side*.18:-side*(near?.89:.67)
 const shirt=outfits[i],tone=skins[i],hairColor=hair[i]
 const chair=new Sculpt()
 for(const j of [-1,1]){
 chair.rod(0x623617,[.184*j,.017,-.165],[.193*j,.996,-.208],.029,.028,6)
 chair.rod(0x734331,[.185*j,.017,.164],[.183*j,.46,.163],.031,.029,6)
 chair.rod(0x22364a,[.096*j,.521,0],[.129*j,.445,.354],.107,.095)
 chair.rod(0x233748,[.129*j,.446,.354],[.137*j,.062,.367],.091,.061)
 chair.ball(0x412b22,.137*j,.059,.428,.075,.046,.129,undefined,7)
 }
 chair.box(0x996334,0,.449,0,.441,.064,.405)
 chair.box(0x95542a,0,.914,-.206,.402,.071,.041)
 chair.mesh(seat)
 const torso=new Sculpt()
 torso.loft(shirt,[[-.076,0],[-.056,.209,.155],[.174,.241,.171],[.392,.258,.153],[.489,.232,.144],[.543,.112,.103],[.549,0]],13,.86)
 torso.rod(tone,[0,.413,0],[0,.692,0],.096,.083)
 torso.ring(cream,0,.525,0,.119,.023)
 if(i%3===0)for(let j=0;j<4;j++)torso.ball(cream,0,.445-.061*j,.165,.014,.014,.01,undefined,6)
 if(i%3===1)for(const k of [-1,1])torso.ball(cream,.084*k,.477,.123,.046,.083,.026,[.27,0,.51*k],8)
 if(i===4||i===6)for(let j=0;j<4;j++)torso.loft(cream,[[.161+.064*j,.251,.174],[.19+.064*j,.252,.174]],12,.87)
 torso.mesh(pivot)
 const head=group(pivot,0,.756,.049)
 head.scale.setScalar(1.055)
 headShape(i).mesh(head)
 const features=new Sculpt()
 for(const side of [-1,1]){
 const x=.093*side
 features.stroke(hairColor,.016,[[x-.057*side,.086,.206],[x-.004*side,.101,.193],[x+.051*side,.086,.154]],7)
 }
 const brows=features.mesh(head)
 const smile=new Sculpt()
 smile.ball(0x59242a,0,-.007,.001,.081,.052,.023,undefined,14)
 smile.ball(0xf6745f,0,-.037,.016,.045,.016,.011,undefined,9)
 smile.ball(0xfff0d9,0,.013,.019,.066,.02,.012,undefined,12)
 const mouth=smile.mesh(head)
 mouth.position.set(0,-.135,.174)
 const arms=[-1,1].map(k=>{
 const arm=group(pivot,k*.222,.408,0)
 const shape=new Sculpt()
 shape.ball(shirt,k*.019,0,.009,.094,.104,.092,undefined,8)
 shape.rod(shirt,[0,0,0],[k*.067,-.072,.221],.093,.078)
 shape.rod(cream,[k*.061,-.067,.186],[k*.072,-.079,.227],.085)
 shape.ball(tone,k*.071,-.078,.233,.071,.069,.067,undefined,7)
 shape.rod(tone,[k*.067,-.078,.221],[k*.014,-.043,.452],.068,.042)
 shape.ball(tone,k*.014,-.038,.469,.075,.061,.076,undefined,8)
 shape.ball(tone,k*-.051,-.012,.46,.039,.031,.051,undefined,6)
 shape.mesh(arm)
 return arm
 })
 pivot.scale.set(width[i],tall[i],1)
 return (time:number,mood:number)=>{
 const a=time*2.99+i*1.83
 const dance=mood===4,alive=mood>1
 const wave=dance?Math.sin(a*1.69):0
 pivot.rotation.x=(mood===1?.36:mood===2?.139:.059)+(alive?.047*Math.cos(a):.006*Math.sin(a))
 pivot.position.y=.504+(middle?.176:near?-.033:i<8?.237:0)+wave*.055+(dance?.111:0)
 head.rotation.set(mood===1?.127:dance?-.119:.01,-seat.rotation.y*.66+(mood===1?-.52*side:alive?.143*Math.sin(a*.6):0),wave*.206+Math.sin(i)*.081,'YXZ')
 mouth.scale.set(mood<2?.56:mood===2?.78:1,mood<2?.126:mood===2?.36:dance?1:.71,mood<2?.65:1)
 brows.position.y=mood===0?0:mood===1?.019:wave*.018+.018
 for(let j=0;j<2;j++){
 const lift=alive?.18+.18*Math.cos(a+j):0
 const raised=dance&&((i+j)%3!==0)
 const outer=(j?1:-1)===side
 const fold=near&&outer
 arms[j].rotation.set(raised?-1.93+wave*.24:fold?.56:(i===0&&!mood?.1*Math.sin(time):-.084-lift),raised?(j?.24:-.24)*wave:outer?-side*.47:.025,raised?(j?1:-1)*.36:0,'ZXY')
 }
 }
}
