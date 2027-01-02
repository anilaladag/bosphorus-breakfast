import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'
import { mkdir, readFile } from 'node:fs/promises'
const root =
  process.env.BASE_URL ||
  (await readFile('LIVE_URL.txt', 'utf8')).split('\n')[0]
const dir = process.env.PROOF || '.logs/live'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
const errors = []
const hostingRedirects = []
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    locale: 'tr-TR',
    hasTouch: true,
  })
  const state = () => page.evaluate(() => window.__GAME_DEBUG__.getState())
  const phase = (name) =>
    page.waitForFunction(
      (n) => window.__GAME_DEBUG__.getState().phase === n,
      name,
      { timeout: 160000 },
    )
  const btn = (id) => page.locator('[data-action="' + id + '"]')
  const shot = async (name) => {
    await page.waitForFunction(() => window.__READY__)
    await page.screenshot({
      path: dir + '/' + name + '.png',
      animations: 'disabled',
    })
  }
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /WebGL|GL_INVALID/i.test(m.text()))
    )
      errors.push(m.text())
  })
  page.on('request', (r) => {
    if (
      /^https?:/.test(r.url()) &&
      new URL(r.url()).origin !== new URL(root).origin
    )
      errors.push('Origin ' + r.url())
  })
  page.on('response', (r) => {
    if (r.url().startsWith('http')) {
      const path = new URL(r.url()).pathname
      if (path.startsWith('/cdn-cgi/')) {
        if (r.status() === 302) hostingRedirects.push(r.request())
        else if (r.status() !== 200)
          errors.push('Hosting response ' + r.status())
        return
      }
      console.log(r.status(), path)
      if (![200, 304].includes(r.status()))
        errors.push(r.status() + ' ' + r.url())
    }
  })
  await page.goto(root)
  await shot('title')
  assert.equal((await state()).save.lang, 'tr')
  await btn('start').tap()
  await phase('opening')
  await page.waitForTimeout(3000)
  await shot('story')
  await btn('next').tap()
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().elapsed > 2.85,
  )
  await shot('jam')
  await btn('next').tap()
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().elapsed >= 6.65,
  )
  await shot('launch')
  await btn('next').tap()
  await phase('ride')
  await page.evaluate(
    (skip) => window.__GAME_DEBUG__.playBot('expert', skip),
    false,
  )
  await page.waitForFunction(() => window.__GAME_DEBUG__.getState().time > 5)
  await shot('playing')
  assert.equal(await page.locator('.route-name,.money').count(), 0)
  assert.match(await page.locator('.speed').textContent(), /km\/sa/)
  assert.equal(await page.getByRole('meter').isVisible(), true)
  assert.match(await page.locator('.points').textContent(), /bayrak/)
  await page.locator('.message').waitFor({ state: 'visible', timeout: 18000 })
  await shot('reminder')
  if (process.env.QUICK)
    await page.evaluate(() => window.__GAME_DEBUG__.playBot('expert', true))
  else
    for (const distance of [
      220, 560, 605, 639, 707, 719, 738, 759, 855, 1318, 1470,
    ]) {
      await page.waitForFunction(
        (d) =>
          window.__GAME_DEBUG__.getState().along >= d ||
          window.__GAME_DEBUG__.getState().phase !== 'ride',
        distance,
        { timeout: 55000 },
      )
      await shot('live-' + distance)
      console.log(
        'At',
        distance,
        (await state()).simit,
        await page.evaluate(() => window.__GAME_DEBUG__.stats()),
      )
    }
  await phase('result')
  await shot('success')
  await page.locator('.reply').waitFor({ state: 'visible' })
  await shot('reply')
  assert.match(await page.locator('.route-next').textContent(), /Geniş Kavis/)
  assert.match(await page.locator('.route-name').textContent(), /İlk Vapur/)
  assert.match(await page.locator('.speed').textContent(), /65km\/sa/)
  const s = await state()
  console.log('Arrival', s.status, s.time, s.simit, s.save.money)
  assert.equal(s.status, 'arrived')
  console.log('Slalom', s.points, s.gatesHit)
  assert.equal(s.gatesHit, 12)
  assert.equal(s.points, 3100)
  assert.equal(s.save.money, 100)
  await btn('restart').tap()
  await phase('ride')
  assert.equal((await state()).options.runNumber, 2)
  await shot('sweep')
  await page.evaluate(() => window.__GAME_DEBUG__.playBot('expert', true))
  await phase('result')
  const next = await state()
  assert.equal(next.save.arrivals, 2)
  assert.equal(next.points, 3100)
  await btn('dock').tap()
  await phase('dock')
  await page.locator('[data-id="tulip"]').tap()
  await shot('purchase')
  assert.equal((await state()).save.money, next.save.money - 150)
  await page.reload()
  await page.waitForFunction(() => window.__READY__)
  assert.equal((await state()).save.board, 'tulip')
  await btn('language').tap()
  await page.waitForFunction(() => document.documentElement.lang === 'en')
  await btn('start').tap()
  await btn('skip').tap()
  await phase('ride')
  assert.equal((await state()).options.runNumber, 3)
  await page.evaluate(() => window.__GAME_DEBUG__.playBot('alwaysLift', true))
  await phase('result')
  assert.equal((await state()).status, 'failed')
  await shot('failure')
  for (const r of hostingRedirects) {
    const dest = r.redirectedTo()
    assert(dest && new URL(dest.url()).origin === new URL(root).origin)
    assert.equal((await dest.response()).status(), 200)
  }
  console.log('Verified hosting redirects', hostingRedirects.length)
  assert.deepEqual(errors, [])
  console.log(
    'PASS • clean profile, opening, arrival, purchase, reload, language and failure',
  )
} finally {
  console.log('Errors', errors.length)
  await browser.close()
}
