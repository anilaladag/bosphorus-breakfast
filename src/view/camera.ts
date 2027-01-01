import { courseFor, gateRadius } from '../sim/course'
import { displayedVehicle } from './fleet'
import { subLane, subSide, subRise } from '../sim/water'
import * as T from 'three'
import type { Frame } from '../core/frame'
import type { MapData } from '../world/mapData'
import { onLand } from '../world/route'
import { clamp, angle } from '../config'
import { Spring, mix } from './sculpt'

export function cameras(camera: T.PerspectiveCamera, map: MapData) {
  const followX = new Spring(0, 11),
    followZ = new Spring(0, 11),
    followY = new Spring(0, 12)
  const turn = new Spring(0, 9),
    bank = new Spring(0, 12)
  let shake = 0
  const target = new T.Vector3(),
    eye = new T.Vector3()
  function place(
    x: number,
    y: number,
    z: number,
    tx: number,
    ty: number,
    tz: number,
    fov: number,
  ) {
    camera.position.set(x, y, z)
    camera.lookAt(tx, ty, tz)
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  }
  return (f: Frame, yaw: number, snap: boolean, table: boolean) => {
    const { s, scene: name, phase, elapsed, time: t, dt } = f
    const { x, z } = s,
      low = f.save.reducedMotion
    const aspect = camera.aspect,
      portrait = aspect < 1
    const opening = phase === 'opening'
    if (name === 'title' || name === 'cover' || phase === 'title') {
      const intro = name !== 'cover',
        pan = low || !intro ? 0 : Math.sin(t * 0.24) * 0.8
      const shift = intro && !portrait ? -14 : 0
      const vertical = portrait ? 14 : intro ? 17.4 : 16.6
      place(
        -1547 + pan,
        (intro ? 1.59 : 1.19) + 0.05 * pan,
        -203 + pan,
        -1500 + shift,
        vertical,
        -243 + shift,
        portrait ? 72 : 56,
      )
      return
    }
    if (table) {
      const drift = low ? 0 : Math.sin(t * 0.37) * 0.068
      const card = f.hud && name !== 'share'
      // On small landscape screens reserve the left side for the result ticket.
      const compact =
        card && !portrait && (window.innerWidth < 820 || aspect < 1.6)
      const dist = portrait
        ? 5.6 / aspect
        : card
          ? Math.max(7.13, (compact ? 15 : 13.06) / aspect)
          : 5.22
      const lateral =
        portrait || !card ? 0 : compact ? 3.03 : aspect > 2 ? 2.18 : 1.69
      const a = 0.98,
        b = 0.2
      const tx = map.places.breakfastTable[0],
        tz = map.places.breakfastTable[1]
      const cx = tx - a * dist + b * lateral,
        cz = tz - b * dist - a * lateral
      const ticketShift =
        portrait && card && !name
          ? clamp((830 - innerHeight) * 0.105, 0, 31)
          : 0
      const dolly =
        phase === 'ending' && !low
          ? T.MathUtils.smoothstep(
              elapsed,
              s.status === 'failed' ? 0.8 : 0.6,
              1.92,
            )
          : 1
      const x = mix(-1577, cx, dolly),
        z = mix(-269.5, cz, dolly)
      place(
        x,
        2.9 + (card ? 0.97 : 0.41) * dolly,
        z + drift,
        x + a * 90,
        mix(17, portrait ? 4 - ticketShift : card ? 10.4 : 3.4, dolly),
        z + b * 90,
        mix(55, portrait ? 72 : card ? 54 : 60, dolly),
      )
      return
    }
    if (phase === 'dock' || name === 'dock') {
      const jet = displayedVehicle(f) !== 'foil'
      const compact = window.innerWidth <= 680
      // Compose the rider inside the area left free by the catalogue.
      const offset = portrait ? 0 : compact ? 0.29 : 0.22
      const fov = portrait ? 64 : 45
      const angle = Math.atan(
        offset * 2 * aspect * Math.tan((fov * Math.PI) / 360),
      )
      const distance = portrait
        ? (jet ? 5.03 : 3.65) / aspect
        : (jet ? Math.max(compact ? 7.2 : 5.9, 9.2 / aspect) : 4.65) /
          Math.cos(angle)
      const center = jet ? 1.27 : 1.08
      const tilt = portrait
        ? 0.24 + clamp((820 - innerHeight) / 1960, 0, 0.17)
        : 0
      place(
        x - Math.sin(0.89) * distance,
        center + 0.84,
        z - Math.cos(0.89) * distance,
        x + distance * (Math.sin(0.89 + angle) - Math.sin(0.89)),
        center - distance * tilt,
        z + distance * (Math.cos(0.89 + angle) - Math.cos(0.89)),
        fov,
      )
      return
    }
    if (name === 'open1' || (opening && elapsed < 2.6)) {
      place(-31, 2.6, -9, -4, 5.5, 38, portrait ? 64 : 50)
      return
    }
    if (name === 'open2' || (opening && elapsed < 5)) {
      const u = name === 'open2' ? 0.65 : clamp((elapsed - 2.6) / 2.4, 0, 1)
      place(
        -790 + 12 * u,
        78 + 4 * u,
        12 - 12 * u,
        -1019,
        67,
        -241,
        portrait ? 33 : 23 - 5 * u,
      )
      return
    }
    const a = Math.sin(yaw),
      b = Math.cos(yaw)
    if (name === 'hero') {
      place(
        x - a * 2.87 + b * 3.17,
        2.04,
        z - b * 2.87 - a * 3.17,
        x + a * (portrait ? 0.17 : 2.39),
        1.83,
        z + b * (portrait ? 0.17 : 2.39),
        portrait ? 76 : 55,
      )
      return
    }
    if (name === 'gulls') {
      place(
        x - a * 3.9 - b * 1.15,
        3.27,
        z - b * 3.9 + a * 1.15,
        x + a * 3.55,
        1.39,
        z + b * 3.55,
        portrait ? 76 : 56,
      )
      return
    }
    if (name === 'turn') {
      place(x + 4.8, 1.51, z + 4.16, x - 38, 7.15, z - 57, portrait ? 78 : 61)
      return
    }
    const intro = opening || name === 'open3'
    // On phone approaches orbit through the rider towards the middle of
    // the passage. The gate retains its real width and collision points.
    const gate =
      portrait && !intro && courseFor(s.options.runNumber).gates[s.nextGate]
    let frameGate = 0
    let aim = yaw
    if (gate) {
      const gap = gate.along - s.along
      const rise = Math.max(12, gap)
      const u =
        (Math.atan2(gate.side - s.side - gateRadius, rise) +
          Math.atan2(gate.side - s.side + gateRadius, rise)) /
        2
      const off = angle(u - s.heading)
      frameGate =
        T.MathUtils.smoothstep(gap, 2, 12) *
        (1 - T.MathUtils.smoothstep(gap, 25, 48))
      aim += clamp(off, -0.45, 0.45) * frameGate
    }
    const heading = turn.to(
      turn.value + angle(aim - turn.value),
      dt,
      snap || intro,
    )
    const vx = Math.sin(heading),
      vz = Math.cos(heading)
    // Lift the chase angle as the two sides of the V open across the course.
    let lookout = 0
    if (!low)
      for (const ship of s.ferries) {
        const gap = ship.lane - s.along
        if (ship.active)
          lookout = Math.max(
            lookout,
            T.MathUtils.smoothstep(gap, -82, -34) *
              (1 - T.MathUtils.smoothstep(gap, 55, 137)),
          )
      }
    let distance = 5.2 + 1.06 * lookout
    if (
      subRise(s.subTime) > 0.4 &&
      Math.abs(s.along - subLane) < 8 &&
      Math.abs(s.side - subSide(s.subTime)) < 10
    )
      distance = 2.35
    // Shorten the boom before the camera can enter a quay or hull.
    if (s.along > 1300 || s.along < 70 || Math.abs(s.side) > 152) {
      while (
        distance > 1.7 &&
        onLand(map, x - vx * distance, z - vz * distance)
      )
        distance -= 0.4
    }
    for (const ship of s.ferries) {
      if (
        ship.active &&
        Math.abs(ship.lane - s.along) < 12 &&
        Math.abs(ship.side - s.side) < 37
      )
        distance = Math.min(distance, 2.4)
    }
    const route = map.route
    const boomAlong =
      s.along - distance * (route.along[0] * vx + route.along[1] * vz)
    const boomSide =
      s.side - distance * (route.left[0] * vx + route.left[1] * vz)
    for (const vessel of s.traffic) {
      if (!vessel.active) continue
      const large = vessel.kind === 'ferry'
      if (
        Math.abs(vessel.lane - boomAlong) < (large ? 9 : 4) &&
        Math.abs(vessel.side - boomSide) < (large ? 35 : 6)
      )
        distance = Math.min(distance, 2.4)
    }
    // Compensate constant forward velocity so the chase distance stays fixed.
    const ahead = (2 / 11) * s.speed
    const px = followX.to(x - vx * distance + a * ahead, dt, snap || intro)
    const pz = followZ.to(z - vz * distance + b * ahead, dt, snap || intro)
    const py = followY.to(
      2.7 + 2.18 * lookout + 0.35 * s.height,
      dt,
      snap || intro,
    )
    if (snap || intro) {
      followX.value -= a * ahead
      followZ.value -= b * ahead
    }
    eye.set(
      snap || intro ? x - vx * distance : px,
      py,
      snap || intro ? z - vz * distance : pz,
    )
    target.set(x + vx * 12, 2.2 - 2.63 * lookout, z + vz * 12)
    const speed = clamp((s.speed - 10) / 8, 0, 1)
    let fov = portrait ? 91 : low ? 60 : 60 + speed * 8
    if (frameGate) {
      const fit =
        (2 * Math.atan((gateRadius + 1.9) / ((12 + distance) * aspect)) * 180) /
        Math.PI
      fov += frameGate * clamp(fit - 91, 0, 22)
    }
    if (intro) {
      const u = T.MathUtils.smoothstep(elapsed, 6.74, 8)
      const slide = T.MathUtils.smoothstep(elapsed, 5, 6.65)
      eye.set(
        mix(x - 5.4, eye.x, u),
        mix(1.39, eye.y, u),
        mix(z - 11 + slide * 7.8, eye.z, u) - Math.sin(Math.PI * u) * 3.9,
      )
      // Aim through the rider for the entire orbit. Blending two look-at
      // points directly would sweep the board out of frame mid-turn.
      const lookAhead = (12 * u) / distance
      target.set(
        x + (x - eye.x) * lookAhead,
        mix(1.23, target.y, u) - 1.35 * Math.sin(Math.PI * u),
        z + (z - eye.z) * lookAhead,
      )
      fov = mix(53, fov, u)
    }
    for (const event of f.events)
      if (event.type === 'crash' || event.type === 'collision') shake = 0.03
    shake = Math.max(0, shake - dt * 0.08)
    place(
      eye.x,
      eye.y + (low ? 0 : shake * Math.sin(t * 73)),
      eye.z,
      target.x,
      target.y,
      target.z,
      fov,
    )
    if (!low) camera.rotateZ(bank.to(-s.yawRate * 0.077, dt, snap))
  }
}
