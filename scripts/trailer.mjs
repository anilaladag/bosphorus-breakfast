import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import ffmpeg from 'ffmpeg-static'

const vertical = process.argv.includes('--vertical')
const preview = process.argv.includes('--preview')
const key = vertical ? 'vertical' : 'trailer'
const dir = '.logs/' + key
const root = process.env.BASE_URL || 'http://localhost:4173/'
const viewport = vertical
  ? { width: 1080, height: 1920 }
  : { width: 1920, height: 1080 }
const browser = await chromium.launch({
  args: [
    '--enable-gpu',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
await mkdir(dir, { recursive: true })
await mkdir('media', { recursive: true })
const samples = [
  0, 88, 90, 129, 165, 201, 218, 242, 268, 327, 339, 374, 397, 461, 494, 533,
  545, 579, 628, 656, 719,
]
let encoder
try {
  const page = await browser.newPage({ viewport })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /WebGL/i.test(m.text()))
    )
      errors.push(m.text())
  })
  if (!vertical) {
    await page.setViewportSize({ width: 1200, height: 630 })
    await page.goto(root + '?scene=cover&hud=0&quality=high')
    await page.waitForFunction(() => window.__READY__)
    await page.screenshot({
      type: 'jpeg',
      quality: 94,
      path: preview ? 'public/cover.jpg' : dir + '/cover.jpg',
    })
    await page.setViewportSize(viewport)
  }
  await page.goto(root + '?scene=trailer&hud=0&quality=high')
  await page.waitForFunction(() => window.__READY__)
  let exit
  if (!preview) {
    const pcm = await page.evaluate(async () => {
      const track = await window.__GAME_DEBUG__.renderMusic(24, 48000)
      const samples = new Int16Array(track.length * 2)
      for (let ch = 0; ch < 2; ch++) {
        const data = track.getChannelData(ch)
        for (let i = 0; i < data.length; i++)
          samples[2 * i + ch] = Math.round(
            32767 * Math.max(-1, Math.min(1, data[i])),
          )
      }
      const bytes = new Uint8Array(samples.buffer)
      let chunks = ''
      for (let i = 0; i < bytes.length; i += 16384)
        chunks += String.fromCharCode(...bytes.subarray(i, i + 16384))
      return btoa(chunks)
    })
    await writeFile(dir + '/music.raw', Buffer.from(pcm, 'base64'))
    encoder = spawn(
      ffmpeg,
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-framerate',
        '30',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-f',
        's16le',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-i',
        dir + '/music.raw',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '22',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        'media/trailer' + (vertical ? '-vertical' : '') + '.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    exit = once(encoder, 'exit')
  }
  for (let i = 0; i < 720; i++) {
    if (preview && !samples.includes(i)) continue
    const b64 = await page.evaluate((i) => {
      window.__GAME_DEBUG__.setFrame(i)
      return document
        .querySelector('canvas')
        .toDataURL('image/jpeg', 0.95)
        .split(',')[1]
    }, i)
    const jpeg = Buffer.from(b64, 'base64')
    if (samples.includes(i)) await writeFile(dir + '/' + i + '.jpg', jpeg)
    if (encoder && !encoder.stdin.write(jpeg))
      await once(encoder.stdin, 'drain')
    if (i % 90 === 0) console.log(key, i)
  }
  if (encoder) {
    encoder.stdin.end()
    if ((await exit)[0] !== 0) throw Error('Encoder failed')
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  encoder?.stdin.end()
  await browser.close()
}
