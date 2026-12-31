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
  b.box(blue, 0, 4.94, -1.2, 9.62, 0.32, 12.84)
  b.box(cream, 0, 4.63, 4.74, 9.18, 0.18, 0.71)
  b.cyl(cream, 0, 6.9, 2, 0.1, 3.48)
  b.box(red, 0.71, 8.19, 2, 1.42, 0.87, 0.066)
  b.pop()
}
function passerby(
  b: Builder,
  x: number,
  z: number,
  angle: number,
  color: number,
) {
  const scale = 0.91 + rnd() * 0.17,
    skin = [0xab5f39, 0xeab47d, 0xcf8459][Math.floor(rnd() * 3)]
  occlusion(b, x, z, 1.35, 0.95)
  b.push(x, 1.2, z, angle, scale)
  for (const s of [-1, 1]) {
    b.rod(0x29405a, s * 0.09, 0.87, 0, s * 0.109, 0.09, s * 0.12, 0.147)
    b.piece(globe, iron, s * 0.109, 0.08, s * 0.12 + 0.045, 0.169, 0.17, 0.27)
    b.rod(color, s * 0.21, 1.29, 0, s * 0.28, 0.96, -0.08 * s, 0.116)
    b.piece(globe, skin, s * 0.289, 0.9, -0.1 * s, 0.132, 0.191, 0.151)
  }
  b.piece(globe, color, 0, 1.09, 0, 0.55, 0.782, 0.399)
  b.piece(globe, skin, 0, 1.599, 0.02, 0.32, 0.405, 0.348)
  b.piece(
    globe,
    rnd() > 0.75 ? 0x8e4c23 : 0x322331,
    0,
    1.71,
    -0.033,
    0.36,
    0.276,
    0.366,
  )
  b.pop()
}
function cart(b: Builder, x: number, z: number) {
  occlusion(b, x, z, 2.94, 1.41)
  b.push(x, 1.2, z, -0.75)
  b.box(red, 0, 0.78, 0, 1.88, 0.671, 0.88)
  b.box(mustard, 0, 0.835, 0.453, 1.74, 0.049, 0.024)
  b.box(cream, 0, 1.147, 0, 2.05, 0.12, 0.99)
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      b.box(red, s * 0.868, 1.56, k * 0.41, 0.069, 0.944, 0.06)
    b.piece(ring, iron, s * 0.608, 0.318, 0.52, 0.636, 0.636, 0.636)
    b.piece(globe, iron, s * 0.608, 0.318, 0.52, 0.15, 0.15, 0.148)
    b.piece(block, red, 0, 2.178, s * 0.319, 2.26, 0.158, 0.751, 0, s * 0.37)
    b.box(cream, 0, 1.98, s * 0.66, 2.25, 0.12, 0.087)
  }
  for (let k = -2; k <= 2; k++)
    for (let n = 0; n < 4; n++)
      b.piece(
        ring,
        0xbc501a,
        k * 0.33,
        1.221 + 0.089 * n,
        0.19,
        0.297,
        0.297,
        1.93,
        0,
        Math.PI / 2,
      )
  b.pop()
}
export function waterfront(scene: T.Scene) {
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
  cart(west, -1552, -269.7)
  cart(west, -1582, -263.2)
  cart(east, 13, 11)
  for (const [x, z] of [
    [-1554, -271.9],
    [-1554, -270.6],
    [-1544, -270],
    [-1542, -271],
    [-1543, -270],
    [-1533, -265],
    [-1522, -256],
    [-1522, -255],
    [-1527, -259],
    [-1533, -268],
    [-1566, -277],
    [-1581, -264],
    [-1580, -265],
    [-1584, -266],
    [-1513, -244],
    [-1512, -245],
    [-1540, -263],
    [-1541.3, -263.5],
    [-1553, -266.2],
    [-1588, -262],
  ]) {
    passerby(
      west,
      x,
      z,
      rnd() * 6.28,
      [red, blue, iron, cream, mustard, 0x60a6c3, 0xc15749][
        Math.floor(rnd() * 7)
      ],
    )
  }
  for (const [x, z] of [
    [15, 11],
    [14.2, 10],
    [26, 6],
    [29, 5],
    [30, 5],
    [33, 8],
    [-39, 43],
    [-41, 42],
  ])
    passerby(east, x, z, 3 + rnd() * 3, rnd() > 0.5 ? blue : cream)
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
  scene.add(a, b)
  return (x: number) => {
    a.visible = x < -1070
    b.visible = x > -460
  }
}
