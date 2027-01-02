import type { Frame } from './frame'
import { persist } from './save'
import { diveLead } from '../config'
import { currentSpeed } from '../world/route'
import { wakeAhead } from '../sim/water'

type Danger = 'buoy' | 'boat' | 'ferry' | 'wake' | 'sub' | 'current'

// Identify encounters by the object rather than by frames in its warning zone.
export class Alerts {
  private shown = new Map<string, number>()
  private best = Infinity
  private lastWarning = ''
  private readableUntil = 0
  private danger?: Danger
  private id = ''
  private consider(f: Frame, danger: Danger, id: string, urgency: number) {
    if (urgency >= this.best) return
    const until = this.shown.get(id)
    if (
      until !== undefined
        ? f.s.time >= until
        : f.save.hintsSeen.includes('warn-' + danger + '-2')
    )
      return
    this.best = urgency
    this.id = id
    this.danger = danger
  }

  update(f: Frame, firstDive: boolean) {
    const { s, save, touch } = f
    if (s.caught) return touch ? 'hint.lineTouch' : 'hint.line'
    if (s.nearShore) return 'hint.shore'
    if (s.lesson) return s.wrongWay ? 'hint.wrongWay' : ''
    this.best = Infinity
    this.danger = undefined
    const r = s.map.route
    const flow = currentSpeed(s.map, s.along, s.level.core)
    const forward =
      s.speed * Math.cos(s.heading) +
      flow * (r.currentDir[0] * r.along[0] + r.currentDir[1] * r.along[1])
    const sideways =
      s.speed * Math.sin(s.heading) +
      flow * (r.currentDir[0] * r.left[0] + r.currentDir[1] * r.left[1])
    // Project both the rider and vessel to the same crossing time.
    const crossing = (
      kind: 'boat' | 'ferry' | 'buoy',
      a: number,
      b: number,
      v: number,
      radius: number,
    ) => {
      const gap = a - s.along
      if (gap <= 0 || gap > 72 || forward < 1) return
      const eta = gap / forward
      if (eta > 3.1 || Math.abs(b - s.side + (v - sideways) * eta) > radius + 6)
        return
      this.consider(f, kind, kind + a, eta)
    }
    for (const vessel of s.traffic)
      if (vessel.active)
        crossing(
          vessel.kind,
          vessel.lane,
          vessel.side,
          vessel.speed,
          vessel.kind === 'boat' ? 4 : 32,
        )
    for (const ferry of s.ferries)
      if (ferry.active) crossing('ferry', ferry.lane, ferry.side, 9, 32)
    for (const [a, b] of r.boats) crossing('boat', a, b, 0, 4)
    for (const [a, b] of r.buoys) crossing('buoy', a, b, 0, 2.2)
    if (s.subTime >= 0 && s.subTime < 3) this.consider(f, 'sub', 'sub', 1.7)
    if (wakeAhead(s, Math.min(56, Math.max(30, s.speed * 2.7)))) {
      const ferry = s.ferries.find(
        (b) => b.active && Math.abs(b.lane - s.along) < 126,
      )
      if (ferry) this.consider(f, 'wake', 'wake' + ferry.lane, 1.4)
    }
    for (const band of r.bands) {
      const gap = band.center - band.width / 2 - s.along
      if (gap <= s.speed * 1.85 && gap >= -25 && forward > 0)
        this.consider(f, 'current', 'current' + band.center, 4)
    }
    if (s.wrongWay && this.best > 3.1) return 'hint.wrongWay'
    if (
      firstDive &&
      s.dives.some(
        (d) =>
          !d.done && d.at - s.time <= diveLead && d.at - s.time < this.best,
      )
    )
      return ''
    const key = this.danger as Danger | undefined
    if (key) {
      if (!this.shown.has(this.id)) {
        const marker = 'warn-' + key + '-'
        save.hintsSeen.push(
          marker + (save.hintsSeen.includes(marker + '1') ? '2' : '1'),
        )
        this.shown.set(this.id, s.time + 3.2)
        this.readableUntil = f.time + 1.6
        this.lastWarning = 'hint.' + key
        persist(save)
      }
      return 'hint.' + key
    }
    // A small steering correction can put a projected collision just
    // outside the cone. Give the player time to finish reading it.
    if (f.time < this.readableUntil) return this.lastWarning
    return s.along >= 1400 ? 'hint.finish' : ''
  }
}
