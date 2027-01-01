import type { MapData } from './mapData'
export function toWorld({ route: r }: MapData, a: number, b: number) {
  return {
    x: r.start[0] + a * r.along[0] + b * r.left[0],
    z: r.start[1] + a * r.along[1] + b * r.left[1],
  }
}
export function toRoute({ route: r }: MapData, x: number, z: number) {
  x -= r.start[0]
  z -= r.start[1]
  const k = r.along[0] ** 2 + r.along[1] ** 2
  return {
    along: (x * r.along[0] + z * r.along[1]) / k,
    side: (x * r.left[0] + z * r.left[1]) / k,
  }
}
export function currentSpeed({ route: r }: MapData, a: number, core: number) {
  if (a < 80 || a > r.leg1) return 0.4
  for (const b of r.bands) {
    const d = (2 * Math.abs(a - b.center)) / b.width
    if (d < 1) return 1 + (core - 1) * Math.sqrt(1 - d)
  }
  return 1
}
// The map is immutable. Index edge numbers by 64-metre strips once so
// both the height grid and the 120 Hz simulation test only nearby edges.
const strips = new WeakMap<number[][], Map<number, number[]>>()
const empty: readonly number[] = []
export function shoreEdges(poly: number[][], z: number): readonly number[] {
  let rows = strips.get(poly)
  if (!rows) {
    rows = new Map<number, number[]>()
    for (let i = 1; i < poly.length; i++) {
      const a = poly[i - 1][1],
        b = poly[i][1]
      if (a === b) continue
      const end = Math.floor(Math.max(a, b) / 64)
      for (let row = Math.floor(Math.min(a, b) / 64); row <= end; row++) {
        let list = rows.get(row)
        if (!list) rows.set(row, (list = []))
        list.push(i)
      }
    }
    strips.set(poly, rows)
  }
  return rows.get(Math.floor(z / 64)) ?? empty
}
export function onLand(map: MapData, x: number, z: number) {
  return inside(map.land.asia, x, z) || inside(map.land.europe, x, z)
}
function inside(poly: number[][], x: number, z: number) {
  let hit = false
  const edges = shoreEdges(poly, z)
  for (let j = 0; j < edges.length; j++) {
    const i = edges[j]
    const a = poly[i - 1],
      b = poly[i]
    if (
      a[1] > z !== b[1] > z &&
      x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
    )
      hit = !hit
  }
  return hit
}
export function exitPath(t: number) {
  const u = 1 - t
  return {
    x: -11.9 * u * u - 32 * u * t - 30 * t * t,
    z: 23.9 * u * u - 22 * t * u - 12 * t * t,
  }
}
