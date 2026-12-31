import { leaves } from './foliage'
import * as T from 'three'
import type { MapData } from './mapData'
import {
  Builder,
  cloth,
  random,
  smooth,
  tau,
  block,
  slender,
  base,
} from './build'
import { onLand } from './route'
import type { Quality } from '../core/frame'

export interface Surfaces {
  plaster: T.Texture
  planks: T.Texture
  tile: T.Texture
  stone: T.Texture
  grass: T.Texture
  marble: T.Texture
  oak: T.Texture
}
const m = (map: T.Texture) => new T.MeshStandardMaterial({ map, roughness: 1 })
function coastline(map: MapData) {
  const segments: number[][] = []
  const { minX, minZ, maxX, maxZ } = map.meta.bounds
  for (const poly of Object.values(map.land)) {
    for (let i = 1; i < poly.length; i++) {
      const [x, z] = poly[i - 1],
        [x2, z2] = poly[i]
      if (
        (x === x2 && (x === minX || x === maxX)) ||
        (z === z2 && (z === minZ || z === maxZ))
      )
        continue
      const dx = x2 - x,
        dz = z2 - z,
        length = Math.sqrt(dx * dx + dz * dz)
      if (length > 0)
        segments.push([x, z, dx, dz, length, 1 / (length * length)])
    }
  }
  return segments
}
function coast(
  scene: T.Scene,
  map: MapData,
  tex: Surfaces,
  segments: number[][],
) {
  const sand = cloth(512, 512, (ctx) => {
    ctx.drawImage(tex.stone.image as CanvasImageSource, 0, 0, 512, 512)
    ctx.fillStyle = 'rgba(255,244,219,.29)'
    ctx.fillRect(0, 0, 512, 512)
    const rnd = random(42)
    for (let y = 0; y < 512; y += 32)
      for (let x = -64; x < 512; x += 64) {
        const a = x + (y % 64 ? 32 : 0)
        ctx.fillStyle = 'rgba(72,55,45,' + rnd() * 0.09 + ')'
        ctx.fillRect(a, y, 64, 32)
        ctx.strokeStyle = 'rgba(66,50,41,.5)'
        ctx.strokeRect(a + 0.5, y + 0.5, 63, 31)
        ctx.strokeStyle = 'rgba(255,244,230,.2)'
        ctx.strokeRect(a + 1.5, y + 1.5, 61, 29)
      }
  })
  const paving = m(sand)
  for (const poly of Object.values(map.land)) {
    const cap = new T.ShapeGeometry(
      new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z))),
    )
    cap.rotateX(-Math.PI / 2)
    const xyz = cap.attributes.position,
      uv = cap.attributes.uv
    for (let i = 0; i < xyz.count; i++)
      uv.setXY(i, xyz.getX(i) / 6, xyz.getZ(i) / 6)
    const quay = new T.Mesh(cap, paving)
    quay.position.y = 1.2
    quay.name = 'Stone embankment'
    quay.receiveShadow = true
    scene.add(quay)
  }
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const edge = new Builder('Stone coping')
  for (const [x, z, dx, dz, L] of segments) {
    const i = p.length / 3
    p.push(x, -2, z, x + dx, -2, z + dz, x + dx, 1.2, z + dz, x, 1.2, z)
    uv.push(0, 0, L / 3.5, 0, L / 3.5, 1, 0, 1)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    edge.box(
      0xf4e7d5,
      x + dx / 2,
      1.11,
      z + dz / 2,
      L + 0.05,
      0.19,
      0.37,
      -Math.atan2(dz, dx),
    )
  }
  const wall = new T.BufferGeometry()
  wall.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  wall.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  wall.setIndex(indices)
  wall.computeVertexNormals()
  const stone = m(tex.stone)
  stone.side = T.DoubleSide
  const mesh = new T.Mesh(wall, stone)
  mesh.receiveShadow = true
  mesh.name = 'Quay'
  scene.add(mesh)
  edge.finish(scene, false, true)
}

