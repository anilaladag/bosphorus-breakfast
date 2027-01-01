export const dt = 1 / 120
export const vehicles = {
  kalkan: {
    speed: 21,
    up: 3.4,
    down: 3,
    damping: 2.7,
    current: 0.4,
    wind: 0.25,
  },
  simsek: {
    speed: 22.5,
    up: 3.4,
    down: 3,
    damping: 2.4,
    current: 0.8,
    wind: 0.6,
  },
  foil: { speed: 18, up: 2.6, down: 2, damping: 1.6, current: 1, wind: 1 },
  jetski: {
    speed: 21,
    up: 3.4,
    down: 3,
    damping: 2.4,
    current: 0.8,
    wind: 0.6,
  },
}
export const ferryLead = (vehicle: keyof typeof vehicles) =>
  vehicle === 'simsek' ? 565 : 530
export const clamp = (x: number, a: number, b: number) =>
  Math.min(b, Math.max(a, x))
export const angle = (x: number) => Math.atan2(Math.sin(x), Math.cos(x))
export const approach = (x: number, to: number, d: number) =>
  x + clamp(to - x, -d, d)
export const shooDelay = 2.6
export const diveLead = 1.6,
  diveSpacing = 1.9
