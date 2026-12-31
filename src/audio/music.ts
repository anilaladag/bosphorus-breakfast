// Four sixteenth notes to the beat. Keep the same transport for live and offline playback.
export const stepSeconds = 60 / 114 / 4
// Electric bass followed by a close, four-note Rhodes voicing.
export const bars = [
  [38, 53, 57, 60, 64],
  [31, 53, 57, 59, 64],
  [36, 52, 55, 59, 62],
  [33, 52, 55, 60, 64],
  [29, 52, 57, 60, 67],
  [31, 53, 57, 62, 65],
  [28, 50, 55, 59, 62],
  [33, 52, 55, 59, 64],
]
const riffs = [
  [0, 0, 0, 72, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, 0, 69],
  [0, 0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 74, 0, 0, 0, 0],
  [0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 0, 76],
  [0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 69, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 0, 67],
  [0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 71, 0, 0, 0, 0],
  [0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 79, 0, 0, 0, 0, 76],
  [0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 71, 0, 0, 0, 0, 0],
]
const hasTheme =
  Object.keys(
    import.meta.glob('../../public/music/theme.mp3', { query: '?url' }),
  ).length > 0
const theme: string | undefined =
  import.meta.env.VITE_THEME || (hasTheme ? './music/theme.mp3' : undefined)
export async function loadTheme(ctx: BaseAudioContext) {
  if (!theme) return null
  const url = new URL(theme, document.baseURI)
  if (url.origin !== location.origin) return null
  try {
    const r = await fetch(url)
    if (r.ok) return await ctx.decodeAudioData(await r.arrayBuffer())
  } catch {
    /* Synth continues when a browser cannot decode the optional file. */
  }
  return null
}

export function noise(ctx: BaseAudioContext, seconds = 2) {
  const buffer = ctx.createBuffer(
    1,
    Math.round(seconds * ctx.sampleRate),
    ctx.sampleRate,
  )
  const data = buffer.getChannelData(0)
  let seed = 973
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed / 2147483648 - 1
  }
  return buffer
}