function landscape(
  scene: T.Scene,
  map: MapData,
  tex: Surfaces,
  edges: number[][],
) {
  const { minX, minZ, maxX, maxZ } = map.meta.bounds,
    step = 20
  const e = map.elevation,
    cols = 1 + (maxX - minX) / step,
    rows = 1 + (maxZ - minZ) / step
  const samples = new Float32Array(cols * rows),
    shore = new Float32Array(cols * rows)
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const brown = new T.Color(0xa2b777),
    forest = new T.Color(0x317758)
  const tint = new T.Color(),
    rnd = random(9861)
  const height = (
    x: number,
    z: number,
    grid: Float32Array | number[],
    width: number,
  ) => {
    const a = Math.floor(x),
      b = Math.floor(z),
      fx = x - a,
      fz = z - b,
      k = b * width + a,
      j = k + width
    return (
      (grid[k] * (1 - fx) + grid[k + 1] * fx) * (1 - fz) +
      (grid[j] * (1 - fx) + grid[j + 1] * fx) * fz
    )
  }
  for (let row = 0, k = 0; row < rows; row++)
    for (let col = 0; col < cols; col++, k++) {
      const x = minX + step * col,
        z = minZ + step * row
      const land = onLand(map, x, z)
      let near = 1e9
      for (let j = 0; j < edges.length; j++) {
        const a = edges[j],
          u = x - a[0],
          v = z - a[1],
          tx = Math.max(0, Math.min(1, (u * a[2] + v * a[3]) * a[5]))
        const du = u - a[2] * tx,
          dv = v - a[3] * tx
        near = Math.min(near, du * du + dv * dv)
      }
      const r = (shore[k] = (land ? 1 : -1) * Math.sqrt(near))
      const y = height(
        Math.min(e.cols - 1.0001, col / 2),
        Math.min(e.rows - 1.0001, row / 2),
        e.data,
        e.cols,
      )
      const paved =
        (x > -1640 && x < -1460 && z > -300) || (x > -75 && x < 80 && z < 55)
      const h = (samples[k] = paved
        ? 1.2
        : 1.2 + Math.max(0, y - 1.2) * 1.25 * smooth((r - 12) / 70))
      p.push(x, h - 0.036, z)
      uv.push(x / 30, z / 30)
      const hue =
        Math.sin(x * 0.019 + Math.sin(z * 0.037)) * Math.sin(z * 0.021)
      tint
        .copy(forest)
        .lerp(brown, 0.22 + hue * 0.19)
        .multiplyScalar(1.28 + rnd() * 0.5)
      colors.push(tint.r, tint.g, tint.b)
      if (
        col &&
        row &&
        r > 0 &&
        shore[k - cols] > 0 &&
        shore[k - 1] > 0 &&
        shore[k - 1 - cols] > 0
      )
        indices.push(k - 1 - cols, k - 1, k, k - 1 - cols, k, k - cols)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const grass = m(tex.grass)
  grass.vertexColors = true
  const land = new T.Mesh(geo, grass)
  land.name = 'Mapzen terrain'
  scene.add(land)
  return (x: number, z: number, dist = false) =>
    height(
      Math.max(0, Math.min(cols - 1.001, (x - minX) / step)),
      Math.max(0, Math.min(rows - 1.001, (z - minZ) / step)),
      dist ? shore : samples,
      cols,
    )
}
function horizon(scene: T.Scene) {
  const rnd = random(103)
  for (let row = 0; row < 2; row++) {
    const steps = 240,
      R = 3400 + row * 1100
    const p: number[] = [],
      indices: number[] = []
    for (let i = 0; i <= steps; i++) {
      const a = (tau * i) / steps,
        dx = R * Math.cos(a) - 650,
        dz = R * Math.sin(a)
      const y =
        73 +
        row * 92 +
        52 * Math.sin(a * 7 + row) +
        18 * Math.sin(a * 17) +
        16 * Math.sin(a * 43 + 2 * row) +
        19 * rnd()
      p.push(dx, -10, dz, dx, y, dz)
      if (i > 0) {
        const k = 2 * i
        indices.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setIndex(indices)
    const hills = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        color: row ? 0xb6d3df : 0x7ca9c6,
        side: T.DoubleSide,
        fog: false,
      }),
    )
    hills.name = 'Distant hills'
    scene.add(hills)
  }
}

