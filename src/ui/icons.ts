// Single-color controls. Inherit text color for good contrast on every surface.
const paths = {
  alert: '<path d="M12 2 1 21h22Z M12 9v5m0 3v.1"/>',
  hook: '<path d="M16 2v14a6 6 0 1 1-12 0v-6l5 5"/><circle cx="16" cy="4" r="2"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .6m-4 3 4 .6m6-3.6 4-.6m-4 4.2 4-.6"/>',
  hand: '<g stroke-width="1.6"><path d="M6 14 5 8a1.45 1.45 0 0 1 2.85-.5L9 12 7.8 5.8a1.45 1.45 0 0 1 2.85-.5L12 11l-.7-7a1.5 1.5 0 0 1 3-.25l.9 7 .35-5a1.4 1.4 0 0 1 2.8.2L18 14l2-2a1.5 1.5 0 0 1 2 2l-4 5c-4 5-11 3-12-5Z"/><path d="M2 10q-1 5 2 9M19 2q3 2 3 5"/></g>',
  play: '<path d="M6 3 21 12 6 21Z" fill="currentColor"/>',
  replay: '<path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3q-8 9 0 18 8-9 0-18Z"/>',
  on: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
  off: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m0-5-5 5"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  share: '<path d="M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7"/>',
  dock: '<circle cx="12" cy="5" r="3"/><path d="M12 8v13M8 10h8M3 14q1 6 9 7 8-1 9-7M3 17v-3l3 1m15 2v-3l-3 1"/>',
  arrow: '<path d="M12 20V4m-7 7 7-7 7 7" stroke-width="3.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v4h1"/>',
  foam: '<path d="M2 10q2 2 5 0t5 0 5 0 5 0M2 15q2 2 5 0t5 0 5 0 5 0"/>',
}
export function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}

