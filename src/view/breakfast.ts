import type { Miniatures } from '../world/miniatures'
import * as T from 'three'
import { tableLine, type SpeechPosition } from '../core/chatter'
import type { MapData } from '../world/mapData'
import type { Frame } from '../core/frame'
import { loaves, place, bread as ringGeometry } from './bakery'
import { shadowBrush } from '../world/foliage'
import { gull } from './gull'
import { Sculpt, group, rnd, tau } from './sculpt'
import { guest } from './guests'
import { neighbours } from './neighbours'
import { clamp } from '../config'

const frontSeats = [8, 9, 7, 10, 6, 11]
const milk = 0xfffbec,
  rose = 0xb9321b,
  petrol = 0x2f6771
function saucer(shape: Sculpt, x: number, z: number, r: number) {
  shape.lathe(
    milk,
    x,
    0,
    z,
    [
      [0, 0],
      [r * 0.67, 0.006],
      [r, 0.031],
      [r, 0.039],
      [r * 0.61, 0.019],
      [0, 0.019],
    ],
    16,
  )
  shape.ring(rose, x, 0.036, z, r * 0.923, 0.004, undefined, 16)
}
function teaGlass(shape: Sculpt, x: number, z: number) {
  shape.lathe(
    0x7d2613,
    x,
    0.018,
    z,
    [
      [0.026, 0.009],
      [0.046, 0.022],
      [0.046, 0.046],
      [0.032, 0.083],
      [0.044, 0.134],
      [0, 0.134],
    ],
    12,
  )
  shape.lathe(
    0xc74c19,
    x,
    0.018,
    z,
    [
      [0.047, 0.032],
      [0.042, 0.055],
      [0.036, 0.077],
      [0.032, 0.092],
      [0.044, 0.127],
    ],
    12,
  )
  shape.ring(0xe8d5ac, x, 0.044, z, 0.041, 0.006, undefined, 13)
  shape.ring(0xffe7be, x, 0.159, z, 0.047, 0.004, undefined, 14)
  shape.stroke(
    0xffd29c,
    0.003,
    [
      [x - 0.019, 0.059, z + 0.041],
      [x - 0.012, 0.1, z + 0.032],
      [x - 0.017, 0.148, z + 0.04],
    ],
    7,
    4,
  )
}
function plates(shape: Sculpt) {
  for (let i = 0; i < 12; i++) {
    const x = ((i % 6) - 2.5) * 0.799,
      z = i < 6 ? -0.379 : 0.384
    saucer(shape, x, z, 0.212)
    saucer(shape, x + 0.267, z * 0.81, 0.114)
    teaGlass(shape, x + 0.267, z * 0.81)
  }
  for (let i = 0; i < 5; i++) {
    if (i === 0 || i === 3) continue
    const x = i * 0.751 - 1.51
    saucer(shape, x, 0, 0.172)
    if (i === 1 || i === 4) {
      for (let j = 0; j < 11; j++) {
        const a = (tau * j) / 11
        shape.ball(
          j % 2 ? 0x637423 : 0x2d222a,
          x + Math.cos(a) * 0.1,
          0.052,
          Math.sin(a) * 0.103,
          0.031,
          0.032,
          0.043,
          [0, a, 0],
          6,
        )
      }
    } else {
      for (let j = 0; j < 7; j++) {
        const a = (tau * j) / 7
        const px = x + 0.083 * Math.sin(a),
          pz = 0.077 * Math.cos(a)
        shape.ball(0xd53917, px, 0.068, pz, 0.056, 0.056, 0.053, undefined, 7)
        shape.ball(0x528138, px, 0.121, pz, 0.021, 0.011, 0.02, undefined, 5)
      }
    }
  }
}
function tableware() {
  const setup = new Sculpt()
  setup.box(0x6e3c26, 0, 0.736, 0, 4.97, 0.084, 1.17)
  for (const x of [-1.27, 1.27])
    for (const z of [-0.473, 0.473])
      setup.rod(0x42251d, [x, 0.008, z], [x, 0.708, z], 0.066, 0.094)
  setup.box(milk, 0, 0.786, 0, 5, 0.025, 1.2)
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 7; j++) {
      const tint = (i + j) % 2 ? 0xf3ae89 : j % 2 ? 0xfff5d9 : 0xdc4933
      setup.box(
        tint,
        (i - 13.5) * 0.178,
        0.799,
        (j - 3) * 0.17,
        0.179,
        0.002,
        0.171,
      )
    }
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 2; j++) {
      setup.box(
        (i + j) % 2 ? 0xf3ae89 : j % 2 ? 0xfff5d9 : 0xdc4933,
        (i - 13.5) * 0.178,
        0.705 - j * 0.16,
        0.62,
        0.179,
        0.164,
        0.013,
      )
    }
  for (const j of [-1, 1]) {
    setup.box(0xf6ebd6, 0, 0.602, j * 0.594, 5, 0.368, 0.034)
    setup.box(petrol, 0, 0.467, j * 0.612, 5, 0.022, 0.008)
    setup.box(0xb79856, 0, 0.501, j * 0.613, 5, 0.009, 0.008)
    setup.box(0xf4ecd6, 2.49 * j, 0.598, 0, 0.037, 0.371, 1.19)
    for (let k = 0; k < 36; k++)
      setup.ball(
        0xf4ebd4,
        k * 0.139 - 2.446,
        0.585,
        j * 0.583,
        0.033,
        0.179,
        0.032,
        [0, 0, rnd(k) * 0.142],
        6,
      )
  }
  const goods = new Sculpt()
  plates(goods)

  setup.add(goods.geometry(), 0xffffff, 0, 0.801, 0)
  // The cat has pulled up a stool to watch the gull.
  const chair = new Sculpt()
  chair.rod(0x794028, [0, 0.015, 0], [0, 0.701, 0], 0.081)
  chair.rod(0x70412d, [0, 0.01, 0], [0, 0.07, 0], 0.265, 0.247)
  chair.rod(0xa9532a, [0, 0.632, 0], [0, 0.721, 0], 0.343, 0.33)
  chair.rod(0x2e7872, [0, 0.723, 0], [0, 0.766, 0], 0.316, 0.312)
  setup.add(chair.geometry(), 0xffffff, 2.565, 0, 0.854)
  return setup
}

