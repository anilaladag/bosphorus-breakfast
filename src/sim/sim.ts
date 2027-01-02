import { crossingTraffic, passGates } from './course'
import { difficulty } from './economy'
import { dangers, position, waveHand } from './dangers'
import { angle, approach, clamp, vehicles } from '../config'
import type { SimState, SimOptions, SimInput, SimEvent } from './types'
import type { MapData } from '../world/mapData'
import { currentSpeed } from '../world/route'
export function createSim(options: SimOptions, map: MapData): SimState {
  const level = difficulty(options.runNumber)
  return {
    level,
    lesson: options.lesson ? 'rise' : undefined,
    nextGate: 0,
    chain: 0,
    gatesHit: 0,
    points: 0,
    traffic: options.hazards ? crossingTraffic(options.runNumber) : [],
    flocks: 0,
    meals: [],
    lastLand: 0,
    shooCooldown: 0,
    subTime: -1,
    missed: false,
    crossed: new Set(),
    lines: new Set(),
    presses: 0,
    map,
    options,
    events: [],
    x: map.route.start[0],
    z: map.route.start[1],
    time: 0,
    heading: 0,
    yawRate: 0,
    speed: 10,
    height: 0,
    vy: 0,
    along: 0,
    side: 0,
    status: 'riding',
    simit: options.capacity ?? 12,
    gullsOnTray: 0,
    caught: 0,
    immune: 0,
    stall: 0,
    boost: 0,
    crashes: 0,
    ferries: options.hazards
      ? level.crests.map((c) => ({
          lane: c + 15,
          side: -135,
          active: true,
          elapsed: 0,
        }))
      : [],
    dives: [],
  }
}
export function stepSim(s: SimState, i: SimInput, dt: number): SimEvent[] {
  const ev = s.events
  ev.length = 0
  if (s.status !== 'riding') return ev
  const r = s.map.route,
    v = vehicles[s.options.vehicle]
  s.time += dt
  s.immune = Math.max(0, s.immune - dt)
  s.stall = Math.max(0, s.stall - dt)
  s.boost = Math.max(0, s.boost - dt)
  if (s.caught) {
    s.caught -= dt
    if (s.caught < 1e-8 || (i.liftPressed && ++s.presses >= 4)) {
      s.caught = 0
      ev.push({ type: 'lineFree' })
    }
  }
  s.vy +=
    ((i.lift && !s.stall ? v.up - 0.35 * s.gullsOnTray : -v.down) -
      v.damping * s.vy) *
    dt
  s.height += s.vy * dt
  if (s.height <= 0) {
    s.height = 0
    s.vy = Math.max(0, s.vy)
  }
  if (s.lesson === 'rise' && i.lift && s.height >= 0.12) s.lesson = 'turn'
  else if (s.lesson === 'turn' && Math.abs(i.steer) > 0.045) s.lesson = 'flags'
  if (
    (s.lesson || (s.options.easyStart && s.options.runNumber <= 2)) &&
    s.height >= 0.76
  ) {
    s.height = 0.76
    s.vy = Math.min(0, s.vy)
  }
  if (s.height > 1) {
    s.height = s.vy = 0
    s.speed = 8
    s.stall = 0.6
    s.crashes++
    if (!s.immune) s.simit = Math.max(s.options.hazards ? 0 : 1, s.simit - 1)
    s.immune = 1.5
    ev.push({ type: 'crash' })
  }
  const target =
    (10 + (v.speed - 10) * clamp((s.height - 0.1) / 0.2, 0, 1)) *
      (s.caught ? 0.35 : 1) +
    (s.boost ? 2 : 0)
  s.speed = approach(s.speed, target, dt * (target > s.speed ? 6 : 9))
  s.yawRate = approach(s.yawRate, -i.steer * 0.9, dt * 8)
  s.heading = angle(s.heading + s.yawRate * dt)
  if (Math.abs(s.side) > 260 || s.along < -40 || s.along > 1700) {
    const toward = Math.atan2(-s.side, clamp(s.along + 80, 0, 1500) - s.along)
    s.heading += clamp(angle(toward - s.heading), -0.6 * dt, 0.6 * dt)
  }
  const k = s.lesson
    ? 0
    : currentSpeed(s.map, s.along, s.level.core) * v.current
  const old = s.along,
    oldSide = s.side
  const wind =
    !s.lesson && s.options.hazards
      ? s.level.wind * v.wind * 0.707 * (0.5 + 0.5 * Math.sin(0.7 * s.time))
      : 0
  const dx = k * r.currentDir[0] + wind,
    dz = k * r.currentDir[1] - wind
  s.along +=
    (s.speed * Math.cos(s.heading) + dx * r.along[0] + dz * r.along[1]) * dt
  s.side +=
    (s.speed * Math.sin(s.heading) + dx * r.left[0] + dz * r.left[1]) * dt
  // Let a slow reader stay in the calm water before the first flags.
  // The board still responds to both axes while it waits.
  if (s.lesson) {
    waveHand(s, i, dt)
    // Keep the first flags ahead while a new rider is still learning lift.
    const maxHeading = s.lesson === 'rise' ? Math.PI / 4 : 1.32
    s.heading = clamp(s.heading, -maxHeading, maxHeading)
    s.along = Math.max(0, s.along)
    if (s.lesson !== 'flags') {
      s.along = Math.min(s.along, 48)
      s.side = clamp(s.side, -12, 12)
    }
    if (s.lesson === 'flags') passGates(s, old, oldSide)
    if (s.gatesHit) s.lesson = undefined
    position(s)
  } else if (s.options.hazards) {
    passGates(s, old, oldSide)
    dangers(s, i, old, oldSide, dt)
  } else position(s)
  if (s.simit <= 0) {
    s.status = 'failed'
    s.simit = 0
    ev.push({ type: 'fail' })
  } else if (Math.hypot(s.x - r.finish[0], s.z - r.finish[1]) <= 25) {
    s.status = 'arrived'
    ev.push({ type: 'arrive' })
  }
  return ev
}
