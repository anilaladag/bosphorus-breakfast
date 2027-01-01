import * as T from 'three'
import {
  Builder,
  block,
  cap,
  cloth,
  cylinder,
  lit,
  panel,
  random,
  ring,
  sphere,
  spire,
  tau,
} from './build'
import type { Surfaces } from './terrain'
import type { MapData } from './mapData'

const stone = 0xefe6d2,
  white = 0xfff8e7,
  ledge = 0xf7efd8,
  cove = 0xb1a08b,
  gold = 0xf6b843
const metal = new T.MeshStandardMaterial({
  metalness: 0.44,
  roughness: 0.3,
  emissive: 0xb37210,
  emissiveIntensity: 0.25,
})
const lead = 0xb8c0c5

// The arches and muntins live on a single texture so each elevation can have dense tracery.
function windowArch() {
  const map = cloth(256, 512, (c) => {
    function arch(inset: number) {
      const r = 124 - inset
      c.beginPath()
      c.moveTo(128 - r, 502 - inset)
      c.lineTo(128 - r, 135)
      c.arc(128, 135, r, Math.PI, tau)
      c.lineTo(128 + r, 502 - inset)
      c.closePath()
    }
    c.fillStyle = '#a18e7b'
    arch(0)
    c.fill()
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = ['#faf4dd', '#ab9982', '#fcf8e6', '#d1c4aa'][i]
      c.lineWidth = [8, 5, 8, 4][i]
      arch(5 + i * 6)
      c.stroke()
    }
    const g = c.createLinearGradient(25, 100, 204, 501)
    g.addColorStop(0, '#263441')
    g.addColorStop(0.46, '#6d7472')
    g.addColorStop(0.57, '#555f62')
    g.addColorStop(0.98, '#343d42')
    c.fillStyle = g
    arch(28)
    c.fill()
    c.save()
    c.clip()
    c.strokeStyle = '#c8c2ac'
    c.lineWidth = 3
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.moveTo(128, 135)
      c.lineTo(
        128 + Math.cos((i * Math.PI) / 11) * 120,
        135 - Math.sin((i * Math.PI) / 11) * 120,
      )
      c.stroke()
    }
    for (const r of [24, 51, 72, 91]) {
      c.beginPath()
      c.arc(128, 135, r, Math.PI, tau)
      c.stroke()
    }
    for (let i = 0; i <= 8; i++) {
      c.beginPath()
      c.moveTo(32 + i * 24, 135)
      c.lineTo(32 + i * 24, 486)
      c.stroke()
    }
    for (let j = 0; j < 12; j++) {
      c.beginPath()
      c.moveTo(24, 135 + j * 29)
      c.lineTo(232, 135 + j * 29)
      c.stroke()
    }
    c.fillStyle = '#e3d8bd'
    c.fillRect(24, 132, 208, 9)
    c.fillRect(24, 301, 208, 8)
    c.fillRect(123, 126, 10, 370)
    c.fillStyle = 'rgba(45,35,31,.32)'
    c.fillRect(24, 135, 16, 346)
    c.restore()
    c.fillStyle = '#f6efdb'
    c.fillRect(118, 4, 20, 43)
    c.fillRect(0, 479, 256, 17)
    c.fillStyle = '#9f9183'
    c.fillRect(0, 497, 256, 9)
  })
  return new T.MeshStandardMaterial({
    map,
    alphaTest: 0.31,
    emissive: 0x31271d,
    emissiveIntensity: 0.14,
  })
}
function rosette() {
  const map = cloth(256, 256, (c) => {
    c.translate(128, 128)
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6)
      c.fillStyle = '#b8aa95'
      c.beginPath()
      c.ellipse(2, -74, 24, 53, 0, 0, tau)
      c.fill()
      c.fillStyle = '#fff6de'
      c.beginPath()
      c.ellipse(0, -71, 19, 48, 0, 0, tau)
      c.fill()
      c.fillStyle = '#d3c4a7'
      c.beginPath()
      c.ellipse(0, -71, 10, 38, 0, 0, tau)
      c.fill()
    }
    c.fillStyle = '#b7a37c'
    c.beginPath()
    c.arc(0, 0, 42, 0, tau)
    c.fill()
    c.fillStyle = '#fff7db'
    c.beginPath()
    c.arc(0, 0, 34, 0, tau)
    c.fill()
  })
  return new T.MeshStandardMaterial({ map, alphaTest: 0.35 })
}
function finial(b: Builder, x: number, y: number, z: number, scale = 1) {
  b.push(x, y, z, 0, scale)
  b.cyl(gold, 0, 0.48, 0, 0.19, 1.3, metal)
  for (const [h, w] of [
    [0.13, 0.68],
    [0.56, 0.38],
    [0.94, 0.3],
  ])
    b.piece(sphere, gold, 0, h, 0, w, w * 1.27, w, 0, 0, 0, metal)
  b.piece(spire, gold, 0, 1.46, 0, 0.17, 0.95, 0.17, 0, 0, 0, metal)
  b.pop()
}
function minaret(b: Builder, x: number, z: number, marble: T.Material) {
  b.push(x, 0, z)
  b.cyl(stone, 0, 8.16, 0, 2.5, 16.32, marble)
  b.cyl(stone, 0, 22.7, 0, 1.54, 13.4, marble)
  b.cyl(stone, 0, 32.15, 0, 1.22, 6.1, marble)
  for (let k = 0; k < 10; k++) {
    const a = (k * tau) / 10,
      dx = Math.cos(a),
      dz = Math.sin(a)
    b.cyl(white, 0.748 * dx, 22.15, 0.748 * dz, 0.087, 10.76)
    b.rod(ledge, dx * 0.7, 27.58, dz * 0.7, dx * 1.18, 28.48, dz * 1.18, 0.21)
    b.cyl(white, dx * 1.23, 29.31, dz * 1.23, 0.12, 0.86)
    b.cyl(white, 0.594 * dx, 32.19, 0.594 * dz, 0.072, 4.4)
  }
  for (const [y, width, h, color] of [
    [15.7, 2.94, 0.48, cove],
    [15.96, 3, 0.28, white],
    [16.3, 2.51, 0.4, stone],
    [16.57, 2.29, 0.31, white],
    [16.78, 1.91, 0.19, cove],
    [17.05, 1.89, 0.29, white],
    [18.1, 1.66, 0.13, cove],
    [26.96, 1.7, 0.12, cove],
    [27.27, 1.86, 0.22, white],
    [27.86, 2.08, 0.36, stone],
    [28.12, 2.37, 0.31, ledge],
    [28.38, 2.63, 0.29, white],
    [28.62, 2.91, 0.21, cove],
    [28.8, 2.99, 0.24, white],
    [28.96, 2.54, 0.16, gold],
    [29.76, 2.7, 0.12, gold],
    [29.91, 2.69, 0.12, white],
    [34.62, 1.36, 0.23, ledge],
    [34.87, 1.46, 0.18, cove],
    [35.08, 1.57, 0.3, white],
    [35.27, 1.51, 0.12, gold],
  ])
    b.cyl(color, 0, y, 0, width, h)
  b.piece(spire, 0xe7dfc7, 0, 37.4, 0, 1.49, 4.25, 1.49)
  finial(b, 0, 39.2, 0, 0.75)
  b.pop()
}
function mosque(scene: T.Scene, marble: T.Material, arch: T.Material) {
  const b = new Builder('Ortaköy Mosque'),
    rose = rosette()
  b.push(-1487.8, 1.2, -237.85, -0.887, 1.15)
  b.box(stone, -7, 0.24, 0, 30, 0.48, 16.8, 0, marble)
  b.box(stone, 0, 10.58, 0, 15, 20.55, 15, 0, marble)
  for (const [height, width, depth, color] of [
    [0.54, 15.92, 0.52, cove],
    [0.88, 16.21, 0.29, white],
    [1.36, 15.68, 0.6, stone],
    [1.81, 15.91, 0.26, ledge],
    [8.29, 15.8, 0.26, cove],
    [8.51, 16.03, 0.27, white],
    [9, 15.7, 0.48, stone],
    [9.36, 15.93, 0.23, ledge],
    [17.89, 15.86, 0.2, cove],
    [18.12, 16.12, 0.29, white],
    [18.47, 16.49, 0.38, ledge],
    [20.69, 15.39, 0.36, stone],
    [21, 15.83, 0.27, white],
  ])
    b.box(color, 0, height, 0, width, depth, width)
  for (let side = 0; side < 4; side++) {
    b.push(0, 0, 0, (side * Math.PI) / 2)
    for (const x of [-4.4, 0, 4.4]) {
      b.piece(panel, white, x, 5.08, 7.53, 3.18, 5.57, 1, 0, 0, 0, arch)
      b.piece(panel, white, x, 13.52, 7.53, 3.34, 7.43, 1, 0, 0, 0, arch)
      b.box(white, x, 2.3, 7.67, 3.49, 0.21, 0.63)
      b.box(white, x, 9.86, 7.67, 3.62, 0.23, 0.63)
      b.piece(panel, white, x, 17.51, 7.58, 0.8, 0.8, 1, 0, 0, 0, rose)
    }
    for (const x of [-6.69, -2.22, 2.22, 6.69]) {
      for (const [h, H] of [
        [5.08, 5.33],
        [13.53, 7.19],
      ]) {
        b.cyl(stone, x, h, 7.59, 0.63, H, marble)
        for (const f of [-1, 1]) {
          const y = h + f * H * 0.5
          b.box(white, x, y, 7.61, 0.96, 0.31, 0.93)
          b.cyl(ledge, x, y - f * 0.37, 7.6, 0.88, 0.36)
          b.cyl(cove, x, y - f * 0.63, 7.6, 0.72, 0.1)
        }
      }
    }
    // Crown mouldings trace a shallow bell gable above the prayer hall.
    const profile = (x: number) => 18.44 + 3.27 * (1 - (x / 6.8) ** 2)
    for (let k = 0; k < 20; k++) {
      const x = -6.8 + k * 0.68,
        q = x + 0.68,
        y = profile(x),
        v = profile(q)
      b.rod(white, x, y, 7.69, q, v, 7.69, 0.52)
      b.rod(cove, x, y - 0.36, 7.64, q, v - 0.36, 7.64, 0.21)
      b.box(
        stone,
        x + 0.34,
        19.15,
        7.42,
        0.69,
        Math.max(0.12, (v + y) * 0.5 - 19.15) * 2,
        0.33,
      )
    }
    b.piece(panel, white, 0, 19.82, 7.82, 1.9, 1.9, 1, 0, 0, 0, rose)
    for (const x of [-2.45, 2.45])
      b.piece(panel, white, x, 19.42, 7.82, 1.2, 1.2, 1, 0, 0, 0, rose)
    b.box(stone, 7.26, 10.96, 7.25, 1.22, 20.81, 1.18, 0, marble)
    b.box(white, 7.26, 20.88, 7.25, 1.76, 0.32, 1.73)
    b.cyl(ledge, 7.26, 21.78, 7.25, 1.41, 1.6)
    b.cyl(cove, 7.26, 22.58, 7.25, 1.6, 0.18)
    b.piece(cap, stone, 7.26, 22.63, 7.25, 1.48, 2.1, 1.48)
    finial(b, 7.26, 23.54, 7.25, 0.48)
    b.pop()
  }
  b.cyl(stone, 0, 21.67, 0, 13.77, 1.45, marble)
  b.cyl(cove, 0, 22.39, 0, 14.18, 0.21)
  b.cyl(white, 0, 22.59, 0, 14.33, 0.27)
  b.piece(cap, lead, 0, 22.67, 0, 13.86, 11.01, 13.86)
  for (let k = 0; k < 24; k++) {
    const a = (k * tau) / 24,
      dx = Math.sin(a),
      dz = Math.cos(a)
    b.piece(
      panel,
      white,
      dx * 6.99,
      21.82,
      dz * 6.99,
      0.91,
      1.31,
      1,
      a,
      0,
      0,
      arch,
    )
    for (let j = 0; j < 8; j++) {
      const start = (j * Math.PI) / 16,
        end = ((j + 1) * Math.PI) / 16
      const r = Math.cos(start) * 6.95,
        t = Math.cos(end) * 6.95
      b.rod(
        0xe6e2d7,
        dx * r,
        22.67 + Math.sin(start) * 5.54,
        dz * r,
        dx * t,
        22.67 + Math.sin(end) * 5.54,
        dz * t,
        0.105,
      )
    }
  }
  finial(b, 0, 28.13, 0, 1.39)
  // Hünkâr pavilion and entrance wing.
  b.box(stone, -14.36, 5.31, 0, 13.6, 10, 14.29, 0, marble)
  for (const y of [1.24, 5.3, 9.78, 10.31])
    b.box(y === 9.78 ? cove : white, -14.32, y, 0, 14.29, 0.32, 14.92)
  for (const sign of [-1, 1]) {
    b.push(-14.34, 0, 7.147 * sign, sign < 0 ? Math.PI : 0)
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 2.4
      b.piece(panel, white, x, 3.34, 0.03, 1.56, 3.01, 1, 0, 0, 0, arch)
      b.piece(panel, white, x, 7.59, 0.03, 1.65, 3.26, 1, 0, 0, 0, arch)
    }
    for (let i = -3; i <= 3; i++)
      b.box(white, i * 2.14, 9.98, 0.18, 0.21, 0.57, 0.65)
    b.pop()
  }
  for (const z of [-5, -2.5, 0, 2.5, 5]) {
    for (const y of [3.26, 7.48])
      b.piece(
        panel,
        white,
        -21.2,
        y,
        z,
        1.71,
        3.34,
        1,
        -Math.PI / 2,
        0,
        0,
        arch,
      )
    b.box(white, -21.28, 5.36, z - 1.13, 0.48, 8.46, 0.32)
  }
  for (const z of [-4.57, 0, 4.57]) {
    b.piece(cap, lead, -16.92, 10.45, z, 5.38, 2.63, 4.58)
    finial(b, -16.92, 11.78, z, 0.41)
  }
  minaret(b, -7.81, 5.42, marble)
  minaret(b, -17.61, -5.68, marble)
  b.pop()
  return b.finish(scene, true)
}

