import { expect, test } from 'vitest'
import map from '../public/data/bosphorus.json'
import { buy, readSave, dockGoal } from '../src/core/save'
import { createSim, stepSim } from '../src/sim/sim'
import { createBot } from '../src/sim/bots'
import { ferrySide } from '../src/sim/dangers'
import { vehicles, dt, ferryLead } from '../src/config'

test('premium boats leave time for the ferry and can clear every late-game slalom', () => {
  const failures = []
  for (const vehicle of ['kalkan', 'simsek'] as const) {
    expect(
      ferrySide((ferryLead(vehicle) - 15) / (vehicles[vehicle].speed + 2) - 3),
    ).toBeGreaterThanOrEqual(30)
    for (let runNumber = 8; runNumber < 12; runNumber++) {
      const s = createSim({ vehicle, runNumber, hazards: true, seed: 17 }, map)
      const bot = createBot('expert', s.options, map)
      const hits = []
      while (s.status === 'riding' && s.time < 135) {
        for (const e of stepSim(s, bot(s), dt))
          if (e.type === 'collision' || e.type === 'missGate')
            hits.push([
              e.type === 'collision' ? e.with : 'gate',
              Math.round(s.along),
            ])
      }
      if (s.status !== 'arrived' || hits.length || s.points !== 3100)
        failures.push({
          vehicle,
          runNumber,
          hits,
          points: s.points,
          status: s.status,
        })
    }
  }
  expect(failures).toEqual([])
})
test('the next receipt suggests saving for each new boat, ownership persists', () => {
  const save = readSave('{"arrivals":5,"owned":["jetski"],"money":1399}')
  expect(dockGoal(save)).toBe('kalkan')
  buy(save, 'kalkan')
  expect(save.money).toBe(1399)
  save.money++
  buy(save, 'kalkan')
  expect(save.vehicle).toBe('kalkan')
  expect(dockGoal(save)).toBe('simsek')
  save.money = 2200
  buy(save, 'simsek')
  buy(save, 'kalkan')
  buy(save, 'simsek')
  expect(save.money).toBe(0)
  expect(readSave(JSON.stringify(save)).vehicle).toBe('simsek')
  expect(readSave('{"vehicle":"simsek"}').vehicle).toBe('foil')
  expect(vehicles.simsek.speed).toBeGreaterThan(vehicles.jetski.speed)
  expect(vehicles.kalkan.current).toBeLessThan(vehicles.jetski.current)
})
