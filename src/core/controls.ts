import { courseFor } from '../sim/course'
import type { SimState } from '../sim/types'
import { angle, clamp } from '../config'
// Multipliers on the board's base turn rate. Keep drag slightly finer
// than the arrows and leave the automatic correction at its old strength.
const steeringGain = { keyboard: 1.12, arrow: 0.82, drag: 0.72 }

export class Controls {
  keys = new Set<string>()
  lifting = new Set<number>()
  steering = -1
  private turns = new Map<number, HTMLElement | null>()
  // Touch identifiers and pointer ids need not match. Native touches
  // keep their original target even when a thumb moves to the other arrow.
  private touches = new Map<number, HTMLElement>()
  private direction = 0
  private updateDirection() {
    this.direction = 0
    for (const button of this.turns.values()) {
      if (!button) continue
      button.classList.add('pressed')
      this.direction += Number(button.dataset.turn)
    }
  }
  private moved = false
  private assisted = false

  base = 0
  drag = 0
  input = { lift: false, liftPressed: false, steer: 0, shooPressed: false }
  release = () => {
    this.assisted = false
    this.keys.clear()
    if (this.lifting.size)
      document.querySelector('.up-button')?.classList.remove('pressed')
    this.lifting.clear()
    this.touches.clear()
    for (const button of this.turns.values())
      button?.classList.remove('pressed')
    this.turns.clear()
    this.direction = 0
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
        this.direction +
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
  // released touch, so it can never complete the lesson by itself.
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
      const i = Object.assign(this.drive, raw)
      i.steer *= steeringGain.keyboard
      return i
    }
    const turning = this.steering !== -1 || this.turns.size > 0
    // The first ride spans all gates. Restarting ends it even if the
    // player has yet to deliver breakfast and runNumber is still 1.
    const guide = s.options.lesson && (this.assisted || s.lesson === 'flags')
    if (!turning && !guide) return raw
    const i = Object.assign(this.drive, raw)
    if (turning)
      i.steer *= this.direction ? steeringGain.arrow : steeringGain.drag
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
    window.addEventListener('pagehide', blur)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) blur()
    })
    canvas.style.touchAction = 'none'
    canvas.oncontextmenu = (e) => e.preventDefault()
    const end = (id: number) => {
      this.touches.delete(id)
      const turn = this.turns.get(id)
      if (this.turns.delete(id)) {
        turn?.classList.remove('pressed')
        this.updateDirection()
        this.assisted = true
      }
      if (this.lifting.delete(id) && !this.lifting.size)
        document.querySelector('.up-button')?.classList.remove('pressed')
      if (id === this.steering) {
        this.assisted ||= this.moved
        this.steering = -1
        this.drag = 0
      }
    }
    const finish = (e: PointerEvent) => end(e.pointerId)
    window.addEventListener('pointerup', finish, true)
    window.addEventListener('pointercancel', finish, true)
    window.addEventListener('lostpointercapture', finish, true)

    // A system gesture can interrupt the pointer stream. Only clear
    // controls whose fingers have gone, preserving the other thumb.
    const reconcile = (event: TouchEvent) => {
      for (const [id, origin] of this.touches) {
        let held = false
        for (const touch of event.touches) {
          if (origin.contains(touch.target as Node)) {
            held = true
            break
          }
        }
        if (!held) end(id)
      }
    }
    window.addEventListener('touchend', reconcile, {
      capture: true,
      passive: true,
    })
    window.addEventListener('touchcancel', reconcile, {
      capture: true,
      passive: true,
    })
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && e.isPrimary)
        for (const id of this.touches.keys()) end(id)
      const up = (e.target as Element).closest<HTMLElement>('.up-button')
      const turn = (e.target as Element).closest<HTMLElement>('[data-turn]')
      if (!up && !turn && e.target !== canvas) return
      e.preventDefault()
      if (e.button !== 0 || action('tap')) return
      const owner = turn ?? up ?? canvas
      const id = e.pointerId
      end(id)
      owner.setPointerCapture(id)
      if (e.pointerType === 'touch') this.touches.set(id, owner)
      if (turn) {
        this.turns.set(id, turn)
        this.updateDirection()
      } else if (up || e.pointerType === 'mouse') {
        if (!this.read().lift) this.input.liftPressed = true
        this.lifting.add(id)
        up?.classList.add('pressed')
      } else if (this.steering === -1) {
        this.moved = false
        this.steering = id
        this.base = e.clientX
      }
    })
    window.addEventListener('pointermove', (e) => {
      const id = e.pointerId
      if (!e.buttons) {
        if (this.lifting.has(id) || this.turns.has(id) || this.steering === id)
          end(id)
        return
      }
      if (this.turns.has(id)) {
        // Pointer capture keeps delivering moves to the original arrow.
        // Follow the thumb across the pad, with neutral water outside it.
        const next =
          document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>('[data-turn]') ?? null
        const previous = this.turns.get(id)
        if (previous !== next) {
          previous?.classList.remove('pressed')
          this.turns.set(id, next)
          this.updateDirection()
        }
        return
      }
      if (this.steering !== id) return
      const dx = e.clientX - this.base
      this.drag = Math.sign(dx) * clamp((Math.abs(dx) - 6) / 84, 0, 1) || 0
      if (Math.abs(dx) >= 18) this.moved = true
    })
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), {
      passive: false,
    })
  }
}
