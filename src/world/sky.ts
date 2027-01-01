import * as T from 'three'
import { random } from './build'

// Tileable density at seven scales. The dome is sampled by ray direction,
// avoiding polar UV seams, including along the negative X axis.
function weather() {
  const size = 512,
    rng = random(765)
  const density = new Float32Array(size * size)
  for (let layer = 0; layer < 7; layer++) {
    const cells = 5 << layer
    const noise = Float32Array.from(
      { length: cells * cells },
      () => rng() - 0.5,
    )
    const fade = (t: number) => t * t * (3 - 2 * t)
    for (let j = 0; j < size; j++) {
      const y = (j * cells) / size,
        row = Math.floor(y),
        a = row * cells,
        b = ((row + 1) % cells) * cells
      const v = fade(y - row)
      for (let i = 0; i < size; i++) {
        const x = (i * cells) / size,
          k = Math.floor(x),
          l = (k + 1) % cells,
          u = fade(x - k)
        density[j * size + i] +=
          Math.pow(0.57, layer) *
          ((noise[a + k] * (1 - u) + noise[a + l] * u) * (1 - v) +
            (noise[b + k] * (1 - u) + noise[b + l] * u) * v)
      }
    }
  }
  const data = Uint8Array.from(density, (n) =>
    Math.min(255, Math.max(0, 128 + 158 * n)),
  )
  const sky = new T.DataTexture(data, size, size, T.RedFormat)
  sky.wrapS = sky.wrapT = T.RepeatWrapping
  sky.minFilter = T.LinearMipmapLinearFilter
  sky.magFilter = T.LinearFilter
  sky.generateMipmaps = true
  sky.needsUpdate = true
  return sky
}
export function skyDome(scene: T.Scene) {
  const uniforms = { weather: { value: weather() }, time: { value: 0 } }
  const dome = new T.Mesh(
    new T.SphereGeometry(10, 24, 12),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      depthTest: true,
      toneMapped: false,
      vertexShader: `
 varying vec3 direction;
 void main(){direction=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w;}`,
      fragmentShader: `
 uniform sampler2D weather;
 uniform float time;
 varying vec3 direction;
 float cloud(vec2 p){
 return texture2D(weather,p).r+.21*(texture2D(weather,2.76*p+.32).r-.5);
 }
 void main(){
 vec3 d=normalize(direction);
 vec3 sun=normalize(vec3(-.91,.37,.55));
 float h=max(d.y,0.);
 float glow=max(0.,dot(d,sun));
 vec3 blue=mix(vec3(.73,.881,.978),vec3(.088,.433,.842),smoothstep(.005,.46,pow(h,.82)));
 blue=mix(blue,vec3(.027,.198,.565),smoothstep(.34,.95,h));
 vec2 st=d.xz*.22/(h+.195)+vec2(.09,.21)+vec2(.00069,.00014)*time;
 float mass=cloud(st);
 float mask=smoothstep(.588,.677,mass)*smoothstep(.01,.18,h);
 vec2 up=normalize(st-vec2(.09,.21))*.023;
 float light=clamp(.25+3.2*(mass-cloud(st-up))+.68*h,.0,1.);
 vec3 clouds=mix(vec3(.534,.731,.874),vec3(1.,.985,.962),light);
 float veil=smoothstep(.48,.75,texture2D(weather,d.xz*vec2(.69,1.54)/(h+.34)).r);
 vec3 color=mix(mix(blue,vec3(.903,.954,1.),veil*.23),clouds,mask);
 color+=vec3(1.,.884,.628)*(.15*pow(glow,7.)+.65*pow(glow,56.)+2.*pow(glow,1250.));
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  // Draw at far depth after the opaque city and sea so they reject cloud fragments.
  dome.renderOrder = 1000
  dome.frustumCulled = false
  scene.add(dome)
  return (time: number) => {
    uniforms.time.value = time
  }
}
