import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const path = process.argv[2] || 'screenshots'
await mkdir(path, { recursive: true })
const browser = await chromium.launch({
  args: ['--enable-gpu', '--use-angle=metal'],
})
const desktop =
  'title open1 open2 open3 start hero gulls band wake bridge lines turn cover table12 table5 table0 dock'
const phone = 'title hero gulls turn table12 dock'
const sizes = process.env.PHONE
  ? [[844, 390, phone]]
  : [
      [1280, 720, desktop],
      [844, 390, phone],
    ]
const records = {}
try {
  for (const [width, height, names] of sizes) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
    })
    p.on('pageerror', (e) => console.log('ERROR', e.message.slice(0, 650)))
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type()))
        console.log(m.text().slice(0, 450))
    })
    await p.goto(
      (process.env.BASE_URL || 'http://localhost:4173/') +
        '?quality=high&lang=' +
        (process.env.LANG_CODE || 'en') +
        (process.env.CLEAN ? '&hud=0' : ''),
    )
    await p.waitForFunction(() => window.__READY__, null, { timeout: 20000 })
    for (const name of process.argv.length > 3
      ? process.argv.slice(3)
      : names.split(' ')) {
      await p.evaluate((name) => window.__GAME_DEBUG__.loadScene(name), name)
      await p.waitForFunction(() => window.__READY__)
      await p.evaluate(() => document.fonts.ready)
      const file = name + (width === 844 ? '-touch' : '')
      await p.screenshot({
        animations: 'disabled',
        path: path + '/' + file + '.png',
      })
      records[file] = await p.evaluate(() => window.__GAME_DEBUG__.stats())
    }
    await p.close()
    if (process.argv.length > 3) break
  }
  await writeFile(path + '/measurements.json', JSON.stringify(records, null, 2))
  console.table(
    Object.fromEntries(
      Object.entries(records).map(([k, s]) => [
        k,
        [s.drawCalls, s.triangles, s.geometries, s.textures],
      ]),
    ),
  )
} finally {
  await browser.close()
}