// A braided sesame ring, built once and reused at every resolution.
function bake() {
  let spiral = ''
  for (let i = 0; i < 12; i++) {
    spiral += `<g transform="rotate(${30 * i} 32 32)">
      <path d="M25 4q11 2 12 13" fill="none" stroke="#984420" stroke-width="3"/>
      <path d="M27 4q10 1 11 11" fill="none" stroke="#f7ad49" stroke-width="2"/>
      <g fill="#ffe2a1" transform="translate(${i % 2} 0)">
        <ellipse cx="31" cy="10" rx="2.3" ry="1" transform="rotate(30 31 10)"/>
        <ellipse cx="35" cy="5.5" rx="1" ry="1.8" transform="rotate(-20 35 5.5)"/>
        <ellipse cx="30" cy="14" rx="2.1" ry="1" transform="rotate(-28 30 14)"/>
        <ellipse cx="26" cy="8" rx="1.8" ry="1" transform="rotate(55 26 8)"/>
      </g>
    </g>`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="33" r="22" stroke="#552916" stroke-width="19"/>
    <circle cx="32" cy="31" r="22" stroke="#ae5825" stroke-width="16"/>
    <circle cx="32" cy="31" r="23" stroke="#e58e37" stroke-width="12"/>
    ${spiral}</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}
const simit = bake()
export const ring = `<img class="simit" src="${simit}" alt="" draggable="false"/>`

export const tea = `<svg class="tea" viewBox="0 0 64 80" aria-hidden="true">
  <g class="steam" fill="none" stroke="#fff6df" stroke-width="3.5" stroke-linecap="round">
    <path d="M22 20q-5-3 0-7t-1-7M32 20q-5-4 0-9t-1-8M42 20q-5-3 0-7t-1-7"/>
  </g>
  <ellipse cx="32" cy="69" rx="30" ry="8" fill="#f6f1e4" stroke="#10262b" stroke-width="2"/>
  <ellipse cx="32" cy="69" rx="24" ry="5" fill="none" stroke="#c55a27" stroke-width="2"/>
  <path d="M11 25Q32 20 53 25C52 38 44 42 49 54Q57 72 32 72T15 54C20 42 12 38 11 25Z" stroke="#10262b" stroke-width="3" fill="#e6edef"/>
  <path class="liquid" d="M15 32H49C44 43 44 47 47 55Q54 69 32 69T17 55C20 47 20 43 15 32Z" fill="#7d2919"/>
  <path class="liquid" d="M16 33H48Q44 40 45 48H19Q20 40 16 33" fill="#b3401e"/>
  <ellipse cx="32" cy="33" rx="17.5" ry="3" fill="#db7329" class="liquid"/>
  <path d="M17 28Q23 42 22 48M20 56Q17 61 22 64" stroke="white" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M12 26Q32 31 52 26" stroke="#d3ac54" stroke-width="2" fill="none"/>
</svg>`

function jacket(body: string, sleeve: string, trim: string, stripes = '') {
  return `<path fill="${sleeve}" stroke="#172f56" stroke-width="1.5" d="M21 4 11 8 6 18l9 4 4-7 22 1 4 6 9-4-6-11-10-3Z"/>
    <path fill="${body}" stroke="#172f56" stroke-width="1.5" d="M24 3q6 5 12 0l5 2v23H19V5Z"/>${stripes}
    <path d="M19 26h22M24 4q6 10 12 0" stroke="${trim}" stroke-width="3" fill="none"/> `
}
function basket(rim: string) {
  return `<path d="M4 15q26 6 52 0l-5 10q-21 7-42 0Z" fill="${rim}" stroke="#512d21" stroke-width="1.6"/>
    <ellipse cx="30" cy="15" rx="26" ry="6" fill="#ffdb84" stroke="#753715"/>
    <g stroke="#b1551a" stroke-width="4" fill="none"><ellipse cx="21" cy="14" rx="10" ry="4"/><ellipse cx="39" cy="14" rx="10" ry="4"/><ellipse cx="30" cy="8" rx="10" ry="4"/></g>`
}
function spray(color: string) {
  return `<path d="M5 21Q17 24 28 11T55 8Q42 9 39 18T5 21Z" fill="${color}" stroke="#1b5574" stroke-width="1.6"/><circle cx="19" cy="10" r="3" fill="${color}" stroke="#1b5574"/><path d="M28 26q10 0 19-8" stroke="${color}" stroke-width="3"/>`
}
const options = {
  moda: jacket(
    '#214ab1',
    '#fff5e2',
    '#ffb639',
    '<circle fill="#ffb639" cx="30" cy="17" r="6" stroke="#fff"/><path d="m25 16 5 3 5-3" stroke="#163775" stroke-width="2" fill="none"/>',
  ),
  sailor: jacket(
    '#fffcde',
    '#fffce4',
    '#ed433e',
    '<path d="M20 12h20M20 17h20M20 22h20" stroke="#1a3553" stroke-width="3"/>',
  ),
  wind: jacket(
    '#ffba2c',
    '#ffba2c',
    '#162d49',
    '<path d="M20 19h20" stroke="#fff" stroke-width="4"/><path d="M30 7v21" stroke="#132647" stroke-width="2"/>',
  ),
  wood: basket('#ac5627'),
  copper: basket('#e67d40'),
  brass: basket('#ffbf21'),
  foam: spray('#eefbff'),
  rose: spray('#ff85b2'),
  mint: spray('#41e5bb'),
  foil: '<path d="M29 17v12m-9 0h18" stroke="#66e2d4" stroke-width="3"/><path fill="#f6f1e4" d="M3 13q32 3 54-6l-7 9q-17 5-44 1Z"/><path fill="#e2a545" d="M3 13q32 3 54-6l-7 4Q30 18 3 15Z"/>',
  kalkan:
    '<path d="M5 12h49l-7 11H12Z" fill="#214cb3" stroke="#112342"/><path d="M6 16h48M11 23h36" stroke="#fff0cd" stroke-width="4"/><path d="M22 12 29 6h9l7 6Z" fill="#15335a"/><path d="M11 12h36" stroke="#ffce53" stroke-width="3"/>',
  simsek:
    '<path d="M5 6 18 15h8l6-9 23 10-9 8H11Z" fill="#e93630" stroke="#53172a"/><path d="M8 19h41" stroke="#ffdd87" stroke-width="3"/><path d="M2 6h16" stroke="#263659" stroke-width="3"/>',
  jetski:
    '<path fill="#66e2d4" d="M2 18q11-4 19-1l11-9q14 1 24 9l-7 9H12Z"/><path fill="#f6f1e4" d="m3 20 44-2 9-3-7 9H10Z"/><path stroke="#f6f1e4" stroke-width="3" fill="none" d="m33 14-3-9h-6"/>',
  fisherman:
    '<path fill="#b3401e" d="M12 20Q16 2 30 6Q46 2 48 20Z"/><rect x="9" y="17" width="42" height="10" rx="4" fill="#e76a45"/><path stroke="#f6f1e4" stroke-width="2" d="M9 21h42"/>',
  straw:
    '<ellipse cx="30" cy="23" rx="28" ry="6" fill="#e2a545"/><path fill="#f8d07a" d="M14 22 18 6q12-5 24 0l4 16Z"/><path stroke="#b3401e" stroke-width="5" d="M15 18h30"/>',
  none: '<path fill="#543932" d="M10 24Q5 13 14 12q0-7 8-6Q31 1 37 6q8-1 9 7 8 5 1 12l-4-8q-11 5-25 0l-5 8Z"/><path stroke="#66e2d4" stroke-width="3" d="M13 29 46 3"/>',
}
export function swatch(id: string) {
  const color =
    id === 'sesame' ? '#e2a545' : id === 'tulip' ? '#dd5845' : '#66e2d4'
  const art =
    id in options
      ? options[id as keyof typeof options]
      : `<path d="M3 10Q35 0 56 15q-13 14-53 8Z" fill="${color}" stroke="#f6f1e4" stroke-width="2"/><path d="M32 7v17m6-16v15" stroke="#f6f1e4" stroke-width="3"/>`
  return `<svg aria-hidden="true" class="swatch" viewBox="0 0 60 32">${art}</svg>`
}
