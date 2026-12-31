import type { MapData } from '../world/mapData'
import { angle, clamp } from '../config'
import { position } from '../sim/dangers'
import type { Save } from './frame'
import { glide, sceneFrame } from './scenes'

// Each shot is a separate vignette, just like the still cameras. Time comes
// exclusively from the frame index. The seven cuts never touch the saved run.
export function trailerFrame(index: number, map: MapData, save: Save) {
  const t = index / 30
  const shot =
    t < 3
      ? 0
      : t < 7
        ? 1
        : t < 12
          ? 2
          : t < 15
            ? 3
            : t < 18
              ? 4
              : t < 21
                ? 5
                : 6
  const f = sceneFrame(
    ['open2', 'open3', 'gulls', 'wake', 'hero', 'turn', 'table12'][shot],
    map,
    save,
    false,
  )
  const s = f.s
  f.hud = false
  f.time = t
  f.dt = 1 / 30
  f.restart = shot + 1
  f.elapsed = t - [0, 3, 7, 12, 15, 18, 21][shot]
  const u = f.elapsed
  if (shot === 0) {
    f.scene = ''
    f.elapsed = 2.6 + 0.8 * u
  } else if (shot === 1) {
    f.scene = ''
    f.elapsed = 5 + Math.min(2.999, u)
    glide(f)
    if (u >= 3) {
      s.along = (u - 3) * (10 + 4 * (u - 3))
      position(s)
      s.height = 0.75 * Math.sin((u - 3) * 1.6)
      s.speed = 10 + 8 * (u - 3)
      f.lift = true
    }
  } else if (shot === 2) {
    s.along = 212 + 18 * u
    position(s)
    s.time = 12 + u
    s.dives = [{ at: 13.3, flock: 0, done: index >= 249, warned: true }]
    s.gullsOnTray = Number(index >= 249 && index < 333)
    s.simit =
      12 - Number(index >= 249) - Number(index >= 324) - Number(index >= 333)
    s.lastLand = 13.3
    if (index === 249) f.events.push({ type: 'gullLand' })
    if (index === 324) f.events.push({ type: 'gullEat' })
    if (index === 333) f.events.push({ type: 'throw' })
  } else if (shot === 3) {
    s.along = 586 + 19 * u
    position(s)
    s.height =
      0.28 +
      0.56 * Math.sin(Math.PI * clamp((u - 0.26) / 1.42, 0, 1)) ** 2 +
      0.57 * Math.sin(Math.PI * clamp((u - 1.8) / 1.57, 0, 1)) ** 2
    f.lift = s.height > 0.5
  } else if (shot === 4) {
    s.along = 807 + 18 * u
    position(s)
    s.height = 0.67 + 0.085 * Math.sin(5 * u)
  } else if (shot === 5) {
    const yaw = -1.68 - 0.79 * clamp(u / 1.7, 0, 1)
    s.heading = angle(yaw - Math.atan2(map.route.along[0], map.route.along[1]))
    s.x = -1458 - 15 * u + u * u
    s.z = -157 - 2 * u - 2.55 * u * u
    s.yawRate = u < 1.7 ? -0.465 : 0
  }
  for (const ship of s.ferries) {
    ship.elapsed = clamp((s.along - ship.lane + 530) / 18.8, 0, 50)
    ship.side = ship.elapsed ? 9 * (ship.elapsed - 1) - 135 : -135
    ship.active = s.along < ship.lane + 120 && ship.side < 230
  }
  return f
}