function yali(scene: T.Scene, map: MapData, tex: Surfaces, marble: T.Material) {
  const b = new Builder('Beylerbeyi yalı')
  const [a, z] = map.places.yaliShore,
    [cx, cz] = map.places.yali
  const red = 0xae4931
  const glass = new T.MeshStandardMaterial({
    color: 0x385162,
    roughness: 0.28,
    metalness: 0.22,
  })
  const wall = new T.MeshStandardMaterial({ map: tex.planks, roughness: 0.86 })
  const roof = new T.MeshStandardMaterial({ map: tex.tile, roughness: 0.89 })
  const dock = new T.MeshStandardMaterial({ map: tex.oak })
  b.push(a, 0, z, Math.atan2(a - cx, z - cz))
  b.box(red, 0, 8.62, -7, 26, 8.54, 14, 0, wall)
  for (const sign of [-1, 1]) {
    b.box(stone, sign * 7.74, 2.08, -6.8, 10.5, 4.5, 14.42, 0, marble)
    b.box(cove, sign * 7.74, 1.34, 0.36, 10.5, 0.53, 0.48)
    // Salt-stained base, recessed basement grilles and trim under the bays.
    for (const h of [1.02, 3.91, 4.14])
      b.box(0xc0a48b, sign * 7.74, h, 0.46, 10.48, 0.126, 0.13)
    for (const off of [4.56, 7.76, 10.96]) {
      const sx = sign * off
      b.box(0xeddbc1, sx, 2.56, 0.48, 1.93, 1.56, 0.24)
      b.box(0x283745, sx, 2.56, 0.62, 1.59, 1.2, 0.09)
      for (let i = -2; i <= 2; i++)
        b.box(0x687476, sx + i * 0.31, 2.56, 0.69, 0.054, 1.28, 0.09)
      b.box(white, sx, 1.79, 0.64, 2.09, 0.16, 0.43)
      b.box(white, sx, 3.33, 0.64, 2.09, 0.16, 0.43)
    }
    b.box(red, sign * 8.59, 10.6, 0.78, 6.48, 4.48, 1.89, 0, wall)
    for (const x of [-2.65, 0, 2.65]) {
      b.rod(
        white,
        sign * 8.59 + x,
        8.29,
        1.49,
        sign * 8.59 + x,
        6.36,
        0.04,
        0.27,
      )
    }
    b.box(white, sign * 8.59, 8.43, 1, 6.85, 0.3, 2.02)
    for (const y of [4.42, 4.86, 8.34, 8.72, 12.63, 12.95])
      b.box(white, sign * 7.95, y, 0.16, 10.29, 0.17, 0.41)
  }
  b.box(0x292727, 0, 2.14, -7, 5, 4.52, 1)
  b.box(0x413733, 0, 3.94, -2, 5.8, 0.9, 5)
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) * Math.PI) / 16
    b.piece(
      block,
      i % 2 ? 0xe0d2b8 : 0xefe5d3,
      2.71 * Math.cos(t),
      1.52 + 2.26 * Math.sin(t),
      0.39,
      0.52,
      0.56,
      0.82,
      0,
      0,
      t,
      marble,
    )
  }
  for (const sign of [-1, 1])
    b.box(stone, 2.86 * sign, 0.81, 0.39, 0.76, 1.68, 0.82, 0, marble)
  for (let i = -5; i <= 5; i++) {
    for (const h of [6.54, 10.74]) {
      const x = i * 2.22,
        front = h > 8 && Math.abs(i) > 2 ? 1.76 : 0.04
      const litRoom =
        (h > 8 && i === 0) || (h < 8 && (i === -1 || i === 4 || i === -4))
      for (const side of [-1, 1]) {
        const shutter = x + side * 0.885
        b.box(0x345958, shutter, h, front + 0.12, 0.257, 2.87, 0.134)
        for (const dy of [-1.24, -0.21, 0.21, 1.24])
          b.box(0x567c73, shutter, h + dy, front + 0.19, 0.26, 0.081, 0.09)
      }
      b.box(white, x, h, front, 1.49, 2.97, 0.24)
      b.box(
        litRoom ? 0xffc975 : 0xffffff,
        x,
        h,
        front + 0.12,
        1.29,
        2.7,
        0.04,
        0,
        litRoom ? lit : glass,
      )
      b.box(white, x, h, front + 0.18, 0.075, 2.76, 0.08)
      for (const d of [-0.53, 0.48, 1.37])
        b.box(white, x, h + d, front + 0.18, 1.43, 0.082, 0.08)
      b.box(white, x, h - 1.48, front + 0.17, 1.74, 0.18, 0.48)
      b.box(white, x, h + 1.5, front + 0.17, 1.72, 0.17, 0.44)
    }
  }
  for (let k = -12; k <= 12; k++) b.box(white, k, 12.71, 1, 0.14, 0.29, 2.36)
  b.box(white, 0, 13, -6, 28.06, 0.55, 16.64)
  b.box(0x872f24, 0, 13.4, -6, 28.5, 0.48, 17.24, 0, roof)
  for (const sign of [-1, 1]) {
    b.piece(
      block,
      0xba6b42,
      0,
      14.7,
      -6 + sign * 4.3,
      28.4,
      0.4,
      9.28,
      0,
      sign * 0.26,
      0,
      roof,
    )
    b.box(stone, sign * 7, 15, -5, 1.03, 3.52, 1.47)
    b.box(white, sign * 7, 16.81, -5, 1.38, 0.27, 1.82)
    b.box(white, sign * 12.9, 8.55, 0.13, 0.36, 8.4, 0.36)
    b.box(0xbe9467, sign * 8, 0.57, 2.47, 10, 0.35, 4.5, 0, dock)
    for (let i = 0; i < 5; i++) {
      b.cyl(0x765137, sign * (3.5 + i * 2.25), 0.19, 4.43, 0.27, 1.87, dock)
      b.cyl(white, sign * (3.5 + i * 2.25), 1.12, 4.43, 0.29, 0.17)
    }
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const x = sign * (3.5 + i * 2.25 + j * 0.5625)
        b.rod(
          0xc49461,
          x,
          1.03 - 0.21 * Math.sin((j * Math.PI) / 4),
          4.43,
          x + sign * 0.5625,
          1.03 - 0.21 * Math.sin(((j + 1) * Math.PI) / 4),
          4.43,
          0.052,
        )
      }
    }
    for (let j = 0; j < 8; j++)
      b.box(white, sign * 8, 0.85, 1 + j * 0.44, 10, 0.04, 0.035)
  }
  b.pop()
  return b.finish(scene, true)
}

