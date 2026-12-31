import { test, expect } from 'vitest'
import map from '../public/data/bosphorus.json'
import { readSave } from '../src/core/save'
import { sceneFrame, scenes } from '../src/core/scenes'
test('scene catalogue and tables', () => {
  for (const name of scenes) {
    const f = sceneFrame(name, map, readSave(null), false)
    expect(f.scene).toBe(name)
    if (name.startsWith('table')) {
      expect(f.s.simit).toBe(Number(name.slice(5)))
      expect(f.phase).toBe('result')
    }
    expect(Number.isFinite(f.s.x + f.s.z + f.s.heading)).toBe(true)
  }
  expect(sceneFrame('unknown', map, readSave(null), false).phase).toBe('title')
})
