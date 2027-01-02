import { expect, test } from 'vitest'
import map from '../public/data/bosphorus.json'
import { createSim } from '../src/sim/sim'
import { heightCue } from '../src/ui/guidance'
const ride = () =>
  createSim({ hazards: true, vehicle: 'foil', seed: 1, runNumber: 1 }, map)
test('dive advice changes on the same threshold as a gull landing', () => {
  const s = ride()
  s.dives.push({ at: 1.3, flock: 0, done: false })
  s.height = 0.3
  expect(heightCue(s)).toBe('down')
  s.height = 0.29
  expect(heightCue(s)).toBe('low')
  s.dives[0].done = true
  expect(heightCue(s)).toBe('cruise')
})
test('advice covers both crests and keeps the top of the gauge safe', () => {
  const s = ride()
  s.ferries[0].side = 26 + 15 / 0.22
  s.along = 590
  s.height = 0.59
  expect(heightCue(s)).toBe('up')
  s.along = 621
  s.height = 0.6
  expect(heightCue(s)).toBe('high')
  s.height = 0.91
  s.vy = 0.9
  expect(heightCue(s)).toBe('high')
  s.height = 0.44
  s.vy = 0
  s.along = 651
  expect(heightCue(s)).toBe('cruise')
  s.along = 601
  s.side = 150
  expect(heightCue(s)).toBe('cruise')
})