function minorLandmarks(scene: T.Scene, marble: T.Material, arch: T.Material) {
  const b = new Builder('Beylerbeyi Palace and pavilions')
  b.push(-383, 1.2, 265, -2.504)
  b.box(stone, 0, 7.2, 0, 61, 14.4, 34, 0, marble)
  for (const x of [-24, 0, 24]) {
    b.box(stone, x, 7.78, 16, 14, 15.56, 8, 0, marble)
    for (const y of [1.2, 7.3, 14.52, 15.64])
      b.box(white, x, y, 16, 14.84, 0.48, 9)
  }
  for (let j = -10; j <= 10; j++) {
    const x = 2.93 * j,
      z = Math.abs(x) < 7 || Math.abs(x) > 17 ? 20.07 : 17.07
    for (const h of [4.32, 10.94])
      b.piece(panel, white, x, h, z, 2.49, 5.21, 1, 0, 0, 0, arch)
    b.cyl(white, x + 1.46, 7.64, z, 0.43, 13.6)
  }
  for (let i = 0; i < 58; i++)
    b.box(white, i * 1.05 - 29.9, 15.09, 17, 0.44, 1.6, 0.44)
  for (const y of [0.67, 7.42, 14.29, 15.86])
    b.box(white, 0, y, 17, 62, 0.39, 1.7)
  b.pop()
  for (const [x, z] of [
    [-473.44, 300.32],
    [-331.35, 192.24],
  ]) {
    b.push(x, 1.2, z, -2.504)
    b.box(stone, 0, 3.06, 0, 10.8, 6.12, 7, 0, marble)
    for (const v of [-3.23, 0, 3.23])
      b.piece(panel, white, v, 3.32, 3.56, 2.93, 4.81, 1, 0, 0, 0, arch)
    b.box(white, 0, 6.12, 0, 11.33, 0.47, 7.83)
    b.piece(spire, lead, 0, 8.35, 0, 14.07, 4.2, 9.79)
    b.piece(spire, lead, 0, 10.68, 0, 4.02, 6.04, 3.61)
    finial(b, 0, 13.57, 0, 0.68)
    b.pop()
  }
  b.push(-1442, 1.2, -283, -1.033)
  for (const x of [-1, 1]) {
    b.box(0xa35847, 0, 7.7, 8 * x, 48, 15.4, 1.4)
    for (let j = -7; j <= 7; j++)
      for (const h of [2.68, 7.79, 12.57])
        b.piece(
          panel,
          0xac7361,
          j * 3,
          h,
          8.74 * x,
          2.15,
          4.2,
          1,
          x > 0 ? 0 : Math.PI,
          0,
          0,
          arch,
        )
    b.box(0xa55b49, 23.46 * x, 7.7, 0, 1.14, 15.4, 16)
    for (let j = -2; j <= 2; j++)
      for (const h of [2.68, 7.79, 12.57])
        b.piece(
          panel,
          0xd7a492,
          24.1 * x,
          h,
          j * 3,
          2.04,
          4.18,
          1,
          x * Math.PI * 0.5,
          0,
          0,
          arch,
        )
    for (const y of [5.3, 10.3, 15.35])
      b.box(0xd88a63, 23.5 * x, y, 0, 1.48, 0.31, 17.55)
  }
  b.pop()
  b.finish(scene)
}
export function landmarks(scene: T.Scene, map: MapData, tex: Surfaces) {
  const arch = windowArch()
  const pale = cloth(1024, 1024, (c) => {
    c.fillStyle = '#fff8e8'
    c.fillRect(0, 0, 1024, 1024)
    c.globalAlpha = 0.28
    c.drawImage(tex.marble.image as CanvasImageSource, 0, 0, 1024, 1024)
  })
  const marble = new T.MeshStandardMaterial({ map: pale, roughness: 0.86 })
  const mosqueMeshes = mosque(scene, marble, arch)
  const yaliMeshes = yali(scene, map, tex, marble)
  minorLandmarks(scene, marble, arch)
  return { mosqueMeshes, yaliMeshes }
}
