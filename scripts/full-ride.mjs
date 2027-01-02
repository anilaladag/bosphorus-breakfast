// Run a fresh first delivery with browser input only. Read telemetry for
// steering and assertions, without loading a scene or enabling the game bot.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { gates } from '../src/sim/course.ts'

const root = process.env.BASE_URL || 'http://localhost:4173/'
const dir = process.env.PROOF || '.logs/full-ride'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
async function ride(touch) {
  const lang = touch ? 'tr' : 'en'
  const page = await browser.newPage({
    hasTouch: touch,
    viewport: touch
      ? { width: 390, height: 844 }
      : { width: 1280, height: 720 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /WebGL.*warn/i.test(m.text()))
      errors.push(m.text().slice(0, 120))
  })
  const cd = await page.context().newCDPSession(page)
  const get = () => page.evaluate(() => window.__GAME_DEBUG__.getState())
  const shot = (name) =>
    page.screenshot({
      path: dir + '/' + lang + '-' + name + '.jpg',
      quality: 90,
    })
  await page.goto(root + '?lang=' + lang)
  await page.waitForFunction(() => window.__READY__)
  await shot('title')
  if (touch) await page.locator('[data-action=start]').tap()
  else await page.keyboard.press('Space')
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().phase === 'opening',
  )
  for (const beat of ['phone', 'caption', 'route-tip']) {
    await page.locator('.' + beat).waitFor()
    if (beat === 'phone')
      await page
        .locator('.phone')
        .evaluate(async (el) =>
          Promise.all(el.getAnimations().map((a) => a.finished)),
        )
    await shot(beat)
    if (touch) await page.locator('[data-action=next]').tap()
    else await page.keyboard.press('Space')
  }
  await page.locator('.ride .foil-height').waitFor()
  await shot('lesson')
  const points = {}
  if (touch)
    for (const [id, selector] of [
      [1, '.up-button'],
      [2, '[data-turn="-1"]'],
      [3, '[data-turn="1"]'],
    ]) {
      const r = await page.locator(selector).boundingBox()
      points[id] = { id, x: r.x + r.width / 2, y: r.y + r.height / 2 }
    }
  const held = new Set()
  const set = async (id, on) => {
    if (held.has(id) === on) return
    if (on) held.add(id)
    else held.delete(id)
    if (touch)
      await cd.send('Input.dispatchTouchEvent', {
        type: on ? 'touchStart' : 'touchEnd',
        touchPoints: on ? [...held].map((i) => points[i]) : [points[id]],
      })
    else
      await page.keyboard[on ? 'down' : 'up'](
        ['', 'Space', 'ArrowLeft', 'ArrowRight'][id],
      )
  }
  const seen = new Set()
  let s = await get(),
    next = 0,
    deadline = Date.now() + 205000
  const approach = [
    [1341, 0],
    [1386, -8],
    [1411, -2],
    [1458, 0],
    [1544, -61.5],
  ]
  while (s.phase === 'ride' && Date.now() < deadline) {
    assert.equal(s.scene, '')
    if (s.hint && !seen.has(s.hint)) {
      console.log(lang, s.hint, s.time.toFixed(1), Math.round(s.along), s.simit)
      seen.add(s.hint)
    }
    const gate = gates[s.nextGate]
    while (next < 4 && s.along > approach[next][0] - (next === 3 ? 20 : 0))
      next++
    const [a, b] = gate ? [gate.along, gate.side] : approach[next]
    const bearing = Math.atan2(b - s.side, Math.max(8, a - s.along))
    const error = bearing - s.heading - s.yawRate * 0.07
    const left = s.lesson === 'turn' || (s.lesson !== 'rise' && error > 0.046)
    const right = s.lesson !== 'rise' && s.lesson !== 'turn' && error < -0.046
    const gull = s.dives.some((d) => !d.done && d.at - s.time <= 1.6)
    await set(1, s.caught ? !held.has(1) : !gull)
    if (!left) await set(2, false)
    if (!right) await set(3, false)
    if (left) await set(2, true)
    if (right) await set(3, true)
    await page.waitForTimeout(52)
    s = await get()
  }
  for (const id of held) await set(id, false)
  await page.locator('.panel.result').waitFor({ timeout: 12000 })
  s = await get()
  await shot('result')
  console.log(
    lang,
    s.status,
    s.gatesHit,
    s.simit,
    s.time.toFixed(1),
    s.save.money,
    errors,
  )
  assert.equal(s.status, 'arrived')
  assert.equal(s.save.arrivals, 1)
  assert.equal(s.crashes, 0)
  assert.deepEqual(errors, [])
  await page.reload()
  await page.waitForFunction(() => window.__READY__)
  const saved = (await get()).save
  assert.equal(saved.arrivals, 1)
  assert.equal(saved.money, s.save.money)
  assert.ok(saved.hintsSeen.includes('lesson-v2'))
  await page.close()
}
try {
  await Promise.all([ride(true), ride(false)])
} finally {
  await browser.close()
}
