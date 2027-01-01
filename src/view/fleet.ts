import type { Group, Material } from 'three'
import type { Frame } from '../core/frame'
import { Sculpt, group } from './sculpt'

export function displayedVehicle(f: Frame) {
  const p = f.phase === 'dock' ? f.preview : undefined
  return p === 'jetski' || p === 'kalkan' || p === 'simsek' ? p : f.save.vehicle
}

// Two low, wide floats for the current and a narrow, swept racing hull.
export function craft(root: Group, tint: Material, twin: boolean) {
  const boat = group(root),
    hull = new Sculpt(),
    paint = new Sculpt()
  const navy = 0x132849,
    white = 0xfff3d7,
    red = 0xe33b29,
    blue = 0x205ac1
  hull.loft(
    navy,
    [
      [-0.19, 0],
      [-0.11, 0.25, 0.95],
      [0.26, 0.47, 1.2],
      [0.36, 0.43, 1.04],
      [0.36, 0],
    ],
    24,
    0.67,
  )
  hull.box(0x34414b, 0, 0.37, -0.22, 0.65, 0.025, 1.05)
  for (const i of [-1, 1]) {
    if (twin) {
      const x = 0.56 * i
      hull.loft(
        white,
        [
          [-0.18, 0],
          [-0.09, 0.16, 1.22],
          [0.22, 0.218, 1.44],
          [0.42, 0.207, 1.39],
          [0.495, 0.14, 1.23],
          [0.506, 0],
        ],
        24,
        0.71,
        undefined,
        x,
      )
      hull.ball(blue, x, 0.46, 0, 0.179, 0.11, 1.32, undefined, 22)
      paint.ball(white, x, 0.547, 0.03, 0.093, 0.034, 1.09)
      for (const z of [-0.75, 0.78])
        hull.rod(navy, [0, 0.31, z], [x, 0.41, z], 0.052)
      hull.ball(red, x, 0.34, -1.355, 0.1, 0.07, 0.048)
      hull.ball(navy, x, 0.13, -1.36, 0.145, 0.136, 0.09)
    } else {
      hull.ball(red, i * 0.39, 0.3, -0.14, 0.132, 0.135, 1.14)
      hull.box(red, i * 0.38, 0.52, -0.97, 0.05, 0.51, 0.31, [
        -0.53,
        0,
        -i * 0.25,
      ])
      paint.box(white, i * 0.42, 0.704, -1.07, 0.06, 0.07, 0.315, [
        -0.53,
        0,
        -i * 0.25,
      ])
      hull.rod(
        navy,
        [i * 0.287, 0.205, -0.86],
        [i * 0.287, 0.235, -1.25],
        0.114,
        0.092,
        14,
      )
      hull.ball(0xff7030, i * 0.287, 0.235, -1.257, 0.065, 0.065, 0.019)
    }
  }
  if (!twin) {
    hull.box(navy, 0, 0.72, -1.09, 1.12, 0.054, 0.22, [-0.23, 0, 0])
    hull.box(white, 0, 0.726, -1.13, 0.85, 0.048, 0.095, [-0.23, 0, 0])
  }
  hull.loft(
    twin ? blue : red,
    [
      [0.16, 0.38, 0.96, 0, 0.62],
      [0.36, 0.44, 1.015, 0, 0.62],
      [0.618, 0.32, 0.54, 0, 0.7],
      [0.795, 0.25, 0.26, 0, 0.59],
      [0.806, 0, 0, 0, 0.59],
    ],
    24,
    0.72,
  )
  paint.ball(white, 0, 0.556, 1.11, 0.102, 0.05, 0.61, [0.49, 0, 0])
  hull.ball(0x17374e, 0, 0.783, 0.678, 0.267, 0.126, 0.256)
  hull.rod(navy, [0, 0.79, 0.52], [0, 1.04, 0.31], 0.046)
  hull.rod(navy, [-0.36, 1.04, 0.31], [0.36, 1.04, 0.31], 0.034)
  for (const i of [-1, 1])
    hull.ball(white, 0.24 * i, 0.481, 1.258, 0.08, 0.053, 0.15, [0.4, 0, 0])
  hull.mesh(boat, true)
  paint.mesh(boat, false, tint)
  return boat
}
