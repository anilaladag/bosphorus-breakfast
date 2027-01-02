import { test, expect } from 'vitest'
import { dt } from '../src/config'
import { createSim, stepSim } from '../src/sim/sim'
import { readSave } from '../src/core/save'
import { sceneFrame } from '../src/core/scenes'
import { Hints } from '../src/core/hints'
import map from '../public/data/bosphorus.json'
const base = { hazards: true, runNumber: 1, seed: 3, vehicle: 'foil' as const }
const idle = { lift: false, steer: 0, liftPressed: false, shooPressed: false }
test('height protection is opt-in and covers only the first two runs', () => {
  for (const runNumber of [1, 2, 3])
    for (const easyStart of [true, false]) {
      const s = createSim({ ...base, runNumber, easyStart }, map)
      for (let n = 0; n < 1200; n++) stepSim(s, { ...idle, lift: true }, dt)
      if (easyStart && runNumber < 3) {
        expect(s.crashes).toBe(0)
        expect(s.height).toBeGreaterThan(0.6)
        expect(s.height).toBeLessThan(0.9)
      } else expect(s.crashes).toBeGreaterThan(0)
    }
})
test('an unhurried lesson waits for each input and a real flag crossing before dangers', () => {
  const s = createSim({ ...base, easyStart: true, lesson: true }, map)
  for (let n = 0; n < 2200; n++) stepSim(s, idle, dt)
  expect(s.lesson).toBe('rise')
  for (let n = 0; n < 1600; n++) stepSim(s, { ...idle, lift: true }, dt)
  expect(s.lesson).toBe('turn')
  expect(s.along).toBeLessThan(80)
  expect(s.nextGate).toBe(0)
  expect(s.dives).toHaveLength(0)
  expect(s.simit).toBe(12)
  stepSim(s, { ...idle, steer: -0.5 }, dt)
  expect(s.lesson).toBe('flags')
  s.along = 111.95
  s.side = 13
  stepSim(s, idle, dt)
  expect(s.gatesHit).toBe(1)
  expect(s.lesson).toBeUndefined()
  s.along = 180
  expect(stepSim(s, idle, dt)).toContainEqual({ type: 'gullWarn' })
})
test('a first ride teaches once, with only one slowdown at the first gull', () => {
  const save = readSave(
    JSON.stringify({
      arrivals: 7,
      money: 2325,
      owned: ['brass', 'simsek'],
      tray: 'brass',
      vehicle: 'simsek',
      hintsSeen: ['rise', 'gull'],
    }),
  )
  const f = sceneFrame('start', map, save, true)
  f.scene = ''
  f.s = createSim({ ...base, lesson: true }, map)
  const h = new Hints()
  h.update(f)
  expect(f.hint).toBe('hint.riseTouch')
  expect(save.hintsSeen).toContain('lesson-v2')
  f.s.lesson = 'turn'
  h.update(f)
  expect(f.hint).toBe('hint.steerTouch')
  f.s.lesson = 'flags'
  h.update(f)
  expect(f.hint).toBe('open.gates')
  f.s.lesson = undefined
  f.s.gatesHit = 1
  h.update(f)
  expect(f.hint).toBe('hint.balanceTouch')
  const loaded = readSave(JSON.stringify(save))
  expect(loaded.hintsSeen).toContain('lesson-v2')
  expect(loaded).toMatchObject({
    money: 2325,
    arrivals: 7,
    vehicle: 'simsek',
    tray: 'brass',
  })
  for (const [key, setup] of Object.entries({
    gull: () => {
      f.s.dives = [{ done: false, at: f.s.time + 1, flock: 0 }]
    },
    current: () => {
      f.s.along = 345
    },
    wake: () => {
      f.s.along = 600
      f.s.ferries[0].side = 90
    },
    sub: () => {
      f.s.along = 700
      f.s.subTime = 0.3
    },
    line: () => {
      f.s.caught = 4
    },
  })) {
    f.time += 5
    setup()
    h.update(f)
    expect(f.hint).toBe(key === 'gull' ? 'hint.gullTouch' : '')
    expect(h.rate(f)).toBe(key === 'gull' ? 0.4 : 1)
    f.time += 3.01
    h.update(f)
    expect(h.rate(f)).toBe(1)
    f.s.dives = []
    f.s.caught = 0
    f.s.subTime = -1
  }
  for (const next of [h, new Hints()]) {
    f.s.options.lesson = next === h
    f.s.dives = [{ done: false, at: f.s.time + 1, flock: 0 }]
    next.update(f)
    expect(f.hint).toBe('')
    expect(next.rate(f)).toBe(1)
  }
})
