import { expect, test } from 'vitest'
import copy from '../src/i18n/copy.json'
import documented from '../docs/copy.json'
import { instructions } from '../src/ui/guide'
import { words } from '../src/ui/format'
import { teach } from '../src/ui/lesson'
import { pilot } from './ride-fixture'

test('both languages use the documented controls and clear wording', () => {
  expect(copy).toEqual(documented)
  expect(Object.keys(copy.tr).sort()).toEqual(Object.keys(copy.en).sort())
  for (const text of Object.values(copy.en))
    expect(text).not.toMatch(/\b(rise|duck|release)\b/i)
  for (const lang of ['en', 'tr'] as const)
    for (const touch of [false, true]) {
      const t = words(lang)
      const html = instructions(lang, touch)
      for (const action of ['rise', 'steer', 'gull'] as const)
        expect(html).toContain(t(`hint.${action}${touch ? 'Touch' : ''}`))
    }
})

test('a fishing warning counts down the remaining button presses in both languages', () => {
  for (const touch of [true, false]) {
    const counts = new Set<number>()
    pilot('lines', touch, (f) => {
      if (!f.s.caught) return
      const n = 4 - f.s.presses
      if (counts.has(n)) return
      counts.add(n)
      for (const lang of ['en', 'tr'] as const) {
        f.save.lang = lang
        expect(teach(f)).toContain(
          words(lang)(touch ? 'hint.lineTouch' : 'hint.line', { n }),
        )
        expect(teach(f)).toContain(String(n))
      }
    })
    expect([...counts]).toEqual([4, 3, 2, 1])
  }
})
