import * as T from 'three'
import type { Frame } from '../core/frame'
import { rnd } from './sculpt'

// Sample the path in metres. Each fork of the wake follows the actual board arc.
export function spray(scene: T.Scene) {
  const trail = new T.Group()
  scene.add(trail)
  const marks = new T.InstancedMesh(
    new T.SphereGeometry(0.5, 9, 6),
    new T.MeshLambertMaterial({ color: 0xfffcf1, emissive: 0x768494 }),
    324,
  )
  marks.frustumCulled = false
  trail.add(marks)
  const p = new T.Object3D()
  const path = Array.from({ length: 96 }, () => new T.Vector3())
  const c = new T.Vector3()
  let last = -1
  // Keep white flecks in the spray even with a coloured wake.
  const fleck = new T.Color()
  const white = new T.Color(0xfffcf1)
  for (let i = 0; i < marks.count; i++) marks.setColorAt(i, white)
  let trailColor = ''
  const colors = {
    foam: [0xfffcf1, 0x768494],
    mint: [0x3affd4, 0x087a75],
    rose: [0xff8ab7, 0x9a2254],
  }
  return (f: Frame, yaw: number, show: boolean, snap: boolean) => {
    const { s, time: t } = f
    trail.visible = show && s.speed > 2 && f.phase !== 'dock'
    if (!trail.visible) return
    if (trailColor !== f.save.trail) {
      trailColor = f.save.trail
      const [tint, light] = colors[f.save.trail]
      for (let i = 0; i < marks.count; i++) {
        const sparkle = i < 224 ? 0.28 : 0.62
        marks.setColorAt(i, rnd(i + 93) < sparkle ? white : fleck.setHex(tint))
      }
      marks.instanceColor!.needsUpdate = true
      marks.material.color.setHex(0xffffff)
      marks.material.emissive.setHex(light)
    }
    const x = s.x,
      z = s.z,
      dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    if (
      snap ||
      f.restart !== last ||
      path[0].distanceToSquared(c.set(x, 0, z)) > 5
    ) {
      for (let i = 0; i < 96; i++)
        path[i].set(x - i * dx * 0.28, 0, z - i * dz * 0.28)
      last = f.restart
    }
    if (c.distanceToSquared(path[0]) > 0.0784) {
      const sample = path.pop()!
      path.unshift(sample.copy(c))
    }
    const fine = innerHeight > innerWidth ? 0.46 : 1
    const intensity =
      0.75 +
      s.speed * 0.02 +
      (f.lift ? 0.14 : 0) +
      (s.height < 0.12 ? 0.3 : 0) +
      (s.stall ? 1.3 : 0)
    let n = 0
    for (let i = 0; i < 224; i++) {
      const u = ((rnd(i * 71) + t * 0.49) % 1) ** 1.6
      const j = 1 + Math.floor(u * 92),
        a = path[j],
        b = path[j + 1]
      const dir = Math.atan2(a.x - b.x, a.z - b.z)
      const side =
        (i % 2 ? 1 : -1) *
        (0.04 + 0.13 * rnd(7 * i) + u * (1.4 + rnd(i * 18) * 1.9))
      const width = (0.068 + 0.232 * rnd(i + 66)) * (1 - u * 0.74)
      p.position.set(
        a.x + Math.cos(dir) * side,
        0.046 + 0.025 * rnd(i * 145),
        a.z - Math.sin(dir) * side,
      )
      p.rotation.set(0, dir - (i % 2 ? 1 : -1) * 0.19, 0)
      p.scale.set(
        width * intensity * fine,
        (0.022 + 0.07 * (1 - u)) * fine,
        fine * width * (1.83 + 2.35 * rnd(i * 41)),
      )
      p.updateMatrix()
      marks.setMatrixAt(n++, p.matrix)
    }
    for (let i = 0; i < 100; i++) {
      const u = (rnd(i * 39) + t * (1.92 + rnd(i) * 0.85)) % 1
      const side =
        (i % 2 ? 1 : -1) * (0.04 + u * (0.3 + rnd(i * 3) * 0.61) * intensity)
      const h = 4 * u * (1 - u) * (0.09 + 0.49 * rnd(7 * i)) * intensity
      const back = 0.4 + u * (0.76 + 1.6 * rnd(i * 5)),
        r = (0.026 + 0.096 * rnd(i * 23)) * (1 - u) * intensity * fine
      p.position.set(
        x - back * dx + dz * side,
        h + 0.04,
        z - back * dz - dx * side,
      )
      p.rotation.set((0.5 - u) * 1.9, yaw, 0, 'YXZ')
      p.scale.set(r, r * 0.82, r * 1.69)
      p.updateMatrix()
      marks.setMatrixAt(n++, p.matrix)
    }
    marks.instanceMatrix.needsUpdate = true
  }
}
