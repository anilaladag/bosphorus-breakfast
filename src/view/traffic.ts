import type { Miniatures } from '../world/miniatures'
import { submarine } from './submarine'
import { stern, slope, wakeLength } from '../sim/water'
import { crossingTraffic } from '../sim/course'
import * as T from 'three'
import { Sculpt, group, rnd, tau, matte } from './sculpt'
import type { MapData } from '../world/mapData'
import type { Frame } from '../core/frame'
import { toWorld } from '../world/route'
import { clamp } from '../config'

const white = 0xfff6dc,
  navy = 0x182d39,
  glass = 0x254457,
  red = 0xd73a25,
  gold = 0xf9af28,
  wood = 0x975329,
  foam = 0xfffbee
export function flag(parent: T.Object3D, x: number, y: number, z: number) {
  const cloth = new Sculpt()
  cloth.box(0xca1926, 0, -0.62, -0.95, 0.04, 1.24, 1.9)
  cloth.ball(white, 0, -0.62, -0.68, 0.035, 0.334, 0.334)
  cloth.ball(0xca1926, 0, -0.62, -0.764, 0.043, 0.269, 0.269)
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5
    cloth.rod(
      white,
      [0, -0.62, -1.21],
      [0, -0.62 + 0.178 * Math.sin(a), -1.21 + 0.178 * Math.cos(a)],
      0.089,
      0.006,
      6,
    )
  }
  const m = cloth.mesh(parent)
  m.position.set(x, y, z)
  return m
}
function ferry() {
  const ship = new T.Group(),
    hull = new Sculpt()
  hull.loft(
    navy,
    [
      [-1.2, 4, 24],
      [0.16, 5.1, 28],
      [1.15, 5.41, 29.2],
      [2.38, 5.5, 30],
      [2.4, 0],
    ],
    36,
    0.55,
  )
  hull.loft(
    red,
    [
      [0.02, 5.29, 28.49],
      [0.32, 5.39, 28.86],
    ],
    36,
    0.55,
  )
  hull.loft(
    white,
    [
      [1.33, 5.51, 29.67],
      [2.27, 5.62, 30.12],
      [2.26, 0],
    ],
    36,
    0.55,
  )
  hull.box(0xbdb2a0, 0, 2.37, -0.6, 10.86, 0.24, 47)
  for (let i = 0; i < 2; i++) {
    const y = 2.51 + 2.62 * i
    hull.box(white, 0, y + 1.23, 0.6, 9.66, 2.46, 39.5)
    hull.box(white, 0, y + 2.54, -0.69, 10.56, 0.34, 45.3)
    for (const j of [-1, 1]) {
      hull.box(wood, j * 5.26, y + 2.53, -0.74, 0.12, 0.17, 45.4)
      for (let k = 0; k < 20; k++)
        hull.box(glass, j * 4.83, y + 1.35, -17.96 + 1.94 * k, 0.14, 1.34, 1.49)
      for (let k = 0; k < 6; k++)
        hull.box(glass, j * 4.85, y + 1.41, 20.42 + k * 0.65, 0.08, 0.078, 0.48)
      for (let k = 0; k < 15; k++) {
        hull.box(navy, j * 5.14, y + 0.49, -22.1 + 3.12 * k, 0.07, 1.08, 0.074)
      }
      hull.box(0x805232, j * 5.14, y + 1.05, -0.2, 0.09, 0.13, 44.66)
      hull.rod(white, [j * 4.93, y, -22.53], [j * 4.93, y + 2.5, -22.53], 0.113)
    }
    for (let k = 0; k < 6; k++)
      for (const j of [-1, 1]) {
        hull.box(
          glass,
          -3.87 + 1.55 * k,
          y + 1.37,
          0.6 + 19.75 * j,
          1.19,
          1.36,
          0.063,
        )
      }
    for (let k = 0; k < 9; k++) {
      const x = -4.25 + k * 1.05,
        z = -21.68 + rnd(k) * 1.32
      hull.rod(
        [0xce4437, 0x558697, 0xb8783c, 0x403631][k % 4],
        [x, y, z],
        [x, y + 1.34, z],
        0.191,
        0.221,
        6,
      )
      hull.ball(0xe9a573, x, y + 1.5, z, 0.156, 0.19, 0.178, undefined, 6)
    }
  }
  hull.box(white, 0, 8.95, 12, 8.81, 2.8, 6.9)
  hull.box(white, 0, 10.41, 12, 9.65, 0.27, 7.64)
  for (let i = -3; i <= 3; i++)
    hull.box(glass, i * 1.18, 9.31, 15.5, 1.046, 1.43, 0.13)
  for (const i of [-1, 1])
    for (let j = -2; j <= 2; j++)
      hull.box(glass, i * 4.42, 9.31, 12 + j * 1.26, 0.1, 1.43, 1.12)
  hull.rod(gold, [0, 7, -4], [0, 14, -4.8], 1.81, 1.71, 18)
  hull.rod(navy, [0, 13.31, -4.73], [0, 14.5, -4.87], 1.75, 1.71, 18)
  hull.box(white, 0, 8.19, -4, 5.55, 1.16, 5.68)
  hull.rod(navy, [0, 10.3, 11], [0, 17.61, 10.5], 0.131, 0.053)
  hull.rod(white, [-2.34, 14, 10.7], [2.34, 14, 10.7], 0.078)
  hull.rod(navy, [0, 2, -27.83], [0, 7.4, -27.87], 0.09, 0.063)
  for (const i of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      hull.ring(
        navy,
        i * 5.49,
        1.54,
        -15 + j * 7.5,
        0.388,
        0.136,
        [0, Math.PI * 0.5, 0],
        9,
      )
    for (let j = 0; j < 4; j++)
      hull.ring(
        red,
        i * 5.18,
        6.09,
        -13 + j * 8.52,
        0.408,
        0.123,
        [0, Math.PI * 0.5, 0],
        10,
      )
  }
  hull.mesh(ship, true).name = 'Ferry hull'
  const bow = new Sculpt()
  for (const i of [-1, 1]) {
    bow.stroke(
      foam,
      0.28,
      [
        [i * 0.3, 0, 30],
        [i * 3.97, 0.22, 26],
        [i * 5.21, 0.42, 21],
        [i * 6.63, 0.18, 13],
        [i * 8.28, 0.04, 7],
      ],
      24,
    )
    for (let k = 0; k < 45; k++) {
      const w = rnd(k * 9) * 0.96
      bow.ball(
        0xd0f4e6,
        i * (0.31 + Math.sqrt(k) * 1.17 + w),
        0.23 + w * 0.33,
        29.22 - k * 0.471,
        0.22 + w * 0.43,
        0.14 + w * 0.261,
        0.37 + w * 0.4,
        undefined,
        5,
      )
    }
  }
  bow.mesh(ship)
  flag(ship, 0, 7.41, -27.9)
  return ship
}

