import type { Frame } from './frame'
import { persist } from './save'
import { diveLead } from '../config'
import { wakeAhead } from '../sim/water'

const touchKeys = ['rise', 'steer', 'gull', 'line']
function keyFor(f: Frame, key: string) {
  return 'hint.' + key + (f.touch && touchKeys.includes(key) ? 'Touch' : '')
}
function hazard({ s }: Frame) {
  if (s.caught) return 'line'
  if (
    s.gullsOnTray ||
    s.dives.some((d) => !d.done && d.at - s.time <= diveLead + 1e-8)
  )
    return 'gull'
  if (wakeAhead(s, 42)) return 'wake'
  if (s.subTime >= 0 && s.subTime < 2) return 'sub'
  const r = s.map.route
  for (const b of s.traffic) {
    const gap = b.lane - s.along
    if (
      b.active &&
      gap > 0 &&
      gap < 45 &&
      Math.abs(b.side + (b.speed * gap) / s.speed - s.side) <
        (b.kind === 'boat' ? 8 : 32)
    )
      return b.kind
  }
  for (const [along, side] of r.buoys)
    if (along > s.along && along - s.along < 36 && Math.abs(side - s.side) < 9)
      return 'buoy'
  for (const [along, side] of r.boats)
    if (along > s.along && along - s.along < 36 && Math.abs(side - s.side) < 10)
      return 'boat'
  if (r.bands.some((b) => Math.abs(s.along - b.center) < b.width / 2 + 8))
    return 'current'
  if (s.events.some((e) => e.type === 'collision' && e.with === 'land'))
    return 'shore'
  if (
    s.vy > 0 &&
    s.height > 0.57 &&
    !(s.options.easyStart && s.options.runNumber <= 2)
  )
    return 'release'
}
export class Hints {
  private until = 0
  private slowUntil = 0
  private last = ''
  private remember(f: Frame, key: string) {
    f.save.hintsSeen.push(key)
    persist(f.save)
  }
  rate(f: Frame) {
    return f.time < this.slowUntil ? 0.4 : 1
  }
  update(f: Frame) {
    if (f.phase !== 'ride') return
    const { s, save } = f
    if (s.lesson) {
      f.hint =
        s.lesson === 'flags'
          ? 'open.gates'
          : keyFor(f, s.lesson === 'rise' ? 'rise' : 'steer')
      return
    }
    if (
      s.options.lesson &&
      s.gatesHit &&
      !save.hintsSeen.includes('lesson-v2')
    ) {
      this.remember(f, 'lesson-v2')
      f.hint = 'hint.gullsEat'
      this.until = f.time + 2.3
    }
    if (f.time >= this.until) f.hint = ''
    const danger = hazard(f)
    if (danger !== this.last) {
      if (
        this.last === 'gull' ||
        this.last === 'line' ||
        this.last === 'release'
      ) {
        this.slowUntil = 0
        f.hint = ''
      }
      this.last = danger ?? ''
      if (danger) {
        const id = 'slow-' + danger
        const first = !save.hintsSeen.includes(id)
        if (
          first ||
          danger === 'line' ||
          danger === 'release' ||
          danger === 'wake' ||
          danger === 'gull'
        ) {
          f.hint = keyFor(f, danger)
          this.until = f.time + (first ? 3 : 1.65)
          if (first) {
            this.slowUntil = this.until
            this.remember(f, id)
          }
        }
      }
    }
    if (
      !danger &&
      !f.hint &&
      s.along >= 1380 &&
      !save.hintsSeen.includes('finish-v2')
    ) {
      this.remember(f, 'finish-v2')
      f.hint = 'hint.finish'
      this.until = f.time + 3
    }
  }
}
