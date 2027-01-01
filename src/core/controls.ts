import { courseFor } from '../sim/course'
import type { SimState } from '../sim/types'
import { angle, clamp } from '../config'
export class Controls {
  keys = new Set<string>()
  lifting = new Set<number>()
  steering = -1
  turns = 0
  private moved = false
  private assisted = false

  base = 0
  drag = 0
  input = { lift: false, liftPressed: false, steer: 0, shooPressed: false }
  release = () => {
    this.assisted = false
    this.keys.clear()
    this.lifting.clear()
    this.steering = -1
    this.drag = 0
    Object.assign(this.input, {
      lift: false,
      liftPressed: false,
      steer: 0,
      shooPressed: false,
    })
  }
  read() {
    const k = this.keys,
      i = this.input
    i.steer = clamp(
      this.drag +
        Number(k.has('KeyD') || k.has('ArrowRight')) -
        Number(k.has('KeyA') || k.has('ArrowLeft')),
      -1,
      1,
    )
    i.lift = !!(
      this.lifting.size ||
      k.has('KeyW') ||
      k.has('ArrowUp') ||
      k.has('Space')
    )
    return i
  }
  // Keep the raw input for lessons. Apply turn assistance only to a
  // released drag, so it can never complete the lesson by itself.
  private drive = { ...this.input }
  forRide(s: SimState) {
    const raw = this.read()
    if (
      this.keys.has('KeyA') ||
      this.keys.has('KeyD') ||
      this.keys.has('ArrowLeft') ||
      this.keys.has('ArrowRight')
    ) {
      this.assisted = false
      return raw
    }
    if (this.steering === -1 && !this.assisted && s.lesson !== 'flags')
      return raw
    const i = Object.assign(this.drive, raw)
    if (this.steering !== -1) i.steer *= 0.39
    else {
      const g = courseFor(s.options.runNumber).gates[s.nextGate]
      if (g) {
        const bearing = Math.atan2(
          g.side - s.side,
          Math.max(10, g.along - s.along),
        )
        i.steer = clamp(1.65 * angle(s.heading - bearing), -0.42, 0.42)
      }
    }
    return i
  }
  consume() {
    this.input.shooPressed = this.input.liftPressed = false
  }
  constructor(
    canvas: HTMLCanvasElement,
    action: (code: string) => boolean,
    pause: () => void,
  ) {
    window.addEventListener('keydown', (e) => {
      if (
        e.target instanceof HTMLButtonElement &&
        (e.code === 'Enter' || e.code === 'Space')
      )
        return
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      if (e.repeat || action(e.code)) return
      if (['Space', 'KeyW', 'ArrowUp'].includes(e.code) && !this.read().lift)
        this.input.liftPressed = true
      if (e.code === 'KeyE' || e.code === 'KeyF') this.input.shooPressed = true
      this.keys.add(e.code)
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    const blur = () => {
      this.release()
      pause()
    }
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) blur()
    })
    canvas.style.touchAction = 'none'
    canvas.oncontextmenu = (e) => e.preventDefault()
    window.addEventListener('pointerdown', (e) => {
      const up = (e.target as Element).closest?.('.up-button')
      if (!up && e.target !== canvas) return
      e.preventDefault()
      if (e.button !== 0 || action('tap')) return
      const owner = up ?? canvas
      owner.setPointerCapture(e.pointerId)
      if (up || e.pointerType === 'mouse') {
        if (!this.read().lift) this.input.liftPressed = true
        this.lifting.add(e.pointerId)
        up?.classList.add('pressed')
      } else if (this.steering === -1) {
        this.moved = false
        this.steering = e.pointerId
        this.base = e.clientX
      }
    })
    canvas.onpointermove = (e) => {
      if (this.steering !== e.pointerId) return
      const dx = e.clientX - this.base
      this.drag = Math.sign(dx) * clamp((Math.abs(dx) - 6) / 84, 0, 1) || 0
      if (!this.moved && Math.abs(dx) >= 18) {
        this.turns++
        this.moved = true
      }
    }
    const end = (e: PointerEvent) => {
      if (this.lifting.delete(e.pointerId) && !this.lifting.size)
        document.querySelector('.up-button')?.classList.remove('pressed')
      if (e.pointerId === this.steering) {
        this.assisted ||= this.moved
        this.steering = -1
        this.drag = 0
      }
    }
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    window.addEventListener('lostpointercapture', end)
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), {
      passive: false,
    })
  }
}
