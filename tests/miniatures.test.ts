import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const sets = {
  quayside:
    'simitcart fisher teaman ginger calico flowers corn tourist local baker couple busker flowerlady kiosk moped',
  crossing:
    'curls beret hat tea breakfast yacht trawler kayik cruiser yalibeyaz yalipink taxi bus',
}
for (const [set, names] of Object.entries(sets)) {
  it(set + ' contains every miniature and one self-contained texture', () => {
    const bytes = readFileSync('public/models/' + set + '.glb')
    expect(bytes.length).toBeLessThan(2_000_000)
    expect(bytes.toString('ascii', 0, 4)).toBe('glTF')
    expect(bytes.readUInt32LE(8)).toBe(bytes.length)
    const json = bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))
    const doc = JSON.parse(json)
    expect(doc.nodes.map((node: { name: string }) => node.name).sort()).toEqual(
      names.split(' ').sort(),
    )
    expect(doc.images).toHaveLength(1)
    expect(doc.images[0].mimeType).toBe('image/webp')
    expect(doc.materials).toHaveLength(1)
    expect(doc.extensionsRequired).toContain('EXT_meshopt_compression')
    expect(json).not.toContain('"uri"')
  })
}
