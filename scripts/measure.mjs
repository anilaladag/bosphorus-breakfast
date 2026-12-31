import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
const url = process.env.BASE_URL || 'http://localhost:4173/'
const results = {}
try {
  for (const quality of ['high', 'smooth']) {
    const page = await browser.newPage({
      viewport:
        quality === 'high'
          ? { width: 1920, height: 1080 }
          : { width: 844, height: 390 },
      hasTouch: quality === 'smooth',
    })
    const client = await page.context().newCDPSession(page)
    await client.send('Network.enable')
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 35,
      downloadThroughput: 2500000,
      uploadThroughput: 1250000,
    })
    let bytes = 0
    client.on(
      'Network.loadingFinished',
      ({ encodedDataLength }) => (bytes += encodedDataLength),
    )
    await page.goto(url + '?quality=' + quality, {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForFunction(() => window.__READY__)
    const load = await page.evaluate(() => performance.now())
    results[quality] = { load, bytes }
    for (const name of ['hero', 'bridge', 'turn', 'table12']) {
      const sample = await page.evaluate(async (name) => {
        const debug = window.__GAME_DEBUG__
        debug.loadScene(name)
        const until = performance.now() + 3600
        while (performance.now() < until)
          await new Promise(requestAnimationFrame)
        return debug.stats()
      }, name)
      results[quality][name] = sample
      console.log(
        quality,
        name,
        sample.drawCalls,
        sample.triangles,
        sample.fps.toFixed(1),
        sample.p90.toFixed(1),
      )
    }
    await page.close()
  }
  await mkdir('.logs', { recursive: true })
  await writeFile('.logs/performance.json', JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
