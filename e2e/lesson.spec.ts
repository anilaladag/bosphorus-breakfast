import { test, expect, type Page } from '@playwright/test'
const state = (p: Page) => p.evaluate(() => window.__GAME_DEBUG__.getState())
async function point(page: Page, selector: string, id: number) {
  const r = (await page.locator(selector).boundingBox())!
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, id }
}
async function start(p: Page) {
  await p.goto('./?lang=en')
  await p.waitForFunction(() => window.__READY__)
  await p.locator('[data-action=start]').tap()
  await p.locator('[data-action=skip]').tap()
  await p.waitForFunction(
    () => window.__GAME_DEBUG__.getState().phase === 'ride',
  )
}
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
test('water on the right turns without lift, UP captures its own finger', async ({
  page,
}) => {
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const drag = { x: Math.round(390 * 0.62), y: 410, id: 1 }
  const send = (
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    ...touchPoints: (typeof drag)[]
  ) => cd.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', drag)
  drag.x += 4
  await send('touchMove', drag)
  expect((await state(page)).inputs.steer).toBe(0)
  drag.x += 86
  await send('touchMove', drag)
  const t = (await state(page)).time
  await page.waitForFunction(
    (t) => window.__GAME_DEBUG__.getState().time >= t + 2,
    t,
  )
  let s = await state(page)
  expect(s.height).toBeLessThan(0.02)
  expect(s.inputs).toMatchObject({ steer: 1, lift: false })
  expect(s.heading).toBeLessThan(-0.22)
  expect(s.heading).toBeGreaterThan(-0.85)
  const up = page.locator('.up-button')
  const rect = (await up.boundingBox())!
  expect(Math.min(rect.height, rect.width)).toBeGreaterThanOrEqual(96)
  const press = {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
    id: 2,
  }
  await send('touchStart', drag, press)
  press.x = 156
  press.y = 250
  await send('touchMove', drag, press)
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().height > 0.17,
  )
  expect((await state(page)).inputs).toMatchObject({ lift: true, steer: 1 })
  await send('touchEnd', drag)
  expect((await state(page)).inputs).toMatchObject({ lift: true, steer: 0 })
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().heading > -0.1,
    null,
    { timeout: 6500 },
  )
  await send('touchCancel')
  expect((await state(page)).inputs.lift).toBe(false)
})
test('skip still teaches three actions, UP stays safe for ten seconds, hand appears only for a gull', async ({
  page,
}) => {
  await start(page)
  const hint = page.locator('.hint')
  await expect(hint).toContainText('Hold the UP button')
  const hand = page.locator('.shoo')
  await expect(hand).toBeHidden()
  const up = page.locator('.up-button')
  const r = (await up.boundingBox())!
  const cd = await page.context().newCDPSession(page)
  const press = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 }
  const drag = { x: 180, y: 520, id: 2 }
  const send = (
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    ...touchPoints: (typeof drag)[]
  ) => cd.send('Input.dispatchTouchEvent', { type, touchPoints })
  const t = (await state(page)).time
  await send('touchStart', press)
  await expect(hint).toContainText('Use the arrows or swipe')
  await page.waitForFunction(
    (t) => window.__GAME_DEBUG__.getState().time >= t + 10,
    t,
  )
  const before = await state(page)
  expect(before.crashes).toBe(0)
  expect(before.height).toBeGreaterThan(0.6)
  expect(before.dives).toHaveLength(0)
  await expect(hint).toContainText('Use the arrows or swipe')
  await send('touchStart', press, drag)
  drag.x -= 42
  await send('touchMove', press, drag)
  await expect(hint).toContainText('Go between the yellow flags')
  await send('touchEnd', drag)
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().gatesHit === 1,
  )
  await expect(page.locator('.gate-flash')).toContainText('+100')
  await expect(hand).toBeVisible()
  const h = (await hand.boundingBox())!
  expect(h.y + h.height).toBeLessThan(r.y)
  await expect(hint).toContainText('Gull!')
  await send('touchEnd', press)
  await hand.tap()
  await expect(hand).toBeHidden()
  const s = await state(page)
  expect(s.shooCooldown).toBeGreaterThan(0)
  expect(s.save.hintsSeen).toContain('lesson-v2')
  await page.reload()
  await page.waitForFunction(() => window.__READY__)
  await page.locator('[data-action=start]').tap()
  await page.locator('[data-action=skip]').tap()
  await expect(page.locator('.up-button')).toBeVisible()
  await expect(hint).toBeEmpty()
})

test('two thumbs can hold UP and turn either way, then restart without replaying the lesson', async ({
  page,
}) => {
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const up = await point(page, '.up-button', 1)
  const speed = await page.locator('.speed').innerText()
  await cd.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [up],
  })
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().height > 0.3,
  )
  expect(
    Number(await page.getByRole('meter').getAttribute('aria-valuenow')),
  ).toBeGreaterThan(20)
  await expect.poll(() => page.locator('.speed').innerText()).not.toBe(speed)
  for (const steer of [-1, 1]) {
    const turn = await point(page, '[data-turn="' + steer + '"]', 2)
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [up, turn],
    })
    expect((await state(page)).inputs).toMatchObject({ lift: true, steer })
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [turn],
    })
    expect((await state(page)).inputs).toMatchObject({ lift: true, steer: 0 })
  }
  await cd.send('Input.dispatchTouchEvent', {
    type: 'touchCancel',
    touchPoints: [],
  })
  expect((await state(page)).inputs).toMatchObject({ lift: false, steer: 0 })
  await start(page)
  await expect(page.locator('.hint')).toBeEmpty()
  expect((await state(page)).options.lesson).toBe(false)
})

