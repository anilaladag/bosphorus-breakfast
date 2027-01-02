import type { Frame } from '../core/frame'
import { words, type Label } from './format'
import { icon, ring } from './icons'

const finger =
  '<svg viewBox="0 0 36 40" fill="#ffda97" stroke="#102b51" stroke-width="2.2" aria-hidden="true"><circle cx="14" cy="8" r="7" fill="#70ebd3" stroke="white"/><path d="M12 35 3 23q-1-5 4-4l4 4V9q3-6 6 0v8q2-4 6 0 3-2 5 2 5 0 4 5l-3 11z"/><path fill="#28b9ad" d="M11 34h19v5H11z"/></svg>'
export function teach(f: Frame) {
  const k = f.hint
  if (!k) return ''
  const t = words(f.save.lang)
  const turn = k.startsWith('hint.steer')
  const up = k.startsWith('hint.rise') || k.startsWith('hint.balance')
  const flags = k === 'open.gates'
  const gull = k.startsWith('hint.gull')
  const key = turn ? 'A D' : up ? t('guide.space') : '↑'
  const image =
    up || turn || flags
      ? f.touch
        ? finger
        : '<kbd>' + key + '</kbd>'
      : k === 'hint.gullsEat' || k === 'hint.simit'
        ? ring
        : icon(
            gull
              ? 'hand'
              : k === 'hint.wake'
                ? 'foam'
                : k === 'hint.finish' || k === 'hint.current'
                  ? 'arrow'
                  : k.startsWith('hint.line')
                    ? 'hook'
                    : k === 'hint.release'
                      ? 'arrow'
                      : 'alert',
          )
  const motion = turn
    ? 'slide'
    : up
      ? 'hold'
      : flags
        ? 'through'
        : k === 'hint.release'
          ? 'down'
          : k === 'hint.current' || k === 'hint.finish'
            ? 'right'
            : ''
  return (
    '<b class="' +
    motion +
    '" aria-hidden="true">' +
    image +
    '</b><span>' +
    t(k as Label, { n: 4 - f.s.presses }) +
    '</span>'
  )
}
