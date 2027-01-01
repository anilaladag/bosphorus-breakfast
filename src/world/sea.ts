import * as T from 'three'
import type { Frame } from '../core/frame'
import type { MapData } from './mapData'
import { random, tau } from './build'

// A periodic, directionally biased wave spectrum. Keep height in B for foam breakup.
function slopes() {
  const rnd = random(379)
  const n = 256,
    src = new Float32Array(n * n),
    out = new Uint8Array(n * n * 4)
  const sine = Float32Array.from({ length: n }, (_, i) =>
    Math.sin((i * tau) / n),
  )
  for (let i = 0; i < 84; i++) {
    const phase = Math.floor(rnd() * n),
      p = 2 + Math.floor(rnd() ** 2 * 52),
      q = Math.round(p * (rnd() * 1.9 - 0.76))
    const amp = 1 / Math.hypot(p, q)
    for (let z = 0, k = 0; z < n; z++)
      for (let x = 0; x < n; x++)
        src[k++] += amp * sine[(phase + p * x + q * z) & 255]
  }
  const value = (n: number) => Math.max(0, Math.min(255, n * 127 + 128))
  for (let z = 0, i = 0; z < n; z++)
    for (let x = 0; x < n; x++, i++) {
      out[i * 4] = value(
        1.44 * (src[z * n + ((x + 1) & 255)] - src[z * n + ((x - 1) & 255)]),
      )
      out[i * 4 + 1] = value(
        2 * (src[((z + 1) & 255) * n + x] - src[((z - 1) & 255) * n + x]),
      )
      out[i * 4 + 2] = value(src[i] * 0.48)
      out[i * 4 + 3] = Math.floor(rnd() * 256)
    }
  const t = new T.DataTexture(out, n, n)
  t.generateMipmaps = true
  t.minFilter = T.LinearMipmapLinearFilter
  t.magFilter = T.LinearFilter
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.needsUpdate = true
  return t
}
const output = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const vertexShader = `
varying vec3 P;
varying vec4 clipSpace;
uniform float clock;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 vec2 p=P.xz;
 P.y=(.037*sin(dot(p,vec2(1.4,.81))-1.4*clock)+.023*sin(dot(p,vec2(-.4,2.15))+.93*clock))*
 (1.-smoothstep(11.,55.,length(cameraPosition.xz-p)));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);clipSpace=gl_Position;
}
`
const fragmentShader = `
uniform sampler2D ripples;
uniform float clock,wind,core;
uniform sampler2D mirror;
uniform bool smoothMode;
varying vec3 P;
varying vec4 clipSpace;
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
 vec2 uv=p-current*(.28*clock+stripe*river*.43);
 vec2 view=normalize(V.xz);
 float sun=dot(-view,normalize(vec2(-.99,.105)));
 vec2 q=vec2(uv.y+.32*uv.x,uv.x-.32*uv.y);
 vec2 v=q*vec2(.22,.33)+vec2(.014*clock,.019*clock);
 float wave=.12*sin(q.y*1.9+q.x*.7+clock*.8)+.09*sin(q.y*4.2+q.x*.46-clock*.91);
 vec3 n=texture2D(ripples,v*.27+wave*.03).rgb-.5;
 vec3 little=smoothMode?vec3(0.):texture2D(ripples,v*.91+n.xy*.065).rgb-.5;
 vec3 N=normalize(vec3(n.r+.25*little.r+wave,1.,n.g+.25*little.g+wave*1.26));
 vec3 R=reflect(-V,N);
 float f=pow(1.-clamp(dot(V,N),0.,1.),3.);
 float lum=clamp(.48+.95*N.z+.25*N.x+.22*n.b,0.,1.);
 vec3 col=mix(vec3(.012,.164,.322),vec3(.039,.634,.713),lum);
 col=mix(col,vec3(.506,.819,.94),.68*f);
 vec2 screen=vec2(.5,-.5)*clipSpace.xy/clipSpace.w+.5;
 vec2 sway=vec2(N.x*.027,(.75*N.z+.25*N.x)*.103)*(1.-.74*smoothstep(0.,100.,range));
 vec4 ref=texture2D(mirror,clamp(screen+sway,vec2(.001),vec2(.999)));
 vec3 paint=pow(max(ref.rgb,vec3(0.)),vec3(.485))*vec3(.87,.98,1.);
 col=mix(col,paint,ref.a*min(.69,.17+.52*f)*(1.-smoothstep(190.,970.,range)));
 float light=pow(max(0.,dot(R,normalize(vec3(-.99,.28,.105)))),80.);
 float glint=pow(max(0.,dot(R,normalize(vec3(.84,.32,.38)))),95.);
 // Shaded ribbon under the bridge and soft reflections at the two landings.
 float shade=1.-smoothstep(6.,23.,abs(.786*(p.x+852.5)-.619*(p.y+46.89)+38.));
 float pier=1.-smoothstep(5.,85.,min(distance(p,vec2(-1514.,-242.)),distance(p,vec2(-6.,31.))));
 float ripple=.75*n.b+.58*little.z+.5;
 col=mix(col,vec3(.04,.21,.265),shade*.34);
 col=mix(col,vec3(.049,.271,.356),pier*.38);
 col=mix(col,vec3(.94,.744,.481),pier*f*smoothstep(.5,.94,ripple)*.19);
 col+=vec3(1.,.94,.79)*(smoothstep(.26,.76,light)+smoothstep(.44,.77,glint)+.27*smoothstep(.81,1.,lum))*(1.-.84*shade)*(1.-.49*smoothstep(19.,71.,range));
 col+=.15*vec3(.75,.97,.92)*smoothstep(.18,.43,little.z)*smoothstep(.0,.34,n.z);
 vec3 ivory=vec3(.89,1.,.98);
 if(flow>0.&&range<420.){
 vec2 l=vec2(dot(p,current)-river,dot(p,vec2(current.y,-current.x)));
 l.y+=sin(l.x*.6+l.y)*(.07+.37*(1.-smoothstep(0.,.22,flow)))+sin(l.x*.13+l.y)*.13;
 l.y+=.11*n.x+.09*little.z;
 float thread=texture2D(ripples,l.yx*vec2(.29,.058)).b;
 float lace=smoothstep(.27,.69,ripple+.21*wave);
 float breaks=smoothstep(.41,.63,texture2D(ripples,l.yx*vec2(.071,.031)).b);
 col=mix(col,vec3(.18,.83,.77),stripe*(.24+.19*lace));
 col=mix(col,vec3(.0,.32,.39),stripe*.33*smoothstep(.61,.73,thread));
 col=mix(col,ivory,stripe*(.14+.45*breaks)*(.21+.79*lace)*smoothstep(.64,.82,thread)*(1.-smoothstep(90.,260.,range)));
 }
 col=mix(col,vec3(.461,.706,.826),smoothstep(120.,2450.,range)*.78);
 gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
 ${output}
}
`
export function ocean(scene: T.Scene, map: MapData, reflection: T.Texture) {
  const uniforms = {
    mirror: { value: reflection },
    ripples: { value: slopes() },
    clock: { value: 0 },
    wind: { value: 0 },
    core: { value: 4 },
    smoothMode: { value: false },
  }
  const grid = new T.PlaneGeometry(2, 2, 108, 108).rotateX(-Math.PI / 2)
  const v = grid.attributes.position
  const bend = (x: number) => x * 14 + x ** 3 * 26 + x ** 13 * 5900
  for (let i = 0; i < v.count; i++)
    v.setXYZ(i, bend(v.getX(i)), 0, bend(v.getZ(i)))
  const surface = new T.Mesh(
    grid,
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
  )
  surface.name = 'Bosphorus'
  surface.frustumCulled = false
  scene.add(surface)
  const geo = new T.BufferGeometry(),
    points: number[] = [],
    st: number[] = []
  for (const coast of Object.values(map.land)) {
    for (let i = 1; i < coast.length; i++) {
      const [x, z] = coast[i - 1],
        [a, b] = coast[i],
        length = Math.hypot(a - x, b - z)
      if (length > 1000) continue
      for (const side of [-1, 1]) {
        const dx = ((b - z) / length) * side * 1.7,
          dz = ((x - a) / length) * side * 1.7
        points.push(
          x,
          0,
          z,
          a,
          0,
          b,
          a + dx,
          0,
          b + dz,
          x,
          0,
          z,
          a + dx,
          0,
          b + dz,
          x + dx,
          0,
          z + dz,
        )
        st.push(0, 0, length, 0, length, 1, 0, 0, length, 1, 0, 1)
      }
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(st, 2))
  const foam = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,.074,0.),1.);}`,
      fragmentShader: `varying vec2 st;uniform sampler2D ripples;uniform float clock;
 void main(){float r=texture2D(ripples,st*.19+vec2(.04*clock,.052*clock)).b;
 gl_FragColor=vec4(.69,.85,.78,smoothstep(.21,.73,r-.47*st.y)*(1.-st.y));
 ${output}
 }`,
    }),
  )
  scene.add(foam)
  return (f: Frame, camera: T.PerspectiveCamera) => {
    uniforms.clock.value = f.time
    uniforms.smoothMode.value = f.save.quality === 'smooth'
    uniforms.wind.value = f.s.options.runNumber >= 5 ? 1 : 0
    uniforms.core.value = 4 + (2 * (Math.min(8, f.s.options.runNumber) - 1)) / 7
    surface.position.set(
      Math.floor(camera.position.x / 4) * 4,
      0,
      Math.floor(camera.position.z / 4) * 4,
    )
  }
}