function buoy() {
  const b = new Sculpt()
  b.lathe(
    red,
    0,
    0,
    0,
    [
      [0.775, -0.31],
      [1, 0.028],
      [0.954, 0.329],
      [0.61, 0.55],
      [0.27, 1.64],
      [0.064, 1.72],
    ],
    18,
  )
  b.lathe(
    white,
    0,
    0,
    0,
    [
      [0.572, 0.686],
      [0.47, 1.068],
    ],
    18,
  )
  b.ring(navy, 0, 0.22, 0, 0.994, 0.057)
  b.rod(navy, [0, 1.4, 0], [0, 2.17, 0], 0.091)
  b.ball(gold, 0, 2.19, 0, 0.143, 0.186, 0.143)
  b.ring(0xaedfd5, 0, 0.012, 0, 1.261, 0.05, undefined, 19)
  return b.geometry()
}
function fishingBoat() {
  const b = new Sculpt()
  b.loft(
    0x376572,
    [
      [-0.44, 0.46, 1.75],
      [0.65, 0.951, 2.91],
      [0.703, 0.866, 2.76],
      [0.152, 0.688, 2.369],
      [0.135, 0],
    ],
    20,
    0.73,
  )
  b.loft(
    white,
    [
      [0.353, 0.855, 2.646],
      [0.553, 0.951, 2.861],
    ],
    20,
    0.73,
  )
  b.loft(
    wood,
    [
      [0.568, 0.938, 2.852],
      [0.698, 0.981, 2.94],
      [0.714, 0.85, 2.727],
    ],
    20,
    0.73,
  )
  for (let i = 0; i < 3; i++)
    b.box(0xc9814a, 0, 0.62, -1.41 + i * 1.41, 1.753, 0.093, 0.462)
  b.ball(0x842f2b, 0.03, 0.923, 0.012, 0.248, 0.36, 0.252)
  b.ball(0xdd9660, 0, 1.424, 0, 0.167, 0.211, 0.173)
  b.ball(gold, 0, 1.586, 0, 0.193, 0.131, 0.186)
  b.ring(gold, 0, 1.563, 0, 0.185, 0.044)
  b.ball(white, 0, 1.369, 0.092, 0.165, 0.141, 0.115)
  for (const i of [-1, 1]) {
    b.rod(navy, [i * 0.143, 0.641, 0.05], [i * 0.201, 0.679, 0.415], 0.109)
    b.rod(
      navy,
      [i * 0.201, 0.679, 0.415],
      [i * 0.245, 0.168, 0.484],
      0.102,
      0.07,
    )
    b.rod(
      0x993735,
      [i * 0.171, 1.152, 0.027],
      [i * 0.104, 1.024, 0.499],
      0.112,
      0.073,
    )
    b.ball(0xd78b5e, i * 0.103, 1.042, 0.558, 0.077)
  }
  b.stroke(
    navy,
    0.031,
    [
      [0, 0.91, 0.376],
      [0, 2.35, 1.464],
      [0, 3.07, 2.45],
      [0, 3.542, 3.63],
    ],
    16,
  )
  b.loft(
    0xb5e9dc,
    [
      [0.048, 1.098, 2.731],
      [0.055, 0.971, 2.45],
    ],
    24,
    0.68,
  )
  return b.geometry()
}
function line(parent: T.Object3D, a: number, b: number) {
  const l = new Sculpt()
  l.rod(white, [0, 0.25, 0], [0, 0.25, b - a], 0.069, 0.069, 6)
  l.rod(0x5f4c32, [0, 0.154, 0], [0, 0.154, b - a], 0.091, 0.091, 6)
  for (const z of [0, b - a]) {
    l.ball(red, 0, 0.241, z, 0.56, 0.798, 0.56)
    l.lathe(white, 0, 0, z, [
      [0.561, 0.32],
      [0.519, 0.579],
    ])
    l.rod(navy, [0, 0.234, z], [0, 1.82, z], 0.051)
    l.ball(red, 0, 1.823, z, 0.22, 0.286, 0.22)
    l.ring(0xc6e8df, 0, 0.071, z, 0.522, 0.036)
  }
  for (let i = 1; i < b - a; i += 2.8)
    l.ball(
      i % 2 < 1 ? red : gold,
      0,
      0.254,
      i,
      0.198,
      0.193,
      0.228,
      undefined,
      7,
    )
  return l.mesh(parent)
}
function crest() {
  const water = new Sculpt()
  // Continuous swell under irregular clusters of breaking foam.
  const crestHeight = (z: number) =>
    0.575 +
    0.127 * Math.sin(z * 0.47) +
    0.073 * Math.sin(z * 1.23) +
    0.062 * Math.cos(z * 0.18)
  const crestX = (z: number) =>
    0.43 * Math.sin(z * 0.411) +
    0.28 * Math.sin(z * 0.19) +
    0.18 * Math.cos(z * 0.91)
  for (let j = 0; j < 120; j++) {
    const z = j * 2 - 120 + 0.95 * (rnd(53 * j) - 0.5)
    const h = crestHeight(z)
    const offset = crestX(z)
    water.ball(
      0x80fbea,
      offset,
      h - 0.04,
      z,
      0.51 + 0.46 * rnd(j * 3),
      0.124,
      0.94 + 0.78 * rnd(9 * j),
      [0, 0.12 * Math.sin(z * 0.411), 0],
      6,
    )
    const density = 1 + Math.floor(5 * rnd(j * 13 + 11))
    for (let i = 0; i < density; i++) {
      const k = j * 17 + i
      const u = z + 2.6 * rnd(k + 5) - 1.3
      const width = 0.11 + 0.31 * rnd(5 * k)
      water.ball(
        foam,
        crestX(u) + 0.53 - 1.13 * rnd(k + 3),
        crestHeight(u) + 0.043 + 0.13 * rnd(k),
        u,
        width,
        0.082 + 0.083 * rnd(k * 7),
        width * (1.18 + 1.8 * rnd(11 * k)),
        undefined,
        5,
      )
    }
  }
  const g = new T.PlaneGeometry(4, 240, 10, 120)
  g.rotateX(-Math.PI / 2)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++)
    p.setXYZ(
      i,
      p.getX(i) + crestX(p.getZ(i)),
      crestHeight(p.getZ(i)) * Math.cos((p.getX(i) * Math.PI) / 4) ** 2,
      p.getZ(i),
    )
  g.computeVertexNormals()
  water.add(g, 0x168597)
  return water.geometry()
}
// Same seven-metre hull envelope for all three crossing boats. A red pennant
// distinguishes moving traffic from the decorative hulls moored on shore.
function launchWake() {
  const b = new Sculpt()
  b.rod(navy, [0, 0.24, -2.93], [0, 2.43, -2.93], 0.04)
  b.box(red, 0, 2.19, -3.37, 0.034, 0.48, 0.89)
  for (const side of [-1, 1]) {
    b.stroke(0x9ae9e6, 0.058, [
      [0, 0.12, 3.55],
      [1.25 * side, 0.21, 0.52],
      [1.84 * side, 0.15, -2.63],
      [3 * side, 0.045, -8],
    ])
    for (let j = 0; j < 65; j++) {
      const k = j + side * 77,
        u = rnd(k + 218)
      const spray = j % 3 === 0
      const size =
        (spray ? 0.028 : 0.08) + rnd(k + 68) * (spray ? 0.037 : 0.088)
      b.ball(
        j % 5 ? foam : 0xb5f7ee,
        side * (1.12 + 2.9 * u + (0.35 + u) * (rnd(k + 225) - 0.5)),
        0.058 + (spray ? 0.31 : 0.075) * rnd(k + 125) * (1 - u),
        1.23 - u * 12,
        size,
        0.8 * size,
        size * (spray ? 1 : 1.74),
        [0, -side * 0.25, 0],
        spray ? 5 : 8,
      )
    }
  }
  return b.geometry()
}

