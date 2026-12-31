import { angle, clamp, diveLead, diveSpacing } from '../config'
import { onLand } from '../world/route'
import type { SimState, SimInput } from './types'

export function ferrySide(seconds: number) {
  return -135 + (seconds < 2 ? 2.25 * seconds * seconds : 9 * (seconds - 1))
}
export function position(s: SimState) {
  const r = s.map.route
  s.x = r.start[0] + r.along[0] * s.along + r.left[0] * s.side
  s.z = r.start[1] + r.along[1] * s.along + r.left[1] * s.side
}
function addFlock(s: SimState, id: number) {
  for (let j = 0; j < 4; j++)
    s.dives.push({
      at: s.time + diveLead + j * diveSpacing,
      flock: id,
      done: false,
    })
}
function clear(s: SimState) {
  s.gullsOnTray = 0
  s.meals.length = 0
}
function gulls(s: SimState, i: SimInput) {
  const events = s.events
  while (s.along >= s.level.flocks[s.flocks]) addFlock(s, s.flocks++)
  if (i.throwPressed) {
    if (s.simit < 2) events.push({ type: 'throwRefused' })
    else {
      s.simit--
      clear(s)
      for (const d of s.dives) d.done = true
      events.push({ type: 'throw' })
    }
  }
  for (const d of s.dives)
    if (!d.done) {
      if (!d.warned && d.at - s.time <= diveLead + 1e-8) {
        events.push({ type: 'gullWarn' })
        d.warned = true
      }
      if (d.at <= s.time + 1e-8) {
        d.done = true
        if (s.height < 0.3 || s.gullsOnTray >= 3)
          events.push({ type: 'gullMiss' })
        else {
          s.gullsOnTray++
          s.simit--
          s.lastLand = s.time
          s.meals.push(s.time + 2.5)
          events.push({ type: 'gullLand' })
        }
      }
    }
  if (s.gullsOnTray && s.height < 0.05 && s.time - s.lastLand >= 0.4 - 1e-8) {
    clear(s)
    events.push({ type: 'gullsScared' })
  }
  for (let j = 0; j < s.meals.length; j++)
    if (s.time + 1e-8 >= s.meals[j]) {
      s.simit--
      s.meals[j] += 2.5
      events.push({ type: 'gullEat' })
    }
}
function impact(s: SimState, kind: 'buoy' | 'boat' | 'land' | 'ferry') {
  if (!s.immune) {
    s.simit -= 3
    s.events.push({ type: 'collision', with: kind })
    s.immune = 1.5
  }
  s.speed = 3
}
function obstacle(
  s: SimState,
  a: number,
  b: number,
  r: number,
  kind: 'buoy' | 'boat' | 'ferry',
) {
  const dx = s.along - a,
    dz = s.side - b
  if (Math.abs(dx) > r || Math.abs(dz) > r || dx * dx + dz * dz >= r * r) return
  const normal = dx || dz ? Math.atan2(dz, dx) : s.heading + Math.PI
  s.along = a + Math.cos(normal) * (r + 0.03)
  s.side = b + Math.sin(normal) * (r + 0.03)
  s.heading += (Math.sign(angle(normal - s.heading)) * 25 * Math.PI) / 180
  impact(s, kind)
}
export function dangers(s: SimState, input: SimInput, old: number, dt: number) {
  gulls(s, input)
  const r = s.map.route
  for (const b of s.traffic) {
    if (!b.active || (!b.elapsed && s.along < b.lane - b.range)) continue
    b.elapsed += dt
    b.side += b.speed * dt
    if (Math.abs(b.side) > 210 || s.along > b.lane + 55) {
      b.active = false
      continue
    }
    const half = b.kind === 'ferry' ? 26 : 2
    obstacle(
      s,
      b.lane,
      clamp(s.side, b.side - half, b.side + half),
      b.kind === 'ferry' ? 6 : 1.55,
      b.kind,
    )
  }
  for (const ferry of s.ferries) {
    if (!ferry.active) continue
    if (s.along >= ferry.lane - 530 || ferry.elapsed > 0) ferry.elapsed += dt
    ferry.side = ferrySide(ferry.elapsed)
    if (ferry.side > 230 || s.along > ferry.lane + 120) {
      ferry.active = false
      continue
    }
    obstacle(
      s,
      ferry.lane,
      clamp(s.side, ferry.side - 26, ferry.side + 26),
      6,
      'ferry',
    )
  }
  for (const c of s.level.crests)
    for (let a = c; a <= c + 30; a += 30) {
      if (
        old < a &&
        s.along >= a &&
        !s.crossed.has(a) &&
        Math.abs(s.side) <= 120
      ) {
        s.crossed.add(a)
        const cost = s.height >= 0.6 ? 0 : s.height >= 0.1 ? 1 : 2
        s.simit -= cost
        if (!cost) s.boost = 1.5
        s.events.push({ type: 'wake', cost })
      }
    }
  for (let j = 0; j < r.fishingLines.length; j++) {
    const [p, q] = r.fishingLines[j]
    if (
      old < p[0] &&
      s.along >= p[0] &&
      s.side >= p[1] &&
      s.side <= q[1] &&
      !s.lines.has(j)
    ) {
      s.caught = 4
      s.presses = 0
      s.lines.add(j)
      s.events.push({ type: 'lineCaught' })
    }
  }
  for (const p of r.buoys) obstacle(s, p[0], p[1], 2.2, 'buoy')
  for (const p of r.boats) obstacle(s, p[0], p[1], 4, 'boat')
  position(s)
  if (
    (s.along < 100 || s.along > 1250 || Math.abs(s.side) > 220) &&
    onLand(s.map, s.x, s.z)
  ) {
    s.along -= 6 * Math.cos(s.heading)
    s.side -= 6 * Math.sin(s.heading)
    const home = Math.atan2(-s.side, 750 - s.along)
    s.heading += clamp(angle(home - s.heading), -0.698, 0.698)
    position(s)
    impact(s, 'land')
  }
  if (
    !s.missed &&
    (s.along > 1580 || (s.along > 1517 && s.side > 0)) &&
    Math.hypot(s.x - r.finish[0], s.z - r.finish[1]) > 25
  ) {
    s.missed = true
    addFlock(s, 99)
  }
}
