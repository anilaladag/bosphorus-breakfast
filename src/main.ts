import * as T from 'three'
import { estimateMiB } from './core/memory'
import { studio } from './core/studio'
import { FrameBudget, renderScale } from './core/performance'
import { FixedClock } from './core/clock'
import { Controls } from './core/controls'
import { Hints } from './core/hints'
import { readSave, persist, buy, finishRun, capacity } from './core/save'
import type { Frame, Dispatch, Phase, Quality } from './core/frame'
import { glide, sceneFrame } from './core/scenes'
import { createSim, stepSim } from './sim/sim'
import { createBot, runBot } from './sim/bots'
import type { BotKind, SimOptions, SimInput, SimState } from './sim/types'
import { angle, dt } from './config'
import { loadMap } from './world/mapData'
import { loadMiniatures } from './world/miniatures'
import { createWorld } from './world'
import { createView } from './view'
import { createUI } from './ui'
import { trailerFrame } from './core/trailer'
import { createSound, renderMusic } from './audio'
import copy from './i18n/copy.json'

const params = new URLSearchParams(location.search)
const touch =
  navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const save = readSave(undefined, navigator.language, touch, reduced)
const locale = params.get('lang')
if (locale === 'tr' || locale === 'en') save.lang = locale
const quality = params.get('quality')
if (quality === 'high' || quality === 'balanced' || quality === 'smooth')
  save.quality = quality
const boot = document.getElementById('boot')!
const ready = (value: boolean) => {
  Object.assign(window, { __READY__: value })
}

