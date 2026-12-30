import * as T from 'three'
import type {Frame} from '../core/frame'
import type {MapData} from './mapData'
import {random,tau} from './build'

// A periodic, directionally biased wave spectrum. Keep height in B for foam breakup.
function slopes(){
 const rnd=random(379)
 const n=256,src=new Float32Array(n*n),out=new Uint8Array(n*n*4)
 const sine=Float32Array.from({length:n},(_,i)=>Math.sin(i*tau/n))
 for(let i=0;i<84;i++){
 const phase=Math.floor(rnd()*n),p=2+Math.floor(rnd()**2*52),q=Math.round(p*(rnd()*1.9-.76))
 const amp=1/Math.hypot(p,q)
 for(let z=0,k=0;z<n;z++)for(let x=0;x<n;x++)src[k++]+=amp*sine[(phase+p*x+q*z)&255]
 }
 const value=(n:number)=>Math.max(0,Math.min(255,n*127+128))
 for(let z=0,i=0;z<n;z++)for(let x=0;x<n;x++,i++){
 out[i*4]=value(1.44*(src[z*n+((x+1)&255)]-src[z*n+((x-1)&255)]))
 out[i*4+1]=value(2*(src[((z+1)&255)*n+x]-src[((z-1)&255)*n+x]))
 out[i*4+2]=value(src[i]*.48)
 out[i*4+3]=Math.floor(rnd()*256)
 }
 const t=new T.DataTexture(out,n,n)
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
 return t
}
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const vertexShader=`
varying vec3 P;
uniform float clock;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 vec2 p=P.xz;
 P.y=(.037*sin(dot(p,vec2(1.4,.81))-1.4*clock)+.023*sin(dot(p,vec2(-.4,2.15))+.93*clock))*
 (1.-smoothstep(11.,55.,length(cameraPosition.xz-p)));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const fragmentShader=`
