import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const root = process.env.BASE_URL || 'http://localhost:4173/'
const dir = process.env.PROOF || '.logs/lesson-layout'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
const issues = []
try {
  for (const hasTouch of [true, false])
    for (const lang of ['en', 'tr']) {
      const page = await browser.newPage({ hasTouch })
      page.on('pageerror', (e) => issues.push(e.message))
      page.on('console', (m) => {
        if (m.type() === 'error' || /WebGL.*warn/i.test(m.text()))
          issues.push(m.text().slice(0, 150))
      })
      await page.goto(root + '?lang=' + lang + '&scene=start')
      await page.waitForFunction(() => window.__READY__)
      for (const [width, height] of hasTouch
        ? [
            [390, 844],
            [360, 640],
            [320, 568],
            [568, 320],
            [844, 390],
            [768, 1024],
          ]
        : [
            [1280, 720],
            [1920, 1080],
          ]) {
        await page.setViewportSize({ width, height })
        for (const name of [
          'start',
          'gate',
          'attack',
          'wake',
          'lines',
          'table12',
          'dock',
          'title',
          'guide',
        ]) {
          if (name === 'guide')
            await page.locator('[data-action=guide]').click()
          else
            await page.evaluate(
              (n) => window.__GAME_DEBUG__.loadScene(n),
              name === 'start' ? 'lesson' : name,
            )
          await page.waitForFunction(() => window.__READY__)
          const key = lang + width + '-' + name
          if (name === 'table12') await page.waitForTimeout(280)
          await page.screenshot({ path: dir + '/' + key + '.jpg', quality: 90 })
          const errors = await page.evaluate(() => {
            const problems = []
            const check =
              'button,.hint,.compass,.cargo,.clock,.points,.speed,.foil-height,.foil-height strong,.foil-height small,.rotate,.intro p,.intro h1,.reply,.panel,.dock p,.pictures li'
            const shown = Array.from(document.querySelectorAll(check)).filter(
              (x) => x.getBoundingClientRect().width && !x.hidden,
            )
            for (const el of shown) {
              const a = el.getBoundingClientRect()
              const id = el.dataset.id || el.className || el.tagName
              if (
                a.left < -0.5 ||
                a.right > innerWidth + 0.5 ||
                a.top < -0.5 ||
                a.bottom > innerHeight + 0.5 ||
                (!el.matches('.foil-height') &&
                  el.scrollWidth > el.clientWidth + 2) ||
                (el.scrollHeight > el.clientHeight + 2 &&
                  getComputedStyle(el).overflowY !== 'visible')
              )
                problems.push(
                  id +
                    ' fit ' +
                    [
                      a.x,
                      a.y,
                      a.width,
                      a.height,
                      el.scrollWidth,
                      el.scrollHeight,
                    ].map(Math.round),
                )
              for (const e of shown.slice(shown.indexOf(el) + 1)) {
                if (e.contains(el) || el.contains(e)) continue
                const b = e.getBoundingClientRect()
                if (
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1 &&
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
                )
                  problems.push(
                    id +
                      ' overlaps ' +
                      (e.dataset.id || e.className || e.tagName),
                  )
              }
            }
            for (const el of document.querySelectorAll('.dock *:not(svg *)'))
              if (
                el.clientHeight &&
                Array.from(el.childNodes).some(
                  (n) => n.nodeType === 3 && n.textContent.trim(),
                ) &&
                parseFloat(getComputedStyle(el).fontSize) < 14
              )
                problems.push(
                  'small ' +
                    el.tagName +
                    ' ' +
                    el.textContent.trim().slice(0, 10),
                )
            return problems
          })
          if (errors.length) issues.push([key, errors])
        }
      }
      await page.close()
    }
} finally {
  await browser.close()
}
console.log(JSON.stringify(issues, null, 1))
if (issues.length) process.exitCode = 1