test('turn follows a sliding thumb and releases outside the pad without interrupting UP', async ({
  page,
}) => {
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const up = await point(page, '.up-button', 1)
  const left = await point(page, '[data-turn="-1"]', 2)
  const right = await point(page, '[data-turn="1"]', 2)
  await cd.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [up, left],
  })
  expect((await state(page)).inputs).toMatchObject({ lift: true, steer: -1 })
  for (const [finger, steer] of [
    [right, 1],
    [{ ...left, y: left.y - 100 }, 0],
    [left, -1],
  ] as const) {
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [up, finger],
    })
    // Chromium may coalesce successive moves until the next animation frame.
    await expect
      .poll(async () => (await state(page)).inputs, {
        timeout: 500,
        intervals: [16],
      })
      .toMatchObject({ lift: true, steer })
    await expect(page.locator('[data-turn].pressed')).toHaveCount(
      Math.abs(steer),
    )
  }
  await cd.send('Input.dispatchTouchEvent', {
    type: 'touchCancel',
    touchPoints: [],
  })
  expect((await state(page)).inputs).toMatchObject({ lift: false, steer: 0 })
  await expect(page.locator('.pressed')).toHaveCount(0)
})

test('native touch list clears missed pointer releases independently', async ({
  page,
}) => {
  // Simulate a browser dropping the end of its pointer stream.
  await page.addInitScript(() => {
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      window.addEventListener(type, (e) => e.stopImmediatePropagation(), true)
  })
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const up = await point(page, '.up-button', 1)
  const left = await point(page, '[data-turn="-1"]', 2)
  for (const released of [left, up]) {
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [up, left],
    })
    expect((await state(page)).inputs).toMatchObject({ lift: true, steer: -1 })
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [released],
    })
    expect((await state(page)).inputs).toMatchObject({
      lift: released !== up,
      steer: released === left ? 0 : -1,
    })
    await expect(page.locator('.pressed')).toHaveCount(1)
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchCancel',
      touchPoints: [],
    })
    expect((await state(page)).inputs).toMatchObject({ lift: false, steer: 0 })
    await expect(page.locator('.pressed')).toHaveCount(0)
  }
})

test('touch steering reaches full turn promptly, reverses and yields to a new command', async ({
  page,
}) => {
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const up = await point(page, '.up-button', 1)
  const left = await point(page, '[data-turn="-1"]', 2)
  const right = await point(page, '[data-turn="1"]', 3)
  const send = (
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    ...touchPoints: (typeof up)[]
  ) => cd.send('Input.dispatchTouchEvent', { type, touchPoints })
  const after = async (seconds: number) => {
    const t = (await state(page)).time
    await page.waitForFunction(
      (t) => window.__GAME_DEBUG__.getState().time >= t,
      t + seconds,
    )
    return (await state(page)).yawRate
  }
  await send('touchStart', up)
  await page.waitForFunction(
    () => window.__GAME_DEBUG__.getState().lesson === 'turn',
  )
  await send('touchStart', up, left)
  expect(await after(0.15)).toBeGreaterThan(0.7)
  await send('touchEnd', left)
  await send('touchStart', up, right)
  expect(await after(0.25)).toBeLessThan(-0.7)
  await send('touchEnd', right)
  const drag = { x: 100, y: 405, id: 4 }
  await send('touchStart', up, drag)
  await send('touchMove', up, { ...drag, x: 10 })
  expect(await after(0.25)).toBeGreaterThan(0.6)
  await send('touchCancel')
})

test('only the first ride steers back toward a gate after touch release', async ({
  page,
}) => {
  await start(page)
  const cd = await page.context().newCDPSession(page)
  const after = async (seconds: number) => {
    const t = (await state(page)).time
    await page.waitForFunction(
      (t) => window.__GAME_DEBUG__.getState().time >= t,
      t + seconds,
    )
    return state(page)
  }
  const turnAway = async (drag: boolean) => {
    const origin = drag
      ? { x: 170, y: 425, id: 1 }
      : await point(page, '[data-turn="1"]', 1)
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [origin],
    })
    if (drag)
      await cd.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...origin, x: 260 }],
      })
    expect((await after(0.35)).yawRate).toBeLessThan(-0.6)
    await cd.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    return after(0.3)
  }
  expect((await state(page)).options.lesson).toBe(true)
  expect((await turnAway(false)).yawRate).toBeGreaterThan(0.1)
  await page.keyboard.press('r')
  await page.waitForFunction(() => window.__GAME_DEBUG__.getState().time > 0.1)
  for (const drag of [false, true]) {
    if (drag) await start(page)
    const released = await turnAway(drag)
    expect(released.options.lesson).toBe(false)
    expect(released.options.runNumber).toBe(1)
    expect(released.yawRate).toBe(0)
    expect((await after(0.5)).heading).toBeCloseTo(released.heading, 5)
  }
})