uniform sampler2D ripples,sky;
uniform float clock,wind,core;
uniform bool smoothMode;
varying vec3 P;
const vec3 sun=vec3(.844,.222,.488);
const vec2 current=vec2(-.798636,.601815);
float band(float a,float center,float hw) {
 return max(0.,1.-abs(a-center)/hw);
}
void main(){
 vec2 p=P.xz;
 vec3 V=normalize(cameraPosition-P);
 float range=length(cameraPosition-P);
 float a=dot(p-vec2(-30.,-12.),vec2(-.994831,-.101541));
 float flow=max(max(band(a,420.,75.),band(a,860.,85.)),band(a,1240.,75.));
 float stripe=smoothstep(0.,.12,flow);
 float river=clock*(1.+core*.18);
 vec2 uv=p-current*(.17*clock+stripe*river*.29);
 vec4 r=texture2D(ripples,uv*.109+vec2(.032,.011)*clock);
 vec3 n=r.rgb-.5;
 if(!smoothMode){
 vec2 micro=mat2(.71,.7,-.7,.71)*p*.435+vec2(.027,-.041)*clock;
 vec4 s=texture2D(ripples,micro+.065*n.yx);
 n.xy+=.68*(s.rg-.5);
 n.z+=.26*(s.b-.5);
 }
 n.xy*=(.58+.06*wind)*(1.-.36*stripe);
 vec3 N=normalize(vec3(n.x,1.,n.y));
 vec3 R=reflect(-V,N);
 R.y=abs(R.y);
 vec3 reflected=mix(vec3(.42,.59,.78),vec3(.16,.35,.68),smoothstep(0.,.75,R.y));
 if(!smoothMode){
 vec2 env=vec2(atan(R.z,R.x)*.15915494+.5,asin(clamp(R.y,.0,1.))*.31830989+.5);
 reflected=mix(reflected,texture2D(sky,env).rgb,.8);
 }
 float grazing=1.-max(dot(V,N),0.);
 float fresnel=.025+.64*pow(grazing,4.);
 float light=clamp(.26+grazing*.36+.34*n.z+N.x*.68+N.z*.96,0.,1.);
 vec3 body=mix(vec3(.002,.026,.043),vec3(.019,.145,.162),light);
 body+=vec3(.056,.143,.13)*smoothstep(.15,.57,n.z*.45+N.x*.49+N.z*.74);
 body+=stripe*vec3(.024,.115,.089);
 vec3 col=mix(body,reflected*vec3(.36,.58,.73),fresnel);
 float d=max(0.,dot(R,sun));
 float sparkle=pow(d,1200.)*7.+pow(d,175.)*.52+pow(d,16.)*.16;
 col+=sparkle*vec3(1.,.72,.43);
 // A narrow, amber specular fringe lights the ripples on the shadow side.
 float back=pow(max(dot(V,sun),0.),3.);
 col+=vec3(.29,.22,.14)*back*smoothstep(.21,.52,-N.x+.28*n.z);
 float shininess=pow(max(0.,dot(R,vec3(-.962,.143,.23))),116.);
 col+=vec3(.62,.47,.37)*shininess;
 if(flow>0.&&range<440.){
 vec2 q=vec2(dot(p,current)-river,dot(p,vec2(current.y,-current.x)));
 float eddy=1.-smoothstep(0.,.22,flow);
 q.y+=sin(q.x*.6+q.y)*(.08+.47*eddy)+sin(q.x*.13+q.y)*.16;
 float froth=texture2D(ripples,q.yx*vec2(.19,.011)).b;
 float hair=texture2D(ripples,q.yx*vec2(.57,.013)).b;
 float line=smoothstep(.75,1.04,froth+.35*(hair-.59)-.42*abs(n.z));
 col=mix(col,vec3(.66,.93,.9),stripe*(line*.49+smoothstep(.8,.99,hair)*.27)*(1.-smoothstep(146.,440.,range)));
 }
 float distanceFog=1.-exp(-range*range*.00000039);
 col=mix(col,vec3(.72,.79,.85),distanceFog);
 gl_FragColor=vec4(col,1.);
 ${output}
}
`
export function ocean(scene:T.Scene,map:MapData,sky:T.Texture){
 const uniforms={ripples:{value:slopes()},sky:{value:sky},clock:{value:0},wind:{value:0},core:{value:4},smoothMode:{value:false}}
 const grid=new T.PlaneGeometry(2,2,108,108).rotateX(-Math.PI/2)
 const v=grid.attributes.position
 const bend=(x:number)=>x*14+x**3*26+x**13*5900
 for(let i=0;i<v.count;i++)v.setXYZ(i,bend(v.getX(i)),0,bend(v.getZ(i)))
 const surface=new T.Mesh(grid,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader}))
 surface.name='Bosphorus';surface.frustumCulled=false
 scene.add(surface)
 const geo=new T.BufferGeometry(),points:number[]=[],st:number[]=[]
 for(const coast of Object.values(map.land)){
 for(let i=1;i<coast.length;i++){
 const [x,z]=coast[i-1],[a,b]=coast[i],length=Math.hypot(a-x,b-z)
 if(length>1000)continue
 for(const side of [-1,1]){
 const dx=(b-z)/length*side*1.7,dz=(x-a)/length*side*1.7
 points.push(x,0,z,a,0,b,a+dx,0,b+dz,x,0,z,a+dx,0,b+dz,x+dx,0,z+dz)
 st.push(0,0,length,0,length,1,0,0,length,1,0,1)
 }
 }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 const foam=new T.Mesh(geo,new T.ShaderMaterial({
 uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,.074,0.),1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D ripples;uniform float clock;
 void main(){float r=texture2D(ripples,st*.19+vec2(.04*clock,.052*clock)).b;
 gl_FragColor=vec4(.69,.85,.78,smoothstep(.21,.73,r-.47*st.y)*(1.-st.y));
 ${output}
 }`
 }))
 scene.add(foam)
 return (f:Frame,camera:T.PerspectiveCamera)=>{
 uniforms.clock.value=f.time;uniforms.smoothMode.value=f.save.quality==='smooth'
 uniforms.wind.value=f.s.options.runNumber>=5?1:0
 uniforms.core.value=4+2*(Math.min(8,f.s.options.runNumber)-1)/7
 surface.position.set(Math.floor(camera.position.x/4)*4,0,Math.floor(camera.position.z/4)*4)
 }
}
