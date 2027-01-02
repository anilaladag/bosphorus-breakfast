import { angle, clamp, dt } from '../src/config'
import type { Frame, Save } from '../src/core/frame'
import { Hints } from '../src/core/hints'
import { readSave } from '../src/core/save'
import { createBot } from '../src/sim/bots'
import { createSim, stepSim } from '../src/sim/sim'
import map from '../public/data/bosphorus.json'

export const routes = [
  'expert',
  'crossing',
  'buoy',
  'lines',
  'pier',
  'outbound',
  'coast',
] as const
export type Route = (typeof routes)[number]

// Start at the actual departure and steer through the simulation. The only
// things the pilot supplies are the four inputs a player can give.
export function pilot(
  route: Route,
  touch: boolean,
  observe: (f: Frame) => void,
  save: Save = readSave(null),
) {
  const s = createSim(
    {
      vehicle: route === 'crossing' ? 'simsek' : 'foil',
      hazards: true,
      runNumber: 1,
      seed: 1,
      easyStart: true,
    },
    map,
  )
  const f: Frame = {
    s,
    save,
    phase: 'ride',
    elapsed: 0,
    time: 0,
    dt: dt * 4,
    scene: '',
    lift: false,
    steer: 0,
    events: [],
    touch,
    hud: true,
    hint: '',
    pay: 0,
    deposit: false,
    best: false,
    restart: 1,
  }
  const h = new Hints()
  const bot = createBot('expert', s.options, map)
  let nextPress = 0
  for (let tick = 0; tick < 120 * 125 && s.status === 'riding'; tick++) {
    const input = bot(s)
    let target: number | undefined
    if (route === 'crossing') target = s.along < 332 ? 12 : -55
    if (route === 'buoy' && s.along > 445) target = 30
    if (route === 'lines' && s.along > 1260) target = 18
    if (route === 'pier' && s.along > 1335) target = -44
    if (route === 'outbound') target = 170
    if (route === 'coast') input.steer = 1
    if (target !== undefined) {
      const desired = Math.atan2(target - s.side, 16)
      input.steer = clamp(5 * angle(s.heading - desired), -1, 1)
    }
    if (s.caught) {
      input.liftPressed = s.time >= nextPress
      input.lift = input.liftPressed
      if (input.liftPressed) nextPress = s.time + 0.42
    } else nextPress = s.time + 0.5
    f.events.push(...stepSim(s, input, dt))
    if (tick % 4 === 3) {
      f.time += f.dt
      f.elapsed = s.time
      f.lift = input.lift
      f.steer = input.steer
      h.update(f)
      observe(f)
      f.events.length = 0
    }
    if (
      (route === 'crossing' && s.along > 400) ||
      (route === 'buoy' && s.along > 545) ||
      (route === 'coast' && s.time > 12) ||
      (route === 'outbound' && s.time > 25)
    )
      break
  }
  return f
}
