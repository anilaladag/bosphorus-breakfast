import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
const dir = process.argv[2] || '.logs/layout'
await mkdir(dir, { recursive: true })
try {
  const page = await browser.newPage({ hasTouch: true, locale: 'tr-TR' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /webgl/i.test(m.text()))
    )
      errors.push(m.text())
  })
  await page.goto('http://localhost:4173/?lang=tr&quality=balanced')
  await page.waitForFunction(() => window.__READY__)
  for (const [width, height, names] of [
    [390, 844, 'title pause hero start table12 dock'],
    [844, 390, 'title pause table12 dock'],
    [1920, 740, 'title cover'],
    [1200, 630, 'title pause share table9 table2 trailer'],
  ]) {
    await page.setViewportSize({ width, height })
    for (const scene of names.split(' ')) {
      if (scene === 'pause') {
        await page.keyboard.press('Space')
        await page.waitForFunction(() =>
          ['opening', 'ride'].includes(window.__GAME_DEBUG__.getState().phase),
        )
        if (
          await page.evaluate(
            () => window.__GAME_DEBUG__.getState().phase === 'opening',
          )
        )
          await page.keyboard.press('Space')
        await page.keyboard.press('p')
        await page.waitForSelector('[data-action="resume"]')
      } else
        await page.evaluate((n) => window.__GAME_DEBUG__.loadScene(n), scene)
      await page.waitForFunction(() => window.__READY__)
      const bad = await page.evaluate(() =>
        Array.from(document.querySelectorAll('button'))
          .filter((x) => {
            const r = x.getBoundingClientRect()
            return (
              r.width < 47.95 ||
              r.height < 47.95 ||
              r.x < 0 ||
              r.y < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight
            )
          })
          .map((x) => x.getAttribute('aria-label')),
      )
      if (bad.length) errors.push([width, scene, bad])
      await page.screenshot({
        path: dir + '/' + width + '-' + scene + '.png',
        animations: 'disabled',
      })
      if (scene === 'table12' && width === 390) {
        const file = page.waitForEvent('download')
        await page.locator('[data-action="share"]').tap()
        await (await file).saveAs(dir + '/share-tr.png')
      }
    }
  }
  console.log(errors)
  if (errors.length) process.exitCode = 1
} finally {
  await browser.close()
}
