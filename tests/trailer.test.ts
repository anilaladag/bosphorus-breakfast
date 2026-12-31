import { expect, test } from 'vitest'
import map from '../public/data/bosphorus.json'
import { readSave } from '../src/core/save'
import { trailerFrame } from '../src/core/trailer'

test('export has seven cuts, a complete gull visit and a full table', () => {
  const cuts = new Set<number>()
  const events: string[] = []
  for (let i = 0; i < 720; i++) {
    const f = trailerFrame(i, map, readSave(null))
    cuts.add(f.restart)
    for (const e of f.events) events.push(e.type)
    expect(f.hud).toBe(false)
    expect(f.time).toBeCloseTo(i / 30)
    expect(Number.isFinite(f.s.x + f.s.z + f.s.height)).toBe(true)
    if (i === 270) expect(f.s.gullsOnTray).toBe(1)
    if (i >= 324 && i < 360) expect(f.s.simit).toBe(10)
    if (i === 347) expect(f.s.gullsOnTray).toBe(0)
    if (i >= 630) {
      expect(f.phase).toBe('result')
      expect(f.s.simit).toBe(12)
    }
  }
  expect(cuts.size).toBe(7)
  expect(events).toEqual(['gullLand', 'gullEat', 'shoo'])
})