async function launch() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    antialias: false,
    preserveDrawingBuffer: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) {
    boot.textContent = copy[save.lang]['error.webgl']
    return
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: false,
    preserveDrawingBuffer: true,
  })
  const info = context.getExtension('WEBGL_debug_renderer_info')
  const gpu = info
    ? context.getParameter(info.UNMASKED_RENDERER_WEBGL)
    : context.getParameter(context.RENDERER)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, innerWidth / innerHeight, 0.052, 7500)
  const [map, models] = await Promise.all([loadMap(), loadMiniatures()])
  const world = await createWorld(scene, map, renderer, models)
  const view = createView(scene, map, camera, models)
  const renderSet = studio(renderer)
  const audio = createSound()
  const cycle: Quality[] = ['high', 'balanced', 'smooth']
  const budget = new FrameBudget()
  let manualQuality =
    quality === 'high' || quality === 'balanced' || quality === 'smooth'
  let reducedBuffer = false
  let pausedFrame = false
  let cssWidth = 0,
    cssHeight = 0
  const resize = () => {
    pausedFrame = false
    budget.reset()
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    const ratio =
      renderScale(
        innerWidth,
        innerHeight,
        devicePixelRatio,
        save.quality,
        touch && !manualQuality,
      ) * (reducedBuffer ? 0.85 : 1)
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    // setPixelRatio already resizes the backing buffer at the current CSS size.
    if (cssWidth !== innerWidth || cssHeight !== innerHeight) {
      cssWidth = innerWidth
      cssHeight = innerHeight
      renderer.setSize(cssWidth, cssHeight)
    }
  }
  resize()
  const clock = new FixedClock()
  const sceneName = params.get('scene') ?? 'title'
  const f = sceneFrame(sceneName, map, save, touch)
  let live = f.phase === 'title' && f.scene === 'title',
    started = false,
    autopilot: ((s: SimState) => SimInput) | null = null
  let hints = new Hints(),
    last = 0
  const lastPos = { x: 0, z: 0, height: 0, heading: 0 }
  const frames = new Float32Array(180)
  let samples = 0
  function stats() {
    const times = frames.slice(0, Math.min(samples, frames.length)).sort()
    const p90 = times[Math.floor(0.9 * times.length)] || 0
    return {
      estimatedMiB: estimateMiB(
        scene,
        canvas.width,
        canvas.height,
        save.quality,
      ),
      renderer: gpu,
      quality: save.quality,
      width: canvas.width,
      height: canvas.height,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
      p90,
      frameTimeP90: p90,
      fps: times.length
        ? (times.length * 1000) / times.reduce((a, t) => a + t, 0)
        : 0,
    }
  }
  function change(next: Phase) {
    budget.reset()
    pausedFrame = false
    f.preview = undefined
    f.phase = next
    f.elapsed = 0
    f.scene = ''
    samples = 0
    live = true
    controls.release()
  }
  function ride() {
    started = true
    change('ride')
    clock.rest = 0
    autopilot = null
    f.restart++
    f.s = createSim(
      {
        vehicle: save.vehicle,
        capacity: capacity(save),
        hazards: true,
        easyStart: true,
        lesson: !save.hintsSeen.includes('lesson-v2'),
        runNumber: save.arrivals + 1,
        seed: f.restart,
      },
      map,
    )
    Object.assign(lastPos, f.s)
    f.hint = ''
    f.hud = params.get('hud') !== '0'
    f.pay = 0
    f.best = false
    f.deposit = false
    f.events.length = 0
    hints = new Hints()
    hints.update(f)
  }
  function arrive() {
    Object.assign(f, finishRun(save, f.s))
    persist(save)
    change('ending')
    autopilot = null
  }
  const dispatch: Dispatch = (action, id) => {
    audio.unlock()
    switch (action) {
      case 'start':
        if (started) ride()
        else {
          started = true
          change('opening')
          f.restart++
          glide(f)
        }
        return
      case 'next':
        if (f.phase !== 'opening') return
        if (f.elapsed < 5) {
          f.elapsed = f.elapsed < 2.6 ? 2.6 : 5
          glide(f)
        } else if (f.elapsed <= 6.65 && !save.reducedMotion) f.elapsed = 6.66
        else ride()
        return
      case 'ride':
      case 'skip':
      case 'restart':
        ride()
        return
      case 'pause':
        if (f.phase === 'ride' || f.phase === 'countdown') change('pause')
        return
      case 'resume':
        change('countdown')
        return
      case 'shoo':
        controls.input.shooPressed = true
        return
      case 'dock': {
        const next = sceneFrame('dock', map, save, touch)
        change('dock')
        f.s = next.s
        f.restart++
        return
      }
      case 'buy':
        buy(save, id || '')
        f.s.options.vehicle = save.vehicle
        f.s.simit = f.s.options.capacity = capacity(save)
        break
      case 'mute':
        save.muted = !save.muted
        break
      case 'language':
        save.lang = save.lang === 'tr' ? 'en' : 'tr'
        break
      case 'motion':
        save.reducedMotion = !save.reducedMotion
        break
      case 'quality':
        reducedBuffer = false
        manualQuality = true
        save.quality = cycle[(cycle.indexOf(save.quality) + 1) % cycle.length]
        resize()
        break
      case 'reset':
        reducedBuffer = false
        manualQuality = false
        Object.assign(save, readSave(null, save.lang, touch, reduced))
        resize()
        ride()
        break
    }
    persist(save)
  }
  const controls = new Controls(
    canvas,
    (code) => {
      if (code === 'KeyM') {
        dispatch('mute')
        return true
      }
      if (f.phase === 'title') {
        if (code === 'Space' || code === 'Enter' || code === 'tap')
          dispatch('start')
        return true
      }
      if (f.phase === 'opening') {
        if (code === 'Space' || code === 'tap' || code === 'ArrowRight')
          dispatch('next')
        else if (code === 'Enter' || code === 'Escape') dispatch('skip')
        return true
      }
      if (
        code === 'KeyR' &&
        ['ride', 'result', 'pause', 'ending'].includes(f.phase)
      ) {
        ride()
        return true
      }
      if (f.phase === 'result' && (code === 'Space' || code === 'Enter')) {
        ride()
        return true
      }
      if (code === 'Escape' || code === 'KeyP') {
        dispatch(f.phase === 'pause' ? 'resume' : 'pause')
        return true
      }
      return f.phase !== 'ride'
    },
    () => {
      if (live && (f.phase === 'ride' || f.phase === 'countdown'))
        change('pause')
    },
  )
  // Render a landscape photograph independently of the phone orientation.
  const ui = createUI(canvas, dispatch, () => {
    const hud = f.hud
    const image = document.createElement('canvas')
    image.width = 1200
    image.height = 630
    try {
      f.hud = false
      renderer.setPixelRatio(1)
      renderer.setSize(1200, 630, false)
      camera.aspect = 1200 / 630
      camera.updateProjectionMatrix()
      renderScene()
      image.getContext('2d')!.drawImage(canvas, 0, 0)
    } finally {
      f.hud = hud
      cssWidth = cssHeight = 0
      resize()
      renderScene()
    }
    return image
  })
  function advance() {
    const s = f.s
    if (s.status !== 'riding') return
    const input = autopilot ? autopilot(s) : controls.forRide(s)
    lastPos.x = s.x
    lastPos.z = s.z
    lastPos.heading = s.heading
    lastPos.height = s.height
    const events = stepSim(s, input, dt)
    for (const e of events) f.events.push(e)
    controls.consume()
  }
  function renderScene() {
    renderer.info.reset()
    const speech = view(f)
    world(f, camera)
    renderSet(
      scene,
      camera,
      f.phase === 'result' ? 7 : f.phase === 'title' ? 9 : 5,
      f.phase === 'opening'
        ? 0.2
        : f.phase === 'ride' && !f.scene
          ? 0.43
          : 0.86,
      save.quality,
    )
    return speech
  }
  function draw(alpha = 1) {
    const s = f.s,
      x = s.x,
      z = s.z,
      h = s.height,
      a = s.heading
    if (alpha < 1 && f.phase === 'ride') {
      s.x = lastPos.x + (x - lastPos.x) * alpha
      s.z = lastPos.z + (z - lastPos.z) * alpha
      s.height = lastPos.height + (h - lastPos.height) * alpha
      s.heading = lastPos.heading + angle(a - lastPos.heading) * alpha
    }
    const speech = renderScene()
    s.x = x
    s.z = z
    s.height = h
    s.heading = a
    ui(f, speech)
    audio.update(f)
    f.events.length = 0
  }
  function update(delta: number) {
    let alpha = 1
    f.dt = f.phase === 'pause' ? 0 : delta
    f.time += f.dt
    if (f.phase === 'opening') {
      // Let the setting animate while the story waits on its reader.
      const stop =
        f.elapsed < 2.6
          ? 2.55
          : f.elapsed < 5
            ? 4.95
            : f.elapsed <= 6.65
              ? 6.65
              : 8
      f.elapsed = Math.min(stop, f.elapsed + f.dt)
      glide(f)
      if (f.elapsed >= 8) ride()
    } else f.elapsed += f.dt
    if (f.phase === 'ride') {
      f.lift = controls.read().lift
      f.steer = controls.input.steer
      alpha = clock.tick(delta * (autopilot ? 1 : hints.rate(f)), advance)
      if (f.s.status !== 'riding') arrive()
    } else if (f.phase === 'countdown' && f.elapsed >= 1.5) change('ride')
    else if (
      f.phase === 'ending' &&
      f.elapsed >= Math.max(2.1, 1.25 + f.s.simit * 0.12)
    )
      change('result')
    hints.update(f)
    draw(alpha)
  }
  function animate(now: number) {
    const ms = last ? now - last : 0
    last = now
    if (ms > 0 && ms < 1000) frames[samples++ % frames.length] = ms
    if (live) {
      if (
        !manualQuality &&
        (save.quality !== 'smooth' || (touch && !reducedBuffer)) &&
        (f.phase === 'ride' || f.phase === 'title') &&
        budget.observe(ms)
      ) {
        if (save.quality === 'smooth') reducedBuffer = true
        else save.quality = save.quality === 'high' ? 'balanced' : 'smooth'
        resize()
      }
      // Reuse the preserved canvas while paused. Guide, mute and language
      // controls still update. Resizes and quality changes invalidate it.
      if (f.phase === 'pause' && pausedFrame) {
        ui(f)
        audio.update(f)
      } else {
        update(Math.min(0.05, Math.max(0, ms / 1000)))
        pausedFrame = f.phase === 'pause'
      }
    } else draw()
    requestAnimationFrame(animate)
  }
  window.addEventListener('resize', () => {
    resize()
    draw()
  })
  function loadScene(name: string) {
    ready(false)
    controls.release()
    budget.reset()
    autopilot = null
    const restart = f.restart + 1
    Object.assign(f, sceneFrame(name, map, save, touch), {
      restart,
      preview: undefined,
    })
    if (params.get('hud') === '0') f.hud = false
    samples = 0
    live = f.scene === 'title'
    draw()
    ready(true)
  }
  const exportMode = sceneName === 'trailer'
  function setFrame(index: number) {
    Object.assign(f, trailerFrame(index, map, save))
    draw()
  }
  const debug = {
    ...(exportMode ? { setFrame, renderMusic } : {}),
    getState: () => {
      const { map: _, ...state } = f.s
      return {
        ...state,
        phase: f.phase,
        scene: f.scene,
        elapsed: f.elapsed,
        save,
        inputs: controls.read(),
        hint: f.hint,
        rate: hints.rate(f),
      }
    },
    stats,
    loadScene,
    runBot: (kind: BotKind, o: Partial<SimOptions> = {}) =>
      runBot(
        kind,
        { ...f.s.options, easyStart: false, lesson: false, ...o },
        map,
      ),
    playBot(kind: BotKind, skip = false) {
      if (f.phase !== 'ride' || !live) ride()
      f.s.lesson = undefined
      f.s.options.easyStart = f.s.options.lesson = false
      f.hint = ''
      autopilot = createBot(kind, f.s.options, map)
      if (skip) {
        while (f.s.status === 'riding' && f.s.time < 260) {
          advance()
          f.events.length = 0
        }
        if (f.s.status !== 'riding') {
          arrive()
          draw()
        }
      }
    },
  }
  Object.assign(window, { __GAME_DEBUG__: debug })
  if (params.get('hud') === '0') f.hud = false
  // Upload all reusable meshes once, even the late-run tables and hats.
  // A tiny scissor keeps the warm-up independent of viewport size.
  const hidden: T.Object3D[] = [],
    culled: T.Object3D[] = []
  scene.traverse((o) => {
    if (!o.visible) {
      hidden.push(o)
      o.visible = true
    }
    if (o.frustumCulled) {
      culled.push(o)
      o.frustumCulled = false
    }
  })
  renderer.setScissorTest(true)
  renderer.setScissor(0, 0, 1, 1)
  renderer.render(scene, camera)
  renderer.setScissorTest(false)
  hidden.forEach((o) => (o.visible = false))
  culled.forEach((o) => (o.frustumCulled = true))
  document.body.prepend(canvas)
  if (exportMode) setFrame(0)
  else draw()
  await document.fonts.ready
  boot.remove()
  ready(true)
  if (!exportMode) requestAnimationFrame(animate)
}
launch().catch((e) => {
  boot.textContent = copy[save.lang]['error.load']
  console.error(e)
})
