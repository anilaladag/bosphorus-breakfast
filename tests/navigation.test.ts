import { expect, test } from 'vitest'
import { dt, angle } from '../src/config'
import { createSim, stepSim } from '../src/sim/sim'
import { createBot } from '../src/sim/bots'
import { onLand } from '../src/world/route'
import map from '../public/data/bosphorus.json'

const options = {
  seed: 1,
  vehicle: 'foil',
  hazards: true,
  runNumber: 1,
  easyStart: true,
} as const
const input = { lift: true, steer: 0, liftPressed: false, shooPressed: false }

test('wrong way needs three seconds of increasing distance or a wide deviation', () => {
  const s = createSim(options, map)
  s.along = 500
  s.nextGate = 4
  s.heading = Math.PI
  for (let n = 0; n < 359; n++) stepSim(s, input, dt)
  expect(s.wrongWay).toBe(false)
  stepSim(s, input, dt)
  expect(s.wrongWay).toBe(true)
  s.heading = 0
  stepSim(s, input, dt)
  expect(s.wrongWay).toBe(false)
  s.side = -128
  stepSim(s, input, dt)
  expect(s.wrongWay).toBe(true)
})

test('holding either direction cannot leave the game world, and the rider can resume the delivery', () => {
  for (const lift of [false, true])
    for (const lesson of [true, false])
      for (const gain of [0.82, 1.12]) {
        const s = createSim({ ...options, lesson }, map)
        const steer = createBot('expert', s.options, map)
        if (lesson) {
          while (s.lesson === 'rise') stepSim(s, input, dt)
          stepSim(s, { ...input, steer: -gain }, dt)
          expect(s.lesson).toBe('flags')
        } else {
          while (s.along < 114) stepSim(s, steer(s), dt)
        }
        let wrong = false
        for (const direction of [-gain, gain]) {
          for (let n = 0; n < 90 * 120; n++) {
            stepSim(
              s,
              {
                ...(lift ? steer(s) : { ...input, lift: false }),
                steer: direction,
              },
              dt,
            )
            if (
              onLand(map, s.x, s.z) ||
              Math.abs(s.side) > 195 ||
              s.along < -60 ||
              s.along > 1620 ||
              s.status !== 'riding'
            )
              throw Error(
                JSON.stringify({
                  lesson,
                  gain,
                  at: s.time,
                  along: s.along,
                  side: s.side,
                  bread: s.simit,
                  status: s.status,
                }),
              )
            wrong ||= s.wrongWay
          }
        }
        expect(wrong).toBe(true)
        expect(
          s.simit,
          JSON.stringify({ lesson, lift, gain, along: s.along, side: s.side }),
        ).toBe(12)
        const limit = s.time + 170
        while (s.status === 'riding' && s.time < limit) stepSim(s, steer(s), dt)
        expect(
          s.status,
          JSON.stringify({
            lesson,
            lift,
            gain,
            along: s.along,
            side: s.side,
            heading: s.heading,
            guard: s.recovering,
            next: s.nextGate,
          }),
        ).toBe('arrived')
      }
})

test('predicts a shore crossing and guides the rider away even against a held turn', () => {
  const s = createSim({ ...options, lesson: true }, map)
  while (s.lesson === 'rise') stepSim(s, input, dt)
  let warned = false
  for (let t = 0; t < 120 * 15; t++) {
    const before = s.heading
    stepSim(s, { ...input, steer: -0.82 }, dt)
    if (Math.abs(angle(s.heading - before)) > dt * 2 || onLand(map, s.x, s.z))
      throw Error('abrupt correction or shore crossing')
    warned ||= s.nearShore
  }
  expect(warned).toBe(true)
  expect(s.simit).toBe(12)
})

test('the fastest vehicle can hold against the guard without damage on all boundaries', () => {
  for (const [along, side, heading] of [
    [490, -132, -Math.PI / 2],
    [490, 132, Math.PI / 2],
    [-10, -90, -Math.PI],
    [1570, 60, 0],
    [20, 42, Math.PI / 2],
    [1430, -42, -Math.PI / 2],
  ]) {
    for (const steer of [1.12, -1.12, 0.82, -0.82]) {
      const s = createSim({ ...options, vehicle: 'simsek' }, map)
      Object.assign(s, {
        along,
        side,
        heading,
        speed: 24.5,
        height: 0.76,
        boost: 1.5,
        flocks: 2,
        missed: true,
        traffic: [],
        ferries: [],
        nextGate: along >= 1300 ? 12 : along > 400 ? 5 : 0,
      })
      let turn = false
      for (let i = 0; i < 120 * 3; i++) {
        const yaw = s.heading
        const events = stepSim(s, { ...input, steer }, dt)
        turn ||= s.recovering
        if (
          onLand(map, s.x, s.z) ||
          events.some((e) => e.type === 'collision' && e.with === 'land') ||
          Math.abs(s.side) > 195 ||
          s.along < -60 ||
          s.along > 1620 ||
          Math.abs(angle(s.heading - yaw)) > dt * 2
        )
          throw Error(
            JSON.stringify({
              along,
              side,
              heading,
              steer,
              at: s.time,
              a: s.along,
              b: s.side,
              events,
              recovering: s.recovering,
            }),
          )
      }
      expect(turn, JSON.stringify({ along, side, steer })).toBe(true)
      expect(s.simit).toBe(12)
    }
  }
})

test('following the slalom toward the pier needs no safety override', () => {
  for (const runNumber of [1, 2, 3, 4])
    for (const vehicle of ['foil', 'jetski', 'simsek', 'kalkan'] as const) {
      const s = createSim({ ...options, runNumber, vehicle }, map)
      const bot = createBot('expert', s.options, map)
      while (s.status === 'riding' && s.time < 130) {
        stepSim(s, bot(s), dt)
        if (s.recovering || s.wrongWay || s.nearShore)
          throw Error(
            JSON.stringify({
              runNumber,
              vehicle,
              along: s.along,
              side: s.side,
              recovering: s.recovering,
              wrong: s.wrongWay,
              shore: s.nearShore,
            }),
          )
      }
      expect(s.status).toBe('arrived')
    }
})

test('a forced return past the buoy does not charge the rider for the turn', () => {
  // Accelerate straight ahead as on a phone, then let go of UP and hold left.
  const s = createSim(options, map)
  while (s.along < 114) stepSim(s, input, dt)
  const coast = { ...input, lift: false }
  for (let n = 0; n < 6; n++) stepSim(s, coast, dt)
  for (let n = 0; n < 10800; n++) stepSim(s, { ...coast, steer: -0.82 }, dt)
  expect(s.along).toBeGreaterThan(535)
  expect(s.simit).toBe(12)
})
