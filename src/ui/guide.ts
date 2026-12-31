import { words } from './format'
import { icon } from './icons'

// Ticket illustrations use the same signals as the course.
const drawings = [
  `<path d="M4 34h56" stroke="#15a5b7" stroke-width="4"/>
    <path d="M9 33V6l13 6-13 5M55 33V6l-13 6 13 5" fill="#ffbd33"/>
    <circle cx="32" cy="19" r="11" fill="#ffcb4a"/><circle cx="32" cy="19" r="7" fill="#fffcf2" stroke="none"/>
    <path d="m32 11 2 6 5 2-5 2-2 6-2-6-5-2 5-2z" fill="#143d71" stroke="none"/>`,
  `<path d="M13 27 5 12l17 6 8-8 11 3-7 5q13 1 14 7l12 3-12 4H24z" fill="white"/>
    <path d="M21 24 10 5l16 5 12 15" fill="#dceaf5"/>
    <path d="m11 7 8 6-3-6z" fill="#193769"/>
    <circle cx="43" cy="25" r="2" fill="#123562" stroke="none"/>
    <path d="m48 25 12 3-12 4z" fill="#ffb632" />
    <path d="M17 29v8m-4-4 4 4 4-4" stroke="#cb3540" stroke-width="3"/>`,
  `<path d="M5 26q6 6 13 0t14 0 14 0 13 0v8q-6 6-13 0t-14 0-14 0-13 0z" fill="#3bdccc"/>
    <path d="M8 16q24-23 48 0" stroke-dasharray="3 5"/>
    <path d="m22 14 19-4q-1 6-17 7z" fill="#ffbd33"/>
    <path d="M33 16v5" stroke-width="3"/>`,
]
function phone(left: boolean) {
  return `<svg viewBox="0 0 52 30" aria-hidden="true"><rect x="1" y="1" width="50" height="28" rx="6" fill="#12396f"/><rect x="${left ? 4 : 27}" y="4" width="21" height="22" rx="3" fill="#74f2d6"/>${left ? '<path d="M7 15h15m-4-4 4 4-4 4m-7-8-4 4 4 4" stroke="#102d60" fill="none" stroke-width="2"/>' : '<circle cx="37.5" cy="15" r="5" fill="#12396f"/>'}</svg>`
}
export function instructions(lang: 'tr' | 'en', touch: boolean) {
  const t = words(lang)
  const space = '<kbd>' + t('guide.space') + '</kbd>'
  const rows = [
    [
      touch ? phone(true) : '<kbd>A</kbd><kbd>D</kbd>',
      t(touch ? 'guide.drag' : 'guide.steer'),
    ],
    [touch ? phone(false) : space, t(touch ? 'guide.holdTouch' : 'guide.hold')],
    [
      touch ? icon('hand') : '<kbd>E</kbd><kbd>F</kbd>',
      t(touch ? 'guide.palm' : 'guide.wave'),
    ],
    [touch ? phone(false) : space, t(touch ? 'guide.lineTouch' : 'guide.line')],
  ]
  const tips = [t('guide.flags'), t('guide.gulls'), t('guide.wake')]
  return `<div class="lesson">
    <ul class="moves">${rows.map(([symbol, action]) => `<li><b>${symbol}</b><span>${action}</span></li>`).join('')}</ul>
    <ul class="tips">${tips.map((tip, i) => `<li><svg aria-hidden="true" viewBox="0 0 64 42" fill="none" stroke="#113773" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${drawings[i]}</svg><span>${tip}</span></li>`).join('')}</ul>
  </div>`
}
