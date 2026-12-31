// Static scenery is drawn in batches of shared geometry, including small architectural details.
import * as T from 'three'

export const tau = Math.PI * 2
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const smooth = (n: number) => {
  const x = Math.max(0, Math.min(1, n))
  return x * x * (3 - 2 * x)
}
export const texture = (t: T.Texture, repeat = 1) => {
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.anisotropy = 4
  return t
}
export const base = new T.MeshStandardMaterial({ roughness: 0.92 })
export const lit = new T.MeshBasicMaterial()
export const block = new T.BoxGeometry()
export const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 10)
export const spire = new T.ConeGeometry(0.5, 1, 12)
export const sphere = new T.SphereGeometry(0.5, 12, 8)
export const cap = new T.SphereGeometry(0.5, 24, 8, 0, tau, 0, Math.PI / 2)
export const ring = new T.TorusGeometry(0.476, 0.024, 4, 24)
export const slender = new T.CylinderGeometry(0.5, 0.5, 1, 5, 1, true)
export const panel = new T.PlaneGeometry()
const up = new T.Vector3(0, 1, 0)
type Batch = {
  geo: T.BufferGeometry
  mat: T.Material
  colors: T.Color[]
  matrices: T.Matrix4[]
}
export class Builder {
  private batches = new Map<string, Batch>()
  private stack: T.Matrix4[] = []
  private basis = new T.Matrix4()
  private object = new T.Object3D()
  private delta = new T.Vector3()
  constructor(public name: string) {}
  push(x: number, y: number, z: number, angle = 0, scale = 1) {
    this.stack.push(this.basis)
    this.basis = this.basis.clone().multiply(
      new T.Matrix4()
        .makeRotationY(angle)
        .scale(new T.Vector3(scale, scale, scale))
        .setPosition(x, y, z),
    )
  }
  pop() {
    this.basis = this.stack.pop()!
  }
  private save(
    geo: T.BufferGeometry,
    color: T.ColorRepresentation,
    mat: T.Material,
  ) {
    const key = geo.id + '_' + mat.id
    let group = this.batches.get(key)
    if (!group) {
      group = { geo, mat, colors: [], matrices: [] }
      this.batches.set(key, group)
    }
    this.object.updateMatrix()
    group.matrices.push(this.basis.clone().multiply(this.object.matrix))
    group.colors.push(new T.Color(color))
  }
  piece(
    geo: T.BufferGeometry,
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    rx = 0,
    rz = 0,
    mat: T.Material = base,
  ) {
    this.object.position.set(x, y, z)
    this.object.rotation.set(rx, ry, rz, 'YXZ')
    this.object.scale.set(w, h, d)
    this.save(geo, color, mat)
  }
  box(
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    mat: T.Material = base,
  ) {
    this.piece(block, color, x, y, z, w, h, d, ry, 0, 0, mat)
  }
  cyl(
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    mat: T.Material = base,
  ) {
    this.piece(cylinder, color, x, y, z, w, h, w, 0, 0, 0, mat)
  }
  rod(
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    x2: number,
    y2: number,
    z2: number,
    w: number,
    mat: T.Material = base,
  ) {
    this.delta.set(x2 - x, y2 - y, z2 - z)
    this.object.position.set((x + x2) / 2, (y + y2) / 2, (z + z2) / 2)
    this.object.scale.set(w, this.delta.length(), w)
    this.object.quaternion.setFromUnitVectors(up, this.delta.normalize())
    this.save(slender, color, mat)
  }
  finish(parent: T.Object3D, shadow = false, receive = shadow) {
    const draws: T.InstancedMesh[] = []
    for (const { geo, mat, colors, matrices } of this.batches.values()) {
      const mesh = new T.InstancedMesh(geo, mat, matrices.length)
      mesh.name = this.name
      mesh.castShadow = shadow
      mesh.receiveShadow = receive
      matrices.forEach((m, i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, colors[i])
      })
      parent.add(mesh)
      draws.push(mesh)
    }
    this.batches.clear()
    return draws
  }
}
export function cloth(
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  return texture(new T.CanvasTexture(canvas))
}
