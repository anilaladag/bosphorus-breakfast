import { wakeAhead } from '../sim/water'
import { diveLead } from '../config'
import type { SimState } from '../sim/types'
import { words } from './format'
import { icon } from './icons'

export function heightCue(s: SimState) {
  if (s.caught || s.stall) return 'cruise'
  // Warn with enough time to let go before the foil breaches.
  if (s.vy > 0 && s.height + 0.2 * s.vy >= 1) return 'release'
  for (const d of s.dives)
    if (!d.done && d.at >= s.time && d.at - s.time <= diveLead)
      return s.height < 0.3 ? 'low' : 'down'
  if (wakeAhead(s, 40)) return s.height >= 0.6 ? 'high' : 'up'
  return 'cruise'
}

export function gaugeUI(el: HTMLElement, lang: 'en' | 'tr') {
  const t = words(lang)
  const label = el.querySelector('strong')!
  const reading = el.querySelector('small')!
  const needle = el.querySelector('i')!
  let previous = '',
    height = -1
  return (s: SimState) => {
    const next = heightCue(s)
    if (previous !== next) {
      previous = next
      el.dataset.cue = next
      label.innerHTML =
        next === 'cruise'
          ? ''
          : next === 'high' || next === 'low'
            ? icon('check')
            : icon('arrow')
      if (next === 'down' || next === 'up' || next === 'release')
        label.setAttribute('aria-label', t(`lift.${next}`))
      else label.removeAttribute('aria-label')
    }
    const value = Math.round(s.height * 100)
    if (value !== height) {
      height = value
      reading.textContent = value + ' cm'
      needle.style.bottom = value + '%'
      el.setAttribute('aria-valuenow', String(value))
    }
  }
}
