import { instructions } from './guide'
import { RideChat, type SpeechPosition } from '../core/chatter'
import { shooDelay, diveLead } from '../config'
import { gaugeUI } from './guidance'
import { courseFor } from '../sim/course'
import type { Action, Dispatch, Frame } from '../core/frame'
import { icon, ring, swatch, tea } from './icons'
import { clock, headingTo, mood, words, type Label } from './format'
import { share } from './share'
import './style.css'
import { stamp } from './ticket'

type Click = Action | 'guide' | 'share' | 'credits' | 'dismiss' | 'confirm'
type Overlay = 'guide' | 'credits' | 'confirm' | ''
function button(
  action: Click,
  label: string,
  content: string,
  css = '',
  extra = '',
) {
  return `<button type="button" class="${css}" aria-label="${label}" data-action="${action}" ${extra}>${content}</button>`
}
function guideButton(f: Frame) {
  const label = words(f.save.lang)('guide.title')
  return button(
    'guide',
    label,
    icon('book') + label,
    'guide-link',
    'aria-haspopup="dialog"',
  )
}
function title(f: Frame) {
  const t = words(f.save.lang)
  const start = t(f.touch ? 'title.startTouch' : 'title.start')
  const [first, last] = t('app.name').split(' ')
  const word = first.replace('o', `<span class="title-ring">o${ring}</span>`)
  return `<main class="intro">
    <h1>${word}<br/><span class="gold">${last}</span></h1>
    <p>${t('title.tagline')}</p>
    <div class="title-actions">${button('start', start, '<span class="stub">' + icon('play') + '</span>' + start + stamp, 'primary start')}${guideButton(f)}</div>
  </main>
  <nav class="tools">
    ${button('language', t('pause.language'), icon('globe') + t('pause.language'))}
    ${button('mute', t('pause.sound'), icon(f.save.muted ? 'off' : 'on'), 'sound', `aria-pressed="${!f.save.muted}"`)}
    ${button('credits', t('credits.title'), icon('info') + t('pause.credits'))}
  </nav>`
}
function overlay(f: Frame, mode: Overlay) {
  const t = words(f.save.lang)
  if (mode === 'guide') {
    const paused = f.phase === 'pause'
    const play = t(paused ? 'pause.resume' : 'guide.start')
    return `<div class="guide-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="guide-title" aria-describedby="guide-goal" class="panel center guide">
      <div class="pair"><h2 id="guide-title">${icon('book')}${t('guide.title')}</h2>${button('dismiss', t('guide.close'), icon('close'))}</div>
      <div id="guide-goal">${ring}${t('guide.goal')}</div>
      ${instructions(f.save.lang, f.touch)}
      <div class="pair guide-footer"><span>${f.touch ? icon('pause') : '<kbd>Esc</kbd>'}${t('guide.pause')}</span>${button(paused ? 'resume' : 'start', play, icon('play') + play, 'primary')}</div>
    </section></div>`
  }
  if (mode === 'credits')
    return `<section role="dialog" aria-modal="true" aria-labelledby="credits-title" class="panel center credits">
    <div class="pair"><h2 id="credits-title">${t('credits.title')}</h2>${button('dismiss', t('credits.title'), icon('close'))}</div>
    <p>${t('credits.map')}</p><p>${t('credits.terrain')}</p><p>${t('credits.assets')}</p><p>${t('credits.made')}</p>
  </section>`
  return `<section role="alertdialog" aria-modal="true" class="panel center confirm">
    <h2>${t('pause.resetConfirm')}</h2>
    <div class="actions">${button('dismiss', t('pause.no'), t('pause.no'), 'primary')}${button('reset', t('pause.yes'), t('pause.yes'))}</div>
  </section>`
}
function opening(f: Frame, shot: number) {
  const t = words(f.save.lang)
  let content = ''
  if (shot === 1)
    content = `<div class="phone">${tea}<div><strong>${t('phone.name')}</strong><br/>${t('phone.text')}</div></div>`
  if (shot === 2) content = `<h2 class="caption">${t('open.bridge')}</h2>`
  if (shot === 4) return ''
  if (shot === 3)
    content = '<div class="route-tip">' + t('open.gates') + '</div>'
  const next = t(shot === 3 ? 'open.launch' : 'open.next')
  return `${content}<div class="story-actions"><span class="steps" aria-hidden="true">${[1, 2, 3].map((i) => '<i class="' + (shot === i ? 'here' : '') + '"></i>').join('')}</span>
    ${button('next', next, (f.touch ? '' : '<kbd>SPACE</kbd>') + next + icon('play'), 'primary')}
  </div>${button('skip', t('open.skip'), t('open.skip') + (f.touch ? '' : '<kbd>↵</kbd>'), 'skip')}`
}
function routeName(f: Frame, run: number) {
  const { id } = courseFor(run)
  return '0' + id + ' · ' + words(f.save.lang)(('route.' + id) as Label)
}
function hud(f: Frame) {
  const t = words(f.save.lang)
  return `<div class="manifest">
      <div class="cargo" role="img">${('<span>' + ring + '</span>').repeat(12)}</div>
      <div class="points">
        <div class="route-name">${routeName(f, f.s.options.runNumber)}</div><em></em>
        <strong></strong><small></small>
      </div>
      <div class="message" role="status" hidden>${tea}<span></span></div>
    </div>
    <div class="foil-height${f.scene === 'gulls' ? ' side-view' : ''}" role="meter" aria-label="${t('lift.height')}" aria-valuemin="0" aria-valuemax="100">
      <b></b><i></i><strong></strong>${icon('foam')}
    </div>
    <div class="compass">${icon('arrow')}<span></span>
      <div class="gate-flash" role="status"></div>
    </div>
    <div class="instruments">
      <div class="clock">${tea}<span aria-label="${t('hud.time')}" class="seconds"></span>
        <span aria-label="${t('hud.money')}" class="money">₺${f.save.money}</span>
      </div>
      ${f.touch ? button('pause', t('hud.pause'), icon('pause'), 'pause-button') : ''}
      <div class="speed" aria-label="${t('hud.speed')}">
        <svg viewBox="0 0 48 32" aria-hidden="true" fill="none" stroke-linecap="round">
          <path d="M4 26a20 20 0 0 1 40 0" stroke="#6687ac" stroke-width="6"/>
          <path class="sweep" d="M4 26a20 20 0 0 1 40 0" stroke="currentColor" stroke-width="6" pathLength="90" stroke-dasharray="90"/>
          <path d="M10 26h2m2-10 1.5 1.5M24 12v2m10 2-1.5 1.5M38 26h-2" stroke="#fff" stroke-width="2"/>
          <path class="needle" d="M24 26V9" stroke="#ffb33c" stroke-width="4"/>
          <circle cx="24" cy="26" r="4" fill="#fff"/>
        </svg>
        <b></b>${t('hud.unit')}
      </div>
    </div>
    <div class="hint" role="status"></div>
    ${f.touch ? button('shoo', t('hud.shoo'), icon('hand'), 'shoo') : '<div class="shoo key">' + icon('hand') + '<kbd>E</kbd></div>'}`
}
function result(f: Frame) {
  const t = words(f.save.lang)
  const n = f.s.simit
  const pay = t(
    f.deposit
      ? 'result.deposit'
      : f.pay > n * 20
        ? 'result.payTea'
        : 'result.pay',
    { total: f.pay },
  )
  return `<section class="panel result">
    <h2>${t(mood(n), { n })}</h2>
    ${n && f.s.gullsOnTray ? '<p>' + t('mood.gull') + '</p>' : ''}
    <div class="score"><strong>${ring}${t('result.simit', { n })}</strong>
    <span>${t('result.time', { time: clock(f.s.time) })}</span>${f.best ? '<b>' + t('result.best') + '</b>' : ''}</div>
    ${f.scene ? '' : `<div class="gate-summary"><b>${t('slalom.points', { n: f.s.points })}</b> · ${t('slalom.gates', { n: f.s.gatesHit })} · ${t('slalom.record', { n: f.save.bestPoints })}</div>`}
    <p class="earned">${pay}</p>
    ${f.scene ? '' : `<div class="route-next">${t(f.s.status === 'arrived' ? 'route.next' : 'route.again')} <b>${routeName(f, f.save.arrivals + 1)}</b></div>`}
    <div class="actions">
      ${button('restart', t('result.again'), icon('replay') + t('result.again'), 'primary')}
      ${button('share', t('result.share'), icon('share') + t('result.share'))}
      ${button('dock', t('result.dock'), icon('dock') + t('result.dock'))}
    </div>
    <div role="status" class="saved"></div>
  </section><div class="reply" role="status" hidden></div>`
}
function pause(f: Frame) {
  const t = words(f.save.lang)
  const s = f.save
  return `<section class="panel center pause">
    <div class="pair"><h2>${t('pause.title')}</h2>${guideButton(f)}</div>
    <div class="actions">
      ${button('resume', t('pause.resume'), icon('play') + t('pause.resume'), 'primary')}
      ${button('restart', t('pause.restart'), icon('replay') + t('pause.restart'))}
    </div>
    <div class="choices">
      ${button('mute', t('pause.sound'), t('pause.sound') + icon(s.muted ? 'off' : 'on'), '', `aria-pressed="${!s.muted}"`)}
      ${button('quality', t('pause.quality'), t('pause.quality') + '<b>' + t(('quality.' + s.quality) as Label) + '</b>')}
      ${button('motion', t('pause.motion'), t('pause.motion') + `<span class="tick">${s.reducedMotion ? icon('check') : ''}</span>`, '', `aria-pressed="${s.reducedMotion}"`)}
      ${button('language', t('pause.language'), t('pause.language') + icon('globe'))}
      ${button('credits', t('pause.credits'), t('pause.credits') + icon('info'))}
      ${button('confirm', t('pause.reset'), t('pause.reset') + icon('replay'))}
    </div>
  </section>`
}
const lists = {
  vehicle: ['foil', 'jetski'],
  board: ['sesame', 'tulip', 'ferry'],
  hat: ['none', 'fisherman', 'straw'],
} as const
function dock(f: Frame) {
  const t = words(f.save.lang)
  const s = f.save
  let rows = ''
  for (const group of Object.keys(lists) as Array<keyof typeof lists>) {
    const options = lists[group]
      .map((id) => {
        const price = id === 'jetski' ? 800 : 150
        const selected = s[group] === id
        const owned = selected || s.owned.includes(id) || id === lists[group][0]
        const disabled = !owned && s.money < price
        const name = t((group + '.' + id) as Label)
        const info = selected
          ? t('dock.selected')
          : owned
            ? t('dock.owned')
            : disabled
              ? t('dock.missing', { n: price - s.money })
              : t('dock.buy', { price })
        return button(
          'buy',
          name + ' · ' + info,
          `${swatch(id)}<span>${name}</span><small>${selected ? icon('check') : ''}${info}</small>`,
          selected ? 'equipped' : !owned && !disabled ? 'available' : '',
          `data-id="${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}`,
        )
      })
      .join('')
    rows += `<div class="shop-row"><h3>${t(('dock.' + group) as Label)}</h3><div class="actions">${options}</div></div>`
  }
  return `<section class="panel dock">
    <div class="pair"><h2>${stamp}${t('dock.title')}</h2><strong class="balance">₺${s.money}</strong></div>
    ${rows}
    <p>${t(s.vehicle === 'foil' ? 'vehicle.foilNote' : 'vehicle.jetskiNote')}</p>
    ${button('ride', t('dock.ride'), icon('play') + t('dock.ride'), 'primary')}
  </section>`
}

