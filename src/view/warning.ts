import * as T from 'three'

// Comic ink, attached to the threat instead of projected on the sea.
export function warning(parent: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const ctx = canvas.getContext('2d')!
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  function bang() {
    ctx.beginPath()
    ctx.moveTo(74, 30)
    ctx.quadraticCurveTo(94, 12, 117, 30)
    ctx.lineTo(104, 111)
    ctx.lineTo(88, 111)
    ctx.closePath()
    ctx.moveTo(111, 146)
    ctx.arc(96, 146, 15, 0, 2 * Math.PI)
    ctx.moveTo(43, 102)
    ctx.lineTo(17, 71)
    ctx.lineTo(25, 65)
    ctx.closePath()
    ctx.moveTo(147, 102)
    ctx.lineTo(167, 65)
    ctx.lineTo(175, 71)
    ctx.closePath()
  }
  bang()
  ctx.lineWidth = 22
  ctx.strokeStyle = '#20283f'
  ctx.stroke()
  ctx.lineWidth = 12
  ctx.strokeStyle = '#fff6dc'
  ctx.stroke()
  ctx.fillStyle = '#ff3918'
  ctx.fill()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mark = new T.Sprite(
    new T.SpriteMaterial({
      map,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    }),
  )
  mark.renderOrder = 22
  parent.add(mark)
  return mark
}
