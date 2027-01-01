import * as T from 'three'
import { courseFor, gateRadius } from '../sim/course'
import type { Frame } from '../core/frame'
import type { MapData } from '../world/mapData'
import { toWorld } from '../world/route'
import { Sculpt, flat, matte, rnd, tau } from './sculpt'

const ink = 0x102b39,
  gold = 0xffbd19,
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
  return b.geometry()
}
function emblem() {
  const art = new Sculpt()
  art.ring(ink, 0, 0, 0, 1.33, 0.38, [0, 0, 0], 36)
  art.ring(gold, 0, 0, 0, 1.33, 0.265, [0, 0, 0], 36)
  for (const z of [-0.38, 0.38]) {
    art.ring(gold, 0, 0, z, 1.33, 0.23, [0, 0, 0], 36)
    art.ring(cream, 0, 0, z * 1.45, 1.4, 0.052, [0, 0, 0], 36)
  }
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4
    art.rod(
      0xffd53e,
      [0, 0, 0],
      [0.94 * Math.cos(a), 0.94 * Math.sin(a), 0],
      0.41,
      0.018,
      5,
    )
  }
  return art.geometry()
}
export function slalom(scene: T.Scene, map: MapData) {
  const flagGeometry = flags(),
    coin = emblem()
  let gates = courseFor(1).gates
  const stations = gates.map((g) => {
    const post = new T.Mesh(flagGeometry, matte),
      medal = new T.Mesh(coin, flat)
    const p = toWorld(map, g.along, g.side)
    post.position.set(p.x, 0, p.z)
    medal.position.copy(post.position)
    post.rotation.y = Math.atan2(map.route.along[0], map.route.along[1])
    scene.add(post, medal)
    return { post, medal }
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
  // Three floating arrows pick up the line out of a gate before the rider
  // has to steer. The next medal stays hidden until that gate is active.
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
        const { post, medal } = stations[i],
          p = toWorld(map, g.along, g.side)
        post.position.set(p.x, 0, p.z)
        medal.position.copy(post.position)
      })
    }
    const active =
      (f.phase === 'ride' || f.phase === 'pause' || f.phase === 'countdown') &&
      (f.hud || !f.scene)
    landing.visible = active && s.along > map.route.leg1 - 47
    if (snap) burst = -1
    for (let i = 0; i < stations.length; i++) {
      const { post, medal } = stations[i]
      const distance = gates[i].along - s.along
      post.visible = active && distance > -3 && distance < 214
      medal.visible = post.visible && i === s.nextGate
      if (!post.visible) continue
      post.position.y = 0.115 * Math.sin(t * 2.3 + i)
      post.scale.y = Math.min(1, Math.max(0, 1 + distance / 3))
      if (medal.visible) {
        medal.position.y =
          5.2 + 0.31 * Math.sin(t * 2.6) + Math.max(0, distance - 50) * 0.036
        medal.rotation.y = post.rotation.y + 0.47 * Math.sin(t * 2)
        medal.scale.setScalar(
          (0.82 + Math.min(1.26, Math.max(0, distance) * 0.015)) *
            Math.min(1, 0.28 + Math.max(0, distance) * 0.1),
        )
      }
    }
    const start =
      gates[s.nextGate] && gates[s.nextGate].along - s.along < 44
        ? s.nextGate
        : s.nextGate - 1
    const a = stations[start]?.post.position,
      b = stations[start + 1]?.post.position
    for (let j = 0; j < path.length; j++) {
      const marker = path[j]
      marker.visible = false
      if (!active || !a || !b) continue
      const gap = gates[start].along - s.along
      if (gap < -34 || gap > 44) continue
      const u = 0.087 + 0.087 * j
      marker.position.lerpVectors(a, b, u)
      marker.position.y = 0.59 + 0.058 * Math.sin(t * 3 - j)
      marker.rotation.set(-0.49, Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ')
      const rise = Math.min(1, (44 - gap) / 9, (gap + 34) / 6)
      const clearance = Math.min(1, Math.max(0, (gap + 34) / 18))
      marker.scale.setScalar(
        clearance *
          rise *
          (f.save.reducedMotion ? 1 : 1 + 0.097 * Math.sin(t * 5 - 1.52 * j)),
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
