import * as T from 'three'
import { Builder, cloth, panel, random, tau } from './build'

// Paint the crown from the bottom upwards. Each spray has a dark underside,
// a mass of midtone leaves and a few flecks along its sunlit edge.
export function leaves() {
  const randomValue = random(1329)
  const map = cloth(512, 512, (c) => {
    const clusters = Array.from({ length: 129 }, (_, i) => {
      const a = i * 2.39996,
        r = Math.sqrt(randomValue())
      return {
        x: 253 + Math.cos(a) * 182 * r,
        y: 245 + Math.sin(a) * 172 * r,
        r: 36 + randomValue() * 40,
      }
    }).sort((a, b) => b.y - a.y)
    for (const { x, y, r } of clusters) {
      const lum = 0.65 + 0.42 * (1 - y / 512) - 0.2 * randomValue()
      const spot = c.createRadialGradient(x, y - r * 0.45, 0, x, y, r)
      spot.addColorStop(0, 'rgba(179,206,138,.95)')
      spot.addColorStop(0.6, 'rgba(55,114,97,.89)')
      spot.addColorStop(1, 'rgba(15,56,64,0)')
      c.globalAlpha = lum
      c.fillStyle = spot
      c.fillRect(x - r, y - r, r * 2, r * 2)
      c.globalAlpha = 1
      for (let k = 0; k < 90; k++) {
        const a = randomValue() * tau,
          d = r * Math.sqrt(randomValue())
        const sx = x + d * Math.cos(a),
          sy = y + d * Math.sin(a) * 0.81
        const value = Math.min(
          1,
          Math.max(0, 0.37 + randomValue() * 0.38 - ((sy - y) / r) * 0.43),
        )
        c.fillStyle =
          'rgb(' +
          Math.floor(lum * (44 + 205 * value)) +
          ',' +
          Math.floor(lum * (66 + 189 * value)) +
          ',' +
          Math.floor(lum * (88 + 85 * value)) +
          ')'
        c.beginPath()
        c.ellipse(
          sx,
          sy,
          2 + randomValue() * 8,
          2 + randomValue() * 4,
          a + 0.6,
          0,
          tau,
        )
        c.fill()
      }
    }
  })
  const material = new T.MeshBasicMaterial({
    map,
    alphaTest: 0.46,
    side: T.DoubleSide,
  })
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `
 vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
 vec2 scale=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
 mvPosition.xy+=position.xy*scale;
 gl_Position=projectionMatrix*mvPosition;`,
    )
  }
  return (
    b: Builder,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    tint: number,
  ) => {
    b.piece(panel, tint, x, y, z, w, h, 1, 0, 0, 0, material)
  }
}
export function shadowBrush() {
  const map = cloth(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(19,18,46,.67)')
    g.addColorStop(0.51, 'rgba(27,24,52,.39)')
    g.addColorStop(1, 'rgba(22,18,36,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
}
