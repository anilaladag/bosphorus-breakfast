import type { Miniatures } from '../world/miniatures'
import * as T from 'three'
import { Builder, block, lit, random } from './build'
import type { MapData } from './mapData'

export function bridge(scene: T.Scene, map: MapData, models: Miniatures) {
  const b = map.bridge
  const [x, z] = b.deckStart,
    [u, v] = b.deckEnd
  const theta = Math.atan2(u - x, v - z),
    span = Math.hypot(u - x, v - z)
  const t = b.towers.map(([a, c]) => Math.hypot(a - x, c - z))
  const deckAt = (d: number) =>
    b.deckHeight + 2 * (1 - ((2 * d) / span - 1) ** 2)
  const cableAt = (d: number) => {
    if (d < t[0])
      return b.deckHeight + ((b.towerHeight - b.deckHeight) * d) / t[0]
    if (d > t[1])
      return (
        b.deckHeight +
        ((b.towerHeight - b.deckHeight) * (span - d)) / (span - t[1])
      )
    return (
      70 + (b.towerHeight - 70) * ((2 * d - t[0] - t[1]) / (t[1] - t[0])) ** 2
    )
  }
  const rnd = random(8317)
  const deck = new Builder('Bosphorus crossing'),
    traffic = new Builder('Morning traffic')
  const steel = 0x6396a7,
    trim = 0xe3e1d6
  const frame = new T.MeshStandardMaterial({
    roughness: 0.77,
    emissive: 0x113f58,
    emissiveIntensity: 0.38,
  })
  const glass = 0x314657
  const group = new T.Group()
  group.name = '15 July bridge'
  group.position.set(x, 0, z)
  group.rotation.y = theta
  scene.add(group)
  const segment = span / 36
  for (let k = 0; k < 36; k++) {
    const d = (k + 0.5) * segment,
      h = deckAt(d)
    deck.box(steel, 0, h, d, b.deckWidth, 2.65, segment + 0.1, 0, frame)
    deck.box(0x636e71, 0, h + 1.4, d, 32, 0.25, segment + 0.1)
    for (const side of [-1, 1]) {
      deck.box(trim, 16.4 * side, h + 1.7, d, 0.23, 0.9, segment + 0.13)
      deck.box(0x718492, 16.4 * side, h - 1.32, d, 0.6, 0.3, segment + 0.18)
      deck.box(0xcad0cf, 13 * side, h - 1.33, d, 1.6, 0.48, segment + 0.18)
      deck.rod(
        steel,
        16.3 * side,
        h + 2.47,
        d - segment * 0.5,
        16.3 * side,
        h + 2.47,
        d + segment * 0.5,
        0.17,
      )
      for (let j = 0; j < 6; j++)
        deck.box(
          steel,
          16.3 * side,
          h + 2.17,
          d + segment * (j / 6 - 0.5),
          0.12,
          0.8,
          0.13,
        )
      for (let j = 1; j <= 2; j++)
        for (let i = -1; i <= 1; i++)
          deck.box(
            0xfaf6e4,
            side * (j * 4.6 + 0.8),
            h + 1.54,
            d + i * 14,
            0.15,
            0.04,
            5,
          )
    }
    for (let i = -1; i <= 1; i++)
      deck.box(0x12364a, 0, h - 1.31, d + (i * segment) / 3, 32, 0.63, 0.72)
  }
  for (const d of t) {
    for (const side of [-1, 1]) {
      const x = side * 16
      deck.box(steel, x, 82.5, d, 5, 165, 6, 0, frame)
      deck.box(0x143749, x - side * 1.31, 84, d, 2, 160, 6.08)
      deck.box(0xd2c3a9, x, 4, d, 11, 9, 12)
      deck.box(0xe5dccc, x, 13, d, 7, 10, 8)
      deck.box(0x8697a2, x, 165.32, d, 5.13, 0.72, 6.1)
      deck.box(0xff5029, x, 166.1, d, 0.75, 1, 0.8, 0, lit)
      for (let i = 0; i < 5; i++)
        deck.box(trim, x, 145 - i * 23, d, 5.12, 0.55, 6.19)
    }
    for (const h of [50, 115, 161]) {
      deck.box(steel, 0, h, d, 32, 4.1, 5.7, 0, frame)
      deck.box(trim, 0, h + 1.96, d, 32, 0.37, 5.87)
      deck.box(0x8999a0, 0, h - 1.97, d, 32, 0.37, 5.87)
      for (const side of [-1, 1])
        deck.piece(
          block,
          steel,
          side * 12,
          h - 3.2,
          d,
          6,
          1.25,
          5.42,
          0,
          0,
          -side * 0.75,
        )
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 15.68
    const cable = (a: number, b: number) =>
      deck.rod(0x163b49, x, cableAt(a), a, x, cableAt(b), b, 1.46, frame)
    cable(0, t[0])
    cable(t[1], span)
    for (let a = t[0]; a < t[1]; a += 18) {
      const end = Math.min(a + 18, t[1])
      cable(a, end)
      if (a > t[0]) {
        const h = cableAt(a)
        deck.rod(0x143b4a, x, h, a, x, deckAt(a) + 1.2, a, 0.78, frame)
        deck.box(0x98a2aa, x, h, a, 1.04, 1.19, 1.37)
      }
    }
    for (let d = 22; d < span; d += 45) {
      if (d > t[0] - 16 && d < t[1] + 16) continue
      const h = deckAt(d)
      deck.cyl(0xb2b0a5, side * 10, (h - 2) / 2, d, 2.9, h)
      deck.box(0xd7d2c7, side * 10, h - 3.5, d, 5, 4.3, 5)
    }
    for (let d = 16; d < span; d += 40) {
      const h = deckAt(d)
      deck.rod(0x747e85, side * 14.6, h + 1.6, d, side * 14.6, h + 9, d, 0.21)
      deck.rod(0x747e85, side * 14.6, h + 9, d, side * 12.2, h + 10, d, 0.2)
      deck.box(0xffe6ab, side * 12, h + 10, d, 1.4, 0.23, 0.36, 0, lit)
    }
  }
  deck.finish(group)
  const palette = [
    0xfff8ee, 0xdfe2de, 0x9fafa9, 0x515e67, 0xd44b37, 0xf8ac2b, 0x486e89,
    0xf0ece3, 0xfff9f0,
  ]
  const wheel = new T.CylinderGeometry(0.5, 0.5, 1, 8)
  const details = new Builder('Side windows and wheel arches')
  const foreground = models.batch()
  const ordinary = new Builder('Traffic seen from the water')
  const next = Array.from({ length: 6 }, () => 3 + rnd() * 6)
  for (let i = 0; i < 1350; i++) {
    const lane = i % 6,
      side = lane < 3 ? 1 : -1
    const x = side * (2.9 + 4.63 * (lane % 3))
    const bus = rnd() < 0.055,
      van = !bus && rnd() < 0.21
    const width = bus ? 2.65 : van ? 2.24 : 1.94,
      length = bus ? 12.6 : van ? 6.7 : 4.76,
      h = bus ? 3.58 : van ? 2.25 : 1.42
    const z = next[lane] + length * 0.5
    next[lane] += length + 0.72 + rnd() * 1.42
    if (next[lane] > span) continue
    const color = bus ? 0xffbe21 : palette[Math.floor(rnd() * palette.length)]
    const y = deckAt(z) + 1.68
    // The opening camera passes the middle lanes at deck height. Keep
    // their original silhouettes for the distant views from the water.
    const showcase = z > 687 && z < 860 && (bus || (!van && color === 0xf8ac2b))
    ordinary.box(color, x, y + 0.47 * h, z, width, 0.94 * h, length)
    // The front of the taxi points along Z, the bus along X.
    if (showcase) {
      foreground.add(
        bus ? 'bus' : 'taxi',
        x,
        y,
        z,
        bus ? (-side * Math.PI) / 2 : side === 1 ? 0 : Math.PI,
        bus ? h : 1.69,
        bus ? length : width,
        bus ? width : length,
      )
      continue
    }
    const row = traffic
    row.push(x, y, z, side === 1 ? 0 : Math.PI)
    row.box(color, 0, h * 0.29, 0, width, h * 0.58, length)
    row.box(
      glass,
      0,
      h * 0.73,
      -0.25,
      width * 0.94,
      h * 0.42,
      bus ? length * 0.99 : length * 0.68,
    )
    row.box(
      color,
      0,
      h * 0.965,
      -0.25,
      width * 0.97,
      h * 0.1,
      bus ? length : length * 0.59,
    )
    row.pop()
    if (Math.abs(z - span * 0.4) >= 380) continue
    details.push(x, y, z, side === 1 ? 0 : Math.PI)
    for (const s of [-1, 1]) {
      details.box(
        0xff2a11,
        s * width * 0.36,
        h * 0.38,
        -length * 0.505,
        0.52,
        0.34,
        0.13,
        0,
        lit,
      )
      if (bus || van)
        details.box(
          0xffebad,
          s * width * 0.36,
          h * 0.38,
          length * 0.505,
          0.42,
          0.27,
          0.095,
          0,
          lit,
        )
    }
    for (const sign of [-1, 1]) {
      details.box(
        0xe5e4d6,
        0,
        0.27,
        sign * length * 0.5,
        width * 0.95,
        0.145,
        0.15,
      )
      details.box(0xded4a9, 0, 0.58, sign * length * 0.503, 0.62, 0.144, 0.09)
      for (const k of [-1, 1]) {
        details.piece(
          wheel,
          0x213039,
          sign * width * 0.48,
          0.199,
          k * length * 0.31,
          0.714,
          0.183,
          0.714,
          0,
          0,
          Math.PI / 2,
        )
      }
      for (let j = 0; j < (bus ? 7 : 2); j++)
        details.box(
          color,
          sign * width * 0.467,
          h * 0.752,
          (j - (bus ? 3 : 0.5)) * (bus ? 1.47 : length * 0.29),
          0.094,
          h * 0.354,
          0.125,
        )
    }
    if (!bus && !van && color === 0xf8ac2b)
      details.box(0xffdc4a, 0, h * 1.09, 0.26, 0.72, 0.196, 0.31, 0, lit)
    details.pop()
  }
  const cars = new T.Group()
  group.add(cars)
  const close = new T.Group()
  cars.add(close)
  const [bodies] = traffic.finish(close)
  details.finish(close)
  foreground.finish(close, 'Rush hour')
  const far = new T.Group()
  ordinary.finish(far)
  cars.add(far)
  // A chamfered silhouette for the close-up. Distant traffic uses the box batch.
  const outline = new T.Shape()
  outline.moveTo(-0.47, -0.5)
  for (const [x, y] of [
    [0.47, -0.5],
    [0.5, -0.32],
    [0.5, 0.31],
    [0.44, 0.5],
    [-0.44, 0.5],
    [-0.5, 0.3],
    [-0.5, -0.29],
  ])
    outline.lineTo(x, y)
  outline.closePath()
  const toy = new T.ExtrudeGeometry(outline, {
    depth: 1,
    bevelEnabled: false,
    steps: 1,
  })
    .center()
    .rotateY(Math.PI / 2)
  toy.computeVertexNormals()
  bodies.geometry = toy
  return (t: number, high: boolean) => {
    close.visible = high
    far.visible = !high
    cars.position.z = 1.08 * Math.sin(t * 0.42)
  }
}
