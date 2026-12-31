import { expect, test } from 'vitest'
import { courseFor } from '../src/sim/course'
import { createBot } from '../src/sim/bots'
import { createSim, stepSim } from '../src/sim/sim'
import { dt } from '../src/config'
import { onLand, toWorld } from '../src/world/route'
import map from '../public/data/bosphorus.json'

test('four routes change gate lines and traffic after deliveries, then loop', () => {
  const courses = [1, 2, 3, 4].map(courseFor)
  expect(new Set(courses.map((c) => c.id)).size).toBe(4)
  expect(courseFor(5)).toBe(courses[0])
  const traffic = new Set<string>()
  for (const [i, c] of courses.entries()) {
    expect(c.gates).toHaveLength(12)
    for (const g of c.gates) {
      for (const d of [-9, 0, 9]) {
        const p = toWorld(map, g.along, g.side + d)
        expect(onLand(map, p.x, p.z)).toBe(false)
      }
    }
    const s = createSim(
      { vehicle: 'foil', seed: 1, runNumber: i + 1, hazards: true },
      map,
    )
    traffic.add(JSON.stringify(s.traffic))
  }
  expect(traffic.size).toBe(4)
})
test('all four courses allow perfect lines on both boards even with late-game traffic', () => {
  const failures = []
  for (let runNumber = 1; runNumber <= 12; runNumber++)
    for (const vehicle of ['foil', 'jetski'] as const) {
      const s = createSim({ vehicle, seed: 17, runNumber, hazards: true }, map)
      const steer = createBot('expert', s.options, map)
      const hits = []
      while (s.status === 'riding' && s.time < 140) {
        for (const e of stepSim(s, steer(s), dt))
          if (e.type === 'collision' || e.type === 'missGate')
            hits.push([
              e.type === 'collision' ? e.with : 'miss',
              Math.round(s.along),
              Math.round(s.side),
            ])
      }
      if (hits.length || s.status !== 'arrived' || s.points !== 3100)
        failures.push({
          runNumber,
          vehicle,
          hits,
          status: s.status,
          points: s.points,
        })
    }
  expect(failures).toEqual([])
})