export function traffic(scene: T.Scene, map: MapData, models: Miniatures) {
  const r = map.route,
    heading = Math.atan2(r.left[0], r.left[1])
  const floats: T.Mesh[] = [],
    marker = buoy(),
    boat = fishingBoat()
  for (const [a, b] of r.buoys) {
    const pos = toWorld(map, a, b),
      m = new T.Mesh(marker, matte)
    m.position.set(pos.x, 0, pos.z)
    floats.push(m)
    scene.add(m)
  }
  for (const [[a, b], [, c]] of r.fishingLines) {
    const pos = toWorld(map, a, b),
      m = line(scene, b, c)
    m.position.set(pos.x, 0, pos.z)
    m.rotation.y = heading
    floats.push(m)
  }
  for (let i = 0; i < r.boats.length; i++) {
    const [a, b] = r.boats[i],
      pos = toWorld(map, a, b),
      m = new T.Mesh(boat, matte)
    const [ca, cb] = r.fishingLines[[0, 1, 3][i]][0]
    const end = toWorld(map, ca, i === 1 ? r.fishingLines[1][1][1] : cb)
    const yaw = Math.atan2(end.x - pos.x, end.z - pos.z)
    m.position.set(pos.x, 0, pos.z)
    m.rotation.y = yaw
    new Sculpt()
      .stroke(
        0xc2c6b5,
        0.018,
        [
          [pos.x + 3.63 * Math.sin(yaw), 3.54, pos.z + 3.63 * Math.cos(yaw)],
          [(pos.x + end.x) * 0.5, 1.33, (pos.z + end.z) * 0.5],
          [end.x, 0.2, end.z],
        ],
        12,
        5,
      )
      .mesh(scene)
    floats.push(m)
    scene.add(m)
  }
  const master = ferry(),
    ridge = crest()
  const dive = submarine(scene, heading)
  const swell = matte.clone()
  swell.transparent = true
  swell.opacity = 0.9
  swell.depthWrite = false
  const pair = () =>
    [new T.Mesh(ridge, swell), new T.Mesh(ridge, swell)].map((w) => {
      scene.add(w)
      return w
    })
  // Set the forward end of each arm at the stern. The opposite end stays
  // behind at launch until the wake reaches its full length.
  function spread(
    waves: T.Mesh[],
    visible: boolean,
    lane: number,
    side: number,
    travel: number,
    dir: number,
    scale: number,
    t: number,
  ) {
    const length = clamp(travel, 0, wakeLength)
    for (let j = 0; j < 2; j++) {
      const w = waves[j],
        sign = j * 2 - 1
      w.visible = visible && length > 1
      if (!w.visible) continue
      const a = lane + (sign * slope * length) / 2,
        b = side - dir * (stern + length / 2)
      w.position.set(
        r.start[0] + a * r.along[0] + b * r.left[0],
        0.028 * Math.sin(t * 4 + j),
        r.start[1] + a * r.along[1] + b * r.left[1],
      )
      w.rotation.y = heading + dir * sign * Math.atan(slope)
      w.scale.set(
        scale,
        scale * Math.min(length / 20, 1),
        (length * Math.hypot(1, slope)) / 240,
      )
    }
  }
  const trafficWaves = crossingTraffic().map((b) =>
    b.kind === 'ferry' ? pair() : null,
  )
  const churn = launchWake()
  const craft: [string, number, number][] = [
    ['yacht', 3.48, 0.75],
    ['cruiser', 2.23, 0.45],
    ['trawler', 3.91, 0.82],
  ]
  // Make the weathered fishing launch readable in the bridge shadow.
  // Three bright fenders hang on each side at the waterline.
  const floatsOnRail = new Sculpt()
  for (const side of [-1, 1])
    for (const z of [-1.52, -0.22, 1.14]) {
      const x = side * (z > 0 ? 1.13 : 1.21)
      floatsOnRail.rod(white, [x * 0.91, 0.92, z], [x, 0.42, z], 0.033)
      floatsOnRail.ball(0xff6726, x, 0.46, z, 0.153, 0.225, 0.153, undefined, 8)
      floatsOnRail.rod(white, [x, 0.44, z], [x, 0.5, z], 0.156, 0.156, 8)
    }
  const fenders = floatsOnRail.geometry()
  let hull: T.MeshStandardMaterial | undefined
  const crossings = crossingTraffic().map((b, i) => {
    if (b.kind === 'ferry') {
      const vessel = master.clone()
      scene.add(vessel)
      return vessel
    }
    const wake = new T.Mesh(churn, matte)
    const [id, h, draft] = craft[i % 3]
    const vessel = models.piece(id, h, 7, 2.49)
    vessel.rotation.y = -Math.PI / 2
    vessel.position.y = -draft
    vessel.castShadow = false
    if (id === 'trawler') {
      if (!hull) {
        hull = vessel.material.clone()
        hull.color.setRGB(1.82, 1.61, 1.38)
        hull.emissiveMap = hull.map
        hull.emissive.setRGB(0.38, 0.34, 0.25)
      }
      vessel.material = hull
      wake.add(new T.Mesh(fenders, matte))
    }
    wake.add(vessel)
    scene.add(wake)
    return wake
  })
  const postcard = master.clone()
  postcard.rotation.y = -0.23
  scene.add(postcard)
  const far = master.clone()
  far.position.set(-1090, 0, 408)
  far.rotation.y = -2.46
  scene.add(far)
  const flotilla = Array.from({ length: 3 }, () => {
    const ship = master.clone()
    ship.rotation.y = heading
    scene.add(ship)
    const waves = pair()
    return { ship, waves }
  })
  const smokeMat = new T.MeshBasicMaterial({
    color: 0xa39389,
    transparent: true,
    opacity: 0.136,
    depthWrite: false,
  })
  const smoke = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), smokeMat, 21)
  const node = new T.Object3D()
  smoke.frustumCulled = false
  scene.add(smoke)
  return (f: Frame) => {
    const { s, time: t } = f
    dive(f)
    let puffs = 0
    for (let i = 0; i < crossings.length; i++) {
      const m = crossings[i],
        b = s.traffic[i]
      m.visible =
        !!b?.active &&
        b.lane - s.along < b.range + 150 &&
        (f.hud || !f.scene) &&
        (f.phase === 'ride' || f.phase === 'pause' || f.phase === 'countdown')
      const pair = trafficWaves[i]
      if (pair)
        spread(
          pair,
          m.visible && Math.abs(b.lane - s.along) < 235,
          b?.lane,
          b?.side,
          Math.min(125, Math.abs(b?.speed) * b?.elapsed),
          Math.sign(b?.speed),
          0.38,
          t,
        )
      if (!m.visible) continue
      m.rotation.y = heading + (b.speed > 0 ? 0 : Math.PI)
      m.position.set(
        r.start[0] + b.lane * r.along[0] + b.side * r.left[0],
        0.075 * Math.sin(2.6 * t + i),
        r.start[1] + b.lane * r.along[1] + b.side * r.left[1],
      )
      m.rotation.z = 0.024 * Math.cos(t * 2 + i)
    }
    postcard.visible = f.scene === 'hero' && s.along < 760
    if (postcard.visible) postcard.position.set(-890, 0.24, -110 + t * 1.3)
    for (let i = 0; i < floats.length; i++) {
      const m = floats[i]
      m.visible = Math.hypot(m.position.x - s.x, m.position.z - s.z) < 380
      m.position.y = 0.046 + 0.041 * Math.sin(t * 2 + i)
      if (i < r.buoys.length || i >= r.buoys.length + r.fishingLines.length)
        m.rotation.z = 0.054 * Math.sin(t * 1.82 + i)
    }
    for (let i = 0; i < flotilla.length; i++) {
      const { ship, waves } = flotilla[i],
        ferry = s.ferries[i]
      ship.visible = !!ferry?.active && Math.abs(ferry.lane - s.along) < 680
      if (ship.visible) {
        const p = toWorld(map, ferry.lane, ferry.side)
        ship.position.set(p.x, 0.05 * Math.sin(t * 1.8), p.z)
        ship.rotation.z = 0.009 * Math.sin(t)
        ship.children[2].rotation.y = 0.3 * Math.sin(t * 8)
        for (let j = 0; j < 7; j++) {
          const u = (t * 0.36 + j / 7) % 1
          node.position.set(
            p.x - r.left[0] * (4.9 + u * 16),
            14 + u * 6,
            p.z - r.left[1] * (4.9 + u * 16),
          )
          node.scale.setScalar(1 + u * 2.53)
          node.updateMatrix()
          smoke.setMatrixAt(puffs++, node.matrix)
        }
      }
      spread(
        waves,
        ship.visible && Math.abs(ferry.lane - s.along) < 300,
        ferry?.lane,
        ferry?.side,
        ferry?.side + 135,
        1,
        1,
        t,
      )
    }
    smoke.count = puffs
    smoke.instanceMatrix.needsUpdate = true
  }
}
