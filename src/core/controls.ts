import { clamp } from '../config'
export class Controls {
  keys = new Set<string>()
  right = new Set<number>()
  left = -1
  base = 0
  drag = 0
  input = { lift: false, liftPressed: false, steer: 0, throwPressed: false }
  release = () => {
    this.keys.clear()
    this.right.clear()
    this.left = -1
    this.drag = 0
    Object.assign(this.input, {
      lift: false,
      liftPressed: false,
      steer: 0,
      throwPressed: false,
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
      this.right.size ||
      k.has('KeyW') ||
      k.has('ArrowUp') ||
      k.has('Space')
    )
    return i
  }
  consume() {
    this.input.throwPressed = this.input.liftPressed = false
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
      if (e.code === 'KeyE' || e.code === 'KeyF') this.input.throwPressed = true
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
    canvas.onpointerdown = (e) => {
      e.preventDefault()
      if (e.button !== 0 || action('tap')) return
      canvas.setPointerCapture(e.pointerId)
      if (e.pointerType === 'mouse' || e.clientX >= innerWidth / 2) {
        if (!this.read().lift) this.input.liftPressed = true
        this.right.add(e.pointerId)
      } else if (this.left === -1) {
        this.left = e.pointerId
        this.base = e.clientX
      }
    }
    canvas.onpointermove = (e) => {
      if (this.left === e.pointerId)
        this.drag = clamp((e.clientX - this.base) / 60, -1, 1)
    }
    canvas.onpointerup = (e) => {
      this.right.delete(e.pointerId)
      if (e.pointerId === this.left) {
        this.left = -1
        this.drag = 0
      }
    }
    canvas.onpointercancel = this.release
    window.addEventListener('touchcancel', this.release)
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), {
      passive: false,
    })
  }
}
