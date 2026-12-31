import { clamp } from '../config'
import type { SimState } from './types'

// The stern moves along the side axis. Each metre of travel opens the V by 44 cm.
export const stern = 26,
  slope = 0.22,
  wakeLength = 310
export function wakeRadius(side: number, board: number) {
  const behind = side - stern - board
  return behind >= 0 && behind <= wakeLength && board >= -135 - stern
    ? slope * behind
    : -1
}
export function wakeAhead(s: SimState, distance: number) {
  for (const f of s.ferries) {
    if (!f.active) continue
    const radius = wakeRadius(f.side, s.side)
    if (radius < 0) continue
    for (let sign = -1; sign <= 1; sign += 2) {
      const gap = f.lane + sign * radius - s.along
      if (gap >= 0 && gap <= distance && !s.crossed.has(f.lane + sign * 15))
        return true
    }
  }
  return false
}
export const subEnd = 7.42,
  subLane = 770,
  subStart = 694
export const subSide = (t: number) => 4 - 4.55 * t
const smooth = (v: number) => v * v * (3 - 2 * v)
export const subRise = (t: number) =>
  smooth(clamp((t - 0.65) / 0.95, 0, 1)) * smooth(clamp((7 - t) / 1.35, 0, 1))
