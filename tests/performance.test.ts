import { expect, it } from 'vitest'
import { FrameBudget, renderScale } from '../src/core/performance'
import map from '../public/data/bosphorus.json'
import { onLand, shoreEdges } from '../src/world/route'

function windowOf(b: FrameBudget, ms: number, count: number) {
  let drops = 0
  for (let i = 0; i < count; i++) if (b.observe(ms)) drops++
  return drops
}
it('responds to sustained late frames even well into a crossing', () => {
  const budget = new FrameBudget()
  expect(windowOf(budget, 16, 1250)).toBe(0)
  expect(windowOf(budget, 25, 80)).toBe(1)
  expect(windowOf(budget, 16, 250)).toBe(0)
  expect(windowOf(budget, 32, 63)).toBe(1)
})
it('ignores isolated stalls and resets the sample after a pause or resize', () => {
  const b = new FrameBudget()
  for (let i = 0; i < 9; i++) {
    expect(windowOf(b, 16, 19)).toBe(0)
    expect(b.observe(80)).toBe(false)
  }
  expect(windowOf(b, 25, 40)).toBe(0)
  b.reset()
  expect(b.observe(3000)).toBe(false)
  expect(windowOf(b, 16, 125)).toBe(0)
})
it('caps high-DPI rendering by quality without reducing the 1080p high or phone smooth baselines', () => {
  expect(renderScale(1920, 1080, 1, 'high')).toBe(1)
  expect(renderScale(844, 390, 3, 'smooth')).toBe(1)
  expect(renderScale(844, 390, 3, 'balanced')).toBe(1.5)
  const counts = (['high', 'balanced', 'smooth'] as const).map((q) =>
    Math.round(1440 * 900 * renderScale(1440, 900, 2, q) ** 2),
  )
  expect(counts).toEqual([2400000, 1550000, 960000])
})

it('keeps the original land test at shoreline vertices, bucket boundaries and offshore points', () => {
  const polygons = Object.values(map.land)
  const reference = (x: number, z: number) =>
    polygons.some((poly) => {
      let inside = false
      for (let i = 1; i < poly.length; i++) {
        const a = poly[i - 1],
          b = poly[i]
        if (
          a[1] > z !== b[1] > z &&
          x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
        )
          inside = !inside
      }
      return inside
    })
  for (const p of polygons)
    for (const [x, z] of p)
      for (const k of [-0.00001, 0, 0.00001])
        expect(onLand(map, x + k, z + k)).toBe(reference(x + k, z + k))
  for (let z = -2304; z <= 1344; z += 64)
    for (let x = -3200; x <= 1400; x += 179)
      expect(onLand(map, x, z)).toBe(reference(x, z))
  expect(shoreEdges(polygons[0], -160).length).toBeLessThan(
    polygons[0].length / 4,
  )
})

it('reduces automatic phone rendering while keeping explicit quality intact', () => {
  expect(renderScale(390, 844, 3, 'balanced', true)).toBe(1.25)
  expect(renderScale(390, 844, 3, 'balanced')).toBe(1.5)
  expect(renderScale(390, 844, 3, 'smooth', true)).toBe(1)
})
