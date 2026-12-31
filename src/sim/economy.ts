import { clamp } from '../config'
export function difficulty(run: number) {
  return {
    flocks:
      run < 3 ? [180, 980] : run < 6 ? [180, 700, 980] : [180, 400, 700, 980],
    crests: run < 3 ? [620] : run < 6 ? [620, 1180] : [620, 900, 1180],
    wind: run < 3 ? 0 : run < 5 ? 0.5 : 2,
    core: 4 + (2 * (Math.min(8, run) - 1)) / 7,
  }
}
export function payout(first: boolean, simit: number, time: number) {
  return !simit
    ? 0
    : first
      ? 100
      : Math.round(simit * 20 + 60 * clamp((140 - time) / 55, 0, 1))
}
