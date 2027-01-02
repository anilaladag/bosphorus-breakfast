import { wakeAhead } from './water'
import { courseFor } from './course'
import { dt, angle, clamp, vehicles } from '../config'
import { toRoute, currentSpeed } from '../world/route'
import type { MapData } from '../world/mapData'
import type {
  BotKind,
  SimOptions,
  SimState,
  SimInput,
  RunResult,
} from './types'
import { createSim, stepSim } from './sim'

export function createBot(
  kind: BotKind,
  o: SimOptions,
  map: MapData,
): (s: SimState) => SimInput {
  let seed = o.seed >>> 0
  // Mix nearby seeds before drawing the initial steering error.
  const random = () => {
    let x = (seed = (seed + 0x6d2b79f5) >>> 0)
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return (((x ^ (x >>> 14)) >>> 0) + 0.5) / 4294967296
  }
  const normal = () =>
    Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
  const novice = kind === 'novice',
    r = map.route
  const turn = toRoute(map, r.turn[0], r.turn[1]),
    finish = toRoute(map, r.finish[0], r.finish[1])
  const points = novice
    ? []
    : [
        { along: 1341, side: 0 },
        { along: 1386, side: -8 },
        { along: 1411, side: -2 },
      ]
  const delay = (novice ? 0.42 : 0.22) / dt,
    blend = delay % 1
  const history = new Float64Array(Math.ceil(delay))
  let warning = 0,
    reaction = 0,
    freeAt = 0,
    tapUntil = 0
  let n = 0,
    lift = false,
    turned = false,
    index = 0,
    error = 0,
    next = 0
  const input: SimInput = {
    steer: 0,
    lift: false,
    liftPressed: false,
    shooPressed: false,
  }
  return (s) => {
    while (index < points.length && s.along >= points[index].along) index++
    if (
      Math.hypot(s.along - turn.along, s.side - turn.side) < 22 ||
      s.along >= turn.along
    )
      turned = true
    const gate = courseFor(s.options.runNumber).gates[s.nextGate]
    const target =
      (o.hazards && kind !== 'alwaysLift' && kind !== 'neverLift' && gate) ||
      points[index] ||
      (turned ? finish : turn)
    const wanted = Math.atan2(target.side - s.side, target.along - s.along)
    if (s.time >= next) {
      error = novice ? 0.07 * normal() : 0
      next = s.time + 1.2
    }
    const k =
      currentSpeed(map, s.along, 4 + (2 * (Math.min(8, o.runNumber) - 1)) / 7) *
      vehicles[o.vehicle].current
    const a = r.currentDir[0] * r.along[0] + r.currentDir[1] * r.along[1]
    const b = r.currentDir[0] * r.left[0] + r.currentDir[1] * r.left[1]
    const correction = novice
      ? 0
      : Math.asin(
          clamp(
            (k * (a * Math.sin(wanted) - b * Math.cos(wanted))) / s.speed,
            -0.6,
            0.6,
          ),
        )
    input.steer =
      kind === 'straight'
        ? 0
        : clamp(6 * angle(s.heading - wanted - correction - error), -1, 1)
    const prediction =
      history[n] * blend +
      history[(n + 1) % history.length] * (1 - blend) +
      normal() * (novice ? 0.11 : 0.03)
    history[n] = s.height + 0.35 * s.vy
    n = (n + 1) % history.length
    let goal = 0.58
    // A beginner responds to the first warning of a flock, then uses the hand.
    for (const [diveIndex, d] of s.dives.entries())
      if (!d.done && d.warned && (!novice || diveIndex % 4 === 0)) {
        if (d.at !== warning) {
          warning = d.at
          reaction = s.time + (novice ? random() * 0.65 : 0)
        }
        if (s.time >= reaction) goal = novice ? 0.2 : 0.12
      }
    if (o.hazards && (!novice || o.seed % 2 === 0))
      if (wakeAhead(s, 30)) goal = 0.8
    input.shooPressed =
      kind !== 'alwaysLift' &&
      !s.shooCooldown &&
      s.gullsOnTray > 0 &&
      s.time - s.lastLand >= (novice ? 1.6 : 0.5)
    const prior = lift
    if (prediction < goal - 0.05) lift = true
    if (prediction > goal + 0.05) lift = false
    if (kind === 'alwaysLift' || kind === 'neverLift')
      lift = kind === 'alwaysLift'
    if (s.caught) {
      if (!freeAt) freeAt = s.time + (novice ? 0.75 : 0.325) - dt
      if (s.time + 1e-8 >= freeAt) {
        tapUntil = s.time + (novice ? 0.25 : 0.12)
        freeAt += novice ? 0.75 : 0.325
      }
      lift = s.time < tapUntil
    } else freeAt = 0
    input.lift = lift
    input.liftPressed = lift && !prior
    return input
  }
}
export function runBot(kind: BotKind, o: SimOptions, map: MapData): RunResult {
  const s = createSim(o, map),
    bot = createBot(kind, o, map)
  let closestToFinish = Infinity
  while (s.status === 'riding' && s.time < 260) {
    stepSim(s, bot(s), dt)
    closestToFinish = Math.min(
      closestToFinish,
      Math.hypot(s.x - map.route.finish[0], s.z - map.route.finish[1]),
    )
  }
  return {
    status: s.status === 'riding' ? 'timeout' : s.status,
    time: s.time,
    simit: s.simit,
    crashes: s.crashes,
    closestToFinish,
  }
}
