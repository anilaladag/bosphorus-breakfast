import * as T from 'three'

export type Point = [number, number, number]
export const tau = Math.PI * 2
export const matte = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.87,
})
export const flat = new T.MeshBasicMaterial({ vertexColors: true })
const cubes = new T.BoxGeometry()
const spheres = new Map<number, T.SphereGeometry>()
const yAxis = new T.Vector3(0, 1, 0)
const color = new T.Color()
const p = new T.Vector3(),
  n = new T.Vector3(),
  quat = new T.Quaternion(),
  m = new T.Matrix4(),
  normal = new T.Matrix3()
const scale = new T.Vector3(),
  offset = new T.Vector3(),
  euler = new T.Euler()
const noRotation: [number, number, number] = [0, 0, 0]
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export const rnd = (i: number) => {
  const v = Math.sin(131.75 * i + 0.75) * 14582.78
  return v - Math.floor(v)
}
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export class Spring {
  speed = 0
  constructor(
    public value: number,
    private rate = 14,
  ) {}
  to(target: number, dt: number, snap: boolean) {
    if (snap) {
      this.speed = 0
      this.value = target
    } else {
      const d = this.value - target
      const c = (this.speed + this.rate * d) * dt
      const k = Math.exp(-this.rate * dt)
      this.value = target + (c + d) * k
      this.speed = (this.speed - this.rate * c) * k
    }
    return this.value
  }
}

// Bake all fixed parts of each moving joint into a single indexed mesh.
export class Sculpt {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  add(
    g: T.BufferGeometry,
    tint: number | T.Color,
    x = 0,
    y = 0,
    z = 0,
    w = 1,
    h = 1,
    d = 1,
    r: Point | T.Quaternion = noRotation,
  ) {
    const v = g.getAttribute('position'),
      a = g.getAttribute('normal'),
      c = g.getAttribute('color')
    const start = this.positions.length / 3,
      idx = g.getIndex()
    if (r instanceof T.Quaternion) quat.copy(r)
    else quat.setFromEuler(euler.set(r[0], r[1], r[2], 'YXZ'))
    m.compose(offset.set(x, y, z), quat, scale.set(w, h, d))
    normal.getNormalMatrix(m)
    color.set(tint)
    for (let i = 0; i < v.count; i++) {
      p.fromBufferAttribute(v, i).applyMatrix4(m)
      n.fromBufferAttribute(a, i).applyNormalMatrix(normal)
      this.positions.push(p.x, p.y, p.z)
      this.normals.push(n.x, n.y, n.z)
      if (c)
        this.colors.push(
          color.r * c.getX(i),
          color.g * c.getY(i),
          color.b * c.getZ(i),
        )
      else this.colors.push(color.r, color.g, color.b)
    }
    for (let k = 0; k < (idx ? idx.count : v.count); k++)
      this.indices.push(start + (idx ? idx.getX(k) : k))
    return this
  }
  box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r?: Point,
  ) {
    return this.add(cubes, c, x, y, z, w, h, d, r)
  }
  ball(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    r?: Point,
    segments = 12,
  ) {
    if (!spheres.has(segments))
      spheres.set(
        segments,
        new T.SphereGeometry(
          1,
          segments,
          Math.max(4, Math.round(segments * 0.68)),
        ),
      )
    return this.add(spheres.get(segments)!, c, x, y, z, w, h, d, r)
  }
  rod(c: number, a: Point, b: Point, r: number, s = r, k = 9) {
    const axis = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const g = new T.CylinderGeometry(s, r, axis.length(), k)
    return this.add(
      g,
      c,
      (a[0] + b[0]) * 0.5,
      (a[1] + b[1]) * 0.5,
      (a[2] + b[2]) * 0.5,
      1,
      1,
      1,
      new T.Quaternion().setFromUnitVectors(yAxis, axis.normalize()),
    )
  }
  stroke(c: number, r: number, ps: Point[], steps = 12, sides = 5) {
    return this.add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(ps.map((v) => new T.Vector3(...v))),
        steps,
        r,
        sides,
        false,
      ),
      c,
    )
  }
  ring(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    rot: Point = [Math.PI / 2, 0, 0],
    k = 20,
  ) {
    return this.add(
      new T.TorusGeometry(r, width, 6, k),
      c,
      x,
      y,
      z,
      1,
      1,
      1,
      rot,
    )
  }
  lathe(
    c: number,
    x: number,
    y: number,
    z: number,
    points: number[][],
    k = 12,
  ) {
    return this.add(
      new T.LatheGeometry(
        points.map(([r, h]) => new T.Vector2(r, h)),
        k,
      ),
      c,
      x,
      y,
      z,
    )
  }
  // A stack of soft cross-sections [height, horizontal radii, horizontal offsets].
  loft(
    c: number,
    sections: number[][],
    k = 18,
    exp = 1,
    r?: Point,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const verts = [],
      inds = []
    const soft = (v: number) => Math.sign(v) * Math.abs(v) ** exp
    for (const [j, [height, w, d = w, dx = 0, dz = 0]] of sections.entries()) {
      for (let i = 0; i < k; i++) {
        const a = (tau * i) / k
        verts.push(
          dx + w * soft(Math.sin(a)),
          height,
          dz + d * soft(Math.cos(a)),
        )
        const b = j * k + i,
          u = j * k + ((i + 1) % k)
        if (j) inds.push(b - k, u - k, b, u - k, u, b)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setIndex(inds)
    g.computeVertexNormals()
    return this.add(g, c, x, y, z, 1, 1, 1, r)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.indices)
    return g
  }
  mesh(parent: T.Object3D, shadow = false, material: T.Material = matte) {
    const mesh = new T.Mesh(this.geometry(), material)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
}
