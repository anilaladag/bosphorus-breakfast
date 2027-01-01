import { test, expect, type Page, type Request } from '@playwright/test'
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
  const redirects: Request[] = []
  const origin = new URL(base).origin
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
    // Sites routes its own browser check to a versioned script.
    // All game assets and all local requests still require 200 or 304.
    if (
      origin === 'https://bosphorus-breakfast.anilaladag.chatgpt.site' &&
      r.status() === 302 &&
      new URL(r.url()).pathname ===
        '/cdn-cgi/challenge-platform/scripts/jsd/main.js'
    ) {
      redirects.push(r.request())
      return
    }
    if (![200, 304].includes(r.status()) && r.url().startsWith('http'))
      errors.push(r.status() + ' ' + r.url())
  })
  return async () => {
    for (const request of redirects) {
      const next = request.redirectedTo()
      expect(next).toBeTruthy()
      expect(new URL(next!.url()).origin).toBe(origin)
      expect((await next!.response())?.status()).toBe(200)
    }
    expect(errors).toEqual([])
  }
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
    test('how to play uses the right controls and preserves a paused ride', async ({
      page,
      baseURL,
    }) => {
      const verifyRequests = observe(page, baseURL!)
      await page.goto('./')
      await page.waitForFunction(() => window.__READY__)
      const get = (action: string) =>
        page.locator('[data-action="' + action + '"]')
      const dialog = page.getByRole('dialog')
      const choose = async (action: string) =>
        touch ? get(action).tap() : get(action).click()
      await expect(get('guide')).toHaveText(
        touch ? 'Nasıl oynanır?' : 'How to play',
        { timeout: 2500 },
      )
      if (touch) await choose('guide')
      else {
        await get('guide').focus()
        await page.keyboard.press('Enter')
      }
      await expect(dialog).toBeVisible()
      await expect(dialog).toContainText(touch ? 'Sağ tarafta' : 'SPACE')
      await expect(dialog).toContainText('Ortaköy')
      await expect(dialog).toContainText('4')
      expect((await state(page)).phase).toBe('title')
      if (touch) {
        for (const [width, height] of [
          [320, 568],
          [568, 320],
          [844, 390],
        ]) {
          await page.setViewportSize({ width, height })
          expect(
            await dialog.evaluate(
              (el) =>
                el.scrollHeight <= el.clientHeight + 1 &&
                el.scrollWidth <= el.clientWidth + 1,
            ),
          ).toBe(true)
        }
        await choose('dismiss')
      } else {
        await page.keyboard.press('Tab')
        await expect(get('dismiss')).toBeFocused()
        await page.keyboard.press('Escape')
      }
      await expect(dialog).not.toBeVisible()
      await expect(get('guide')).toBeFocused()
      await choose('guide')
      await choose('start')
      await phase(page, 'opening')
      await choose('skip')
      await phase(page, 'ride')
      if (touch) await choose('pause')
      else await page.keyboard.press('p')
      await phase(page, 'pause')
      const paused = await state(page)
      await choose('guide')
      await expect(dialog).toBeVisible()
      await page.keyboard.press('r')
      await page.keyboard.press('p')
      await expect(dialog).toBeVisible()
      await choose('dismiss')
      await expect(get('guide')).toBeVisible()
      expect((await state(page)).time).toBe(paused.time)
      await choose('guide')
      await choose('resume')
      await phase(page, 'ride')
      await page.waitForFunction(
        (t) => window.__GAME_DEBUG__.getState().time > t,
        paused.time,
      )
      await verifyRequests()
    })
    test('opening, ride, blur, resume and ten mixed retries', async ({
      page,
      baseURL,
    }) => {
      const verifyRequests = observe(page, baseURL!)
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
        if (i % 2 === 0) expect(s.points).toBe(3100)
        expect(s.save.arrivals).toBe(1 + Math.floor(i / 2))
        if (i === 1) baseline = await stats(page)
        if (i === 9) {
          const final = await stats(page)
          console.log(final)
          expect(final.geometries).toBeLessThanOrEqual(baseline!.geometries)
          expect(final.textures).toBeLessThanOrEqual(baseline!.textures)
        }
        const number = 1 + (s.save.arrivals % 4)
        await expect(page.locator('.route-next')).toContainText(
          '0' + number + ' ·',
        )
        const start = Date.now()
        if (touch) await get('restart').tap()
        else await page.keyboard.press(i % 2 ? 'r' : 'Space')
        await phase(page, 'ride')
        await page.waitForFunction(
          () => window.__GAME_DEBUG__.getState().along > 0,
        )
        expect(Date.now() - start).toBeLessThan(1500)
        await expect(page.locator('.route-name')).toContainText(
          '0' + number + ' ·',
        )
        await expect(page.locator('.speed')).toContainText(
          touch ? '36km/sa' : '36km/h',
        )
      }
      await verifyRequests()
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

test('breakfast messages stay out of the way and guests take turns', async ({
  page,
  baseURL,
}) => {
  const verify = observe(page, baseURL!)
  await page.goto('./?lang=tr')
  await page.waitForFunction(() => window.__READY__)
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')
  await phase(page, 'ride')
  await page.evaluate(() => window.__GAME_DEBUG__.playBot('expert', false))
  const note = page.locator('.message')
  await expect(note).toContainText('Simitler nerede?', { timeout: 22000 })
  await expect(note).toBeVisible()
  await bot(page, 'expert')
  await phase(page, 'result')
  await expect(note).toHaveCount(0)
  const reply = page.locator('.reply')
  await expect(reply).toHaveText('Herkese birer tane!')
  const first = await reply.boundingBox()
  await expect(reply).toHaveText('Ben iki demiştim.')
  const second = await reply.boundingBox()
  expect(second!.x).toBeGreaterThan(first!.x)
  await expect(reply).toBeHidden()
  await page.keyboard.press('r')
  await phase(page, 'ride')
  await expect(reply).toHaveCount(0)
  await expect(note).toBeHidden()
  await verify()
})

test('ride instruments remain legible on narrow screens and at full speed', async ({
  browser,
  baseURL,
}) => {
  for (const touch of [true, false]) {
    const page = await browser.newPage({ baseURL, hasTouch: touch })
    await page.goto('./?scene=hero&lang=tr')
    await page.waitForFunction(() => window.__READY__)
    const sizes = touch ? [[320, 568], [568, 320], [844, 390]] : [[1440, 900]]
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      const hud = await page.evaluate(async () => {
        await document.fonts.ready
        const size = (selector: string) =>
          parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize)
        const boxes = [
          '.cargo', '.points', '.speed', '.clock', '.compass', '.shoo', '.pause-button',
        ]
          .map((s) => document.querySelector(s)?.getBoundingClientRect())
          .filter((r): r is DOMRect => !!r?.width)
        return {
          speed: size('.speed b'),
          score: size('.points strong'),
          fits: boxes.every((a, i) =>
            a.left >= 0 && a.right <= innerWidth &&
            a.top >= 0 && a.bottom <= innerHeight &&
            boxes.slice(i + 1).every((b) =>
              a.left >= b.right || b.left >= a.right ||
              a.top >= b.bottom || b.top >= a.bottom,
            ),
          ),
        }
      })
      expect(hud.speed).toBeGreaterThanOrEqual(touch ? 24 : 34)
      expect(hud.score).toBeGreaterThanOrEqual(16)
      expect(hud.fits, `${width} × ${height}`).toBe(true)
      await expect(page.locator('.speed')).toContainText('65km/sa')
      await expect(page.locator('.sweep')).toHaveAttribute('stroke-dashoffset', '25')
    }
    await page.close()
  }
})
