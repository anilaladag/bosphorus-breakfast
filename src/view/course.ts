import * as T from 'three'
import { courseFor, gateRadius } from '../sim/course'
import type { Frame } from '../core/frame'
import type { MapData } from '../world/mapData'
import { toWorld } from '../world/route'
import { Sculpt, flat, rnd } from './sculpt'

const ink = 0x102b39,
  gold = 0xffcd19,
  cream = 0xfff6d5
function flags() {
  const b = new Sculpt()
  for (const side of [-1, 1]) {
    const x = side * gateRadius
    b.ball(ink, x, 0.21, 0, 1.16, 0.39, 1.16)
    b.ring(cream, x, 0.34, 0, 1.03, 0.09)
    b.rod(gold, [x, 0.34, 0], [x, 1.52, 0], 0.89, 0.39)
    b.rod(cream, [x, 0.72, 0], [x, 1.04, 0], 0.77, 0.63)
    b.rod(ink, [x, 1.38, 0], [x, 6.29, 0], 0.107, 0.079)
    b.ball(gold, x, 6.31, 0, 0.185)
    b.box(ink, x - side * 1.19, 5.07, 0, 2.47, 2.16, 0.096)
    b.box(gold, x - side * 1.18, 5.07, 0, 2.23, 1.92, 0.12)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        b.box(
          (i + j) % 2 ? ink : cream,
          x - side * (0.295 + 0.38 * j),
          4.69 + 0.38 * i,
          0,
          0.38,
          0.38,
          0.16,
        )
      }
    for (const j of [-1, 1])
      b.box(ink, x - side * 1.57, 5.07 + 0.32 * j, 0, 0.96, 0.31, 0.16, [
        0,
        0,
        j * side * 0.8,
      ])
  }
  // Hang small signal flags above the rider, keeping the middle open.
  const cord = (x: number) => 6.44 + 1.22 * (x / gateRadius) ** 2
  const colors = [gold, 0x009ca7, gold, 0xef4a39]
  const pennant = new T.ConeGeometry(0.64, 1.18, 4)
  for (const x of [-gateRadius, gateRadius]) {
    b.rod(ink, [x, 6, 0], [x, cord(x), 0], 0.076)
    b.ball(gold, x, cord(x), 0, 0.18)
  }
  const step = (2 * gateRadius) / 13
  for (let i = 0; i < 13; i++) {
    const x = -gateRadius + step * i
    b.rod(ink, [x, cord(x), 0], [x + step, cord(x + step), 0], 0.055)
    b.add(
      pennant,
      colors[i % 4],
      x + step / 2,
      cord(x + step / 2) - 0.55,
      0,
      1,
      1,
      0.14,
      [Math.PI, 0, 0],
    )
  }
  return b.geometry()
}
export function slalom(scene: T.Scene, map: MapData) {
  const flagGeometry = flags()
  let gates = courseFor(1).gates
  const stations = gates.map((g) => {
    const post = new T.Mesh(flagGeometry, flat)
    const p = toWorld(map, g.along, g.side)
    post.position.set(p.x, 0, p.z)
    post.rotation.y = Math.atan2(map.route.along[0], map.route.along[1])
    scene.add(post)
    return { post }
  })
  // Anchor the two checkered flags to the arrival circle.
  const checkers = new Sculpt()
  for (const sign of [-1, 1]) {
    const x = sign * 15
    checkers.rod(gold, [x, 0.1, 0], [x, 1.74, 0], 1.45, 0.76)
    checkers.rod(ink, [x, 1.66, 0], [x, 9.63, 0], 0.19)
    checkers.box(0xc43225, x - sign * 2.27, 7.83, 0, 5.19, 3.86, 0.16)
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 4; b++)
        checkers.box(
          (a + b) % 2 ? ink : cream,
          x - sign * (a + 0.73) * 0.7,
          6.78 + 0.7 * b,
          0,
          0.7,
          0.7,
          0.24,
        )
  }
  const landing = checkers.mesh(scene, false, flat)
  landing.position.set(map.route.finish[0], 0, map.route.finish[1])
  landing.rotation.y = 0.85
  // Water chevrons converge on the centre of the next opening.
  const arrows = new Sculpt()
  for (const side of [-1, 1]) {
    arrows.box(ink, side * 0.72, 0, 0, 2.15, 0.105, 0.8, [0, side * 0.74, 0])
    arrows.box(cream, side * 0.72, 0.052, 0, 1.97, 0.103, 0.6, [
      0,
      side * 0.74,
      0,
    ])
    arrows.box(gold, side * 0.72, 0.116, 0, 1.8, 0.069, 0.384, [
      0,
      side * 0.74,
      0,
    ])
  }
  const arrowGeometry = arrows.geometry()
  const path = Array.from({ length: 3 }, () => {
    const m = new T.Mesh(arrowGeometry, flat)
    scene.add(m)
    return m
  })
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.081),
    new T.MeshBasicMaterial({ color: 0xffda50 }),
    24,
  )
  scene.add(sparks)
  sparks.frustumCulled = false
  const o = new T.Object3D()
  let burst = -1
  return (f: Frame, snap: boolean) => {
    const { s, time: t } = f
    const layout = courseFor(s.options.runNumber).gates
    if (layout !== gates) {
      gates = layout
      gates.forEach((g, i) => {
        const { post } = stations[i],
          p = toWorld(map, g.along, g.side)
        post.position.set(p.x, 0, p.z)
      })
    }
    const active =
      (f.phase === 'ride' || f.phase === 'pause' || f.phase === 'countdown') &&
      (f.hud || !f.scene)
    landing.visible = active && s.along > map.route.leg1 - 47
    if (snap) burst = -1
    for (let i = 0; i < stations.length; i++) {
      const { post } = stations[i]
      const distance = gates[i].along - s.along
      // The camera trails the board. Keep the overhead flags upright until it passes.
      post.visible = active && distance > -10 && distance < 214
      if (!post.visible) continue
      post.position.y = 0.115 * Math.sin(t * 2.3 + i)
    }
    const gate = gates[s.nextGate]
    for (let j = 0; j < path.length; j++) {
      const marker = path[j]
      marker.visible = false
      if (!active || !gate) continue
      const dx = gate.along - s.along,
        dy = gate.side - s.side
      const gap = Math.hypot(dx, dy)
      const offset = 1.5 + j * gap * 0.295
      if (gap < offset + 12 || gap > 210) continue
      const p = stations[s.nextGate].post.position
      marker.position.lerpVectors(p, o.position.set(s.x, 0, s.z), offset / gap)
      marker.position.y = 0.38 + 0.05 * Math.sin(t * 3 - j)
      marker.rotation.set(-0.25, Math.atan2(p.x - s.x, p.z - s.z), 0, 'YXZ')
      marker.scale.setScalar(
        Math.min(1, (gap - offset - 12) / 8) *
          Math.min(2, 0.84 + (gap - offset) * 0.012) *
          (f.save.reducedMotion ? 1 : 1 + 0.075 * Math.sin(t * 5 + 1.52 * j)),
      )
      marker.visible = true
    }
    if (f.events.some((e) => e.type === 'gate')) burst = t
    const age = t - burst
    sparks.visible = active && !f.save.reducedMotion && age < 0.74
    if (!sparks.visible) return
    const yaw = Math.atan2(map.route.along[0], map.route.along[1]) + s.heading
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    for (let i = 0; i < sparks.count; i++) {
      const lateral =
        (i % 2 ? 1 : -1) *
        (0.58 + rnd(i) * 0.61 + age * (2 + 2.2 * rnd(11 + i)))
      const depth = 1.4 * rnd(i + 37) - age * 1.6
      o.position.set(
        s.x + dz * lateral + dx * depth,
        s.height +
          0.45 +
          rnd(i + 18) * 0.9 +
          age * (4 + 5 * rnd(i + 21)) -
          10 * age * age,
        s.z - dx * lateral + dz * depth,
      )
      const scale = (1 - age / 0.74) * (0.58 + rnd(i + 3) * 0.58)
      o.scale.set(0.55 * scale, 1.65 * scale, 0.55 * scale)
      o.rotation.set(0, yaw, 0.3 * Math.sin(t * 7 + i))
      o.updateMatrix()
      sparks.setMatrixAt(i, o.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
}
