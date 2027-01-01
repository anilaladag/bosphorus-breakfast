import type { Frame } from '../core/frame'
import { createGroove, limiter, loadTheme, noise, stepSeconds } from './music'

export { renderMusic } from './music'

const scale = [
  293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25, 698.46,
  783.99, 880,
]

function build(ctx: AudioContext) {
  const master = ctx.createGain(),
    music = ctx.createGain(),
    procedural = ctx.createGain()
  master.gain.value = 0
  master.connect(limiter(ctx))
  music.connect(master)
  procedural.connect(music)
  const groove = createGroove(ctx, procedural)
  const hiss = noise(ctx)
  let playing = false
  void loadTheme(ctx).then((buffer) => {
    if (!buffer || ctx.state === 'closed') return
    const src = ctx.createBufferSource(),
      vol = ctx.createGain()
    src.buffer = buffer
    src.loop = true
    src.connect(vol).connect(music)
    const now = ctx.currentTime
    vol.gain.setValueAtTime(0, now)
    vol.gain.linearRampToValueAtTime(0.49, now + 0.35)
    procedural.gain.setTargetAtTime(0, now, 0.08)
    src.start(now)
    playing = true
  })

  function motor(cents: number) {
    const osc = ctx.createOscillator(),
      vol = ctx.createGain()
    osc.type = 'triangle'
    osc.detune.value = cents
    osc.frequency.value = 95
    vol.gain.value = 0
    osc.connect(vol).connect(master)
    osc.start()
    return { vol: vol.gain, hz: osc.frequency }
  }
  function breeze(type: BiquadFilterType, hz: number, rate: number) {
    const src = ctx.createBufferSource(),
      eq = ctx.createBiquadFilter(),
      vol = ctx.createGain()
    src.buffer = hiss
    src.loop = true
    src.playbackRate.value = rate
    eq.type = type
    eq.frequency.value = hz
    eq.Q.value = 0.65
    vol.gain.value = 0
    src.connect(eq).connect(vol).connect(master)
    src.start()
    return { vol: vol.gain, hz: eq.frequency }
  }
  const one = motor(-6),
    two = motor(6)
  const water = breeze('lowpass', 850, 0.72),
    wind = breeze('lowpass', 520, 0.91)
  const spray = breeze('bandpass', 3400, 1.1),
    motorNoise = breeze('bandpass', 620, 1.02)

  /** One short-lived voice per transient. Source nodes stop when the envelope ends. */
  function voice(
    wave: OscillatorType | 'noise',
    hz: number,
    endHz: number,
    time: number,
    len: number,
    volume: number,
    pan = 0,
    filter: BiquadFilterType = 'lowpass',
    cutoff = 12000,
    attack = 0.008,
  ) {
    const vol = ctx.createGain(),
      eq = ctx.createBiquadFilter(),
      place = ctx.createStereoPanner()
    place.pan.value = pan
    eq.type = filter
    eq.Q.value = filter === 'bandpass' ? 2 : 0.72
    eq.frequency.setValueAtTime(cutoff, time)
    if (wave === 'noise') {
      eq.frequency.exponentialRampToValueAtTime(Math.max(80, endHz), time + len)
      const src = ctx.createBufferSource()
      src.buffer = hiss
      src.connect(eq)
      src.start(time)
      src.stop(time + len)
    } else {
      const osc = ctx.createOscillator()
      osc.type = wave
      osc.frequency.setValueAtTime(hz, time)
      osc.frequency.exponentialRampToValueAtTime(endHz, time + len)
      osc.connect(eq)
      osc.start(time)
      osc.stop(time + len)
    }
    eq.connect(vol).connect(place).connect(master)
    vol.gain.setValueAtTime(0, time)
    vol.gain.linearRampToValueAtTime(volume, time + attack)
    vol.gain.setValueAtTime(0.84 * volume, time + len * 0.52)
    vol.gain.exponentialRampToValueAtTime(0.0001, time + len)
  }
  function spoon(at: number) {
    voice('sine', 3020, 3020, at, 0.084, 0.035, 0.23)
    voice('sine', 3260, 3260, at + 0.102, 0.12, 0.026, 0.23)
  }
  function cry(at: number, miss = false) {
    const count = miss ? 3 : 4
    for (let i = 0; i < count; i++) {
      const start = at + 0.153 * i
      voice(
        'sawtooth',
        (miss ? 1120 : 1420) - i * 45,
        (miss ? 650 : 840) - 30 * i,
        start,
        0.17,
        0.108 - i * 0.012,
        -0.68 + i * 0.24,
        'bandpass',
        1270,
        0.016,
      )
    }
  }
  function ferry(at: number) {
    for (const hz of [110, 138]) {
      voice(
        'sawtooth',
        hz * 0.98,
        hz,
        at,
        1.6,
        0.095,
        0.46,
        'lowpass',
        590,
        0.29,
      )
      voice(
        'triangle',
        hz,
        hz,
        at + 0.56,
        1.55,
        0.037,
        -0.47,
        'lowpass',
        440,
        0.35,
      )
    }
  }
  function traffic(at: number) {
    for (let i = 0; i < 5; i++) {
      const when = at + [0, 0.29, 0.85, 1.48, 1.69][i]
      const hz = i === 2 ? 320 : i < 2 ? 408 : 460
      for (const h of [hz, hz * 1.22])
        voice(
          'square',
          h,
          h,
          when,
          i === 2 ? 0.59 : 0.21,
          0.037,
          i < 2 ? -0.43 : 0.42,
          'lowpass',
          875,
          0.03,
        )
    }
  }

  let next = 0,
    index = 0,
    duckTo = 0,
    phase = '',
    started = false,
    cars = false
  let previous = 12,
    counted = 0,
    lastHorn = -1,
    wasPaused = false,
    lastMute = true
  function update(f: Frame) {
    const s = f.s,
      now = ctx.currentTime
    const riding = f.phase === 'ride',
      paused = f.phase === 'pause' || f.phase === 'countdown'
    if (phase !== f.phase) {
      phase = f.phase
      if (phase === 'opening') {
        cars = false
        for (const delay of [0.03, 0.24])
          voice('triangle', 135, 130, now + delay, 0.165, 0.2)
      }
      if (phase === 'ride' && !wasPaused) {
        started = false
        previous = 12
        lastHorn = -1
      }
      if (phase === 'ending') counted = 0
      if (phase === 'result') spoon(now + 0.2)
    }
    if (!cars && phase === 'opening' && f.elapsed >= 2.6) {
      traffic(now)
      cars = true
    }
    if (wasPaused !== paused || lastMute !== f.save.muted) {
      wasPaused = paused
      lastMute = f.save.muted
      master.gain.setTargetAtTime(
        f.save.muted ? 0 : paused ? 0.09 : 0.7,
        now,
        0.022,
      )
    }
    if (
      !f.save.muted &&
      ctx.state === 'running' &&
      master.gain.value === 0 &&
      !paused
    )
      master.gain.setTargetAtTime(0.7, now, 0.022)
    const speed = Math.min(1, s.speed / 21),
      wet = Math.max(0, 1 - s.height * 4)
    const flight = s.height > 0.3 && s.height < 0.75
    const hz = 95 + speed * 82 + (f.lift ? 13 : 0)
    const engine = riding ? (flight ? 0.029 : 0.042) + (f.lift ? 0.009 : 0) : 0
    one.vol.setTargetAtTime(engine, now, 0.028)
    two.vol.setTargetAtTime(engine, now, 0.028)
    one.hz.setTargetAtTime(hz, now, 0.022)
    two.hz.setTargetAtTime(hz, now, 0.022)
    motorNoise.vol.setTargetAtTime(engine * (flight ? 0.68 : 1.6), now, 0.034)
    water.vol.setTargetAtTime(riding ? 0.07 + 0.14 * wet : 0.032, now, 0.05)
    spray.vol.setTargetAtTime(riding && s.height < 0.1 ? 0.038 : 0, now, 0.018)
    wind.vol.setTargetAtTime(riding ? 0.052 + speed * 0.095 : 0.016, now, 0.08)
    wind.hz.setTargetAtTime(440 + speed * 780, now, 0.09)

    if (riding) {
      if (s.height > 0.1) started = true
      for (const ship of s.ferries) {
        if (
          ship.lane > lastHorn &&
          ship.active &&
          ship.side > -119 &&
          ship.side < -88
        ) {
          ferry(now)
          lastHorn = ship.lane
        }
      }
    }
    for (const event of f.events) {
      switch (event.type) {
        case 'gate': {
          const hz = 620 + event.points * 1.5
          voice('sine', hz, hz * 1.04, now, 0.12, 0.13)
          voice('sine', hz * 1.5, hz * 1.52, now + 0.07, 0.21, 0.095)
          break
        }
        case 'gullWarn':
          cry(now)
          duckTo = now + 1.3
          break
        case 'gullMiss':
          cry(now, true)
          break
        case 'gullLand':
        case 'gullEat':
          voice('noise', 0, 1300, now, 0.046, 0.14, 0.14, 'bandpass', 3100)
          voice(
            'noise',
            0,
            1300,
            now + 0.094,
            0.043,
            0.12,
            0.1,
            'bandpass',
            2900,
          )
          voice('sine', 590, 805, now + 0.13, 0.162, 0.06, 0.1)
          break
        case 'gullsScared':
          voice('noise', 0, 3900, now, 0.3, 0.09, -0.34, 'bandpass', 1350)
          break
        case 'shoo':
          voice('noise', 0, 780, now, 0.38, 0.25, 0.63, 'bandpass', 6000, 0.039)
          break
        case 'surface':
          voice('sine', 870, 760, now, 0.57, 0.14)
          voice('sine', 810, 760, now + 0.24, 0.48, 0.056)
          voice('noise', 0, 1400, now + 0.88, 0.85, 0.25, 0, 'lowpass', 680)
          break
        case 'wake':
          if (!event.cost) {
            voice(
              'noise',
              0,
              6800,
              now,
              0.54,
              0.24,
              -0.18,
              'bandpass',
              1100,
              0.12,
            )
            break
          }
          voice('noise', 0, 110, now, 0.55, 0.29, 0, 'lowpass', 4400)
          break
        case 'crash':
        case 'collision':
          voice('noise', 0, 100, now, 0.82, 0.55, 0, 'lowpass', 6400, 0.024)
          voice('sine', 170, 55, now, 0.22, 0.32)
          break
        case 'lineCaught':
          voice('triangle', 380, 190, now, 0.18, 0.13)
          break
        case 'lineFree':
          voice('triangle', 330, 660, now, 0.17, 0.098)
          break
      }
    }
    if (previous > s.simit) voice('sine', 440, 124, now, 0.11, 0.125)
    previous = s.simit
    if (phase === 'ending') {
      while (counted < s.simit && f.elapsed >= 0.6 + 0.12 * counted) {
        const freq = scale[Math.min(counted++, scale.length - 1)]
        voice('sine', freq, freq, now, 0.25, 0.16)
        voice('triangle', 2 * freq, 2 * freq, now, 0.15, 0.045)
      }
    }
    const cheering = (phase === 'ending' || phase === 'result') && s.simit >= 12
    music.gain.setTargetAtTime(now < duckTo ? 0.5 : 1, now, 0.037)
    if (next < now) next = now + 0.024
    while (next < now + 0.11) {
      if (!playing)
        groove(
          index,
          next,
          started || cheering,
          s.along >= 870 || cheering,
          cheering,
        )
      else if (cheering && index % 8 === 4) {
        voice('noise', 0, 1600, next, 0.116, 0.108, -0.3, 'bandpass', 4200)
        voice(
          'noise',
          0,
          1700,
          next + 0.023,
          0.12,
          0.098,
          0.3,
          'bandpass',
          3800,
        )
      }
      index++
      next += stepSeconds
    }
  }
  return update
}

export function createSound() {
  let ctx: AudioContext | undefined
  let onFrame: ((frame: Frame) => void) | undefined
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      onFrame = build(ctx)
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  }
  return {
    unlock,
    update(f: Frame) {
      onFrame?.(f)
    },
  }
}