export function breakfast(
  scene: T.Scene,
  map: MapData,
  camera: T.PerspectiveCamera,
  models: Miniatures,
) {
  const crown = new T.Vector3()
  const bubble: SpeechPosition = { x: 0, y: 0, label: 'chat.full1' }
  const [x, z] = map.places.breakfastTable
  const root = group(scene, x, 1.21, z)
  root.rotation.y = -Math.PI / 2 - 0.201
  const setup = tableware().mesh(root, true)
  const meal = models.batch()
  meal.add('tea', -2.205, 0.802, -0.011, -1.14, 0.51)
  for (const x of [-1.51, 0.743])
    meal.add('breakfast', x, 0.803, 0, 0, 0.123, 0.475, 0.326)
  meal.finish(root, 'Copper and porcelain', true)
  const watcher = models.piece('ginger', 0.55)
  watcher.position.set(2.565, 0.767, 0.85)
  root.add(watcher)
  const contact = new T.Mesh(new T.PlaneGeometry(8.85, 4.6), shadowBrush())
  contact.rotation.x = -Math.PI * 0.5
  contact.position.y = 0.021
  root.add(contact)
  // One draw for the neighbouring parties. Unlock a prefix on each arrival.
  const cafe = new Sculpt(),
    through = [0]
  for (let i = 0; i < 4; i++) {
    const table = neighbours(i)
    cafe.add(
      table,
      0xffffff,
      -5.85 - (i % 2) * 3.54,
      0,
      -3.35 - Math.floor(i / 2) * 3.36,
      1,
      1,
      1,
      [0, [0.22, -0.28, -0.37, 0.14][i], 0],
    )
    through.push(through[i] + table.index!.count)
    table.dispose()
  }
  const extra = cafe.mesh(root, true, setup.material)
  const people = Array.from({ length: 12 }, (_, i) => {
    if (i < 6) return guest(root, i, (i - 2.5) * 0.886, -0.962)
    const x = i % 2 ? 1 : -1
    return guest(
      root,
      i,
      x * (i < 8 ? 3.05 : i < 10 ? 3.22 : 1.77),
      i < 8 ? -0.752 : i < 10 ? 0.45 : 1.03,
    )
  })
  const uninvited = gull(root)
  uninvited.g.position.set(0.025, 0.814, 0.49)
  uninvited.g.scale.setScalar(2.04)
  const theft = new T.Mesh(
    ringGeometry(),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  uninvited.h.add(theft)
  theft.scale.setScalar(1.04)
  theft.rotation.x = 1.32
  theft.position.set(0, -0.008, 0.201)
  const napkin = new Sculpt()
  napkin.ball(milk, 0, 0.153, 0.179, 0.079, 0.097, 0.009, [0.43, 0, 0])
  napkin.stroke(
    rose,
    0.011,
    [
      [-0.059, 0.186, 0.182],
      [0, 0.201, 0.19],
      [0.059, 0.186, 0.182],
    ],
    8,
  )
  napkin.mesh(uninvited.g)
  const bread = loaves(root, 18)
  const steam = new Sculpt()
  for (let i = 0; i < 12; i++) {
    const x = ((i % 6) - 2.5) * 0.799 + 0.267,
      z = i < 6 ? -0.306 : 0.307
    steam.stroke(
      milk,
      0.008,
      [
        [x, 0.963, z],
        [x + 0.016, 1.02, z],
        [x - 0.013, 1.084, z + 0.026],
        [x + 0.036, 1.137, z + 0.021],
      ],
      10,
      4,
    )
  }
  const wisps = steam.mesh(
    root,
    false,
    new T.MeshBasicMaterial({
      color: 0xfffff9,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
  )
  const flutter = new T.InstancedMesh(
    new T.BoxGeometry(0.184, 0.163, 0.012),
    new T.MeshLambertMaterial({ color: milk }),
    14,
  )
  const o = new T.Object3D()
  root.add(flutter)
  flutter.frustumCulled = false
  return (f: Frame, active: boolean) => {
    const { s, time: t, phase, elapsed, save } = f
    root.visible = active || (s.along > 1350 && s.side < 35)
    if (!root.visible) return
    const glance = save.reducedMotion ? 0 : Math.sin(t * 1.75)
    watcher.rotation.y = -2.89 + 0.14 * glance
    watcher.rotation.z = -0.034 * glance
    const n = s.simit
    const full = n >= 12
    const mood = full ? 4 : n >= 8 ? 3 : n >= 4 ? 2 : n ? 1 : 0
    const start = s.status === 'failed' ? 0.8 : 0.6
    const duration = phase === 'ending' ? elapsed - start : 5
    const speech = active ? tableLine(f) : undefined
    for (let i = 0; i < people.length; i++) {
      const talking = speech?.seat === i
      const head = people[i](
        t,
        active ? mood : 0,
        talking && !save.reducedMotion ? elapsed : 0,
      )
      if (talking) {
        // Project the speaking guest after the camera has framed the table.
        camera.updateMatrixWorld()
        head.localToWorld(crown.set(0, 0.5, 0)).project(camera)
        bubble.x = (1 + crown.x) * 0.5
        bubble.y = (1 - crown.y) * 0.5
        bubble.label = speech.label
      }
    }
    extra.visible = save.arrivals > 0
    extra.geometry.setDrawRange(0, through[Math.min(4, save.arrivals)])
    uninvited.g.visible = active && (s.gullsOnTray > 0 || f.scene === 'table12')
    uninvited.g.rotation.y = -0.52 + 0.22 * Math.cos(t)
    uninvited.flap(t, 0.11, 0, 0.3 * Math.max(0, Math.sin(t * 4)) ** 5)
    bread.count = active ? n : 0
    for (let i = 0; i < bread.count; i++) {
      const v = 1 - clamp((duration - 0.12 * i) / 0.42, 0, 1)
      const seat = n <= 6 ? frontSeats[i] : i >= 12 ? frontSeats[i - 12] : i
      const x = ((seat % 6) - 2.5) * 0.799,
        z = seat < 6 ? -0.379 : 0.384
      place(
        bread,
        i,
        x + v * 2,
        0.876 + (i >= 12 ? 0.095 : 0) + v * (4.9 - 3.5 * v),
        z + v * 5,
        0.062 + v * 6,
        v * 11 + tau * rnd(i),
        0.03 * Math.cos(i) + v * 4,
        2.51,
      )
    }
    bread.instanceMatrix.needsUpdate = true
    wisps.position.set(0.019 * Math.sin(3 * t), 0.012 * Math.cos(4 * t), 0)
    flutter.visible = full && active
    if (flutter.visible) {
      for (let i = 0; i < 14; i++) {
        const u = (t * 0.49 + rnd(i)) % 1
        o.position.set(
          -2.85 + i * 0.43 + 0.18 * Math.cos(t + i),
          1.55 + u * 5.4 * (1 - u) + 0.33 * rnd(i * 4),
          -1.32 - rnd(i * 5),
        )
        o.rotation.set(2 * t + i, 3 * t, 2 * t + 0.33 * i)
        o.updateMatrix()
        flutter.setMatrixAt(i, o.matrix)
      }
      flutter.instanceMatrix.needsUpdate = true
    }
    return speech ? bubble : undefined
  }
}