export function createUI(
  canvas: HTMLCanvasElement,
  dispatch: Dispatch,
  photo: () => HTMLCanvasElement = () => canvas,
) {
  const root = document.createElement('div')
  root.id = 'game-ui'
  document.body.append(root)
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!
  let mode: Overlay = ''
  let frame: Frame
  let phase = '',
    lang = '',
    lastHint = '',
    lastShot = 0,
    redraw = true,
    visible = true,
    restart = -1
  let gauge: ReturnType<typeof gaugeUI>
  let shoo: HTMLElement,
    shooProgress = -1
  const chat = new RideChat()
  let bubble: HTMLElement,
    lastLine = ''
  let speed = -1,
    speedText: HTMLElement,
    dial: HTMLElement,
    boosting = false,
    sweep: SVGPathElement,
    needle: SVGPathElement
  let gateIndex = -1,
    points: HTMLElement,
    gates: HTMLElement,
    chain: HTMLElement,
    flash: HTMLElement,
    flashUntil = 0
  let count = -1,
    seconds = -1,
    metres = -1,
    lastTurn = Infinity,
    remain = 0
  let compass: HTMLElement,
    pointer: HTMLElement,
    cargo: HTMLElement,
    elapsed: HTMLElement,
    clockFace: HTMLElement,
    hint: HTMLElement
  let focus = '',
    timer = 0,
    muted = false,
    scene = ''
  function activate(action: Click, id?: string) {
    focus = ''
    switch (action) {
      case 'guide':
      case 'credits':
      case 'confirm':
        mode = action
        redraw = true
        break
      case 'dismiss':
        if (mode === 'guide') focus = '[data-action="guide"]'
        mode = ''
        redraw = true
        break
      case 'share':
        void share(photo(), frame).then((copied) => {
          const msg = query('.saved')
          if (!copied || !msg) return
          msg.textContent = words(frame.save.lang)('share.done')
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            msg.textContent = ''
          }, 2500)
        })
        break
      default:
        if (action === 'reset') mode = ''
        if (action !== 'shoo') {
          redraw = true
          focus = id ? `[data-id="${id}"]` : `[data-action="${action}"]`
        }
        dispatch(action, id)
    }
  }
  root.addEventListener('click', (e) => {
    const target = (e.target as Element).closest('button')
    if (!target || target.disabled) return
    activate(target.dataset.action as Click, target.dataset.id)
    if (frame.phase === 'ride') target.blur()
  })
  root.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener(
    'keydown',
    (e) => {
      if (!mode) return
      e.stopImmediatePropagation()
      if (mode === 'guide' && e.code === 'Tab') {
        e.preventDefault()
        const close = query('[data-action="dismiss"]')
        const next =
          document.activeElement === close ? query('.primary') : close
        next.focus()
      }
      if (e.code === 'Escape') {
        e.preventDefault()
        activate('dismiss')
      }
    },
    true,
  )

  return (f: Frame, speech?: SpeechPosition) => {
    frame = f
    const s = f.s,
      save = f.save
    if (visible !== f.hud) {
      visible = f.hud
      root.hidden = !visible
      if (!visible) root.replaceChildren()
      redraw = true
    }
    if (!visible) return
    const shot =
      f.phase === 'opening'
        ? f.elapsed < 2.6
          ? 1
          : f.elapsed < 5
            ? 2
            : f.elapsed <= 6.65
              ? 3
              : 4
        : 0
    if (phase !== f.phase || restart !== f.restart) {
      mode = ''
      redraw = true
      focus = ''
    }
    if (
      redraw ||
      lang !== save.lang ||
      shot !== lastShot ||
      scene !== f.scene ||
      (muted !== save.muted && (phase === 'title' || phase === 'pause'))
    ) {
      muted = save.muted
      scene = f.scene
      redraw = false
      phase = f.phase
      lang = save.lang
      lastShot = shot
      restart = f.restart
      document.documentElement.lang = lang
      root.className =
        phase + (f.touch ? ' touch' : '') + (save.reducedMotion ? ' calm' : '')
      let content = ''
      if (mode) content = overlay(f, mode)
      else
        switch (f.phase) {
          case 'title':
            content = title(f)
            break
          case 'opening':
            content = opening(f, shot)
            break
          case 'ride':
            content = hud(f)
            break
          case 'pause':
            content = pause(f)
            break
          case 'countdown':
            content = '<div class="count" role="status"></div>'
            break
          case 'result':
            content = result(f)
            break
          case 'dock':
            content = dock(f)
            break
        }
      root.innerHTML =
        content +
        (f.touch && !mode && ['ride', 'title', 'opening'].includes(phase)
          ? '<div class="rotate">' + words(save.lang)('rotate.hint') + '</div>'
          : '')
      if (phase === 'ride') {
        cargo = query('.cargo')
        shoo = query('.shoo')
        shooProgress = -1
        gauge = gaugeUI(query('.foil-height'), save.lang)
        gateIndex = -1
        speed = -1
        speedText = query('.speed b')
        dial = query('.speed')
        boosting = false
        sweep = dial.querySelector<SVGPathElement>('.sweep')!
        needle = dial.querySelector<SVGPathElement>('.needle')!
        points = query('.points strong')
        gates = query('.points small')
        chain = query('.points em')
        flash = query('.gate-flash')
        compass = query('.compass span')
        pointer = query('.compass svg')
        clockFace = query('.clock')
        elapsed = query('.seconds')
        count = seconds = metres = -1
        lastTurn = Infinity
      }
      if (phase === 'ride' || phase === 'result')
        bubble = query(phase === 'ride' ? '.message' : '.reply')
      lastLine = ''
      hint = query('.hint')
      lastHint = ''
      remain = 0
      if (
        focus ||
        mode ||
        phase === 'result' ||
        phase === 'pause' ||
        phase === 'dock'
      ) {
        const target =
          (focus && query(focus)) || query('.primary') || query('button')
        target?.focus({ preventScroll: true })
      }
      focus = ''
    }
    if (hint && f.hint !== lastHint) {
      lastHint = f.hint
      hint.textContent = f.hint ? words(save.lang)(f.hint as Label) : ''
      hint.classList.toggle(
        'danger',
        /^hint\.(gull|line|wake|current)/.test(f.hint),
      )
    }
    if (phase === 'countdown') {
      const n = Math.max(1, 3 - Math.floor(f.elapsed * 2))
      if (n !== remain) {
        remain = n
        query('.count').textContent = String(n)
      }
    }
    if (phase === 'ride' || phase === 'result') {
      const line = phase === 'ride' ? chat.update(f) : (speech?.label ?? '')
      if (line !== lastLine) {
        lastLine = line
        bubble.hidden = !line
        const text = phase === 'ride' ? query('.message span') : bubble
        text.textContent = line ? words(save.lang)(line) : ''
      }
      if (speech) {
        bubble.style.left = (speech.x * 100).toFixed(2) + 'vw'
        bubble.style.top = (speech.y * 100).toFixed(2) + 'vh'
      }
    }
    if (phase !== 'ride') return
    gauge(s)
    const kmh = Math.round(s.speed * 3.6)
    if (speed !== kmh) {
      speed = kmh
      speedText.textContent = String(kmh)
      sweep.setAttribute('stroke-dashoffset', String(90 - Math.min(kmh, 90)))
      needle.setAttribute(
        'transform',
        'rotate(' + (Math.min(kmh, 90) * 2 - 90) + ' 24 26)',
      )
    }
    if (boosting !== (s.boost > 0)) {
      boosting = s.boost > 0
      dial.classList.toggle('boost', boosting)
    }
    const ready = Math.floor(100 * (1 - s.shooCooldown / shooDelay))
    if (shooProgress !== ready) {
      shooProgress = ready
      shoo.style.setProperty('--ready', ready + '%')
      shoo.classList.toggle('cool', ready < 100)
      if (f.touch) shoo.setAttribute('aria-disabled', String(ready < 100))
    }
    const gull =
      s.gullsOnTray > 0 ||
      s.dives.some((d) => !d.done && d.at - s.time <= diveLead)
    shoo.classList.toggle('urgent', gull && ready === 100)
    if (!f.touch) shoo.hidden = !gull && ready === 100
    if (count !== s.simit) {
      const pulse = count > s.simit && s.simit <= 3
      count = s.simit
      cargo.setAttribute(
        'aria-label',
        words(save.lang)('hud.simit', { n: count }),
      )
      for (let i = 0; i < 12; i++) {
        const node = cargo.children[i]
        node.classList.toggle('lost', i >= count)
        if (pulse && i < count && !save.reducedMotion)
          node.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.4)' },
              { transform: 'scale(1)' },
            ],
            { duration: 390 },
          )
      }
    }
    const gate = courseFor(s.options.runNumber).gates[s.nextGate]
    const route = s.map.route
    if (gateIndex !== s.nextGate) {
      const t = words(save.lang)
      gateIndex = s.nextGate
      metres = -1
      points.textContent = t('slalom.points', { n: s.points })
      gates.textContent = t('slalom.gates', { n: s.gatesHit })
      chain.textContent = s.chain > 1 ? t('slalom.streak', { n: s.chain }) : ''
      compass.parentElement!.classList.toggle('aim', !!gate)
      query('.foil-height').classList.toggle('final-turn', !gate)
      const hit = f.events.find(
        (e) => e.type === 'gate' || e.type === 'missGate',
      )
      if (hit) {
        flash.textContent =
          hit.type === 'gate' ? '+' + hit.points : t('slalom.miss')
        flash.classList.toggle('miss', hit.type === 'missGate')
        flashUntil = f.time + 1.05
        if (hit.type === 'gate' && !save.reducedMotion)
          points.animate(
            [
              { scale: 1 },
              { scale: 1.1, color: '#ffdc6c', offset: 0.32 },
              { scale: 1 },
            ],
            { duration: 360, easing: 'ease-out' },
          )
        if (!save.reducedMotion)
          flash.animate(
            [
              { opacity: 0, scale: 0.62 },
              { opacity: 1, scale: 1.12, offset: 0.2 },
              { opacity: 1, scale: 1, offset: 0.78 },
              { opacity: 0, translate: '0 -12px' },
            ],
            { duration: 1050 },
          )
      }
    }
    if (f.time > flashUntil && flash.textContent) flash.textContent = ''
    const dx = gate
      ? (gate.along - s.along) * route.along[0] +
        (gate.side - s.side) * route.left[0]
      : route.finish[0] - s.x
    const dz = gate
      ? (gate.along - s.along) * route.along[1] +
        (gate.side - s.side) * route.left[1]
      : route.finish[1] - s.z
    const distance = Math.round(Math.hypot(dx, dz))
    if (metres !== distance) {
      metres = distance
      compass.textContent =
        words(save.lang)(gate ? 'slalom.target' : 'slalom.finish') +
        ' · ' +
        metres +
        ' m'
    }
    const turn = headingTo(
      dx,
      dz,
      s.heading + Math.atan2(route.along[0], route.along[1]),
    )
    if (Math.abs(turn - lastTurn) > 0.003) {
      lastTurn = turn
      pointer.style.transform = 'rotate(' + turn + 'rad)'
    }
    if (seconds !== Math.floor(s.time)) {
      seconds = Math.floor(s.time)
      elapsed.textContent = clock(seconds)
      clockFace.style.setProperty(
        '--hot',
        String(Math.max(0, 1 - seconds / 140)),
      )
    }
    if (
      (s.along > 1580 || (s.along > 1517 && s.side > 0)) &&
      !compass.parentElement!.classList.contains('missed')
    )
      compass.parentElement!.classList.add('missed')
  }
}
