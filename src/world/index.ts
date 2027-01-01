import type { Miniatures } from '../world/miniatures'
import { waterfront } from './quay'
import * as T from 'three'
import type { Frame, Quality } from '../core/frame'
import type { MapData } from './mapData'
import { bridge } from './bridge'
import { cloth, random, texture } from './build'
import { skyDome } from './sky'
import { mirror } from './mirror'
import { ocean } from './sea'
import { terrain } from './terrain'
import { landmarks } from './landmarks'

export async function createWorld(
  scene: T.Scene,
  map: MapData,
  renderer: T.WebGLRenderer,
  models: Miniatures,
) {
  const rand = random(42)
  function swatch(base: string, lines = false) {
    return cloth(256, 256, (c) => {
      c.fillStyle = base
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 1800; i++) {
        c.fillStyle = i % 2 ? '#1e354414' : '#fff9d71e'
        c.fillRect(rand() * 256, rand() * 256, 1 + rand() * 6, rand() * 2)
      }
      if (lines)
        for (let y = 0; y < 256; y += 16) {
          c.fillStyle = '#39232938'
          c.fillRect(0, y, 256, 2)
          c.fillStyle = '#ffc77578'
          c.fillRect(0, y + 2, 256, 1)
        }
    })
  }
  const loader = new T.TextureLoader()
  const [flats, bays, tile, stone] = await Promise.all(
    ['flats', 'bays', 'clay', 'limestone'].map(async (name) =>
      texture(await loader.loadAsync('./coast/' + name + '.webp')),
    ),
  )
  const surfaces = {
    flats,
    bays,
    tile,
    stone,
    planks: swatch('#ca6942', true),
    grass: swatch('#d2c8a7'),
    marble: swatch('#fff5db'),
    oak: swatch('#dc9452', true),
  }
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.72
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.shadowMap.type = T.PCFShadowMap
  const clouds = skyDome(scene)
  const fog = new T.FogExp2(0xa8d8f6, 0.00048)
  scene.fog = fog
  const sun = new T.DirectionalLight(0xffe8bb, 2.2)
  sun.castShadow = true
  const shadow = sun.shadow
  Object.assign(shadow.camera, {
    left: -45,
    right: 45,
    top: 45,
    bottom: -45,
    near: 1,
    far: 240,
  })
  shadow.camera.updateProjectionMatrix()
  shadow.bias = -0.00012
  shadow.normalBias = 0.033
  shadow.radius = 1.25
  const hemi = new T.HemisphereLight(0x96c9ff, 0xffca9b, 1.12)
  const bounce = new T.DirectionalLight(0xffedce, 0.62)
  bounce.position.set(-0.75, 0.62, 0.55)
  const rim = new T.DirectionalLight(0xffecbd, 1.75)
  rim.position.set(-1, 0.41, -0.34)
  scene.add(sun, sun.target, hemi, bounce, rim)
  const water = mirror(scene, renderer)
  const sea = ocean(scene, map, water.texture)
  const city = terrain(scene, map, surfaces, models)
  const quay = waterfront(scene, models)
  const traffic = bridge(scene, map, models)
  landmarks(scene, map, surfaces)
  const sunDir = new T.Vector3(0.844, 0.605, 0.488).normalize()
  const look = new T.Vector3()
  const cool = new T.Color(0x99cfee),
    warm = new T.Color(0xffebcd)
  let quality: Quality | undefined
  return (f: Frame, camera: T.PerspectiveCamera) => {
    if (quality !== f.save.quality) {
      quality = f.save.quality
      const size = quality === 'high' ? 2048 : 1024
      if (shadow.mapSize.x !== size && shadow.map) {
        shadow.map.dispose()
        shadow.map = null
      }
      shadow.mapSize.set(size, size)
      renderer.shadowMap.enabled = quality !== 'smooth'
      city(quality)
    }
    const p = camera.position
    camera.getWorldDirection(look)
    fog.color.copy(cool).lerp(warm, Math.max(0, look.dot(sunDir)) ** 3)
    const snap = 90 / shadow.mapSize.x
    sun.target.position.set(
      Math.round((p.x + look.x * 13) / snap) * snap,
      3,
      Math.round((p.z + look.z * 13) / snap) * snap,
    )
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 116)
    sun.intensity =
      4.1 -
      (f.s.options.runNumber >= 3 ? 0.25 * (1 + Math.sin(0.28 * f.time)) : 0)
    quay(p.x, f.time)
    clouds(f.time)
    sea(f, camera)
    traffic(f.time, p.y > 54)
    water.reflect(camera, f.save.quality)
  }
}