export function createGroove(ctx: BaseAudioContext, output: AudioNode) {
  const taps = noise(ctx, 0.45)
  const cache = new Map<string, AudioBuffer>()
  const left = ctx.createStereoPanner(),
    right = ctx.createStereoPanner()
  left.pan.value = -0.24
  right.pan.value = 0.29
  left.connect(output)
  right.connect(output)
  const delay = ctx.createDelay(0.5)
  delay.delayTime.value = 3 * stepSeconds
  const send = ctx.createGain()
  send.gain.value = 0.19
  delay.connect(send).connect(left)
  const damp = ctx.createBiquadFilter()
  damp.frequency.value = 3200
  right.connect(damp).connect(delay)
  // Generate a short attack sample for each pitch on first use, then reuse it.
  function note(
    voice: 'bass' | 'rhodes' | 'guitar' | 'pad' | 'kick' | 'snare' | 'hat',
    pitch: number,
    vol: number,
    time: number,
    duration: number,
    pan: AudioNode,
  ) {
    const id = voice + pitch
    let buffer = cache.get(id)
    if (!buffer) {
      const sr = ctx.sampleRate
      const length =
        voice === 'pad'
          ? 1.95
          : voice === 'rhodes'
            ? 1.35
            : voice === 'bass'
              ? 0.72
              : 0.38
      buffer = ctx.createBuffer(1, Math.round(length * sr), sr)
      const data = buffer.getChannelData(0),
        random = taps.getChannelData(0)
      const angular = 2 * Math.PI * 440 * Math.pow(2, (pitch - 69) / 12)
      const { sin, exp } = Math
      for (let i = 0; i < data.length; i++) {
        const t = i / sr,
          x = t * angular
        switch (voice) {
          case 'kick':
            data[i] = sin(323 * t + 11 * (1 - exp(-68 * t))) * exp(-14 * t)
            break
          case 'hat':
            data[i] = (random[i] - (random[i - 1] || 0)) * exp(-45 * t)
            break
          case 'snare':
            data[i] =
              (0.5 * random[i] +
                0.35 * random[Math.max(i - 1, 0)] +
                0.38 * sin(1120 * t)) *
              exp(-21 * t)
            break
          case 'rhodes':
            data[i] =
              (0.69 * sin(x + 0.38 * exp(-6 * t) * sin(2.01 * x)) +
                0.12 * sin(2.004 * x) +
                0.09 * sin(4.02 * x) * exp(-14 * t)) *
              exp(-2.8 * t)
            break
          case 'bass':
            data[i] =
              (0.73 * sin(x) +
                0.28 * sin(2 * x) * exp(-4 * t) +
                0.14 * sin(3 * x) * exp(-10 * t)) *
              exp(-2.6 * t)
            break
          case 'guitar':
            data[i] =
              (0.46 * sin(x) +
                0.34 * sin(2 * x) +
                0.25 * sin(3.004 * x) +
                0.12 * sin(5.01 * x) +
                0.17 * random[i] * exp(-160 * t)) *
              exp(-16 * t)
            break
          case 'pad':
            data[i] =
              (0.34 * sin(x + 0.28 * sin(30 * t)) +
                0.29 * sin(x * 1.006) +
                0.25 * sin(x * 0.996) +
                0.11 * sin(2 * x)) *
              exp(-1.3 * t)
            break
        }
      }
      cache.set(id, buffer)
    }
    const src = ctx.createBufferSource(),
      env = ctx.createGain()
    src.buffer = buffer
    src.connect(env).connect(pan)
    const attack = voice === 'pad' ? 0.16 : voice === 'guitar' ? 0.0015 : 0.004
    const end = time + Math.min(duration, buffer.duration)
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(vol, time + attack)
    env.gain.setValueAtTime(vol, Math.max(time + attack, end - 0.055))
    env.gain.linearRampToValueAtTime(0, end)
    src.start(time)
    src.stop(end)
  }
  return function play(
    index: number,
    time: number,
    guitar: boolean,
    air: boolean,
    cheer: boolean,
  ) {
    const bar = Math.floor(index / 16) % 8
    const beat = index % 16,
      chord = bars[bar]
    // A few milliseconds behind the grid gives the offbeat a relaxed feel.
    const at = time + (beat % 2 ? 0.013 : 0)
    if (beat === 0 || beat === 6 || beat === 8 || (beat === 14 && bar % 2))
      note('kick', 0, 0.32, at, 0.29, output)
    if (beat === 4 || beat === 12 || (beat === 15 && bar % 4 === 3))
      note('snare', 0, beat === 15 ? 0.043 : 0.145, at + 0.008, 0.18, output)
    if (beat % 2 === 0 || beat === 7 || beat === 15)
      note('hat', 0, beat % 4 === 2 ? 0.045 : 0.021, at, 0.085, left)
    if (beat === 0 || beat === 6 || beat === 9 || beat === 14)
      note(
        'bass',
        chord[0] + (beat === 6 ? 12 : beat === 14 ? 7 : 0),
        0.23,
        at + 0.008,
        beat === 0 ? 0.54 : 0.28,
        output,
      )
    if (beat === 0 || beat === 7 || beat === 12) {
      for (let i = 1; i < 5; i++)
        note(
          'rhodes',
          chord[i],
          beat === 0 ? 0.104 : 0.074,
          at + i * 0.006,
          beat === 7 ? 0.3 : 1.12,
          left,
        )
    }
    if (
      guitar &&
      (beat === 2 || beat === 5 || beat === 10 || beat === 11 || beat === 14)
    ) {
      for (let i = 2; i <= 4; i++)
        note(
          'guitar',
          chord[i] + 12,
          beat === 11 ? 0.052 : 0.092,
          at + 0.007 * i,
          0.145,
          right,
        )
    }
    const lead = riffs[bar][beat]
    if (air && lead) note('pad', lead, 0.092, at, 1.07, right)
    if (cheer && (beat === 4 || beat === 12)) {
      note('snare', 0, 0.12, at - 0.009, 0.08, left)
      note('snare', 0, 0.13, at + 0.022, 0.115, right)
    }
  }
}

export function limiter(ctx: BaseAudioContext) {
  const out = ctx.createDynamicsCompressor()
  out.threshold.value = -7
  out.knee.value = 5
  out.ratio.value = 15
  out.attack.value = 0.003
  out.release.value = 0.15
  out.connect(ctx.destination)
  return out
}

export async function renderMusic(
  seconds = 24,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(
    2,
    Math.round(seconds * sampleRate),
    sampleRate,
  )
  const master = ctx.createGain()
  master.connect(limiter(ctx))
  const theme = await loadTheme(ctx)
  if (theme) {
    const src = ctx.createBufferSource()
    src.buffer = theme
    src.loop = true
    src.connect(master)
    src.start(0)
  } else {
    const play = createGroove(ctx, master)
    for (let i = 0; i * stepSeconds < seconds; i++) {
      const at = i * stepSeconds
      play(i, at, at >= 3, at >= 12, at >= 21)
    }
  }
  const volume = theme ? 0.87 : 1.2
  master.gain.setValueAtTime(volume, Math.max(0.1, seconds - 0.75))
  master.gain.linearRampToValueAtTime(0, seconds)
  return ctx.startRendering()
}
