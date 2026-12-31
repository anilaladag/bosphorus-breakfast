import { expect, test } from 'vitest'
import map from '../public/data/bosphorus.json'
import { createSim, stepSim } from '../src/sim/sim'
import type { SimState, SimInput } from '../src/sim/types'
import { runBot } from '../src/sim/bots'
import { dt } from '../src/config'
import { difficulty, payout } from '../src/sim/economy'
import { ferrySide } from '../src/sim/dangers'
import { readSave, persist, buy, finishRun } from '../src/core/save'
const opt = { seed: 1, vehicle: 'foil', runNumber: 1, hazards: true } as const
function rider(a = 0, b = 0, h = 0.5) {
  return Object.assign(createSim(opt, map), { along: a, side: b, height: h })
}
function tick(s: SimState, i: Partial<SimInput> = {}) {
  return stepSim(
    s,
    { lift: false, liftPressed: false, shooPressed: false, steer: 0, ...i },
    dt,
  )
}
function dive(s: SimState) {
  s.dives.push({ at: s.time + dt, flock: 0, done: false })
  return tick(s)
}
test('warning, dive height and three seats', () => {
  const low = rider(179.99, 0, 0.29)
  expect(tick(low)).toContainEqual({ type: 'gullWarn' })
  expect(low.dives.length).toBe(4)
  expect(dive(low)).toContainEqual({ type: 'gullMiss' })
  const high = rider(0, 0, 0.31)
  for (let i = 0; i < 3; i++)
    expect(dive(high)).toContainEqual({ type: 'gullLand' })
  dive(high)
  expect(high.gullsOnTray).toBe(3)
  expect(high.simit).toBe(9)
})
test('eat period, free shoo, cooldown, last ring and splash', () => {
  const s = rider()
  dive(s)
  for (let n = 1; n <= 600; n++) {
    s.height = 0.5
    s.vy = 0
    tick(s)
    expect(s.simit).toBe(11 - Math.floor(n / 300))
  }
  s.dives.push({ at: s.time + 0.6, flock: 0, done: false })
  s.dives.push({ at: s.time + 2.8, flock: 0, done: false })
  expect(tick(s, { shooPressed: true })).toContainEqual({ type: 'shoo' })
  expect(s.simit).toBe(9)
  expect(s.meals).toHaveLength(0)
  expect(s.dives.at(-2)?.done).toBe(true)
  expect(s.dives.at(-1)?.done).toBe(false)
  expect(tick(s, { shooPressed: true })).not.toContainEqual({ type: 'shoo' })
  expect(s.gullsOnTray).toBe(0)

  const a = rider()
  dive(a)
  a.simit = 1
  expect(tick(a, { shooPressed: true })).toContainEqual({
    type: 'shoo',
  })
  expect(a.simit).toBe(1)
  expect(a.gullsOnTray).toBe(0)
  a.simit = 2
  dive(a)
  expect(a.gullsOnTray).toBe(1)
  a.dives.push({ at: 2, flock: 0, done: false })
  a.height = 0
  for (let i = 0; i < 49; i++) tick(a)
  expect(a.simit).toBe(1)
  expect(a.gullsOnTray).toBe(0)
  expect(a.dives.at(-1)?.done).toBe(false)
})
function wakeRider(h: number) {
  const s = rider(619.99, 0, h)
  const f = s.ferries[0]
  f.side = 26 + 15 / 0.22
  f.elapsed = (f.side + 135) / 9 + 1
  return s
}
test('moving wake opens behind the ferry and cannot hit ahead of it', () => {
  const s = wakeRider(0.41)
  s.side = -50
  s.along = 608.99
  expect(tick(s)).toContainEqual({ type: 'wake', cost: 1 })
  const t = wakeRider(0.41)
  t.side = 110
  expect(tick(t)).not.toContainEqual({ type: 'wake', cost: 1 })
})
test('the submarine signals once, surfaces, then submerges', () => {
  const s = rider(694)
  expect(tick(s)).toContainEqual({ type: 'surface' })
  expect(tick(s)).not.toContainEqual({ type: 'surface' })
  s.along = 770
  s.side = -10
  expect(tick(s)).not.toContainEqual({ type: 'collision', with: 'boat' })
  s.subTime = 4
  expect(tick(s)).toContainEqual({ type: 'collision', with: 'boat' })
  expect(s.simit).toBe(9)
  s.subTime = 6.99
  for (let i = 0; i < 66; i++) tick(s)
  expect(s.subTime).toBeGreaterThanOrEqual(7.42)
  s.subTime = 8
  s.along = 770
  s.immune = 0
  expect(tick(s)).not.toContainEqual({ type: 'collision', with: 'boat' })
})
test('each wake resolves once at the height boundary', () => {
  for (const [h, cost] of [
    [0.6, 0],
    [0.59, 1],
    [0.09, 2],
  ]) {
    const s = wakeRider(h)
    s.vy = 0.017
    expect(tick(s)).toContainEqual({ type: 'wake', cost })
    expect(s.simit).toBe(12 - cost)
    expect(s.boost).toBe(cost ? 0 : 1.5)
    s.along = 619.99
    tick(s)
    expect(s.simit).toBe(12 - cost)
    s.along = 649.99
    s.height = h
    s.vy = 0.017
    tick(s)
    expect(s.simit).toBe(12 - 2 * cost)
  }
})
test('stern cleared for both boosted vehicles at all three crossings', () => {
  for (const c of [620, 900, 1180])
    for (const speed of [20, 23]) {
      const time = (c - (c + 15 - 530)) / speed
      expect(ferrySide(time - 3)).toBeGreaterThanOrEqual(30)
    }
})
test('line gaps, 4 discrete presses and timeout', () => {
  for (const [a, b] of [
    [1335, 0],
    [1380, -8],
    [1405, -2],
  ])
    expect(tick(rider(a - 0.01, b))).not.toContainEqual({ type: 'lineCaught' })
  const s = rider(1334.99, -20)
  tick(s)
  expect(s.caught).toBe(4)
  tick(s, { lift: true, liftPressed: true })
  for (let k = 0; k < 10; k++) tick(s, { lift: true })
  for (let i = 0; i < 2; i++) tick(s, { lift: true, liftPressed: true })
  expect(s.caught).toBeGreaterThan(0)
  expect(tick(s, { lift: true, liftPressed: true })).toContainEqual({
    type: 'lineFree',
  })
  expect(s.caught).toBe(0)
  const t = rider(1334.99, 18)
  tick(t)
  for (let i = 0; i < 480; i++) tick(t)
  expect(t.caught).toBe(0)
})
test('buoy impact, immunity, escape and final loss', () => {
  const s = rider(519, 30)
  expect(tick(s)).toContainEqual({ type: 'collision', with: 'buoy' })
  expect(s.simit).toBe(9)
  s.along = 519
  s.side = 30
  tick(s)
  expect(s.simit).toBe(9)
  for (let i = 0; i < 241; i++) tick(s)
  expect(Math.hypot(s.along - 520, s.side - 30)).toBeGreaterThan(2.2)
  const t = rider(519, 30)
  t.simit = 2
  tick(t)
  expect(t.status).toBe('failed')
  expect(t.simit).toBe(0)
})
test('dives avoid wakes across the speed range', () => {
  for (const n of [1, 3, 6]) {
    const d = difficulty(n)
    for (const f of d.flocks)
      for (const c of d.crests)
        for (let k = 0; k < 4; k++)
          for (let v = 18; v <= 21.701; v += 0.1) {
            const a = f + v * (1.3 + 2.2 * k)
            if (Math.min(Math.abs(a - c), Math.abs(a - c - 30)) < 25)
              throw Error([f, c, a].join(','))
          }
  }
})
test('payout, difficulty plateaus and failed runs', () => {
  expect([84, 112.5, 140].map((t) => payout(false, 9, t))).toEqual([
    240, 210, 180,
  ])
  expect(payout(true, 12, 80)).toBe(100)
  for (const [n, flocks, crests, wind] of [
    [1, 2, 1, 0],
    [3, 3, 2, 0.5],
    [5, 3, 2, 2],
    [6, 4, 3, 2],
    [8, 4, 3, 2],
    [20, 4, 3, 2],
  ]) {
    const d = difficulty(n)
    expect([d.flocks.length, d.crests.length, d.wind, d.core]).toEqual([
      flocks,
      crests,
      wind,
      4 + (2 * (Math.min(n, 8) - 1)) / 7,
    ])
  }
  const save = readSave(null),
    s = rider()
  s.status = 'failed'
  s.simit = 0
  finishRun(save, s)
  expect(save.arrivals).toBe(0)
  expect(save.money).toBe(0)
})
test('corrupted, blocked storage and no double spending', () => {
  expect(readSave('{').money).toBe(0)
  const s = readSave(
    '{"lang":5,"money":2000000,"vehicle":"x","owned":"x","muted":1}',
  )
  expect(s.money).toBe(999999)
  expect(s.vehicle).toBe('foil')
  expect(s.muted).toBe(false)
  expect(() =>
    persist(s, () => {
      throw Error()
    }),
  ).not.toThrow()
  s.money = 810
  buy(s, 'jetski')
  buy(s, 'jetski')
  buy(s, 'tulip')
  expect(s.money).toBe(10)
  expect(s.vehicle).toBe('jetski')
  expect(s.board).toBe('sesame')
})
test('delivery balance across 100 seeded runs', () => {
  const results = (
    [
      ['expert', 1, 'foil'],
      ['novice', 1, 'foil'],
      ['expert', 8, 'foil'],
      ['expert', 8, 'jetski'],
    ] as const
  ).map(([kind, runNumber, vehicle]) => {
    const runs = Array.from({ length: kind === 'expert' ? 20 : 40 }, (_, i) =>
      runBot(kind, { seed: i + 1, runNumber, vehicle, hazards: true }, map),
    )
    return {
      kind,
      vehicle,
      runNumber,
      arrived: runs.filter((r) => r.status === 'arrived').length / runs.length,
      avg: runs.reduce((a, r) => a + r.simit, 0) / runs.length,
    }
  })
  console.table(results)
  expect(results[0].arrived).toBe(1)
  expect(results[0].avg).toBeGreaterThanOrEqual(11)
  expect(results[1].arrived).toBeGreaterThanOrEqual(0.8)
  expect(results[1].avg).toBeGreaterThanOrEqual(3.5)
  expect(results[1].avg).toBeLessThanOrEqual(8)
  for (const r of results.slice(2)) expect(r.avg).toBeGreaterThanOrEqual(9)
}, 30000)
test('falling below the threshold between two separate crests loses a ring', () => {
  const s = wakeRider(0.6)
  s.vy = 0.017
  tick(s)
  s.along = 619.99
  tick(s)
  s.along = 649.99
  s.vy = 0.017
  tick(s)
  expect(s.height).toBeLessThan(0.6)
  expect(s.simit).toBe(11)
})
test('actual launch schedule preserves all wake clearances', () => {
  for (const runNumber of [1, 3, 6]) {
    const s = createSim({ ...opt, runNumber }, map)
    for (const f of s.level.flocks) {
      s.along = f - 0.02
      s.side = 0
      tick(s)
      for (const d of s.dives.slice(-4))
        for (const c of s.level.crests)
          for (let v = 18; v <= 21.701; v += 0.1) {
            const a = f + v * (d.at - s.time)
            if (Math.min(Math.abs(a - c), Math.abs(a - c - 30)) < 25)
              throw Error([f, c, a].join(','))
          }
    }
  }
})

test('deflect only an incoming dive, recharge even with one remaining simit', () => {
  const s = rider()
  s.simit = 1
  s.dives.push(
    { at: 0.7, flock: 1, done: false },
    { at: 2.75, flock: 1, done: false },
  )
  const events = tick(s, { shooPressed: true })
  expect(events).toContainEqual({ type: 'gullMiss' })
  expect(s.dives.map((d) => d.done)).toEqual([true, false])
  for (let i = 0; i < 310; i++) tick(s)
  expect(tick(s, { shooPressed: true })).not.toContainEqual({ type: 'shoo' })
  expect(tick(s, { shooPressed: true })).toContainEqual({ type: 'shoo' })
  expect(s.dives[1].done).toBe(true)
  expect(s.simit).toBe(1)
})
