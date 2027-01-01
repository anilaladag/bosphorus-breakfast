import type { Frame } from '../core/frame'
import { words, clock } from './format'

/** Render the full table, with a dark outlined masthead over sky above the guests. */
export function sharePicture(canvas: HTMLCanvasElement, f: Frame) {
  const out = document.createElement('canvas')
  out.width = 1200
  out.height = 630
  const c = out.getContext('2d')!
  const t = words(f.save.lang)
  const line =
    t('share.line', {
      n: f.s.simit,
      max: f.s.options.capacity ?? 12,
      time: clock(f.s.time),
    }) +
    ' · ' +
    t('slalom.points', { n: f.s.points }) +
    ' · ' +
    t('slalom.gates', { n: f.s.gatesHit })
  const url = location.origin + location.pathname
  const ratio = Math.max(out.width / canvas.width, out.height / canvas.height)
  const w = canvas.width * ratio,
    h = canvas.height * ratio
  c.drawImage(canvas, (1200 - w) / 2, (630 - h) / 2, w, h)
  c.strokeStyle = '#0a1d45'
  c.lineJoin = 'round'
  c.shadowColor = 'rgba(16,38,43,.6)'
  c.shadowBlur = 5
  c.shadowOffsetY = 3
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = '#f5fbff',
  ) => {
    c.font = `800 ${size}px Bricolage, sans-serif`
    c.lineWidth = size * 0.125
    c.strokeText(value, x, y)
    c.fillStyle = color
    c.fillText(value, x, y)
  }
  text(t('app.name'), 36, 74, 56)
  const [left, right] = line.split('→')
  text(left, 36, 121, 32, '#73f9d2')
  const x = 36 + c.measureText(left).width + 5
  c.beginPath()
  c.moveTo(x, 110)
  c.lineTo(x + 24, 110)
  c.moveTo(x + 14, 100)
  c.lineTo(x + 24, 110)
  c.lineTo(x + 14, 120)
  c.lineCap = 'round'
  c.lineWidth = 8
  c.stroke()
  c.lineWidth = 4
  c.strokeStyle = '#73f9d2'
  c.stroke()
  c.strokeStyle = '#0a1d45'
  text(right, x + 27, 121, 32, '#73f9d2')
  text(url, 36, 595, 24)
  return out
}

export async function share(canvas: HTMLCanvasElement, f: Frame) {
  const t = words(f.save.lang)
  const title = t('app.name')
  const text =
    t('share.text', {
      n: f.s.simit,
      max: f.s.options.capacity ?? 12,
      time: clock(f.s.time),
    }) +
    ' · ' +
    t('slalom.points', { n: f.s.points }) +
    ' · ' +
    t('slalom.gates', { n: f.s.gatesHit })
  const url = location.origin + location.pathname
  const picture = sharePicture(canvas, f)
  const blob = await new Promise<Blob | null>((r) =>
    picture.toBlob(r, 'image/png'),
  )
  if (!blob) return false
  const file = new File([blob], 'bosphorus-breakfast.png', { type: blob.type })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title, text, url, files: [file] })
      return false
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return false
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  try {
    await navigator.clipboard.writeText(text + ' ' + url)
    return true
  } catch {
    return false
  }
}
