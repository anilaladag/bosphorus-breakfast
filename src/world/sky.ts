import * as T from 'three'

// Keep the photographed sky at its measured azimuth. A thin warm haze separates distant ridges.
export function skyDome(scene:T.Scene,sky:T.Texture){
 const dome=new T.Mesh(new T.SphereGeometry(10,36,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
 uniforms:{sky:{value:sky}},
 vertexShader:`
 varying vec3 direction;
 void main(){
 direction=position;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 }`,
 fragmentShader:`
 varying vec3 direction;
 uniform sampler2D sky;
 void main(){
 vec3 ray=normalize(direction);
 vec2 uv=vec2(atan(ray.z,ray.x)*.15915494+.5,asin(clamp(ray.y,-1.,1.))*.31830989+.5);
 vec3 color=texture2D(sky,uv).rgb;
 vec3 sun=vec3(.844,.222,.488);float align=max(0.,dot(ray,sun));
 float dawn=max(0.,dot(ray,vec3(-.962,.143,.23)));
 float horizon=exp(-max(ray.y,0.)*6.);
 color*=vec3(1.03,.99,1.);
 color=mix(color,vec3(1.,.75,.54),horizon*(.18+.41*pow(dawn,4.)));
 color+=vec3(.31,.169,.052)*pow(dawn,25.);
 color+=vec3(.44,.22,.096)*pow(align,32.);
 color+=vec3(.67,.39,.15)*pow(align,665.);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`
 }))
 dome.renderOrder=-1000;dome.frustumCulled=false;dome.name='Early morning'
 scene.add(dome)
}
