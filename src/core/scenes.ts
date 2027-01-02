import { courseFor } from '../sim/course'
import { angle, clamp, ferryLead } from '../config'
import { createSim } from '../sim/sim'
import { position, ferrySide } from '../sim/dangers'
import type { MapData } from '../world/mapData'
import { exitPath, toRoute } from '../world/route'
import { capacity } from './save'
import type { Frame, Save } from './frame'

export const scenes =
  'title open1 open2 open3 start lesson gate attack hero gulls band wake sub bridge lines turn cover table12 table9 table5 table2 table0 dock share trailer'.split(
    ' ',
  )
const positions: Record<string, number> = {
  start: 8,
  lesson: 8,
  gate: 99.8,
  attack: 196,
  hero: 687,
  gulls: 265,
  band: 367,
  wake: 583,
  sub: 744,
  bridge: 836,
  lines: 1314,
  turn: 1454,
}

export function glide(f: Frame) {
  const u = clamp((f.elapsed - 5) / 3, 0, 1)
  const s = f.s,
    r = s.map.route
  const p = exitPath(u)
  s.x = p.x
  s.z = p.z
  const yaw = Math.atan2(-4.1 - 9.9 * u, -34.9 + 33.9 * u)
  const rel = angle(yaw - Math.atan2(r.along[0], r.along[1]))
  s.heading = rel * (1 - u ** 8)
  s.speed = 10 * u
  s.height = 0
}
export function sceneFrame(
  name: string,
  map: MapData,
  save: Save,
  touch: boolean,
): Frame {
  if (!scenes.includes(name)) name = 'title'
  const s = createSim(
    {
      seed: 41,
      vehicle: save.vehicle,
      capacity:
        name === 'dock' || name === 'title' || name.startsWith('open')
          ? capacity(save)
          : 12,
      hazards: true,
      runNumber: 1 + save.arrivals,
    },
    map,
  )
  const frame: Frame = {
    s,
    save,
    phase: 'ride',
    elapsed: 0,
    time: 3.1,
    dt: 0,
    scene: name,
    lift: false,
    steer: 0,
    events: [],
    touch,
    hud: true,
    hint: '',
    pay: 0,
    deposit: false,
    best: false,
    restart: 0,
  }
  const route = map.route
  function place(x: number, z: number, yaw: number) {
    Object.assign(
      s,
      {
        x,
        z,
        heading: angle(yaw - Math.atan2(route.along[0], route.along[1])),
      },
      toRoute(map, x, z),
    )
  }
  s.along = positions[name] ?? 0
  s.time = s.along / 18
  if (name === 'lesson') frame.hint = touch ? 'hint.riseTouch' : 'hint.rise'
  if (name === 'gate') {
    s.side = 13
    frame.hint = 'open.gates'
  }
  if (name === 'attack') {
    s.dives.push({ at: s.time + 0.62, flock: 0, done: false, warned: true })
    frame.hint = touch ? 'hint.gullTouch' : 'hint.gull'
  }
  if (name === 'wake') frame.hint = 'hint.wake'
  if (name === 'lines') {
    s.caught = 3
    s.along = 1335
    s.side = -18
    frame.hint = touch ? 'hint.lineTouch' : 'hint.line'
  }
  if (name === 'sub') s.subTime = 2.65
  s.height = 0.56
  s.speed = 18
  position(s)
  if (name === 'cover' || name === 'title') {
    if (name === 'cover') {
      place(-1543.46, -208.84, -1.65)
      s.gullsOnTray = 1
      s.simit = 11
      s.lastLand = s.time - 0.77
    } else place(-1541, -209.5, -1.65)
    frame.phase = 'title'
    frame.hud = name === 'title'
  } else if (name === 'dock') {
    place(-25.4, -4.6, 0.5 + Math.atan2(route.along[0], route.along[1]))
    s.speed = s.height = 0
    frame.phase = 'dock'
  } else if (name.startsWith('open')) {
    frame.phase = 'opening'
    frame.elapsed = name === 'open1' ? 1.7 : name === 'open2' ? 3.8 : 6.65
    glide(frame)
    if (name === 'open3') frame.hint = touch ? 'hint.riseTouch' : 'hint.rise'
  } else if (name.startsWith('table') || name === 'share') {
    s.simit = name === 'share' ? 12 : Number(name.slice(5))
    s.gullsOnTray = s.simit === 12 ? 1 : 0
    s.status = s.simit ? 'arrived' : 'failed'
    s.time = s.simit ? 84 : 69
    frame.pay = s.simit ? 60 + 20 * s.simit : 0
    frame.phase = 'result'
    frame.elapsed = 4
    frame.hud = name !== 'share'
    place(-1560, -230, -1)
  } else if (name === 'turn') {
    place(-1477, -172, -2.38)
  } else if (name === 'start' || name === 'lesson') {
    s.speed = 10
    s.height = 0.07
  }
  if (name === 'gulls' || name === 'hero') {
    s.gullsOnTray = name === 'hero' ? 1 : 2
    s.simit = 12 - s.gullsOnTray
    s.lastLand = s.time - 0.77
    if (name === 'gulls')
      s.dives.push({ at: s.time + 0.74, flock: 0, done: false, warned: true })
  }
  if (name === 'wake' || name === 'hero') s.height = 0.77
  for (const ship of s.ferries) {
    ship.elapsed = clamp(
      (s.along - ship.lane + ferryLead(s.options.vehicle)) / 18.8,
      0,
      50,
    )
    ship.side = ferrySide(ship.elapsed)
    ship.active = s.along < ship.lane + 120 && ship.side < 330
  }
  const { gates } = courseFor(s.options.runNumber)
  while (s.nextGate < gates.length && gates[s.nextGate].along <= s.along)
    s.nextGate++
  for (const b of s.traffic) {
    b.elapsed = Math.max(0, (s.along - b.lane + b.range) / 18)
    b.side += b.elapsed * b.speed
    b.active = Math.abs(b.side) < 210 && s.along < b.lane + 55
  }
  return frame
}
