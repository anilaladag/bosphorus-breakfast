import { test, expect } from 'vitest'
import { RideChat, tableLine } from '../src/core/chatter'
import { sceneFrame } from '../src/core/scenes'
import { readSave } from '../src/core/save'
import map from '../public/data/bosphorus.json'
import { words } from '../src/ui/format'

function ride() {
  const f = sceneFrame('start', map, readSave(null), false)
  f.scene = ''
  f.s.along = 146
  f.s.time = 9
  return f
}
test('keep the lesson quiet and send at most one reminder on later runs', () => {
  const chat = new RideChat(),
    f = ride()
  f.s.options.lesson = true
  expect(chat.update(f)).toBe('')
  f.s.options.lesson = false
  f.hint = 'hint.simit'
  expect(chat.update(f)).toBe('')
  f.hint = ''
  expect(chat.update(f)).toBe('chat.where')
  f.s.time += 0.8
  expect(chat.update(f)).toBe('chat.where')
  f.s.time += 2.1
  expect(chat.update(f)).toBe('')
  f.s.time += 3
  expect(chat.update(f)).toBe('')
  f.s.along = 464
  f.s.time += 15
  expect(chat.update(f)).toBe('')
  f.restart++
  expect(chat.update(f)).toBe('chat.hurry')
  f.s.dives.push({ at: f.s.time + 0.94, flock: 0, done: false })
  expect(chat.update(f)).toBe('')
  f.s.dives.length = 0
  expect(chat.update(f)).toBe('')
  f.s.along = 872
  f.s.time += 23
  expect(chat.update(f)).toBe('')
  f.restart++
  expect(chat.update(f)).toBe('chat.pot')
  f.restart++
  f.s.time = 8
  f.s.along = 144
  expect(chat.update(f)).toBe('chat.where')
})
test('messages yield to hazards, pause, hidden HUD and still cameras', () => {
  for (const state of [
    { caught: 2 },
    { stall: 0.2 },
    { immune: 1 },
    { gullsOnTray: 1 },
    { subTime: 3 },
  ]) {
    const f = ride()
    Object.assign(f.s, state)
    expect(new RideChat().update(f)).toBe('')
  }
  const f = ride()
  f.s.ferries[0].lane = 168
  f.s.ferries[0].side = 84
  expect(new RideChat().update(f)).toBe('')
  for (const state of [{ phase: 'pause' }, { hud: false }, { scene: 'hero' }]) {
    expect(new RideChat().update(Object.assign(ride(), state))).toBe('')
  }
})
test('two guests react to the delivery and stop talking, including a stowaway', () => {
  for (const [n, topic] of [
    [0, 'none'],
    [2, 'few'],
    [5, 'half'],
    [9, 'good'],
    [12, 'full'],
  ] as const) {
    const f = sceneFrame('table' + n, map, readSave(null), false)
    f.s.gullsOnTray = 0
    f.elapsed = 0.5
    const a = tableLine(f)!
    expect(a.label).toBe('chat.' + topic + '1')
    f.elapsed = 4
    const b = tableLine(f)!
    expect(b.label).toBe('chat.' + topic + '2')
    expect(a.seat).not.toBe(b.seat)
    for (const lang of ['tr', 'en'] as const)
      for (const { label } of [a, b])
        expect(words(lang)(label).length).toBeLessThan(40)
    f.elapsed = 7
    expect(tableLine(f)).toBeUndefined()
  }
  const f = sceneFrame('table12', map, readSave(null), false)
  expect(tableLine(f)?.label).toBe('chat.gull2')
  f.hud = false
  expect(tableLine(f)).toBeUndefined()
})
test('a second delivery has fresh messages in both languages', () => {
  const chat = new RideChat(),
    f = ride()
  f.s.options.runNumber = 2
  const labels = [chat.update(f)]
  f.s.time += 10
  chat.update(f)
  f.s.along = 490
  expect(chat.update(f)).toBe('')
  f.restart++
  labels.push(chat.update(f))
  f.s.time += 20
  chat.update(f)
  f.s.along = 860
  expect(chat.update(f)).toBe('')
  f.restart++
  labels.push(chat.update(f))
  expect(labels).toEqual(['chat.tea', 'chat.cheese', 'chat.ferry'])
  for (const label of labels)
    if (label) {
      expect(words('tr')(label)).not.toBe(words('en')(label))
    }
})
