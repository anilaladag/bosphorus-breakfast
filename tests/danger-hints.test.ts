import { expect, test } from 'vitest'
import { pilot, routes } from './ride-fixture'
import { readSave } from '../src/core/save'
import { wakeAhead } from '../src/sim/water'
for (const touch of [false, true])
  test(
    'live warning timing and fishing countdown on ' +
      (touch ? 'touch' : 'keyboard'),
    () => {
      const first = new Map<string, number>()
      const taps = new Set<number>()
      const line = touch ? 'hint.lineTouch' : 'hint.line'
      for (const route of routes) {
        pilot(route, touch, ({ s, hint }) => {
          if (s.caught) {
            expect(hint).toBe(line)
            taps.add(4 - s.presses)
          } else if (hint === line)
            throw new Error('Line remained after escape')
          if (!hint || first.has(hint)) return
          first.set(hint, Math.round(s.along))
          if (hint === 'hint.wake') expect(wakeAhead(s, 60)).toBe(true)
          if (hint === 'hint.current') expect(s.along).toBeLessThan(345)
          if (hint === 'hint.sub') expect(s.subTime).toBeLessThan(1)
          if (hint === 'hint.finish') expect(s.along).toBeGreaterThan(1390)
          if (hint === 'hint.buoy')
            expect(
              s.map.route.buoys.some(
                ([a]) => a - s.along > 14 && a - s.along < 70,
              ),
            ).toBe(true)
          if (hint === 'hint.boat' || hint === 'hint.ferry') {
            const lanes = [
              ...s.traffic
                .filter((b) => 'hint.' + b.kind === hint)
                .map((b) => b.lane),
              ...(hint === 'hint.ferry'
                ? s.ferries.map((b) => b.lane)
                : s.map.route.boats.map((p) => p[0])),
            ]
            expect(
              lanes.some((a) => a - s.along > 14 && a - s.along < 80),
            ).toBe(true)
          }
        })
      }
      expect([...first.keys()], JSON.stringify([...first])).toEqual(
        expect.arrayContaining([
          line,
          'hint.sub',
          'hint.boat',
          'hint.ferry',
          'hint.wake',
          'hint.current',
          'hint.shore',
          'hint.wrongWay',
          'hint.finish',
          'hint.buoy',
          touch ? 'hint.gullTouch' : 'hint.gull',
        ]),
      )
      expect([...taps]).toEqual([4, 3, 2, 1])
    },
  )
test('two encounters persist across saves while finish always returns', () => {
  let save = readSave(
    JSON.stringify({
      arrivals: 4,
      money: 512,
      owned: ['copper'],
      tray: 'copper',
      hintsSeen: ['lesson-v2', 'slow-gull'],
    }),
  )
  for (let n = 0; n < 3; n++) {
    const shown = new Set<string>()
    pilot(
      'expert',
      false,
      (f) => {
        shown.add(f.hint)
      },
      save,
    )
    expect(shown.has('hint.sub')).toBe(n < 2)
    expect(shown.has('hint.finish')).toBe(true)
    save = readSave(JSON.stringify(save))
    expect(save).toMatchObject({ arrivals: 4, money: 512, tray: 'copper' })
  }
})

test('each hazard teaches twice across saved rides, line and navigation keep working', () => {
  for (const [route, key] of [
    ['buoy', 'buoy'],
    ['crossing', 'ferry'],
    ['crossing', 'boat'],
    ['expert', 'wake'],
    ['expert', 'current'],
    ['expert', 'sub'],
    ['lines', 'line'],
    ['outbound', 'shore'],
    ['outbound', 'wrongWay'],
    ['expert', 'finish'],
  ] as const) {
    let save = readSave(null)
    const seen = []
    for (let n = 0; n < 3; n++) {
      let firstSave = ''
      pilot(
        route,
        false,
        (f) => {
          if (f.hint === 'hint.' + key) firstSave ||= JSON.stringify(f.save)
        },
        save,
      )
      seen.push(!!firstSave)
      save = readSave(firstSave || JSON.stringify(save))
    }
    const repeated = ['line', 'finish', 'shore', 'wrongWay'].includes(key)
    expect(seen, key).toEqual([true, true, repeated])
  }
})
