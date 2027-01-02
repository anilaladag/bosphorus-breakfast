import type { Quality } from './frame'

// Limit the backing buffer, leaving CSS, input coordinates and the HUD at
// native resolution. Balanced must save work even on a large Retina screen.
const pixels = { high: 2400000, balanced: 1550000, smooth: 960000 }
const density = { high: 2, balanced: 1.5, smooth: 1 }
export function renderScale(
  width: number,
  height: number,
  dpr: number,
  quality: Quality,
  autoTouch = false,
) {
  return Math.min(
    dpr,
    autoTouch && quality === 'balanced' ? 1.25 : density[quality],
    Math.sqrt(pixels[quality] / Math.max(1, width * height)),
  )
}

// Count late frames in consecutive windows. This gives the 90th-percentile
// threshold without sorting samples or walking the scene for memory stats.
export class FrameBudget {
  private firstFrames = 0
  private firstLate = 0
  private frames = 0
  private late = 0
  private elapsed = 0
  reset() {
    this.frames = this.late = this.elapsed = 0
    this.firstFrames = this.firstLate = 0
  }
  observe(ms: number) {
    if (ms >= 1000) {
      this.reset()
      return false
    }
    if (!(ms > 0)) return false
    this.frames++
    this.elapsed += ms
    if (ms > 19) this.late++
    // A single upload or resize burst should not reduce quality for the
    // rest of the run. Require pressure in both halves of the window.
    if (!this.firstFrames && this.elapsed >= 1000) {
      this.firstFrames = this.frames
      this.firstLate = this.late
    }
    if (this.elapsed < 2000 || this.frames < 10) return false
    const overloaded =
      this.firstLate * 10 > this.firstFrames &&
      (this.late - this.firstLate) * 10 > this.frames - this.firstFrames
    this.reset()
    return overloaded
  }
}
