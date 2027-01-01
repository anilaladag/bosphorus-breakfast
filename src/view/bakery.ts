import * as T from 'three'
import { Sculpt, matte, rnd, tau } from './sculpt'

// Twin rolls woven around a common centre, with toasted ridges and sesame.
let ring: T.BufferGeometry
export function bread() {
  if (ring) return ring
  const shape = new Sculpt()
  const seeds = new T.OctahedronGeometry(1)
  const rollRadius = 0.0475,
    twists = 8
  for (const sign of [-1, 1]) {
    const path: T.Vector3[] = []
    for (let i = 0; i < 80; i++) {
      const a = (tau * i) / 80,
        r = rollRadius + 0.006 * Math.sin(twists * a) * sign
      path.push(
        new T.Vector3(
          r * Math.sin(a),
          0.006 * Math.cos(twists * a) * sign,
          r * Math.cos(a),
        ),
      )
    }
    const tube = new T.TubeGeometry(
      new T.CatmullRomCurve3(path, true),
      80,
      0.012,
      8,
      true,
    )
    const attr = tube.getAttribute('normal')
    const colors: number[] = []
    const crust = new T.Color(0xb2480c),
      crumb = new T.Color(0xffbb4b)
    for (let i = 0; i < attr.count; i++) {
      const a = (tau * Math.floor(i / 9)) / 80
      const cross =
        attr.getY(i) * Math.cos(twists * a) +
        Math.sin(twists * a) *
          (attr.getX(i) * Math.sin(a) + attr.getZ(i) * Math.cos(a))
      const col = crust.clone().lerp(crumb, Math.max(0, 0.75 - sign * cross))
      colors.push(col.r, col.g, col.b)
    }
    tube.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    shape.add(tube, 0xffffff)
  }
  for (let i = 0; i < 220; i++) {
    const a = tau * rnd(i),
      b = tau * rnd(1000 + i)
    const h = 0.012 + 0.006 * Math.abs(Math.sin(twists * a + b))
    const r = rollRadius + h * Math.cos(b),
      y = h * Math.sin(b)
    shape.add(
      seeds,
      i % 4 === 0 ? 0xecaf55 : 0xfff1cd,
      r * Math.sin(a),
      y,
      r * Math.cos(a),
      0.0015,
      0.0013,
      0.0028,
      [a, b, rnd(i) * tau],
    )
  }
  ring = shape.geometry()
  return ring
}
const mat = new T.Matrix4(),
  rotation = new T.Quaternion(),
  angles = new T.Euler(),
  pos = new T.Vector3(),
  size = new T.Vector3()
export function loaves(parent: T.Object3D, count = 12) {
  const mesh = new T.InstancedMesh(bread(), matte, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  return mesh
}
export function place(
  mesh: T.InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
  k = 1,
) {
  mat.compose(
    pos.set(x, y, z),
    rotation.setFromEuler(angles.set(rx, ry, rz)),
    size.setScalar(k),
  )
  mesh.setMatrixAt(i, mat)
}
export function tray(parent: T.Object3D) {
  const platters = [0x9f5624, 0xcc5424, 0xdf9623].map((metal, i) => {
    const rim = [0xdf9c5a, 0xffbc8f, 0xffef99][i]
    const tray = new Sculpt()
    tray.lathe(
      metal,
      0,
      0,
      0,
      [
        [0, -0.043],
        [0.3, -0.041],
        [0.358, -0.018],
        [0.365, 0.02],
        [0.34, 0.021],
        [0.31, -0.009],
        [0, -0.01],
      ],
      48,
    )
    tray.ring(rim, 0, 0.022, 0, 0.353, 0.009, undefined, 48)
    tray.ring(
      i ? 0x194374 : 0x65391c,
      0,
      -0.012,
      0,
      0.359,
      0.006,
      undefined,
      48,
    )
    tray.ring(rim, 0, -0.041, 0, 0.285, 0.003, undefined, 40)
    if (i) {
      for (let j = 0; j < i * 18; j++) {
        const a = (j * tau) / (i * 18)
        tray.ball(
          rim,
          0.362 * Math.sin(a),
          0.005,
          0.362 * Math.cos(a),
          0.009,
          0.009,
          0.009,
          undefined,
          6,
        )
      }
    }
    tray.ring(0xffebc1, 0, -0.06, 0, 0.103, 0.027)
    const mesh = tray.mesh(parent, true)
    const width = 1.43 + i * 0.105
    mesh.scale.set(width, 1.23, width)
    return mesh
  })
  const rings = loaves(parent, 18)
  for (let i = 0; i < 12; i++) {
    // One centre loaf, a loose ring of six, four on top and the baker's last one.
    const level = i < 7 ? 0 : i < 11 ? 1 : 2
    const a = (i - 1) * (level === 0 ? tau / 6 : tau / 4) + level * 0.44
    const r = i === 0 || i === 11 ? 0.021 : level === 0 ? 0.293 : 0.213
    const tilt = 0.083 * (rnd(i + 13) - 0.5) + level * 0.058
    place(
      rings,
      i,
      r * Math.sin(a),
      0.044 + 0.081 * level,
      r * Math.cos(a),
      tilt,
      a + 2 * rnd(i),
      0.09 * Math.cos(4 * i),
      2.21 + 0.092 * rnd(i),
    )
  }
  // Alternate positions so the 15-loaf load is balanced, too.
  for (let i = 0; i < 6; i++) {
    const a = ((i * 2 + Number(i >= 3)) * tau) / 6 + 0.34
    place(
      rings,
      12 + i,
      0.314 * Math.sin(a),
      0.205,
      0.314 * Math.cos(a),
      0.038,
      a,
      0.057 * Math.cos(i),
      2.2,
    )
  }
  rings.instanceMatrix.needsUpdate = true
  return { rings, platters }
}
