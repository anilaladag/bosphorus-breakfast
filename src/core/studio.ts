import * as T from 'three'

// A miniature lens uses the nearest surface at each pixel. Out-of-focus
// background samples cannot bleed onto the sharp silhouettes of the toys.
export function studio(renderer: T.WebGLRenderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
  })
  const screen = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const px = new T.Vector2(),
    size = new T.Vector2()
  const uniforms = {
    picture: { value: target.texture },
    depth: { value: target.depthTexture },
    px: { value: px },
    taps: { value: 10 },
    focus: { value: 5 },
    amount: { value: 1 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 varying vec2 st;
 uniform sampler2D picture,depth;
 uniform vec2 px;
 uniform float focus,amount;
 uniform int taps;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float invZ(vec2 o){return (1.-texture2D(depth,st+o*px).x)*19.23+.000133;}
 vec3 paint(vec2 o){return texture2D(picture,st+o*px).rgb;}
 void main(){
 float z=invZ(vec2(0.));
 float blur=smoothstep(.12,1.,abs(z*focus-1.))*amount;
 float grain=hash(floor(gl_FragCoord.xy))-.5;
 vec3 c=paint(vec2(0.))*(1.1-.78*blur);
 float weight=1.1-.78*blur;
 float ao=0.;vec3 glow=vec3(0.);
 // Rotate the sample pattern with a constant matrix instead of evaluating
 // two trigonometric functions per sample. Preserve highlight energy.
 float angle=1.2+grain*.65;
 vec2 axis=vec2(cos(angle),sin(angle));
 float norm=10./float(taps);
 for(int i=0;i<10;i++){
 if(i>=taps)break;
 float u=float(i)+.5;
 vec2 off=axis*sqrt(u*.10*norm);
 axis=mat2(-.7373937,.6754632,-.6754632,-.7373937)*axis;
 float d=invZ(off*8.);
 float delta=(d-z)/max(.0001,z);
 ao+=smoothstep(.002,.032,delta)*(1.-smoothstep(.1,.36,delta));
 vec3 spot=paint(off*11.);
 glow+=spot*smoothstep(.71,1.,dot(spot,vec3(.24,.66,.1)));
 float b=blur*.46*norm;
 c+=paint(off*blur*1.62)*b;weight+=b;
 }
 c/=weight;
 c*=1.-.083*ao*norm;
 c+=glow*.019*norm*vec3(1.,.943,.845);
 c=pow(c,vec3(.46));
 c=mix(vec3(.039,.068,.102),c,smoothstep(.0,.33,dot(c,vec3(.3,.56,.14))));
 c=clamp(c*vec3(1.038,1.038,1.04)-.026,0.,1.);
 vec2 corner=st-.5;
 c*=1.018-.21*dot(corner,corner);
 c+=grain*.012;
 gl_FragColor=vec4(c,1.);
 }`,
  })
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  renderer.info.autoReset = false
  return (
    scene: T.Scene,
    camera: T.Camera,
    focus = 5,
    amount = 1,
    quality = 'high',
  ) => {
    uniforms.taps.value =
      quality === 'high' ? 10 : quality === 'balanced' ? 6 : 4
    uniforms.focus.value = focus
    uniforms.amount.value = amount
    renderer.getDrawingBufferSize(size)
    const samples = quality === 'high' && size.x * size.y <= 2200000 ? 4 : 0
    if (samples !== target.samples) {
      target.dispose()
      target.samples = samples
    }
    if (target.width !== size.x || target.height !== size.y) {
      target.setSize(size.x, size.y)
      px.set(
        Math.max(1, size.y / 720) / size.x,
        Math.max(1, size.y / 720) / size.y,
      )
    }
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, lens)
  }
}
