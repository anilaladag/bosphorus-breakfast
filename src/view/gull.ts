import * as T from 'three'
import { Sculpt, group, mix, type Point } from './sculpt'

const ice = 0xfffdf1,
  slate = 0xaabaca,
  ink = 0x152239,
  beak = 0xffaa1c
const torso = new Sculpt()
  .ball(ice, 0, 0.102, 0, 0.088, 0.087, 0.185, [0.13, 0, 0], 18)
  .ball(slate, 0, 0.134, -0.04, 0.092, 0.073, 0.171, [0.13, 0, 0], 16)
  .ball(ice, 0, 0.144, -0.183, 0.073, 0.014, 0.106, [0.18, 0, 0])
  .ball(ice, 0, 0.148, 0.109, 0.072, 0.092, 0.076)
for (const i of [-1, 1]) {
  torso.rod(beak, [i * 0.038, 0.082, -0.006], [i * 0.04, 0.008, 0.015], 0.008)
  torso.ball(beak, i * 0.043, 0.009, 0.037, 0.022, 0.009, 0.039, [
    0,
    0.13 * i,
    0,
  ])
}
const face = new Sculpt()
  .ball(ice, 0, 0.056, 0.044, 0.077, 0.076, 0.084, undefined, 18)
  .ball(beak, 0, 0.043, 0.141, 0.038, 0.02, 0.074, [0.04, 0, 0])
  .ball(0xc6670b, 0, 0.029, 0.142, 0.032, 0.012, 0.062)
  .ball(0xd9391e, 0, 0.032, 0.191, 0.019, 0.013, 0.017)
for (const i of [-1, 1]) {
  face.ball(0xffc037, i * 0.058, 0.067, 0.084, 0.024, 0.028, 0.025)
  face.ball(ink, i * 0.067, 0.068, 0.085, 0.018, 0.021, 0.02)
  face.ball(0xffffff, i * 0.079, 0.075, 0.088, 0.005, 0.006, 0.005)
  face.rod(
    ink,
    [i * 0.066, 0.099, 0.068],
    [i * 0.055, 0.087, 0.106],
    0.004,
    0.008,
    6,
  )
}
const wing = new Sculpt().loft(
  slate,
  [
    [0.042, 0.019, 0.065],
    [0.09, 0.03, 0.11],
    [0.258, 0.026, 0.087, 0, 0.022],
    [0.353, 0.02, 0.074, 0, 0.079],
    [0.45, 0.017, 0.082, 0, 0.02],
    [0.51, 0.012, 0.078, 0, -0.034],
    [0.58, 0.007, 0.054, 0, -0.074],
    [0.64, 0.001, 0, 0, -0.122],
  ],
  12,
  0.76,
)
for (let i = 0; i < 9; i++) {
  const a = 0.419 + i * 0.023,
    l = 0.128 - i * 0.008
  const z = -0.047 - i * 0.015
  wing.ball(i < 4 ? 0xe8ebed : ink, 0, a, z, 0.01, 0.024, l, [0.52, 0, 0], 7)
  wing.ball(ice, 0, a + 0.049, z - l * 0.86, 0.008, 0.018, 0.017, undefined, 6)
}
const root = new T.Group()
const body = torso.mesh(root),
  head = face.mesh(root),
  blade = wing.mesh(root)
export function gull(parent: T.Object3D) {
  const g = group(parent)
  g.add(body.clone())
  const h = head.clone()
  g.add(h)
  h.position.set(0, 0.163, 0.102)
  h.scale.setScalar(1.22)
  const ws = [blade.clone(), blade.clone()]
  g.add(...ws)
  function flap(time: number, open: number, effort = 1, peck = 0) {
    const phase = time * 12.8
    const angle = mix(0.16, Math.sin(phase) * 0.61, effort)
    for (let i = 0; i < 2; i++) {
      const w = ws[i],
        s = i ? 1 : -1
      w.position.set(s * 0.043, 0.155, 0.015)
      w.rotation.set(
        mix(-1.24, 0.01, open),
        s * mix(0.08, 0.04, open),
        s * mix(-0.31, -Math.PI / 2 + angle, open),
        'YXZ',
      )
      w.scale.set(1, mix(0.36, 1, open), mix(0.64, 1, open))
    }
    h.rotation.set(
      -0.06 + peck * 1.35,
      0.26 * Math.sin(time * 3),
      0.09 * Math.cos(time * 4),
    )
    h.position.y = 0.163 - peck * 0.054
  }
  return { g, h, flap }
}

export function distantGulls(scene: T.Scene) {
  const shape = new Sculpt()
  for (const side of [-1, 1]) {
    const a: Point = [side * 0.31, 0.09, 0],
      b: Point = [side * 0.69, -0.01, -0.06]
    shape
      .rod(ice, [0, 0, 0], a, 0.07, 0.052, 4)
      .rod(slate, a, b, 0.049, 0.007, 4)
  }
  shape.ball(ice, 0, 0, 0, 0.09, 0.072, 0.22, undefined, 6)
  const birds = new T.InstancedMesh(shape.geometry(), body.material, 40),
    pivot = new T.Object3D()
  birds.frustumCulled = false
  scene.add(birds)
  return (t: number) => {
    for (let i = 0; i < 40; i++) {
      const a = t * 0.077 + i * 1.34
      pivot.position.set(
        -81 - i * 37 + Math.cos(a) * 37,
        8 + (i % 11) * 1.9 + Math.sin(a * 3) * 2,
        -78 - i * 2 + Math.sin(a) * 75,
      )
      pivot.rotation.set(0, -a, 0.32 * Math.cos(a))
      pivot.scale.setScalar(1.7)
      pivot.updateMatrix()
      birds.setMatrixAt(i, pivot.matrix)
    }
    birds.instanceMatrix.needsUpdate = true
  }
}
