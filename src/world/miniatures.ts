import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Model = {
  geometry: T.BufferGeometry
  material: T.MeshStandardMaterial
  size: T.Vector3
}

// Two WebP atlases are shared by the moving parts and the static sets.
// Unpack normalised coordinates once. The artist's source units and pivots
// then have no effect on shore placement or on the rider's joints.
export async function loadMiniatures() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const models = new Map<string, Model>()
  await Promise.all(
    ['quayside', 'crossing'].map(async (label) => {
      const { scene } = await loader.loadAsync('./models/' + label + '.glb')
      scene.updateMatrixWorld(true)
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return
        const source = obj.geometry as T.BufferGeometry
        const geometry = new T.BufferGeometry()
        for (const key of ['position', 'normal', 'uv']) {
          const attr = source.getAttribute(key)
          const data = new Float32Array(attr.count * attr.itemSize)
          for (let n = 0; n < attr.count; n++) {
            const index = n * attr.itemSize
            data[index] = attr.getX(n)
            data[index + 1] = attr.getY(n)
            if (attr.itemSize === 3) data[index + 2] = attr.getZ(n)
          }
          geometry.setAttribute(key, new T.BufferAttribute(data, attr.itemSize))
        }
        geometry.setIndex(source.index!.clone())
        geometry.applyMatrix4(obj.matrixWorld)
        geometry.computeBoundingBox()
        const box = geometry.boundingBox!,
          center = box.getCenter(new T.Vector3())
        geometry.translate(-center.x, -box.min.y, -center.z)
        const material = obj.material as T.MeshStandardMaterial
        material.map!.anisotropy = 4
        models.set(obj.name, {
          geometry,
          material,
          size: box.getSize(new T.Vector3()),
        })
        source.dispose()
      })
    }),
  )
  return new Miniatures(models)
}

export class Miniatures {
  constructor(private readonly models: Map<string, Model>) {}
  // Absolute dimensions keep props within their map footprints.
  piece(key: string, height: number, width?: number, depth?: number) {
    const model = this.models.get(key)
    if (!model) throw new Error('Missing miniature ' + key)
    const { geometry, material, size } = model
    const mesh = new T.Mesh(geometry, material)
    mesh.name = key
    const k = height / size.y
    mesh.scale.set(width ? width / size.x : k, k, depth ? depth / size.z : k)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  batch() {
    return new SetBatch(this)
  }
}

// Batch only static pieces. Keep distant and near sets separate so the
// crossing never pays for a full square of invisible characters.
class SetBatch {
  private groups = new Map<T.Material, T.BufferGeometry[]>()
  constructor(private readonly library: Miniatures) {}
  add(
    key: string,
    x: number,
    y: number,
    z: number,
    yaw: number,
    height: number,
    width?: number,
    depth?: number,
  ) {
    const m = this.library.piece(key, height, width, depth)
    m.position.set(x, y, z)
    m.rotation.y = yaw
    m.updateMatrix()
    const group = this.groups.get(m.material) ?? []
    group.push(m.geometry.clone().applyMatrix4(m.matrix))
    this.groups.set(m.material, group)
  }
  finish(parent: T.Object3D, label: string, shadow = false) {
    for (const [mat, group] of this.groups) {
      const geo = mergeGeometries(group)
      const m = new T.Mesh(geo, mat)
      m.castShadow = shadow
      m.receiveShadow = true
      m.name = label
      parent.add(m)
      for (const part of group) part.dispose()
    }
    this.groups.clear()
  }
}
