import { Alerts } from './alerts'
import type { Frame } from './frame'
import { persist } from './save'
import { diveLead } from '../config'

// One short lesson per save. Keep the gull separate so quitting the
// first ride early doesn't cost the player their first attack warning.
export class Hints {
  private alerts = new Alerts()
  private balanceUntil = 0
  private slowUntil = 0
  private gullDone = false
  private remember(f: Frame, key: string) {
    f.save.hintsSeen.push(key)
    persist(f.save)
  }
  rate(f: Frame) {
    return f.time < this.slowUntil ? 0.4 : 1
  }
  update(f: Frame) {
    if (f.phase !== 'ride' || f.scene) return
    const { s, save } = f
    if (
      !this.gullDone &&
      !this.slowUntil &&
      save.hintsSeen.includes('slow-gull')
    )
      this.gullDone = true
    const warning = this.alerts.update(f, !this.gullDone)
    if (warning) {
      this.slowUntil = 0
      f.hint = warning
      return
    }
    const suffix = f.touch ? 'Touch' : ''
    if (s.lesson) {
      if (!save.hintsSeen.includes('lesson-v2')) this.remember(f, 'lesson-v2')
      f.hint =
        s.lesson === 'flags'
          ? 'open.gates'
          : (s.lesson === 'rise' ? 'hint.rise' : 'hint.steer') + suffix
      return
    }
    if (s.options.lesson && s.gatesHit && !this.balanceUntil)
      this.balanceUntil = f.time + 3
    if (!this.gullDone) {
      if (
        s.gullsOnTray ||
        s.dives.some((d) => !d.done && d.at - s.time <= diveLead)
      ) {
        if (!this.slowUntil) {
          this.remember(f, 'slow-gull')
          this.slowUntil = f.time + 3
          this.balanceUntil = -1
        }
        if (this.rate(f) < 1) {
          f.hint = 'hint.gull' + suffix
          return
        }
        this.gullDone = true
      } else if (this.slowUntil) {
        this.gullDone = true
        this.slowUntil = 0
      }
    }
    f.hint = f.time < this.balanceUntil ? 'hint.balance' + suffix : ''
  }
}
