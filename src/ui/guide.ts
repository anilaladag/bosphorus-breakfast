import { words } from './format'
import { icon } from './icons'

// Ticket illustrations use the same signals as the course.
const drawings = [
  `<path d="M4 34h56" stroke="#15a5b7" stroke-width="4"/>
    <path d="M9 33V6l13 6-13 5M55 33V6l-13 6 13 5" fill="#ffbd33"/>
    <path d="M10 7Q32 13 54 7" stroke="#143d71"/><path d="m21 9 3 6 3-5m2 0 3 6 3-6m2 0 3 5 3-6" fill="#ffcb4a"/>
    <path d="m24 31 8-6 8 6m-16-6 8-6 8 6" stroke="#143d71" stroke-width="3"/>`,
  `<path d="M13 27 5 12l17 6 8-8 11 3-7 5q13 1 14 7l12 3-12 4H24z" fill="white"/>
    <path d="M21 24 10 5l16 5 12 15" fill="#dceaf5"/>
    <path d="m11 7 8 6-3-6z" fill="#193769"/>
    <circle cx="43" cy="25" r="2" fill="#123562" stroke="none"/>
    <path d="m48 25 12 3-12 4z" fill="#ffb632" />
    <path d="M17 29v8m-4-4 4 4 4-4" stroke="#cb3540" stroke-width="3"/>`,
]
export function instructions(lang: 'en' | 'tr', touch: boolean) {
  const t = words(lang)
  const pic = (i: number) =>
    `<svg viewBox="0 0 64 42" fill="none" stroke="#113773" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${drawings[i]}</svg>`
  const rows = [
    [
      touch ? icon('arrow') : '<kbd>' + t('guide.space') + '</kbd>',
      t(touch ? 'hint.riseTouch' : 'hint.rise'),
    ],
    [
      touch
        ? '<svg viewBox="0 0 54 28" stroke="currentColor" fill="none" stroke-width="3"><path d="M10 6 2 14l8 8m34-16 8 8-8 8M2 14h12m26 0h12"/><circle cx="27" cy="14" r="9"/></svg>'
        : '<kbd>A</kbd><kbd>D</kbd>',
      t(touch ? 'hint.steerTouch' : 'hint.steer'),
    ],
    [pic(0), t('open.gates')],
    [pic(1), t(touch ? 'hint.gullTouch' : 'hint.gull')],
  ]
  return `<ol class="pictures">${rows.map(([art, line], i) => `<li><b aria-hidden="true">${i + 1}</b><i aria-hidden="true">${art}</i><span>${line}</span></li>`).join('')}</ol>`
}
