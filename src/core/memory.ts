import * as T from 'three'

// Estimate allocations under game control. Count shared arrays once. This
// excludes platform-specific WebGL driver overhead and compositor copies.
export function estimateMiB(
  scene: T.Scene,
  width: number,
  height: number,
  quality: string,
) {
  const buffers = new Set<ArrayBufferLike>(),
    maps = new Set<T.Texture>()
  function geometry(g: T.BufferGeometry) {
    if (g.index) buffers.add(g.index.array.buffer)
    for (const a of Object.values(g.attributes)) buffers.add(a.array.buffer)
  }
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    geometry(obj.geometry)
    if (obj instanceof T.InstancedMesh) {
      buffers.add(obj.instanceMatrix.array.buffer)
      if (obj.instanceColor) buffers.add(obj.instanceColor.array.buffer)
    }
    for (const material of Array.isArray(obj.material)
      ? obj.material
      : [obj.material]) {
      for (const value of Object.values(material))
        if (value instanceof T.Texture) maps.add(value)
      if (material instanceof T.ShaderMaterial) {
        for (const u of Object.values(material.uniforms) as T.IUniform[])
          if (u.value instanceof T.Texture) maps.add(u.value)
      }
    }
  })
  let bytes = 0
  for (const b of buffers) bytes += b.byteLength
  for (const t of maps) {
    if (!t.image) continue
    const image = t.image as { width: number; height: number }
    bytes +=
      image.width *
      image.height *
      (t.format === T.RedFormat ? 1 : 4) *
      (t.generateMipmaps ? 4 / 3 : 1)
    if (t.isRenderTargetTexture) bytes += image.width * image.height * 4
  }
  // Canvas, lens color + depth, multisample attachments, directional shadow.
  const pixels = width * height
  bytes += pixels * (16 + (quality === 'high' && pixels <= 2200000 ? 32 : 0))
  if (quality !== 'smooth') bytes += 8 * (quality === 'high' ? 2048 : 1024) ** 2
  return Math.ceil(bytes / 1048576)
}
