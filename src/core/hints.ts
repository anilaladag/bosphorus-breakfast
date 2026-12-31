import type { Frame } from './frame'
import { persist } from './save'
const touchKeys = ['rise', 'steer', 'gull', 'line']
export class Hints {
  until = 0
  release = -1
  missed = false
  show(f: Frame, key: string, force = false) {
    if (!force && f.save.hintsSeen.includes(key)) return
    f.hint = 'hint.' + key + (f.touch && touchKeys.includes(key) ? 'Touch' : '')
    this.until = f.time + 2.5
    if (!f.save.hintsSeen.includes(key)) {
      f.save.hintsSeen.push(key)
      persist(f.save)
    }
  }
  update(f: Frame) {
    const { s, save } = f
    if (f.time >= this.until) f.hint = ''
    if (f.phase !== 'ride') return
    if (s.height > 0.7 && this.release < 0) {
      this.release = s.time
      this.show(f, 'release')
    }
    if (this.release >= 0 && s.time > this.release + 2) this.show(f, 'steer')
    if (s.along >= 90 && !f.hint) this.show(f, 'simit')
    if (s.along >= 325) this.show(f, 'current')
    if (s.along >= 520) this.show(f, 'wake')
    if (s.along >= 1380) this.show(f, 'finish')
    if (s.missed && !this.missed) {
      this.missed = true
      this.show(f, 'finish', true)
    }
    if (
      f.hint.startsWith('hint.gull') &&
      f.events.some((e) => e.type === 'shoo')
    )
      f.hint = ''
    if (s.caught) this.show(f, 'line')
    else if (
      !save.hintsSeen.includes('gull') &&
      f.events.some((e) => e.type === 'gullWarn')
    )
      this.show(f, 'gull')
  }
}
