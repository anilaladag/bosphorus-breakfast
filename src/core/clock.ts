import { dt } from '../config'
export class FixedClock {
  rest = 0
  tick(seconds: number, step: () => void) {
    this.rest += Math.min(0.05, Math.max(0, seconds))
    while (this.rest >= dt - 1e-10) {
      this.rest -= dt
      step()
    }
    return this.rest / dt
  }
}
