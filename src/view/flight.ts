import { clamp, diveLead } from '../config'
export type Pose = {
  x: number
  y: number
  z: number
  bank: number
  pitch: number
  yaw: number
  spread: number
  effort: number
}
function ease(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}
// The origin is the landing spot. The bird matches the board's velocity,
// banks in from the flank, lowers its feet and flares just above the tray.
export function flightPath(p: Pose, remaining: number, side: number) {
  const u = clamp(remaining / diveLead, 0, 1)
  const brake = 1 - ease(remaining / 0.39)
  const reach = ease(u)
  const bank = Math.sin(Math.PI * u)
  p.x = side * (3.65 * reach + 1.23 * bank * bank)
  p.z = 5.3 * reach + 1.4 * bank * bank
  p.y =
    0.94 * reach +
    0.79 * Math.sin(Math.PI * u * 0.964) ** 2 +
    0.32 * ease(remaining / 0.36)
  p.bank = side * (0.42 * bank - 0.095 * Math.sin(u * 12)) * (1 - brake)
  p.pitch = 0.39 * bank - 0.39 * brake
  p.yaw = -side * (2.54 - 0.53 * bank)
  p.spread = 1 - 0.31 * bank ** 3
  p.effort = 0.07 + 0.9 * brake + 0.64 * ease((u - 0.7) / 0.25)
}
