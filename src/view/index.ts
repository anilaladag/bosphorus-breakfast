import type { Miniatures } from '../world/miniatures'
import { slalom } from './course'
import { spray } from './spray'
import type * as T from 'three'
import { rider } from './rider'
import { cameras } from './camera'
import { traffic } from './traffic'
import { breakfast } from './breakfast'
import { distantGulls } from './gull'
import type { Frame } from '../core/frame'
import type { MapData } from '../world/mapData'

export function createView(
  scene: T.Scene,
  map: MapData,
  camera: T.PerspectiveCamera,
  models: Miniatures,
) {
  const course = slalom(scene, map)
  const wake = spray(scene),
    ride = rider(scene, models),
    cam = cameras(camera, map),
    props = traffic(scene, map, models)
  const serve = breakfast(scene, map, camera, models),
    birds = distantGulls(scene)
  const basis = Math.atan2(map.route.along[0], map.route.along[1])
  let restart = -1,
    name = ''
  return (f: Frame) => {
    const snap = f.restart !== restart || name !== f.scene
    restart = f.restart
    name = f.scene
    const yaw = basis + f.s.heading
    const table =
      f.phase === 'result' ||
      (f.phase === 'ending' &&
        f.elapsed >= (f.s.status === 'failed' ? 0.8 : 0.6))
    const visible = !table && !(f.phase === 'opening' && f.elapsed < 5)
    ride(f, yaw, snap, visible)
    wake(f, yaw, visible, snap)
    cam(f, yaw, snap, table)
    const bubble = serve(f, table)
    props(f)
    course(f, snap)
    birds(f.time)
    return bubble
  }
}
