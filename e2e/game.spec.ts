import { test, expect, type Page } from '@playwright/test'
import type { SimState, BotKind } from '../src/sim/types'
import type { Save } from '../src/core/frame'
declare global {
  interface Window {
    __READY__: boolean
    __GAME_DEBUG__: {
      getState(): SimState & {
        phase: string
        save: Save
        inputs: { lift: boolean; steer: number }
      }
      stats(): { textures: number; geometries: number; renderer: string }
      playBot(kind: BotKind, skip: boolean): void
      loadScene(name: string): void
    }
  }
}
const state = (page: Page) =>
  page.evaluate(() => window.__GAME_DEBUG__.getState())
const phase = (page: Page, name: string) =>
  page.waitForFunction(
    (n) => window.__GAME_DEBUG__.getState().phase === n,
    name,
    { timeout: 18000 },
  )
const bot = (page: Page, kind: BotKind) =>
  page.evaluate((k) => window.__GAME_DEBUG__.playBot(k, true), kind)
const stats = (page: Page) => page.evaluate(() => window.__GAME_DEBUG__.stats())
function observe(page: Page, base: string) {
  const errors: string[] = []
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /WebGL|GL_INVALID/i.test(m.text()))
    )
      errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (
      /^https?:/.test(r.url()) &&
      new URL(r.url()).origin !== new URL(base).origin
    )
      errors.push(r.url())
  })
  page.on('response', (r) => {
    if (![200, 304].includes(r.status()) && r.url().startsWith('http'))
      errors.push(r.status() + ' ' + r.url())
  })
  return errors
}
for (const touch of [false, true]) {
  test.describe(touch ? 'Turkish touch' : 'English keyboard', () => {
    test.use({
      viewport: touch
        ? { width: 844, height: 390 }
        : { width: 1280, height: 720 },
      hasTouch: touch,
      locale: touch ? 'tr-TR' : 'en-US',
    })
    test('opening, ride, blur, resume and ten mixed retries', async ({
      page,
      baseURL,
    }) => {
      const errors = observe(page, baseURL!)
      await page.goto('./')
      await page.waitForFunction(() => window.__READY__)
      const get = (act: string) => page.locator('[data-action="' + act + '"]')
      await expect(get('start')).toContainText(touch ? 'Başlamak' : 'SPACE')
      if (touch) await get('start').tap()
      else await page.keyboard.press('Space')
      await phase(page, 'opening')
      if (touch) await get('skip').tap()
      else await page.keyboard.press('Enter')
      await phase(page, 'ride')
      if (touch) {
        const client = await page.context().newCDPSession(page)
        const points = [
          { x: 110, y: 300, id: 1 },
          { x: 648, y: 315, id: 2 },
        ]
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: points,
        })
        points[0].x += 75
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: points,
        })
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().height > 0.12,
        )
        expect((await state(page)).inputs).toMatchObject({
          steer: 1,
          lift: true,
        })
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchCancel',
          touchPoints: [],
        })
        expect((await state(page)).inputs).toMatchObject({
          steer: 0,
          lift: false,
        })
        await page.setViewportSize({ width: 390, height: 844 })
        await expect(page.locator('.rotate')).toBeVisible()
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy()
        await page.setViewportSize({ width: 844, height: 390 })
        await get('shoo').tap()
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().shooCooldown > 0,
        )
        expect(
          await page.evaluate(() => window.__GAME_DEBUG__.getState().simit),
        ).toBe(12)
      }
      await page.waitForFunction(
        () => window.__GAME_DEBUG__.getState().time >= 5,
      )
      if (touch) await get('pause').tap()
      else {
        await page.keyboard.press('e')
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().shooCooldown > 0,
        )
        expect((await state(page)).simit).toBe(12)
        await page.keyboard.down('Space')
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().height > 0.18,
        )
        await page.evaluate(() => window.dispatchEvent(new Event('blur')))
      }
      await phase(page, 'pause')
      expect((await state(page)).inputs.lift).toBeFalsy()
      if (touch) await get('resume').tap()
      else await page.keyboard.press('Escape')
      await phase(page, 'countdown')
      await phase(page, 'ride')
      await page.waitForFunction(
        () => window.__GAME_DEBUG__.getState().height === 0,
      )
      await page.keyboard.up('Space')
      await page.keyboard.press('r')
      let baseline: Awaited<ReturnType<typeof stats>> | undefined
      for (let i = 0; i < 10; i++) {
        await bot(page, i % 2 ? 'alwaysLift' : 'expert')
        await phase(page, 'result')
        const s = await state(page)
        expect(s.status).toBe(i % 2 ? 'failed' : 'arrived')
        expect(s.save.arrivals).toBe(1 + Math.floor(i / 2))
        if (i === 1) baseline = await stats(page)
        if (i === 9) {
          const final = await stats(page)
          console.log(final)
          expect(final.geometries).toBeLessThanOrEqual(baseline!.geometries)
          expect(final.textures).toBeLessThanOrEqual(baseline!.textures)
        }
        const start = Date.now()
        if (touch) await get('restart').tap()
        else await page.keyboard.press(i % 2 ? 'r' : 'Space')
        await phase(page, 'ride')
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().along > 0,
        )
        expect(Date.now() - start).toBeLessThan(1500)
      }
      expect(errors).toEqual([])
    })
  })
}

test('story waits at each beat and advances once per press or tap', async ({
  page,
}) => {
  await page.goto('./?lang=tr')
  await page.waitForFunction(() => window.__READY__)
  await page.keyboard.press('Space')
  const next = page.locator('[data-action="next"]')
  await expect(next).toBeVisible({ timeout: 2200 })
  await page.waitForTimeout(2900)
  await expect(page.locator('.phone')).toBeVisible()
  await page.keyboard.press('Space')
  await page.waitForTimeout(2700)
  await expect(page.locator('.caption')).toBeVisible()
  await next.click()
  await page.waitForTimeout(3200)
  expect((await state(page)).phase).toBe('opening')
  await next.click()
  await phase(page, 'ride')
  await bot(page, 'expert')
  await phase(page, 'result')
  await expect(page.locator('.gate-summary')).toContainText('3100')
  await page.reload()
  await page.waitForFunction(() => window.__READY__)
  expect((await state(page)).save.bestPoints).toBe(3100)
})
