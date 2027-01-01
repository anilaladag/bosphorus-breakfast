import * as T from 'three'
import type { Quality } from '../core/frame'

// Mirroring world Y reverses handedness. Flip local Y as well so all
// reflected triangles retain their correct winding, then flip UV in the sea.
export function mirror(scene: T.Scene, renderer: T.WebGLRenderer) {
  const target = new T.WebGLRenderTarget(640, 360)
  const eye = new T.PerspectiveCamera()
  eye.layers.set(1)
  eye.matrixAutoUpdate = false
  const flip = new T.Matrix4().makeScale(1, -1, 1)
  const background = new T.Color()
  let prepared = false
  function reflect(camera: T.PerspectiveCamera, quality: Quality) {
    if (!prepared) {
      scene.traverse((o) => {
        if (
          o instanceof T.Light ||
          /^(Ortaköy Mosque|Beylerbeyi yalı|Bosphorus crossing|Istanbul façades|Waterfront gardens|Waterfront villas|Stone coping|Quay|Moored|Ferry hull)/.test(
            o.name,
          )
        )
          o.layers.enable(1)
      })
      prepared = true
    }
    camera.updateMatrixWorld()
    eye.matrix.copy(flip).multiply(camera.matrixWorld).multiply(flip)
    eye.matrixWorldNeedsUpdate = true
    eye.projectionMatrix.copy(camera.projectionMatrix)
    // Reflected colour has faded completely by 970 m in the sea shader.
    // Keep the original lens and trim only the depth interval.
    eye.near = camera.near
    eye.far = Math.min(camera.far, 970)
    const e = eye.projectionMatrix.elements
    e[10] = -(eye.far + eye.near) / (eye.far - eye.near)
    e[14] = (-2 * eye.far * eye.near) / (eye.far - eye.near)
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    const w = quality === 'high' ? 640 : quality === 'balanced' ? 400 : 240
    const h = Math.min(720, Math.round(w / camera.aspect))
    if (target.width !== w || target.height !== h) target.setSize(w, h)
    const shadows = renderer.shadowMap.autoUpdate
    const alpha = renderer.getClearAlpha()
    renderer.getClearColor(background)
    renderer.shadowMap.autoUpdate = false
    renderer.setClearColor(0, 0)
    renderer.setRenderTarget(target)
    renderer.render(scene, eye)
    renderer.setRenderTarget(null)
    renderer.setClearColor(background, alpha)
    renderer.shadowMap.autoUpdate = shadows
  }
  return { texture: target.texture, reflect }
}
