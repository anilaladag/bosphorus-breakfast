import * as T from 'three'
import {random,tau} from './build'

export function skyDome(scene:T.Scene){
 const rng=random(3208)
 const dome=new T.Mesh(new T.SphereGeometry(10,36,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
 vertexShader:`
 varying vec3 direction;
 void main(){direction=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 fragmentShader:`
 varying vec3 direction;
 void main(){
 vec3 ray=normalize(direction);
 vec3 color=mix(vec3(1.,.805,.396),vec3(.941,.431,.048),smoothstep(0.,.54,ray.y));
 color+=vec3(.25,.146,.035)*pow(max(0.,dot(ray,normalize(vec3(-1.,.17,.23)))),12.);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`
 }))
 dome.renderOrder=-1000;dome.frustumCulled=false;scene.add(dome)
 const geometry=new T.SphereGeometry(1,13,9)
 const attr=geometry.attributes.position
 for(let i=0;i<attr.count;i++){
 const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
 const k=1+.035*Math.cos(x*12+z*15)*Math.cos(y*11)
 attr.setXYZ(i,x*k,y*k,z*k)
 }
 geometry.computeVertexNormals()
 const cotton=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0xfff8df,roughness:1,fog:false}),180)
 const p=new T.Object3D()
 for(let i=0;i<18;i++){
 const a=(i+.5+rng()*.21)*tau/18
 const h=231+740*rng(),k=.58+.64*rng()
 for(let j=0;j<10;j++){
 const t=j/9-.5,r=k*(70+105*(1-1.85*Math.abs(t)))*(.8+.3*rng())
 p.position.set(2830*Math.cos(a)-Math.sin(a)*t*k*490,h+r*.45+32*rng(),2830*Math.sin(a)+Math.cos(a)*t*k*490)
 p.scale.set(r*1.24,r*.86,r*1.24);p.updateMatrix();cotton.setMatrixAt(i*10+j,p.matrix)
 }
 }
 cotton.frustumCulled=false;scene.add(cotton)
 return (cam:T.Camera)=>cotton.position.copy(cam.position)
}
