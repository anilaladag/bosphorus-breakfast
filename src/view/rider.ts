import type { Miniatures } from '../world/miniatures'
import { flightPath, type Pose } from './flight'
import { warning } from './warning'
import * as T from 'three'
import {
  group,
  Sculpt,
  rnd,
  Spring,
  tau,
  mix,
  type Point,
  matte,
} from './sculpt'
import { shadowBrush } from '../world/foliage'
import { bread, tray } from './bakery'
import { gull } from './gull'
import type { Frame } from '../core/frame'
import { clamp, diveLead } from '../config'

const skin = 0xc47b50,
  skinLight = 0xe69e6d,
  tan = 0x273952,
  dark = 0x272638,
  pants = 0x345379,
  linen = 0xfff5d9,
  coral = 0xf5472b,
  orange = 0xff7750,
  slate = 0x213849
function legs(root: T.Group) {
  const boots = new Sculpt(),
    knees = new T.Group()
  root.add(knees)
  for (const i of [-1, 1]) {
    const a = i * 0.09,
      b = i * 0.31
    const r: Point = [0, i * 0.3 - 0.8, 0]
    boots.ball(skin, a, 0.045, b, 0.057, 0.05, 0.074)
    boots.ball(skinLight, a - 0.037, 0.035, b + 0.025, 0.078, 0.043, 0.123, r)
    boots.ball(skinLight, a, 0.098, b, 0.043, 0.103, 0.052)
    for (let j = 0; j < 5; j++)
      boots.ball(
        skinLight,
        a - 0.1 + 0.015 * j,
        0.023,
        b + 0.058 + j * 0.014,
        0.015,
        0.017,
        0.023,
        r,
        8,
      )
    const knee: Point = [a - 0.115, 0.436, b + 0.07]
    const thigh: Point = [a * 0.75, 0.747, 0.062 * i - 0.01]
    const leg = new Sculpt()
    leg.rod(skinLight, [a, 0.111, b], knee, 0.045, 0.079)
    leg.ball(
      skinLight,
      a - 0.061,
      0.313,
      b + 0.045,
      0.068,
      0.125,
      0.069,
      [0.09, 0, 0.21],
    )
    leg.rod(
      tan,
      [a - 0.051, 0.3, b + 0.038],
      [a - 0.074, 0.364, b + 0.048],
      0.089,
      0.091,
    )
    leg.rod(pants, [a - 0.06, 0.314, b + 0.042], knee, 0.086, 0.099)
    leg.rod(
      0x6386a0,
      [a - 0.045, 0.304, b + 0.039],
      [a - 0.06, 0.341, b + 0.044],
      0.091,
      0.093,
    )
    leg.ball(pants, ...knee, 0.102, 0.102, 0.106)
    leg.rod(pants, knee, thigh, 0.102, 0.128, 14)
    leg.ball(pants, ...thigh, 0.128, 0.13, 0.14)
    leg.stroke(
      tan,
      0.006,
      [
        [a - 0.03, 0.342, b + i * 0.105],
        [knee[0] + 0.014, 0.448, knee[2] + i * 0.1],
        [a + 0.017, 0.69, i * 0.26],
      ],
      9,
    )
    leg.mesh(knees, true)
  }
  boots.mesh(root, true)
  return knees
}
function torso(body: T.Group) {
  const top = new Sculpt()
  top.loft(
    linen,
    [
      [-0.148, 0],
      [-0.143, 0.28, 0.201, 0, -0.01],
      [-0.118, 0.284, 0.203, 0, -0.01],
      [-0.056, 0.257, 0.198],
      [0.04, 0.225, 0.174],
      [0.1, 0.204, 0.136],
      [0.4, 0.223, 0.136],
      [0.499, 0.227, 0.113],
      [0.54, 0.133, 0.099],
      [0.54, 0],
    ],
    24,
    0.81,
  )
  top.loft(
    coral,
    [
      [0.082, 0],
      [0.08, 0.193, 0.134],
      [0.095, 0.21, 0.144],
      [0.224, 0.217, 0.153],
      [0.361, 0.233, 0.16],
      [0.467, 0.239, 0.133],
      [0.509, 0.206, 0.107],
      [0.54, 0.111, 0.069],
      [0.544, 0],
    ],
    24,
    0.76,
  )
  for (const y of [0.16, 0.328]) {
    const w = y < 0.2 ? 0.222 : 0.233,
      d = y < 0.2 ? 0.152 : 0.16
    top.loft(
      slate,
      [
        [y - 0.026, w - 0.008, d - 0.008],
        [y - 0.021, w, d],
        [y + 0.019, w, d],
        [y + 0.023, w - 0.003, d - 0.007],
      ],
      24,
      0.76,
    )
    top.box(0x182331, 0, y, 0.162, 0.092, 0.056, 0.023)
    top.box(0x7e827b, 0, y, 0.175, 0.048, 0.028, 0.009)
  }
  for (const i of [-1, 1]) {
    top.ball(orange, i * 0.174, 0.478, 0, 0.071, 0.079, 0.112, [0, 0.23 * i, 0])
    top.stroke(
      0xc12e27,
      0.009,
      [
        [0.142 * i, 0.091, -0.128],
        [0.179 * i, 0.3, -0.121],
        [0.198 * i, 0.471, -0.094],
        [0.165 * i, 0.529, -0.069],
      ],
      9,
    )
    top.stroke(
      0xffc899,
      0.006,
      [
        [0.152 * i, 0.096, -0.126],
        [0.183 * i, 0.28, -0.119],
        [0.204 * i, 0.466, -0.083],
      ],
      8,
    )
    top.box(0xffecbd, 0.125 * i, 0.415, -0.132, 0.067, 0.036, 0.012, [
      0,
      -i * 0.32,
      0.09 * i,
    ])
  }
  top.box(slate, 0, 0.29, 0.149, 0.017, 0.379, 0.017)
  top.ball(linen, 0, 0.534, 0, 0.149, 0.053, 0.113)
  top.rod(skin, [0, 0.495, 0], [0, 0.693, 0.025], 0.079, 0.083)
  // A stitched sun and gull on the back of the life jacket.
  top.ball(slate, 0, 0.406, -0.157, 0.077, 0.067, 0.014)
  top.ball(0xffad28, 0, 0.409, -0.164, 0.064, 0.055, 0.012)
  for (const i of [-1, 1])
    top.stroke(
      linen,
      0.008,
      [
        [0, 0.392, -0.18],
        [i * 0.028, 0.419, -0.18],
        [i * 0.059, 0.413, -0.176],
      ],
      7,
    )
  for (let j = -5; j <= 5; j++)
    top.box(
      0xffad79,
      j * 0.025,
      0.114,
      -0.146 + j * j * 0.00079,
      0.014,
      0.004,
      0.004,
    )
  // A quilted back with reflective piping and two rows of topstitching.
  for (const side of [-1, 1]) {
    for (const y of [0.231, 0.275]) {
      top.stroke(
        0xc32f27,
        0.004,
        [
          [side * 0.01, y, -0.151],
          [side * 0.115, y + 0.01, -0.14],
          [side * 0.18, y + 0.018, -0.104],
        ],
        9,
      )
    }
    top.stroke(
      0xf9c46a,
      0.006,
      [
        [side * 0.084, 0.493, -0.114],
        [side * 0.105, 0.51, -0.099],
        [side * 0.13, 0.535, -0.064],
      ],
      6,
    )
    top.box(0xffedd9, side * 0.138, 0.381, -0.132, 0.058, 0.009, 0.01, [
      0,
      -side * 0.41,
      0,
    ])
  }
  top.mesh(body, true)
}
function hair(body: T.Group, models: Miniatures) {
  const head = group(body, 0, 0.576, 0.019)
  const face = new Sculpt(),
    curls = new Sculpt()
  const eyes = new Sculpt()
  face.loft(
    skinLight,
    [
      [0.004, 0.02, 0.04, 0, 0.065],
      [0.024, 0.077, 0.078, 0, 0.04],
      [0.079, 0.117, 0.11, 0, 0.02],
      [0.16, 0.127, 0.126],
      [0.247, 0.12, 0.111],
      [0.294, 0.076, 0.059],
      [0.313, 0.01],
    ],
    24,
  )
  face.ball(skinLight, 0, 0.107, 0.128, 0.028, 0.024, 0.033)
  curls.ball(0x2e2023, 0, 0.175, -0.049, 0.128, 0.119, 0.107, undefined, 18)
  for (const i of [-1, 1]) {
    face.ball(skinLight, i * 0.124, 0.113, -0.012, 0.028, 0.044, 0.025)
    face.ball(skin, i * 0.132, 0.11, -0.001, 0.019, 0.029, 0.019)
    eyes.ball(0xfffae0, i * 0.047, 0.143, 0.113, 0.036, 0.038, 0.024)
    face.ball(
      0xf88d65,
      i * 0.079,
      0.109,
      0.099,
      0.028,
      0.01,
      0.014,
      [0, i * 0.32, 0],
      9,
    )
    for (let k = 0; k < 3; k++)
      face.ball(
        0xad5b3d,
        i * (0.061 + 0.011 * k),
        0.118 + 0.007 * (k % 2),
        0.115 - 0.007 * k,
        0.003,
        0.003,
        0.003,
        undefined,
        6,
      )
    eyes.ball(0x553122, i * 0.05, 0.143, 0.134, 0.023, 0.028, 0.014)
    eyes.ball(0x181526, i * 0.05, 0.146, 0.14, 0.018, 0.022, 0.011)
    eyes.ball(0xefa267, i * 0.055, 0.13, 0.149, 0.004, 0.0025, 0.002)
    eyes.ball(0xffffee, i * 0.042, 0.151, 0.149, 0.006, 0.006, 0.003)
    face.ball(dark, i * 0.052, 0.198, 0.117, 0.037, 0.008, 0.011, [
      0,
      0.25 * i,
      i > 0 ? 0.24 : 0.093,
    ])
    face.ball(dark, i * 0.12, 0.17, 0.034, 0.019, 0.068, 0.025)
  }
  face.stroke(
    0x6c271a,
    0.006,
    [
      [-0.038, 0.073, 0.119],
      [-0.013, 0.062, 0.128],
      [0.025, 0.063, 0.123],
      [0.048, 0.085, 0.117],
    ],
    10,
  )
  face.ball(0x7c2920, 0.006, 0.062, 0.124, 0.031, 0.015, 0.009)
  face.ball(0xffefda, 0.006, 0.067, 0.13, 0.025, 0.006, 0.006)
  // The sculpted hair sits over a cropped nape. Only the nape remains
  // visible with hats so the visor cannot intersect the fringe.
  const fringe = models.piece('curls', 0.273, 0.341, 0.316)
  fringe.rotation.y = -Math.PI / 2
  fringe.position.set(0, 0.088, -0.013)
  head.add(fringe)
  const gaze = eyes.mesh(head)
  gaze.geometry.translate(0, -0.143, 0)
  gaze.position.y = 0.143
  face.mesh(head, true)
  const locks = curls.mesh(head, true)
  head.scale.set(1.35, 1.21, 1.35)
  const fisherman = models.piece('beret', 0.174, 0.405, 0.341)
  fisherman.position.set(0, 0.197, 0.028)
  fisherman.rotation.y = -Math.PI / 2
  const hat = models.piece('hat', 0.207, 0.526, 0.526)
  hat.position.set(0, 0.173, -0.009)
  hat.rotation.y = -0.15
  head.add(fisherman, hat)
  return { head, hat, fisherman, locks, fringe, gaze }
}
function arm(body: T.Group, i: number) {
  const up = group(body, i * 0.219, 0.46, 0.004)
  const hand = group(up, i * 0.255, -0.07, 0.018)
  const sleeve = new Sculpt()
  sleeve.ball(linen, i * 0.019, 0, 0, 0.094, 0.082, 0.083)
  sleeve.rod(
    linen,
    [i * 0.02, 0.003, 0],
    [i * 0.248, -0.069, 0.017],
    0.085,
    0.065,
  )
  sleeve.rod(
    0xe6dbbd,
    [i * 0.162, -0.038, 0.009],
    [i * 0.244, -0.064, 0.014],
    0.079,
    0.078,
  )
  sleeve.rod(
    linen,
    [i * 0.192, -0.045, 0.008],
    [i * 0.235, -0.061, 0.013],
    0.081,
    0.08,
  )
  for (let n = 0; n < 2; n++) {
    const x = 0.085 + n * 0.043
    sleeve.rod(
      0x245170,
      [i * x, -x * 0.24, 0.005],
      [i * (x + 0.019), -(x + 0.019) * 0.24, 0.007],
      0.083 - n * 0.003,
      0.082 - n * 0.003,
    )
  }
  sleeve.ball(skinLight, i * 0.249, -0.068, 0.017, 0.06, 0.055, 0.051)
  sleeve.mesh(up, true)
  const fore = new Sculpt()
  fore.rod(skinLight, [0, 0, 0], [i * 0.226, -0.01, 0.007], 0.053, 0.031, 12)
  fore.ball(skinLight, i * 0.065, 0, 0.004, 0.091, 0.05, 0.046)
  fore.ball(skinLight, i * 0.261, -0.008, 0.005, 0.071, 0.026, 0.045)
  fore.ball(
    skinLight,
    i * 0.26,
    -0.015,
    0.051,
    0.049,
    0.013,
    0.016,
    [0, -0.53 * i, 0],
    8,
  )
  for (let k = 0; k < 4; k++)
    fore.ball(
      skinLight,
      i * (0.324 - 0.012 * Math.abs(k - 2)),
      -0.015,
      k * 0.02 - 0.026,
      0.041,
      0.012,
      0.011,
      [0, 0.06 * i * (2 - k), -0.12 * i],
      8,
    )
  if (i > 0) {
    fore.rod(
      0x087684,
      [i * 0.167, -0.006, 0.007],
      [i * 0.211, -0.008, 0.007],
      0.046,
      0.044,
    )
    fore.rod(
      0x77efdb,
      [i * 0.184, -0.007, 0.007],
      [i * 0.195, -0.007, 0.007],
      0.047,
      0.046,
    )
  }
  fore.mesh(hand, true)
  return { up, hand }
}
function boards(root: T.Group) {
  const sky = group(root),
    ski = group(root)
  const base = new Sculpt()
  base.loft(
    0xf5eed7,
    [
      [-0.074, 0],
      [-0.071, 0.195, 0.753],
      [-0.048, 0.253, 0.832],
      [-0.022, 0.272, 0.858],
      [0.018, 0.271, 0.843],
      [0.036, 0.22, 0.778],
      [0.037, 0],
    ],
    32,
    0.7,
  )
  base.loft(
    0x2a494b,
    [
      [0.033, 0.201, 0.677],
      [0.041, 0.206, 0.675],
      [0.043, 0],
    ],
    28,
    0.7,
  )
  base.box(slate, 0, -0.454, -0.42, 0.038, 0.87, 0.095)
  base.ball(slate, 0, -0.888, -0.405, 0.056, 0.069, 0.306)
  base.ball(0x112632, 0, -0.89, -0.144, 0.411, 0.023, 0.088)
  base.ball(0x112632, 0, -0.861, -0.748, 0.234, 0.017, 0.068)
  base.mesh(sky, true)
  const tint = new T.MeshStandardMaterial({ color: 0xef9f31, roughness: 0.66 })
  new Sculpt()
    .loft(
      0xffffff,
      [
        [-0.042, 0.264, 0.847],
        [-0.014, 0.277, 0.863],
        [0.01, 0.275, 0.852],
      ],
      32,
      0.7,
    )
    .mesh(sky, false, tint)
  const jet = new Sculpt()
  jet.loft(
    slate,
    [
      [-0.37, 0.12, 1],
      [-0.065, 0.61, 1.5],
      [0.142, 0.632, 1.61],
      [0.241, 0.59, 1.56],
      [0.25, 0],
    ],
    32,
    0.67,
  )
  jet.loft(
    0x1c9999,
    [
      [0.181, 0.648, 1.607],
      [0.278, 0.61, 1.56],
      [0.458, 0.534, 0.762, 0, 0.735],
      [0.743, 0.36, 0.52, 0, 0.7],
      [0.76, 0],
    ],
    24,
    0.77,
  )
  jet.loft(
    0xe1eee4,
    [
      [0.261, 0.51, 0.535, 0, 0.88],
      [0.712, 0.41, 0.484, 0, 0.83],
      [0.791, 0.308, 0.29, 0, 0.7],
      [0.81, 0],
    ],
    22,
    0.71,
  )
  jet.ball(slate, 0, 0.479, -0.469, 0.288, 0.179, 0.756, undefined, 20)
  jet.ball(0x14202d, 0, 0.746, 0.503, 0.326, 0.199, 0.24)
  jet.rod(slate, [-0.391, 0.908, 0.454], [0.391, 0.908, 0.454], 0.042)
  for (const i of [-1, 1])
    jet.ball(0xffe2a1, 0.429 * i, 0.511, 1.026, 0.061, 0.065, 0.169, [
      0.2,
      -i * 0.48,
      0,
    ])
  jet.mesh(ski, true)
  return { sky, ski, tint }
}

