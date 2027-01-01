import copy from '../i18n/copy.json'

export type Label = keyof typeof copy.en
export const words =
  (lang: keyof typeof copy) =>
  (key: Label, values?: Record<string, string | number>) =>
    values
      ? copy[lang][key].replace(/\{(\w+)\}/g, (_, k) => String(values[k]))
      : copy[lang][key]

export function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ':' +
    String(Math.floor(seconds % 60)).padStart(2, '0')
  )
}

export function mood(n: number): Label {
  if (n > 12) return 'mood.extra'
  if (n === 12) return 'mood.full'
  if (n >= 8) return 'mood.good'
  if (n >= 4) return 'mood.half'
  return n ? 'mood.few' : 'mood.none'
}

// World yaw is positive to port. CSS rotation is positive clockwise.
export function headingTo(dx: number, dz: number, yaw: number) {
  const a = yaw - Math.atan2(dx, dz)
  return Math.atan2(Math.sin(a), Math.cos(a))
}
