import { test, expect } from 'vitest'
import { dt } from '../src/config'
import { createSim, stepSim } from '../src/sim/sim'
import { createBot } from '../src/sim/bots'
import { gates, gateRadius, passGates } from '../src/sim/course'
import { onLand, toWorld } from '../src/world/route'
import { readSave, finishRun } from '../src/core/save'
import map from '../public/data/bosphorus.json'
const options = {
  hazards: true,
  runNumber: 1,
  seed: 17,
  vehicle: 'foil' as const,
}

test('twelve gates in water, alternate sides and feed the fishing gap', () => {
  expect(gates).toHaveLength(12)
  for (const [i, g] of gates.entries()) {
    if (i > 0 && i < 11) expect(g.side * gates[i - 1].side).toBeLessThan(0)
    for (const d of [-gateRadius, 0, gateRadius]) {
      const p = toWorld(map, g.along, g.side + d)
      expect(onLand(map, p.x, p.z)).toBe(false)
    }
  }
  expect(gates[11].side).toBe(0)
})
test('award once on forward passage, break chain on miss and keep best score', () => {
  const s = createSim(options, map)
  function cross(i: number, d = 0) {
    const gate = gates[i]
    s.side = gate.side + d
    s.along = gate.along + 0.01
    passGates(s, gate.along - 0.01, s.side)
  }
  cross(0, gateRadius)
  expect(s.points).toBe(100)
  cross(0)
  expect(s.points).toBe(100)
  cross(1)
  expect(s.points).toBe(250)
  cross(2, gateRadius + 0.01)
  expect(s.chain).toBe(0)
  cross(3)
  expect(s.points).toBe(350)
  expect(s.gatesHit).toBe(3)
  expect(s.simit).toBe(12)
  const save = readSave(null)
  s.status = 'arrived'
  finishRun(save, s)
  expect(readSave(JSON.stringify(save)).bestPoints).toBe(350)
  expect(readSave('{}').bestPoints).toBe(0)
})
test('moving craft cross the route and can hit a board', () => {
  const s = createSim(options, map)
  expect(s.traffic.filter((b) => b.kind === 'ferry')).toHaveLength(2)
  const b = s.traffic.find((b) => b.kind === 'boat')!
  s.along = b.lane
  s.side = b.side
  const events = stepSim(
    s,
    { lift: false, liftPressed: false, steer: 0, shooPressed: false },
    dt,
  )
  expect(events).toContainEqual({ type: 'collision', with: 'boat' })
  expect(s.simit).toBe(9)
})
test('both vehicles can take the entire slalom on a real ride', () => {
  for (const vehicle of ['foil', 'jetski'] as const) {
    const s = createSim({ ...options, vehicle }, map)
    const steer = createBot('expert', s.options, map)
    let surfaces = 0,
      crests = 0,
      collisions = 0
    while (s.status === 'riding' && s.time < 140) {
      for (const e of stepSim(s, steer(s), dt)) {
        if (e.type === 'surface') surfaces++
        if (e.type === 'wake') crests++
        if (e.type === 'collision') collisions++
      }
    }
    expect({ surfaces, crests, collisions }).toEqual({
      surfaces: 1,
      crests: 2,
      collisions: 0,
    })
    expect(s.status).toBe('arrived')
    expect(s.gatesHit).toBe(12)
    expect(s.points).toBe(3100)
  }
})

test('running straight down the centre misses all side gates and cannot farm points by reversing', () => {
  const s = createSim(options, map)
  for (const g of gates) {
    s.along = g.along + 0.2
    passGates(s, g.along - 0.2, 0)
  }
  expect([s.points, s.gatesHit, s.nextGate]).toEqual([100, 1, 12])
  s.side = gates[0].side
  s.along = gates[0].along - 0.5
  passGates(s, 1321, 0)
  s.along += 1
  passGates(s, s.along - 1, s.side)
  expect(s.points).toBe(100)
})