export function rider(scene: T.Scene, models: Miniatures) {
  const root = group(scene),
    mount = group(root),
    feet = group(root)
  const board = boards(mount)
  const knees = legs(feet)
  const body = group(feet),
    arms = [arm(body, -1), arm(body, 1)]
  torso(body)
  const { head, hat, fisherman, locks, fringe, gaze } = hair(body, models)
  const plate = group(body),
    rings = tray(plate)
  const bite = new T.Mesh(bread(), matte)
  const birds = Array.from({ length: 5 }, () => gull(plate))
  birds[0].h.add(bite)
  bite.rotation.x = 1.38
  bite.scale.setScalar(1.58)
  bite.position.set(0, -0.041, 0.215)
  const shadow = new T.Mesh(new T.PlaneGeometry(2.32, 1.12), shadowBrush())
  shadow.material.opacity = 0.6
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  const warn = warning(plate)
  const pose: Pose = {
    x: 0,
    y: 0,
    z: 0,
    bank: 0,
    pitch: 0,
    yaw: 0,
    spread: 1,
    effort: 0,
  }
  let lastSide = 1,
    missSide = 1,
    missSeat = 0,
    missHeight = 0.12,
    swipeSide = 1,
    missX = 0,
    missZ = 0,
    peck = 0
  const flying = Array.from({ length: 4 }, () => {
    const loaf = new T.Mesh(bread(), matte)
    scene.add(loaf)
    return { mesh: loaf, t: 3, axis: 0, x: 0, z: 0, y: 0 }
  })
  let swipe = 0,
    loss = 0,
    last = 12,
    hit = 0,
    sat = 0,
    flee = 0,
    miss = 0,
    flap = 0
  const lean = new Spring(0),
    bend = new Spring(0),
    delay = new Spring(0, 8),
    pitch = new Spring(0, 19),
    raise = new Spring(0),
    reach = new Spring(0)
  return (f: Frame, yaw: number, snap: boolean, visible: boolean) => {
    const { s, save, time: t, dt } = f
    const jet = save.vehicle === 'jetski',
      dock = f.phase === 'dock'
    const cover = f.scene === 'cover',
      hero = f.scene === 'hero',
      close = hero || cover || (f.scene === 'gulls' && f.dt === 0)
    const x = s.x,
      z = s.z,
      alt = dock ? 0.015 : s.height
    root.visible = shadow.visible = visible
    if (snap) {
      hit = swipe = loss = flee = miss = peck = flap = 0
      last = s.simit
      sat = s.gullsOnTray
      for (const obj of flying) obj.t = 3
    }
    if (!visible) {
      warn.visible = false
      for (const obj of flying) obj.mesh.visible = false
      return
    }
    let dive = 3,
      side = 1
    for (let j = 0; j < s.dives.length; j++) {
      const d = s.dives[j]
      if (!d.done && d.at - s.time < dive) {
        dive = d.at - s.time
        side = (j + d.flock) % 2 ? 1 : -1
      }
    }
    const danger = dive <= diveLead && dive >= 0
    for (const ev of f.events) {
      switch (ev.type) {
        case 'crash':
        case 'collision':
          hit = 1
          break
        case 'shoo':
          swipeSide = lastSide
          swipe = 1
          if (sat) flee = 1
          break
        case 'gullMiss':
          miss = 1
          missSide = lastSide
          missSeat = s.gullsOnTray
          const flyingBird =
            birds[f.events.some((e) => e.type === 'shoo') ? sat : missSeat].g
          missHeight = flyingBird.position.y
          missX = flyingBird.position.x
          missZ = flyingBird.position.z
          break
        case 'gullEat':
          peck = 1
          break
        case 'gullLand':
          flap = 1
          peck = 1
          break
        case 'gullsScared':
          flee = 1
          break
      }
    }
    if (
      last > s.simit &&
      !f.events.some((e) => e.type === 'gullLand' || e.type === 'gullEat')
    ) {
      for (let j = 0; j < last - s.simit; j++) {
        const obj = flying[loss++ % 4]
        obj.x = x
        obj.z = z
        obj.y = alt + 1.923
        obj.axis = yaw
        obj.t = 0
      }
    }
    last = s.simit
    for (let j = 0; j < flying.length; j++) {
      const obj = flying[j],
        m = obj.mesh,
        u = obj.t
      m.visible = u < 1
      if (m.visible) {
        const side = (j % 2 ? 1 : -1) * 2.1,
          forward = 6 + j
        m.position.set(
          obj.x +
            u * (Math.cos(obj.axis) * side + Math.sin(obj.axis) * forward),
          obj.y + u * 1.3 - 5.7 * u * u,
          obj.z +
            u * (Math.cos(obj.axis) * forward - Math.sin(obj.axis) * side),
        )
        m.rotation.set(8 * u, 4 * u, 6 * u)
        m.scale.setScalar(1.25)
        obj.t += dt
      }
    }
    if (!flee) sat = s.gullsOnTray
    if (s.status === 'failed') flee = 1 - Math.min(1, f.elapsed)
    root.position.set(x, alt + 0.068 + 0.012 * Math.sin(t * 6), z)
    root.rotation.y = yaw
    mount.rotation.x = pitch.to(
      clamp(-s.vy * 0.11 - (f.lift ? 0.041 : 0), -0.18, 0.08),
      dt,
      snap,
    )
    board.sky.visible = !jet
    board.ski.visible = jet
    board.tint.color.setHex(
      save.board === 'sesame'
        ? 0xf1a03e
        : save.board === 'tulip'
          ? 0xcb3824
          : 0x178f96,
    )
    const roll = lean.to(
      -s.yawRate * 0.36 + Math.sin(t * 13) * hit * 0.13,
      dt,
      snap,
    )
    mount.rotation.z = 0.41 * roll
    feet.position.set(0, jet ? 0.383 : 0.041, jet ? -0.218 : 0)
    feet.rotation.set(0.36 * mount.rotation.x, jet ? 0.64 : 0, 0.26 * roll)
    const crouch = bend.to(
      clamp(
        (hero ? 0.131 : 0.036) +
          0.042 * (1 - alt) +
          0.032 * Math.sin(t * 2.5) -
          0.049 * s.vy +
          0.19 * hit +
          (danger ? 0.082 : 0) +
          (jet ? 0.075 : 0),
        -0.027,
        0.241,
      ),
      dt,
      snap,
    )
    knees.scale.set(1.12, 1 - crouch / 0.84, 1.035)
    body.scale.set(1.11, 1, 1.06)
    body.position.set(0.014, 0.806 - crouch, 0)
    body.rotation.set(
      0.12 + crouch * 0.51 + Math.sin(t * 3.1) * 0.019,
      hero ? 0.11 : -0.55 + roll * 0.4,
      roll,
      'YXZ',
    )
    head.rotation.set(
      -0.1 - crouch * 0.34,
      cover ? 1.24 : hero ? 1.44 : 0.49 + 0.33 * Math.sin(t * 1.6),
      -0.6 * roll,
    )
    fringe.visible = save.hat === 'none'
    locks.scale.y = fringe.visible ? 1 : 0.9
    fisherman.visible = save.hat === 'fisherman'
    hat.visible = save.hat === 'straw'
    const blink = (t + 0.64) % 3.51
    gaze.scale.y =
      blink < 0.14 ? 1 - 0.95 * Math.sin((Math.PI * blink) / 0.14) : 1
    // The cushion rests on the crown even when the rider dips one shoulder.
    plate.position
      .set(0, save.hat === 'none' ? 0.511 : 0.54, 0)
      .applyQuaternion(head.quaternion)
      .add(head.position)
    plate.rotation.set(
      -body.rotation.x - feet.rotation.x + 0.018 * Math.sin(5 * t),
      -body.rotation.y,
      -roll * 0.84 + delay.to(-roll * 0.3, dt, snap) + 0.025 * Math.sin(4 * t),
      'ZXY',
    )
    rings.count = s.simit
    rings.rotation.y = 0.18
    bite.visible = close || (s.gullsOnTray > 0 && peck > 0.11 && peck < 0.71)
    const up = raise.to(s.status === 'arrived' ? 1 : 0, dt, snap)
    const spread = reach.to(jet ? 1 : 0, dt, snap)
    const shoo = Math.sin(swipe * Math.PI)
    for (let j = 0; j < 2; j++) {
      const side = j ? 1 : -1,
        arm = arms[j]
      const gesture = side === swipeSide ? shoo : 0
      const wind =
        Math.sin(t * 3.6 + j * 2) * 0.077 +
        Math.sin(t * 13 + j * 3) * hit * 0.75
      const balance = clamp(
        -side * roll * 1.25 + 0.18 * s.vy + wind,
        -0.53,
        0.54,
      )
      arm.up.rotation.set(
        side * (0.13 + gesture * 0.84),
        side *
          ((hero ? -0.26 : -0.1) +
            side * (cover ? -0.34 : hero ? -0.46 : 0.18) -
            spread * 1.13 +
            gesture * Math.sin(swipe * 6.28) * 0.64),
        side *
          (0.02 +
            (cover ? -0.15 : hero ? -0.31 : 0.2) * side +
            balance +
            up * 1.22 -
            spread * 0.56 +
            gesture * 0.71),
        'YXZ',
      )
      arm.hand.rotation.set(
        side * (wind - 0.12 + gesture * 0.62),
        -side * (0.34 + 0.17 * Math.sin(t * 2.2 + j)),
        side *
          (0.27 -
            0.18 * side +
            wind +
            up * 0.34 +
            gesture * (0.7 + 0.5 * Math.sin(swipe * 12))),
      )
    }
    shadow.position.set(x - 0.44, 0.082, z - 0.27)
    shadow.rotation.z = -yaw + Math.PI / 2
    const count = s.gullsOnTray
    const departing = flee > 0 && count === 0
    const perchX = (j: number) => (j === 0 ? 0.278 : j === 1 ? -0.302 : 0)
    const perchZ = (j: number) => (j === 2 ? -0.204 : j === 1 ? 0.016 : 0.123)
    const top =
      s.simit > 11 ? 0.257 : s.simit > 7 ? 0.173 : s.simit ? 0.095 : 0.025
    warn.visible = false
    for (const b of birds) b.g.visible = false
    for (let j = 0; j < (departing ? sat : count); j++) {
      const bird = birds[j],
        g = bird.g
      const u = departing ? 1 - flee : 0
      const kick = j === count - 1 ? flap : 0
      g.visible = true
      g.position.set(
        perchX(j) + 3.8 * (j === 1 ? -1 : 1) * u,
        top +
          0.008 * Math.sin(t * 5 + j) +
          u * 3.2 +
          0.61 * Math.sin(Math.PI * u),
        perchZ(j) - u * (1.2 + j),
      )
      g.scale.setScalar(1.25)
      const facing = j === 0 ? -2.47 : j === 1 ? 2.47 : -0.94
      const touchYaw = -lastSide * 2.54
      g.rotation.set(
        -0.38 * kick - 0.41 * u,
        mix(facing, touchYaw, kick) + u * 1.17,
        0.046 * Math.sin(t * 4 + j),
        'YXZ',
      )
      // A second bird springs up for a better look at the stolen ring.
      if (j === 1 && !departing) {
        const hop = 0.52 + 0.48 * Math.cos(t * 4.21)
        g.position.y += 0.168 * hop
        g.rotation.x += 0.25 * hop
        g.rotation.z -= 0.14 * hop
        g.rotation.y += 0.4 * hop
      }
      if (cover) {
        g.position.set(-0.3, 0.53, -0.36)
        g.rotation.set(0.04, -0.21, -0.16)
        g.scale.setScalar(1.77)
      }
      if (hero) {
        g.position.set(-0.41, 0.31 + 0.035 * Math.cos(t * 5), -0.1)
        g.rotation.set(0.03, 1.475, -0.08)
        g.scale.setScalar(1.63)
      }
      const open = departing
        ? 1
        : close && j === 0
          ? 0.98
          : j === 1
            ? Math.max(kick, 0.23 + 0.17 * Math.cos(t * 4.21))
            : kick
      bird.flap(
        t + j,
        open,
        close ? 0.61 : 1,
        departing || close
          ? 0
          : peck > 0.1
            ? Math.max(0, peck - 0.65) * 2.7
            : 0.72 * Math.max(0, Math.sin(3.3 * t + 2 * j)) ** 6,
      )
    }
    if (danger) {
      lastSide = side
      const bird = birds[departing ? sat : count],
        g = bird.g
      flightPath(pose, dive, side)
      g.visible = true
      g.position.set(
        perchX(count) + pose.x,
        top + pose.y,
        perchZ(count) + pose.z,
      )
      g.scale.setScalar(1.25)
      g.rotation.set(pose.pitch, pose.yaw, pose.bank, 'YXZ')
      bird.flap(t + count, pose.spread, pose.effort)
      const u = dive / diveLead
      warn.visible = dive > 0.055
      const size =
        (0.39 + 0.31 * u) *
        (save.reducedMotion ? 1 : 1 + 0.112 * Math.sin(19 * dive))
      warn.position.set(side * (0.968 + 0.23 * u), 0.49 + 0.24 * u, 0.11)
      warn.scale.setScalar(size)
      warn.material.rotation = -side * (0.17 + 0.055 * Math.cos(dive * 16))
    }
    if (miss > 0) {
      const bird = birds[4],
        g = bird.g,
        u = 1 - miss
      g.visible = true
      g.scale.setScalar(1.25)
      g.position.set(
        missX + missSide * (Math.abs(missX) > 0.75 ? 1 : -1) * 5.1 * u,
        missHeight + 0.03 + u * 0.49 + u * u * 3.36,
        missZ - u * 1.1,
      )
      g.rotation.set(
        -0.32 - 0.4 * u,
        -missSide * (2.54 - 0.97 * u),
        missSide * 0.42 * u,
        'YXZ',
      )
      bird.flap(t + missSeat, 1, 0.91)
    }
    peck = Math.max(0, peck - 1.29 * dt)
    hit = Math.max(0, hit - 1.68 * dt)
    swipe = Math.max(0, swipe - 1.6 * dt)
    miss = Math.max(0, miss - 1.67 * dt)
    flee = Math.max(0, flee - dt)
    flap = Math.max(0, flap - 2.28 * dt)
  }
}
