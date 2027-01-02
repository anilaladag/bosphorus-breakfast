import { angle, clamp } from '../config'
import { onLand, toRoute } from '../world/route'
import { courseFor } from './course'
import type { SimState } from './types'

// Look along the rider's course, including drift, not just their bow.
// The home pier is safe to approach inside its arrival circle.
function coastAhead(s: SimState, a: number, b: number, seconds: number) {
  const route = s.map.route
  const along = s.along + a * seconds,
    side = s.side + b * seconds
  const x = route.start[0] + route.along[0] * along + route.left[0] * side
  const z = route.start[1] + route.along[1] * along + route.left[1] * side
  return (
    Math.hypot(x - route.finish[0], z - route.finish[1]) > route.finishRadius &&
    onLand(s.map, x, z)
  )
}

export function navigation(
  s: SimState,
  steer: number,
  dt: number,
  driftAlong: number,
  driftSide: number,
) {
  const manual = -steer * 0.9
  if (!s.options.hazards || s.lesson === 'rise' || s.lesson === 'turn')
    return manual
  const gates = courseFor(s.options.runNumber).gates
  let index = s.nextGate
  while (gates[index] && gates[index].along <= s.along) index++
  const gate = gates[index]
  const route = s.map.route
  const target = gate ?? toRoute(s.map, route.finish[0], route.finish[1])
  const dx = target.along - s.along,
    dz = target.side - s.side
  const a = s.speed * Math.cos(s.heading) + driftAlong,
    b = s.speed * Math.sin(s.heading) + driftSide
  s.awayTime = dx * a + dz * b < 0 ? s.awayTime + dt : 0
  // Follow the shape of this course, including the bend to the pier.
  // Between flags the player has room to avoid traffic and miss a gate.
  const previous = gates[index - 1]
  const from = previous?.along ?? 0
  const lateral = previous?.side ?? 0
  const start = gate ? from : route.leg1
  const progress = clamp((s.along - start) / (target.along - start), 0, 1)
  const deviation = Math.abs(
    s.side - (lateral + (target.side - lateral) * progress),
  )
  const width = 30 + clamp(dx * 0.2, 0, 16)
  const wide = deviation > width - 6 || s.along < -12 || s.along > 1575
  s.wrongWay = wide || s.awayTime >= 3 - 1e-8
  const byCoast = s.along < 330 || s.along > 1210
  const imminent =
    byCoast && (coastAhead(s, a, b, 1.25) || coastAhead(s, a, b, 0.4))
  s.nearShore = imminent || (byCoast && coastAhead(s, a, b, 2.4))
  // The outer lane is still well inside the rendered water. Leave room
  // for a full-speed turn, and keep the guard latched during the arc.
  const edge =
    deviation > width ||
    Math.abs(s.side) > 135 ||
    s.along < -22 ||
    s.along > 1580
  if (edge || imminent) s.recovering = true
  if (!s.recovering) return manual
  // A direct bearing to the pier can cross the headland. First round it
  // toward open water, then turn back toward the target as it clears.
  const desired =
    (imminent || s.side < -40) && s.along > 1200 && s.side < 0 && s.along < 1500
      ? Math.atan2(-s.side, Math.max(-12, route.leg1 - s.along))
      : Math.atan2(dz, dx)
  const offset = angle(desired - s.heading)
  if (!edge && !imminent && Math.abs(offset) < 0.14) {
    s.recovering = false
    return manual
  }
  return clamp(offset * 4, -1.55, 1.55)
}
