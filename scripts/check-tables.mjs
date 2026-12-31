import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
const dir = process.argv[2] || '.logs/tables'
const url = process.env.BASE_URL || 'http://localhost:4173/'
await mkdir(dir, { recursive: true })
try {
  const errors = []
  const page = await browser.newPage({ locale: 'tr-TR' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /webgl/i.test(m.text()))
    )
      errors.push(m.text())
  })
  await page.goto(url)
  await page.waitForFunction(() => window.__READY__)
  for (const arrivals of [1, 4]) {
    await page.evaluate(
      (n) =>
        localStorage.setItem(
          'bosphorus-breakfast-v1',
          JSON.stringify({ arrivals: n }),
        ),
      arrivals,
    )
    await page.goto(url + '?scene=table12&lang=tr&quality=high')
    await page.waitForFunction(() => window.__READY__)
    for (const [width, height, scene] of [
      [1280, 720, 'table12'],
      [844, 390, 'table5'],
      [390, 844, 'table0'],
      [1200, 630, 'share'],
      [1920, 1080, 'table12'],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(
        (scene) => window.__GAME_DEBUG__.loadScene(scene),
        scene,
      )
      await page.waitForFunction(() => window.__READY__)
      await page.screenshot({
        animations: 'disabled',
        path: dir + '/' + arrivals + '-' + width + '.png',
      })
      const info = await page.evaluate(() => window.__GAME_DEBUG__.stats())
      assert.equal(
        await page.evaluate(
          () => window.__GAME_DEBUG__.getState().save.arrivals,
        ),
        arrivals,
      )
      console.log(
        arrivals,
        width,
        info.drawCalls,
        info.triangles,
        info.estimatedMiB,
      )
      if (width === 1920) {
        assert(
          info.drawCalls <= 250 &&
            info.triangles <= 900000 &&
            info.estimatedMiB <= 220,
        )
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
