// Real-time crossing. Include long frames that a rolling FPS average hides.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /WebGL/i.test(m.text()))
    )
      errors.push(m.text())
  })
  await page.goto(process.env.BASE_URL || 'http://localhost:4173/')
  await page.waitForFunction(() => window.__READY__ === true)
  await page.waitForTimeout(3000)
  const stats = await page.evaluate(async () => {
    const game = window.__GAME_DEBUG__
    const start = game.stats()
    game.playBot('expert')
    const all = [],
      segments = []
    let last = 0,
      mark = 0,
      section = []
    function report(times) {
      const q = times.slice().sort((a, b) => a - b)
      const pct = (p) => +q[Math.floor((q.length - 1) * p)].toFixed(1)
      return {
        frames: q.length,
        p90: pct(0.9),
        p99: pct(0.99),
        max: pct(1),
        over25: q.filter((n) => n > 25).length,
        over50: q.filter((n) => n > 50).length,
      }
    }
    while (true) {
      const now = await new Promise(requestAnimationFrame)
      if (last) {
        section.push(now - last)
        all.push(now - last)
      }
      last = now
      if (!mark) mark = now
      if (now - mark < 5000) continue
      const state = game.getState()
      const { quality, width, height, triangles, drawCalls } = game.stats()
      segments.push({
        seconds: Math.round(state.time),
        quality,
        width,
        height,
        triangles,
        drawCalls,
        ...report(section),
      })
      if (state.phase !== 'ride')
        return {
          renderer: start.renderer,
          title: [start.width, start.height, start.quality],
          status: state.status,
          simit: state.simit,
          points: state.points,
          segments,
          total: report(all),
        }
      section = []
      mark = now
    }
  })
  console.log(JSON.stringify(stats, null, 2))
  assert.equal(stats.status, 'arrived')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
