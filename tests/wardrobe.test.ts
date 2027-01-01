import { expect, test } from 'vitest'
import { buy, readSave, catalogue, dockGoal } from '../src/core/save'
import { payout } from '../src/sim/economy'
import map from '../public/data/bosphorus.json'
import { createSim } from '../src/sim/sim'
import { finishRun, capacity } from '../src/core/save'
import { tableLine } from '../src/core/chatter'
import { sceneFrame } from '../src/core/scenes'

test('existing saves keep the ride and get a free jacket', () => {
  const save = readSave(
    JSON.stringify({
      vehicle: 'jetski',
      board: 'tulip',
      hat: 'straw',
      outfit: 'wind',
      owned: ['jetski', 'straw', 'tulip'],
      money: 33,
    }),
  )
  expect(save).toMatchObject({
    vehicle: 'jetski',
    board: 'tulip',
    hat: 'straw',
    outfit: 'moda',
    money: 33,
  })
  expect(save.owned).toContain('moda')
})

test('first deposit covers the sailor shirt and re-equipping is free', () => {
  const s = readSave(null)
  s.arrivals = 1
  s.money = payout(true, 1, 135)
  expect(dockGoal(s)).toBe('sailor')
  buy(s, 'wind')
  expect(s.outfit).toBe('moda')
  buy(s, 'sailor')
  expect(s.money).toBe(0)
  expect(s.outfit).toBe('sailor')
  buy(s, 'moda')
  buy(s, 'sailor')
  expect(s.money).toBe(0)
  expect(readSave(JSON.stringify(s)).outfit).toBe('sailor')
  expect(dockGoal(s)).toBe('jetski')
})

test('delivery tips follow progress and stop advertising owned items', () => {
  const s = readSave(null)
  expect(dockGoal(s)).toBeUndefined()
  s.arrivals = 3
  s.money = catalogue.jetski[1]
  expect(dockGoal(s)).toBe('jetski')
  buy(s, 'jetski')
  expect(dockGoal(s)).toBe('sailor')
  s.money = 500
  buy(s, 'sailor')
  expect(dockGoal(s)).toBe('wind')
  buy(s, 'wind')
  expect(dockGoal(s)).toBeUndefined()
  expect(s.money).toBe(200)
  expect(s.vehicle).toBe('jetski')
})

test('a tray upgrade loads extra simit, pays for each one and survives reload', () => {
  const save = readSave(null)
  save.arrivals = 2
  save.money = 300
  expect(dockGoal(save)).toBe('copper')
  buy(save, 'copper')
  expect(capacity(save)).toBe(15)
  buy(save, 'brass')
  expect(capacity(save)).toBe(15)
  const s = createSim(
    {
      vehicle: 'foil',
      seed: 1,
      runNumber: 3,
      hazards: true,
      capacity: capacity(save),
    },
    map,
  )
  expect(s.simit).toBe(15)
  s.status = 'arrived'
  s.time = 90
  expect(finishRun(save, s).pay).toBe(payout(false, 12, 90) + 60)
  expect(readSave(JSON.stringify(save)).bestSimit).toBe(15)
  save.money = 600
  buy(save, 'brass')
  const f = sceneFrame('dock', map, readSave(JSON.stringify(save)), true)
  expect(f.s.simit).toBe(18)
  f.phase = 'result'
  expect(tableLine(f)?.label).toBe('chat.extra1')
  buy(save, 'wood')
  expect(capacity(save)).toBe(12)
  expect(f.s.simit).toBe(18)
})

test('no unowned equipment or cosmetic can be equipped through an old save', () => {
  const s = readSave('{"tray":"brass","trail":"rose","money":150}')
  expect(capacity(s)).toBe(12)
  expect(s.trail).toBe('foam')
  buy(s, 'rose')
  buy(s, 'rose')
  expect(s.money).toBe(0)
  expect(readSave(JSON.stringify(s)).trail).toBe('rose')
  expect(capacity(s)).toBe(12)
})
