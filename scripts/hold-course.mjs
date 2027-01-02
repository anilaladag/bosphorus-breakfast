import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
async function check(touch, lesson) {
  const p = await b.newPage({
    viewport: touch
      ? { width: 390, height: 844 }
      : { width: 1280, height: 720 },
    hasTouch: touch,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  // Deliver 50 ms of game time per animation frame, still using the real fixed-step clock.
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    let clock = 0
    window.requestAnimationFrame = (cb) => raf(() => cb((clock += 50)))
  })
  const cd = await p.context().newCDPSession(p)
  const send = (type, ...touchPoints) =>
    cd.send('Input.dispatchTouchEvent', { type, touchPoints })
  const at = async (selector, id) => {
    const box = await p.locator(selector).boundingBox()
    return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const get = () => p.evaluate(() => window.__GAME_DEBUG__.getState())
  await p.goto(
    (process.env.BASE_URL || 'http://localhost:4173/') +
      '?lang=tr&quality=smooth',
  )
  await p.waitForFunction(() => window.__READY__)
  await p.locator('[data-action=start]').click()
  await p.locator('[data-action=skip]').click()
  await p.locator('.ride .speed').waitFor()
  if (!lesson) {
    await p.keyboard.press('r')
    await p.waitForFunction(
      () => !window.__GAME_DEBUG__.getState().options.lesson,
    )
  }
  const up = touch ? await at('.up-button', 1) : null
  if (touch) await send('touchStart', up)
  else await p.keyboard.down('Space')
  if (lesson)
    await p.waitForFunction(
      () => window.__GAME_DEBUG__.getState().lesson === 'turn',
    )
  else
    await p.waitForFunction(() => window.__GAME_DEBUG__.getState().along > 114)
  if (touch) await send('touchEnd', up)
  else await p.keyboard.up('Space')
  for (const side of [-1, 1]) {
    const key = side === -1 ? 'ArrowLeft' : 'ArrowRight'
    const point = touch ? await at('[data-turn="' + side + '"]', 2) : null
    if (touch) await send('touchStart', point)
    else await p.keyboard.down(key)
    const start = await get()
    if (lesson && side === -1)
      await p.waitForFunction(
        () => window.__GAME_DEBUG__.getState().lesson === 'flags',
      )
    const result = await p.evaluate(
      async ({ t, direction }) => {
        const game = window.__GAME_DEBUG__
        let max = 0,
          low = 0,
          high = 0,
          wrong = 0,
          shore = 0
        while (true) {
          await new Promise(requestAnimationFrame)
          const s = game.getState()
          if (s.phase !== 'ride' || s.inputs.steer !== direction)
            throw Error(JSON.stringify([s.phase, s.time, s.simit, s.inputs]))
          max = Math.max(max, Math.abs(s.side))
          low = Math.min(low, s.along)
          high = Math.max(high, s.along)
          if (s.hint === 'hint.wrongWay') wrong++
          if (s.hint === 'hint.shore') shore++
          if (s.time >= t + 90)
            return {
              max,
              low,
              high,
              wrong,
              shore,
              bread: s.simit,
              time: s.time - t,
            }
        }
      },
      { t: start.time, direction: side },
    )
    console.log({ touch, lesson, side, ...result })
    assert.equal(result.bread, 12)
    assert.ok(result.max < 196 && result.low >= -60 && result.high <= 1620)
    if (touch) await send('touchEnd', point)
    else await p.keyboard.up(key)
  }
  await p.evaluate(() => window.__GAME_DEBUG__.playBot('expert'))
  await p.waitForFunction(
    () => window.__GAME_DEBUG__.getState().phase === 'result',
    null,
    { timeout: 140000 },
  )
  const s = await get()
  console.log({ touch, lesson, status: s.status, simit: s.simit })
  assert.equal(s.status, 'arrived')
  assert.deepEqual(errors, [])
  await p.close()
}
try {
  for (const lesson of [true, false])
    await Promise.all([check(true, lesson), check(false, lesson)])
} finally {
  await b.close()
}
