import type { Frame } from './frame'
import { diveLead } from '../config'
import { wakeAhead } from '../sim/water'

const reminders = [
  [130, 170, 'chat.where', 'chat.tea'],
  [460, 506, 'chat.hurry', 'chat.cheese'],
  [852, 918, 'chat.pot', 'chat.ferry'],
] as const

type Reminder = (typeof reminders)[number][2 | 3]

// Keep banter off the critical path. Advance on simulation time so a pause
// freezes the message and sailing in circles never repeats it.
export class RideChat {
  private run = -1
  private index = 0
  private until = 0
  private line: Reminder | '' = ''
  update(f: Frame): Reminder | '' {
    const s = f.s
    if (this.run !== f.restart) {
      this.run = f.restart
      this.index = 0
      this.line = ''
    }
    if (f.phase !== 'ride' || !f.hud || f.scene || s.options.lesson) return ''
    while (this.index < reminders.length && s.along > reminders[this.index][1])
      this.index++
    if (
      !this.line &&
      (this.index === reminders.length || s.along < reminders[this.index][0])
    )
      return ''
    const busy =
      f.hint ||
      s.caught ||
      s.immune ||
      s.stall ||
      s.gullsOnTray ||
      (s.subTime >= 0 && s.subTime < 7) ||
      (s.vy > 0 && s.height + 0.2 * s.vy >= 1) ||
      s.dives.some((d) => !d.done && d.at - s.time <= diveLead) ||
      wakeAhead(s, 45) ||
      s.traffic.some(
        (b) =>
          b.active &&
          Math.abs(s.along - b.lane) < 18 &&
          Math.abs(s.side - b.side) < (b.kind === 'ferry' ? 40 : 14),
      )
    if (busy) {
      this.line = ''
      return ''
    }
    if (this.line) {
      if (s.time >= this.until) this.line = ''
      return this.line
    }
    this.line = reminders[this.index][s.options.runNumber % 2 ? 2 : 3]
    this.index = reminders.length
    this.until = s.time + 2.65
    return this.line
  }
}

function exchange<T extends string>(topic: T) {
  return [
    { seat: 1, label: `chat.${topic}1` as const },
    { seat: 4, label: `chat.${topic}2` as const },
  ] as const
}
const lines = {
  extra: exchange('extra'),
  full: exchange('full'),
  good: exchange('good'),
  half: exchange('half'),
  few: exchange('few'),
  none: exchange('none'),
  gull: exchange('gull'),
}
export function tableLine({ phase, elapsed, hud, s }: Frame) {
  if (
    !hud ||
    phase !== 'result' ||
    elapsed >= 6.25 ||
    (elapsed >= 2.95 && elapsed < 3.22)
  )
    return
  const n = s.simit
  const topic = !n
    ? 'none'
    : s.gullsOnTray
      ? 'gull'
      : n > 12
        ? 'extra'
        : n === 12
          ? 'full'
          : n >= 8
            ? 'good'
            : n >= 4
              ? 'half'
              : 'few'
  return lines[topic][elapsed < 3 ? 0 : 1]
}
export interface SpeechPosition {
  x: number
  y: number
  label: NonNullable<ReturnType<typeof tableLine>>['label']
}
