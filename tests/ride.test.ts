import { test, expect } from 'vitest'
import map from '../public/data/bosphorus.json'
import {
  currentSpeed,
  toRoute,
  toWorld,
  onLand,
  exitPath,
} from '../src/world/route'
import { createSim, stepSim } from '../src/sim/sim'
import { runBot } from '../src/sim/bots'
import { FixedClock } from '../src/core/clock'
import { dt } from '../src/config'
const o = { seed: 1, vehicle: 'foil', hazards: false, runNumber: 1 } as const
const idle = { lift: false, steer: 0, liftPressed: false, shooPressed: false }
function random() {
  let x = 17
  return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296
}
test('survey points and local basis', () => {
  for (const [a, b, x, z] of [
    [420, 0, -447.83, -54.65],
    [1335, 10, -1359.11, -137.61],
  ]) {
    const w = toWorld(map, a, b)
    expect(Math.abs(w.x - x)).toBeLessThan(0.05)
    expect(Math.abs(w.z - z)).toBeLessThan(0.05)
  }
  const r = random()
  for (let i = 0; i < 200; i++) {
    const a = r() * 2000,
      b = r() * 600 - 300,
      w = toWorld(map, a, b),
      p = toRoute(map, w.x, w.z)
    expect(p.along).toBeCloseTo(a, 2)
    expect(p.side).toBeCloseTo(b, 2)
  }
  for (const [a, k] of [
    [200, 1],
    [420, 4],
    [382.5, 3.12],
    [40, 0.4],
  ])
    expect(Math.abs(currentSpeed(map, a, 4) - k)).toBeLessThan(0.01)
})
test('coastline and landmarks', () => {
  const { route: r, places: p } = map
  for (const [x, z] of [r.start, r.turn, r.finish])
    expect(onLand(map, x, z)).toBe(false)
  for (const [a, b] of [...r.buoys, ...r.boats, ...r.fishingLines.flat()]) {
    const w = toWorld(map, a, b)
    expect(onLand(map, w.x, w.z)).toBe(false)
  }
  for (const [x, z] of [p.breakfastTable, p.yali])
    expect(onLand(map, x, z)).toBe(true)
  for (let i = 10; i <= 100; i++) {
    const w = exitPath(i / 100)
    expect(onLand(map, w.x, w.z)).toBe(false)
  }
})
test('holding or letting go of lift never damages the tray', () => {
  for (const lift of [false, true])
    for (const immune of [false, true]) {
      const s = createSim(o, map)
      s.height = 0.55
      s.immune = immune ? 1.5 : 0
      for (let i = 0; i < 120 && !s.crashes; i++)
        stepSim(s, { ...idle, lift }, dt)
      expect(s.height).toBe(lift ? 1 : 0)
      expect(s.crashes).toBe(0)
      expect(s.simit).toBe(12)
    }
})
test('ten minutes finite and bounded', () => {
  let s = createSim(o, map)
  const r = random()
  for (let i = 0; i < 72000; i++) {
    if (s.status !== 'riding') s = createSim(o, map)
    stepSim(s, { ...idle, lift: r() < 0.5, steer: 2 * r() - 1 }, dt)
    if (!(
      s.height >= 0 &&
      s.height <= 1 &&
      Number.isFinite(s.x + s.z + s.speed + s.vy + s.heading + s.yawRate)
    ))
      throw Error('invalid physics at ' + i)
  }
})
test('bot baselines', () => {
  const [expert, straight, low, high, jet] = [
    runBot('expert', o, map),
    runBot('straight', o, map),
    runBot('neverLift', o, map),
    runBot('alwaysLift', o, map),
    runBot('expert', { ...o, vehicle: 'jetski' }, map),
  ]
  console.table({ expert, straight, low, high, jet })
  expect(expert.status).toBe('arrived')
  expect(expert.time).toBeGreaterThanOrEqual(75)
  expect(expert.time).toBeLessThanOrEqual(95)
  expect(expert.crashes).toBe(0)
  expect(straight.status).not.toBe('arrived')
  expect(straight.closestToFinish).toBeGreaterThan(60)
  expect(low.time).toBeGreaterThanOrEqual(125)
  expect(high.status).toBe('arrived')
  expect(high.simit).toBe(12)
  expect(high.time).toBeLessThanOrEqual(95)
  expect(high.crashes).toBe(0)
  expect(jet.status).toBe('arrived')
  expect(expert.time - jet.time).toBeGreaterThanOrEqual(5)
  expect(expert.time - jet.time).toBeLessThanOrEqual(15)
})
test('same 50 second recording at 30, 60 and 144 Hz', () => {
  const r = random(),
    rec = Array.from({ length: 6010 }, () => ({
      ...idle,
      lift: r() < 0.44,
      steer: r() - 0.5,
    }))
  const states = [30, 60, 144].map((fps) => {
    const c = new FixedClock(),
      s = createSim(o, map)
    let k = 0
    for (let i = 0; i < fps * 50; i++)
      c.tick(1 / fps, () => stepSim(s, rec[k++], dt))
    return s
  })
  for (const s of states) {
    expect(Math.abs(s.time - 50)).toBeLessThan(0.1)
    expect(Math.hypot(s.x - states[0].x, s.z - states[0].z)).toBeLessThan(0.5)
  }
})
test('flight response recording', () => {
  const s = createSim(o, map)
  while (s.height < 0.1) stepSim(s, { ...idle, lift: true }, dt)
  expect(s.time).toBeGreaterThanOrEqual(0.3)
  expect(s.time).toBeLessThanOrEqual(0.5)
  const takeoff = s.time
  s.height = 0.5
  s.vy = 0
  for (let i = 0; i < 30; i++) stepSim(s, { ...idle, lift: true }, dt)
  while (s.vy > 0) stepSim(s, idle, dt)
  expect(s.height).toBeGreaterThan(0.55)
  expect(s.height).toBeLessThan(0.7)
  const peak = s.height
  s.yawRate = 0.9
  for (let i = 0; i < 36; i++) stepSim(s, { ...idle, steer: 1 }, dt)
  expect(s.yawRate).toBeCloseTo(-0.9)
  console.log({ takeoff, peak, reversal: 36 * dt })
})
