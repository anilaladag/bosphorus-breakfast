import * as T from 'three'
import { subEnd, subLane, subRise, subSide } from '../sim/water'
import type { Frame } from '../core/frame'
import { Sculpt, group, rnd, tau } from './sculpt'

// Local +X faces the approaching rider. The bow points to -Z.
export function submarine(scene: T.Scene, heading: number) {
  const base = group(scene),
    b = new Sculpt(),
    ink = 0x132f49,
    sun = 0xffb21d,
    red = 0xed4027,
    cream = 0xfff5d8
  base.rotation.y = heading
  b.ball(ink, 0, -0.56, 0, 2.22, 2.03, 8.35, undefined, 32)
  b.ball(sun, 0, 0.04, 0, 2.17, 2.14, 8.14, undefined, 32)
  b.ball(0xff7b17, 0, 0.17, 7.2, 0.85, 1.7, 1.18, [-0.37, 0, 0])
  b.rod(ink, [0, 0, 7.55], [0, 0, 9.25], 0.66, 0.26)
  b.ball(red, 0, 0, 8.94, 0.17, 1.35, 0.27)
  b.ball(ink, 0, 1.9, 0, 1.31, 0.43, 2.15)
  b.rod(red, [0, 1.87, 0], [0, 3.74, 0], 1.16, 0.98, 24)
  b.rod(cream, [0, 2.91, 0], [0, 3.44, 0], 1.09, 1.04, 24)
  b.ring(ink, 0, 3.73, 0, 1.01, 0.12)
  b.rod(ink, [0, 3.68, 0], [0, 5.38, 0], 0.29, 0.29)
  b.rod(cream, [0, 4.39, 0], [0, 4.75, 0], 0.305, 0.305)
  b.ball(ink, 0, 5.38, 0, 0.29, 0.29, 0.29)
  b.rod(ink, [0, 5.38, 0], [0.88, 5.38, -0.5], 0.29, 0.46)
  b.rod(red, [0.78, 5.38, -0.44], [0.91, 5.38, -0.52], 0.5, 0.5)
  b.rod(0x7ce7eb, [0.91, 5.38, -0.52], [0.95, 5.38, -0.54], 0.35, 0.35)
  for (let j = -2; j <= 2; j++) {
    const z = j * 2.2,
      x = 2.17 * Math.sqrt(1 - (z / 8.14) ** 2 - 0.14)
    b.ball(ink, x, 0.81, z, 0.25, 0.64, 0.64)
    b.ring(cream, x + 0.14, 0.81, z, 0.48, 0.068, [0, Math.PI / 2, 0])
    b.ball(0x126b91, x + 0.2, 0.81, z, 0.105, 0.415, 0.415)
    b.ball(
      0xa0f6f8,
      x + 0.29,
      0.966,
      z - 0.13,
      0.028,
      0.09,
      0.163,
      [0.53, 0, 0],
    )
  }
  for (let i = -14; i <= 14; i++)
    b.ball(
      0xffe87a,
      2.17 * Math.sqrt(0.98 - ((i * 0.44) / 8.14) ** 2),
      0.29,
      i * 0.44,
      0.049,
      0.056,
      0.056,
      undefined,
      6,
    )
  const hull = b.mesh(base)
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 4),
    new T.MeshBasicMaterial({ color: 0xf1fffa }),
    112,
  )
  foam.frustumCulled = false
  base.add(foam)
  const node = new T.Object3D()
  return ({ s, phase }: Frame) => {
    const t = s.subTime
    base.visible =
      t >= 0 &&
      t < subEnd &&
      (phase === 'ride' || phase === 'pause' || phase === 'countdown')
    if (!base.visible) return
    const r = s.map.route,
      side = subSide(t),
      rise = subRise(t)
    base.position.set(
      r.start[0] + subLane * r.along[0] + side * r.left[0],
      0,
      r.start[1] + subLane * r.along[1] + side * r.left[1],
    )
    hull.position.y = -6.15 * (1 - rise) + 0.15 * Math.sin(5 * t)
    hull.rotation.x =
      0.23 * Math.sin(rise * Math.PI) * (t < 3 ? 1 : -1) +
      0.035 * Math.cos(t * 4)
    hull.rotation.z = 0.065 * Math.sin(t * 3)
    const spray = Math.sin(Math.PI * rise),
      fade = Math.min(1, t * 4, (subEnd - t) * 2.4)
    for (let i = 0; i < foam.count; i++) {
      const a = i * 2.4,
        u = (rnd(i) + t * 1.5) % 1,
        rad = 0.35 + rnd(61 * i) * 0.74 + rise * 0.52 + u * spray * 0.7
      const size = (0.065 + 0.29 * rnd(i + 22)) * fade * Math.sin(u * tau * 0.5)
      node.position.set(
        Math.sin(a) * rad * 1.81,
        0.08 + u * (1 - u) * (0.48 + spray * 11 * rnd(i + 32)),
        Math.cos(a) * rad * 6.2,
      )
      node.scale.set(size, size * (0.6 + spray), size * (1 + rise))
      node.updateMatrix()
      foam.setMatrixAt(i, node.matrix)
    }
    foam.instanceMatrix.needsUpdate = true
  }
}