function facade(t: T.Texture, timber: boolean) {
  const rnd = random(791)
  const atlas = cloth(1024, 1024, (ctx) => {
    ctx.drawImage(t.image as CanvasImageSource, 0, 0, 1024, 1024)
    ctx.fillStyle = timber ? 'rgba(255,243,217,.24)' : 'rgba(255,251,237,.67)'
    ctx.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 1024; y += 128)
      for (let x = 0; x < 1024; x += 128) {
        const shutters = rnd() < 0.24
        if (shutters) {
          ctx.fillStyle = '#4d6764'
          ctx.fillRect(x + 12, y + 23, 104, 80)
        }
        ctx.fillStyle = 'rgba(50,37,34,.42)'
        ctx.fillRect(x + 31, y + 21, 70, 92)
        ctx.fillStyle = '#fff7e9'
        ctx.fillRect(x + 32, y + 18, 64, 86)
        ctx.fillStyle =
          rnd() < 0.06
            ? '#ffd88a'
            : ['#364953', '#2c424e', '#526771', '#3a4750'][
                Math.floor(4 * rnd())
              ]
        ctx.fillRect(x + 36, y + 22, 56, 78)
        ctx.fillStyle = 'rgba(232,235,222,.11)'
        ctx.fillRect(x + 36, y + 22, 12, 78)
        ctx.fillStyle = '#f2e9da'
        ctx.fillRect(x + 62, y + 22, 4, 78)
        ctx.fillRect(x + 36, y + 42, 56, 4)
        ctx.fillStyle = '#fff9ef'
        ctx.fillRect(x + 25, y + 101, 78, 6)
        ctx.fillStyle = 'rgba(51,44,32,.18)'
        ctx.fillRect(x, y + 121, 128, 7)
      }
  })
  const wall = m(atlas)
  wall.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float eaves;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
 #include <uv_vertex>
 eaves=1.-.46*pow(abs(uv.y-.5)*2.,5.);
 vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 float span=abs(normal.x)>.5 ? size.z : size.x;
 vec2 windows=max(vec2(1.),floor(vec2(span/2.6,(size.y-1.5)/3.1)+.5));
 vMapUv=(vec2(uv.x,1.-(1.-uv.y)*size.y/(size.y-1.5))*windows+floor(mod(instanceMatrix[3].xz,8.)))/8.;
 `,
      )
    shader.fragmentShader =
      'varying float eaves;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb *= eaves;',
      )
  }
  return wall
}
function hipRoof() {
  const geo = new T.BufferGeometry()
  const p: number[] = [],
    uv: number[] = []
  const a = [-0.5, 0, -0.5],
    b = [0.5, 0, -0.5],
    c = [0.5, 0, 0.5],
    d = [-0.5, 0, 0.5],
    l = [-0.26, 1, 0],
    r = [0.26, 1, 0]
  for (const [v, w, t, u] of [
    [a, d, l],
    [d, c, r, l],
    [c, b, r],
    [b, a, l, r],
  ]) {
    p.push(...v, ...w, ...t)
    uv.push(0, 0, 2, 0, u ? 1.5 : 1, 1)
    if (u) {
      p.push(...v, ...t, ...u)
      uv.push(0, 0, 1.5, 1, 0.5, 1)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}

export function terrain(scene: T.Scene, map: MapData, tex: Surfaces) {
  const edges = coastline(map)
  coast(scene, map, tex, edges)
  const sample = landscape(scene, map, tex, edges)
  horizon(scene)
  const rnd = random(357),
    a = new Builder('Istanbul façades'),
    b = new Builder('Hill houses')
  const wall = facade(tex.plaster, false),
    wood = facade(tex.planks, true),
    clay = m(tex.tile),
    roof = hipRoof()
  const palettes = [
    0xefe7d6, 0xe8dcc4, 0xf3eee2, 0xecdbb8, 0xede6e0, 0xfff5ef, 0xd9b27c,
    0xd8a48f, 0xbdb6a8, 0xbdb6a8,
  ]
  const occupied = new Map<number, number[][]>()
  function register(x: number, z: number, r: number) {
    const i = Math.floor(x / 32),
      j = Math.floor(z / 32)
    for (let u = i - 1; u <= i + 1; u++)
      for (let v = j - 1; v <= j + 1; v++) {
        const key = u * 1000 + v,
          area = occupied.get(key) ?? []
        area.push([x, z, r])
        occupied.set(key, area)
      }
  }
  function free(x: number, z: number, r: number) {
    const area = occupied.get(Math.floor(x / 32) * 1000 + Math.floor(z / 32))
    return !area?.some(
      ([a, b, d]) =>
        (a - x) ** 2 + (b - z) ** 2 < Math.max(d + r, r === 7 ? 14 : 0) ** 2,
    )
  }
  for (const polygon of Object.values(map.footprints))
    for (const [x, z] of polygon) register(x, z, 10)
  register(...(map.places.yali as [number, number]), 17)
  register(...(map.places.breakfastTable as [number, number]), 12)
  function add(
    houses: Builder,
    x: number,
    z: number,
    w: number,
    d: number,
    ry: number,
    h: number,
  ) {
    if (
      map.bridge.towers.some(
        ([a, b]) => Math.hypot(a - x, b - z) < Math.hypot(w, d) * 0.52 + 23,
      )
    )
      return
    const y = sample(x, z),
      timber = sample(x, z, true) < 40 && rnd() < 0.35
    const color = timber
      ? 0xb35a40
      : palettes[Math.floor(rnd() * palettes.length)]
    const depth = Math.hypot(w, d) * 0.47
    const bottom = Math.max(
      -0.3,
      Math.min(
        y,
        sample(x - depth, z),
        sample(x + depth, z),
        sample(x, z + depth),
        sample(x, z - depth),
      ) - 2.2,
    )
    const height = y + h - bottom
    houses.box(
      color,
      x,
      bottom + height / 2,
      z,
      w,
      height,
      d,
      ry,
      timber ? wood : wall,
    )
    if (h <= 18) {
      if (houses === a && sample(x, z, true) < 110) {
        houses.box(0xe7cda4, x, y + h - 0.21, z, w + 0.95, 0.42, d + 0.96, ry)
        houses.box(0xa49481, x, y + 0.28, z, w + 0.16, 1.44, d + 0.16, ry)
      }
      const tint = [0xe2ab94, 0xcd9877, 0xf6e2d1, 0x937970][
        Math.floor(rnd() * 4)
      ]
      houses.piece(
        roof,
        tint,
        x,
        y + h,
        z,
        Math.max(w, d) + 1,
        Math.min(3.5, Math.min(w, d) * 0.21),
        Math.min(w, d) + 1,
        ry + (d > w ? Math.PI / 2 : 0),
        0,
        0,
        clay,
      )
    } else {
      houses.box(0x8f8c83, x, y + h, z, w + 0.8, 0.68, d + 0.8, ry)
      houses.box(0xcfcbc0, x, y + h + 1, z, 3, 2, 4, ry)
      houses.cyl(0x61676a, x + 1, y + h + 2.8, z, 0.12, 4)
    }
    register(x, z, Math.hypot(w, d) * 0.46)
  }
  for (const [x, z, w, d, r, h] of map.buildings) add(a, x, z, w, d, r, h)
  let count = 0
  for (let attempt = 0; attempt < 40000 && count < 1400; attempt++) {
    const local = attempt % 2 === 1
    const x = local ? -2240 + 1410 * rnd() : -2900 + 3600 * rnd(),
      z = local ? -800 + 1030 * rnd() : -2100 + 3200 * rnd(),
      shore = sample(x, z, true)
    if (shore < 40 || shore > 650 || !free(x, z, 7)) continue
    if (x > -600 && rnd() < 0.18) continue
    const dx = sample(x + 10, z) - sample(x - 10, z),
      dz = sample(x, z + 10) - sample(x, z - 10)
    if (Math.hypot(dx, dz) > 9) continue
    add(
      b,
      x,
      z,
      9 + rnd() * 7,
      9 + rnd() * 7,
      Math.atan2(dx, dz),
      6 + rnd() * 10,
    )
    count++
  }
  a.finish(scene, false, true)
  const extra = b.finish(scene)
  const groves = Array.from(
    { length: 6 },
    () => new Builder('Cypress, pine and broadleaf'),
  )
  const treesAt = (x: number, z: number) =>
    groves[(x < -1550 ? 0 : x < -700 ? 1 : 2) + (z < -160 ? 0 : 3)]
  const foliage = leaves()
  const trunk = new T.MeshLambertMaterial()
  const greens = [
    0x8fbc80, 0xd8e97b, 0x9dce92, 0xfbf99c, 0xbfe588, 0x5ea079, 0x9eba5b,
  ]
  // Landmark plantings are kept on every quality setting.
  for (const [x, z, h] of [
    [-1531, -276, 12],
    [-1535, -279, 15],
    [-1540, -275, 9],
    [-1529, -278, 18],
    [-1549, -281, 12],
    [-1555, -288, 14],
    [-1511, -270, 10],
    [-1490, -276, 12],
    [-1500, -283, 15],
    [-1533, -283, 12],
    [-1525, -284, 10],
    [-1562, -284, 10],
    [-1580, -281, 16],
    [-1577, -279, 13],
    [-1550, -274, 8],
    [-1558, -270, 8],
    [-22, 45, 13],
    [-23, 49, 15],
    [-26, 50, 18],
    [10, 31, 17],
    [15, 29, 13],
    [25, 19, 18],
    [17, 24, 13],
    [29, 18, 14],
    [-16, 60, 18],
  ]) {
    if ((z > -290 && x < -1480) || (x > 0 && x < 40)) continue
    const y = sample(x, z)
    treesAt(x, z).piece(
      slender,
      0x634935,
      x,
      y + h * 0.24 - 1,
      z,
      0.59,
      h * 0.7 + 2,
      0.59,
      0,
      0,
      0,
      trunk,
    )
    foliage(treesAt(x, z), x, y + h * 0.67, z, h * 0.84, h * 0.96, greens[2])
  }
  let n = 25
  for (let attempt = 0; attempt < 60000 && n < 3000; attempt++) {
    const park = attempt % 8 === 0,
      local = attempt % 3 !== 0
    const x = park
      ? -535 + rnd() * 460
      : local
        ? -2140 + 1090 * rnd()
        : -2900 + 3600 * rnd()
    const z = park
      ? 247 + 310 * rnd()
      : local
        ? -680 + 905 * rnd()
        : -2100 + 3200 * rnd()
    const shore = sample(x, z, true)
    if (
      (x > -70 && x < 65 && z < 55) ||
      (x < -1420 && x > -1630 && z > -307) ||
      shore < 13 ||
      shore > 680 ||
      !free(x, z, 2.8)
    )
      continue
    const y = sample(x, z),
      h = 9 + rnd() * 16,
      r = rnd()
    const color = greens[Math.floor(rnd() * greens.length)]
    treesAt(x, z).piece(
      slender,
      0x5e4232,
      x,
      y + h * 0.28 - 1,
      z,
      h * 0.052,
      h * 0.68 + 2,
      h * 0.052,
      0,
      0,
      0,
      trunk,
    )
    const garden = treesAt(x, z)
    const w = r < 0.23 ? 0.36 : r < 0.66 ? 0.96 : 1.18
    const top = r < 0.23 ? 0.57 : r < 0.66 ? 0.69 : 0.61
    foliage(
      garden,
      x,
      y + h * top,
      z,
      h * w,
      h * (r < 0.23 ? 1.28 : r < 0.66 ? 0.8 : 1.07),
      color,
    )
    if (r > 0.22) {
      foliage(
        garden,
        x + h * 0.29,
        y + h * 0.57,
        z - h * 0.18,
        h * 0.66,
        h * 0.74,
        greens[n % 7],
      )
      foliage(
        garden,
        x - h * 0.27,
        y + h * 0.53,
        z + h * 0.18,
        h * 0.61,
        h * 0.78,
        greens[(n + 4) % 7],
      )
    }
    n++
  }
  const grove = new Builder('Waterfront gardens')
  for (let i = 0; i < 8000; i++) {
    const x = -2490 + rnd() * 3120,
      z = -1250 + rnd() * 2040,
      y = sample(x, z)
    if (
      sample(x, z, true) < 24 ||
      !free(x, z, 1.15) ||
      (x < -1405 && x > -1660 && z > -333) ||
      (x > -80 && x < 90 && z < 73)
    )
      continue
    const h = 7 + 17 * rnd()
    foliage(grove, x, y + h * 0.35, z, h * 1.25, h, greens[i % 7])
  }
  grove.finish(scene)
  const canopy = groves.flatMap((t) => t.finish(scene))
  let prev = ''
  return (quality: Quality) => {
    if (quality === prev) return
    prev = quality
    const size = quality === 'high' ? 3000 : quality === 'balanced' ? 2000 : 900
    for (const t of canopy)
      t.count = Math.ceil((size * t.instanceMatrix.count) / 3000)
    for (const t of extra)
      t.count = Math.ceil(
        t.instanceMatrix.count *
          (quality === 'high'
            ? 1
            : quality === 'balanced'
              ? 1000 / 1400
              : 500 / 1400),
      )
  }
}
