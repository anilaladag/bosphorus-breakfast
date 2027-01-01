import type { Miniatures } from '../world/miniatures'
import * as T from 'three'
import { leaves, shadowBrush } from './foliage'
import {
  Builder,
  block,
  cylinder,
  spire,
  lit,
  panel,
  random,
  ring,
} from './build'

// Coordinates follow the local shore. +Z within a shop or seat points to sea.
// The map locates the piers and businesses, photos guide the movable furniture.
const iron = 0x21404a,
  cream = 0xfff0cb,
  cedar = 0xb4632a,
  red = 0xcb3521,
  blue = 0x137b81,
  mustard = 0xef9c25
const globe = new T.SphereGeometry(0.5, 9, 6)
const rnd = random(857)
const contact = shadowBrush()
function occlusion(
  b: Builder,
  x: number,
  z: number,
  w: number,
  d: number,
  ry = 0,
) {
  b.piece(panel, 0xffffff, x, 1.227, z, w, d, 1, ry, -Math.PI / 2, 0, contact)
}
function bench(b: Builder, x: number, z: number, a: number) {
  occlusion(b, x, z, 3.6, 1.22, a)
  b.push(x, 1.2, z, a)
  for (const i of [-0.82, 0.82]) {
    b.box(iron, i, 0.25, 0, 0.091, 0.5, 0.48)
    b.box(iron, i, 0.73, -0.21, 0.085, 0.62, 0.08)
    b.box(iron, i, 0.58, 0.19, 0.075, 0.28, 0.08)
    b.box(iron, i, 0.71, 0, 0.094, 0.054, 0.53)
  }
  for (let j = 0; j < 3; j++) {
    b.box(cedar, 0, 0.49, -0.16 + j * 0.17, 2.13, 0.07, 0.15)
    b.box(
      j === 1 ? 0xe29241 : cedar,
      0,
      0.64 + j * 0.15,
      -0.219,
      2.13,
      0.134,
      0.07,
    )
  }
  b.pop()
}
function lamp(b: Builder, x: number, z: number) {
  b.cyl(iron, x, 3.56, z, 0.109, 4.72)
  b.cyl(iron, x, 1.68, z, 0.216, 0.96)
  b.cyl(mustard, x, 2.18, z, 0.227, 0.079)
  b.cyl(iron, x, 5.14, z, 0.24, 0.17)
  for (const j of [-1, 1]) {
    b.rod(iron, x, 5, z, x + j * 0.47, 5.55, z, 0.077)
    b.cyl(iron, x + j * 0.47, 5.55, z, 0.35, 0.13)
    b.piece(globe, cream, x + j * 0.47, 5.87, z, 0.53, 0.68, 0.53, 0, 0, 0, lit)
    b.piece(spire, iron, x + j * 0.47, 6.24, z, 0.64, 0.29, 0.64)
  }
}
function planter(b: Builder, x: number, z: number) {
  occlusion(b, x, z, 2.6, 1.36)
  b.box(0x904326, x, 1.48, z, 1.46, 0.62, 0.73)
  b.box(0xd26c45, x, 1.71, z, 1.53, 0.17, 0.78)
  for (let j = -1; j <= 1; j++) {
    b.piece(globe, 0x477848, x + 0.43 * j, 1.89, z, 0.77, 0.6, 0.71)
    b.piece(
      globe,
      j ? 0xeb4260 : cream,
      x + 0.39 * j,
      2.13,
      z + 0.1 * j,
      0.28,
      0.28,
      0.29,
    )
  }
}
function cafe(
  b: Builder,
  x: number,
  z: number,
  w: number,
  a: number,
  tint: number,
  low = false,
) {
  occlusion(b, x, z, w * 1.84, 8.6, a)
  b.push(x, 1.19, z, a)
  b.box(tint, 0, 1.93, -1.94, w, 3.86, 4)
  for (const side of [-1, 1]) {
    b.box(cream, w * 0.502 * side, 2.12, -1.94, 0.13, 2.3, 3.19)
    b.box(iron, (w * 0.502 + 0.04) * side, 2.12, -1.94, 0.143, 2.09, 2.97)
    for (let j = -1; j <= 1; j++)
      b.box(
        cream,
        (w * 0.502 + 0.08) * side,
        2.12,
        -1.94 + j * 0.86,
        0.129,
        2.21,
        0.08,
      )
  }
  b.box(0x274555, 0, 1.56, 0.088, w - 0.2, 2.85, 0.15)
  const n = Math.ceil(w / 0.61)
  for (let j = 0; j < n; j++) {
    const u = ((j + 0.5) / n - 0.5) * w,
      color = j % 2 ? tint : cream
    b.piece(block, color, u, 3.23, 1.29, w / n + 0.012, 0.132, 2.84, 0, 0.29)
    b.box(color, u, 2.69, 2.62, w / n + 0.012, 0.34, 0.14)
    if (j % 2 === 0) b.box(cream, u, 1.61, 0.201, 0.093, 2.88, 0.1)
  }
  b.box(cream, 0, 0.45, 0.185, w, 0.83, 0.12)
  b.box(tint, 0, 1, 0.35, w + 0.11, 0.19, 0.57)
  b.box(cream, 0, 3.85, -1.85, w + 0.45, 0.24, 4.58)
  if (low) {
    b.box(cedar, 0, 0.46, 1, w - 0.21, 0.94, 0.78)
    for (let j = 0; j < 7; j++)
      b.piece(
        globe,
        [0xbe3428, 0xe8a330, 0x6d9a2c][j % 3],
        (w * (j - 3)) / 8,
        1.02,
        1,
        0.54,
        0.31,
        0.52,
      )
  } else {
    for (let i = -1; i <= 1; i++) {
      const u = i * w * 0.31
      b.piece(cylinder, cream, u, 0.812, 1.85, 1.03, 0.106, 1.03)
      b.cyl(iron, u, 0.4, 1.85, 0.085, 0.8)
      for (const side of [-1, 1]) {
        b.box(cedar, u + 0.646 * side, 0.302, 1.85, 0.341, 0.604, 0.417)
        b.box(tint, u + 0.8 * side, 0.81, 1.85, 0.095, 0.452, 0.425)
      }
    }
  }
  b.pop()
}
function terrace(b: Builder, x: number, z: number, c: number) {
  occlusion(b, x, z, 4.66, 4.63)
  b.cyl(cedar, x, 2.6, z, 0.082, 2.8)
  b.piece(spire, c, x, 4.18, z, 3.9, 0.94, 3.9)
  b.cyl(cream, x, 3.72, z, 3.89, 0.14)
  b.cyl(cream, x, 2.02, z, 1.34, 0.102)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      b.box(blue, x + i * 0.66, 1.5, z + j * 0.66, 0.37, 0.65, 0.43)
      b.box(cedar, x + i * 0.84, 1.95, z + j * 0.66, 0.075, 0.46, 0.43)
    }
}
function pier(b: Builder, x: number, z: number, angle: number) {
  b.push(x, 0, z, angle)
  b.box(0xaa8b72, 0, 0.96, 0, 10.9, 0.57, 17)
  for (const i of [-1, 1])
    for (let j = -2; j <= 2; j++) {
      b.cyl(iron, i * 5.22, 0.31, j * 4, 0.47, 2.18)
      b.cyl(mustard, i * 5.22, 1.44, j * 4, 0.52, 0.18)
    }
  b.box(0x473b31, 0, 0.31, 0, 10.13, 1.29, 16.12)
  b.box(cream, 0, 3.14, -1.2, 7.6, 3.86, 10.8)
  b.box(blue, 0, 1.63, -1.2, 7.74, 0.72, 10.89)
  for (const i of [-1, 1]) {
    for (let k = -3; k <= 3; k++)
      b.box(iron, i * 3.818, 3.22, -1.2 + k * 1.36, 0.09, 2.06, 1.09)
    for (let k = -2; k <= 2; k++)
      b.box(iron, k * 1.34, 3.22, -1.2 + i * 5.43, 1.04, 2.06, 0.1)
    b.piece(
      block,
      0x396677,
      i * 2.31,
      5.76,
      -1.2,
      5,
      0.28,
      12.9,
      0,
      0,
      -i * 0.34,
    )
  }
  // Fanlights, timber mullions and turned posts on the ferry landing.
  for (const side of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const z = -1.2 + side * 5.51
      b.box(cream, j * 1.34, 3.23, z, 0.06, 2.12, 0.085)
      b.box(cream, j * 1.34, 3.68, z, 1.1, 0.077, 0.085)
    }
    for (let k = -3; k <= 3; k++) {
      const z = -1.2 + k * 1.36
      b.box(cream, side * 3.889, 3.23, z, 0.08, 2.1, 0.063)
      b.box(cream, side * 3.889, 3.68, z, 0.08, 0.077, 1.11)
    }
    for (const x of [-4.27, -1.34, 1.34, 4.27]) {
      const z = -1.2 + side * 6.09
      b.box(blue, x, 3.01, z, 0.145, 3.58, 0.145)
      b.box(cream, x, 1.73, z, 0.26, 1, 0.26)
      b.box(mustard, x, 2.23, z, 0.29, 0.077, 0.29)
      b.box(cream, x, 4.62, z, 0.31, 0.38, 0.31)
    }
    b.box(cream, side * 3.88, 2.11, -1.2, 0.37, 0.15, 11.02)
    b.box(blue, side * 4.25, 4.65, -1.2, 0.17, 0.36, 12.62)
  }
  b.box(blue, 0, 4.94, -1.2, 9.62, 0.32, 12.84)
  b.box(cream, 0, 4.63, 4.74, 9.18, 0.18, 0.71)
  b.cyl(cream, 0, 6.9, 2, 0.1, 3.48)
  b.box(red, 0.71, 8.19, 2, 1.42, 0.87, 0.066)
  b.pop()
}
export function waterfront(scene: T.Scene, models: Miniatures) {
  const morning = models.batch(),
    market = models.batch()
  const west = new Builder('Ortaköy • İskele Meydanı')
  const east = new Builder('Beylerbeyi • İskele')
  pier(west, -1592, -249, 0.56)
  pier(east, 2, 9.3, -2.68)
  // Outdoor dining between the ferry landing and the open mosque plaza.
  cafe(west, -1592, -279, 10.4, 0.17, blue)
  cafe(west, -1580.7, -284.8, 7.4, -0.079, red)
  cafe(west, -1570.3, -284.3, 8.6, -0.074, mustard)
  cafe(west, -1561.1, -282, 8.45, -0.087, blue)
  cafe(west, -1547.8, -287.9, 12, -0.073, red)
  cafe(west, -1534, -280.6, 9.6, -0.24, blue)
  for (let i = 0; i < 4; i++)
    cafe(
      west,
      -1553 + i * 4.44,
      -276.4 - i * 0.19,
      4.19,
      0,
      [red, mustard, blue, red][i],
      true,
    )
  for (let i = 0; i < 4; i++)
    terrace(west, -1586 + i * 4.65, -268 - i * 1.75, i % 2 ? red : cream)
  terrace(west, -1529, -273, red)
  terrace(west, -1524, -273.5, cream)
  for (const [x, z] of [
    [-1583, -259.8],
    [-1577, -260.7],
    [-1554, -264.3],
    [-1549, -265.1],
  ])
    bench(west, x, z, 0.14)
  for (let i = 0; i < 4; i++)
    bench(west, -1541 + i * 7.1, -260 + i * 6.84, -0.77)
  for (const [x, z] of [
    [-1580, -261],
    [-1557, -264.3],
    [-1546, -265.4],
    [-1532, -257],
    [-1524, -249],
    [-1514, -238],
    [-1528, -268],
  ])
    planter(west, x, z)
  for (const [x, z] of [
    [-1588, -261],
    [-1574, -264],
    [-1550, -269.7],
    [-1536, -261],
    [-1520, -245.1],
    [-1512, -237.4],
    [-1503, -229.2],
  ])
    lamp(west, x, z)
  cafe(east, 23, 21, 12.8, -2.673, red)
  cafe(east, 37, 14.3, 12, -2.673, blue)
  cafe(east, 49, 9.4, 9, -2.673, mustard)
  cafe(east, -48, 51.4, 14, -2.673, blue)
  for (let i = 0; i < 5; i++)
    terrace(east, 15 + 4.3 * i, 15.4 - i * 2.17, i % 2 ? cream : blue)
  for (let i = 0; i < 4; i++) {
    const x = 12 + 9 * i,
      z = 15.1 - 0.507 * x
    bench(east, x, z, -2.67)
    lamp(east, x + 2, z - 0.4)
    planter(east, x + 4, z - 1.7)
  }
  bench(east, -37.2, 39, -2.67)
  lamp(east, -34, 37.9)
  planter(east, -39.4, 40.4)
  // Local +X is the figure's gaze. Compose small groups around the
  // food carts, leaving the path along the water open.
  function square(
    b: Builder,
    arrivals: [string, number, number, number, number][],
  ) {
    for (const [key, x, z, yaw, h] of arrivals) {
      const cart = key === 'simitcart' || key === 'corn'
      occlusion(b, x, z, cart ? 2.8 : 1.27, cart ? 1.74 : 0.91, yaw - 1.57)
      const batch = b === west ? market : morning
      batch.add(key, x, 1.21, z, yaw, h)
    }
  }
  square(west, [
    ['moped', -1556.35, -271.51, 1.21, 1.22],
    ['busker', -1558.88, -266.15, -2.84, 1.79],
    ['flowerlady', -1559.55, -270.61, -2.55, 1.68],
    ['simitcart', -1552, -269.7, -0.76, 2.43],
    ['baker', -1551.2, -270.59, -2.7, 1.83],
    ['local', -1553.67, -268.8, 0.58, 1.65],
    ['teaman', -1557.68, -268.48, 2.75, 1.78],
    ['tourist', -1541.7, -262.87, -0.94, 1.72],
    ['couple', -1540.75, -263.78, -2.74, 1.84],
    ['fisher', -1546, -263.48, -1.58, 1.81],
    ['kiosk', -1588.52, -264.97, -1.74, 3.79],
    ['corn', -1582, -263.2, 1.53, 2.18],
    ['couple', -1580.5, -263.6, -3.04, 1.88],
    ['calico', -1554, -267.71, -0.9, 0.42],
    ['flowers', -1559.66, -271.52, 0.65, 0.89],
    ['flowers', -1551.36, -273.88, 0.83, 0.95],
    ['local', -1523.4, -256.72, 0.39, 1.69],
    ['fisher', -1514, -241.82, -2.43, 1.84],
    ['tourist', -1533, -262.87, -1.85, 1.77],
  ])
  square(east, [
    ['busker', -36.2, 39.94, 2.29, 1.71],
    ['flowerlady', -40.7, 40.48, 1.25, 1.72],
    ['kiosk', -43.11, 44.05, 1.98, 3.42],
    ['corn', 13, 11, 1.92, 2.42],
    ['local', 14.48, 10, 2.81, 1.73],
    ['fisher', -38.97, 41.38, 1.37, 1.77],
    ['baker', -18, 28.19, 1.31, 1.89],
    ['couple', 26, 6, 1.4, 1.92],
    ['teaman', -19.3, 28.4, 0.56, 1.8],
    ['tourist', 32, 6, 1.23, 1.73],
    ['flowers', -17.1, 29.55, -0.04, 0.91],
    ['flowers', 3.5, 19.63, 1.43, 1.09],
  ])
  // The yalı has two small wooden jetties. Place the people on the
  // planking in its local coordinates, above the waterline.
  const shore = -2.674
  function jetty(name: string, x: number, z: number, yaw: number, h: number) {
    morning.add(
      name,
      -11.87 + Math.cos(shore) * x + Math.sin(shore) * z,
      0.87,
      23.92 - Math.sin(shore) * x + Math.cos(shore) * z,
      shore + yaw,
      h,
    )
  }
  jetty('fisher', 7.28, 3.63, -0.93, 1.8)
  jetty('calico', 5.87, 3.2, -0.46, 0.52)
  jetty('teaman', -8.5, 2.79, -0.46, 1.84)
  jetty('baker', -6.4, 2.46, -2.57, 1.91)
  for (const x of [-11.7, -4.54, 4.46, 10.69])
    jetty('flowers', x, 1.24, -1.47, 0.94)
  // A cat has claimed the sunniest seat on each bank.
  morning.add('ginger', -37.21, 1.727, 39, 1.42, 0.56)
  market.add('ginger', -1554.37, 1.727, -264.27, -1.14, 0.54)
  // Keep the moorings against the stone quay and outside the starting run.
  const basin = new T.Group(),
    boats = models.batch()
  boats.add('kayik', -21.79, -0.44, 21.54, 0.42, 1.46, 5.93, 1.94)
  boats.add('cruiser', -7.82, -0.43, 14.65, 0.52, 1.76, 6.83, 2.53)
  boats.add('trawler', -42, -1.02, 32.22, 0.48, 5.91, 11.88, 4.5)
  boats.finish(basin, 'Moored at Beylerbeyi')
  const branch = leaves()
  // Small clusters of umbrella-shaped plane trees border the square.
  for (const [x, z, h] of [
    [-1535, -270, 7],
    [-1520, -264, 5],
    [-1526, -268, 7],
    [-1585, -277, 8],
    [-1511, -269, 8],
    [-1540, -284, 7],
    [-1590, -265, 8],
  ]) {
    occlusion(west, x, z, 5.6, 3.62)
    west.rod(0x604338, x, 1.19, z, x + 0.25, 1.22 + h * 0.69, z, 0.47)
    for (let j = 0; j < 4; j++) {
      const a = j * 2.4 + h,
        dx = x + Math.sin(a) * 1.93,
        dz = z + Math.cos(a) * 1.81
      west.rod(
        0x624338,
        x + 0.11,
        1.1 + h * 0.38,
        z,
        dx,
        h + j * 0.45,
        dz,
        0.228,
      )
      branch(
        west,
        dx,
        h + j * 0.526,
        dz,
        6.29,
        4.99,
        [0xbedf75, 0x98c672, 0xd8ea86, 0xb5d18c][j],
      )
      branch(
        west,
        dx + 0.68,
        h + j * 0.53 + 0.52,
        dz + 0.62,
        4,
        3.33,
        [0x94ba68, 0xd0eb87, 0xb5dc77, 0xfff3a6][j],
      )
    }
  }
  for (const [x, z] of [
    [-26, 47],
    [-39, 49],
    [12, 29],
    [21, 30],
    [25, 28],
    [35, 25],
    [39, 19],
  ]) {
    east.rod(0x604338, x, 1, z, x + 0.37, 9, z, 0.59)
    for (let j = 0; j < 4; j++)
      branch(
        east,
        x + Math.cos(j * 2) * 2,
        8 + j,
        z + Math.sin(j * 2) * 2,
        7,
        6,
        j % 2 ? 0xbcef8a : 0x83b381,
      )
  }
  const a = new T.Group(),
    b = new T.Group()
  for (const mesh of [...west.finish(a, true), ...east.finish(b, true)]) {
    if (mesh.material instanceof T.MeshBasicMaterial) mesh.castShadow = false
  }
  market.finish(a, 'Ortaköy market', true)
  morning.finish(b, 'Beylerbeyi vendors', true)
  b.add(basin)
  scene.add(a, b)
  return (x: number, t: number) => {
    basin.position.y = 0.063 * Math.sin(1.51 * t)
    a.visible = x < -1070
    b.visible = x > -460
  }
}
